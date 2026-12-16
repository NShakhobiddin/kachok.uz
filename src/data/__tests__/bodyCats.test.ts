import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { AREA_TITLE, AREA_TYPES, BODY_CATS, areaCover, catMuscles, isAreaId, isBodyCat } from '../bodyCats';
import { BODY_GROUP, BODY_GROUPS } from '../bodyGroups';
import { MUSCLES } from '../catalog';
import { EXERCISES } from '../exercises';
import { CATALOG_ON } from '../katalog';
import { areaCounts, areaExercises, catExercises, catGroupExercises, inPlace } from '../../engine/bodyGroups';
import type { MuscleId } from '../../types';

describe('Mashqlar: 6 tana qismi + 2 tur', () => {
  it('8 ta plitka, id lari takrorlanmaydi', () => {
    expect(BODY_CATS).toHaveLength(6);
    expect(Object.keys(AREA_TITLE)).toHaveLength(8);
    expect(AREA_TYPES.map((t) => t.id)).toEqual(['cardio', 'stretch']);
    expect(isAreaId('legs')).toBe(true);
    expect(isAreaId('glutes')).toBe(false);
    expect(isAreaId('toString')).toBe(false);
    expect(isBodyCat('cardio')).toBe(false);
  });

  it('13 mushak guruhining har biri aynan bitta qismda; asosiy mushaklar to‘liq qamraladi', () => {
    const gs = BODY_CATS.flatMap((c) => c.groups);
    expect([...gs].sort()).toEqual(BODY_GROUPS.map((g) => g.id).sort());
    const ms = BODY_CATS.flatMap(catMuscles);
    expect(new Set(ms).size).toBe(ms.length);
    expect([...ms].sort()).toEqual((Object.keys(MUSCLES) as MuscleId[]).sort());
  });

  it('qism mashqlari takrorlanmaydi, kardio kirmaydi, guruhlari birlashmasiga teng', () => {
    for (const c of BODY_CATS) {
      const list = catExercises(c);
      const ids = list.map((e) => e.id);
      expect(new Set(ids).size, c.id).toBe(ids.length);
      expect(list.some((e) => e.pattern === 'cardio'), c.id).toBe(false);
      const union = new Set(c.groups.flatMap((g) => catGroupExercises(BODY_GROUP[g]).map((e) => e.id)));
      expect(new Set(ids), c.id).toEqual(union);
    }
  });

  it('kuch mashqlarining hammasi kamida bitta qismda', () => {
    const inCat = new Set(BODY_CATS.flatMap((c) => catExercises(c).map((e) => e.id)));
    const missing = EXERCISES.filter((e) => e.pattern !== 'cardio' && !inCat.has(e.id)).map((e) => e.id);
    expect(missing).toEqual([]);
  });

  it('sonlar: uyda ≤ zalda, zalda = ro‘yxat uzunligi; uy mashqlari haqiqatan uyda bajariladi', () => {
    const gym = areaCounts('gym');
    const home = areaCounts('home');
    for (const id of Object.keys(AREA_TITLE) as (keyof typeof AREA_TITLE)[]) {
      expect(gym[id], id).toBe(areaExercises(id).length);
      expect(home[id], id).toBeLessThanOrEqual(gym[id]);
      // kardio mashqlari faqat katalogda (videolar bilan yig‘ma) — usiz plitka yashiriladi
      if (id !== 'cardio' || CATALOG_ON) expect(gym[id], id).toBeGreaterThan(0);
      expect(areaExercises(id).filter((e) => inPlace(e, 'home')).length).toBe(home[id]);
    }
    expect(areaExercises('cardio').every((e) => e.pattern === 'cardio')).toBe(true);
  });

  it('muqovalar: har plitka uchun erkak va ayol rasmi bor', () => {
    for (const id of Object.keys(AREA_TITLE) as (keyof typeof AREA_TITLE)[])
      for (const body of ['male', 'female'] as const) expect(fs.existsSync(`public/${areaCover(id, body)}`), `${id} ${body}`).toBe(true);
  });
});
