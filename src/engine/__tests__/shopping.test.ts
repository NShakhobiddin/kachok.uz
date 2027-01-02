import { describe, expect, it } from 'vitest';
import { FOOD_MAP, portion } from '../../data/foods';
import { foodHands } from '../../data/foodHands';
import { GOODS, goodsOf } from '../../data/goods';
import { NO_SHOPPING } from '../../store/sanitize';
import type { Shopping } from '../../types';
import { HAND, type Hands } from '../hands';
import { amountText, ownNames, roundBuy, shoppingList, shoppingText } from '../shopping';

const ALL = { noPork: false, vegetarian: false, lactoseFree: false };
const NORM: Hands = [4, 5, 4, 2];
const shop = (o: Partial<Shopping> = {}): Shopping => ({ ...NO_SHOPPING, ...o });
const amounts = (o: Partial<Shopping> = {}, prefs = ALL, norm = NORM) => Object.fromEntries(shoppingList(norm, shop(o), prefs).flatMap((x) => x.items.map((i) => [i.good.id, i.text])));

describe('Bozorlik', () => {
  it('bir haftalik ro‘yxat — odatiy mahsulotlar, bozorda so‘raladigan sonlarda', () => {
    expect(amounts()).toMatchInlineSnapshot(`
      {
        "apple": "700 g",
        "beef": "850 g",
        "buckwheat": "200 g",
        "cabbage": "600 g",
        "carrot": "600 g",
        "chicken-breast": "1,4 kg",
        "cucumber": "700 g",
        "egg": "12 dona",
        "fish-white": "550 g",
        "non": "4 dona",
        "oil": "150 ml",
        "orange": "700 g",
        "pasta": "250 g",
        "potato": "1,4 kg",
        "rice": "300 g",
        "tomato": "800 g",
        "tvorog": "700 g",
        "walnut": "100 g",
      }
    `);
  });

  it('guruhlar tartibi: kaft, hovuch, musht, qoshiq', () => {
    expect(shoppingList(NORM, shop(), ALL).map((x) => x.g)).toEqual([0, 2, 1, 3]);
  });

  it('ro‘yxatdagi ovqat kaloriyasi me’yorga teng (10% ichida)', () => {
    const norms: Hands[] = [NORM, [4, 4, 4, 1], [5, 9, 6, 3]];
    for (const norm of norms)
      for (const o of [{}, { days: 3 as const }, { people: 4 }])
        for (const prefs of [ALL, { ...ALL, vegetarian: true }, { ...ALL, vegetarian: true, lactoseFree: true }]) {
          const s = shop(o);
          const need = norm.reduce((a, n, i) => a + n * HAND[i].kcal, 0) * s.days * s.people;
          // xomdan tayyorga qaytarib hisoblanadi: olingan miqdor ÷ bir o'lchovga kerakli xomi × tayyor grammi
          const got = shoppingList(norm, s, prefs)
            .flatMap((x) => x.items)
            .reduce((a, i) => a + portion(FOOD_MAP[i.good.id] ?? { kcal: 35, p: 1, f: 0.2, c: 7 }, (i.amount / i.good.buy) * i.good.eat).kcal, 0);
          expect(Math.abs(got / need - 1), `${norm} ${JSON.stringify(o)} ${JSON.stringify(prefs)}`).toBeLessThan(0.1);
        }
  });

  it('har mahsulotning «bir o‘lchovi» qo‘l o‘lchoviga mos', () => {
    GOODS.forEach((list, g) =>
      list.forEach((x) => {
        const f = FOOD_MAP[x.id];
        if (!f) return;
        if (x.musht) {
          // dukkakli: oqsili bir kaftcha, uglevodi — ko'rsatilgan mushtcha
          const v = portion(f, x.eat);
          expect(Math.abs(v.p / HAND[0].p - 1), x.id).toBeLessThan(0.2);
          expect(Math.abs(v.c / HAND[1].c - x.musht), x.id).toBeLessThan(0.35);
          return;
        }
        // yong'oqning bir qismi oqsil va uglevod bo'lib sanaladi — kaloriyasi bir qoshiqqa teng bo'lsa bas
        if (g === 3) return expect(Math.abs(portion(f, x.eat).kcal / HAND[3].kcal - 1), x.id).toBeLessThan(0.05);
        const h = foodHands(f, x.eat);
        expect(h[g], x.id).toBeGreaterThan(0.7);
        expect(h[g], x.id).toBeLessThan(1.35);
      }),
    );
    const ids = GOODS.flat().map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('3 kun va kishilar soniga qarab o‘zgaradi', () => {
    const one = shoppingList(NORM, shop(), ALL).flatMap((x) => x.items);
    const three = shoppingList(NORM, shop({ people: 3 }), ALL).flatMap((x) => x.items);
    const short = shoppingList(NORM, shop({ days: 3 }), ALL).flatMap((x) => x.items);
    one.forEach((x, i) => {
      expect(three[i].hands).toBeCloseTo(x.hands * 3, 5);
      expect(short[i].hands).toBeCloseTo((x.hands * 3) / 7, 5);
    });
  });

  it('olib tashlangan mahsulot ulushi qolganlariga bo‘linadi', () => {
    const before = shoppingList(NORM, shop(), ALL)[0].items;
    const after = shoppingList(NORM, shop({ pick: { beef: false, 'fish-white': false, lamb: true } }), ALL)[0].items;
    expect(after.map((x) => x.good.id)).toEqual(['chicken-breast', 'egg', 'tvorog', 'lamb']);
    const sum = (l: typeof before) => l.reduce((a, x) => a + x.hands, 0);
    expect(sum(after)).toBeCloseTo(sum(before), 5);
    // guruhdan hech narsa tanlanmasa — guruh bo'sh, ro'yxat yiqilmaydi
    const none = Object.fromEntries(GOODS[0].map((x) => [x.id, false]));
    expect(shoppingList(NORM, shop({ pick: none }), ALL)[0].items).toEqual([]);
  });

  it('go‘shtsiz: dukkakli qo‘shiladi va non-don shuncha kamayadi', () => {
    const veg = { ...ALL, vegetarian: true };
    const a = shoppingList(NORM, shop(), veg);
    const ids = a.flatMap((x) => x.items.map((i) => i.good.id));
    expect(ids).toContain('beans');
    for (const id of ['chicken-breast', 'beef', 'fish-white']) expect(ids).not.toContain(id);
    const musht = (l: typeof a) => l.find((x) => x.g === 1)!.items.reduce((s, x) => s + x.hands, 0);
    expect(musht(a)).toBeLessThan(musht(shoppingList(NORM, shop(), ALL)));
    expect(goodsOf(0, { vegetarian: true, lactoseFree: true }).some((x) => x.dairy || x.meat)).toBe(false);
  });

  it('yaxlitlash va yozilishi', () => {
    expect([12, 83, 149, 980, 1449].map((n) => roundBuy(n, 'g'))).toEqual([10, 100, 150, 1000, 1400]);
    expect(roundBuy(0.2, 'dona')).toBe(1);
    expect([amountText(1400, 'g'), amountText(2000, 'g'), amountText(550, 'g'), amountText(1200, 'ml'), amountText(12, 'dona')]).toEqual(['1,4 kg', '2 kg', '550 g', '1,2 litr', '12 dona']);
  });

  it('yuboriladigan matn — faqat hali olinmaganlari', () => {
    const s = shop({ people: 2, got: ['chicken-breast', 'x1'], own: { x1: 'Choy', x2: 'Tuz' } });
    const t = shoppingText(shoppingList(NORM, s, ALL), ['Go‘sht', 'Non', 'Sabzavot', 'Yog‘'], s);
    expect(t.startsWith('Bozorlik, bir haftaga, 2 kishiga\n\nGo‘sht\n• Mol go‘shti: ')).toBe(true);
    expect(t).not.toContain('Tovuq');
    expect(t).not.toContain('Choy');
    expect(t.endsWith('\n\nYana\n• Tuz')).toBe(true);
  });

  it('o‘ziniki: vergul bilan bir yo‘la, bo‘shi tashlanadi', () => {
    expect(ownNames(' choy, tuz;; sovun\n ')).toEqual(['Choy', 'Tuz', 'Sovun']);
    expect(ownNames('  ')).toEqual([]);
    expect(ownNames('a'.repeat(100))[0]).toHaveLength(60);
  });
});
