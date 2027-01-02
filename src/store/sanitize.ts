// Zaxira fayli va qurilmada saqlangan holatni tekshirish: noto'g'ri tuzilma (qo'lda tahrirlangan yoki boshqa
// versiyadagi fayl) ilovani buzib qo'ymasin. Faqat exportData yozadigan kalitlar qabul qilinadi.
import { clampKcalAdjust } from '../engine/nutrition';
import { GROUP_ORDER } from '../data/catalog';
import { EXERCISE_MAP } from '../data/exercises';
import { retiredTo } from '../data/retired';
import { isClock } from '../lib/date';
import type { WeekMoves } from '../engine/today';
import type { ActiveWorkout, DayTargets } from './useStore';
import type { BodyEntry, ExerciseLog, FoodEntry, MuscleGroup, MyRoutine, PlannedExercise, Profile, Program, SetLog, Shopping, WorkoutDay, WorkoutLog, UserGoal } from '../types';

type Obj = Record<string, unknown>;
export const isObj = (v: unknown): v is Obj => !!v && typeof v === 'object' && !Array.isArray(v);
const isStr = (v: unknown): v is string => typeof v === 'string';
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const strs = (v: unknown): string[] => (Array.isArray(v) ? v.filter(isStr) : []);
const optNum = (v: unknown) => (isNum(v) ? v : undefined);
const optStr = (v: unknown) => (isStr(v) ? v : undefined);
const isDate = (v: unknown): v is string => isStr(v) && !Number.isNaN(Date.parse(v));
const pick = <T extends string>(v: unknown, ok: readonly T[], def: T): T => (ok as readonly unknown[]).includes(v) ? (v as T) : def;

/** Zaxirada saqlanadigan (exportData yozadigan) kalitlar */
export const BACKUP_KEYS = [
  'profile',
  'program',
  'logs',
  'body',
  'food',
  'water',
  'shopping',
  'stretchLog',
  'readiness',
  'lessonsDone',
  'kcalAdjust',
  'kcalAdjustAt',
  'setDelta',
  'setDeltaMeso',
  'seenAchievements',
  'settings',
  'exNotes',
  'goals',
  'myRoutines',
] as const;

export const DEFAULT_SETTINGS = { sound: true, vibrate: true, showRir: true, barKg: 20 };

export function sanitizeProfile(v: unknown): Profile | undefined {
  if (!isObj(v)) return undefined;
  if (!isNum(v.weightKg) || !isNum(v.heightCm) || !isNum(v.age) || !isStr(v.sex) || !isStr(v.goal) || !isStr(v.level) || !isNum(v.daysPerWeek)) return undefined;
  const diet = isObj(v.dietPrefs) ? v.dietPrefs : {};
  return {
    ...(v as unknown as Profile),
    name: isStr(v.name) ? v.name : '',
    sessionMin: isNum(v.sessionMin) ? v.sessionMin : 60,
    trainingDays: Array.isArray(v.trainingDays) ? v.trainingDays.filter((d): d is number => Number.isInteger(d) && d >= 0 && d <= 6) : [],
    equipment: strs(v.equipment) as Profile['equipment'],
    injuries: strs(v.injuries) as Profile['injuries'],
    focus: strs(v.focus) as Profile['focus'],
    healthFlags: strs(v.healthFlags),
    // ro'yxatdan tashqari qiymat (qo'lda tahrirlangan yoki eski zaxira) hisob-kitobni NaN/undefined qilmasin
    sex: pick(v.sex, ['male', 'female'], 'male'),
    goal: pick(v.goal, ['fatLoss', 'muscle', 'strength', 'recomp', 'health'], 'health'),
    level: pick(v.level, ['beginner', 'intermediate', 'advanced'], 'beginner'),
    activity: pick(v.activity, ['sedentary', 'light', 'moderate', 'active', 'veryActive'], 'light'),
    dietPrefs: { noPork: diet.noPork !== false, lactoseFree: diet.lactoseFree === true, vegetarian: diet.vegetarian === true },
    bodyFat: optNum(v.bodyFat),
    split: sanitizeSplit(v.split),
    daysHist: sanitizeDaysHist(v.daysHist),
    createdAt: isDate(v.createdAt) ? v.createdAt : new Date().toISOString(),
  };
}

/** Kunlar soni tarixi: buzuq yozuvlar tashlanadi, vaqt bo'yicha tartiblanadi */
function sanitizeDaysHist(v: unknown): Profile['daysHist'] {
  if (!Array.isArray(v)) return undefined;
  const list = v.flatMap((x) => (isObj(x) && isDate(x.at) && isNum(x.n) && x.n >= 1 && x.n <= 7 ? [{ at: x.at, n: Math.round(x.n) }] : [])).sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  return list.length ? list.slice(-40) : undefined;
}

/** Kunlar taqsimoti: faqat ma'lum mushak guruhlari, buzuq kunlar tashlanadi */
function sanitizeSplit(v: unknown): Profile['split'] {
  if (!Array.isArray(v)) return undefined;
  const days = v.filter(Array.isArray).map((d: unknown[]) => d.filter((g): g is MuscleGroup => isStr(g) && (GROUP_ORDER as string[]).includes(g)));
  return days.length ? days.slice(0, 7) : undefined;
}

/** eski rasmli mashq (data/retired.ts) — yangi o'xshashiga; vaqtli ↔ takrorli almashsa, takror oralig'i yangi mashqdan */
export function retirePlanned<T extends { exerciseId: string; repMin: number; repMax: number }>(pe: T): T {
  const to = retiredTo(pe.exerciseId);
  const b = EXERCISE_MAP[to];
  if (to === pe.exerciseId || !b) return pe;
  const a = EXERCISE_MAP[pe.exerciseId];
  const reps = !!a?.timed !== !!b.timed && b.repRange ? { repMin: b.repRange[0], repMax: b.repRange[1] } : {};
  return { ...pe, exerciseId: to, ...reps };
}

/** saqlangan holatda (3 → 4): dastur kunlari va o'z to'plamlaridagi eski mashqlar yangisiga; kunda yangisi allaqachon bo'lsa — eski olib tashlanadi */
export function retireInState(s: { program?: Program | null; myRoutines?: Record<string, MyRoutine> } | null | undefined) {
  if (!s) return;
  const fix = <T extends { exerciseId: string; repMin: number; repMax: number }>(xs: T[]): T[] => {
    const have = new Set(xs.map((x) => x.exerciseId));
    return xs.flatMap((x) => {
      const y = retirePlanned(x);
      if (y === x) return [x];
      if (have.has(y.exerciseId)) return [];
      have.add(y.exerciseId);
      return [y];
    });
  };
  if (s.program && Array.isArray(s.program.days))
    s.program = { ...s.program, days: s.program.days.map((d) => (Array.isArray(d.exercises) ? { ...d, exercises: fix(d.exercises) } : d)) };
  if (s.myRoutines && typeof s.myRoutines === 'object')
    s.myRoutines = Object.fromEntries(Object.entries(s.myRoutines).map(([k, r]) => [k, r && Array.isArray(r.exercises) ? { ...r, exercises: fix(r.exercises) } : r]));
}

function sanitizePlanned(v: unknown): PlannedExercise | null {
  if (!isObj(v) || !isStr(v.exerciseId) || !isNum(v.sets) || !isNum(v.repMin) || !isNum(v.repMax)) return null;
  return retirePlanned<PlannedExercise>({
    ...(v as unknown as PlannedExercise),
    rir: isNum(v.rir) ? v.rir : 2,
    restSec: isNum(v.restSec) ? v.restSec : 90,
    scheme: v.scheme === 'block' || v.scheme === 'linear' ? v.scheme : undefined,
    easedFrom: isStr(v.easedFrom) ? v.easedFrom : undefined,
    easedPlan:
      isObj(v.easedPlan) && isNum(v.easedPlan.repMin) && isNum(v.easedPlan.repMax) && isNum(v.easedPlan.rir) && isNum(v.easedPlan.restSec)
        ? { repMin: v.easedPlan.repMin, repMax: v.easedPlan.repMax, rir: v.easedPlan.rir, restSec: v.easedPlan.restSec, ...(isStr(v.easedPlan.note) ? { note: v.easedPlan.note } : {}) }
        : undefined,
  });
}

export function sanitizeProgram(v: unknown): Program | undefined {
  if (!isObj(v) || !Array.isArray(v.days)) return undefined;
  const days: WorkoutDay[] = [];
  for (const d of v.days) {
    if (!isObj(d) || !isStr(d.id) || !Number.isInteger(d.weekday) || (d.weekday as number) < 0 || (d.weekday as number) > 6 || !Array.isArray(d.exercises)) continue;
    days.push({
      ...(d as unknown as WorkoutDay),
      title: isStr(d.title) ? d.title : 'Mashg‘ulot',
      focus: isStr(d.focus) ? d.focus : '',
      exercises: d.exercises.map(sanitizePlanned).filter((x): x is PlannedExercise => !!x),
      estMin: isNum(d.estMin) ? d.estMin : 45,
    });
  }
  if (!days.length) return undefined;
  const createdAt = isDate(v.createdAt) ? v.createdAt : new Date().toISOString();
  return {
    ...(v as unknown as Program),
    id: isStr(v.id) ? v.id : `p${Date.now().toString(36)}`,
    name: isStr(v.name) ? v.name : 'Dastur',
    split: isStr(v.split) ? v.split : '',
    splitWhy: isStr(v.splitWhy) ? v.splitWhy : '',
    createdAt,
    days,
    mesoWeeks: isNum(v.mesoWeeks) && v.mesoWeeks >= 1 ? Math.round(v.mesoWeeks) : 5,
    startDate: isStr(v.startDate) && /^\d{4}-\d{2}-\d{2}$/.test(v.startDate) ? v.startDate : createdAt.slice(0, 10),
  };
}

function sanitizeSet(v: unknown): SetLog | null {
  if (!isObj(v) || !isNum(v.kg) || !isNum(v.reps)) return null;
  return {
    kg: v.kg,
    reps: v.reps,
    done: v.done === true,
    ...(isNum(v.rir) ? { rir: v.rir } : {}),
    ...(v.warmup === true ? { warmup: true } : {}),
    ...(v.kind === 'drop' || v.kind === 'failure' ? { kind: v.kind } : {}),
    ...(v.kgSet === true ? { kgSet: true } : {}),
  };
}

function sanitizeExerciseLog(v: unknown): ExerciseLog | null {
  if (!isObj(v) || !isStr(v.exerciseId) || !Array.isArray(v.sets)) return null;
  return { exerciseId: v.exerciseId, sets: v.sets.map(sanitizeSet).filter((s): s is SetLog => !!s), ...(isStr(v.note) ? { note: v.note } : {}) };
}

export function sanitizeLog(v: unknown): WorkoutLog | null {
  if (!isObj(v) || !isStr(v.id) || !isDate(v.startedAt) || !Array.isArray(v.exercises)) return null;
  const out: WorkoutLog = {
    ...(v as unknown as WorkoutLog),
    title: isStr(v.title) ? v.title : 'Mashg‘ulot',
    durationMin: isNum(v.durationMin) ? v.durationMin : 0,
    finishedAt: isDate(v.finishedAt) ? v.finishedAt : undefined,
    dayId: optStr(v.dayId),
    readiness: optNum(v.readiness),
    exercises: v.exercises.map(sanitizeExerciseLog).filter((e): e is ExerciseLog => !!e),
    painEx: Array.isArray(v.painEx) ? strs(v.painEx) : undefined,
    muscleFb: isObj(v.muscleFb) ? (v.muscleFb as WorkoutLog['muscleFb']) : undefined,
    feedback: isObj(v.feedback) && isNum(v.feedback.pump) && isNum(v.feedback.soreness) && isNum(v.feedback.joints) ? (v.feedback as WorkoutLog['feedback']) : undefined,
  };
  return out;
}

const BODY_FIELDS = ['weightKg', 'waistCm', 'neckCm', 'hipCm', 'chestCm', 'armCm', 'thighCm'] as const;
export function sanitizeBody(v: unknown): BodyEntry | null {
  if (!isObj(v) || !isStr(v.date) || !/^\d{4}-\d{2}-\d{2}$/.test(v.date)) return null;
  const out: BodyEntry = { date: v.date };
  for (const f of BODY_FIELDS) if (isNum(v[f])) out[f] = v[f] as number;
  return out;
}

export function sanitizeFood(v: unknown): FoodEntry | null {
  if (!isObj(v) || !isStr(v.id) || !isStr(v.date) || !/^\d{4}-\d{2}-\d{2}$/.test(v.date) || !isNum(v.kcal)) return null;
  const meal = [0, 1, 2, 3].includes(v.meal as number) ? (v.meal as FoodEntry['meal']) : 3;
  return {
    id: v.id,
    date: v.date,
    meal,
    name: isStr(v.name) ? v.name : 'Ovqat',
    kcal: v.kcal,
    p: isNum(v.p) ? v.p : 0,
    f: isNum(v.f) ? v.f : 0,
    c: isNum(v.c) ? v.c : 0,
    ...(isStr(v.foodId) ? { foodId: v.foodId } : {}),
    ...(isNum(v.g) ? { g: v.g } : {}),
    ...(isStr(v.label) ? { label: v.label } : {}),
    ...(isClock(v.at) ? { at: v.at } : {}),
    ...(Array.isArray(v.h) && v.h.length === 4 && v.h.every((n) => isNum(n) && n >= 0) ? { h: v.h as FoodEntry['h'] } : {}),
  };
}

const numRecord = (v: Obj) => Object.fromEntries(Object.entries(v).filter(([, x]) => isNum(x))) as Record<string, number>;
const strRecord = (v: Obj) => Object.fromEntries(Object.entries(v).filter(([, x]) => isStr(x))) as Record<string, string>;
const DATE_RE = /^\d{4}-\d{2}-\d{2}/;
/** Maqsadlar: faqat to'g'ri tuzilganlari (id kaliti bilan) */
const goalRecord = (v: Obj) =>
  Object.fromEntries(
    Object.entries(v).flatMap(([id, g]): [string, UserGoal][] => {
      if (!isObj(g) || (g.kind !== 'lift' && g.kind !== 'weight' && g.kind !== 'workouts') || !isNum(g.target) || g.target <= 0 || !isNum(g.start) || !isStr(g.createdAt)) return [];
      if (g.kind === 'lift' && !isStr(g.exerciseId)) return [];
      return [
        [
          id,
          {
            id,
            kind: g.kind,
            ...(isStr(g.exerciseId) ? { exerciseId: g.exerciseId } : {}),
            target: g.target,
            start: g.start,
            createdAt: g.createdAt,
            ...(isStr(g.deadline) && DATE_RE.test(g.deadline) ? { deadline: g.deadline.slice(0, 10) } : {}),
            ...(isStr(g.doneAt) ? { doneAt: g.doneAt } : {}),
          },
        ],
      ];
    }),
  ) as Record<string, UserGoal>;

/** o'z to'plamlari chegarasi: bulutdagi meta hujjati 256 KB dan oshmasin (50 × 30 mashq ≈ 150 KB dan kam) */
export const MAX_MY_ROUTINES = 50;
export const MAX_MY_EXERCISES = 30;
export const MY_TITLE_MAX = 60;

/** O'z to'plamlari: faqat to'g'ri tuzilganlari; nom, to'plamlar va mashqlar soni chegaralanadi (bulutdagi buzuq nusxa sahifani yiqitmasin) */
export function sanitizeMyRoutines(v: unknown): Record<string, MyRoutine> {
  if (!isObj(v)) return {};
  return Object.fromEntries(
    Object.entries(v)
      .flatMap(([id, r]): [string, MyRoutine][] => {
        if (!isObj(r) || !isStr(r.title) || !Array.isArray(r.exercises)) return [];
        const exercises = r.exercises
          .map(sanitizePlanned)
          .filter((x): x is PlannedExercise => !!x && x.sets >= 1 && x.repMin >= 1 && x.repMax >= x.repMin)
          .slice(0, MAX_MY_EXERCISES)
          .map(({ exerciseId, sets, repMin, repMax, rir, restSec, note, scheme }) => ({
            exerciseId,
            sets: Math.min(20, Math.round(sets)),
            repMin,
            repMax,
            rir,
            restSec,
            ...(isStr(note) ? { note } : {}),
            ...(scheme ? { scheme } : {}),
          }));
        const createdAt = isStr(r.createdAt) ? r.createdAt : new Date().toISOString();
        return [[id, { id, title: r.title.trim().slice(0, MY_TITLE_MAX) || 'Mening to‘plamim', exercises, createdAt, updatedAt: isStr(r.updatedAt) ? r.updatedAt : createdAt, ...(isStr(r.from) ? { from: r.from } : {}) }]];
      })
      .slice(0, MAX_MY_ROUTINES),
  );
}

export function sanitizeSettings(v: unknown) {
  const s = isObj(v) ? v : {};
  return {
    sound: typeof s.sound === 'boolean' ? s.sound : DEFAULT_SETTINGS.sound,
    vibrate: typeof s.vibrate === 'boolean' ? s.vibrate : DEFAULT_SETTINGS.vibrate,
    showRir: typeof s.showRir === 'boolean' ? s.showRir : DEFAULT_SETTINGS.showRir,
    barKg: isNum(s.barKg) && s.barKg >= 0 && s.barKg <= 50 ? s.barKg : DEFAULT_SETTINGS.barKg,
    ...(typeof s.adaptiveTdee === 'boolean' ? { adaptiveTdee: s.adaptiveTdee } : {}),
    ...(typeof s.feedShare === 'boolean' ? { feedShare: s.feedShare } : {}),
    ...(typeof s.woTable === 'boolean' ? { woTable: s.woTable } : {}),
  };
}

export interface BackupData {
  profile: Profile | null;
  program: Program | null;
  logs: WorkoutLog[];
  body: BodyEntry[];
  food: FoodEntry[];
  water: Record<string, number>;
  shopping: Shopping | undefined;
  stretchLog: Record<string, number>;
  readiness: Record<string, number>;
  lessonsDone: string[];
  kcalAdjust: number;
  kcalAdjustAt: string | undefined;
  setDelta: Record<string, number>;
  setDeltaMeso: number | undefined;
  seenAchievements: string[];
  settings: ReturnType<typeof sanitizeSettings>;
  exNotes: Record<string, string>;
  goals: Record<string, UserGoal>;
  myRoutines: Record<string, MyRoutine>;
}

/**
 * Zaxira ma'lumotini tekshirish. strict: kalit bor-u, turi noto'g'ri bo'lsa (massiv o'rniga obyekt va h.k.) — butun fayl rad etiladi
 * (aks holda tarix jimgina o'chib ketadi). Massiv ichidagi buzuq yozuvlar tashlab yuboriladi.
 * strict=false — qurilmadagi buzilgan holatni tiklash: noto'g'ri qism standart qiymatga almashtiriladi.
 */
export function sanitizeData(d: unknown, strict = true): { data: BackupData; dropped: number } | null {
  if (!isObj(d)) return null;
  if (strict && !('profile' in d)) return null;
  let dropped = 0;
  const bad = () => {
    if (strict) throw new Error('bad');
  };
  const list = <T>(k: string, fn: (v: unknown) => T | null): T[] => {
    const v = d[k];
    if (v === undefined || v === null) return [];
    if (!Array.isArray(v)) return (bad(), []);
    const out = v.map(fn).filter((x): x is T => x !== null);
    dropped += v.length - out.length;
    return out;
  };
  const rec = <T>(k: string, fn: (v: Obj) => T, empty: T): T => {
    const v = d[k];
    if (v === undefined || v === null) return empty;
    if (!isObj(v)) return (bad(), empty);
    return fn(v);
  };
  try {
    let profile: Profile | null = null;
    if (d.profile !== null && d.profile !== undefined) {
      profile = sanitizeProfile(d.profile) ?? null;
      if (!profile) bad();
    }
    let program: Program | null = null;
    if (d.program !== null && d.program !== undefined) {
      program = sanitizeProgram(d.program) ?? null;
      if (!program) bad();
    }
    if (d.kcalAdjust !== undefined && !isNum(d.kcalAdjust)) bad();
    if (d.settings !== undefined && !isObj(d.settings)) bad();
    const logs = list('logs', sanitizeLog);
    // bir xil id — oxirgisi qoladi
    const uniq = <T>(arr: T[], k: (x: T) => string) => [...new Map(arr.map((x) => [k(x), x])).values()];
    const data: BackupData = {
      profile,
      program,
      logs: uniq(logs, (l) => l.id),
      body: uniq(list('body', sanitizeBody), (b) => b.date).sort((a, b) => a.date.localeCompare(b.date)),
      food: uniq(list('food', sanitizeFood), (f) => f.id),
      water: rec('water', numRecord, {}),
      shopping: sanitizeShopping(d.shopping),
      stretchLog: rec('stretchLog', numRecord, {}),
      readiness: rec('readiness', numRecord, {}),
      lessonsDone: list('lessonsDone', (x) => (isStr(x) ? x : null)),
      kcalAdjust: isNum(d.kcalAdjust) ? clampKcalAdjust(d.kcalAdjust) : 0,
      kcalAdjustAt: isStr(d.kcalAdjustAt) && /^\d{4}-\d{2}-\d{2}/.test(d.kcalAdjustAt) ? d.kcalAdjustAt.slice(0, 10) : undefined,
      setDelta: rec('setDelta', numRecord, {}),
      setDeltaMeso: isNum(d.setDeltaMeso) ? d.setDeltaMeso : undefined,
      seenAchievements: list('seenAchievements', (x) => (isStr(x) ? x : null)),
      settings: sanitizeSettings(d.settings),
      exNotes: rec('exNotes', strRecord, {}),
      goals: rec('goals', goalRecord, {}),
      myRoutines: rec('myRoutines', sanitizeMyRoutines, {}),
    };
    return { data, dropped };
  } catch {
    return null;
  }
}

/**
 * Qurilmadagi buzilgan holatni tiklash (ErrorBoundary dan): to'g'ri qismlar qoladi, buzuqlari tashlanadi.
 * Akkaunt, sinxron holati va (tuzilmasi to'g'ri bo'lsa) faol mashg'ulot ham saqlanadi.
 */
export function repairState(st: unknown): Record<string, unknown> {
  const s = isObj(st) ? st : {};
  const out: Record<string, unknown> = { ...sanitizeData(s, false)!.data };
  const acc = s.account;
  if (isObj(acc) && isObj(acc.user) && isStr(acc.user.id) && isStr(acc.access) && isStr(acc.refresh)) out.account = acc;
  const cl = s.cloud;
  if (isObj(cl) && isNum(cl.tgId) && isStr(cl.name) && isStr(cl.at))
    out.cloud = { tgId: cl.tgId, name: cl.name, phone: isStr(cl.phone) ? cl.phone : null, at: cl.at, remind: cl.remind === true, remindHour: isNum(cl.remindHour) ? cl.remindHour : 8 };
  const sync = s.sync;
  if (isObj(sync) && isNum(sync.cursor) && isObj(sync.hashes) && isObj(sync.stamps)) out.sync = { ...sync, status: 'idle', error: undefined };
  out.seenNotes = strs(s.seenNotes);
  if (isStr(s.programAck)) out.programAck = s.programAck;
  out.active = sanitizeActive(s.active);
  return out;
}

/** Davom etayotgan mashg'ulot (qurilmada saqlangan yoki bulutdan kelgan): buzuq bo'lsa — null */
export function sanitizeActive(a: unknown): ActiveWorkout | null {
  if (!isObj(a) || !Array.isArray(a.plan) || !isNum(a.index)) return null;
  const log = sanitizeLog(a.log);
  const plan = a.plan.map(sanitizePlanned);
  if (!log || log.exercises.length !== plan.length || !plan.every(Boolean) || log.exercises.length === 0) return null;
  return { ...a, log, plan, restEndsAt: isNum(a.restEndsAt) ? a.restEndsAt : null, restTotal: isNum(a.restTotal) ? a.restTotal : 0, index: Math.min(Math.max(0, a.index), plan.length - 1) } as unknown as ActiveWorkout;
}

/** Kunlik maqsadlar (bulutdan): musbat sonlar, aks holda — undefined */
export function sanitizeTargets(v: unknown): DayTargets | undefined {
  if (!isObj(v)) return undefined;
  const ok = (n: unknown, max: number) => isNum(n) && n >= 0 && n <= max;
  if (!ok(v.kcal, 10000) || !ok(v.waterMl, 10000) || !ok(v.waterTrainMl, 5000)) return undefined;
  return { kcal: Math.round(v.kcal as number), waterMl: Math.round(v.waterMl as number), waterTrainMl: Math.round(v.waterTrainMl as number) };
}

/** bo'sh bozorlik: bir haftaga, bir kishiga, odatdagi mahsulotlar */
export const NO_SHOPPING: Shopping = { days: 7, people: 1, pick: {}, got: [], own: {} };
export const MAX_PEOPLE = 12;
export const MAX_OWN = 40;
/** Bozorlik: noma'lum qiymat ro'yxat sahifasini yiqitmasin */
export function sanitizeShopping(v: unknown): Shopping | undefined {
  if (!isObj(v)) return undefined;
  const pick: Record<string, boolean> = {};
  if (isObj(v.pick)) for (const [k, on] of Object.entries(v.pick).slice(0, 200)) if (k.length <= 40 && typeof on === 'boolean') pick[k] = on;
  const own = isObj(v.own) ? Object.entries(v.own).flatMap(([id, n]) => (id.length <= 40 && isStr(n) && n.trim() ? [[id, n.slice(0, 60)] as const] : [])) : [];
  return {
    days: v.days === 3 ? 3 : 7,
    people: isNum(v.people) ? Math.min(MAX_PEOPLE, Math.max(1, Math.round(v.people))) : 1,
    pick,
    got: [...new Set(strs(v.got))].slice(0, 200),
    own: Object.fromEntries(own.slice(0, MAX_OWN)),
  };
}

/** Shu haftaga ko'chirilgan kunlar: { week: YYYY-MM-DD, moves: { kun id: 0..6 } } */
export function sanitizeWeekMoves(v: unknown): WeekMoves | undefined {
  if (!isObj(v) || !isStr(v.week) || !/^\d{4}-\d{2}-\d{2}$/.test(v.week) || !isObj(v.moves)) return undefined;
  const moves: Record<string, number> = {};
  for (const [k, d] of Object.entries(v.moves)) if (k.length <= 64 && isNum(d) && Number.isInteger(d) && d >= 0 && d <= 6) moves[k] = d;
  return { week: v.week, moves };
}
