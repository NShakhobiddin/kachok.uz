// «AI bilan tuzish»: istakdan (engine/wish.ts) mashg'ulot yoki haftalik reja. Mashqlarni AI emas, ilovaning o'z qoidalari tanlaydi:
// bir martalik — «Tez mashg'ulot» (lib/quick.ts: og'riq, sog'liq, daraja va jihoz qoidalari bilan), doimiy — dastur tuzuvchi (engine/program.ts).
// Katta vaznda mashq kam, dam uzoq: vaqtga haqiqatan sig'adigani qo'yiladi (isinish bilan).
import { EQUIPMENT, GROUPS, INJURIES } from '../data/catalog';
import { EXERCISE_MAP } from '../data/exercises';
import { riskOf } from '../data/safety';
import { DEFAULT_DAYS, estimateMinutes, generateProgram, manualPlanned } from '../engine/program';
import { cautious } from '../engine/rules';
import { resizeSplit } from '../engine/split';
import { clampNow, nearSession, PART_MUSCLES, type Wish, type WishLoad, type WishPart } from '../engine/wish';
import type { EquipmentId, Exercise, Goal, Injury, MuscleGroup, PlannedExercise, Profile, Program, WorkoutDay, WorkoutLog } from '../types';
import { FOCUS_NAME, MIN_PER_SET, quickPick, type Focus, type QuickItem, type QuickPart } from './quick';
import { hasGym } from './sets';

export const PART_NAME: Record<WishPart, string> = { ...FOCUS_NAME, upper: 'Yuqori tana', lower: 'Oyoqlar', chest: 'Ko‘krak', back: 'Orqa', shoulders: 'Yelka', biceps: 'Bitseps', triceps: 'Triseps' };
export const PART_IDS: WishPart[] = ['full', 'upper', 'lower', 'glutes', 'arms', 'core', 'chest', 'back', 'shoulders', 'biceps', 'triceps'];
export const LOAD_NAME: Record<WishLoad | 'normal', string> = { normal: 'Odatdagi vazn', heavy: 'Katta vazn', light: 'Yengil' };
export const GOAL_SHORT: Record<Goal, string> = { fatLoss: 'Ozish', muscle: 'Mushak', strength: 'Kuch', recomp: 'Shakl', health: 'Sog‘liq' };
const FULL_GYM: EquipmentId[] = EQUIPMENT.map((e) => e.id);
const FOCI: readonly string[] = ['full', 'upper', 'lower', 'glutes', 'arms', 'core'];
const UPPER: MuscleGroup[] = ['chest', 'back', 'shoulders', 'biceps', 'triceps'];
const LOWER: MuscleGroup[] = ['quads', 'hamstrings', 'glutes', 'calves'];

export const partsText = (parts: WishPart[]) => parts.map((p, i) => (i ? PART_NAME[p].toLowerCase() : PART_NAME[p])).join(', ');

// ─── Joy va jihoz ───

export type WishPlace = NonNullable<Wish['place']>;
export const placeOf = (w: Wish, p: Profile): WishPlace => w.place ?? (hasGym(p) ? 'gym' : 'home');
/** zal — profildagi zal jihozlari (uy profilida — to'liq zal); uy — aytilgan jihoz, bo'lmasa profildagi uy jihozlari yoki jihozsiz */
export function gearOf(w: Wish, p: Profile): EquipmentId[] {
  if (placeOf(w, p) === 'gym') return hasGym(p) ? p.equipment : FULL_GYM;
  return w.gear ?? (hasGym(p) ? [] : p.equipment);
}
export function placeText(w: Wish, p: Profile): string {
  if (placeOf(w, p) === 'gym') return 'Zal';
  const g = gearOf(w, p);
  return !g.length ? 'Uy, jihozsiz' : g.length === 1 && g[0] === 'dumbbells' ? 'Uy, gantel' : 'Uy, jihoz bilan';
}

// ─── Cheklovlar ───

/** profildagi cheklov ham, gapda aytilgani ham */
export const painOf = (w: Wish, p: Profile): Injury[] => INJURIES.map((i) => i.id).filter((i) => p.injuries.includes(i) || w.pain.includes(i));
const JOINT_SHORT: Record<Injury, string> = { lowerBack: 'Bel', knee: 'Tizza', shoulder: 'Yelka', elbow: 'Tirsak', wrist: 'Bilak', hip: 'Tos-son', neck: 'Bo‘yin' };
export const painText = (list: Injury[]) => (list.length ? `${list.map((i, n) => (n ? JOINT_SHORT[i].toLowerCase() : JOINT_SHORT[i])).join(', ')} ehtiyot` : 'Og‘riq yo‘q');
/** kasallik yoki homiladorlik aytilgan: shu safar eng ehtiyotkor qoida (profilga yozilmaydi — u yerda o'zi belgilaydi) */
const flagsOf = (w: Wish, p: Profile) => (w.care ? [...new Set([...(p.healthFlags ?? []), '6'])] : p.healthFlags);

// ─── Hozir uchun ───

/** Qism aytilmagan: bugungi rejadagi qism; reja bo'lmasa — kecha va bugun ishlagani dam oladi; aks holda butun tana */
export function defaultPart(day: WorkoutDay | null, logs: WorkoutLog[], now: Date): WishPart {
  const side = (ids: string[]): WishPart | null => {
    const g = ids.map((id) => EXERCISE_MAP[id]?.primary.flatMap((m) => (Object.keys(GROUPS) as MuscleGroup[]).filter((k) => GROUPS[k].muscles.includes(m)))[0]).filter((x): x is MuscleGroup => !!x);
    const up = g.filter((x) => UPPER.includes(x)).length;
    const low = g.filter((x) => LOWER.includes(x)).length;
    return up + low === 0 ? null : low === 0 ? 'upper' : up === 0 ? 'lower' : 'full';
  };
  if (day) return side(day.exercises.map((e) => e.exerciseId)) ?? 'full';
  const since = now.getTime() - 36 * 3600_000;
  const recent = side(logs.filter((l) => l.finishedAt && new Date(l.startedAt).getTime() >= since).flatMap((l) => l.exercises.map((e) => e.exerciseId)));
  return recent === 'upper' ? 'lower' : recent === 'lower' ? 'upper' : 'full';
}

const PART_ORDER: QuickPart[] = ['legs', 'glutes', 'chest', 'back', 'shoulders', 'biceps', 'triceps', 'core'];
const PART_SLOTS: Record<WishPart, QuickPart[]> = {
  full: [],
  upper: ['chest', 'back', 'shoulders'],
  lower: ['legs', 'glutes'],
  glutes: ['glutes'],
  arms: ['biceps', 'triceps'],
  core: ['core'],
  chest: ['chest'],
  back: ['back'],
  shoulders: ['shoulders'],
  biceps: ['biceps'],
  triceps: ['triceps'],
};

export interface NowPlan {
  items: PlannedExercise[];
  minutes: number;
  sets: number;
  title: string;
  /** qisqa izohlar: nega aynan shunday (so'ralgani bajarilmagan yoki o'zgargan bo'lsa) */
  notes: string[];
  light: boolean;
  equipment: EquipmentId[];
}

const loaded = (ex: Exercise) => ex.loadType !== 'bodyweight' && ex.loadType !== 'band' && !ex.timed && !ex.repRange;
/** katta vazn dozasi: shtanga va trenajyor — 4–6 marta, gantel va girya — 5–8; boshlovchi — 6–8 va 3 marta zaxira */
function heavyDose(ex: Exercise, p: Profile, minutes: number): PlannedExercise {
  const free = ex.loadType === 'dumbbell' || ex.loadType === 'kettlebell';
  const base = manualPlanned(ex, p);
  if (ex.mechanics !== 'compound') return { ...base, sets: minutes <= 15 ? 2 : 3, repMin: 8, repMax: 10, rir: 2, restSec: 120 };
  const sets = minutes <= 15 ? 2 : 3;
  if (p.level === 'beginner') return { ...base, sets, repMin: 6, repMax: 8, rir: 3, restSec: 150 };
  return { ...base, sets, repMin: free ? 5 : 4, repMax: free ? 8 : 6, rir: 2, restSec: free ? 150 : 180 };
}

function heavyItems(pool: QuickItem[], p: Profile, minutes: number): PlannedExercise[] {
  // bitseps, triseps: ko'p bo'g'imli mashq yo'q — yakkalovchi 8–10 marta (bo'g'imga bundan og'iri tavsiya qilinmaydi)
  const big = pool.filter(({ ex }) => ex.mechanics === 'compound' && loaded(ex));
  const main = big.length ? big : pool.filter(({ ex }) => loaded(ex));
  const out: PlannedExercise[] = [];
  let hard = 0;
  // 2 daqiqagacha oshsa bo'ladi: 30 daqiqaga 2 ta mashq, 3 tasi sig'maydi
  const fits = (pe: PlannedExercise) => !out.length || estimateMinutes([...out, pe]) <= minutes + 2;
  for (const { ex } of main) {
    const risky = (riskOf(ex) ?? 1) >= 3;
    if (risky && hard >= (minutes <= 30 ? 1 : 2)) continue;
    const pe = heavyDose(ex, p, minutes);
    if (!fits(pe)) break;
    out.push(pe);
    if (risky) hard++;
  }
  // vaqt qolsa — odatdagi dozada yordamchi mashq
  for (const { ex } of pool) {
    if (out.some((x) => x.exerciseId === ex.id)) continue;
    const pe = { ...manualPlanned(ex, p), sets: minutes <= 15 ? 2 : 3 };
    if (!main.some((m) => m.ex.id === ex.id) && fits(pe)) out.push(pe);
  }
  return out;
}

export const nowMinutes = (w: Wish, p: Profile) => clampNow(w.minutes ?? Math.min(p.sessionMin, placeOf(w, p) === 'gym' ? 60 : 30));

export function planNow(w: Wish, p: Profile, auto: WishPart = 'full', shift = 0): NowPlan {
  const equipment = gearOf(w, p);
  // vaqt aytilmasa: zalda — odatdagi mashg'uloti qancha bo'lsa, uyda — yarim soat
  const minutes = nowMinutes(w, p);
  const parts = w.parts.length ? w.parts : [auto];
  const healthFlags = flagsOf(w, p);
  const injuries = painOf(w, p);
  const who = { ...p, healthFlags };
  const care = cautious({ healthFlags });
  const single = parts.length === 1 && FOCI.includes(parts[0]) ? (parts[0] as Focus) : undefined;
  const pick = (m: number) =>
    quickPick({
      focus: single ?? 'full',
      parts: single ? undefined : PART_ORDER.filter((s) => parts.some((x) => PART_SLOTS[x].includes(s))),
      minutes: m,
      equipment,
      injuries,
      healthFlags,
      level: p.level,
      shift,
      sex: p.sex,
    });
  const notes: string[] = [];
  const title = `Tez mashg‘ulot · ${partsText(parts).toLowerCase()}`;
  const done = (items: PlannedExercise[], min: number, light = false): NowPlan => {
    if (items.length && w.minutes !== undefined && min < minutes - 7) notes.push(`Bu jihoz va qismga ${items.length} ta mashq yetarli, shuning uchun ${min} daqiqa.`);
    return { items, minutes: min, sets: items.reduce((a, x) => a + x.sets, 0), title, notes, light, equipment };
  };
  if (w.load === 'heavy') {
    const items = care ? [] : heavyItems(pick(60).items, p, minutes);
    if (items.length && items.some((x) => x.repMax <= 10 && loaded(EXERCISE_MAP[x.exerciseId]))) {
      if (items.length <= 2 && minutes > 15) notes.push('Katta vaznda uzoq dam kerak, shuning uchun mashq kam.');
      if (p.level === 'beginner') notes.push('Boshlovchi uchun 6–8 marta: katta vaznga texnika bilan, asta o‘tiladi.');
      return done(items, estimateMinutes(items));
    }
    notes.push(care ? 'Sog‘liq javoblaringizga ko‘ra katta vazn qo‘yilmadi, odatdagi vaznda.' : 'Katta vazn uchun og‘irlik kerak, bu yerda odatdagi setlar qo‘yildi.');
  }
  const light = w.load === 'light';
  const got = pick(light ? Math.min(60, Math.round((minutes * 1.25) / 5) * 5) : minutes);
  const sets = light ? 2 : got.sets;
  // qisqa mashg'ulotda dam 90 soniyadan oshmaydi — aks holda aytilgan vaqtga sig'maydi
  const items = got.items.map(({ ex }) => {
    const pe = manualPlanned(ex, who);
    return { ...pe, sets, restSec: minutes < 60 ? Math.min(pe.restSec, 90) : pe.restSec };
  });
  return done(items, Math.round(items.length * sets * MIN_PER_SET), light);
}

// ─── Doim shunday ───

export interface ForeverPlan {
  next: Profile;
  program: Program;
  /** o'rtacha daqiqa: eng qisqa va eng uzun kun */
  min: [number, number];
}

export function nextProfile(w: Wish, p: Profile): Profile {
  const days = Math.min(6, Math.max(2, w.weekdays?.length ?? w.days ?? p.daysPerWeek));
  const trainingDays = w.weekdays?.length ? w.weekdays : days === p.daysPerWeek && p.trainingDays.length === days ? p.trainingDays : DEFAULT_DAYS[days];
  const goal = w.goal ?? (w.load === 'heavy' ? 'strength' : p.goal);
  const focus = [...new Set(w.parts.flatMap((x) => PART_MUSCLES[x]))].slice(0, 3);
  const moved = w.place !== undefined || w.gear !== undefined;
  return {
    ...p,
    daysPerWeek: days,
    trainingDays,
    sessionMin: w.minutes === undefined ? p.sessionMin : nearSession(w.minutes),
    equipment: moved ? gearOf(w, p) : p.equipment,
    injuries: painOf(w, p),
    goal,
    // «kuch» deyilsa-yu, uslub qo'lda tanlangan bo'lsa — yangi maqsadga mosi avtomatik tanlanadi
    method: goal !== p.goal ? 'auto' : p.method,
    focus: w.parts.length ? focus : p.focus,
    split: p.split && days !== p.daysPerWeek ? resizeSplit(p.split, days) : p.split,
  };
}

export function planForever(w: Wish, p: Profile): ForeverPlan {
  const next = nextProfile(w, p);
  const program = generateProgram(next);
  const mins = program.days.map((d) => d.estMin);
  return { next, program, min: [Math.min(...mins), Math.max(...mins)] };
}
