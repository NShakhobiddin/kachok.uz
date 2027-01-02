// Oflayn-birinchi sinxronlash. Qurilma — asosiy manba; server — zaxira va qurilmalar orasidagi ko'prik.
// Har bir yozuv alohida hujjat: profil, dastur, har bir mashg'ulot, har kungi vazn, sozlamalar.
// Server har hujjat uchun "oxirgi yozgan yutadi" (updatedAt) qoidasida ishlaydi. Shuning uchun avval o'qiymiz,
// ovqat kundaligi va meta hujjatini (bir nechta qurilma bir vaqtda yozadigan) birlashtiramiz, keyin yuboramiz.
import { clampKcalAdjust } from '../engine/nutrition';
import { fromOtherTab, useStore } from '../store/useStore';
import { sanitizeActive, sanitizeBody, sanitizeFood, sanitizeLog, sanitizeMyRoutines, sanitizeProfile, sanitizeProgram, sanitizeShopping, sanitizeTargets, sanitizeWeekMoves } from '../store/sanitize';
import type { ActiveWorkout } from '../store/useStore';
import type { BodyEntry, FoodEntry, Profile, Program, WorkoutLog } from '../types';
import { ApiError, api, apiEnabled, refreshMe } from './client';
import { scall, serverless, TGCLOUD, tgUserId } from './serverless';

/** active — davom etayotgan mashg'ulot (id «current»): tugasa yoki bekor qilinsa — bulutda ham o'chiriladi */
type Kind = 'profile' | 'program' | 'log' | 'body' | 'food' | 'meta' | 'active';
interface Doc {
  kind: Kind;
  id: string;
  data: unknown;
}
interface RemoteDoc extends Doc {
  updatedAt: number;
  deleted: boolean;
}
interface SyncResponse {
  docs: RemoteDoc[];
  cursor: number;
  more: boolean;
}

const key = (kind: string, id: string) => `${kind}:${id}`;
const SINGLETONS: Kind[] = ['profile', 'program', 'meta'];

/** meta:state hujjatidagi kalitlar */
export const META_KEYS = ['water', 'stretchLog', 'readiness', 'lessonsDone', 'kcalAdjust', 'kcalAdjustAt', 'setDelta', 'setDeltaMeso', 'seenAchievements', 'settings', 'exNotes', 'goals', 'weekMoves', 'targets', 'myRoutines', 'shopping'] as const;
type MetaKey = (typeof META_KEYS)[number];

/** Tez xesh (FNV-1a) — hujjat o'zgarganini aniqlash uchun */
export function hash(v: unknown): string {
  const s = JSON.stringify(v) ?? '';
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36) + s.length.toString(36);
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const isRec = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

export function collectDocs(): Map<string, Doc> {
  const s = useStore.getState();
  const out = new Map<string, Doc>();
  const put = (kind: Kind, id: string, data: unknown) => out.set(key(kind, id), { kind, id, data });
  if (s.profile) put('profile', 'me', s.profile);
  if (s.program) put('program', 'current', s.program);
  if (s.active) put('active', 'current', s.active);
  for (const l of s.logs) if (l.finishedAt) put('log', l.id, l);
  for (const b of s.body) put('body', b.date, b);
  // ovqat kundaligi — har kun bitta hujjat
  const byDay = new Map<string, FoodEntry[]>();
  for (const e of s.food) byDay.set(e.date, [...(byDay.get(e.date) ?? []), e]);
  for (const [date, list] of byDay) put('food', date, list);
  put('meta', 'state', Object.fromEntries(META_KEYS.map((k) => [k, s[k]])));
  return out;
}

/**
 * Ovqat kundaligi: yozuv id lari bo'yicha uch tomonlama birlashtirish.
 * base — serverdagi oxirgi ko'rilgan nusxadagi id lar: base da bor, qurilmada yo'q → bu yerda o'chirilgan;
 * base da bor, serverda yo'q → boshqa qurilmada o'chirilgan; base da yo'q → yangi qo'shilgan.
 */
export function mergeFood(remote: FoodEntry[], local: FoodEntry[], base: string[] | undefined): FoodEntry[] {
  const B = new Set(base ?? []);
  const L = new Set(local.map((e) => e.id));
  const R = new Set(remote.map((e) => e.id));
  const out = remote.filter((e) => !(B.has(e.id) && !L.has(e.id)));
  for (const e of local) if (!R.has(e.id) && !B.has(e.id)) out.push(e);
  return out;
}

/** Bitta qiymatni uch tomonlama birlashtirish (obyektlar — kalit bo'yicha, ro'yxatlar — birlashma) */
function merge3(k: string, r: unknown, l: unknown, b: unknown, localWins: boolean): unknown {
  // serverdagi qiymat turi noto'g'ri bo'lsa (eski/buzuq mijoz) — qurilmadagisi qoladi
  if (r === undefined || r === null || (l !== undefined && (Array.isArray(r) !== Array.isArray(l) || typeof r !== typeof l))) return l;
  if (l === undefined && b === undefined) return r;
  // suv/cho'zilish — hisoblagich: ikki qurilmada bir xil qo'shilgan (+250 va +250) «bir xil tahrir» emas, jamlanadi.
  // Shuning uchun asos ma'lum bo'lsa, «l = r» qisqa yo'li ishlatilmaydi
  const counter = (k === 'water' || k === 'stretchLog') && isRec(b);
  if ((!counter && same(l, r)) || same(r, b)) return l;
  if (same(l, b)) return r;
  // ikkala tomonda ham o'zgargan
  if (Array.isArray(r) && Array.isArray(l)) {
    const removed = new Set(Array.isArray(b) ? b.filter((x) => !r.includes(x) || !l.includes(x)) : []);
    return [...new Set([...r, ...l])].filter((x) => !removed.has(x));
  }
  if (isRec(r) && isRec(l)) {
    const bb = isRec(b) ? b : {};
    const out: Record<string, unknown> = {};
    for (const s of new Set([...Object.keys(r), ...Object.keys(l)])) {
      const rv = r[s];
      const lv = l[s];
      const bv = bb[s];
      let v: unknown;
      if (counter && typeof rv === 'number' && typeof lv === 'number')
        // suv va cho'zilish — hisoblagich: har tomondagi o'zgarish (asosga nisbatan) qo'shiladi;
        // asos ma'lum, lekin bu kun unda yo'q — ikkala qurilma ham noldan qo'shgan: jamlanadi
        v = typeof bv === 'number' ? (lv === bv ? rv : rv === bv ? lv : Math.max(0, rv + lv - bv)) : rv + lv;
      else if (same(lv, rv) || same(rv, bv)) v = lv;
      else if (same(lv, bv)) v = rv;
      else if ((k === 'water' || k === 'stretchLog') && typeof rv === 'number' && typeof lv === 'number') v = Math.max(rv, lv); // asos noma'lum
      // bozorlik: uydagilar bir ro'yxatni ikki qurilmadan belgilaydi — belgilar va yozuvlar ham alohida birlashadi
      else if (k === 'shopping' && typeof lv === 'object' && typeof rv === 'object') v = merge3(s, rv, lv, bv, localWins);
      else v = localWins ? lv : rv;
      if (v !== undefined) out[s] = v;
    }
    return out;
  }
  return localWins ? l : r;
}

/** meta:state — har kalit alohida birlashtiriladi (bir qurilmada suv, boshqasida sozlama o'zgarsa, ikkalasi ham qoladi) */
/** Faol mashg'ulotdagi bajarilgan setlar kaliti: «mashqId#tartib:set» (3 tomonlama birlashtirish uchun tayanch) */
export function activeDoneKeys(a: unknown): string[] {
  const ex = isRec(a) && isRec(a.log) && Array.isArray(a.log.exercises) ? a.log.exercises : [];
  const out: string[] = [];
  ex.forEach((e: unknown, i: number) => {
    if (!isRec(e) || !Array.isArray(e.sets)) return;
    e.sets.forEach((s: unknown, j: number) => {
      if (isRec(s) && s.done === true) out.push(`${String(e.exerciseId)}#${i}:${j}`);
    });
  });
  return out;
}

/**
 * Bitta mashg'ulot ikki qurilmada bir vaqtda olib borilsa — setlar birlashtiriladi (oxirgi yozgan hammasini yutmaydi).
 * `win` — asosiy nusxa (tartib, joriy mashq, dam vaqti undan); `other` dan: win da bajarilmagan, u yerda bajarilgan setlar,
 * qo'shilgan bajarilgan setlar va mashqlar olinadi. `base` (oxirgi ko'rilgan server nusxasidagi bajarilganlar) bo'lsa,
 * qaysi tomon o'zgartirgani hisobga olinadi — bir qurilmada belgisi olib tashlangan set ikkinchisidan qaytib kelmaydi.
 */
export function mergeActive(win: ActiveWorkout, other: ActiveWorkout, base?: string[]): ActiveWorkout {
  if (win.log.id !== other.log.id) return win;
  const b = base ? new Set(base) : null;
  const used = new Set<number>();
  const pick = (exId: string, i: number) => {
    if (other.log.exercises[i]?.exerciseId === exId && !used.has(i)) return i;
    return other.log.exercises.findIndex((e, j) => e.exerciseId === exId && !used.has(j));
  };
  let changed = false;
  const exercises = win.log.exercises.map((we, i) => {
    const oi = pick(we.exerciseId, i);
    if (oi < 0) return we;
    used.add(oi);
    const oe = other.log.exercises[oi];
    const sets = we.sets.map((ws, j) => {
      const os = oe.sets[j];
      if (!os || ws.done === os.done) return ws;
      // tayanch bo'yicha: o'zgartirgan tomon yutadi; tayanch yo'q — bajarilgani
      const bk = `${we.exerciseId}#${i}:${j}`;
      const takeOther = b ? ws.done === b.has(bk) : os.done;
      if (!takeOther) return ws;
      changed = true;
      return { ...os };
    });
    // ikkinchi qurilmada qo'shilib, bajarilgan setlar
    for (let j = we.sets.length; j < oe.sets.length; j++) {
      if (oe.sets[j].done) {
        sets.push({ ...oe.sets[j] });
        changed = true;
      }
    }
    return sets === we.sets ? we : { ...we, sets };
  });
  // ikkinchi qurilmada qo'shilgan va kamida bitta seti bajarilgan mashqlar (rejasi bilan)
  const plan = [...win.plan];
  other.log.exercises.forEach((oe, j) => {
    if (used.has(j) || !other.plan[j] || !oe.sets.some((s) => s.done)) return;
    exercises.push(oe);
    plan.push(other.plan[j]);
    changed = true;
  });
  if (!changed) return win;
  return { ...win, plan, log: { ...win.log, exercises }, lastSetAt: Math.max(win.lastSetAt ?? 0, other.lastSetAt ?? 0) || undefined };
}

export function mergeMeta(remote: Record<string, unknown>, local: Record<string, unknown>, base: Record<string, unknown> | undefined, localWins: boolean) {
  const out: Record<string, unknown> = {};
  for (const k of META_KEYS) {
    // hisoblagichlar: asos bor-u, unda bu kalit hali yo'q bo'lsa — bo'sh asos (ikkala qurilmada qo'shilgani jamlansin)
    const counter = (k === 'water' || k === 'stretchLog') && !!base && isRec(remote[k]) && isRec(local[k]);
    const v = merge3(k, remote[k], local[k], base?.[k] ?? (counter ? {} : undefined), localWins);
    if (v !== undefined) out[k] = v;
  }
  return out as Partial<Record<MetaKey, unknown>>;
}

interface Ctx {
  hashes: Record<string, string>;
  stamps: Record<string, number>;
  base: Record<string, unknown>;
  edited: Record<string, number>;
}

/** Serverdan kelgan o'zgarish qo'llanayotganda — "tahrir vaqti" yozilmaydi (bu foydalanuvchi tahriri emas) */
let applying = false;

/** Serverdan kelgan hujjatlarni qurilma holatiga qo'llash */
function applyRemote(docs: RemoteDoc[], c: Ctx, preferServer: boolean) {
  if (!docs.length) return;
  const st = useStore.getState();
  const local = collectDocs();
  let { profile, program, logs, body, food, active } = st;
  let meta: Record<string, unknown> | null = null;
  for (const d of docs) {
    const k = key(d.kind, d.id);
    const ld = local.get(k);
    // qurilmada sinxronlanmagan tahrir bor va u serverdagidan keyin qilingan
    // qurilmada o'chirilgan (ld yo'q, lekin ilgari sinxronlangan) ham tahrir hisoblanadi — o'chirish vaqti solishtiriladi,
    // aks holda boshqa qurilmadagi eskiroq tahrir o'chirilgan yozuvni qaytarib keltirardi
    const dirty = ld ? hash(ld.data) !== c.hashes[k] : c.hashes[k] !== undefined;
    const editedLater = dirty && (c.edited[k] ?? 0) > d.updatedAt;
    const prefer = preferServer && SINGLETONS.includes(d.kind);
    const localNewer = !prefer && ((c.stamps[k] ?? 0) > d.updatedAt || editedLater);
    // o'zimiz yuborgan nusxa qaytdi: server vaqt belgisini olamiz — telefon soati oldinda bo'lsa ham
    // keyingi (boshqa qurilmadagi) o'zgarishlar "eskiroq" deb tashlab ketilmaydi (server vaqtni now+5 daq bilan cheklaydi)
    if (!d.deleted && c.hashes[k] !== undefined && c.hashes[k] === hash(d.kind === 'food' && !Array.isArray(d.data) ? [] : d.data)) {
      c.stamps[k] = d.updatedAt;
      if (d.kind === 'food') c.base[k] = (d.data as FoodEntry[]).map((e) => e.id);
      if (d.kind === 'meta') c.base[k] = d.data;
      if (d.kind === 'active') c.base[k] = activeDoneKeys(d.data);
      continue;
    }
    // bitta mashg'ulot ikki qurilmada: setlar birlashtiriladi (qaysi biri yangiroq bo'lsa — tartib o'shaniki)
    if (d.kind === 'active' && !d.deleted && active) {
      const remote = sanitizeActive(d.data);
      if (remote && remote.log.id === active.log.id) {
        const base = Array.isArray(c.base[k]) ? (c.base[k] as string[]) : undefined;
        if (localNewer) {
          c.stamps[k] = Math.max(c.stamps[k] ?? 0, d.updatedAt);
          active = mergeActive(active, remote, base);
        } else {
          c.stamps[k] = d.updatedAt;
          c.hashes[k] = hash(remote);
          active = mergeActive(remote, active, base);
        }
        c.base[k] = activeDoneKeys(remote);
        continue;
      }
    }
    if (d.kind === 'food') {
      // ovqat har doim birlashtiriladi
      if ((c.stamps[k] ?? 0) > d.updatedAt) continue;
      c.stamps[k] = Math.max(c.stamps[k] ?? 0, d.updatedAt);
      const remote = d.deleted || !Array.isArray(d.data) ? [] : (d.data as unknown[]).map(sanitizeFood).filter((e): e is FoodEntry => !!e);
      const mine = food.filter((e) => e.date === d.id);
      const merged = mergeFood(remote, mine, c.base[k] as string[] | undefined);
      if (!same(merged, mine)) food = [...food.filter((e) => e.date !== d.id), ...merged];
      if (d.deleted) delete c.hashes[k];
      else c.hashes[k] = hash(remote);
      c.base[k] = remote.map((e) => e.id);
      continue;
    }
    if (d.kind === 'meta' && !d.deleted && isRec(d.data)) {
      if ((c.stamps[k] ?? 0) > d.updatedAt) continue;
      c.stamps[k] = Math.max(c.stamps[k] ?? 0, d.updatedAt);
      const h = hash(d.data);
      if (c.hashes[k] !== h) {
        const mine = (ld?.data ?? {}) as Record<string, unknown>;
        meta = mergeMeta(d.data, mine, c.base[k] as Record<string, unknown> | undefined, !prefer && editedLater);
        c.hashes[k] = h;
      }
      c.base[k] = d.data;
      continue;
    }
    if (localNewer) {
      // qurilmadagisi qoldi — keyingi yuborish serverdagidan keyingi vaqt bilan ketsin, aks holda server uni jimgina
      // rad etadi («eskiroq») va ikki nusxa abadiy farq qilib qolardi
      c.stamps[k] = Math.max(c.stamps[k] ?? 0, d.updatedAt);
      continue;
    }
    c.stamps[k] = d.updatedAt;
    if (d.deleted) {
      delete c.hashes[k];
      if (d.kind === 'log') logs = logs.filter((l) => l.id !== d.id);
      if (d.kind === 'body') body = body.filter((b) => b.date !== d.id);
      // mashg'ulot boshqa qurilmada tugatilgan yoki bekor qilingan
      if (d.kind === 'active') active = null;
      continue;
    }
    const h = hash(d.data);
    if (c.hashes[k] === h) continue; // o'zimiz yuborgan nusxa qaytdi
    // serverdagi buzuq yoki eski sxemadagi hujjat qurilmani yiqitmasin: tozalanadi, yaroqsizi o'tkazib yuboriladi
    const clean =
      d.kind === 'profile'
        ? sanitizeProfile(d.data)
        : d.kind === 'program'
          ? sanitizeProgram(d.data)
          : d.kind === 'log'
            ? sanitizeLog(d.data)
            : d.kind === 'body'
              ? sanitizeBody(d.data)
              : d.kind === 'active'
                ? sanitizeActive(d.data)
                : null;
    if (!clean) continue;
    // tozalangan nusxaning hash'i: kalitlar tartibi yoki tushib qolgan maydon tufayli qurilma uni «tahrirlangan» deb
    // hisoblab, serverga (yangi vaqt bilan) qaytarib yubormasin — boshqa qurilmadagi asl nusxa bosib ketilmasin
    c.hashes[k] = hash(clean);
    if (d.kind === 'profile') profile = clean as Profile;
    else if (d.kind === 'program') program = clean as Program;
    else if (d.kind === 'log') logs = [...logs.filter((l) => l.id !== d.id), clean as WorkoutLog];
    else if (d.kind === 'body') body = [...body.filter((b) => b.date !== d.id), clean as BodyEntry].sort((a, b) => a.date.localeCompare(b.date));
    else if (d.kind === 'active') active = clean as ActiveWorkout;
  }
  // eskirgan qurilma allaqachon yakunlangan mashg'ulotni «faol» deb qaytarib yubordi — tarixda bor, qayta ochilmaydi
  if (active && logs.some((l) => l.id === active!.log.id)) active = null;
  // eski mijozdan kelgan haddan tashqari kaloriya tuzatishi chegaraga keltiriladi
  if (meta && typeof meta.kcalAdjust === 'number') meta.kcalAdjust = clampKcalAdjust(meta.kcalAdjust);
  // hafta ko'chirishlari: buzuq qiymat Bugun sahifasini yiqitmasin
  if (meta && 'weekMoves' in meta) meta.weekMoves = sanitizeWeekMoves(meta.weekMoves);
  if (meta && 'targets' in meta) meta.targets = sanitizeTargets(meta.targets);
  // o'z to'plamlari: boshqa qurilmadan kelgan buzuq yozuv «To‘plamlar» sahifasini yiqitmasin
  if (meta && 'myRoutines' in meta) meta.myRoutines = sanitizeMyRoutines(meta.myRoutines);
  if (meta && 'shopping' in meta) meta.shopping = sanitizeShopping(meta.shopping);
  applying = true;
  try {
    useStore.setState({ profile, program, logs, body, food, active, ...(meta ?? {}) });
  } finally {
    applying = false;
  }
}

/** Kimning ma'lumoti sinxronlanmoqda: akkaunt yoki Telegram akkaunti (qayta ro'yxatdan o'tish — yangi egasi) */
function ownerKey(s = useStore.getState()): string {
  // zaxiradan tiklash ham «yangi holat»: oldin boshlangan sinxron eski xeshlarni qaytarib yozsa, tiklangan nusxada
  // yo'q bulutdagi mashg'ulotlar «o'chirilgan» deb yuborilardi
  return `${s.account?.user.id ?? ''}|${s.cloud ? `${s.cloud.tgId}:${s.cloud.at}` : ''}|${s.sync.epoch ?? 0}`;
}
class OwnerChanged extends Error {}

let running: Promise<void> | null = null;

/** Bulutga saqlash yoqilgan: o'z serverimizda akkaunt yoki Telegram ichida ro'yxatdan o'tgan (shu Telegram foydalanuvchisi) */
export function cloudSignedIn(s = useStore.getState()): boolean {
  return (apiEnabled && !!s.account) || (TGCLOUD && !!s.cloud && s.cloud.tgId === tgUserId() && serverless());
}

/** Bitta sinxron so'rovi: Telegram Serverless (tgcloud/endpoints/sync.js) yoki o'z serverimiz (/sync) — protokol bir xil */
const callSync = (body: { since: number; changes: unknown[] }) => (serverless() ? scall<SyncResponse>('sync', body) : api<SyncResponse>('/sync', { body }));

/** UTF-8 bayt soni (o‘zbekcha ‘ — 3 bayt) */
export const utf8Bytes = (s: string) => new TextEncoder().encode(s).length;

/** O'zgarishlarni paketlarga bo'lish: 400 tagacha; Serverless'da so'rov hajmi ham ~512 KB dan oshmaydi */
export function batches<T>(items: T[], maxCount = 400, maxBytes = Infinity): T[][] {
  const out: T[][] = [];
  let cur: T[] = [];
  let bytes = 0;
  for (const it of items) {
    const b = maxBytes === Infinity ? 0 : utf8Bytes(JSON.stringify(it) ?? '');
    if (cur.length && (cur.length >= maxCount || bytes + b > maxBytes)) {
      out.push(cur);
      cur = [];
      bytes = 0;
    }
    cur.push(it);
    bytes += b;
  }
  if (cur.length) out.push(cur);
  return out;
}

export function syncNow(): Promise<void> {
  if (!cloudSignedIn()) return Promise.resolve();
  running ??= run().finally(() => (running = null));
  return running;
}

async function run() {
  const { setSync } = useStore.getState();
  const startedAt = Date.now();
  setSync({ status: 'syncing', error: undefined });
  try {
    const sync = useStore.getState().sync;
    const c: Ctx = { hashes: { ...sync.hashes }, stamps: { ...sync.stamps }, base: { ...sync.base }, edited: sync.edited ?? {} };
    let cursor = sync.cursor;
    // sinxron davomida akkaunt o'chirilsa / almashsa — eski natija yangi egasining holatiga yozilmaydi
    const owner = ownerKey();
    const check = () => {
      if (ownerKey() !== owner) throw new OwnerChanged();
    };
    // har sahifadan keyin saqlaymiz: uzilib qolsa, qo'llangan o'zgarish ikkinchi marta birlashtirilmaydi
    const save = () => {
      check();
      setSync({ cursor, hashes: { ...c.hashes }, stamps: { ...c.stamps }, base: { ...c.base } });
    };
    // Birinchi ulanishda serverdagi profil/dastur ustun: yangi telefondagi bo'sh profil eski ma'lumotni bosib ketmasin
    // (zaxiradan tiklanganda esa — qurilmadagisi)
    const preferServer = cursor === 0 && !sync.forceLocal;
    const pull = async () => {
      let more = true;
      while (more) {
        const res = await callSync({ since: cursor, changes: [] });
        check();
        applyRemote(res.docs, c, preferServer);
        cursor = res.cursor;
        more = res.more;
        save();
      }
    };

    // 1) avval o'qiymiz va birlashtiramiz — boshqa qurilmadagi yozuvlar bosib ketilmasin
    await pull();

    // 2) qurilmadagi o'zgarishlarni yuborish (tahrir vaqti bilan)
    const local = collectDocs();
    const now = Date.now();
    const edited = useStore.getState().sync.edited ?? {};
    const at = (k: string) => Math.max(Math.min(edited[k] ?? now, now), (c.stamps[k] ?? 0) + 1);
    type Change = Doc & { updatedAt: number; deleted?: boolean };
    // hash/vaqt belgisi faqat paket serverga yetib borgach yoziladi — 2-paket uzilsa, u keyingi safar qayta yuboriladi
    const pending: { ch: Change; k: string; h?: string }[] = [];
    for (const [k, d] of local) {
      const h = hash(d.data);
      // tahrir vaqti: murabbiy keyinroq yozgan dasturni eski oflayn tahrir bosib ketmasin
      if (c.hashes[k] !== h) pending.push({ ch: { ...d, updatedAt: at(k) }, k, h });
    }
    for (const k of Object.keys(c.hashes)) {
      if (local.has(k)) continue;
      const [kind, ...rest] = k.split(':');
      if (kind !== 'log' && kind !== 'body' && kind !== 'food' && kind !== 'active') continue;
      pending.push({ ch: { kind: kind as Kind, id: rest.join(':'), data: null, updatedAt: at(k), deleted: true }, k });
    }

    for (const batch of batches(pending, 400, serverless() ? 512 * 1024 : Infinity)) {
      const res = await callSync({ since: cursor, changes: batch.map((p) => p.ch) });
      check();
      for (const p of batch) {
        if (p.ch.deleted) {
          delete c.hashes[p.k];
          delete c.base[p.k];
        } else c.hashes[p.k] = p.h!;
        c.stamps[p.k] = p.ch.updatedAt;
      }
      applyRemote(res.docs, c, false);
      cursor = res.cursor;
      save();
      if (res.more) await pull();
    }
    check();
    // eskirgan yozuvlar: o'chirilgan hujjatlarning tahrir vaqti va asos nusxasi saqlanib, xotira o'sib borardi
    const live = new Set([...collectDocs().keys(), ...Object.keys(c.hashes)]);
    const editedLive = Object.fromEntries(Object.entries(useStore.getState().sync.edited ?? {}).filter(([k]) => live.has(k)));
    for (const k of Object.keys(c.base)) if (!live.has(k)) delete c.base[k];
    const st = useStore.getState();
    setSync({ cursor, hashes: c.hashes, stamps: c.stamps, base: c.base, edited: editedLive, forceLocal: false, uid: st.account?.user.id ?? (st.cloud ? `tg:${st.cloud.tgId}` : sync.uid), lastSyncAt: Date.now(), status: 'idle' });
    refreshMe().catch(() => {});
    // sinxron davomida yozilgan o'zgarishlar (ular shu safar yuborilmagan bo'lishi mumkin) — darhol yana bir marta
    if (Object.values(useStore.getState().sync.edited ?? {}).some((t) => t >= startedAt)) setTimeout(() => void syncNow(), 1500);
  } catch (e) {
    // egasi almashgan — eski sinxron natijasi tashlab yuboriladi (yangi egasining holati o'zgarmaydi)
    // (holat «sinxronlanmoqda» bo'lib qotib qolmasin — yangi holat uchun sinxron keyin alohida boshlanadi)
    if (e instanceof OwnerChanged) {
      if (useStore.getState().sync.status === 'syncing') setSync({ status: 'idle' });
      if (cloudSignedIn()) setTimeout(() => void syncNow(), 1000);
      return;
    }
    // foydalanuvchiga — o'zbekcha va nuqtasiz (sahifa «. Internet tiklanganda…» deb davom ettiradi); texnik matn (TypeError…) ko'rsatilmaydi
    setSync({ status: 'error', error: e instanceof ApiError ? e.message.replace(/[.\s]+$/, '') : 'Ma’lumotlarni sinxronlab bo‘lmadi' });
  }
}

/** Qaysi hujjatlar o'zgardi (tahrir vaqtini yozish uchun) */
export function touchedDocs(s: ReturnType<typeof useStore.getState>, prev: ReturnType<typeof useStore.getState>): string[] {
  const touched: string[] = [];
  if (s.profile !== prev.profile) touched.push('profile:me');
  if (s.program !== prev.program) touched.push('program:current');
  if (s.active !== prev.active) touched.push('active:current');
  if (META_KEYS.some((k) => s[k] !== prev[k])) touched.push('meta:state');
  if (s.logs !== prev.logs) {
    const before = new Map(prev.logs.map((l) => [l.id, l]));
    const now = new Set(s.logs.map((l) => l.id));
    for (const l of s.logs) if (before.get(l.id) !== l) touched.push(key('log', l.id));
    for (const id of before.keys()) if (!now.has(id)) touched.push(key('log', id));
  }
  if (s.body !== prev.body) {
    const before = new Map(prev.body.map((b) => [b.date, b]));
    const now = new Set(s.body.map((b) => b.date));
    for (const b of s.body) if (before.get(b.date) !== b) touched.push(key('body', b.date));
    for (const d of before.keys()) if (!now.has(d)) touched.push(key('body', d));
  }
  if (s.food !== prev.food) {
    const before = new Map(prev.food.map((e) => [e.id, e]));
    const ids = new Set(s.food.map((e) => e.id));
    const dates = new Set<string>();
    for (const e of s.food) if (before.get(e.id) !== e) dates.add(e.date);
    for (const e of prev.food) if (!ids.has(e.id)) dates.add(e.date);
    for (const d of dates) touched.push(key('food', d));
  }
  return touched;
}

let timer: ReturnType<typeof setTimeout> | null = null;

/** Ilova ishga tushganda: o'zgarishlarni kuzatib, fon rejimida sinxronlash */
export function startAutoSync() {
  if (!apiEnabled && !TGCLOUD) return () => {};
  if (useStore.getState().sync.status === 'syncing') useStore.getState().setSync({ status: 'idle' });
  const schedule = (ms: number) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => void syncNow(), ms);
  };
  const unsub = useStore.subscribe((s, prev) => {
    // tahrir vaqti akkauntsiz ham yoziladi: keyin kirilganda oflayn yozilgan ma'lumot to'g'ri vaqt bilan yuboriladi
    // boshqa oynada saqlangan holat olinmoqda (persist.rehydrate): bu shu qurilmadagi tahrir emas — aks holda hamma hujjat
    // «hozir tahrirlangan» bo'lib, ikki oyna bir-biriga cheksiz yozib turardi
    const touched = applying || fromOtherTab ? [] : touchedDocs(s, prev);
    if (touched.length) {
      const at = Date.now();
      s.setSync({ edited: { ...s.sync.edited, ...Object.fromEntries(touched.map((k) => [k, at])) } });
    }
    if (!cloudSignedIn(s)) return;
    if (!cloudSignedIn(prev)) return schedule(300);
    if (touched.length) schedule(4000);
  });
  const onFocus = () => document.visibilityState === 'visible' && schedule(500);
  const onOnline = () => schedule(500);
  document.addEventListener('visibilitychange', onFocus);
  window.addEventListener('online', onOnline);
  const iv = setInterval(() => void syncNow(), 5 * 60 * 1000);
  schedule(800);
  return () => {
    unsub();
    document.removeEventListener('visibilitychange', onFocus);
    window.removeEventListener('online', onOnline);
    clearInterval(iv);
  };
}
