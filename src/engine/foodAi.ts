// AI taxmini (api/foodAi.ts) → ro'yxatdagi ovqat. Bazada shu nomli ovqat bo'lsa — bazaning o'z sonlari ishlatiladi:
// bir xil ovqat yozib ham, rasmdan ham bir xil hisoblansin. AI'ning sonlari faqat bazada yo'q ovqatga.
import type { FoodItem } from '../data/foods';
import { fold } from '../lib/fold';
import { OWN } from './foodDay';
import { defaultPortion, foodKeyOf, foodUnits, withFood, type FoodIndex, type MealItem } from './foodText';
import { macroHands, mulHands } from './hands';

/** bitta o'lchov (masalan, 1 kosa): og'irligi, kaloriyasi, tarkibi; veg — undagi sabzavot va meva, gramm */
export interface AiPortion {
  unit: string;
  g: number;
  kcal: number;
  p: number;
  f: number;
  c: number;
  veg: number;
}
export interface AiFood extends AiPortion {
  name: string;
}
export interface AiPhoto {
  status: 'ok' | 'blurry' | 'no_food';
  foods: (AiFood & { qty: number; other: AiFood[] })[];
  /** rasmdan bilib bo'lmaydigan narsa haqida bitta savol («Manti ichida nima bor?»); birinchi javob — taxmin */
  ask: { food: number; q: string; options: (AiFood & { label: string })[] } | null;
}

const num = (v: unknown, max: number): v is number => typeof v === 'number' && v >= 0 && v <= max;
/** server tekshiradi, lekin kundalikka buzuq son tushmasligi uchun shu yerda ham qaraladi */
export function isPortion(x: unknown): x is AiPortion {
  const a = x as AiPortion;
  return !!a && typeof a === 'object' && typeof a.unit === 'string' && !!a.unit && num(a.g, 1500) && a.g >= 1 && num(a.kcal, 5000) && num(a.p, 500) && num(a.f, 500) && num(a.c, 800) && num(a.veg, 1500);
}
const isFood = (x: unknown): x is AiFood => isPortion(x) && typeof (x as AiFood).name === 'string' && !!(x as AiFood).name.trim();

/** server javobi → tekshirilgan natija (null — buzuq) */
export function readAiPhoto(x: unknown): AiPhoto | null {
  const a = x as AiPhoto;
  if (!a || !['ok', 'blurry', 'no_food'].includes(a.status)) return null;
  if (a.status !== 'ok') return { status: a.status, foods: [], ask: null };
  const list = Array.isArray(a.foods) ? a.foods : [];
  if (!list.length || !list.every((f) => isFood(f) && num(f.qty, 30) && f.qty > 0)) return null;
  const foods = list.map((f) => ({ ...f, other: (Array.isArray(f.other) ? f.other : []).filter(isFood) }));
  const k = a.ask;
  const ask = k && foods[k.food] && typeof k.q === 'string' && Array.isArray(k.options) && k.options.length > 1 && k.options.every((o) => isFood(o) && typeof o.label === 'string') ? k : null;
  return { status: 'ok', foods, ask };
}

/** AI o'lchovidan ovqat: 100 g dagi qiymatlar va qo'l o'lchovi bilan (bazadagi ovqatlardek gramm bilan ham yoziladi) */
export function aiFood(name: string, a: AiPortion): FoodItem {
  const k = 100 / a.g;
  const drink = ['stakan', 'chashka'].includes(a.unit);
  return { id: OWN + fold(name), name, cat: drink ? 'drink' : 'dish', kcal: a.kcal * k, p: a.p * k, f: a.f * k, c: a.c * k, units: [{ name: a.unit, g: a.g }], h: mulHands(macroHands(a, a.veg / 130), k), icon: drink ? 'glass' : 'pot' };
}

/** yozilgan, lekin bazada yo'q ovqat + AI o'lchovi; «2 kosa» deb yozilgan bo'lsa — 2 kosa */
export const aiItem = (i: MealItem, a: AiPortion): MealItem => withFood(i, aiFood(i.name, a));

/** rasmdagi ovqat */
export function photoItem(ix: FoodIndex, a: AiFood, qty: number): MealItem {
  const food = ix.exact.get(foodKeyOf(a.name));
  if (!food) return { name: a.name, food: aiFood(a.name, a), unit: { name: a.unit, g: a.g }, qty };
  if (food.noGram) {
    // retsept yoki o'zi o'lchagan ovqat — faqat porsiyada: AI ko'rgan kaloriyaga yaqin porsiya
    const { unit } = defaultPortion(food);
    const one = (food.kcal * unit.g) / 100;
    return { name: food.name, food, unit, qty: one > 0 ? Math.min(30, Math.max(0.5, Math.round(((a.kcal * qty) / one) * 2) / 2)) : qty };
  }
  // bazadagi shu o'lchov («1 dona manti — 50 g») rasmdagidan keskin farq qilmasa — bazaniki
  const own = foodUnits(food).find((u) => u.name === a.unit);
  return { name: food.name, food, unit: own && a.g > own.g * 0.6 && a.g < own.g * 1.7 ? own : { name: a.unit, g: a.g }, qty };
}
