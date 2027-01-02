// Bozorlik mahsulotlari: qo'l o'lchovining bittasiga (kaft, musht, hovuch, qoshiq) qancha yeyiladi va bozordan qancha olinadi.
// eat — tayyor holida (foods.ts dagi grammlar), buy — xomligicha: go'sht pishganda ~27–30% yengillashadi, don suv ichib 2,5–3,5 barobar
// og'irlashadi, sabzavot va mevada po'st va danak hisobga olingan (USDA ning chiqish foizlari bo'yicha, taxminiy).
import type { FoodIconName } from './foodIcons';
import type { Profile } from '../types';
import { fitsDiet } from './eatTiles';

export type GoodUnit = 'g' | 'ml' | 'dona' | 'banka';
export interface Good {
  id: string;
  name: string;
  eat: number;
  buy: number;
  unit: GoodUnit;
  /** guruhdagi ulushi: tanlanganlar orasida shunga qarab bo'linadi */
  w: number;
  /** odatda ro'yxatda turadi */
  on?: boolean;
  meat?: boolean;
  dairy?: boolean;
  veg?: boolean;
  /** dukkaklining bir kaftida qancha musht bor (uglevodi) — non va dondan shuncha kam olinadi */
  musht?: number;
  /** rasmi bo'lmasa */
  icon?: FoodIconName;
}

/** guruh tartibi qo'l o'lchovidagidek: kaft, musht, hovuch, qoshiq */
export const GOODS: readonly Good[][] = [
  [
    { id: 'chicken-breast', name: 'Tovuq go‘shti', eat: 100, buy: 137, unit: 'g', w: 10, on: true, meat: true },
    { id: 'beef', name: 'Mol go‘shti', eat: 100, buy: 143, unit: 'g', w: 6, on: true, meat: true },
    { id: 'fish-white', name: 'Baliq', eat: 100, buy: 137, unit: 'g', w: 4, on: true, meat: true },
    { id: 'egg', name: 'Tuxum', eat: 165, buy: 3, unit: 'dona', w: 4, on: true },
    { id: 'tvorog', name: 'Tvorog', eat: 180, buy: 180, unit: 'g', w: 4, on: true, dairy: true },
    { id: 'lamb', name: 'Qo‘y go‘shti', eat: 100, buy: 143, unit: 'g', w: 5, meat: true },
    { id: 'liver', name: 'Jigar', eat: 100, buy: 137, unit: 'g', w: 3, meat: true },
    { id: 'tuna', name: 'Tunets', eat: 100, buy: 0.77, unit: 'banka', w: 3, meat: true },
    { id: 'suzma', name: 'Suzma', eat: 200, buy: 200, unit: 'g', w: 3, on: true, dairy: true, veg: true },
    { id: 'beans', name: 'Loviya', eat: 300, buy: 120, unit: 'g', w: 3, on: true, veg: true, musht: 1.7 },
    { id: 'lentil', name: 'Yasmiq', eat: 290, buy: 110, unit: 'g', w: 2, on: true, veg: true, musht: 1.5 },
    { id: 'chickpea', name: 'No‘xat', eat: 295, buy: 125, unit: 'g', w: 1, on: true, veg: true, musht: 2 },
  ],
  [
    { id: 'non', name: 'Non', eat: 69, buy: 0.276, unit: 'dona', w: 14, on: true },
    { id: 'potato', name: 'Kartoshka', eat: 200, buy: 215, unit: 'g', w: 6.5, on: true },
    { id: 'rice', name: 'Guruch', eat: 150, buy: 54, unit: 'g', w: 5.5, on: true },
    { id: 'buckwheat', name: 'Grechka', eat: 150, buy: 42, unit: 'g', w: 5, on: true },
    { id: 'pasta', name: 'Makaron', eat: 150, buy: 64, unit: 'g', w: 4, on: true },
    { id: 'oats', name: 'Suli yormasi', eat: 48, buy: 48, unit: 'g', w: 4 },
    { id: 'lavash', name: 'Lavash', eat: 67, buy: 0.83, unit: 'dona', w: 4 },
    { id: 'bread-rye', name: 'Qora non', eat: 73, buy: 73, unit: 'g', w: 5 },
    { id: 'mung', name: 'Mosh', eat: 150, buy: 50, unit: 'g', w: 3 },
  ],
  [
    { id: 'tomato', name: 'Pomidor', eat: 130, buy: 135, unit: 'g', w: 6, on: true },
    { id: 'cucumber', name: 'Bodring', eat: 130, buy: 135, unit: 'g', w: 5, on: true },
    { id: 'cabbage', name: 'Karam', eat: 130, buy: 145, unit: 'g', w: 4, on: true, icon: 'greens' },
    { id: 'carrot', name: 'Sabzi', eat: 130, buy: 145, unit: 'g', w: 4, on: true },
    { id: 'apple', name: 'Olma', eat: 130, buy: 140, unit: 'g', w: 5, on: true },
    { id: 'orange', name: 'Apelsin', eat: 130, buy: 175, unit: 'g', w: 4, on: true },
    { id: 'onion', name: 'Piyoz', eat: 130, buy: 145, unit: 'g', w: 3, icon: 'salad' },
    { id: 'banana', name: 'Banan', eat: 130, buy: 200, unit: 'g', w: 4 },
    { id: 'grape', name: 'Uzum', eat: 130, buy: 135, unit: 'g', w: 3 },
    { id: 'pomegranate', name: 'Anor', eat: 130, buy: 230, unit: 'g', w: 3 },
    { id: 'persimmon', name: 'Xurmo', eat: 130, buy: 145, unit: 'g', w: 3 },
    { id: 'watermelon', name: 'Tarvuz', eat: 130, buy: 240, unit: 'g', w: 6 },
  ],
  [
    { id: 'oil', name: 'O‘simlik yog‘i', eat: 14, buy: 15, unit: 'ml', w: 9, on: true },
    { id: 'walnut', name: 'Yong‘oq mag‘zi', eat: 19, buy: 19, unit: 'g', w: 5, on: true },
    { id: 'almond', name: 'Bodom mag‘zi', eat: 21, buy: 21, unit: 'g', w: 4 },
    { id: 'pistachio', name: 'Pista', eat: 22, buy: 42, unit: 'g', w: 4 },
    { id: 'sunflower', name: 'Semechka', eat: 21, buy: 40, unit: 'g', w: 4 },
    { id: 'butter', name: 'Sariyog‘', eat: 17, buy: 17, unit: 'g', w: 4, dairy: true },
  ],
];

type Diet = Pick<Profile['dietPrefs'], 'vegetarian' | 'lactoseFree'>;
export const goodsOf = (g: number, d: Diet): Good[] => GOODS[g].filter((x) => fitsDiet(x, d));
