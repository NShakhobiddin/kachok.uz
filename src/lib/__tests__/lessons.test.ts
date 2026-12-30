import { describe, expect, it } from 'vitest';
import { LESSONS } from '../../data/lessons';
import { lessonsRead, todayLesson } from '../lessons';

describe('bugungi dars', () => {
  const all = LESSONS.map((l) => l.id);
  it('o‘qilmagan birinchisi — tartib bilan', () => {
    expect(todayLesson([]).id).toBe(all[0]);
    expect(todayLesson([all[0], all[2]]).id).toBe(all[1]);
  });
  it('hammasi o‘qilgan — bir kunda bitta, ertaga boshqasi', () => {
    const a = todayLesson(all, new Date(2026, 11, 28, 8));
    expect(todayLesson(all, new Date(2026, 11, 28, 22)).id).toBe(a.id);
    expect(todayLesson(all, new Date(2026, 11, 29, 8)).id).not.toBe(a.id);
  });
  it('ilovada yo‘q eski dars sanalmaydi', () => {
    expect(lessonsRead([all[0], 'eski-dars'])).toBe(1);
    expect(lessonsRead(all)).toBe(LESSONS.length);
  });
});
