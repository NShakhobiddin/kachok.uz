// Umumiy turlar (types) — butun ilova shu modellar atrofida quriladi.

export type MuscleId =
  | 'chest'
  | 'frontDelts'
  | 'sideDelts'
  | 'rearDelts'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'traps'
  | 'lats'
  | 'upperBack'
  | 'lowerBack'
  | 'abs'
  | 'obliques'
  | 'glutes'
  | 'quads'
  | 'hamstrings'
  | 'adductors'
  | 'calves';

/** Haftalik hajm hisoblanadigan yirik guruhlar */
export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'quads'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'core';

export type EquipmentId =
  | 'barbell'
  | 'rack'
  | 'bench'
  | 'inclineBench'
  | 'dumbbells'
  | 'ezBar'
  | 'kettlebell'
  | 'cable'
  | 'latPulldown'
  | 'seatedRow'
  | 'smith'
  | 'legPress'
  | 'hackSquat'
  | 'legExtension'
  | 'legCurl'
  | 'chestPress'
  | 'pecDeck'
  | 'shoulderPress'
  | 'hyperext'
  | 'pullupBar'
  | 'dipBars'
  | 'bands'
  | 'box'
  | 'cardio'
  | 'hipAbAd'
  | 'seatedCalf'
  | 'assistedPullup'
  | 'preacher'
  | 'tbar'
  | 'abWheel'
  | 'fitball'
  | 'miniBand'
  /* RepDB katalogi bilan qo'shilgan jihozlar (docs/mashqlar-katalogi-tz.md, 7-bo'lim) */
  | 'declineBench'
  | 'trapBar'
  | 'landmine'
  | 'plates'
  | 'trx'
  | 'rings'
  | 'bosu'
  | 'medBall'
  | 'battleRope'
  | 'sled'
  | 'sandbag'
  | 'jumpRope'
  | 'climbRope'
  /** boshqa (kam uchraydigan) trenajyor: belt-squat, GHD, bitseps/triseps/boldir trenajyorlari va h.k. */
  | 'machine';

export type Injury = 'knee' | 'lowerBack' | 'shoulder' | 'wrist' | 'elbow' | 'neck' | 'hip';

export type Pattern =
  | 'squat'
  | 'hinge'
  | 'lunge'
  | 'quadIso'
  | 'hamIso'
  | 'glute'
  | 'calf'
  | 'hPush'
  | 'iPush'
  | 'vPush'
  | 'hPull'
  | 'vPull'
  | 'fly'
  | 'lateral'
  | 'rearDelt'
  | 'biceps'
  | 'triceps'
  | 'core'
  | 'traps'
  /** son ichki mushaklari (trenajyor) — dastur avtomatik tanlamaydi, faqat qo'lda */
  | 'adduction'
  /** bilak bukish va ushlash (katalog): dastur avtomatik tanlamaydi */
  | 'forearm'
  /** cho'zilish va harakatchanlik */
  | 'mobility'
  /** kardio (katalog): dastur avtomatik tanlamaydi */
  | 'cardio';

export type Goal = 'fatLoss' | 'muscle' | 'strength' | 'recomp' | 'health';
/** Dastur uslubi (metodika) */
export type Method = 'auto' | 'hypertrophy' | 'strength' | 'linear' | 'powerbuilding';
export type Sex = 'male' | 'female';
export type Level = 'beginner' | 'intermediate' | 'advanced';

export type BenefitId =
  | 'bone'
  | 'heart'
  | 'metabolic'
  | 'posture'
  | 'backHealth'
  | 'joints'
  | 'mood'
  | 'longevity'
  | 'grip'
  | 'balance'
  | 'core'
  | 'fatLoss';

/* ---------- Animatsiya (figura) ---------- */

export interface Pt {
  x: number;
  y: number;
}

/** Yon ko‘rinishdagi figura pozasi. Burchaklar "soat" bo‘yicha: 0 = tepaga, 90 = oldinga, 180 = pastga. */
export interface SidePose {
  torso: number;
  head?: number;
  /** umurtqa egilishi (xato "dumaloq bel" ko‘rsatish uchun), 0 = to‘g‘ri */
  curve?: number;
  ua: number;
  fa: number;
  th: number;
  sh: number;
  ft?: number;
  ua2?: number;
  fa2?: number;
  th2?: number;
  sh2?: number;
  ft2?: number;
  /** IK: qo‘l (bilak) shu nuqtaga yetadi */
  hand?: Pt;
  hand2?: Pt;
  /** IK: oyoq (to‘piq) shu nuqtaga yetadi */
  foot?: Pt;
  foot2?: Pt;
  /** tovon ko‘tarilishi (0..1) — boldir mashqlari uchun */
  heel?: number;
  /** ushbu kadr uchun langar nuqtasi (harakatlanuvchi langar) */
  at?: Pt;
}

export type Anchor =
  | { joint: 'ankle' | 'hip' | 'shoulder' | 'wrist' | 'toe' | 'knee'; x: number; y: number };

/** Old ko‘rinishdagi figura: qo‘l va oyoqlar o‘ng tomoni uchun, chap tomoni ko‘zgu */
export interface FrontPose {
  ua: number;
  fa: number;
  /** gorizontal yaqinlashtirish (0 = yon tomonda, 90 = oldinga) */
  fwd?: number;
  th?: number;
  sh?: number;
  /** tos balandligi (y) */
  hipY?: number;
  /** yelka ko‘tarilishi (shrug) */
  shrug?: number;
  /** sonlarni kamera tomonga burish (o‘tirgan holat) */
  legFwd?: number;
  /** IK: o‘ng qo‘l shu nuqtaga yetadi (chap tomoni ko‘zgu) */
  hand?: Pt;
  /** chap oyoq alohida (asimmetrik harakat: yonga hamla); berilmasa — o‘ng oyoqning ko‘zgusi */
  th2?: number;
  sh2?: number;
  legFwd2?: number;
  /** tos va gavdani yonga surish (px, + = ekranda o‘ngga) */
  shift?: number;
  /** gavdani oldinga engashtirish, ° (orqadan/olddan qaraganda gavda qisqarib ko‘rinadi) */
  lean?: number;
}

export type PropKind =
  | 'bench'
  | 'inclineBench'
  | 'rack'
  | 'pullupBar'
  | 'dipBars'
  | 'cableTower'
  | 'box'
  | 'seat'
  | 'pad'
  | 'mat'
  | 'legPressFrame'
  | 'machine'
  | 'benchTop'
  | 'seatFront';

export interface Prop {
  kind: PropKind;
  x: number;
  y: number;
  w?: number;
  h?: number;
  angle?: number;
}

export type HeldKind = 'barbell' | 'dumbbell' | 'kettlebell' | 'cable' | 'ezbar' | 'plate' | 'band' | 'handle';

export interface Held {
  kind: HeldKind;
  /** kabel/lenta uchun bog‘lanish nuqtasi */
  from?: Pt;
  /** ikki qo‘l bilan bitta snaryad (old ko‘rinishda shtanga) */
  both?: boolean;
  /** faqat yaqin qo‘lda */
  single?: boolean;
}

/** Oyoqqa bog‘langan dinamik snaryad (oyoq press platformasi, trenajyor yostig‘i) */
export interface FootGear {
  kind: 'platform' | 'anklePad' | 'shinPad' | 'kneePad';
  /** platformaning burchagi */
  angle?: number;
}

export type Phase = 'hold' | 'down' | 'up' | 'squeeze';

export interface KeyFrame<P> {
  pose: P;
  /** keyingi kadrga o‘tish davomiyligi (ms) */
  dur: number;
  phase: Phase;
}

export interface AnimSpec {
  view: 'side' | 'front' | 'back';
  anchor?: Anchor;
  frames: KeyFrame<SidePose | FrontPose>[];
  props?: Prop[];
  held?: Held;
  footGear?: FootGear;
  /** figura qaysi tomonga qaragan */
  facing?: 'right' | 'left';
  /** kamera ramkasi: viewBox */
  frame?: { x: number; y: number; w: number; h: number };
  /** pol balandligi */
  floorY?: number;
}

export interface MistakeDemo {
  /** harakat amplitudasini kamaytirish (0..1) */
  rom?: number;
  /** ma’lum kadrlarga o‘zgartirish */
  set?: { kf: number; pose: Partial<SidePose & FrontPose> }[];
}

export interface Mistake {
  title: string;
  why: string;
  fix: string;
  demo?: MistakeDemo;
}

export type LoadType = 'barbell' | 'dumbbell' | 'machine' | 'cable' | 'bodyweight' | 'kettlebell' | 'band';

export interface Exercise {
  id: string;
  name: string;
  en: string;
  pattern: Pattern;
  mechanics: 'compound' | 'isolation';
  primary: MuscleId[];
  secondary: MuscleId[];
  /** barchasi kerak bo‘lgan jihozlar ([] = tana vazni) */
  equipment: EquipmentId[];
  /** shulardan bittasi kifoya (masalan, skameyka yoki qiya skameyka) */
  equipmentAny?: EquipmentId[];
  level: 1 | 2 | 3;
  /** mushak o‘stirish/kuch uchun samaradorlik bahosi (1–10) */
  score: number;
  loadType: LoadType;
  unilateral?: boolean;
  /** og‘irlik qadami (kg) */
  increment: number;
  /** ushbu jarohatlarda tavsiya etilmaydi */
  avoid?: Injury[];
  /** ehtiyotkorlik bilan */
  caution?: Injury[];
  setup: string[];
  steps: string[];
  cues: string[];
  breathing: string;
  mistakes: Mistake[];
  benefits: { id: BenefitId; text: string }[];
  /** figura animatsiyasi; RepDB katalogi mashqlarida yo'q — ular faqat video bilan */
  anim?: AnimSpec;
  /** tavsiya etilgan sur’at, masalan "3-1-1" (pastga-pauza-yuqoriga) */
  tempo?: string;
  /** vaqtga asoslangan (planka) */
  timed?: boolean;
  /** takror chegarasi (maqsaddan qat’i nazar): masalan Nordik bukilish — 3–6, ko‘p takrorda jarohat xavfi */
  repRange?: [number, number];
  /** yordamchi trenajyor (gravitron): yozilgan kg — yordam, ko'paysa mashq osonlashadi */
  assisted?: boolean;
  /** cho'zilish: kuch mashqi emas — dastur va hajm hisobiga kirmaydi, primary — cho'ziladigan mushaklar */
  kind?: 'stretch';
  /** cho'zilishda bir marta ushlash (soniya; perSide bo'lsa — har tomonga) */
  hold?: number;
  /** har tomonga alohida (o'ng va chap) */
  perSide?: boolean;
  /** dinamik cho'zilish: holat ushlab turilmaydi, hold soniya davomida ritmik takrorlanadi */
  flow?: boolean;
  /** RepDB katalogi mashqi: matnlar guruhi (src/data/katalog/<lib>.text.ts, kerak bo'lganda yuklanadi). Dastur avtomatik tanlamaydi */
  lib?: string;
  /** katalog mashqining xavf darajasi (asosiy mashqlarda — data/safety.ts) */
  risk?: 1 | 2 | 3;
  /** qidiruv uchun qo'shimcha nomlar */
  aka?: string[];
}

/* ---------- Foydalanuvchi va dastur ---------- */

export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'veryActive';

export interface Profile {
  name: string;
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
  bodyFat?: number;
  goal: Goal;
  level: Level;
  daysPerWeek: number;
  /** kunlar soni o'zgargan vaqtlar, eskidan yangiga: `at` gacha haftasiga `n` kun edi (engine/daysHist.ts) */
  daysHist?: { at: string; n: number }[];
  sessionMin: number;
  /** haftaning qaysi kunlari (0 = Dushanba) */
  trainingDays: number[];
  equipment: EquipmentId[];
  injuries: Injury[];
  focus: MuscleGroup[];
  activity: ActivityLevel;
  /** PAR-Q xavf belgilari */
  healthFlags: string[];
  dietPrefs: { noPork: boolean; lactoseFree: boolean; vegetarian: boolean };
  /** dastur uslubi; berilmasa — maqsad, daraja va jihozga qarab avtomatik */
  method?: Method;
  /** kunlar taqsimoti: har mashg'ulot kuni uchun mushak guruhlari (o'zi tanlagan); berilmasa — tavsiya etilgan bo'linma */
  split?: MuscleGroup[][];
  createdAt: string;
}

export interface PlannedExercise {
  exerciseId: string;
  sets: number;
  repMin: number;
  repMax: number;
  rir: number;
  restSec: number;
  note?: string;
  /** yuklama sxemasi: 'block' — haftaga qarab %1RM (kuch bloki), 'linear' — har mashg'ulot +vazn */
  scheme?: 'block' | 'linear';
  /** «Hozircha qila olmayman»: shu mashq o'rniga yengilroq variant qo'yilgan — asl mashq id si (kuch yetganda unga qaytiladi) */
  easedFrom?: string;
  /** asl mashq rejasining takror oralig'i, zaxira va dami — aslga qaytganda tiklanadi (yengil variant o'z oralig'ini oladi: negativ 3–6) */
  easedPlan?: Pick<PlannedExercise, 'repMin' | 'repMax' | 'rir' | 'restSec' | 'note'>;
}

export interface WorkoutDay {
  id: string;
  title: string;
  focus: string;
  /** hafta kuni (0 = Dushanba) */
  weekday: number;
  exercises: PlannedExercise[];
  estMin: number;
}

export interface Program {
  id: string;
  name: string;
  split: string;
  splitWhy: string;
  createdAt: string;
  days: WorkoutDay[];
  /** mezotsikl uzunligi (hafta), oxirgisi — yengillashtirish (deload) */
  mesoWeeks: number;
  /** murabbiy yuborgan dastur */
  coach?: { name: string; at: string };
  /** qaysi uslubda tuzilgan */
  method?: Exclude<Method, 'auto'>;
  startDate: string;
}

export interface SetLog {
  kg: number;
  reps: number;
  /** zaxiradagi takrorlar (0 = chegaragacha) */
  rir?: number;
  done: boolean;
  warmup?: boolean;
  /** maxsus set turi: drop-set yoki chegaragacha (failure) */
  kind?: 'drop' | 'failure';
  /** vazn qo'lda kiritilgan (0 ham) — tavsiya bilan almashtirilmaydi */
  kgSet?: boolean;
}

export interface ExerciseLog {
  exerciseId: string;
  sets: SetLog[];
  note?: string;
}

export interface WorkoutLog {
  id: string;
  dayId?: string;
  title: string;
  startedAt: string;
  finishedAt?: string;
  durationMin: number;
  exercises: ExerciseLog[];
  readiness?: number;
  /** eski (umumiy) fikr — oldingi versiyalardan */
  feedback?: { pump: number; soreness: number; joints: number };
  /** har bir mushak guruhi bo'yicha fikr (RP uslubi) */
  muscleFb?: Partial<Record<MuscleGroup, { pump: 1 | 2 | 3; work: 1 | 2 | 3; recovery: 1 | 2 | 3 | 4 }>>;
  /** bo'g'imda og'riq bergan mashqlar */
  painEx?: string[];
  /** yengillashtirish (deload) haftasida bajarilgan — keyingi blok uchun progressiya tayanchi bo'lmaydi */
  deload?: boolean;
}

/** Foydalanuvchining o'z to'plami («Mashqlar» → «To‘plamlar» → «Mening to‘plamlarim»): mashqlar set/takror/dam bilan.
 *  Bulutda id bo'yicha alohida birlashadi (maqsadlar kabi) */
export interface MyRoutine {
  id: string;
  title: string;
  exercises: PlannedExercise[];
  createdAt: string;
  updatedAt: string;
  /** qaysi tayyor to'plamdan nusxa olingan (id) */
  from?: string;
}

/** Foydalanuvchi maqsadi: kuch (taxminiy 1RM), tana vazni yoki oyiga mashg'ulotlar soni */
export interface UserGoal {
  id: string;
  kind: 'lift' | 'weight' | 'workouts';
  /** kuch maqsadi uchun mashq */
  exerciseId?: string;
  /** lift — 1RM, kg; weight — tana vazni, kg; workouts — oyiga mashg'ulot */
  target: number;
  /** qo'yilgan paytdagi qiymat (progress shundan hisoblanadi) */
  start: number;
  createdAt: string;
  /** muddat, YYYY-MM-DD (ixtiyoriy) */
  deadline?: string;
  /** erishilgan sana */
  doneAt?: string;
}

export interface BodyEntry {
  date: string;
  weightKg?: number;
  /** tana o'lchamlari (sm): bel — kindik sathida, bo'yin — kekirdak ostida, son — dumba sathida */
  waistCm?: number;
  neckCm?: number;
  hipCm?: number;
  chestCm?: number;
  armCm?: number;
  thighCm?: number;
}

/** Ovqat kundaligidagi bitta yozuv */
/** Ovqat → Bozorlik: tanlovlar va belgilar (miqdorlar har safar me'yordan hisoblanadi, saqlanmaydi) */
export interface Shopping {
  days: 3 | 7;
  people: number;
  /** odatdagi ro'yxatdan farqi: mahsulot → olinadimi */
  pick: Record<string, boolean>;
  /** olinganlari (mahsulot yoki o'z yozuvining id si) */
  got: string[];
  /** o'zi yozganlari: id → nomi (ikki qurilmada qo'shilgani birlashsin deb — obyekt) */
  own: Record<string, string>;
}

export interface FoodEntry {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  /** yeyilgan vaqti, "13:20" (qurilma vaqti). Eski yozuvlarda yo'q — ular mahal nomi bilan ko'rsatiladi */
  at?: string;
  /** 0 nonushta · 1 tushlik · 2 kechki · 3 tamaddi (vaqtidan o'zi qo'yiladi) */
  meal: 0 | 1 | 2 | 3;
  foodId?: string;
  name: string;
  g?: number;
  /** "1 kosa", "2 dona" */
  label?: string;
  /** qo'l o'lchovi: kaft, musht, hovuch, qoshiq — bazada yo'q ovqatlar uchun (bazadagisi hisoblanadi: foodHands.ts) */
  h?: [number, number, number, number];
  kcal: number;
  p: number;
  f: number;
  c: number;
}
