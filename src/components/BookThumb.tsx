// Isinish va cho'zilish qatori rasmi: trenajyordagi isinishda — uchta trenajyor rasmi ustma-ust (yo'lakcha, zinapoya, ellips)
import { EXERCISE_MAP } from '../data/exercises';
import { CARDIO_WARM, CARDIO_WARM_IMGS } from '../lib/bookends';
import type { Exercise } from '../types';
import { ExerciseThumb } from './ExerciseThumb';

export function BookThumb({ ex, size }: { ex: Exercise; size: number }) {
  if (ex !== CARDIO_WARM) return <ExerciseThumb ex={ex} size={size} />;
  const k = size / 52;
  const s = Math.round(38 * k);
  const list = CARDIO_WARM_IMGS.map((id) => EXERCISE_MAP[id]).filter(Boolean);
  return (
    <span className="book-stack" style={{ width: Math.round(64 * k), height: size }} aria-hidden="true">
      {list.map((x, i) => (
        <span key={x.id} style={{ left: Math.round(i * 13 * k), top: Math.round(i * 7 * k) }}>
          <ExerciseThumb ex={x} size={s} />
        </span>
      ))}
    </span>
  );
}
