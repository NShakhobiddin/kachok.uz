// «Yana nima yesam?» plitkalari: har guruhda rasm va tayyor miqdor — taxminan bitta kaft, musht, hovuch yoki qoshiq.
// Qiymati bazadan hisoblanadi (foods.ts, foodHands.ts), shuning uchun bosilganda qolgan miqdor to'g'ri kamayadi.
import type { MealItem } from '../engine/foodText';
import type { Profile } from '../types';
import { FOOD_MAP } from './foods';

export interface EatTile {
  id: string;
  /** plitkadagi qisqa nom */
  name: string;
  unit: { name: string; g: number };
  qty: number;
  meat?: boolean;
  dairy?: boolean;
  /** faqat go'sht yemaydiganlarga (oqsil o'rnida dukkaklilar) */
  veg?: boolean;
}

const t = (id: string, name: string, unit: string, g: number, qty = 1, o: Pick<EatTile, 'meat' | 'dairy' | 'veg'> = {}): EatTile => ({ id, name, unit: { name: unit, g }, qty, ...o });
const grams = (id: string, name: string, g: number, o?: Pick<EatTile, 'meat' | 'dairy' | 'veg'>) => t(id, name, 'g', 1, g, o);
const MEAT = { meat: true };
const MILK = { dairy: true };

/** guruh tartibi qo'l o'lchovidagidek: kaft, musht, hovuch, qoshiq */
export const EAT_TILES: readonly EatTile[][] = [
  [
    t('chicken-breast', 'tovuq', 'kaft', 100, 1, MEAT),
    t('egg', 'tuxum', 'dona', 55, 3),
    t('fish-white', 'baliq', 'kaft', 100, 1, MEAT),
    t('beef', 'mol go‘shti', 'kaft', 100, 1, MEAT),
    grams('tvorog', 'tvorog', 180, MILK),
    t('lamb', 'qo‘y go‘shti', 'kaft', 100, 1, MEAT),
    t('liver', 'jigar', 'kaft', 100, 1, MEAT),
    t('tuna', 'tunets', 'banka', 130, 1, MEAT),
    grams('suzma', 'suzma', 150, { ...MILK, veg: true }),
    grams('beans', 'loviya', 200, { veg: true }),
    grams('lentil', 'yasmiq', 200, { veg: true }),
    grams('chickpea', 'no‘xat', 200, { veg: true }),
  ],
  [
    t('buckwheat', 'grechka', 'musht', 150),
    t('rice', 'guruch', 'musht', 150),
    t('non', 'non', 'chorak', 60),
    t('potato', 'kartoshka', 'musht', 200),
    t('pasta', 'makaron', 'musht', 150),
    t('lavash', 'lavash', 'dona', 80),
    t('bread-rye', 'qora non', 'bo‘lak', 30, 2),
    grams('oats', 'suli', 50),
  ],
  [
    t('achchiq-chuchuk', 'salat', 'hovuch', 130),
    t('apple', 'olma', 'dona', 160),
    t('cucumber', 'bodring', 'dona', 100),
    t('carrot', 'sabzi', 'dona', 80, 2),
    t('orange', 'apelsin', 'dona', 180),
    t('tomato', 'pomidor', 'dona', 120),
    t('banana', 'banan', 'dona', 120),
    t('grape', 'uzum', 'hovuch', 130),
  ],
  [
    grams('walnut', 'yong‘oq', 30),
    grams('almond', 'bodom', 30),
    grams('pistachio', 'pista', 30),
    t('oil', 'yog‘', 'qoshiq', 14),
    grams('sunflower', 'semechka', 30),
    grams('butter', 'sariyog‘', 10, MILK),
  ],
];

type Diet = Pick<Profile['dietPrefs'], 'vegetarian' | 'lactoseFree'>;
/** go'shtsiz yoki sutsiz ovqatlanadiganlarga — faqat o'zlariga mosi */
export const fitsDiet = (x: { meat?: boolean; dairy?: boolean; veg?: boolean }, d: Diet) => !(x.meat && d.vegetarian) && !(x.dairy && d.lactoseFree) && !(x.veg && !d.vegetarian);
export const eatTiles = (g: number, d: Diet): EatTile[] => EAT_TILES[g].filter((x) => fitsDiet(x, d));

/** plitka → «Shularni yedingiz» ro'yxatidagi ovqat */
export const tileItem = (x: EatTile): MealItem => ({ name: FOOD_MAP[x.id].name, food: FOOD_MAP[x.id], unit: x.unit, qty: x.qty });
