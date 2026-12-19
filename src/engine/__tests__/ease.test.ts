// «Hozircha qila olmayman» (ChatGPT tahlili, A4): boshlovchiga 2 set × 6–10 tortilish — chiqmasa yengilroq variant,
// birinchi marta «necha marta qila olasiz?» savoli, kuch yetganda aslga qaytish
import { beforeEach, describe, expect, it } from 'vitest';
import { EQUIPMENT_PRESETS } from '../../data/catalog';
import { EXERCISE_MAP, EXERCISES } from '../../data/exercises';
import { CATALOG_ON } from '../../data/katalog';
import { canEase, easierVariants, hasEquipment, isSafe, manualPlanned, swapPlanned } from '../program';
import { suggest } from '../progression';
import { useStore, workoutEdits } from '../../store/useStore';
import { sanitizeActive } from '../../store/sanitize';
import type { EquipmentId, Profile, WorkoutDay } from '../../types';

const kit = (equipment: EquipmentId[]) => ({ equipment, injuries: [], healthFlags: [] });
const TURNIK = kit(['pullupBar']);
const KITS = [...EQUIPMENT_PRESETS.map((p) => kit(p.items)), TURNIK, kit([])];

describe('yengilroq variantlar (dvigatel)', () => {
  it('har bir variant: o‘sha harakat, pastroq daraja, o‘sha mushak, jihozi bor, xavfsiz, cho‘zilish emas', () => {
    for (const p of KITS)
      for (const ex of EXERCISES.filter((e) => e.loadType === 'bodyweight' && e.level >= 2)) {
        const { ready, locked } = easierVariants(ex.id, p);
        for (const v of ready) {
          expect(v.pattern, `${ex.id} → ${v.id}`).toBe(ex.pattern);
          expect(v.level).toBeLessThan(ex.level);
          expect(v.kind).toBeUndefined();
          expect(!!v.timed).toBe(!!ex.timed);
          expect(v.primary.some((m) => ex.primary.includes(m))).toBe(true);
          expect(hasEquipment(v, p.equipment)).toBe(true);
          expect(isSafe(v, p)).toBe(true);
        }
        // qulflangani — faqat lenta yetishmaydi
        for (const l of locked) expect(l.need.every((q) => q === 'bands' || q === 'miniBand'), l.ex.id).toBe(true);
      }
  });

  it('oson mashqqa (otjimaniya, 1-daraja) va og‘irlik bilan bajariladigan mashqqa taklif yo‘q', () => {
    expect(EXERCISE_MAP['push-up'].level).toBe(1);
    expect(EXERCISE_MAP['bw-squat'] && EXERCISE_MAP['bench-press']).toBeTruthy();
    for (const p of KITS) {
      expect(canEase('push-up', p)).toBe(false);
      expect(canEase('bw-squat', p)).toBe(false);
      expect(canEase('bench-press', p)).toBe(false);
    }
  });

  it.runIf(CATALOG_ON)('faqat turnik: tortilish → avval negativ, keyin skapulyar; lentali varianti qulflangan', () => {
    for (const id of ['pull-up', 'chin-up']) {
      expect(canEase(id, TURNIK)).toBe(true);
      const { ready, locked } = easierVariants(id, TURNIK);
      expect(ready.map((e) => e.id).slice(0, 2)).toEqual(['negative-pull-ups', 'scapular-pull-ups']);
      expect(locked[0]).toMatchObject({ ex: { id: 'band-assisted-pull-ups' }, need: ['bands'] });
    }
    // lenta bor — u darhol tanlanadi, qulf yo‘q
    const withBands = easierVariants('pull-up', kit(['pullupBar', 'bands']));
    expect(withBands.ready.map((e) => e.id)).toContain('band-assisted-pull-ups');
    expect(withBands.locked).toEqual([]);
  });

  it.runIf(CATALOG_ON)('zalda — yordamchi trenajyor yoki turnikdagi variant oldinda; boshqa mushakdagi lentali mashq qulflanmaydi', () => {
    const gym = kit(EQUIPMENT_PRESETS[0].items);
    expect(['assisted-pull-up', 'band-assisted-pull-ups', 'negative-pull-ups']).toContain(easierVariants('pull-up', gym).ready[0].id);
    expect(easierVariants('hanging-leg-raise', TURNIK).ready[0].id).toBe('hanging-knee-raise');
    expect(easierVariants('hanging-leg-raise', TURNIK).locked).toEqual([]);
    expect(easierVariants('pike-push-up', kit([])).locked).toEqual([]);
  });

  it('almashtirishda «yengilroq variant» belgisi yangi mashqqa o‘tmaydi', () => {
    const pe = { ...manualPlanned(EXERCISE_MAP['push-up']), easedFrom: 'dips' };
    expect(swapPlanned(pe, EXERCISE_MAP['incline-push-up']).easedFrom).toBeUndefined();
    expect(swapPlanned(pe, EXERCISE_MAP['plank']).easedFrom).toBeUndefined();
  });
});

const profile: Profile = {
  name: 'T',
  sex: 'male',
  age: 25,
  heightCm: 175,
  weightKg: 75,
  goal: 'muscle',
  level: 'beginner',
  daysPerWeek: 3,
  sessionMin: 30,
  trainingDays: [0, 2, 4],
  equipment: ['pullupBar'],
  injuries: [],
  focus: [],
  activity: 'light',
  healthFlags: [],
  dietPrefs: { noPork: true, lactoseFree: false, vegetarian: false },
  createdAt: new Date().toISOString(),
};
const S = () => useStore.getState();
const ctx = { bodyKg: 75, sex: 'male' as const, level: 'beginner' as const, equipment: profile.equipment };
const ids = (d: WorkoutDay) => d.exercises.map((e) => e.exerciseId);
/** dasturdagi tortilishli kun va mashq o'rni */
const pullDay = () => {
  const day = S().program!.days.find((d) => ids(d).includes('pull-up'))!;
  return { day, idx: ids(day).indexOf('pull-up') };
};

describe.runIf(CATALOG_ON)('yengilroq variant (mashg‘ulot va dastur)', () => {
  beforeEach(() => {
    S().reset();
    S().setProfile(profile);
  });

  it('dastur: boshlovchiga tortilish (dushanba/chorshanba) va teskari tortilish (juma) — 2 set × 6–10', () => {
    const all = S().program!.days.flatMap((d) => d.exercises);
    expect(all.filter((e) => e.exerciseId === 'pull-up').length).toBeGreaterThanOrEqual(1);
    expect(all.find((e) => e.exerciseId === 'pull-up')).toMatchObject({ sets: 2, repMin: 6, repMax: 10 });
  });

  it('«Keyingi mashg‘ulotlarda ham»: bugun va dasturdagi tortilish, teskari tortilish — negativga; «Qaytarish» hammasini tiklaydi', () => {
    const before = S().program!;
    const chinDays = before.days.filter((d) => ids(d).includes('chin-up')).length;
    const pullDays = before.days.filter((d) => ids(d).includes('pull-up')).length;
    const { day, idx } = pullDay();
    S().startWorkout(day, day.exercises);
    S().easeActive(idx, 'negative-pull-ups', true);
    const a = S().active!;
    expect(a.plan[idx]).toMatchObject({ exerciseId: 'negative-pull-ups', easedFrom: 'pull-up', sets: 2, repMin: 3, repMax: 6 });
    expect(a.log.exercises[idx].exerciseId).toBe('negative-pull-ups');
    const slots = S().program!.days.flatMap((d) => d.exercises).filter((e) => e.exerciseId === 'negative-pull-ups');
    expect(slots.length).toBe(pullDays + chinDays);
    expect(slots.filter((e) => e.easedFrom === 'pull-up').length).toBe(pullDays);
    expect(slots.filter((e) => e.easedFrom === 'chin-up').length).toBe(chinDays);
    for (const d of S().program!.days) expect(new Set(ids(d)).size).toBe(d.exercises.length);
    // vaqt qayta hisoblangan
    for (const d of S().program!.days) expect(d.estMin).toBeGreaterThan(0);

    S().uneaseActive(idx);
    // asl reja qaytadi (yangi mashq rejasi 8–12 emas — dasturdagi 6–10, dam ham o'sha)
    expect(S().active!.plan[idx]).toEqual(day.exercises[idx]);
    expect(S().program!.days.map((d) => d.exercises)).toEqual(before.days.map((d) => d.exercises));
    expect(S().program!.days.map((d) => d.estMin)).toEqual(before.days.map((d) => d.estMin));
    expect(S().program!.days.flatMap((d) => d.exercises).some((e) => e.easedFrom)).toBe(false);
  });

  it('o‘chirilgan bo‘lsa — faqat bugun: dastur o‘zgarmaydi, «Dasturga saqlash» ham uni yozmaydi', () => {
    const before = S().program!;
    const { day, idx } = pullDay();
    S().startWorkout(day, day.exercises);
    S().easeActive(idx, 'negative-pull-ups', false);
    expect(S().program).toBe(before);
    S().updateSet(idx, 0, { reps: 4, done: true });
    expect(workoutEdits(S().active!, S().program)).toBeNull();
  });

  it('bajarilgan setlar qoladi: yengil variant qolgan setlar bilan keyingi o‘ringa qo‘yiladi va belgilanadi', () => {
    const { day, idx } = pullDay();
    S().startWorkout(day, day.exercises);
    S().updateSet(idx, 0, { reps: 2, done: true });
    S().easeActive(idx, 'scapular-pull-ups', false);
    const a = S().active!;
    expect(a.log.exercises[idx]).toMatchObject({ exerciseId: 'pull-up', sets: [{ reps: 2, done: true }] });
    expect(a.plan[idx].easedFrom).toBeUndefined();
    expect(a.plan[idx + 1]).toMatchObject({ exerciseId: 'scapular-pull-ups', easedFrom: 'pull-up', sets: 1 });
    expect(a.index).toBe(idx + 1);
  });

  it('keyingi mashg‘ulot: belgi rejada qoladi; 2 set × 6 marta bajarilgach — aslini sinash vaqti (kind «up»)', () => {
    const { day, idx } = pullDay();
    S().startWorkout(day, day.exercises);
    S().easeActive(idx, 'negative-pull-ups', true);
    S().updateSet(idx, 0, { reps: 6, done: true });
    S().updateSet(idx, 1, { reps: 6, done: true });
    S().finishWorkout();
    const next = S().program!.days.find((d) => d.id === day.id)!;
    S().startWorkout(next, next.exercises);
    const pe = S().active!.plan[idx];
    expect(pe).toMatchObject({ exerciseId: 'negative-pull-ups', easedFrom: 'pull-up' });
    expect(suggest(EXERCISE_MAP['negative-pull-ups'], pe, S().logs, ctx).kind).toBe('up');
    // saqlangan holatdan tiklanganda ham belgi yo'qolmaydi
    expect(sanitizeActive(JSON.parse(JSON.stringify(S().active)))!.plan[idx]).toMatchObject({ easedFrom: 'pull-up', easedPlan: { repMin: 6, repMax: 10 } });
    // «Sinab ko'rish»: tortilish dasturdagi 2 set × 6–10 bilan qaytadi
    S().uneaseActive(idx);
    expect(S().active!.plan[idx]).toMatchObject({ exerciseId: 'pull-up', sets: 2, repMin: 6, repMax: 10 });
  });

  it('«1–5» javobi: bugungi maqsad 3 marta (keyin tarix bo‘yicha +1); «6 va ko‘p» — reja tiklanadi', () => {
    const { day, idx } = pullDay();
    S().startWorkout(day, day.exercises);
    const ex = EXERCISE_MAP['pull-up'];
    expect(suggest(ex, S().active!.plan[idx], [], ctx).reps).toBe(6);
    S().answerAbility(idx, 'some');
    expect(S().active!.asked?.['pull-up']).toEqual({ ans: 'some', repMin: 6 });
    expect(S().active!.plan[idx]).toMatchObject({ repMin: 3, repMax: 10 });
    expect(suggest(ex, S().active!.plan[idx], [], ctx).reps).toBe(3);
    // «1–5», keyin baribir yengil variant va qaytish — reja 6 dan (bugungi 3 emas)
    S().easeActive(idx, 'negative-pull-ups', false);
    expect(S().active!.plan[idx].easedPlan?.repMin).toBe(6);
    S().uneaseActive(idx);
    expect(S().active!.plan[idx]).toMatchObject({ exerciseId: 'pull-up', repMin: 6 });
    S().answerAbility(idx, 'some');
    S().answerAbility(idx, 'many');
    expect(S().active!.plan[idx].repMin).toBe(6);
    expect(S().active!.asked?.['pull-up']).toEqual({ ans: 'many', repMin: 6 });
    // bugun 3 marta: keyingi safar 4 (dasturdagi 6 emas)
    S().answerAbility(idx, 'some');
    S().updateSet(idx, 0, { reps: 3, done: true });
    S().updateSet(idx, 1, { reps: 3, done: true });
    S().finishWorkout();
    const pe = S().program!.days.find((d) => d.id === day.id)!.exercises[idx];
    expect(pe.repMin).toBe(6);
    expect(suggest(ex, pe, S().logs, ctx).reps).toBe(4);
  });
});

describe('saqlangan holat', () => {
  it('easedFrom — faqat matn', () => {
    const log = { id: 'l', title: 'x', startedAt: new Date().toISOString(), exercises: [{ exerciseId: 'push-up', sets: [{ kg: 0, reps: 0, done: false }] }] };
    const plan = (easedFrom: unknown) => [{ exerciseId: 'push-up', sets: 2, repMin: 6, repMax: 10, rir: 2, restSec: 90, easedFrom }];
    expect(sanitizeActive({ index: 0, log, plan: plan('dips') })!.plan[0].easedFrom).toBe('dips');
    expect(sanitizeActive({ index: 0, log, plan: plan(5) })!.plan[0].easedFrom).toBeUndefined();
    const withPlan = (easedPlan: unknown) => [{ ...plan('dips')[0], easedPlan }];
    expect(sanitizeActive({ index: 0, log, plan: withPlan({ repMin: 6, repMax: 10, rir: 2, restSec: 90, x: 1 }) })!.plan[0].easedPlan).toEqual({ repMin: 6, repMax: 10, rir: 2, restSec: 90 });
    expect(sanitizeActive({ index: 0, log, plan: withPlan({ repMin: '6' }) })!.plan[0].easedPlan).toBeUndefined();
  });
});
