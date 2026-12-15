import { lazy, memo, Suspense, useEffect, useState } from 'react';
import { ILLUSTRATIONS } from '../data/illustrations';
import { repdbMotion } from '../data/repdb';
import { useStore } from '../store/useStore';
import type { Exercise } from '../types';
import { NetNeeded, useOnline } from './States';

// Ro'yxatlardagi kichik rasm: mashq videosi bo'lsa — uning birinchi kadri (jinsga qarab, mashq sahifasidagi personajning o'zi);
// u ochilmasa (internet yo'q, telefonda saqlanmagan) — «Internet kerak» belgisi, internet qaytsa o'zi qayta yuklanadi.
// Videosi yo'q mashq — eski illyustratsiyaning figuraga kesilgan nusxasi (illustrations/thumb); u ham bo'lmasa — animatsiya kadri
// animatsiya kadri kamdan-kam kerak (videosi ham, rasmi ham yo'q mashq) — chizgich (~40 KB) shunda yuklanadi
const ThumbFigure = lazy(() =>
  import('./figure/Figure').then((m) => ({
    default: ({ ex, playing }: { ex: Exercise; playing: boolean }) => (
      <m.Figure spec={ex.anim} primary={ex.primary} secondary={ex.secondary} at={playing ? undefined : m.poseTimes(ex.anim)[1]} playing={playing} title={ex.name} fit />
    ),
  })),
);
const thumbSrc = (id: string) => `${import.meta.env.BASE_URL}illustrations/thumb/${id}.webp`;

export const ExerciseThumb = memo(function ExerciseThumb({ ex, size = 64, playing = false }: { ex: Exercise; size?: number; playing?: boolean }) {
  const [bad, setBad] = useState<string | null>(null);
  const online = useOnline();
  useEffect(() => {
    if (online) setBad(null);
  }, [online]);
  const sex = useStore((s) => s.profile?.sex);
  const poster = repdbMotion(ex.id, sex)?.poster;
  const box = { width: size, height: size, flex: 'none', borderRadius: 'var(--r-sm)' } as const;
  if (poster && bad === poster)
    return (
      <div className="stage" style={box}>
        <NetNeeded small />
      </div>
    );
  const src = poster ?? (!playing && ILLUSTRATIONS[ex.id] ? thumbSrc(ex.id) : undefined);
  if (src && bad !== src)
    return (
      <div className={`stage thumb-img${poster ? ' thumb-rep' : ''}`} style={box}>
        <img key={src} src={src} alt="" crossOrigin="anonymous" loading="lazy" decoding="async" width={size} height={size} onError={() => setBad(src)} />
      </div>
    );
  return (
    <div className="stage" style={box}>
      <Suspense fallback={null}>
        <ThumbFigure ex={ex} playing={playing} />
      </Suspense>
    </div>
  );
});
