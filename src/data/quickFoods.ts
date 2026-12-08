// «Ovqat qo'shish» oynasi: katta rasmli tez tanlov — odamning o'zi ko'p yeydigan taomlar (bo'lmasa — eng ommabop milliy taomlar),
// belgi (rasm bo'lmaganda) va kosa / dona / likopchada porsiya tanlovi (grammsiz).
import { DISHES } from './dishes';
import type { FoodCat, FoodItem } from './foods';
import { RECIPES, RECIPE_PREFIX } from './recipes';

/** tarix bo'lmaganda: O'zbekistonda eng ko'p yeyiladiganlar (tartib bilan) */
export const DEFAULT_QUICK = ['osh', 'non', 'somsa', 'lagmon', 'egg', 'qatiq', 'manti', 'shorva', 'chicken-breast', 'tea'];

const BY_ID: Record<string, string> = {
  egg: '🥚',
  'egg-white': '🥚',
  non: '🫓',
  qatiq: '🥛',
  milk: '🥛',
  tea: '🍵',
  'coffee-milk': '☕',
  cola: '🥤',
  'chicken-breast': '🍗',
  'chicken-thigh': '🍗',
  beef: '🥩',
  lamb: '🥩',
  mince: '🥩',
  liver: '🥩',
  'fish-white': '🐟',
  salmon: '🐟',
  tuna: '🐟',
  sausage: '🌭',
  'hotdog-sausage': '🌭',
  tvorog: '🥣',
  'tvorog-0': '🥣',
  'yogurt-greek': '🥣',
  'yogurt-sweet': '🥣',
  cheese: '🧀',
  brynza: '🧀',
  rice: '🍚',
  buckwheat: '🥣',
  potato: '🥔',
  'potato-fried': '🍟',
  salad: '🥗',
  'salad-oil': '🥗',
  apple: '🍎',
  banana: '🍌',
  whey: '🥤',
};
const BY_CAT: Record<FoodCat, string> = {
  recipe: '🍽️',
  dish: '🍲',
  meat: '🍗',
  dairy: '🥛',
  grain: '🍞',
  veg: '🥗',
  fruit: '🍎',
  nut: '🥜',
  fat: '🫒',
  sweet: '🍬',
  drink: '🥤',
  fast: '🍔',
};
const DISH_ICON: Record<string, string> = Object.fromEntries(DISHES.map((d) => [d.id, d.icon]));
const RECIPE_ICON: Record<string, string> = Object.fromEntries(RECIPES.map((r) => [RECIPE_PREFIX + r.id, r.icon]));

/** taom belgisi: aniq taom → milliy taom → retsept → turkum */
export const foodEmoji = (f: Pick<FoodItem, 'id' | 'cat'>): string => BY_ID[f.id] ?? DISH_ICON[f.id] ?? RECIPE_ICON[f.id] ?? BY_CAT[f.cat] ?? '🍽️';

/** plitkadagi qisqa nom: «Osh (palov)» → «Osh», «Qatiq / kefir 2.5%» → «Qatiq» */
export const shortName = (name: string): string =>
  name
    .replace(/\s*\([^)]*\)/g, '')
    .split(' / ')[0]
    .trim();

/**
 * Tez tanlov ro'yxati: kundalikda eng ko'p (teng bo'lsa — yaqinda) yozilgan taomlar, keyin standart ro'yxat.
 * Faqat bazada bor taomlar (o'chirilgan yoki qo'lda yozilgan yozuvlar e'tiborsiz).
 */
export function quickFoods(entries: { foodId?: string; date: string }[], map: Record<string, FoodItem>, n = 6): FoodItem[] {
  const stat = new Map<string, { n: number; last: string; at: number }>();
  entries.forEach((e, at) => {
    if (!e.foodId || !map[e.foodId]) return;
    const s = stat.get(e.foodId) ?? { n: 0, last: '', at: 0 };
    s.n += 1;
    if (e.date >= s.last) s.last = e.date;
    s.at = at;
    stat.set(e.foodId, s);
  });
  const mine = [...stat.entries()].sort((a, b) => b[1].n - a[1].n || b[1].last.localeCompare(a[1].last) || b[1].at - a[1].at).map(([id]) => map[id]);
  const out = mine.slice(0, n);
  for (const id of DEFAULT_QUICK) {
    if (out.length >= n) break;
    if (map[id] && !out.some((f) => f.id === id)) out.push(map[id]);
  }
  return out;
}

export interface PortionOption {
  /** tugmadagi yozuv: «Yarim», «1 likopcha», «1,5», «2» */
  chip: string;
  /** kundalikdagi yozuv: «yarim likopcha», «1,5 likopcha», «150 g» */
  label: string;
  g: number;
}

const fmt = (n: number) => String(Math.round(n * 100) / 100).replace('.', ',');

/**
 * Miqdor va o'lchov: «1,5 kosa». O'lchov o'zi sonli bo'lsa («5 dona», «0.5 L») — son ko'paytiriladi
 * («7,5 dona»), aks holda «1 5 dona» kabi buzuq yozuv chiqardi.
 */
export function qtyLabel(k: number, unitName: string): string {
  const m = /^(\d+(?:[.,]\d+)?)\s+(.+)$/.exec(unitName);
  return m ? `${fmt(Number(m[1].replace(',', '.')) * k)} ${m[2]}` : `${fmt(k)} ${unitName}`;
}

/** grammsiz porsiya tanlovi: yarim, 1, 1,5, 2 (odatiy idishda); idish bo'lmasa — 50–200 g */
export function portionOptions(f: Pick<FoodItem, 'units'>): PortionOption[] {
  const u = f.units?.[0];
  if (!u) return [50, 100, 150, 200].map((g) => ({ chip: `${g} g`, label: `${g} g`, g }));
  // «5 dona», «0.5 L» — sonli o'lchov: sonning o'zi ko'paytiriladi («2,5 dona», «10 dona»)
  const m = /^(\d+(?:[.,]\d+)?)\s+(.+)$/.exec(u.name);
  return [0.5, 1, 1.5, 2].map((k) => {
    const g = Math.round(u.g * k);
    if (m) {
      const t = `${fmt(Number(m[1].replace(',', '.')) * k)} ${m[2]}`;
      return { chip: t, label: t, g };
    }
    return { chip: k === 0.5 ? 'Yarim' : k === 1 ? `1 ${u.name}` : fmt(k), label: k === 0.5 ? `yarim ${u.name}` : `${fmt(k)} ${u.name}`, g };
  });
}
