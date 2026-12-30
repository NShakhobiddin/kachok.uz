// GYMbos kursi (Telegram bot) va ilova bir odamga bir xil son ko'rsatishi kerak: oqsil 1,6 g/kg, kamomad ≤ 500 kkal, yog' ≤ 30%.
import { describe, expect, it } from 'vitest';
import type { Goal, Level, Profile } from '../../types';
import { planRates } from '../body';
import { MAX_DEFICIT, nutritionPlan, proteinPerKg, referenceWeight } from '../nutrition';

const prof = (o: Partial<Profile>): Profile => ({
  name: '',
  sex: 'male',
  age: 30,
  heightCm: 175,
  weightKg: 75,
  goal: 'fatLoss',
  level: 'beginner',
  daysPerWeek: 2,
  sessionMin: 30,
  trainingDays: [],
  equipment: [],
  injuries: [],
  focus: [],
  activity: 'light',
  healthFlags: [],
  dietPrefs: { noPork: false, lactoseFree: false, vegetarian: false },
  createdAt: '',
  ...o,
});
const karim = prof({ age: 45, heightCm: 170, weightKg: 80 });
const GOALS: Goal[] = ['fatLoss', 'muscle', 'strength', 'recomp', 'health'];
const LEVELS: Level[] = ['beginner', 'intermediate', 'advanced'];

describe('Kurs qoidalari: kursdagi uch qahramon ilovada ham shu sonni oladi', () => {
  it('Karim aka: 1 810 kkal, oqsil 130 g, yog‘ 60 g, haftasiga −0,45 kg', () => {
    const np = nutritionPlan(karim);
    expect([np.tdee, np.kcal, np.protein, np.fat]).toEqual([2306, 1810, 130, 60]);
    expect(np.weeklyChangeKg).toBe(-0.45);
    expect(nutritionPlan({ ...karim, activity: 'sedentary' }).kcal).toBe(1730);
  });
  it('Jasur: 2 580 kkal, 100 g; Nilufar: 1 880 kkal, 105 g', () => {
    const j = nutritionPlan(prof({ age: 24, heightCm: 178, weightKg: 62, goal: 'muscle', daysPerWeek: 3, sessionMin: 45 }));
    expect([j.kcal, j.protein]).toEqual([2580, 100]);
    const n = nutritionPlan(prof({ sex: 'female', age: 36, heightCm: 163, weightKg: 66, goal: 'health' }));
    expect([n.kcal, n.protein]).toEqual([1880, 105]);
  });
});

describe('Kurs qoidalari: chegaralar', () => {
  it('ozishda kamomad 500 kkal dan, yog‘ 30% dan oshmaydi; oqsil 1,3 g/kg dan tushmaydi', () => {
    for (const sex of ['male', 'female'] as const)
      for (const goal of GOALS)
        for (const level of LEVELS)
          for (const weightKg of [45, 60, 75, 90, 110, 140, 180])
            for (const heightCm of [150, 170, 190])
              for (const activity of ['sedentary', 'light', 'veryActive'] as const)
                for (const bodyFat of [undefined, 12, 35]) {
                  const p = prof({ sex, goal, level, weightKg, heightCm, activity, bodyFat, daysPerWeek: 4 });
                  const np = nutritionPlan(p);
                  const id = `${sex} ${goal} ${level} ${weightKg} ${heightCm} ${activity} ${bodyFat}`;
                  expect(np.tdee - np.kcal, id).toBeLessThanOrEqual(MAX_DEFICIT + 5);
                  expect((np.fat * 9) / np.kcal, id).toBeLessThanOrEqual(0.3);
                  expect(np.protein / referenceWeight(weightKg, heightCm), id).toBeGreaterThanOrEqual(1.3);
                }
  });
  it('og‘ir odamga 500 kkal chegarasi tushuntiriladi, «xavfsiz minimum» deyilmaydi', () => {
    const np = nutritionPlan(prof({ weightKg: 110, age: 40 }));
    expect(np.tdee - np.kcal).toBeGreaterThanOrEqual(495);
    expect(np.notes.join(' ')).toMatch(/500 kkal dan oshirilmaydi/);
    expect(np.notes.join(' ')).not.toMatch(/minimumdan/);
  });
  it('vazn maqsadidagi sur’atlar ham 500 kkal kamomaddan oshmaydi', () => {
    for (const r of planRates(-1)) expect((r * 7700) / 7).toBeLessThanOrEqual(MAX_DEFICIT);
  });
});

describe('Kurs qoidalari: 2 g/kg faqat tajribali, yog‘i kam va haftasiga 4+ marta mashq qiladiganga', () => {
  const lean = prof({ level: 'advanced', daysPerWeek: 4, weightKg: 70 });
  it('uch shart ham kerak', () => {
    expect(proteinPerKg(lean)).toBe(2);
    expect(proteinPerKg({ ...lean, level: 'beginner' })).toBe(1.6);
    expect(proteinPerKg({ ...lean, level: 'intermediate' })).toBe(1.6);
    expect(proteinPerKg({ ...lean, daysPerWeek: 3 })).toBe(1.6);
    expect(proteinPerKg({ ...lean, weightKg: 95 })).toBe(1.6);
    expect(proteinPerKg({ ...lean, bodyFat: 30 })).toBe(1.6);
    expect(proteinPerKg({ ...lean, weightKg: 95, bodyFat: 12 })).toBe(2);
  });
  it('sog‘liq maqsadida va 18 yoshgacha — 1,6', () => {
    expect(proteinPerKg({ ...lean, goal: 'health' })).toBe(1.6);
    expect(proteinPerKg({ ...lean, age: 16 })).toBe(1.6);
  });
  it('chegarada oqsil birdan sakramaydi: 0,5 kg farqqa ko‘pi bilan 10 g', () => {
    for (let kg = 60; kg < 100; kg += 0.5) {
      const a = nutritionPlan({ ...lean, weightKg: kg }).protein;
      const b = nutritionPlan({ ...lean, weightKg: kg + 0.5 }).protein;
      expect(Math.abs(a - b), `${kg}`).toBeLessThanOrEqual(10);
    }
  });
});
