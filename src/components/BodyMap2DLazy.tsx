// Bosh sahifa uchun: tana xaritasi chegaralari (~70 KB) birinchi yuklanishda kerak emas — xarita o'zi bilan birga keyin yuklanadi.
// Yuklanguncha xuddi shu o'lchamdagi bo'sh joy turadi (sahifa sakramasin).
import { lazy, Suspense } from 'react';
import type { BodyMap2DProps } from './BodyMap2D';
import { useStore } from '../store/useStore';

const BodyMap2D = lazy(() => import('./BodyMap2D').then((m) => ({ default: m.BodyMap2D })));

/** BODYMAP2D o'lchamlari (src/data/bodymap2d.ts: h va har ko'rinish kengligi, har tana uchun) — test bilan tekshiriladi */
export const MAP_SIZE = { male: { h: 1214, viewW: 552 }, female: { h: 1286, viewW: 449 } } as const;

export function BodyMap2DLazy(props: BodyMap2DProps) {
  const sex = useStore((s) => s.profile?.sex);
  const size = MAP_SIZE[props.body ?? (sex === 'female' ? 'female' : 'male')];
  const h = props.height ?? 260;
  const w = Math.round((h * size.viewW * (props.views ?? ['front', 'back']).length) / size.h);
  return (
    <Suspense fallback={<div className={props.className} aria-hidden="true" style={{ height: h, width: w, maxWidth: '100%' }} />}>
      <BodyMap2D {...props} />
    </Suspense>
  );
}
