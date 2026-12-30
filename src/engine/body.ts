// Natija → Tana va Kuch: bo'y-vazndan hisoblanadigan asoslar, vazn rejasi, kuch maqsadi bashorati va keyingi rekord.
//  • BMI va sog'lom vazn oralig'i — JSST (18.5–24.9)
//  • FFMI (yog'siz massa indeksi) — Kouri 1995, 1.8 m bo'yga moslangan
//  • yog' foizi zonalari — ACE (American Council on Exercise)
//  • vazn rejasi — 1 kg tana to'qimasi ≈ 7700 kkal
import type { Sex, WorkoutLog } from '../types';
import { EXERCISE_MAP } from '../data/exercises';
import { e1rm, nextLoad } from './progression';
import { PR_MARGIN, finished } from './stats';

export type Tone = 'low' | 'good' | 'warn' | 'bad';

const h2 = (cm: number) => (cm / 100) ** 2;
const r1 = (x: number) => Math.round(x * 10) / 10;

/** Tana massasi indeksi: kg / m² */
export function bmi(kg: number, cm: number): number {
  return r1(kg / h2(cm));
}

export const BMI_ZONES = [
  { max: 18.5, name: 'Kam vazn', tone: 'low' as Tone },
  { max: 25, name: 'Me’yorda', tone: 'good' as Tone },
  { max: 30, name: 'Ortiqcha vazn', tone: 'warn' as Tone },
  { max: Infinity, name: 'Semizlik', tone: 'bad' as Tone },
];

export function bmiZone(b: number) {
  return BMI_ZONES.find((z) => b < z.max)!;
}

/** Shu bo'y uchun sog'lom vazn oralig'i (BMI 18.5–24.9), butun kg */
export function healthyWeight(cm: number): [number, number] {
  return [Math.ceil(18.5 * h2(cm)), Math.floor(24.9 * h2(cm))];
}

/** Yog'siz massa indeksi (FFMI), 1.8 m bo'yga moslangan; yog'siz massa — kg */
export function ffmi(kg: number, cm: number, bodyFatPct: number): { value: number; leanKg: number } {
  const leanKg = kg * (1 - bodyFatPct / 100);
  return { value: r1(leanKg / h2(cm) + 6.1 * (1.8 - cm / 100)), leanKg: r1(leanKg) };
}

/** FFMI bahosi (ayollarda chegaralar ~3 birlik past) */
export function ffmiZone(sex: Sex, v: number): { name: string; tone: Tone } {
  const x = sex === 'male' ? v : v + 3;
  if (x < 18) return { name: 'O‘rtachadan past', tone: 'low' };
  if (x < 20) return { name: 'O‘rtacha', tone: 'good' };
  if (x < 22) return { name: 'Yaxshi', tone: 'good' };
  if (x < 23.5) return { name: 'A’lo', tone: 'good' };
  if (x < 25.5) return { name: 'Juda yuqori', tone: 'good' };
  return { name: 'Tabiiy chegaradan yuqori', tone: 'warn' };
}

/** Yog' foizi zonalari (ACE): [sport, fitnes, o'rtacha] yuqori chegaralari */
export const BF_ZONES: Record<Sex, { max: number; name: string; tone: Tone }[]> = {
  male: [
    { max: 6, name: 'Juda past', tone: 'warn' },
    { max: 14, name: 'Sportchi', tone: 'good' },
    { max: 18, name: 'Fitnes', tone: 'good' },
    { max: 25, name: 'O‘rtacha', tone: 'warn' },
    { max: Infinity, name: 'Yuqori', tone: 'bad' },
  ],
  female: [
    { max: 14, name: 'Juda past', tone: 'warn' },
    { max: 21, name: 'Sportchi', tone: 'good' },
    { max: 25, name: 'Fitnes', tone: 'good' },
    { max: 32, name: 'O‘rtacha', tone: 'warn' },
    { max: Infinity, name: 'Yuqori', tone: 'bad' },
  ],
};

export function bodyFatZone(sex: Sex, bf: number) {
  return BF_ZONES[sex].find((z) => bf < z.max)!;
}

const DAY = 86_400_000;
const KCAL_PER_KG = 7700;

export interface WeightPlan {
  /** haftasiga kg (musbat) */
  rate: number;
  dir: -1 | 1;
  weeks: number;
  /** YYYY-MM-DD */
  eta: string;
  /** shu sur'at uchun kunlik kaloriya (yaxlitlangan) */
  kcal: number;
  bmiAtTarget: number;
  /** kaloriya xavfsiz minimumdan past */
  belowFloor: boolean;
  /** haftasiga tana vaznining 1% idan (vazn olishda 0.5% dan) tez */
  tooFast: boolean;
}

/** Vazn olish/tashlash sur'atlari: ozishda 0.25–0.45 (kamomad 500 kkal dan oshmaydi — nutrition.ts MAX_DEFICIT), vazn olishda 0.15–0.4 kg/hafta */
export const planRates = (dir: -1 | 1) => (dir < 0 ? [0.25, 0.35, 0.45] : [0.15, 0.25, 0.4]);

/** Vazn rejasi: shu sur'atda qachon yetiladi, kuniga qancha kaloriya, maqsad vaznida BMI */
export function weightPlan(o: { current: number; target: number; rate: number; tdee: number; floor: number; heightCm: number; now?: Date }): WeightPlan {
  const dir: -1 | 1 = o.target < o.current ? -1 : 1;
  const rate = Math.max(0.05, o.rate);
  const weeks = Math.abs(o.target - o.current) / rate;
  const kcal = Math.round((o.tdee + (dir * rate * KCAL_PER_KG) / 7) / 10) * 10;
  const now = o.now ?? new Date();
  return {
    rate,
    dir,
    weeks: r1(weeks),
    eta: isoDay(new Date(now.getTime() + Math.round(weeks * 7) * DAY)),
    kcal,
    bmiAtTarget: bmi(o.target, o.heightCm),
    belowFloor: dir < 0 && kcal < o.floor,
    tooFast: rate > o.current * (dir < 0 ? 0.01 : 0.005) + 1e-9,
  };
}

const isoDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export interface LiftForecast {
  /** kuniga kg (o'rtacha sur'at) */
  rate: number;
  mid: string;
  early: string;
  late: string;
}

/**
 * Kuch maqsadi: haftalik mashg'ulotlar soni o'zgarsa, qachon yetiladi.
 * Hozirgi sur'at (trend) × √(yangi son / hozirgi son) — tez-tez mashq qilish foyda beradi, lekin chiziqli emas.
 * Oraliq: sur'at ±25% (o'sish sekinlashishi yoki tezlashishi).
 */
export function liftForecast(o: { current: number; target: number; slopePerDay: number | null; freqNow: number; freq: number; now?: Date }): LiftForecast | null {
  if (o.slopePerDay === null || o.slopePerDay <= 0 || o.target <= o.current) return null;
  const now = (o.now ?? new Date()).getTime();
  const rate = o.slopePerDay * Math.sqrt(Math.max(1, o.freq) / Math.max(1, o.freqNow));
  const left = o.target - o.current;
  const at = (r: number) => isoDay(new Date(now + Math.round(left / r) * DAY));
  return { rate, mid: at(rate), early: at(rate * 1.25), late: at(rate * 0.75) };
}

/** Mashqdagi eng yaxshi set (Epley bo'yicha, rekord hisobi bilan bir xil) */
export function bestSet(exId: string, logs: WorkoutLog[], days?: number, now = Date.now()): { kg: number; reps: number; e1rm: number } | null {
  let best: { kg: number; reps: number; e1rm: number } | null = null;
  for (const l of finished(logs)) {
    if (days && now - new Date(l.startedAt).getTime() > days * DAY) continue;
    for (const e of l.exercises) {
      if (e.exerciseId !== exId) continue;
      for (const s of e.sets) {
        if (!s.done || s.warmup || !(s.kg > 0) || !(s.reps > 0)) continue;
        const v = e1rm(s.kg, s.reps);
        if (!best || v > best.e1rm) best = { kg: s.kg, reps: s.reps, e1rm: v };
      }
    }
  }
  return best;
}

/**
 * Keyingi rekord uchun ikki yo'l (rekord qoidasi bilan bir xil — stats.detectPRs):
 *  • og'irlik rekordi: eng og'ir yukdan keyingi yuk, taxminiy 1RM saqlanadigan takror bilan;
 *  • takror rekordi: eng yaxshi setdagi yuk bilan, 1RM ni 1% dan ko'proq oshiradigan eng kam takror.
 */
export function nextRecord(exId: string, logs: WorkoutLog[], barKg?: number): { weight?: { kg: number; reps: number }; reps?: { kg: number; reps: number } } | null {
  const ex = EXERCISE_MAP[exId];
  if (!ex || ex.loadType === 'bodyweight' || ex.loadType === 'band' || ex.assisted || ex.timed) return null;
  const best = bestSet(exId, logs);
  if (!best) return null;
  const heaviest = Math.max(
    ...finished(logs).flatMap((l) => l.exercises.filter((e) => e.exerciseId === exId).flatMap((e) => e.sets.filter((s) => s.done && !s.warmup && s.kg > 0).map((s) => s.kg))),
  );
  const out: { weight?: { kg: number; reps: number }; reps?: { kg: number; reps: number } } = {};
  const kgW = nextLoad(ex, heaviest, Math.max(ex.increment || 2.5, 1), barKg);
  if (kgW > heaviest) out.weight = { kg: kgW, reps: Math.max(1, Math.min(12, Math.floor(30 * (best.e1rm / kgW - 1)))) };
  const need = best.e1rm * PR_MARGIN;
  const r = Math.floor(30 * (need / best.kg - 1)) + 1;
  // rekord hisobi (stats: Epley 12 takrorgacha) 12 dan ortiq takrorni sanamaydi — bunday maqsad hech qachon rekord bo'lmasdi
  if (r > best.reps && r <= 12) out.reps = { kg: best.kg, reps: r };
  return out.weight || out.reps ? out : null;
}

/** Takror uchun yuk (Epley teskarisi), qadamga yaxlitlangan */
export function loadForReps(oneRm: number, reps: number, step = 2.5): number {
  const raw = reps <= 1 ? oneRm : oneRm / (1 + reps / 30);
  return Math.max(step, Math.round(raw / step) * step);
}

export interface Headline {
  weeks: number;
  workouts: number;
  /** asosiy mashq: birinchi → hozirgi ishchi yuk, taxminiy 1RM chizig'i */
  lift?: { exerciseId: string; from: number; to: number; spark: number[] };
  weight?: { from: number; to: number };
}

/**
 * «Umumiy»dagi bitta javob: so'nggi 8 hafta (yoki boshlangandan beri) nima o'zgardi.
 * Asosiy mashq — shu davrda eng ko'p bajarilgan yukli mashq (kamida 2 marta).
 */
export function progressHeadline(logs: WorkoutLog[], body: { date: string; weightKg?: number }[], now = new Date()): Headline | null {
  const fin = finished(logs).sort((a, b) => a.startedAt.localeCompare(b.startedAt));
  if (!fin.length) return null;
  const from = Math.max(new Date(fin[0].startedAt).getTime(), now.getTime() - 56 * DAY);
  const inWin = fin.filter((l) => new Date(l.startedAt).getTime() >= from - DAY);
  const weeks = Math.max(1, Math.ceil((now.getTime() - from) / (7 * DAY)));
  const count = new Map<string, number>();
  for (const l of inWin)
    for (const id of new Set(l.exercises.filter((e) => e.sets.some((s) => s.done && !s.warmup && s.kg > 0)).map((e) => e.exerciseId))) {
      const ex = EXERCISE_MAP[id];
      if (ex && ex.loadType !== 'bodyweight' && ex.loadType !== 'band' && !ex.assisted && !ex.timed) count.set(id, (count.get(id) ?? 0) + 1);
    }
  const main = [...count.entries()].filter(([, c]) => c >= 2).sort((a, b) => b[1] - a[1])[0]?.[0];
  const out: Headline = { weeks, workouts: inWin.length };
  if (main) {
    const pts = inWin
      .map((l) => {
        const sets = l.exercises.filter((e) => e.exerciseId === main).flatMap((e) => e.sets.filter((s) => s.done && !s.warmup && s.kg > 0 && s.reps > 0));
        return sets.length ? { t: new Date(l.startedAt).getTime(), kg: Math.max(...sets.map((s) => s.kg)), e: Math.max(...sets.map((s) => e1rm(s.kg, s.reps))) } : null;
      })
      .filter((p): p is NonNullable<typeof p> => p !== null);
    const recent = pts.filter((p) => now.getTime() - p.t <= 14 * DAY);
    out.lift = { exerciseId: main, from: pts[0].kg, to: Math.max(...(recent.length ? recent : pts.slice(-1)).map((p) => p.kg)), spark: pts.map((p) => r1(p.e)) };
  }
  const ws = body.filter((b) => b.weightKg && new Date(b.date + 'T12:00:00').getTime() >= from - 3 * DAY).sort((a, b) => a.date.localeCompare(b.date));
  if (ws.length >= 2) out.weight = { from: ws[0].weightKg!, to: ws[ws.length - 1].weightKg! };
  return out;
}
