// «Qachon yetaman?»: kuch maqsadi bashorati — haftasiga mashg'ulotlar soni tanlanadi, sana va oraliq o'zgaradi.
import { useMemo, useState } from 'react';
import { EXERCISE_MAP } from '../data/exercises';
import { liftForecast } from '../engine/body';
import { fmtDay, liftSlope, type GoalStatus } from '../engine/goals';
import { fmtKg } from '../engine/progression';
import { exerciseSeries } from '../engine/stats';
import { fmtDate } from '../lib/date';
import { useStore } from '../store/useStore';
import type { UserGoal } from '../types';
import { ProjectionChart } from './charts';
import { Segmented } from './ui/controls';
import { Icon } from './ui/Icon';
import { Sheet } from './ui/Sheet';

const DAY = 86_400_000;
const num = (x: number) => fmtKg(x).replace('.', ',');
const ts = (iso: string) => new Date(iso + 'T12:00:00').getTime();

export function LiftForecastSheet({ goal, status, onClose, onEdit }: { goal: UserGoal | null; status: GoalStatus | null; onClose: () => void; onEdit: () => void }) {
  return (
    <Sheet open={!!goal} onClose={onClose} label="Qachon yetaman?">
      {goal && status && <LiftForecastBody goal={goal} status={status} onEdit={onEdit} />}
    </Sheet>
  );
}

function LiftForecastBody({ goal, status, onEdit }: { goal: UserGoal; status: GoalStatus; onEdit: () => void }) {
  const logs = useStore((s) => s.logs);
  const perWeek = useStore((s) => s.profile?.daysPerWeek ?? 3);
  const opts = [...new Set([perWeek - 1, perWeek, perWeek + 1].map((f) => Math.min(6, Math.max(2, f))))];
  const [freq, setFreq] = useState(perWeek);
  const exId = goal.exerciseId ?? '';
  const cur = status.current;
  const slope = useMemo(() => (cur !== null ? liftSlope(exId, logs, cur) : null), [exId, logs, cur]);
  const f = cur !== null ? liftForecast({ current: cur, target: goal.target, slopePerDay: slope, freqNow: perWeek, freq }) : null;
  const past = useMemo(
    () =>
      exerciseSeries(exId, logs)
        .filter((p) => Date.now() - new Date(p.date).getTime() <= 56 * DAY)
        .map((p) => ({ t: new Date(p.date).getTime(), v: p.e1rm })),
    [exId, logs],
  );
  const done = cur !== null && cur >= goal.target;
  return (
    <div className="stack gap-12">
      <div>
        <h3 className="title">
          Qachon {EXERCISE_MAP[exId]?.name.toLowerCase() ?? 'maqsad'} {num(goal.target)} kg?
        </h3>
        <p className="small muted mt-4 num">
          Hozir: 1 marta ko‘tara olasiz ~{cur !== null ? num(Math.round(cur * 2) / 2) : '—'} kg · maqsad {num(goal.target)} kg
        </p>
      </div>
      {done ? (
        <div className="notice good">
          <Icon name="check" size={18} />
          <span>Maqsadga yetdingiz! Yangi maqsad qo‘ying — o‘sish davom etsin.</span>
        </div>
      ) : (
        <>
          <div className="field">
            <label>Haftasiga necha marta mashq qilasiz?</label>
            <Segmented label="Haftasiga mashg‘ulot" options={opts.map((o) => ({ value: o, label: `${o} marta` }))} value={freq} onChange={setFreq} />
          </div>
          {past.length >= 2 && (
            <ProjectionChart
              label="Eng og‘ir vazn (1 marta) va maqsadgacha bashorat"
              past={past}
              target={goal.target}
              targetLabel={`${num(goal.target)} kg — maqsad`}
              proj={f ? { t: ts(f.mid), v: goal.target } : undefined}
              band={f ? { early: ts(f.early), late: ts(f.late) } : undefined}
              unit="kg"
              height={160}
              fmtX={(t) => fmtDate(new Date(t)).replace(/-\D+$/, (m) => m.slice(0, 4))}
            />
          )}
          {f ? (
            <>
              <div className="nt-result">
                <span className="eyebrow accent">Taxminan</span>
                <b className="num">{fmtDay(f.mid)}</b>
                <span className="small muted">
                  {fmtDay(f.early)} – {fmtDay(f.late)} oralig‘ida{new Date(f.mid).getFullYear() !== new Date().getFullYear() ? ` · ${new Date(f.mid).getFullYear()}` : ''}
                </span>
              </div>
              <div className="nt-rows">
                <div>
                  Haftasiga o‘sish<b className="num">~{num(Math.round(f.rate * 7 * 10) / 10)} kg</b>
                </div>
                {freq !== perWeek && (
                  <div>
                    Dasturingizda hozir<b className="num">haftasiga {perWeek} marta</b>
                  </div>
                )}
              </div>
              <p className="tiny muted">Har 4–6 haftada bitta yengil hafta (yuk −10–20%) — o‘sish to‘xtab qolmaydi.</p>
            </>
          ) : (
            <div className="notice info">
              <Icon name="info" size={18} />
              <span>{status.tip ?? 'Bashorat uchun 2 hafta ichida shu mashqni kamida 3 marta bajaring.'}</span>
            </div>
          )}
        </>
      )}
      <button className="btn btn-secondary btn-block" onClick={onEdit}>
        <Icon name="edit" size={18} /> Maqsadni o‘zgartirish
      </button>
      <p className="tiny faint">Bashorat — so‘nggi 8 haftadagi o‘sish sur’ati bo‘yicha (haftasiga 2,5% dan oshmaydi). Boshlovchilarda sur’at vaqt o‘tib sekinlashadi — oraliq shuni hisobga oladi.</p>
    </div>
  );
}
