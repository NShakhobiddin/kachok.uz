import { describe, expect, it } from 'vitest';
import { swipeDir, swipeDone, swipeStuck } from '../swipe';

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
  it('tomoni: o‘ngga — bajarildi, chapga — o‘chirish, qisqa yoki tik harakat — hech biri', () => {
    expect(swipeDir(30, 4)).toBe(1);
    expect(swipeDir(-30, 4)).toBe(-1);
    expect(swipeDir(6, 0)).toBe(0);
    expect(swipeDir(-6, 0)).toBe(0);
    expect(swipeDir(-20, 40)).toBe(0);
    expect(swipeDir(20, -40)).toBe(0);
  });
  it('yagona set: ozgina ergashadi, 44 px dan oshmaydi', () => {
    expect(swipeStuck(-40)).toBeCloseTo(12);
    expect(swipeStuck(-380)).toBe(44);
  });
});
