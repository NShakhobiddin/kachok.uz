import { describe, expect, it } from 'vitest';
import { FOOD_NAMES } from '../../data/lexicon';
import { ownFood } from '../foodDay';
import { buildFoodIndex, findFoods, itemGrams, itemMacro, parseMeal, readNumber, suggestFoods } from '../foodText';

const ix = buildFoodIndex(FOOD_NAMES);
/** «nomi ×soni birligi»; ro'yxatda yo'q ovqat — «?nomi» */
const say = (s: string) => parseMeal(s, ix).map((i) => (i.food ? `${i.name} ${Math.round(i.qty * 100) / 100} ${i.unit.name}` : `?${i.name}`));
const ids = (s: string) => parseMeal(s, ix).map((i) => i.food?.id);
const grams = (s: string) => parseMeal(s, ix).map((i) => Math.round(itemGrams(i)));

describe('Oddiy gapdan ovqatlar', () => {
  it('namunadagi gap — vergul bilan ham, vergulsiz ham', () => {
    const want = ids('2 ta somsa, yarim non, ko‘k choy');
    expect(want.slice(0, 2)).toEqual(['somsa', 'non']);
    expect(want).toHaveLength(3);
    expect(want[2]).toBeTruthy();
    expect(ids("2 ta somsa yarim non ko'k choy")).toEqual(want);
    const [somsa, non] = parseMeal('2 ta somsa, yarim non, ko‘k choy', ix);
    expect(somsa.qty).toBe(2);
    expect(non.qty * non.unit.g).toBeGreaterThan(0);
    expect(itemMacro(somsa).kcal).toBeGreaterThan(300);
  });

  it('son, kasr, idish va gramm', () => {
    expect(readNumber('1,5')).toBe(1.5);
    expect(readNumber('½')).toBe(0.5);
    expect(say('1,5 kosa sho‘rva')[0]).toContain('1.5 kosa');
    expect(grams('200 g tovuq, 150g guruch')).toEqual([200, 150]);
    // miqdor ovqatdan keyin yozilsa ham
    expect(grams('guruch 150 gramm tovuq 200 gramm')).toEqual([150, 200]);
    expect(grams('pishloq 100 gr')).toEqual([100]);
    expect(parseMeal('to‘rt dona somsa', ix)[0].qty).toBe(4);
    expect(grams('0,5 litr kola')).toEqual([500]);
  });

  it('bitta ovqatning nomi bo‘linib ketmaydi', () => {
    for (const s of ['tovuqli lavash', 'mol go‘shti sho‘rva', 'qahva sut bilan', 'oshqovoqli somsa', 'pishloqli non', 'karam sho‘rva']) expect(ids(s), s).toHaveLength(1);
    expect(ids('burger fri kola')).toHaveLength(3);
    expect(ids('kotlet bilan pyure')).toHaveLength(2);
  });

  it('kirillcha, ruscha va xato yozilgan nomlar', () => {
    expect(ids('плов и чай')[0]).toBe('osh');
    expect(ids('ош, кўк чой, нон')).toEqual([ids('osh')[0], ids('ko‘k choy')[0], 'non']);
    expect(ids('борщ, хлеб').every(Boolean)).toBe(true);
    expect(ids('lagmom')).toEqual(['lagmon']);
    expect(ids('palof')).toEqual(['osh']);
    expect(ids("sho'rva")).toEqual(ids('shorva'));
  });

  it('notanish ovqat yo‘qolmaydi va boshqa ovqatga aylanib qolmaydi', () => {
    expect(say('qwertyuiop')).toEqual(['?Qwertyuiop']);
    const mix = parseMeal('osh va qwertyuiop', ix);
    expect(mix.map((i) => !!i.food)).toEqual([true, false]);
    expect(itemMacro(mix[1])).toEqual({ kcal: 0, p: 0, f: 0, c: 0 });
  });

  it('ortiqcha so‘zlar va bo‘sh matn', () => {
    expect(ids('bugun ertalab 2 ta tuxum yedim')).toEqual(['egg']);
    for (const s of ['', '   ', ',', 'yedim', '5']) expect(() => parseMeal(s, ix), s).not.toThrow();
    expect(parseMeal('', ix)).toEqual([]);
    expect(parseMeal(', ,', ix)).toEqual([]);
    expect(() => parseMeal('constructor toString __proto__', ix)).not.toThrow();
  });

  it('o‘zi yozgan ovqat lug‘atdagidan ustun', () => {
    const mine = buildFoodIndex([['Shavla', ownFood('Shavla', [1, 1, 0, 0])], ...FOOD_NAMES]);
    expect(parseMeal('shavla', mine)[0].food?.id).toBe('own-shavla');
    expect(parseMeal('shavla', ix)[0].food?.id).not.toBe('own-shavla');
  });

  it('yozayotgandagi takliflar va ro‘yxatdan qidirish', () => {
    expect(suggestFoods('som', ix)[0].name).toBe('Somsa');
    expect(suggestFoods('non, tov', ix)[0].text.startsWith('non, ')).toBe(true);
    expect(suggestFoods('2 ta so', ix)[0].text).toMatch(/^2 ta /);
    expect(findFoods(ix, 'lagmon')[0].id).toBe('lagmon');
    expect(findFoods(ix, 'osh')[0].id).toBe('osh');
    expect(findFoods(ix, 'tovuq').length).toBeGreaterThanOrEqual(3);
    expect(findFoods(ix, 'qwertyuiop')).toEqual([]);
  });
});
