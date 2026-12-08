import { describe, expect, it } from 'vitest';
import { fmtAbout } from '../date';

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
