import { describe, expect, it } from 'vitest';
import { EXERCISE_MAP } from '../../data/exercises';
import { CATALOG_ON } from '../../data/katalog';
import { repdbMotion } from '../../data/repdb';
import type { Injury } from '../../types';
import { inMinutes } from '../progression';
import { allowed, cautionCount } from '../rules';
import { bookends, bookSub, cardioWarm, CARDIO_WARM, EASY_TREADMILL, holdSec, holdText, HOME_WARM, warmGear, workoutBookends } from '../../lib/bookends';
import { ROUTINES } from '../../data/routines';

const ALL = Object.values(EXERCISE_MAP);
const ids = (xs: { id: string }[]) => xs.map((x) => x.id);

describe("mashg'ulot ichidagi isinish va cho'zilish", () => {
  it.runIf(CATALOG_ON)('cho‘zilish: oyoq kuni — tos va son orqasi, aks holda — umurtqa (yangi 3D rasmli pozalar)', () => {
    expect(ids(bookends(['leg-press']).cool)).toEqual(['hip-flexor-stretch', 'pilates-spine-stretch-forward']);
    expect(ids(bookends(['bench-press']).cool)).toEqual(['pilates-spine-stretch-forward', 'pilates-spine-twist']);
  });

  it.runIf(CATALOG_ON)('cho‘zilish: og‘riq yoki so‘rovnomada «ha» bo‘lsa ham — yangi 3D videosi bor, ehtiyotkorlik talab qilmaydigan ikki poza', () => {
    const cool = (id: string, injuries: Injury[], healthFlags: string[] = []) => ids(bookends([id], [], { injuries, healthFlags }).cool);
    expect(cool('leg-press', ['knee'])).toEqual(['standing-forward-fold-to-half-lift', 'pilates-spine-stretch-forward']);
    expect(cool('leg-press', ['lowerBack'])).toEqual(['hip-flexor-stretch', 'cat-cow']);
    expect(cool('bench-press', ['lowerBack'])).toEqual(['cat-cow', 'open-book-stretch']);
    const INJ: Injury[] = ['knee', 'lowerBack', 'shoulder', 'neck', 'elbow', 'wrist', 'hip'];
    for (const id of ['leg-press', 'bench-press'])
      for (const injuries of [[], ...INJ.map((i) => [i]), ['knee', 'lowerBack'] as Injury[]])
        for (const healthFlags of [[], ['0'], ['5'], ['0', '5']]) {
          const p = { injuries, healthFlags };
          const got = bookends([id], [], p).cool;
          const at = `${id} [${injuries}] [${healthFlags}]`;
          expect(got.length, at).toBe(2);
          for (const ex of got) {
            expect(allowed(ex, p), `${at}: ${ex.id}`).toBe(true);
            expect(cautionCount(ex, p), `${at}: ${ex.id}`).toBe(0);
            expect(repdbMotion(ex.id, 'male', '/m/')?.mp4, `${at}: ${ex.id}`).toBeDefined();
          }
        }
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
  it('uyda trenajyor chiqmaydi: uy va tezkor to‘plamda, zal profilida ham; «Tez mashg‘ulot»da — tanlangan joyga qarab', () => {
    const gym = ['barbell', 'dumbbells', 'cardio'] as const;
    for (const r of ROUTINES.filter((x) => x.kind === 'home' || x.kind === 'express')) expect(warmGear(gym, r.id), r.id).not.toContain('cardio');
    expect(warmGear(gym)).toContain('cardio');
    expect(warmGear(gym, undefined, false)).not.toContain('cardio');
    expect(warmGear([], undefined, true)).toContain('cardio');
    expect(warmGear([])).not.toContain('cardio');
    if (!CATALOG_ON) return;
    const p = { injuries: [], healthFlags: [] };
    expect(workoutBookends(['push-up', 'bw-squat'], [...gym], p).warm).toEqual([CARDIO_WARM]);
    expect(workoutBookends(['push-up', 'bw-squat'], [...gym], p, undefined, false).warm).toEqual(HOME_WARM);
    expect(workoutBookends(['push-up', 'bw-squat'], [...gym], p, 'home-beginner').warm).toEqual(HOME_WARM);
  });
  it('alohida kardio qadami — faqat trenajyordagi isinishda', () => {
    if (!CATALOG_ON) return;
    expect(cardioWarm([CARDIO_WARM!])).toBe(CARDIO_WARM);
    expect(cardioWarm([EASY_TREADMILL!])).toBe(EASY_TREADMILL);
    expect(cardioWarm(HOME_WARM)).toBeUndefined();
    expect(cardioWarm([])).toBeUndefined();
  });
});
