import { describe, expect, it } from 'vitest';
import { FOOD_ICON } from '../foodIcons';
import { FOOD_DB, FOOD_MAP } from '../foods';
import { foodIcon, PRODUCT_ICON, portionOptions, qtyLabel, quickFoods, shortName } from '../quickFoods';
import { RECIPE_FOODS } from '../recipes';

describe('Ovqat qo‘shish: tez tanlov', () => {
  it('tarix bo‘lmasa — ommabop milliy taomlar', () => {
    expect(quickFoods([], FOOD_MAP).map((f) => f.id)).toEqual(['osh', 'non', 'somsa', 'lagmon', 'egg', 'qatiq']);
  });

  it('o‘zi ko‘p yeydiganlari birinchi, bazada yo‘q va qo‘lda yozilganlar e’tiborsiz', () => {
    const entries = [
      { foodId: 'tvorog', date: '2026-11-20' },
      { foodId: 'buckwheat', date: '2026-11-21' },
      { foodId: 'tvorog', date: '2026-11-22' },
      { date: '2026-11-22' },
      { foodId: 'yo‘q-taom', date: '2026-11-23' },
      { foodId: 'non', date: '2026-11-23' },
    ];
    const ids = quickFoods(entries, FOOD_MAP).map((f) => f.id);
    expect(ids.slice(0, 3)).toEqual(['tvorog', 'non', 'buckwheat']);
    // qolgani standart ro'yxatdan, takrorsiz
    expect(ids).toEqual(['tvorog', 'non', 'buckwheat', 'osh', 'somsa', 'lagmon']);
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

  it('porsiya: yarim / 1 likopcha / 1,5 / 2 — grammsiz', () => {
    const o = portionOptions(FOOD_MAP.osh);
    expect(o.map((x) => x.chip)).toEqual(['Yarim', '1 likopcha', '1,5', '2']);
    expect(o.map((x) => x.label)).toEqual(['yarim likopcha', '1 likopcha', '1,5 likopcha', '2 likopcha']);
    expect(o.map((x) => x.g)).toEqual([175, 350, 525, 700]);
  });

  it('sonli o‘lchov («5 dona», «0.5 L») va o‘lchovsiz taom', () => {
    expect(portionOptions({ units: [{ name: '5 dona', g: 250 }] }).map((x) => x.chip)).toEqual(['2,5 dona', '5 dona', '7,5 dona', '10 dona']);
    expect(portionOptions({ units: [{ name: '0.5 L', g: 500 }] })[3].label).toBe('1 L');
    // o'lchov nomi vergul bilan yozilgan bo'lsa ham («0,5 L») son ko'paytiriladi
    expect(portionOptions({ units: [{ name: '0,5 L', g: 500 }] }).map((o) => o.chip)).toEqual(['0,25 L', '0,5 L', '0,75 L', '1 L']);
    expect(portionOptions({}).map((x) => x.g)).toEqual([50, 100, 150, 200]);
  });
});

describe('Miqdor yozuvi', () => {
  it('raqamli birlik ko‘paytiriladi, kasr vergul bilan', () => {
    expect(qtyLabel(1, '5 dona')).toBe('5 dona');
    expect(qtyLabel(1.5, '5 dona')).toBe('7,5 dona');
    expect(qtyLabel(2, '5 dona')).toBe('10 dona');
    expect(qtyLabel(1, '0.5 L')).toBe('0,5 L');
    expect(qtyLabel(1.5, 'kosa')).toBe('1,5 kosa');
    expect(qtyLabel(1, '10 dona (250 g)')).toBe('10 dona (250 g)');
  });
});
