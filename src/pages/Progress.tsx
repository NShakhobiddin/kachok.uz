import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AchBadge } from '../components/AchBadge';
import { ColumnChart, TargetBars } from '../components/charts';
import { BodyHero } from '../components/BodyHero';
import { BodyMap2D, litFromLoad } from '../components/BodyMap2D';
import { BodyStats } from '../components/BodyStats';
import { LessonCover } from '../components/LessonCover';
import { RecoveryCard } from '../components/RecoveryCard';
import { EmptyBody } from '../components/EmptyBody';
import { ExerciseThumb } from '../components/ExerciseThumb';
import { BodyTab, TONE_COLOR, WeightPlanSheet } from '../components/BodyBasics';
import { LiftForecastSheet } from '../components/GoalForecast';
import { StrengthLab } from '../components/StrengthLab';
import { StrengthLevels } from '../components/StrengthLevels';
import { TrainingHeatmap } from '../components/TrainingHeatmap';
import { Icon } from '../components/ui/Icon';
import { Note } from '../components/ui/Fold';
import { GoalsSection, useGoals, type GoalDetail } from '../components/Goals';
import { LogEditor } from '../components/LogEditor';
import { Sheet } from '../components/ui/Sheet';
import { GROUPS, GROUP_ORDER, MUSCLES, VOLUME_LANDMARKS, mrvAt } from '../data/catalog';
import { EXERCISE_MAP } from '../data/exercises';
import { LESSONS } from '../data/lessons';
import { M3_INFO, type M3 } from '../data/muscles3d';
import { groupLoad, setsLabel, weekLoad } from '../engine/bodyLoad';
import { ACHIEVEMENTS } from '../data/motivation';
import { bmi, bmiZone, nextRecord, progressHeadline } from '../engine/body';
import { latestBodyFat } from '../engine/bodycomp';
import { fmtDay, weightCurrent } from '../engine/goals';
import { groupFrequency } from '../engine/program';
import { weightTrend } from '../engine/nutrition';
import { fmtKg } from '../engine/progression';
import { allPRs, bestStreak, finished, lastWeeks, logSets, logVolume, totals, volumeComparison, weekNeed, weekStreak, weekSummary, weeklyInsights } from '../engine/stats';
import { addDays, fmtDate, fmtDuration, isoDate, startOfWeek } from '../lib/date';
import { useArmed } from '../lib/hooks';
import { lessonsRead, todayLesson } from '../lib/lessons';
import { useStore } from '../store/useStore';
import type { MuscleId, WorkoutLog } from '../types';

const shortDate = (d: Date | string) => {
  const x = new Date(d);
  return `${x.getDate()}.${String(x.getMonth() + 1).padStart(2, '0')}`;
};
const num = (x: number) => fmtKg(x).replace('.', ',');
/** oddiy mushak nomi: «Son oldi (kvadritseps)» → «Son oldi» */
const muscleName = (g: MuscleId) => MUSCLES[g].name.replace(/\s*\(.*\)\s*/, '');


// Natija — «bir qarashda»: bitta ekranda plitkalar (kuch, vazn, ketma-ketlik, mushaklar, rekordlar, yutuqlar, maqsad, tana).
// Har plitka — bitta katta raqam va o'zgarish; bosilsa to'liq bo'lim pastdan oynada ochiladi. Hech bir bo'lim olib tashlanmagan.
type Panel = 'kuch' | 'vazn' | 'muntazam' | 'mushak' | 'rekord' | 'yutuq' | 'maqsad' | 'tana' | 'tarix' | 'maslahat';
const TITLES: Record<Panel, string> = {
  kuch: 'Kuch',
  vazn: 'Vazn',
  muntazam: 'Muntazamlik',
  mushak: 'Mushaklar',
  rekord: 'Rekordlar',
  yutuq: 'Yutuqlar',
  maqsad: 'Maqsadlar',
  tana: 'Tana',
  tarix: 'Mashg‘ulotlar tarixi',
  maslahat: 'Maslahatlar',
};
const isPanel = (t: string | null): t is Panel => !!t && t in TITLES;

export default function Progress() {
  const logs = useStore((s) => s.logs);
  // yangi hafta boshida (du–cho) o'tgan hafta hisoboti hali ko'rilmagan bo'lsa — «Hisobot» yonida nuqta
  const reportSeen = useStore((s) => s.reportSeen);
  const freshReport = useMemo(() => {
    const prev = addDays(startOfWeek(new Date()), -7);
    return (new Date().getDay() + 6) % 7 <= 2 && weekSummary(logs, prev).workouts > 0 && reportSeen !== isoDate(prev);
  }, [logs, reportSeen]);
  const profile = useStore((s) => s.profile)!;
  const body = useStore((s) => s.body);
  const barKg = useStore((s) => s.settings.barKg);
  const lessonsDone = useStore((s) => s.lessonsDone);
  const seenAch = useStore((s) => s.seenAchievements);
  const [params] = useSearchParams();
  const { hash } = useLocation();
  // eski havolalar: ?tab=kuch|tana|tarix, ?open=…, ?goal=new, #goals — mos oyna darhol ochiladi
  const [panel, setPanel] = useState<Panel | null>(() => {
    const o = params.get('open') ?? params.get('tab');
    if (isPanel(o)) return o;
    if (params.get('goal') === 'new' || hash === '#goals') return 'maqsad';
    return null;
  });
  // «yangi maqsad» oynasi faqat birinchi marta (havoladan kelganda) o'zi ochiladi
  const autoNew = useRef(params.get('goal') === 'new');
  // havola o'qib olingach manzildan olib tashlanadi: aks holda «orqaga» bilan bu sahifaga qaytilganda (yoki yangilanganda)
  // panel va «Yangi maqsad» oynasi qayta-qayta ochilaverardi. Layout effekt — oyna o'z tarix belgisini qo'yishidan oldin.
  const nav = useNavigate();
  useLayoutEffect(() => {
    if (!params.has('open') && !params.has('tab') && !params.has('goal') && !hash) return;
    const n = new URLSearchParams(params);
    ['open', 'tab', 'goal'].forEach((k) => n.delete(k));
    const q = n.toString();
    nav({ search: q ? `?${q}` : '', hash: '' }, { replace: true });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const t = useMemo(() => totals(logs), [logs]);
  const prs = useMemo(() => allPRs(logs), [logs]);
  const prsWeek = prs.filter((p) => p.date >= startOfWeek().toISOString()).length;
  const streak = useMemo(() => weekStreak(logs, profile), [logs, profile]);
  const exIds = useMemo(() => {
    const count = new Map<string, number>();
    finished(logs).forEach((l) => l.exercises.forEach((e) => count.set(e.exerciseId, (count.get(e.exerciseId) ?? 0) + 1)));
    return [...count.entries()]
      .filter(([id]) => EXERCISE_MAP[id] && EXERCISE_MAP[id].loadType !== 'bodyweight' && EXERCISE_MAP[id].loadType !== 'band' && !EXERCISE_MAP[id].assisted && !EXERCISE_MAP[id].timed)
      .sort((a, b) => b[1] - a[1])
      .map(([id]) => id);
  }, [logs]);
  // yutuqlar qaytarib olinmaydi: eng uzun seriya bo'yicha (hozirgisi uzilgan bo'lsa ham), bir marta olingani esa saqlangan ro'yxatdan
  const best = useMemo(() => bestStreak(logs, profile), [logs, profile]);
  const ctx = { logs, totalWorkouts: t.workouts, totalVolume: t.volume, totalMinutes: t.minutes, prCount: prs.length, streak: best, lessonsDone: lessonsDone.length, lessonsTotal: LESSONS.length };
  const h = useMemo(() => progressHeadline(logs, body), [logs, body]);
  const insights = useMemo(() => weeklyInsights(logs, profile), [logs, profile]);
  const thisWeek = useMemo(() => lastWeeks(logs, 1)[0], [logs]);
  const load = useMemo(() => weekLoad(logs, startOfWeek()), [logs]);
  const groups = useMemo(() => groupLoad(load), [load]);
  const goals = useGoals();
  const goal = goals.find((g) => !g.goal.doneAt);
  const activeGoals = goals.filter((g) => !g.goal.doneAt).length;
  const earned = new Set(ACHIEVEMENTS.filter((a) => seenAch.includes(a.id) || a.test(ctx)).map((a) => a.id));
  const got = earned.size;
  const nextAch = ACHIEVEMENTS.find((a) => !earned.has(a.id));
  const w = weightCurrent(body, profile) ?? profile.weightKg;
  const b = bmi(w, profile.heightCm);
  const bf = useMemo(() => latestBodyFat(body, profile.sex, profile.heightCm), [body, profile.sex, profile.heightCm]);
  const weights = useMemo(
    () =>
      body
        .filter((x) => x.weightKg && Date.now() - new Date(x.date + 'T12:00:00').getTime() <= 56 * 86400000)
        .sort((a, c) => a.date.localeCompare(c.date))
        .map((x) => x.weightKg!),
    [body],
  );
  // «Vazn» oynasidagi bilan bir xil: 8 haftalik silliq trend o'zgarishi (bir ekranda −2 va −1,7 chiqmasin)
  const wDelta = useMemo(() => {
    const tr = weightTrend(body).filter((p) => Date.now() - new Date(p.date + 'T12:00:00').getTime() <= 56 * 86400000);
    return tr.length >= 2 ? tr[tr.length - 1].trend - tr[0].trend : null;
  }, [body]);
  const lift = h?.lift;
  const next = useMemo(() => (lift ? nextRecord(lift.exerciseId, logs, barKg) : null), [lift, logs, barKg]);
  const any = t.workouts > 0;
  const loadMap = useMemo(() => litFromLoad(load), [load]);

  const goalDetail = (d: GoalDetail) => (
    <>
      <LiftForecastSheet goal={d.goal?.kind === 'lift' ? d.goal : null} status={d.status} onClose={d.onClose} onEdit={d.onEdit} />
      <WeightPlanSheet open={d.goal?.kind === 'weight'} onClose={d.onClose} initialTarget={d.goal?.target} />
    </>
  );
  const close = () => {
    if (panel === 'maqsad') autoNew.current = false;
    setPanel(null);
  };
  const zone = bmiZone(b);
  const zoneText = b >= 25 && b < 27 ? 'me’yordan biroz yuqori' : zone.name.toLowerCase();

  return (
    <div className="page">
      <div className="page-head row between">
        <h1 className="display display-root">Natija</h1>
        {any && (
          <Link to="/report" className="btn btn-secondary btn-sm pr-rep" aria-label={freshReport ? 'Hisobot: o‘tgan hafta hisoboti tayyor' : undefined}>
            <Icon name="calendar" size={16} /> Hisobot
            {freshReport && <i className="pr-new" aria-hidden="true" />}
          </Link>
        )}
      </div>

      {!any && (
        <EmptyBody>
          <Link to="/" className="btn btn-primary btn-block">
            Bugungi mashqqa o‘tish
          </Link>
        </EmptyBody>
      )}

      <div className={`nb ${any ? '' : 'mt-16'}`}>
        {any && (
          <button className="nb-t w hot" onClick={() => setPanel('kuch')} aria-label={lift ? `Kuch: ${EXERCISE_MAP[lift.exerciseId]?.name} ${num(lift.to)} kg` : 'Kuch'}>
            <span className="nb-k">Kuch{lift ? ` · ${EXERCISE_MAP[lift.exerciseId]?.name}` : ''}</span>
            {lift ? (
              <>
                <b className="num">
                  {num(lift.to)} <small>kg</small>
                </b>
                <span className={`nb-s ${lift.to > lift.from ? 'g' : ''}`}>{lift.to > lift.from ? `+${num(lift.to - lift.from)} kg · ${h!.weeks} hafta` : `${h!.weeks} hafta`}</span>
                {next && (
                  <span className="nb-s num">
                    keyingi rekord: {next.weight ? `${num(next.weight.kg)} × ${next.weight.reps}` : `${num(next.reps!.kg)} × ${next.reps!.reps}`}
                  </span>
                )}
                {lift.spark.length >= 2 && <Spark values={lift.spark} w={140} h={54} />}
              </>
            ) : (
              <>
                <b>Kuch va daraja</b>
                <span className="nb-s">Yukli mashq 2 marta bajarilgach — o‘sish grafigi</span>
              </>
            )}
          </button>
        )}
        {any && <RecoveryCard logs={logs} />}
        <button className="nb-t" onClick={() => setPanel('vazn')}>
          <span className="nb-k">Vazn</span>
          <b className="num">
            {num(Math.round(w * 10) / 10)} <small>kg</small>
          </b>
          {wDelta !== null && Math.abs(wDelta) >= 0.1 ? (
            <span className="nb-s num">
              {wDelta > 0 ? '+' : '−'}
              {num(Math.round(Math.abs(wDelta) * 10) / 10)} kg
            </span>
          ) : (
            <span className="nb-s acc">+ vazn kiritish</span>
          )}
          {weights.length >= 3 && <Spark values={weights} w={64} h={34} />}
        </button>
        {any ? (
          <button className="nb-t" onClick={() => setPanel('muntazam')}>
            {/* ketma-ketlik hali 0 bo'lsa — «0 hafta» ruhni tushiradi: bu haftaning holati va nechta qolgani */}
            <span className="nb-k">{streak ? 'Ketma-ket' : 'Bu hafta'}</span>
            <b className="num">{streak ? `${streak} hafta` : `${thisWeek.workouts} / ${profile.daysPerWeek}`}</b>
            <span className="nb-s num">
              {streak
                ? `bu hafta ${thisWeek.workouts} / ${profile.daysPerWeek}`
                : `yana ${Math.max(1, weekNeed(profile, startOfWeek()) - thisWeek.workouts)} ta — ketma-ketlik boshlanadi`}
            </span>
          </button>
        ) : (
          <button className="nb-t" onClick={() => setPanel('tana')}>
            <span className="nb-k">Tana</span>
            <b className="num">BMI {num(b)}</b>
            <span className="nb-s" style={{ color: TONE_COLOR[zone.tone] }}>
              {zoneText}
            </span>
          </button>
        )}
        <LessonTile done={lessonsDone} />
        {any && (
          <button className="nb-t w nb-mus" onClick={() => setPanel('mushak')} aria-label={`Bu hafta mushaklar: ${groups.slice(0, 4).map((a) => `${muscleName(a.group)} ${setsLabel(a.sets)}`).join(', ') || 'hali yo‘q'}`}>
            <span className="nb-map" aria-hidden="true">
              <BodyMap2D {...loadMap} views={['front']} height={104} />
            </span>
            <span className="nb-mr" aria-hidden="true">
              <span className="nb-k">Bu hafta mushaklar</span>
              {load.length === 0 ? (
                <span className="nb-s">Bu hafta hali mashg‘ulot yo‘q — o‘tgan haftalar ichkarida</span>
              ) : (
                groups.slice(0, 4).map((a) => (
                  <span key={a.group} className="nb-row">
                    <span>{muscleName(a.group)}</span>
                    <u>
                      <i style={{ width: `${a.mvic}%` }} />
                    </u>
                    <em className="num">{setsLabel(a.sets)}</em>
                  </span>
                ))
              )}
            </span>
          </button>
        )}
        {any && (
          <button className="nb-t" onClick={() => setPanel('rekord')}>
            <span className="nb-k pr-mark">
              <Icon name="trophy" size={16} /> Rekordlar
            </span>
            <b className="num" style={{ color: 'var(--record)' }}>{prs.length}</b>
            <span className="nb-s">{prsWeek ? `${prsWeek} tasi shu hafta` : 'shaxsiy'}</span>
          </button>
        )}
        <button className="nb-t" onClick={() => setPanel('yutuq')}>
          <span className="nb-k">Yutuqlar</span>
          <b className="num">
            {got} / {ACHIEVEMENTS.length}
          </b>
          <span className="nb-s">{nextAch ? `keyingisi: ${nextAch.desc.toLowerCase()}` : 'hammasi olindi'}</span>
        </button>
        <button className="nb-t" onClick={() => setPanel('maqsad')}>
          <span className="nb-k">Maqsad{activeGoals > 1 ? ` · ${activeGoals}` : ''}</span>
          {goal ? (
            <>
              <span className="nb-s nb-1">{goal.status.title}</span>
              <span className="nb-bar" aria-hidden="true">
                <i style={{ width: `${Math.round(goal.status.progress * 100)}%` }} />
              </span>
              <span className="nb-s acc num">{goal.status.eta ? `~${fmtDay(goal.status.eta)}` : `${Math.round(goal.status.progress * 100)}%`}</span>
            </>
          ) : (
            <>
              <b>Qo‘yish</b>
              <span className="nb-s">masalan, o‘tirib-turish 100 kg</span>
            </>
          )}
        </button>
        {any && (
          <button className="nb-t" onClick={() => setPanel('tana')}>
            <span className="nb-k">Tana</span>
            <b className="num">BMI {num(b)}</b>
            <span className="nb-s" style={{ color: TONE_COLOR[zone.tone] }}>
              {zoneText}
              {bf !== null ? ` · yog‘ ${num(bf)}%` : ''}
            </span>
          </button>
        )}
        {/* Do'stlar — pastki panelda alohida bo'lim emas, Natija ichida */}
        <Link to="/friends" className="nb-t w">
          <span className="nb-k">Do‘stlar</span>
          <span className="nb-s nb-1">Lenta va reyting</span>
          <span className="nb-s">kim bugun mashq qildi, kim oldinda</span>
          <Icon name="right" size={18} className="nb-go" />
        </Link>
      </div>

      {any && (
        <div className="nb-2">
          <button className="btn btn-secondary" onClick={() => setPanel('tarix')}>
            <Icon name="list" size={18} /> Tarix · {t.workouts} ta
          </button>
          <button className="btn btn-secondary" onClick={() => setPanel('maslahat')}>
            <Icon name="info" size={18} /> Maslahat{insights.length ? ` · ${insights.length}` : ''}
          </button>
        </div>
      )}

      <Sheet open={!!panel} onClose={close} label={panel ? TITLES[panel] : undefined}>
        {panel && (
          <div className="stack gap-12 nb-in">
            <h3 className="title">{TITLES[panel]}</h3>
            {panel === 'kuch' && (
              <>
                <StrengthLab exIds={exIds} />
                <section className="section">
                  <div className="section-head">
                    <h2>Kuch darajasi</h2>
                    <span className="small muted">dunyo me’yorlari bo‘yicha</span>
                  </div>
                  <StrengthLevels />
                </section>
              </>
            )}
            {panel === 'vazn' && <BodyTab part="weight" />}
            {panel === 'tana' && (
              <>
                <BodyTab part="body" />
                <BodyStats />
              </>
            )}
            {panel === 'muntazam' && <RegularityBody />}
            {panel === 'mushak' && <MusclesBody />}
            {panel === 'rekord' && <RecordsBody prs={prs} />}
            {panel === 'yutuq' && <Achievements earned={earned} />}
            {panel === 'maqsad' && <GoalsSection detail={goalDetail} autoNew={autoNew.current} />}
            {panel === 'tarix' && <HistoryBody />}
            {panel === 'maslahat' &&
              (insights.length ? (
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
              ) : (
                <p className="small muted">Bu hafta maxsus maslahat yo‘q — reja bo‘yicha davom eting.</p>
              ))}
          </div>
        )}
      </Sheet>
    </div>
  );
}

function Spark({ values, w = 86, h = 46 }: { values: number[]; w?: number; h?: number }) {
  const W = w;
  const H = h;
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const pts = values.map((v, i) => [3 + (i / (values.length - 1)) * (W - 8), H - 5 - ((v - lo) / Math.max(1e-9, hi - lo)) * (H - 12)]);
  const last = pts[pts.length - 1];
  return (
    <svg className="nb-sp" width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" style={{ flex: 'none' }}>
      <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke="var(--accent)" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={last[0]} cy={last[1]} r={4} fill="var(--accent)" />
    </svg>
  );
}

/** «Muntazamlik»: kalendar (rioya, seriya) va haftalik vaqt */
function RegularityBody() {
  const logs = useStore((s) => s.logs);
  const profile = useStore((s) => s.profile)!;
  const weeks = useMemo(() => lastWeeks(logs, 8), [logs]);
  const cur = weeks[weeks.length - 1];
  return (
    <>
      <TrainingHeatmap logs={logs} plan={profile} since={profile.createdAt} />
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
    </>
  );
}

/** «Bugungi dars»: bosilsa — hamma darslar (tepasida shu dars) */
function LessonTile({ done }: { done: string[] }) {
  const l = todayLesson(done);
  return (
    <Link to="/lessons" className="nb-t w nb-les">
      <LessonCover l={l} />
      <span className="grow">
        <span className="nb-k">
          {done.includes(l.id) ? 'Takrorlash uchun dars' : 'Bugungi dars'} · {l.minutes} daqiqa
        </span>
        <span className="nb-1">{l.title}</span>
        <span className="nb-s num">
          {lessonsRead(done)} / {LESSONS.length} o‘qildi
        </span>
      </span>
      <Icon name="right" size={20} className="nb-go" />
    </Link>
  );
}

/** «Mushaklar»: tana xaritasi (old/orqa, mushakni tanlash) va haftalik setlar mushak guruhlari bo'yicha */
function MusclesBody() {
  const logs = useStore((s) => s.logs);
  const program = useStore((s) => s.program);
  const freq = useMemo(() => groupFrequency(program ?? { days: [] }), [program]);
  const weeks = useMemo(() => lastWeeks(logs, 2), [logs]);
  const cur = weeks[weeks.length - 1];
  const volWeek = cur.workouts > 0 ? cur : weeks[weeks.length - 2];
  return (
    <>
      <WeekBody />
      <section className="section">
        <div className="section-head">
          <h2>Haftalik setlar</h2>
          <span className="small muted">{volWeek === cur ? 'bu hafta' : 'o‘tgan hafta'}</span>
        </div>
        <div className="card">
          <TargetBars
            label="Haftalik setlar mushak guruhlari bo‘yicha"
            rows={GROUP_ORDER.map((g) => ({ label: GROUPS[g].name, value: volWeek.groups[g], mev: VOLUME_LANDMARKS[g].mev, mav: VOLUME_LANDMARKS[g].mav, mrv: mrvAt(g, freq[g]) }))}
          />
        </div>
      </section>
    </>
  );
}

/** «Rekordlar»: eng yangisi birinchi, 30 tadan */
function RecordsBody({ prs }: { prs: ReturnType<typeof allPRs> }) {
  const [shown, setShown] = useState(30);
  const list = useMemo(() => [...prs].reverse(), [prs]);
  if (!list.length) return <p className="small muted">Yukli mashqda yangi eng yaxshi natija bo‘lsa — shu yerda chiqadi.</p>;
  return (
    <>
      <div className="card flush">
        {list.slice(0, shown).map((p, i) => (
          <div key={i} className="row gap-12" style={{ padding: '12px 16px', borderBottom: '1px solid var(--line)' }}>
            {EXERCISE_MAP[p.exerciseId] ? <ExerciseThumb ex={EXERCISE_MAP[p.exerciseId]} size={44} /> : <Icon name="trophy" size={18} style={{ color: 'var(--yellow)' }} />}
            <div className="grow" style={{ minWidth: 0 }}>
              <div className="small strong ellipsis">{EXERCISE_MAP[p.exerciseId]?.name}</div>
              <div className="small muted">{fmtDate(p.date)}</div>
            </div>
            <span className="strong num small">
              {fmtKg(p.kg)} × {p.reps}
            </span>
          </div>
        ))}
      </div>
      {list.length > shown && (
        <button className="btn btn-ghost btn-block" onClick={() => setShown((n) => n + 30)}>
          Yana {Math.min(30, list.length - shown)} ta
        </button>
      )}
    </>
  );
}

/** «Tarix»: jami raqamlar va mashg'ulotlar ro'yxati (tafsilot, setlarni tuzatish, o'chirish) */
function HistoryBody() {
  const logs = useStore((s) => s.logs);
  const deleteLog = useStore((s) => s.deleteLog);
  const updateLog = useStore((s) => s.updateLog);
  const t = useMemo(() => totals(logs), [logs]);
  const cmp = volumeComparison(t.volume);
  const history = useMemo(() => finished(logs).sort((a, b) => b.startedAt.localeCompare(a.startedAt)), [logs]);
  const [open, setOpen] = useState<WorkoutLog | null>(null);
  const [editing, setEditing] = useState(false);
  const [shown, setShown] = useState(30);
  const del = useArmed();

  return (
    <div className="stack">
      {t.workouts === 0 ? (
        <div className="card small muted">Mashg‘ulotlar tarixi, kalendar va haftalik vaqt birinchi mashg‘ulotdan keyin shu yerda chiqadi.</div>
      ) : (
        <>
          <div className="grid-2">
            <Tile label="Mashg‘ulotlar" value={String(t.workouts)} />
            <Tile label="Ko‘tarilgan" value={`${(t.volume / 1000).toFixed(1).replace('.', ',')} t`} sub={cmp.text} />
          </div>
          {cmp.next && <p className="tiny faint mt-8">Keyingi bosqich: {cmp.next}</p>}

          <section className="section">
            <div className="section-head">
              <h2>Mashg‘ulotlar</h2>
              <span className="small muted">{history.length} ta</span>
            </div>
            <div className="card flush">
              {history.slice(0, shown).map((l) => (
                <button key={l.id} className="row gap-12" style={{ padding: '12px 16px', borderBottom: '1px solid var(--line)', width: '100%', textAlign: 'left' }} onClick={() => setOpen(l)}>
                  <div className="stack" style={{ width: 44, alignItems: 'center' }}>
                    <span style={{ fontSize: 'var(--fs-md)', fontWeight: 800 }}>{new Date(l.startedAt).getDate()}</span>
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
      <span className="eyebrow stat-label">{label}</span>
      <span className="poster" style={{ fontSize: 'var(--fs-3xl)' }}>
        {value}
      </span>
      {sub && <span className="tiny faint">≈ {sub}</span>}
    </div>
  );
}

/** Haftalik yuklama tana xaritasida: qaysi mushak bu hafta qancha "samarali set" oldi */
function WeekBody() {
  const logs = useStore((s) => s.logs);
  const load = useMemo(() => weekLoad(logs, startOfWeek()), [logs]);
  const [view, setView] = useState<'front' | 'back'>('front');
  const [sel, setSel] = useState<M3 | null>(null);
  const cur = sel ? load.find((a) => a.key === sel) : null;
  // ro'yxat — oddiy guruh nomlari bilan; bosilganda guruhning eng ko'p ishlagan qismi tanlanadi
  const groups = useMemo(() => groupLoad(load).slice(0, 5), [load]);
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
      <div className="week-body-map">
        <BodyHero load={load} view={view} height={340} selected={sel} onSelect={setSel} label={`Haftalik yuklama: ${groups.map((a) => `${muscleName(a.group)} ${setsLabel(a.sets)}`).join(', ') || 'hali yo‘q'}`} />
      </div>
      {cur || sel ? (
        <div className="week-body-card" role="status">
          <b className="small">{M3_INFO[sel!].name}</b>
          <span className="small muted">{cur ? `Bu hafta ~${setsLabel(cur.sets ?? 0)}` : 'Bu hafta deyarli ishlamadi'}</span>
          <Link to={`/muscle/${sel}`} className="small strong row gap-6 mt-4">
            Mushak haqida qo‘llanma <Icon name="right" size={14} />
          </Link>
        </div>
      ) : (
        <div className="stack gap-6 mt-8" style={{ position: 'relative', zIndex: 1 }}>
          {groups.length === 0 && <span className="small muted">Bu hafta hali mashg‘ulot yo‘q — o‘tgan haftalar pastdagi grafiklarda.</span>}
          {groups.map((a) => (
            <button key={a.group} className="load-row" onClick={() => setSel(a.key)}>
              <span className="small grow ellipsis">{muscleName(a.group)}</span>
              <span className="load-bar" aria-hidden="true">
                <i style={{ width: `${a.mvic}%` }} />
              </span>
              <span className="small strong num" style={{ width: 52, textAlign: 'right' }}>
                {setsLabel(a.sets)}
              </span>
            </button>
          ))}
          {groups.length > 0 && <Note label="Raqam nima">Taxminiy setlar: bajarilgan set × mushakning shu mashqda qancha ishlagani. Mushakka bosing — qo‘llanma ochiladi.</Note>}
        </div>
      )}
    </section>
  );
}

function Achievements({ earned }: { earned: Set<string> }) {
  return (
    <section className="section">
      <div className="section-head">
        <h2>Yutuqlar</h2>
        <span className="small muted num">
          {earned.size}/{ACHIEVEMENTS.length}
        </span>
      </div>
      <div className="grid-3">
        {ACHIEVEMENTS.map((a) => {
          const ok = earned.has(a.id);
          return (
            <div key={a.id} className="card tight stack" style={{ alignItems: 'center', textAlign: 'center', gap: 8, padding: '12px 8px' }} title={a.desc}>
              <AchBadge a={a} size={52} dim={!ok} />
              <span className="tiny strong" style={{ lineHeight: 1.2, color: ok ? 'var(--text)' : 'var(--text-3)' }}>
                {a.title}
              </span>
              <span className="tiny muted" style={{ lineHeight: 1.25 }}>
                {a.desc}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
