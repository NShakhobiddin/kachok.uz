// Bitta mushak haqida qo'llanma: tana xaritasida ajratilgan holda, anatomiya, vazifa va EMG bo'yicha eng yaxshi mashqlar.
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BodyStage, viewOf, type BodyView } from '../components/BodyStage';
import { ExerciseThumb } from '../components/ExerciseThumb';
import { Fold, Note } from '../components/ui/Fold';
import { Icon } from '../components/ui/Icon';
import { groupOfMuscle } from '../data/bodyGroups';
import { EXERCISE_MAP } from '../data/exercises';
import { ATLAS_ORDER, bestExercises, MUSCLE_GUIDE, REGIONS } from '../data/muscleGuide';
import { isM3, M3_INFO } from '../data/muscles3d';
import { heatColor } from '../engine/activation';
import { useBack } from '../lib/useBack';
import { NotFound } from '../components/NotFound';
import { BackButton } from '../components/ui/BackButton';

export default function MuscleDetail() {
  const { key = '' } = useParams();
  const nav = useNavigate();
  const back = useBack(isM3(key) ? `/muscles/${groupOfMuscle(key)?.id ?? 'chest'}/info` : '/library?tab=muscles');
  const [viewOverride, setViewOverride] = useState<{ key: string; view: BodyView } | null>(null);
  if (!isM3(key)) return <NotFound text="Mushak topilmadi" />;
  const info = M3_INFO[key];
  const g = MUSCLE_GUIDE[key];
  const view = viewOverride?.key === key ? viewOverride.view : viewOf(key);
  const best = bestExercises(key, 6);
  const scaleMax = Math.max(100, ...best.map((b) => b.mvic));
  const i = ATLAS_ORDER.indexOf(key);
  const prev = ATLAS_ORDER[(i - 1 + ATLAS_ORDER.length) % ATLAS_ORDER.length];
  const next = ATLAS_ORDER[(i + 1) % ATLAS_ORDER.length];
  const region = REGIONS.find((r) => r.id === g.region)?.name;

  return (
    <div className="page">
      <div className="back-bar">
        <BackButton onClick={back} />
        <span className="eyebrow">Mushaklar atlasi · {region}</span>
      </div>
      <h1 className="display">{info.name}</h1>
      <p className="small muted mt-8">
        <i>{info.latin}</i>
      </p>

      <div className="card glow atlas-hero mt-16">
        <BodyStage
          lit={[key]}
          view={view}
          onView={(v) => setViewOverride({ key, view: v })}
          onSelect={(k) => k !== key && nav(`/muscle/${k}`, { replace: true })}
          label={`Tana xaritasi: ${info.name} ajratib ko‘rsatilgan`}
          hint="Boshqa mushakka bosing — unga o‘tasiz"
        />
      </div>

      <p className="lead mt-16">{g.short}</p>

      <section className="section">
        <div className="section-head">
          <h2>Eng ko‘p ishlatadigan mashqlar</h2>
          <span className="small muted">EMG, % MVIC</span>
        </div>
        <div className="stack gap-8">
          {best.map((b) => {
            const ex = EXERCISE_MAP[b.id];
            if (!ex) return null;
            return (
              <Link key={b.id} to={`/exercise/${b.id}`} className="ex-row">
                <ExerciseThumb ex={ex} size={48} />
                <span className="grow" style={{ minWidth: 0 }}>
                  <span className="ex-name">{ex.name}</span>
                  <span className="act-bar mt-6" aria-hidden="true" style={{ display: 'block' }}>
                    <i style={{ width: `${(Math.min(b.mvic, scaleMax) / scaleMax) * 100}%`, background: heatColor(b.mvic) }} />
                  </span>
                </span>
                <span className="ex-meta num" style={{ color: heatColor(b.mvic) }} title={b.est ? 'Baho (to‘g‘ridan-to‘g‘ri o‘lchanmagan)' : 'Tadqiqotda o‘lchangan'}>
                  {b.est ? '≈' : ''}
                  {Math.round(b.mvic)}%
                </span>
              </Link>
            );
          })}
        </div>
        <Note className="mt-4">Mushakning shu mashqdagi elektr faolligi, maksimal ixtiyoriy qisqarishga nisbatan. ≈ — o‘xshash mashq yoki tadqiqotlar oralig‘i asosidagi baho.</Note>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>Batafsil</h2>
          <span className="small muted">bosing — ochiladi</span>
        </div>
        <div className="fold-list">
          <Fold icon={<Icon name="target" size={18} />} title="Qayerda joylashgan" hint="Boshlanishi va birikish nuqtasi">
            <div className="stack gap-14">
              <p>{g.where}</p>
              <div className="attach">
                <div className="attach-row">
                  <span className="attach-dot" aria-hidden="true" />
                  <span>
                    <span className="eyebrow">Boshlanishi</span>
                    <span className="attach-text">{g.origin}</span>
                  </span>
                </div>
                <div className="attach-row">
                  <span className="attach-dot end" aria-hidden="true" />
                  <span>
                    <span className="eyebrow">Birikishi</span>
                    <span className="attach-text">{g.insertion}</span>
                  </span>
                </div>
              </div>
              <p className="tiny faint">Mushak qisqarganda birikish nuqtasi boshlanish nuqtasiga yaqinlashadi — harakat shu.</p>
            </div>
          </Fold>

          <Fold icon={<Icon name="bolt" size={18} />} title="Vazifasi" hint={`${g.actions.length} ta harakat · hayotda`}>
            <ul className="safe-list">
              {g.actions.map((a) => (
                <li key={a}>
                  <Icon name="check" size={16} />
                  <span>{a}</span>
                </li>
              ))}
            </ul>
            <p className="small muted mt-12">
              <b style={{ color: 'var(--text)' }}>Hayotda:</b> {g.daily}
            </p>
          </Fold>

          <Fold icon={<Icon name="hand" size={18} />} title="His qilish va cho‘zish" hint="Mashqda qanday sezish kerak">
            <div className="stack gap-14">
              <div>
                <div className="eyebrow accent">Mashqda his qilish</div>
                <p className="mt-6">{g.feel}</p>
              </div>
              <div className="divider" style={{ margin: 0 }} />
              <div>
                <div className="eyebrow">Cho‘zish</div>
                <p className="mt-6">{g.stretch}</p>
              </div>
            </div>
          </Fold>

          <Fold icon={<Icon name="alert" size={18} style={{ color: 'var(--yellow)' }} />} title="E’tibor bering" hint="Ko‘p uchraydigan xato va xavf">
            <p>{g.watch}</p>
          </Fold>

          {g.fact && (
            <Fold icon={<Icon name="spark" size={18} />} title="Bilasizmi?" hint="Qiziqarli fakt">
              <p>{g.fact}</p>
            </Fold>
          )}
        </div>
      </section>

      <nav className="grid-2 section" aria-label="Boshqa mushaklar">
        <Link to={`/muscle/${prev}`} replace className="card tight stack gap-4" style={{ color: 'inherit' }}>
          <span className="eyebrow">
            <Icon name="left" size={16} className="ico-inline" /> Oldingi
          </span>
          <span className="small strong">{M3_INFO[prev].name}</span>
        </Link>
        <Link to={`/muscle/${next}`} replace className="card tight stack gap-4" style={{ color: 'inherit', textAlign: 'right' }}>
          <span className="eyebrow">
            Keyingi <Icon name="right" size={16} className="ico-inline" />
          </span>
          <span className="small strong">{M3_INFO[next].name}</span>
        </Link>
      </nav>
      <p className="tiny faint mt-16">
        Anatomiya: OpenStax «Anatomy and Physiology 2e» (2022). Mashqlar reytingi — ilovadagi EMG tadqiqotlar jadvali. <Link to="/sources">Manbalar</Link>
      </p>
    </div>
  );
}
