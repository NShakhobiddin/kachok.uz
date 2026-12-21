import { EXERCISE_MAP } from '../data/exercises';
import { CATALOG_ON } from '../data/katalog';
import { inMinutes } from '../engine/progression';
import type { EquipmentId, Exercise, MuscleId } from '../types';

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
const HOME_WARM: Exercise[] = (['jumping-jacks', 'high-knees'] as const).flatMap((id) => (EXERCISE_MAP[id] ? [{ ...EXERCISE_MAP[id], hold: 60, perSide: false }] : []));

/** isinish yoki cho'zilish qatori ostidagi matn: trenajyorda — qaysi biri, qolganida — vaqt */
export const bookSub = (ex: Exercise) => (ex === CARDIO_WARM ? `${holdText(ex)} · yo‘lakcha, zinapoya yoki ellips — qaysi bo‘sh bo‘lsa` : holdText(ex));

/** isinish yoki cho'zilish bloki necha daqiqa: pozalar va ular orasida o'tish (30 soniya) */
const bookMin = (xs: Exercise[]) => Math.max(2, Math.round((xs.reduce((a, ex) => a + holdSec(ex), 0) + (xs.length - 1) * 30) / 60));

/** Isinish va cho'zilish: isinish — trenajyorda (uyda — joyida), cho'zilish oyoq kuni bo'lsa — tos va son orqasi, aks holda — umurtqa */
export function bookends(exIds: string[], equipment: readonly EquipmentId[] = []) {
  const legs = exIds.some((id) => EXERCISE_MAP[id]?.primary.some((m) => LEGS.includes(m)));
  const pick = (ids: string[]) => ids.map((id) => EXERCISE_MAP[id]).filter(Boolean) as Exercise[];
  // yangi rasmlar ulanmagan yig'mada (videolarsiz) — avvalgi pozalar: trenajyor va yangi cho'zilishlarning rasmi yo'q
  if (!CATALOG_ON) {
    const warm = pick(['cat-cow', legs ? 'down-dog' : 'thread-needle']);
    const cool = pick(legs ? ['hip-flexor-stretch', 'childs-pose'] : ['childs-pose', 'supine-twist']);
    return { warm, cool, warmMin: bookMin(warm), coolMin: bookMin(cool) };
  }
  const warm = equipment.includes('cardio') && CARDIO_WARM ? [CARDIO_WARM] : HOME_WARM;
  const cool = pick(legs ? ['hip-flexor-stretch', 'pilates-spine-stretch-forward'] : ['pilates-spine-stretch-forward', 'pilates-spine-twist']);
  return { warm, cool, warmMin: bookMin(warm), coolMin: bookMin(cool) };
}

/**
 * Mashg'ulot ichidagi isinish va cho'zilish: faqat kuch mashqlari bor kunda (cho'zilish yoki uzoq kardio to'plamida — yo'q);
 * mashg'ulotda allaqachon bor mashqlar takrorlanmaydi
 */
export function workoutBookends(exIds: string[], equipment: readonly EquipmentId[] = []) {
  const strength = exIds.some((id) => {
    const ex = EXERCISE_MAP[id];
    return !!ex && ex.kind !== 'stretch' && !inMinutes(ex);
  });
  if (!strength) return { warm: [] as Exercise[], cool: [] as Exercise[], warmMin: 0, coolMin: 0 };
  const b = bookends(exIds, equipment);
  const warm = b.warm.filter((ex) => !exIds.includes(ex.id));
  const cool = b.cool.filter((ex) => !exIds.includes(ex.id));
  return { warm, cool, warmMin: warm.length ? b.warmMin : 0, coolMin: cool.length ? b.coolMin : 0 };
}
