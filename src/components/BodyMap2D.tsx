// GYMbos 2D tana xaritasi (old va orqa): 36 ta mushak alohida yonadi va alohida bosiladi.
// Rasm — public/bodymap2d/tana.webp (erkak) va ayol.webp (ayol), chegaralar — src/data/bodymap2d.ts (kalitlar — M3 mushak ID lari).
// Tana profildagi jinsga qarab o'zi tanlanadi; body prop bilan majburan berish mumkin.
// Eski BodyMap bilan bir xil proplar (primary, secondary, selected, recovery, onSelect, views, height, showLabels)
// qabul qiladi, shuning uchun uni joyida almashtirsa bo'ladi. Qo'shimcha: lit/dim va onSelectMuscle — mushak darajasida.
import { useMemo, type KeyboardEvent, type MouseEvent } from 'react';
import { BODYMAP2D, type Body2D, type View2D } from '../data/bodymap2d';
import { useStore } from '../store/useStore';
import { M3_INFO, type M3 } from '../data/muscles3d';
import type { MuscleId } from '../types';

const LIT = 0.82;
const DIM = 0.36;

export interface BodyMap2DProps {
  /** asosiy ishlaydigan guruhlar — to'liq lime */
  primary?: MuscleId[];
  /** yordamchi guruhlar — xira lime */
  secondary?: MuscleId[];
  /** tanlangan guruhlar — to'liq lime */
  selected?: MuscleId[];
  /** mushak darajasida: to'liq yonadi */
  lit?: M3[];
  /** mushak darajasida: xira yonadi */
  dim?: M3[];
  /** tiklanish 0..1: 0.8 dan yuqori — tayyor (lime), 0.45..0.8 — tiklanmoqda (xira), past — charchagan (kulrang) */
  recovery?: Partial<Record<MuscleId, number>>;
  /** guruh tanlash (eski BodyMap kabi) */
  onSelect?: (m: MuscleId) => void;
  /** aniq mushak tanlash */
  onSelectMuscle?: (m: M3) => void;
  views?: View2D[];
  /** balandlik (px); fluid bo'lsa e'tiborsiz */
  height?: number;
  /** konteyner eniga to'liq yoyiladi */
  fluid?: boolean;
  showLabels?: boolean;
  className?: string;
  /** tana: berilmasa — profildagi jins (ayol — ayol tanasi) */
  body?: Body2D;
}

/** profildagi jinsga qarab tana (ayol — ayol tanasi, qolgan hammasi — erkak) */
export function useBody2D(body?: Body2D): Body2D {
  const sex = useStore((s) => s.profile?.sex);
  return body ?? (sex === 'female' ? 'female' : 'male');
}

/** "Mushakka bosing" ekrani uchun: guruh nomi va ichidagi qismlarning qisqa nomlari (rombsimon xaritada ko'rinmaydi — yo'q) */
export const MUSCLE_PICKER: { title: string; parts: [M3, string][] }[] = [
  { title: 'Ko‘krak', parts: [['pecUpper', 'Yuqori'], ['pecMid', 'O‘rta'], ['pecLower', 'Pastki']] },
  { title: 'Yelka', parts: [['deltAnt', 'Old'], ['deltLat', 'Yon'], ['deltPost', 'Orqa']] },
  { title: 'Trapetsiya', parts: [['trapUpper', 'Yuqori'], ['trapMid', 'O‘rta'], ['trapLower', 'Pastki']] },
  { title: 'Orqa', parts: [['lats', 'Keng'], ['teresMajor', 'Yumaloq'], ['infraspinatus', 'Kurak'], ['erectors', 'Bel']] },
  { title: 'Qorin', parts: [['rectusAbdominis', 'Old'], ['externalOblique', 'Yon'], ['serratus', 'Tishsimon']] },
  { title: 'Bitseps', parts: [['biceps', 'Asosiy'], ['brachialis', 'Ostki']] },
  { title: 'Triseps', parts: [['tricepsLong', 'Uzun'], ['tricepsLateral', 'Tashqi'], ['tricepsMedial', 'Ichki']] },
  { title: 'Bilak', parts: [['forearmFlexors', 'Ichki'], ['brachioradialis', 'Tashqi'], ['forearmExtensors', 'Orqa']] },
  { title: 'Dumba', parts: [['gluteMax', 'Katta'], ['gluteMed', 'Yon']] },
  { title: 'Son oldi', parts: [['rectusFemoris', 'O‘rta'], ['vastusLateralis', 'Tashqi'], ['vastusMedialis', 'Ichki'], ['iliopsoas', 'Yonbosh']] },
  { title: 'Son orqasi', parts: [['bicepsFemoris', 'Tashqi'], ['medialHamstrings', 'Ichki']] },
  { title: 'Son ichi', parts: [['adductors', 'Yaqinlashtiruvchi']] },
  { title: 'Boldir', parts: [['gastrocnemius', 'Yuqori'], ['soleus', 'Pastki'], ['tibialisAnterior', 'Old']] },
];

/** tanlangan mushak qaysi guruhda: sarlavha, qismlar, qolgan qismlar (xira yonishi uchun) */
export function pickerGroup(m: M3) {
  const g = MUSCLE_PICKER.find((x) => x.parts.some(([k]) => k === m));
  return g ? { ...g, rest: g.parts.map(([k]) => k).filter((k) => k !== m) } : undefined;
}

const GROUP = Object.fromEntries(Object.entries(M3_INFO).map(([k, v]) => [k, v.group])) as Record<M3, MuscleId | null>;
/** Tiklanish xaritasida guruhsiz mushaklar qo'shnisiga qarab bo'yaladi (aks holda doim «charchagan» kulrang ko'rinardi) */
const NEAR: Partial<Record<M3, MuscleId>> = { serratus: 'chest', iliopsoas: 'abs', tibialisAnterior: 'calves' };
/** 2D rasmda ko'rinmaydigan chuqur mushaklar ustidagi mushak orqali yonadi */
export const HIDDEN_2D: Partial<Record<M3, M3>> = { rhomboids: 'trapMid' };

/** EMG faolligidan (% MVIC) qaysi mushak to'liq, qaysi xira yonishini ajratadi */
export function litFromActivation(muscles: Partial<Record<M3, { mvic: number }>>, strong = 60, weak = 30) {
  const lit: M3[] = [];
  const dim: M3[] = [];
  for (const [k, v] of Object.entries(muscles) as [M3, { mvic: number }][]) {
    if (v.mvic >= strong) lit.push(k);
    else if (v.mvic >= weak) dim.push(k);
  }
  return { lit, dim };
}

/** Haftalik yuklama (BodyLoad, M3 darajasida): kuchli ishlagani (≥ 50) to'liq, qolgani xira */
export function litFromLoad(load: { key: M3; mvic: number }[], strong = 50) {
  return {
    lit: load.filter((a) => a.mvic >= strong).map((a) => a.key),
    dim: load.filter((a) => a.mvic < strong).map((a) => a.key),
  };
}

export function BodyMap2D({
  primary = [],
  secondary = [],
  selected = [],
  lit = [],
  dim = [],
  recovery,
  onSelect,
  onSelectMuscle,
  views = ['front', 'back'],
  height = 260,
  fluid = false,
  showLabels = false,
  className,
  body,
}: BodyMap2DProps) {
  const { w, h, half, img, paths } = BODYMAP2D[useBody2D(body)];
  const x0 = Math.min(...views.map((v) => half[v][0]));
  const vw = views.reduce((a, v) => a + half[v][1], 0);
  const selectable = !!(onSelect || onSelectMuscle);

  const level = useMemo(() => {
    const out: Partial<Record<M3, number>> = {};
    const up = (k: M3, v: number) => {
      if ((out[k] ?? 0) < v) out[k] = v;
    };
    for (const k of Object.keys(GROUP) as M3[]) {
      const g = GROUP[k];
      if (g && (primary.includes(g) || selected.includes(g))) up(k, LIT);
      else if (g && secondary.includes(g)) up(k, DIM);
      const rg = g ?? NEAR[k];
      const r = rg ? recovery?.[rg] : undefined;
      if (r !== undefined) up(k, r >= 0.8 ? LIT : r >= 0.45 ? DIM : 0);
    }
    lit.forEach((k) => up(HIDDEN_2D[k] ?? k, LIT));
    dim.forEach((k) => up(HIDDEN_2D[k] ?? k, DIM));
    return out;
  }, [primary, secondary, selected, lit, dim, recovery]);

  const pick = (k: M3) => {
    onSelectMuscle?.(k);
    const g = GROUP[k];
    if (g && onSelect) onSelect(g);
  };

  // mayda mushakka aniq tegish shart emas: bo'sh joy bosilsa, 20 px atrofidagi eng yaqin mushak olinadi
  const onClick = (e: MouseEvent<SVGSVGElement>) => {
    if (!selectable) return;
    let k = (e.target as Element).getAttribute?.('data-m');
    for (let d = 5; !k && d <= 20; d += 5) {
      for (let a = 0; !k && a < 8; a++) {
        const el = document.elementFromPoint(e.clientX + d * Math.cos((a * Math.PI) / 4), e.clientY + d * Math.sin((a * Math.PI) / 4));
        k = el && e.currentTarget.contains(el) ? el.getAttribute('data-m') : null;
      }
    }
    if (k) pick(k as M3);
  };
  const onKey = (k: M3) => (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      pick(k);
    }
  };

  const on = (Object.keys(level) as M3[]).filter((k) => (level[k] ?? 0) >= LIT && views.some((v) => paths[v][k]));
  const label = on.length ? `Tana xaritasi: ${on.map((k) => M3_INFO[k].name.split(' — ')[0].toLowerCase()).filter((x, i, a) => a.indexOf(x) === i).join(', ')}` : 'Tana xaritasi';

  return (
    <div className={className} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, width: fluid ? '100%' : undefined }}>
      <svg
        viewBox={`${x0} 0 ${vw} ${h}`}
        style={fluid ? { width: '100%', height: 'auto', display: 'block' } : { height, width: 'auto', maxWidth: '100%', display: 'block' }}
        role={selectable ? 'group' : 'img'}
        aria-label={label}
        onClick={onClick}
      >
        {/* kichik xarita (bosh sahifa, kartalar) — 3 baravar kichik rasm (~35 KB), katta xaritada — to'liq o'lcham */}
        <image href={`${import.meta.env.BASE_URL}${!fluid && height <= 160 ? img.replace('.webp', '-s.webp') : img}`} width={w} height={h} />
        {views.map((v) =>
          // bosilmaydigan xaritada yonmagan mushak chizilmaydi: ro'yxatdagi o'nlab kichik xarita (to'plam kartalari) yengil bo'lsin
          (Object.entries(paths[v]) as [M3, string][]).filter(([k]) => selectable || level[k]).map(([k, d]) => (
            <path
              key={`${v}-${k}`}
              d={d}
              data-m={k}
              fill="var(--accent)"
              style={{ opacity: level[k] ?? 0, transition: 'opacity .22s', cursor: selectable ? 'pointer' : undefined, pointerEvents: selectable ? 'all' : 'none', outline: 'none' }}
              {...(selectable
                ? {
                    role: 'button',
                    tabIndex: v === views[0] || !paths[views[0]][k] ? 0 : -1,
                    'aria-label': M3_INFO[k].name,
                    'aria-pressed': (level[k] ?? 0) >= LIT,
                    onKeyDown: onKey(k),
                  }
                : {})}
            />
          )),
        )}
      </svg>
      {showLabels && (
        <div style={{ display: 'flex', width: '100%' }}>
          {views.map((v) => (
            <span key={v} className="eyebrow" style={{ flex: 1, textAlign: 'center' }}>
              {v === 'front' ? 'Old' : 'Orqa'}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/** mushak chegarasining to'rtburchagi (yo'l faqat mutlaq M/C/Z buyruqlaridan iborat — sonlar juft-juft x, y) */
const boxCache = new Map<string, [number, number, number, number]>();
function pathBox(d: string): [number, number, number, number] {
  const hit = boxCache.get(d);
  if (hit) return hit;
  const n = (d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (let i = 0; i + 1 < n.length; i += 2) {
    x0 = Math.min(x0, n[i]);
    x1 = Math.max(x1, n[i]);
    y0 = Math.min(y0, n[i + 1]);
    y1 = Math.max(y1, n[i + 1]);
  }
  const b: [number, number, number, number] = [x0, y0, x1, y1];
  boxCache.set(d, b);
  return b;
}
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/**
 * Mushakning kichik rasmi (ro'yxatlar uchun): tana xaritasidan shu mushak atrofi kesib olinadi va mushak lime rangda yonadi.
 * Mushak old va orqada ham bo'lsa — kattaroq ko'ringan tomoni olinadi; xaritada yo'q mushak — butun gavda, xira.
 */
export function MuscleThumb({ m, size = 52, body }: { m: M3; size?: number; body?: Body2D }) {
  const { w, h, half, img, paths } = BODYMAP2D[useBody2D(body)];
  const k = HIDDEN_2D[m] ?? m;
  const area = (v: View2D) => {
    const d = paths[v][k];
    if (!d) return 0;
    const [x0, y0, x1, y1] = pathBox(d);
    return (x1 - x0) * (y1 - y0);
  };
  const view: View2D = area('front') >= area('back') ? 'front' : 'back';
  const d = paths[view][k];
  const [hx, hw] = half[view];
  let vb = `${hx} 0 ${hw} ${h}`;
  if (d) {
    const [x0, y0, x1, y1] = pathBox(d);
    // mushak kadrning ~60 % ini egallaydi, lekin juda yaqin ham emas — qaysi joy ekani tanilsin
    const s = clamp(Math.max(x1 - x0, y1 - y0) * 1.7, 200, hw);
    vb = `${clamp((x0 + x1) / 2 - s / 2, hx, hx + hw - s)} ${clamp((y0 + y1) / 2 - s / 2, 0, h - s)} ${s} ${s}`;
  }
  return (
    <span className="muscle-thumb" style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox={vb} width={size} height={size} preserveAspectRatio="xMidYMid meet">
        <image href={`${import.meta.env.BASE_URL}${img}`} width={w} height={h} />
        {d && <path d={d} fill="var(--accent)" opacity={LIT} />}
      </svg>
    </span>
  );
}
