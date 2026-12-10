import { describe, expect, it } from 'vitest';
import { mergeMeta } from '../sync';

// Suv/cho'zilish — hisoblagich: ikki qurilmadagi (yoki bot + ilova) qo'shilgan miqdorlar yo'qolmasligi kerak
describe('mergeMeta: hisoblagichlar', () => {
  const d = '2026-12-10';
  it('ikkala tomonda bir xil +250 — jamlanadi (1000, 750 emas)', () => {
    const out = mergeMeta({ water: { [d]: 750 } }, { water: { [d]: 750 } }, { water: { [d]: 500 } }, false);
    expect(out.water).toEqual({ [d]: 1000 });
  });
  it('ikkala qurilma kunning birinchi stakanini qo‘shdi — 500', () => {
    const out = mergeMeta({ water: { [d]: 250 } }, { water: { [d]: 250 } }, { water: {} }, false);
    expect(out.water).toEqual({ [d]: 500 });
  });
  it('faqat bir tomonda o‘zgargan — o‘sha qoladi', () => {
    expect(mergeMeta({ water: { [d]: 500 } }, { water: { [d]: 750 } }, { water: { [d]: 500 } }, false).water).toEqual({ [d]: 750 });
    expect(mergeMeta({ water: { [d]: 750 } }, { water: { [d]: 500 } }, { water: { [d]: 500 } }, false).water).toEqual({ [d]: 750 });
  });
  it('olib tashlash ham hisobga olinadi', () => {
    // qurilmada bitta stakan olib tashlandi, serverda o'zgarmagan
    expect(mergeMeta({ water: { [d]: 750 } }, { water: { [d]: 500 } }, { water: { [d]: 750 } }, false).water).toEqual({ [d]: 500 });
  });
  it('takror birlashtirish (asos yangilangach) ikki marta qo‘shmaydi', () => {
    const first = mergeMeta({ water: { [d]: 750 } }, { water: { [d]: 750 } }, { water: { [d]: 500 } }, false);
    // asos endi serverdagi 750; qurilmada 1000 — qayta birlashtirish 1000 ni o'zgartirmaydi
    expect(mergeMeta({ water: { [d]: 750 } }, first as Record<string, unknown>, { water: { [d]: 750 } }, false).water).toEqual({ [d]: 1000 });
  });
  it('asos yo‘q — kattasi (jamlanmaydi)', () => {
    expect(mergeMeta({ water: { [d]: 500 } }, { water: { [d]: 250 } }, undefined, false).water).toEqual({ [d]: 500 });
  });
});
