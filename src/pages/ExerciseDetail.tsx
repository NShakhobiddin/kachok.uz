// Mashq sahifasi (GYMbos 08): tepada katta harakat, nom va bir qator izoh, uch bo'lim — Qanday / Xatolar / Mushak.
// Qolgan chuqur ma'lumot (xavfsizlik, mushak xaritasi va EMG, foyda, me'yorlar) — «Batafsil» ichida, yig'iq. Lime tugma bitta: «Dasturga qo‘shish».
import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { AddToProgram } from '../components/AddToProgram';
import { BenefitMap } from '../components/BenefitMap';
import { BodyMap2D, litFromActivation } from '../components/BodyMap2D';
import { LineChart } from '../components/charts';
import { MuscleActivation } from '../components/MuscleActivation';
import { PersonalSafetyNotice, SafetySection } from '../components/Safety';
import { riskOf, safetyFor } from '../data/safety';
import { useFullExercise } from '../data/katalog/hooks';
import { repdbMotion } from '../data/repdb';
import { ACTIVATION } from '../data/activation';
import { M3_INFO } from '../data/muscles3d';
import { ExerciseThumb } from '../components/ExerciseThumb';
import { ExerciseIllustration } from '../components/ExerciseIllustration';
import { ExerciseHero } from '../components/ExerciseMotion';
import { RepHero, useRepMotion } from '../components/RepMotion';
import { NetNeeded } from '../components/States';
import { ILLUSTRATIONS } from '../data/illustrations';
import { Figure } from '../components/figure/Figure';
import { StandardsTable } from '../components/StrengthLevels';
import { liftByExercise } from '../engine/standards';
import { activationFor } from '../engine/activation';
import { Fold } from '../components/ui/Fold';
import { SetMap } from '../components/SetMap';
import { Icon } from '../components/ui/Icon';
import { EQUIPMENT, MUSCLES } from '../data/catalog';
import { LIB_STRETCHES, exById } from '../data/exercises';
import { ROUTINES, routineExercises, routineMinutes } from '../data/routines';
import { alternatives } from '../engine/program';
import { fmtKg } from '../engine/progression';
import { exerciseSeries } from '../engine/stats';
import { fmtDate } from '../lib/date';
import { useBack } from '../lib/useBack';
import { usePrefersReducedMotion } from '../lib/hooks';
import { NotFound } from '../components/NotFound';
import { useStore } from '../store/useStore';
import type { Exercise, MuscleId } from '../types';
import { BackButton } from '../components/ui/BackButton';
import { SegPill } from '../components/ui/controls';
import { moveSeg } from '../lib/pageMotion';

const TABS = ['Qanday', 'Xatolar', 'Mushak'] as const;
type Tab = (typeof TABS)[number];

/** Yig'iq "Xavfsizlik" blokini ochib, unga o'tish */
function openSafety() {
  const el = document.getElementById('safety');
  el?.querySelector('details')?.setAttribute('open', '');
  el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/** «Ko‘krak», «Ko‘krak va dumba», «Son oldi, dumba va son orqasi» */
function muscleList(ids: MuscleId[]) {
  const n = ids.map((m, i) => (i ? MUSCLES[m].name.charAt(0).toLowerCase() + MUSCLES[m].name.slice(1) : MUSCLES[m].name));
  return n.length > 1 ? `${n.slice(0, -1).join(', ')} va ${n[n.length - 1]}` : (n[0] ?? '');
}

/** Rasmi yo'q mashq (zaxira): chizma animatsiya, xuddi shu ikki tugma bilan */
function FigureHero({ ex }: { ex: Exercise }) {
  const reduced = usePrefersReducedMotion();
  const [playing, setPlaying] = useState(!reduced);
  const [slow, setSlow] = useState(false);
  if (!ex.anim) return <StillHero ex={ex} />;
  return (
    <>
      <div className="mx-media mx-fig">
        <Figure spec={ex.anim} primary={ex.primary} secondary={ex.secondary} playing={playing} speed={slow ? 0.5 : 1} hero={1} title={`${ex.name} animatsiyasi`} />
      </div>
      <div className="mx-ctl">
        <button onClick={() => setSlow((s) => !s)} aria-pressed={slow}>
          {slow ? 'Oddiy tezlik' : 'Sekin'}
        </button>
        <button onClick={() => setPlaying((p) => !p)}>{playing ? 'To‘xtatish' : 'Ko‘rsatish'}</button>
      </div>
    </>
  );
}

/** figurasi yo‘q katalog mashqi, video ochilmadi: videoning birinchi kadri; u ham ochilmasa — neytral belgi */
function StillHero({ ex }: { ex: Exercise }) {
  const sex = useStore((s) => s.profile?.sex);
  const poster = repdbMotion(ex.id, sex)?.poster;
  const [bad, setBad] = useState(false);
  return (
    <div className="mx-media mx-fig">
      {poster && !bad ? (
        <img className="mx-media mx-rep" src={poster} alt={`${ex.name}: harakat`} crossOrigin="anonymous" onError={() => setBad(true)} />
      ) : (
        <Figure primary={ex.primary} secondary={ex.secondary} title={ex.name} />
      )}
    </div>
  );
}

export default function ExerciseDetail() {
  const { id } = useParams();
  const back = useBack('/library?tab=exercises');
  // katalog mashqining matnlari shu yerda yuklanadi (bir guruh — bir kichik fayl)
  const [ex, textLoading, textFailed] = useFullExercise(exById(id ?? ''));
  const profile = useStore((s) => s.profile);
  const logs = useStore((s) => s.logs);
  const [rep, repFail, repOff] = useRepMotion(ex?.id);
  const series = useMemo(() => (ex ? exerciseSeries(ex.id, logs) : []), [ex, logs]);
  const [tab, setTab] = useState<Tab>('Qanday');
  const { hash } = useLocation();
  // boshqa mashqqa o'tilganda (muqobil mashqlardan) — yana birinchi bo'lim
  useEffect(() => setTab('Qanday'), [ex?.id]);
  // /exercise/:id#safety — sahifa ochilib, tepaga qaytgandan keyin xavfsizlik bo'limiga o'tish
  useEffect(() => {
    if (hash !== '#safety') return;
    const t = setTimeout(openSafety, 350);
    return () => clearTimeout(t);
  }, [hash, ex?.id]);
  // mushak chiziqlari: mushaklar ilova guruhiga yig'iladi (eng kuchlisi), 4 tagacha
  const bars = useMemo(() => {
    if (!ex) return { list: [], est: false };
    const a = activationFor(ex);
    const by = new Map<MuscleId, number>();
    for (const m of a.list) {
      const g = M3_INFO[m.key].group;
      if (g) by.set(g, Math.max(by.get(g) ?? 0, m.mvic));
    }
    const top = Math.max(1, ...by.values());
    const strong = Math.min(60, top);
    const list = [...by]
      .sort((x, y) => y[1] - x[1])
      .slice(0, 4)
      .map(([g, v]) => ({ id: g, name: MUSCLES[g].name, word: v >= strong ? 'kuchli' : v >= 30 ? 'o‘rtacha' : 'yengil', w: Math.min(1, v / Math.max(100, top)) }));
    return { list, est: a.fallback };
  }, [ex]);
  if (!ex) return <NotFound text="Mashq topilmadi" />;

  const injuries = profile?.injuries ?? [];
  const safety = safetyFor(ex.id);
  const stretch = ex.kind === 'stretch';
  const ill = ILLUSTRATIONS[ex.id];
  const act = ACTIVATION[ex.id]?.muscles;
  // EMG bo'lsa — aniq mushaklar: 60% dan yuqori to'liq, 30–60% xira. Eng kuchli mushak 60% ga yetmasa (yelka ko'tarish, planka…), u baribir to'liq yonadi
  const top = act ? Math.max(0, ...Object.values(act).map((v) => v?.mvic ?? 0)) : 0;
  const map = act ? litFromActivation(act, Math.min(60, top)) : { primary: ex.primary, secondary: ex.secondary };
  const inRoutines = ROUTINES.filter((r) => r.items.some((i) => i.id === ex.id));
  const eqNames = [
    ...ex.equipment.map((e) => EQUIPMENT.find((x) => x.id === e)?.name),
    ex.equipmentAny ? ex.equipmentAny.map((e) => EQUIPMENT.find((x) => x.id === e)?.name).join(' yoki ') : null,
  ].filter(Boolean);
  const alts = stretch ? LIB_STRETCHES.filter((s) => s.id !== ex.id && s.primary.some((m) => ex.primary.includes(m))).slice(0, 6) : profile ? alternatives(ex.id, profile).slice(0, 6) : [];
  const lift = liftByExercise(ex.id);
  const best = series.length ? series.reduce((a, b) => (b.e1rm > a.e1rm ? b : a)) : null;
  const care = riskOf(ex) === 3 ? (safety?.failure === 'spot' ? ' Texnika muhim, sherik bilan qiling.' : ' Texnika muhim.') : '';
  // kardioda asosiy mushak yo‘q: maqsad — yurak va chidamlilik, ishlaydigan mushaklar alohida aytiladi
  const sub =
    ex.pattern === 'cardio'
      ? `Yurak va chidamlilik uchun. Ko‘proq ishlaydi: ${muscleList(ex.secondary.slice(0, 3)).toLowerCase()}.${care}`
      : `${muscleList(ex.primary)} ${stretch ? 'cho‘ziladi' : 'uchun'}.${care}`;
  const meta = [
    eqNames.length ? eqNames.map((n, i) => (i ? n!.charAt(0).toLowerCase() + n!.slice(1) : n)).join(', ') : stretch ? 'Gilamcha yoki pol' : 'O‘z vazni',
    stretch ? `${ex.hold ?? 30} soniya ${ex.flow ? 'ritmik bajaring' : 'ushlang'}${ex.perSide ? ', keyin ikkinchi tomon' : ''}` : `${['', 'oson', 'o‘rta', 'murakkab'][ex.level]} daraja`,
  ].join(' · ');
  const steps = [...ex.setup, ...ex.steps];

  return (
    <div className="page mx">
      <div className="mx-hero">
        {/* fokus tartibi: avval «Orqaga», keyin video boshqaruvi (tugma absolute — ko'rinishi o'zgarmaydi) */}
        <BackButton onClick={back} className="mx-back" />
        {rep ? (
          <RepHero key={rep.mp4} motion={rep} label={`${ex.name}: harakat`} onFail={repFail} />
        ) : repOff ? (
          <div className="mx-media mx-fig">
            <NetNeeded />
          </div>
        ) : ill ? (
          <ExerciseHero key={ex.id} ex={ex} ill={ill} />
        ) : (
          <FigureHero key={ex.id} ex={ex} />
        )}
      </div>

      <div className="mx-head">
        <h1>{ex.name}</h1>
        <p>{sub}</p>
      </div>

      <PersonalSafetyNotice ex={ex} injuries={injuries} />

      <div className="mx-tabs" role="tablist" aria-label="Bo‘limlar">
        <SegPill at={TABS.indexOf(tab)} n={TABS.length} />
        {TABS.map((t) => (
          <button key={t} role="tab" id={`mx-tab-${t}`} aria-selected={tab === t} aria-controls="mx-panel" className={tab === t ? 'on' : ''} onClick={() => moveSeg(TABS.indexOf(t) - TABS.indexOf(tab), () => setTab(t))}>
            {t}
          </button>
        ))}
      </div>

      <div className="mx-panel" id="mx-panel" role="tabpanel" aria-labelledby={`mx-tab-${tab}`}>
        {tab === 'Qanday' && (
          <>
            <p className="mx-meta">{meta}</p>
            {textLoading && !steps.length &&
              (textFailed ? (
                <p className="small muted row gap-6">
                  <Icon name="wifiOff" size={16} /> Bajarish tartibi uchun internet kerak — ulanganda o‘zi yuklanadi.
                </p>
              ) : (
                <p className="small muted">Yuklanmoqda…</p>
              ))}
            <ol className="mx-steps">
              {steps.map((s, i) => (
                <li key={i}>
                  <b>{i + 1}</b>
                  <span>{s}</span>
                </li>
              ))}
            </ol>
            {ex.breathing && (
              <p className="mx-tip">
                <Icon name="drop" size={18} />
                <span>
                  <b>Nafas.</b> {ex.breathing}
                </span>
              </p>
            )}
            {ex.cues.map((c) => (
              <p key={c} className="mx-tip">
                <Icon name="bolt" size={18} />
                <span>{c}</span>
              </p>
            ))}
          </>
        )}

        {tab === 'Xatolar' && (
          <ul className="mx-pairs">
            {ex.mistakes.flatMap((m, i) => [
              <li key={`ok${i}`} className="ok">
                <span className="mx-mark" aria-label="To‘g‘ri">
                  <Icon name="check" size={20} />
                </span>
                <span>
                  <b>{m.fix}</b>
                </span>
              </li>,
              <li key={`no${i}`} className="no">
                <span className="mx-mark" aria-label="Xato">
                  <Icon name="x" size={20} />
                </span>
                <span>
                  <b>{m.title}</b>
                  <small>{m.why}</small>
                </span>
              </li>,
            ])}
          </ul>
        )}

        {tab === 'Mushak' && (
          <>
            <div className="mx-mus">
              <BodyMap2D {...map} height={172} />
              <div className="mx-bars">
                {bars.list.map((b) => (
                  <div key={b.id} className="mx-bar">
                    <span className="mx-bar-h">
                      <b>{b.name}</b>
                      <span>{b.word}</span>
                    </span>
                    <span className="mx-track" role="img" aria-label={`${b.name}: ${b.word} ishlaydi`}>
                      <i style={{ width: `${Math.round(b.w * 100)}%` }} />
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <p className="mx-note">
              Chiziq — mushak qancha ishlaydi{bars.est ? ' (taxminiy baho)' : ''}. Ilmiy ma’lumot «Batafsil» ichida.
            </p>
          </>
        )}
      </div>

      <section className="section">
        <div className="section-head">
          <h2>Batafsil</h2>
        </div>
        <div className="fold-list">
          <SafetySection ex={ex} injuries={injuries} />
          {!stretch && (
            <Fold icon={<Icon name="pulse" size={18} />} title="Mushak faolligi" hint="Ilmiy ma’lumot: EMG, % MVIC va manbalar">
              <MuscleActivation ex={ex} />
            </Fold>
          )}
          {ill && (
            <Fold icon={<Icon name="eye" size={18} />} title="Rasmda texnika" hint="To‘g‘ri holat belgilari">
              <ExerciseIllustration ex={ex} ill={ill} layer="form" />
            </Fold>
          )}
          <Fold icon={<Icon name="heart" size={18} />} title="Sog‘liq uchun foydasi" hint={`${ex.benefits.length} ta foyda`}>
            <BenefitMap items={ex.benefits} generic={!stretch} />
          </Fold>
          {lift && (
            <Fold icon={<Icon name="trophy" size={18} />} title="Kuch me’yorlari" hint="Sizning darajangiz qayerda">
              <StandardsTable lift={lift.id} exName={lift.name} />
            </Fold>
          )}
        </div>
      </section>

      {best && best.e1rm > 0 && (
        <section className="section">
          <div className="section-head">
            <h2>Sizning natijangiz</h2>
            <span className="small muted">Eng og‘ir: {fmtKg(Math.round(best.e1rm * 10) / 10)} kg (1 marta)</span>
          </div>
          <div className="card">
            <LineChart label="1 marta ko‘tara oladigan vazn" series={series.map((s) => ({ t: new Date(s.date).getTime(), v: s.e1rm }))} unit="kg" fmtX={(t) => fmtDate(new Date(t))} />
            <p className="tiny faint mt-8">Taxminan — har mashg‘ulotdagi eng yaxshi setingizdan hisoblangan ({series.length} ta mashg‘ulot).</p>
          </div>
        </section>
      )}

      {inRoutines.length > 0 && (
        <section className="section">
          <div className="section-head">
            <h2>Tayyor mashg‘ulotlarda</h2>
          </div>
          <div className="stack gap-8">
            {inRoutines.map((r) => (
              <Link key={r.id} to={`/routine/${r.id}`} className="card tight row gap-12" style={{ color: 'inherit' }}>
                <SetMap exercises={routineExercises(r).map((x) => x.ex)} height={46} className="set-map set-map-xs" />
                <span className="grow small strong" style={{ minWidth: 0 }}>
                  {r.title}
                </span>
                <span className="tiny muted num">{routineMinutes(r)} daq</span>
                <Icon name="right" size={16} style={{ color: 'var(--text-3)' }} />
              </Link>
            ))}
          </div>
        </section>
      )}

      {alts.length > 0 && (
        <section className="section">
          <div className="section-head">
            <h2>{stretch ? 'O‘xshash cho‘zilishlar' : 'Muqobil mashqlar'}</h2>
          </div>
          <div className="hscroll">
            {alts.map((a) => (
              <Link key={a.id} to={`/exercise/${a.id}`} className="card tight stack gap-8" style={{ width: 150, color: 'inherit' }}>
                <ExerciseThumb ex={a} size={124} />
                <span className="small strong" style={{ lineHeight: 1.25 }}>
                  {a.name}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {!stretch && <AddToProgram ex={ex} />}
    </div>
  );
}
