// Data: RepDB (repdb.co) — mashq harakati videolari (Standard litsenziya va ayol personaj qo‘shimchasi).
// Litsenziyali fayllar bu (ochiq) repoda turmaydi: mushagi lime rangga o‘tkazilgan videolar yopiq repoda
// (NShakhobiddin/kachok-media), ilova yig‘ilganda (.github/workflows/pages.yml) media/ papkasiga ko‘chiriladi.
// VITE_MEDIA_URL bo‘sh bo‘lsa (lokal yoki kalitsiz yig‘ma) — hamma joyda hozirgi rasmlar qoladi.
//
// CORS: Telegram Serverless ilovasi media’ni boshqa domendan (GitHub Pages) oladi. Poster <img crossOrigin="anonymous"> bilan
// (service worker faqat to‘liq 200 javobni keshlaydi, «shaffof» javob keshni to‘ldirib yubormasin), videoni oflayn uchun
// keshga yozish (warmCache → cache.add) ham CORS so‘rovi. Ikkalasi GitHub Pages yuboradigan `Access-Control-Allow-Origin: *`
// sarlavhasiga tayanadi. Media boshqa joyga (CDN, R2, o‘z server) ko‘chirilsa, u yer ham shu sarlavhani (videoga Range bilan)
// yuborishi shart: aks holda posterlar umuman yuklanmaydi («Internet kerak» chiqadi), videolar oflayn keshga tushmaydi.
import type { Sex } from '../types';
import { CATALOG_IDS } from './katalog';

/** RepDB videosi bor mashqlar (ilovadagi id) */
export const REPDB_IDS: ReadonlySet<string> = new Set([
  'back-squat', 'front-squat', 'goblet-squat', 'smith-squat', 'leg-press', 'hack-squat', 'bw-squat', 'deadlift', 'rdl', 'db-rdl', 'kb-swing',
  'back-extension', 'split-squat', 'bulgarian', 'step-up', 'bw-split-squat', 'leg-extension', 'leg-curl', 'hip-thrust', 'glute-bridge', 'calf-raise',
  'bench-press', 'db-bench', 'machine-chest-press', 'push-up', 'dips', 'incline-db-press', 'incline-bench', 'cable-fly', 'pec-deck', 'db-fly', 'ohp',
  'db-shoulder-press', 'machine-shoulder-press', 'pike-push-up', 'lateral-raise', 'cable-lateral-raise', 'face-pull', 'reverse-fly', 'barbell-row',
  'db-row', 'cable-row', 'chest-supported-row', 'inverted-row', 'pull-up', 'chin-up', 'lat-pulldown', 'db-shrug', 'barbell-curl', 'db-curl',
  'hammer-curl', 'incline-curl', 'cable-curl', 'pushdown', 'overhead-extension', 'skull-crusher', 'close-grip-bench', 'bench-dip',
  'hanging-leg-raise', 'cable-crunch', 'crunch', 'dead-bug', 'sumo-squat', 'reverse-lunge', 'single-leg-bridge', 'glute-kickback', 'fire-hydrant',
  'clamshell', 'side-leg-raise', 'banded-lateral-walk', 'ball-leg-curl', 'superman', 'knee-push-up', 'bird-dog', 'reverse-crunch', 'bicycle-crunch',
  'mountain-climber', 'hip-abduction', 'hip-adduction', 'cable-kickback', 'cable-pull-through', 'seated-calf-raise', 'assisted-pull-up', 't-bar-row',
  'preacher-curl', 'ab-wheel', 'straight-arm-pulldown', 'reverse-pec-deck', 'db-reverse-fly', 'lying-leg-curl', 'db-lunge', 'single-leg-rdl',
  'cable-overhead-extension', 'farmers-carry', 'pallof-press', 'hanging-knee-raise', 'sumo-deadlift', 'incline-push-up', 'nordic-curl',
  'lateral-lunge', 'jump-squat', 'cat-cow', 'thread-needle', 'hip-flexor-stretch',
]);

export interface RepMotion {
  /** 720×720, 20 kadr/s, fon — sahna gradienti (shaffoflik yo‘q: iOS’da ham ishlaydi). Qotib turiladigan pozada yo‘q — faqat rasm */
  mp4?: string;
  /** videoning birinchi kadri; qotib turiladigan pozada — shu poza rasmi */
  poster: string;
}

const BASE: string = import.meta.env.VITE_MEDIA_URL ?? '';

/** mashq boshqa mashqning videosini ko‘rsatadi: «Boldir ko‘tarish» — pol varianti (avval trenajyor videosi edi, matn esa polda) */
export const MEDIA_OF: Readonly<Record<string, string>> = { 'calf-raise': 'bodyweight-calf-raise' };

/** qotib turiladigan mashq (harakati yo‘q): rasmi — shu holatdan boshlanadigan mashq videosining birinchi kadri */
export const STILL_OF: Readonly<Record<string, string>> = { 'side-plank': 'side-plank-leg-lift' };

/** mashq videosi: ayol foydalanuvchiga — ayol personaj, qolganlarga — erkak */
export function repdbMotion(id: string, sex: Sex | null | undefined, base: string = BASE): RepMotion | null {
  // asosiy mashqlardan videosi borlari va RepDB katalogining hammasi (docs/mashqlar-katalogi-tz.md)
  if (!base) return null;
  const s = sex === 'female' ? 'f' : 'm';
  if (STILL_OF[id]) return { poster: `${base}p/${s}/${STILL_OF[id]}.webp` };
  if (!(REPDB_IDS.has(id) || CATALOG_IDS.has(id))) return null;
  const file = MEDIA_OF[id] ?? id;
  return { mp4: `${base}v/${s}/${file}.mp4`, poster: `${base}p/${s}/${file}.webp` };
}
