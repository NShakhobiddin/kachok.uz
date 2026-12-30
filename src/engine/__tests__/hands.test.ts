import { describe, expect, it } from 'vitest';
import { entryHands, foodHands } from '../../data/foodHands';
import { FOOD_DB, FOOD_MAP, portion } from '../../data/foods';
import type { Goal, Profile } from '../../types';
import { addHands, HAND, half, handNorm, handsMacro, macroHands, mulHands, type Macro } from '../hands';
import { nutritionPlan } from '../nutrition';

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

/** bir o'lchovga teng mahsulotlar o'rtachasi */
const mean = (list: [string, number][]): Macro => {
  const v = list.map(([id, g]) => portion(FOOD_MAP[id], g));
  const m = (k: keyof Macro) => v.reduce((a, x) => a + x[k], 0) / v.length;
  return { kcal: m('kcal'), p: m('p'), f: m('f'), c: m('c') };
};

describe('Qo‘l o‘lchovi', () => {
  it('bitta o‘lchov qiymati bazadagi odatiy mahsulotlarga mos', () => {
    const kaft = mean([['chicken-breast', 100], ['beef', 100], ['fish-white', 100], ['egg', 165], ['tvorog', 180], ['lamb', 100]]);
    expect(Math.abs(kaft.kcal / HAND[0].kcal - 1)).toBeLessThan(0.2);
    expect(Math.abs(kaft.p / HAND[0].p - 1)).toBeLessThan(0.2);
    const musht = mean([['rice', 150], ['buckwheat', 150], ['non', 70], ['potato', 200]]);
    expect(Math.abs(musht.kcal / HAND[1].kcal - 1)).toBeLessThan(0.15);
    expect(Math.abs(musht.c / HAND[1].c - 1)).toBeLessThan(0.15);
    expect(portion(FOOD_MAP.oil, 14).kcal).toBeCloseTo(HAND[3].kcal, -1);
  });

  it('kunlik me’yor butun sonlarda, kaloriya farqi 3% dan kam, oqsil yetadi', () => {
    // uch kurs qahramoni va ikki odatiy odam — kursQoidalari.test.ts dagi hisob bilan
    const cases: [Partial<Profile>, number[]][] = [
      [{ age: 45, heightCm: 170, weightKg: 80 }, [4, 4, 4, 1]],
      [{ age: 24, heightCm: 178, weightKg: 62, goal: 'muscle', daysPerWeek: 3, sessionMin: 45 }, [2, 9, 6, 2]],
      [{ sex: 'female', age: 36, heightCm: 163, weightKg: 66, goal: 'health' }, [3, 5, 4, 2]],
    ];
    for (const [o, want] of cases) {
      const np = nutritionPlan(prof(o));
      expect(handNorm(np), `${np.kcal}`).toEqual(want);
    }
    for (const goal of ['fatLoss', 'muscle', 'strength', 'recomp', 'health'] as Goal[])
      for (const sex of ['male', 'female'] as const)
        for (const weightKg of [50, 65, 80, 100, 130]) {
          const np = nutritionPlan(prof({ goal, sex, weightKg }));
          const h = handNorm(np);
          const v = handsMacro(h);
          const id = `${goal} ${sex} ${weightKg}: ${np.kcal}/${np.protein} → ${h}`;
          expect(h.every((n) => Number.isInteger(n) && n >= 1), id).toBe(true);
          expect(Math.abs(v.kcal / np.kcal - 1), id).toBeLessThan(0.03);
          expect(v.p / np.protein, id).toBeGreaterThan(0.93);
        }
  });

  it('makrolardan qo‘l o‘lchoviga va orqaga — kaloriya saqlanadi', () => {
    for (const id of ['osh', 'lagmon', 'manti', 'somsa', 'norin', 'pizza']) {
      const f = FOOD_MAP[id];
      const h = foodHands(f, 300);
      expect(h.every((n) => n >= 0), id).toBe(true);
      expect(Math.abs(handsMacro(h).kcal / ((f.kcal * 300) / 100) - 1), id).toBeLessThan(0.15);
    }
    // osh: guruch ko'p, go'sht kamroq, yog' bor
    const osh = foodHands(FOOD_MAP.osh, 350);
    expect(osh[1]).toBeGreaterThan(osh[0]);
    expect(osh[3]).toBeGreaterThan(1);
  });

  it('har bir mahsulot o‘z guruhiga tushadi', () => {
    expect(foodHands(FOOD_MAP['chicken-breast'], 100)[0]).toBe(1);
    expect(foodHands(FOOD_MAP.egg, 165)[0]).toBe(1);
    expect(foodHands(FOOD_MAP.apple, 130)).toEqual([0, 0, 1, 0]);
    expect(foodHands(FOOD_MAP.cucumber, 260)[2]).toBe(2);
    expect(half(foodHands(FOOD_MAP.non, 70)[1])).toBe(1);
    for (const f of FOOD_DB) expect(foodHands(f, 100).every((n) => Number.isFinite(n) && n >= 0), f.id).toBe(true);
  });

  it('eski yozuvlar ham hisoblanadi: bazadagi taom, faqat kaloriya, bo‘sh', () => {
    expect(half(entryHands({ foodId: 'chicken-breast', g: 200, ...portion(FOOD_MAP['chicken-breast'], 200) })[0])).toBe(2);
    const only = entryHands({ kcal: 400, p: 0, f: 0, c: 0 });
    expect(Math.abs(handsMacro(only).kcal - 400)).toBeLessThan(5);
    expect(entryHands({ kcal: 0, p: 0, f: 0, c: 0 })).toEqual([0, 0, 0, 0]);
    // o'zi o'lchagan ovqat — yozilganicha
    expect(entryHands({ foodId: 'osh', h: [1, 2, 0, 1], kcal: 9, p: 0, f: 0, c: 0 })).toEqual([1, 2, 0, 1]);
  });

  it('amallar', () => {
    expect(addHands([1, 0, 2, 0.5], [0, 1, 1, 0.5])).toEqual([1, 1, 3, 1]);
    expect(mulHands([1, 2, 0, 1], 1.5)).toEqual([1.5, 3, 0, 1.5]);
    expect(macroHands({ kcal: 0, p: 0, f: 0, c: 0 }, 2)).toEqual([0, 0, 2, 0]);
    expect([half(0.24), half(0.26), half(1.74), half(1.76)]).toEqual([0, 0.5, 1.5, 2]);
  });
});
