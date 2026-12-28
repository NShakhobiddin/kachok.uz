// Haftalik kunlar soni o'zgarsa: seriya, yutuqlar, rioya va blok haftasi orqaga qarab qayta hisoblanmaydi.
import { describe, expect, it } from 'vitest';
import { addDays, isoDate, startOfWeek } from '../../lib/date';
import { streakHero } from '../../lib/shareHeroes';
import { sanitizeProfile } from '../../store/sanitize';
import type { Profile, Program, WorkoutLog } from '../../types';
import { daysAt, daysInWeek, trackDays } from '../daysHist';
import { deloadLogIds, mesoPace, mesoPerWeek, mesoState } from '../meso';
import { bestStreak, bestWeekRun, weekStreak } from '../stats';

const NOW = new Date(2026, 11, 23, 12);
const prof = (p: Partial<Profile> = {}) => ({ weightKg: 80, heightCm: 180, age: 30, sex: 'male', goal: 'muscle', level: 'intermediate', daysPerWeek: 3, createdAt: '2026-01-01T00:00:00.000Z', ...p }) as unknown as Profile;
const log = (id: string, d: Date, dayId = 'd1'): WorkoutLog => {
  const at = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 10).toISOString();
  return { id, dayId, title: 'x', startedAt: at, finishedAt: at, durationMin: 40, exercises: [{ exerciseId: 'back-squat', sets: [{ kg: 50, reps: 8, done: true }] }] };
};
/** oldingi `weeks` to'liq hafta: har haftada `n` ta mashg'ulot (joriy hafta bo'sh) */
const history = (weeks: number, n: number) => Array.from({ length: weeks }, (_, w) => Array.from({ length: n }, (_, i) => log(`${w}-${i}`, addDays(startOfWeek(NOW), -7 * (weeks - w) + i * 2), `d${i + 1}`))).flat();

describe('kunlar soni tarixi', () => {
  it('o‘zgarish yoziladi, o‘sha kuni qaytarilsa o‘chadi', () => {
    const a = trackDays(prof(), prof({ daysPerWeek: 4 }), NOW);
    expect(a.daysHist).toEqual([{ at: NOW.toISOString(), n: 3 }]);
    // shu kuni yana o'zgardi — yangi yozuv yo'q; eski songa qaytdi — tarix toza
    const b = trackDays(a, { ...a, daysPerWeek: 5 }, new Date(NOW.getTime() + 60000));
    expect(b.daysHist).toEqual(a.daysHist);
    expect(trackDays(b, { ...b, daysPerWeek: 3 }, new Date(NOW.getTime() + 120000)).daysHist).toBeUndefined();
    // boshqa kuni qaytarilsa — ikkala o'zgarish ham saqlanadi
    expect(trackDays(a, { ...a, daysPerWeek: 3 }, addDays(NOW, 9)).daysHist).toHaveLength(2);
  });
  it('tahrir oynasidagi eskirgan nusxa tarixni o‘chirmaydi', () => {
    const a = trackDays(prof(), prof({ daysPerWeek: 4 }), NOW);
    expect(trackDays(a, prof({ daysPerWeek: 4, sessionMin: 45 }), addDays(NOW, 3)).daysHist).toEqual(a.daysHist);
    expect(trackDays(null, prof(), NOW).daysHist).toBeUndefined();
  });
  it('vaqt va hafta bo‘yicha amaldagi son', () => {
    const p = { daysPerWeek: 5, daysHist: [{ at: addDays(NOW, -30).toISOString(), n: 2 }, { at: NOW.toISOString(), n: 4 }] };
    expect([daysAt(p, addDays(NOW, -31)), daysAt(p, addDays(NOW, -5)), daysAt(p, addDays(NOW, 1))]).toEqual([2, 4, 5]);
    const ws = startOfWeek(NOW);
    // o'zgargan haftada — kichigi, keyingi haftada — yangisi
    expect([daysInWeek(p, addDays(ws, -7)), daysInWeek(p, ws), daysInWeek(p, addDays(ws, 7))]).toEqual([4, 4, 5]);
    expect(daysInWeek({ daysPerWeek: 2, daysHist: [{ at: NOW.toISOString(), n: 6 }] }, ws)).toBe(2);
  });
  it('buzuq tarix tozalanadi', () => {
    const p = sanitizeProfile({ ...prof(), daysHist: [{ at: '2026-05-01T00:00:00.000Z', n: 4 }, { at: 'x', n: 3 }, { at: '2026-04-01T00:00:00.000Z', n: 3 }, { n: 2 }, { at: '2026-06-01T00:00:00.000Z', n: 90 }] })!;
    expect(p.daysHist).toEqual([{ at: '2026-04-01T00:00:00.000Z', n: 3 }, { at: '2026-05-01T00:00:00.000Z', n: 4 }]);
    expect(sanitizeProfile(prof())!.daysHist).toBeUndefined();
  });
});

describe('seriya', () => {
  const logs = history(11, 2);
  it('3 kundan 4 kunga o‘tilganda o‘tgan haftalar yo‘qolmaydi', () => {
    expect(weekStreak(logs, prof(), NOW)).toBe(11);
    const p = trackDays(prof(), prof({ daysPerWeek: 4 }), NOW);
    expect(weekStreak(logs, p, NOW)).toBe(11);
    expect(bestStreak(logs, p, NOW)).toBe(11);
    // tarixsiz (eski) hisob: hammasi bugungi reja bilan
    expect(weekStreak(logs, 4, NOW)).toBe(0);
  });
  it('kunlar kamaytirilsa, o‘tgan haftalar sun’iy to‘lib qolmaydi', () => {
    const few = history(6, 1);
    const p = trackDays(prof({ daysPerWeek: 4 }), prof({ daysPerWeek: 2 }), addDays(startOfWeek(NOW), -7));
    // 4 kunlik haftalarda 1 ta mashg'ulot yetarli emas; 2 kunlikda — yetarli (o'tgan hafta)
    expect(weekStreak(few, p, NOW)).toBe(1);
  });
  it('uzilgan seriya: eng uzuni saqlanadi', () => {
    const old = logs.filter((l) => new Date(l.startedAt) < addDays(startOfWeek(NOW), -21));
    expect(weekStreak(old, prof(), NOW)).toBe(0);
    expect(bestStreak(old, prof(), NOW)).toBe(8);
    expect(bestStreak([], prof(), NOW)).toBe(0);
    expect(bestWeekRun([2, 2, 3, 0], [3, 3, 4, 4])).toBe(3);
  });
  it('ulashish kartasi hamma haftaga to‘g‘ri keladigan sonni yozadi', () => {
    const p = trackDays(prof(), prof({ daysPerWeek: 5 }), NOW);
    expect(streakHero(logs, 11, p, 'x', NOW)!.title).toBe('Haftasiga kamida 2 mashg‘ulot');
  });
});

describe('blok haftasi', () => {
  const start = addDays(startOfWeek(NOW), -28);
  const program = (n: number) => ({ id: 'p', startDate: isoDate(start), mesoWeeks: 5, days: Array.from({ length: n }, (_, i) => ({ id: `d${i + 1}`, title: '', focus: '', weekday: i, exercises: [], estMin: 0 })) }) as unknown as Program;
  const logs = history(4, 3).slice(0, 7); // 2 hafta va 1 ta mashg'ulot
  it('kun qo‘shilganda hafta orqaga qaytmaydi', () => {
    expect(mesoState(program(3), logs, 'intermediate', mesoPace(program(3), prof()))).toMatchObject({ absWeek: 2, sessionsInWeek: 1, perWeek: 3 });
    const p = trackDays(prof(), prof({ daysPerWeek: 4 }), NOW);
    expect(mesoState(program(4), logs, 'intermediate', mesoPace(program(4), p))).toMatchObject({ absWeek: 2, sessionsInWeek: 1, perWeek: 4 });
  });
  it('kun olib tashlanganda hafta oldinga sakramaydi, bajarilgani esa yopiladi', () => {
    const p = trackDays(prof(), prof({ daysPerWeek: 2 }), NOW);
    expect(mesoState(program(2), logs, 'intermediate', mesoPace(program(3), p)).absWeek).toBeLessThanOrEqual(2);
    // haftaning 2 ta mashg'uloti bajarilgan, reja 2 kunga tushdi — hafta yakunlandi, keyingi mashg'ulot yangi haftaniki
    const eight = history(4, 3).slice(0, 8);
    const now = mesoState(program(3), eight, 'intermediate', mesoPace(program(3), p));
    expect(now).toMatchObject({ absWeek: 3, sessionsInWeek: 0, perWeek: 2 });
    const next = mesoState(program(3), [...eight, log('n', addDays(NOW, 1))], 'intermediate', mesoPace(program(3), p));
    expect(next).toMatchObject({ absWeek: 3, sessionsInWeek: 1 });
  });
  it('yengil hafta mashg‘ulotlari o‘sha paytdagi reja bilan aniqlanadi', () => {
    const pr = { ...program(3), startDate: isoDate(addDays(startOfWeek(NOW), -35)) };
    const all = history(5, 3);
    const before = [...deloadLogIds(pr, all, 3)];
    expect(before).toEqual(['4-0', '4-1', '4-2']);
    expect([...deloadLogIds(pr, all, mesoPace(pr, trackDays(prof(), prof({ daysPerWeek: 4 }), NOW)))]).toEqual(before);
  });
  it('tarixsiz va murabbiy dasturida — oldingi hisob', () => {
    expect(mesoPace(program(3), prof())).toBe(3);
    expect(mesoPace({ ...program(4), coach: { name: 'a' } } as unknown as Program, trackDays(prof(), prof({ daysPerWeek: 6 }), NOW))).toBe(4);
    for (const n of [0, 1, 5, 6, 7]) {
      const pw = mesoPerWeek(program(3), prof());
      expect(mesoState(program(3), logs.slice(0, n), 'beginner', pw)).toMatchObject({ absWeek: Math.floor(n / 3), sessionsInWeek: n % 3 });
    }
  });
});
