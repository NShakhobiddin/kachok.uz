// Bugun (11-prototip): birinchi ekranda — salomlashuv, bugungi mashq katta rasmda va bitta katta tugma, suv/ovqat/cho‘zilish halqalari.
// Qolgan hamma imkoniyat pastda saqlanadi: mashqlar ro‘yxati (− / +, «⋯» menyu), hafta kunlari, maqsad, hisobot, to‘plamlar va dars.
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CoachBanner } from '../components/CoachBanner';
import { useArmed, useVisible } from '../lib/hooks';
import { ExercisePicker } from '../components/DayEditor';
import { ExerciseThumb } from '../components/ExerciseThumb';
import { SpeakButton } from '../components/SpeakButton';
import { Fold } from '../components/ui/Fold';
import { Icon } from '../components/ui/Icon';
import { afterSheetClosed, Sheet } from '../components/ui/Sheet';
import { Segmented, Stepper } from '../components/ui/controls';
import { useGoals } from '../components/Goals';
import { MEALS } from '../components/FoodDiary';
import { useMealIdeas } from '../components/Recipes';
import { listFriends, socialReady, type Friend } from '../api/social';
import { fmtDay } from '../engine/goals';
import { coachTip, freeDays, planDiff } from '../engine/today';
import { activity } from '../lib/friends';
import { MUSCLES } from '../data/catalog';
import { EXERCISE_MAP, EXERCISES } from '../data/exercises';
import { ILLUSTRATIONS } from '../data/illustrations';
import { LESSONS } from '../data/lessons';
import { ROUTINE_MAP, routineMinutes } from '../data/routines';
import { dailyPick } from '../data/motivation';
import { alternatives, estimateMinutes, hasEquipment, manualPlanned, removableIndex, rotationSource } from '../engine/program';
import { EASY_READINESS, fmtKg, type Suggestion } from '../engine/progression';
import { weekStreak } from '../engine/stats';
import { DAYS, DAYS_SHORT, addDays, daysBetween, isoDate, startOfWeek } from '../lib/date';
import { weekSummary } from '../engine/stats';
import { plainTitle } from '../lib/plainTitle';
import { useNutrition } from '../lib/useNutrition';
import { useDayPlan, useToday } from '../lib/useToday';
import { useStore } from '../store/useStore';
import type { PlannedExercise, WorkoutDay } from '../types';

const READY = [
  { v: 1.8, label: 'Charchagan', hint: 'yondashuv va vazn biroz kamayadi', icon: 'moon' },
  { v: 3.2, label: 'Odatdagidek', hint: 'reja bo‘yicha', icon: 'balance' },
  { v: 4.6, label: 'Zo‘r', hint: 'to‘liq kuch bilan', icon: 'bolt' },
];
const REST_IMG = `${import.meta.env.BASE_URL}illustrations/hamstring-stretch.webp`;

export default function Home() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const profile = useStore((s) => s.profile)!;
  const program = useStore((s) => s.program);
  const logs = useStore((s) => s.logs);
  const active = useStore((s) => s.active);
  const startWorkout = useStore((s) => s.startWorkout);
  const finishWorkout = useStore((s) => s.finishWorkout);
  const discardWorkout = useStore((s) => s.discardWorkout);
  const setReadiness = useStore((s) => s.setReadiness);
  const addWater = useStore((s) => s.addWater);
  const t = useToday();
  const { np, eatenToday } = useNutrition();
  const waterMl = useStore((s) => s.water[t.dateKey] ?? 0);
  const stretchDone = useStore((s) => s.stretchLog[t.dateKey] ?? 0);

  // qaysi kun ochiq: havoladan (?day=), bugun mashg'ulot bo'lsa — bugun, bo'lmasa o'tkazib yuborilgani, aks holda bugun
  const [sel, setSel] = useState<number>(() => {
    const q = Number(params.get('day'));
    if (params.get('day') !== null && q >= 0 && q < 7) return q;
    if (t.todayDay) return t.today;
    if (t.missed && !t.trainedToday) return t.missed.weekday;
    return t.today;
  });
  // ilova ochiq qolib sana almashsa (yarim tun) — tanlangan kun yangi «bugun»ga qaytadi (havolada ?day= bo'lmasa)
  const [selFor, setSelFor] = useState(t.dateKey);
  if (selFor !== t.dateKey) {
    setSelFor(t.dateKey);
    if (params.get('day') === null) setSel(t.todayDay ? t.today : t.missed && !t.trainedToday ? t.missed.weekday : t.today);
  }
  const day = t.days.find((d) => d.weekday === sel) ?? null;
  const plan = useDayPlan(day);
  // tayyorliksiz (odatdagi) reja — javobdan keyin nima o'zgarganini ko'rsatish uchun
  const basePlan = useDayPlan(day, null);
  const [showAll, setShowAll] = useState(false);
  const [moveOpen, setMoveOpen] = useState(false);
  const sugOf = useMemo(() => new Map(plan.map((x) => [x.pe, x.sug])), [plan]);
  // chiziqli A/B navbatida ko'rsatilgan mashqlar boshqa kundan — tahrir o'sha kunga yoziladi
  const srcId = day ? (program && t.meso ? rotationSource(program, day.id, t.rotKeys.get(day.id) ?? t.meso.absWeek) : day.id) : null;

  const ws = startOfWeek(new Date(t.dateKey + 'T12:00:00'));
  const now = new Date();
  const doneThisWeek = !!day && t.doneDayIds.has(day.id);
  const dayLog = day ? t.weekLogs.find((l) => l.dayId === day.id) : undefined;
  const past = sel < t.today;
  const isToday = sel === t.today;
  const streak = useMemo(() => weekStreak(logs, profile.daysPerWeek), [logs, profile.daysPerWeek]);
  const totalSets = plan.reduce((a, x) => a + x.sug.sets, 0);
  const estMin = useMemo(() => (plan.length ? estimateMinutes(plan.map(({ pe, sug }) => ({ ...pe, sets: sug.sets }))) : 0), [plan]);
  const groups = day ? [...new Set(day.exercises.flatMap((pe) => (EXERCISE_MAP[pe.exerciseId] ? [MUSCLES[EXERCISE_MAP[pe.exerciseId].primary[0]].name] : [])))].slice(0, 4) : [];

  // boshlash: tayyorlik bugun so'ralmagan bo'lsa — avval bitta savol (set/vazn shunga moslanadi)
  const [askReady, setAskReady] = useState(false);
  const [pending, setPending] = useState(false);
  const [freeOpen, setFreeOpen] = useState(false);
  const begin = () => {
    if (!day) return;
    // faqat bugungi set soni saqlanadi; RIR va vazn mashg'ulotda shu kontekst bilan qayta hisoblanadi
    startWorkout(
      day,
      plan.map(({ pe, sug }) => ({ ...pe, sets: sug.sets })),
      useStore.getState().readiness[t.dateKey],
    );
    nav('/workout');
  };
  // tayyorlik tanlangach reja (set soni) yangilanadi — keyingi chizishda boshlanadi
  useEffect(() => {
    if (!pending) return;
    setPending(false);
    begin();
  }, [pending, plan]);
  const onStart = () => (t.readinessToday === undefined ? setAskReady(true) : begin());
  const startFree = (ids: string[]) => {
    startWorkout(
      null,
      ids.flatMap((id) => (EXERCISE_MAP[id] ? [manualPlanned(EXERCISE_MAP[id], profile)] : [])),
      t.readinessToday,
    );
    nav('/workout');
  };

  // mashqlar soni: − / + va bekor qilish (suv qo‘shish ham shu yerdan bekor qilinadi)
  const addAutoPlanned = useStore((s) => s.addAutoPlanned);
  const removePlanned = useStore((s) => s.removePlanned);
  const setProgram = useStore((s) => s.setProgram);
  const [undo, setUndo] = useState<{ text: string; revert: () => void } | null>(null);
  useEffect(() => {
    if (!undo) return;
    const id = setTimeout(() => setUndo(null), 5000);
    return () => clearTimeout(id);
  }, [undo]);
  const snapshot = () => {
    const prev = useStore.getState().program!;
    return () => setProgram(prev);
  };
  const plus = () => {
    if (!srcId) return;
    const revert = snapshot();
    const id = addAutoPlanned(srcId);
    setUndo(id ? { text: `«${EXERCISE_MAP[id].name}» qo‘shildi`, revert } : { text: 'Mos mashq topilmadi — ro‘yxatdan tanlang', revert });
  };
  const minus = () => {
    if (!srcId || !day || day.exercises.length <= 1) return;
    const revert = snapshot();
    const i = removableIndex(day);
    const name = EXERCISE_MAP[day.exercises[i].exerciseId]?.name ?? 'Mashq';
    removePlanned(srcId, i);
    setUndo({ text: `«${name}» olib tashlandi`, revert });
  };
  const [editIdx, setEditIdx] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);

  // unutilgan mashg'ulot: 6 soatdan ko'p ochiq turgan bo'lsa yakunlash taklif qilinadi
  const discard = useArmed();
  const staleHours = active ? Math.floor((now.getTime() - new Date(active.log.startedAt).getTime()) / 3600000) : 0;
  const activeDone = active ? active.log.exercises.reduce((a, e) => a + e.sets.filter((s) => s.done).length, 0) : 0;
  const activeTotal = active ? active.log.exercises.reduce((a, e) => a + e.sets.length, 0) : 0;
  const finished = logs.filter((l) => l.finishedAt);
  const lastLog = finished.reduce<(typeof finished)[number] | undefined>((a, l) => (!a || l.startedAt > a.startedAt ? l : a), undefined);
  const daysSince = lastLog ? daysBetween(new Date(lastLog.startedAt), now) : null;
  const untilNext = t.nextDay ? (t.nextDay.weekday - t.today + 7) % 7 || 7 : null;
  // yangi hafta boshida (du–cho) o'tgan hafta hisoboti haqida bir marta eslatma
  const reportSeen = useStore((s) => s.reportSeen);
  const prevWeek = addDays(ws, -7);
  const prevSum = useMemo(() => weekSummary(logs, prevWeek), [logs, prevWeek.getTime()]);
  const showReport = t.today <= 2 && prevSum.workouts > 0 && reportSeen !== isoDate(prevWeek);

  // asosiy tugma: faol mashg'ulot → davom; kunda mashq bor va bajarilmagan → boshlash
  const canStart = !active && !!day && day.exercises.length > 0 && !doneThisWeek && !(isToday && t.doneToday);
  const ctaLabel = isToday ? 'Boshlash' : past ? 'Bugun bajarish' : 'Bugun shuni bajarish';
  // katta kartadagi tugma ko‘rinmay qolsa (pastga aylantirilganda) — pastki tugma chiqadi
  const [heroBtn, heroBtnVisible] = useVisible<HTMLDivElement>();

  // katta karta: rasm, nom, holat
  const exIds = active ? active.log.exercises.map((e) => e.exerciseId) : (day?.exercises.map((pe) => pe.exerciseId) ?? []);
  const heroImg = exIds.map((id) => ILLUSTRATIONS[id]?.src).find(Boolean) ?? null;
  const title = plainTitle(exIds);
  const stretchId = t.trainedToday ? 'stretch-evening' : 'stretch-morning';
  const stretchMin = routineMinutes(ROUTINE_MAP[stretchId]);
  const mode: 'active' | 'start' | 'done' | 'empty' | 'trained' | 'rest' = active
    ? 'active'
    : day && day.exercises.length === 0
      ? 'empty'
      : canStart
        ? 'start'
        : day && doneThisWeek
          ? 'done'
          : day && isToday && t.doneToday
            ? 'trained'
            : 'rest';
  const nextText = t.nextDay && untilNext ? `Keyingi mashq — ${DAYS[t.nextDay.weekday].toLowerCase()}` : '';

  // «Eshiting» matni — ekrandagi asosiy narsa oddiy gap bilan
  const first = day?.exercises.map((pe) => EXERCISE_MAP[pe.exerciseId]).find(Boolean);
  const speech =
    mode === 'active'
      ? `Mashg‘ulot davom etyapti. ${activeDone} ta yondashuv bajarildi, ${Math.max(0, activeTotal - activeDone)} ta qoldi. Davom ettirish uchun yashil tugmani bosing.`
      : mode === 'start'
        ? `Salom${profile.name ? ', ' + profile.name : ''}! ${isToday ? 'Bugun' : DAYS[sel]} ${title.toLowerCase()} mashqi: ${day!.exercises.length} ta mashq, taxminan ${estMin} daqiqa.${first ? ` Birinchisi — ${first.name}.` : ''} Boshlash uchun katta yashil tugmani bosing.`
        : mode === 'done' || mode === 'trained'
          ? 'Barakalla! Bugungi mashq bajarildi. Endi suv iching, oqsilli ovqat yeng va kechqurun cho‘ziling.'
          : !isToday
            ? `${DAYS[sel]} — dam olish kuni. Bugungi kunga qaytish uchun tugmani bosing.`
            : `Bugun dam olish kuni. Mushaklar dam olganda o‘sadi. Xohlasangiz, ${stretchMin} daqiqalik yengil cho‘zilish qiling.${nextText ? ` ${nextText}.` : ''}`;

  // tezkor ishlar
  const waterGoal = Math.round((np.waterL + (t.todayDay ? np.waterTrainingL : 0)) * 1000);
  const glasses = Math.round(waterMl / 250);
  const glassesGoal = Math.max(1, Math.round(waterGoal / 250));
  const drink = () => {
    addWater(250);
    setUndo({ text: `Suv: ${glasses + 1} / ${glassesGoal} stakan`, revert: () => addWater(-250) });
  };
  const pickDay = (i: number) => {
    setSel(i);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="page home3">
      <header className="h3-head">
        <div style={{ minWidth: 0 }}>
          <h1 className="h3-hello">Salom{profile.name ? `, ${profile.name}` : ''}!</h1>
          <p className="h3-sub num">
            {DAYS[t.today]} · bu hafta {t.weekLogs.length} / {profile.daysPerWeek} mashq
            {streak > 1 ? ` · 🔥 ${streak} hafta` : ''}
          </p>
        </div>
        <span className="row gap-8" style={{ flex: 'none' }}>
          <SpeakButton text={speech} />
          <Link to="/profile" className="avatar sm" aria-label="Profil va sozlamalar">
            {profile.name ? profile.name[0].toUpperCase() : <Icon name="user" size={18} />}
          </Link>
        </span>
      </header>

      {/* Hafta: har kun bosiladi — tanlangan kun kartada ochiladi */}
    <div className="wk2-strip h4-week" role="tablist" aria-label="Hafta kunlari">
        {DAYS_SHORT.map((d, i) => {
          const planned = t.days.find((x) => x.weekday === i);
          const done = planned ? t.doneDayIds.has(planned.id) : t.doneDays.has(i);
          const state = done ? 'done' : planned ? (i < t.today ? 'missed' : 'planned') : 'rest';
          return (
            <button
              key={d}
              role="tab"
              aria-selected={sel === i}
              aria-label={`${DAYS[i]}: ${planned ? planned.title : 'dam olish'}${done ? ', bajarildi' : ''}`}
              className={`wk2 ${state} ${i === t.today ? 'today' : ''} ${sel === i ? 'sel' : ''}`}
              onClick={() => pickDay(i)}
            >
              <span className="wk2-d">{d}</span>
              <span className="wk2-n num">{addDays(ws, i).getDate()}</span>
              <i aria-hidden="true">{done ? <Icon name="check" size={11} stroke={3.4} /> : null}</i>
            </button>
          );
        })}
      </div>

      <CoachBanner />

      {/* Katta karta: bugungi mashq (yoki faol / bajarilgan / dam olish holati) */}
      <section className={`h3-hero h4 ${mode === 'rest' || mode === 'trained' ? 'rest' : ''} ${mode === 'done' ? 'done' : ''}`} aria-live="polite">
        {mode === 'rest' || mode === 'trained' ? <img src={REST_IMG} alt="" decoding="async" /> : heroImg ? <img src={heroImg} alt="" decoding="async" /> : <div className="h3-hero-blank" />}
        <span className={`h3-chip ${mode === 'done' ? 'ok' : ''} ${mode === 'rest' || mode === 'trained' ? 'calm' : ''}`}>
          {mode === 'active'
            ? 'Faol mashg‘ulot'
            : mode === 'done'
              ? '✓ Bajarildi'
              : mode === 'rest'
                ? isToday ? 'Dam olish kuni' : DAYS[sel]
                : mode === 'trained'
                  ? '✓ Bugun mashq qildingiz'
                  : isToday
                    ? `Bugungi mashq${t.deload ? ' · yengil hafta' : ''}`
                    : `${DAYS[sel]}${past && !doneThisWeek ? ' · o‘tkazib yuborilgan' : ''}`}
        </span>
        <div className="h3-in">
          {mode === 'rest' || mode === 'trained' ? (
            <>
              <h2 className="h3-title">{!isToday ? `${DAYS[sel]} — dam olish kuni` : mode === 'trained' || t.trainedToday ? 'Barakalla! Endi tiklanish' : 'Bugun mushaklar tiklanadi'}</h2>
              <p className="h3-meta">
                <Icon name="spine" size={18} /> Yengil cho‘zilish · {stretchMin} daqiqa
              </p>
              <div ref={heroBtn}>
                {isToday ? (
                  <Link to={`/stretch/${stretchId}`} className="btn btn-xl btn-block h3-go calm">
                    <Icon name="play" size={20} /> CHO‘ZILISH
                  </Link>
                ) : (
                  <button className="btn btn-secondary btn-xl btn-block h3-go" onClick={() => pickDay(t.today)}>
                    Bugungi kunga qaytish
                  </button>
                )}
              </div>
              <p className="h3-alt">
                {nextText && <>{nextText} · </>}
                <button className="link-btn" onClick={() => setFreeOpen(true)}>
                  Erkin mashg‘ulot
                </button>
              </p>
            </>
          ) : (
            <>
              <h2 className="h3-title">{mode === 'empty' ? 'Bu kun hali bo‘sh' : title}</h2>
              <p className="h3-meta num">
                {mode === 'active' ? (
                  <>
                    <Icon name="check" size={18} /> {activeDone} / {activeTotal} yondashuv bajarildi
                  </>
                ) : mode === 'empty' ? (
                  'Bitta bosishda dastur mos mashqni o‘zi tanlaydi'
                ) : (
                  <>
                    <Icon name="dumbbell" size={18} /> {day!.exercises.length} ta mashq <Icon name="clock" size={18} /> {estMin} daqiqa
                  </>
                )}
              </p>
              {mode === 'start' && (
                <StartExtras
                  plan={plan}
                  basePlan={basePlan}
                  ask={isToday}
                  readiness={t.readinessToday}
                  onReady={(v) => setReadiness(v)}
                  deload={t.deload}
                  showAll={showAll}
                  onToggle={() => setShowAll((v) => !v)}
                />
              )}
              {mode === 'active' && (
                <div className="seg-progress mt-8" aria-hidden="true">
                  {active!.log.exercises.map((e, i) => (
                    <i key={i}>
                      <b style={{ width: `${e.sets.length ? (e.sets.filter((s) => s.done).length / e.sets.length) * 100 : 0}%` }} />
                    </i>
                  ))}
                </div>
              )}
              <div ref={heroBtn}>
                {mode === 'active' ? (
                  <button className="btn btn-primary btn-xl btn-block h3-go" onClick={() => nav('/workout')}>
                    <Icon name="play" size={20} /> DAVOM ETTIRISH
                  </button>
                ) : mode === 'start' ? (
                  <button className="btn btn-primary btn-xl btn-block h3-go" onClick={onStart}>
                    <Icon name="play" size={20} /> {ctaLabel}
                  </button>
                ) : mode === 'empty' ? (
                  <button className="btn btn-primary btn-xl btn-block h3-go" onClick={plus}>
                    <Icon name="plus" size={20} /> MASHQ QO‘SHISH
                  </button>
                ) : (
                  <Link to={dayLog ? `/summary/${dayLog.id}` : '/progress'} className="btn btn-secondary btn-xl btn-block h3-go">
                    Natijani ko‘rish
                  </Link>
                )}
              </div>
              {mode === 'start' && isToday && t.todayDay && (
                <button className="h4-move" onClick={() => setMoveOpen(true)}>
                  Bugun bo‘lmaydimi? <b>Boshqa kunga ko‘chirish</b>
                </button>
              )}
              {mode === 'active' && staleHours >= 6 && (
                <div className="stack gap-8 mt-12">
                  <span className="small">
                    <b>{staleHours} soatdan beri ochiq.</b> {activeDone ? 'Yakunlashni unutdingizmi? Bajarilgan yondashuvlar saqlanadi.' : 'Hech bir yondashuv belgilanmagan — saqlanadigan natija yo‘q.'}
                  </span>
                  <div className="row gap-8">
                    {activeDone > 0 && (
                      <button
                        className="btn btn-success btn-sm grow"
                        onClick={() => {
                          const log = finishWorkout();
                          if (log) nav(`/summary/${log.id}`, { state: { fresh: true } });
                        }}
                      >
                        Yakunlash
                      </button>
                    )}
                    {discard.armed ? (
                      <button className="btn btn-danger btn-sm grow" onClick={() => discard.ready() && discardWorkout()}>
                        Ha, o‘chirilsin
                      </button>
                    ) : (
                      <button className="btn btn-ghost btn-sm grow" onClick={discard.arm}>
                        Saqlamasdan o‘chirish
                      </button>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Mashqlar ro‘yxati: soni, har mashqning menyusi, qo‘shish */}
      {day && !active && showAll && (
        <section className="section" aria-label="Mashqlar ro‘yxati" style={{ marginTop: 16 }}>
          <div className="section-head">
            <h2>{isToday ? 'Bugungi mashqlar' : `${DAYS[sel]} mashqlari`}</h2>
            <Link to="/program" className="icon-btn" style={{ width: 36, height: 36 }} aria-label="Haftalik reja sozlamalari">
              <Icon name="settings" size={18} />
            </Link>
          </div>
          {groups.length > 0 && <p className="small muted" style={{ marginTop: -4, marginBottom: 10 }}>{groups.join(' · ')}</p>}
          <div className="count-row">
            <div className="stack" style={{ gap: 2 }}>
              <b>{day.exercises.length} ta mashq</b>
              <span className="tiny muted num">
                ~{estMin} daqiqa · {totalSets} yondashuv
              </span>
            </div>
            <div className="count-step" role="group" aria-label="Mashqlar soni">
              <button onClick={minus} disabled={day.exercises.length <= 1} aria-label="Bitta mashqni olib tashlash">
                <Icon name="minus" size={20} />
              </button>
              <span className="num" aria-live="polite">
                {day.exercises.length}
              </span>
              <button onClick={plus} disabled={day.exercises.length >= 12} aria-label="Yana bitta mashq qo‘shish">
                <Icon name="plus" size={20} />
              </button>
            </div>
          </div>

          <ol className="ex-list mt-12">
            {day.exercises.map((pe, i) => {
              const ex = EXERCISE_MAP[pe.exerciseId];
              if (!ex) return null;
              const sug = sugOf.get(pe);
              return (
                <li key={pe.exerciseId + i} className="ex-row2">
                  <Link to={`/exercise/${ex.id}`} className="ex-row2-main">
                    <ExerciseThumb ex={ex} size={52} />
                    <span className="grow" style={{ minWidth: 0 }}>
                      <span className="ex-name">{ex.name}</span>
                      <span className="tiny muted num">{rx(pe, sug, ex.timed)}</span>
                      {!hasEquipment(ex, profile.equipment) && <span className="tiny" style={{ display: 'block', color: 'var(--yellow)' }}>Jihozingizda yo‘q — almashtiring</span>}
                    </span>
                  </Link>
                  <button className="icon-btn" onClick={() => setEditIdx(i)} aria-label={`${ex.name}: o‘zgartirish`}>
                    <Icon name="more" size={22} stroke={3} />
                  </button>
                </li>
              );
            })}
          </ol>
          <button className="btn btn-ghost btn-block mt-8" onClick={() => setAdding(true)}>
            <Icon name="list" size={18} /> Ro‘yxatdan tanlab qo‘shish
          </button>
        </section>
      )}

      {/* Kun: suv, keyingi ovqat, cho‘zilish, maqsad, do‘stlar — har qatorda bitta harakat */}
      <DayRows
        glasses={glasses}
        glassesGoal={glassesGoal}
        onDrink={drink}
        stretchId={stretchId}
        stretchMin={stretchMin}
        stretchDone={stretchDone}
        eaten={eatenToday}
        report={showReport ? { week: isoDate(prevWeek), workouts: prevSum.workouts, planned: profile.daysPerWeek } : null}
      />

      {daysSince !== null && daysSince >= 5 && !active && (
        <div className="notice gold mt-16">
          <Icon name="bolt" />
          <span>{daysSince} kundan beri zalda emassiz. Qaytish uchun mukammal kun shart emas — 30 daqiqalik qisqa mashq ham hisobga kiradi.</span>
        </div>
      )}

      <More />

      {/* Pastki tugma — faqat katta kartadagi tugma ko‘rinmay qolganda */}
      {(active || canStart) && !heroBtnVisible && (
        <div className="sticky-cta">
          {active ? (
            <button className="btn btn-primary btn-xl btn-block" onClick={() => nav('/workout')}>
              Davom ettirish <Icon name="play" size={18} />
            </button>
          ) : (
            <button className="btn btn-primary btn-xl btn-block" onClick={onStart}>
              {ctaLabel} <Icon name="play" size={18} />
              <span className="cta-sub num">~{estMin} daq</span>
            </button>
          )}
        </div>
      )}

      {undo && (
        <div className="undo-bar" role="status">
          <span className="small grow">{undo.text}</span>
          <button
            className="small strong accent-text"
            onClick={() => {
              undo.revert();
              setUndo(null);
            }}
          >
            Bekor qilish
          </button>
        </div>
      )}

      {/* tayyorlik — boshlashdan oldin bitta savol */}
      <Sheet open={askReady} onClose={() => setAskReady(false)} label="Tayyorlik">
        <h3 className="title">Bugun o‘zingizni qanday his qilyapsiz?</h3>
        <p className="small muted mt-4">Javobingizga qarab yondashuvlar soni va vazn moslanadi.</p>
        <div className="stack gap-8 mt-16">
          {READY.map((o) => (
            <button
              key={o.v}
              className="choice"
              onClick={() => {
                setReadiness(o.v);
                setAskReady(false);
                // oyna tarixdan chiqib bo‘lgach boshlanadi — aks holda mashg‘ulot sahifasidan bosh sahifaga qaytib qolardi
                afterSheetClosed(() => setPending(true));
              }}
            >
              <span className="pill-num">
                <Icon name={o.icon} size={17} />
              </span>
              <div className="grow">
                <div className="ch-title">{o.label}</div>
                <div className="ch-desc">{o.hint}</div>
              </div>
            </button>
          ))}
        </div>
      </Sheet>

      {/* bitta mashq: set soni, almashtirish, olib tashlash */}
      <Sheet open={editIdx !== null} onClose={() => setEditIdx(null)} label="Mashqni o‘zgartirish">
        {editIdx !== null && day && srcId && day.exercises[editIdx] && <ExerciseMenu day={day} srcId={srcId} index={editIdx} onClose={() => setEditIdx(null)} />}
      </Sheet>

      <Sheet open={adding} onClose={() => setAdding(false)} label="Mashq qo‘shish">
        {adding && srcId && (
          <ExercisePicker
            title="Mashqlarni tanlang"
            equipment={profile.equipment}
            list={[...EXERCISES].sort((a, b) => Number(hasEquipment(b, profile.equipment)) - Number(hasEquipment(a, profile.equipment)) || b.score - a.score)}
            search
            onPickMany={(ids) => {
              const revert = snapshot();
              const add = useStore.getState().addPlanned;
              ids.forEach((id) => add(srcId, id));
              setAdding(false);
              setUndo({ text: `${ids.length} ta mashq qo‘shildi`, revert });
            }}
          />
        )}
      </Sheet>

      <MoveSheet
        open={moveOpen}
        onClose={() => setMoveOpen(false)}
        day={t.todayDay}
        days={t.days}
        today={t.today}
        week={isoDate(ws)}
        onMoved={(text, revert) => setUndo({ text, revert })}
      />

      <Sheet open={freeOpen} onClose={() => setFreeOpen(false)} label="Erkin mashg‘ulot">
        {freeOpen && (
          <ExercisePicker
            title="Bugun qaysi mashqlar?"
            search
            equipment={profile.equipment}
            list={[...EXERCISES].sort((a, b) => b.score - a.score)}
            cta="Boshlash"
            onPickMany={(ids) => {
              setFreeOpen(false);
              startFree(ids);
            }}
          />
        )}
      </Sheet>
    </div>
  );
}

/** "3×5 · 25 kg" — bugungi tavsiya bo'yicha (tayyorlik va yengil hafta hisobga olingan) */
function rx(pe: PlannedExercise, sug: Suggestion | undefined, timed?: boolean): string {
  const sets = sug?.sets ?? pe.sets;
  const reps = pe.repMin === pe.repMax ? `${pe.repMin}` : `${pe.repMin}–${pe.repMax}`;
  const kg = sug?.kg ? ` · ${fmtKg(sug.kg)} kg` : '';
  return `${sets} × ${reps}${timed ? ' s' : ''}${kg}`;
}

/** Mashq menyusi: set soni, takror va dam (yig'iq), boshqasiga almashtirish, olib tashlash */
function ExerciseMenu({ day, srcId, index, onClose }: { day: WorkoutDay; srcId: string; index: number; onClose: () => void }) {
  const profile = useStore((s) => s.profile)!;
  const updatePlanned = useStore((s) => s.updatePlanned);
  const swapExercise = useStore((s) => s.swapExercise);
  const removePlanned = useStore((s) => s.removePlanned);
  const [swap, setSwap] = useState(false);
  const pe = day.exercises[index];
  const ex = EXERCISE_MAP[pe.exerciseId];
  if (!ex) return null;
  if (swap)
    return (
      <ExercisePicker
        title={`«${ex.name}» o‘rniga`}
        equipment={profile.equipment}
        list={alternatives(ex.id, profile)}
        onPick={(id) => {
          swapExercise(srcId, index, id);
          onClose();
        }}
      />
    );
  const set = (patch: Partial<PlannedExercise>) => updatePlanned(srcId, index, patch);
  return (
    <div className="stack gap-12">
      <div className="row gap-12">
        <ExerciseThumb ex={ex} size={56} />
        <div className="grow" style={{ minWidth: 0 }}>
          <h3 className="title">{ex.name}</h3>
          <span className="tiny muted">{ex.primary.map((m) => MUSCLES[m].name).join(', ')}</span>
        </div>
      </div>
      <div className="field">
        <label>Setlar</label>
        <Stepper value={pe.sets} min={1} max={8} onChange={(n) => set({ sets: n })} label="Setlar" />
      </div>
      <Fold title="Takror va dam olish" hint={`${pe.repMin}–${pe.repMax}${ex.timed ? ' s' : ' takror'} · dam ${Math.round(pe.restSec / 15) / 4} daq`}>
        <div className="grid-2">
          <div className="field">
            <label>{ex.timed ? 'Min soniya' : 'Min takror'}</label>
            <Stepper value={pe.repMin} min={1} max={90} onChange={(n) => set({ repMin: Math.min(n, pe.repMax) })} label="Min takror" />
          </div>
          <div className="field">
            <label>{ex.timed ? 'Max soniya' : 'Max takror'}</label>
            <Stepper value={pe.repMax} min={1} max={120} onChange={(n) => set({ repMax: Math.max(n, pe.repMin) })} label="Max takror" />
          </div>
        </div>
        <div className="field mt-8">
          <label>Dam olish</label>
          <Stepper value={pe.restSec} min={30} max={300} step={15} onChange={(n) => set({ restSec: n })} unit="s" label="Dam olish" />
        </div>
      </Fold>
      <div className="stack gap-8">
        <button className="btn btn-secondary btn-block" onClick={() => setSwap(true)}>
          <Icon name="swap" size={18} /> Boshqa mashqqa almashtirish
        </button>
        <Link to={`/exercise/${ex.id}`} className="btn btn-ghost btn-block">
          <Icon name="eye" size={18} /> Texnikasini ko‘rish
        </Link>
        <button
          className="btn btn-ghost btn-block"
          style={{ color: 'var(--red)' }}
          disabled={day.exercises.length <= 1}
          onClick={() => {
            removePlanned(srcId, index);
            onClose();
          }}
        >
          <Icon name="trash" size={18} /> Bu kundan olib tashlash
        </button>
      </div>
      <p className="tiny faint">O‘zgarish har hafta shu kunga saqlanadi.</p>
    </div>
  );
}

/** Pastki qism: tayyor to‘plamlar, mashqlar kutubxonasi va bugungi dars */
function More() {
  const lessonsDone = useStore((s) => s.lessonsDone);
  const lesson = LESSONS.find((l) => !lessonsDone.includes(l.id)) ?? dailyPick(LESSONS);
  return (
    <section className="section">
      <div className="section-head">
        <h2>Yana</h2>
      </div>
      <div className="grid-2">
        <Link to="/routines?tab=health" className="card tight stack gap-4" style={{ color: 'inherit' }}>
          <Icon name="heart" size={20} style={{ color: 'var(--accent)' }} />
          <b className="mt-4">Tayyor to‘plamlar</b>
          <span className="tiny muted">Uyda, sog‘liq uchun, dasturlar</span>
        </Link>
        <Link to="/library" className="card tight stack gap-4" style={{ color: 'inherit' }}>
          <Icon name="search" size={20} style={{ color: 'var(--accent)' }} />
          <b className="mt-4">Mashqlar va darslar</b>
          <span className="tiny muted">Qidirish, texnika, mushaklar</span>
        </Link>
      </div>
      <Link to={`/lesson/${lesson.id}`} className="card row gap-12 mt-12" style={{ color: 'inherit' }}>
        <span className="lesson-ico">
          <Icon name={lesson.icon} />
        </span>
        <div className="grow">
          <div className="eyebrow">Bugungi dars · {lesson.minutes} daq</div>
          <div className="subtitle mt-4">{lesson.title}</div>
        </div>
        <Icon name="right" style={{ color: 'var(--text-3)' }} />
      </Link>
    </section>
  );
}

const READY_EMOJI: Record<string, string> = { Charchagan: '😴', Odatdagidek: '🙂', 'Zo‘r': '💪' };

/** Kartadagi qo'shimcha: murabbiy gapi, tayyorlik (javob — reja darhol moslanadi va farqi ko'rinadi), 3 ta mashq */
function StartExtras({
  plan,
  basePlan,
  ask,
  readiness,
  onReady,
  deload,
  showAll,
  onToggle,
}: {
  plan: { pe: PlannedExercise; sug: Suggestion }[];
  basePlan: { pe: PlannedExercise; sug: Suggestion }[];
  ask: boolean;
  readiness: number | undefined;
  onReady: (v: number) => void;
  deload: boolean;
  showAll: boolean;
  onToggle: () => void;
}) {
  const logs = useStore((s) => s.logs);
  const barKg = useStore((s) => s.settings.barKg);
  const tired = readiness !== undefined && readiness < EASY_READINESS;
  const tip = useMemo(() => coachTip(plan, logs, { deload, tired, barKg }), [plan, logs, deload, tired, barKg]);
  const diff = useMemo(() => (readiness !== undefined ? planDiff(basePlan, plan) : null), [basePlan, plan, readiness]);
  const chosen = readiness === undefined ? null : READY.reduce((a, o) => (Math.abs(o.v - readiness) < Math.abs(a.v - readiness) ? o : a));
  const [editReady, setEditReady] = useState(false);
  const shown = plan.slice(0, 3);
  const more = plan.length - shown.length;
  const k = (x: number) => fmtKg(x).replace('.', ',');
  return (
    <>
      {tip && (
        <p className="h4-coach">
          <Icon name={tip.kind === 'pr' ? 'trophy' : 'moon'} size={17} />
          {tip.kind === 'pr' ? (
            <span>
              <b>Rekord imkoniyati:</b> {tip.name.toLowerCase()} <b className="num">{k(tip.target.kg)} kg × {tip.target.reps}</b>{' '}
              <span className="muted num">(eng yaxshisi {k(tip.best.kg)} × {tip.best.reps})</span>
            </span>
          ) : tip.reason === 'deload' ? (
            <span>
              <b>Yengil hafta:</b> yuk kamroq — texnika va tiklanishga e’tibor bering.
            </span>
          ) : (
            <span>
              <b>Bugun yengilroq:</b> rekord shart emas — muhimi, ketma-ketlik uzilmaydi.
            </span>
          )}
        </p>
      )}
      {ask && chosen && !editReady && (
        <button className="h4-ready-set" onClick={() => setEditReady(true)}>
          <span aria-hidden="true">{READY_EMOJI[chosen.label]}</span> Bugun: <b>{chosen.label.toLowerCase()}</b> · <u>o‘zgartirish</u>
        </button>
      )}
      {ask && (!chosen || editReady) && (
        <div className="h4-ready">
          <span className="tiny muted">Bugun o‘zingizni qanday his qilyapsiz?</span>
          <div role="radiogroup" aria-label="Bugun o‘zingizni qanday his qilyapsiz?">
            {READY.map((o) => (
              <button
                key={o.v}
                role="radio"
                aria-checked={chosen?.v === o.v}
                className={chosen?.v === o.v ? 'on' : ''}
                onClick={() => {
                  onReady(o.v);
                  setEditReady(false);
                }}
              >
                <span aria-hidden="true">{READY_EMOJI[o.label]}</span> {o.label}
              </button>
            ))}
          </div>
        </div>
      )}
      {diff && (
        <p className="h4-diff num" role="status">
          <b>Moslandi:</b> {diff.sets[0]} → {diff.sets[1]} yondashuv · {diff.minutes[0]} → {diff.minutes[1]} daq
          {diff.kg && (
            <>
              {' '}
              · {diff.kg.name.toLowerCase()} {k(diff.kg.from)} → {k(diff.kg.to)} kg
            </>
          )}
        </p>
      )}
      {shown.length > 0 && (
        <div className="h4-ex">
          {shown.map(({ pe, sug }, i) => {
            const ex = EXERCISE_MAP[pe.exerciseId];
            return (
              <Link key={pe.exerciseId + i} to={`/exercise/${ex.id}`} className="h4-ex-row">
                <ExerciseThumb ex={ex} size={36} />
                <span className="grow ellipsis">{ex.name}</span>
                <span className="tiny num">{rx(pe, sug, ex.timed)}</span>
              </Link>
            );
          })}
          <button className="h4-more" onClick={onToggle} aria-expanded={showAll}>
            {showAll ? 'Ro‘yxatni yig‘ish' : more > 0 ? `+${more} ta mashq · tahrirlash` : 'Tahrirlash'}
          </button>
        </div>
      )}
    </>
  );
}

/** Do'stlardan kim bugun mashq qildi (5 daqiqalik kesh — har kirishda so'rov yubormaslik uchun) */
let friendsCache: { at: number; list: Friend[] } | null = null;
function useFriendsToday(): Friend[] {
  const [list, setList] = useState<Friend[]>(() => friendsCache?.list ?? []);
  useEffect(() => {
    if (!socialReady() || (friendsCache && Date.now() - friendsCache.at < 5 * 60_000)) return;
    let live = true;
    listFriends()
      .then((l) => {
        friendsCache = { at: Date.now(), list: l };
        if (live) setList(l);
      })
      .catch(() => null);
    return () => {
      live = false;
    };
  }, []);
  return list.filter((f) => activity(f.last_post).today);
}

function Row({ icon, tone, title, sub, children, to }: { icon: string; tone: string; title: React.ReactNode; sub: React.ReactNode; children?: React.ReactNode; to?: string }) {
  const body = (
    <>
      <span className="h4-ic" style={{ color: tone, background: `color-mix(in srgb, ${tone} 15%, transparent)` }}>
        <Icon name={icon} size={19} />
      </span>
      <span className="grow" style={{ minWidth: 0 }}>
        <b className="small ellipsis">{title}</b>
        <span className="tiny muted ellipsis">{sub}</span>
      </span>
      {children}
    </>
  );
  return to ? (
    <Link to={to} className="h4-row">
      {body}
      {!children && <Icon name="right" size={16} style={{ color: 'var(--text-3)', flex: 'none' }} />}
    </Link>
  ) : (
    <div className="h4-row">{body}</div>
  );
}

/** Kun: suv, keyingi ovqat taklifi, cho‘zilish, maqsad, do‘stlar, haftalik hisobot */
function DayRows({
  glasses,
  glassesGoal,
  onDrink,
  stretchId,
  stretchMin,
  stretchDone,
  eaten,
  report,
}: {
  glasses: number;
  glassesGoal: number;
  onDrink: () => void;
  stretchId: string;
  stretchMin: number;
  stretchDone: number;
  eaten: number;
  report: { week: string; workouts: number; planned: number } | null;
}) {
  const { np } = useNutrition();
  const ideas = useMealIdeas(np);
  const goal = useGoals().find((g) => !g.goal.doneAt);
  const friends = useFriendsToday();
  const pick = ideas.picks[0];
  return (
    <div className="h4-rows">
      <Row icon="drop" tone="#5ab4ff" title="Suv" sub={`${glasses} / ${glassesGoal} stakan`}>
        <button className="chip sm" onClick={onDrink} aria-label={`Bir stakan suv qo‘shish. Hozir ${glasses} / ${glassesGoal}`}>
          + 1 stakan
        </button>
      </Row>
      {pick ? (
        <Row
          icon="food"
          tone="#ffb547"
          title={ideas.mode === 'over' ? `Kaloriya bajarildi · ${Math.round(eaten)} kkal` : `${MEALS[ideas.slot]}: ${pick.recipe.name}`}
          sub={ideas.mode === 'over' ? `yengil variant: ${pick.recipe.name} · ${pick.kcal} kkal` : `${pick.kcal} kkal · ${Math.round(pick.p)} g oqsil · bugun ${Math.round(eaten)} / ${np.kcal}`}
        >
          <Link to={`/nutrition?tab=recipes&r=${pick.recipe.id}`} className="chip sm">
            Retsept
          </Link>
        </Row>
      ) : (
        <Row icon="food" tone="#ffb547" title="Ovqat" sub={`${Math.round(eaten)} / ${np.kcal} kkal`} to="/nutrition" />
      )}
      <Row icon="spine" tone="#c9a7ff" title="Cho‘zilish" sub={stretchDone > 0 ? `${Math.round(stretchDone)} / ${stretchMin} daqiqa` : `${stretchMin} daqiqa · ${stretchId === 'stretch-evening' ? 'kechqurun' : 'ertalab'}`}>
        <Link to={`/stretch/${stretchId}`} className="chip sm" aria-label="Cho‘zilishni boshlash">
          <Icon name="play" size={14} />
        </Link>
      </Row>
      {goal && (
        <Row icon="target" tone="#d4fa50" title={goal.status.title} sub={goal.status.eta ? `~${fmtDay(goal.status.eta)} · ${Math.round(goal.status.progress * 100)}%` : goal.status.text} to="/progress#goals" />
      )}
      {friends.length > 0 && (
        <Row icon="users" tone="#7fd3ff" title={`${friends[0].name || 'Do‘stingiz'} bugun mashq qildi${friends.length > 1 ? ` (+${friends.length - 1})` : ''}`} sub="qo‘llab-quvvatlang — 💪 🔥 👏" to="/friends" />
      )}
      {report && <Row icon="chart" tone="#d4fa50" title="O‘tgan hafta hisoboti" sub={`${report.workouts}/${report.planned} mashg‘ulot`} to={`/report?w=${report.week}`} />}
    </div>
  );
}

/** Mashg‘ulotni boshqa kunga ko‘chirish: faqat shu hafta (bo'sh kunlarga) yoki har hafta (jadval o'zgaradi) */
function MoveSheet({
  open,
  onClose,
  day,
  days,
  today,
  week,
  onMoved,
}: {
  open: boolean;
  onClose: () => void;
  day: WorkoutDay | null;
  days: WorkoutDay[];
  today: number;
  week: string;
  onMoved: (text: string, revert: () => void) => void;
}) {
  const weekMoves = useStore((s) => s.weekMoves);
  const setWeekMoves = useStore((s) => s.setWeekMoves);
  const moveDay = useStore((s) => s.moveDay);
  const program = useStore((s) => s.program);
  const [scope, setScope] = useState<'week' | 'always'>('week');
  const [pick, setPick] = useState<number | null>(null);
  if (!day) return null;
  const free = freeDays(days, today, day.id);
  // har hafta: istalgan boshqa kun (u kunda mashg'ulot bo'lsa — almashadi)
  const base = program?.days ?? [];
  const always = DAYS.map((_, w) => w)
    .filter((w) => w !== (base.find((d) => d.id === day.id)?.weekday ?? day.weekday))
    .map((w) => {
      const other = base.find((d) => d.weekday === w && d.id !== day.id);
      const rest = base.filter((d) => d.id !== day.id && d.id !== other?.id).map((d) => d.weekday);
      return { weekday: w, other, adjacent: rest.includes(w - 1) || rest.includes(w + 1) };
    });
  const options = scope === 'week' ? free.map((f) => ({ ...f, other: undefined as WorkoutDay | undefined })) : always;
  const chosen = options.find((o) => o.weekday === pick) ?? null;
  const name = (w: number) => DAYS[w].toLowerCase();
  const go = () => {
    if (!chosen) return;
    if (scope === 'week') {
      const prev = weekMoves;
      setWeekMoves({ week, moves: { ...(prev?.week === week ? prev.moves : {}), [day.id]: chosen.weekday } });
      onMoved(`«${day.title}» shu hafta ${name(chosen.weekday)}ga ko‘chirildi`, () => setWeekMoves(prev));
    } else {
      const from = base.find((d) => d.id === day.id)?.weekday ?? day.weekday;
      moveDay(day.id, chosen.weekday);
      onMoved(`«${day.title}» endi har hafta ${name(chosen.weekday)} kuni`, () => moveDay(day.id, from));
    }
    setPick(null);
    onClose();
  };
  return (
    <Sheet
      open={open}
      onClose={() => {
        setPick(null);
        onClose();
      }}
      label="Mashg‘ulotni ko‘chirish"
    >
      <div className="stack gap-12">
        <h3 className="title">«{day.title}» qaysi kunga?</h3>
        <Segmented
          label="Qancha muddatga"
          options={[
            { value: 'week', label: 'Faqat shu hafta' },
            { value: 'always', label: 'Har hafta' },
          ]}
          value={scope}
          onChange={(v) => {
            setScope(v);
            setPick(null);
          }}
        />
        {options.length === 0 ? (
          <p className="small muted">Bu haftada bo‘sh kun qolmadi. «Har hafta» bilan jadvalni o‘zgartirish mumkin.</p>
        ) : (
          <div className="h4-days">
            {options.map((o) => (
              <button key={o.weekday} className={`${pick === o.weekday ? 'on' : ''} ${o.adjacent ? 'warn' : ''}`} onClick={() => setPick(o.weekday)} aria-pressed={pick === o.weekday}>
                <b>{DAYS_SHORT[o.weekday]}</b>
                <span>{o.other ? `«${o.other.title}» bilan almashadi` : o.weekday === today + 1 ? 'ertaga' : 'dam kuni'}</span>
              </button>
            ))}
          </div>
        )}
        {chosen?.adjacent && (
          <div className="notice warn small">
            <Icon name="alert" size={18} />
            <span>Ketma-ket 2 kun mashg‘ulot bo‘ladi. Ikkinchi kuni «Charchagan»ni tanlang — yuk va yondashuvlar kamayadi.</span>
          </div>
        )}
        <button className="btn btn-primary btn-block" disabled={!chosen} onClick={go}>
          {chosen ? `${DAYS[chosen.weekday]}ga ko‘chirish` : 'Kunni tanlang'}
        </button>
        <p className="tiny faint">
          {scope === 'week' ? 'Keyingi haftadan odatdagi jadval. Bot eslatmasi odatdagi kunga keladi.' : 'Jadval o‘zgaradi: har hafta shu kuni. Boshqa sozlamalar — «Haftalik reja».'}
        </p>
      </div>
    </Sheet>
  );
}
