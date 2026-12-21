import { useEffect, useLayoutEffect, useRef, useState } from 'react';

/** baraban qatori balandligi (barmoq uchun 44 px) */
const ROW = 44;

const nearest = (values: readonly number[], v: number) => {
  let best = 0;
  for (let i = 1; i < values.length; i++) if (Math.abs(values[i] - v) < Math.abs(values[best] - v)) best = i;
  return best;
};

/**
 * Aylantirib tanlanadigan baraban (izoh 8): ± tugma va yozish yo'q — barmoq bilan suriladi yoki ko'ringan qiymat bosiladi.
 * Tanlangan qator o'rtada (ostida — guruhning tasmasi, .emw-band). Ekran o'quvchi va klaviatura uchun — spinbutton:
 * yuqori/pastki strelka — keyingi/oldingi qiymat, Page Up/Down — 5 qadam, Home/End — chetlari.
 */
export function Wheel({
  values,
  value,
  onChange,
  label,
  format = String,
  valueText,
}: {
  values: readonly number[];
  value: number;
  onChange: (v: number) => void;
  label: string;
  format?: (v: number) => string;
  /** ekran o'quvchi uchun qiymat matni (masalan, «2 daqiqa 30 soniya») */
  valueText?: (v: number) => string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const idx = nearest(values, value);
  const [cur, setCur] = useState(idx);
  const moving = useRef(false);
  const timer = useRef(0);

  // tashqaridan kelgan qiymat (yoki birinchi ochilish) — barabanni shu qatorga
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || moving.current) return;
    el.scrollTop = idx * ROW;
    setCur(idx);
  }, [idx]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const pick = (i: number) => {
    const j = Math.min(values.length - 1, Math.max(0, i));
    if (values[j] !== value) onChange(values[j]);
  };
  const onScroll = () => {
    const el = ref.current;
    if (!el) return;
    moving.current = true;
    setCur(Math.min(values.length - 1, Math.max(0, Math.round(el.scrollTop / ROW))));
    // to'xtagach (inersiya va magnit tugagach) qiymat saqlanadi
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      moving.current = false;
      pick(Math.round(el.scrollTop / ROW));
    }, 140);
  };
  const go = (i: number) => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    ref.current?.scrollTo({ top: i * ROW, behavior: reduce ? 'auto' : 'smooth' });
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    const step: Record<string, number> = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 5, PageDown: -5 };
    let to: number | null = null;
    if (e.key in step) to = idx + step[e.key];
    else if (e.key === 'Home') to = 0;
    else if (e.key === 'End') to = values.length - 1;
    if (to === null) return;
    e.preventDefault();
    pick(to);
  };

  return (
    <div
      ref={ref}
      className="whl"
      role="spinbutton"
      tabIndex={0}
      aria-label={label}
      aria-valuenow={values[idx]}
      aria-valuemin={values[0]}
      aria-valuemax={values[values.length - 1]}
      aria-valuetext={(valueText ?? format)(values[idx])}
      onScroll={onScroll}
      onKeyDown={onKeyDown}
    >
      {values.map((v, i) => (
        <div key={v} className={`whl-it num ${i === cur ? 'sel' : ''}`} aria-hidden="true" onClick={() => go(i)}>
          {format(v)}
        </div>
      ))}
    </div>
  );
}
