import { describe, expect, it } from 'vitest';
import { isPacked, pack, readStored, unpack } from '../packStorage';

describe('packStorage', () => {
  it('siqilgan holat aslicha ochiladi va ancha kichik bo‘ladi', () => {
    const state = JSON.stringify({ state: { logs: Array.from({ length: 400 }, (_, i) => ({ id: `w${i}`, title: 'Kuch A — o‘tirib-turish', sets: [{ kg: 60, reps: 8, done: true }] })) }, version: 3 });
    const p = pack(state);
    expect(isPacked(p)).toBe(true);
    expect(unpack(p)).toBe(state);
    expect(readStored(p)).toBe(state);
    expect(p.length).toBeLessThan(state.length / 4);
  });
  it('oddiy JSON o‘zgarmaydi, buzuq siqilgan qiymat — null', () => {
    expect(readStored('{"a":1}')).toBe('{"a":1}');
    expect(readStored(null)).toBe(null);
    expect(readStored('\u0001z1:@@@')).toBe(null);
  });
});
