import { describe, expect, it } from 'vitest';
import { BODYMAP2D } from '../../data/bodymap2d';
import { MAP_SIZE } from '../BodyMap2DLazy';

describe('BodyMap2DLazy o‘lchamlari', () => {
  it('xarita ma’lumotiga mos (yuklanguncha joy sakramasin) — ikkala tana', () => {
    for (const body of ['male', 'female'] as const) {
      expect(BODYMAP2D[body].h, body).toBe(MAP_SIZE[body].h);
      expect(BODYMAP2D[body].half.front[1], body).toBe(MAP_SIZE[body].viewW);
      expect(BODYMAP2D[body].half.back[1], body).toBe(MAP_SIZE[body].viewW);
    }
  });
});
