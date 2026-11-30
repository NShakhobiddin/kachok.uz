// Natija: bo'y-vazndan hisoblanadigan asoslar, vazn rejasi, kuch bashorati, keyingi rekord va «Umumiy» javobi.
import { describe, expect, it } from 'vitest';
import type { SetLog, WorkoutLog } from '../../types';
import { bestSet, bmi, bmiZone, bodyFatZone, ffmi, ffmiZone, healthyWeight, liftForecast, loadForReps, nextRecord, progressHeadline, weightPlan } from '../body';
import { detectPRs } from '../stats';

const DAY = 86_400_000;
const NOW = new Date('2026-11-30T12:00:00');
const ago = (d: number) => new Date(NOW.getTime() - d * DAY);
let n = 0;
const log = (sets: [string, number, number][], daysAgo: number): WorkoutLog => {
  const at = ago(daysAgo).toISOString();
  n++;
  return { id: `B${n}`, title: 't', startedAt: at, finishedAt: at, durationMin: 55, exercises: sets.map(([exerciseId, kg, reps]) => ({ exerciseId, sets: [{ kg, reps, done: true }] as SetLog[] })) };
};

describe('Bo‘y va vazndan', () => {
  it('BMI va sog‘lom vazn oralig‘i (176 sm, 80 kg)', () => {
    expect(bmi(80, 176)).toBe(25.8);
    expect(bmiZone(25.8).name).toBe('Ortiqcha vazn');
    expect(bmiZone(24.9).tone).toBe('good');
    expect(bmiZone(17).tone).toBe('low');
    expect(healthyWeight(176)).toEqual([58, 77]);
  });
  it('FFMI: yog‘siz massa va baho', () => {
    const f = ffmi(80, 176, 17.5);
    expect(f.leanKg).toBe(66);
    expect(f.value).toBe(21.6);
    expect(ffmiZone('male', 21.6).name).toBe('Yaxshi');
    expect(ffmiZone('female', 18.6).name).toBe('Yaxshi');
    expect(ffmiZone('male', 26).tone).toBe('warn');
  });
  it('yog‘ foizi zonalari (ACE), jinsga qarab', () => {
    expect(bodyFatZone('male', 17.5).name).toBe('Fitnes');
    expect(bodyFatZone('male', 20).name).toBe('O‘rtacha');
    expect(bodyFatZone('female', 20).name).toBe('Sportchi');
  });
});

describe('Vazn rejasi', () => {
  const base = { current: 80, target: 76, tdee: 2571, floor: 1860, heightCm: 176, now: NOW };
  it('0,5 kg/hafta: 8 hafta, kaloriya va maqsadda BMI', () => {
    const p = weightPlan({ ...base, rate: 0.5 });
    expect(p.dir).toBe(-1);
    expect(p.weeks).toBe(8);
    expect(p.eta).toBe('2027-01-25');
    expect(p.kcal).toBe(2020);
    expect(p.bmiAtTarget).toBe(24.5);
    expect(p.belowFloor).toBe(false);
    expect(p.tooFast).toBe(false);
  });
  it('0,75 kg/hafta — kaloriya xavfsiz minimumdan past', () => {
    const p = weightPlan({ ...base, rate: 0.75 });
    expect(p.kcal).toBe(1750);
    expect(p.belowFloor).toBe(true);
  });
  it('vazn olish: kaloriya sarfdan yuqori; 0,5% dan tez — juda tez', () => {
    const p = weightPlan({ ...base, current: 60, target: 64, rate: 0.4 });
    expect(p.dir).toBe(1);
    expect(p.kcal).toBe(3010);
    expect(p.belowFloor).toBe(false);
    expect(p.tooFast).toBe(true);
  });
});

describe('Kuch: bashorat, keyingi rekord', () => {
  it('mashg‘ulotlar soni ko‘paysa — sana yaqinlashadi (√ bilan), oraliq ±25%', () => {
    const now = liftForecast({ current: 60, target: 80, slopePerDay: 0.2, freqNow: 3, freq: 3, now: NOW })!;
    expect(now.mid).toBe('2027-03-10');
    expect(now.early < now.mid && now.mid < now.late).toBe(true);
    const more = liftForecast({ current: 60, target: 80, slopePerDay: 0.2, freqNow: 3, freq: 4, now: NOW })!;
    expect(more.mid < now.mid).toBe(true);
    expect(liftForecast({ current: 60, target: 80, slopePerDay: 0, freqNow: 3, freq: 3 })).toBeNull();
    expect(liftForecast({ current: 85, target: 80, slopePerDay: 0.2, freqNow: 3, freq: 3 })).toBeNull();
  });

  const logs = [log([['bench-press', 45, 8]], 7), log([['bench-press', 47.5, 8]], 2)];
  it('eng yaxshi set va keyingi rekord: og‘irroq yuk yoki +1 takror', () => {
    expect(bestSet('bench-press', logs)).toMatchObject({ kg: 47.5, reps: 8 });
    const r = nextRecord('bench-press', logs)!;
    expect(r.weight).toEqual({ kg: 50, reps: 6 });
    expect(r.reps).toEqual({ kg: 47.5, reps: 9 });
  });
  it('taklif qilingan setlar haqiqatan rekord hisoblanadi', () => {
    const r = nextRecord('bench-press', logs)!;
    for (const s of [r.weight!, r.reps!]) {
      const next = log([['bench-press', s.kg, s.reps]], 0);
      expect(detectPRs(next, logs).length).toBe(1);
    }
  });
  it('vaznsiz mashqda — rekord taklifi yo‘q; takror uchun yuk', () => {
    expect(nextRecord('push-up', [log([['push-up', 0, 20]], 1)])).toBeNull();
    expect(loadForReps(60, 8)).toBe(47.5);
    expect(loadForReps(60, 3)).toBe(55);
    expect(loadForReps(60, 1)).toBe(60);
  });
});

describe('«Umumiy» javobi', () => {
  it('asosiy mashq: birinchi → hozirgi yuk; vazn o‘zgarishi', () => {
    const logs = [0, 1, 2, 3, 4, 5].map((w) => log([['bench-press', 35 + w * 2.5, 8], ['back-squat', 40 + w * 5, 8]], 40 - w * 7)).concat(log([['deadlift', 60, 5]], 3));
    const h = progressHeadline(logs, [{ date: '2026-10-21', weightKg: 82 }, { date: '2026-11-29', weightKg: 80 }], NOW)!;
    expect(h.workouts).toBe(7);
    expect(h.weeks).toBe(6);
    expect(h.lift?.exerciseId).toMatch(/bench-press|back-squat/);
    if (h.lift?.exerciseId === 'bench-press') expect([h.lift.from, h.lift.to]).toEqual([35, 47.5]);
    expect(h.lift?.spark.length).toBe(6);
    expect(h.weight).toEqual({ from: 82, to: 80 });
    expect(progressHeadline([], [], NOW)).toBeNull();
  });
});
