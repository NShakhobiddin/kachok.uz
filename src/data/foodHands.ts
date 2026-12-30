// Bazadagi ovqatlar qo'l o'lchovida: go'sht — og'irligidan (100 g = 1 kaft), sabzavot va meva — og'irligidan (130 g = 1 hovuch),
// taomlar — tarkibidagi sabzavot miqdori (quyidagi jadval) va makrolardan. Kundalikdagi 4 hisoblagich shundan yig'iladi.
import { HAND, macroHands, mulHands, type Hands, type Macro } from '../engine/hands';
import type { FoodEntry } from '../types';
import { FOOD_DB, type FoodItem } from './foods';
import { RECIPES, RECIPE_FOODS, RECIPE_PREFIX } from './recipes';

/** taomning 100 g idagi sabzavot, hovuch (100 g da 40 g sabzavot — 0,3) */
const VEG: Record<string, number> = {
  osh: 0.14, 'osh-tovuq': 0.14, somsa: 0.08, 'somsa-kok': 0.25, 'somsa-qovoq': 0.3, lagmon: 0.22, 'qovurma-lagmon': 0.2, mastava: 0.15, shorva: 0.22, 'kuza-shorva': 0.22,
  manti: 0.12, 'manti-qovoq': 0.3, chuchvara: 0.08, 'chuchvara-qovurma': 0.08, moshxorda: 0.12, 'moshkichiri-dish': 0.1, 'qozon-kabob': 0.08, dimlama: 0.4, 'achchiq-chuchuk': 0.75, chalop: 0.3,
  qovurma: 0.12, 'tovuq-qovurma': 0.1, xonim: 0.12, beshbarmoq: 0.06, 'shivit-oshi': 0.15, mampar: 0.2, 'ugra-oshi': 0.1, dolma: 0.25, norin: 0.05, gumma: 0.05,
  shawarma: 0.12, burger: 0.08, pizza: 0.08, hotdog: 0.04, juice: 0.7, kompot: 0.12,
};
/** go'shtlarning 1 kaftga teng grammi (asosan 100 g) */
const KAFT_G: Record<string, number> = { egg: 165, 'egg-white': 230, tvorog: 180, 'tvorog-0': 160, suzma: 200 };
const GREENS = new Set(['onion', 'pepper', 'cabbage', 'zucchini', 'eggplant', 'spinach', 'greens', 'garlic']);
const FRESH = new Set(FOOD_DB.filter((f) => (f.cat === 'veg' && f.kcal < 100) || f.cat === 'fruit').map((f) => f.id));

/** retsept sabzavoti — masalliqlaridan */
const RECIPE_VEG: Record<string, number> = Object.fromEntries(
  RECIPES.map((r) => [RECIPE_PREFIX + r.id, r.ing.reduce((a, i) => a + ('id' in i && (GREENS.has(i.id) || FRESH.has(i.id)) ? i.g / 130 : 0), 0)]),
);

/** Ovqatning g grammidagi (retseptda — 100 = 1 porsiya) qo'l o'lchovi */
export function foodHands(f: FoodItem, g: number): Hands {
  const k = g / 100;
  if (f.h) return mulHands(f.h, k);
  const v: Macro = { kcal: f.kcal * k, p: f.p * k, f: f.f * k, c: f.c * k };
  const kaft = KAFT_G[f.id] ?? (f.cat === 'meat' ? 100 : 0);
  if (kaft) {
    const n = g / kaft;
    return [n, 0, 0, Math.max(0, v.kcal - n * HAND[0].kcal) / HAND[3].kcal];
  }
  // quritilgan meva mayda, lekin shirin — kaloriyasidan
  if (f.cat === 'fruit') return [0, 0, f.kcal > 150 ? v.kcal / 75 : g / 130, 0];
  if (f.cat === 'veg' && f.kcal < 100) return [0, 0, g / 130, v.f > 1 ? v.f / HAND[3].f : 0];
  return macroHands(v, (VEG[f.id] ?? RECIPE_VEG[f.id] ?? 0) * k);
}

const ALL: Record<string, FoodItem> = Object.assign(Object.create(null), Object.fromEntries([...FOOD_DB, ...RECIPE_FOODS].map((f) => [f.id, f])));

/** Kundalik yozuvining qo'l o'lchovi (eski yozuvlarda ham: mahsuloti va kaloriyasidan) */
export function entryHands(e: Pick<FoodEntry, 'h' | 'foodId' | 'g' | 'kcal' | 'p' | 'f' | 'c'>): Hands {
  if (e.h) return e.h;
  const f = e.foodId ? ALL[e.foodId] : undefined;
  if (f && f.kcal > 0) return foodHands(f, f.noGram || !e.g ? (e.kcal / f.kcal) * 100 : e.g);
  return macroHands(e);
}
