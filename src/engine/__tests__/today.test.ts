// Bugun: murabbiy gapi, tayyorlikka qarab reja farqi, shu hafta ko'chirish.
import { describe, expect, it } from 'vitest';
import type { PlannedExercise, SetLog, WorkoutDay, WorkoutLog } from '../../types';
import type { Suggestion } from '../progression';
import { detectPRs } from '../stats';
import { applyWeekMoves, coachTip, freeDays, planDiff, planTotals } from '../today';

const DAY = 86_400_000;
const NOW = Date.parse('2026-11-30T12:00:00');
let n = 0;
const log = (sets: [string, number, number][], daysAgo: number): WorkoutLog => {
  const at = new Date(NOW - daysAgo * DAY).toISOString();
  n++;
  return { id: `T${n}`, title: 't', startedAt: at, finishedAt: at, durationMin: 50, exercises: sets.map(([exerciseId, kg, reps]) => ({ exerciseId, sets: [{ kg, reps, done: true }] as SetLog[] })) };
};
const pe = (exerciseId: string, sets = 3): PlannedExercise => ({ exerciseId, sets, repMin: 5, repMax: 8, rir: 2, restSec: 120 });
const item = (exerciseId: string, sets: number, kg: number | null) => ({ pe: pe(exerciseId, sets), sug: { kg, reps: 5, sets, rir: 2, kind: 'up', reason: '', warmups: [] } as Suggestion });

describe('Bugun: murabbiy gapi', () => {
  const logs = [log([['bench-press', 45, 8]], 7), log([['bench-press', 47.5, 8]], 2)];
  it('rejadagi birinchi rekord imkoniyati — og‘irroq yuk; taklif haqiqatan rekord', () => {
    const tip = coachTip([item('push-up', 3, null), item('bench-press', 3, 47.5)], logs, {});
    expect(tip).toEqual({ kind: 'pr', exerciseId: 'bench-press', name: expect.any(String), target: { kg: 50, reps: 6 }, best: { kg: 47.5, reps: 8 } });
    if (tip?.kind === 'pr') expect(detectPRs(log([['bench-press', tip.target.kg, tip.target.reps]], 0), logs)).toHaveLength(1);
  });
  it('bugungi tavsiya o‘zi rekord bo‘lsa — shu aytiladi (reja bilan bir xil)', () => {
    const tip = coachTip([item('bench-press', 3, 50)], logs, {});
    expect(tip).toMatchObject({ kind: 'pr', target: { kg: 50, reps: 5 }, best: { kg: 47.5, reps: 8 } });
  });
  it('yengil hafta yoki charchagan kun — rekord emas', () => {
    expect(coachTip([item('bench-press', 3, 47.5)], logs, { deload: true })).toEqual({ kind: 'easy', reason: 'deload' });
    expect(coachTip([item('bench-press', 3, 47.5)], logs, { tired: true })).toEqual({ kind: 'easy', reason: 'tired' });
  });
  it('tarix yo‘q — gap yo‘q', () => {
    expect(coachTip([item('bench-press', 3, 40)], [], {})).toBeNull();
  });
});

describe('Bugun: tayyorlikka qarab farq', () => {
  const base = [item('back-squat', 3, 55), item('bench-press', 3, 47.5)];
  it('yondashuvlar, vaqt va birinchi o‘zgargan yuk', () => {
    const tired = [item('back-squat', 2, 50), item('bench-press', 2, 47.5)];
    const d = planDiff(base, tired)!;
    expect(d.sets).toEqual([6, 4]);
    expect(d.minutes[1]).toBeLessThan(d.minutes[0]);
    expect(d.kg).toMatchObject({ from: 55, to: 50 });
    expect(planTotals(base).sets).toBe(6);
  });
  it('o‘zgarish yo‘q — null', () => {
    expect(planDiff(base, base.map((x) => ({ ...x })))).toBeNull();
  });
});

describe('Bugun: shu hafta ko‘chirish', () => {
  const days = [
    { id: 'a', weekday: 0, title: 'Kuch A' },
    { id: 'b', weekday: 2, title: 'Kuch B' },
    { id: 'c', weekday: 4, title: 'Kuch A′' },
  ] as WorkoutDay[];
  it('bo‘sh kunlar — bugundan keyin; qo‘shnisida mashg‘ulot bo‘lsa — ketma-ket', () => {
    expect(freeDays(days, 0, 'a')).toEqual([
      { weekday: 1, adjacent: true },
      { weekday: 3, adjacent: true },
      { weekday: 5, adjacent: true },
      { weekday: 6, adjacent: false },
    ]);
    expect(freeDays(days, 5, 'c').map((x) => x.weekday)).toEqual([6]);
  });
  it('faqat shu haftaga qo‘llanadi', () => {
    const wm = { week: '2026-11-30', moves: { a: 1 } };
    expect(applyWeekMoves(days, wm, '2026-11-30').map((d) => [d.id, d.weekday])).toEqual([
      ['a', 1],
      ['b', 2],
      ['c', 4],
    ]);
    expect(applyWeekMoves(days, wm, '2026-12-07')).toBe(days);
    expect(applyWeekMoves(days, null, '2026-11-30')).toBe(days);
  });
});
