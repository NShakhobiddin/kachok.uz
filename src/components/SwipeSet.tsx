// Set qatorini barmoq bilan surish: chapdan o'ngga — bajarildi (YouCan uslubi), o'ngdan chapga — o'chirish.
// Bitta hook ro'yxatdagi hamma qatorga xizmat qiladi:
//   const swipe = useSwipeSets((j) => completeSet(j), (j) => dropSet(j));
//   <div className="set-row swipe-row" {...swipe.bind(j, { done: s.done, del: true })}> ... <SwipeFill /> <SwipeDel /> </div>
// O'ngga: lime qatlam barmoq ortidan yuradi. Chapga: qator suriladi, ortidan qizil «O‘chirish» ochiladi.
// Yarmidan o'tsa yoki tez siltansa — amal bajariladi. ✓ tugmasi va «Set turi» oynasidagi «Setni o‘chirish» ham ishlayveradi.
import { useCallback, useEffect, useRef, useState, type PointerEvent as RPointerEvent, type MouseEvent as RMouseEvent } from 'react';
import { flushSync } from 'react-dom';
import { swipeDir, swipeDone, swipeStuck, SWIPE_CANCEL_Y } from '../lib/swipe';
import { fx } from '../lib/fx';
import { Icon } from './ui/Icon';
import '../styles/swipe.css';

interface Drag {
  key: number;
  el: HTMLElement;
  x: number;
  y: number;
  id: number;
  w: number;
  k: number;
  t: number;
  /** boshlangan tomonga yurilgan masofa (doim musbat) */
  dx: number;
  dy: number;
  dir: 1 | -1 | 0;
  half: boolean;
}

export interface SwipeRow {
  /** bajarilgan set — o'ngga surilmaydi (belgisi ✓ tugmasidan olinadi) */
  done?: boolean;
  /** o'chirsa bo'ladi; false — yagona set: ozgina suriladi va qaytadi (onStuck) */
  del?: boolean;
}

const reduced = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const fillOf = (el: HTMLElement) => el.querySelector<HTMLElement>('[data-swipe-fill]');
/** chapga surilgan qator holati (swipe.css): '' — barmoq ortidan, 'back' — joyiga qaytadi, 'go' — butunlay chiqib ketadi */
const slide = (el: HTMLElement, x: number, mode: '' | 'back' | 'go') => {
  el.dataset.swipeLeft = mode;
  el.style.setProperty('--sx', `${x}px`);
};
const unslide = (el: HTMLElement) => {
  delete el.dataset.swipeLeft;
  el.style.removeProperty('--sx');
  el.style.height = el.style.minHeight = el.style.transition = '';
};

export function useSwipeSets(onComplete: (key: number) => void, onDelete?: (key: number) => void, onStuck?: (key: number) => void) {
  const drag = useRef<Drag | null>(null);
  const movedAt = useRef(0);
  /** set o'chirilyapti (~0,3 s): keyingi qatorlarning o'rni surilguncha yangi surish boshlanmaydi — boshqa set o'chib ketmasin */
  const going = useRef(false);
  const cb = useRef({ onComplete, onDelete, onStuck });
  useEffect(() => {
    cb.current = { onComplete, onDelete, onStuck };
  });

  const bind = useCallback((key: number, { done = false, del = false }: SwipeRow = {}) => {
    return {
      onPointerDown: (e: RPointerEvent<HTMLElement>) => {
        if (e.button !== 0) return;
        const t = e.target as HTMLElement;
        if (t === document.activeElement && t.matches('input, textarea')) return; // maydon tahrirlanyapti — matn belgilashga xalaqit bermaymiz
        const el = e.currentTarget;
        if (going.current || (drag.current?.dir && performance.now() - drag.current.t < 3000)) return; // boshqa qator surilyapti (ikkinchi barmoq)
        const r = el.getBoundingClientRect();
        drag.current = { key, el, x: e.clientX, y: e.clientY, id: e.pointerId, w: el.offsetWidth, k: r.width / el.offsetWidth || 1, t: performance.now(), dx: 0, dy: 0, dir: 0, half: false };
      },
      onPointerMove: (e: RPointerEvent<HTMLElement>) => {
        const d = drag.current;
        if (!d || d.el !== e.currentTarget) return;
        const dx = (e.clientX - d.x) / d.k;
        const dy = (e.clientY - d.y) / d.k;
        if (!d.dir) {
          if (Math.abs(dy) > SWIPE_CANCEL_Y && Math.abs(dy) > Math.abs(dx) * 1.3) {
            drag.current = null; // bu skroll
            return;
          }
          const dir = swipeDir(dx, dy);
          if (!dir || (dir === 1 && done) || (dir === -1 && !cb.current.onDelete)) return;
          d.dir = dir;
          try {
            d.el.setPointerCapture(d.id);
          } catch {
            /* eski brauzer */
          }
        }
        d.dx = Math.max(0, Math.min(d.w, dx * d.dir));
        d.dy = dy;
        if (d.dir === -1 && !del) return slide(d.el, -swipeStuck(d.dx), '');
        if (d.dir === -1) slide(d.el, -d.dx, '');
        else {
          const f = fillOf(d.el);
          if (f) {
            f.style.transition = 'none';
            f.style.opacity = '1';
            f.style.transform = `translateX(${d.dx - d.w}px)`;
          }
        }
        if (!d.half && d.dx > d.w * 0.5) {
          d.half = true;
          // yarmidan o'tdi — qo'yib yuborsangiz bajariladi (sozlamada tebranish o'chiq bo'lsa — jim)
          fx('tap');
        }
      },
      onPointerUp: (e: RPointerEvent<HTMLElement>) => finish(e.type !== 'pointercancel'),
      onPointerCancel: () => finish(false),
      // surishdan keyingi "click" ichidagi tugma va maydonlarga tushmasin
      onClickCapture: (e: RMouseEvent<HTMLElement>) => {
        if (performance.now() - movedAt.current < 300) {
          e.preventDefault();
          e.stopPropagation();
        }
      },
    };

    function finish(ok: boolean) {
      const d = drag.current;
      drag.current = null;
      if (!d || !d.dir) return;
      movedAt.current = performance.now();
      // boshlangach barmoq ko'proq yuqori/pastga ketgan bo'lsa — bu skroll edi, amal bajarilmaydi
      const yes = ok && Math.abs(d.dy) <= d.dx * 0.6 && swipeDone(d.dx, d.w, performance.now() - d.t);
      if (d.dir === -1) finishLeft(d, yes);
      else finishRight(d, yes);
    }

    function finishRight(d: Drag, yes: boolean) {
      const f = fillOf(d.el);
      const fast = reduced();
      if (!f) {
        if (yes) cb.current.onComplete(d.key);
        return;
      }
      if (!yes) {
        f.style.transition = fast ? 'none' : 'transform 200ms cubic-bezier(.22,1,.36,1)';
        f.style.transform = 'translateX(-100%)';
        return;
      }
      f.style.transition = fast ? 'none' : 'transform 120ms ease-out';
      f.style.transform = 'translateX(0px)';
      window.setTimeout(
        () => {
          d.el.dataset.swiped = ''; // lime qator bo'ylab allaqachon o'tdi (transitions.css)
          cb.current.onComplete(d.key);
          f.style.transition = fast ? 'none' : 'opacity 160ms';
          f.style.opacity = '0';
          window.setTimeout(() => {
            f.style.transition = 'none';
            f.style.transform = 'translateX(-100%)';
            f.style.opacity = '1';
            delete d.el.dataset.swiped;
          }, 190);
        },
        fast ? 0 : 125,
      );
    }

    function finishLeft(d: Drag, yes: boolean) {
      const { el } = d;
      const fast = reduced();
      if (!yes || !del) {
        slide(el, 0, 'back');
        window.setTimeout(() => el.dataset.swipeLeft === 'back' && unslide(el), fast ? 0 : 220);
        if (yes) cb.current.onStuck?.(d.key);
        return;
      }
      // qator chapga chiqib ketadi, joyi yopiladi, keyin set o'chadi. Qatorlar o'rni bo'yicha kalitlangan: o'chgach shu elementda
      // keyingi set turadi — yozuvlar yangilanib (flushSync) bo'lgach uslublar darhol tozalanadi, bir kadr ham miltillamaydi
      going.current = true;
      const drop = () => {
        going.current = false;
        flushSync(() => cb.current.onDelete?.(d.key));
        unslide(el);
      };
      slide(el, -d.w, 'go');
      if (fast) return drop();
      window.setTimeout(() => {
        el.style.height = `${el.offsetHeight}px`;
        el.style.minHeight = '0';
        void el.offsetHeight;
        el.style.transition = 'height 160ms cubic-bezier(.22,1,.36,1)';
        el.style.height = '0px';
        window.setTimeout(drop, 165);
      }, 140);
    }
  }, []);

  return { bind };
}

/** Qator ichidagi lime qatlam (qatorga "swipe-row" klassi va bind(...) kerak) */
export function SwipeFill() {
  return (
    <span data-swipe-fill="" aria-hidden="true" className="swipe-fill">
      <span className="swipe-knob">
        <Icon name="check" size={20} />
      </span>
    </span>
  );
}

/** Qatorni chapga surganda ortidan ochiladigan qizil qatlam */
export function SwipeDel() {
  return (
    <span data-swipe-del="" aria-hidden="true" className="swipe-del">
      <Icon name="trash" size={20} />
      O‘chirish
    </span>
  );
}

const HINT_KEY = 'gymbos.swipeHint2';

/** «‹ O‘chirish · Bajarildi ›» ishorasi: birinchi set belgilangunicha (yoki surilgunicha) ko'rinadi, keyin hech qachon.
 *  Kalit yangi: chapga surish avval yo'q edi — eski foydalanuvchi ham bir marta ko'radi */
export function useSwipeHint() {
  const [show, setShow] = useState(() => {
    try {
      return localStorage.getItem(HINT_KEY) !== '1';
    } catch {
      return true;
    }
  });
  const seen = useCallback(() => {
    setShow(false);
    try {
      localStorage.setItem(HINT_KEY, '1');
    } catch {
      /* xotira yo'q */
    }
  }, []);
  return { show, seen };
}

export function SwipeHint() {
  return (
    <p className="swipe-hint" aria-label="Qatorni chapga suring — o‘chadi, o‘ngga suring — bajarildi">
      <span>
        <Icon name="left" size={20} />
        O‘chirish
      </span>
      <span>
        Bajarildi
        <Icon name="right" size={20} />
      </span>
    </p>
  );
}
