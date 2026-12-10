// Reja (oy kalendari, yengil hafta, oy oxiri prognozi) va mashg'ulotdagi «Oson / Yaxshi / Qiyin».
import { describe, expect, it } from 'vitest';
import { EXERCISE_MAP } from '../../data/exercises';
import type { SetLog, WorkoutLog } from '../../types';
import { effortOf, effortRir, effortTarget, lastWorkKg, lightWeekAhead, liftForecastTo, minutesLeft, monthGrid, nextSetKg } from '../plan';

const DAY = 86_400_000;
const NOW = new Date('2026-11-30T12:00:00');
let n = 0;
const log = (exerciseId: string, kg: number, reps: number, daysAgo: number, extra: Partial<SetLog> = {}): WorkoutLog => {
  const at = new Date(NOW.getTime() - daysAgo * DAY).toISOString();
  n++;
  return { id: `P${n}`, title: 't', startedAt: at, finishedAt: at, durationMin: 50, exercises: [{ exerciseId, sets: [{ kg, reps, done: true, ...extra }] as SetLog[] }] };
};

describe('Oy kalendari', () => {
  it('dushanbadan boshlanadi, oyga tegishli bo‘lmagan kataklar bo‘sh', () => {
    // 2026-dekabr 1 — seshanba
    const g = monthGrid(2026, 11);
    expect(g[0][0]).toBeNull();
    expect(g[0][1]?.getDate()).toBe(1);
    expect(g.every((w) => w.length === 7)).toBe(true);
    expect(g.flat().filter(Boolean)).toHaveLength(31);
    expect(g[g.length - 1].filter(Boolean).pop()?.getDate()).toBe(31);
  });
  it('2026-fevral: 28 kun, 1-fevral — yakshanba', () => {
    const g = monthGrid(2026, 1);
    expect(g[0].slice(0, 6).every((c) => c === null)).toBe(true);
    expect(g.flat().filter(Boolean)).toHaveLength(28);
  });
});

describe('Yengil hafta (blok rejasi)', () => {
  it('5 haftalik blok: 3-haftadamiz → keyingi hafta (offset 1) yengil', () => {
    expect(lightWeekAhead(0, { week: 3, sessionsInWeek: 1 }, 5, 1)).toBe(false);
    expect(lightWeekAhead(1, { week: 3, sessionsInWeek: 1 }, 5, 1)).toBe(true);
    expect(lightWeekAhead(1, { week: 2, sessionsInWeek: 1 }, 5, 1)).toBe(false);
    expect(lightWeekAhead(1, { week: 3, sessionsInWeek: 0 }, 5, 0)).toBe(true);
    expect(lightWeekAhead(6, { week: 3, sessionsInWeek: 0 }, 5, 0)).toBe(true);
  });
  it('shu hafta mashg‘ulotlari blok haftasini to‘ldirgan — joriy kalendar haftasi oldingi blok haftasi', () => {
    // 3 ta mashg'ulot bajarildi, hisob 4-haftaga (week 4 = yengil, 5 haftalik) o'tdi: lekin shu hafta hali 3-hafta
    expect(lightWeekAhead(0, { week: 4, sessionsInWeek: 0 }, 5, 3)).toBe(false);
    expect(lightWeekAhead(1, { week: 4, sessionsInWeek: 0 }, 5, 3)).toBe(true);
  });
  it('blok yo‘q (1 hafta) yoki o‘tgan hafta — yengil deb belgilanmaydi', () => {
    expect(lightWeekAhead(0, { week: 0, sessionsInWeek: 0 }, 1, 0)).toBe(false);
    expect(lightWeekAhead(-1, { week: 4, sessionsInWeek: 0 }, 5, 0)).toBe(false);
  });
});

describe('Oy oxiriga prognoz', () => {
  const logs = [log('back-squat', 45, 5, 49), log('back-squat', 47.5, 5, 35), log('back-squat', 50, 5, 21), log('back-squat', 52.5, 5, 7), log('back-squat', 55, 5, 2)];
  it('oxirgi ishchi vazn — eng so‘nggi mashg‘ulotdagi', () => {
    expect(lastWorkKg('back-squat', logs)).toBe(55);
    expect(lastWorkKg('back-squat', [...logs, log('back-squat', 20, 10, 0, { warmup: true })])).toBe(55);
    expect(lastWorkKg('bench-press', logs)).toBeNull();
  });
  it('o‘sayotgan mashq — oy oxirida og‘irroq, shtanga qadamiga yaxlitlangan', () => {
    const f = liftForecastTo(['bench-press', 'back-squat'], logs, new Date('2026-12-31T23:59:00'), NOW, { barKg: 20 });
    expect(f).not.toBeNull();
    expect(f!.exerciseId).toBe('back-squat');
    expect(f!.from).toBe(55);
    expect(f!.to).toBeGreaterThan(55);
    expect((f!.to - 20) % 2.5).toBe(0);
    // haftasiga 2,5% dan tez emas
    expect(f!.to).toBeLessThanOrEqual(55 * (1 + 0.025 * (31 / 7)) + 2.5);
  });
  it('«hozir» — navbatdagi rejadagi vazn og‘irroq bo‘lsa, shundan', () => {
    const f = liftForecastTo(['back-squat'], logs, new Date('2026-12-31T23:59:00'), NOW, { barKg: 20, planned: new Map([['back-squat', 57.5]]) });
    expect(f!.from).toBe(57.5);
    expect(f!.to).toBeGreaterThan(57.5);
    // yengil hafta (rejadagi vazn past) — oxirgi ishchi vazndan
    expect(liftForecastTo(['back-squat'], logs, new Date('2026-12-31T23:59:00'), NOW, { planned: new Map([['back-squat', 40]]) })!.from).toBe(55);
  });
  it('vaqt kam, tarix yo‘q yoki o‘sish yo‘q — prognoz yo‘q', () => {
    expect(liftForecastTo(['back-squat'], logs, new Date(NOW.getTime() + DAY), NOW)).toBeNull();
    expect(liftForecastTo(['back-squat'], [], new Date('2026-12-31'), NOW)).toBeNull();
    const flat = [log('back-squat', 55, 5, 30), log('back-squat', 55, 5, 15), log('back-squat', 55, 5, 2)];
    expect(liftForecastTo(['back-squat'], flat, new Date('2026-12-31'), NOW)).toBeNull();
  });
});

describe('«Oxirgi set qanday bo‘ldi?»', () => {
  it('javob → zaxira: Yaxshi — maqsad, Oson — +2 (5 gacha), Qiyin — −2 (0 gacha)', () => {
    expect(effortRir('good', 2)).toBe(2);
    expect(effortRir('easy', 2)).toBe(4);
    expect(effortRir('hard', 2)).toBe(0);
    expect(effortRir('easy', 3)).toBe(5);
    expect(effortRir('hard', 1)).toBe(0);
    expect(effortOf(4, 2)).toBe('easy');
    expect(effortOf(0, 2)).toBe('hard');
  });
  it('har qanday reja zaxirasida uchala javob har xil belgilanadi (yengil haftada «Oson», oxirgi og‘ir haftada «Qiyin» ham)', () => {
    for (const plan of [0, 0.5, 1, 2, 2.5, 3, 4, 6]) {
      const t = effortTarget(plan);
      for (const e of ['easy', 'good', 'hard'] as const) expect(effortOf(effortRir(e, t), t), `${plan} ${e}`).toBe(e);
    }
  });
  const squat = EXERCISE_MAP['back-squat'];
  it('oson bo‘ldi — keyingi set og‘irroq; qiyin — yengilroq; yaxshi — o‘zgarmaydi', () => {
    const done = { kg: 55, reps: 5 };
    const up = nextSetKg(squat, done, effortRir('easy', 2), 55, 5, 2, 20);
    const down = nextSetKg(squat, done, effortRir('hard', 2), 55, 5, 2, 20);
    expect(up).toBeGreaterThan(55);
    expect(up).toBeLessThanOrEqual(60.5);
    expect(down).toBeLessThan(55);
    expect(down).toBeGreaterThanOrEqual(49.5);
    expect(nextSetKg(squat, done, 2, 55, 5, 2, 20)).toBe(55);
  });
  it('vazn noma’lum — o‘zgarmaydi', () => {
    expect(nextSetKg(squat, { kg: 0, reps: 5 }, 4, 0, 5, 2)).toBe(0);
  });
});

describe('Qolgan vaqt', () => {
  it('bajarilmagan setlar × (40 s + dam), oxirgi dam hisobga olinmaydi', () => {
    const ex = [{ sets: [{ done: true }, { done: false }, { done: false }] }, { sets: [{ done: false }, { done: false }] }];
    // 2 × (40+120) + 2 × (40+90) − 90 = 320 + 260 − 90 = 490 s ≈ 8 daq
    expect(minutesLeft(ex, [120, 90])).toBe(8);
    expect(minutesLeft([{ sets: [{ done: true }] }], [90])).toBe(0);
  });

  it('boshlanmagan mashg‘ulot — bosh sahifadagi taxmin bilan bir xil; birinchi setdan keyin qizdirish chiqib ketadi', async () => {
    const { estimateMinutes } = await import('../program');
    const plan = [
      { exerciseId: 'bench-press', sets: 3, repMin: 6, repMax: 10, rir: 2, restSec: 120 },
      { exerciseId: 'split-squat', sets: 2, repMin: 8, repMax: 12, rir: 2, restSec: 90 },
    ];
    const exs = plan.map((pe) => ({ sets: [{ done: false, warmup: true }, ...Array.from({ length: pe.sets }, () => ({ done: false }))] }));
    const meta = plan.map((pe) => ({ reps: (pe.repMin + pe.repMax) / 2, timed: EXERCISE_MAP[pe.exerciseId]?.timed, unilateral: EXERCISE_MAP[pe.exerciseId]?.unilateral }));
    const rest = plan.map((pe) => pe.restSec);
    expect(Math.abs(minutesLeft(exs, rest, meta) - estimateMinutes(plan))).toBeLessThanOrEqual(1);
    exs[0].sets[1].done = true;
    const after = minutesLeft(exs, rest, meta);
    expect(after).toBeLessThan(estimateMinutes(plan) - 8);
    expect(after).toBeGreaterThan(0);
  });
});

describe('«Yaxshi» javobi har qanday tavsiya zaxirasida «Yaxshi» bo‘lib qoladi', () => {
  it('yengillashtirish (6), kuch bloki (2,5) — javob o‘zgarmaydi, vazn o‘zgarmaydi', () => {
    const ex = EXERCISE_MAP['bench-press'];
    for (const sugRir of [0, 1, 2, 2.5, 3, 4, 5, 6]) {
      const t = effortTarget(sugRir);
      const rir = effortRir('good', t);
      expect(effortOf(rir, t)).toBe('good');
      expect(nextSetKg(ex, { kg: 60, reps: 8 }, rir, 60, 8, t)).toBe(60);
      // «Oson» yengil haftada ham, «Qiyin» oxirgi og'ir haftada ham o'z javobi bo'lib qoladi (avval «Yaxshi»ga aylanardi)
      expect(effortOf(effortRir('easy', t), t)).toBe('easy');
      expect(effortOf(effortRir('hard', t), t)).toBe('hard');
    }
  });
});
