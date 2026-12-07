import { describe, expect, it } from 'vitest';
import { ACTIVATION } from '../../data/activation';
import { ILLUSTRATIONS } from '../../data/illustrations';
import { MUSCLE_PICKER, pickerGroup } from '../BodyMap2D';
import { PICKER_START, topForMuscle } from '../MusclePicker';

describe('«Mushakka bosing»', () => {
  it('boshlang‘ich tanlov — ko‘krakning o‘rta qismi', () => {
    expect(PICKER_START).toBe('pecMid');
    expect(pickerGroup(PICKER_START)?.title).toBe('Ko‘krak');
  });

  it('har mushak uchun 2 tagacha mashq: rasmi bor, EMG bo‘yicha kamayish tartibida', () => {
    for (const { parts } of MUSCLE_PICKER)
      for (const [m] of parts) {
        const top = topForMuscle(m);
        expect(top.length, m).toBeLessThanOrEqual(2);
        for (const e of top) expect(ILLUSTRATIONS[e.id], `${m} ${e.id}`).toBeDefined();
        const v = top.map((e) => ACTIVATION[e.id].muscles[m]!.mvic);
        expect([...v].sort((a, b) => b - a), m).toEqual(v);
      }
  });

  it('ko‘krak, triseps va son oldida ikkitadan mashq bor', () => {
    for (const m of ['pecMid', 'tricepsLong', 'rectusFemoris'] as const) expect(topForMuscle(m).length, m).toBe(2);
  });
});
