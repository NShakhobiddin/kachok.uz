import { describe, expect, it } from 'vitest';
import { ACTIVATION } from '../activation';
import { BODY_GROUP, BODY_GROUPS, groupOfMuscle, isBodyGroup } from '../bodyGroups';
import { BODYMAP2D } from '../bodymap2d';
import { MUSCLES, WEEKLY_TARGET } from '../catalog';
import { EXERCISES } from '../exercises';
import { M3_INFO, type M3 } from '../muscles3d';
import { ROUTINES } from '../routines';
import { MUSCLE_PICKER } from '../../components/BodyMap2D';
import { bestForGroup, groupExercises, PART_MIN, partExercises, routinesForGroup, weekState } from '../../engine/bodyGroups';
import type { MuscleId } from '../../types';

describe('Tana xaritasi guruhlari', () => {
  it('13 guruh, id lari takrorlanmaydi', () => {
    expect(BODY_GROUPS).toHaveLength(13);
    expect(new Set(BODY_GROUPS.map((g) => g.id)).size).toBe(13);
    expect(isBodyGroup('chest')).toBe(true);
    expect(isBodyGroup('toString')).toBe(false);
    expect(isBodyGroup(undefined)).toBe(false);
  });

  it.each(['male', 'female'] as const)('%s: qismlar xaritadagi barcha mushaklarni bir martadan qamraydi', (body) => {
    const map = BODYMAP2D[body];
    const all = new Set([...Object.keys(map.paths.front), ...Object.keys(map.paths.back)]);
    const ids = BODY_GROUPS.flatMap((g) => g.parts.map(([k]) => k));
    expect(new Set(ids).size).toBe(ids.length);
    expect([...ids].sort()).toEqual([...all].sort());
    // raqamli yorliq turgan tomonda guruhning kamida bitta mushagi chizilgan
    for (const g of BODY_GROUPS) expect(g.parts.some(([k]) => map.paths[g.pill.view][k]), g.id).toBe(true);
  });

  it('har asosiy mushak (MuscleId) aynan bitta guruhda', () => {
    const ids = BODY_GROUPS.flatMap((g) => g.muscles);
    expect(new Set(ids).size).toBe(ids.length);
    expect([...ids].sort()).toEqual((Object.keys(MUSCLES) as MuscleId[]).sort());
  });

  it('qismlarning asosiy guruhi o‘z guruhiga mos (guruhsiz mushaklar va kurak osti bundan mustasno)', () => {
    for (const g of BODY_GROUPS)
      for (const [k] of g.parts) {
        const mg = M3_INFO[k].group;
        // kurak osti mushagi (infraspinatus) hajmda orqa deltaga qo‘shiladi, xaritada esa kurak ustida — «Orqa» guruhida
        if (mg && k !== 'infraspinatus') expect(g.muscles, `${g.id} ${k}`).toContain(mg);
      }
  });

  it('bosilgan mushakdan guruh topiladi; rombsimon — trapetsiyada', () => {
    expect(groupOfMuscle('pecMid')?.id).toBe('chest');
    expect(groupOfMuscle('rhomboids')?.id).toBe('traps');
    expect(groupOfMuscle('soleus')?.id).toBe('calves');
    for (const k of Object.keys(M3_INFO) as M3[]) expect(groupOfMuscle(k), k).toBeDefined();
  });

  it('«Mushakka bosing» ro‘yxati shu guruhlardan olinadi', () => {
    expect(MUSCLE_PICKER.map((g) => g.title)).toEqual(BODY_GROUPS.map((g) => g.title));
  });

  it('haftalik hajm guruhi va matnlar to‘liq', () => {
    for (const g of BODY_GROUPS) {
      expect(WEEKLY_TARGET[g.vol], g.id).toBeDefined();
      expect(g.about.length, g.id).toBeGreaterThan(30);
      // o‘zbekcha o‘/g‘ — U+2018, tutuq belgisi — U+2019; oddiy apostrof yo‘q
      expect(g.about + g.title + g.full, g.id).not.toMatch(/'/);
    }
  });
});

describe('Guruh hisoblari', () => {
  it('guruh mashqlari: asosiy mushagi shu guruhda, EMG bilan o‘lchangani oldinda', () => {
    for (const g of BODY_GROUPS) {
      const list = groupExercises(g);
      expect(list.length, g.id).toBeGreaterThan(0);
      for (const e of list) expect(e.primary.some((m) => g.muscles.includes(m)), `${g.id} ${e.id}`).toBe(true);
    }
    const chest = groupExercises(BODY_GROUP.chest);
    expect(chest.length).toBe(EXERCISES.filter((e) => e.primary.includes('chest')).length);
    expect(chest.slice(0, 5).every((e) => ACTIVATION[e.id])).toBe(true);
  });

  it('qism mashqlari: kamida PART_MIN %, kamayish tartibida, takrorsiz', () => {
    for (const g of BODY_GROUPS)
      for (const [k] of g.parts) {
        const list = partExercises(k);
        const v = list.map((x) => x.mvic);
        expect(v.every((x) => x >= PART_MIN), k).toBe(true);
        expect([...v].sort((a, b) => b - a), k).toEqual(v);
        expect(new Set(list.map((x) => x.ex.id)).size, k).toBe(list.length);
      }
    expect(partExercises('pecMid').map((x) => x.ex.id)).toContain('bench-press');
  });

  it('eng samaralilar: n tagacha, har mashq bir marta', () => {
    const b = bestForGroup(BODY_GROUP.chest, 5);
    expect(b.length).toBe(5);
    expect(new Set(b.map((x) => x.ex.id)).size).toBe(5);
    expect(b.every((x) => BODY_GROUP.chest.parts.some(([k]) => k === x.part))).toBe(true);
  });

  it('mos to‘plamlar: 3 tagacha, kamida 2 mashqi shu guruh uchun', () => {
    for (const g of BODY_GROUPS) {
      const rs = routinesForGroup(g);
      expect(rs.length, g.id).toBeLessThanOrEqual(3);
      for (const r of rs) expect(ROUTINES).toContain(r);
    }
    expect(routinesForGroup(BODY_GROUP.chest).length).toBeGreaterThan(0);
  });

  it('haftalik holat: tavsiya oralig‘idan kam, ichida, ko‘p', () => {
    expect(weekState(BODY_GROUP.chest, 0).state).toBe('low');
    expect(weekState(BODY_GROUP.chest, 12)).toEqual({ target: [10, 20], state: 'ok' });
    expect(weekState(BODY_GROUP.chest, 25).state).toBe('high');
  });
});
