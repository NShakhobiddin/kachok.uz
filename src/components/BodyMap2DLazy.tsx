// Bosh sahifa uchun: tana xaritasi chegaralari (~70 KB) birinchi yuklanishda kerak emas — xarita o'zi bilan birga keyin yuklanadi.
// Yuklanguncha xuddi shu o'lchamdagi bo'sh joy turadi (sahifa sakramasin).
import { lazy, Suspense } from 'react';
import type { BodyMap2DProps } from './BodyMap2D';

const BodyMap2D = lazy(() => import('./BodyMap2D').then((m) => ({ default: m.BodyMap2D })));

/** BODYMAP2D o'lchamlari (src/data/bodymap2d.ts: h, har ko'rinish kengligi) — test bilan tekshiriladi */
export const MAP_H = 1214;
export const VIEW_W = 552;

export function BodyMap2DLazy(props: BodyMap2DProps) {
  const h = props.height ?? 260;
  const w = Math.round((h * VIEW_W * (props.views ?? ['front', 'back']).length) / MAP_H);
  return (
    <Suspense fallback={<div className={props.className} aria-hidden="true" style={{ height: h, width: w, maxWidth: '100%' }} />}>
      <BodyMap2D {...props} />
    </Suspense>
  );
}
