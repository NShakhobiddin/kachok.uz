import { describe, expect, it } from 'vitest';
import { FOOD_NAMES } from '../../data/lexicon';
import { foodHands } from '../../data/foodHands';
import type { FoodItem } from '../../data/foods';
import { aiFood, aiItem, isPortion, photoItem, readAiPhoto, type AiPortion } from '../foodAi';
import { ownFood, ownFoods } from '../foodDay';
import { buildFoodIndex, foodUnits, itemGrams, itemMacro, parseMeal } from '../foodText';
import { handsMacro } from '../hands';
import type { FoodEntry } from '../../types';

const ix = buildFoodIndex(FOOD_NAMES);
const BIB: AiPortion = { unit: 'kosa', g: 600, kcal: 730, p: 30, f: 25, c: 95, veg: 150 };
const one = (text: string) => parseMeal(text, ix)[0];

describe('AI taxmini → ovqat', () => {
  it('notanish ovqat: bir o‘lchovi AI aytganidek, qo‘l o‘lchovi ham shunga teng', () => {
    const it1 = one('bibimbap');
    expect(it1.food).toBeUndefined();
    expect(it1).not.toHaveProperty('said');
    const row = aiItem(it1, BIB);
    expect(row).toMatchObject({ name: 'Bibimbap', unit: { name: 'kosa', g: 600 }, qty: 1 });
    expect(itemMacro(row)).toMatchObject({ kcal: 730, p: 30, f: 25, c: 95 });
    const kcal = handsMacro(foodHands(row.food!, itemGrams(row))).kcal;
    expect(Math.abs(kcal - 730)).toBeLessThan(80);
  });
  it('yozilgan miqdor saqlanadi: kosa, yarim, katta, gramm, boshqa idish', () => {
    const row = (t: string) => aiItem(one(t), BIB);
    expect(row('2 kosa bibimbap')).toMatchObject({ unit: { name: 'kosa' }, qty: 2 });
    expect(itemMacro(row('yarim kosa bibimbap')).kcal).toBe(365);
    expect(itemMacro(row('katta bibimbap')).kcal).toBe(1095);
    expect(row('300 g bibimbap')).toMatchObject({ unit: { name: 'g', g: 1 }, qty: 300 });
    expect(itemMacro(row('300 g bibimbap')).kcal).toBe(365);
    expect(itemMacro(row('1 likopcha bibimbap')).kcal).toBe(Math.round((730 * 350) / 600));
    expect(row('bibimbap')).not.toHaveProperty('said');
    expect(foodUnits(aiFood('X', BIB)).map((u) => u.name)).toEqual(['kosa', 'g']);
    expect(foodUnits(aiFood('X', { ...BIB, unit: 'stakan' })).map((u) => u.name)).toEqual(['stakan', 'ml']);
  });
  it('kundalikka yozilgach keyingi safar bepul topiladi: kosada va grammda', () => {
    const e = (o: Partial<FoodEntry>) => ({ id: 'x', date: '2026-12-28', meal: 1, kcal: 1460, p: 60, f: 50, c: 190, name: 'Bibimbap', ...o }) as FoodEntry;
    const next = (entry: FoodEntry, text: string) => parseMeal(text, buildFoodIndex([...ownFoods([entry]).map((f): [string, FoodItem] => [f.name, f]), ...FOOD_NAMES]))[0];
    const a = next(e({ label: '2 kosa', g: 1200 }), 'bibimbap');
    expect(a).toMatchObject({ unit: { name: 'kosa' }, qty: 1 });
    expect(itemMacro(a).kcal).toBe(730);
    expect(itemMacro(next(e({ label: '2 kosa' }), '3 kosa bibimbap')).kcal).toBe(2190);
    expect(itemMacro(next(e({ label: '300 g', kcal: 365 }), 'bibimbap')).kcal).toBe(365);
    expect(next(e({}), 'bibimbap').unit.name).toBe('porsiya');
  });
});

describe('rasmdagi ovqat', () => {
  const f = (name: string, o: Partial<AiPortion> = {}) => ({ name, ...BIB, ...o });
  it('bazada bor ovqat — bazaning sonlari va o‘lchovi bilan', () => {
    const m = photoItem(ix, f('Manti', { unit: 'dona', g: 55, kcal: 140 }), 5);
    expect(m).toMatchObject({ name: 'Manti', unit: { name: 'dona', g: 50 }, qty: 5 });
    expect(itemMacro(m).kcal).toBe(itemMacro(one('5 ta manti')).kcal);
  });
  it('o‘lchovi bazadagidan keskin farq qilsa yoki bazada yo‘q idish bo‘lsa — rasmdagi og‘irlik', () => {
    expect(photoItem(ix, f('Manti', { unit: 'dona', g: 150 }), 2).unit).toEqual({ name: 'dona', g: 150 });
    expect(photoItem(ix, f('Manti', { unit: 'likopcha', g: 300 }), 1).unit).toEqual({ name: 'likopcha', g: 300 });
  });
  it('bazada yo‘q ovqat — AI sonlari bilan; o‘zi o‘lchagani — porsiyada, kaloriyasiga yaqin', () => {
    const b = photoItem(ix, f('Bibimbap'), 1.5);
    expect(itemMacro(b).kcal).toBe(1095);
    const own = ownFood('Shavlam', [1, 1, 0, 0]);
    const o = photoItem(buildFoodIndex([['Shavlam', own], ...FOOD_NAMES]), f('Shavlam', { kcal: 560 }), 1);
    expect(o.food).toBe(own);
    expect(o.qty).toBe(1.5); // 371 kkal × 1,5 ≈ 560
  });
});

describe('server javobini tekshirish', () => {
  it('buzuq o‘lchov o‘tmaydi', () => {
    expect(isPortion(BIB)).toBe(true);
    for (const bad of [null, 5, {}, { ...BIB, g: 0 }, { ...BIB, kcal: '730' }, { ...BIB, p: -1 }, { ...BIB, c: NaN }, { ...BIB, unit: '' }]) expect(isPortion(bad)).toBe(false);
  });
  it('rasm: holat, ovqatlar va savol', () => {
    const food = { ...BIB, name: 'Manti', qty: 5, other: [{ ...BIB, name: 'Xonim' }, { name: 'buzuq' }] };
    const r = readAiPhoto({ state: 'done', status: 'ok', foods: [food], ask: { food: 0, q: 'Ichida nima bor?', options: [{ ...BIB, name: 'Manti', label: 'Go‘sht' }] } });
    expect(r!.foods[0].other).toHaveLength(1);
    expect(r!.ask).toBeNull(); // bitta javobli savol — savol emas
    expect(readAiPhoto({ status: 'blurry' })).toEqual({ status: 'blurry', foods: [], ask: null });
    for (const bad of [null, {}, { status: 'ok', foods: [] }, { status: 'ok', foods: [{ ...food, qty: 0 }] }]) expect(readAiPhoto(bad)).toBeNull();
  });
});
