// Telegram Mini App: ilova Telegram ichida ochilganda o'zini oddiy ilovadek tutadi —
// to'liq ekran, pastga tortilganda yopilib qolmaydi, ranglar bir xil, Telegram'ning "orqaga" tugmasi ishlaydi.
// SDK faqat Telegram ichida yuklanadi (index.html), oddiy brauzer va PWA'da bu modul hech narsa qilmaydi.
import { useEffect, useSyncExternalStore } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { sheetStack } from '../components/ui/Sheet';
import { useStore } from '../store/useStore';

type Haptic = 'light' | 'medium' | 'heavy' | 'rigid' | 'soft';
type Notice = 'success' | 'warning' | 'error';

interface TgButton {
  show: () => void;
  hide: () => void;
  onClick: (cb: () => void) => void;
  offClick: (cb: () => void) => void;
}

interface TgWebApp {
  initData: string;
  initDataUnsafe: { user?: { id?: number; first_name?: string; last_name?: string; username?: string; allows_write_to_pm?: boolean } };
  platform: string;
  version: string;
  isVersionAtLeast: (v: string) => boolean;
  ready: () => void;
  expand: () => void;
  requestFullscreen?: () => void;
  disableVerticalSwipes?: () => void;
  enableClosingConfirmation: () => void;
  disableClosingConfirmation: () => void;
  setHeaderColor: (c: string) => void;
  setBackgroundColor: (c: string) => void;
  setBottomBarColor?: (c: string) => void;
  openLink: (url: string) => void;
  /** Bot API 6.2+: tasdiqlash oynasi */
  showConfirm?: (message: string, cb?: (ok: boolean) => void) => void;
  /** Bot API 6.9+: botga foydalanuvchiga yozish ruxsati */
  requestWriteAccess?: (cb?: (granted: boolean) => void) => void;
  /** Bot API 6.9+: raqamni botga ulashish oynasi */
  requestContact?: (cb?: (shared: boolean) => void) => void;
  BackButton: TgButton;
  SettingsButton?: TgButton;
  HapticFeedback?: { impactOccurred: (s: Haptic) => void; notificationOccurred: (t: Notice) => void; selectionChanged?: () => void };
  /** hodisalar: 'activated' (Bot API 8.0+) — Mini App yana faol bo'ldi (fondan qaytdi) */
  onEvent?: (name: string, cb: () => void) => void;
  offEvent?: (name: string, cb: () => void) => void;
}

declare global {
  interface Window {
    Telegram?: { WebApp?: TgWebApp };
  }
}

const BG = '#0b0b0c';

/** Telegram ichida ochilganmi (SDK yuklangan va Telegram ma'lumot bergan) */
export function telegram(): TgWebApp | undefined {
  const w = window.Telegram?.WebApp;
  return w && w.platform && w.platform !== 'unknown' ? w : undefined;
}

export const isTelegram = () => !!telegram();

const MOBILE = ['android', 'ios'];

/** Ilova ochilishi bilan bir marta: o'lcham, ranglar, siljish va havolalar */
export function initTelegram() {
  const tg = telegram();
  if (!tg) return;
  document.documentElement.classList.add('tg');
  const at = (v: string) => tg.isVersionAtLeast(v);
  try {
    tg.expand();
    // telefonda — butun ekran (Telegram sarlavhasi yo'q, ilovadek); kompyuterda oyna o'zi yetarli
    if (MOBILE.includes(tg.platform) && at('8.0')) tg.requestFullscreen?.();
    // pastga tortilganda (ro'yxat, xarita) Telegram ilovani yopib yubormasin
    if (at('7.7')) tg.disableVerticalSwipes?.();
    if (at('6.1')) {
      tg.setHeaderColor(BG);
      tg.setBackgroundColor(BG);
    }
    if (at('7.10')) tg.setBottomBarColor?.(BG);
    // Sozlamalar (⋯ menyusida) — profil sahifasi
    if (at('7.0')) tg.SettingsButton?.show();
  } catch {
    /* eski Telegram — oddiy oynada ishlaydi */
  }
  // tashqi havolalar (manbalar, DOI) ilova ichida emas, brauzerda ochilsin — ilovadan chiqib ketmaslik uchun
  document.addEventListener('click', (e) => {
    const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
    if (!a || !/^https?:/.test(a.href) || a.origin === location.origin) return;
    e.preventDefault();
    tg.openLink(a.href);
  });
  tg.ready();
}

/** Tebranish: Telegram'da uning haptic API'si (iPhone'da ham ishlaydi), aks holda navigator.vibrate */
// tick — yengil «tuk» (surish, ± tugma); select — tanlov o'zgardi; set — set bajarildi (yumshoq «tuk-tuk»);
// add — nimadir qo'shildi; water — suv; start — mashg'ulot boshlandi; exercise — mashq tugadi; finish — mashg'ulot yakunlandi;
// record — rekord; done — dam tugadi; warn — ehtiyot bo'ling (o'chirish, bekor qilish); remove — olib tashlandi
const PATTERN = {
  tick: 12,
  select: 8,
  set: [22, 70, 34],
  add: [18, 60, 24],
  water: [14, 50, 20],
  start: [30, 80, 40],
  exercise: [30, 60, 30, 60, 60],
  finish: [40, 80, 40, 80, 160],
  done: [200, 100, 200],
  record: [40, 60, 40, 60, 120],
  warn: [60, 80, 60],
  remove: 30,
};
export type HapticKind = keyof typeof PATTERN;
/** Telegram haptik ketma-ketligi: [kechikish ms, zarba] — iPhone'da navigator.vibrate yo'q, faqat shu ishlaydi */
const TG_SEQ: Record<HapticKind, [number, Haptic | Notice | 'select'][]> = {
  tick: [[0, 'light']],
  select: [[0, 'select']],
  set: [
    [0, 'medium'],
    [90, 'soft'],
  ],
  add: [
    [0, 'light'],
    [70, 'soft'],
  ],
  water: [
    [0, 'soft'],
    [60, 'light'],
  ],
  start: [
    [0, 'medium'],
    [110, 'heavy'],
  ],
  exercise: [
    [0, 'success'],
    [160, 'medium'],
  ],
  finish: [
    [0, 'success'],
    [200, 'heavy'],
    [330, 'medium'],
    [450, 'light'],
  ],
  done: [[0, 'success']],
  record: [
    [0, 'success'],
    [180, 'heavy'],
    [300, 'medium'],
  ],
  warn: [[0, 'warning']],
  remove: [[0, 'rigid']],
};
export function haptic(kind: HapticKind) {
  const tg = telegram();
  try {
    if (tg?.HapticFeedback && tg.isVersionAtLeast('6.1')) {
      const hf = tg.HapticFeedback;
      for (const [at, k] of TG_SEQ[kind]) {
        const fire = () => {
          try {
            if (k === 'success' || k === 'warning' || k === 'error') hf.notificationOccurred(k);
            else if (k === 'select') (hf.selectionChanged ?? (() => hf.impactOccurred('light')))();
            else hf.impactOccurred(k);
          } catch {
            /* eski Telegram */
          }
        };
        if (at) window.setTimeout(fire, at);
        else fire();
      }
      return;
    }
    navigator.vibrate?.(PATTERN[kind]);
  } catch {
    /* qo‘llab-quvvatlanmaydi */
  }
}

// faqat bosh sahifada "orqaga" o'rniga Telegram'ning "yopish" tugmasi turadi; boshqa hamma joyda — "orqaga"
const ROOTS = ['/'];

/** Router ichida: Telegram'ning "orqaga" va "sozlamalar" tugmalari, mashg'ulot paytida yopishni tasdiqlash */
export function useTelegramBridge() {
  const loc = useLocation();
  const nav = useNavigate();
  const active = useStore((s) => !!s.active);
  const tg = telegram();

  const root = ROOTS.includes(loc.pathname);
  const onboardingStart = loc.pathname === '/onboarding' && !loc.search;
  // ochiq oyna (sheet) bo'lsa — "Orqaga" avval uni yopadi (Android apparat tugmasi ham shu tugmani bosadi)
  const sheets = useSyncExternalStore(sheetStack.subscribe, sheetStack.size);
  const showBack = !!tg && (sheets > 0 || (!root && !onboardingStart));
  const first = loc.key === 'default';

  useEffect(() => {
    if (!tg) return;
    const back = () => (sheets > 0 ? sheetStack.closeTop() : first ? nav('/', { replace: true }) : nav(-1));
    if (showBack) {
      tg.BackButton.show();
      tg.BackButton.onClick(back);
    } else tg.BackButton.hide();
    return () => tg.BackButton.offClick(back);
  }, [tg, showBack, first, nav, sheets]);

  useEffect(() => {
    const sb = tg?.SettingsButton;
    if (!sb) return;
    const open = () => nav('/profile');
    sb.onClick(open);
    return () => sb.offClick(open);
  }, [tg, nav]);

  // mashg'ulot davom etayotganda tasodifan yopib yuborilmasin
  useEffect(() => {
    if (!tg?.isVersionAtLeast('6.2')) return;
    if (active) tg.enableClosingConfirmation();
    else tg.disableClosingConfirmation();
  }, [tg, active]);
}

/** Tasdiqlash oynasi: Telegram ichida — Telegram'ning o'zi (brauzer oynalari bloklanishi mumkin), aks holda confirm() */
export function confirmDialog(message: string): Promise<boolean> {
  const tg = telegram();
  if (tg?.showConfirm && tg.isVersionAtLeast('6.2'))
    return new Promise((resolve) => {
      try {
        tg.showConfirm!(message, (ok) => resolve(!!ok));
      } catch {
        resolve(window.confirm(message));
      }
    });
  return Promise.resolve(window.confirm(message));
}

/** Telegram profilidagi ism — tanishuvda ism maydonini oldindan to'ldirish uchun */
export const telegramFirstName = () => telegram()?.initDataUnsafe.user?.first_name?.trim().slice(0, 40) ?? '';
