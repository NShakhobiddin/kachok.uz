import { describe, expect, it } from 'vitest';
import { levelUp, rankOf } from '../levelUp';
import type { WorkoutLog } from '../../types';

const log = (id: string, day: string, exerciseId: string, sets: [number, number][]): WorkoutLog => ({
  id,
  title: 'Kuch A',
  startedAt: `${day}T10:00:00.000Z`,
  finishedAt: `${day}T11:00:00.000Z`,
  durationMin: 60,
  exercises: [{ exerciseId, sets: sets.map(([kg, reps]) => ({ kg, reps, done: true })) }] as WorkoutLog['exercises'],
});

describe('levelUp (yakun: yangi daraja va keyingi maqsad)', () => {
  it('80 kg erkak, yotib jim: Boshlovchi II → III, keyingisi Havaskor I — 47,5 kg × 8', () => {
    const prev = log('a', '2026-12-01', 'bench-press', [[40, 8]]);
    const now = log('b', '2026-12-04', 'bench-press', [[42.5, 8], [40, 8]]);
    const up = levelUp(now, [prev, now], 'male', 80);
    expect(up).toMatchObject({ lift: 'Yotib jim', rank: 'Boshlovchi III' });
    expect(up?.next?.name).toBe('Havaskor I');
    expect(up?.next?.goal).toBe('47,5 kg × 8');
    expect(up?.next?.text).toBe('Bugun 42,5 kg × 8 qildingiz. Yana 5 kg qo‘shilsa yetadi.');
    expect(up!.next!.progress).toBeGreaterThan(0);
    expect(up!.next!.progress).toBeLessThan(0.2);
  });

  it('o‘sish bir bosqich ichida qolsa yoki o‘sish bo‘lmasa — yangi daraja yo‘q', () => {
    const prev = log('a', '2026-12-01', 'bench-press', [[42.5, 8]]);
    expect(levelUp(log('b', '2026-12-04', 'bench-press', [[42.5, 8]]), [prev], 'male', 80)).toBeNull();
    expect(levelUp(log('c', '2026-12-04', 'bench-press', [[42.5, 9]]), [prev], 'male', 80)).toBeNull();
  });

  it('tortilish takror bilan o‘lchanadi: 6 → 7 marta — Havaskor I', () => {
    const prev = log('a', '2026-12-01', 'pull-up', [[0, 6]]);
    const now = log('b', '2026-12-04', 'pull-up', [[0, 7]]);
    const up = levelUp(now, [prev, now], 'male', 80);
    expect(up?.rank).toBe('Havaskor I');
    expect(up?.next?.goal).toMatch(/^\d+ marta$/);
  });

  it('bosqichlar: chegaralar ichida I · II · III, eng yuqorisi Elita', () => {
    expect(rankOf('bench', 30, 'male', 80).step).toBe(0);
    expect(rankOf('bench', 41, 'male', 80).name).toBe('Boshlovchi I');
    expect(rankOf('bench', 50, 'male', 80).name).toBe('Boshlovchi II');
    expect(rankOf('bench', 59, 'male', 80).name).toBe('Boshlovchi III');
    expect(rankOf('bench', 200, 'male', 80)).toMatchObject({ name: 'Elita', hi: null, next: null });
  });
});
