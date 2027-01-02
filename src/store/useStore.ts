// Ilova holati: qurilmada saqlanadi (offline). Har bir set darhol saqlanadi — ma’lumot yo‘qolmaydi.
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { exById } from '../data/exercises';
import { easedPlanOf, easeProgram, estimateMinutes, generateProgram, manualPlanned, suggestExtra, swapPlanned, uneaseProgram, weeklyVolume } from '../engine/program';
import { trackDays } from '../engine/daysHist';
import { mesoPace, mesoState, setChange, type MuscleFeedback } from '../engine/meso';
import { clampKcalAdjust } from '../engine/nutrition';
import { detectPRs } from '../engine/stats';
import { isoDate, startOfWeek, weekdayIdx } from '../lib/date';
import { OWN_DAY } from '../lib/plainTitle';
import type { BodyEntry, ExerciseLog, FoodEntry, MuscleGroup, MyRoutine, PlannedExercise, Profile, Program, SetLog, Shopping, WorkoutDay, WorkoutLog, UserGoal } from '../types';
import { applyWeekMoves, type WeekMoves } from '../engine/today';
import { MUSCLES, addPlates, mrvAt, upgradeFullGym } from '../data/catalog';
import type { PR } from '../engine/stats';
import { DEFAULT_SETTINGS, MAX_MY_EXERCISES, MAX_MY_ROUTINES, MY_TITLE_MAX, NO_SHOPPING, retireInState, sanitizeData } from './sanitize';
import { memoryOnly, memoryStorage, STATE_KEY } from '../lib/tgStorage';
import { pack, readStored } from '../lib/packStorage';
import { emit } from '../lib/metricsBus';

export interface FinishFeedback {
  muscles: Partial<Record<MuscleGroup, MuscleFeedback>>;
  pain: string[];
}

/** Kunlik maqsadlar: kaloriya, suv (ml) va mashg'ulot kuni qo'shimcha suv (ml) */
export interface DayTargets {
  kcal: number;
  waterMl: number;
  waterTrainMl: number;
}

export interface ActiveWorkout {
  log: WorkoutLog;
  /** hozirgi mashq indeksi */
  index: number;
  restEndsAt: number | null;
  restTotal: number;
  readiness?: number;
  plan: PlannedExercise[];
  /** boshlanishdagi mashqlar (dasturga faqat shu mashg'ulotda qilingan o'zgarishlar yoziladi) */
  startIds?: string[];
  /** qaysi dastur bo'yicha boshlangan (qayta tuzilgan dasturga eski reja yozilmasin) */
  programId?: string;
  /** tayyor to'plamdan boshlangan bo'lsa — uning id si (sog'liq to'plamida isinish va cho'zilish shunga qarab) */
  routineId?: string;
  /** «Tez mashg'ulot»da tanlangan joyda kardio trenajyor bormi (uyda — yo'q): isinish shunga qarab. Aytilmagan bo'lsa — to'plam yoki profil bo'yicha */
  cardio?: boolean;
  /** mashg'ulot paytidagi almashtirishlar va qo'shimchalar */
  swaps?: { from: string; to: string }[];
  added?: string[];
  /** «Hozir necha marta qila olasiz?» javoblari (mashq id → javob va asl repMin) — savol qayta chiqmaydi, javobni o'zgartirsa reja tiklanadi */
  asked?: Record<string, { ans: 'some' | 'many'; repMin: number }>;
  /** oxirgi bajarilgan set vaqti (unutilgan mashg'ulot davomiyligi uchun) */
  lastSetAt?: number;
}

/** Mashg'ulotda qilingan, dasturga yozish mumkin bo'lgan o'zgarishlar */
export interface WorkoutEdits {
  swaps: { from: string; to: string }[];
  added: PlannedExercise[];
}

/** Faqat almashtirish va qo'shimchalar; dastur kunidagi boshqa tahrirlar (o'chirish, tartib) tegilmaydi */
export function workoutEdits(a: ActiveWorkout, program: Program | null): WorkoutEdits | null {
  if (!a.startIds || !a.log.dayId || !program || (a.programId && program.id !== a.programId)) return null;
  const day = program.days.find((d) => d.id === a.log.dayId);
  if (!day) return null;
  // a→b, b→c zanjiri: a→c; qo'shilgan mashq almashtirilsa — yangisi qo'shilgan hisoblanadi
  const addedIds = new Set(a.added ?? []);
  const map = new Map<string, string>();
  for (const { from, to } of a.swaps ?? []) {
    if (addedIds.has(from)) {
      addedIds.delete(from);
      addedIds.add(to);
      continue;
    }
    const origin = [...map].find(([, v]) => v === from)?.[0] ?? from;
    map.set(origin, to);
  }
  const has = (id: string) => day.exercises.some((p) => p.exerciseId === id);
  // kamida bitta set bajarilgan mashqlar — tasodifan qo'shilgan/almashtirilgan, lekin bajarilmagan mashq dasturga yozilmaydi
  const done = new Set(a.log.exercises.filter((e) => e.sets.some((s) => s.done)).map((e) => e.exerciseId));
  // yengilroq variant: «Keyingi mashg'ulotlarda ham» yoqilgan bo'lsa dastur o'sha paytda o'zgargan, o'chirilgan bo'lsa — faqat bugun
  const eased = new Set(a.plan.filter((p) => p.easedFrom).map((p) => p.exerciseId));
  const swaps = [...map].filter(([from, to]) => from !== to && has(from) && !has(to) && done.has(to) && !eased.has(to)).map(([from, to]) => ({ from, to }));
  const added = a.plan.filter((p) => addedIds.has(p.exerciseId) && done.has(p.exerciseId) && !has(p.exerciseId) && !swaps.some((s) => s.to === p.exerciseId));
  const uniqAdded = [...new Map(added.map((p) => [p.exerciseId, p])).values()];
  return swaps.length || uniqAdded.length ? { swaps, added: uniqAdded } : null;
}

/** Unutilgan mashg'ulot: oxirgi setdan keyin shuncha vaqt o'tsa, davomiylik shu yerda kesiladi */
const FORGOT_AFTER_MS = 10 * 60 * 1000;
const MAX_WORKOUT_MS = 4 * 3600 * 1000;

export function workoutEnd(a: Pick<ActiveWorkout, 'log' | 'lastSetAt'>, now = Date.now()): number {
  const start = new Date(a.log.startedAt).getTime();
  let end = now;
  if (a.lastSetAt && now - a.lastSetAt > FORGOT_AFTER_MS) end = a.lastSetAt + FORGOT_AFTER_MS;
  return Math.max(start, Math.min(end, start + MAX_WORKOUT_MS));
}

export interface AccountUser {
  id: string;
  /** Telegram orqali kirganda — yo'q */
  phone: string | null;
  name: string;
  role: 'athlete' | 'coach';
}

export interface Entitlements {
  pro: { active: boolean; until: string | null; trial: boolean };
  coach: { active: boolean; until: string | null };
}

export interface Account {
  user: AccountUser;
  access: string;
  refresh: string;
  entitlements?: Entitlements;
  coach?: { id: string; name: string } | null;
}

/** Telegram Serverless'dagi akkaunt (ro'yxatdan o'tgan Telegram foydalanuvchisi) */
export interface CloudAccount {
  tgId: number;
  name: string;
  phone: string | null;
  at: string;
  /** botdan eslatmalar (mashg'ulot kuni ertalab, dushanba — haftalik natija) va soati */
  remind?: boolean;
  remindHour?: number;
}

export interface SyncState {
  /** qaysi akkauntniki (boshqa akkauntga kirilsa — boshidan) */
  uid?: string;
  /** serverdagi oxirgi o'qilgan o'zgarish raqami */
  cursor: number;
  /** har bir hujjatning oxirgi sinxronlangan xeshi */
  hashes: Record<string, string>;
  /** hujjat versiyasi vaqti (ziddiyatda eng yangisi yutadi) */
  stamps: Record<string, number>;
  /** qurilmada oxirgi marta qachon o'zgartirilgan (oflayn tahrir ham to'g'ri vaqt bilan yuborilsin) */
  edited?: Record<string, number>;
  /** serverdagi oxirgi ko'rilgan nusxa (ovqat: yozuv id lari, meta: qiymatlar) — uch tomonlama birlashtirish uchun */
  base?: Record<string, unknown>;
  /** zaxiradan tiklangandan keyin: birinchi o'qishda qurilmadagi nusxa ustun */
  forceLocal?: boolean;
  /** zaxiradan tiklash raqami: tiklashdan oldin boshlangan sinxron natijasi yangi holatga yozilmaydi */
  epoch?: number;
  lastSyncAt?: number;
  status: 'idle' | 'syncing' | 'error';
  error?: string;
}

export interface Settings {
  sound: boolean;
  vibrate: boolean;
  showRir: boolean;
  barKg: number;
  /** kaloriya rejasida formula o'rniga kundalik va vazn asosidagi sarf (TDEE) */
  adaptiveTdee?: boolean;
  /** tugagan mashg'ulotlar do'stlar lentasiga avtomatik chiqadi (berilmasa — ha) */
  feedShare?: boolean;
  /** mashg'ulot oynasi: hamma yondashuvlar jadvalda (berilmasa — «Bitta yondashuv» ko'rinishi) */
  woTable?: boolean;
}

interface State {
  profile: Profile | null;
  program: Program | null;
  logs: WorkoutLog[];
  active: ActiveWorkout | null;
  body: BodyEntry[];
  /** ovqat kundaligi */
  food: FoodEntry[];
  water: Record<string, number>;
  /** bozorlik ro'yxati (ochilmagan bo'lsa — yo'q) */
  shopping?: Shopping;
  /** cho'zilish: kun (YYYY-MM-DD) → daqiqa */
  stretchLog: Record<string, number>;
  readiness: Record<string, number>;
  lessonsDone: string[];
  kcalAdjust: number;
  /** tuzatish oxirgi marta qachon o'zgartirilgan (YYYY-MM-DD) — haftalik tekshiruv shundan keyingi vaznga qaraydi */
  kcalAdjustAt?: string;
  setDelta: Partial<Record<MuscleGroup, number>>;
  /** setDelta qaysi blokka tegishli (yangi blokda qayta boshlanadi) */
  setDeltaMeso?: number;
  seenAchievements: string[];
  lastPRs: PR[];
  settings: Settings;
  account: Account | null;
  /** Telegram ichida ro'yxatdan o'tgan bo'lsa — bulutga saqlash (Serverless) */
  cloud: CloudAccount | null;
  sync: SyncState;
  /** ko'rilgan murabbiy xabarlari va dastur yangilanishi */
  seenNotes: string[];
  programAck?: string;
  /** oxirgi ko'rilgan haftalik hisobot (hafta boshi, YYYY-MM-DD) — Bugun sahifasidagi eslatma shunda yashiriladi */
  reportSeen?: string;
  /** faqat shu haftaga ko'chirilgan mashg'ulot kunlari (Bugun → «Ko‘chirish»); boshqa haftada e'tiborga olinmaydi */
  weekMoves?: WeekMoves;
  /** kunlik maqsadlar (ilova hisoblaydi): bot «Bugungi karta»da halqalar uchun bulutdan o'qiydi */
  targets?: DayTargets;
  /** mashq bo'yicha doimiy eslatmalar ("o'rindiq 4-teshik, keng ushlash") */
  exNotes: Record<string, string>;
  /** maqsadlar (id bo'yicha — sinxronlashda har biri alohida birlashadi) */
  goals: Record<string, UserGoal>;
  /** o'z to'plamlari (id bo'yicha — sinxronlashda har biri alohida birlashadi) */
  myRoutines: Record<string, MyRoutine>;

  setProfile: (p: Profile, regenerate?: boolean) => void;
  updateProfile: (patch: Partial<Profile>) => void;
  regenerate: () => void;
  setProgram: (p: Program) => void;
  swapExercise: (dayId: string, index: number, newId: string) => void;
  updatePlanned: (dayId: string, index: number, patch: Partial<PlannedExercise>) => void;
  removePlanned: (dayId: string, index: number) => void;
  addPlanned: (dayId: string, exId: string) => void;
  /** kunga mos yana bitta mashqni dastur o'zi tanlab qo'shadi; qo'shilgan mashq id si (topilmasa null) */
  addAutoPlanned: (dayId: string) => string | null;
  moveDay: (dayId: string, weekday: number) => void;
  /** qo'lda yangi kun: bo'sh, mashqlari keyin tanlanadi; id qaytaradi */
  addDay: (weekday: number, title: string) => string | null;
  removeDay: (dayId: string) => void;

  /** title — dasturdan tashqari mashg'ulot nomi (masalan, uydagi tayyor mashg'ulot) */
  startWorkout: (day: WorkoutDay | null, plan: PlannedExercise[], readiness?: number, initial?: ExerciseLog[], title?: string, routineId?: string, cardio?: boolean) => void;
  setActiveIndex: (i: number) => void;
  updateSet: (exIdx: number, setIdx: number, patch: Partial<SetLog>) => void;
  addSet: (exIdx: number, set?: Partial<SetLog>) => void;
  /** mashq boshiga n ta isinish seti (vazn va takror — tavsiyadan, ekranda kulrang) */
  addWarmups: (exIdx: number, n: number) => void;
  /** setlarni o'chirish (o'rinlari bo'yicha) va qaytarib qo'yish («Qaytarish») */
  removeSets: (exIdx: number, js: number[]) => void;
  putSets: (exIdx: number, items: { j: number; set: SetLog }[]) => void;
  /** mashqni joriy mashg'ulotdan olib tashlash (dastur o'zgarmaydi) */
  removeActiveExercise: (exIdx: number) => void;
  /** vazn/takror yozilgan, lekin ✓ bosilmagan setlarni bajarilgan deb belgilash; nechtasi belgilandi */
  markFilledDone: () => number;
  swapActive: (exIdx: number, newId: string) => void;
  /** «Hozircha qila olmayman»: yengilroq variantga almashtirish; everywhere — dasturdagi shu (va shunga o'xshash) mashqlar ham */
  easeActive: (exIdx: number, toId: string, everywhere: boolean) => void;
  /** asl mashqqa qaytish (dasturda ham) */
  uneaseActive: (exIdx: number) => void;
  /** «Hozir necha marta qila olasiz?»: 'some' (1–5) — bugungi maqsad rejadagining yarmi (6 → 3 marta), 'many' — reja o'zgarmaydi */
  answerAbility: (exIdx: number, ans: 'some' | 'many') => void;
  /** mashg'ulot paytida bo'g'imda og'riq — tarixga yoziladi, keyingi safar ogohlantirish chiqadi */
  markPain: (exerciseId: string) => void;
  addActiveExercise: (exId: string) => void;
  startRest: (sec: number) => void;
  adjustRest: (deltaSec: number) => void;
  stopRest: () => void;
  finishWorkout: (fb?: FinishFeedback) => WorkoutLog | null;
  discardWorkout: () => void;
  deleteLog: (id: string) => void;
  /** tugagan mashg'ulotdagi setlarni tuzatish (bo'sh mashqlar olib tashlanadi) */
  updateLog: (id: string, exercises: ExerciseLog[]) => void;

  addBody: (e: BodyEntry) => void;
  addFood: (e: FoodEntry) => void;
  removeFood: (id: string) => void;
  addWater: (ml: number) => void;
  setShopping: (patch: Partial<Shopping>) => void;
  /** cho'zilish mashg'uloti tugadi — bugungi daqiqalarga qo'shiladi */
  addStretch: (min: number) => void;
  /** bugungi tayyorlik; undefined — bugungi javob o'chiriladi (bekor qilish uchun) */
  setReadiness: (score: number | undefined) => void;
  completeLesson: (id: string) => void;
  setKcalAdjust: (n: number) => void;
  markAchievements: (ids: string[]) => void;
  setSettings: (patch: Partial<Settings>) => void;
  importData: (json: string) => boolean;
  reset: () => void;
  setAccount: (a: Account | null) => void;
  /** akkaunt serverdan o'chirildi: qurilmadagi nusxa qoladi, sinxron holati boshidan */
  accountDeleted: () => void;
  setCloud: (c: CloudAccount | null) => void;
  patchAccount: (patch: Partial<Account>) => void;
  setSync: (patch: Partial<SyncState>) => void;
  markNote: (id: string) => void;
  ackProgram: (at: string) => void;
  setReportSeen: (week: string) => void;
  setWeekMoves: (wm: WeekMoves | undefined) => void;
  setTargets: (t: DayTargets) => void;
  setExNote: (exId: string, text: string) => void;
  saveGoal: (g: UserGoal) => void;
  removeGoal: (id: string) => void;
  /** o'z to'plamini saqlash (yangi yoki tahrir); chegaradan (50 ta) oshsa — false */
  saveMyRoutine: (r: MyRoutine) => boolean;
  removeMyRoutine: (id: string) => void;
  /** mashg'ulotdagi almashtirish/qo'shimchalarni dastur kuniga yozish */
  applyWorkoutToDay: (dayId: string, edits: WorkoutEdits) => void;
}

const initial = {
  profile: null,
  program: null,
  logs: [] as WorkoutLog[],
  active: null,
  body: [] as BodyEntry[],
  food: [] as FoodEntry[],
  water: {} as Record<string, number>,
  shopping: undefined as Shopping | undefined,
  stretchLog: {} as Record<string, number>,
  readiness: {} as Record<string, number>,
  lessonsDone: [] as string[],
  kcalAdjust: 0,
  kcalAdjustAt: undefined as string | undefined,
  setDelta: {},
  setDeltaMeso: undefined as number | undefined,
  seenAchievements: [] as string[],
  lastPRs: [] as PR[],
  settings: { ...DEFAULT_SETTINGS } as Settings,
  account: null as Account | null,
  cloud: null as CloudAccount | null,
  sync: { cursor: 0, hashes: {}, stamps: {}, status: 'idle' } as SyncState,
  seenNotes: [] as string[],
  programAck: undefined as string | undefined,
  reportSeen: undefined as string | undefined,
  weekMoves: undefined as WeekMoves | undefined,
  targets: undefined as DayTargets | undefined,
  exNotes: {} as Record<string, string>,
  goals: {} as Record<string, UserGoal>,
  myRoutines: {} as Record<string, MyRoutine>,
};

/** jadvalda yozilgan, lekin ✓ bosilmagan set: takror bor va vazn yozilgan — o'z vazni/rezina mashqida vazn shart emas */
export function setFilled(s: SetLog, ex?: { loadType: string; assisted?: boolean }): boolean {
  if (!(s.reps > 0)) return false;
  return s.kg > 0 || !!s.kgSet || (!!ex && (ex.loadType === 'bodyweight' || ex.loadType === 'band') && !ex.assisted);
}

export const INITIAL_SYNC: SyncState = { cursor: 0, hashes: {}, stamps: {}, status: 'idle' };

const uid = () => Math.random().toString(36).slice(2, 10);
const rotated = (program: Program | null, day: WorkoutDay | null) => {
  const stored = day && program?.days.find((d) => d.id === day.id);
  return !!stored && stored.exercises.map((e) => e.exerciseId).join() !== day.exercises.map((e) => e.exerciseId).join();
};

function mapDay(program: Program | null, dayId: string, fn: (d: WorkoutDay) => WorkoutDay): Program | null {
  if (!program) return program;
  return {
    ...program,
    days: program.days.map((d) => {
      if (d.id !== dayId) return d;
      const nd = fn(d);
      return { ...nd, estMin: estimateMinutes(nd.exercises) };
    }),
  };
}

/** Saqlangan faol mashg'ulot: katalogda yo'q mashqlar (yangilanishda o'chirilgan) olib tashlanadi — mashg'ulot sahifasi yiqilmasin */
function cleanActive(a: State['active'] | undefined): State['active'] {
  if (!a || !a.log || !Array.isArray(a.log.exercises) || !Array.isArray(a.plan)) return a ?? null;
  const keepEx = a.log.exercises.filter((e) => !!exById(e.exerciseId));
  const keepPlan = a.plan.filter((pe) => !!exById(pe.exerciseId));
  if (keepEx.length === a.log.exercises.length && keepPlan.length === a.plan.length) return a;
  if (!keepEx.length) return null;
  return { ...a, plan: keepPlan, log: { ...a.log, exercises: keepEx }, index: Math.min(a.index, keepEx.length - 1) };
}

/** localStorage: joy tugasa amal xato bermaydi — ilova ogohlantiradi (App: StorageWarning), qolgan holat ishlayveradi */
/**
 * Xotira to'lsa: holat siqilib saqlanadi (packStorage) va ma'lumot yo'qolmaydi. Siqish og'irroq — shu rejimda yozish
 * 0,8 s ga kechiktiriladi (ketma-ket setlarda har safar emas), ilova yopilayotganda darhol yoziladi.
 * Siqilgani ham sig'masa — ogohlantirish (StorageWarning).
 */
let packMode = false;
let pendingWrite: [string, string] | null = null;
let packTimer: ReturnType<typeof setTimeout> | undefined;
function flushPacked() {
  clearTimeout(packTimer);
  packTimer = undefined;
  if (!pendingWrite) return;
  const [k, v] = pendingWrite;
  pendingWrite = null;
  try {
    localStorage.setItem(k, pack(v));
  } catch {
    if (typeof window !== 'undefined') window.dispatchEvent(new Event('kachok:storage-full'));
  }
}
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  window.addEventListener('pagehide', flushPacked);
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && flushPacked());
}
const safeLocal = {
  getItem: (k: string) => {
    try {
      return readStored(localStorage.getItem(k));
    } catch {
      return null;
    }
  },
  setItem: (k: string, v: string) => {
    if (!packMode) {
      try {
        localStorage.setItem(k, v);
        return;
      } catch {
        packMode = true;
      }
    }
    pendingWrite = [k, v];
    if (packTimer === undefined) packTimer = setTimeout(flushPacked, 800);
  },
  removeItem: (k: string) => {
    try {
      localStorage.removeItem(k);
    } catch {
      /* yo'q */
    }
  },
};

export const useStore = create<State>()(
  persist(
    (set, get) => {
      /** Dasturdagi kunlar o'zgarganda profildagi jadval ham (haftalik reja soni, hisobot, blok haftasi shunga qarab) */
      const syncSchedule = (days: WorkoutDay[], program: Program) => {
        const p = get().profile;
        if (!p || program.coach) return;
        const trainingDays = [...new Set(days.map((d) => d.weekday))].sort((a, b) => a - b);
        // kunlar soni dasturdagi haqiqiy kunlar bilan bir xil (1–7): 2–6 ga qisilsa «Rejada 2 ta» deyilardi, dasturda esa 1 kun
        // bo'lardi; jadval oynasida kunlar soni va tanlangan kunlar mos kelmay, saqlash bloklanardi. Dastur tuzuvchi o'zi 2–6 ga qisadi
        set({ profile: trackDays(p, { ...p, daysPerWeek: Math.min(7, Math.max(1, days.length)), trainingDays }) });
      };
      /**
       * Qayta tuzilgan dasturda foydalanuvchining doimiy almashtirishlari saqlansin: kunlar (d1…) va hafta kunlari to'plami
       * o'zgarmagan bo'lsa — har kun eski hafta kuniga qo'yiladi (aks holda «Kuch A» yana dushanbaga qaytardi)
       */
      const keepWeekdays = (next: Program): Program => {
        const old = get().program;
        if (!old || old.coach) return next;
        const ids = (p: Program) => p.days.map((d) => d.id).sort().join();
        const wds = (p: Program) => p.days.map((d) => d.weekday).sort((a, b) => a - b).join();
        if (ids(old) !== ids(next) || wds(old) !== wds(next)) return next;
        const at = new Map(old.days.map((d) => [d.id, d.weekday]));
        return { ...next, days: next.days.map((d) => ({ ...d, weekday: at.get(d.id) ?? d.weekday })) };
      };
      return {
      ...initial,

      setProfile: (p, regenerate = true) => {
        const prev = get().profile;
        set({ profile: trackDays(prev, p) });
        if (regenerate) {
          const program = keepWeekdays(generateProgram(p));
          // yangi dastur kun id larini (d1…) qayta ishlatadi — eski hafta ko'chirishlari unga tegmasin
          set({ program, weekMoves: undefined });
          // profildagi jadval dastur bilan bir xil bo'lsin (7 kunlik jadvaldan 6 kunlik dastur va h.k.)
          syncSchedule(program.days, program);
          emit(prev ? 'program_regenerated' : 'program_created', { goal: p.goal, level: p.level, days: p.daysPerWeek, method: get().program?.method ?? '' });
        }
        else {
          // dastur saqlanadi, lekin hafta kunlari o'zgargan bo'lsa — kunlar yangi kunlarga ko'chadi (tartib saqlanib)
          const program = get().program;
          const days = [...p.trainingDays].sort((a, b) => a - b);
          if (program && prev && program.days.length === days.length && days.join() !== [...prev.trainingDays].sort((a, b) => a - b).join()) {
            const order = [...program.days].sort((a, b) => a.weekday - b.weekday).map((d) => d.id);
            set({ program: { ...program, days: program.days.map((d) => ({ ...d, weekday: days[order.indexOf(d.id)] })) } });
          }
        }
        // vazn o'lchovi faqat yangi qiymat bo'lsa (har saqlashda eski vazn bugungi o'lchov sifatida yozilmasin)
        const lastW = [...get().body].reverse().find((b) => b.weightKg)?.weightKg;
        if (lastW !== p.weightKg) get().addBody({ date: isoDate(), weightKg: p.weightKg });
      },
      updateProfile: (patch) => {
        const p = get().profile;
        if (p) set({ profile: trackDays(p, { ...p, ...patch }) });
      },
      regenerate: () => {
        const p = get().profile;
        if (!p) return;
        const program = keepWeekdays(generateProgram(p));
        set({ program, setDelta: {}, weekMoves: undefined });
        syncSchedule(program.days, program);
      },
      setProgram: (program) => set({ program }),
      // shu kunda allaqachon bor mashqqa almashtirilmaydi (bir kunda ikki marta bir xil mashq)
      swapExercise: (dayId, index, newId) => {
        const ex = exById(newId);
        if (ex)
          set({
            program: mapDay(get().program, dayId, (d) =>
              d.exercises.some((e, i) => i !== index && e.exerciseId === newId) ? d : { ...d, exercises: d.exercises.map((e, i) => (i === index ? swapPlanned(e, ex, get().profile) : e)) },
            ),
          });
      },
      updatePlanned: (dayId, index, patch) => set({ program: mapDay(get().program, dayId, (d) => ({ ...d, exercises: d.exercises.map((e, i) => (i === index ? { ...e, ...patch } : e)) })) }),
      removePlanned: (dayId, index) => set({ program: mapDay(get().program, dayId, (d) => ({ ...d, exercises: d.exercises.filter((_, i) => i !== index) })) }),
      addPlanned: (dayId, exId) => {
        const ex = exById(exId);
        if (!ex) return;
        const pe = manualPlanned(ex, get().profile);
        // takror qo'shilmaydi; kunda ko'pi bilan 12 ta mashq
        set({ program: mapDay(get().program, dayId, (d) => (d.exercises.some((e) => e.exerciseId === exId) || d.exercises.length >= 12 ? d : { ...d, exercises: [...d.exercises, pe] })) });
      },
      addAutoPlanned: (dayId) => {
        const { program, profile } = get();
        const day = program?.days.find((d) => d.id === dayId);
        if (!program || !profile || !day) return null;
        const pe = suggestExtra(day, program, profile);
        if (!pe) return null;
        set({ program: mapDay(program, dayId, (d) => ({ ...d, exercises: [...d.exercises, pe] })) });
        return pe.exerciseId;
      },
      // shu hafta kunida boshqa kun bo'lsa — o'rin almashadi (ikki kun bitta kunga tushmasin)
      moveDay: (dayId, weekday) => {
        const program = get().program;
        const moving = program?.days.find((d) => d.id === dayId);
        if (!program || !moving || moving.weekday === weekday) return;
        const days = program.days.map((d) => (d.id === dayId ? { ...d, weekday } : d.weekday === weekday ? { ...d, weekday: moving.weekday } : d));
        // shu ikki kunning «faqat shu hafta» ko'chirishi endi eskirdi — doimiy jadval ustun
        const wm = get().weekMoves;
        const swapped = program.days.find((d) => d.weekday === weekday)?.id;
        const now = new Date();
        const today = weekdayIdx(now);
        const week = isoDate(startOfWeek(now));
        const moves = wm?.week === week ? Object.fromEntries(Object.entries(wm.moves).filter(([id]) => id !== dayId && id !== swapped)) : {};
        // o'tgan kunga (yoki o'tgan kundan) doimiy ko'chirish: shu hafta joylashuvi o'zgarmaydi — bajarilgan mashg'ulot
        // kelasi kunda yana chiqmasin, kelasi kungi mashg'ulot «o'tkazib yuborilgan» bo'lib qolmasin; yangi jadval keyingi haftadan
        const eff = applyWeekMoves(program.days, wm, week);
        const effOf = (id: string) => eff.find((d) => d.id === id)?.weekday;
        const fromNow = effOf(dayId) ?? moving.weekday;
        if (weekday < today || fromNow < today) {
          moves[dayId] = fromNow;
          if (swapped) moves[swapped] = effOf(swapped) ?? weekday;
        }
        set({ program: { ...program, days }, weekMoves: Object.keys(moves).length ? { week, moves } : undefined });
        // profildagi jadval ham shu kunlar bo'lsin (aks holda dastur qayta tuzilganda kunlar eski joyiga qaytadi)
        const p = get().profile;
        if (p && !program.coach && days.length === p.trainingDays.length) set({ profile: { ...p, trainingDays: days.map((d) => d.weekday).sort((a, b) => a - b) } });
      },
      addDay: (weekday, title) => {
        const program = get().program;
        if (!program) return null;
        const day: WorkoutDay = { id: uid(), title, focus: OWN_DAY.focus, weekday, exercises: [], estMin: estimateMinutes([]) };
        const days = [...program.days, day];
        set({ program: { ...program, days } });
        syncSchedule(days, program);
        return day.id;
      },
      removeDay: (dayId) => {
        const program = get().program;
        if (!program || program.days.length <= 1) return;
        const days = program.days.filter((d) => d.id !== dayId);
        set({ program: { ...program, days } });
        syncSchedule(days, program);
      },

      startWorkout: (day, plan0, readiness, initialEx0, title, routineId, cardio) => {
        // katalogda yo'q mashqlar (yangilanishda olib tashlangan) mashg'ulotga kirmaydi — sahifa yiqilmasin
        const plan = plan0.filter((pe) => !!exById(pe.exerciseId));
        const initialEx = initialEx0?.filter((e) => !!exById(e.exerciseId));
        const exercises: ExerciseLog[] = initialEx ?? plan.map((pe) => ({ exerciseId: pe.exerciseId, sets: Array.from({ length: pe.sets }, () => ({ kg: 0, reps: 0, done: false })) }));
        set({
          active: {
            log: { id: uid(), dayId: day?.id, title: day?.title ?? title ?? 'Erkin mashg‘ulot', startedAt: new Date().toISOString(), durationMin: 0, exercises, readiness },
            index: 0,
            restEndsAt: null,
            restTotal: 0,
            readiness,
            plan,
            // A/B navbati bilan almashgan kun (chiziqli dastur) — shablondan farq qiladi, dasturga yozilmaydi
            startIds: rotated(get().program, day) ? undefined : plan.map((p) => p.exerciseId),
            programId: day ? get().program?.id : undefined,
            routineId,
            cardio,
          },
        });
        emit('workout_started', { in_program: !!day, exercises: exercises.length });
      },
      setActiveIndex: (i) => {
        const a = get().active;
        if (a) set({ active: { ...a, index: i } });
      },
      updateSet: (exIdx, setIdx, patch) => {
        const a = get().active;
        if (!a) return;
        const exercises = a.log.exercises.map((e, i) => (i !== exIdx ? e : { ...e, sets: e.sets.map((s, j) => (j === setIdx ? { ...s, ...patch } : s)) }));
        set({ active: { ...a, log: { ...a.log, exercises }, ...(patch.done ? { lastSetAt: Date.now() } : {}) } });
      },
      addSet: (exIdx, s) => {
        const a = get().active;
        if (!a) return;
        const exercises = a.log.exercises.map((e, i) => {
          if (i !== exIdx) return e;
          // yangi set bo'sh: oldingi qiymatlar ko'chirilsa, bajarilmagan set ham «to'ldirilgan» deb saqlanardi;
          // vazn va takror maydonlarda kulrang taklif sifatida ko'rinadi, set belgilanganda o'sha qiymat olinadi
          return { ...e, sets: [...e.sets, { kg: 0, reps: 0, done: false, ...s }] };
        });
        set({ active: { ...a, log: { ...a.log, exercises } } });
      },
      addWarmups: (exIdx, n) => {
        const a = get().active;
        if (!a || n <= 0) return;
        const exercises = a.log.exercises.map((e, i) => (i !== exIdx ? e : { ...e, sets: [...Array.from({ length: n }, () => ({ kg: 0, reps: 0, done: false, warmup: true })), ...e.sets] }));
        set({ active: { ...a, log: { ...a.log, exercises } } });
      },
      removeSets: (exIdx, js) => {
        const a = get().active;
        if (!a) return;
        const exercises = a.log.exercises.map((e, i) => (i !== exIdx ? e : { ...e, sets: e.sets.filter((_, j) => !js.includes(j)) }));
        set({ active: { ...a, log: { ...a.log, exercises } } });
      },
      putSets: (exIdx, items) => {
        const a = get().active;
        if (!a) return;
        const exercises = a.log.exercises.map((e, i) => {
          if (i !== exIdx) return e;
          const sets = [...e.sets];
          for (const x of [...items].sort((p, q) => p.j - q.j)) sets.splice(Math.min(x.j, sets.length), 0, x.set);
          return { ...e, sets };
        });
        set({ active: { ...a, log: { ...a.log, exercises } } });
      },
      removeActiveExercise: (exIdx) => {
        const a = get().active;
        if (!a || a.log.exercises.length <= 1 || !a.log.exercises[exIdx]) return;
        const removed = a.log.exercises[exIdx].exerciseId;
        const exercises = a.log.exercises.filter((_, i) => i !== exIdx);
        const plan = a.plan.filter((_, i) => i !== exIdx);
        // qo'shilgan mashq bo'lsa — dasturga ham yozilmasin
        const added = (a.added ?? []).filter((id) => id !== removed || exercises.some((e) => e.exerciseId === id));
        set({ active: { ...a, plan, added, index: Math.min(exIdx, exercises.length - 1), log: { ...a.log, exercises } } });
      },
      markFilledDone: () => {
        const a = get().active;
        if (!a) return 0;
        let n = 0;
        const exercises = a.log.exercises.map((e) => ({
          ...e,
          sets: e.sets.map((s) => {
            if (s.done || !setFilled(s, exById(e.exerciseId))) return s;
            n++;
            return { ...s, done: true };
          }),
        }));
        if (n) set({ active: { ...a, log: { ...a.log, exercises } } });
        return n;
      },
      // bajarilgan setlar o'chmaydi: eski mashq shu setlar bilan qoladi, yangisi qolgan setlar bilan undan keyin qo'yiladi
      swapActive: (exIdx, newId) => {
        const a = get().active;
        const cur = a?.log.exercises[exIdx];
        const newEx = exById(newId);
        if (!a || !cur || !newEx || cur.exerciseId === newId) return;
        const done = cur.sets.filter((s) => s.done);
        const fresh = (n: number) => Array.from({ length: Math.max(1, n) }, () => ({ kg: 0, reps: 0, done: false }));
        const pe = a.plan[exIdx] ?? manualPlanned(newEx, get().profile);
        const swaps = [...(a.swaps ?? []), { from: cur.exerciseId, to: newId }];
        if (!done.length) {
          const exercises = a.log.exercises.map((e, i) => (i !== exIdx ? e : { exerciseId: newId, sets: fresh(e.sets.length) }));
          const plan = a.plan.map((p, i) => (i === exIdx ? swapPlanned(p, newEx, get().profile) : p));
          set({ active: { ...a, plan, swaps, log: { ...a.log, exercises } } });
          return;
        }
        const left = cur.sets.length - done.length;
        const exercises = [...a.log.exercises];
        exercises.splice(exIdx, 1, { ...cur, sets: done }, { exerciseId: newId, sets: fresh(left) });
        const plan = [...a.plan];
        plan.splice(exIdx + 1, 0, { ...swapPlanned(pe, newEx, get().profile), sets: Math.max(1, left) });
        set({ active: { ...a, plan, swaps, index: exIdx + 1, log: { ...a.log, exercises } } });
      },
      easeActive: (exIdx, toId, everywhere) => {
        const a0 = get().active;
        const cur = a0?.log.exercises[exIdx];
        const toEx = exById(toId);
        if (!a0 || !cur || !toEx || cur.exerciseId === toId) return;
        const pe0 = a0.plan[exIdx];
        const origin = pe0?.easedFrom ?? cur.exerciseId;
        // asl reja: «1–5» javobi bugungi maqsadni pasaytirgan bo'lsa — rejadagisi
        const asked = a0.asked?.[cur.exerciseId];
        const easedPlan = pe0 && (pe0.easedPlan ?? { ...easedPlanOf(pe0), ...(asked ? { repMin: asked.repMin } : {}) });
        const at = cur.sets.some((s) => s.done) ? exIdx + 1 : exIdx;
        get().swapActive(exIdx, toId);
        const a = get().active;
        if (!a) return;
        set({ active: { ...a, plan: a.plan.map((p, i) => (i === at ? { ...p, easedFrom: origin, easedPlan } : p)) } });
        const { program, profile } = get();
        if (everywhere && program && profile) set({ program: easeProgram(program, origin, toId, profile) });
      },
      uneaseActive: (exIdx) => {
        const a = get().active;
        const pe = a?.plan[exIdx];
        const cur = a?.log.exercises[exIdx];
        const back = pe?.easedFrom ? exById(pe.easedFrom) : undefined;
        if (!a || !pe || !cur || !back) return;
        const at = cur.sets.some((s) => s.done) ? exIdx + 1 : exIdx;
        get().swapActive(exIdx, back.id);
        const a1 = get().active;
        if (a1 && pe.easedPlan) set({ active: { ...a1, plan: a1.plan.map((p, i) => (i === at ? { ...p, ...pe.easedPlan } : p)) } });
        const { program, profile } = get();
        if (program) set({ program: uneaseProgram(program, cur.exerciseId, profile) });
      },
      answerAbility: (exIdx, ans) => {
        const a = get().active;
        const pe = a?.plan[exIdx];
        const cur = a?.log.exercises[exIdx];
        if (!a || !pe || !cur) return;
        const prev = a.asked?.[cur.exerciseId];
        const repMin0 = prev?.repMin ?? pe.repMin;
        // «1–5 marta» (rejada 6–10): birinchi maqsad yarmi — 3 marta, keyin tarix bo'yicha har safar +1 (yuqori chegara o'zgarmaydi)
        const repMin = ans === 'some' ? Math.max(1, Math.round(repMin0 / 2)) : repMin0;
        set({
          active: {
            ...a,
            asked: { ...a.asked, [cur.exerciseId]: { ans, repMin: repMin0 } },
            plan: a.plan.map((p, i) => (i === exIdx ? { ...p, repMin } : p)),
          },
        });
      },
      markPain: (exerciseId) => {
        const a = get().active;
        if (!a || a.log.painEx?.includes(exerciseId)) return;
        set({ active: { ...a, log: { ...a.log, painEx: [...(a.log.painEx ?? []), exerciseId] } } });
      },
      addActiveExercise: (exId) => {
        const a = get().active;
        const ex = exById(exId);
        if (!a || !ex) return;
        const pe = manualPlanned(ex, get().profile);
        set({
          active: {
            ...a,
            plan: [...a.plan, pe],
            added: [...(a.added ?? []), exId],
            index: a.log.exercises.length,
            log: { ...a.log, exercises: [...a.log.exercises, { exerciseId: exId, sets: Array.from({ length: pe.sets }, () => ({ kg: 0, reps: 0, done: false })) }] },
          },
        });
      },
      startRest: (sec) => {
        const a = get().active;
        if (a) set({ active: { ...a, restEndsAt: Date.now() + sec * 1000, restTotal: sec } });
      },
      adjustRest: (d) => {
        const a = get().active;
        if (a?.restEndsAt) set({ active: { ...a, restEndsAt: Math.max(Date.now(), a.restEndsAt + d * 1000), restTotal: Math.max(5, a.restTotal + d) } });
      },
      stopRest: () => {
        const a = get().active;
        if (a) set({ active: { ...a, restEndsAt: null } });
      },
      finishWorkout: (fb) => {
        const a = get().active;
        if (!a) return null;
        // 0 takrorli «bajarilgan» set ma'lumot bermaydi (statistikani buzadi) — saqlanmaydi
        const exercises = a.log.exercises.map((e) => ({ ...e, sets: e.sets.filter((s) => s.done && s.reps > 0) })).filter((e) => e.sets.length > 0);
        if (!exercises.length) {
          set({ active: null });
          return null;
        }
        // unutilgan mashg'ulot: oxirgi setdan ko'p o'tgan bo'lsa davomiylik shu yerda kesiladi (ko'pi bilan 4 soat)
        const end = workoutEnd(a);
        const finishedAt = new Date(end).toISOString();
        const durationMin = Math.max(1, Math.round((end - new Date(a.log.startedAt).getTime()) / 60000));
        const program = get().program;
        const profile = get().profile;
        const pace = program ? mesoPace(program, profile) : 1;
        // yengillashtirish haftasida bajarilgan dastur mashg'uloti (shu mashg'ulotdan oldingi blok holati) — keyingi blok uchun tayanch bo'lmaydi
        const msNow = program && profile ? mesoState(program, get().logs, profile.level, pace) : null;
        const inProgram = !!(a.log.dayId && program?.days.some((d) => d.id === a.log.dayId));
        const log: WorkoutLog = {
          ...a.log,
          exercises,
          finishedAt,
          durationMin,
          muscleFb: fb?.muscles,
          painEx: fb ? (fb.pain.length ? fb.pain : undefined) : a.log.painEx,
          deload: msNow?.deload && inProgram ? true : undefined,
        };
        // shu id li yozuv allaqachon tarixda bo'lsa (boshqa qurilmada yakunlangan mashg'ulot sinxron orqali qaytgan) —
        // ikkinchi nusxa qo'shilmaydi, almashtiriladi (aks holda bir mashg'ulot ikki marta sanalardi)
        const others = get().logs.filter((l) => l.id !== log.id);
        const prs = detectPRs(log, others);
        const logs = [...others, log];
        // RP uslubidagi moslashuv: har mushak uchun alohida — kam pump/oson/tez tiklanish → set qo'shiladi,
        // hali og'riyotgan yoki juda og'ir → kamayadi. Haftalik hajm MRV dan oshmaydi.
        const meso = program && profile ? mesoState(program, logs, profile.level, pace).meso : 0;
        const setDelta = get().setDeltaMeso === meso ? { ...get().setDelta } : {};
        if (fb?.muscles && program) {
          const vol = weeklyVolume(program);
          for (const [g, f] of Object.entries(fb.muscles) as [MuscleGroup, MuscleFeedback][]) {
            const freq = Math.max(1, program.days.filter((d) => d.exercises.some((pe) => exById(pe.exerciseId)?.primary.some((m) => MUSCLES[m].group === g))).length);
            const maxUp = Math.max(0, Math.floor((mrvAt(g, freq) - vol[g]) / freq));
            setDelta[g] = Math.max(-2, Math.min(maxUp, (setDelta[g] ?? 0) + setChange(f)));
          }
        }
        set({ logs, active: null, lastPRs: prs, setDelta, setDeltaMeso: meso });
        const sets = exercises.reduce((n, e) => n + e.sets.length, 0);
        const volume = exercises.reduce((n, e) => n + e.sets.reduce((m, s) => m + (s.kg || 0) * (s.reps || 0), 0), 0);
        emit('workout_completed', { duration_min: durationMin, exercises: exercises.length, sets, volume_kg: Math.round(volume), prs: prs.length, in_program: inProgram });
        return log;
      },
      discardWorkout: () => set({ active: null }),
      deleteLog: (id) => set({ logs: get().logs.filter((l) => l.id !== id) }),
      updateLog: (id, exercises) => {
        const clean = exercises.map((e) => ({ ...e, sets: e.sets.filter((s) => s.reps > 0) })).filter((e) => e.sets.length > 0);
        if (!clean.length) return;
        set({ logs: get().logs.map((l) => (l.id === id ? { ...l, exercises: clean } : l)) });
      },

      addBody: (e) => {
        const rest = get().body.filter((b) => b.date !== e.date);
        const prev = get().body.find((b) => b.date === e.date);
        set({ body: [...rest, { ...prev, ...e }].sort((a, b) => a.date.localeCompare(b.date)) });
        // profil vazni — faqat eng so'nggi o'lchov bo'yicha
        if (e.weightKg && !get().body.some((b) => b.weightKg && b.date > e.date)) {
          const p = get().profile;
          if (p) set({ profile: { ...p, weightKg: e.weightKg } });
        }
      },
      addFood: (e) => {
        set({ food: [...get().food, e] });
        emit('food_logged', { kcal: Math.round(e.kcal), meal: e.meal, from_catalog: !!e.foodId });
      },
      removeFood: (id) => set({ food: get().food.filter((x) => x.id !== id) }),
      addWater: (ml) => {
        const d = isoDate();
        set({ water: { ...get().water, [d]: Math.max(0, (get().water[d] ?? 0) + ml) } });
      },
      setShopping: (patch) => set({ shopping: { ...(get().shopping ?? NO_SHOPPING), ...patch } }),
      addStretch: (min) => {
        emit('stretch_completed', { min: Math.round(Math.max(0, min)) });
        const d = isoDate();
        set({ stretchLog: { ...get().stretchLog, [d]: Math.round(((get().stretchLog[d] ?? 0) + Math.max(0, min)) * 10) / 10 } });
      },
      setReadiness: (score) => {
        const r = { ...get().readiness };
        if (score === undefined) delete r[isoDate()];
        else r[isoDate()] = score;
        set({ readiness: r });
      },
      completeLesson: (id) => {
        if (!get().lessonsDone.includes(id)) {
          set({ lessonsDone: [...get().lessonsDone, id] });
          emit('lesson_completed', { lesson: id.slice(0, 60) });
        }
      },
      setKcalAdjust: (n) => set({ kcalAdjust: clampKcalAdjust(n), kcalAdjustAt: isoDate() }),
      markAchievements: (ids) => set({ seenAchievements: Array.from(new Set([...get().seenAchievements, ...ids])) }),
      setSettings: (patch) => set({ settings: { ...get().settings, ...patch } }),
      // akkaunt va sinxron holati saqlanadi: tiklangan ma'lumot "hozir tahrirlangan" deb belgilanadi va bulutga yuboriladi,
      // bulutdagi (zaxirada yo'q) mashg'ulotlar o'chirilmaydi — qayta o'qilib qo'shiladi
      importData: (json) => {
        let d: unknown;
        try {
          d = JSON.parse(json);
        } catch {
          return false;
        }
        const res = sanitizeData(d, true);
        if (!res) return false;
        const data = res.data;
        const now = Date.now();
        const keys = [
          'profile:me',
          'program:current',
          'meta:state',
          ...data.logs.filter((l) => l.finishedAt).map((l) => `log:${l.id}`),
          ...data.body.map((b) => `body:${b.date}`),
          ...new Set(data.food.map((f) => `food:${f.date}`)),
        ];
        const sync = get().sync;
        set({
          ...data,
          active: null,
          lastPRs: [],
          sync: { ...sync, cursor: 0, hashes: {}, stamps: {}, base: {}, forceLocal: true, epoch: (sync.epoch ?? 0) + 1, edited: { ...sync.edited, ...Object.fromEntries(keys.map((k) => [k, now])) } },
        });
        return true;
      },
      // qurilmadagi ma'lumotlar o'chiriladi; akkauntdan ham chiqiladi — bulutdagi nusxa saqlanib qoladi
      reset: () => set({ ...initial }),
      // chiqishda sinxron holati saqlanadi: qayta kirilganda oflayn yozilganlar yo'qolmaydi. Boshqa akkaunt — boshidan.
      setAccount: (a) => {
        const { sync, account } = get();
        if (!a) return set({ account: null, sync: { ...sync, uid: sync.uid ?? account?.user.id, status: 'idle', error: undefined } });
        const same = !sync.uid || sync.uid === a.user.id;
        if (same) return set({ account: a, sync: { ...sync, uid: a.user.id } });
        // boshqa akkaunt: oldingi egasining (telefonda qoldirilgan) ma'lumoti yangi akkauntga yuborilmasin — qurilma tozalanadi,
        // yangi egasining ma'lumoti bulutdan keladi (oldingisiniki uning bulutida saqlangan)
        set({ ...initial, account: a, sync: { ...INITIAL_SYNC, uid: a.user.id } });
      },
      // akkaunt o'chirildi — bulut bo'sh, eski id endi yo'q. Qayta ro'yxatdan o'tilganda (yangi id) telefondagi
      // ma'lumot o'chirilmasin — «boshqa akkaunt» deb qaralmaydi, hammasi yangi akkauntga qaytadan yuboriladi
      accountDeleted: () => set({ account: null, sync: { ...INITIAL_SYNC, edited: get().sync.edited } }),
      // Telegram akkaunti: boshqa Telegram foydalanuvchisi — sinxron holati boshidan
      setCloud: (c) => {
        const { sync, cloud } = get();
        // akkaunt o'chirildi — bulut bo'sh: qayta ro'yxatdan o'tilsa hammasi qaytadan yuborilsin (tahrir vaqtlari qoladi)
        if (!c) return set({ cloud: null, sync: { ...INITIAL_SYNC, edited: sync.edited } });
        const id = `tg:${c.tgId}`;
        // shu Telegram akkaunti o'chirib, qayta ro'yxatdan o'tgan (boshqa qurilmada) — serverda yangi akkaunt, kursor boshidan
        const reRegistered = !!cloud && cloud.tgId === c.tgId && cloud.at !== c.at;
        const same = !reRegistered && (!sync.uid || sync.uid === id);
        set({ cloud: c, sync: same ? { ...sync, uid: id } : { ...INITIAL_SYNC, edited: sync.edited, uid: id } });
      },
      patchAccount: (patch) => {
        const a = get().account;
        if (a) set({ account: { ...a, ...patch } });
      },
      setSync: (patch) => set({ sync: { ...get().sync, ...patch } }),
      markNote: (id) => set({ seenNotes: Array.from(new Set([...get().seenNotes, id])).slice(-50) }),
      ackProgram: (at) => set({ programAck: at }),
      // faqat oldinga: eski haftaning hisobotini ko'rish Bugun'dagi eslatmani qaytarib chiqarmasin
      setReportSeen: (week) => set({ reportSeen: !get().reportSeen || week > get().reportSeen! ? week : get().reportSeen }),
      setWeekMoves: (wm) => set({ weekMoves: wm }),
      setTargets: (t) => set({ targets: t }),
      saveGoal: (g) => {
        emit(get().goals[g.id] ? 'goal_updated' : 'goal_set');
        set({ goals: { ...get().goals, [g.id]: g } });
      },
      removeGoal: (id) => {
        const next = { ...get().goals };
        delete next[id];
        set({ goals: next });
      },
      saveMyRoutine: (r) => {
        const all = get().myRoutines;
        const isNew = !all[r.id];
        if (isNew && Object.keys(all).length >= MAX_MY_ROUTINES) return false;
        // katalogda yo'q mashq saqlanmaydi; nom va mashqlar soni chegaralanadi
        const exercises = r.exercises.filter((pe) => !!exById(pe.exerciseId)).slice(0, MAX_MY_EXERCISES);
        const title = r.title.trim().slice(0, MY_TITLE_MAX) || 'Mening to‘plamim';
        set({ myRoutines: { ...all, [r.id]: { ...r, title, exercises, updatedAt: new Date().toISOString() } } });
        // har tahrirda emas — faqat yangi to'plam tuzilganda (tahrir bir necha bosishdan iborat, analitikani to'ldirib yuborardi)
        if (isNew) emit('set_created', { exercises: exercises.length, ...(r.from ? { from: r.from } : {}) });
        return true;
      },
      removeMyRoutine: (id) => {
        const next = { ...get().myRoutines };
        delete next[id];
        set({ myRoutines: next });
      },
      setExNote: (exId, text) => {
        const next = { ...get().exNotes };
        if (text.trim()) next[exId] = text.trim().slice(0, 200);
        else delete next[exId];
        set({ exNotes: next });
      },
      // faqat mashq tanlovi saqlanadi (almashtirish va qo'shimcha): kunlik moslashuvlar (yengillashtirish, mushak fikri,
      // haftalik RIR) dasturga yozilmaydi, mashg'ulot paytida dasturda qilingan boshqa tahrirlar bosib ketilmaydi
      applyWorkoutToDay: (dayId, edits) =>
        set({
          program: mapDay(get().program, dayId, (d) => {
            let exercises = d.exercises.map((slot) => {
              const sw = edits.swaps.find((x) => x.from === slot.exerciseId);
              const to = sw && exById(sw.to);
              // mashg'ulotdagi almashtirish bilan bir xil qoida: vaqtli ↔ takrorli, o'z takror chegarasi yoki sxemaga mos emas — reja yangi mashqdan
              return to ? swapPlanned(slot, to, get().profile) : slot;
            });
            for (const p of edits.added) if (!exercises.some((x) => x.exerciseId === p.exerciseId)) exercises = [...exercises, { ...p }];
            return { ...d, exercises };
          }),
        }),
    };
    },
    {
      name: STATE_KEY,
      version: 4,
      // umumiy telefonda joy yetmasa (tgStorage) — faqat xotirada; aks holda joy tugashi amallarni buzmaydigan localStorage
      storage: createJSONStorage(() => (memoryOnly ? memoryStorage : safeLocal)),
      // ma'lumot yo'qolmaydi; 1 → 2: «To‘liq zal» tanlagan eski profilga katalog bilan qo'shilgan jihozlar ham beriladi (bir marta)
      // 2 → 3: shtangasi bor profilga disklar (diskli mashqlar ham tanlanadi)
      migrate: (persisted, version) => {
        const s = persisted as State;
        if (version < 2 && s?.profile && Array.isArray(s.profile.equipment)) s.profile = { ...s.profile, equipment: upgradeFullGym(s.profile.equipment) };
        if (version < 3 && s?.profile && Array.isArray(s.profile.equipment)) s.profile = { ...s.profile, equipment: addPlates(s.profile.equipment) };
        // 3 → 4: eski rasmli mashqlar dastur va o'z to'plamlarida yangi o'xshashiga almashadi (data/retired.ts)
        if (version < 4) retireInState(s);
        return s;
      },
      // eski versiyada saqlangan haddan tashqari tuzatish chegaraga keltiriladi
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<State>;
        return { ...current, ...p, active: cleanActive(p.active), kcalAdjust: clampKcalAdjust(typeof p.kcalAdjust === 'number' ? p.kcalAdjust : 0) };
      },
      partialize: (s) => {
        const { lastPRs: _ignored, ...rest } = s;
        void _ignored;
        return rest as unknown as State;
      },
    },
  ),
);

// ilova ikki oynada ochilgan bo'lsa: boshqa oynada saqlangan holat shu yerga olinadi (eski holat uni bosib ketmasin)
if (typeof window !== 'undefined' && !memoryOnly)
  window.addEventListener('storage', (e) => {
    if (e.key === STATE_KEY && e.newValue) rehydrateFromOtherTab();
  });

/** boshqa oynadagi holat olinmoqda: bu shu oynadagi tahrir emas (sinxron uni «tahrirlangan» deb belgilamaydi) */
export let fromOtherTab = false;
export function rehydrateFromOtherTab() {
  fromOtherTab = true;
  try {
    // localStorage sinxron: holat shu chaqiruv ichida yoziladi
    void useStore.persist.rehydrate();
  } finally {
    fromOtherTab = false;
  }
}

export function exportData(): string {
  const s = useStore.getState();
  const data = {
    app: 'kachok',
    version: 1,
    exportedAt: new Date().toISOString(),
    profile: s.profile,
    program: s.program,
    logs: s.logs,
    body: s.body,
    food: s.food,
    water: s.water,
    shopping: s.shopping,
    stretchLog: s.stretchLog,
    readiness: s.readiness,
    lessonsDone: s.lessonsDone,
    kcalAdjust: s.kcalAdjust,
    kcalAdjustAt: s.kcalAdjustAt,
    setDelta: s.setDelta,
    setDeltaMeso: s.setDeltaMeso,
    seenAchievements: s.seenAchievements,
    settings: s.settings,
    exNotes: s.exNotes,
    goals: s.goals,
    myRoutines: s.myRoutines,
  };
  return JSON.stringify(data, null, 1);
}
