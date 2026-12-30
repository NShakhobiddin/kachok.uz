// GBMetrics analitikasi: ekranlar, tugmalar va asosiy harakatlar (mashg'ulot, ovqat, darslar).
//
// Qayerga yuboriladi:
//  • Telegram ichida (Telegram Serverless, VITE_TGCLOUD=1) — tgcloud/endpoints/track orqali: foydalanuvchini
//    Telegram tasdiqlaydi, GBMetrics kaliti serverda (repoda kalit yo'q). Server sozlanmagan bo'lsa — o'zi o'chadi.
//  • Boshqa joyda (GitHub Pages/PWA) — VITE_GBM_URL va VITE_GBM_KEY (ochiq "app" kaliti) berilgan bo'lsa to'g'ridan-to'g'ri,
//    Telegram ichida bo'lsa initData imzosi bilan. Berilmagan bo'lsa — hech narsa yuborilmaydi.
//
// Shaxsiy ma'lumot: matn maydonlari yuborilmaydi. Tugma nomi — tugma matni (yoki data-track); do'stlar va murabbiy
// sahifalarida (boshqa odamlarning ismlari bor) faqat data-track belgilangan tugmalar yoziladi.
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { scall, serverless, tgInitData } from '../api/serverless';
import { emit, setMetricsSink, type MetricProps } from './metricsBus';

type QueuedEvent = { event: string; ts: number; id: string; properties?: MetricProps };

const DIRECT_URL = String(import.meta.env.VITE_GBM_URL ?? '').replace(/\/+$/, '');
const DIRECT_KEY = String(import.meta.env.VITE_GBM_KEY ?? '');
const FLUSH_MS = 10_000;
const BATCH = 50;
const MAX_QUEUE = 300;

const queue: QueuedEvent[] = [];
let off = false;
let started = false;
let flushing = false;
let screen = '';

const rid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

type Transport = 'serverless' | 'direct' | null;
function transport(): Transport {
  if (off) return null;
  if (serverless()) return 'serverless';
  if (DIRECT_URL && DIRECT_KEY) return 'direct';
  return null;
}

export function track(event: string, properties?: MetricProps): void {
  if (!transport()) return;
  queue.push({ event, ts: Date.now(), id: rid(), ...(properties ? { properties } : {}) });
  if (queue.length > MAX_QUEUE) queue.splice(0, queue.length - MAX_QUEUE);
  if (queue.length >= BATCH) void flush();
}

function anonId(): string {
  try {
    let id = localStorage.getItem('gbm_anon');
    if (!id) {
      id = rid() + rid();
      localStorage.setItem('gbm_anon', id);
    }
    return id;
  } catch {
    return 'no-storage';
  }
}

async function sendDirect(chunk: QueuedEvent[], keepalive: boolean): Promise<boolean> {
  const init = tgInitData();
  const user = { anonymous_id: anonId() };
  const events = chunk.map((e) => ({ event: e.event, event_id: e.id, timestamp: new Date(e.ts).toISOString(), user, properties: e.properties ?? {} }));
  const r = await fetch(`${DIRECT_URL}/api/v1/batch`, {
    method: 'POST',
    keepalive,
    headers: { 'Content-Type': 'application/json', 'X-Api-Key': DIRECT_KEY, ...(init ? { 'X-Telegram-Init-Data': init } : {}) },
    body: JSON.stringify({ events }),
  });
  return r.status < 500; // 4xx — noto'g'ri ma'lumot, qayta yuborilmaydi
}

export async function flush(keepalive = false): Promise<void> {
  const t = transport();
  if (!t || flushing || !queue.length) return;
  flushing = true;
  try {
    while (queue.length) {
      const chunk = queue.slice(0, BATCH);
      if (t === 'serverless') {
        const r = await scall<{ ok: boolean; off?: boolean }>('track', { events: chunk });
        if (r && r.off) {
          off = true; // serverda GBMetrics ulanmagan — bu sessiyada boshqa urinilmaydi
          queue.length = 0;
          return;
        }
      } else if (!(await sendDirect(chunk, keepalive))) return;
      queue.splice(0, chunk.length);
    }
  } catch {
    // tarmoq yo'q yoki limit — keyingi safar; navbat MAX_QUEUE dan oshmaydi
  } finally {
    flushing = false;
  }
}

// --- Ekranlar ------------------------------------------------------------------------------------

const SCREENS: Record<string, string> = {
  '': 'Bugun', onboarding: 'Boshlash (anketa)', program: 'Dastur', library: 'Mashqlar', exercise: 'Mashq',
  workout: 'Mashg‘ulot', summary: 'Mashg‘ulot xulosasi', nutrition: 'Ovqat', progress: 'Natija', profile: 'Profil',
  lesson: 'Dars', lessons: 'Darslar', sources: 'Ilmiy manbalar', safety: 'Xavfsizlik', routines: 'Tayyor dasturlar', routine: 'To‘plam',
  stretch: 'Cho‘zilish', report: 'Haftalik hisobot', friends: 'Do‘stlar', muscle: 'Mushak', account: 'Akkaunt',
  premium: 'Pro', coach: 'Murabbiy', admin: 'Admin',
};
/** Bu sahifalarda boshqa odamlarning ismlari bor — tugma matni yozilmaydi */
const PRIVATE = new Set(['friends', 'coach', 'account', 'admin']);
/** Element nomi ham yoziladigan sahifalar: /exercise/bench-press → item=bench-press */
const WITH_ITEM = new Set(['exercise', 'lesson', 'routine', 'stretch', 'muscle']);

let section = '';
export function screenOf(pathname: string): { name: string; section: string; item?: string } {
  const parts = pathname.replace(/^\/+/, '').split('/');
  const key = parts[0] ?? '';
  const name = SCREENS[key] ?? key;
  return { name, section: key, ...(WITH_ITEM.has(key) && parts[1] ? { item: safeDecode(parts[1]).slice(0, 60) } : {}) };
}

/** buzuq havola (/exercise/%E0%A4) sahifani yiqitmasin */
function safeDecode(s: string): string {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

/** App ichida bir marta: har sahifa ochilganda screen_view */
export function useScreenTracking(): void {
  const loc = useLocation();
  useEffect(() => {
    const s = screenOf(loc.pathname);
    const tab = new URLSearchParams(loc.search).get('tab');
    screen = s.name;
    section = s.section;
    track('screen_view', { screen: s.name, ...(s.item ? { item: s.item } : {}), ...(tab ? { tab: tab.slice(0, 30) } : {}) });
  }, [loc.pathname, loc.search]);
}

// --- Tugmalar -------------------------------------------------------------------------------------

export function buttonLabel(el: Element, privateScreen: boolean): string | null {
  const explicit = (el as HTMLElement).dataset?.track;
  if (explicit) return explicit.slice(0, 40);
  if (privateScreen) return null;
  const raw = el.getAttribute('aria-label') || el.textContent || '';
  const label = raw.replace(/\s+/g, ' ').trim();
  return label ? label.slice(0, 40) : null;
}

function onClick(e: MouseEvent): void {
  const target = e.target as Element | null;
  const el = target?.closest?.('[data-track], button, a, [role="button"], [role="tab"]');
  if (!el || el.closest('[data-track-ignore]')) return;
  const label = buttonLabel(el, PRIVATE.has(section));
  if (!label) return;
  track('button_click', { button: label, screen: screen || 'Bugun' });
}

/** Ilova ishga tushganda bir marta (boot.tsx) */
export function initMetrics(): void {
  if (started || typeof window === 'undefined') return;
  started = true;
  setMetricsSink((event, props) => track(event, props));
  if (!transport()) return;
  const platform = (window as unknown as { Telegram?: { WebApp?: { platform?: string } } }).Telegram?.WebApp?.platform;
  emit('app_open', { version: typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : '', ...(platform && platform !== 'unknown' ? { platform } : {}) });
  document.addEventListener('click', onClick, { capture: true, passive: true });
  setInterval(() => void flush(), FLUSH_MS);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') void flush(true);
  });
}

/** testlar uchun */
export const _test = { queue, reset: () => ((off = false), (started = false), (queue.length = 0), (screen = ''), (section = '')) };
