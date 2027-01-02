// Bozorlik: kunlik me'yor (qo'l o'lchovida) kunlar va kishilar soniga ko'paytiriladi va tanlangan mahsulotlarga bo'linadi.
// Bu menyu emas — faqat nima va qancha olish kerakligi.
import { goodsOf, type Good, type GoodUnit } from '../data/goods';
import type { Profile, Shopping } from '../types';
import { GROUP_ORDER } from './eatNext';
import { mulHands, type Hands } from './hands';

/** ro'yxatdami: odam tanlagani, bo'lmasa odatdagisi */
export const goodOn = (x: Good, pick: Shopping['pick']): boolean => pick[x.id] ?? !!x.on;

/** Bozorda so'rasa bo'ladigan songacha yaxlitlash: 45 g gacha — 10 tadan, 1 kg gacha — 50 tadan, keyin — 100 tadan */
export function roundBuy(n: number, unit: GoodUnit): number {
  if (unit === 'dona' || unit === 'banka') return Math.max(1, Math.round(n));
  const step = n < 45 ? 10 : n < 975 ? 50 : 100;
  return Math.max(10, Math.round(n / step) * step);
}
export function amountText(n: number, unit: GoodUnit): string {
  if (n < 1000 || (unit !== 'g' && unit !== 'ml')) return `${n} ${unit}`;
  return `${String(Math.round(n / 100) / 10).replace('.', ',')} ${unit === 'g' ? 'kg' : 'litr'}`;
}

export interface ShopItem {
  good: Good;
  /** qo'l o'lchovida: shu mahsulotga to'g'ri kelgan ulush */
  hands: number;
  amount: number;
  text: string;
}
export interface ShopGroup {
  g: number;
  items: ShopItem[];
}

export function shoppingList(norm: Hands, s: Pick<Shopping, 'days' | 'people' | 'pick'>, prefs: Profile['dietPrefs']): ShopGroup[] {
  const need = mulHands(norm, s.days * s.people);
  const least = need[1] * 0.25;
  // kaft birinchi hisoblanadi: loviya va yasmiqning uglevodi non va dondan ayriladi
  return GROUP_ORDER.map((g) => {
    const on = goodsOf(g, prefs).filter((x) => goodOn(x, s.pick));
    const sum = on.reduce((a, x) => a + x.w, 0);
    const total = need[g];
    const items = on.map((good) => {
      const hands = (total * good.w) / sum;
      if (good.musht) need[1] = Math.max(least, need[1] - hands * good.musht);
      const amount = roundBuy(hands * good.buy, good.unit);
      return { good, hands, amount, text: amountText(amount, good.unit) };
    });
    return { g, items };
  });
}

/** Uydagilarga yuboriladigan matn: faqat hali olinmaganlari */
export function shoppingText(groups: ShopGroup[], names: readonly string[], s: Shopping): string {
  const got = new Set(s.got);
  const parts = groups
    .map((x) => ({ name: names[x.g], rows: x.items.filter((i) => !got.has(i.good.id)).map((i) => `• ${i.good.name}: ${i.text}`) }))
    .concat({ name: 'Yana', rows: Object.entries(s.own).filter(([id]) => !got.has(id)).map(([, name]) => `• ${name}`) })
    .filter((x) => x.rows.length);
  const head = `Bozorlik, ${s.days === 7 ? 'bir haftaga' : '3 kunga'}${s.people > 1 ? `, ${s.people} kishiga` : ''}`;
  return [head, ...parts.map((x) => [x.name, ...x.rows].join('\n'))].join('\n\n');
}

/** «Choy, tuz, sovun» — bir yo'la bir nechtasi */
export const ownNames = (text: string): string[] =>
  text
    .split(/[,;\n]+/)
    .map((x) => x.trim().slice(0, 60))
    .filter(Boolean)
    .map((x) => x[0].toUpperCase() + x.slice(1));
