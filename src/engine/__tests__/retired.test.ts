import { describe, expect, it } from 'vitest';
import { EXERCISE_MAP, EXERCISES, LIB_STRETCHES } from '../../data/exercises';
import { CATALOG_ON } from '../../data/katalog';
import { RETIRED, isRetired, retiredTo } from '../../data/retired';
import { ROUTINES } from '../../data/routines';
import { retireInState, sanitizeProgram } from '../../store/sanitize';
import type { Program } from '../../types';

const pe = (exerciseId: string, repMin = 30, repMax = 45) => ({ exerciseId, sets: 2, repMin, repMax, rir: 2, restSec: 60 });
const state = () => ({
  program: { id: 'p', name: 'D', split: '', splitWhy: '', createdAt: '2026-01-01', mesoWeeks: 5, startDate: '2026-01-01', days: [{ id: 'd', weekday: 0, title: 'A', focus: '', estMin: 40, exercises: [pe('plank'), pe('wall-sit'), pe('bw-squat', 10, 15), pe('band-row', 12, 15)] }] } as unknown as Program,
});

describe('eski rasmli mashqlar (izoh 6)', () => {
  it('har bir almashtirish mavjud mashqqa olib boradi, eskisi tarix uchun EXERCISE_MAP da qoladi', () => {
    for (const [from, to] of Object.entries(RETIRED)) {
      expect(EXERCISE_MAP[from]).toBeDefined();
      if (to) expect(EXERCISE_MAP[to]).toBeDefined();
      expect(EXERCISE_MAP[retiredTo(from)]).toBeDefined();
      // cho'zilish o'rniga cho'zilish (cho'zilish to'plamida boshqa turdagi mashq bo'lmaydi)
      if (to && EXERCISE_MAP[from].kind === 'stretch') expect(EXERCISE_MAP[to].kind, from).toBe('stretch');
    }
  });

  it.runIf(CATALOG_ON)('kutubxona va dastur ro‘yxatlarida eski mashq yo‘q', () => {
    const all = [...EXERCISES, ...LIB_STRETCHES].map((e) => e.id);
    for (const id of Object.keys(RETIRED)) expect(all).not.toContain(id);
  });

  it.runIf(CATALOG_ON)('tayyor to‘plamlarda eski mashq yo‘q (tibbiy to‘plamlar, tizza va tiklanish uchun cho‘zilish — tibbiy sababga ko‘ra tanlangan mashq bilan)', () => {
    for (const r of ROUTINES.filter((x) => x.kind !== 'health' && !['stretch-knee', 'stretch-recovery'].includes(x.id))) for (const it of r.items) expect(Object.keys(RETIRED)).not.toContain(it.id);
    for (const r of ROUTINES) {
      expect(r.items.map((i) => i.id)).not.toContain('band-row');
      expect(new Set(r.items.map((i) => i.id)).size, r.id).toBe(r.items.length);
    }
  });

  it.runIf(CATALOG_ON)('saqlangan dastur: eski mashq yangisiga, vaqtli → takrorli bo‘lsa takror oralig‘i yangi mashqdan; kunda bor bo‘lsa takrorlanmaydi', () => {
    const s = state();
    retireInState(s);
    const ex = s.program!.days[0].exercises;
    expect(ex.map((x) => x.exerciseId)).toEqual(['plank-knee-tuck', 'bw-squat', 'banded-standing-row']);
    expect([ex[0].repMin, ex[0].repMax]).toEqual(EXERCISE_MAP['plank-knee-tuck'].repRange);
    expect([ex[2].repMin, ex[2].repMax]).toEqual([12, 15]);
    // zaxira fayli yoki bulutdan kelgan dastur ham
    const p = sanitizeProgram({ ...s.program, days: [{ id: 'd', weekday: 1, exercises: [pe('side-plank')] }] });
    expect(p!.days[0].exercises[0].exerciseId).toBe('side-plank-leg-lift');
  });

  it.runIf(!CATALOG_ON)('yangi rasmlarsiz yig‘mada hech narsa almashmaydi', () => {
    for (const id of Object.keys(RETIRED)) {
      expect(isRetired(id)).toBe(false);
      expect(retiredTo(id)).toBe(id);
    }
    const s = state();
    retireInState(s);
    expect(s.program!.days[0].exercises.map((x) => x.exerciseId)).toEqual(['plank', 'wall-sit', 'bw-squat', 'band-row']);
    expect(ROUTINES.some((r) => r.items.some((i) => i.id === 'plank'))).toBe(true);
  });
});
