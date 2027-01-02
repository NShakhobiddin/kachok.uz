import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EQUIPMENT_PRESETS } from '../../data/catalog';
import { EXERCISES } from '../../data/exercises';
import { clampKcalAdjust } from '../../engine/nutrition';
import { alternatives, DEFAULT_DAYS } from '../../engine/program';
import type { Profile } from '../../types';
import { MAX_MY_ROUTINES, repairState, sanitizeMyRoutines, sanitizeSettings } from '../sanitize';
import { exportData, useStore, workoutEdits, workoutEnd } from '../useStore';

const profile: Profile = {
  name: 'T',
  sex: 'male',
  age: 30,
  heightCm: 178,
  weightKg: 80,
  goal: 'muscle',
  level: 'intermediate',
  daysPerWeek: 3,
  sessionMin: 60,
  trainingDays: DEFAULT_DAYS[3],
  equipment: EQUIPMENT_PRESETS[0].items,
  injuries: [],
  focus: [],
  activity: 'light',
  healthFlags: [],
  dietPrefs: { noPork: true, lactoseFree: false, vegetarian: false },
  createdAt: new Date().toISOString(),
};
const S = () => useStore.getState();
const acc = { user: { id: 'u', phone: '998901234567', name: 'T', role: 'athlete' as const }, access: 'a', refresh: 'r' };

beforeEach(() => {
  S().reset();
  S().setProfile(profile);
});

const altFor = (id: string) => alternatives(id, profile).find((e) => e.id !== id)!.id;

describe('faol mashg‘ulot', () => {
  it('almashtirishda bajarilgan setlar o‘chmaydi: eski mashq shu setlar bilan qoladi, yangisi keyin keladi', () => {
    const day = S().program!.days[0];
    S().startWorkout(day, day.exercises);
    const first = day.exercises[0].exerciseId;
    const total = S().active!.log.exercises[0].sets.length;
    S().updateSet(0, 0, { kg: 100, reps: 8, done: true });
    S().updateSet(0, 1, { kg: 100, reps: 7, done: true });
    const alt = altFor(first);
    S().swapActive(0, alt);
    const a = S().active!;
    expect(a.log.exercises[0]).toMatchObject({
      exerciseId: first,
      sets: [
        { kg: 100, done: true },
        { kg: 100, done: true },
      ],
    });
    expect(a.log.exercises[1].exerciseId).toBe(alt);
    expect(a.log.exercises[1].sets.length).toBe(Math.max(1, total - 2));
    expect(a.plan.length).toBe(a.log.exercises.length);
    expect(a.plan[1].exerciseId).toBe(alt);
    expect(a.index).toBe(1);
    const log = S().finishWorkout()!;
    expect(log.exercises[0].sets.length).toBe(2);
  });

  it('bajarilgan seti yo‘q mashq joyida almashtiriladi', () => {
    const day = S().program!.days[0];
    S().startWorkout(day, day.exercises);
    const alt = altFor(day.exercises[1].exerciseId);
    S().swapActive(1, alt);
    expect(S().active!.log.exercises.length).toBe(day.exercises.length);
    expect(S().active!.log.exercises[1].exerciseId).toBe(alt);
  });

  it('unutilgan mashg‘ulot: davomiylik oxirgi setdan 10 daqiqa keyin, ko‘pi bilan 4 soat', () => {
    const now = Date.now();
    const log = { startedAt: new Date(now - 20 * 3600e3).toISOString() } as never;
    expect((workoutEnd({ log, lastSetAt: now - 19 * 3600e3 }, now) - (now - 20 * 3600e3)) / 60000).toBe(70);
    expect((workoutEnd({ log }, now) - (now - 20 * 3600e3)) / 3600e3).toBe(4);
    // oddiy holat: oxirgi set yaqinda — hozirgi vaqt
    const fresh = { startedAt: new Date(now - 50 * 60e3).toISOString() } as never;
    expect(workoutEnd({ log: fresh, lastSetAt: now - 3 * 60e3 }, now)).toBe(now);

    const day = S().program!.days[0];
    S().startWorkout(day, day.exercises);
    const a = S().active!;
    useStore.setState({ active: { ...a, log: { ...a.log, startedAt: new Date(now - 20 * 3600e3).toISOString() } } });
    S().updateSet(0, 0, { kg: 50, reps: 8, done: true });
    useStore.setState({ active: { ...S().active!, lastSetAt: now - 19 * 3600e3 } });
    expect(S().finishWorkout()!.durationMin).toBe(70);
  });

  it('yengillashtirish belgisi faqat deload haftasidagi dastur mashg‘ulotiga yoziladi', () => {
    const finish = (dayIdx: number | null) => {
      const day = dayIdx === null ? null : S().program!.days[dayIdx];
      S().startWorkout(day, day ? day.exercises : S().program!.days[0].exercises);
      S().updateSet(0, 0, { kg: 50, reps: 8, done: true });
      return S().finishWorkout()!;
    };
    expect(finish(0).deload).toBeUndefined();
    // blokning oxirgi (yengillashtirish) haftasigacha mashg'ulotlar
    const p = S().program!;
    const t = new Date().toISOString();
    const need = (p.mesoWeeks - 1) * profile.daysPerWeek;
    useStore.setState({
      logs: Array.from({ length: need }, (_, i) => ({
        id: 'l' + i,
        dayId: p.days[i % p.days.length].id,
        title: 'x',
        startedAt: t,
        finishedAt: t,
        durationMin: 40,
        exercises: [{ exerciseId: p.days[0].exercises[0].exerciseId, sets: [{ kg: 40, reps: 8, done: true }] }],
      })),
    });
    expect(finish(null).deload).toBeUndefined(); // erkin mashg'ulot
    expect(finish(1).deload).toBe(true);
  });
});

describe('set o‘chirish va qaytarish', () => {
  it('o‘chirilgan setlar o‘z joyiga qiymati bilan qaytadi; tanlangan joy (kardio) saqlanadi', () => {
    const day = S().program!.days[0];
    S().startWorkout(day, day.exercises, undefined, undefined, undefined, undefined, false);
    expect(S().active!.cardio).toBe(false);
    S().addWarmups(0, 2);
    S().updateSet(0, 0, { kg: 20, reps: 10 });
    S().updateSet(0, 3, { kg: 60, reps: 8, done: true });
    const before = S().active!.log.exercises[0].sets;
    const js = [0, 1, 3];
    const items = js.map((j) => ({ j, set: before[j] }));
    S().removeSets(0, js);
    expect(S().active!.log.exercises[0].sets).toEqual(before.filter((_, j) => !js.includes(j)));
    S().putSets(0, items);
    expect(S().active!.log.exercises[0].sets).toEqual(before);
  });
});

describe('mashg‘ulotdan dasturga saqlash', () => {
  it('o‘zgarish bo‘lmasa taklif qilinmaydi; mashg‘ulot paytida dasturda o‘chirilgan mashq qaytib kelmaydi', () => {
    const day = S().program!.days[0];
    S().startWorkout(day, day.exercises);
    S().removePlanned(day.id, day.exercises.length - 1);
    expect(workoutEdits(S().active!, S().program)).toBeNull();
  });

  it('faqat almashtirish va qo‘shimcha yoziladi, boshqa tahrirlar saqlanadi', () => {
    const day = S().program!.days[0];
    const ids = day.exercises.map((p) => p.exerciseId);
    S().startWorkout(day, day.exercises);
    const alt = altFor(ids[0]);
    S().swapActive(0, alt);
    const extra = EXERCISES.find((e) => !ids.includes(e.id) && e.id !== alt)!.id;
    S().addActiveExercise(extra);
    // ikkalasidan ham bittadan set bajarildi — faqat shunda dasturga yoziladi
    const at = (id: string) => S().active!.log.exercises.findIndex((e) => e.exerciseId === id);
    S().updateSet(at(alt), 0, { kg: 20, reps: 10, done: true });
    S().updateSet(at(extra), 0, { kg: 10, reps: 10, done: true });
    S().removePlanned(day.id, ids.length - 1); // dasturda alohida tahrir
    const edits = workoutEdits(S().active!, S().program)!;
    expect(edits.swaps).toEqual([{ from: ids[0], to: alt }]);
    expect(edits.added.map((p) => p.exerciseId)).toEqual([extra]);
    S().applyWorkoutToDay(day.id, edits);
    const after = S()
      .program!.days.find((d) => d.id === day.id)!
      .exercises.map((p) => p.exerciseId);
    expect(after).toEqual([alt, ...ids.slice(1, -1), extra]);
  });

  it('qo‘shilgan yoki almashtirilgan, lekin bajarilmagan mashq dasturga yozilmaydi', () => {
    const day = S().program!.days[0];
    const ids = day.exercises.map((p) => p.exerciseId);
    S().startWorkout(day, day.exercises);
    S().updateSet(0, 0, { kg: 60, reps: 8, done: true });
    S().swapActive(1, altFor(ids[1]));
    S().addActiveExercise(EXERCISES.find((e) => !ids.includes(e.id))!.id);
    expect(workoutEdits(S().active!, S().program)).toBeNull();
  });

  it('dastur qayta tuzilsa (d1..dN id lar qaytadan) eski reja yangi dasturga yozilmaydi', async () => {
    const day = S().program!.days[0];
    S().startWorkout(day, day.exercises);
    S().swapActive(0, altFor(day.exercises[0].exerciseId));
    await new Promise((r) => setTimeout(r, 5)); // dastur id si vaqtga bog'liq
    S().regenerate();
    expect(S().program!.days[0].id).toBe(day.id);
    expect(workoutEdits(S().active!, S().program)).toBeNull();
  });
});

describe('profil va jadval', () => {
  it('profil saqlanganda vazn o‘zgarmagan bo‘lsa — yangi o‘lchov yozilmaydi', () => {
    const n = S().body.length;
    S().setProfile({ ...S().profile!, activity: 'moderate' }, false);
    expect(S().body.length).toBe(n);
    S().setProfile({ ...S().profile!, weightKg: 78 }, false);
    expect(S().body.at(-1)!.weightKg).toBe(78);
  });

  it('kun ko‘chirilsa — profildagi hafta kunlari ham yangilanadi', () => {
    const day = S().program!.days[0];
    const free = [0, 1, 2, 3, 4, 5, 6].find((w) => !S().program!.days.some((d) => d.weekday === w))!;
    S().moveDay(day.id, free);
    expect(S().profile!.trainingDays).toEqual(S().program!.days.map((d) => d.weekday).sort((a, b) => a - b));
  });

  it('«Charchadim» bekor qilinsa — bugungi tayyorlik javobi o‘chadi, boshqa kunlarniki qoladi', () => {
    useStore.setState({ readiness: { '2000-01-01': 4.6 } });
    S().setReadiness(1.8);
    expect(Object.values(S().readiness)).toContain(1.8);
    S().setReadiness(undefined);
    expect(S().readiness).toEqual({ '2000-01-01': 4.6 });
  });
});

describe('zaxira: eksport / import', () => {
  it('buzuq tuzilma (logs — obyekt) rad etiladi, holat o‘zgarmaydi', () => {
    const before = S().program;
    expect(S().importData(JSON.stringify({ profile, logs: {}, food: 'x' }))).toBe(false);
    expect(S().importData('not json')).toBe(false);
    expect(S().importData(JSON.stringify({ app: 'kachok' }))).toBe(false);
    expect(S().program).toBe(before);
    expect(Array.isArray(S().logs)).toBe(true);
  });

  it('noma’lum kalitlar (amallar) yozilmaydi, buzuq yozuvlar tashlanadi', () => {
    const t = new Date().toISOString();
    const ok = S().importData(
      JSON.stringify({
        profile,
        addFood: 1,
        account: { evil: true },
        logs: [{ id: 'a', title: 'x', startedAt: t, finishedAt: t, durationMin: 5, exercises: [] }, { nope: 1 }, 5],
        food: [{ id: 'f', date: '2026-10-29', meal: 1, name: 'Osh', kcal: 600, p: 1, f: 1, c: 1 }, { id: 'g' }],
      }),
    );
    expect(ok).toBe(true);
    expect(typeof S().addFood).toBe('function');
    expect(S().account).toBeNull();
    expect(S().logs.map((l) => l.id)).toEqual(['a']);
    expect(S().food.map((f) => f.id)).toEqual(['f']);
  });

  it('ovqat yozuvidagi vaqt va qo‘l o‘lchovi saqlanadi, buzug‘i tashlanadi', () => {
    const f = { date: '2026-10-29', meal: 1, name: 'Shavla', kcal: 420, p: 15, f: 12, c: 60 };
    S().importData(
      JSON.stringify({
        profile,
        logs: [],
        food: [
          { ...f, id: 'a', at: '14:05', h: [0.5, 1.5, 0, 1] },
          { ...f, id: 'b', at: '25:00', h: [1, 2, 3] },
          { ...f, id: 'c', at: 5, h: [1, -1, 0, 0] },
        ],
      }),
    );
    expect(S().food[0]).toMatchObject({ at: '14:05', h: [0.5, 1.5, 0, 1] });
    expect(S().food.slice(1).map((x) => [x.at, x.h])).toEqual([[undefined, undefined], [undefined, undefined]]);
  });

  it('setDeltaMeso eksport/import qilinadi va reset da tozalanadi', () => {
    useStore.setState({ setDelta: { chest: 2 }, setDeltaMeso: 1 });
    const json = exportData();
    expect(JSON.parse(json).setDeltaMeso).toBe(1);
    S().reset();
    expect(S().setDeltaMeso).toBeUndefined();
    expect(S().importData(json)).toBe(true);
    expect(S().setDelta).toEqual({ chest: 2 });
    expect(S().setDeltaMeso).toBe(1);
  });

  it('import akkauntdan chiqarmaydi va tiklangan hujjatlarni tahrirlangan deb belgilaydi', () => {
    S().setAccount(acc);
    S().setSync({ cursor: 42, hashes: { 'profile:me': 'x' }, stamps: { 'profile:me': 1 } });
    S().importData(exportData());
    expect(S().account?.user.id).toBe('u');
    expect(S().sync.uid).toBe('u');
    expect(S().sync.forceLocal).toBe(true);
    expect(S().sync.edited?.['profile:me']).toBeGreaterThan(0);
  });

  it('buzilgan saqlangan holat tiklanadi (ErrorBoundary)', () => {
    const st = JSON.parse(JSON.stringify(S()));
    st.logs = { a: 1 };
    st.food = [{ id: 'f', date: '2026-10-29', meal: 0, name: 'Non', kcal: 200, p: 1, f: 1, c: 1 }, 'junk'];
    st.active = { log: { id: 'x' }, plan: 3, index: 0 };
    st.account = acc;
    const fixed = repairState(st);
    expect(fixed.logs).toEqual([]);
    expect((fixed.food as { id: string }[]).map((f) => f.id)).toEqual(['f']);
    expect(fixed.active).toBeNull();
    expect(fixed.account).toEqual(acc);
    expect((fixed.profile as Profile).name).toBe('T');
  });
});

describe('kaloriya tuzatishi', () => {
  it('chegaralanadi va o‘zgartirilgan sana yoziladi; importda ham chegaralanadi', () => {
    S().setKcalAdjust(-5000);
    expect(S().kcalAdjust).toBe(clampKcalAdjust(-5000));
    expect(S().kcalAdjustAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    const json = JSON.parse(exportData());
    expect(json.kcalAdjustAt).toBe(S().kcalAdjustAt);
    expect(S().importData(JSON.stringify({ ...json, kcalAdjust: 9999 }))).toBe(true);
    expect(S().kcalAdjust).toBe(clampKcalAdjust(9999));
  });
});

describe('akkaunt', () => {
  it('chiqishda sinxron holati saqlanadi, boshqa akkauntda — boshidan', () => {
    S().setAccount(acc);
    S().setSync({ cursor: 7, hashes: { 'profile:me': 'h' } });
    S().setAccount(null);
    expect(S().sync.cursor).toBe(7);
    expect(S().sync.uid).toBe('u');
    S().setAccount(acc);
    expect(S().sync.cursor).toBe(7);
    S().setAccount(null);
    S().setAccount({ ...acc, user: { ...acc.user, id: 'other' } });
    expect(S().sync.cursor).toBe(0);
    expect(S().sync.hashes).toEqual({});
  });
});

describe('dastur', () => {
  afterEach(() => vi.useRealTimers());

  it('o‘tgan kunga doimiy ko‘chirish shu haftani o‘zgartirmaydi, keyingi haftadan amal qiladi', () => {
    // 2026-12-10 — payshanba (3); 3 kunlik dastur: Du(0) · Ch(2) · Ju(4)
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-10T10:00:00'));
    const fri = S().program!.days.find((d) => d.weekday === 4)!;
    const mon = S().program!.days.find((d) => d.weekday === 0)!;
    S().moveDay(fri.id, 0);
    expect(S().program!.days.find((d) => d.id === fri.id)!.weekday).toBe(0);
    expect(S().weekMoves).toEqual({ week: '2026-12-07', moves: { [fri.id]: 4, [mon.id]: 0 } });
    // kelasi kunlar orasida — darhol, shu haftaga ham
    S().reset();
    S().setProfile(profile);
    const wed = S().program!.days.find((d) => d.weekday === 2)!;
    vi.setSystemTime(new Date('2026-12-08T10:00:00')); // seshanba
    S().moveDay(wed.id, 5);
    expect(S().weekMoves).toBeUndefined();
  });

  it('qayta tuzilganda doimiy almashtirish saqlanadi (kunlar soni va hafta kunlari o‘zgarmasa)', () => {
    const [d1, d2] = S().program!.days;
    const [w1, w2] = [d1.weekday, d2.weekday];
    S().moveDay(d1.id, w2);
    S().regenerate();
    const days = S().program!.days;
    expect(days.find((d) => d.id === d1.id)!.weekday).toBe(w2);
    expect(days.find((d) => d.id === d2.id)!.weekday).toBe(w1);
    // hafta kunlari o'zgarsa — yangi tartib (eski joylashuv qo'llanmaydi)
    S().setProfile({ ...S().profile!, daysPerWeek: 4, trainingDays: [0, 1, 3, 4] });
    expect(S().program!.days.map((d) => d.weekday).sort()).toEqual([0, 1, 3, 4]);
  });

  it('band hafta kuniga ko‘chirilsa — kunlar o‘rin almashadi', () => {
    const [d1, d2] = S().program!.days;
    S().moveDay(d2.id, d1.weekday);
    const days = S().program!.days;
    expect(days.find((d) => d.id === d2.id)!.weekday).toBe(d1.weekday);
    expect(days.find((d) => d.id === d1.id)!.weekday).toBe(d2.weekday);
    expect(new Set(days.map((d) => d.weekday)).size).toBe(days.length);
  });
});

describe('dastur tahriri (audit #4)', () => {
  it('kunga bir mashq ikki marta qo‘shilmaydi va boshqa mashq uning o‘rniga almashtirilmaydi', () => {
    const day = S().program!.days[0];
    const n = day.exercises.length;
    S().addPlanned(day.id, 'face-pull');
    S().addPlanned(day.id, 'face-pull');
    let d = S().program!.days.find((x) => x.id === day.id)!;
    expect(d.exercises.length).toBe(n + 1);
    const first = d.exercises[0].exerciseId;
    S().swapExercise(day.id, 0, 'face-pull');
    d = S().program!.days.find((x) => x.id === day.id)!;
    expect(d.exercises[0].exerciseId).toBe(first);
  });

  it('kun o‘chirilganda/qo‘shilganda profildagi kunlar soni dasturdagi kunlar bilan bir xil', () => {
    const days = S().program!.days;
    for (const d of days.slice(1)) S().removeDay(d.id);
    expect(S().program!.days.length).toBe(1);
    expect(S().profile!.daysPerWeek).toBe(1);
    expect(S().profile!.trainingDays.length).toBe(1);
  });
});

describe('2026-11-28 to‘liq audit (store)', () => {
  it('«Set qo‘shish» bo‘sh set yaratadi — bajarilmagan set to‘ldirilgan deb saqlanmaydi', () => {
    const day = S().program!.days[0];
    S().startWorkout(day, day.exercises);
    S().updateSet(0, 0, { kg: 40, reps: 8, done: true });
    S().addSet(0);
    const sets = S().active!.log.exercises[0].sets;
    expect(sets[sets.length - 1]).toMatchObject({ kg: 0, reps: 0, done: false });
  });

  it('jadvalda: o‘z vazni mashqida faqat takror yozilgan set ham «to‘ldirilgan»; 0 takrorli set saqlanmaydi', () => {
    S().startWorkout({ id: 'q', title: 'Q', focus: '', weekday: 0, exercises: [], estMin: 30 }, [
      { exerciseId: 'push-up', sets: 2, repMin: 8, repMax: 12, rir: 2, restSec: 60 },
      { exerciseId: 'bench-press', sets: 2, repMin: 8, repMax: 12, rir: 2, restSec: 60 },
    ]);
    const a = S().active!;
    const pu = a.log.exercises.findIndex((e) => e.exerciseId === 'push-up');
    const bp = a.log.exercises.findIndex((e) => e.exerciseId === 'bench-press');
    const w = (i: number) => S().active!.log.exercises[i].sets.findIndex((x) => !x.warmup);
    S().updateSet(pu, w(pu), { reps: 12 });
    S().updateSet(bp, w(bp), { reps: 8 }); // vazn yozilmagan — to'ldirilmagan
    expect(S().markFilledDone()).toBe(1);
    S().updateSet(bp, w(bp), { done: true }); // 0 kg, takror bor — saqlanadi
    S().updateSet(bp, w(bp) + 1, { done: true, reps: 0 });
    const log = S().finishWorkout()!;
    const sets = log.exercises.flatMap((e) => e.sets);
    expect(sets.every((x) => x.reps > 0)).toBe(true);
    expect(sets.length).toBe(2);
  });

  it('katalogda yo‘q mashq mashg‘ulotga kirmaydi (sahifa yiqilmasin)', () => {
    const day = S().program!.days[0];
    S().startWorkout(day, [...day.exercises, { exerciseId: 'olib-tashlangan-mashq', sets: 3, repMin: 8, repMax: 12, rir: 2, restSec: 90 }]);
    const ids = S().active!.log.exercises.map((e) => e.exerciseId);
    expect(ids).not.toContain('olib-tashlangan-mashq');
    expect(S().active!.plan.length).toBe(ids.length);
  });

  it('boshqa akkauntga kirilganda oldingi egasining ma’lumoti qurilmada qolmaydi (yangi akkauntga yuborilmaydi)', () => {
    S().setAccount(acc);
    S().setAccount(null);
    S().setAccount({ ...acc, user: { ...acc.user, id: 'boshqa' } });
    expect(S().profile).toBeNull();
    expect(S().logs).toEqual([]);
    expect(S().sync.uid).toBe('boshqa');
  });

  it('akkaunt o‘chirilib, qayta ro‘yxatdan o‘tilsa (yangi id) — telefondagi ma’lumot qoladi va qaytadan yuboriladi', () => {
    S().setAccount(acc);
    S().setSync({ cursor: 7, hashes: { 'profile:me': 'h' } });
    const logs = S().logs.length;
    S().accountDeleted();
    expect(S().account).toBeNull();
    expect(S().sync.uid).toBeUndefined();
    S().setAccount({ ...acc, user: { ...acc.user, id: 'yangi' } });
    expect(S().profile).not.toBeNull();
    expect(S().logs.length).toBe(logs);
    expect(S().sync.cursor).toBe(0);
    expect(S().sync.hashes).toEqual({});
    expect(S().sync.uid).toBe('yangi');
  });
});

describe('mashg‘ulot oynasi ko‘rinishi (2026-11-29)', () => {
  it('jadval ko‘rinishi tanlovi saqlanadi, noto‘g‘ri qiymat tashlanadi', () => {
    expect(sanitizeSettings({ woTable: true }).woTable).toBe(true);
    expect(sanitizeSettings({ woTable: false }).woTable).toBe(false);
    expect('woTable' in sanitizeSettings({ woTable: 'ha' })).toBe(false);
    // berilmasa — «Bitta yondashuv» ko'rinishi (oddiy)
    expect(sanitizeSettings({}).woTable).toBeUndefined();
  });
  it('setSettings jadval tanlovini o‘zgartiradi', () => {
    useStore.getState().setSettings({ woTable: true });
    expect(useStore.getState().settings.woTable).toBe(true);
    useStore.getState().setSettings({ woTable: false });
    expect(useStore.getState().settings.woTable).toBe(false);
  });
});

describe('o‘z to‘plamlari', () => {
  const pe = { exerciseId: 'bw-squat', sets: 3, repMin: 10, repMax: 12, rir: 2, restSec: 60 };
  const mk = (id: string, title = 'Oyoq') => ({ id, title, exercises: [pe], createdAt: '2026-12-01T00:00:00.000Z', updatedAt: '2026-12-01T00:00:00.000Z' });

  it('saqlash: nom qirqiladi, katalogda yo‘q mashq tashlanadi, o‘zgartirilgan vaqt yangilanadi', () => {
    expect(S().saveMyRoutine({ ...mk('m1', '  ' + 'x'.repeat(100)), exercises: [pe, { ...pe, exerciseId: 'yoq-mashq' }] })).toBe(true);
    const m = S().myRoutines.m1;
    expect(m.title.length).toBe(60);
    expect(m.exercises.map((x) => x.exerciseId)).toEqual(['bw-squat']);
    expect(m.updatedAt > m.createdAt).toBe(true);
    // tahrir: o'sha id ustiga yoziladi
    expect(S().saveMyRoutine({ ...m, title: 'Yangi nom', exercises: [] })).toBe(true);
    expect(Object.keys(S().myRoutines)).toEqual(['m1']);
    expect(S().myRoutines.m1).toMatchObject({ title: 'Yangi nom', exercises: [] });
    // bo'sh nom — standart nom
    S().saveMyRoutine({ ...m, title: '   ' });
    expect(S().myRoutines.m1.title).toBe('Mening to‘plamim');
  });

  it('chegara: 50 tadan ortiq yangi to‘plam saqlanmaydi, mavjudini tahrirlash mumkin', () => {
    for (let i = 0; i < MAX_MY_ROUTINES; i++) expect(S().saveMyRoutine(mk(`m${i}`))).toBe(true);
    expect(S().saveMyRoutine(mk('ortiqcha'))).toBe(false);
    expect(Object.keys(S().myRoutines)).toHaveLength(MAX_MY_ROUTINES);
    expect(S().saveMyRoutine({ ...mk('m0'), title: 'Tahrir' })).toBe(true);
    expect(S().myRoutines.m0.title).toBe('Tahrir');
  });

  it('o‘chirish, zaxira va reset', () => {
    S().saveMyRoutine(mk('a'));
    S().saveMyRoutine(mk('b', 'Qo‘l'));
    S().removeMyRoutine('a');
    expect(Object.keys(S().myRoutines)).toEqual(['b']);
    const json = exportData();
    expect(Object.keys(JSON.parse(json).myRoutines)).toEqual(['b']);
    S().reset();
    expect(S().myRoutines).toEqual({});
    expect(S().importData(json)).toBe(true);
    expect(S().myRoutines.b).toMatchObject({ id: 'b', title: 'Qo‘l', exercises: [pe] });
  });

  it('bozorlik: tanlov saqlanadi, nusxadan tiklanadi, buzuq qiymat tozalanadi', () => {
    S().setShopping({ people: 3, pick: { beef: false } });
    S().setShopping({ got: ['egg'], own: { x1: 'Choy' } });
    expect(S().shopping).toEqual({ days: 7, people: 3, pick: { beef: false }, got: ['egg'], own: { x1: 'Choy' } });
    const json = exportData();
    useStore.setState({ shopping: undefined });
    expect(S().importData(json)).toBe(true);
    expect(S().shopping).toMatchObject({ people: 3, got: ['egg'] });
    const bad = JSON.stringify({ ...JSON.parse(json), shopping: { days: 'x', people: 999, pick: { a: 1, b: true }, got: [1, 'egg', 'egg'], own: { a: 1, x1: ' ', x2: 'Tuz' } } });
    expect(S().importData(bad)).toBe(true);
    expect(S().shopping).toEqual({ days: 7, people: 12, pick: { b: true }, got: ['egg'], own: { x2: 'Tuz' } });
    useStore.setState({ shopping: undefined });
  });

  it('buzuq nusxa (bulut yoki zaxira) tozalanadi: noto‘g‘ri yozuv, buzuq mashq, ortiqcha maydon', () => {
    const out = sanitizeMyRoutines({
      ok: { id: 'boshqa', title: ' Yelka ', exercises: [pe, { exerciseId: 5 }, { ...pe, sets: 0 }, { ...pe, repMin: 12, repMax: 8 }, 'x'], createdAt: '2026-12-01', evil: 1 },
      noTitle: { exercises: [] },
      notObj: 5,
      noList: { title: 'A', exercises: 'x' },
    });
    expect(Object.keys(out)).toEqual(['ok']);
    // id — kalitdan; ortiqcha maydon tashlanadi
    expect(out.ok).toEqual({ id: 'ok', title: 'Yelka', exercises: [pe], createdAt: '2026-12-01', updatedAt: '2026-12-01' });
    expect(sanitizeMyRoutines(null)).toEqual({});
    expect(sanitizeMyRoutines([mk('a')])).toEqual({});
    const many = Object.fromEntries(Array.from({ length: 80 }, (_, i) => [`m${i}`, mk(`m${i}`)]));
    expect(Object.keys(sanitizeMyRoutines(many))).toHaveLength(MAX_MY_ROUTINES);
  });
});
