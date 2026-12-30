// Mashg'ulotning 1-qadami: kardio trenajyorda 5 daqiqa isinish. Katta soat, uchta trenajyor (qaysi bo'sh bo'lsa) va «Boshlash»;
// tugagach yoki o'tkazib yuborilsa — bitta qatorga yig'iladi (bosilsa — qayta ochiladi), 2-qadam «Asosiy mashqlar» ochiladi.
import { useCallback, useState } from 'react';
import { EXERCISE_MAP } from '../data/exercises';
import { fmtClock } from '../lib/date';
import { fx } from '../lib/fx';
import { CARDIO_WARM, holdSec } from '../lib/bookends';
import type { Exercise } from '../types';
import { ExerciseThumb } from './ExerciseThumb';
import { Icon } from './ui/Icon';
import '../styles/cardio-step.css';

const MACHINES = [
  ['incline-treadmill-walk', 'Yo‘lakcha'],
  ['stair-climber', 'Zinapoya'],
  ['elliptical-trainer', 'Ellips'],
] as const;

export interface CardioState {
  /** tanlangan trenajyor (keyingi mashg'ulotda ham shu turadi) */
  m: string;
  /** taymer tugaydigan vaqt (ms); null — yurmayapti. Ilova yopilib ochilsa ham davom etadi */
  end: number | null;
  /** true — o'tkazib yuborilgan, false — qayta ochilgan; yo'q — hali tegilmagan */
  skip?: boolean;
  /** bajarilgan vaqt, soniya */
  sec?: number;
}

const KEY = 'kachok-wo-cardio';
/** 1-qadam holati — shu mashg'ulot uchun (ilova yopilib ochilsa ham saqlanadi) */
export function useCardio(id: string) {
  const read = (): CardioState => {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) ?? 'null') as (Partial<CardioState> & { id?: string }) | null;
      const m = MACHINES.some(([x]) => x === v?.m) ? v!.m! : MACHINES[0][0];
      if (!v || v.id !== id) return { m, end: null };
      return { m, end: typeof v.end === 'number' ? v.end : null, ...(typeof v.skip === 'boolean' ? { skip: v.skip } : {}), ...(typeof v.sec === 'number' ? { sec: v.sec } : {}) };
    } catch {
      return { m: MACHINES[0][0], end: null };
    }
  };
  const [s, setS] = useState<CardioState>(read);
  const [forId, setForId] = useState(id);
  if (forId !== id) {
    setForId(id);
    setS(read());
  }
  const patch = useCallback(
    (p: Partial<CardioState>) =>
      setS((x) => {
        const next = { ...x, ...p };
        try {
          localStorage.setItem(KEY, JSON.stringify({ id, ...next }));
        } catch {
          /* xotira to'la yoki yopiq — holat faqat shu ochilishda turadi */
        }
        return next;
      }),
    [id],
  );
  return [s, patch] as const;
}

/** qadam sarlavhasi: raqam yoki ✓, nomi, o'ngda qisqa yozuv; onOpen bo'lsa — butun qator tugma (yig'ilgan qadamni qayta ochish) */
export function StepHead({ n, name, note, state, onOpen, openLabel }: { n: number; name: string; note: string; state: 'on' | 'off' | 'ok'; onOpen?: () => void; openLabel?: string }) {
  const body = (
    <>
      <i aria-hidden="true">{state === 'ok' ? <Icon name="check" size={16} /> : n}</i>
      <span>{name}</span>
      <em className="num">{note}</em>
    </>
  );
  return onOpen ? (
    <h3 className={`wo5-step ${state}`}>
      <button type="button" onClick={onOpen} aria-label={openLabel}>
        {body}
      </button>
    </h3>
  ) : (
    <h3 className={`wo5-step ${state}`}>{body}</h3>
  );
}

export function CardioStep({ ex, state, now, onChange, onFinish, onTech }: { ex: Exercise; state: CardioState; now: number; onChange: (p: Partial<CardioState>) => void; onFinish: (sec: number) => void; onTech: (ex: Exercise) => void }) {
  const total = holdSec(ex);
  const pick = ex === CARDIO_WARM;
  const run = state.end !== null;
  const left = run ? Math.min(total, Math.max(0, Math.ceil((state.end! - now) / 1000))) : total;
  const machine = MACHINES.find(([id]) => id === state.m) ?? MACHINES[0];
  return (
    <section className="wo4-sec wo5" data-sec="warm" aria-label={`1-qadam: ${ex.name}, isinish`}>
      <StepHead n={1} name={ex.name} note="isinish" state="on" />
      <div className="wo5-card">
        <div className="wo5-top">
          <b className="num" role="timer" aria-live="off" aria-label={run ? `${left} soniya qoldi` : `${total / 60} daqiqa`}>
            {fmtClock(left)}
          </b>
          <p>{run ? 'Bemalol gaplasha oladigan tezlikda. Ekran o‘chsa ham vaqt ketaveradi' : pick ? 'Sekin tezlikda. Qaysi trenajyor bo‘sh bo‘lsa, shunisini tanlang' : 'Qiyalik 0, eng past tezlikdan boshlang'}</p>
        </div>
        {run && (
          <span className="wo5-bar" aria-hidden="true">
            <i style={{ transform: `scaleX(${1 - left / total})` }} />
          </span>
        )}
        {pick && (
          <div className="wo5-m3" role="radiogroup" aria-label="Qaysi trenajyor">
            {MACHINES.map(([id, name]) => (
              <button key={id} type="button" role="radio" aria-checked={id === machine[0]} className={id === machine[0] ? 'on' : ''} onClick={() => (fx('select'), onChange({ m: id }))}>
                {EXERCISE_MAP[id] && <ExerciseThumb ex={EXERCISE_MAP[id]} size={76} />}
                {name}
              </button>
            ))}
          </div>
        )}
        {run ? (
          <button type="button" className="btn btn-secondary btn-block btn-xl" onClick={() => onFinish(total - left)}>
            <Icon name="check" size={22} /> Tugatdim
          </button>
        ) : (
          <button type="button" className="btn btn-primary btn-block btn-xl" onClick={() => (fx('start'), onChange({ end: Date.now() + total * 1000, sec: undefined }))}>
            <Icon name="play" size={20} /> Boshlash
          </button>
        )}
        <div className="wo5-lk">
          {run ? (
            <>
              <button type="button" onClick={() => onTech(pick ? (EXERCISE_MAP[machine[0]] ?? ex) : ex)} aria-label={`${pick ? machine[1] : ex.name}: qanday bajariladi`}>
                Texnika
              </button>
              <button type="button" onClick={() => onChange({ end: null })}>
                To‘xtatish
              </button>
            </>
          ) : (
            <button type="button" onClick={() => (fx('tap'), onChange({ skip: true, end: null }))}>
              O‘tkazib yuborish
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
