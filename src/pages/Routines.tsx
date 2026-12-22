// Tayyor to'plam sahifasi (/routine/:id): mashqlar foydalanuvchining jihozi va cheklovlariga moslab ko'rsatiladi, «Boshlash» —
// oddiy mashg'ulot (cho'zilish — taymerli rejim). Foydalanuvchining o'z to'plami ham shu manzilda ochiladi: nomi, mashqlari
// va tartibi tahrirlanadi. /routines — endi faqat haftalik tayyor dasturlar; to'plamlar «Mashqlar → To‘plamlar»da.
import { useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { DayEditor } from '../components/DayEditor';
import { ExerciseThumb } from '../components/ExerciseThumb';
import { NotFound } from '../components/NotFound';
import { NeedTags, SET_LEVEL, eqName } from '../components/SetsHub';
import { SetMap } from '../components/SetMap';
import { Icon } from '../components/ui/Icon';
import { Sheet, afterSheetClosed } from '../components/ui/Sheet';
import { Unfold } from '../components/ui/Unfold';
import { EXERCISE_MAP } from '../data/exercises';
import { PROGRAM_TEMPLATES, TEMPLATE_WEEK, isCurrentTemplate, recommendTemplates, templatePatch, templateTitle, type ProgramTemplate } from '../data/programTemplates';
import { ROUTINE_MAP, holdSec, routineMinutes, type Routine } from '../data/routines';
import { DEFAULT_DAYS, manualPlanned, swapPlanned } from '../engine/program';
import { cautious } from '../engine/rules';
import { fmtDose, inMinutes } from '../engine/progression';
import { personalSafety } from '../engine/safety';
import { DAYS_SHORT, isoDate } from '../lib/date';
import { fx } from '../lib/fx';
import { leaveWith } from '../lib/pageMotion';
import { quoted } from '../lib/plainTitle';
import { GROUP_INFO, MAX_MY_EXERCISES, MAX_MY_ROUTINES, MY_TITLE_MAX, copyOfRoutine, careRoutines, groupOf, isSetGroup, legacySet, myRoutineExercises, myRoutineMinutes, notForHealth, routineRows, setHref, skipped } from '../lib/sets';
import { useBack } from '../lib/useBack';
import { useStore } from '../store/useStore';
import type { Exercise, MyRoutine, PlannedExercise } from '../types';
import { BackButton } from '../components/ui/BackButton';

/** Haftalik tayyor dasturlar. Avvalgi bo'limlar (uyda, sog'liq, cho'zilish) «To‘plamlar»ga ko'chgan — eski havolalar o'sha yerga yo'naltiriladi */
export default function Routines() {
  const [params] = useSearchParams();
  const tab = params.get('tab');
  const back = useBack('/library?tab=sets');
  const legacy = legacySet(tab);
  if (tab !== 'programs') return <Navigate to={legacy ? `/library?${new URLSearchParams(legacy)}` : isSetGroup(tab) ? `/library?set=${tab}` : '/library?tab=sets'} replace />;
  return (
    <div className="page">
      <div className="back-bar">
        <BackButton onClick={back} />
        <span className="eyebrow">Haftalik reja</span>
      </div>
      <h1 className="display">Tayyor dasturlar</h1>
      <p className="small muted mt-12">Tanlasangiz, mashqlar jihozingiz, darajangiz va cheklovlaringizga qarab tuziladi.</p>
      <ProgramList />
    </div>
  );
}

/** Haftalik dasturlar: «Haftasiga necha kun?» slayderi bo'yicha saralanadi, joriy (yoki profilga eng mosi) tepada;
 *  boshqa kun sonidagilar yig'ma ro'yxatda. Kartani bossa — batafsil va «Shu dasturni boshlash» */
const DAY_MIN = 2;
const DAY_MAX = 6;
/** slayder nuqtasining joyi: tutqich (28px) markazi 14px dan (100% − 14px) gacha yuradi */
const dayPos = (n: number) => `calc(14px + (100% - 28px) * ${(n - DAY_MIN) / (DAY_MAX - DAY_MIN)})`;

function ProgramList() {
  const profile = useStore((s) => s.profile);
  const program = useStore((s) => s.program);
  const updateProfile = useStore((s) => s.updateProfile);
  const regenerate = useStore((s) => s.regenerate);
  const nav = useNavigate();
  const [pick, setPick] = useState<ProgramTemplate | null>(null);
  const [days, setDays] = useState(() => Math.min(DAY_MAX, Math.max(DAY_MIN, profile?.daysPerWeek ?? 3)));
  const [more, setMore] = useState(false);
  const list = profile ? recommendTemplates(profile) : PROGRAM_TEMPLATES;
  const isCur = (t: ProgramTemplate) => !!profile && isCurrentTemplate(t, profile, program);
  const anyCur = list.some(isCur);
  // aynan shu kun sonidagilar; bunday dastur bo'lmasa (masalan, 5 kun) — eng yaqin kun sonidagilar
  const gap = Math.min(...list.map((t) => Math.abs(t.days - days)));
  const shown = list.filter((t) => Math.abs(t.days - days) === gap).sort((a, b) => Number(isCur(b)) - Number(isCur(a)) || a.days - b.days);
  const rest = list.filter((t) => !shown.includes(t)).sort((a, b) => a.days - b.days);
  const near = [...new Set(shown.map((t) => t.days))].sort((a, b) => a - b);

  const card = (t: ProgramTemplate) => {
    const cur = isCur(t);
    const rec = !!profile && t.id === list[0].id;
    const eye = cur && rec ? 'Sizga mos · joriy' : cur ? 'Joriy' : rec ? 'Sizga mos' : '';
    const w = TEMPLATE_WEEK[t.id] ?? { letters: 'B'.repeat(t.days), tone: 'a' as const, legend: [] };
    // hafta kunlari: dastur tanlansa profildagi kunlar saqlanadi (soni to'g'ri kelsa), aks holda standart kunlar
    const wd = profile && profile.trainingDays.length === t.days ? [...profile.trainingDays].sort((a, b) => a - b) : DEFAULT_DAYS[t.days] ?? [];
    return (
      <button key={t.id} className={`tp-card${cur || (rec && !anyCur) ? ' on' : ''}`} onClick={() => setPick(t)}>
        {eye && <span className="tp-eye">{eye}</span>}
        <span className="tp-top">
          <b>{templateTitle(t)}</b>
          <span className="tp-meta">
            {t.days} kun · {t.level}
          </span>
        </span>
        <span className="tp-wk" aria-hidden="true">
          {DAYS_SHORT.map((dn, d) => {
            const k = wd.indexOf(d);
            return (
              <span key={dn}>
                <i className={k >= 0 ? `t-${w.tone}` : undefined}>{k >= 0 ? w.letters[k] : ''}</i>
                {dn}
              </span>
            );
          })}
        </span>
        <span className="sr-only">Mashg‘ulot kunlari: {wd.map((d) => DAYS_SHORT[d]).join(', ')}.</span>
        {w.legend.length > 0 && (
          <span className="tp-lg">
            {w.legend.map(([l, txt], i) => (
              <span key={l}>
                {i > 0 && ' · '}
                <em>{l}</em> — {txt}
              </span>
            ))}
          </span>
        )}
      </button>
    );
  };

  return (
    <>
      <div className="tp-days mt-16">
        <div className="tp-dh">
          <h2 className="tp-dq" id="tp-dq">
            Haftasiga necha kun?
          </h2>
          <span className="tp-dv">
            <b className="num">{days}</b> kun
          </span>
        </div>
        <div className="tp-sl">
          <span className="tp-tr" />
          <span className="tp-fi" style={{ width: dayPos(days) }} />
          {[2, 3, 4, 5, 6].map((n) => (
            <span key={n} className={`tp-st${n <= days ? ' y' : ''}`} style={{ left: dayPos(n) }} />
          ))}
          <input type="range" min={DAY_MIN} max={DAY_MAX} step={1} value={days} onChange={(e) => setDays(Number(e.target.value))} aria-labelledby="tp-dq" aria-valuetext={`${days} kun`} />
          <span className="tp-nums" aria-hidden="true">
            {[2, 3, 4, 5, 6].map((n) => (
              <span key={n} className={n === days ? 'y' : undefined} style={{ left: dayPos(n) }} onClick={() => setDays(n)}>
                {n}
              </span>
            ))}
          </span>
        </div>
        <span className="tp-sub">Tutqichni suring — dasturlar shu zahoti saralanadi</span>
      </div>
      <div className="stack gap-12 mt-12" aria-live="polite">
        {gap > 0 && (
          <p className="tiny muted">
            {days} kunlik tayyor dastur yo‘q — eng yaqinlari: {near.join(' va ')} kun.
          </p>
        )}
        {shown.map(card)}
        {rest.length > 0 && (
          <button className="tp-more" aria-expanded={more} onClick={() => setMore((v) => !v)}>
            Boshqa kun sonidagi {rest.length} ta dastur
            <Icon name="down" size={16} style={more ? { transform: 'rotate(180deg)' } : undefined} />
          </button>
        )}
        <Unfold open={more} gap={12} className="stack gap-12">
          {rest.map(card)}
        </Unfold>
      </div>
      <Sheet open={!!pick} onClose={() => setPick(null)} label="Dastur">
        {pick && (
          <div className="stack gap-12">
            <h3 className="title">{pick.name}</h3>
            <span className="tiny faint">{pick.author}</span>
            <p className="small">
              <b>Kimga:</b> {pick.who}
            </p>
            <p className="small">
              <b>Qanday ishlaydi:</b> {pick.how}
            </p>
            {profile ? (
              isCurrentTemplate(pick, profile, program) ? (
                <p className="notice good small">
                  <Icon name="check" size={18} /> <span>Hozir shu dastur bo‘yicha shug‘ullanyapsiz.</span>
                </p>
              ) : (
                <>
                  <p className="tiny muted">
                    Haftasiga {pick.days} kun bo‘ladi. Dastur qayta tuziladi: qo‘lda qilgan o‘zgarishlaringiz o‘chadi, mashg‘ulot tarixi saqlanadi.
                  </p>
                  <button
                    className="btn btn-primary btn-block"
                    onClick={() => {
                      updateProfile(templatePatch(pick, profile));
                      regenerate();
                      setPick(null);
                      nav('/');
                    }}
                  >
                    Shu dasturni boshlash
                  </button>
                </>
              )
            ) : (
              <Link to="/onboarding" className="btn btn-primary btn-block">
                Avval profil yarating
              </Link>
            )}
          </div>
        )}
      </Sheet>
    </>
  );
}

const range = (a: number, b: number) => (a === b ? `${a}` : `${a}–${b}`);
/** Dam: «45 s», «1,5 daq», «2 daq» */
const restLabel = (s: number) => (s < 60 ? `${s} s` : `${String(Math.round(s / 6) / 10).replace('.', ',')} daq`);
/** Mashqning me'yori: «3 × 10–12», «2 × 30–45 s», «30 daqiqa», «3 × 12 · har tomonga» */
function dose(pe: PlannedExercise, ex: Exercise) {
  if (inMinutes(ex)) return `${pe.sets > 1 ? `${pe.sets} × ` : ''}${fmtDose(ex, pe.repMin, pe.repMax)}`;
  return `${pe.sets} × ${range(pe.repMin, pe.repMax)}${ex.timed ? ' s' : ''}${ex.unilateral ? ' · har tomonga' : ''}`;
}

/** /routine/:id — tayyor to'plam yoki foydalanuvchining o'z to'plami */
export function RoutineView() {
  const { id = '' } = useParams();
  const mine = useStore((s) => (Object.prototype.hasOwnProperty.call(s.myRoutines, id) ? s.myRoutines[id] : undefined));
  const r = ROUTINE_MAP[id];
  if (r) return <PresetView r={r} />;
  if (mine) return <MyView m={mine} />;
  return <NotFound text="To‘plam topilmadi" />;
}

/** Tayyor to'plam: mashqlar ro'yxati va boshlash */
function PresetView({ r }: { r: Routine }) {
  const nav = useNavigate();
  const back = useBack(setHref(r));
  const seenNotes = useStore((s) => s.seenNotes);
  const markNote = useStore((s) => s.markNote);
  const [ack, setAck] = useState(false);
  const active = useStore((s) => s.active);
  const profile = useStore((s) => s.profile);
  const myRoutines = useStore((s) => s.myRoutines);
  const saveMyRoutine = useStore((s) => s.saveMyRoutine);
  const startWorkout = useStore((s) => s.startWorkout);
  const readiness = useStore((s) => s.readiness[isoDate()]);
  const rows = useMemo(() => routineRows(r, profile), [r, profile]);
  const stretch = r.kind === 'stretch';
  const missing = profile && r.kind !== 'gym' ? r.needs.filter((n) => !profile.equipment.includes(n)) : [];
  // sog'liq to'plamida skameyka faqat qo'lga tayanch: stul ham bo'ladi (zaldagi yotib jim uchun emas)
  const chair = r.kind === 'health' && missing.includes('bench');
  const swapped = rows.filter((x) => x.from).length;
  const noGear = rows.filter((x) => x.blocked === 'equipment').length;
  const injuries = profile?.injuries ?? [];
  const limits = profile && cautious(profile) ? (injuries.length ? 'cheklov va sog‘lig‘ingiz' : 'sog‘lig‘ingiz') : 'cheklovlaringiz';
  const plan = rows.filter((x) => !skipped(x)).map((x) => x.pe);
  // sog'liq so'rovnomasida «ha» bor va to'plamning kamida yarmi mos kelmaydi (interval, sakrash, og'ir shtanga)
  const heavy = notForHealth(r, profile);
  const instead = heavy && profile ? careRoutines(profile)[0] : undefined;
  // dam hamma mashqda bir xil bo'lsa — sarlavhada, aks holda har qatorda
  const rests = new Set(plan.map((pe) => pe.restSec));
  const oneRest = rests.size === 1 ? plan[0].restSec : null;
  const busy = !stretch && !!active;
  const h = r.health;
  // sog'liq to'plamida: birinchi marta ogohlantirishlar o'qilganini tasdiqlash
  const acked = !h || ack || seenNotes.includes(`health-ack:${r.id}`);
  // cho'zilish (taymerli) va sog'liq (shifokor tavsiyasi) to'plamlaridan nusxa olinmaydi
  const copyable = !stretch && !h && !!profile;
  const full = Object.keys(myRoutines).length >= MAX_MY_ROUTINES;

  const start = () => {
    if (stretch) return nav(`/stretch/${r.id}`);
    fx('start');
    leaveWith(
      () => startWorkout(null, plan, readiness, undefined, r.title, r.id),
      () => nav('/workout'),
    );
  };
  const copy = () => {
    const m = copyOfRoutine(r, profile, Object.values(myRoutines));
    if (saveMyRoutine(m)) nav(`/routine/${m.id}`);
  };

  return (
    <div className="page">
      <div className="back-bar">
        <BackButton onClick={back} />
        <span className="eyebrow">{r.mom ? `${r.mom.phase === 'pre' ? 'Homiladorlik' : 'Tug‘ruqdan keyin'} · ${r.mom.weeks}` : GROUP_INFO[groupOf(r)].title}</span>
      </div>
      <SetMap exercises={rows.map((x) => x.ex)} height={200} className="set-map set-map-l" />
      <h1 className="display">{r.title}</h1>
      <p className="muted mt-8">{r.about}</p>
      <div className="row wrap gap-6 mt-12">
        <span className="tag num">
          <Icon name="clock" size={12} /> ~{routineMinutes(r)} daqiqa
        </span>
        <span className="tag">{SET_LEVEL[r.level]}</span>
        <NeedTags r={r} />
      </div>
      {r.basis && <p className="tiny faint mt-12">Asos: {r.basis}</p>}

      {h && <HealthBlock h={h} />}

      {missing.length > 0 && (
        <div className="notice warn mt-12">
          <Icon name="info" />
          <span>
            Jihozlaringiz ro‘yxatida {missing.map(eqName).join(', ')} yo‘q.{missing.includes('box') && ' Platforma o‘rniga zinapoya pog‘onasi yoki mustahkam quti ham bo‘ladi.'}
            {chair && ' Skameyka o‘rniga mustahkam stul ham bo‘ladi.'}
            {missing.some((n) => n !== 'box' && !(chair && n === 'bench')) && ' Jihoz bilan bajarilgani ma’qul; bo‘lmasa mashqlarni o‘z vazningiz bilan qiling.'}
          </span>
        </div>
      )}
      {heavy && (
        <div className="notice warn mt-12">
          <Icon name="alert" />
          <span>
            Bu to‘plam siz uchun og‘ir: sog‘liq so‘rovnomangizga ko‘ra ko‘p mashqi mos emas. Shifokor ruxsatisiz boshlamang.
            {instead && (
              <Link className="notice-link" to={`/routine/${instead.id}`}>
                O‘rniga: {instead.title}
              </Link>
            )}
          </span>
        </div>
      )}
      {swapped > 0 && (
        <div className="notice info mt-12">
          <Icon name="swap" />
          <span>{swapped} ta mashq {r.kind === 'gym' ? `zalingizdagi jihoz va ${limits}ga` : `${limits}ga`} qarab eng yaqin muqobiliga almashtirildi.</span>
        </div>
      )}
      {noGear > 0 && (
        <div className="notice warn mt-12">
          <Icon name="info" />
          <span>
            {noGear} ta mashq uchun jihozingiz yo‘q va o‘xshash muqobili topilmadi. Zalda bajaring yoki nusxa olib, o‘sha mashqlarni o‘zingiz almashtiring.{' '}
            <Link to="/library?set=strength&at=home">Uyda bajariladigan to‘plamlar</Link>
          </span>
        </div>
      )}

      <section className="section">
        <div className="section-head">
          <h2>{stretch ? 'Pozalar' : 'Mashqlar'}</h2>
          {!stretch && oneRest !== null && <span className="small muted">setlar orasida {restLabel(oneRest)} dam</span>}
        </div>
        <div className="stack gap-8">
          {rows.map(({ item, ex, from, blocked, pe }, i) => (
            <Link key={`${ex.id}-${i}`} to={`/exercise/${ex.id}`} className="card tight row gap-12" style={{ color: 'inherit', opacity: skipped({ blocked }) ? 0.6 : 1 }}>
              <ExerciseThumb ex={ex} size={60} />
              <div className="grow" style={{ minWidth: 0 }}>
                <div className="strong" style={{ lineHeight: 1.25 }}>
                  {i + 1}. {ex.name}
                </div>
                <div className="small muted num mt-4">
                  {stretch ? `${holdSec(item, ex)} s${ex.perSide ? ' · har tomonga' : ''}` : dose(pe, ex)}
                  {!stretch && oneRest === null && ` · dam ${restLabel(pe.restSec)}`}
                  {pe.scheme === 'linear' && ' · har safar vazn qo‘shiladi'}
                </div>
                {from && <div className="tiny faint mt-4">{quoted(from.name)} o‘rniga</div>}
                {blocked === 'equipment' && (
                  <div className="tiny mt-4" style={{ color: 'var(--yellow)' }}>
                    Jihozlaringiz ro‘yxatida yo‘q
                  </div>
                )}
                {skipped({ blocked }) && (
                  <div className="tiny mt-4" style={{ color: 'var(--red)' }}>
                    {blocked === 'health' ? 'Sog‘lig‘ingizga mos emas' : 'Cheklovingizga mos emas'} — o‘tkazib yuboriladi
                  </div>
                )}
                {!blocked && injuries.length > 0 && personalSafety(ex, injuries).level === 'caution' && (
                  <div className="tiny mt-4" style={{ color: 'var(--yellow)' }}>
                    Cheklovingiz bor — ehtiyotkorlik bilan
                  </div>
                )}
              </div>
              <Icon name="right" size={18} style={{ color: 'var(--text-3)' }} />
            </Link>
          ))}
        </div>
      </section>

      {h?.extras && (
        <section className="section">
          <div className="section-head">
            <h2>Qo‘shimcha</h2>
          </div>
          <div className="stack gap-8">
            {h.extras.map((x) => (
              <div key={x.title} className="card tight stack gap-4">
                <b className="small">{x.title}</b>
                <span className="small muted">{x.text}</span>
              </div>
            ))}
          </div>
        </section>
      )}
      {h?.stretch && ROUTINE_MAP[h.stretch] && (
        <Link to={`/routine/${h.stretch}`} className="card row gap-12 mt-12" style={{ color: 'inherit' }}>
          <Icon name="spine" size={20} style={{ color: 'var(--accent)', flex: 'none' }} />
          <div className="grow">
            <div className="small strong">Keyin: {ROUTINE_MAP[h.stretch].title}</div>
            <div className="tiny muted">Cho‘zilish · ~{routineMinutes(ROUTINE_MAP[h.stretch])} daqiqa</div>
          </div>
          <Icon name="right" size={18} style={{ color: 'var(--text-3)' }} />
        </Link>
      )}

      {h ? (
        <p className="tiny faint mt-12">Bu to‘plam ma’lumot uchun va davolash o‘rnini bosmaydi. Og‘riq kuchaysa yoki yangi belgi paydo bo‘lsa — to‘xtating va shifokorga murojaat qiling.</p>
      ) : stretch ? (
        <p className="tiny faint mt-12">Og‘riq, uvishish yoki karaxtlik sezsangiz — pozadan chiqing. Jarohat yoki homiladorlikda shifokor bilan maslahatlashing.</p>
      ) : r.kind === 'cardio' ? (
        <p className="tiny faint mt-12">Avval 3–5 daqiqa yengil isining. Bosh aylansa, ko‘krakda og‘riq yoki noodatiy hansirash bo‘lsa — darhol to‘xtating.</p>
      ) : profile && cautious(profile) ? (
        <p className="tiny faint mt-12">Har setni kamida 3 marta zaxira qoldirib tugating va nafasni ushlab turmang. Bosh aylansa, ko‘krakda og‘riq yoki noodatiy hansirash bo‘lsa — darhol to‘xtating.</p>
      ) : (
        <p className="tiny faint mt-12">Har setni texnika buzilmaguncha bajaring: oxirgi 1–2 takror og‘ir, lekin toza bo‘lsin. Osonlashsa — takrorni yoki og‘irlikni oshiring.</p>
      )}

      {copyable &&
        (full ? (
          <p className="tiny faint mt-12">O‘z to‘plamlaringiz soni chegaraga yetgan ({MAX_MY_ROUTINES} ta) — nusxa olish uchun keraksizini o‘chiring.</p>
        ) : (
          <button className="btn btn-ghost btn-block mt-12" onClick={copy}>
            <Icon name="edit" size={18} /> Nusxa olib o‘zgartirish
          </button>
        ))}

      <div className="sticky-cta">
        {busy ? (
          <Link to="/workout" className="btn btn-primary btn-xl btn-block">
            Tugallanmagan mashg‘ulotni davom ettirish
          </Link>
        ) : !acked ? (
          <label className="card row gap-12" style={{ alignItems: 'flex-start', cursor: 'pointer' }}>
            <input
              type="checkbox"
              style={{ width: 22, height: 22, marginTop: 2, flex: 'none' }}
              onChange={(e) => {
                if (!e.target.checked) return;
                setAck(true);
                markNote(`health-ack:${r.id}`);
              }}
            />
            <span className="small">«Avval shifokor bilan» bandidagi holatlar menda yo‘q yoki shifokor ruxsat bergan; «Darhol to‘xtating» belgilarini o‘qidim.</span>
          </label>
        ) : (
          <button className="btn btn-primary btn-xl btn-block" onClick={start} disabled={!stretch && plan.length === 0}>
            <Icon name="play" size={18} /> Boshlash
          </button>
        )}
      </div>
    </div>
  );
}

/** Foydalanuvchining o'z to'plami: nom, mashqlar (almashtirish, set va takror, tartib, o'chirish, qo'shish) va boshlash */
function MyView({ m }: { m: MyRoutine }) {
  const nav = useNavigate();
  const back = useBack('/library?set=mine');
  const profile = useStore((s) => s.profile);
  const active = useStore((s) => s.active);
  const saveMyRoutine = useStore((s) => s.saveMyRoutine);
  const removeMyRoutine = useStore((s) => s.removeMyRoutine);
  const startWorkout = useStore((s) => s.startWorkout);
  const readiness = useStore((s) => s.readiness[isoDate()]);
  const [renaming, setRenaming] = useState(false);
  const [name, setName] = useState(m.title);
  const [removing, setRemoving] = useState(false);
  const items = myRoutineExercises(m);
  const from = m.from ? ROUTINE_MAP[m.from] : undefined;
  // bir bosishda bir nechta mashq qo'shilganda har biri oxirgi saqlangan holat ustiga yoziladi
  const update = (fn: (list: PlannedExercise[]) => PlannedExercise[]) => {
    const cur = useStore.getState().myRoutines[m.id];
    if (cur) saveMyRoutine({ ...cur, exercises: fn(cur.exercises) });
  };

  const start = () => {
    fx('start');
    leaveWith(
      () => startWorkout(null, items.map((x) => x.pe), readiness, undefined, m.title),
      () => nav('/workout'),
    );
  };

  return (
    <div className="page">
      <div className="back-bar">
        <BackButton onClick={back} />
        <span className="eyebrow grow">Mening to‘plamim</span>
        <button className="icon-btn" onClick={() => (setName(m.title), setRenaming(true))} aria-label="Nomini o‘zgartirish">
          <Icon name="edit" size={20} />
        </button>
        <button className="icon-btn" onClick={() => setRemoving(true)} aria-label="To‘plamni o‘chirish">
          <Icon name="trash" size={20} />
        </button>
      </div>
      {items.length > 0 && <SetMap exercises={items.map((x) => x.ex)} height={200} className="set-map set-map-l" />}
      <h1 className="display">{m.title}</h1>
      <div className="row wrap gap-6 mt-12">
        {items.length > 0 && (
          <span className="tag num">
            <Icon name="clock" size={12} /> ~{myRoutineMinutes(m)} daqiqa
          </span>
        )}
        <span className="tag num">{items.length} ta mashq</span>
      </div>
      {from && (
        <p className="tiny faint mt-12">
          Asosi: <Link to={`/routine/${from.id}`}>{from.title}</Link>
        </p>
      )}

      <section className="section">
        <div className="section-head">
          <h2>Mashqlar</h2>
          {m.exercises.length >= MAX_MY_EXERCISES && <span className="small muted">eng ko‘pi {MAX_MY_EXERCISES} ta</span>}
        </div>
        {profile ? (
          <DayEditor
            day={{ id: m.id, title: m.title, focus: '', weekday: 0, exercises: m.exercises, estMin: 0 }}
            profile={profile}
            emptyText="To‘plam hali bo‘sh — mashqlarni tanlang."
            canAdd={m.exercises.length < MAX_MY_EXERCISES}
            onSwap={(i, exId) => update((list) => list.map((pe, k) => (k === i && EXERCISE_MAP[exId] ? swapPlanned(pe, EXERCISE_MAP[exId], profile) : pe)))}
            onUpdate={(i, patch) => update((list) => list.map((pe, k) => (k === i ? { ...pe, ...patch } : pe)))}
            onRemove={(i) => update((list) => list.filter((_, k) => k !== i))}
            onAdd={(exId) => update((list) => (EXERCISE_MAP[exId] ? [...list, manualPlanned(EXERCISE_MAP[exId], profile)] : list))}
            onMove={(i, d) =>
              update((list) => {
                const j = i + d;
                if (j < 0 || j >= list.length) return list;
                const next = [...list];
                [next[i], next[j]] = [next[j], next[i]];
                return next;
              })
            }
          />
        ) : (
          <div className="stack gap-8">
            {items.map(({ pe, ex }, i) => (
              <Link key={`${ex.id}-${i}`} to={`/exercise/${ex.id}`} className="card tight row gap-12" style={{ color: 'inherit' }}>
                <ExerciseThumb ex={ex} size={60} />
                <div className="grow" style={{ minWidth: 0 }}>
                  <div className="strong" style={{ lineHeight: 1.25 }}>
                    {i + 1}. {ex.name}
                  </div>
                  <div className="small muted num mt-4">{dose(pe, ex)}</div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
      <p className="tiny faint mt-12">Qalamcha — set, takror, dam va ro‘yxatdagi o‘rni; ikki tomonlama strelka — mashqni muqobiliga almashtirish. O‘zgarishlar darhol saqlanadi.</p>

      {items.length > 0 && (
        <div className="sticky-cta">
          {active ? (
            <Link to="/workout" className="btn btn-primary btn-xl btn-block">
              Tugallanmagan mashg‘ulotni davom ettirish
            </Link>
          ) : (
            <button className="btn btn-primary btn-xl btn-block" onClick={start}>
              <Icon name="play" size={18} /> Boshlash
            </button>
          )}
        </div>
      )}

      <Sheet open={renaming} onClose={() => setRenaming(false)} label="To‘plam nomi">
        {renaming && (
          <form
            className="stack gap-12"
            onSubmit={(e) => {
              e.preventDefault();
              if (name.trim()) saveMyRoutine({ ...m, title: name });
              setRenaming(false);
            }}
          >
            <h3 className="title">To‘plam nomi</h3>
            <input className="input" value={name} maxLength={MY_TITLE_MAX} onChange={(e) => setName(e.target.value)} aria-label="To‘plam nomi" autoFocus />
            <button className="btn btn-primary btn-block" disabled={!name.trim()}>
              Saqlash
            </button>
          </form>
        )}
      </Sheet>

      <Sheet open={removing} onClose={() => setRemoving(false)} label="To‘plamni o‘chirish">
        {removing && (
          <div className="stack gap-12">
            <h3 className="title">«{m.title}» o‘chirilsinmi?</h3>
            <p className="small muted">To‘plam ro‘yxatdan olib tashlanadi. Shu to‘plam bilan qilingan mashg‘ulotlar tarixda qoladi.</p>
            <div className="row gap-8">
              <button className="btn btn-secondary grow" onClick={() => setRemoving(false)}>
                Bekor qilish
              </button>
              <button
                className="btn btn-danger grow"
                onClick={() => {
                  const id = m.id;
                  setRemoving(false);
                  // oynaning tarixdagi belgisi olib tashlangach almashtiramiz — aks holda «Orqaga» o‘chirilgan to‘plam sahifasiga qaytarardi
                  afterSheetClosed(() => {
                    nav('/library?set=mine', { replace: true });
                    removeMyRoutine(id);
                  });
                }}
              >
                O‘chirish
              </button>
            </div>
          </div>
        )}
      </Sheet>
    </div>
  );
}

/** Sog'liq to'plami: holat, asos, kimga, ehtiyot, to'xtash belgilari va qancha */
function HealthBlock({ h }: { h: NonNullable<Routine['health']> }) {
  return (
    <div className="stack gap-8 mt-16">
      <div className="card tight stack gap-6">
        <span className="eyebrow accent">{h.condition}</span>
        <span className="small">
          <b>Asos:</b> {h.source}
        </span>
        <span className="small">
          <b>Qancha:</b> {h.freq}
        </span>
      </div>
      <div className="card tight stack gap-6">
        <b className="small">Kimga mos</b>
        {h.who.map((x) => (
          <span key={x} className="small muted row gap-8" style={{ alignItems: 'flex-start' }}>
            <Icon name="check" size={15} style={{ color: 'var(--accent)', flex: 'none', marginTop: 2 }} /> {x}
          </span>
        ))}
      </div>
      <div className="notice warn small" style={{ alignItems: 'flex-start' }}>
        <Icon name="alert" size={18} />
        <div className="stack gap-4">
          <b>Avval shifokor bilan</b>
          {h.caution.map((x) => (
            <span key={x}>• {x}</span>
          ))}
        </div>
      </div>
      <div className="notice small" style={{ alignItems: 'flex-start', background: 'var(--red-soft)', borderColor: 'rgba(255, 90, 90, 0.3)' }}>
        <Icon name="x" size={18} style={{ color: 'var(--red)' }} />
        <div className="stack gap-4">
          <b>Darhol to‘xtating</b>
          {h.stop.map((x) => (
            <span key={x}>• {x}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
