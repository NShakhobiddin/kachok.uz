// Hujjat sxemalari. Ilova turlari: src/types.ts (Profile, Program, WorkoutLog, BodyEntry, FoodEntry).
import { z } from 'zod';

/**
 * Uzunligi chegaralangan massiv: avval faqat uzunlik, keyin elementlar tekshiriladi.
 * zod 3 da `z.array(x).max(n)` chegaradan oshsa ham har bir elementni tekshirib, har biri uchun xato yozadi —
 * 4 MB lik `[{},{},...]` (1,4 mln element) ~1 GB xotira va bir necha soniya CPU oladi (GHSA-mrhx-c7xc-m3w5).
 */
export const list = <T extends z.ZodTypeAny>(item: T, max: number, min = 0) =>
  z
    .unknown()
    .superRefine((v, ctx) => {
      if (Array.isArray(v) && v.length > max) ctx.addIssue({ code: z.ZodIssueCode.too_big, maximum: max, type: 'array', inclusive: true, exact: false });
    })
    .pipe(z.array(item).min(min).max(max));

// --- Sinxronlash: yumshoq tekshiruv ---
// Faqat tuzilma va turlar tekshiriladi (massiv/obyekt/satr/son), chegaralar emas: ilovaning haqiqiy hujjati hech qachon
// rad etilmasligi kerak (aks holda butun paket va keyingi barcha sinxronlashlar to'xtaydi). Noma'lum maydonlar saqlanadi.
// Maqsad — murabbiy sahifasi va serverdagi hisob-kitoblar kutilmagan shakldan yiqilmasligi.

/** NaN/Infinity JSON'da null bo'lib keladi — shuning uchun null ham qabul qilinadi */
const num = z.number().nullish();
const str = (max: number) => z.string().max(max).nullish();
const date = z
  .string()
  .max(40)
  .refine((s) => Number.isFinite(Date.parse(s)), 'sana noto‘g‘ri');

const syncPlanned = z.object({ exerciseId: z.string().max(64), sets: num, repMin: num, repMax: num, rir: num, restSec: num, note: str(2000) }).passthrough();
const syncDay = z.object({ id: str(64), title: str(500), weekday: num, exercises: list(syncPlanned, 100) }).passthrough();
const syncProgram = z.object({ days: list(syncDay, 14), mesoWeeks: num, startDate: str(40), split: str(500), name: str(500) }).passthrough();

const syncSet = z.object({ kg: num, reps: num, rir: num, done: z.boolean().nullish(), warmup: z.boolean().nullish() }).passthrough();
const syncLog = z
  .object({
    id: str(64),
    title: str(500),
    startedAt: date,
    finishedAt: str(40),
    durationMin: num,
    exercises: list(z.object({ exerciseId: z.string().max(64), sets: list(syncSet, 100), note: str(2000) }).passthrough(), 100).nullish(),
  })
  .passthrough();

const syncBody = z.object({ date: z.string().max(20), weightKg: num, waistCm: num, neckCm: num, hipCm: num, chestCm: num, armCm: num, thighCm: num }).passthrough();

const syncFood = list(z.object({ id: z.string().max(64), date: z.string().max(20), meal: num, name: str(500), g: num, kcal: num, p: num, f: num, c: num }).passthrough(), 500);

const syncProfile = z
  .object({
    name: str(200),
    goal: str(40),
    level: str(40),
    age: num,
    heightCm: num,
    weightKg: num,
    daysPerWeek: num,
    sessionMin: num,
    trainingDays: list(z.number(), 14).nullish(),
    equipment: list(z.string().max(64), 200).nullish(),
    injuries: list(z.string().max(64), 50).nullish(),
    focus: list(z.string().max(64), 50).nullish(),
    split: list(list(z.string().max(32), 12), 7).nullish(),
  })
  .passthrough();

export const SYNC_DOC_SCHEMAS = {
  profile: syncProfile,
  program: syncProgram,
  log: syncLog,
  body: syncBody,
  food: syncFood,
  meta: z.object({}).passthrough(),
  /** davom etayotgan mashg'ulot: ilova o'qishda tozalaydi (sanitizeActive) */
  active: z.object({}).passthrough(),
} as const;

// --- Murabbiy yuborgan dastur: qat'iy tekshiruv (ilova muharriri chegaralaridan biroz kengroq) ---

const plannedExercise = z
  .object({
    exerciseId: z.string().min(1).max(64),
    sets: z.number().int().min(1).max(10),
    repMin: z.number().int().min(1).max(100),
    repMax: z.number().int().min(1).max(100),
    rir: z.number().min(0).max(10),
    restSec: z.number().int().min(0).max(900),
    note: z.string().max(500).optional(),
    scheme: z.enum(['block', 'linear']).optional(),
  })
  .passthrough()
  .refine((e) => e.repMin <= e.repMax, { message: 'repMin repMax dan katta bo‘lmasligi kerak', path: ['repMin'] });

const workoutDay = z
  .object({
    id: z.string().min(1).max(64),
    title: z.string().max(120),
    focus: z.string().max(300).optional(),
    weekday: z.number().int().min(0).max(6),
    exercises: list(plannedExercise, 30),
    estMin: z.number().min(0).max(600).optional(),
  })
  .passthrough();

export const programSchema = z
  .object({
    id: z.string().min(1).max(64),
    name: z.string().max(120),
    split: z.string().max(120),
    splitWhy: z.string().max(2000).optional(),
    createdAt: z.string().max(40).optional(),
    days: list(workoutDay, 7, 1),
    mesoWeeks: z.number().int().min(1).max(52),
    method: z.enum(['hypertrophy', 'strength', 'linear', 'powerbuilding']).optional(),
    startDate: z.string().max(40),
  })
  .passthrough();
