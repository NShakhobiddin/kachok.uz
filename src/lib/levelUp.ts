// Yakun ekrani (GYMbos 12, 2-qism): shu mashg'ulotda asosiy mashqlardan birida yangi kuch darajasiga chiqildimi
// va keyingi darajagacha aniq maqsad («47,5 kg × 8»). Darajalar — engine/standards (Boshlovchi … Elita),
// har biri uch bosqichga bo'linadi: I · II · III — yangi daraja tez-tez, kichik qadamlar bilan keladi.
import { e1rm as epley, fmtKg } from '../engine/progression';
import { e1rmFromSet } from '../engine/rpe';
import { bestRecent, LEVELS, LIFTS, liftLevel, type LiftId } from '../engine/standards';
import { EXERCISE_MAP } from '../data/exercises';
import type { Sex, WorkoutLog } from '../types';

const ROMAN = ['I', 'II', 'III'];

interface Rank {
  /** 0 — Boshlovchidan past; har daraja 3 bosqich (1…12); Elita — 13 */
  step: number;
  name: string;
  plate: string;
  /** shu bosqich oralig'i (1RM kg yoki takror); hi === null — eng yuqori */
  lo: number;
  hi: number | null;
  next: string | null;
}

export function rankOf(lift: LiftId, value: number, sex: Sex, bodyKg: number): Rank {
  const L = liftLevel(lift, value, sex, bodyKg);
  const th = L.thresholds;
  if (L.level === 0) return { step: 0, name: 'Boshlovchidan oldin', plate: LEVELS[0].plate, lo: 0, hi: th[0], next: `${LEVELS[0].name} I` };
  if (L.level >= LEVELS.length) return { step: 13, name: LEVELS[4].name, plate: LEVELS[4].plate, lo: th[4], hi: null, next: null };
  const lo = th[L.level - 1];
  const hi = th[L.level];
  const sub = Math.max(0, Math.min(2, Math.floor(((value - lo) / Math.max(0.01, hi - lo)) * 3)));
  const lv = LEVELS[L.level - 1];
  return {
    step: (L.level - 1) * 3 + sub + 1,
    name: `${lv.name} ${ROMAN[sub]}`,
    plate: lv.plate,
    lo: lo + ((hi - lo) * sub) / 3,
    hi: sub < 2 ? lo + ((hi - lo) * (sub + 1)) / 3 : hi,
    next: sub < 2 ? `${lv.name} ${ROMAN[sub + 1]}` : `${LEVELS[L.level].name} I`,
  };
}

type DoneSet = { kg: number; reps: number; rir?: number };
/** standards.bestRecent bilan bir xil o'lchov: tortilishda takror, qolganida taxminiy 1RM (12 takrordan ko'pi hisoblanmaydi) */
const setValue = (exId: string, s: DoneSet) => (exId === 'pull-up' ? s.reps : s.reps > 12 ? 0 : s.rir !== undefined ? e1rmFromSet(s.kg, s.reps, s.rir) : epley(s.kg, s.reps));
const kg = (n: number) => fmtKg(n).replace('.', ',');

export interface LevelUp {
  /** «Yotib jim» */
  lift: string;
  rank: string;
  plate: string;
  next?: {
    name: string;
    /** «47,5 kg × 8» yoki «7 marta» */
    goal: string;
    /** joriy bosqich ichida qancha yo'l bosildi, 0…1 */
    progress: number;
    /** «Bugun 42,5 kg × 8 qildingiz. Yana 5 kg qo‘shilsa yetadi.» */
    text: string;
  };
}

/** Shu mashg'ulot asosiy mashqlardan birida yangi bosqich ochgan bo'lsa — eng katta sakrash; bo'lmasa null */
export function levelUp(log: WorkoutLog, logs: WorkoutLog[], sex: Sex, bodyKg: number): LevelUp | null {
  if (!log.finishedAt || !bodyKg) return null;
  const at = new Date(log.startedAt).getTime();
  const prev = logs.filter((l) => l.id !== log.id && l.startedAt < log.startedAt);
  let best: { up: LevelUp; gain: number } | null = null;
  for (const L of LIFTS) {
    const sets = log.exercises.filter((e) => e.exerciseId === L.exerciseId).flatMap((e) => e.sets.filter((s) => s.done && !s.warmup));
    if (!sets.length) continue;
    const before = bestRecent(L.exerciseId, prev, 120, at);
    const after = bestRecent(L.exerciseId, [...prev, log], 120, at);
    if (after <= before) continue;
    const a = rankOf(L.id, after, sex, bodyKg);
    const b = rankOf(L.id, before, sex, bodyKg);
    const gain = a.step - b.step;
    if (a.step === 0 || gain <= 0 || (best && gain <= best.gain)) continue;
    const top = sets.reduce((x, y) => (setValue(L.exerciseId, y) > setValue(L.exerciseId, x) ? y : x));
    const up: LevelUp = { lift: L.name, rank: a.name, plate: a.plate };
    if (a.hi !== null && a.next) {
      const progress = Math.max(0, Math.min(1, (after - a.lo) / Math.max(0.01, a.hi - a.lo)));
      if (L.exerciseId === 'pull-up') {
        const need = Math.ceil(a.hi);
        up.next = { name: a.next, goal: `${need} marta`, progress, text: `Bugun ${top.reps} marta qildingiz. Yana ${need - top.reps} marta qo‘shilsa yetadi.` };
      } else {
        // bugungi eng kuchli setning takrori bilan: keyingi bosqichga yetadigan eng kichik vazn (mashq qadami bilan)
        const inc = EXERCISE_MAP[L.exerciseId]?.increment || 2.5;
        let w = top.kg;
        for (let i = 0; i < 200 && setValue(L.exerciseId, { ...top, kg: w }) < a.hi; i++) w = Math.round((w + inc) * 100) / 100;
        up.next = { name: a.next, goal: `${kg(w)} kg × ${top.reps}`, progress, text: `Bugun ${kg(top.kg)} kg × ${top.reps} qildingiz. Yana ${kg(w - top.kg)} kg qo‘shilsa yetadi.` };
      }
    }
    best = { up, gain };
  }
  return best?.up ?? null;
}
