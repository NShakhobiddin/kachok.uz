import { LESSONS } from '../data/lessons';
import { dailyPick } from '../data/motivation';

/** Bugungi dars: hali o'qilmagan birinchisi; hammasi o'qilgan bo'lsa — takrorlash uchun har kuni boshqasi («Natija», «Darslar» va «Boshqacha» oynasida bir xil) */
export function todayLesson(done: string[], d = new Date()) {
  return LESSONS.find((l) => !done.includes(l.id)) ?? dailyPick(LESSONS, 0, d);
}
/** nechta dars o'qilgan (ilovadan olib tashlangan eski dars sanalmaydi) */
export const lessonsRead = (done: string[]) => LESSONS.filter((l) => done.includes(l.id)).length;
