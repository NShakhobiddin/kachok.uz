import { memo, useState } from 'react';
import { ILLUSTRATIONS } from '../data/illustrations';
import { repdbMotion } from '../data/repdb';
import { useStore } from '../store/useStore';
import type { Exercise } from '../types';
import { Figure, poseTimes } from './figure/Figure';

// Ro'yxatlardagi kichik rasm: mashq videosi bo'lsa — uning birinchi kadri (jinsga qarab, mashq sahifasidagi personajning o'zi);
// u ochilmasa (internetsiz, keshda yo'q) — eski illyustratsiyaning figuraga kesilgan nusxasi (illustrations/thumb); u ham bo'lmasa — animatsiya kadri
const thumbSrc = (id: string) => `${import.meta.env.BASE_URL}illustrations/thumb/${id}.webp`;

export const ExerciseThumb = memo(function ExerciseThumb({ ex, size = 64, playing = false }: { ex: Exercise; size?: number; playing?: boolean }) {
  const [bad, setBad] = useState<string[]>([]);
  const sex = useStore((s) => s.profile?.sex);
  const poster = repdbMotion(ex.id, sex)?.poster;
  const ill = !playing && ILLUSTRATIONS[ex.id] ? thumbSrc(ex.id) : undefined;
  const src = [poster, ill].find((s): s is string => !!s && !bad.includes(s));
  if (src)
    return (
      <div className={`stage thumb-img${src === poster ? ' thumb-rep' : ''}`} style={{ width: size, height: size, flex: 'none', borderRadius: 12 }}>
        <img key={src} src={src} alt="" loading="lazy" decoding="async" width={size} height={size} onError={() => setBad((b) => [...b, src])} />
      </div>
    );
  return (
    <div className="stage" style={{ width: size, height: size, flex: 'none', borderRadius: 12 }}>
      <Figure spec={ex.anim} primary={ex.primary} secondary={ex.secondary} at={playing ? undefined : poseTimes(ex.anim)[1]} playing={playing} title={ex.name} fit />
    </div>
  );
});
