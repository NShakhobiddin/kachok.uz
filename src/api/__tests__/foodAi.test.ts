// AI so'rovlari: faqat Telegram ichida, natija kutiladi, xatoda oyna osilib qolmaydi
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AiPortion } from '../../engine/foodAi';

const P: AiPortion = { unit: 'kosa', g: 600, kcal: 730, p: 30, f: 25, c: 95, veg: 150 };
type In = { op: string; names?: string[]; job?: number; photo?: string };
let calls: In[] = [];
let answer: (i: In) => unknown;
const load = async (tg = true) => {
  vi.resetModules();
  vi.doMock('../serverless', () => ({
    serverless: () => tg,
    scall: async (_name: string, input: In) => {
      if (!tg) throw new Error('Telegram’da oching');
      calls.push(input);
      return answer(input);
    },
  }));
  return import('../foodAi');
};
const run = async <T>(p: Promise<T>) => {
  await vi.runAllTimersAsync();
  return p;
};

beforeEach(() => {
  calls = [];
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
  vi.doUnmock('../serverless');
});

describe('askNames', () => {
  const ask = async (names: string[], alive = () => true) => {
    const m = await load();
    const got: [Record<string, AiPortion>, string[]][] = [];
    await run(m.askNames(names, alive, (f, l) => got.push([Object.fromEntries(f), [...l]])));
    return got;
  };
  it('bazadagisi darrov, qolgani AI tugatgach; kutish paytida aloqa uzilsa — davom etadi', async () => {
    let n = 0;
    answer = (i) => {
      if (i.op === 'text') return { on: true, foods: { Paella: P }, limit: ['Oromtoy'], job: 5 };
      if (i.op === 'state') return { on: true, text: 3, photo: 3 };
      n += 1;
      if (n === 1) return { state: 'wait' };
      if (n === 2) throw new Error('uzildi');
      return { state: 'done', foods: { Bibimbap: P, Buzuq: { ...P, kcal: 'x' } } };
    };
    const got = await ask(['Paella', 'Oromtoy', 'Bibimbap', 'Buzuq']);
    expect(got).toEqual([
      [{ paela: P }, ['oromtoy']],
      [{ bibimbap: P }, []],
    ]);
  });
  it('xato, o‘chirilgan yoki kerak bo‘lmay qolgan — natijasiz tugaydi', async () => {
    answer = () => ({ on: false });
    expect(await ask(['X'])).toEqual([]);
    answer = () => {
      throw new Error('tarmoq');
    };
    expect(await ask(['X'])).toEqual([]);
    answer = (i) => (i.op === 'text' ? { on: true, foods: {}, limit: [], job: 5 } : { state: 'wait' });
    calls = [];
    expect(await ask(['X'], () => false)).toEqual([[{}, []]]);
    expect(calls.filter((c) => c.op === 'get')).toHaveLength(0);
    expect(await ask(['X'])).toEqual([[{}, []]]); // 20 soniyadan keyin to'xtaydi
    expect(calls.filter((c) => c.op === 'get').length).toBeLessThan(30);
  });
});

describe('askPhoto', () => {
  it('data-URL boshi olib tashlanadi; limit, xato va natija', async () => {
    answer = (i) => (i.op === 'photo' ? { on: true, job: 9 } : i.op === 'get' ? { state: 'done', status: 'ok', foods: [{ ...P, name: 'Bibimbap', qty: 1, other: [] }], ask: null } : { on: true, text: 5, photo: 2 });
    let m = await load();
    expect(await run(m.askPhoto('data:image/jpeg;base64,/9j/AB', () => true))).toMatchObject({ status: 'ok', foods: [{ name: 'Bibimbap' }] });
    expect(calls[0].photo).toBe('/9j/AB');
    answer = (i) => (i.op === 'photo' ? { on: true, limit: true } : { on: true, text: 5, photo: 0 });
    m = await load();
    expect(await run(m.askPhoto('data:,x', () => true))).toEqual({ status: 'limit' });
    for (const r of [{ on: false }, { on: true, fail: true }]) {
      answer = () => r;
      m = await load();
      expect(await run(m.askPhoto('data:,x', () => true))).toEqual({ status: 'fail' });
    }
  });
  it('Telegram’dan tashqarida so‘rov yo‘q', async () => {
    const m = await load(false);
    expect(await run(m.askPhoto('data:,x', () => true))).toEqual({ status: 'fail' });
    expect(calls).toHaveLength(0);
    expect(m.foodAiOn()).toBe(false);
  });
});
