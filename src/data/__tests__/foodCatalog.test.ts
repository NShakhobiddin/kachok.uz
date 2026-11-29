import { describe, expect, it } from 'vitest';
import { DISH_VIEWS } from '../dishes';
import { CATALOG, categoryItems, dishWeight, fittingDishes, lighterTips, searchCatalog } from '../foodCatalog';
import { RECIPES } from '../recipes';

const dish = (id: string) => DISH_VIEWS.find((d) => d.id === id)!;

describe('Taomlar katalogi', () => {
  it('retseptlar va milliy taomlar — bitta ro‘yxatda', () => {
    expect(CATALOG.length).toBe(DISH_VIEWS.length + RECIPES.length);
    expect(CATALOG.find((x) => x.id === 'osh')?.serving).toBe('1 likopcha');
    expect(CATALOG.find((x) => x.id === 'manti')?.serving).toBe('5 dona');
    expect(CATALOG.find((x) => x.kind === 'recipe')?.foodId.startsWith('rcp-')).toBe(true);
  });

  it('yengil / o‘rtacha / og‘ir — porsiya va energiya zichligi bo‘yicha', () => {
    expect(dishWeight(dish('mastava'))).toBe('light');
    expect(dishWeight(dish('shashlik-tovuq'))).toBe('light');
    expect(dishWeight(dish('achchiq-chuchuk'))).toBe('light');
    expect(dishWeight(dish('lagmon'))).toBe('medium');
    expect(dishWeight(dish('manti'))).toBe('medium');
    expect(dishWeight(dish('osh'))).toBe('heavy');
    expect(dishWeight(dish('somsa'))).toBe('heavy');
    // shakarli shirinlik «yengil» emas
    expect(dishWeight(dish('nisholda'))).not.toBe('light');
  });

  it('yengilroq qilish maslahatlari — raqam bilan, yengil taomga yo‘q', () => {
    expect(lighterTips(dish('mastava'))).toEqual([]);
    const osh = lighterTips(dish('osh'));
    expect(osh).toHaveLength(3);
    expect(osh[0].text).toContain('Guruchni yarim');
    expect(osh[1]).toEqual({ text: 'Non qo‘shmang', effect: '−159 kkal' });
    expect(lighterTips(dish('chak-chak'))[0].text).toContain('oz miqdorda');
    expect(lighterTips(dish('halim')).some((t) => t.text.includes('yog‘ini'))).toBe(true);
  });

  it('qidiruv — so‘z boshidan, ikkala turda', () => {
    const r = searchCatalog('osh');
    expect(r.some((x) => x.id === 'osh')).toBe(true);
    expect(r.some((x) => x.id === 'tandir-gosht')).toBe(false);
    expect(searchCatalog('tvorog').some((x) => x.kind === 'recipe')).toBe(true);
    expect(searchCatalog('  ')).toEqual([]);
  });

  it('bo‘limlar: milliy · tez · oqsilga boy · yengil kechki', () => {
    expect(categoryItems('dish').every((x) => x.kind === 'dish')).toBe(true);
    expect(categoryItems('dish')[0].id).toBe('osh');
    const quick = categoryItems('quick');
    expect(quick.length).toBeGreaterThan(3);
    expect(quick.every((x) => (x.min ?? 99) <= 15)).toBe(true);
    const prot = categoryItems('protein');
    expect(prot[0].p).toBeGreaterThanOrEqual(prot[prot.length - 1].p);
    const light = categoryItems('light');
    expect(light.every((x) => x.kcal <= 500)).toBe(true);
    expect(light.some((x) => x.id === 'osh')).toBe(false);
  });

  it('bugun uchun mos milliy taomlar — og‘irsiz va kaloriyasi sig‘adigan', () => {
    const f = fittingDishes(400, 2);
    expect(f).toHaveLength(2);
    expect(f.every((x) => x.kind === 'dish' && x.weight !== 'heavy' && x.kcal <= 400)).toBe(true);
  });
});
