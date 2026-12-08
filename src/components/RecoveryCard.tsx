// Natija: tiklanish xaritasi — qaysi mushak tayyor, qaysi biri hali tiklanmoqda (muscleRecovery) va bitta jumla.
import { useMemo } from 'react';
import { BodyMap2D } from './BodyMap2D';
import { muscleRecovery } from '../engine/stats';
import { recoverySummary } from '../lib/recovery';
import type { WorkoutLog } from '../types';

export function RecoveryCard({ logs }: { logs: WorkoutLog[] }) {
  const rec = useMemo(() => muscleRecovery(logs), [logs]);
  const sum = useMemo(() => recoverySummary(rec), [rec]);
  return (
    <section className="nb-t w rc" aria-label={`Tiklanish: ${sum.title}. ${sum.text}`}>
      <div className="rc-row" aria-hidden="true">
        <span className="rc-map">
          <BodyMap2D recovery={rec} height={152} />
        </span>
        <span className="rc-txt">
          <span className="nb-k">Tiklanish</span>
          <span className="rc-title">{sum.title}</span>
          <span className="rc-text">{sum.text}</span>
        </span>
      </div>
      <ul className="rc-legend" aria-hidden="true">
        <li>
          <i className="rc-dot on" />
          Tayyor
        </li>
        <li>
          <i className="rc-dot mid" />
          Tiklanmoqda
        </li>
        <li>
          <i className="rc-dot" />
          Charchagan
        </li>
      </ul>
    </section>
  );
}
