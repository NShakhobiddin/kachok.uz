import { describe, expect, it } from 'vitest';
import { fmtKcal, macroWords, nextMealIndex, plateVerdict } from '../plate';

const np = { kcal: 2810, protein: 140, fat: 62, carbs: 423 };
const base = { np, isToday: true, hour: 15, eatenMeals: new Set([0, 1]), goal: 'muscle' };

describe('Likopcha: so‘z bilan baho va xulosa', () => {
  it('ming xonalari bo‘linmas bo‘shliq bilan', () => {
    expect(fmtKcal(2810)).toBe('2 810');
    expect(fmtKcal(936)).toBe('936');
  });

  it('hech narsa yeyilmagan — «hali yo‘q» va qo‘shishga undash', () => {
    const w = macroWords({ kcal: 0, p: 0, f: 0, c: 0 }, np);
    expect(w.p.tone).toBe('none');
    const v = plateVerdict({ ...base, tot: { kcal: 0, p: 0, f: 0, c: 0 }, eatenMeals: new Set() });
    expect(v.tone).toBe('info');
    expect(v.head).toContain('hali hech narsa');
  });

  it('kunning uchdan biri yeyilgan, oqsil kam — keyingi mahalga aniq maslahat', () => {
    const tot = { kcal: 936, p: 40, f: 39, c: 105 };
    expect(macroWords(tot, np).p).toEqual({ text: 'ko‘proq kerak', tone: 'low' });
    expect(macroWords(tot, np).c.tone).toBe('good');
    const v = plateVerdict({ ...base, tot, hour: 17 });
    expect(v.head).toBe('Yaxshi ketyapsiz, lekin oqsil kam.');
    expect(v.text).toBe('Bugun yana ~1 870 kkal yeyishingiz kerak. Kechki ovqatda go‘sht, tovuq, baliq yoki tuxum bo‘lsin.');
  });

  it('ertalab oz yeyilganda oqsil uchun koyimaydi', () => {
    const tot = { kcal: 300, p: 15, f: 12, c: 35 };
    expect(macroWords(tot, np).p.tone).toBe('good');
  });

  it('ozishda «mumkin», go‘shtsiz ovqatlanishda o‘simlik oqsili taklif qilinadi', () => {
    const tot = { kcal: 900, p: 30, f: 30, c: 120 };
    const v = plateVerdict({ ...base, tot, goal: 'fatLoss', vegetarian: true, hour: 12, eatenMeals: new Set([0]) });
    expect(v.text).toContain('yeyishingiz mumkin');
    expect(v.text).toContain('Tushlikda tuxum, tvorog, loviya yoki no‘xat');
  });

  it('me’yorga yetdi va oshdi — tinch ohangda', () => {
    expect(plateVerdict({ ...base, tot: { kcal: 2760, p: 150, f: 60, c: 400 } }).head).toContain('bajarildi');
    const over = plateVerdict({ ...base, tot: { kcal: 3300, p: 150, f: 90, c: 450 } });
    expect(over.tone).toBe('warn');
    expect(over.head).toBe('Bugun me’yordan ~490 kkal ko‘p.');
    expect(over.text).toContain('Xavotir olmang');
    expect(macroWords({ kcal: 3300, p: 150, f: 90, c: 450 }, np).f).toEqual({ text: 'ko‘p', tone: 'high' });
  });

  it('o‘tgan kun — maslahatsiz, faqat xulosa', () => {
    const v = plateVerdict({ ...base, isToday: false, tot: { kcal: 2700, p: 120, f: 60, c: 380 } });
    expect(v.head).toBe('Me’yorda bo‘lgan.');
    expect(v.text).toBe('Shu kuni 2 700 kkal yeyilgan, me’yor 2 810.');
  });

  it('keyingi mahal: soat va yeyilganlarga qarab', () => {
    expect(nextMealIndex(9, new Set())).toBe(0);
    expect(nextMealIndex(9, new Set([0]))).toBe(1);
    expect(nextMealIndex(18, new Set([0, 1]))).toBe(2);
    expect(nextMealIndex(23, new Set([0, 1, 2]))).toBe(3);
  });
});
