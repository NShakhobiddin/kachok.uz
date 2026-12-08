import { describe, expect, it } from 'vitest';
import { dotState, nextPlanned } from '../useToday';
import type { WorkoutDay } from '../../types';

const day = (id: string, weekday: number): WorkoutDay => ({ id, title: id, focus: '', weekday, exercises: [], estMin: 45 });
const days = [day('a', 0), day('b', 2), day('c', 4)];

describe('Navbatdagi mashg‘ulot', () => {
  it('bugundan keyingi bajarilmagan kun', () => {
    expect(nextPlanned(days, 1, new Set())?.id).toBe('b');
  });
  it('chorshanba mashg‘uloti seshanba bajarilgan bo‘lsa — keyingisi juma', () => {
    expect(nextPlanned(days, 1, new Set(['b']))?.id).toBe('c');
  });
  it('shu haftada qolmagan bo‘lsa — keyingi haftaning birinchi kuni (ko‘chirishlarsiz jadvaldan)', () => {
    const moved = [day('a', 1), day('b', 2), day('c', 4)];
    expect(nextPlanned(moved, 4, new Set(['a', 'b', 'c']), days)).toMatchObject({ id: 'a', weekday: 0 });
  });
});

describe('Hafta nuqtalari', () => {
  const base = { days, today: 1, beforeStart: () => false };
  it('bitta mashg‘ulot ikki kunda ✓ bo‘lmaydi: chorshanba kuni seshanba bajarilgan', () => {
    const t = { ...base, doneDays: new Set([1]), doneAt: new Map([['b', 1]]) };
    expect(dotState(t, 1)).toBe('done');
    expect(dotState(t, 2)).toBe('rest');
    expect(dotState(t, 4)).toBe('planned');
  });
  it('o‘z kunida bajarilgan reja kuni — ✓', () => {
    const t = { ...base, doneDays: new Set([0]), doneAt: new Map([['a', 0]]) };
    expect(dotState(t, 0)).toBe('done');
  });
  it('ro‘yxatdan o‘tishdan oldingi kun «o‘tkazib yuborilgan» emas', () => {
    const t = { ...base, doneDays: new Set<number>(), doneAt: new Map(), beforeStart: (w: number) => w < 1 };
    expect(dotState(t, 0)).toBe('rest');
    const t2 = { ...t, beforeStart: () => false };
    expect(dotState(t2, 0)).toBe('missed');
  });
  it('reja kunidagi erkin mashg‘ulot reja kunini bajarilgan qilmaydi', () => {
    const t = { ...base, today: 3, doneDays: new Set([2]), doneAt: new Map() };
    expect(dotState(t, 2)).toBe('missed');
  });
});
