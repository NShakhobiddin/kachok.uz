import { memo, useState } from 'react';
import { ILLUSTRATIONS } from '../data/illustrations';
import { repdbMotion } from '../data/repdb';
import { useStore } from '../store/useStore';
import type { Exercise } from '../types';
import { Figure, poseTimes } from './figure/Figure';

// Ro'yxatlardagi kichik rasm: mashq illyustratsiyasining figuraga kesilgan nusxasi (illustrations/thumb); bo'lmasa — animatsiya kadri.
// RepDB katalogi mashqlari (figurasi yo'q) — videoning birinchi kadri (jinsga qarab), u ham ochilmasa — neytral belgi
const thumbSrc = (id: string) => `${import.meta.env.BASE_URL}illustrations/thumb/${id}.webp`;

export const ExerciseThumb = memo(function ExerciseThumb({ ex, size = 64, playing = false }: { ex: Exercise; size?: number; playing?: boolean }) {
  const [failed, setFailed] = useState(false);
  const sex = useStore((s) => s.profile?.sex);
  const poster = ex.lib ? repdbMotion(ex.id, sex)?.poster : undefined;
  const src = poster ?? (!playing && ILLUSTRATIONS[ex.id] ? thumbSrc(ex.id) : undefined);
  if (src && !failed)
    return (
      <div className={`stage thumb-img${poster ? ' thumb-rep' : ''}`} style={{ width: size, height: size, flex: 'none', borderRadius: 12 }}>
        <img src={src} alt="" loading="lazy" decoding="async" width={size} height={size} onError={() => setFailed(true)} />
      </div>
    );
  return (
    <div className="stage" style={{ width: size, height: size, flex: 'none', borderRadius: 12 }}>
      <Figure spec={ex.anim} primary={ex.primary} secondary={ex.secondary} at={playing ? undefined : poseTimes(ex.anim)[1]} playing={playing} title={ex.name} fit />
    </div>
  );
});
