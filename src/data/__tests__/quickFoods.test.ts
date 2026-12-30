import { describe, expect, it } from 'vitest';
import { FOOD_ICON } from '../foodIcons';
import { FOOD_DB, FOOD_MAP } from '../foods';
import { DEFAULT_QUICK, foodIcon, PRODUCT_ICON, qtyLabel, shortName } from '../quickFoods';
import { RECIPE_FOODS } from '../recipes';

describe('Ovqat qo‘shish: tez tanlov', () => {
  it('yangi odamga ko‘rsatiladigan taomlar bazada bor', () => {
    expect(DEFAULT_QUICK.filter((id) => !FOOD_MAP[id])).toEqual([]);
  });

  it('qisqa nom va belgi', () => {
    expect(shortName('Osh (palov)')).toBe('Osh');
    expect(shortName('Qatiq / kefir 2.5%')).toBe('Qatiq');
    expect(shortName('Somsa (go‘shtli, tandir)')).toBe('Somsa');
    expect(foodIcon(FOOD_MAP.osh)).toBe('rice');
    expect(foodIcon(FOOD_MAP.egg)).toBe('egg');
    expect(foodIcon(FOOD_MAP.non)).toBe('non');
  });

  it('har bir taom va mahsulotning belgisi bor (emoji emas — chizilgan belgi)', () => {
    for (const f of [...FOOD_DB, ...RECIPE_FOODS]) {
      const name = foodIcon(f);
      expect(FOOD_ICON[name], `${f.id} → ${name}`).toMatch(/^M/);
    }
    // har bir mahsulotga aniq belgi tanlangan (turkum belgisiga tushib qolmaydi), ortiqcha kalit ham yo‘q
    const products = FOOD_DB.filter((f) => f.cat !== 'dish').map((f) => f.id);
    expect(products.filter((id) => !PRODUCT_ICON[id])).toEqual([]);
    expect(Object.keys(PRODUCT_ICON).filter((id) => !products.includes(id))).toEqual([]);
  });
});

describe('Miqdor yozuvi', () => {
  it('raqamli birlik ko‘paytiriladi, kasr vergul bilan', () => {
    expect(qtyLabel(1, '5 dona')).toBe('5 dona');
    expect(qtyLabel(1.5, '5 dona')).toBe('7,5 dona');
    expect(qtyLabel(2, '5 dona')).toBe('10 dona');
    expect(qtyLabel(1, '0.5 L')).toBe('0,5 L');
    expect(qtyLabel(0.5, '0,5 L')).toBe('0,25 L');
    expect(qtyLabel(1.5, 'kosa')).toBe('1,5 kosa');
    expect(qtyLabel(1, '10 dona (250 g)')).toBe('10 dona (250 g)');
  });
});
