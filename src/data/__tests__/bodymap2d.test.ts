import { describe, expect, it } from 'vitest';
import { BODYMAP2D } from '../bodymap2d';
import { M3_INFO, type M3 } from '../muscles3d';
import { MUSCLE_PICKER } from '../../components/BodyMap2D';

describe('2D tana xaritasi', () => {
  const all = new Set([...Object.keys(BODYMAP2D.paths.front), ...Object.keys(BODYMAP2D.paths.back)]);

  it('rombsimondan boshqa hamma mushak xaritada bor (rombsimon trapetsiya ostida, ko‘rinmaydi)', () => {
    const missing = (Object.keys(M3_INFO) as M3[]).filter((k) => !all.has(k));
    expect(missing).toEqual(['rhomboids']);
  });

  it('xaritada faqat ma’lum mushaklar', () => {
    for (const k of all) expect(M3_INFO[k as M3], k).toBeDefined();
  });

  it('har chegara yopiq va o‘z yarmida turadi', () => {
    for (const v of ['front', 'back'] as const) {
      const [x0, w] = BODYMAP2D.half[v];
      for (const [k, d] of Object.entries(BODYMAP2D.paths[v])) {
        expect(d!.startsWith('M'), k).toBe(true);
        expect(d!.endsWith('Z'), k).toBe(true);
        const xs = [...d!.matchAll(/([-\d.]+) ([-\d.]+)/g)].map((m) => Number(m[1]));
        expect(Math.min(...xs), `${v} ${k}`).toBeGreaterThanOrEqual(x0 - 2);
        expect(Math.max(...xs), `${v} ${k}`).toBeLessThanOrEqual(x0 + w + 2);
      }
    }
  });

  it('«Mushakka bosing» ro‘yxati xaritadagi 36 mushakni bir martadan qamraydi', () => {
    const ids = MUSCLE_PICKER.flatMap((g) => g.parts.map(([k]) => k));
    expect(new Set(ids).size).toBe(ids.length);
    expect([...ids].sort()).toEqual([...all].sort());
  });
});
