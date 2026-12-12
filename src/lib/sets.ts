// Tayyor to'plamlar mantiqi: toifalar, foydalanuvchi jihozi va cheklovlariga moslash (mashqni eng yaqin muqobiliga almashtirish),
// mashg'ulot rejasi, «Sizga mos» tavsiyasi va foydalanuvchining o'z to'plamlari.
import { HOME_EQUIPMENT, ROUTINES, itemRest, routineExercises, type Routine, type RoutineFocus, type RoutineItem, type RoutineKind } from '../data/routines';
import { alternatives, exerciseMinutes, hasEquipment, isSafe, swapPlanned } from '../engine/program';
import { EXERCISE_MAP } from '../data/exercises';
import { MAX_MY_EXERCISES, MAX_MY_ROUTINES, MY_TITLE_MAX } from '../store/sanitize';
import type { EquipmentId, Exercise, MyRoutine, PlannedExercise, Profile } from '../types';

/** Toifa: tur yoki «Ayollar» (har xil turdagi, ayollar uchun tuzilgan to'plamlar) */
export type SetCat = RoutineKind | 'women';
export const CAT_INFO: Record<SetCat, { label: string; title: string; sub?: string; text: string }> = {
  gym: { label: 'Zal', title: 'Zalda', text: 'Sinalgan bo‘linmalar: butun tana, yuqori va pastki, itarish, tortish, oyoq. Zalingizda yo‘q jihozli mashq eng yaqin muqobiliga almashadi.' },
  home: { label: 'Uyda', title: 'Uyda', text: 'Kam jihoz bilan yoki umuman jihozsiz. Setlar odatdagi mashg‘ulot kabi yoziladi va natijalaringizda ko‘rinadi.' },
  women: { label: 'Ayollar', title: 'Ayollar uchun', text: 'Dumba, oyoq, qomat va butun tana. Mushak ayollarda ham xuddi shu tamoyil bilan o‘sadi — «yengil vazn bilan tonus» degan alohida usul yo‘q.' },
  express: { label: 'Tezkor', title: 'Tezkor', sub: '15 daqiqagacha', text: 'Vaqt kam kuni: jihozsiz, qisqa tanaffusli. Hech narsa qilmagandan ko‘ra ancha yaxshi.' },
  cardio: { label: 'Kardio', title: 'Kardio', text: 'Intervallar, arg‘amchi va yurish. Kuch mashg‘ulotidan keyin yoki alohida kuni.' },
  stretch: { label: 'Cho‘zilish', title: 'Cho‘zilish', text: 'Taymer bilan, gilamcha ustida. Har pozada sekin nafas oling: og‘riq emas, yoqimli tortilish (10 balldan 4–6).' },
  health: {
    label: 'Sog‘liq',
    title: 'Sog‘liq uchun',
    text: 'Shifokor va fizioterapevtlar tavsiyasiga asoslangan to‘plamlar. Har birida manba, kimga mumkin emasligi va qachon to‘xtash kerakligi yozilgan. Ular davolash o‘rnini bosmaydi — shifokoringiz bilan kelishing.',
  },
};
const CAT_ORDER: SetCat[] = ['gym', 'home', 'women', 'express', 'cardio', 'stretch', 'health'];
/** Toifalar tartibi: ayol profilida «Ayollar» birinchi, erkak profilida — oxirida */
export function catOrder(sex?: Profile['sex']): SetCat[] {
  if (!sex) return CAT_ORDER;
  const rest = CAT_ORDER.filter((c) => c !== 'women');
  return sex === 'female' ? ['women', ...rest] : [...rest, 'women'];
}
export const isSetCat = (v: unknown): v is SetCat => typeof v === 'string' && v in CAT_INFO;
export const inCat = (r: Routine, c: SetCat) => (c === 'women' ? !!r.women : r.kind === c);
export const routinesIn = (c: SetCat, list: Routine[] = ROUTINES) => list.filter((r) => inCat(r, c));

export interface RoutineRow {
  item: RoutineItem;
  /** bajariladigan mashq (almashtirilgan bo'lsa — muqobili) */
  ex: Exercise;
  /** almashtirilgan asl mashq */
  from?: Exercise;
  /** almashtirib bo'lmadi: jihoz yo'q yoki cheklovga to'g'ri kelmaydi */
  blocked?: 'equipment' | 'injury';
  pe: PlannedExercise;
}

const notePe = (ex: Exercise) => (ex.timed ? 'Takror o‘rniga soniya' : ex.unilateral ? 'Har tomonga alohida' : undefined);

/** Eng yaqin muqobil: avval shu harakat turidan (asosiy mashqlar, keyin katalog), bo'lmasa — shu mushakning o'xshash mashqi */
function pickAlt(ex: Exercise, p: Profile, eq: Profile['equipment'], used: Set<string>): Exercise | null {
  const ok = (c: Exercise) => !used.has(c.id) && !c.kind && hasEquipment(c, eq) && isSafe(c, p) && c.level <= Math.max(ex.level, 2);
  const cands = alternatives(ex.id, p).filter(ok);
  const same = cands.filter((c) => c.pattern === ex.pattern);
  return (
    same.find((c) => !c.lib && !!c.timed === !!ex.timed) ??
    same.find((c) => !!c.timed === !!ex.timed) ??
    same[0] ??
    cands.find((c) => !c.lib && c.mechanics === ex.mechanics && c.primary[0] === ex.primary[0]) ??
    cands.find((c) => !c.lib && c.primary[0] === ex.primary[0]) ??
    null
  );
}

/**
 * To'plam mashqlari foydalanuvchiga moslab: zal to'plamida zalda yo'q jihozli mashq, har qanday kuch to'plamida esa
 * cheklovga (jarohatga) to'g'ri kelmaydigan mashq eng yaqin muqobiliga almashadi. Uy to'plamiga zal trenajyori qo'yilmaydi —
 * muqobil faqat to'plamning o'z jihozi bilan. Sog'liq to'plamlari (shifokor tavsiyasi) va cho'zilish o'zgarmaydi.
 */
export function routineRows(r: Routine, p?: Profile | null): RoutineRow[] {
  const base = routineExercises(r);
  const plan = (item: RoutineItem, ex: Exercise): PlannedExercise => ({
    exerciseId: ex.id,
    sets: item.sets ?? 3,
    repMin: item.reps?.[0] ?? 10,
    repMax: item.reps?.[1] ?? 12,
    rir: 2,
    restSec: itemRest(r, item),
    ...(notePe(ex) ? { note: notePe(ex) } : {}),
    ...(item.scheme ? { scheme: item.scheme } : {}),
  });
  if (!p || r.kind === 'stretch' || r.kind === 'health') return base.map(({ item, ex }) => ({ item, ex, pe: plan(item, ex) }));
  const gym = r.kind === 'gym';
  const eq = gym ? p.equipment : r.needs;
  const can = (ex: Exercise) => isSafe(ex, p) && (!gym || hasEquipment(ex, eq));
  const used = new Set(base.filter(({ ex }) => can(ex)).map(({ ex }) => ex.id));
  return base.map(({ item, ex }) => {
    const pe = plan(item, ex);
    if (can(ex)) return { item, ex, pe };
    const alt = pickAlt(ex, p, eq, used);
    if (!alt) return { item, ex, pe, blocked: isSafe(ex, p) ? ('equipment' as const) : ('injury' as const) };
    used.add(alt.id);
    return { item, ex: alt, from: ex, pe: swapPlanned(pe, alt, p) };
  });
}

/** Mashg'ulot rejasi (startWorkout uchun): cheklovga to'g'ri kelmaydigan va almashtirib bo'lmagan mashqlar kirmaydi */
export const routinePlan = (r: Routine, p?: Profile | null): PlannedExercise[] =>
  routineRows(r, p)
    .filter((x) => x.blocked !== 'injury')
    .map((x) => x.pe);

/** uyda ham bo'ladigan jihozlar: uy to'plamlari jihozi, skameyka, brus, arg'amchi */
const HOME_LIKE: EquipmentId[] = [...HOME_EQUIPMENT, 'bench', 'inclineBench', 'declineBench', 'dipBars', 'jumpRope', 'plates', 'trx', 'rings', 'medBall'];
/** Foydalanuvchida zal jihozi bormi (shtanga, blok, trenajyor…) — yo'q bo'lsa tavsiyalar uy to'plamlaridan */
export const hasGym = (p: Pick<Profile, 'equipment'>) => p.equipment.some((e) => !HOME_LIKE.includes(e));

/** ikkinchi tavsiya — birinchisini to'ldiradigan qism: yuqori ↔ pastki, itarish ↔ tortish, butun tanaga — yana bir butun tana */
const PAIR: Partial<Record<RoutineFocus, RoutineFocus[]>> = { full: ['full'], upper: ['lower', 'glutes'], lower: ['upper'], glutes: ['upper'], push: ['pull'], pull: ['push'], arms: ['lower'], core: ['full'] };

/**
 * «Sizga mos»: 4 tagacha to'plam — asosiy kuch mashg'uloti (zal yoki uy), uni to'ldiradigan ikkinchisi (ayol profilida — ayollar
 * to'plami ustun), qisqa mashg'ulot (ozish maqsadida — kardio) va cho'zilish. Daraja, jihoz va cheklovlar hisobga olinadi.
 */
export function recommendRoutines(p: Profile, list: Routine[] = ROUTINES): Routine[] {
  const lvl = p.level === 'beginner' ? 1 : p.level === 'intermediate' ? 2 : 3;
  const female = p.sex === 'female';
  const gym = hasGym(p);
  const rowsOf = (r: Routine) => routineRows(r, p);
  const fit = (r: Routine) => {
    let s = r.level === lvl || r.level === Math.min(lvl, 2) ? 3 : r.level < lvl ? 1 : r.level - lvl >= 2 ? -8 : -3;
    const rows = rowsOf(r);
    s -= rows.filter((x) => x.blocked).length * 3 + rows.filter((x) => x.from).length;
    if (r.kind !== 'gym' && r.needs.some((n) => !p.equipment.includes(n))) s -= 6;
    return s;
  };
  const goal = (r: Routine) => {
    if (p.goal === 'strength') return r.id.startsWith('gym-5x5') || r.id === 'gym-full-barbell' ? 2 : 0;
    if (lvl === 1 || p.goal === 'health') return r.focus === 'full' ? 2 : 0;
    return r.focus === 'full' ? 0 : 1;
  };
  // ayollar to'plami: ayol profilida ustun, erkak profilida — oxirgi navbatda
  const sex = (r: Routine, bonus: number) => (r.women ? (female ? bonus : -4) : 0);
  const best = (pool: Routine[], score: (r: Routine) => number, skip: Routine[] = []) =>
    pool
      .filter((r) => !skip.includes(r))
      .map((r, i) => ({ r, s: score(r), i }))
      .sort((a, b) => b.s - a.s || a.i - b.i)[0]?.r;
  // zal yo'q: uy to'plamlari va o'zgarishsiz bajarsa bo'ladigan zal to'plamlari (masalan, gantel va skameyka bilan)
  const strength = list.filter((r) => (gym ? r.kind === 'gym' : r.kind === 'home' || (r.kind === 'gym' && rowsOf(r).every((x) => !x.from && !x.blocked))));
  const out: Routine[] = [];
  const add = (r?: Routine) => {
    if (r && !out.includes(r)) out.push(r);
  };
  // 1) asosiy: daraja va maqsad hal qiladi
  add(best(strength, (r) => fit(r) + goal(r) + sex(r, 1)));
  // 2) ikkinchisi: birinchisini to'ldiradigan qism
  const first = out[0]?.focus;
  const pair = (r: Routine) => (first && r.focus && PAIR[first]?.includes(r.focus) ? 3 : r.focus !== first ? 1 : 0);
  add(best(strength, (r) => fit(r) + pair(r) + sex(r, 3), out));
  // 3) qisqa: ozish maqsadida kardio, boshqalarga — tezkor butun tana
  const short = (kind: RoutineKind) => best(list.filter((r) => r.kind === kind && !r.women), (r) => fit(r) + (r.focus === 'full' ? 1 : 0));
  // (kardio to'plamlari katalog mashqlari bilan — katalogsiz yig'ilishda yo'q; u holda tezkor to'plam)
  add((p.goal === 'fatLoss' && short('cardio')) || short('express'));
  // 4) cho'zilish
  add(list.find((r) => r.id === 'stretch-full') ?? list.find((r) => r.kind === 'stretch'));
  return out;
}

/* ---------- foydalanuvchining o'z to'plamlari ---------- */

export { MAX_MY_EXERCISES, MAX_MY_ROUTINES, MY_TITLE_MAX };

/** O'z to'plamining taxminiy vaqti (daqiqa) — isinishsiz, mashqlar yig'indisi */
export function myRoutineMinutes(m: Pick<MyRoutine, 'exercises'>): number {
  const min = m.exercises.reduce((a, pe) => a + exerciseMinutes(pe, EXERCISE_MAP[pe.exerciseId]), 0);
  return min < 20 ? Math.max(1, Math.round(min)) : Math.round(min / 5) * 5;
}

/** Mavjud mashqlar (katalogdan olib tashlangan mashq ko'rsatilmaydi) */
export const myRoutineExercises = (m: Pick<MyRoutine, 'exercises'>) =>
  m.exercises.flatMap((pe) => (EXERCISE_MAP[pe.exerciseId] ? [{ pe, ex: EXERCISE_MAP[pe.exerciseId] }] : []));

/** Yangi to'plam nomi: «Mening to‘plamim», «Mening to‘plamim 2»… — band bo'lmagan birinchisi */
export function nextMyTitle(existing: Pick<MyRoutine, 'title'>[], base = 'Mening to‘plamim'): string {
  const taken = new Set(existing.map((m) => m.title.trim().toLowerCase()));
  if (!taken.has(base.toLowerCase())) return base;
  for (let n = 2; ; n++) if (!taken.has(`${base} ${n}`.toLowerCase())) return `${base} ${n}`;
}

const newId = () => `m${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export function newMyRoutine(title: string, exercises: PlannedExercise[], from?: string): MyRoutine {
  const now = new Date().toISOString();
  return { id: newId(), title: title.trim().slice(0, MY_TITLE_MAX) || 'Mening to‘plamim', exercises: exercises.slice(0, MAX_MY_EXERCISES), createdAt: now, updatedAt: now, ...(from ? { from } : {}) };
}

/** Tayyor to'plamdan nusxa: foydalanuvchiga moslangan mashqlar bilan (cho'zilish va sog'liq to'plamlaridan nusxa olinmaydi) */
export function copyOfRoutine(r: Routine, p: Profile | null | undefined, existing: Pick<MyRoutine, 'title'>[]): MyRoutine {
  return newMyRoutine(nextMyTitle(existing, r.title.slice(0, MY_TITLE_MAX - 4)), routinePlan(r, p), r.id);
}
