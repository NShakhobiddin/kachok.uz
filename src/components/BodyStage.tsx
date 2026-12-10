// Tana xaritasi sahnasi (2D, old yoki orqa): mushaklar yonadi, bosilsa — tanlanadi. Yengil va tez.
import type { M3 } from '../data/muscles3d';
import { M3_INFO } from '../data/muscles3d';
import { BodyMap2D } from './BodyMap2D';

export type BodyView = 'front' | 'back';
/** mushak qaysi tomondan yaxshi ko'rinadi (yon tomondagilar — old) */
export const viewOf = (k: M3): BodyView => (M3_INFO[k].view === 'back' ? 'back' : 'front');

export function BodyStage({
  lit,
  dim,
  view,
  onView,
  onSelect,
  label,
  hint,
  height = 340,
  className,
}: {
  lit: M3[];
  dim?: M3[];
  view: BodyView;
  onView?: (v: BodyView) => void;
  onSelect?: (k: M3) => void;
  label: string;
  hint?: string;
  height?: number;
  className?: string;
}) {
  return (
    <div className={`body-stage${className ? ` ${className}` : ''}`}>
      <div className="body-stage-map" role={onSelect ? 'group' : 'img'} aria-label={label}>
        <BodyMap2D lit={lit} dim={dim} views={[view]} height={height} onSelectMuscle={onSelect} />
      </div>
      {hint && (
        <div className="m3d-top">
          <span className="tag stage-tag">{hint}</span>
        </div>
      )}
      {onView && (
        <div className="m3d-controls">
          <div className="segmented m3d-seg" role="radiogroup" aria-label="Ko‘rinish">
            {(['front', 'back'] as const).map((v) => (
              <button key={v} role="radio" aria-checked={view === v} className={view === v ? 'on' : ''} onClick={() => onView(v)}>
                {v === 'front' ? 'Old' : 'Orqa'}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
