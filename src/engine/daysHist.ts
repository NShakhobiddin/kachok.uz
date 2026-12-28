// Haftalik kunlar sonining tarixi: reja o'zgarsa (3 kundan 4 kunga), o'tgan haftalar o'sha paytdagi reja bilan o'lchanadi —
// ketma-ket haftalar, rioya foizi va blok haftasi orqaga qarab qayta hisoblanib, kamayib ketmaydi.
import { addDays, isoDate } from '../lib/date';
import type { Profile } from '../types';

/** haftalik reja: bitta son (tarixsiz) yoki profildagi kunlar soni va uning tarixi */
export type DaysPlan = number | Pick<Profile, 'daysPerWeek' | 'daysHist'>;

const MAX_HIST = 40;
const clamp = (n: number) => Math.min(7, Math.max(1, Math.round(n) || 1));

/** Shu paytda (ISO vaqt) amalda bo'lgan haftalik kunlar soni */
export function daysAt(plan: DaysPlan, at: string | Date): number {
  if (typeof plan === 'number') return clamp(plan);
  const t = new Date(at).getTime();
  // tarix eskidan yangiga: `at` gacha `n` kun edi
  const h = plan.daysHist?.find((x) => t < Date.parse(x.at));
  return clamp(h ? h.n : plan.daysPerWeek);
}

/**
 * Haftaning rejasi (ws — dushanba). Hafta o'rtasida o'zgargan bo'lsa — amalda bo'lganlarining eng kichigi:
 * ko'proq kun tanlagan foydalanuvchining shu haftasi ham, oldingisi ham yo'qolmaydi.
 */
export function daysInWeek(plan: DaysPlan, ws: Date): number {
  if (typeof plan === 'number') return clamp(plan);
  const from = ws.getTime();
  const to = addDays(ws, 7).getTime();
  const all = [...(plan.daysHist ?? []).map((x) => ({ end: Date.parse(x.at), n: x.n })), { end: Infinity, n: plan.daysPerWeek }];
  let begin = -Infinity;
  let min = Infinity;
  for (const { end, n } of all) {
    if (begin < to && end > from) min = Math.min(min, n);
    begin = end;
  }
  return clamp(min);
}

/**
 * Yangi profilga kunlar soni tarixini yozadi. Tarix faqat saqlangan profildan olinadi (tahrir oynasidagi nusxa eskirgan bo'lishi mumkin).
 * Bir kun ichidagi bir necha o'zgarish — bitta yozuv; o'sha kuni eski songa qaytarilsa — yozuv o'chiriladi.
 */
export function trackDays(prev: Profile | null, next: Profile, now = new Date()): Profile {
  if (!prev) return next;
  let hist = prev.daysHist ?? [];
  if (prev.daysPerWeek !== next.daysPerWeek) {
    const last = hist[hist.length - 1];
    const sameDay = !!last && isoDate(new Date(last.at)) === isoDate(now);
    if (!sameDay) hist = [...hist, { at: now.toISOString(), n: prev.daysPerWeek }].slice(-MAX_HIST);
    else if (last.n === next.daysPerWeek) hist = hist.slice(0, -1);
  }
  const { daysHist: _old, ...rest } = next;
  return hist.length ? { ...rest, daysHist: hist } : rest;
}
