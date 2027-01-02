import { describe, expect, it } from 'vitest';
import { EQUIPMENT_PRESETS } from '../../data/catalog';
import { EXERCISE_MAP } from '../../data/exercises';
import { riskOf } from '../../data/safety';
import { defaultPart, nextProfile, painText, placeText, planForever, planNow } from '../../lib/wishPlan';
import { estimateMinutes, hasEquipment } from '../program';
import { allowed, tooHard } from '../rules';
import { parseWish } from '../wish';
import type { Profile, WorkoutDay, WorkoutLog } from '../../types';

const gym: Profile = { name: 'A', sex: 'male', age: 27, heightCm: 178, weightKg: 80, goal: 'muscle', level: 'intermediate', daysPerWeek: 3, sessionMin: 60, trainingDays: [0, 2, 4], equipment: EQUIPMENT_PRESETS[0].items, injuries: [], focus: [], activity: 'light', healthFlags: [] } as unknown as Profile;
const home: Profile = { ...gym, sex: 'female', level: 'beginner', equipment: [], goal: 'fatLoss' };
const now = (s: string, p = gym) => planNow(parseWish(s), p);
const ex = (id: string) => EXERCISE_MAP[id];

describe('AI bilan tuzish: hozir uchun', () => {
  it('yarim soat, katta vazn — 2 ta mashq, 4–8 marta, uzoq dam va vaqtga sig‘adi', () => {
    const r = now('Yarim soatim bor, zaldaman, yuqori tana, katta vazn');
    expect(r.items.map((x) => x.exerciseId)).toEqual(['bench-press', 'db-row']);
    expect(r.items.map((x) => [x.sets, x.repMin, x.repMax, x.restSec])).toEqual([[3, 4, 6, 180], [3, 5, 8, 150]]);
    expect([r.minutes, r.sets]).toEqual([30, 6]);
    expect(r.notes).toHaveLength(1);
  });
  it('har bir mashq shu odamga, joyga va og‘riqqa mos; takror yo‘q; vaqt aytilganidan oshmaydi', () => {
    for (const p of [gym, home, { ...gym, healthFlags: ['0'] }, { ...home, injuries: ['knee' as const] }])
      for (const s of ['15 daqiqa', '30 daqiqa', '45 daqiqa katta vazn', 'uyda jihozsiz 20 daqiqa', 'belim og‘riyapti 40 daqiqa', 'yelkam og‘riyapti, zalda 1 soat og‘ir', 'charchaganman', 'ko‘krak va triseps, 25 daqiqa', 'oyoq va press 35 daqiqa', 'diabetim bor, og‘ir mashq 30 daqiqa']) {
        const w = parseWish(s);
        const r = planNow(w, p);
        const who = { injuries: [...p.injuries, ...w.pain], healthFlags: p.healthFlags };
        expect(r.items.length, s).toBeGreaterThan(0);
        expect(new Set(r.items.map((x) => x.exerciseId)).size).toBe(r.items.length);
        for (const x of r.items) {
          const e = ex(x.exerciseId);
          expect([s, e.id, hasEquipment(e, r.equipment), allowed(e, who), tooHard(e, p.level)]).toEqual([s, e.id, true, true, false]);
        }
        expect(r.minutes, s).toBeLessThanOrEqual((w.minutes ?? 60) + 3);
        expect(r.sets).toBe(r.items.reduce((a, x) => a + x.sets, 0));
      }
  });
  it('katta vazn: boshlovchiga 6–8 marta; kasallikda va og‘irlik bo‘lmasa — odatdagi, sababi aytiladi', () => {
    for (const x of now('zalda katta vazn 30 daqiqa', home).items) expect(x.repMin).toBeGreaterThanOrEqual(6);
    const sick = now('katta vazn 30 daqiqa', { ...gym, healthFlags: ['1'] });
    expect(sick.items.every((x) => x.repMin >= 8 && x.rir >= 3)).toBe(true);
    expect(sick.notes.join()).toMatch(/Sog‘liq/);
    expect(now('uyda jihozsiz katta vazn').notes.join()).toMatch(/og‘irlik kerak/);
    expect(now('bitseps, katta vazn, 20 daqiqa').items.every((x) => x.repMin === 8 && x.repMax === 10)).toBe(true);
    const hard = now('1 soat, zalda katta vazn');
    expect(hard.items.filter((x) => (riskOf(ex(x.exerciseId)) ?? 1) >= 3 && x.repMin < 8).length).toBeLessThanOrEqual(2);
    expect(estimateMinutes(hard.items)).toBe(hard.minutes);
  });
  it('faqat so‘ralgan mushaklar', () => {
    for (const x of now('ko‘krak va triseps 45 daqiqa').items) expect(['chest', 'triceps']).toContain(ex(x.exerciseId).primary[0]);
    for (const x of now('bitseps 20 daqiqa').items) expect(ex(x.exerciseId).primary[0]).toBe('biceps');
    // jihozsiz bitseps mashqi yo'q — bo'sh qaytadi (sahifa joy yoki qismni almashtirishni so'raydi)
    expect(now('bitseps uyda jihozsiz').items).toEqual([]);
  });
  it('yengil — 2 setdan; «Boshqasi» boshqa mashqlar beradi', () => {
    expect(now('charchaganman, 30 daqiqa')).toMatchObject({ light: true });
    expect(now('charchaganman, 30 daqiqa').items.every((x) => x.sets === 2)).toBe(true);
    const a = now('30 daqiqa').items.map((x) => x.exerciseId);
    expect(planNow(parseWish('30 daqiqa'), gym, 'full', 1).items.map((x) => x.exerciseId)).not.toEqual(a);
  });
  it('qism aytilmasa: bugungi rejadagisi, reja bo‘lmasa — kecha ishlamagani', () => {
    const day = (ids: string[]) => ({ exercises: ids.map((exerciseId) => ({ exerciseId })) }) as unknown as WorkoutDay;
    const log = (ids: string[], at: string) => ({ startedAt: at, finishedAt: at, exercises: ids.map((exerciseId) => ({ exerciseId, sets: [] })) }) as unknown as WorkoutLog;
    const t = new Date('2026-12-28T10:00:00Z');
    expect(defaultPart(day(['bench-press', 'db-row']), [], t)).toBe('upper');
    expect(defaultPart(day(['bench-press', 'back-squat']), [], t)).toBe('full');
    expect(defaultPart(null, [log(['back-squat', 'leg-curl'], '2026-12-27T12:00:00Z')], t)).toBe('upper');
    expect(defaultPart(null, [log(['bench-press'], '2026-12-27T12:00:00Z')], t)).toBe('lower');
    expect(defaultPart(null, [log(['bench-press'], '2026-12-20T12:00:00Z')], t)).toBe('full');
  });
  it('joy va og‘riq yozuvi', () => {
    expect([placeText(parseWish('30 daqiqa'), gym), placeText(parseWish('uydaman'), gym), placeText(parseWish('gantel bor'), gym), placeText(parseWish('zaldaman'), home), placeText(parseWish('15 daqiqa'), home)]).toEqual(['Zal', 'Uy, jihozsiz', 'Uy, gantel', 'Zal', 'Uy, jihozsiz']);
    expect([painText([]), painText(['lowerBack']), painText(['lowerBack', 'knee'])]).toEqual(['Og‘riq yo‘q', 'Bel ehtiyot', 'Bel, tizza ehtiyot']);
  });
});

describe('AI bilan tuzish: doim shunday', () => {
  it('aytilgani o‘zgaradi, aytilmagani profildagidek qoladi', () => {
    const n = nextProfile(parseWish('Haftada 4 kun, 45 daqiqadan, belimni ehtiyot qilib'), gym);
    expect(n).toMatchObject({ daysPerWeek: 4, trainingDays: [0, 1, 3, 4], sessionMin: 45, injuries: ['lowerBack'], goal: 'muscle', equipment: gym.equipment, focus: [], weightKg: 80 });
    expect(nextProfile(parseWish('doim shunday'), gym)).toEqual(gym);
    expect(nextProfile(parseWish('seshanba va shanba'), gym)).toMatchObject({ daysPerWeek: 2, trainingDays: [1, 5] });
    expect(nextProfile(parseWish('uyda haftada 3 kun'), gym).equipment).toEqual([]);
    expect(nextProfile(parseWish('kuch, haftada 3 kun'), { ...gym, method: 'hypertrophy' })).toMatchObject({ goal: 'strength', method: 'auto' });
  });
  it('reja haqiqiy dastur tuzuvchidan: kunlar soni, mashqlar mos, daqiqasi aytilganiga yaqin', () => {
    for (const s of ['haftada 2 kun 30 daqiqa', 'haftada 3 kun 45 daqiqadan belim og‘riyapti', 'har kuni 20 daqiqa uyda', 'ozmoqchiman, haftada 5 marta', 'dushanba chorshanba juma, dumba']) {
      for (const p of [gym, home]) {
        const f = planForever(parseWish(s), p);
        expect(f.program.days).toHaveLength(f.next.daysPerWeek);
        expect(f.program.days.map((d) => d.weekday)).toEqual(f.next.trainingDays);
        for (const d of f.program.days) {
          expect(d.exercises.length, s).toBeGreaterThan(0);
          for (const x of d.exercises) expect([s, x.exerciseId, allowed(ex(x.exerciseId), f.next), hasEquipment(ex(x.exerciseId), f.next.equipment)]).toEqual([s, x.exerciseId, true, true]);
        }
        expect(f.min[1], `${s} ${f.min}`).toBeLessThanOrEqual(f.next.sessionMin + 15);
      }
    }
  });
});
