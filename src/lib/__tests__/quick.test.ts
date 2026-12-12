import { describe, expect, it } from 'vitest';
import { EXERCISES } from '../../data/exercises';
import { DUMBBELL_ONLY, quickPick } from '../quick';
import type { EquipmentId } from '../../types';

const GYM: EquipmentId[] = ['barbell', 'rack', 'bench', 'inclineBench', 'dumbbells', 'cable', 'latPulldown', 'seatedRow', 'legPress', 'pullupBar'];

describe('quickPick', () => {
  it('har mashqqa ~7,5 daqiqa: 30 daqiqa — 4 ta, 60 — 8 ta', () => {
    expect(quickPick({ focus: 'full', minutes: 30, equipment: GYM }).items).toHaveLength(4);
    expect(quickPick({ focus: 'full', minutes: 60, equipment: GYM }).items).toHaveLength(8);
    expect(quickPick({ focus: 'full', minutes: 30, equipment: GYM }).sets).toBe(3);
  });
  it('15 daqiqa: 2 setdan 3 ta mashq — oyoq, ko‘krak, orqa', () => {
    const p = quickPick({ focus: 'full', minutes: 15, equipment: GYM });
    expect(p).toMatchObject({ minutes: 15, sets: 2, short: false });
    expect(p.items.map((x) => x.group)).toEqual(['Oyoq', 'Ko‘krak', 'Orqa']);
  });
  it('butun tana: guruhlar navbat bilan, takrorsiz', () => {
    const p = quickPick({ focus: 'full', minutes: 60, equipment: GYM });
    expect(p.items.slice(0, 4).map((x) => x.group)).toEqual(['Oyoq', 'Ko‘krak', 'Orqa', 'Dumba']);
    expect(new Set(p.items.map((x) => x.ex.id)).size).toBe(p.items.length);
  });
  it('yuqori va pastki fokus faqat o‘z guruhlaridan', () => {
    const up = quickPick({ focus: 'upper', minutes: 60, equipment: GYM });
    expect(up.items.every((x) => ['Ko‘krak', 'Orqa', 'Yelka', 'Qo‘l'].includes(x.group))).toBe(true);
    const low = quickPick({ focus: 'lower', minutes: 45, equipment: GYM });
    expect(low.items.every((x) => ['Oyoq', 'Dumba', 'Qorin'].includes(x.group))).toBe(true);
  });
  it('faqat gantel — shtanga va trenajyorlar yo‘q', () => {
    const p = quickPick({ focus: 'full', minutes: 60, equipment: DUMBBELL_ONLY });
    expect(p.items.length).toBeGreaterThan(0);
    expect(p.items.every((x) => x.ex.equipment.every((e) => e === 'dumbbells'))).toBe(true);
  });
  it('mashq yetmasa — haqiqiy daqiqa va «short»', () => {
    const few = EXERCISES.filter((e) => e.primary[0] === 'chest' && e.equipment.length === 0).slice(0, 2);
    const p = quickPick({ focus: 'full', minutes: 60, equipment: [], list: few });
    expect(p.items).toHaveLength(few.length);
    expect(p.short).toBe(true);
    expect(p.minutes).toBe(Math.round(p.items.length * 7.5));
  });
  it('«Boshqasi» (shift) boshqa mashqlarni beradi', () => {
    const a = quickPick({ focus: 'full', minutes: 30, equipment: GYM }).items.map((x) => x.ex.id);
    const b = quickPick({ focus: 'full', minutes: 30, equipment: GYM, shift: 1 }).items.map((x) => x.ex.id);
    expect(b).not.toEqual(a);
  });
  it('jarohatda tavsiya etilmagan mashq tanlanmaydi', () => {
    const p = quickPick({ focus: 'full', minutes: 60, equipment: GYM, injuries: ['knee'] });
    expect(p.items.some((x) => (x.ex.avoid ?? []).includes('knee'))).toBe(false);
  });
});
