// Tana xaritasidan: bitta mushak guruhi mashqlari (/muscles/:group) va shu mushak haqida (/muscles/:group/info).
// Qism (?p=pecUpper) va joy (?at=gym|home) URL'da: mashqqa kirib «orqaga» qaytilganda tanlov saqlanadi.
import { useMemo, type ReactNode } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { BodyMap2D, MuscleThumb } from '../components/BodyMap2D';
import { ExerciseThumb } from '../components/ExerciseThumb';
import { ExSafetyTags } from '../components/Safety';
import { RoutineCard } from '../components/SetsHub';
import { OfflineBanner } from '../components/States';
import { Segmented } from '../components/ui/controls';
import { Icon } from '../components/ui/Icon';
import { BODY_GROUP, groupOfMuscle, isBodyGroup, type BodyGroup } from '../data/bodyGroups';
import { BODYMAP2D, type View2D } from '../data/bodymap2d';
import { GROUPS } from '../data/catalog';
import { M3_INFO, type M3 } from '../data/muscles3d';
import { MUSCLE_GUIDE } from '../data/muscleGuide';
import { isHomeExercise } from '../data/routines';
import { heatColor } from '../engine/activation';
import { bestForGroup, groupExercises, partExercises, routinesForGroup, WEEK_STATE_TEXT, weekState } from '../engine/bodyGroups';
import { personalSafety } from '../engine/safety';
import { lastWeeks } from '../engine/stats';
import { useBack } from '../lib/useBack';
import { useStore } from '../store/useStore';
import type { Exercise } from '../types';
import '../styles/body-groups.css';
import { BackButton } from '../components/ui/BackButton';

const PAGE = 30;
const LEVEL = ['', 'Oson', 'O‘rta', 'Murakkab'];
type Place = 'all' | 'gym' | 'home';
const PLACES: { value: Place; label: string }[] = [
  { value: 'all', label: 'Hammasi' },
  { value: 'gym', label: 'Zal' },
  { value: 'home', label: 'Uyda' },
];
const inPlace = (e: Exercise, at: Place) => at === 'all' || (at === 'home') === isHomeExercise(e);
const sideText = (g: BodyGroup) => (g.view === 'front' ? 'old tomon' : 'orqa tomon');

/** sarlavha: orqaga (ilova ichidan — oldingi oynaga, havoladan — fallback) · nom va izoh · o'ngda qo'shimcha tugma */
function Head({ title, sub, right, fallback }: { title: string; sub?: string; right?: ReactNode; fallback: string }) {
  const back = useBack(fallback);
  return (
    <header className="mg-head">
      <BackButton onClick={back} />
      <div className="mg-title">
        <h1 className="display">{title}</h1>
        {sub && <span className="small muted num">{sub}</span>}
      </div>
      {right}
    </header>
  );
}

export default function MuscleGroup() {
  const { group } = useParams();
  if (!isBodyGroup(group)) return <Navigate to="/library?tab=muscles" replace />;
  return <GroupExercises g={BODY_GROUP[group]} />;
}

function GroupExercises({ g }: { g: BodyGroup }) {
  const nav = useNavigate();
  const [params, setParams] = useSearchParams();
  const injuries = useStore((s) => s.profile?.injuries) ?? [];
  const patch = (next: Record<string, string | null>) =>
    setParams(
      (prev) => {
        const n = new URLSearchParams(prev);
        for (const [k, v] of Object.entries(next)) if (v === null) n.delete(k);
        else n.set(k, v);
        return n;
      },
      { replace: true },
    );
  // faqat mashqi bor qismlar tanlanadi (masalan, bilakning orqa qismi uchun EMG li mashq yo'q)
  const parts = useMemo(() => g.parts.map(([k, t]) => ({ k, t, n: partExercises(k).length })).filter((p) => p.n > 0), [g]);
  const rawP = params.get('p');
  const part: M3 | null = rawP && parts.some((p) => p.k === rawP) ? (rawP as M3) : null;
  const at: Place = PLACES.some((p) => p.value === params.get('at')) ? (params.get('at') as Place) : 'all';
  const all = useMemo(() => groupExercises(g), [g]);
  const list = useMemo(
    () => (part ? partExercises(part) : all.map((ex) => ({ ex, mvic: 0, est: false }))).filter((x) => inPlace(x.ex, at)),
    [part, all, at],
  );
  const shown = Math.max(PAGE, Number(params.get('n')) || PAGE);
  const partName = part ? parts.find((p) => p.k === part)!.t : null;
  // tanlangan qism boshqa tomonda bo'lsa (masalan, yelkaning orqa qismi) — o'sha tomon ko'rinadi
  const view: View2D = !part || BODYMAP2D.male.paths[g.view][part] ? g.view : g.view === 'front' ? 'back' : 'front';
  const keys = g.parts.map(([k]) => k);

  const pickMuscle = (m: M3) => {
    const og = groupOfMuscle(m);
    if (!og) return;
    if (og.id !== g.id) nav(`/muscles/${og.id}`, { replace: true });
    else patch({ p: m === part ? null : parts.some((p) => p.k === m) ? m : null, n: null });
  };

  return (
    <div className="page">
      <Head
        title={g.title}
        fallback="/library?tab=muscles"
        sub={`${all.length} ta mashq · ${sideText(g)}`}
        right={
          <Link to={`/muscles/${g.id}/info`} className="icon-btn filled" aria-label={`${g.full} haqida`}>
            <Icon name="info" />
          </Link>
        }
      />
      <OfflineBanner className="lib-off" text="Mashq videolari va rasmlari uchun internet kerak." />

      <div className="mg-top">
        <div className="mg-body">
          <BodyMap2D views={[view]} fluid lit={part ? [part] : keys} dim={part ? keys.filter((k) => k !== part) : []} onSelectMuscle={pickMuscle} />
        </div>
        <div className="mg-side">
          {parts.length > 1 ? (
            <>
              <div className="eyebrow">Qaysi qismi</div>
              <div className="mg-parts" role="group" aria-label={`${g.title}: qaysi qismi`}>
                <button className={!part ? 'on' : ''} aria-pressed={!part} onClick={() => patch({ p: null, n: null })}>
                  <span>Hammasi</span>
                  <span className="num">{all.length}</span>
                </button>
                {parts.map((p) => (
                  <button key={p.k} className={part === p.k ? 'on' : ''} aria-pressed={part === p.k} aria-label={`${M3_INFO[p.k].name}: ${p.n} ta mashq`} onClick={() => patch({ p: p.k, n: null })}>
                    <span>{p.t}</span>
                    <span className="num">{p.n}</span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <p className="small">{g.about}</p>
              <Link to={`/muscles/${g.id}/info`} className="small strong">
                Mushak haqida <Icon name="right" size={14} />
              </Link>
            </>
          )}
        </div>
      </div>

      <div className="mt-16">
        <div className="eyebrow" style={{ marginBottom: 8 }}>Qayerda</div>
        <Segmented label="Qayerda" value={at} onChange={(v) => patch({ at: v === 'all' ? null : v, n: null })} options={PLACES} />
      </div>

      <section className="section">
        <div className="section-head">
          <h2>{part ? `${partName} qismini ishlatadi` : 'Eng ko‘p ishlatadiganlari'}</h2>
          <span className="small muted num" style={{ whiteSpace: 'nowrap' }}>
            {part ? 'faollik, %' : `${list.length} ta`}
          </span>
        </div>
        <div className="stack gap-8">
          {list.slice(0, shown).map(({ ex, mvic, est }) => (
            <Link key={ex.id} to={`/exercise/${ex.id}`} className="ex-row">
              <ExerciseThumb ex={ex} size={56} />
              <span className="grow" style={{ minWidth: 0 }}>
                <span className="ex-name">{ex.name}</span>
                <span className="tiny muted" style={{ display: 'block', marginTop: 2 }}>
                  {isHomeExercise(ex) ? 'Uyda ham' : 'Zal'} · {LEVEL[ex.level]}
                </span>
                <span className="row wrap gap-4 mg-tags">
                  <ExSafetyTags ex={ex} level={personalSafety(ex, injuries).level} />
                </span>
              </span>
              {part ? (
                <span className="ex-meta num" style={{ color: heatColor(mvic) }} title={est ? 'Baho (to‘g‘ridan-to‘g‘ri o‘lchanmagan)' : 'Tadqiqotda o‘lchangan'}>
                  {est ? '≈' : ''}
                  {Math.round(mvic)}%
                </span>
              ) : (
                <Icon name="right" size={18} style={{ color: 'var(--text-3)', flex: 'none' }} />
              )}
            </Link>
          ))}
          {list.length > shown && (
            <button className="btn btn-secondary btn-block" onClick={() => patch({ n: String(shown + PAGE) })}>
              Yana ko‘rsatish ({list.length - shown})
            </button>
          )}
          {list.length === 0 && (
            <div className="empty stack gap-12" style={{ alignItems: 'center' }}>
              <span>{at === 'home' ? 'Uyda bajariladigan mashq topilmadi.' : 'Bu tanlovga mos mashq yo‘q.'}</span>
              <button className="btn btn-secondary" onClick={() => patch({ p: null, at: null, n: null })}>
                Hammasini ko‘rsatish
              </button>
            </div>
          )}
        </div>
        {part && <p className="tiny faint mt-8">Faollik — mushakning shu mashqdagi elektr faolligi (EMG), maksimal qisqarishga nisbatan. ≈ — baho.</p>}
      </section>
    </div>
  );
}

export function MuscleGroupInfo() {
  const { group } = useParams();
  if (!isBodyGroup(group)) return <Navigate to="/library?tab=muscles" replace />;
  return <GroupInfo g={BODY_GROUP[group]} />;
}

function GroupInfo({ g }: { g: BodyGroup }) {
  const profile = useStore((s) => s.profile);
  const logs = useStore((s) => s.logs);
  const sets = useMemo(() => (profile ? lastWeeks(logs, 1)[0].groups[g.vol] : 0), [logs, profile, g]);
  const week = weekState(g, sets);
  const best = useMemo(() => bestForGroup(g, 5), [g]);
  const routines = useMemo(() => routinesForGroup(g), [g]);
  const total = useMemo(() => groupExercises(g).length, [g]);
  const keys = g.parts.map(([k]) => k);
  // xaritada qaysi tomonlarda ko'rinadi (ikkala tanada bir xil — testda tekshiriladi)
  const views = (['front', 'back'] as View2D[]).filter((v) => keys.some((k) => BODYMAP2D.male.paths[v][k]));
  const scaleMax = Math.max(100, ...best.map((b) => b.mvic));
  // shkala: 0 … tavsiyaning yuqori chegarasi (yoki undan ko'p bajarilgan set)
  const max = Math.max(week.target[1], sets);
  const pct = (v: number) => `${(Math.min(v, max) / max) * 100}%`;
  // hajm boshqa nomdagi guruhda sanalsa (trapetsiya → orqa, bilak → bitseps …) — shuni aytamiz
  const shared = GROUPS[g.vol].name !== g.title;

  return (
    <div className="page">
      <Head title={g.full} fallback={`/muscles/${g.id}`} />

      <div className="card mg-hero">
        <div className="mg-hero-body">
          <BodyMap2D views={[g.view]} fluid lit={keys} />
        </div>
        <div className="stack gap-10" style={{ minWidth: 0 }}>
          <p className="small">{g.about}</p>
          <div className="row wrap gap-6">
            <span className="tag">{g.parts.length === 1 ? 'Bitta qism' : `${g.parts.length} qism`}</span>
            <span className="tag">{views.length > 1 ? 'Old va orqa' : views[0] === 'front' ? 'Old tomon' : 'Orqa tomon'}</span>
          </div>
        </div>
      </div>

      {profile && (
        <section className="card mt-12 mg-week" aria-label="Bu hafta">
          <div className="row between gap-8">
            <span className="eyebrow">Bu hafta</span>
            <span className={`tag mg-state ${week.state}`}>{WEEK_STATE_TEXT[week.state]}</span>
          </div>
          <div className="mg-week-n mt-8">
            <b className="num">{sets}</b>
            <span className="muted num">
              set · tavsiya {week.target[0]}–{week.target[1]}
            </span>
          </div>
          <div className="mg-scale mt-12" aria-hidden="true">
            <i className="zone" style={{ left: pct(week.target[0]), width: `calc(${pct(week.target[1])} - ${pct(week.target[0])})` }} />
            <i className="fill" style={{ width: pct(sets) }} />
          </div>
          <div className="mg-scale-lbl tiny faint num" aria-hidden="true">
            <span style={{ left: 0 }}>0</span>
            <span style={{ left: pct(week.target[0]) }}>{week.target[0]}</span>
            <span style={{ left: pct(week.target[1]) }}>{week.target[1]}</span>
          </div>
          {shared && <p className="tiny faint mt-12">Haftalik set «{GROUPS[g.vol].name}» guruhi bilan birga sanaladi.</p>}
        </section>
      )}

      {best.length > 0 && (
        <section className="section">
          <div className="section-head">
            <h2>Eng samarali</h2>
            <span className="small muted">mushak faolligi</span>
          </div>
          <div className="stack gap-8">
            {best.map((b) => (
              <Link key={b.ex.id} to={`/exercise/${b.ex.id}`} className="ex-row">
                <ExerciseThumb ex={b.ex} size={48} />
                <span className="grow" style={{ minWidth: 0 }}>
                  <span className="ex-name">{b.ex.name}</span>
                  <span className="act-bar mt-6" aria-hidden="true" style={{ display: 'block' }}>
                    <i style={{ width: `${(Math.min(b.mvic, scaleMax) / scaleMax) * 100}%`, background: heatColor(b.mvic) }} />
                  </span>
                  <span className="tiny muted" style={{ display: 'block', marginTop: 4 }}>
                    {M3_INFO[b.part].name}
                  </span>
                </span>
                <span className="ex-meta num" style={{ color: heatColor(b.mvic) }} title={b.est ? 'Baho (to‘g‘ridan-to‘g‘ri o‘lchanmagan)' : 'Tadqiqotda o‘lchangan'}>
                  {b.est ? '≈' : ''}
                  {Math.round(b.mvic)}%
                </span>
              </Link>
            ))}
          </div>
          <p className="tiny faint mt-8">Mushakning shu mashqdagi elektr faolligi (EMG), maksimal ixtiyoriy qisqarishga nisbatan. ≈ — o‘xshash mashq yoki tadqiqotlar oralig‘i asosidagi baho.</p>
        </section>
      )}

      <section className="section">
        <div className="section-head">
          <h2>Qismlari</h2>
          <span className="small muted">bosing — batafsil</span>
        </div>
        <div className="stack gap-8">
          {g.parts.map(([k]) => (
            <Link key={k} to={`/muscle/${k}`} className="atlas-row">
              <MuscleThumb m={k} />
              <span className="grow" style={{ minWidth: 0 }}>
                <b className="small" style={{ display: 'block', lineHeight: 1.3 }}>
                  {M3_INFO[k].name}
                </b>
                <span className="tiny muted" style={{ display: 'block', marginTop: 2 }}>
                  {MUSCLE_GUIDE[k].short}
                </span>
              </span>
              <Icon name="right" size={18} style={{ color: 'var(--text-3)', flex: 'none' }} />
            </Link>
          ))}
        </div>
      </section>

      {routines.length > 0 && (
        <section className="section">
          <div className="section-head">
            <h2>Tayyor to‘plamlar</h2>
          </div>
          <div className="stack gap-12">
            {routines.map((r) => (
              <RoutineCard key={r.id} r={r} />
            ))}
          </div>
        </section>
      )}

      <Link to={`/muscles/${g.id}`} className="btn btn-primary btn-block mt-24">
        Barcha {total} ta mashq <Icon name="right" size={18} />
      </Link>
    </div>
  );
}

