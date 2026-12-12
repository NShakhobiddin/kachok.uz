import { describe, expect, it } from 'vitest';
import { EQUIPMENT, EQUIPMENT_PRESETS } from '../../data/catalog';
import { EXERCISE_MAP } from '../../data/exercises';
import { CATALOG_ON } from '../../data/katalog';
import { ROUTINES, ROUTINE_MAP } from '../../data/routines';
import { hasEquipment, isSafe } from '../../engine/program';
import { CAT_INFO, MY_TITLE_MAX, catOrder, copyOfRoutine, hasGym, inCat, isSetCat, myRoutineExercises, myRoutineMinutes, newMyRoutine, nextMyTitle, recommendRoutines, routinePlan, routineRows, routinesIn, type SetCat } from '../sets';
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
const ALL = EQUIPMENT.map((e) => e.id);
const HOME = EQUIPMENT_PRESETS.find((x) => x.id === 'home')!.items;
const gymSets = ROUTINES.filter((r) => r.kind === 'gym');

describe('toifalar', () => {
  it('har toifada to‘plam bor; «Ayollar» — har xil turdagi, ayollar uchun belgilanganlari', () => {
    // kardio va ayrim tezkor to'plamlar katalog mashqlari bilan: katalogsiz yig'ilishda ko'rsatilmaydi
    for (const c of Object.keys(CAT_INFO) as SetCat[]) expect(routinesIn(c).length, c).toBeGreaterThanOrEqual(CATALOG_ON ? 4 : c === 'cardio' ? 0 : 3);
    const women = routinesIn('women');
    expect(women.every((r) => r.women)).toBe(true);
    expect(new Set(women.map((r) => r.kind)).size).toBeGreaterThanOrEqual(3);
    // har to'plam o'z turi toifasida chiqadi
    for (const r of ROUTINES) expect(inCat(r, r.kind), r.id).toBe(true);
    expect(isSetCat('gym') && isSetCat('women')).toBe(true);
    expect(isSetCat('mine') || isSetCat(null) || isSetCat(undefined)).toBe(false);
  });
  it('tartib: ayol profilida «Ayollar» birinchi, erkak profilida oxirida', () => {
    expect(catOrder('female')[0]).toBe('women');
    expect(catOrder('male').at(-1)).toBe('women');
    for (const s of ['female', 'male', undefined] as const) expect([...catOrder(s)].sort()).toEqual((Object.keys(CAT_INFO) as SetCat[]).sort());
  });
});

describe('to‘plamni foydalanuvchiga moslash', () => {
  it('to‘liq zalda hech narsa almashmaydi; profilsiz ham — asl mashqlar', () => {
    for (const r of ROUTINES) {
      expect(routineRows(r, { ...base, equipment: ALL }).every((x) => !x.from && !x.blocked), r.id).toBe(true);
      expect(routineRows(r, null).map((x) => x.ex.id), r.id).toEqual(r.items.map((i) => i.id));
    }
  });
  it('gantel va skameyka: zal to‘plamidagi har mashq shu jihozga almashadi yoki «jihoz yo‘q» deb belgilanadi; takror yo‘q', () => {
    const p: Profile = { ...base, equipment: ['dumbbells', 'bench'] };
    for (const r of gymSets) {
      const rows = routineRows(r, p);
      expect(rows.length, r.id).toBe(r.items.length);
      for (const x of rows) {
        if (x.blocked) expect(x.blocked, `${r.id}: ${x.ex.id}`).toBe('equipment');
        else expect(hasEquipment(x.ex, p.equipment), `${r.id}: ${x.ex.id}`).toBe(true);
        expect(x.pe.exerciseId).toBe(x.ex.id);
      }
      const done = rows.filter((x) => !x.blocked).map((x) => x.ex.id);
      expect(new Set(done).size, r.id).toBe(done.length);
    }
    // asosiy mashqlar aniq muqobiliga: shtanga bilan yotib jim → gantel bilan, o'tirish → o'tirishning boshqa turi
    const full = routineRows(ROUTINE_MAP['gym-full-barbell'], p);
    expect(full.find((x) => x.from?.id === 'bench-press')?.ex.id).toBe('db-bench');
    expect(full.find((x) => x.from?.id === 'back-squat')?.ex.pattern).toBe('squat');
    if (CATALOG_ON) expect(full.filter((x) => x.blocked)).toHaveLength(0);
  });
  it('almashtirilgan mashq o‘sha harakat turidan yoki o‘sha mushakdan; set soni saqlanadi', () => {
    const p: Profile = { ...base, equipment: HOME };
    for (const r of gymSets)
      for (const x of routineRows(r, p).filter((y) => y.from)) {
        expect(x.ex.pattern === x.from!.pattern || x.ex.primary.includes(x.from!.primary[0]) || x.from!.primary.includes(x.ex.primary[0]), `${r.id}: ${x.from!.id} → ${x.ex.id}`).toBe(true);
        expect(x.pe.sets, `${r.id}: ${x.ex.id}`).toBe(x.item.sets ?? 3);
        expect(x.ex.kind, x.ex.id).toBeUndefined();
      }
  });
  it('cheklov: mos kelmaydigan mashq rejaga kirmaydi (almashadi yoki tushib qoladi)', () => {
    for (const injury of ['lowerBack', 'wrist', 'shoulder', 'hip'] as const) {
      const p: Profile = { ...base, equipment: ALL, injuries: [injury] };
      for (const r of ROUTINES.filter((x) => x.kind !== 'stretch' && x.kind !== 'health'))
        for (const pe of routinePlan(r, p)) expect(isSafe(EXERCISE_MAP[pe.exerciseId], p), `${injury} · ${r.id}: ${pe.exerciseId}`).toBe(true);
    }
    const rows = routineRows(ROUTINE_MAP['gym-full-barbell'], { ...base, equipment: ALL, injuries: ['lowerBack'] });
    expect(rows.find((x) => x.from?.id === 'back-squat')).toBeTruthy();
    expect(rows.find((x) => x.ex.id === 'bench-press')?.from).toBeUndefined();
  });
  it('uy, tezkor va kardio to‘plamga zal trenajyori qo‘yilmaydi: muqobil faqat to‘plamning o‘z jihozi bilan', () => {
    const p: Profile = { ...base, equipment: ALL, injuries: ['wrist', 'lowerBack', 'hip'] };
    for (const r of ROUTINES.filter((x) => x.kind === 'home' || x.kind === 'express' || x.kind === 'cardio'))
      for (const x of routineRows(r, p).filter((y) => y.from)) expect(hasEquipment(x.ex, r.needs), `${r.id}: ${x.ex.id}`).toBe(true);
  });
  it('sog‘liq va cho‘zilish to‘plamlari o‘zgarmaydi (shifokor tavsiyasi bo‘yicha tuzilgan)', () => {
    const p: Profile = { ...base, injuries: ['knee', 'lowerBack', 'wrist', 'shoulder', 'hip', 'neck', 'elbow'] };
    for (const r of ROUTINES.filter((x) => x.kind === 'stretch' || x.kind === 'health')) expect(routineRows(r, p).every((x) => !x.from && !x.blocked), r.id).toBe(true);
  });
  it('reja: dam va sxema to‘plamdan; 5×5 — chiziqli', () => {
    const plan = routinePlan(ROUTINE_MAP['gym-5x5-a'], { ...base, equipment: ALL });
    expect(plan).toHaveLength(3);
    expect(plan.every((pe) => pe.scheme === 'linear' && pe.sets === 5 && pe.repMin === 5 && pe.repMax === 5 && pe.restSec >= 150)).toBe(true);
    const home = routinePlan(ROUTINE_MAP['home-beginner'], base);
    expect(home.every((pe) => pe.restSec === (ROUTINE_MAP['home-beginner'].rest ?? 45) && !pe.scheme)).toBe(true);
  });
});

describe('«Sizga mos» tavsiyalar', () => {
  const ids = (p: Profile) => recommendRoutines(p).map((r) => r.id);
  it('har profilga 3–4 ta, takrorsiz: kuch, ikkinchi kuch, qisqa va cho‘zilish', () => {
    for (const sex of ['female', 'male'] as const)
      for (const level of ['beginner', 'intermediate', 'advanced'] as const)
        for (const equipment of [[], ['dumbbells'], HOME, ALL] as Profile['equipment'][])
          for (const goal of ['fatLoss', 'muscle', 'strength', 'recomp', 'health'] as const) {
            const out = recommendRoutines({ ...base, sex, level, equipment, goal });
            const label = `${sex} ${level} ${goal} ${equipment.length}`;
            expect(out.length, label).toBeGreaterThanOrEqual(3);
            expect(out.length, label).toBeLessThanOrEqual(4);
            expect(new Set(out).size, label).toBe(out.length);
            expect(out.at(-1)!.kind, label).toBe('stretch');
            expect(out.some((r) => r.kind === (goal === 'fatLoss' && CATALOG_ON ? 'cardio' : 'express')), label).toBe(true);
            // boshlovchiga murakkab to'plam tavsiya qilinmaydi
            if (level === 'beginner') expect(out.every((r) => r.level < 3), label).toBe(true);
          }
  });
  it('zal bor — zal to‘plamlari; zal yo‘q — uy to‘plamlari (yoki o‘zgarishsiz bajarsa bo‘ladigan zal to‘plami)', () => {
    expect(hasGym({ equipment: ALL })).toBe(true);
    expect(hasGym({ equipment: HOME })).toBe(false);
    expect(hasGym({ equipment: ['pullupBar', 'dipBars'] })).toBe(false);
    expect(recommendRoutines({ ...base, equipment: ALL }).slice(0, 2).every((r) => r.kind === 'gym')).toBe(true);
    expect(recommendRoutines(base).slice(0, 2).every((r) => r.kind === 'home')).toBe(true);
    for (const r of recommendRoutines({ ...base, equipment: HOME }).slice(0, 2))
      expect(r.kind === 'home' || routineRows(r, { ...base, equipment: HOME }).every((x) => !x.from && !x.blocked), r.id).toBe(true);
    // jihozsiz foydalanuvchiga jihoz talab qiladigan uy to'plami birinchi chiqmaydi
    expect(recommendRoutines(base)[0].needs).toEqual([]);
  });
  it('ayol profilida ayollar to‘plami bor; erkak profilida — yo‘q', () => {
    for (const equipment of [[], HOME, ALL] as Profile['equipment'][]) {
      expect(recommendRoutines({ ...base, equipment }).some((r) => r.women), String(equipment.length)).toBe(true);
      expect(recommendRoutines({ ...base, sex: 'male', equipment }).some((r) => r.women), String(equipment.length)).toBe(false);
    }
  });
  it('boshlovchiga — butun tana; kuch maqsadida — shtangali asosiy to‘plam; o‘rta darajada — bir-birini to‘ldiradigan juftlik', () => {
    expect(ROUTINE_MAP[ids({ ...base, sex: 'male', equipment: ALL })[0]].focus).toBe('full');
    expect(ids({ ...base, sex: 'male', equipment: ALL, level: 'intermediate', goal: 'strength' })[0]).toMatch(/^gym-(5x5|full-barbell)/);
    const [a, b] = recommendRoutines({ ...base, sex: 'male', equipment: ALL, level: 'intermediate', goal: 'muscle' });
    expect([a.focus, b.focus]).toEqual(['upper', 'lower']);
  });
});

describe('o‘z to‘plamlari', () => {
  it('nom: band bo‘lmagan birinchisi', () => {
    expect(nextMyTitle([])).toBe('Mening to‘plamim');
    expect(nextMyTitle([{ title: 'Mening to‘plamim' }, { title: ' mening to‘plamim 2 ' }])).toBe('Mening to‘plamim 3');
    expect(nextMyTitle([{ title: 'Oyoq' }], 'Oyoq')).toBe('Oyoq 2');
  });
  it('yangi to‘plam: nom va mashqlar soni chegaralanadi', () => {
    const pe = { exerciseId: 'bw-squat', sets: 3, repMin: 10, repMax: 12, rir: 2, restSec: 60 };
    const m = newMyRoutine('  ' + 'x'.repeat(200), Array.from({ length: 80 }, () => pe));
    expect(m.title.length).toBeLessThanOrEqual(MY_TITLE_MAX);
    expect(m.exercises.length).toBe(30);
    expect(newMyRoutine('   ', []).title).toBe('Mening to‘plamim');
    expect(newMyRoutine('A', [pe]).id).not.toBe(newMyRoutine('A', [pe]).id);
  });
  it('tayyor to‘plamdan nusxa: moslangan reja, asl to‘plam belgisi, takrorlanmas nom', () => {
    const p: Profile = { ...base, equipment: ['dumbbells', 'bench'] };
    const r = ROUTINE_MAP['gym-full-barbell'];
    const a = copyOfRoutine(r, p, []);
    expect(a.from).toBe(r.id);
    expect(a.title).toBe(r.title);
    expect(a.exercises).toEqual(routinePlan(r, p));
    expect(a.exercises.some((pe) => pe.exerciseId === 'db-bench')).toBe(true);
    const b = copyOfRoutine(r, p, [a]);
    expect(b.title).toBe(`${r.title} 2`);
    for (const x of ROUTINES) expect(copyOfRoutine(x, null, []).title.length, x.id).toBeLessThanOrEqual(MY_TITLE_MAX);
  });
  it('vaqt va mashqlar: katalogda yo‘q mashq ko‘rsatilmaydi', () => {
    const pe = { exerciseId: 'bw-squat', sets: 3, repMin: 10, repMax: 12, rir: 2, restSec: 60 };
    const m = newMyRoutine('A', [pe, { ...pe, exerciseId: 'yoq-mashq' }, { ...pe, exerciseId: 'push-up' }]);
    expect(myRoutineExercises(m).map((x) => x.ex.id)).toEqual(['bw-squat', 'push-up']);
    expect(myRoutineMinutes(m)).toBeGreaterThan(5);
    expect(myRoutineMinutes(newMyRoutine('B', []))).toBe(1);
  });
});
