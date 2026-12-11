import { describe, expect, it } from 'vitest';
import { EQUIPMENT_PRESETS, MUSCLES, primaryGroup, shownMuscles } from '../../data/catalog';
import { EXERCISE_MAP } from '../../data/exercises';
import type { PlannedExercise, Profile } from '../../types';
import { DEFAULT_DAYS, generateProgram, manualPlanned, suggestExtra, weeklyVolume } from '../program';
import { suggest } from '../progression';

const base: Profile = {
  sex: 'female', age: 28, heightCm: 165, weightKg: 60, goal: 'muscle', level: 'intermediate', daysPerWeek: 3, sessionMin: 60,
  days: DEFAULT_DAYS[3], equipment: EQUIPMENT_PRESETS[0].items, injuries: [], focus: [], activity: 'light', healthFlags: [],
  dietPrefs: [], createdAt: '2026-01-01',
} as unknown as Profile;

const cardio = Object.values(EXERCISE_MAP).filter((e) => e.pattern === 'cardio' && e.primary.length === 0);

describe('Kardio: asosiy mushak bo‘sh bo‘lsa ham ilova yiqilmaydi', () => {
  it('katalogda bunday kardio mashqlar bor va ular ikkilamchi mushakni ko‘rsatadi', () => {
    expect(cardio.length).toBeGreaterThan(0);
    for (const ex of cardio) {
      expect(primaryGroup(ex)).toBeUndefined();
      expect(shownMuscles(ex)).toEqual(ex.secondary);
      expect(ex.secondary.every((m) => !!MUSCLES[m])).toBe(true);
    }
    expect(primaryGroup(EXERCISE_MAP['back-squat'])).toBe(MUSCLES[EXERCISE_MAP['back-squat'].primary[0]].group);
  });

  it('kardio haftalik kuch hajmiga qo‘shilmaydi', () => {
    const prog = generateProgram(base);
    const before = weeklyVolume(prog);
    const days = prog.days.map((d, i) => (i === 0 ? { ...d, exercises: [...d.exercises, manualPlanned(EXERCISE_MAP['running'], base)] } : d));
    expect(weeklyVolume({ days })).toEqual(before);
  });

  it('kardio qo‘shilgan kunga qo‘shimcha mashq tavsiyasi xatosiz ishlaydi', () => {
    const prog = generateProgram(base);
    for (const ex of cardio.slice(0, 5)) {
      const day = { exercises: [...prog.days[0].exercises, manualPlanned(ex, base)] };
      expect(() => suggestExtra(day, prog, base)).not.toThrow();
    }
  });

  it('kardio uchun progressiya tavsiyasi xatosiz', () => {
    const ctx = { bodyKg: 60, sex: 'female' as const, level: 'intermediate' as const };
    for (const ex of cardio) {
      const pe: PlannedExercise = manualPlanned(ex, base);
      expect(() => suggest(ex, pe, [], ctx)).not.toThrow();
    }
  });
});
