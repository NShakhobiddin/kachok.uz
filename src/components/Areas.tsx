// Mashqlar → 8 ta plitka (6 tana qismi + Kardio, Cho'zilish) va «Zalda / Uyda» tanlovi. Qism sahifasi — pages/AreaPage.tsx.
import { Link, useSearchParams } from 'react-router-dom';
import { AREA_TITLE, areaCover, type AreaId } from '../data/bodyCats';
import type { Body2D } from '../data/bodymap2d';
import { EXERCISES } from '../data/exercises';
import { isHomeExercise } from '../data/routines';
import type { Place } from '../engine/bodyGroups';
import { hasGym } from '../lib/sets';
import { useStore } from '../store/useStore';
import { Icon, type IconName } from './ui/Icon';
import '../styles/body-groups.css';

const PLACES: { value: Place; label: string; icon: IconName }[] = [
  { value: 'gym', label: 'Zalda', icon: 'dumbbell' },
  { value: 'home', label: 'Uyda', icon: 'home' },
];

let totals: Record<Place, number> | null = null;
/** zalda — hamma mashq, uyda — uy jihozlari bilan bajariladiganlari */
export function placeTotals(): Record<Place, number> {
  totals ??= { gym: EXERCISES.length, home: EXERCISES.filter(isHomeExercise).length };
  return totals;
}

/** joy URL'da (?at=): mashqqa kirib «orqaga» qaytilganda saqlanadi; berilmasa — profil jihozlariga qarab (zal jihozi yo'q — uyda) */
export function usePlace(): [Place, (p: Place) => void] {
  const [params, setParams] = useSearchParams();
  const profile = useStore((s) => s.profile);
  const raw = params.get('at');
  const at: Place = raw === 'gym' || raw === 'home' ? raw : profile && !hasGym(profile) ? 'home' : 'gym';
  const set = (p: Place) =>
    setParams(
      (prev) => {
        const n = new URLSearchParams(prev);
        n.set('at', p);
        // ro'yxat uzunligi (n) va «Sizga mos»dagi tanlov (h) — joy almashganda boshidan
        n.delete('n');
        n.delete('h');
        return n;
      },
      { replace: true },
    );
  return [at, set];
}

/** compact — bir qatorli (48 px): To‘plamlar bosh oynasi bitta ekranga sig‘ishi uchun */
export function PlacePick({ value, onChange, counts, compact }: { value: Place; onChange: (p: Place) => void; counts: Record<Place, number>; compact?: boolean }) {
  return (
    <div className={`area-place${compact ? ' sm' : ''}`} role="radiogroup" aria-label="Qayerda shug‘ullanasiz">
      {PLACES.map((p) => (
        <button key={p.value} type="button" role="radio" aria-checked={value === p.value} className={value === p.value ? 'on' : ''} onClick={() => onChange(p.value)}>
          <Icon name={p.icon} size={compact ? 20 : 24} />
          <span>
            <b>{p.label}</b>
            <span className="num">{counts[p.value]} ta</span>
          </span>
        </button>
      ))}
    </div>
  );
}

export const coverSrc = (id: AreaId, body: Body2D) => `${import.meta.env.BASE_URL}${areaCover(id, body)}`;

export function AreaTile({ id, n, at, body }: { id: AreaId; n: number; at: Place; body: Body2D }) {
  return (
    <Link to={`/area/${id}?at=${at}`} className="area-tile">
      <span className="area-cv" aria-hidden="true">
        <img src={coverSrc(id, body)} alt="" decoding="async" />
      </span>
      <span className="area-tt">
        <b>{AREA_TITLE[id]}</b>
        <span className="num">{n} ta</span>
      </span>
    </Link>
  );
}
