import { describe, expect, it } from 'vitest';
import { EXERCISES } from '../../data/exercises';
import { DUMBBELL_ONLY, QUICK_MINUTES, quickPick } from '../quick';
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
  it('vaqt chizg‘ichi: 15–60, 5 daqiqa qadam; yaxlitlash «mashq yetmadi» demaydi', () => {
    expect(QUICK_MINUTES).toEqual([15, 20, 25, 30, 35, 40, 45, 50, 55, 60]);
    for (const minutes of QUICK_MINUTES) {
      const p = quickPick({ focus: 'full', minutes, equipment: GYM });
      expect(p.short, String(minutes)).toBe(false);
      expect(Math.abs(p.minutes - minutes), String(minutes)).toBeLessThanOrEqual(4);
    }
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
  it('dumba: ko‘prik/itarish, egilish, o‘tirish yoki hamla — navbat bilan; yuqori tana mashqi yo‘q', () => {
    const p = quickPick({ focus: 'glutes', minutes: 30, equipment: GYM });
    expect(p.items.map((x) => x.group)).toEqual(['Dumba', 'Son orqasi', 'Oyoq', 'Dumba']);
    expect(p.items[0].ex.pattern).toBe('glute');
    expect(p.items[1].ex.pattern).toBe('hinge');
    const all = quickPick({ focus: 'glutes', minutes: 60, equipment: GYM });
    expect(new Set(all.items.map((x) => x.ex.id)).size).toBe(all.items.length);
    expect(all.items.every((x) => ['glutes', 'hamstrings', 'quads'].includes(x.ex.primary[0]))).toBe(true);
    // jihozsiz ham chiqadi (ko'prikcha, hamla…)
    expect(quickPick({ focus: 'glutes', minutes: 30, equipment: [] }).items.length).toBeGreaterThanOrEqual(3);
  });
  it('qo‘l: bitseps va triseps navbat bilan; qorin: qorin, yon qorin, bel', () => {
    const arms = quickPick({ focus: 'arms', minutes: 30, equipment: GYM });
    expect(arms.items.map((x) => x.group)).toEqual(['Bitseps', 'Triseps', 'Bitseps', 'Triseps']);
    expect(arms.items.every((x) => x.ex.primary[0] === 'biceps' || x.ex.primary[0] === 'triceps')).toBe(true);
    const core = quickPick({ focus: 'core', minutes: 30, equipment: [] });
    expect(core.items.map((x) => x.group)).toEqual(['Qorin', 'Yon qorin', 'Qorin', 'Bel']);
    expect(new Set(core.items.map((x) => x.ex.id)).size).toBe(4);
  });
  it('ayol profilida butun tana pastki qismdan boshlanadi; hajm bir xil', () => {
    const f = quickPick({ focus: 'full', minutes: 30, equipment: GYM, sex: 'female' });
    const m = quickPick({ focus: 'full', minutes: 30, equipment: GYM, sex: 'male' });
    expect(f.items.map((x) => x.group)).toEqual(['Oyoq', 'Dumba', 'Orqa', 'Ko‘krak']);
    expect(m.items.map((x) => x.group)).toEqual(['Oyoq', 'Ko‘krak', 'Orqa', 'Dumba']);
    expect([f.items.length, f.sets, f.minutes]).toEqual([m.items.length, m.sets, m.minutes]);
    // boshqa fokuslarga ta'sir qilmaydi
    expect(quickPick({ focus: 'upper', minutes: 30, equipment: GYM, sex: 'female' })).toEqual(quickPick({ focus: 'upper', minutes: 30, equipment: GYM }));
  });
  it('jihozsiz: faqat o‘z vazni bilan bajariladigan mashqlar', () => {
    for (const focus of ['full', 'upper', 'lower', 'glutes', 'core'] as const) {
      const p = quickPick({ focus, minutes: 30, equipment: [] });
      expect(p.items.length, focus).toBeGreaterThan(0);
      expect(p.items.every((x) => x.ex.equipment.length === 0 && !x.ex.equipmentAny), focus).toBe(true);
    }
  });
  it('«Oyoq» guruhida birinchi — o‘tirish yoki hamla, boldir ko‘tarish emas (ChatGPT A3)', () => {
    for (const equipment of [[], ['pullupBar'], GYM] as EquipmentId[][])
      for (const focus of ['full', 'lower'] as const)
        for (const minutes of [15, 30])
          for (const sex of ['male', 'female'] as const) {
            const leg = quickPick({ focus, minutes, equipment, sex }).items.find((x) => x.group === 'Oyoq');
            expect(leg?.ex.pattern, `${equipment.length} ${focus} ${minutes} ${sex}`).not.toBe('calf');
          }
  });
});
