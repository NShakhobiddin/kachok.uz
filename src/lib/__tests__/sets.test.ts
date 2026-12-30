import { describe, expect, it } from 'vitest';
import { EQUIPMENT, EQUIPMENT_PRESETS } from '../../data/catalog';
import { EXERCISE_MAP } from '../../data/exercises';
import { CATALOG_ON } from '../../data/katalog';
import { ROUTINES, ROUTINE_MAP } from '../../data/routines';
import { hasEquipment, isSafe } from '../../engine/program';
import {
  MEN_PICKS,
  MEN_SEC,
  MEN_SECS,
  MEN_STEPS,
  GEAR_NAME,
  STRENGTH_SEC,
  STRENGTH_STEPS,
  WOMEN_PICKS,
  WOMEN_SEC,
  WOMEN_SECS,
  WOMEN_STEPS,
  MY_TITLE_MAX,
  SET_GROUPS,
  copyOfRoutine,
  focusOf,
  gearList,
  gearText,
  groupOf,
  groupRoutines,
  groupVisible,
  hasGym,
  heroRoutine,
  heroRoutines,
  inGroup,
  inPlace,
  isSetGroup,
  isShort,
  legacySet,
  menSec,
  menSecList,
  menSteps,
  placeOf,
  momStages,
  myRoutineExercises,
  myRoutineMinutes,
  newMyRoutine,
  nextMyTitle,
  placeCount,
  recommendRoutines,
  routinePlan,
  routineRows,
  setHref,
  splitGear,
  strengthInfo,
  strengthSteps,
  womenSec,
  womenSecList,
  womenSteps,
} from '../sets';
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

describe('guruhlar', () => {
  it('har to‘plam kamida bitta guruhda; har guruhda to‘plam bor; «Ayollar uchun» — har xil turdagi', () => {
    for (const r of ROUTINES) expect(SET_GROUPS.some((g) => inGroup(r, g)), r.id).toBe(true);
    // kardio to'plamlari katalog mashqlari bilan: katalogsiz yig'ilishda ko'rsatilmaydi
    for (const g of SET_GROUPS) expect(groupRoutines(g).length, g).toBeGreaterThanOrEqual(CATALOG_ON ? 4 : g === 'cardio' ? 0 : 3);
    const women = groupRoutines('women');
    // ayollar belgili to'plamlar va WOMEN_PICKS dagi umumiy to'plamlar (uyda boshlash, yurish)
    expect(women.every((r) => r.women || Object.values(WOMEN_PICKS).flat().includes(r.id))).toBe(true);
    expect(new Set(women.map((r) => r.kind)).size).toBeGreaterThanOrEqual(3);
    // ayollarning sog'liq to'plamlari umumiy «Sog‘liq»da takrorlanmaydi
    expect(groupRoutines('health').some((r) => r.women)).toBe(false);
    // to'plam o'z guruhida chiqadi (sarlavha va «orqaga» shu guruhga)
    for (const r of ROUTINES) expect(inGroup(r, groupOf(r)), r.id).toBe(true);
    expect(isSetGroup('strength') && isSetGroup('women')).toBe(true);
    expect(isSetGroup('gym') || isSetGroup('mine') || isSetGroup(null)).toBe(false);
  });
  it('joy: zalda — zal, tezkor va hamma kardio; uyda — uy, tezkor va trenajyorsiz kardio; qolganlari joydan qat’i nazar', () => {
    const gym = groupRoutines('strength', 'gym');
    const home = groupRoutines('strength', 'home');
    expect(gym.some((r) => r.kind === 'home') || home.some((r) => r.kind === 'gym')).toBe(false);
    expect(gym.filter((r) => r.kind === 'express')).toEqual(home.filter((r) => r.kind === 'express'));
    expect(groupRoutines('strength').length).toBe(new Set([...gym, ...home]).size);
    expect(groupRoutines('cardio', 'gym')).toEqual(groupRoutines('cardio'));
    expect(groupRoutines('cardio', 'home').every((r) => !r.needs.includes('cardio'))).toBe(true);
    for (const g of ['stretch', 'health', 'women', 'men'] as const) expect(groupRoutines(g, 'home')).toEqual(groupRoutines(g, 'gym'));
    // joy raqami: shu joyda va shu jinsda bosh oynadagi guruhlarda ochiladigan to'plamlar (jinsga xos guruh — har ikki joyda)
    for (const sex of ['female', 'male', null] as const)
      for (const at of ['gym', 'home'] as const) {
        const n = placeCount(at, sex);
        expect(n).toBe(ROUTINES.filter((r) => SET_GROUPS.some((g) => groupVisible(g, sex) && groupRoutines(g, at).includes(r))).length);
        expect(n).toBeLessThan(ROUTINES.length);
      }
    // jinsga xos sog'liq to'plamlari boshqa jins raqamiga kirmaydi
    const momN = ROUTINES.filter((r) => r.kind === 'health' && r.women).length;
    const menN = ROUTINES.filter((r) => r.men).length;
    expect(placeCount('gym', 'female') - placeCount('gym', null)).toBeGreaterThanOrEqual(momN);
    expect(placeCount('gym', 'male') - placeCount('gym', null)).toBeGreaterThanOrEqual(menN);
    expect(inPlace(ROUTINE_MAP['stretch-full'] ?? ROUTINES.find((r) => r.kind === 'stretch')!, 'home')).toBe(true);
  });
  it('qatordagi joy belgisi: zal yoki uy to‘plami — o‘z joyi; tezkor, cho‘zilish, sog‘liq — belgisiz', () => {
    for (const r of ROUTINES) {
      const p = placeOf(r);
      if (r.kind === 'gym') expect(p, r.id).toBe('gym');
      else if (r.kind === 'home') expect(p, r.id).toBe('home');
      else if (r.kind !== 'cardio') expect(p, r.id).toBeNull();
      if (p) expect(inPlace(r, p) && !inPlace(r, p === 'gym' ? 'home' : 'gym'), r.id).toBe(true);
    }
  });
  it('Kuch filtrlari: qism, 15 daqiqagacha (avvalgi «Tezkor»)', () => {
    const strength = groupRoutines('strength');
    expect(strength.filter((r) => r.kind === 'express').every(isShort)).toBe(true);
    for (const f of ['full', 'upper', 'lower'] as const) expect(strength.some((r) => focusOf(r) === f), f).toBe(true);
    expect(focusOf({ ...strength[0], focus: 'glutes' })).toBe('lower');
    expect(focusOf({ ...strength[0], focus: 'push' })).toBe('upper');
  });
  it('Kuch qism sahifasi: 1-qadam — oson, shu joyda va shu qismda; har to‘plam bir marta; izoh joyga qarab', () => {
    const FOCUSES = ['full', 'upper', 'lower', 'core'] as const;
    for (const f of FOCUSES)
      for (const at of ['gym', 'home'] as const) {
        const plan = STRENGTH_STEPS[f][at];
        // qadamdagi to'plam — shu qismda va shu joyda (boshqa joyning to'plami ro'yxatga tushmaydi)
        for (const id of [...plan.first, ...plan.next]) {
          if (CATALOG_ON) expect(ROUTINE_MAP[id], id).toBeTruthy();
          const r = ROUTINE_MAP[id];
          if (!r) continue;
          expect(focusOf(r), `${f}/${at}/${id}`).toBe(f);
          expect(inPlace(r, at), `${f}/${at}/${id}`).toBe(true);
          expect(groupRoutines('strength').includes(r), id).toBe(true);
        }
        const all = groupRoutines('strength', at);
        const st = strengthSteps(all, f, at);
        if (CATALOG_ON) expect(st, `${f}/${at}`).toBeTruthy();
        if (!st) continue;
        // uyda yuqori tana: oson to'plamlarning hammasiga turnik yoki lenta kerak — 1-qadam jihozsiz bo'lsin (o'rta daraja)
        expect(st.start.level, `${f}/${at}`).toBe(f === 'upper' && at === 'home' ? 2 : 1);
        expect(st.start.id, `${f}/${at}`).toBe(plan.first[0]);
        if (at === 'home') expect(st.start.needs, f).toEqual([]);
        expect(st.easy.every((r) => r.level === 1) && st.more.every((r) => r.level > 1)).toBe(true);
        const ids = [st.start, ...st.next, ...st.easy, ...st.more].map((r) => r.id);
        expect(new Set(ids).size, `${f}/${at}`).toBe(ids.length);
        expect([...ids].sort(), `${f}/${at}`).toEqual(all.filter((r) => focusOf(r) === f).map((r) => r.id).sort());
        const info = strengthInfo(f, at);
        expect(info.name && info.sub && info.why && info.next, `${f}/${at}`).toBeTruthy();
        expect(info.why).toBe(plan.why);
      }
    expect(FOCUSES.map((f) => STRENGTH_SEC[f].name)).toEqual(['Butun tana', 'Yuqori tana', 'Oyoq va dumba', 'Qorin']);
  });
  it('eski manzillar yangi guruhga olib boradi; to‘plamdan orqaga — o‘z guruhiga', () => {
    expect(legacySet('gym')).toEqual({ set: 'strength', at: 'gym' });
    expect(legacySet('home')).toEqual({ set: 'strength', at: 'home' });
    expect(legacySet('express')).toEqual({ set: 'strength', q: '1' });
    expect(legacySet('women') ?? legacySet('stretch') ?? legacySet(null)).toBeNull();
    for (const r of ROUTINES) {
      const q = new URLSearchParams(setHref(r).split('?')[1]);
      expect(isSetGroup(q.get('set')), r.id).toBe(true);
    }
  });
});

describe('jinsga xos guruhlar', () => {
  it('«Ayollar uchun» — faqat ayol profilida, «Polvon» — faqat erkak profilida, profil yo‘q — hech biri', () => {
    expect(groupVisible('women', 'female') && groupVisible('men', 'male')).toBe(true);
    expect(groupVisible('women', 'male') || groupVisible('men', 'female')).toBe(false);
    expect(groupVisible('women', null) || groupVisible('men', undefined)).toBe(false);
    for (const g of ['strength', 'cardio', 'stretch', 'health'] as const) expect(groupVisible(g, 'male') && groupVisible(g, 'female') && groupVisible(g, null)).toBe(true);
  });
  it('Polvon (erkaklar): 5 bo‘lim, har to‘plam bitta bo‘limda, sog‘liq to‘plamlari faqat shu yerda, manbali', () => {
    const men = groupRoutines('men');
    for (const r of men) expect(MEN_SECS.includes(menSec(r)!), r.id).toBe(true);
    expect(MEN_SECS.reduce((a, s) => a + menSecList(men, s).length, 0)).toBe(men.length);
    // MEN_PICKS dagi har id — mavjud to'plam (katalogsiz yig'ilishda kardio katalog mashqlari bilan yo'q bo'lishi mumkin)
    for (const id of Object.values(MEN_PICKS).flat()) if (CATALOG_ON) expect(ROUTINE_MAP[id], id).toBeTruthy();
    expect(menSecList(men, 'shape')[0]?.id).toBe('gym-full-start');
    const health = men.filter((r) => r.men);
    expect(health.map((r) => r.id)).toEqual(['health-men-pelvic', 'health-men-40'].filter((id) => ROUTINE_MAP[id]));
    expect(health.length).toBeGreaterThan(0);
    for (const r of health) {
      expect(r.kind === 'health' && !!r.health?.source && r.health.stop.length > 0 && r.health.caution.length > 0, r.id).toBe(true);
      expect(groupOf(r)).toBe('men');
      expect(setHref(r)).toBe('/library?set=men');
      expect(inGroup(r, 'health') || inGroup(r, 'women')).toBe(false);
    }
    // umumiy to'plamlar o'z guruhida ham chiqadi (V-shakl — Kuch'da), erkak belgisisiz
    expect(inGroup(ROUTINE_MAP['gym-vshape'], 'strength') && !ROUTINE_MAP['gym-vshape'].men).toBe(true);
    if (CATALOG_ON) expect(men.length).toBe(21);
  });
  it('Polvon maqsad sahifasi: 1-qadam — oson va joyga mos, har to‘plam bir marta, sog‘liqda qadamlar yo‘q', () => {
    const men = groupRoutines('men');
    for (const id of Object.values(MEN_STEPS).flatMap((st) => [...st!.first, ...st!.next])) {
      if (CATALOG_ON) expect(ROUTINE_MAP[id], id).toBeTruthy();
      if (ROUTINE_MAP[id]) expect(men.includes(ROUTINE_MAP[id]), id).toBe(true);
    }
    for (const s of MEN_SECS)
      for (const at of ['gym', 'home'] as const) {
        const st = menSteps(men, s, at);
        if (s === 'health') {
          expect(st).toBeNull();
          continue;
        }
        if (!st) continue;
        expect(st.start.level, `${s}/${at}`).toBe(1);
        expect(st.easy.every((r) => r.level === 1) && st.more.every((r) => r.level > 1)).toBe(true);
        // har to'plam to'rt qismdan birida, faqat bir marta
        const ids = [st.start, ...st.next, ...st.easy, ...st.more].map((r) => r.id);
        expect(new Set(ids).size, s).toBe(ids.length);
        expect([...ids].sort(), s).toEqual(menSecList(men, s).map((r) => r.id).sort());
        expect(MEN_SEC[s].why && MEN_SEC[s].next, s).toBeTruthy();
      }
    // qorin: zalda — qiya yo'lakcha, uyda — sakrashsiz kardio
    if (CATALOG_ON) {
      expect(menSteps(men, 'belly', 'gym')?.start.id).toBe('cardio-12-3-30');
      expect(menSteps(men, 'belly', 'home')?.start.id).toBe('cardio-low-impact');
      expect(menSteps(men, 'shape', 'home')?.start.id).toBe('gym-full-start');
    }
  });
  it('Polvon nomlari sodda: jargon yo‘q (5×5, V-shakl, itarish/tortish kuni, 12–3–30)', () => {
    for (const r of groupRoutines('men')) expect(r.title, r.id).not.toMatch(/5×5|V-shakl|Itarish|Tortish kuni|12–3–30|HIIT/i);
  });
});

describe('Ayollar uchun: bo‘limlar va onalik', () => {
  it('onalik bosqichlari: homiladorlikda 3 ta, tug‘ruqdan keyin 4 ta — hammasi sog‘liq to‘plami, manbali', () => {
    const { pre, post } = momStages();
    expect(pre.map((r) => r.id)).toEqual(['health-preg-1', 'health-pregnancy', 'health-preg-prep'].filter((id) => ROUTINE_MAP[id]));
    expect(post.map((r) => r.id)).toEqual(['health-pp-early', 'health-postpartum', 'health-pp-strong', 'health-mom-posture'].filter((id) => ROUTINE_MAP[id]));
    for (const r of [...pre, ...post]) {
      expect(r.kind === 'health' && r.women && !!r.health?.source && r.health.stop.length > 0, r.id).toBe(true);
      expect(womenSec(r)).toBe('mom');
      expect(setHref(r)).toBe('/library?set=women&sec=mom');
    }
    if (CATALOG_ON) expect(pre.length + post.length).toBe(7);
  });
  it('har ayollar to‘plami bitta bo‘limda: dumba va oyoq, qomat, yengil kunlar, menopauza', () => {
    const women = groupRoutines('women');
    const by = (s: string) => women.filter((r) => womenSec(r) === s);
    expect(by('legs').every((r) => ['glutes', 'lower'].includes(r.focus ?? ''))).toBe(true);
    expect(by('light').every((r) => r.kind === 'stretch' || r.kind === 'cardio')).toBe(true);
    if (CATALOG_ON) expect(by('meno').map((r) => r.id)).toEqual(['health-meno']);
    for (const s of ['legs', 'shape', 'light']) expect(by(s).length, s).toBeGreaterThan(0);
  });
  it('Ayollar uchun maqsad sahifasi: 1-qadam — oson va joyga mos, har to‘plam bir marta; onalik va menopauzada qadamlar yo‘q', () => {
    const women = groupRoutines('women');
    for (const id of [...Object.values(WOMEN_PICKS).flat(), ...Object.values(WOMEN_STEPS).flatMap((st) => [...st!.first, ...st!.next])]) {
      if (CATALOG_ON) expect(ROUTINE_MAP[id], id).toBeTruthy();
      if (ROUTINE_MAP[id]) expect(women.includes(ROUTINE_MAP[id]), id).toBe(true);
    }
    // umumiy to'plamlar «Ayollar uchun» belgisisiz — Kuch va Kardioda ham o'z joyida
    for (const id of Object.values(WOMEN_PICKS).flat()) if (ROUTINE_MAP[id]) expect(ROUTINE_MAP[id].women, id).toBeFalsy();
    expect(WOMEN_SECS.reduce((a, s) => a + womenSecList(women, s).length, 0)).toBe(women.length);
    for (const s of WOMEN_SECS)
      for (const at of ['gym', 'home'] as const) {
        const st = womenSteps(women, s, at);
        if (s === 'mom' || s === 'meno') {
          expect(st, s).toBeNull();
          continue;
        }
        if (!st) continue;
        expect(st.start.level, `${s}/${at}`).toBe(1);
        expect(st.easy.every((r) => r.level === 1) && st.more.every((r) => r.level > 1)).toBe(true);
        const ids = [st.start, ...st.next, ...st.easy, ...st.more].map((r) => r.id);
        expect(new Set(ids).size, s).toBe(ids.length);
        expect([...ids].sort(), s).toEqual(womenSecList(women, s).map((r) => r.id).sort());
        expect(WOMEN_SEC[s].why && WOMEN_SEC[s].next, s).toBeTruthy();
      }
    if (CATALOG_ON) {
      const start = (s: 'legs' | 'shape' | 'light', at: 'gym' | 'home') => womenSteps(women, s, at)?.start.id;
      expect([start('legs', 'gym'), start('legs', 'home')]).toEqual(['w-glutes-hams', 'home-glutes']);
      expect([start('shape', 'gym'), start('shape', 'home')]).toEqual(['w-full', 'home-beginner']);
      expect([start('light', 'gym'), start('light', 'home')]).toEqual(['cardio-12-3-30', 'cardio-walk']);
      expect(women.length).toBe(24);
    }
  });
  it('yangi to‘plamlardagi mashqlar katalogda bor', () => {
    for (const id of ['health-preg-1', 'health-preg-prep', 'health-pp-early', 'health-pp-strong', 'health-mom-posture', 'health-meno']) {
      const r = ROUTINE_MAP[id];
      if (!r) continue; // katalogsiz yig'ilishda katalog mashqli to'plam ko'rsatilmaydi
      for (const i of r.items) expect(EXERCISE_MAP[i.id], `${id}: ${i.id}`).toBeTruthy();
    }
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
  it('sog‘liq va cho‘zilish to‘plamlarida mashq almashmaydi (shifokor tavsiyasi); mos kelmaydigani belgilanadi va rejaga kirmaydi', () => {
    const p: Profile = { ...base, injuries: ['knee', 'lowerBack', 'wrist', 'shoulder', 'hip', 'neck', 'elbow'] };
    for (const r of ROUTINES.filter((x) => x.kind === 'stretch' || x.kind === 'health')) {
      const rows = routineRows(r, p);
      expect(rows.every((x) => !x.from), r.id).toBe(true);
      expect(rows.map((x) => x.ex.id), r.id).toEqual(r.items.map((i) => i.id));
      for (const x of rows) expect(x.blocked, `${r.id}: ${x.ex.id}`).toBe(isSafe(x.ex, p) ? undefined : 'injury');
      expect(routinePlan(r, p).every((pe) => isSafe(EXERCISE_MAP[pe.exerciseId], p)), r.id).toBe(true);
    }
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
  it('bosh oynadagi bitta tavsiya — tanlangan joydagi kuch to‘plami (zalda zal, uyda uy to‘plami)', () => {
    for (const sex of ['female', 'male'] as const)
      for (const level of ['beginner', 'intermediate', 'advanced'] as const)
        for (const equipment of [[], ['dumbbells'], HOME, ALL] as Profile['equipment'][])
          for (const at of ['gym', 'home'] as const) {
            const r = heroRoutine({ ...base, sex, level, equipment }, at);
            const label = `${sex} ${level} ${equipment.length} ${at}`;
            expect(r, label).toBeTruthy();
            expect(r!.kind, label).toBe(at);
            if (level === 'beginner') expect(r!.level, label).toBeLessThan(3);
            if (sex === 'male') expect(r!.women, label).toBeFalsy();
          }
  });
  it('«Boshqasi»: 5 tagacha nomzod — birinchisi asosiy tavsiya, takrorsiz, hammasi shu joyda; erkakka ayollar to‘plami yo‘q', () => {
    for (const sex of ['female', 'male'] as const)
      for (const level of ['beginner', 'advanced'] as const)
        for (const equipment of [[], HOME, ALL] as Profile['equipment'][])
          for (const at of ['gym', 'home'] as const) {
            const p = { ...base, sex, level, equipment };
            const list = heroRoutines(p, at);
            const label = `${sex} ${level} ${equipment.length} ${at}`;
            expect(list.length, label).toBeGreaterThan(1);
            expect(list.length, label).toBeLessThanOrEqual(5);
            expect(list[0], label).toBe(heroRoutine(p, at));
            expect(new Set(list).size, label).toBe(list.length);
            for (const r of list) expect(r.kind, `${label} ${r.id}`).toBe(at);
            if (sex === 'male') expect(list.some((r) => r.women), label).toBe(false);
          }
  });
});

describe.runIf(CATALOG_ON)('tajribalilar to‘plamlari (3-daraja)', () => {
  const PRO = ['gym-push-pro', 'gym-pull-pro', 'gym-legs-pro', 'gym-core-pro', 'home-turnik-pro'];
  it('beshtasi ham bor, faqat «Tajribalilar uchun» ro‘yxatida; takrorlar mashqning o‘z chegarasida', () => {
    expect(ROUTINES.filter((r) => r.level === 3 && (r.kind === 'gym' || r.kind === 'home')).map((r) => r.id)).toEqual(PRO);
    for (const id of PRO) {
      const r = ROUTINE_MAP[id];
      const st = strengthSteps(groupRoutines('strength', r.kind === 'home' ? 'home' : 'gym'), focusOf(r)!, r.kind === 'home' ? 'home' : 'gym')!;
      expect(st.more.includes(r), id).toBe(true);
      for (const i of r.items) {
        const range = EXERCISE_MAP[i.id].repRange;
        if (range) expect(i.reps![0] >= range[0] && i.reps![1] <= range[1], `${id}: ${i.id}`).toBe(true);
      }
    }
  });
  it('faqat tajribaliga, og‘riq va sog‘liq belgisi bo‘lmasa taklif qilinadi; press uchligi — hech kimga asosiy mashg‘ulot emas', () => {
    for (const level of ['beginner', 'intermediate', 'advanced'] as const)
      for (const equipment of [ALL, HOME, ['pullupBar'] as Profile['equipment']])
        for (const injuries of [[], ['shoulder'], ['hip'], ['lowerBack', 'knee']] as Profile['injuries'][])
          for (const healthFlags of [[], ['0'], ['5']]) {
            const p: Profile = { ...base, level, equipment, injuries, healthFlags };
            const got = [...recommendRoutines(p), ...heroRoutines(p, 'gym'), ...heroRoutines(p, 'home')].map((r) => r.id).filter((id) => PRO.includes(id));
            if (level !== 'advanced' || healthFlags.length || injuries.length) expect(got, `${level} ${injuries} ${healthFlags}`).toEqual([]);
            else expect(got, `${level} ${injuries}`).not.toContain('gym-core-pro');
          }
  });
  it('og‘riqda yuk bilan mashq o‘z vaznidagi yengil mashqqa emas, yuk bilan muqobilga almashadi', () => {
    const swap = (id: string, from: string, injuries: Profile['injuries']) => routineRows(ROUTINE_MAP[id], { ...base, level: 'advanced', equipment: ALL, injuries }).find((x) => x.from?.id === from)?.ex;
    expect(swap('gym-push-pro', 'weighted-dips', ['shoulder'])?.id).toBe('floor-press');
    expect(swap('gym-pull-pro', 'pendlay-row', ['lowerBack'])?.id).toBe('bench-pull');
    for (const [id, from, inj] of [['gym-push-pro', 'weighted-dips', 'wrist'], ['gym-legs-pro', 'front-squat', 'lowerBack'], ['gym-legs-pro', 'front-squat', 'wrist']] as const) expect(swap(id, from, [inj])?.loadType, `${from} ${inj}`).not.toBe('bodyweight');
  });
});

describe('«Uyda»: avval jihozsiz', () => {
  it('jihozli to‘plamlar alohida, hech biri yo‘qolmaydi; zalda ajratilmaydi', () => {
    for (const g of ['strength', 'cardio'] as const) {
      const all = groupRoutines(g, 'home');
      const { free, gear } = splitGear(all, 'home');
      expect(free.every((r) => r.needs.length === 0)).toBe(true);
      expect(gear.every((r) => r.needs.length > 0)).toBe(true);
      expect([...free, ...gear].map((r) => r.id).sort()).toEqual(all.map((r) => r.id).sort());
      // jihoz nomi hamma to'plamda bor (id ko'rinib qolmasin)
      for (const r of gear) expect(r.needs.every((n) => !!GEAR_NAME[n]), r.id).toBe(true);
      const gym = groupRoutines(g, 'gym');
      expect(splitGear(gym, 'gym')).toEqual({ free: gym, gear: [] });
    }
    if (!CATALOG_ON) return;
    const full = splitGear(groupRoutines('strength', 'home').filter((r) => focusOf(r) === 'full'), 'home').gear;
    expect(gearList(full)).toBe('gantel, girya, lenta, turnik');
    expect(gearText(ROUTINE_MAP['home-turnik'])).toBe('Turnik va brusya');
  });
  it('«Sizga mos» uyda: zal profiliga faqat jihozsiz; uy profiliga — jihozsiz yoki o‘zida bor jihoz bilan', () => {
    for (const sex of ['male', 'female'] as const)
      for (const level of ['beginner', 'intermediate', 'advanced'] as const) {
        const gym = heroRoutines({ ...base, sex, level, equipment: ALL }, 'home');
        expect(gym.length, `${sex} ${level}`).toBeGreaterThan(0);
        expect(gym.flatMap((r) => r.needs), `${sex} ${level}`).toEqual([]);
        for (const equipment of [[], ['dumbbells'], ['bands', 'pullupBar']] as Profile['equipment'][]) {
          const list = heroRoutines({ ...base, sex, level, equipment }, 'home');
          expect(list.length, `${sex} ${level} ${equipment}`).toBeGreaterThan(0);
          expect(list.every((r) => r.needs.every((n) => equipment.includes(n))), `${sex} ${level} ${equipment}`).toBe(true);
        }
      }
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
