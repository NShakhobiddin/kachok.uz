// Ovqat → Taomlar: retseptlar va milliy taomlar — bitta katalog (rasmli kartalar), 4 ta bo'lim,
// milliy taomlar uchun «Yengil / O‘rtacha / Og‘ir» bahosi va «Yengilroq qilish» maslahatlari.
import { DISH_GROUPS, DISH_VIEWS, type DishView } from './dishes';
import type { FoodIconName } from './foodIcons';
import { FOOD_MAP, normalize } from './foods';
import { RECIPES, RECIPE_PREFIX, type RecipeInfo } from './recipes';

export type Weight = 'light' | 'medium' | 'heavy';

const GROUP_OF: Record<string, string> = Object.fromEntries(DISH_GROUPS.flatMap((g) => g.ids.map((id) => [id, g.id])));
export const dishGroup = (id: string) => GROUP_OF[id] ?? '';

/**
 * Taom qanchalik «og‘ir»: porsiya kaloriyasi va energiya zichligi (100 g dagi kkal) bo‘yicha.
 * Shakarli, oqsilsiz shirinliklar «yengil» deb ko‘rsatilmaydi.
 */
export function dishWeight(d: Pick<DishView, 'kcal' | 'food'>): Weight {
  const density = d.food.kcal;
  const sugary = d.food.p < 3 && d.food.c >= 40;
  if (d.kcal >= 650 || density >= 280) return 'heavy';
  if (d.kcal <= 350 && density <= 200 && !sugary) return 'light';
  return 'medium';
}

export const WEIGHT_TEXT: Record<Weight, { name: string; hint: string }> = {
  light: { name: 'Yengil', hint: 'har kuni mumkin' },
  medium: { name: 'O‘rtacha', hint: 'me’yorida' },
  heavy: { name: 'Og‘ir', hint: 'haftada 1–2 marta' },
};

export interface LighterTip {
  text: string;
  effect: string;
}

/** chorak non — «non bilan emas» maslahati uchun */
const BREAD_KCAL = Math.round((FOOD_MAP.non.kcal * (FOOD_MAP.non.units?.[0].g ?? 60)) / 100);

/** «Yengilroq qilish»: o‘rtacha va og‘ir taomlar uchun 3 tagacha aniq maslahat (taqiq emas — qanday yeyish) */
export function lighterTips(d: DishView): LighterTip[] {
  if (dishWeight(d) === 'light') return [];
  const g = dishGroup(d.id);
  const out: LighterTip[] = [];
  if (g === 'sweet') {
    out.push({ text: 'Ovqatdan keyin, oz miqdorda — choy bilan', effect: 'oz-ozdan' });
    out.push({ text: 'Yarim porsiya oling', effect: `−${Math.round(d.kcal / 2)} kkal` });
    return out;
  }
  if (g === 'bread') {
    out.push({ text: 'Butun emas, chorak non', effect: `−${Math.max(0, d.kcal - BREAD_KCAL)} kkal` });
    out.push({ text: 'Qatiq yoki salat bilan yeng', effect: '+to‘yimli' });
    return out;
  }
  if (g === 'rice') out.push({ text: 'Guruchni yarim oling, go‘sht va sabzavotni ko‘proq', effect: `−${Math.round(d.kcal * 0.3)} kkal` });
  else out.push({ text: 'Yarim porsiya oling', effect: `−${Math.round(d.kcal / 2)} kkal` });
  out.push({ text: 'Non qo‘shmang', effect: `−${BREAD_KCAL} kkal` });
  out.push(g === 'soup' ? { text: 'Ustidagi yog‘ini olib tashlang', effect: 'yog‘ kamayadi' } : { text: 'Achchiq-chuchuk yoki salat bilan yeng', effect: '+tola' });
  return out;
}

export type Category = 'dish' | 'quick' | 'protein' | 'light';
export const CATEGORIES: { id: Category; name: string }[] = [
  { id: 'dish', name: 'Milliy taomlar' },
  { id: 'quick', name: 'Tez — 15 daq' },
  { id: 'protein', name: 'Oqsilga boy' },
  { id: 'light', name: 'Yengil kechki' },
];

export interface CatalogItem {
  kind: 'dish' | 'recipe';
  /** taom id (dish) yoki retsept id (recipe) */
  id: string;
  /** rasm va kundalik uchun id (retseptda «rcp-» bilan) */
  foodId: string;
  name: string;
  /** rasm bo‘lmaganda ko‘rinadigan belgi */
  icon: FoodIconName;
  kcal: number;
  p: number;
  /** odatiy porsiya: «1 likopcha», «5 dona», «1 porsiya» */
  serving: string;
  min?: number;
  weight?: Weight;
  group?: string;
  quick: boolean;
  protein: boolean;
  /** kechqurun uchun yengil */
  lightEvening: boolean;
  /** «Ommabop» tartibi */
  order: number;
  hay: string[];
}

const serving = (unit: string) => (/^\d/.test(unit) ? unit : `1 ${unit}`);
const words = (s: string) => normalize(s).split(/[\s(),/-]+/).filter(Boolean);

export function dishItem(d: DishView, order: number): CatalogItem {
  const weight = dishWeight(d);
  const g = dishGroup(d.id);
  return {
    kind: 'dish',
    id: d.id,
    foodId: d.id,
    name: d.food.name,
    icon: d.icon,
    kcal: d.kcal,
    p: d.p,
    serving: serving(d.unit.name),
    weight,
    group: g,
    quick: false,
    protein: d.p * 4 >= d.kcal * 0.3 && d.p >= 15,
    lightEvening: weight === 'light' && g !== 'bread' && g !== 'sweet',
    order,
    hay: words(`${d.food.name} ${d.food.alt ?? ''}`),
  };
}

export function recipeItem(r: RecipeInfo, order: number): CatalogItem {
  return {
    kind: 'recipe',
    id: r.id,
    foodId: RECIPE_PREFIX + r.id,
    name: r.name,
    icon: r.icon,
    kcal: r.kcal,
    p: Math.round(r.p),
    serving: '1 porsiya',
    min: r.min,
    quick: r.quick,
    protein: r.protein,
    lightEvening: r.meals.includes(2) && r.kcal <= 500,
    order,
    hay: words(`${r.name} retsept`),
  };
}

export const CATALOG: CatalogItem[] = [...DISH_VIEWS.map(dishItem), ...RECIPES.map((r, i) => recipeItem(r, 1000 + i))];

/** so‘z boshidan qidiruv: «osh» — oshni topadi, «go‘sht»ni emas */
export function searchCatalog(q: string, list: CatalogItem[] = CATALOG): CatalogItem[] {
  const ws = words(q);
  if (!ws.length) return [];
  return list.filter((it) => ws.every((w) => it.hay.some((h) => h.startsWith(w))));
}

export function categoryItems(c: Category, list: CatalogItem[] = CATALOG): CatalogItem[] {
  if (c === 'dish') return list.filter((it) => it.kind === 'dish').sort((a, b) => a.order - b.order);
  if (c === 'quick') return list.filter((it) => it.quick).sort((a, b) => (a.min ?? 0) - (b.min ?? 0) || a.kcal - b.kcal);
  if (c === 'protein') return list.filter((it) => it.protein).sort((a, b) => b.p - a.p);
  return list.filter((it) => it.lightEvening).sort((a, b) => a.kcal - b.kcal);
}

/** «Bugun siz uchun»: keyingi mahalga mos milliy taomlar (og‘ir, non va shirinliksiz, kaloriyasi sig‘adigan) */
export function fittingDishes(maxKcal: number, n: number, list: CatalogItem[] = CATALOG): CatalogItem[] {
  return list
    .filter((it) => it.kind === 'dish' && it.weight !== 'heavy' && it.group !== 'bread' && it.group !== 'sweet' && it.kcal <= maxKcal)
    .sort((a, b) => a.order - b.order)
    .slice(0, n);
}
