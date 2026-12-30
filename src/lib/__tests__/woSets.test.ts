import { describe, expect, it } from 'vitest';
import type { SetLog } from '../../types';
import { canDropSet, donePct, exFinished, exOpen, placeAfterDrop, placeAfterPut, setTotals, shownSets, workSets } from '../woSets';

const w = (done = false): SetLog => ({ kg: 20, reps: 5, done });
const i = (done = false): SetLog => ({ kg: 10, reps: 5, done, warmup: true });

describe('mashg‘ulot setlari hisobi', () => {
  it('isinish seti sanalmaydi: «0 / 3 set» isinish qo‘shilganda ham o‘zgarmaydi', () => {
    expect(setTotals([{ sets: [w(), w(), w()] }])).toEqual({ done: 0, total: 3 });
    expect(setTotals([{ sets: [i(true), i(), w(true), w(), w()] }])).toEqual({ done: 1, total: 3 });
    expect(workSets([i(), w()]).length).toBe(1);
  });
  it('mashq tugadi: ishchi setlar bajarilgan bo‘lsa — isinish o‘tkazib yuborilsa ham', () => {
    expect(exFinished([i(), w(true), w(true)])).toBe(true);
    expect(exFinished([i(true), w(true), w()])).toBe(false);
    expect(exFinished([i(true), i()])).toBe(false);
    expect(exFinished([i(true), i(true)])).toBe(true);
    expect(exFinished([])).toBe(false);
    expect(exOpen([])).toBe(false);
    expect(exOpen([i(), w(true)])).toBe(false);
    expect(exOpen([i(true), w()])).toBe(true);
  });
  it('nuqtalar va chiziq ulushi: ishchi setlar, faqat isinishdan iborat bo‘lsa — hammasi', () => {
    expect(shownSets([i(), w(), w()]).length).toBe(2);
    expect(shownSets([i(), i()]).length).toBe(2);
    expect(donePct([i(true), w(true), w()])).toBe(50);
    expect(donePct([])).toBe(0);
  });
  it('oxirgi ishchi set o‘chirilmaydi, isinish seti — doim mumkin', () => {
    expect(canDropSet([w()], 0)).toBe(false);
    expect(canDropSet([w(), w()], 1)).toBe(true);
    expect(canDropSet([i(), w()], 1)).toBe(false);
    expect(canDropSet([i(), w()], 0)).toBe(true);
    expect(canDropSet([i()], 0)).toBe(false);
    expect(canDropSet([w(), w()], 5)).toBe(false);
  });
  it('o‘rinlar: o‘chirilib qaytarilsa — hammasi joyida', () => {
    expect([0, 1, 2, 3].map((j) => placeAfterDrop([1], j))).toEqual([0, null, 1, 2]);
    for (const js of [[0], [1], [3], [0, 1], [0, 2], [1, 3], [2, 3]])
      for (const j of [0, 1, 2, 3, 4]) {
        const at = placeAfterDrop(js, j);
        if (at === null) expect(js).toContain(j);
        else expect(placeAfterPut(js, at), `${js} / ${j}`).toBe(j);
      }
  });
});
