import { describe, expect, it } from 'vitest';
import { swipeDone } from '../swipe';

describe('surib bajarish', () => {
  it('yarmidan o‘tsa — bajarildi', () => {
    expect(swipeDone(180, 340, 900)).toBe(true);
    expect(swipeDone(160, 340, 900)).toBe(false);
  });
  it('tez siltash — qisqa bo‘lsa ham bajarildi', () => {
    expect(swipeDone(90, 340, 100)).toBe(true);
    expect(swipeDone(50, 340, 40)).toBe(false);
  });
  it('chapga yoki joyida — hech narsa', () => {
    expect(swipeDone(0, 340, 100)).toBe(false);
    expect(swipeDone(-120, 340, 100)).toBe(false);
  });
});
