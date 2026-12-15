// Natija → Kuch: mashq tanlanadi — taxminiy 1RM grafigi, kuch darajasi (me'yor bilan), keyingi rekord;
// 1RM hisoblagich (takror → yuk jadvali) va disk hisoblagich (shtanganing har tomoniga qaysi disklar).
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { EXERCISE_MAP } from '../data/exercises';
import { bestSet, loadForReps, nextRecord } from '../engine/body';
import { liftCurrent } from '../engine/goals';
import { e1rm, fmtKg, platesPerSide } from '../engine/progression';
import { LEVELS, liftByExercise, strengthProfile } from '../engine/standards';
import { exerciseSeries } from '../engine/stats';
import { fmtDate } from '../lib/date';
import { useStore } from '../store/useStore';
import { PlateStack } from './Barbell';
import { LineChart } from './charts';
import { LevelBar } from './StrengthLevels';
import { Segmented, Stepper } from './ui/controls';
import { Icon } from './ui/Icon';
import { Sheet } from './ui/Sheet';

const DAY = 86_400_000;
const num = (x: number) => fmtKg(x).replace('.', ',');

export function StrengthLab({ exIds }: { exIds: string[] }) {
  const logs = useStore((s) => s.logs);
  const profile = useStore((s) => s.profile)!;
  const barKg = useStore((s) => s.settings.barKg);
  const [sel, setSel] = useState<string | null>(null);
  const exId = sel && exIds.includes(sel) ? sel : (exIds[0] ?? null);
  const [tool, setTool] = useState<'rm' | 'plates' | null>(null);
  const series = useMemo(() => (exId ? exerciseSeries(exId, logs) : []), [exId, logs]);
  const best = useMemo(() => (exId ? bestSet(exId, logs) : null), [exId, logs]);
  const next = useMemo(() => (exId ? nextRecord(exId, logs, barKg) : null), [exId, logs, barKg]);
  const lift = exId ? liftByExercise(exId) : undefined;
  const level = useMemo(() => (lift ? strengthProfile(logs, profile.sex, profile.weightKg).find((r) => r.id === lift.id)?.data : undefined), [lift, logs, profile.sex, profile.weightKg]);
  const cur = exId ? liftCurrent(exId, logs) : null;
  const recent = series.filter((p) => Date.now() - new Date(p.date).getTime() <= 56 * DAY);
  const first = recent[0];
  const weeks = first ? Math.max(1, Math.round((Date.now() - new Date(first.date).getTime()) / (7 * DAY))) : 0;
  const delta = cur !== null && first && recent.length > 1 ? cur - first.e1rm : null;
  const barbell = exId ? EXERCISE_MAP[exId]?.loadType === 'barbell' : false;

  return (
    <div className="stack gap-12">
      {exIds.length > 1 && (
        <div className="hscroll" role="radiogroup" aria-label="Mashq">
          {exIds.slice(0, 12).map((id) => (
            <button key={id} role="radio" aria-checked={id === exId} className={`chip ${id === exId ? 'on' : ''}`} onClick={() => setSel(id)}>
              {EXERCISE_MAP[id].name}
            </button>
          ))}
        </div>
      )}

      {exId ? (
        <div className="card stack gap-10">
          <div className="row between" style={{ alignItems: 'flex-start' }}>
            <div className="stack" style={{ gap: 2 }}>
              <span className="eyebrow">Kuchingiz · 1 martalik maksimum</span>
              <span className="poster num" style={{ fontSize: 'var(--fs-3xl)' }}>
                {cur !== null ? num(Math.round(cur * 2) / 2) : '—'}
                <small className="nt-unit"> kg</small>
              </span>
            </div>
            <div className="stack tiny" style={{ alignItems: 'flex-end', gap: 4, textAlign: 'right' }}>
              {delta !== null && Math.abs(delta) >= 0.5 && (
                <span className="muted num">
                  <b style={{ color: delta > 0 ? 'var(--accent)' : 'var(--yellow)' }}>
                    {delta > 0 ? '+' : '−'}
                    {num(Math.round(Math.abs(delta) * 2) / 2)} kg
                  </b>{' '}
                  · {weeks} hafta
                </span>
              )}
              {best && (
                <span className="muted num">
                  eng yaxshi set: {num(best.kg)} kg × {best.reps}
                </span>
              )}
            </div>
          </div>
          {series.length > 1 ? (
            <LineChart label={`${EXERCISE_MAP[exId].name}: taxminiy 1RM`} series={series.map((s) => ({ t: new Date(s.date).getTime(), v: s.e1rm }))} unit="kg" height={150} fmtX={(x) => fmtDate(new Date(x))} />
          ) : (
            <p className="small muted">Grafik uchun shu mashqni kamida 2 marta bajaring.</p>
          )}
          {level && (
            <Link to={`/exercise/${exId}`} className="stack gap-6 nt-level" style={{ color: 'inherit' }}>
              <div className="row between small">
                <b>Daraja: {level.level ? LEVELS[level.level - 1].name : 'Boshlovchidan past'}</b>
                <span className="muted">~{level.percentile}% dan kuchli</span>
              </div>
              <LevelBar score={level.score} />
              {level.next && (
                <span className="tiny muted num">
                  Keyingi daraja — {level.next.name}: +{num(Math.ceil(level.next.need * 2) / 2)} {lift?.id === 'pullup' ? 'takror' : 'kg'}
                </span>
              )}
            </Link>
          )}
          {next && (
            <div className="notice info">
              <Icon name="target" size={18} />
              <span>
                <b>Yangi rekord uchun:</b>{' '}
                {[next.weight && `${num(next.weight.kg)} kg × ${next.weight.reps}`, next.reps && `${num(next.reps.kg)} kg × ${next.reps.reps}`].filter(Boolean).join(' yoki ')}
              </span>
            </div>
          )}
        </div>
      ) : (
        <div className="card small muted">Yukli mashqlar (shtanga, gantel, trenajyor) bajarilgach, bu yerda eng og‘ir vazningiz (1 marta) grafigi, kuch darajangiz va keyingi rekord chiqadi.</div>
      )}

      <div className="row gap-8">
        <button className="btn btn-secondary grow" onClick={() => setTool('rm')}>
          <Icon name="bolt" size={18} /> 1 martalik vazn
        </button>
        <button className="btn btn-secondary grow" onClick={() => setTool('plates')}>
          <Icon name="plate" size={18} /> Disklar
        </button>
      </div>

      <OneRmSheet open={tool === 'rm'} onClose={() => setTool(null)} kg={best?.kg ?? 40} reps={best?.reps ?? 8} />
      <PlateSheet open={tool === 'plates'} onClose={() => setTool(null)} kg={(barbell && (next?.weight?.kg ?? best?.kg)) || 60} />
    </div>
  );
}

const REP_ROWS = [
  { name: 'Kuch', reps: 3 },
  { name: 'Massa', reps: 8 },
  { name: 'Chidamlilik', reps: 12 },
];

/** 1RM hisoblagich: yuk × takror → taxminiy 1RM (Epley), takror → yuk jadvali va shtangaga taqish */
export function OneRmSheet({ open, onClose, kg, reps }: { open: boolean; onClose: () => void; kg: number; reps: number }) {
  return (
    <Sheet open={open} onClose={onClose} label="1 martalik vazn hisoblagichi">
      {open && <OneRmForm kg0={kg} reps0={reps} />}
    </Sheet>
  );
}

function OneRmForm({ kg0, reps0 }: { kg0: number; reps0: number }) {
  const barKg = useStore((s) => s.settings.barKg) || 20;
  const [kg, setKg] = useState(kg0);
  const [reps, setReps] = useState(Math.min(15, Math.max(1, reps0)));
  const rm = e1rm(kg, reps);
  const pp = kg >= barKg ? platesPerSide(kg, barKg) : null;
  return (
    <div className="stack gap-12">
      <div>
        <h3 className="title">1 martada qancha ko‘tarasiz?</h3>
        <p className="small muted mt-4">Ko‘targan yuk va takrorni kiriting — bir martalik maksimumni topamiz.</p>
      </div>
      <div className="stack gap-10">
        <div className="field">
          <label>Yuk</label>
          <Stepper value={kg} onChange={setKg} step={2.5} min={2.5} max={400} unit="kg" label="Yuk" />
        </div>
        <div className="field">
          <label>Takror</label>
          <Stepper value={reps} onChange={setReps} step={1} min={1} max={15} unit="ta" label="Takror" />
        </div>
      </div>
      <div className="nt-result">
        <span className="eyebrow accent">1 marta — taxminan</span>
        <b className="num">{num(Math.round(rm * 2) / 2)} kg</b>
        {reps > 10 && <span className="tiny muted">10 dan ko‘p takrorda aniqlik pasayadi</span>}
      </div>
      <div className="nt-pct">
        {REP_ROWS.map((r) => (
          <div key={r.reps}>
            <span>
              {r.name} · {r.reps} takror
            </span>
            <b className="num">{num(loadForReps(rm, r.reps))} kg</b>
            <span>{Math.round(100 / (1 + r.reps / 30))}%</span>
          </div>
        ))}
      </div>
      {pp && (
        <div className="card tight stack gap-6" style={{ alignItems: 'center' }}>
          <span className="small muted">
            {num(kg)} kg — grif {barKg} kg, har tomonga:
          </span>
          <PlateStack plates={pp.plates} height={64} />
          <span className="small strong num">{pp.plates.length ? pp.plates.map(num).join(' + ') + ' kg' : 'faqat grif'}</span>
        </div>
      )}
      <p className="tiny faint">Epley formulasi: 1 martalik vazn = yuk × (1 + marta ÷ 30). Haqiqiy maksimumni sinash — faqat sug‘urtachi bilan.</p>
    </div>
  );
}

/** Disk hisoblagich: umumiy yuk va grif → har tomonga disklar */
export function PlateSheet({ open, onClose, kg }: { open: boolean; onClose: () => void; kg: number }) {
  return (
    <Sheet open={open} onClose={onClose} label="Disk hisoblagich">
      {open && <PlateForm kg0={kg} />}
    </Sheet>
  );
}

function PlateForm({ kg0 }: { kg0: number }) {
  const storeBar = useStore((s) => s.settings.barKg) || 20;
  const [bar, setBar] = useState([20, 15, 10].includes(storeBar) ? storeBar : 20);
  const [kg, setKg] = useState(Math.max(kg0, bar));
  const total = Math.max(kg, bar);
  const pp = platesPerSide(total, bar);
  const counts = pp.plates.reduce<Record<string, number>>((a, p) => ((a[p] = (a[p] ?? 0) + 1), a), {});
  return (
    <div className="stack gap-12">
      <div>
        <h3 className="title">Disk hisoblagich</h3>
        <p className="small muted mt-4">Shtangaga qaysi disklarni taqish kerak — har tomonga.</p>
      </div>
      <div className="field">
        <label>Umumiy yuk</label>
        <Stepper value={kg} onChange={setKg} step={2.5} min={bar} max={400} unit="kg" label="Umumiy yuk" />
      </div>
      <div className="field">
        <label>Grif</label>
        <Segmented label="Grif" options={[20, 15, 10].map((b) => ({ value: b, label: `${b} kg` }))} value={bar} onChange={setBar} />
      </div>
      <div className="card tight stack gap-8" style={{ alignItems: 'center' }}>
        <PlateStack plates={pp.plates} height={84} />
        {pp.plates.length ? (
          <div className="row wrap gap-6" style={{ justifyContent: 'center' }}>
            {Object.entries(counts)
              .sort((a, b) => Number(b[0]) - Number(a[0]))
              .map(([p, c]) => (
                <span key={p} className="chip sm num">
                  {c > 1 ? `${c} × ` : ''}
                  {num(Number(p))} kg
                </span>
              ))}
          </div>
        ) : (
          <span className="small muted">Faqat grif — disk kerak emas</span>
        )}
        {pp.rest > 0 && <span className="tiny" style={{ color: 'var(--yellow)' }}>Aniq yig‘ilmaydi: eng yaqini {num(total - pp.rest)} kg</span>}
      </div>
      <p className="tiny faint">Disklar: 25 · 20 · 15 · 10 · 5 · 2,5 · 1,25 kg. Qulf (zamok)ni unutmang.</p>
    </div>
  );
}
