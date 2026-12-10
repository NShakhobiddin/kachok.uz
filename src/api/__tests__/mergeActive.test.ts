// Bitta mashg'ulot ikki qurilmada: setlar birlashadi, belgisi olib tashlangan set qaytib kelmaydi
import { describe, expect, it } from 'vitest';
import { activeDoneKeys, mergeActive } from '../sync';
import type { ActiveWorkout } from '../../store/useStore';
import type { PlannedExercise } from '../../types';

const set = (done: boolean, kg = 50, reps = 8) => ({ kg, reps, done });
const pe = (id: string) => ({ exerciseId: id }) as unknown as PlannedExercise;
const aw = (ex: { id: string; sets: { kg: number; reps: number; done: boolean }[] }[], extra: Partial<ActiveWorkout> = {}): ActiveWorkout => ({
  log: { id: 'w1', title: 'Kuch A', startedAt: '2026-12-10T08:00:00.000Z', durationMin: 0, exercises: ex.map((e) => ({ exerciseId: e.id, sets: e.sets })) },
  index: 0,
  restEndsAt: null,
  restTotal: 90,
  plan: ex.map((e) => pe(e.id)),
  ...extra,
});

describe('mergeActive', () => {
  it('ikki qurilmada bajarilgan setlar birlashadi (tayanchsiz — bajarilgani)', () => {
    const a = aw([{ id: 'squat', sets: [set(true), set(false), set(false)] }]);
    const b = aw([{ id: 'squat', sets: [set(false), set(true, 60, 6), set(false)] }]);
    const m = mergeActive(a, b);
    expect(m.log.exercises[0].sets.map((s) => s.done)).toEqual([true, true, false]);
    expect(m.log.exercises[0].sets[1]).toMatchObject({ kg: 60, reps: 6 });
  });

  it('tayanchda bajarilgan, bir qurilmada belgisi olib tashlangan set qaytib kelmaydi', () => {
    const base = activeDoneKeys(aw([{ id: 'squat', sets: [set(true), set(false)] }]));
    const unticked = aw([{ id: 'squat', sets: [set(false), set(false)] }]);
    const stale = aw([{ id: 'squat', sets: [set(true), set(false)] }]);
    // yangiroq (asosiy) nusxada olib tashlangan
    expect(mergeActive(unticked, stale, base).log.exercises[0].sets[0].done).toBe(false);
    // eskiroq nusxa asosiy bo'lsa ham — o'zgartirgan tomon yutadi
    expect(mergeActive(stale, unticked, base).log.exercises[0].sets[0].done).toBe(false);
  });

  it('ikkinchi qurilmada qo‘shilgan bajarilgan set va mashq qo‘shiladi; bajarilmagan qo‘shimcha — yo‘q', () => {
    const a = aw([{ id: 'squat', sets: [set(true)] }]);
    const b = aw([
      { id: 'squat', sets: [set(true), set(true, 55), set(false)] },
      { id: 'plank', sets: [set(true, 0, 30)] },
      { id: 'curl', sets: [set(false)] },
    ]);
    const m = mergeActive(a, b);
    expect(m.log.exercises.map((e) => e.exerciseId)).toEqual(['squat', 'plank']);
    expect(m.plan.map((p) => p.exerciseId)).toEqual(['squat', 'plank']);
    expect(m.log.exercises[0].sets).toHaveLength(2);
  });

  it('boshqa mashg‘ulot yoki o‘zgarishsiz — asosiy nusxa o‘zi qaytadi', () => {
    const a = aw([{ id: 'squat', sets: [set(true)] }]);
    expect(mergeActive(a, { ...a, log: { ...a.log, id: 'w2' } })).toBe(a);
    expect(mergeActive(a, aw([{ id: 'squat', sets: [set(true)] }]))).toBe(a);
  });

  it('mashqlar tartibi o‘zgargan bo‘lsa ham id bo‘yicha topiladi', () => {
    const a = aw([{ id: 'bench', sets: [set(false)] }, { id: 'row', sets: [set(false)] }]);
    const b = aw([{ id: 'row', sets: [set(true)] }, { id: 'bench', sets: [set(false)] }]);
    expect(mergeActive(a, b).log.exercises[1].sets[0].done).toBe(true);
  });
});
