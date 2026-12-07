// «Mushakka bosing» (Mashqlar C): tanadagi mushakni bosing — tepada guruh nomi, ostida guruh qismlari
// va shu mushakni eng kuchli ishlatadigan 2 ta mashq. Tanlov Library'da URL'da saqlanadi (?view=mushak&mm=pecMid).
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { EXERCISE_MAP } from '../data/exercises';
import { ILLUSTRATIONS } from '../data/illustrations';
import { bestExercises } from '../data/muscleGuide';
import type { M3 } from '../data/muscles3d';
import type { Exercise } from '../types';
import { BodyMap2D, pickerGroup } from './BodyMap2D';
import { ExerciseThumb } from './ExerciseThumb';
import { Icon } from './ui/Icon';
import '../styles/muscle-picker.css';

export const PICKER_START: M3 = 'pecMid';

/** shu mushakni eng kuchli ishlatadigan mashqlar: EMG (% MVIC) bo'yicha kamayish tartibida, faqat ilovada bor va rasmi borlari */
export function topForMuscle(m: M3, n = 2): Exercise[] {
  return bestExercises(m, Infinity)
    .filter((b) => ILLUSTRATIONS[b.id])
    .slice(0, n)
    .map((b) => EXERCISE_MAP[b.id]);
}

export function MusclePicker({ m, onPick, onList }: { m: M3; onPick: (m: M3) => void; onList: () => void }) {
  const sel = pickerGroup(m) ? m : PICKER_START;
  const g = pickerGroup(sel)!;
  const top = useMemo(() => topForMuscle(sel), [sel]);
  return (
    <div className="mp">
      <header className="mp-head">
        <div style={{ minWidth: 0 }}>
          <h2 className="display mp-title" aria-live="polite">
            {g.title}
          </h2>
          <span className="mp-sub">Mushakka bosing</span>
        </div>
        <button className="mp-list" onClick={onList}>
          Rasmlar
        </button>
      </header>
      <div className="mp-map">
        <BodyMap2D fluid onSelectMuscle={onPick} lit={[sel]} dim={g.rest} />
      </div>
      <div className="mp-parts" role="group" aria-label={`${g.title} qismlari`} style={{ gridTemplateColumns: `repeat(${g.parts.length}, minmax(0, 1fr))` }}>
        {g.parts.map(([k, t]) => (
          <button key={k} className={k === sel ? 'on' : undefined} aria-pressed={k === sel} onClick={() => onPick(k)}>
            {t}
          </button>
        ))}
      </div>
      <div className="mp-ex">
        {top.map((e) => (
          <Link key={e.id} to={`/exercise/${e.id}`} className="mp-row">
            <span className="mp-img">
              <ExerciseThumb ex={e} size={44} />
            </span>
            <b>{e.name}</b>
            <Icon name="right" size={20} />
          </Link>
        ))}
        {top.length === 0 && <p className="mp-none">Bu mushak uchun rasmli mashq hali yo‘q.</p>}
      </div>
    </div>
  );
}
