import { useEffect, useLayoutEffect, useRef, useState } from 'react';

/** chizg'ichda bir qadam (5 daqiqa) orasidagi masofa */
const STEP = 24;

/**
 * Yonga suriladigan chizg'ich (izoh 9): o'rtadagi lime chiziq tanlangan qiymatni ko'rsatadi, bo'linmani bosish ham mumkin.
 * Katta bo'linmalarda (major) raqam yoziladi. Ekran o'quvchi va klaviatura uchun — slider: strelkalar, Home/End.
 */
export function Ruler({
  values,
  value,
  onChange,
  label,
  major,
  valueText,
}: {
  values: readonly number[];
  value: number;
  onChange: (v: number) => void;
  label: string;
  /** raqami yoziladigan bo'linmalar */
  major: (v: number) => boolean;
  valueText: (v: number) => string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const idx = Math.max(0, values.indexOf(value));
  const [cur, setCur] = useState(idx);
  const moving = useRef(false);
  const timer = useRef(0);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || moving.current) return;
    el.scrollLeft = idx * STEP;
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
    setCur(Math.min(values.length - 1, Math.max(0, Math.round(el.scrollLeft / STEP))));
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      moving.current = false;
      pick(Math.round(el.scrollLeft / STEP));
    }, 140);
  };
  const go = (i: number) => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    ref.current?.scrollTo({ left: i * STEP, behavior: reduce ? 'auto' : 'smooth' });
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    const step: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 3, PageDown: -3 };
    let to: number | null = null;
    if (e.key in step) to = idx + step[e.key];
    else if (e.key === 'Home') to = 0;
    else if (e.key === 'End') to = values.length - 1;
    if (to === null) return;
    e.preventDefault();
    pick(to);
  };

  return (
    <div className="rul">
      <div
        ref={ref}
        className="rul-track"
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuenow={values[idx]}
        aria-valuemin={values[0]}
        aria-valuemax={values[values.length - 1]}
        aria-valuetext={valueText(values[idx])}
        onScroll={onScroll}
        onKeyDown={onKeyDown}
      >
        {values.map((v, i) => (
          <div key={v} className={`rul-it ${major(v) ? 'mj' : ''} ${i === cur ? 'on' : ''}`} aria-hidden="true" onClick={() => go(i)}>
            <span className="rul-tk" />
            {major(v) && <span className="rul-tl num">{v}</span>}
          </div>
        ))}
      </div>
      <span className="rul-ptr" aria-hidden="true" />
    </div>
  );
}
