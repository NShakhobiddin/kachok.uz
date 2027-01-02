// Sahifalar orasidagi silliq o'tishlar (View Transitions API): eski sahifa surat bo'lib qoladi, yangisi jonli holda ustiga chiqadi.
// Turlari:
//   tab   — pastki menyu: yumshoq almashish                 page — bosilgan karta butun ekranga yoyiladi, qaytganda yig'iladi
//   start — mashg'ulot pastdan ko'tariladi, kichraysa tushadi  seg  — ichki bo'lim tugma sirg'algan tomonga suriladi
//   swap  — bog'liq karta yo'q joyda oddiy almashish
// Brauzer qo'llamasa (iOS 18 dan eski), kuchsiz telefonda yoki «harakatni kamaytirish» yoqilgan bo'lsa — avvalgidek oddiy paydo bo'lish.
import { createContext, useContext } from 'react';
import { flushSync } from 'react-dom';
import type { Location, NavigationType } from 'react-router-dom';

export type MoveKind = 'tab' | 'page' | 'start' | 'seg' | 'swap';
export interface Move {
  kind: MoveKind;
  /** orqaga: yig'iladi yoki pastga tushadi */
  rev: boolean;
  /** surilish tomoni: 1 — o'ngdan, -1 — chapdan */
  dir: 1 | -1;
}
export const flip = (m: Move): Move => ({ kind: m.kind, rev: !m.rev, dir: m.dir === 1 ? -1 : 1 });

/** pastki menyudagi asosiy bo'limlar — tartibi bilan */
export const ROOTS = ['/', '/library', '/nutrition', '/progress'];
const START = ['/workout', '/quick', '/ask', '/stretch/'];
const isStart = (p: string) => START.some((s) => p.startsWith(s));
const first = (p: string) => p.split('/')[1];

export interface Step {
  from: Pick<Location, 'pathname' | 'search'>;
  to: Pick<Location, 'pathname' | 'search'>;
  type: `${NavigationType}`;
  /** ichki bo'lim tugmasi bosilgan: tomoni */
  seg?: 1 | -1;
}

/** Yangi o'tishning turi (PUSH va REPLACE). null — animatsiyasiz: filtr, qidiruv, ochiq oyna kabi manzil o'zgarishi */
export function planMove({ from, to, type, seg }: Step): Move | null {
  const same = from.pathname === to.pathname;
  if (seg && same) return { kind: 'seg', rev: false, dir: seg };
  if (same) {
    // Mashqlar ichidagi oynalar (?set=, ?tab=map) alohida sahifa kabi ochiladi; shu oynadagi filtr (REPLACE) — yo'q
    if (type !== 'PUSH' || to.pathname !== '/library') return null;
    return { kind: 'page', rev: false, dir: 1 };
  }
  if (isStart(to.pathname) && (!isStart(from.pathname) || first(from.pathname) !== first(to.pathname))) return { kind: 'start', rev: false, dir: 1 };
  if (isStart(from.pathname)) return first(to.pathname) === 'summary' ? { kind: 'swap', rev: false, dir: 1 } : ROOTS.includes(to.pathname) ? { kind: 'start', rev: true, dir: -1 } : { kind: 'page', rev: false, dir: 1 };
  const a = ROOTS.indexOf(from.pathname);
  const b = ROOTS.indexOf(to.pathname);
  if (b >= 0) return a >= 0 ? { kind: 'tab', rev: false, dir: b > a ? 1 : -1 } : { kind: 'swap', rev: false, dir: 1 };
  // bir turdagi sahifa almashtirilsa (keyingi dars, boshqa mushak) — hozirgidek
  if (type === 'REPLACE') return first(from.pathname) === first(to.pathname) ? null : { kind: 'swap', rev: false, dir: 1 };
  return { kind: 'page', rev: false, dir: 1 };
}

/* ---------- shart ---------- */

const REDUCED = '(prefers-reduced-motion: reduce)';
/** «harakatni kamaytirish» yoqilgan yoki telefon kuchsiz (html.lite) — hech narsa sirg'almaydi */
export const still = () => typeof matchMedia !== 'function' || matchMedia(REDUCED).matches || document.documentElement.classList.contains('lite');
export const canMove = () => typeof document !== 'undefined' && typeof document.startViewTransition === 'function' && document.visibilityState === 'visible' && !still();

/* ---------- bosilgan karta ---------- */

interface Card {
  el: Element | null;
  tag: string;
  href: string | null;
  text: string;
  rect: { x: number; y: number; w: number; h: number };
  radius: number;
}
let tapped: (Card & { t: number }) | null = null;
/** brauzerning o'zi animatsiya qilgan «orqaga» (iPhone'da chetdan surish) — ustiga yana animatsiya qo'shilmaydi */
let uaMoved = false;
let segHint: { dir: 1 | -1; t: number } | null = null;

const rectOf = (el: Element) => {
  const r = el.getBoundingClientRect();
  return { x: r.x, y: r.y, w: r.width, h: r.height };
};
const describe = (el: Element): Card => ({ el, tag: el.tagName, href: el.getAttribute('href'), text: (el.textContent ?? '').slice(0, 80), rect: rectOf(el), radius: parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0 });

/** Bosilgan tugma yoki havolani eslab turadi. Ilova yuklanganda bir marta, Router'dan OLDIN chaqiriladi: aks holda «orqaga»da u birinchi eshitadi */
export function trackTaps() {
  const tap = (e: Event) => {
    // «orqaga»da joyni ilova o'zi tiklaydi (App → useScrollMemory): brauzer eski sahifani surib yubormasin.
    // Birinchi bosishgacha tegilmaydi — sahifa qayta yuklanganda joyni brauzer tiklaydi
    history.scrollRestoration = 'manual';
    const el = e.target instanceof Element ? e.target.closest('a, button') : null;
    tapped = el ? { ...describe(el), t: performance.now() } : null;
  };
  const pop = (e: PopStateEvent) => {
    uaMoved = !!e.hasUAVisualTransition;
  };
  document.addEventListener('click', tap, true);
  window.addEventListener('popstate', pop, true);
  window.addEventListener('pagehide', () => {
    history.scrollRestoration = 'auto';
    settle();
  });
}

/* ---------- holatni ketishda o'zgartirish ---------- */
let held: (() => void) | null = null;
/**
 * Mashg'ulotni boshlab, uning sahifasiga o'tish. `run` ketayotgan sahifa suratga olingandan keyin bajariladi — aks holda u bir lahza
 * «Davom ettirish» holatiga o'tib qolar edi. O'tish bo'lmasa — darhol.
 */
export function leaveWith(run: () => void, go: () => void) {
  settle();
  if (canMove()) held = run;
  else run();
  go();
}
/** kutib turgan ishni bajaradi (App sahifani almashtirayotganda; ilova yopilsa ham yo'qolmaydi) */
export function settle() {
  const run = held;
  held = null;
  run?.();
}
export const takeUaMoved = () => {
  const v = uaMoved;
  uaMoved = false;
  return v;
};
/** ichki bo'lim tomoni: manzil tugma bosilishi bilan o'zgargan bo'lsa */
export const takeSeg = () => {
  const s = segHint && performance.now() - segHint.t < 600 ? segHint.dir : undefined;
  segHint = null;
  return s;
};
/** hozirgina bosilgan karta (o'tish shu bosishdan boshlangan bo'lsa) */
export const takeTapped = (): Card | null => {
  const c = tapped && performance.now() - tapped.t < 1500 ? tapped : null;
  tapped = null;
  return c;
};

/** Qaytgan sahifada o'sha kartani topadi: manzili yoki yozuvi bir xil, avvalgi joyiga eng yaqini va ekranda ko'rinib turgani */
export function findCard(c: Card, root: ParentNode = document): Element | null {
  const h = window.innerHeight;
  let best: Element | null = null;
  let far = Infinity;
  for (const el of root.querySelectorAll(c.tag)) {
    if (c.href !== null ? el.getAttribute('href') !== c.href : (el.textContent ?? '').slice(0, 80) !== c.text) continue;
    const r = rectOf(el);
    if (r.w < 8 || r.h < 8 || r.y + r.h < 0 || r.y > h) continue;
    const d = Math.abs(r.y - c.rect.y) + Math.abs(r.x - c.rect.x);
    if (d < far) [best, far] = [el, d];
  }
  return best;
}

/* ---------- animatsiya ---------- */

const OUT = 'cubic-bezier(.22,1,.36,1)';
const IOS = 'cubic-bezier(.32,.72,0,1)';
const DIM = 0.42;
const CARD = 'vt-card';
const KEEP = 5;

const played: Animation[] = [];
/** `rev` — kadrlar teskari tartibda (`direction: reverse` emas: u sekin boshlanib, oxirida uloqtiradi) */
const an = (pseudo: string, frames: Keyframe[], ms: number, easing: string, rev = false) => {
  const list = rev ? frames.map((f) => (typeof f.offset === 'number' ? { ...f, offset: 1 - f.offset } : f)).reverse() : frames;
  played.push(document.documentElement.animate(list, { duration: ms, easing, fill: 'both', pseudoElement: `::view-transition-${pseudo}` }));
};
/** `fill` tufayli animatsiya tugagach ham kuchda qoladi va keyingi o'tishning shu nomli qatlamiga yopishadi — bekor qilinadi */
const wipe = () => played.splice(0).forEach((a) => a.cancel());
const named = (el: Element | null | undefined, name: string) => {
  if (el instanceof HTMLElement || el instanceof SVGElement) el.style.setProperty('view-transition-name', name);
};

/** almashish: eskisi erib ketadi, yangisi 9 px pastdan joyiga keladi */
const swapFrames = () => {
  an('old(root)', [{ opacity: 1 }, { opacity: 0 }], 170, 'linear');
  an('new(root)', [{ opacity: 0 }, { opacity: 1 }], 220, 'ease-out');
  an('new(root)', [{ transform: 'translateY(9px)' }, { transform: 'none' }], 360, OUT);
};

/** bosh qatlam o'lchami (brauzer paneli bilan birga) */
const stage = () => {
  const s = getComputedStyle(document.documentElement, '::view-transition-group(root)');
  return { W: parseFloat(s.width) || window.innerWidth, H: parseFloat(s.height) || window.innerHeight };
};

/** karta ↔ sahifa: ochilgan sahifa karta o'lchamidan butun ekrangacha yoyiladi, kartaning o'z surati ustida erib ketadi */
function pageFrames(card: Card, live: boolean, rev: boolean) {
  const { W, H } = stage();
  let { x, y } = card.rect;
  const { w, h } = card.rect;
  if (live) {
    // brauzer paneli ko'rinib turgan bo'lsa, qatlam boshi ekran boshidan boshqacha — aniq joyni guruhning o'zidan olamiz
    const m = /matrix\(([^)]+)\)/.exec(getComputedStyle(document.documentElement, `::view-transition-group(${CARD})`).transform)?.[1].split(',').map(Number);
    if (m?.length === 6) [x, y] = [m[4], m[5]];
  }
  const k = Math.max(0.08, w / W);
  const q = Math.min(card.radius || 20, h / 2, 28) / k;
  const ms = rev ? 380 : 460;
  const over = rev ? 'old(root)' : 'new(root)';
  const under = rev ? 'new(root)' : 'old(root)';
  an(over, [
    { transform: `translate(${x}px, ${y}px) scale(${k})`, clipPath: `inset(0px 0px ${Math.max(0, H - h / k)}px 0px round ${q}px)` },
    { transform: 'translate(0px, 0px) scale(1)', clipPath: 'inset(0px 0px 0px 0px round 0px)' },
  ], ms, IOS, rev);
  an(under, [{ transform: 'none', opacity: 1 }, { transform: 'scale(.95)', opacity: DIM }], ms, IOS, rev);
  if (live) {
    an(`group(${CARD})`, [{ transform: `translate(${x}px, ${y}px) scale(1)` }, { transform: `translate(0px, 0px) scale(${1 / k})` }], ms, IOS, rev);
    // ochilayotganda surat darhol erisin: ustida qolib ketsa, mashq rasmi va nomi ikki marta ko'rinadi. Qaytganda esa karta oldinroq paydo bo'ladi
    an(`group(${CARD})`, [{ opacity: 1 }, { opacity: 0, offset: rev ? 0.38 : 0.14 }, { opacity: 0 }], ms, 'linear', rev);
  }
}

function startFrames(rev: boolean) {
  const { H } = stage();
  const ms = rev ? 400 : 480;
  an(rev ? 'old(root)' : 'new(root)', [{ transform: `translateY(${H}px)`, clipPath: 'inset(0px round 34px)' }, { transform: 'none', clipPath: 'inset(0px round 0px)' }], ms, IOS, rev);
  an(rev ? 'new(root)' : 'old(root)', [
    { transform: 'none', clipPath: 'inset(0px round 0px)', opacity: 1 },
    { transform: 'scale(.92) translateY(8px)', clipPath: 'inset(0px round 30px)', opacity: DIM },
  ], ms, IOS, rev);
}

const segFrames = (dir: 1 | -1) => {
  an('old(root)', [{ transform: 'none' }, { transform: `translateX(${-dir * 100}%)` }], 380, IOS);
  an('new(root)', [{ transform: `translateX(${dir * 100}%)` }, { transform: 'none' }], 380, IOS);
};

/** bo'lim tugmalari va ulardan yuqoridagi hamma narsa joyida qoladi: [tugmalar, ustidagi, undan ustidagi…] */
function keepList(list: Element | null): Element[] {
  const out: Element[] = [];
  for (let el: Element | null = list; el && !el.classList.contains('page') && el.tagName !== 'MAIN'; el = el.parentElement) {
    if (el === list) out.push(el);
    for (let s = el.previousElementSibling; s; s = s.previousElementSibling) out.push(s);
  }
  return out.filter((el) => {
    const r = rectOf(el);
    return r.w > 0 && r.h > 0 && r.y + r.h > 0 && r.y < window.innerHeight;
  });
}

/** pastki menyu: menyusiz sahifaga o'tganda pastga tushib ketadi, qaytganda ko'tariladi */
const barFrames = (back: boolean) => an('group(vt-tabbar)', [{ translate: '0px 0px', opacity: 1 }, { translate: '0px 110px', opacity: 0 }], back ? 320 : 200, back ? OUT : 'ease-in', back);
const hasBar = () => !!document.querySelector('.tabbar');

let running: ViewTransition | null = null;
let turn = 0;
/** nom berilgan elementlar: o'tish tugaganda yoki yangisi boshlanganda nomlar olib tashlanadi (bir nom ikki elementda bo'lsa, brauzer o'tishni bekor qiladi) */
const marked: Element[] = [];
const mark = (el: Element | null | undefined, name: string) => {
  if (!el) return;
  named(el, name);
  marked.push(el);
};
const unmark = () => marked.splice(0).forEach((el) => named(el, ''));
/** o'tish ketyaptimi: shu payt manzil almashtirilsa (redirect), yangi animatsiya boshlanmaydi — ochilayotgan sahifa jonli yangilanadi */
export const moving = () => running !== null;

/** Bitta o'tish: `update` — yangi sahifani chizadi (sinxron). `card` — bosilgan (yoki qaytilayotgan) karta */
export function runMove(m: Move, update: () => void, card: Card | null = null) {
  const root = document.documentElement;
  const id = ++turn;
  running?.skipTransition();
  unmark();
  wipe();
  const list = m.kind === 'seg' ? (card?.el?.closest('[role="tablist"]') ?? document.querySelector('main [role="tablist"]')) : null;
  const keep = () => {
    keepList(list).slice(0, KEEP).forEach((el, i) => mark(el, `vt-keep-${i}`));
    // pastga yopishgan asosiy tugma ikkala bo'limda ham bor — u ham joyida qoladi
    mark(document.querySelector('main [data-keep]'), 'vt-keep-dock');
  };

  let from = m.kind === 'page' ? card : null;
  let live = false;
  /** kichik tugmacha (sozlama belgisi) surati butun ekranga cho'zilsa xira bo'ladi — uning faqat joyidan ochiladi */
  const takeCard = (el: Element) => {
    if (!from) return;
    from = { ...from, rect: rectOf(el) };
    live = from.rect.w >= window.innerWidth * 0.3;
    if (live) mark(el, CARD);
  };
  let found = !m.rev;
  if (from && !m.rev && from.el?.isConnected) takeCard(from.el);
  if (list) keep();
  const bar = hasBar();
  root.classList.add('vt');
  root.classList.toggle('vt-rev', m.rev);
  root.dataset.vt = m.kind;
  const end = () => {
    unmark();
    wipe();
    running = null;
    root.classList.remove('vt', 'vt-rev');
    delete root.dataset.vt;
  };

  let vt: ViewTransition;
  try {
    vt = document.startViewTransition(() => {
      // kutib turganda yangi o'tish boshlangan: faqat holat yangilanadi, nomlar endi yangisiniki
      if (id !== turn) return update();
      unmark();
      update();
      if (list?.isConnected) keep();
      if (from && m.rev) {
        const el = findCard(from);
        found = !!el;
        if (el) takeCard(el);
      }
    });
  } catch {
    end();
    update();
    return;
  }
  running = vt;
  vt.ready
    .then(() => {
      if (id !== turn) return;
      if (m.kind === 'page' && from && found) pageFrames(from, live, m.rev);
      else if (m.kind === 'start') startFrames(m.rev);
      else if (m.kind === 'seg') segFrames(m.dir);
      else swapFrames();
      if (bar !== hasBar()) barFrames(!bar);
    })
    .catch(() => {});
  vt.updateCallbackDone.catch(() => {});
  void vt.finished.catch(() => {}).then(() => id === turn && end());
}

/**
 * Ichki bo'lim tugmasi: mazmun `dir` tomonga suriladi, tugmalar joyida qoladi. `route` — bo'lim manzilda (?tab=): o'tishni App boshlaydi,
 * aks holda shu yerning o'zida.
 */
export function moveSeg(step: number, run: () => void, route = false) {
  if (!step || !canMove()) return run();
  const dir = step > 0 ? 1 : -1;
  if (route) {
    segHint = { dir, t: performance.now() };
    return run();
  }
  runMove({ kind: 'seg', rev: false, dir }, () => flushSync(run), takeTapped());
}

/* ---------- marshrut ma'lumoti ---------- */

/** Ko'rsatilayotgan sahifaga qanday kelingani. Router'ning o'z useNavigationType'i sahifa ichida ishlamaydi: sahifalar `location` bilan chiziladi */
export const NavTypeCtx = createContext<`${NavigationType}`>('POP');
export const useNavType = () => useContext(NavTypeCtx);

export type { Card };
