import { describe, expect, it } from 'vitest';
import { datesOn, fmtAbout, isoDate } from '../date';

describe('fmtAbout', () => {
  it('soatdan kam — 5 daqiqaga yaxlitlanadi', () => {
    expect(fmtAbout(3)).toBe('5 daqiqa');
    expect(fmtAbout(22)).toBe('20 daqiqa');
    expect(fmtAbout(43)).toBe('45 daqiqa');
    expect(fmtAbout(57)).toBe('55 daqiqa');
  });
  it('soat va undan ko‘p — yarim soatga yaxlitlanadi', () => {
    expect(fmtAbout(58)).toBe('1 soat');
    expect(fmtAbout(62)).toBe('1 soat');
    expect(fmtAbout(80)).toBe('1,5 soat');
    expect(fmtAbout(118)).toBe('2 soat');
  });
});

describe('datesOn', () => {
  // 2027-01-04 — dushanba
  const mon = new Date(2027, 0, 4, 21, 30);
  it('bugun reja kuni bo‘lsa, birinchisi — bugun', () => {
    expect(datesOn([0, 2, 4], 4, mon).map((d) => isoDate(d))).toEqual(['2027-01-04', '2027-01-06', '2027-01-08', '2027-01-11']);
  });
  it('bugun dam olish kuni bo‘lsa, eng yaqin reja kunidan; oy almashsa ham to‘g‘ri', () => {
    expect(datesOn([5], 5, mon).map((d) => isoDate(d))).toEqual(['2027-01-09', '2027-01-16', '2027-01-23', '2027-01-30', '2027-02-06']);
  });
  it('haftasiga 2 tadan 6 tagacha kunda ham 12 ta sana chiqadi, kun tanlanmasa bo‘sh', () => {
    for (let k = 2; k <= 6; k++) expect(datesOn([...Array(k).keys()], 12, mon)).toHaveLength(12);
    expect(datesOn([], 12, mon)).toEqual([]);
  });
});
