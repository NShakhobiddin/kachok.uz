// 6-audit: katalog yoqilgan (VITE_MEDIA_URL) holatdagi dvigatel xatolari uchun regressiya testlari.
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type { PlannedExercise, Profile, WorkoutLog } from '../../types';

type Eng = {
  ex: typeof import('../../data/exercises');
  cat: typeof import('../../data/catalog');
  prog: typeof import('../program');
  sug: typeof import('../progression');
  stats: typeof import('../stats');
  body: typeof import('../body');
  goals: typeof import('../goals');
  safety: typeof import('../../data/safety');
  san: typeof import('../../store/sanitize');
  store: typeof import('../../store/useStore');
};
let E: Eng;

beforeAll(async () => {
  // katalog faqat media manzili berilgan yig'ishda yoqiladi — ishlab chiqarishdagidek
  vi.stubEnv('VITE_MEDIA_URL', '/media/');
  vi.resetModules();
  E = {
    ex: await import('../../data/exercises'),
    cat: await import('../../data/catalog'),
    prog: await import('../program'),
    sug: await import('../progression'),
    stats: await import('../stats'),
    body: await import('../body'),
    goals: await import('../goals'),
    safety: await import('../../data/safety'),
    san: await import('../../store/sanitize'),
    store: await import('../../store/useStore'),
  };
});
afterAll(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

const profile = (o: Partial<Profile> = {}): Profile =>
  ({
    name: 'T',
    sex: 'male',
    age: 30,
    heightCm: 178,
    weightKg: 80,
    goal: 'muscle',
    level: 'intermediate',
    daysPerWeek: 3,
    sessionMin: 60,
    trainingDays: [0, 2, 4],
    equipment: E.cat.EQUIPMENT_PRESETS[0].items,
    injuries: [],
    focus: [],
    activity: 'light',
    healthFlags: [],
    dietPrefs: { noPork: true, lactoseFree: false, vegetarian: false },
    createdAt: '2026-01-01T00:00:00Z',
    ...o,
  }) as Profile;
const pe = (exerciseId: string, o: Partial<PlannedExercise> = {}): PlannedExercise => ({ exerciseId, sets: 3, repMin: 8, repMax: 12, rir: 2, restSec: 90, ...o });

describe('almashtirish rejasi (swapPlanned)', () => {
  it('o‘z takror chegarasi bor mashqqa — o‘sha chegara, kuch sxemasi tushadi', () => {
    const M = E.ex.EXERCISE_MAP;
    expect(M['nordic-curl'].repRange).toBeTruthy();
    const a = E.prog.swapPlanned(pe('leg-curl', { repMin: 10, repMax: 15 }), M['nordic-curl'], profile());
    expect([a.repMin, a.repMax]).toEqual(M['nordic-curl'].repRange);
    const b = E.prog.swapPlanned(pe('deadlift', { sets: 3, repMin: 5, repMax: 5, scheme: 'linear' }), M.snatch, profile());
    expect(b.scheme).toBeUndefined();
    expect([b.repMin, b.repMax]).toEqual(M.snatch.repRange);
    expect(b.sets).toBe(3);
  });
  it('vaqtli ↔ takrorli: soniya takrorga o‘tib qolmaydi', () => {
    const M = E.ex.EXERCISE_MAP;
    const s = E.prog.swapPlanned(pe('plank', { repMin: 30, repMax: 60 }), M.crunch, profile());
    expect(s.repMax).toBeLessThan(30);
  });
  it('mashg‘ulotdagi almashtirish dasturga yozilganda ham shu qoida (applyWorkoutToDay)', () => {
    const S = () => E.store.useStore.getState();
    S().reset();
    S().setProfile(profile());
    const day0 = S().program!.days[0];
    S().addPlanned(day0.id, 'plank');
    const day = S().program!.days[0];
    const idx = day.exercises.findIndex((e) => e.exerciseId === 'plank');
    S().startWorkout(day, day.exercises);
    S().swapActive(idx, 'crunch');
    const n = S().active!.log.exercises[idx].sets.length;
    for (let j = 0; j < n; j++) S().updateSet(idx, j, { kg: 0, reps: 15, done: true });
    const edits = E.store.workoutEdits(S().active!, S().program)!;
    S().applyWorkoutToDay(day.id, edits);
    const after = S().program!.days[0].exercises.find((e) => e.exerciseId === 'crunch')!;
    expect(after.repMax).toBeLessThan(30);
    S().reset();
  });
});

describe('kardio', () => {
  it('bitta uzoq set, qisqa dam, daqiqada aytiladi', () => {
    const run = E.ex.EXERCISE_MAP.running;
    const p = E.prog.manualPlanned(run, { goal: 'muscle', level: 'beginner' });
    expect(p.sets).toBe(1);
    expect(p.restSec).toBeLessThanOrEqual(60);
    expect(E.prog.estimateMinutes([p])).toBeLessThan(45);
    const first = E.sug.suggest(run, p, [], { bodyKg: 80, sex: 'male', level: 'beginner' });
    expect(first.reason).toContain('daqiqa');
    expect(first.reason).not.toContain('soniya');
    const log = { id: 'a', startedAt: '2026-12-01T10:00:00Z', finishedAt: '2026-12-01T10:30:00Z', durationMin: 30, title: 'x', exercises: [{ exerciseId: 'running', sets: [{ kg: 0, reps: 1200, done: true }] }] } as unknown as WorkoutLog;
    const next = E.sug.suggest(run, p, [log], { bodyKg: 80, sex: 'male', level: 'beginner' });
    expect(next.reps).toBe(1260);
    expect(next.reason).toContain('+1 daqiqa');
  });
  it('kardio, harakatchanlik va bilak setlari mushak hajmiga kirmaydi', () => {
    const v = E.prog.weeklyVolume({ days: [{ id: 'd', title: '', focus: '', weekday: 0, estMin: 0, exercises: [pe('inchworm'), pe('wrist-curl'), pe('running', { sets: 1 })] }] });
    expect(Object.values(v).every((x) => x === 0)).toBe(true);
  });
});

describe('muqobil mashqlar', () => {
  it('kuch mashqiga harakatchanlik mashqi taklif qilinmaydi', () => {
    for (const id of ['lateral-raise', 'db-shrug', 'leg-curl']) expect(E.prog.alternatives(id, profile()).filter((a) => a.pattern === 'mobility')).toEqual([]);
  });
  it('boshlovchiga katalogdagi murakkab/xavfli mashqlar — ro‘yxat oxirida', () => {
    const p = profile({ level: 'beginner' });
    const alts = E.prog.alternatives('deadlift', p).filter((a) => E.prog.hasEquipment(a, p.equipment));
    const hard = (a: (typeof alts)[number]) => !!a.lib && (a.level >= 3 || (E.safety.riskOf(a) ?? 1) >= 3);
    const firstHard = alts.findIndex(hard);
    expect(firstHard).toBeGreaterThan(0);
    expect(alts.slice(firstHard).every(hard)).toBe(true);
  });
});

describe('vaqtli yukli mashqlar (fermer yurishi): soniya takror emas', () => {
  const id = 'kettlebell-farmers-walk';
  const mk = (d: string, kg: number, s: number) => ({ id: d, startedAt: d, finishedAt: d, durationMin: 30, title: 'x', exercises: [{ exerciseId: id, sets: [{ kg, reps: s, done: true }, { kg, reps: s, done: true }] }] }) as unknown as WorkoutLog;
  const logs = [mk('2026-11-20T10:00:00Z', 24, 40), mk('2026-11-27T10:00:00Z', 24, 50), mk('2026-12-04T10:00:00Z', 28, 30)];
  const now = new Date('2026-12-10T10:00:00Z');
  it('1RM, rekord va asosiy mashq hisobiga kirmaydi', () => {
    expect(E.ex.EXERCISE_MAP[id].timed).toBe(true);
    expect(E.stats.exerciseSeries(id, logs)).toEqual([]);
    expect(E.goals.liftCurrent(id, logs, now)).toBeNull();
    expect(E.body.nextRecord(id, logs)).toBeNull();
    expect(E.stats.detectPRs(logs[2], logs.slice(0, 2))).toEqual([]);
    expect(E.body.progressHeadline(logs, [], now)?.lift).toBeUndefined();
  });
});

describe('yordamchi trenajyor', () => {
  it('gravitronda bajariladigan mashqlar «yordam» deb belgilangan', () => {
    for (const e of E.ex.EXERCISES) if (e.equipment.includes('assistedPullup')) expect(e.assisted, e.id).toBe(true);
  });
});

describe('profil tekshiruvi', () => {
  it('ro‘yxatdan tashqari qiymatlar standartga qaytadi', () => {
    const raw = { ...profile(), activity: 'high', goal: 'bulk', level: 'pro', sex: 'x' };
    const p = E.san.sanitizeProfile(raw)!;
    expect([p.activity, p.goal, p.level, p.sex]).toEqual(['light', 'health', 'beginner', 'male']);
    const ok = E.san.sanitizeProfile(profile({ activity: 'active', goal: 'strength', level: 'advanced', sex: 'female' }))!;
    expect([ok.activity, ok.goal, ok.level, ok.sex]).toEqual(['active', 'strength', 'advanced', 'female']);
  });
});

describe('eski «To‘liq zal» profili', () => {
  it('katalog bilan qo‘shilgan jihozlar beriladi, qisman ro‘yxat o‘zgarmaydi', () => {
    const all = E.cat.EQUIPMENT.map((e) => e.id);
    const legacy = all.slice(0, all.indexOf('declineBench'));
    expect(legacy.length).toBe(32);
    expect(new Set(E.cat.upgradeFullGym(legacy))).toEqual(new Set(all));
    const home = E.cat.EQUIPMENT_PRESETS.find((p) => p.id !== 'full')!.items;
    expect(E.cat.upgradeFullGym(home)).toEqual(home);
  });
  it('saqlangan holat 1-versiyadan bir marta yangilanadi', async () => {
    const opts = E.store.useStore.persist.getOptions();
    expect(opts.version).toBe(3);
    const all = E.cat.EQUIPMENT.map((e) => e.id);
    const legacy = all.slice(0, all.indexOf('declineBench'));
    const out = (await opts.migrate!({ profile: profile({ equipment: legacy }) }, 1)) as { profile: Profile };
    expect(out.profile.equipment.length).toBe(all.length);
  });
  it('shtangasi bor eski profilga disklar beriladi (2 → 3), shtangasizga emas', async () => {
    const opts = E.store.useStore.persist.getOptions();
    const basicOld = E.cat.EQUIPMENT_PRESETS.find((p) => p.id === 'basic')!.items.filter((x) => x !== 'plates');
    const out = (await opts.migrate!({ profile: profile({ equipment: basicOld }) }, 2)) as { profile: Profile };
    expect(out.profile.equipment).toContain('plates');
    const home = E.cat.EQUIPMENT_PRESETS.find((p) => p.id === 'home')!.items;
    const out2 = (await opts.migrate!({ profile: profile({ equipment: home }) }, 2)) as { profile: Profile };
    expect(out2.profile.equipment).toEqual(home);
    const again = (await opts.migrate!({ profile: profile({ equipment: [...basicOld, 'plates'] }) }, 2)) as { profile: Profile };
    expect(again.profile.equipment.filter((x) => x === 'plates').length).toBe(1);
  });
});
