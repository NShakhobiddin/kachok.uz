import { describe, expect, it } from 'vitest';
import { EXERCISE_MAP } from '../../data/exercises';
import { CATALOG_ON } from '../../data/katalog';
import { inMinutes } from '../progression';
import { bookends, bookSub, CARDIO_WARM, holdSec, holdText, workoutBookends } from '../../lib/bookends';

const ALL = Object.values(EXERCISE_MAP);
const ids = (xs: { id: string }[]) => xs.map((x) => x.id);

describe("mashg'ulot ichidagi isinish va cho'zilish", () => {
  it.runIf(CATALOG_ON)('cho‘zilish: oyoq kuni — tos va son orqasi, aks holda — umurtqa (yangi 3D rasmli pozalar)', () => {
    expect(ids(bookends(['leg-press']).cool)).toEqual(['hip-flexor-stretch', 'pilates-spine-stretch-forward']);
    expect(ids(bookends(['bench-press']).cool)).toEqual(['pilates-spine-stretch-forward', 'pilates-spine-twist']);
  });

  it.runIf(CATALOG_ON)('isinish: zalda — 5 daqiqa kardio trenajyorda, trenajyor yo‘q bo‘lsa — joyida sakrash va yugurish', () => {
    const gym = bookends(['bench-press'], ['barbell', 'cardio']);
    expect(gym.warm).toEqual([CARDIO_WARM]);
    expect(gym.warm[0].name).toBe('Kardio trenajyorda');
    expect(gym.warmMin).toBe(5);
    expect(holdText(gym.warm[0])).toBe('5 daqiqa');
    expect(bookSub(gym.warm[0])).toContain('yo‘lakcha, zinapoya yoki ellips');
    const home = bookends(['push-up'], []);
    expect(ids(home.warm)).toEqual(['jumping-jacks', 'high-knees']);
    expect(home.warm.every((x) => x.hold === 60)).toBe(true);
  });

  it.runIf(!CATALOG_ON)('yangi rasmlarsiz yig‘mada — avvalgi pozalar (trenajyor va yangi cho‘zilishlarning rasmi yo‘q)', () => {
    expect(ids(bookends(['leg-press'], ['cardio']).warm)).toEqual(['cat-cow', 'down-dog']);
    expect(ids(bookends(['bench-press'], ['cardio']).warm)).toEqual(['cat-cow', 'thread-needle']);
    expect(ids(bookends(['leg-press']).cool)).toEqual(['hip-flexor-stretch', 'childs-pose']);
    expect(ids(bookends(['bench-press']).cool)).toEqual(['childs-pose', 'supine-twist']);
  });

  it('kuch mashg‘uloti — ikkalasi ham bor, daqiqasi kamida 2', () => {
    const b = workoutBookends(['bench-press', 'leg-press']);
    expect(b.warm.length).toBeGreaterThan(0);
    expect(b.cool.length).toBe(2);
    expect(b.warmMin).toBeGreaterThanOrEqual(2);
    expect(b.coolMin).toBeGreaterThanOrEqual(2);
  });

  it.runIf(CATALOG_ON)('mashg‘ulotda bor mashq takrorlanmaydi', () => {
    const b = workoutBookends(['bench-press', 'pilates-spine-twist']);
    expect(ids(b.cool)).not.toContain('pilates-spine-twist');
    expect(ids(b.cool)).toContain('pilates-spine-stretch-forward');
    expect(workoutBookends(['bench-press', 'incline-treadmill-walk'], ['cardio']).warm).toEqual([]);
  });

  it('faqat cho‘zilish yoki uzoq kardio — qo‘shilmaydi', () => {
    expect(workoutBookends(['cat-cow', 'downward-dog-pedal', 'pilates-spine-stretch-forward']).warm).toEqual([]);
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
