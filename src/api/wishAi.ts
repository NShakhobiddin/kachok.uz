// «Nima qilib beray?» AI'si (tgcloud/endpoints/wishAi.js): gapni tushunish va ovozni matnga aylantirish.
// Faqat Telegram ichida va serverda yoqilgan bo'lsa. Aks holda null — oyna qoidalar bilan (engine/wish.ts), internetsiz ishlaydi.
import { useEffect, useSyncExternalStore } from 'react';
import type { Wish } from '../engine/wish';
import { readAiWish } from '../engine/wishAi';
import { jobResult } from './aiJob';
import { scall, serverless } from './serverless';

/** bugun qolgani; null — o'chiq */
export interface WishLeft {
  ai: number | null;
  voice: number | null;
}
const OFF: WishLeft = { ai: null, voice: null };
let left: WishLeft = OFF;
let at = 0;
const subs = new Set<() => void>();
const set = (v: WishLeft) => {
  if (v.ai === left.ai && v.voice === left.voice) return;
  left = v;
  subs.forEach((f) => f());
};
const num = (v: unknown) => (typeof v === 'number' && v >= 0 ? v : null);

async function refresh(force = false) {
  if (!serverless() || (!force && Date.now() - at < 5 * 60_000)) return;
  at = Date.now();
  try {
    const r = await scall<Partial<WishLeft>>('wishAi', { op: 'state' });
    set({ ai: num(r?.ai), voice: num(r?.voice) });
  } catch {
    at = 0; // internet yo'q: keyingi ochilishda yana so'raladi
  }
}

export function useWishAi(): WishLeft {
  useEffect(() => void refresh(), []);
  return useSyncExternalStore(
    (f) => (subs.add(f), () => void subs.delete(f)),
    () => left,
    () => OFF,
  );
}

type Ask = { off?: boolean; limit?: boolean; job?: number };

/** gap → istak; null — tushunmadi, limit, internet yo'q yoki uzoq kutildi: qoidalar topgani ishlatiladi */
export async function askWish(text: string, alive: () => boolean): Promise<Wish | null> {
  try {
    const r = await scall<Ask>('wishAi', { op: 'text', text });
    if (r.off) set({ ...left, ai: null });
    if (r.limit) set({ ...left, ai: 0 });
    if (typeof r.job !== 'number') return null;
    const done = await jobResult('wishAi', r.job, 12, alive);
    void refresh(true);
    return readAiWish(done?.wish);
  } catch {
    return null;
  }
}

/** ovoz → matn; 'empty' — hech narsa eshitilmadi */
export async function askVoice(audio: { data: string; type: string }, alive: () => boolean): Promise<{ text: string } | 'limit' | 'empty' | 'fail'> {
  try {
    const r = await scall<Ask>('wishAi', { op: 'voice', audio: audio.data, type: audio.type });
    if (r.off) set({ ...left, voice: null });
    if (r.limit) {
      set({ ...left, voice: 0 });
      return 'limit';
    }
    if (typeof r.job !== 'number') return 'fail';
    const done = await jobResult('wishAi', r.job, 30, alive);
    void refresh(true);
    if (!done) return 'fail';
    const text = typeof done.text === 'string' ? done.text.trim() : '';
    return text ? { text } : 'empty';
  } catch {
    return 'fail';
  }
}
