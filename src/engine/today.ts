// Bugun: murabbiy gapi (rekord imkoniyati yoki yengil kun), tayyorlikka qarab reja qanday o'zgarishi,
// mashg'ulotni shu hafta boshqa kunga ko'chirish (qaysi kunlar bo'sh, ketma-ket kunlar).
import { EXERCISE_MAP } from '../data/exercises';
import type { PlannedExercise, WorkoutDay, WorkoutLog } from '../types';
import { bestSet, nextRecord } from './body';
import { estimateMinutes } from './program';
import type { Suggestion } from './progression';

type Plan = { pe: PlannedExercise; sug: Suggestion }[];

export type CoachTip =
  | { kind: 'pr'; exerciseId: string; name: string; target: { kg: number; reps: number }; best: { kg: number; reps: number } }
  | { kind: 'easy'; reason: 'deload' | 'tired' }
  | null;

/**
 * Murabbiyning bitta gapi: yengil hafta yoki charchagan kun bo'lsa — rekord emas, texnika;
 * aks holda rejadagi birinchi rekord imkoniyati (og'irroq yuk, eng yaxshi natijadagi takrorga yaqin).
 */
export function coachTip(plan: Plan, logs: WorkoutLog[], o: { deload?: boolean; tired?: boolean; barKg?: number }): CoachTip {
  if (o.deload) return { kind: 'easy', reason: 'deload' };
  if (o.tired) return { kind: 'easy', reason: 'tired' };
  // 1) bugungi rejaning o'zi rekord bo'lsa (tavsiya qilingan yuk — eng og'iridan og'ir) — shuni aytamiz: reja bilan bir xil
  for (const { pe, sug } of plan) {
    const ex = EXERCISE_MAP[pe.exerciseId];
    if (!ex || ex.timed || !sug.kg) continue;
    const heavy = heaviest(pe.exerciseId, logs);
    const best = bestSet(pe.exerciseId, logs);
    if (heavy > 0 && best && sug.kg > heavy) return { kind: 'pr', exerciseId: pe.exerciseId, name: ex.name, target: { kg: sug.kg, reps: sug.reps }, best: { kg: best.kg, reps: best.reps } };
  }
  // 2) aks holda — rejadagi birinchi rekord imkoniyati (og'irroq yuk, eng yaxshi natijaga yaqin takror)
  for (const { pe } of plan) {
    const ex = EXERCISE_MAP[pe.exerciseId];
    if (!ex || ex.timed) continue;
    const r = nextRecord(pe.exerciseId, logs, o.barKg);
    const best = bestSet(pe.exerciseId, logs);
    if (r?.weight && best && r.weight.reps >= 2) return { kind: 'pr', exerciseId: pe.exerciseId, name: ex.name, target: r.weight, best: { kg: best.kg, reps: best.reps } };
  }
  return null;
}

/** Mashqdagi eng og'ir bajarilgan yuk (rekord qoidasi — stats.detectPRs bilan bir xil) */
function heaviest(exId: string, logs: WorkoutLog[]): number {
  let kg = 0;
  for (const l of logs) if (l.finishedAt) for (const e of l.exercises) if (e.exerciseId === exId) for (const st of e.sets) if (st.done && !st.warmup && st.kg > kg) kg = st.kg;
  return kg;
}

export function planTotals(plan: Plan): { sets: number; minutes: number } {
  const sets = plan.reduce((a, x) => a + x.sug.sets, 0);
  return { sets, minutes: plan.length ? estimateMinutes(plan.map(({ pe, sug }) => ({ ...pe, sets: sug.sets }))) : 0 };
}

export interface PlanDiff {
  sets: [number, number];
  minutes: [number, number];
  /** yuki o'zgargan birinchi mashq */
  kg?: { name: string; from: number; to: number };
}

/** Tayyorlikka qarab reja o'zgarishi (odatdagi rejaga nisbatan); o'zgarish bo'lmasa — null */
export function planDiff(base: Plan, plan: Plan): PlanDiff | null {
  const a = planTotals(base);
  const b = planTotals(plan);
  let kg: PlanDiff['kg'];
  for (let i = 0; i < Math.min(base.length, plan.length); i++) {
    const x = base[i].sug.kg;
    const y = plan[i].sug.kg;
    if (x && y && Math.abs(x - y) >= 0.5) {
      kg = { name: EXERCISE_MAP[plan[i].pe.exerciseId]?.name ?? '', from: x, to: y };
      break;
    }
  }
  if (a.sets === b.sets && !kg) return null;
  return { sets: [a.sets, b.sets], minutes: [a.minutes, b.minutes], kg };
}

export interface WeekMoves {
  /** hafta boshi (YYYY-MM-DD) */
  week: string;
  /** kun id → yangi hafta kuni (0 — dushanba) */
  moves: Record<string, number>;
}

/** Shu haftaga ko'chirilgan kunlar (boshqa haftada — o'zgarishsiz) */
export function applyWeekMoves(days: WorkoutDay[], wm: WeekMoves | undefined | null, week: string): WorkoutDay[] {
  if (!wm || wm.week !== week) return days;
  const out = days.map((d) => (wm.moves[d.id] !== undefined ? { ...d, weekday: wm.moves[d.id] } : d));
  // to'qnashuv: ko'chirilgan kun boshqa kun bilan bir kunga tushdi (keyin doimiy jadval o'zgardi, kun qo'shildi,
  // dastur qayta tuzildi) — ikki mashg'ulot bitta kunda ko'rinmay qolmasin: ko'chirish bekor, kun o'z joyiga qaytadi
  for (let i = 0; i < out.length; i++) {
    if (out[i].weekday === days[i].weekday) continue;
    const clash = out.some((x, j) => j !== i && x.weekday === out[i].weekday);
    if (clash && !out.some((x, j) => j !== i && x.weekday === days[i].weekday)) out[i] = days[i];
  }
  return out.sort((a, b) => a.weekday - b.weekday);
}

/** Ko'chirish mumkin bo'lgan kunlar: bugundan keyingi, rejada mashg'ulot yo'q kunlar; qo'shnisida mashg'ulot bo'lsa — ketma-ket */
export function freeDays(days: WorkoutDay[], today: number, movingId: string): { weekday: number; adjacent: boolean }[] {
  const busy = new Set(days.filter((d) => d.id !== movingId).map((d) => d.weekday));
  const out: { weekday: number; adjacent: boolean }[] = [];
  for (let w = today + 1; w < 7; w++) if (!busy.has(w)) out.push({ weekday: w, adjacent: busy.has(w - 1) || busy.has(w + 1) });
  return out;
}
