// Ovqat AI yordamchisi (tgcloud/endpoints/foodAi.js): bazada yo'q ovqat nomi yoki ovqat rasmi → taxminiy o'lchov.
// Faqat Telegram ichida va serverda yoqilgan bo'lsa. Aks holda null — oyna AI'siz, avvalgidek ishlaydi.
// AI javobi bir necha soniyada keladi: server ishni fonda bajaradi, natija shu yerda so'rab turiladi.
import { useEffect, useSyncExternalStore } from 'react';
import { isPortion, readAiPhoto, type AiPhoto, type AiPortion } from '../engine/foodAi';
import { foodKeyOf } from '../engine/foodText';
import { scall, serverless } from './serverless';

/** bugun qolgan nomlar va rasmlar soni */
export interface AiLeft {
  text: number;
  photo: number;
}

let left: AiLeft | null = null;
let at = 0;
const subs = new Set<() => void>();
const set = (v: AiLeft | null) => {
  if (v?.text === left?.text && v?.photo === left?.photo) return;
  left = v;
  subs.forEach((f) => f());
};
const num = (v: unknown) => (typeof v === 'number' && v > 0 ? v : 0);

async function refresh(force = false) {
  if (!serverless() || (!force && Date.now() - at < 5 * 60_000)) return;
  at = Date.now();
  try {
    const r = await scall<{ on: boolean; text?: number; photo?: number }>('foodAi', { op: 'state' });
    set(r?.on === true ? { text: num(r.text), photo: num(r.photo) } : null);
  } catch {
    at = 0; // internet yo'q: keyingi ochilishda yana so'raladi
  }
}

/** AI yoqilganmi (Pro sahifasi uchun) */
export const foodAiOn = () => left !== null;

/** yoqilgan bo'lsa — bugun nechta qolgani, aks holda null */
export function useFoodAi(open: boolean): AiLeft | null {
  useEffect(() => void refresh(), [open]);
  return useSyncExternalStore(
    (f) => (subs.add(f), () => void subs.delete(f)),
    () => left,
    () => null,
  );
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** natija tayyor bo'lguncha so'rab turish; null — xato, vaqt tugadi yoki kerak bo'lmay qoldi */
async function result(job: number, sec: number, alive: () => boolean): Promise<Record<string, unknown> | null> {
  const end = Date.now() + sec * 1000;
  while (alive() && Date.now() < end) {
    await sleep(800);
    if (!alive()) return null;
    try {
      const r = await scall<{ state: string } & Record<string, unknown>>('foodAi', { op: 'get', job });
      if (r.state === 'done') return r;
      if (r.state !== 'wait') return null;
    } catch {
      /* aloqa uzildi: ish serverda davom etadi — yana so'raladi */
    }
  }
  return null;
}

/**
 * Nomlar → o'lchovlar. `got` ikki marta chaqirilishi mumkin: avval umumiy bazadagilar va limitga sig'maganlar, keyin AI javobi.
 * Kalit — foodKeyOf(nom). Tugagach kelmagan nom — hisoblanmadi.
 */
export async function askNames(names: string[], alive: () => boolean, got: (foods: Map<string, AiPortion>, limit: Set<string>) => void): Promise<void> {
  const read = (x: unknown) => new Map(Object.entries((x ?? {}) as Record<string, unknown>).filter((e): e is [string, AiPortion] => isPortion(e[1])).map(([k, v]) => [foodKeyOf(k), v]));
  try {
    const r = await scall<{ on: boolean; foods?: unknown; limit?: unknown; job?: number }>('foodAi', { op: 'text', names });
    if (!r.on) return set(null);
    got(read(r.foods), new Set((Array.isArray(r.limit) ? r.limit : []).map((s) => foodKeyOf(String(s)))));
    if (typeof r.job !== 'number') return;
    const done = await result(r.job, 20, alive);
    if (done) got(read(done.foods), new Set());
    void refresh(true);
  } catch {
    /* internet yoki server xatosi: qo'l bilan o'lchash qoladi */
  }
}

/** photo — data:image/jpeg;base64,… */
export async function askPhoto(photo: string, alive: () => boolean): Promise<AiPhoto | { status: 'limit' | 'fail' }> {
  try {
    const r = await scall<{ on: boolean; limit?: boolean; job?: number }>('foodAi', { op: 'photo', photo: photo.slice(photo.indexOf(',') + 1) });
    if (!r.on) set(null);
    else if (r.limit) {
      void refresh(true);
      return { status: 'limit' };
    } else if (typeof r.job === 'number') {
      const done = await result(r.job, 40, alive);
      void refresh(true);
      return readAiPhoto(done) ?? { status: 'fail' };
    }
  } catch {
    /* pastda */
  }
  return { status: 'fail' };
}
