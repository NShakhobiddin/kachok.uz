import { describe, expect, it } from 'vitest';
import { isLowEnd } from '../perfMode';

const nav = (userAgent: string, extra: Record<string, unknown> = {}) => ({ userAgent, hardwareConcurrency: 8, ...extra }) as unknown as Navigator;
const TG = (cls: string) => `Mozilla/5.0 (Linux; Android 13; SM-A135F) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36 Telegram-Android/11.2.3 (Samsung SM-A135F; Android 13; SDK 33; ${cls})`;

describe('Kuchsiz qurilma (oyna effekti o‘chadi)', () => {
  it('iPhone — hech qachon', () => {
    expect(isLowEnd(nav('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15', { hardwareConcurrency: 4 }))).toBe(false);
  });
  it('Telegram sinfi: LOW — ha, HIGH — yo‘q (xotira kam bo‘lsa ham)', () => {
    expect(isLowEnd(nav(TG('LOW')))).toBe(true);
    expect(isLowEnd(nav(TG('HIGH'), { deviceMemory: 2, hardwareConcurrency: 4 }))).toBe(false);
    expect(isLowEnd(nav(TG('AVERAGE'), { deviceMemory: 4 }))).toBe(true);
    expect(isLowEnd(nav(TG('AVERAGE'), { deviceMemory: 8 }))).toBe(false);
  });
  it('oddiy Android: kam xotira yoki 4 yadro — ha', () => {
    const ua = 'Mozilla/5.0 (Linux; Android 11; Redmi 9A) AppleWebKit/537.36 Chrome/119 Mobile Safari/537.36';
    expect(isLowEnd(nav(ua, { deviceMemory: 2 }))).toBe(true);
    expect(isLowEnd(nav(ua, { hardwareConcurrency: 4 }))).toBe(true);
    expect(isLowEnd(nav(ua, { deviceMemory: 8 }))).toBe(false);
  });
  it('trafikni tejash rejimi — ha', () => {
    expect(isLowEnd(nav('Mozilla/5.0 (Windows NT 10.0)', { connection: { saveData: true } }))).toBe(true);
  });
});
