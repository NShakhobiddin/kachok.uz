// Vaqtli set (planka, devorga o'tirish, osilish): 3 soniya tayyorlanish, keyin orqaga sanash.
// Oxirgi 3 soniyada qisqa ovoz, tugaganda qo'ng'iroq va set o'zi belgilanadi. Vaqt soatdan hisoblanadi —
// telefon bir lahza sekinlashsa ham sanoq adashmaydi.
import { useEffect, useRef, useState } from 'react';
import { fmtClock } from '../lib/date';
import { fx } from '../lib/fx';
import { Icon } from './ui/Icon';

const PREP = 3;
type Phase = 'idle' | 'prep' | 'run';

export function HoldTimer({ seconds, label, onFinish, onStop }: { seconds: number; label: string; onFinish: () => void; onStop: (elapsed: number) => void }) {
  const [phase, setPhase] = useState<Phase>('idle');
  // 2 daqiqadan uzun (yugurish, velosiped) — daqiqa bilan; sekundlar qoldig'i bo'lsa — soat ko'rinishida
  const dur = seconds >= 120 ? (seconds % 60 ? `${fmtClock(seconds)} daqiqa` : `${seconds / 60} daqiqa`) : `${seconds} soniya`;
  const [now, setNow] = useState(0);
  const t0 = useRef(0);
  const beep = useRef(-1);
  const finish = useRef(onFinish);
  finish.current = onFinish;

  useEffect(() => {
    if (phase === 'idle') return;
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, [phase]);

  const el = phase === 'idle' ? 0 : Math.max(0, (now - t0.current) / 1000);
  const left = phase === 'prep' ? Math.ceil(PREP - el) : phase === 'run' ? Math.ceil(seconds - el) : seconds;

  useEffect(() => {
    if (phase === 'prep') {
      if (left <= 0) {
        t0.current = Date.now();
        beep.current = -1;
        setNow(t0.current);
        setPhase('run');
        fx('start');
      } else if (left !== beep.current) {
        beep.current = left;
        fx('countdown');
      }
    } else if (phase === 'run') {
      if (left <= 0) {
        setPhase('idle');
        fx('rest');
        finish.current();
      } else if (left <= 3 && left !== beep.current) {
        beep.current = left;
        fx('countdown');
      }
    }
  }, [now, phase, left]);

  if (phase === 'idle')
    return (
      <button
        className="btn btn-secondary btn-block"
        onClick={() => {
          t0.current = Date.now();
          beep.current = -1;
          setNow(t0.current);
          setPhase('prep');
        }}
        aria-label={`Taymerni boshlash: ${label}, ${dur}`}
      >
        <Icon name="timer" size={20} /> Taymer · {dur}
      </button>
    );

  const run = phase === 'run';
  return (
    <div className="card hold-timer" role="timer" aria-live="off" aria-label={run ? `${label}: ${left} soniya qoldi` : `Tayyorlaning: ${left}`}>
      <span className="eyebrow">{run ? label : 'Tayyorlaning'}</span>
      <b className="hold-n num" aria-hidden="true">
        {run ? fmtClock(left) : left}
      </b>
      {run && (
        <span className="hold-bar" aria-hidden="true">
          <i style={{ width: `${Math.min(100, (el / seconds) * 100)}%` }} />
        </span>
      )}
      <button
        className="btn btn-secondary btn-block"
        onClick={() => {
          setPhase('idle');
          // to'xtatilgan joygacha ushlab turilgan vaqt setga yoziladi (tayyorlanishda — hech narsa)
          if (run) onStop(Math.floor(el));
        }}
      >
        <Icon name={run ? 'pause' : 'x'} size={18} /> {run ? 'To‘xtatish' : 'Bekor qilish'}
      </button>
    </div>
  );
}
