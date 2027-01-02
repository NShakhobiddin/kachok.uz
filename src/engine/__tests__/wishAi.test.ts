// AI tushungani bilan qoidalar tushungani birlashganda: og'riq va xavfli belgi yo'qolmaydi, AI aytmagani qoidalardan
import { describe, expect, it } from 'vitest';
import { parseWish } from '../wish';
import { mergeWish, needsAi, readAiWish } from '../wishAi';

const ai = (x: object) => readAiWish({ forever: false, parts: [], pain: [], ...x });

describe('mergeWish', () => {
  it('og‘riq, kasallik va xavfli belgi ikkalasidan ham olinadi', () => {
    const r = mergeWish(parseWish('belim og‘riyapti, yarim soat'), ai({ minutes: 30, pain: ['knee'] }));
    expect(r.pain).toEqual(['lowerBack', 'knee']);
    expect(mergeWish(parseWish('ko‘kragim og‘riyapti'), ai({ minutes: 30 })).alarm).toBe('now');
    expect(mergeWish(parseWish('yarim soat'), ai({ alarm: 'doctor' })).alarm).toBe('doctor');
    expect(mergeWish(parseWish('qandli diabetim bor'), ai({ minutes: 30 })).care).toBe(true);
  });
  it('AI aytgani ustun, aytmagani qoidalardan; javob yo‘q — qoidalar', () => {
    const w = parseWish('yarim soat, zalda, oyoq');
    expect(mergeWish(w, null)).toBe(w);
    const r = mergeWish(w, ai({ parts: ['back'] }));
    expect(r).toMatchObject({ minutes: 30, place: 'gym', parts: ['back'] });
  });
  it('joy va jihoz birga ko‘chadi', () => {
    const home = parseWish('uydaman, gantel bor');
    expect(mergeWish(home, ai({ place: 'gym' }))).toMatchObject({ place: 'gym', gear: undefined });
    expect(mergeWish(home, ai({ minutes: 20 }))).toMatchObject({ place: 'home', gear: ['dumbbells'] });
    expect(ai({ gear: [] })).toMatchObject({ place: 'home', gear: [] });
    expect(ai({ place: 'gym', gear: ['barbell'] })!.gear).toBeUndefined();
  });
});

describe('readAiWish', () => {
  it('bo‘sh va buzuq javob — null, begona qiymatlar tushib qoladi', () => {
    for (const x of [null, undefined, 5, 'x', {}, { forever: false, parts: ['legs'], pain: 'bel' }]) expect(readAiWish(x)).toBeNull();
    expect(readAiWish({ minutes: 1e9, place: 'moon', days: 40, parts: ['back'] })).toMatchObject({ parts: ['back'], minutes: undefined, place: undefined, days: undefined });
  });
});

describe('needsAi', () => {
  it('qoidalar tushungan qisqa gapda va xavfli belgida AI kutilmaydi', () => {
    const need = (t: string) => needsAi(parseWish(t), t);
    for (const t of ['yarim soatim bor, zaldaman, katta vazn', '15 daqiqam bor', 'uydaman, jihoz yo‘q', 'belim og‘riyapti', 'ko‘kragim og‘riyapti, nafasim siqilyapti, nima qilay endi']) expect(need(t), t).toBe(false);
    for (const t of ['zo‘r bir narsa kerak', 'kecha futbol o‘ynadim, bugun boshqacha narsa qilsam zalda']) expect(need(t), t).toBe(true);
  });
});
