import { describe, expect, it } from 'vitest';
import { BODYMAP2D } from '../../data/bodymap2d';
import { MAP_H, VIEW_W } from '../BodyMap2DLazy';

describe('BodyMap2DLazy o‘lchamlari', () => {
  it('xarita ma’lumotiga mos (yuklanguncha joy sakramasin)', () => {
    expect(BODYMAP2D.h).toBe(MAP_H);
    expect(BODYMAP2D.half.front[1]).toBe(VIEW_W);
    expect(BODYMAP2D.half.back[1]).toBe(VIEW_W);
  });
});
