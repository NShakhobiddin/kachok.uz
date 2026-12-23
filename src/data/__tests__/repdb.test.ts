import { describe, expect, it } from 'vitest';
import { EXERCISE_MAP, EXERCISES } from '../exercises';
import { STRETCHES } from '../stretches';
import { MEDIA_OF, REPDB_IDS, repdbMotion, STILL_OF } from '../repdb';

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

  it('«Boldir ko‘tarish» — pol varianti videosi (trenajyor emas), har ikki jins uchun', () => {
    expect(repdbMotion('calf-raise', 'male', '/m/')).toEqual({ mp4: '/m/v/m/bodyweight-calf-raise.mp4', poster: '/m/p/m/bodyweight-calf-raise.webp' });
    expect(repdbMotion('calf-raise', 'female', '/m/')?.mp4).toBe('/m/v/f/bodyweight-calf-raise.mp4');
    // video olinadigan mashq ham, o'zi ham ilovada bor
    for (const [id, to] of Object.entries(MEDIA_OF)) {
      expect(EXERCISE_MAP[id], id).toBeDefined();
      expect(EXERCISE_MAP[to], to).toBeDefined();
      expect(EXERCISE_MAP[to].pattern).toBe(EXERCISE_MAP[id].pattern);
      expect(EXERCISE_MAP[to].equipment).toEqual(EXERCISE_MAP[id].equipment);
    }
  });

  it('qotib turiladigan mashq — video emas, o‘sha holatdan boshlanadigan mashqning birinchi kadri', () => {
    expect(repdbMotion('side-plank', 'male', '/m/')).toEqual({ poster: '/m/p/m/side-plank-leg-lift.webp' });
    expect(repdbMotion('side-plank', 'female', '/m/')).toEqual({ poster: '/m/p/f/side-plank-leg-lift.webp' });
    expect(repdbMotion('side-plank', 'male', '')).toBeNull();
    for (const [id, to] of Object.entries(STILL_OF)) {
      expect(EXERCISE_MAP[id]?.timed, id).toBe(true);
      expect(EXERCISE_MAP[to]?.pattern, to).toBe(EXERCISE_MAP[id].pattern);
      expect(repdbMotion(to, 'male', '/m/')?.mp4, to).toBeDefined();
    }
  });
});
