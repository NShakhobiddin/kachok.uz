import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PlateBadge } from '../components/Barbell';
import { ColumnChart, TargetBars } from '../components/charts';
import { BodyHero } from '../components/BodyHero';
import { BodyStats } from '../components/BodyStats';
import { BodyTab, WeightPlanSheet } from '../components/BodyBasics';
import { LiftForecastSheet } from '../components/GoalForecast';
import { StrengthLab } from '../components/StrengthLab';
import { StrengthLevels } from '../components/StrengthLevels';
import { TrainingHeatmap } from '../components/TrainingHeatmap';
import { Icon } from '../components/ui/Icon';
import { Note } from '../components/ui/Fold';
import { GoalsSection, type GoalDetail } from '../components/Goals';
import { PageBack } from '../components/PageBack';
import { LogEditor } from '../components/LogEditor';
import { Sheet } from '../components/ui/Sheet';
import { GROUPS, GROUP_ORDER, VOLUME_LANDMARKS, mrvAt } from '../data/catalog';
import { EXERCISE_MAP } from '../data/exercises';
import { LESSONS } from '../data/lessons';
import { M3_INFO, type M3 } from '../data/muscles3d';
import { weekLoad } from '../engine/bodyLoad';
import { ACHIEVEMENTS } from '../data/motivation';
import { bmi, progressHeadline } from '../engine/body';
import { latestBodyFat } from '../engine/bodycomp';
import { weightCurrent } from '../engine/goals';
import { groupFrequency } from '../engine/program';
import { fmtKg } from '../engine/progression';
import { allPRs, finished, lastWeeks, logSets, logVolume, totals, volumeComparison, weekStreak, weeklyInsights } from '../engine/stats';
import { fmtDate, fmtDuration, startOfWeek } from '../lib/date';
import { useArmed } from '../lib/hooks';
import { useStore } from '../store/useStore';
import type { WorkoutLog } from '../types';

const shortDate = (d: Date | string) => {
  const x = new Date(d);
  return `${x.getDate()}.${String(x.getMonth() + 1).padStart(2, '0')}`;
};
const num = (x: number) => fmtKg(x).replace('.', ',');

const PLATE_VAR: Record<string, string> = { red: 'var(--plate-red)', blue: 'var(--plate-blue)', yellow: 'var(--plate-yellow)', green: 'var(--plate-green)', white: 'var(--plate-white)' };

type Tab = 'umumiy' | 'kuch' | 'tana' | 'tarix';
const TABS: { id: Tab; name: string }[] = [
  { id: 'umumiy', name: 'Umumiy' },
  { id: 'kuch', name: 'Kuch' },
  { id: 'tana', name: 'Tana' },
  { id: 'tarix', name: 'Tarix' },
];
const isTab = (t: string | null): t is Tab => TABS.some((x) => x.id === t);

export default function Progress() {
  const logs = useStore((s) => s.logs);
  const profile = useStore((s) => s.profile)!;
  const lessonsDone = useStore((s) => s.lessonsDone);
  const [params, setParams] = useSearchParams();
  const fromUrl = params.get('tab');
  // maqsad havolalari (?goal=new, #goals) — «Umumiy»da
  const tab: Tab = isTab(fromUrl) ? fromUrl : 'umumiy';
  const setTab = (t: Tab) => {
    if (t === tab) return;
    setParams((p) => {
      const n = new URLSearchParams(p);
      n.set('tab', t);
      n.delete('goal');
      return n;
    });
  };
  const prevTab = useRef(tab);
  useEffect(() => {
    if (prevTab.current === tab) return;
    prevTab.current = tab;
    window.scrollTo({ top: 0 });
  }, [tab]);

  const t = useMemo(() => totals(logs), [logs]);
  const prs = useMemo(() => allPRs(logs), [logs]);
  const streak = useMemo(() => weekStreak(logs, profile.daysPerWeek), [logs, profile.daysPerWeek]);
  const exIds = useMemo(() => {
    const count = new Map<string, number>();
    finished(logs).forEach((l) => l.exercises.forEach((e) => count.set(e.exerciseId, (count.get(e.exerciseId) ?? 0) + 1)));
    return [...count.entries()]
      .filter(([id]) => EXERCISE_MAP[id] && EXERCISE_MAP[id].loadType !== 'bodyweight' && EXERCISE_MAP[id].loadType !== 'band' && !EXERCISE_MAP[id].assisted)
      .sort((a, b) => b[1] - a[1])
      .map(([id]) => id);
  }, [logs]);
  const ctx = { logs, totalWorkouts: t.workouts, totalVolume: t.volume, totalMinutes: t.minutes, prCount: prs.length, streak, lessonsDone: lessonsDone.length, lessonsTotal: LESSONS.length };

  return (
    <div className="page">
      <PageBack />
      <div className="page-head row between">
        <h1 className="display">Natija</h1>
        {t.workouts > 0 && (
          <Link to="/report" className="btn btn-secondary btn-sm">
            <Icon name="calendar" size={16} /> Hisobot
          </Link>
        )}
      </div>

      <div className="ix-tabs" role="tablist" aria-label="Bo‘lim">
        {TABS.map((x) => (
          <button key={x.id} role="tab" aria-selected={tab === x.id} className={tab === x.id ? 'on' : ''} onClick={() => setTab(x.id)}>
            {x.name}
          </button>
        ))}
      </div>

      {tab === 'umumiy' && <Overview prs={prs.length} prsWeek={prs.filter((p) => p.date >= startOfWeek().toISOString()).length} streak={streak} ctx={ctx} onTab={setTab} />}

      {tab === 'kuch' && <StrengthTab exIds={exIds} prs={prs} />}

      {tab === 'tana' && (
        <div className="stack gap-12">
          <BodyTab />
          <BodyStats />
        </div>
      )}

      {tab === 'tarix' && <HistoryTab ctx={ctx} />}
    </div>
  );
}

/** «Umumiy»: bitta javob (nima o'zgardi), maqsadlar bashorat bilan, 4 raqam, maslahatlar va tana qisqachasi */
function Overview({ prs, prsWeek, streak, ctx, onTab }: { prs: number; prsWeek: number; streak: number; ctx: Parameters<(typeof ACHIEVEMENTS)[number]['test']>[0]; onTab: (t: Tab) => void }) {
  const logs = useStore((s) => s.logs);
  const body = useStore((s) => s.body);
  const profile = useStore((s) => s.profile)!;
  const h = useMemo(() => progressHeadline(logs, body), [logs, body]);
  const insights = useMemo(() => weeklyInsights(logs, profile), [logs, profile]);
  const t = useMemo(() => totals(logs), [logs]);
  const got = ACHIEVEMENTS.filter((a) => a.test(ctx)).length;
  const w = weightCurrent(body, profile) ?? profile.weightKg;
  const bf = useMemo(() => latestBodyFat(body, profile.sex, profile.heightCm), [body, profile.sex, profile.heightCm]);

  const goalDetail = (d: GoalDetail) => (
    <>
      <LiftForecastSheet goal={d.goal?.kind === 'lift' ? d.goal : null} status={d.status} onClose={d.onClose} onEdit={d.onEdit} />
      <WeightPlanSheet open={d.goal?.kind === 'weight'} onClose={d.onClose} initialTarget={d.goal?.target} />
    </>
  );

  return (
    <div className="stack">
      {h ? (
        <div className="card nt-answer">
          <div className="grow" style={{ minWidth: 0 }}>
            <span className="eyebrow">{h.weeks} hafta natijasi</span>
            {h.lift ? (
              <div className="nt-a">
                {EXERCISE_MAP[h.lift.exerciseId]?.name}{' '}
                <em className="num">
                  {h.lift.to !== h.lift.from ? `${num(h.lift.from)} → ${num(h.lift.to)} kg` : `${num(h.lift.to)} kg`}
                </em>
              </div>
            ) : (
              <div className="nt-a">
                <em className="num">{h.workouts}</em> ta mashg‘ulot
              </div>
            )}
            <span className="small muted num">
              {[h.weight && `Vazn ${num(h.weight.from)} → ${num(h.weight.to)} kg`, h.lift && `${h.workouts} ta mashg‘ulot`].filter(Boolean).join(' · ') || `${fmtDuration(t.minutes)} mashg‘ulot`}
            </span>
          </div>
          {h.lift && h.lift.spark.length >= 2 && <Spark values={h.lift.spark} />}
        </div>
      ) : (
        <div className="card glow week-body stack gap-12">
          <div className="week-body-3d">
            <BodyHero load={[]} label="Anatomik model: hali mashg‘ulot yo‘q" />
          </div>
          <p className="title" style={{ color: 'var(--text)' }}>
            Birinchi mashg‘ulotdan keyin ishlagan mushaklaringiz shu yerda yonadi
          </p>
          <p className="small muted">Kuch o‘sishi, rekordlar, maqsadgacha bashorat va haftalik tahlil.</p>
          <Link to="/" className="btn btn-primary btn-block">
            Bugungi mashqqa o‘tish
          </Link>
        </div>
      )}

      <GoalsSection detail={goalDetail} />

      {t.workouts > 0 && (
        <section className="section">
          <div className="section-head">
            <h2>Raqamlarda</h2>
          </div>
          <div className="grid-2">
            <MiniTile icon="flame" value={`${streak} hafta`} sub="ketma-ket" />
            <MiniTile icon="clock" value={t.minutes >= 60 ? `${num(Math.round(t.minutes / 6) / 10)} soat` : `${t.minutes} daq`} sub="jami vaqt" />
            <MiniTile icon="trophy" value={`${prs} rekord`} sub={prsWeek ? `${prsWeek} tasi shu hafta` : 'shaxsiy'} onClick={() => onTab('kuch')} />
            <MiniTile icon="target" value={`${got} / ${ACHIEVEMENTS.length}`} sub="yutuq" onClick={() => onTab('tarix')} />
          </div>
        </section>
      )}

      {t.workouts > 0 && insights.length > 0 && (
        <section className="section">
          <div className="section-head">
            <h2>Maslahatlar</h2>
            <span className="small muted">shu hafta</span>
          </div>
          <div className="stack gap-8">
            {insights.map((ins, i) => (
              <div key={i} className={`notice ${ins.tone === 'good' ? 'good' : ins.tone === 'warn' ? 'warn' : 'info'}`}>
                <Icon name={ins.tone === 'good' ? 'check' : ins.tone === 'warn' ? 'alert' : 'info'} size={18} />
                <span>
                  <b>{ins.title}.</b> {ins.text}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      <button className="card row gap-12 mt-16 nt-link" onClick={() => onTab('tana')}>
        <Icon name="scale" size={20} style={{ color: 'var(--accent)', flex: 'none' }} />
        <span className="grow stack" style={{ gap: 2, minWidth: 0 }}>
          <b className="small num">
            Tana: BMI {num(bmi(w, profile.heightCm))}
            {bf !== null ? ` · yog‘ ${num(bf)}%` : ''}
          </b>
          <span className="tiny muted">bo‘y va vazndan: sog‘lom vazn, kunlik sarf, vazn rejasi</span>
        </span>
        <Icon name="right" size={16} style={{ color: 'var(--text-3)' }} />
      </button>
    </div>
  );
}

function Spark({ values }: { values: number[] }) {
  const W = 86;
  const H = 46;
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const pts = values.map((v, i) => [3 + (i / (values.length - 1)) * (W - 8), H - 5 - ((v - lo) / Math.max(1e-9, hi - lo)) * (H - 12)]);
  const last = pts[pts.length - 1];
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" style={{ flex: 'none' }}>
      <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke="var(--accent)" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={last[0]} cy={last[1]} r={4} fill="var(--accent)" />
    </svg>
  );
}

function MiniTile({ icon, value, sub, onClick }: { icon: 'flame' | 'clock' | 'trophy' | 'target'; value: string; sub: string; onClick?: () => void }) {
  const inner = (
    <>
      <span className="nt-ico">
        <Icon name={icon} size={20} />
      </span>
      <span className="stack" style={{ gap: 1, minWidth: 0 }}>
        <b className="num">{value}</b>
        <span className="tiny muted">{sub}</span>
      </span>
    </>
  );
  return onClick ? (
    <button className="card tight row gap-10 nt-tile" onClick={onClick}>
      {inner}
    </button>
  ) : (
    <div className="card tight row gap-10 nt-tile">{inner}</div>
  );
}

/** «Kuch»: tanlangan mashq (1RM, daraja, keyingi rekord, hisoblagichlar), bu haftaning mushaklari, hajm, darajalar, rekordlar */
function StrengthTab({ exIds, prs }: { exIds: string[]; prs: ReturnType<typeof allPRs> }) {
  const logs = useStore((s) => s.logs);
  const program = useStore((s) => s.program);
  const freq = useMemo(() => groupFrequency(program ?? { days: [] }), [program]);
  const weeks = useMemo(() => lastWeeks(logs, 2), [logs]);
  const cur = weeks[weeks.length - 1];
  const volWeek = cur.workouts > 0 ? cur : weeks[weeks.length - 2];
  const any = finished(logs).length > 0;
  return (
    <div className="stack">
      <StrengthLab exIds={exIds} />
      {any && <WeekBody />}
      {any && (
        <section className="section">
          <div className="section-head">
            <h2>Mushaklar bo‘yicha hajm</h2>
            <span className="small muted">{volWeek === cur ? 'bu hafta' : 'o‘tgan hafta'}</span>
          </div>
          <div className="card">
            <TargetBars
              label="Haftalik setlar mushak guruhlari bo‘yicha"
              rows={GROUP_ORDER.map((g) => ({ label: GROUPS[g].name, value: volWeek.groups[g], mev: VOLUME_LANDMARKS[g].mev, mav: VOLUME_LANDMARKS[g].mav, mrv: mrvAt(g, freq[g]) }))}
            />
          </div>
        </section>
      )}
      <section className="section">
        <div className="section-head">
          <h2>Kuch darajasi</h2>
          <span className="small muted">dunyo me’yorlari bo‘yicha</span>
        </div>
        <StrengthLevels />
      </section>
      {prs.length > 0 && (
        <section className="section">
          <div className="section-head">
            <h2>Rekordlar</h2>
            <span className="small muted num">{prs.length} ta</span>
          </div>
          <div className="card flush">
            {[...prs]
              .reverse()
              .slice(0, 8)
              .map((p, i) => (
                <div key={i} className="row gap-12" style={{ padding: '10px 14px', borderBottom: '1px solid var(--line)' }}>
                  <Icon name="trophy" size={18} style={{ color: 'var(--yellow)' }} />
                  <div className="grow" style={{ minWidth: 0 }}>
                    <div className="small strong ellipsis">{EXERCISE_MAP[p.exerciseId]?.name}</div>
                    <div className="tiny faint">{fmtDate(p.date)}</div>
                  </div>
                  <span className="strong num small">
                    {fmtKg(p.kg)} × {p.reps}
                  </span>
                </div>
              ))}
          </div>
        </section>
      )}
    </div>
  );
}

/** «Tarix»: kalendar, haftalik vaqt, jami raqamlar, mashg'ulotlar ro'yxati va yutuqlar */
function HistoryTab({ ctx }: { ctx: Parameters<(typeof ACHIEVEMENTS)[number]['test']>[0] }) {
  const logs = useStore((s) => s.logs);
  const profile = useStore((s) => s.profile)!;
  const deleteLog = useStore((s) => s.deleteLog);
  const updateLog = useStore((s) => s.updateLog);
  const t = useMemo(() => totals(logs), [logs]);
  const weeks = useMemo(() => lastWeeks(logs, 8), [logs]);
  const cmp = volumeComparison(t.volume);
  const history = useMemo(() => finished(logs).sort((a, b) => b.startedAt.localeCompare(a.startedAt)), [logs]);
  const [open, setOpen] = useState<WorkoutLog | null>(null);
  const [editing, setEditing] = useState(false);
  const [shown, setShown] = useState(30);
  const del = useArmed();
  const cur = weeks[weeks.length - 1];

  return (
    <div className="stack">
      {t.workouts === 0 ? (
        <div className="card small muted">Mashg‘ulotlar tarixi, kalendar va haftalik vaqt birinchi mashg‘ulotdan keyin shu yerda chiqadi.</div>
      ) : (
        <>
          <div className="grid-2">
            <Tile label="Mashg‘ulotlar" value={String(t.workouts)} />
            <Tile label="Ko‘tarilgan" value={`${(t.volume / 1000).toFixed(1)} t`} sub={cmp.text} />
          </div>
          {cmp.next && <p className="tiny faint mt-8">Keyingi bosqich: {cmp.next}</p>}

          <section className="section">
            <div className="section-head">
              <h2>Mashg‘ulot kalendari</h2>
              <span className="small muted">20 hafta</span>
            </div>
            <TrainingHeatmap logs={logs} perWeek={profile.daysPerWeek} since={profile.createdAt} />
          </section>

          <section className="section">
            <div className="section-head">
              <h2>Haftalik vaqt</h2>
              <span className="small muted">{fmtDuration(cur.minutes)} bu hafta</span>
            </div>
            <div className="card">
              <ColumnChart
                label="Haftalik mashg‘ulot daqiqalari"
                unit="daq"
                data={weeks.map((w, i) => ({
                  // tor ekranda 8 ta "14-sen" sig'maydi — qisqa raqamli sana (14.09)
                  label: i === weeks.length - 1 ? 'Shu' : shortDate(w.start),
                  value: w.minutes,
                  note: `${w.workouts} mashg‘ulot`,
                  highlight: i === weeks.length - 1,
                }))}
              />
            </div>
          </section>

          <section className="section">
            <div className="section-head">
              <h2>Mashg‘ulotlar</h2>
              <span className="small muted">{history.length} ta</span>
            </div>
            <div className="card flush">
              {history.slice(0, shown).map((l) => (
                <button key={l.id} className="row gap-12" style={{ padding: '12px 14px', borderBottom: '1px solid var(--line)', width: '100%', textAlign: 'left' }} onClick={() => setOpen(l)}>
                  <div className="stack" style={{ width: 44, alignItems: 'center' }}>
                    <span style={{ fontSize: 18, fontWeight: 800 }}>{new Date(l.startedAt).getDate()}</span>
                    <span className="tiny faint">{fmtDate(l.startedAt).split('-')[1].slice(0, 3)}</span>
                  </div>
                  <div className="grow" style={{ minWidth: 0 }}>
                    <div className="strong small">{l.title}</div>
                    <div className="tiny faint num">
                      {fmtDuration(l.durationMin)} · {logSets(l)} set · {Math.round(logVolume(l))} kg
                    </div>
                  </div>
                  <Icon name="right" size={16} style={{ color: 'var(--text-3)' }} />
                </button>
              ))}
            </div>
            {history.length > shown && (
              <button className="btn btn-ghost btn-block mt-8" onClick={() => setShown((n) => n + 30)}>
                Yana {Math.min(30, history.length - shown)} ta
              </button>
            )}
          </section>
        </>
      )}

      <Achievements ctx={ctx} />

      <Sheet
        open={!!open}
        onClose={() => {
          setOpen(null);
          setEditing(false);
          del.disarm();
        }}
        label="Mashg‘ulot tafsiloti"
      >
        {open && (
          <div className="stack gap-12">
            <div>
              <h3 className="title">{open.title}</h3>
              <p className="small muted">
                {fmtDate(open.startedAt, true)} · {fmtDuration(open.durationMin)}
              </p>
            </div>
            {editing ? (
              <LogEditor
                log={open}
                onCancel={() => setEditing(false)}
                onSave={(exercises) => {
                  updateLog(open.id, exercises);
                  setOpen(useStore.getState().logs.find((l) => l.id === open.id) ?? null);
                  setEditing(false);
                }}
              />
            ) : (
              <>
                {open.exercises.map((e, i) => (
                  <div key={i} className="stack gap-4">
                    <span className="strong small">{EXERCISE_MAP[e.exerciseId]?.name}</span>
                    <span className="small muted num">{e.sets.map((s) => (s.kg ? `${fmtKg(s.kg)}×${s.reps}` : `${s.reps}`)).join(' · ')}</span>
                  </div>
                ))}
                <button className="btn btn-secondary btn-block mt-8" onClick={() => setEditing(true)}>
                  <Icon name="edit" size={18} /> Setlarni tuzatish
                </button>
              </>
            )}
            {!editing && (
              <button
                className="btn btn-danger btn-block"
                onClick={() => {
                  if (!del.armed) return del.arm();
                  if (!del.ready()) return;
                  deleteLog(open.id);
                  del.disarm();
                  setOpen(null);
                }}
              >
                <Icon name="trash" size={18} /> {del.armed ? 'Tasdiqlash: butunlay o‘chirish' : 'O‘chirish'}
              </button>
            )}
          </div>
        )}
      </Sheet>
    </div>
  );
}

function Tile({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="card tight stack gap-6">
      <span className="eyebrow">{label}</span>
      <span className="poster" style={{ fontSize: 34 }}>
        {value}
      </span>
      {sub && <span className="tiny faint">≈ {sub}</span>}
    </div>
  );
}

/** Haftalik yuklama 3D xaritada: qaysi mushak bu hafta qancha "samarali set" oldi */
function WeekBody() {
  const logs = useStore((s) => s.logs);
  const load = useMemo(() => weekLoad(logs, startOfWeek()), [logs]);
  const [view, setView] = useState<'front' | 'back'>('front');
  const [sel, setSel] = useState<M3 | null>(null);
  const cur = sel ? load.find((a) => a.key === sel) : null;
  const top = load.slice(0, 5);
  return (
    <section className="card glow week-body mt-24">
      <div className="row between" style={{ position: 'relative', zIndex: 1 }}>
        <span className="eyebrow accent">Bu hafta ishlagan mushaklar</span>
        <div className="segmented seg-mini" role="radiogroup" aria-label="Ko‘rinish">
          {(['front', 'back'] as const).map((v) => (
            <button key={v} role="radio" aria-checked={view === v} className={view === v ? 'on' : ''} onClick={() => setView(v)}>
              {v === 'front' ? 'Old' : 'Orqa'}
            </button>
          ))}
        </div>
      </div>
      <div className="week-body-3d">
        <BodyHero load={load} view={view} selected={sel} onSelect={setSel} label={`Haftalik yuklama: ${top.map((a) => `${M3_INFO[a.key].name} ${a.sets} set`).join(', ') || 'hali yo‘q'}`} />
      </div>
      {cur || sel ? (
        <div className="week-body-card" role="status">
          <b className="small">{M3_INFO[sel!].name}</b>
          <span className="small muted">{cur ? `${cur.sets} samarali set bu hafta` : 'Bu hafta deyarli ishlamadi'}</span>
          <Link to={`/muscle/${sel}`} className="small strong row gap-6 mt-4">
            Mushak haqida qo‘llanma <Icon name="right" size={14} />
          </Link>
        </div>
      ) : (
        <div className="stack gap-6 mt-8" style={{ position: 'relative', zIndex: 1 }}>
          {top.length === 0 && <span className="small muted">Bu hafta hali mashg‘ulot yo‘q — o‘tgan haftalar pastdagi grafiklarda.</span>}
          {top.map((a) => (
            <button key={a.key} className="load-row" onClick={() => setSel(a.key)}>
              <span className="small grow ellipsis">{M3_INFO[a.key].name}</span>
              <span className="load-bar" aria-hidden="true">
                <i style={{ width: `${a.mvic}%` }} />
              </span>
              <span className="small strong num" style={{ width: 44, textAlign: 'right' }}>
                {a.sets}
              </span>
            </button>
          ))}
          {top.length > 0 && <Note label="Raqam nima">Samarali setlar: bajarilgan set × mushakning shu mashqdagi faollik ulushi. Mushakka bosing — qo‘llanma ochiladi.</Note>}
        </div>
      )}
    </section>
  );
}

function Achievements({ ctx }: { ctx: Parameters<(typeof ACHIEVEMENTS)[number]['test']>[0] }) {
  const got = ACHIEVEMENTS.filter((a) => a.test(ctx)).length;
  return (
    <section className="section">
      <div className="section-head">
        <h2>Yutuqlar</h2>
        <span className="small muted num">
          {got}/{ACHIEVEMENTS.length}
        </span>
      </div>
      <div className="grid-3">
        {ACHIEVEMENTS.map((a) => {
          const ok = a.test(ctx);
          return (
            <div key={a.id} className="card tight stack" style={{ alignItems: 'center', textAlign: 'center', gap: 6, padding: '12px 6px' }} title={a.desc}>
              <PlateBadge color={PLATE_VAR[a.plate]} size={44} dim={!ok} />
              <span className="tiny strong" style={{ lineHeight: 1.2, color: ok ? 'var(--text)' : 'var(--text-3)' }}>
                {a.title}
              </span>
              <span className="tiny faint" style={{ lineHeight: 1.2, fontSize: 10.5 }}>
                {a.desc}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
