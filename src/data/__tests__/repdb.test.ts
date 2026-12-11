import { describe, expect, it } from 'vitest';
import { EXERCISES } from '../exercises';
import { STRETCHES } from '../stretches';
import { REPDB_IDS, repdbMotion } from '../repdb';

describe('RepDB mashq videolari', () => {
  it('har bir id ilovadagi mashq yoki cho‘zilishga tegishli', () => {
    const ids = new Set([...EXERCISES, ...STRETCHES].map((e) => e.id));
    const stale = [...REPDB_IDS].filter((id) => !ids.has(id));
    expect(stale).toEqual([]);
    expect(REPDB_IDS.size).toBeGreaterThan(100);
  });

  it('media manzili bo‘lmasa — video yo‘q (hozirgi rasmlar qoladi)', () => {
    expect(repdbMotion('bench-press', 'male', '')).toBeNull();
  });

  it('jinsga qarab personaj; videosi yo‘q mashqqa — null', () => {
    expect(repdbMotion('bench-press', 'female', '/m/')).toEqual({ mp4: '/m/v/f/bench-press.mp4', poster: '/m/p/f/bench-press.webp' });
    expect(repdbMotion('bench-press', 'male', '/m/')?.mp4).toBe('/m/v/m/bench-press.mp4');
    expect(repdbMotion('bench-press', undefined, '/m/')?.mp4).toBe('/m/v/m/bench-press.mp4');
    expect(repdbMotion('plank', 'male', '/m/')).toBeNull();
  });
});
