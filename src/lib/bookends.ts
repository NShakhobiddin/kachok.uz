import { EXERCISE_MAP } from '../data/exercises';
import { inMinutes } from '../engine/progression';
import type { Exercise, MuscleId } from '../types';

export const LEGS: MuscleId[] = ['quads', 'glutes', 'hamstrings', 'adductors', 'calves'];

/** pozani ushlash vaqti, soniya: har tomon alohida bo'lsa — ikki baravar */
export const holdSec = (ex: Exercise) => (ex.hold ?? 30) * (ex.perSide ? 2 : 1);

/** «60 soniya» / «Har tomon 30 soniya» */
export const holdText = (ex: Exercise) => (ex.perSide ? `Har tomon ${ex.hold ?? 30} soniya` : `${ex.hold ?? 30} soniya`);

/** Isinish va cho'zilish: oyoq kuni bo'lsa — tos va son orqasi, aks holda — umurtqa va yelka */
export function bookends(exIds: string[]) {
  const legs = exIds.some((id) => EXERCISE_MAP[id]?.primary.some((m) => LEGS.includes(m)));
  const pick = (ids: string[]) => ids.map((id) => EXERCISE_MAP[id]).filter(Boolean) as Exercise[];
  const warm = pick(['cat-cow', legs ? 'down-dog' : 'thread-needle']);
  const cool = pick(legs ? ['hip-flexor-stretch', 'childs-pose'] : ['childs-pose', 'supine-twist']);
  const min = (xs: Exercise[]) => Math.max(2, Math.round((xs.reduce((a, ex) => a + holdSec(ex), 0) + xs.length * 30) / 60));
  return { warm, cool, warmMin: min(warm), coolMin: min(cool) };
}

/**
 * Mashg'ulot ichidagi isinish va cho'zilish: faqat kuch mashqlari bor kunda (cho'zilish yoki uzoq kardio to'plamida — yo'q);
 * mashg'ulotda allaqachon bor pozalar takrorlanmaydi
 */
export function workoutBookends(exIds: string[]) {
  const strength = exIds.some((id) => {
    const ex = EXERCISE_MAP[id];
    return !!ex && ex.kind !== 'stretch' && !inMinutes(ex);
  });
  if (!strength) return { warm: [] as Exercise[], cool: [] as Exercise[], warmMin: 0, coolMin: 0 };
  const b = bookends(exIds);
  const warm = b.warm.filter((ex) => !exIds.includes(ex.id));
  const cool = b.cool.filter((ex) => !exIds.includes(ex.id));
  return { warm, cool, warmMin: warm.length ? b.warmMin : 0, coolMin: cool.length ? b.coolMin : 0 };
}
