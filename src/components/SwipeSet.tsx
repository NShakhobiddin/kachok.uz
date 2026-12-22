// Set qatorini barmoq bilan chapdan o'ngga surib bajarish (YouCan uslubi).
// Bitta hook ro'yxatdagi hamma qatorga xizmat qiladi:
//   const swipe = useSwipeSets((j) => completeSet(j));
//   <div className="set-row swipe-row" {...swipe.bind(j, s.done)}> ... <SwipeFill /> </div>
// Lime qatlam barmoq ortidan yuradi; yarmidan o'tsa yoki tez siltansa — onComplete(j). ✓ tugmasi ham ishlayveradi.
import { useCallback, useEffect, useRef, useState, type PointerEvent as RPointerEvent, type MouseEvent as RMouseEvent } from 'react';
import { swipeDone, SWIPE_CANCEL_Y, SWIPE_START } from '../lib/swipe';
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
  dx: number;
  dy: number;
  on: boolean;
  half: boolean;
}

const reduced = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const fillOf = (el: HTMLElement) => el.querySelector<HTMLElement>('[data-swipe-fill]');

export function useSwipeSets(onComplete: (key: number) => void) {
  const drag = useRef<Drag | null>(null);
  const movedAt = useRef(0);
  const cb = useRef(onComplete);
  useEffect(() => {
    cb.current = onComplete;
  });

  const bind = useCallback((key: number, disabled = false) => {
    if (disabled) return {};
    return {
      onPointerDown: (e: RPointerEvent<HTMLElement>) => {
        if (e.button !== 0) return;
        const t = e.target as HTMLElement;
        if (t === document.activeElement && t.matches('input, textarea')) return; // maydon tahrirlanyapti — matn belgilashga xalaqit bermaymiz
        const el = e.currentTarget;
        const r = el.getBoundingClientRect();
        drag.current = { key, el, x: e.clientX, y: e.clientY, id: e.pointerId, w: el.offsetWidth, k: r.width / el.offsetWidth || 1, t: performance.now(), dx: 0, dy: 0, on: false, half: false };
      },
      onPointerMove: (e: RPointerEvent<HTMLElement>) => {
        const d = drag.current;
        if (!d || d.el !== e.currentTarget) return;
        const dx = (e.clientX - d.x) / d.k;
        const dy = (e.clientY - d.y) / d.k;
        if (!d.on) {
          if (Math.abs(dy) > SWIPE_CANCEL_Y && Math.abs(dy) > Math.abs(dx) * 1.3) {
            drag.current = null; // bu skroll
            return;
          }
          // asosan gorizontal harakat: chetdan boshlangan bosh barmoq yoy chizadi (~50° gacha qiyshiq) — u ham hisob.
          // Qiyshiq skroll siltovi setni bajarib qo'ymaydi: oxirida |dy| ≤ 0,6·dx sharti (finish) baribir tekshiriladi.
          if (dx < SWIPE_START || dx <= Math.abs(dy) * 0.75) return;
          d.on = true;
          try {
            d.el.setPointerCapture(d.id);
          } catch {
            /* eski brauzer */
          }
        }
        d.dx = Math.max(0, Math.min(d.w, dx));
        d.dy = dy;
        const f = fillOf(d.el);
        if (f) {
          f.style.transition = 'none';
          f.style.opacity = '1';
          f.style.transform = `translateX(${d.dx - d.w}px)`;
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
      if (!d || !d.on) return;
      movedAt.current = performance.now();
      const f = fillOf(d.el);
      // boshlangach barmoq ko'proq yuqori/pastga ketgan bo'lsa — bu skroll edi, set bajarilmaydi
      const done = ok && Math.abs(d.dy) <= d.dx * 0.6 && swipeDone(d.dx, d.w, performance.now() - d.t);
      const fast = reduced();
      if (!f) {
        if (done) cb.current(d.key);
        return;
      }
      if (!done) {
        f.style.transition = fast ? 'none' : 'transform 200ms cubic-bezier(.22,1,.36,1)';
        f.style.transform = 'translateX(-100%)';
        return;
      }
      f.style.transition = fast ? 'none' : 'transform 120ms ease-out';
      f.style.transform = 'translateX(0px)';
      window.setTimeout(
        () => {
          d.el.dataset.swiped = ''; // lime qator bo'ylab allaqachon o'tdi (transitions.css)
          cb.current(d.key);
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

const HINT_KEY = 'gymbos.swipeHintSeen';

/** "Qatorni o'ngga suring" ishorasi: birinchi muvaffaqiyatli surishgacha ko'rinadi, keyin hech qachon */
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
    <p className="swipe-hint">
      Qatorni o‘ngga suring
      <Icon name="right" size={20} />
    </p>
  );
}
