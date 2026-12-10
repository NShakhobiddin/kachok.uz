// Katta tana xaritasi (2D): haftalik yuklama bo'yicha mushaklar yonadi; bosilsa — mushak tanlanadi.
import { useMemo } from 'react';
import type { M3 } from '../data/muscles3d';
import type { BodyLoad } from '../engine/bodyLoad';
import { BodyMap2D, litFromLoad } from './BodyMap2D';

export function BodyHero({
  load,
  view = 'front',
  label,
  selected,
  onSelect,
  height = 230,
}: {
  load: BodyLoad[];
  view?: 'front' | 'side' | 'back';
  label: string;
  selected?: M3 | null;
  onSelect?: (k: M3 | null) => void;
  height?: number;
}) {
  const map = useMemo(() => litFromLoad(load), [load]);
  // tanlangan mushak to'liq yonadi, qolgan ishlaganlari — xira
  const lit = selected ? [selected] : map.lit;
  const dim = selected ? [...map.lit, ...map.dim].filter((k) => k !== selected) : map.dim;
  return (
    <div className="body-hero" role={onSelect ? 'group' : 'img'} aria-label={label}>
      <div className="body-flat" style={onSelect ? { pointerEvents: 'auto' } : undefined}>
        <BodyMap2D lit={lit} dim={dim} views={[view === 'back' ? 'back' : 'front']} height={height} onSelectMuscle={onSelect ? (k) => onSelect(k === selected ? null : k) : undefined} />
      </div>
    </div>
  );
}
