import { describe, expect, it } from 'vitest';
import { buildFoodIndex, defaultPortion, foodKeyOf, itemMacro, parseMeal } from '../../engine/foodText';
import { FOOD_ICON } from '../foodIcons';
import { foodImg } from '../foodImages';
import { FOOD_CATS } from '../foods';
import { ANY_FOODS, ANY_MAP, FOOD_NAMES, LEX_FOODS } from '../lexicon';
import { foodIcon } from '../quickFoods';

const ix = buildFoodIndex(FOOD_NAMES);

describe('Ovqat lug‘ati', () => {
  it('kamida 1 000 nom, id takrorlanmaydi', () => {
    expect(new Set(FOOD_NAMES.map(([n]) => foodKeyOf(n))).size).toBeGreaterThanOrEqual(1000);
    expect(Object.keys(ANY_MAP)).toHaveLength(ANY_FOODS.length);
    expect(LEX_FOODS.every((f) => f.id.startsWith('lx-'))).toBe(true);
  });

  it('bitta nom ikki xil ovqatni anglatmaydi', () => {
    const seen = new Map<string, string>();
    const clash: string[] = [];
    for (const [n, f] of FOOD_NAMES) {
      const k = foodKeyOf(n);
      const had = seen.get(k);
      if (had && had !== f.id && (had.startsWith('lx-') || f.id.startsWith('lx-'))) clash.push(`${n}: ${had} / ${f.id}`);
      if (!had) seen.set(k, f.id);
    }
    expect(clash).toEqual([]);
  });

  it('har birining belgisi, turkumi, o‘lchovi va aqlga sig‘adigan kaloriyasi bor', () => {
    for (const f of LEX_FOODS) {
      expect(FOOD_ICON[foodIcon(f)], f.id).toMatch(/^M/);
      expect(FOOD_CATS[f.cat], f.id).toBeTruthy();
      if (f.img) expect(foodImg(f.img), `${f.id}: ${f.img} rasmi`).toBeTruthy();
      expect(f.kcal, f.id).toBeGreaterThanOrEqual(0);
      expect(f.kcal, f.id).toBeLessThanOrEqual(900);
      // makrolar kaloriyaga mos (spirtli ichimlikdan tashqari kaloriya makrolardan ko'p farq qilmaydi)
      expect(f.p * 4 + f.f * 9 + f.c * 4, f.id).toBeLessThanOrEqual(f.kcal * 1.15 + 12);
      const portionKcal = itemMacro({ name: f.name, food: f, ...defaultPortion(f) }).kcal;
      expect(portionKcal, `${f.id} porsiyasi`).toBeLessThanOrEqual(1300);
      expect(f.units?.length, f.id).toBeGreaterThan(0);
    }
  });

  it('nomi bilan yozilsa — o‘zi topiladi', () => {
    const lost = LEX_FOODS.filter((f) => {
      const r = parseMeal(f.name, ix);
      return r.length !== 1 || r[0].food?.id !== f.id;
    }).map((f) => `${f.name} → ${parseMeal(f.name, ix).map((i) => i.food?.id ?? '?').join('+')}`);
    expect(lost).toEqual([]);
  });

  it('ilgari bazada yo‘q ovqatlar endi topiladi', () => {
    const names = 'Shavla, Borsh, Sushi, Varaqi, Qurt, Kotlet, Pyure, Kurka, Ijjon, Karam sho‘rva, Okroshka, Gurunch, Kutab, Xinkali, Blinchik, No‘xat sho‘rak, Tuxum do‘lma, Kasha, Salat olivye, Steyk'.split(', ');
    for (const n of names) {
      const r = parseMeal(n, ix);
      expect(r, n).toHaveLength(1);
      expect(r[0].food, n).toBeTruthy();
      expect(itemMacro(r[0]).kcal, n).toBeGreaterThan(10);
    }
  });
});
