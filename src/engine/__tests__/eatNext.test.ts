import { describe, expect, it } from 'vitest';
import { EAT_TILES, eatTiles, tileItem } from '../../data/eatTiles';
import { foodHands } from '../../data/foodHands';
import { WITH_IMG } from '../../data/foodImages';
import { groupOrder, handsLeft } from '../eatNext';
import { itemGrams } from '../foodText';
import { addHands, half, NO_HANDS, type Hands } from '../hands';

const NORM: Hands = [4, 5, 4, 2];

describe('Yana nima yesam?', () => {
  it('qolgani Kundalikdagi hisoblagich bilan bir xil yaxlitlanadi, manfiy bo‘lmaydi', () => {
    const eaten: Hands = [1.4, 2.6, 0, 3.1];
    const left = handsLeft(NORM, eaten);
    expect(left).toEqual([2.5, 2.5, 4, 0]);
    left.forEach((x, i) => expect(x === 0 || x + half(eaten[i]) === NORM[i]).toBe(true));
    expect(handsLeft(NORM, NO_HANDS)).toEqual(NORM);
  });

  it('eng ko‘p yetishmayotgani tepada, yog‘ pastda, to‘lgani oxirida', () => {
    expect(groupOrder(NORM, NO_HANDS)).toEqual([0, 2, 1, 3]);
    // oqsil yeyilgan, sabzavot va don qolgan
    expect(groupOrder(NORM, [3, 4, 0, 0])).toEqual([2, 0, 1, 3]);
    // non me'yori to'lgan — eng oxirida, yog'dan ham pastda
    expect(groupOrder(NORM, [1, 6, 1, 0])).toEqual([0, 2, 3, 1]);
    expect([...groupOrder(NORM, [4, 5, 4, 2])].sort()).toEqual([0, 1, 2, 3]);
  });

  it('har plitka o‘z guruhini sezilarli kamaytiradi va rasmi bor', () => {
    EAT_TILES.forEach((list, g) =>
      list.forEach((x) => {
        const it = tileItem(x);
        const h = foodHands(it.food!, itemGrams(it));
        expect(h[g], x.id).toBeGreaterThan(0.38);
        expect(h[g], x.id).toBeLessThanOrEqual(1.7);
        // o'z guruhi — asosiysi (dukkakli va baliq-tuxumda qo'shimchasi bo'ladi)
        if (!['beans', 'lentil', 'chickpea'].includes(x.id)) expect(Math.max(...h), x.id).toBe(h[g]);
        expect(WITH_IMG.has(x.id), x.id).toBe(true);
      }),
    );
    const ids = EAT_TILES.flat().map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('bir nechtasi tanlansa — hammasi qo‘shiladi', () => {
    const sum = ['chicken-breast', 'egg'].map((id) => tileItem(EAT_TILES[0].find((x) => x.id === id)!)).reduce((a, i) => addHands(a, foodHands(i.food!, itemGrams(i))), NO_HANDS);
    expect(handsLeft(NORM, sum)[0]).toBe(2);
  });

  it('go‘shtsiz va sutsiz ovqatlanadiganlarga faqat mosi, lekin guruh bo‘sh qolmaydi', () => {
    for (const vegetarian of [false, true])
      for (const lactoseFree of [false, true])
        for (let g = 0; g < 4; g++) {
          const list = eatTiles(g, { vegetarian, lactoseFree });
          expect(list.length).toBeGreaterThanOrEqual(4);
          if (vegetarian) expect(list.some((x) => x.meat)).toBe(false);
          if (lactoseFree) expect(list.some((x) => x.dairy)).toBe(false);
        }
  });
});
