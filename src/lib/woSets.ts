// Mashg'ulotdagi setlar hisobi: isinish setlari ishchi setlarga aralashmaydi (sof funksiyalar, testlanadi).
import type { ExerciseLog, SetLog } from '../types';

type S = Pick<SetLog, 'done' | 'warmup'>;

export const workSets = <T extends Pick<SetLog, 'warmup'>>(sets: T[]): T[] => sets.filter((s) => !s.warmup);

/** Mashq tugadimi: hamma ishchi set bajarilgan (isinish seti o'tkazib yuborilsa ham). Faqat isinishdan iborat bo'lsa — hammasi */
export const exFinished = (sets: S[]): boolean => {
  const w = workSets(sets);
  return sets.length > 0 && (w.length ? w : sets).every((s) => s.done);
};

/** «3 / 12 set» — faqat ishchi setlar */
export const setTotals = (exs: Pick<ExerciseLog, 'sets'>[]) => {
  const w = exs.flatMap((e) => workSets(e.sets));
  return { done: w.filter((s) => s.done).length, total: w.length };
};

/** Set o'chirilsa bo'ladimi: mashqda kamida bitta ishchi set qoladi */
export const canDropSet = (sets: Pick<SetLog, 'warmup'>[], j: number): boolean => {
  if (!sets[j] || sets.length < 2) return false;
  return !!sets[j].warmup || workSets(sets).length > 1;
};

/** O'chirilgandan keyingi o'rin: o'chirilganiniki — null, undan keyingilari chapga suriladi */
export const placeAfterDrop = (js: number[], j: number): number | null => (js.includes(j) ? null : j - js.filter((k) => k < j).length);
/** Qaytarilgandan keyingi o'rin (js — qaytarilganlarning avvalgi o'rinlari) */
export const placeAfterPut = (js: number[], j: number): number => [...js].sort((a, b) => a - b).reduce((at, k) => (k <= at ? at + 1 : at), j);
/** Mashqda qilinadigan ishchi set qoldi (setsiz mashq — yo'q) */
export const exOpen = (sets: S[]): boolean => sets.length > 0 && !exFinished(sets);

/** Mashq qatoridagi «2/3 set» va nuqtalar: ishchi setlar (faqat isinishdan iborat bo'lsa — hammasi) */
export const shownSets = <T extends S>(sets: T[]): T[] => {
  const w = workSets(sets);
  return w.length ? w : sets;
};
/** bajarilgan ulushi, foizda (bo'lakli chiziq) */
export const donePct = (sets: S[]): number => {
  const a = shownSets(sets);
  return a.length ? (a.filter((s) => s.done).length / a.length) * 100 : 0;
};
