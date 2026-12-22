import { describe, expect, it } from 'vitest';
import { EQUIPMENT } from '../../data/catalog';
import { EXERCISE_MAP, EXERCISES } from '../../data/exercises';
import { CATALOG_ON } from '../../data/katalog';
import { ROUTINE_MAP, ROUTINES, routineExercises, stretchSteps } from '../../data/routines';
import { riskOf } from '../../data/safety';
import { withText } from '../../data/katalog/hooks';
import { loadLib } from '../../data/katalog/store';
import { bookends, CARDIO_WARM, EASY_TREADMILL, EASY_WARM, workoutBookends } from '../../lib/bookends';
import { quoted } from '../../lib/plainTitle';
import { careRoutines, heroRoutines, notForHealth, recommendRoutines, routinePlan, routineRows, skipped, stretchFor } from '../../lib/sets';
import { sanitizeActive } from '../../store/sanitize';
import { useStore } from '../../store/useStore';
import type { Exercise, Injury, Profile } from '../../types';
import { generateProgram, hasEquipment, manualPlanned } from '../program';
import { allowed, carefulDose, cautionCount, DEEP_FOLD, HEAD_DOWN, IMPACT, INTENSE, SPINE_BEND, tooHard, whyNot } from '../rules';

const ALL = EQUIPMENT.map((e) => e.id);
const base: Profile = {
  name: 'Test', sex: 'male', age: 40, heightCm: 175, weightKg: 80, goal: 'muscle', level: 'intermediate', daysPerWeek: 3, sessionMin: 60,
  equipment: ALL, injuries: [], focus: [], healthFlags: [], createdAt: '2026-01-01',
} as unknown as Profile;
const INJ: Injury[] = ['lowerBack', 'knee', 'shoulder', 'wrist', 'elbow', 'neck', 'hip'];
const FLAGS = [['0'], ['1', '2'], ['3', '4'], ['5'], ['6']];
const strength = EXERCISES.filter((e) => e.kind !== 'stretch');

describe('mashqlar: bir turdagi harakatda bir xil taqiq', () => {
  /** oila → shu og'riqda taqiqlangan bo'lishi shart */
  const FAMILY: { at: Injury; name: string; is: (e: Exercise) => boolean }[] = [
    // qiya, devorga va tizzada otjimaniya — bilakka yengilroq (ehtiyot); halqa/gantel ustidagisi — bilak to'g'ri
    { at: 'wrist', name: 'polda kaftga tayanib otjimaniya', is: (e) => /push-up/.test(e.id) && e.equipment.length === 0 && !/incline|wall|knee|ring|knuckle/.test(e.id) },
    { at: 'shoulder', name: 'brus va halqada tushish', is: (e) => /(^|-)dips?$/.test(e.id) },
    { at: 'shoulder', name: 'shtangani bosh ustiga ko‘tarish', is: (e) => (e.pattern === 'vPush' && e.loadType === 'barbell' && !/landmine|smith|machine/.test(e.id)) || /snatch|jerk$/.test(e.id) },
    { at: 'knee', name: 'sakrab o‘tirish va hamla', is: (e) => IMPACT.has(e.id) && (e.pattern === 'squat' || e.pattern === 'lunge') },
    { at: 'knee', name: 'bir oyoqda chuqur o‘tirish', is: (e) => /pistol|shrimp|sissy/.test(e.id) },
    { at: 'lowerBack', name: 'shtanga bilan egilib tortish', is: (e) => e.pattern === 'hinge' && e.loadType === 'barbell' && !/hip-thrust|pull-through|good-morning-seated|trap|hex/.test(e.id) && (riskOf(e) ?? 1) >= 2 },
    { at: 'lowerBack', name: 'umurtqani bukish va burash (press)', is: (e) => SPINE_BEND.has(e.id) },
    { at: 'elbow', name: 'yotib tirsakni yozish (fransuz jim)', is: (e) => /skull-crusher/.test(e.id) },
    { at: 'neck', name: 'bo‘yin orqasiga', is: (e) => /behind-the-neck/.test(e.id) },
  ];
  for (const f of FAMILY)
    it(`${f.name} — ${f.at} og‘rig‘ida taqiq`, () => {
      const list = strength.filter(f.is);
      if (CATALOG_ON) expect(list.length).toBeGreaterThan(0);
      expect(list.filter((e) => !(e.avoid ?? []).includes(f.at)).map((e) => e.id)).toEqual([]);
    });
  it('qoida ro‘yxatlaridagi hamma mashq katalogda bor', () => {
    if (!CATALOG_ON) return;
    for (const id of [...IMPACT, ...INTENSE, ...HEAD_DOWN, ...SPINE_BEND, ...DEEP_FOLD]) expect(EXERCISE_MAP[id], id).toBeTruthy();
  });
});

describe('sog‘liq so‘rovnomasi', () => {
  it('yurak va bosim: sakrash, interval va bosh pastga — yo‘q; suyak-bo‘g‘im: sakrash va umurtqani bukish — yo‘q; surunkali kasallik — faqat og‘ir va murakkabi yo‘q', () => {
    const squat = EXERCISE_MAP['back-squat'];
    for (const healthFlags of FLAGS) expect(whyNot(squat, { injuries: [], healthFlags })).toBe('health');
    expect(whyNot(squat, base)).toBeNull();
    const ok = (id: string, f: string) => allowed(EXERCISE_MAP[id], { injuries: [], healthFlags: [f] });
    for (const f of ['0', '1', '2', '6']) expect([ok('jump-squat', f), ok('mountain-climber', f), ok('pike-push-up', f), ok('goblet-squat', f)], f).toEqual([false, false, false, true]);
    expect([ok('jump-squat', '5'), ok('crunch', '5'), ok('dead-bug', '5'), ok('goblet-squat', '5')]).toEqual([false, false, true, true]);
    expect([ok('jump-squat', '3'), ok('crunch', '3')]).toEqual([true, true]);
  });
  it('doza: 3 marta zaxira, sxemasiz; yurakda og‘irlik bilan kamida 8 marta', () => {
    const ex = EXERCISE_MAP['db-bench'];
    const pe = { exerciseId: ex.id, sets: 5, repMin: 5, repMax: 5, rir: 1, restSec: 180, scheme: 'linear' as const };
    expect(carefulDose(pe, ex, { healthFlags: [] })).toBe(pe);
    expect(carefulDose(pe, ex, { healthFlags: ['0'] })).toMatchObject({ repMin: 8, repMax: 12, rir: 3, scheme: undefined });
    expect(carefulDose(pe, ex, { healthFlags: ['3'] })).toMatchObject({ repMin: 5, rir: 3, scheme: undefined });
    expect(manualPlanned(ex, { goal: 'strength', level: 'advanced', healthFlags: ['0'] }).repMin).toBeGreaterThanOrEqual(8);
  });
  it('dastur: har javob va har og‘riqda — faqat mos mashqlar, kunlar bo‘sh emas', () => {
    for (const equipment of [ALL, ['dumbbells'], []] as Profile['equipment'][])
      for (const who of [...FLAGS.map((healthFlags) => ({ healthFlags })), ...INJ.map((i) => ({ injuries: [i] }))]) {
        const p: Profile = { ...base, equipment, goal: 'strength', ...who };
        const pr = generateProgram(p);
        for (const d of pr.days) {
          expect(d.exercises.length, JSON.stringify(who)).toBeGreaterThanOrEqual(2);
          for (const pe of d.exercises) {
            const ex = EXERCISE_MAP[pe.exerciseId];
            expect(whyNot(ex, p), `${JSON.stringify(who)} ${pe.exerciseId}`).toBeNull();
            if (p.healthFlags.includes('0') && ex.loadType !== 'bodyweight' && !ex.timed && !ex.repRange) expect(pe.repMin, pe.exerciseId).toBeGreaterThanOrEqual(8);
          }
        }
      }
  });
});

describe('tayyor to‘plamlar shu odamga moslab', () => {
  it('har to‘plam × har holat: rejada faqat mos mashq; muqobil ham shu qoida va jihozda', () => {
    for (const who of [...FLAGS.map((healthFlags) => ({ healthFlags })), ...INJ.map((i) => ({ injuries: [i] }))]) {
      const p: Profile = { ...base, ...who };
      for (const r of ROUTINES) {
        for (const pe of routinePlan(r, p)) expect(whyNot(EXERCISE_MAP[pe.exerciseId], p), `${r.id} ${pe.exerciseId} ${JSON.stringify(who)}`).toBeNull();
        for (const x of routineRows(r, p)) {
          if (x.from && r.kind !== 'gym') expect(hasEquipment(x.ex, r.needs), `${r.id}: ${x.ex.id}`).toBe(true);
          expect(skipped(x), `${r.id}: ${x.ex.id}`).toBe(!allowed(x.ex, p));
        }
        if (r.kind === 'stretch') expect(stretchSteps(r, (ex) => allowed(ex, p)).every((s) => allowed(s.ex, p)), r.id).toBe(true);
      }
    }
  });
  it('qisqa interval o‘rniga yarim soatlik yurish yoki velosiped chiqmaydi', () => {
    const long = (e: Exercise) => (e.repRange?.[0] ?? 0) >= 300;
    for (const who of [...FLAGS.map((healthFlags) => ({ healthFlags })), ...INJ.map((i) => ({ injuries: [i] }))])
      for (const r of ROUTINES)
        for (const x of routineRows(r, { ...base, ...who })) if (x.from && !long(x.from)) expect(long(x.ex), `${r.id}: ${x.from.id} → ${x.ex.id}`).toBe(false);
  });
  it('nomida qo‘shtirnoq bor mashq ikki marta qo‘shtirnoqqa olinmaydi', () => {
    expect([quoted('«Alpinist»'), quoted('Oyoq press')]).toEqual(['«Alpinist»', '«Oyoq press»']);
  });
  it('holat uchun tuzilgan sog‘liq to‘plami o‘sha odamga to‘liq mos: bel, tizza, bo‘yin, qon bosimi', () => {
    const own: [string, Partial<Profile>][] = [['health-back', { injuries: ['lowerBack'] }], ['health-knee', { injuries: ['knee'] }], ['health-neck', { injuries: ['neck'] }], ['health-neck', { injuries: ['shoulder'] }], ['health-bp', { healthFlags: ['0'] }]];
    for (const [id, who] of own) {
      const r = ROUTINE_MAP[id];
      if (!r) continue;
      expect(routineExercises(r).filter(({ ex }) => !allowed(ex, { ...base, ...who })).map((x) => x.ex.id), id).toEqual([]);
      expect(careRoutines({ ...base, ...who })[0]?.id, id).toBe(id);
    }
  });
  it('ko‘krak og‘rig‘i, bosh aylanishi, shifokor nazorati — avval yurish; interval va og‘ir shtanga tavsiya qilinmaydi', () => {
    for (const f of ['1', '2', '6']) if (CATALOG_ON) expect(careRoutines({ ...base, healthFlags: [f] })[0]?.id, f).toBe('cardio-walk');
    for (const healthFlags of FLAGS)
      for (const goal of ['fatLoss', 'strength'] as const)
        for (const level of ['beginner', 'advanced'] as const) {
          const p: Profile = { ...base, healthFlags, goal, level };
          for (const r of [...recommendRoutines(p), ...heroRoutines(p, 'gym'), ...heroRoutines(p, 'home')]) expect(notForHealth(r, p), `${healthFlags} ${goal} ${r.id}`).toBe(false);
        }
    if (CATALOG_ON) expect(notForHealth(ROUTINE_MAP['cardio-hiit'], { ...base, healthFlags: ['0'] })).toBe(true);
  });
  it('«Sizga mos»: so‘rovnomada «ha» — sog‘liq to‘plami birinchi; faqat og‘riq — asosiy to‘plamdan keyin; sog‘lom odamda — yo‘q', () => {
    for (const at of ['gym', 'home'] as const) {
      expect(heroRoutines({ ...base, healthFlags: ['0'] }, at)[0].id).toBe('health-bp');
      const knee = heroRoutines({ ...base, injuries: ['knee'] }, at).map((r) => r.id);
      expect(knee.indexOf('health-knee')).toBe(1);
      expect(heroRoutines(base, at).some((r) => r.kind === 'health' || r.kind === 'cardio')).toBe(false);
    }
  });
});

describe('isinish va cho‘zilish', () => {
  it('tizza og‘rig‘i, yurak yoki suyak-bo‘g‘im muammosida sekin yurish: uyda joyida, zalda yo‘lakchada; cho‘zilish ham mos', async () => {
    if (!CATALOG_ON) return;
    const legs = ['bw-squat', 'push-up'];
    expect(bookends(legs).warm.map((e) => e.id)).toEqual(['jumping-jacks', 'high-knees']);
    for (const who of [{ injuries: ['knee' as Injury], healthFlags: [] }, { injuries: [], healthFlags: ['0'] }, { injuries: [], healthFlags: ['5'] }]) {
      expect(bookends(legs, [], who).warm).toEqual([EASY_WARM]);
      // zinapoya trenajyori va ellips taklif qilinmaydi — kun sahifasida ham, mashg'ulot ichida ham
      expect(bookends(legs, ['cardio'], who).warm).toEqual([EASY_TREADMILL]);
      expect(workoutBookends(['leg-press'], ['cardio'], who).warm).toEqual([EASY_TREADMILL]);
    }
    for (const who of [null, { injuries: [], healthFlags: [] }, { injuries: ['wrist' as Injury], healthFlags: [] }]) expect(bookends(legs, ['cardio'], who).warm).toEqual([CARDIO_WARM]);
    // bel va tos og'rig'i: uyda sakrash va yugurish o'rniga joyida yurish, zalda — avvalgidek trenajyor
    for (const i of ['lowerBack', 'hip'] as Injury[]) {
      expect(bookends(legs, [], { injuries: [i], healthFlags: [] }).warm, i).toEqual([EASY_WARM]);
      expect(workoutBookends(['push-up'], [], { injuries: [i], healthFlags: [] }).warm, i).toEqual([EASY_WARM]);
      expect(bookends(legs, ['cardio'], { injuries: [i], healthFlags: [] }).warm, i).toEqual([CARDIO_WARM]);
    }
    for (const i of ['shoulder', 'wrist', 'elbow', 'neck'] as Injury[]) expect(bookends(legs, [], { injuries: [i], healthFlags: [] }).warm.map((e) => e.id), i).toEqual(['jumping-jacks', 'high-knees']);
    // sekin isinish matnida «tez sur'at» yo'q
    await loadLib(EXERCISE_MAP['walking'].lib!);
    expect(withText(EXERCISE_MAP['walking']).steps.join(' ')).toMatch(/tez sur/);
    for (const ex of [EASY_WARM!, EASY_TREADMILL!]) expect(withText(ex).steps.join(' '), ex.name).toMatch(/Bemalol gaplasha oladigan/);
    for (const ex of [EASY_WARM!, EASY_TREADMILL!]) expect(withText(ex).steps.join(' '), ex.name).not.toMatch(/tez sur/);
    expect(bookends(legs, [], { injuries: ['knee', 'lowerBack'], healthFlags: [] }).cool.map((e) => e.id)).toEqual(['hamstring-stretch', 'calf-stretch']);
    for (const ids of [legs, ['push-up']]) {
      const cool = bookends(ids, [], { injuries: [], healthFlags: ['5'] }).cool;
      expect(cool.length).toBe(2);
      expect(cool.some((e) => DEEP_FOLD.has(e.id))).toBe(false);
    }
    expect(bookends(legs, [], { injuries: [], healthFlags: [] })).toEqual(bookends(legs));
  });
});

/** Sog'liq to'plami holatni o'zi bildiradi: Profilda hech narsa belgilanmagan bo'lsa ham isinish va cho'zilish shu holatga mos bo'lishi shart. */
describe('sog‘liq to‘plamlarida isinish, cho‘zilish va «Keyin» (2026-12-22)', () => {
  const HEALTH_SETS = ROUTINES.filter((r) => r.kind === 'health');
  const book = (id: string, eq: Profile['equipment'] = [], p: { injuries: Injury[]; healthFlags: string[] } | null = null) => workoutBookends(ROUTINE_MAP[id].items.map((i) => i.id), eq, p, id);
  /** to'plam qaysi og'riq uchun */
  const HURT: Record<string, Injury[]> = { 'health-back': ['lowerBack'], 'health-knee': ['knee'], 'health-neck': ['neck', 'shoulder'], 'health-mom-posture': ['neck', 'shoulder'] };

  it.runIf(CATALOG_ON)('hech birida sakrash va zinapoya yo‘q: uyda — joyida yurish, zalda — yo‘lakchada sekin yurish', () => {
    expect(HEALTH_SETS.length).toBeGreaterThanOrEqual(14);
    for (const r of HEALTH_SETS) {
      const own = r.items.some((i) => i.id === 'walking');
      for (const p of [null, { injuries: [], healthFlags: [] }, { injuries: ['knee' as Injury], healthFlags: ['0'] }]) {
        expect(book(r.id, [], p).warm, r.id).toEqual(own ? [] : [EASY_WARM]);
        expect(book(r.id, ['cardio'], p).warm, r.id).toEqual(own ? [] : [EASY_TREADMILL]);
      }
    }
    // oddiy to'plam o'zgarmagan
    expect(workoutBookends(['bw-squat', 'push-up'], [], null, 'home-beginner')).toEqual(workoutBookends(['bw-squat', 'push-up']));
  });

  it.runIf(CATALOG_ON)('oxiridagi cho‘zilish: ikkita poza, shu holatga ehtiyotkorlik talab qilmaydi', () => {
    for (const r of HEALTH_SETS) {
      const cool = book(r.id).cool;
      expect(cool.length, r.id).toBe(2);
      expect(r.health!.cool.every((id) => EXERCISE_MAP[id]?.kind === 'stretch'), r.id).toBe(true);
      for (const ex of cool) expect(cautionCount(ex, { injuries: HURT[r.id] ?? [] }), `${r.id}: ${ex.id}`).toBe(0);
      // profilda og'riq ham bo'lsa — unga mosi oldinda, hech bo'lmasa bitta poza qoladi
      for (const i of INJ) expect(book(r.id, [], { injuries: [i], healthFlags: [] }).cool.length, `${r.id} ${i}`).toBeGreaterThan(0);
    }
    const SUPINE = ['hamstring-stretch', 'supine-twist', 'figure-four'];
    for (const id of ['health-pregnancy', 'health-preg-prep']) for (const x of ROUTINE_MAP[id].health!.cool) expect([...SUPINE, ...DEEP_FOLD, 'pilates-spine-twist', 'torso-twists'], `${id}: ${x}`).not.toContain(x);
    for (const x of ROUTINE_MAP['health-bp'].health!.cool) expect(HEAD_DOWN.has(x), x).toBe(false);
    for (const x of ROUTINE_MAP['health-meno'].health!.cool) expect(DEEP_FOLD.has(x), x).toBe(false);
  });

  it.runIf(CATALOG_ON)('«Keyin» tavsiyasi: tizza, bo‘yin va yelka to‘plamlaridan keyin shu bo‘g‘imga tegmaydigan cho‘zilish', () => {
    for (const id of ['health-knee', 'health-neck', 'health-mom-posture']) {
      const next = ROUTINE_MAP[ROUTINE_MAP[id].health!.stretch!];
      expect(next?.kind, id).toBe('stretch');
      for (const { ex } of routineExercises(next)) expect(cautionCount(ex, { injuries: HURT[id] }), `${next.id}: ${ex.id}`).toBe(0);
    }
  });

  it.runIf(CATALOG_ON)('tug‘ruqdan keyingi ilk haftalar: «Keyin» — burilish, chuqur egilish, chalqancha yotish va 90/90 holatisiz', () => {
    const next = ROUTINE_MAP[ROUTINE_MAP['health-pp-early'].health!.stretch!];
    const ids = next.items.map((i) => i.id);
    expect(ids).toEqual(['neck-stretch', 'cross-body-shoulder', 'doorway-chest', 'cat-cow', 'calf-stretch']);
    for (const x of ids) {
      expect([...DEEP_FOLD, 'pilates-spine-twist', 'torso-twists', 'supine-twist', 'open-book-stretch', 'thread-needle', '90-90-switch', 'hamstring-stretch', 'figure-four'], x).not.toContain(x);
      expect(EXERCISE_MAP[x].level, x).toBe(1);
    }
  });

  it.runIf(CATALOG_ON)('cho‘zilish tavsiyasi: sog‘lom odamga odatdagisi, og‘riqda — ehtiyotkorlik kerak bo‘lgan pozasi eng kam bo‘lgani', () => {
    const load = (r: { id: string }, p: Profile) => routineRows(ROUTINE_MAP[r.id], p).reduce((a, x) => a + (skipped(x) ? 2 : cautionCount(x.ex, p)), 0);
    for (const first of ['stretch-morning', 'stretch-evening', 'stretch-full']) {
      expect(stretchFor(base, first)!.id).toBe(first);
      expect(stretchFor({ ...base, injuries: ['knee'] }, first)!.id).toBe('stretch-knee');
      for (const i of INJ)
        for (const healthFlags of [[], ['0'], ['5']]) {
          const p: Profile = { ...base, injuries: [i], healthFlags };
          const got = stretchFor(p, first)!;
          expect(load(got, p), `${first} ${i} ${healthFlags}`).toBeLessThanOrEqual(load({ id: first }, p));
          expect(['stretch-hips-deep', 'stretch-splits', 'stretch-warmup'], `${first} ${i}`).not.toContain(got.id);
        }
      for (const i of ['knee', 'neck', 'shoulder', 'hip'] as Injury[]) expect(load(stretchFor({ ...base, injuries: [i] }, first)!, { ...base, injuries: [i] }), `${first} ${i}`).toBe(0);
    }
  });

  it('mashg‘ulot qaysi to‘plamdan boshlangani saqlanadi (qayta ochilganda ham)', () => {
    useStore.getState().startWorkout(null, routinePlan(ROUTINE_MAP['health-knee']), undefined, undefined, 'Tizza', 'health-knee');
    const a = useStore.getState().active;
    expect(a?.routineId).toBe('health-knee');
    expect(sanitizeActive(JSON.parse(JSON.stringify(a)))?.routineId).toBe('health-knee');
    useStore.setState({ active: null });
  });
});

/**
 * Tayyor to'plamlar mazmuni: kuch to'plamida mashq to'plam darajasidan qiyin emas, jihozi — `needs` ichida, bir mashq ikki marta kelmaydi.
 */
describe('tayyor to‘plamlar mazmuni', () => {
  it('daraja, jihoz, takror', () => {
    if (!CATALOG_ON) return;
    const bad: string[] = [];
    for (const r of ROUTINES) {
      const list = routineExercises(r).map((x) => x.ex);
      if (new Set(list).size !== list.length) bad.push(`${r.id}: takror`);
      for (const ex of list) {
        if (r.kind !== 'stretch' && ex.level > r.level) bad.push(`${r.id}: ${ex.id} daraja`);
        if (r.level === 1 && r.kind !== 'stretch' && tooHard(ex, 'beginner')) bad.push(`${r.id}: ${ex.id} xavfli`);
        if (r.kind !== 'gym' && !hasEquipment(ex, r.needs)) bad.push(`${r.id}: ${ex.id} jihoz`);
      }
    }
    expect(bad).toEqual([]);
  });
  it('2026-12-22 tuzatishlari: maqsadiga mos mashq, soni va jihozi yozilganidek', () => {
    if (!CATALOG_ON) return;
    const ids = (id: string) => ROUTINE_MAP[id].items.map((i) => i.id);
    expect(ids('home-pullup-zero').slice(0, 2)).toEqual(['negative-pull-ups', 'scapular-pull-ups']);
    expect(ids('home-band-glutes').filter((x) => x.startsWith('banded-')).length).toBe(4);
    for (const id of ['home-core', 'x-core']) expect(ids(id)).toContain('heel-touches');
    expect(ids('home-dumbbells')).toContain('bent-over-db-row');
    expect(ids('home-kettlebell')).toContain('kb-goblet-squat');
    expect(ids('x-circuit').length).toBe(12);
    // berpi — soniyada: 8–12 emas; plankada tizza tortish — mashqning o'z oralig'ida (kamida 10 marta)
    for (const r of ROUTINES)
      for (const i of r.items) {
        if (i.id === 'burpees' && i.reps) expect(i.reps[0], r.id).toBeGreaterThanOrEqual(20);
        if (i.id === 'plank-knee-tuck' && i.reps) expect(i.reps[0], r.id).toBeGreaterThanOrEqual(10);
      }
  });
});
