import { EXERCISE_MAP } from '../data/exercises';
import { CATALOG_ON } from '../data/katalog';
import { ROUTINE_MAP } from '../data/routines';
import { inMinutes } from '../engine/progression';
import { allowed, cautionCount, IMPACT } from '../engine/rules';
import type { EquipmentId, Exercise, MuscleId, Profile } from '../types';

export const LEGS: MuscleId[] = ['quads', 'glutes', 'hamstrings', 'adductors', 'calves'];

/** pozani ushlash vaqti, soniya: har tomon alohida bo'lsa — ikki baravar */
export const holdSec = (ex: Exercise) => (ex.hold ?? 30) * (ex.perSide ? 2 : 1);

/** «60 soniya» / «Har tomon 30 soniya» / «5 daqiqa» (2 daqiqadan uzun — daqiqada) */
export const holdText = (ex: Exercise) => {
  const h = ex.hold ?? 30;
  const t = h >= 120 && h % 60 === 0 ? `${h / 60} daqiqa` : `${h} soniya`;
  return ex.perSide ? `Har tomon ${t}` : t;
};

/**
 * Kuch kunining isinishi (izoh 5, B): zalda — 5 daqiqa kardio trenajyorda (yo'lakcha, zinapoya yoki ellips, qaysi bo'sh bo'lsa).
 * Rasm va «qanday bajariladi» — qiya yo'lakchada yurishniki; ro'yxatda uchta trenajyor rasmi birga ko'rinadi (CARDIO_WARM_IMGS).
 */
const treadmill = EXERCISE_MAP['incline-treadmill-walk'];
export const CARDIO_WARM: Exercise | undefined = treadmill && { ...treadmill, name: 'Kardio trenajyorda', hold: 300, perSide: false };
export const CARDIO_WARM_IMGS = ['stair-climber', 'elliptical-trainer', 'incline-treadmill-walk'];
/** trenajyor yo'q (uyda): joyida yulduzcha sakrash va tizzani baland ko'tarib yugurish — har biri 1 daqiqa */
export const HOME_WARM: Exercise[] = (['jumping-jacks', 'high-knees'] as const).flatMap((id) => (EXERCISE_MAP[id] ? [{ ...EXERCISE_MAP[id], hold: 60, perSide: false }] : []));

/** sakrash mumkin bo'lmaganda (tizza og'rig'i, yurak yoki suyak-bo'g'im muammosi) va sog'liq to'plamlarida — sekin yurish.
 *  Qadamlar o'ziniki: «walking» mashqining matnida tez sur'at aytilgan, isinishda esa sekin */
const walk = EXERCISE_MAP['walking'];
export const EASY_WARM: Exercise | undefined = walk && {
  ...walk,
  name: 'Joyida yurish',
  hold: 120,
  perSide: false,
  steps: ['Tik turing, joyingizda sekin qadam tashlang.', 'Tizzani past ko‘taring, oyoqni yerga yumshoq qo‘ying.', 'Qo‘llar tirsakda biroz bukik, qadamga mos silkinadi.', 'Bemalol gaplasha oladigan sur’atda yuring.'],
};
/** zalda — yo'lakchada: zinapoya trenajyori va qiyalik emas */
export const EASY_TREADMILL: Exercise | undefined = walk && {
  ...walk,
  name: 'Yo‘lakchada sekin yurish',
  hold: 300,
  perSide: false,
  steps: ['Yo‘lakchani tekis qo‘ying: qiyalik 0.', 'Eng past tezlikdan boshlang, 1–2 daqiqada biroz oshiring.', 'Gavda tik, nigoh oldinga, tutqichga osilmang.', 'Bemalol gaplasha oladigan sur’atda yuring.'],
};

/**
 * cho'zilish: har o'rinda — birinchisi, cheklovga to'g'ri kelmasa keyingisi (engine/rules.ts qoidasi bilan). Avval 3D videosi bor pozalar:
 * tizzada — tik turib engashish, belda — «Mushuk–sigir» va «Ochiq kitob». Eski rasmli pozalar faqat oxirgi chora (bir necha bo'g'im birga og'risa)
 */
const COOL_LEGS = [['hip-flexor-stretch', 'standing-forward-fold-to-half-lift', 'open-book-stretch', 'cat-cow', 'hamstring-stretch'], ['pilates-spine-stretch-forward', 'cat-cow', 'open-book-stretch', 'torso-twists', 'calf-stretch']];
const COOL_UPPER = [['pilates-spine-stretch-forward', 'cat-cow', 'open-book-stretch', 'childs-pose'], ['pilates-spine-twist', 'cat-cow', 'open-book-stretch', 'hip-flexor-stretch', 'doorway-chest', 'calf-stretch']];

/** isinish yoki cho'zilish qatori ostidagi matn: trenajyorda — qaysi biri, qolganida — vaqt */
export const bookSub = (ex: Exercise) => (ex === CARDIO_WARM ? `${holdText(ex)} · yo‘lakcha, zinapoya yoki ellips — qaysi bo‘sh bo‘lsa` : holdText(ex));

/** isinish yoki cho'zilish bloki necha daqiqa: pozalar va ular orasida o'tish (30 soniya) */
const bookMin = (xs: Exercise[]) => Math.max(2, Math.round((xs.reduce((a, ex) => a + holdSec(ex), 0) + (xs.length - 1) * 30) / 60));

/** Isinish va cho'zilish: isinish — trenajyorda (uyda — joyida), cho'zilish oyoq kuni bo'lsa — tos va son orqasi, aks holda — umurtqa */
export function bookends(exIds: string[], equipment: readonly EquipmentId[] = [], p?: Pick<Profile, 'injuries' | 'healthFlags'> | null) {
  const legs = exIds.some((id) => EXERCISE_MAP[id]?.primary.some((m) => LEGS.includes(m)));
  const pick = (ids: string[]) => ids.map((id) => EXERCISE_MAP[id]).filter(Boolean) as Exercise[];
  // yangi rasmlar ulanmagan yig'mada (videolarsiz) — avvalgi pozalar: trenajyor va yangi cho'zilishlarning rasmi yo'q
  if (!CATALOG_ON) {
    const warm = pick(['cat-cow', legs ? 'down-dog' : 'thread-needle']);
    const cool = pick(legs ? ['hip-flexor-stretch', 'childs-pose'] : ['childs-pose', 'supine-twist']);
    return { warm, cool, warmMin: bookMin(warm), coolMin: bookMin(cool) };
  }
  // sakrab isinish mumkin emas yoki ehtiyotkorlik kerak (tizza) — sekin yurish: zalda yo'lakchada (zinapoya va ellips taklif qilinmaydi), uyda joyida
  const jumpy = !!p && HOME_WARM.some((ex) => !allowed(ex, p) || (IMPACT.has(ex.id) && cautionCount(ex, p) > 0));
  // bel va tos og'rig'ida trenajyor mumkin, lekin uyda sakrash va yugurish zarbasi — yo'q
  const sore = !!p && p.injuries.some((i) => i === 'lowerBack' || i === 'hip');
  const gym = equipment.includes('cardio');
  const easy = gym ? EASY_TREADMILL : EASY_WARM;
  const warm = (jumpy || (sore && !gym)) && easy ? [easy] : gym && CARDIO_WARM ? [CARDIO_WARM] : HOME_WARM;
  const cool: Exercise[] = [];
  for (const ids of legs ? COOL_LEGS : COOL_UPPER) {
    const list = pick(ids).filter((ex) => !cool.includes(ex) && (!p || allowed(ex, p)));
    const ex = list.find((x) => !p || cautionCount(x, p) === 0) ?? list[0];
    if (ex) cool.push(ex);
  }
  return { warm, cool, warmMin: bookMin(warm), coolMin: bookMin(cool) };
}

/**
 * Sog'liq to'plamining isinishi va cho'zilishi: to'plamning o'zi holatni bildiradi (homiladorlik, artroz, bosim…), shuning uchun Profilda
 * hech narsa belgilanmagan bo'lsa ham sakrash yo'q — yurish; cho'zilish — to'plamda yozilgan pozalardan (HealthInfo.cool), profildagi
 * og'riqqa ehtiyotkorlik kerak bo'lgani oxirgi navbatda.
 */
function careBookends(cool: string[], equipment: readonly EquipmentId[], p?: Pick<Profile, 'injuries' | 'healthFlags'> | null) {
  const walkIn = equipment.includes('cardio') ? EASY_TREADMILL : EASY_WARM;
  const warm = walkIn ? [walkIn] : [];
  const list = cool.flatMap((id) => (EXERCISE_MAP[id] && (!p || allowed(EXERCISE_MAP[id], p)) ? [EXERCISE_MAP[id]] : []));
  const care = (ex: Exercise) => (p ? cautionCount(ex, p) : 0);
  const best = [...list].sort((a, b) => care(a) - care(b)).slice(0, 2);
  return { warm, cool: best, warmMin: bookMin(warm), coolMin: bookMin(best) };
}

/**
 * Isinish trenajyorda bo'ladimi: uy to'plami va tezkor (jihozsiz) to'plamda — yo'q, zal profilida ham; «Tez mashg'ulot»da — tanlangan
 * joyga qarab (cardio); qolgan hollarda — profildagi jihozga qarab.
 */
export function warmGear(equipment: readonly EquipmentId[], routineId?: string, cardio?: boolean): readonly EquipmentId[] {
  const kind = routineId ? ROUTINE_MAP[routineId]?.kind : undefined;
  const own = equipment.includes('cardio');
  const has = cardio ?? (own && kind !== 'home' && kind !== 'express');
  if (has === own) return equipment;
  return has ? [...equipment, 'cardio'] : equipment.filter((e) => e !== 'cardio');
}

/** Alohida qadam bo'lib turadigan isinish (trenajyorda 5 daqiqa): ro'yxatda shundan boshqasi yo'q bo'lsa — o'zi */
export const cardioWarm = (warm: Exercise[]): Exercise | undefined => (warm.length === 1 && (warm[0] === CARDIO_WARM || warm[0] === EASY_TREADMILL) ? warm[0] : undefined);

/**
 * Mashg'ulot ichidagi isinish va cho'zilish: faqat kuch mashqlari bor kunda (cho'zilish yoki uzoq kardio to'plamida — yo'q);
 * mashg'ulotda allaqachon bor mashqlar takrorlanmaydi. routineId — tayyor to'plamdan boshlangan bo'lsa (sog'liq to'plamining o'z qoidasi,
 * uy to'plamida — trenajyorsiz isinish); cardio — «Tez mashg'ulot»da tanlangan joyda trenajyor bormi
 */
export function workoutBookends(exIds: string[], gear: readonly EquipmentId[] = [], p?: Pick<Profile, 'injuries' | 'healthFlags'> | null, routineId?: string, cardio?: boolean) {
  const equipment = warmGear(gear, routineId, cardio);
  const strength = exIds.some((id) => {
    const ex = EXERCISE_MAP[id];
    return !!ex && ex.kind !== 'stretch' && !inMinutes(ex);
  });
  if (!strength) return { warm: [] as Exercise[], cool: [] as Exercise[], warmMin: 0, coolMin: 0 };
  const care = CATALOG_ON && routineId ? ROUTINE_MAP[routineId]?.health : undefined;
  const b = care ? careBookends(care.cool, equipment, p) : bookends(exIds, equipment, p);
  const warm = b.warm.filter((ex) => !exIds.includes(ex.id));
  const cool = b.cool.filter((ex) => !exIds.includes(ex.id));
  return { warm, cool, warmMin: warm.length ? b.warmMin : 0, coolMin: cool.length ? b.coolMin : 0 };
}
