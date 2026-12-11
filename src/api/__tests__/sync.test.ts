import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { FoodEntry, Profile } from '../../types';

// Soxta server: server/src/routes/sync.ts dagi kabi har hujjat uchun "oxirgi yozgan yutadi"
type Row = { kind: string; id: string; data: unknown; updated_at: number; deleted: boolean; seq: number };
const rows = new Map<string, Row>();
let seq = 0;
function handle(body: { since: number; changes: { kind: string; id: string; updatedAt: number; deleted?: boolean; data?: unknown }[] }) {
  const maxTs = Date.now() + 5 * 60 * 1000;
  for (const ch of body.changes) {
    const k = ch.kind + ':' + ch.id;
    const ts = Math.min(ch.updatedAt, maxTs);
    const cur = rows.get(k);
    if (!cur || cur.updated_at <= ts)
      rows.set(k, { kind: ch.kind, id: ch.id, data: ch.deleted ? null : JSON.parse(JSON.stringify(ch.data ?? null)), updated_at: ts, deleted: !!ch.deleted, seq: ++seq });
  }
  const page = [...rows.values()].filter((r) => r.seq > body.since).sort((a, b) => a.seq - b.seq);
  return { docs: page.map((d) => ({ kind: d.kind, id: d.id, data: d.data, updatedAt: d.updated_at, deleted: d.deleted })), cursor: page.length ? page[page.length - 1].seq : body.since, more: false };
}

type Store = typeof import('../../store/useStore').useStore;
let useStore: Store;
let syncNow: typeof import('../sync').syncNow;
let touchedDocs: typeof import('../sync').touchedDocs;
let mergeFood: typeof import('../sync').mergeFood;
let startAutoSync: typeof import('../sync').startAutoSync;
let exportData: typeof import('../../store/useStore').exportData;
let rehydrateFromOtherTab: typeof import('../../store/useStore').rehydrateFromOtherTab;

const acc = { user: { id: 'u1', phone: '998901112233', name: 'A', role: 'athlete' as const }, access: 'tok', refresh: 'ref' };
const acc2 = { user: { id: 'u2', phone: '998907778899', name: 'B', role: 'athlete' as const }, access: 'tok2', refresh: 'ref2' };

beforeAll(async () => {
  vi.stubEnv('VITE_API_URL', 'http://api.test');
  vi.stubGlobal('fetch', async (url: string, init: { body?: string }) => {
    const path = url.replace('http://api.test', '');
    const json =
      path === '/sync' ? handle(JSON.parse(init.body!)) : { user: acc.user, entitlements: { pro: { active: false, until: null, trial: false }, coach: { active: false, until: null } }, coach: null };
    return new Response(JSON.stringify(json), { status: 200, headers: { 'content-type': 'application/json' } });
  });
  ({ useStore, exportData, rehydrateFromOtherTab } = await import('../../store/useStore'));
  ({ syncNow, touchedDocs, mergeFood, startAutoSync } = await import('../sync'));
  const { apiEnabled } = await import('../client');
  expect(apiEnabled).toBe(true);
});

const profile = {
  name: 'A',
  sex: 'male',
  age: 30,
  heightCm: 178,
  weightKg: 80,
  goal: 'muscle',
  level: 'beginner',
  daysPerWeek: 3,
  sessionMin: 60,
  trainingDays: [0, 2, 4],
  equipment: ['barbell', 'rack', 'bench', 'dumbbells'],
  injuries: [],
  focus: [],
  activity: 'light',
  healthFlags: [],
  dietPrefs: { noPork: true, lactoseFree: false, vegetarian: false },
  createdAt: '2026-10-01T00:00:00Z',
} as Profile;
const today = '2026-10-29';
const food = (id: string, meal: 0 | 1 | 2 | 3): FoodEntry => ({ id, date: today, meal, name: id, kcal: 500, p: 30, f: 10, c: 50 });
const tick = (ms = 5) => new Promise((r) => setTimeout(r, ms));
const S = () => useStore.getState();
const ids = (list: { id: string }[]) => list.map((f) => f.id).sort();
const serverFood = () => ids((rows.get('food:' + today)?.data as FoodEntry[] | null) ?? []);
/** bitta qurilma holati (JSON nusxa: funksiyalar store da qoladi) */
const snap = () => JSON.parse(JSON.stringify(S()));
const device = (st: ReturnType<typeof snap>) => useStore.setState({ ...st, setDeltaMeso: st.setDeltaMeso });

beforeEach(() => {
  rows.clear();
  S().reset();
  S().setProfile(profile);
});

describe('sinxronlash', () => {
  it('chiqib qayta kirilganda akkauntsiz yozilgan ovqat yo‘qolmaydi va serverga yetadi', async () => {
    S().setAccount(acc);
    S().addFood(food('breakfast', 0));
    await syncNow();
    expect(S().sync.cursor).toBeGreaterThan(0);
    S().setAccount(null); // chiqish yoki 401 → setAccount(null)
    expect(S().sync.cursor).toBeGreaterThan(0);
    S().addFood(food('lunch', 1));
    S().setAccount(acc);
    await syncNow();
    expect(ids(S().food)).toEqual(['breakfast', 'lunch']);
    expect(serverFood()).toEqual(['breakfast', 'lunch']);
  });

  it('akkauntsiz o‘chirilgan mashg‘ulot qayta kirganda tirilmaydi', async () => {
    S().setAccount(acc);
    const t = new Date().toISOString();
    useStore.setState({ logs: [{ id: 'L1', title: 'x', startedAt: t, finishedAt: t, durationMin: 40, exercises: [{ exerciseId: 'bench-press', sets: [{ kg: 60, reps: 8, done: true }] }] }] });
    await syncNow();
    S().setAccount(null);
    S().deleteLog('L1');
    S().setAccount(acc);
    await syncNow();
    expect(S().logs.map((l) => l.id)).toEqual([]);
    expect(rows.get('log:L1')?.deleted).toBe(true);
  });

  it('boshqa akkauntga kirilsa sinxron holati boshidan boshlanadi', async () => {
    S().setAccount(acc);
    await syncNow();
    expect(S().sync.cursor).toBeGreaterThan(0);
    S().setAccount(null);
    S().setAccount(acc2);
    expect(S().sync.cursor).toBe(0);
    expect(S().sync.uid).toBe('u2');
  });

  it('ikki qurilma bir kunda ovqat yozsa — hammasi saqlanadi', async () => {
    // A qurilma
    S().setAccount(acc);
    S().addFood(food('breakfastA', 0));
    await syncNow();
    const devA = snap();
    // B qurilma: kirib, nonushtani oladi va kechki ovqat yozadi
    S().reset();
    S().setProfile(profile);
    S().setAccount(acc);
    await syncNow();
    expect(ids(S().food)).toEqual(['breakfastA']);
    S().addFood(food('dinnerB', 2));
    await tick();
    await syncNow();
    const devB = snap();
    // A (oflayn edi): tushlik yozadi, keyin sinxronlanadi
    device(devA);
    S().addFood(food('lunchA', 1));
    await tick();
    await syncNow();
    expect(ids(S().food)).toEqual(['breakfastA', 'dinnerB', 'lunchA']);
    expect(serverFood()).toEqual(['breakfastA', 'dinnerB', 'lunchA']);
    // B yana sinxronlanadi — tushlik keladi, kechki ovqat qoladi
    device(devB);
    await syncNow();
    expect(ids(S().food)).toEqual(['breakfastA', 'dinnerB', 'lunchA']);
  });

  it('bir qurilmada o‘chirilgan ovqat boshqasida ham o‘chadi (tirilmaydi)', async () => {
    S().setAccount(acc);
    S().addFood(food('a', 0));
    S().addFood(food('b', 1));
    await syncNow();
    const devA = snap();
    S().reset();
    S().setProfile(profile);
    S().setAccount(acc);
    await syncNow();
    S().removeFood('a');
    await tick();
    await syncNow();
    expect(serverFood()).toEqual(['b']);
    device(devA);
    S().addFood(food('c', 2));
    await tick();
    await syncNow();
    expect(ids(S().food)).toEqual(['b', 'c']);
    expect(serverFood()).toEqual(['b', 'c']);
  });

  it('meta: bir qurilmada suv, boshqasida sozlama — ikkalasi ham saqlanadi, suv jamlanadi', async () => {
    S().setAccount(acc);
    S().addWater(250);
    await syncNow();
    const devA = snap();
    S().reset();
    S().setProfile(profile);
    S().setAccount(acc);
    await syncNow();
    S().addWater(500);
    S().setSettings({ sound: false });
    useStore.setState({ setDeltaMeso: 2, setDelta: { chest: 1 } });
    await tick();
    await syncNow();
    device(devA);
    S().addWater(250);
    S().completeLesson('lesson-x');
    await tick();
    await syncNow();
    const d = Object.keys(S().water)[0];
    expect(S().water[d]).toBe(1000); // 250 + 500 (B) + 250 (A)
    expect(S().settings.sound).toBe(false);
    expect(S().lessonsDone).toContain('lesson-x');
    expect(S().setDeltaMeso).toBe(2);
    expect(S().setDelta).toEqual({ chest: 1 });
  });

  it('suv: ikkala qurilma bir kunga noldan qo‘shsa — jamlanadi (kattasi emas)', async () => {
    S().setAccount(acc);
    S().setSettings({ sound: false });
    await syncNow();
    const devA = snap();
    S().reset();
    S().setProfile(profile);
    S().setAccount(acc);
    await syncNow();
    S().addWater(750);
    await tick();
    await syncNow();
    device(devA);
    S().addWater(500);
    await tick();
    await syncNow();
    const d = Object.keys(S().water)[0];
    expect(S().water[d]).toBe(1250);
  });

  it('zaxiradan tiklash akkauntdan chiqarmaydi; bulutdagi boshqa mashg‘ulotlar o‘chmaydi, tiklangan profil ustun', async () => {
    S().setAccount(acc);
    const t = new Date(Date.now() - 86400e3).toISOString();
    const log = (id: string) => ({ id, title: id, startedAt: t, finishedAt: t, durationMin: 40, exercises: [{ exerciseId: 'bench-press', sets: [{ kg: 60, reps: 8, done: true }] }] });
    useStore.setState({ logs: [log('old')] });
    const backup = exportData();
    useStore.setState({ logs: [log('old'), log('new')] });
    S().updateProfile({ name: 'Yangi ism' });
    await syncNow();
    expect(rows.has('log:new')).toBe(true);
    // tiklash serverdagi yozuvdan keyinroq bo‘lsin: bir millisekundga tushsa, vaqtlar teng chiqib test tasodifan yiqilardi
    await tick();
    expect(S().importData(backup)).toBe(true);
    expect(S().account?.user.id).toBe('u1');
    expect(S().profile?.name).toBe('A');
    await tick();
    await syncNow();
    expect(
      S()
        .logs.map((l) => l.id)
        .sort(),
    ).toEqual(['new', 'old']);
    expect(rows.get('log:new')?.deleted).toBe(false);
    expect((rows.get('profile:me')?.data as Profile).name).toBe('A');
  });

  it('sinxron davom etayotganda zaxiradan tiklansa — bulutdagi boshqa mashg‘ulotlar o‘chirilmaydi', async () => {
    S().setAccount(acc);
    const t = new Date(Date.now() - 86400e3).toISOString();
    const log = (id: string) => ({ id, title: id, startedAt: t, finishedAt: t, durationMin: 40, exercises: [{ exerciseId: 'bench-press', sets: [{ kg: 60, reps: 8, done: true }] }] });
    useStore.setState({ logs: [log('old')] });
    const backup = exportData();
    useStore.setState({ logs: [log('old'), log('new')] });
    await syncNow();
    S().updateProfile({ name: 'Yangi ism' });
    const inFlight = syncNow();
    expect(S().importData(backup)).toBe(true);
    await inFlight;
    await tick();
    await syncNow();
    expect(rows.get('log:new')?.deleted).toBe(false);
    expect(S().logs.map((l) => l.id).sort()).toEqual(['new', 'old']);
  });

  it('davom etayotgan mashg‘ulot: boshqa qurilmada tiklanadi, tugatilsa u yerda ham yopiladi', async () => {
    S().setAccount(acc);
    const day = S().program!.days[0];
    S().startWorkout(day, day.exercises);
    S().updateSet(0, 0, { kg: 40, reps: 8, done: true });
    await tick();
    await syncNow();
    expect(rows.get('active:current')?.deleted).toBe(false);
    const devA = snap();
    // B qurilma (yangi telefon): mashg'ulot va bajarilgan set tiklanadi
    S().reset();
    S().setProfile(profile);
    S().setAccount(acc);
    await syncNow();
    expect(S().active?.log.id).toBe(devA.active.log.id);
    expect(S().active?.log.exercises[0].sets[0]).toMatchObject({ kg: 40, reps: 8, done: true });
    // B da yana bitta set va tugatish
    S().updateSet(0, 1, { kg: 40, reps: 7, done: true });
    await tick();
    const log = S().finishWorkout();
    await tick();
    await syncNow();
    expect(rows.get('active:current')?.deleted).toBe(true);
    // A qurilma: mashg'ulot yopiladi, tugagan mashg'ulot tarixda
    device(devA);
    await syncNow();
    expect(S().active).toBeNull();
    expect(S().logs.map((l) => l.id)).toContain(log!.id);
  });

  it('boshqa qurilmadan kelgan mashg‘ulot qaytarib yuborilmaydi (kalit tartibi boshqa), qo‘lda kiritilgan 0 kg saqlanadi', async () => {
    S().setAccount(acc);
    const t0 = Date.now() - 60_000;
    const log = {
      id: 'lg1',
      title: 'A',
      startedAt: '2026-10-28T10:00:00.000Z',
      finishedAt: '2026-10-28T11:00:00.000Z',
      durationMin: 60,
      exercises: [{ exerciseId: 'pushup', sets: [{ reps: 12, done: true, kgSet: true, kg: 0, rir: 2 }] }],
    };
    rows.set('log:lg1', { kind: 'log', id: 'lg1', data: log, updated_at: t0, deleted: false, seq: ++seq });
    await syncNow();
    expect(S().logs.find((l) => l.id === 'lg1')?.exercises[0].sets[0]).toMatchObject({ kg: 0, kgSet: true, done: true });
    await tick();
    await syncNow();
    expect(rows.get('log:lg1')?.updated_at).toBe(t0);
  });

  it('bulutdan kelgan buzuq mashg‘ulot qurilmani yiqitmaydi', async () => {
    S().setAccount(acc);
    rows.set('active:current', { kind: 'active', id: 'current', data: { plan: 'x', index: 'y' }, updated_at: Date.now(), deleted: false, seq: 999 });
    await syncNow();
    expect(S().active).toBeNull();
  });

  it('hafta ko‘chirishlari boshqa qurilmaga o‘tadi; buzuq qiymat tozalanadi', async () => {
    S().setAccount(acc);
    await syncNow();
    const devA = snap();
    S().setWeekMoves({ week: '2026-10-26', moves: { d1: 3 } });
    await tick();
    await syncNow();
    device(devA);
    await syncNow();
    expect(S().weekMoves).toEqual({ week: '2026-10-26', moves: { d1: 3 } });
    // eski yoki buzuq mijoz yozgan qiymat
    const meta = rows.get('meta:state')!;
    rows.set('meta:state', { ...meta, data: { ...(meta.data as object), weekMoves: { week: 'yo‘q', moves: { d1: 9 } } }, updated_at: Date.now() + 1000, seq: 1000 });
    await syncNow();
    expect(S().weekMoves).toBeUndefined();
  });

  it('kunlik maqsadlar bulutga yoziladi (bot karta uchun o‘qiydi); buzuq qiymat tozalanadi', async () => {
    S().setAccount(acc);
    S().setTargets({ kcal: 2400, waterMl: 2000, waterTrainMl: 500 });
    await tick();
    await syncNow();
    expect((rows.get('meta:state')?.data as { targets: unknown }).targets).toEqual({ kcal: 2400, waterMl: 2000, waterTrainMl: 500 });
    const meta = rows.get('meta:state')!;
    rows.set('meta:state', { ...meta, data: { ...(meta.data as object), targets: { kcal: -5, waterMl: 'x' } }, updated_at: Date.now() + 1000, seq: 2000 });
    await syncNow();
    expect(S().targets).toBeUndefined();
  });

  it('boshqa oynada saqlangan holat olinganda hujjatlar «tahrirlangan» deb belgilanmaydi (oynalar bir-birini aylantirmaydi)', async () => {
    const g = globalThis as Record<string, unknown>;
    const mem = new Map<string, string>();
    const noop = () => {};
    g.localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) };
    g.document = { addEventListener: noop, removeEventListener: noop, visibilityState: 'visible' };
    g.window = { addEventListener: noop, removeEventListener: noop };
    const stop = startAutoSync();
    try {
      const t = new Date(Date.now() - 86400e3).toISOString();
      useStore.setState({ logs: [{ id: 'l1', title: 'l1', startedAt: t, finishedAt: t, durationMin: 40, exercises: [] }] });
      const before = { ...S().sync.edited };
      // boshqa oyna xuddi shu holatni qayta yozdi (yangi obyektlar)
      rehydrateFromOtherTab();
      expect(S().sync.edited).toEqual(before);
    } finally {
      stop();
      delete g.localStorage;
      delete g.document;
      delete g.window;
    }
  });

  it('internet yo‘q — xato matni o‘zbekcha va nuqtasiz (sahifada «..» chiqmasin)', async () => {
    S().setAccount(acc);
    const ok = globalThis.fetch;
    vi.stubGlobal('fetch', async () => {
      throw new TypeError('Failed to fetch');
    });
    try {
      await syncNow();
    } finally {
      vi.stubGlobal('fetch', ok);
    }
    expect(S().sync.status).toBe('error');
    expect(S().sync.error).toBe('Internet yo‘q. Ulanish tiklangach qayta urinib ko‘ring');
  });

  it('tahrir vaqti: qaysi hujjat o‘zgargani aniqlanadi', () => {
    const prev = S();
    S().addFood(food('x', 0));
    const t = new Date().toISOString();
    useStore.setState({ logs: [{ id: 'L9', title: 'x', startedAt: t, finishedAt: t, durationMin: 1, exercises: [] }] });
    S().addWater(250);
    expect(touchedDocs(S(), prev).sort()).toEqual(['food:' + today, 'log:L9', 'meta:state']);
  });

  it('mergeFood: uch tomonlama', () => {
    const e = (id: string) => food(id, 0);
    // base: a,b · server: a,c (b o'chirilgan, c qo'shilgan) · qurilma: a,b,d (d qo'shilgan)
    expect(ids(mergeFood([e('a'), e('c')], [e('a'), e('b'), e('d')], ['a', 'b']))).toEqual(['a', 'c', 'd']);
    // base yo'q — birlashma
    expect(ids(mergeFood([e('a')], [e('b')], undefined))).toEqual(['a', 'b']);
  });
});
