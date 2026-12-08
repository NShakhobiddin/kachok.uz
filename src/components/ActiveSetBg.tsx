// Jadval ko'rinishida faol set foni: set bajarilganda fon keyingi setga 250 ms da sirg'alib o'tadi.
// Faqat transform (y) animatsiya qilinadi; balandlik qatorning o'zidan olinadi. prefers-reduced-motion — bir zumda.
// Ota element `position: relative` bo'lishi kerak; qatorlar `data-scroll={target}` bilan belgilanadi.
import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

export function ActiveSetBg({ target }: { target: string | null }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [box, setBox] = useState<{ y: number; h: number } | null>(null);
  const reduce = useReducedMotion();
  const measure = useRef(() => {});
  measure.current = () => {
    const host = ref.current?.parentElement;
    const row = host && target ? host.querySelector<HTMLElement>(`[data-scroll="${target}"]`) : null;
    const next = row ? { y: row.offsetTop, h: row.offsetHeight } : null;
    setBox((b) => (b?.y === next?.y && b?.h === next?.h ? b : next));
  };

  // har chizishda o'lchanadi (qator balandligi o'zgarishi mumkin: «rekord» belgisi, set qo'shish)
  useLayoutEffect(() => measure.current());
  // ekran kengligi yoki shrift o'zgarsa
  useEffect(() => {
    const host = ref.current?.parentElement;
    if (!host || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => measure.current());
    ro.observe(host);
    return () => ro.disconnect();
  }, []);

  return (
    <motion.span
      ref={ref}
      aria-hidden="true"
      className="set-active-bg"
      initial={false}
      style={{ height: box?.h ?? 0 }}
      animate={{ y: box?.y ?? 0, opacity: box ? 1 : 0 }}
      transition={{ duration: reduce ? 0 : 0.25, ease: [0.22, 1, 0.36, 1] }}
    />
  );
}
