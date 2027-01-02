// Reja (Bugun · Hafta · Oy) va mashg'ulot oqimi uchun sof hisoblar:
// oylik kalendar, qaysi hafta yengil (blok rejasi bo'yicha), oy oxiriga taxminiy ishchi vazn,
// «Oson / Yaxshi / Qiyin» javobi → zaxira (RIR) va keyingi set vazni, qolgan vaqt.
import { EXERCISE_MAP } from '../data/exercises';
import type { Exercise, WorkoutLog } from '../types';
import { liftCurrent, liftSlope } from './goals';
import { roundLoad } from './progression';
import { e1rmFromSet, loadFor } from './rpe';

const DAY = 86_400_000;

/** Oy kalendari: dushanbadan boshlanadigan haftalar, oyga tegishli bo'lmagan kataklar — null */
export function monthGrid(year: number, month: number): (Date | null)[][] {
  const first = new Date(year, month, 1);
  const lead = (first.getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = [...Array<null>(lead).fill(null), ...Array.from({ length: days }, (_, i) => new Date(year, month, i + 1))];
  while (cells.length % 7) cells.push(null);
  const out: (Date | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) out.push(cells.slice(i, i + 7));
  return out;
}

/**
 * Kalendar haftasi yengil (deload) bo'ladimi — taxminan: joriy hafta blokning meso.week-haftasi,
 * keyingi har kalendar haftasi blokda bitta oldinga (rejadagi mashg'ulotlar bajarilsa).
 * Shu hafta mashg'ulotlari blok haftasini allaqachon to'ldirgan bo'lsa (hisob keyingisiga o'tgan) — joriy hafta oldingisi.
 */
export function lightWeekAhead(offset: number, meso: { week: number; sessionsInWeek: number }, mesoWeeks: number, doneThisWeek: number): boolean {
  if (mesoWeeks < 2 || offset < 0) return false;
  const cur = doneThisWeek > meso.sessionsInWeek ? (meso.week - 1 + mesoWeeks) % mesoWeeks : meso.week;
  return (cur + offset) % mesoWeeks === mesoWeeks - 1;
}

/** Mashqdagi oxirgi ishchi vazn: eng so'nggi mashg'ulotdagi eng og'ir ishchi set */
export function lastWorkKg(exId: string, logs: WorkoutLog[]): number | null {
  let at = '';
  let kg: number | null = null;
  for (const l of logs) {
    if (!l.finishedAt || l.startedAt <= at) continue;
    const sets = l.exercises.filter((e) => e.exerciseId === exId).flatMap((e) => e.sets.filter((s) => s.done && !s.warmup && s.kg > 0));
    if (!sets.length) continue;
    at = l.startedAt;
    kg = Math.max(...sets.map((s) => s.kg));
  }
  return kg;
}

export interface LiftForecast {
  exerciseId: string;
  name: string;
  from: number;
  to: number;
}

/**
 * Oy oxiriga taxminiy ishchi vazn: so'nggi 8 haftalik taxminiy 1RM o'sish sur'ati (haftasiga 2,5% dan oshmaydi)
 * oxirgi ishchi vaznga qo'llanadi va mashq qadamiga yaxlitlanadi. O'sish bir qadamdan kam bo'lsa — null.
 * exIds tartibida birinchi yaroqli mashq (shtanga mashqlari oldinda).
 */
export function liftForecastTo(exIds: string[], logs: WorkoutLog[], end: Date, now = new Date(), o: { barKg?: number; planned?: Map<string, number> } = {}): LiftForecast | null {
  const days = (end.getTime() - now.getTime()) / DAY;
  if (days < 3) return null;
  const order = [...new Set(exIds)].filter((id) => EXERCISE_MAP[id] && !EXERCISE_MAP[id].timed && !EXERCISE_MAP[id].assisted);
  order.sort((a, b) => Number(EXERCISE_MAP[b].loadType === 'barbell') - Number(EXERCISE_MAP[a].loadType === 'barbell'));
  for (const id of order) {
    const ex = EXERCISE_MAP[id];
    if (ex.loadType === 'bodyweight' || ex.loadType === 'band') continue;
    const cur = liftCurrent(id, logs, now);
    // «hozir» — oxirgi ishchi vazn yoki (og'irroq bo'lsa) navbatdagi mashg'ulot rejasidagi vazn
    const from = Math.max(lastWorkKg(id, logs) ?? 0, o.planned?.get(id) ?? 0);
    if (!cur || !from) continue;
    const slope = liftSlope(id, logs, cur, now);
    if (!slope || slope <= 0) continue;
    const to = roundLoad(ex, from * (1 + (slope * days) / cur), o.barKg);
    if (to - from >= Math.max(ex.increment || 2.5, 1)) return { exerciseId: id, name: ex.name, from, to };
  }
  return null;
}

/* ---------------- Mashg'ulot: «Oxirgi set qanday bo'ldi?» ---------------- */

export type Effort = 'easy' | 'good' | 'hard';

/**
 * Savoldagi maqsad zaxira: butun son 1..4. Tavsiyada 2,5 (kuch bloki), 0 (oxirgi og'ir hafta) yoki 6 (yengillashtirish)
 * bo'lishi mumkin — javob («Yaxshi») bilan solishtirish va keyingi set vazni shu bitta qiymat bo'yicha (aks holda «Yaxshi» → «Qiyin»).
 * 1..4 oralig'i: uchala javob doim har xil zaxiraga tushadi — 0 da «Qiyin» va «Yaxshi» bir xil (0), 4 da «Oson» va
 * «Yaxshi» bir xil (4) bo'lib qolardi va «Oson» bosilsa ham «Yaxshi» belgilanardi.
 */
export function effortTarget(rir: number): number {
  return Math.max(1, Math.min(4, Math.round(rir)));
}

/** Javob → zaxira (RIR): «Yaxshi» — reja bo'yicha, «Oson» — 2 takror ko'p (5 gacha), «Qiyin» — 2 takror kam (0 gacha) */
export function effortRir(e: Effort, target: number): number {
  const t = effortTarget(target);
  return e === 'good' ? t : e === 'easy' ? Math.min(5, t + 2) : Math.max(0, t - 2);
}

/** Zaxiradan → javob (avval belgilangan setni ko'rsatish uchun) */
export function effortOf(rir: number, target: number): Effort {
  return rir > target ? 'easy' : rir < target ? 'hard' : 'good';
}

/**
 * Keyingi set vazni: bajarilgan set (vazn × takror, zaxira) bo'yicha taxminiy 1RM, keyingi set takrori va maqsad zaxira bilan.
 * Keskin sakrash bo'lmasin — ±10% ichida, jihoz qadamiga yaxlitlanadi. O'zgarish kichik bo'lsa — base qaytadi.
 */
export function nextSetKg(ex: Exercise, done: { kg: number; reps: number }, rir: number, base: number, reps: number, target: number, barKg?: number): number {
  if (!(done.kg > 0) || !(done.reps > 0) || !(base > 0) || !(reps > 0)) return base;
  const e1 = e1rmFromSet(done.kg, done.reps, rir);
  const kg = roundLoad(ex, Math.min(base * 1.1, Math.max(base * 0.9, loadFor(e1, reps, target))), barKg);
  return Math.abs(kg - base) >= Math.max(ex.increment || 1, base * 0.02) ? kg : base;
}

/** Qolgan vaqt (daqiqa): har bajarilmagan set ~40 soniya + o'sha mashqning dami (oxirgi setdan keyin dam yo'q).
 *  meta berilsa — bosh sahifadagi taxmin (estimateMinutes) bilan bir xil hisob: takror × 3,2 s, bir tomonlama ish ×1,7 (dam bir marta),
 *  har boshlanmagan mashqqa 1,5 daq, boshlanmagan mashg'ulotga qizdirish 8 daq (aks holda «45 daqiqa» → «16 daqiqa qoldi»);
 *  warmed — kardio isinish bajarilgan yoki o'tkazib yuborilgan: qizdirish endi qo'shilmaydi */
export function minutesLeft(
  exercises: { sets: { done: boolean; warmup?: boolean }[] }[],
  restSec: number[],
  meta?: ({ reps: number; timed?: boolean; unilateral?: boolean } | undefined)[],
  warmed = false,
): number {
  let s = 0;
  let open = 0;
  let started = warmed;
  exercises.forEach((e, i) => {
    const rest = restSec[i] ?? 90;
    const m = meta?.[i];
    if (e.sets.some((x) => x.done)) started = true;
    if (!m) {
      const n = e.sets.filter((x) => !x.done).length;
      open += n;
      s += n * (40 + rest);
      return;
    }
    const work = e.sets.filter((x) => !x.warmup);
    const n = work.filter((x) => !x.done).length;
    open += e.sets.filter((x) => !x.done).length;
    s += n * ((m.timed ? m.reps : m.reps * 3.2) * (m.unilateral ? 1.7 : 1) + rest) + (n && !e.sets.some((x) => x.done) ? 90 : 0);
  });
  if (!open) return 0;
  if (meta) return Math.max(1, Math.round((s + (started ? 0 : 8 * 60)) / 60));
  return Math.max(1, Math.round((s - (restSec[exercises.length - 1] ?? 90)) / 60));
}
