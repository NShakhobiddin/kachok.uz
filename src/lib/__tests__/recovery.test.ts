import { describe, expect, it } from 'vitest';
import { muscleRecovery } from '../../engine/stats';
import { hoursToReady, recoverySummary } from '../recovery';
import type { MuscleId, WorkoutLog } from '../../types';

const LEGS: MuscleId[] = ['quads', 'adductors', 'hamstrings', 'glutes', 'calves'];

describe('hoursToReady', () => {
  it('tayyor mushakka vaqt kerak emas', () => {
    expect(hoursToReady(1)).toBe(0);
    expect(hoursToReady(0.8)).toBe(0);
  });
  it('charchagan sari ko‘proq', () => {
    expect(hoursToReady(0.5)).toBeGreaterThan(40);
    expect(hoursToReady(0)).toBeGreaterThan(hoursToReady(0.5));
  });
});

describe('recoverySummary', () => {
  it('hammasi tayyor', () => {
    expect(recoverySummary({})).toMatchObject({ title: 'Hammasi tayyor', resting: 0 });
  });
  it('oyoq kunidan keyin: yuqori tana tayyor, oyoqlarga dam', () => {
    const rec = Object.fromEntries(LEGS.map((m) => [m, 0.5])) as Partial<Record<MuscleId, number>>;
    const s = recoverySummary(rec);
    expect(s.title).toBe('Yuqori tana, press va bel tayyor');
    expect(s.text).toBe('Oyoqlarga yana 2 kun dam bering.');
  });
  it('itarish kunidan keyin: guruhlar nomi bilan, eng charchagani oldin', () => {
    const s = recoverySummary({ chest: 0.2, triceps: 0.6, frontDelts: 0.7 });
    expect(s.title).toBe('Oyoqlar, press va bel tayyor');
    expect(s.text).toMatch(/^Ko‘krak, triseps va yelkaga yana \d kun dam bering\.$/);
  });
  it('ozgina charchoq — ertagacha', () => {
    expect(recoverySummary({ calves: 0.75 }).text).toBe('Boldirga ertagacha dam bering.');
  });
  it('hamma joy charchagan', () => {
    const all = ['chest', 'frontDelts', 'sideDelts', 'rearDelts', 'biceps', 'forearms', 'triceps', 'traps', 'lats', 'upperBack', 'lowerBack', 'abs', 'obliques', ...LEGS] as MuscleId[];
    const s = recoverySummary(Object.fromEntries(all.map((m) => [m, 0.3])));
    expect(s.title).toBe('Tana tiklanmoqda');
    expect(s.text).toMatch(/^Butun tanaga yana \d kun dam bering\.$/);
  });
  it('muscleRecovery bilan: kecha og‘ir oyoq mashg‘uloti', () => {
    const now = new Date('2026-12-08T10:00:00');
    const log = {
      id: 'x',
      startedAt: '2026-12-07T17:00:00',
      finishedAt: '2026-12-07T18:00:00',
      exercises: [{ exerciseId: 'back-squat', sets: Array.from({ length: 8 }, () => ({ kg: 60, reps: 8, done: true })) }],
    } as unknown as WorkoutLog;
    const s = recoverySummary(muscleRecovery([log], now));
    expect(s.title.startsWith('Yuqori tana')).toBe(true);
    expect(s.text).toMatch(/dam bering\.$/);
    expect(s.resting).toBeGreaterThan(0);
  });
});

describe('recoverySummary: faqat press tayyor bo‘lsa', () => {
  it('guruhlar nomi bilan', () => {
    const s = recoverySummary({ chest: 0.6, quads: 0.4, glutes: 0.4 });
    expect(s.title).toBe('Orqa, yelka va boshqalar tayyor');
    expect(s.text).toMatch(/^Son oldi, dumba va ko‘krakka yana \d kun dam bering\.$/);
  });
});

describe('recoverySummary: ko‘p qism charchagan', () => {
  it('eng charchagan 2 tasi va «boshqalar» — tayyor qism bilan zid emas', () => {
    const s = recoverySummary({ lats: 0.5, biceps: 0.6, quads: 0.4, glutes: 0.7, abs: 0.75 });
    expect(s.title).toBe('Ko‘krak, yelka va boshqalar tayyor');
    expect(s.text).toMatch(/^Son oldi, orqa va boshqalarga yana \d kun dam bering\.$/);
  });
});

describe('recoverySummary: ko‘pchiligi tiklanmoqda', () => {
  it('butun tana mashg‘ulotidan keyin — «Tana tiklanmoqda», tayyorlari jumlada', () => {
    const s = recoverySummary({ chest: 0.5, lats: 0.5, biceps: 0.6, quads: 0.5, hamstrings: 0.6, glutes: 0.5, abs: 0.7, lowerBack: 0.7 });
    expect(s.title).toBe('Tana tiklanmoqda');
    expect(s.text).toMatch(/^Yelka, triseps va boldir tayyor, qolganiga yana \d kun dam bering\.$/);
  });
});
