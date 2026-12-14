// To'plam (yoki mashqlar ro'yxati) qaysi mushaklarni ishlatadi — tana xaritasida ko'rsatish.
import { useMemo } from 'react';
import type { Exercise } from '../types';
import { BodyMap2D } from './BodyMap2D';

/** To'plam qaysi mushaklarni ishlatadi — tana xaritasida (old va orqa): asosiy mushaklar to'liq, yordamchilari xira yonadi */
export function SetMap({ exercises, height = 128, className = 'set-map' }: { exercises: Exercise[]; height?: number; className?: string }) {
  const { primary, secondary } = useMemo(() => {
    const p = new Set(exercises.flatMap((ex) => ex.primary));
    return { primary: [...p], secondary: [...new Set(exercises.flatMap((ex) => ex.secondary))].filter((m) => !p.has(m)) };
  }, [exercises]);
  return (
    <span className={className} aria-hidden="true">
      <BodyMap2D primary={primary} secondary={secondary} views={['front', 'back']} height={height} />
    </span>
  );
}
