import { describe, expect, it } from 'vitest';
import { fmtKcal, macroWords, nextMealIndex, plateVerdict } from '../plate';

const np = { kcal: 2810, protein: 140, fat: 62, carbs: 423 };
const base = { np, isToday: true, hour: 15, eatenMeals: new Set([0, 1]), goal: 'muscle' };
const NB = String.fromCharCode(160);

describe('Ovqat: so‘z bilan baho va qisqa xulosa', () => {
  it('ming xonalari bo‘linmas bo‘shliq bilan', () => {
    expect(fmtKcal(2810)).toBe(`2${NB}810`);
    expect(fmtKcal(936)).toBe('936');
  });

  it('hech narsa yeyilmagan — «hali yo‘q» va qo‘shishga undash', () => {
    const w = macroWords({ kcal: 0, p: 0, f: 0, c: 0 }, np);
    expect(w.p.tone).toBe('none');
    const v = plateVerdict({ ...base, tot: { kcal: 0, p: 0, f: 0, c: 0 }, eatenMeals: new Set() });
    expect(v.tone).toBe('info');
    expect(v.head).toBe('Hali hech narsa yozilmadi');
  });

  it('kunning uchdan biri yeyilgan, oqsil kam — keyingi mahalga bitta aniq gap', () => {
    const tot = { kcal: 936, p: 40, f: 39, c: 105 };
    expect(macroWords(tot, np).p).toEqual({ text: 'ko‘proq kerak', tone: 'low' });
    expect(macroWords(tot, np).c.tone).toBe('good');
    const v = plateVerdict({ ...base, tot, hour: 17 });
    expect(v.head).toBe('Yaxshi ketyapsiz');
    expect(v.text).toBe('Oqsil kam — kechki ovqatda go‘sht yoki tuxum bo‘lsin.');
    // oqsil yetarli bo'lsa — qolgan kaloriya
    expect(plateVerdict({ ...base, tot: { kcal: 936, p: 60, f: 30, c: 100 } }).text).toBe(`Yana ~1${NB}870 kkal yeyishingiz kerak.`);
  });

  it('ertalab oz yeyilganda oqsil uchun koyimaydi', () => {
    expect(macroWords({ kcal: 300, p: 15, f: 12, c: 35 }, np).p.tone).toBe('good');
  });

  it('ozishda «mumkin», go‘shtsiz ovqatlanishda o‘simlik oqsili taklif qilinadi', () => {
    expect(plateVerdict({ ...base, tot: { kcal: 900, p: 60, f: 30, c: 120 }, goal: 'fatLoss' }).text).toContain('yeyishingiz mumkin');
    const v = plateVerdict({ ...base, tot: { kcal: 900, p: 30, f: 30, c: 120 }, vegetarian: true, hour: 12, eatenMeals: new Set([0]) });
    expect(v.text).toBe('Oqsil kam — tushlikda tuxum, tvorog yoki loviya bo‘lsin.');
  });

  it('me’yorga yetdi va oshdi — tinch ohangda', () => {
    expect(plateVerdict({ ...base, tot: { kcal: 2760, p: 150, f: 60, c: 400 } }).head).toBe('Me’yor bajarildi — zo‘r!');
    const over = plateVerdict({ ...base, tot: { kcal: 3300, p: 150, f: 90, c: 450 } });
    expect(over.tone).toBe('warn');
    expect(over.head).toBe('Me’yordan ~490 kkal ko‘p');
    expect(over.text).toContain('Xavotir olmang');
    expect(macroWords({ kcal: 3300, p: 150, f: 90, c: 450 }, np).f).toEqual({ text: 'ko‘p', tone: 'high' });
  });

  it('o‘tgan kun — maslahatsiz, faqat xulosa', () => {
    const v = plateVerdict({ ...base, isToday: false, tot: { kcal: 2700, p: 120, f: 60, c: 380 } });
    expect(v.head).toBe('Me’yorda bo‘lgan');
    expect(v.text).toBe(`2${NB}700 / 2${NB}810 kkal yeyilgan.`);
    expect(plateVerdict({ ...base, isToday: false, tot: { kcal: 0, p: 0, f: 0, c: 0 } }).head).toBe('Bu kun yozilmagan');
  });

  it('keyingi mahal: soat va yeyilganlarga qarab', () => {
    expect(nextMealIndex(9, new Set())).toBe(0);
    expect(nextMealIndex(9, new Set([0]))).toBe(1);
    expect(nextMealIndex(18, new Set([0, 1]))).toBe(2);
    expect(nextMealIndex(23, new Set([0, 1, 2]))).toBe(3);
  });
});
