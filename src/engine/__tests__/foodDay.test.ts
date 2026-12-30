import { afterEach, describe, expect, it, vi } from 'vitest';
import type { FoodEntry } from '../../types';
import { dayGroups, mealAt, NO_NAME, ownFoods, usualFoods, whenEaten } from '../foodDay';

let n = 0;
const E = (over: Partial<FoodEntry>): FoodEntry => ({ id: `e${n++}`, date: '2026-12-28', meal: 1, name: 'Osh', kcal: 600, p: 20, f: 25, c: 70, ...over });
afterEach(() => vi.useRealTimers());

describe('Kun: istalgan vaqtda, istalgan tartibda', () => {
  it('vaqtdan mahal', () => {
    expect(['04:00', '10:59', '11:00', '15:59', '16:00', '21:59', '22:00', '03:59'].map(mealAt)).toEqual([0, 0, 1, 1, 2, 2, 3, 3]);
  });

  it('bir vaqtda yozilganlar bitta qatorda, vaqt bo‘yicha; eski yozuvlar mahali bilan o‘z o‘rnida', () => {
    const g = dayGroups([E({ at: '14:10', name: 'Somsa' }), E({ at: '09:00', name: 'Tuxum' }), E({ at: '14:10', name: 'Choy' }), E({ meal: 0, name: 'Non' }), E({ meal: 2, name: 'Sho‘rva' })]);
    expect(g.map((x) => [x.at ?? `mahal ${x.meal}`, x.items.map((i) => i.name).join('+')])).toEqual([
      ['mahal 0', 'Non'],
      ['09:00', 'Tuxum'],
      ['14:10', 'Somsa+Choy'],
      ['mahal 2', 'Sho‘rva'],
    ]);
    expect(dayGroups([])).toEqual([]);
  });

  it('«Yedim»: mahal tanlanmagan — hozirgi vaqt, tanlangan — faqat mahal', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 28, 15, 5));
    expect(whenEaten(null)).toEqual({ meal: 1, at: '15:05' });
    expect(whenEaten(2)).toEqual({ meal: 2 });
  });

  it('o‘zi yozgan ovqat keyingi safar 1 porsiyaga keltirib topiladi', () => {
    const own = ownFoods([
      E({ name: 'Mening shavlam', kcal: 300, p: 10, f: 10, c: 40, label: '1 porsiya', h: [0.5, 1, 0, 0.5] }),
      E({ name: 'Mening shavlam', kcal: 800, p: 20, f: 20, c: 100, label: '2 porsiya', h: [1, 2, 0, 1] }),
      E({ name: NO_NAME, kcal: 500 }),
      E({ name: 'Osh', foodId: 'osh' }),
    ]);
    expect(own).toHaveLength(1);
    expect(own[0]).toMatchObject({ name: 'Mening shavlam', kcal: 400, h: [0.5, 1, 0, 0.5], noGram: true });
  });

  it('«O‘zingiz yeydiganlar»: ko‘p yeyilgani va birga yeyiladigani, oxirgi miqdori bilan', () => {
    const food = [
      E({ date: '2026-12-25', at: '08:10', foodId: 'egg', name: 'Tuxum', kcal: 150 }),
      E({ date: '2026-12-25', at: '08:10', foodId: 'non', name: 'Non', kcal: 200 }),
      E({ date: '2026-12-26', at: '08:20', foodId: 'non', name: 'Non', kcal: 180 }),
      E({ date: '2026-12-26', at: '08:20', foodId: 'egg', name: 'Tuxum', kcal: 230 }),
      E({ date: '2026-12-26', at: '13:00', foodId: 'osh', name: 'Osh', kcal: 600 }),
      E({ date: '2026-12-27', at: '13:00', name: NO_NAME, kcal: 500 }),
    ];
    const u = usualFoods(food);
    expect(u[0].items.map((e) => e.name).sort()).toEqual(['Non', 'Tuxum']);
    expect(u[0].kcal).toBe(410);
    expect(u.map((x) => x.key)).toContain('osh');
    expect(u.some((x) => x.items.some((e) => e.name === NO_NAME))).toBe(false);
    expect(usualFoods([])).toEqual([]);
    expect(usualFoods(food, 2)).toHaveLength(2);
  });
});
