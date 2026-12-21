import { describe, expect, it } from 'vitest';
import { detectPRs } from '../../engine/stats';
import type { WorkoutLog } from '../../types';
import { recordHero, streakHero, volumeHero, workoutHeroes } from '../shareHeroes';

const mk = (id: string, day: string, kg: number, reps: number): WorkoutLog => ({
  id,
  title: 'Butun tana',
  startedAt: `${day}T10:00:00.000Z`,
  finishedAt: `${day}T11:00:00.000Z`,
  durationMin: 55,
  exercises: [{ exerciseId: 'back-squat', sets: [0, 1, 2].map(() => ({ kg, reps, done: true })) }],
});

describe('Ulashish: yutuq kartochkalari', () => {
  const logs = [mk('a', '2026-11-16', 35, 7), mk('b', '2026-11-30', 40, 7), mk('c', '2026-12-11', 45, 7)];
  const log = logs[2];
  const prs = detectPRs(log, logs.slice(0, 2));

  it('rekord: katta raqam, o‘tgan safar va farq, 5 ustun (oxirgisi — bugun)', () => {
    const r = recordHero(log, logs, prs, '11-dekabr', true)!;
    expect(r.big).toBe('45 kg × 7');
    expect(r.note).toBe('o‘tgan safar 40 kg × 7');
    expect(r.gain).toBe('+5 kg');
    expect(r.label).toBe('Yangi rekord');
    expect(r.bars).toHaveLength(5);
    expect(r.bars[4]).toBeGreaterThan(Math.max(...r.bars.slice(0, 4)));
    expect(r.barTo).toBe('bugun');
  });

  it('jami kg: «≈ … Cobalt» emas, kichik hajmda taqqoslash yo‘q; ustunlar oldingi mashg‘ulotlar bilan', () => {
    const v = volumeHero(log, logs, '11-dekabr', false)!;
    expect(v.big).toBe('945 kg');
    expect(v.accentNote).toBe('≈ bitta Damas');
    expect(v.bars).toEqual([735, 840, 945]);
    expect(v.barTo).toBe('shu kun');
  });

  it('ketma-ket haftalar: 2 dan kam bo‘lsa — kartochka yo‘q', () => {
    expect(streakHero(logs, 1, 3, 'x')).toBeNull();
    expect(streakHero(logs, 3, 3, 'x')!.big).toBe('3 hafta');
  });

  it('tartib: rekord birinchi; 4+ hafta ketma-ketlik jami kg dan oldin; rekord bo‘lmasa — jami kg', () => {
    expect(workoutHeroes(log, logs, prs, 2, 3, 'x', true).map((h) => h.tag)).toEqual(['record', 'volume', 'streak']);
    expect(workoutHeroes(log, logs, prs, 5, 3, 'x', true).map((h) => h.tag)).toEqual(['record', 'streak', 'volume']);
    expect(workoutHeroes(log, logs, [], 0, 3, 'x', true).map((h) => h.tag)).toEqual(['volume']);
  });
});
