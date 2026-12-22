import { useState } from 'react';
import { Icon } from './Icon';
import { fx } from '../../lib/fx';

/** "92", "22,5", "17.5" → son; bo'sh yoki noto'g'ri matn → NaN */
export function parseNum(raw: string): number {
  const t = raw.trim().replace(',', '.');
  return /^-?\d*\.?\d*$/.test(t) && /\d/.test(t) ? parseFloat(t) : NaN;
}

export function Stepper({
  value,
  onChange,
  step = 1,
  min = 0,
  max = 999,
  unit,
  label,
}: {
  value: number;
  onChange: (v: number) => void;
  step?: number;
  min?: number;
  max?: number;
  unit?: string;
  label?: string;
}) {
  // qadam butun son bo'lsa (setlar, yosh, takror) — qiymat ham butun: "2.5 set" rejada 2.5, mashg'ulotda 2 bo'lib qolardi
  const whole = Number.isInteger(step);
  const round = (v: number) => (whole ? Math.round(v) : Math.round(v * 100) / 100);
  const clamp = (v: number) => Math.min(max, Math.max(min, round(v)));
  // yozilayotgan matn: har bosishda cheklanmaydi ("9" → 30 bo'lib ketmasin), maydondan chiqqanda tekshiriladi
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    if (draft === null) return;
    const v = parseNum(draft);
    setDraft(null);
    if (Number.isFinite(v)) {
      const c = clamp(v);
      if (c !== value) onChange(c);
    }
  };
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" onClick={() => (fx('tap'), onChange(clamp(value - step)))} aria-label="Kamaytirish">
        <Icon name="minus" />
      </button>
      <input
        inputMode={whole ? 'numeric' : 'decimal'}
        value={draft ?? (Number.isFinite(value) ? String(value).replace('.', ',') : '')}
        aria-label={label}
        onFocus={(e) => {
          setDraft(e.target.value);
          e.target.select();
        }}
        onChange={(e) => {
          setDraft(e.target.value);
          // chegaradagi qiymat darhol qo'llanadi (masalan, kaloriya hisobi yangilanadi)
          const v = parseNum(e.target.value);
          if (Number.isFinite(v) && v >= min && v <= max) onChange(round(v));
        }}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur();
          if (e.key === 'Escape') {
            setDraft(null);
            e.currentTarget.blur();
          }
        }}
      />
      {unit && <span className="unit">{unit}</span>}
      <button type="button" onClick={() => (fx('tap'), onChange(clamp(value + step)))} aria-label="Oshirish">
        <Icon name="plus" />
      </button>
    </div>
  );
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button type="button" className={`toggle ${on ? 'on' : ''}`} role="switch" aria-checked={on} aria-label={label} onClick={() => (fx('toggle'), onChange(!on))} />;
}

/** Bo'lim tugmalaridagi oq belgi: tanlangan tugmaga sirg'alib boradi. Tugmalar qatorining birinchi elementi; `at` — nechanchisi (-1 — hech qaysi) */
export function SegPill({ at, n }: { at: number; n: number }) {
  return at < 0 ? null : <i className="seg-pill" aria-hidden="true" style={{ '--i': at, '--n': n } as React.CSSProperties} />;
}

export function Segmented<T extends string | number>({ options, value, onChange, label }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; label?: string }) {
  return (
    <div className="segmented" role="tablist" aria-label={label}>
      <SegPill at={options.findIndex((o) => o.value === value)} n={options.length} />
      {options.map((o) => (
        <button key={String(o.value)} type="button" role="tab" aria-selected={o.value === value} className={o.value === value ? 'on' : ''} onClick={() => (o.value !== value && fx('select'), onChange(o.value))}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Choice({ on, onClick, title, desc, icon, multi }: { on: boolean; onClick: () => void; title: string; desc?: string; icon?: React.ReactNode; multi?: boolean }) {
  return (
    <button type="button" className={`choice ${on ? 'on' : ''}`} onClick={() => (fx('select'), onClick())} aria-pressed={on}>
      {icon}
      <div className="grow">
        <div className="ch-title">{title}</div>
        {desc && <div className="ch-desc">{desc}</div>}
      </div>
      <span className="check-mark" style={multi ? undefined : { borderRadius: 'var(--r-pill)' }}>
        <Icon name="check" size={14} />
      </span>
    </button>
  );
}
