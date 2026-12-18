import { describe, expect, it } from 'vitest';
import { EXERCISE_MAP } from '../../data/exercises';
import { inMinutes } from '../progression';
import { bookends, holdSec, holdText, workoutBookends } from '../../lib/bookends';

const ALL = Object.values(EXERCISE_MAP);
const ids = (xs: { id: string }[]) => xs.map((x) => x.id);

describe("mashg'ulot ichidagi isinish va cho'zilish", () => {
  it('oyoq kuni — tos va son orqasi, aks holda — umurtqa va yelka', () => {
    expect(ids(bookends(['leg-press']).warm)).toEqual(['cat-cow', 'down-dog']);
    expect(ids(bookends(['leg-press']).cool)).toEqual(['hip-flexor-stretch', 'childs-pose']);
    expect(ids(bookends(['bench-press']).warm)).toEqual(['cat-cow', 'thread-needle']);
    expect(ids(bookends(['bench-press']).cool)).toEqual(['childs-pose', 'supine-twist']);
  });

  it('kuch mashg‘uloti — ikkalasi ham bor, daqiqasi kamida 2', () => {
    const b = workoutBookends(['bench-press', 'leg-press']);
    expect(b.warm.length).toBe(2);
    expect(b.cool.length).toBe(2);
    expect(b.warmMin).toBeGreaterThanOrEqual(2);
    expect(b.coolMin).toBeGreaterThanOrEqual(2);
  });

  it('mashg‘ulotda bor poza takrorlanmaydi', () => {
    const b = workoutBookends(['bench-press', 'cat-cow']);
    expect(ids(b.warm)).not.toContain('cat-cow');
    expect(ids(b.warm)).toContain('thread-needle');
  });

  it('faqat cho‘zilish yoki uzoq kardio — qo‘shilmaydi', () => {
    expect(workoutBookends(['cat-cow', 'down-dog', 'childs-pose']).warm).toEqual([]);
    const cardio = ALL.find((x) => inMinutes(x));
    expect(cardio).toBeDefined();
    const b = workoutBookends([cardio!.id]);
    expect(b.warm).toEqual([]);
    expect(b.cool).toEqual([]);
    expect(workoutBookends([]).warm).toEqual([]);
  });

  it('har tomonga — vaqt ikki baravar, matnda aytiladi', () => {
    const one = ALL.find((x) => x.kind === 'stretch' && x.perSide)!;
    expect(holdSec(one)).toBe((one.hold ?? 30) * 2);
    expect(holdText(one)).toBe(`Har tomon ${one.hold ?? 30} soniya`);
    const two = ALL.find((x) => x.kind === 'stretch' && !x.perSide)!;
    expect(holdSec(two)).toBe(two.hold ?? 30);
    expect(holdText(two)).toBe(`${two.hold ?? 30} soniya`);
  });
});
