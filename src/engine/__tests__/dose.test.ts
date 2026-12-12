import { describe, expect, it } from 'vitest';
import { EXERCISE_MAP } from '../../data/exercises';
import { fmtDose, inMinutes, suggest } from '../progression';
import { rx } from '../../components/DayPlan';
import { manualPlanned } from '../program';

describe('kardio matni', () => {
  const run = EXERCISE_MAP['running'];
  const burpees = EXERCISE_MAP['burpees'];
  it('uzoq kardio — daqiqa, qisqa kardio va planka — soniya', () => {
    expect(inMinutes(run)).toBe(true);
    expect(inMinutes(burpees)).toBe(false);
    expect(fmtDose(run, 600, 1800)).toBe('10–30 daqiqa');
    expect(fmtDose(burpees, 20, 40)).toBe('20–40 soniya');
    expect(fmtDose({ timed: false, pattern: 'squat' }, 8, 12)).toBe('8–12 marta');
  });
  it('reja qatori: «1 × 600–1800 s» emas', () => {
    const pe = manualPlanned(run);
    expect(pe.sets).toBe(1);
    expect(rx(pe, undefined, run)).toBe(fmtDose(run, pe.repMin, pe.repMax));
    expect(rx(pe, undefined, run)).toMatch(/daqiqa$/);
  });
  it('qisqa kardioda qadam 5 soniya, daqiqa emas', () => {
    const pe = manualPlanned(burpees);
    const s = suggest(burpees, pe, [{ id: 'a', date: '2026-01-01', dayId: 'd', exercises: [{ exerciseId: 'burpees', sets: [{ kg: 0, reps: pe.repMin, done: true }] }] }] as never, { bodyKg: 80, sex: 'male', level: 'beginner' } as never);
    expect(s.reps - pe.repMin).toBeLessThanOrEqual(5);
    expect(s.reason).not.toMatch(/daqiqa/);
  });
});
