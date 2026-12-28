// Mashg‘ulotning oddiy nomi: «Kuch A’» yoki «Push» o‘rniga — tananing qaysi qismi ishlashi («Oyoq, ko‘krak va orqa»).
// Har mashqning asosiy mushagi bo‘yicha, mashqlar tartibida; 3 tadan ko‘p qism bo‘lsa — «Butun tana».
import { MUSCLES } from '../data/catalog';
import { EXERCISE_MAP } from '../data/exercises';
import type { MuscleGroup, WorkoutDay } from '../types';

const REGION: Record<MuscleGroup, string> = {
  chest: 'ko‘krak',
  back: 'orqa',
  shoulders: 'yelka',
  biceps: 'qo‘l',
  triceps: 'qo‘l',
  quads: 'oyoq',
  hamstrings: 'oyoq',
  glutes: 'oyoq',
  calves: 'oyoq',
  core: 'qorin',
};

/** tananing ishlaydigan qismlari, mashqlar tartibida, takrorsiz */
export function bodyRegions(exerciseIds: string[]): string[] {
  const out: string[] = [];
  for (const id of exerciseIds) {
    const m = EXERCISE_MAP[id]?.primary[0];
    const r = m ? REGION[MUSCLES[m].group] : undefined;
    if (r && !out.includes(r)) out.push(r);
  }
  return out;
}

/** «Oyoq, ko‘krak va orqa» · «Qo‘l» · «Butun tana» */
export function plainTitle(exerciseIds: string[]): string {
  const r = bodyRegions(exerciseIds);
  if (!r.length) return 'Mashg‘ulot';
  if (r.length > 3) return 'Butun tana';
  const text = r.length === 1 ? r[0] : `${r.slice(0, -1).join(', ')} va ${r[r.length - 1]}`;
  return text[0].toUpperCase() + text.slice(1);
}

/** «Kun qo‘shish» bilan yaratilgan kun belgisi va nom yozilmagandagi nomi */
export const OWN_DAY = { focus: 'O‘zim tanlagan mashqlar', title: 'Mening kunim' };

/** Foydalanuvchi o'zi nom bergan kunmi */
export const isNamedDay = (day?: Pick<WorkoutDay, 'title' | 'focus'> | null): boolean => !!day && day.focus === OWN_DAY.focus && !!day.title.trim() && day.title !== OWN_DAY.title;

/** Kun nomi: foydalanuvchi bergani («Yelka kunim»), bo'lmasa — mashqlardan oddiy nom */
export const dayTitle = (day: Pick<WorkoutDay, 'title' | 'focus'> | null | undefined, exerciseIds: string[]): string => (isNamedDay(day) ? day!.title.trim() : plainTitle(exerciseIds));

/** Nom qo'shtirnoqda: nomning o'zida qo'shtirnoq bo'lsa («Alpinist») — ikki marta yozilmaydi */
export const quoted = (name: string): string => `«${name.replace(/[«»]/g, '')}»`;
