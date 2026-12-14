import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BODYMAP2D } from '../bodymap2d';
import { M3_INFO, type M3 } from '../muscles3d';
import { MUSCLE_PICKER } from '../../components/BodyMap2D';

describe.each(['male', 'female'] as const)('2D tana xaritasi: %s', (body) => {
  const map = BODYMAP2D[body];
  const all = new Set([...Object.keys(map.paths.front), ...Object.keys(map.paths.back)]);

  it('rasm va kichik nusxasi bor', () => {
    expect(existsSync(resolve(__dirname, '../../../public', map.img)), map.img).toBe(true);
    expect(existsSync(resolve(__dirname, '../../../public', map.img.replace('.webp', '-s.webp'))), 'kichik').toBe(true);
  });

  it('rombsimondan boshqa hamma mushak xaritada bor (rombsimon trapetsiya ostida, ko‘rinmaydi)', () => {
    const missing = (Object.keys(M3_INFO) as M3[]).filter((k) => !all.has(k));
    expect(missing).toEqual(['rhomboids']);
  });

  it('xaritada faqat ma’lum mushaklar', () => {
    for (const k of all) expect(M3_INFO[k as M3], k).toBeDefined();
  });

  it('har chegara yopiq, faqat mutlaq M/C/Z va o‘z yarmida turadi', () => {
    for (const v of ['front', 'back'] as const) {
      const [x0, w] = map.half[v];
      expect(x0 + w).toBeLessThanOrEqual(map.w);
      for (const [k, d] of Object.entries(map.paths[v])) {
        expect(d!.startsWith('M'), k).toBe(true);
        expect(d!.endsWith('Z'), k).toBe(true);
        expect(d!.replace(/[MCZ]/g, ''), k).not.toMatch(/[A-Za-z]/);
        const xs = [...d!.matchAll(/([-\d.]+) ([-\d.]+)/g)].map((m) => Number(m[1]));
        const ys = [...d!.matchAll(/([-\d.]+) ([-\d.]+)/g)].map((m) => Number(m[2]));
        expect(Math.min(...xs), `${v} ${k}`).toBeGreaterThanOrEqual(x0 - 2);
        expect(Math.max(...xs), `${v} ${k}`).toBeLessThanOrEqual(x0 + w + 2);
        expect(Math.max(...ys), `${v} ${k}`).toBeLessThanOrEqual(map.h);
      }
    }
  });

  it('«Mushakka bosing» ro‘yxati xaritadagi 36 mushakni bir martadan qamraydi', () => {
    const ids = MUSCLE_PICKER.flatMap((g) => g.parts.map(([k]) => k));
    expect(new Set(ids).size).toBe(ids.length);
    expect([...ids].sort()).toEqual([...all].sort());
  });
});

it('ikkala tanada bir xil mushaklar, bir xil ko‘rinishda', () => {
  for (const v of ['front', 'back'] as const) expect(Object.keys(BODYMAP2D.female.paths[v]).sort()).toEqual(Object.keys(BODYMAP2D.male.paths[v]).sort());
});
