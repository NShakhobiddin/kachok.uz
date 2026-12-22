// Mashq shu odamga mosmi — YAGONA qoida. Dastur tuzish, almashtirish, «Tez mashg'ulot», tayyor to'plamni moslash va «Sizga mos»
// tavsiyalari shu yerdagi funksiyalarni ishlatadi: bir joyda taqiqlangan mashq boshqa joyda taklif qilinmasin.
//
// 1) Og'riq yoki jarohat (injuries): mashqdagi `avoid` — taklif qilinmaydi, `caution` — faqat mosrog'i bo'lmasa.
// 2) Sog'liq so'rovnomasi (healthFlags, PAR-Q+ savollari — pages/Onboarding.tsx → HEALTH):
//    · har qanday «ha» — murakkab (3-daraja) va yuqori xavfli (risk 3: shtanga tana ustida) mashqlarsiz, har setda kamida 3 marta zaxira;
//    · yurak, qon bosimi, ko'krak og'rig'i, bosh aylanishi, shifokor nazorati — yana sakrash, portlovchi va yuqori shiddatli
//      mashqlarsiz, bosh yurakdan pastga tushadigan holatlarsiz; og'irlik bilan 8–12 marta (kam takror va og'ir vazn emas);
//    · suyak yoki bo'g'im muammosi — sakrash, umurtqani yuk bilan bukish-burash va cho'zilishda oxirigacha egilishsiz.
//    Asos: AHA 2023 (Paluch va boshq., Circulation, 10.1161/CIR.0000000000001189) — nazoratdagi gipertoniyada past va o'rta shiddat,
//    8–12 marta; ACSM 2015 (Riebe va boshq., 10.1249/MSS.0000000000000664) — belgi yoki tashxis bo'lsa shiddat hal qiladi;
//    Buyuk Britaniya osteoporoz konsensusi 2022 (10.1136/bjsports-2021-104634) — umurtqani kuchli bukishdan saqlanish.
// 3) Daraja: 3-daraja — faqat tajribaliga, boshlovchiga yuqori xavfli mashq o'zi taklif qilinmaydi (tooHard).
import { riskOf } from '../data/safety';
import { personalSafety } from './safety';
import type { Exercise, Level, PlannedExercise, Profile } from '../types';

type Hurt = Pick<Profile, 'injuries'>;
type Health = { healthFlags?: string[] };

/** PAR-Q+ savollari raqami → qoida turi */
export const HEART_FLAGS: readonly string[] = ['0', '1', '2', '6'];
export const BONE_FLAG = '5';

/** sakrash va zarba: suyak-bo'g'im, yurak va tizza uchun og'ir */
export const IMPACT: ReadonlySet<string> = new Set(
  'jump-squat plyo-lunge plyo-push-up clap-push-ups box-jump standing-broad-jump skater-jump pogo-jump single-leg-pogo-jump burpees jumping-jacks jump-rope high-knees heel-flicks running treadmill-running'.split(' '),
);
/** portlovchi yoki yuqori shiddatli (interval) mashqlar: puls va bosim keskin ko'tariladi */
export const INTENSE: ReadonlySet<string> = new Set(
  'mountain-climber battle-ropes battle-rope-double-slam air-bike ski-erg medicine-ball-slam medicine-ball-side-throw kb-swing one-arm-kettlebell-swing one-arm-dumbbell-swing kettlebell-swing-clean double-kettlebell-dead-clean dumbbell-snatch dumbbell-clean-and-press'.split(' '),
);
/** bosh yurakdan past: bosim va bosh aylanishi */
export const HEAD_DOWN: ReadonlySet<string> = new Set(
  'pike-push-up decline-push-up decline-bench-press decline-bench-press-ez-bar decline-bench-press-barbell smith-machine-decline-bench-press decline-db-fly decline-crunch handstand-push-ups dragon-flag ball-pike pilates-roll-over dumbbell-windmill kettlebell-windmills downward-dog-knee-tuck downward-dog-to-knee-drive downward-dog-to-plank downward-dog-to-upward-dog inchworm down-dog downward-dog-pedal downward-dog-to-low-lunge standing-forward-fold-to-half-lift pilates-roll-down'.split(' '),
);
/** umurtqani yuk bilan yoki ko'p marta bukish va burash (press mashqlari): bel og'rig'ida ham taqiqlanadi (`avoid: lowerBack`) */
export const SPINE_BEND: ReadonlySet<string> = new Set(
  'crunch cable-crunch reverse-crunch bicycle-crunch sit-ups v-ups jackknife-sit-up cocoons decline-crunch cross-body-crunch weighted-wall-crunch machine-seated-crunch balance-dome-crunch russian-twist kettlebell-russian-twist supine-windshield-wipers pilates-roll-over dragon-flag toes-to-bar hanging-pike medicine-ball-side-throw medicine-ball-slam'.split(' '),
);

/** cho'zilishda umurtqani oxirigacha oldinga bukish — suyak yoki bo'g'im muammosida tavsiya qilinmaydi (osteoporoz konsensusi, 2022) */
export const DEEP_FOLD: ReadonlySet<string> = new Set('pilates-roll-down pilates-saw pilates-spine-stretch-forward standing-forward-fold-to-half-lift'.split(' '));

/** Og'riq yoki jarohatga to'g'ri kelmaydigan mashq emasmi */
export const isSafe = (ex: Exercise, p: Hurt): boolean => !(ex.avoid ?? []).some((i) => p.injuries.includes(i));

/** Sog'liq so'rovnomasida (PAR-Q) «ha» javobi bor — ehtiyotkor rejim */
export const cautious = (p: Health): boolean => (p.healthFlags?.length ?? 0) > 0;
export const heartCare = (p: Health): boolean => (p.healthFlags ?? []).some((f) => HEART_FLAGS.includes(f));
export const boneCare = (p: Health): boolean => (p.healthFlags ?? []).includes(BONE_FLAG);

/** Sog'liq so'rovnomasi bo'yicha mosmi */
export function healthOk(ex: Exercise, p: Health): boolean {
  if (!cautious(p)) return true;
  if (ex.level >= 3 || (riskOf(ex) ?? 1) >= 3) return false;
  if (heartCare(p) && (IMPACT.has(ex.id) || INTENSE.has(ex.id) || HEAD_DOWN.has(ex.id))) return false;
  if (boneCare(p) && (IMPACT.has(ex.id) || SPINE_BEND.has(ex.id) || DEEP_FOLD.has(ex.id))) return false;
  return true;
}

/** Nima uchun mos emas: cheklov (og'riq) yoki sog'liq so'rovnomasi; mos bo'lsa — null */
export const whyNot = (ex: Exercise, p: Hurt & Health): 'injury' | 'health' | null => (!isSafe(ex, p) ? 'injury' : !healthOk(ex, p) ? 'health' : null);
/** Ilova o'zi taklif qilishi mumkinmi (cheklov va sog'liq bo'yicha) */
export const allowed = (ex: Exercise, p: Hurt & Health): boolean => whyNot(ex, p) === null;

/** Daraja: 3-darajali — faqat tajribaliga; boshlovchiga yuqori xavfli (risk 3) mashq ham o'zi taklif qilinmaydi */
export const tooHard = (ex: Exercise, level: Level): boolean => (ex.level >= 3 && level !== 'advanced') || (level === 'beginner' && (riskOf(ex) ?? 1) >= 3);

/** Shu cheklovlar bilan ehtiyotkorlik kerak bo'lgan bo'g'imlar soni (mashqdagi belgi va data/safety) */
export const cautionCount = (ex: Exercise, p: Hurt): number => (p.injuries.length ? personalSafety(ex, p.injuries).caution.length : 0);

/** Og'riq bor bo'g'imga yuqori xavfli (risk 3) mashq: taqiq emas, lekin ilova o'zi taklif qilmaydi */
export const riskyForPain = (ex: Exercise, p: Hurt): boolean => (riskOf(ex) ?? 1) >= 3 && cautionCount(ex, p) > 0;

/** Tanlashda bahodan ayiriladigan ball: har ehtiyot bo'g'im uchun 2,5, ustiga yuqori xavfli bo'lsa yana 2,5 */
export const cautionPenalty = (ex: Exercise, p: Hurt): number => cautionCount(ex, p) * 2.5 + (riskyForPain(ex, p) ? 2.5 : 0);

/** Ehtiyotkor rejimdagi doza: kamida 3 marta zaxira, foizli yoki chiziqli og'ir sxemasiz; yurak va bosimda og'irlik bilan 8–12 marta */
export function carefulDose(pe: PlannedExercise, ex: Exercise | undefined, p: Health): PlannedExercise {
  if (!cautious(p)) return pe;
  const out: PlannedExercise = { ...pe, rir: Math.max(pe.rir, 3), scheme: undefined };
  if (ex && heartCare(p) && ex.loadType !== 'bodyweight' && !ex.timed && !ex.repRange && pe.repMin < 8) {
    out.repMin = 8;
    out.repMax = Math.max(pe.repMax, 12);
  }
  return out;
}
