// Kun — istalgan vaqtda, istalgan tartibda: yozuvlar 4 mahalga emas, yeyilgan vaqtiga qarab guruhlanadi.
// Eski yozuvlarda vaqt yo'q (faqat mahal) — ular mahal nomi bilan, odatdagi o'rnida turadi.
import { entryHands } from '../data/foodHands';
import type { FoodItem } from '../data/foods';
import { clock } from '../lib/date';
import { fold } from '../lib/fold';
import type { FoodEntry } from '../types';
import { readNumber } from './foodText';
import { handsMacro, mulHands, type Hands } from './hands';

type Meal = FoodEntry['meal'];

/** vaqtdan mahal: tavsiyalar (mealIdeas) va eski ko'rinishlar uchun */
export function mealAt(at: string): Meal {
  const h = Number(at.slice(0, 2));
  return h >= 4 && h < 11 ? 0 : h >= 11 && h < 16 ? 1 : h >= 16 && h < 22 ? 2 : 3;
}

/** Taom va retsept oynasidan yozish: mahal tanlanmagan bo'lsa — hozirgi vaqt, tanlangan bo'lsa — faqat mahal */
export function whenEaten(meal: Meal | null): { meal: Meal; at?: string } {
  if (meal !== null) return { meal };
  const at = clock();
  return { meal: mealAt(at), at };
}

/** vaqti yozilmagan mahalning kun ichidagi o'rni */
export const MEAL_TIME = ['08:30', '13:00', '19:00', '16:30'];

export interface FoodGroup {
  key: string;
  /** yo'q bo'lsa — mahal nomi ko'rsatiladi */
  at?: string;
  meal: Meal;
  items: FoodEntry[];
}

/** Kun yozuvlari: bir vaqtda yozilganlar — bitta qator */
export function dayGroups(list: FoodEntry[]): FoodGroup[] {
  const map = new Map<string, FoodGroup>();
  for (const e of list) {
    const key = e.at ?? `m${e.meal}`;
    const g = map.get(key);
    if (g) g.items.push(e);
    else map.set(key, { key, ...(e.at ? { at: e.at } : {}), meal: e.meal, items: [e] });
  }
  const pos = (g: FoodGroup) => g.at ?? MEAL_TIME[g.meal];
  return [...map.values()].sort((a, b) => pos(a).localeCompare(pos(b)));
}

/** qo'lda kiritishda nom yozilmaganda qo'yiladigan nom */
export const NO_NAME = 'Qo‘lda kiritilgan';

export interface UsualFood {
  key: string;
  /** oxirgi marta yeyilgandagi miqdorlar bilan */
  items: FoodEntry[];
  kcal: number;
  n: number;
}

/** bazada yo'q, odamning o'zi o'lchagan ovqat (1 porsiya = 100 birlik, retseptlardagidek) */
export const OWN = 'own-';
export function ownFood(name: string, h: Hands, v = handsMacro(h), unit = 'porsiya'): FoodItem {
  return { id: OWN + fold(name), name, cat: 'dish', kcal: v.kcal, p: v.p, f: v.f, c: v.c, units: [{ name: unit, g: 100 }], noGram: true, h, icon: 'pot' };
}

/** Ilgari o'zi yozgan ovqatlar: keyingi safar nomini yozsa — oldingi o'lchovi bilan topiladi */
export function ownFoods(food: FoodEntry[]): FoodItem[] {
  const out = new Map<string, FoodItem>();
  for (let i = food.length - 1; i >= 0; i--) {
    const e = food[i];
    if (e.foodId || e.name === NO_NAME || e.kcal < 5) continue;
    const key = fold(e.name);
    if (!key || out.has(key)) continue;
    // «2 kosa» — bittasi 1 kosa; grammda yozilgani («300 g») — butuni bitta porsiya
    const [, num, unit] = /^(\S+) (.+)$/.exec(e.label ?? '') ?? [];
    const gram = unit === 'g' || unit === 'ml';
    const n = num && !gram ? readNumber(num) : null;
    const k = 1 / (n || 1);
    out.set(key, ownFood(e.name, mulHands(entryHands(e), k), { kcal: e.kcal * k, p: e.p * k, f: e.f * k, c: e.c * k }, n ? unit : undefined));
  }
  return [...out.values()];
}

const foodKey = (e: FoodEntry) => e.foodId ?? `n:${fold(e.name)}`;

/**
 * «O'zingiz yeydiganlar»: eng ko'p yozilgan ovqatlar va birga yeyiladigan to'plamlar («Tuxum, non, pomidor» — kamida 2 marta).
 * Bazada yo'q, o'zi yozgan ovqatlar ham kiradi.
 */
export function usualFoods(food: FoodEntry[], n = 6): UsualFood[] {
  const stat = new Map<string, UsualFood & { last: number }>();
  const add = (key: string, items: FoodEntry[], at: number) => {
    const s = stat.get(key);
    if (s) {
      s.n += 1;
      s.items = items;
      s.last = at;
    } else stat.set(key, { key, items, kcal: 0, n: 1, last: at });
  };
  const sets = new Map<string, FoodEntry[]>();
  food.forEach((e, i) => {
    if (e.name === NO_NAME || e.kcal < 5) return;
    add(foodKey(e), [e], i);
    const k = `${e.date} ${e.at ?? `m${e.meal}`}`;
    sets.set(k, [...(sets.get(k) ?? []), e]);
  });
  for (const items of sets.values()) {
    if (items.length < 2 || items.length > 4) continue;
    const keys = [...new Set(items.map(foodKey))].sort();
    if (keys.length === items.length) add(keys.join('+'), items, food.indexOf(items[items.length - 1]));
  }
  return [...stat.values()]
    .filter((s) => s.items.length === 1 || s.n >= 2)
    // teng bo'lsa — to'plam (bir bosishda hammasi), keyin yaqinda yeyilgani
    .sort((a, b) => b.n - a.n || b.items.length - a.items.length || b.last - a.last)
    .slice(0, n)
    .map(({ last: _, ...s }) => ({ ...s, kcal: Math.round(s.items.reduce((a, e) => a + e.kcal, 0)) }));
}
