import { describe, expect, it } from 'vitest';
import { EXERCISES, EXERCISE_MAP, STRETCHES } from '../../data/exercises';
import { ROUTINES, ROUTINE_MAP, isHomeExercise, itemRest, routineExercises, routineMinutes, stretchSteps, type Routine } from '../../data/routines';
import { safetyFor } from '../../data/safety';
import { generateProgram } from '../program';
import type { Profile } from '../../types';

const base: Profile = {
  name: 'T',
  sex: 'female',
  age: 28,
  heightCm: 165,
  weightKg: 60,
  goal: 'recomp',
  level: 'beginner',
  daysPerWeek: 3,
  sessionMin: 45,
  trainingDays: [0, 2, 4],
  equipment: [],
  injuries: [],
  focus: [],
  activity: 'light',
  healthFlags: [],
  dietPrefs: { noPork: false, lactoseFree: false, vegetarian: false },
  createdAt: '2026-01-01',
};

describe('Cho‘zilishlar', () => {
  it('har biri to‘liq: vaqt, animatsiya, texnika; kuch mashqlari ro‘yxatiga kirmaydi', () => {
    const strength = new Set(EXERCISES.map((e) => e.id));
    const ids = new Set<string>();
    expect(STRETCHES.length).toBeGreaterThanOrEqual(12);
    for (const s of STRETCHES) {
      expect(ids.has(s.id), s.id).toBe(false);
      ids.add(s.id);
      expect(strength.has(s.id), s.id).toBe(false);
      expect(s.kind, s.id).toBe('stretch');
      expect(s.pattern, s.id).toBe('mobility');
      expect(s.timed, s.id).toBe(true);
      expect(s.hold, s.id).toBeGreaterThanOrEqual(15);
      expect(s.anim?.frames.length ?? 0, s.id).toBeGreaterThan(1);
      expect(s.steps.length && s.mistakes.length && s.benefits.length && s.primary.length, s.id).toBeTruthy();
    }
  });

  it('dastur generatori cho‘zilish va qo‘lda tanlanadigan mashqlarni qo‘ymaydi', () => {
    for (const equipment of [[], ['dumbbells', 'bands', 'miniBand', 'fitball'], EXERCISES.flatMap((e) => e.equipment)] as Profile['equipment'][]) {
      const prog = generateProgram({ ...base, equipment });
      for (const d of prog.days)
        for (const pe of d.exercises) {
          const ex = EXERCISE_MAP[pe.exerciseId];
          expect(ex?.kind, pe.exerciseId).toBeUndefined();
          expect(ex?.pattern, pe.exerciseId).not.toBe('adduction');
        }
    }
  });
});

describe('Tayyor mashg‘ulotlar', () => {
  it('bitta to‘plamda bir mashq ikki marta uchramaydi', () => {
    for (const r of ROUTINES) expect(new Set(r.items.map((i) => i.id)).size, r.id).toBe(r.items.length);
  });

  it('har bir mashq mavjud va bo‘limiga mos', () => {
    const ids = new Set<string>();
    for (const r of ROUTINES) {
      expect(ids.has(r.id), r.id).toBe(false);
      ids.add(r.id);
      expect(routineExercises(r).length, r.id).toBe(r.items.length);
      for (const { ex } of routineExercises(r)) {
        if (r.kind === 'stretch') expect(ex.kind, `${r.id}: ${ex.id}`).toBe('stretch');
        else {
          expect(ex.kind, `${r.id}: ${ex.id}`).toBeUndefined();
          // zaldan tashqari to'plam faqat uy jihozlari yoki shu to'plamda ko'rsatilgan jihoz bilan (zal to'plami — zalga qarab moslanadi)
          if (r.kind !== 'gym') expect(isHomeExercise(ex) || ex.equipment.every((e) => r.needs.includes(e)), `${r.id}: ${ex.id}`).toBe(true);
        }
      }
      for (const item of r.items) if (item.reps) expect(item.reps[0], r.id).toBeLessThanOrEqual(item.reps[1]);
    }
  });

  it('davomiylik real: har tur o‘z chegarasida; tezkor — 15 daqiqagacha', () => {
    const LIMIT: Record<Routine['kind'], [number, number]> = { stretch: [5, 20], gym: [20, 60], home: [15, 40], express: [8, 15], cardio: [8, 35], health: [10, 40] };
    for (const r of ROUTINES) {
      const m = routineMinutes(r);
      expect(m, r.id).toBeGreaterThanOrEqual(LIMIT[r.kind][0]);
      expect(m, r.id).toBeLessThanOrEqual(LIMIT[r.kind][1]);
    }
  });

  it('nomida daqiqa yozilgan to‘plamning hisoblangan vaqti shunga mos (±2 daqiqa)', () => {
    const named = ROUTINES.flatMap((r) => {
      const m = /(\d+) daqiqa/.exec(r.title);
      return m ? [{ r, min: Number(m[1]) }] : [];
    });
    expect(named.length).toBeGreaterThan(0);
    for (const { r, min } of named) expect(Math.abs(routineMinutes(r) - min), r.id).toBeLessThanOrEqual(2);
  });

  it('har to‘plamda: daraja, tavsif; yangi to‘plamlarda — asos (manba); dam 10–240 soniya', () => {
    for (const r of ROUTINES) {
      expect([1, 2, 3], r.id).toContain(r.level);
      expect(r.about.length, r.id).toBeGreaterThan(30);
      expect(r.title.length, r.id).toBeLessThanOrEqual(56);
      if (r.kind === 'gym' || r.kind === 'express' || r.kind === 'cardio') expect(r.basis?.length ?? 0, r.id).toBeGreaterThan(15);
      if (r.kind !== 'stretch')
        for (const item of r.items) {
          expect(itemRest(r, item), `${r.id}: ${item.id}`).toBeGreaterThanOrEqual(10);
          expect(itemRest(r, item), `${r.id}: ${item.id}`).toBeLessThanOrEqual(240);
          expect(item.sets ?? 3, `${r.id}: ${item.id}`).toBeGreaterThanOrEqual(1);
          expect(item.sets ?? 3, `${r.id}: ${item.id}`).toBeLessThanOrEqual(12);
        }
    }
  });

  it('zal to‘plami jihoz talab qilmaydi (moslanadi); 5×5 — chiziqli sxema, faqat erkin vaznli murakkab mashqlarda', () => {
    for (const r of ROUTINES.filter((x) => x.kind === 'gym')) expect(r.needs, r.id).toEqual([]);
    const linear = ROUTINES.flatMap((r) => routineExercises(r).filter(({ item }) => item.scheme === 'linear').map(({ ex }) => ({ r, ex })));
    expect(linear.length).toBeGreaterThanOrEqual(6);
    for (const { r, ex } of linear) {
      expect(r.id.startsWith('gym-5x5'), r.id).toBe(true);
      expect(ex.mechanics, ex.id).toBe('compound');
      expect(ex.timed, ex.id).toBeFalsy();
    }
  });

  it('sog‘liq to‘plamlari: manba, kimga, ehtiyot, to‘xtash belgilari, xavfsiz mashqlar', () => {
    const health = ROUTINES.filter((r) => r.kind === 'health');
    expect(health.length).toBeGreaterThanOrEqual(5);
    for (const r of health) {
      const h = r.health!;
      expect(h, r.id).toBeTruthy();
      expect(h.source.length, r.id).toBeGreaterThan(20);
      expect(h.who.length && h.caution.length && h.stop.length, r.id).toBeTruthy();
      expect(h.freq.length, r.id).toBeGreaterThan(20);
      if (h.stretch) expect(ROUTINE_MAP[h.stretch]?.kind, r.id).toBe('stretch');
      // yuqori xavfli (og'ir shtanga) mashqlar sog'liq to'plamiga kirmaydi
      for (const { ex } of routineExercises(r)) expect(safetyFor(ex.id)?.risk ?? 1, `${r.id}: ${ex.id}`).toBeLessThan(3);
    }
    // homiladorlikda chalqancha yotib bajariladigan va qorinni bukuvchi mashqlar yo'q
    const preg = ROUTINE_MAP['health-pregnancy'];
    for (const id of ['glute-bridge', 'crunch', 'dead-bug', 'reverse-crunch', 'bicycle-crunch', 'plank']) expect(preg.items.map((i) => i.id)).not.toContain(id);
    // bel to'plamida belni bukuvchi press yo'q
    for (const id of ['crunch', 'bicycle-crunch', 'reverse-crunch', 'superman']) expect(ROUTINE_MAP['health-back'].items.map((i) => i.id)).not.toContain(id);
  });

  it('bir tomonlama cho‘zilish ikki qadam bo‘ladi (o‘ng, chap)', () => {
    const r = ROUTINES.find((x) => x.kind === 'stretch' && routineExercises(x).some(({ ex }) => ex.perSide))!;
    const steps = stretchSteps(r);
    const i = steps.findIndex((s) => s.side === 'o‘ng');
    expect(steps[i + 1].side).toBe('chap');
    expect(steps[i + 1].ex.id).toBe(steps[i].ex.id);
  });
});
