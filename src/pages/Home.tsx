// Bugun (GYMbos, A — katta rasm): tepada salom va hafta nuqtalari, o'rtada katta rasm,
// pastda «Bugun, dushanba», mashg'ulot nomi, «5 ta mashq, taxminan 1 soat», bitta lime «Boshlash» va «︿ Yana».
// Qolgan hamma imkoniyat (ro'yxat, ko'chirish, kayfiyat, rekord imkoniyati, suv, ovqat, cho'zilish, maqsad,
// do'stlar, hisobot, darslar, reja...) — «Yana» ichida. Hech bir imkoniyat olib tashlanmagan.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CoachBanner } from '../components/CoachBanner';
import { ExercisePicker } from '../components/DayEditor';
import { READY, ReadyStep, srcIdFor, useStartDay } from '../components/DayPlan';
import { NetState } from '../components/States';
import { speakText, useUzVoice } from '../components/SpeakButton';
import { Icon } from '../components/ui/Icon';
import { afterSheetClosed, Sheet } from '../components/ui/Sheet';
import { EXERCISE_MAP, EXERCISES } from '../data/exercises';
import { ILLUSTRATIONS } from '../data/illustrations';
import { LESSONS } from '../data/lessons';
import { dailyPick } from '../data/motivation';
import { ROUTINE_MAP, routineMinutes } from '../data/routines';
import { estimateMinutes, manualPlanned } from '../engine/program';
import { weekStreak } from '../engine/stats';
import { DAYS, DAYS_SHORT, daysBetween, fmtAbout, fmtDuration, isoDate } from '../lib/date';
import { useArmed } from '../lib/hooks';
import { plainTitle } from '../lib/plainTitle';
import { useNutrition } from '../lib/useNutrition';
import { useDayPlan, useToday } from '../lib/useToday';
import { useStore } from '../store/useStore';
import type { PlannedExercise } from '../types';

const REST_IMG = `${import.meta.env.BASE_URL}illustrations/hamstring-stretch.webp`;
type Mode = 'active' | 'start' | 'done' | 'empty' | 'trained' | 'rest';
/** uzoq tanaffusdan keyingi birinchi mashg'ulot: «charchagan» tayyorlik (set va vazn kamayadi), ~15 daqiqa */
const LIGHT_READINESS = READY[0].v;
const LIGHT_MIN = 15;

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
  const t = useToday();
  const { np } = useNutrition();
  const waterMl = useStore((s) => s.water[t.dateKey] ?? 0);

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
  // uzoq tanaffusdan keyin yengil boshlash: bugungi (bo'lmasa keyingi) kun rejasidan, «charchagan» tayyorlik bilan
  const lightDay = (day && day.exercises.length ? day : t.nextDay) ?? null;
  const lightPlan = useDayPlan(lightDay, LIGHT_READINESS);
  const srcId = day ? srcIdFor(program, t.meso, t.rotKeys, day) : null;

  const now = new Date();
  const doneThisWeek = !!day && t.doneDayIds.has(day.id);
  const dayLog = day ? t.weekLogs.find((l) => l.dayId === day.id) : undefined;
  const past = sel < t.today;
  const isToday = sel === t.today;
  const streak = useMemo(() => weekStreak(logs, profile.daysPerWeek), [logs, profile.daysPerWeek]);
  const estMin = useMemo(() => (plan.length ? estimateMinutes(plan.map(({ pe, sug }) => ({ ...pe, sets: sug.sets }))) : 0), [plan]);

  // rasm: faol / tanlangan kun mashqlaridan birinchisi
  const exIds = active ? active.log.exercises.map((e) => e.exerciseId) : (day?.exercises.map((pe) => pe.exerciseId) ?? []);
  const exImg = exIds.map((id) => ILLUSTRATIONS[id]?.src).find(Boolean) ?? null;
  const title = plainTitle(exIds);

  // boshlash: tayyorlik bugun so'ralmagan bo'lsa — avval butun ekranda bitta savol (3 ta yuz)
  const { start: onStart, sheet: readyStep } = useStartDay(day, plan, { full: true, img: exImg });
  const [freeOpen, setFreeOpen] = useState(false);
  const startFree = (ids: string[]) => {
    startWorkout(
      null,
      ids.flatMap((id) => (EXERCISE_MAP[id] ? [manualPlanned(EXERCISE_MAP[id], profile)] : [])),
      t.readinessToday,
    );
    nav('/workout');
  };

  // bo'sh kunga mashq qo'shish va uni bekor qilish
  const addAutoPlanned = useStore((s) => s.addAutoPlanned);
  const setProgram = useStore((s) => s.setProgram);
  const [undo, setUndo] = useState<{ text: string; revert: () => void } | null>(null);
  useEffect(() => {
    if (!undo) return;
    const id = setTimeout(() => setUndo(null), 5000);
    return () => clearTimeout(id);
  }, [undo]);
  const plus = () => {
    if (!srcId) return;
    const prev = useStore.getState().program!;
    const id = addAutoPlanned(srcId);
    setUndo({ text: id ? `«${EXERCISE_MAP[id].name}» qo‘shildi` : 'Mos mashq topilmadi — ro‘yxatdan tanlang', revert: () => setProgram(prev) });
  };

  // unutilgan mashg'ulot: 6 soatdan ko'p ochiq turgan bo'lsa yakunlash taklif qilinadi
  const discard = useArmed();
  const staleHours = active ? Math.floor((now.getTime() - new Date(active.log.startedAt).getTime()) / 3600000) : 0;
  const activeDone = active ? active.log.exercises.reduce((a, e) => a + e.sets.filter((s) => s.done).length, 0) : 0;
  const activeTotal = active ? active.log.exercises.reduce((a, e) => a + e.sets.length, 0) : 0;
  const finished = logs.filter((l) => l.finishedAt);
  const lastLog = finished.reduce<(typeof finished)[number] | undefined>((a, l) => (!a || l.startedAt > a.startedAt ? l : a), undefined);
  const daysSince = lastLog ? daysBetween(new Date(lastLog.startedAt), now) : null;
  // 5+ kun tanaffus: «N kun bo'ldi — 15 daqiqadan boshlaymizmi?» (to'liq mashg'ulot ham qoladi)
  const longBreak = daysSince !== null && daysSince >= 5 && !active && lightPlan.length > 0;
  const lightStart = () => {
    // har mashqqa ~7,5 daqiqa (tez mashg'ulot qoidasi): 15 daqiqa — 2 ta mashq, har biridan ko'pi bilan 2 set
    const items: PlannedExercise[] = lightPlan.slice(0, Math.max(1, Math.round(LIGHT_MIN / 7.5))).map(({ pe, sug }) => ({ ...pe, sets: Math.min(2, sug.sets) }));
    startWorkout(null, items, LIGHT_READINESS, undefined, 'Yengil boshlash');
    nav('/workout');
  };
  const untilNext = t.nextDay ? (t.nextDay.weekday - t.today + 7) % 7 || 7 : null;

  const canStart = !active && !!day && day.exercises.length > 0 && !doneThisWeek && !(isToday && t.doneToday);
  const stretchId = t.trainedToday ? 'stretch-evening' : 'stretch-morning';
  const stretchMin = routineMinutes(ROUTINE_MAP[stretchId]);
  const mode: Mode = active ? 'active' : day && day.exercises.length === 0 ? 'empty' : canStart ? 'start' : day && doneThisWeek ? 'done' : day && isToday && t.doneToday ? 'trained' : 'rest';
  const restLike = mode === 'rest' || mode === 'trained';
  // 5+ kun tanaffusdan keyin bugungi ekran: «N kun bo'ldi» va lime «Yengil boshlash»
  const comeback = longBreak && isToday && (mode === 'start' || mode === 'rest' || mode === 'empty');
  const img = restLike ? REST_IMG : exImg;
  const nextText = t.nextDay && untilNext ? `${DAYS[t.nextDay.weekday].toLowerCase()}` : '';

  // «Eshitish» matni — ekrandagi asosiy narsa oddiy gap bilan
  const first = day?.exercises.map((pe) => EXERCISE_MAP[pe.exerciseId]).find(Boolean);
  const speech = comeback
    ? `${daysSince} kun bo‘ldi. 15 daqiqalik yengil mashg‘ulotdan boshlaymizmi? Boshlash uchun katta yashil tugmani bosing.`
    : mode === 'active'
      ? `Mashg‘ulot davom etyapti. ${activeDone} ta set bajarildi, ${Math.max(0, activeTotal - activeDone)} ta qoldi. Davom ettirish uchun yashil tugmani bosing.`
      : mode === 'start'
        ? `Salom${profile.name ? ', ' + profile.name : ''}! ${isToday ? 'Bugun' : DAYS[sel]} ${title.toLowerCase()} mashqi: ${day!.exercises.length} ta mashq, taxminan ${fmtAbout(estMin)}.${first ? ` Birinchisi — ${first.name}.` : ''} Boshlash uchun katta yashil tugmani bosing.`
        : mode === 'done' || mode === 'trained'
          ? 'Barakalla! Bugungi mashq bajarildi. Endi suv iching, oqsilli ovqat yeng va kechqurun cho‘ziling.'
          : !isToday
            ? `${DAYS[sel]} — dam olish kuni. Bugungi kunga qaytish uchun tugmani bosing.`
            : `Bugun dam olish kuni. Mushaklar dam olganda o‘sadi. Xohlasangiz, ${stretchMin} daqiqalik yengil cho‘zilish qiling.${nextText ? ` Keyingi mashq — ${nextText}.` : ''}`;

  const waterGoal = Math.round((np.waterL + (t.todayDay ? np.waterTrainingL : 0)) * 1000);
  const glasses = Math.round(waterMl / 250);
  const glassesGoal = Math.max(1, Math.round(waterGoal / 250));

  const [allOpen, setAllOpen] = useState(false);
  const [moodOpen, setMoodOpen] = useState(false);
  // «︿ Yana»: bosish yoki pastki qismni tepaga tortish
  const touchY = useRef<number | null>(null);

  // eyebrow, nom, qisqa ma'lumot va asosiy tugma — holatga qarab
  const eyebrow =
    mode === 'active'
      ? 'Faol mashg‘ulot'
      : mode === 'done'
        ? `${DAYS[sel]}, bajarildi`
        : mode === 'trained'
          ? 'Bugun mashq qildingiz'
          : isToday
            ? `Bugun, ${DAYS[sel].toLowerCase()}`
            : `${DAYS[sel]}${past && mode === 'start' ? ', o‘tkazib yuborilgan' : ''}`;
  const heading = comeback ? `${daysSince} kun bo‘ldi` : restLike ? (mode === 'trained' || (isToday && t.trainedToday) ? 'Barakalla! Endi tiklanish' : 'Dam olish kuni') : mode === 'empty' ? 'Bu kun hali bo‘sh' : title;
  const meta = comeback
    ? '15 daqiqadan boshlaymizmi?'
    : mode === 'active'
      ? `${activeDone} / ${activeTotal} set bajarildi`
      : mode === 'start'
        ? `${day!.exercises.length} ta mashq, taxminan ${fmtAbout(estMin)}${t.deload ? ', yengil hafta' : ''}`
        : mode === 'empty'
          ? 'Bitta bosishda dastur mos mashqni o‘zi tanlaydi'
          : mode === 'done'
            ? dayLog
              ? `${dayLog.exercises.reduce((a, e) => a + e.sets.filter((s) => s.done && !s.warmup).length, 0)} ta set, ${fmtDuration(dayLog.durationMin)}`
              : ''
            : '';
  const restMeta = restLike && !comeback ? `Yengil cho‘zilish, ${stretchMin} daqiqa${nextText ? `. Keyingi mashq — ${nextText}` : ''}` : '';

  const cta = comeback ? (
    <button className="hx-go" onClick={lightStart}>
      <Icon name="play" size={24} /> Yengil boshlash
    </button>
  ) : mode === 'active' ? (
      <button className="hx-go" onClick={() => nav('/workout')}>
        <Icon name="play" size={24} /> Davom ettirish
      </button>
    ) : mode === 'start' ? (
      <button className="hx-go" onClick={onStart}>
        <Icon name="play" size={24} /> {isToday ? 'Boshlash' : 'Bugun shuni bajarish'}
      </button>
    ) : mode === 'empty' ? (
      <button className="hx-go" onClick={plus}>
        <Icon name="plus" size={24} /> Mashq qo‘shish
      </button>
    ) : mode === 'done' ? (
      <Link to={dayLog ? `/summary/${dayLog.id}` : '/progress'} className="hx-go ghost">
        Natijani ko‘rish
      </Link>
    ) : isToday ? (
      <Link to={`/stretch/${stretchId}`} className="hx-go">
        <Icon name="play" size={24} /> Cho‘zilish
      </Link>
    ) : (
      <button className="hx-go ghost" onClick={() => setSel(t.today)}>
        Bugungi kunga qaytish
      </button>
    );
  // «Reja»: bugun mashg'ulot kuni bo'lsa — hafta ochiladi, bugungi kun yoyilgan (u yerda ko'chirish), aks holda hafta va oy
  const canMoveToday = !!t.todayDay && !t.doneToday && !t.doneDayIds.has(t.todayDay.id) && !active;
  const reja = { to: t.todayDay ? `/plan?tab=hafta&day=${t.today}` : '/plan?tab=hafta', sub: canMoveToday ? 'Kunni ko‘chirish' : 'Hafta va oy' };

  return (
    <div className="page hx">
      {img ? <img className="hx-bg" src={img} alt="" decoding="async" /> : <div className="hx-bg blank" />}
      <div className="hx-shade" aria-hidden="true" />

      <header className="hx-head">
        <div style={{ minWidth: 0 }}>
          <h1>Salom{profile.name ? `, ${profile.name}` : ''}!</h1>
          <p className="num">
            Bu hafta {t.weekLogs.length} / {profile.daysPerWeek} mashg‘ulot
            {streak > 1 ? ` · ${streak} hafta ketma-ket` : ''}
          </p>
        </div>
        <Link to="/profile" className="hx-av" aria-label="Profil va sozlamalar">
          {profile.name ? profile.name[0].toUpperCase() : <Icon name="user" size={18} />}
        </Link>
      </header>

      {/* Hafta: 7 nuqta — bosilsa o'sha kun ochiladi */}
      <div className="hx-week" role="tablist" aria-label="Hafta kunlari">
        {DAYS_SHORT.map((d, i) => {
          const planned = t.days.find((x) => x.weekday === i);
          const done = planned ? t.doneDayIds.has(planned.id) : t.doneDays.has(i);
          const state = done ? 'done' : planned ? (i < t.today ? 'missed' : 'planned') : 'rest';
          return (
            <button
              key={d}
              role="tab"
              aria-selected={sel === i}
              aria-label={`${DAYS[i]}${i === t.today ? ' (bugun)' : ''}: ${planned ? planned.title : 'dam olish'}${done ? ', bajarildi' : ''}`}
              className={`${state} ${i === t.today ? 'today' : ''} ${sel === i ? 'sel' : ''}`}
              onClick={() => setSel(i)}
            >
              <span>{d}</span>
              <i aria-hidden="true" />
            </button>
          );
        })}
      </div>

      <div className="hx-rel">
        <CoachBanner />
      </div>

      <div className="hx-grow" />

      <section
        className="hx-dock"
        aria-live="polite"
        onTouchStart={(e) => (touchY.current = e.touches[0].clientY)}
        onTouchEnd={(e) => {
          const y0 = touchY.current;
          touchY.current = null;
          if (y0 !== null && y0 - e.changedTouches[0].clientY > 50) setAllOpen(true);
        }}
      >
        <NetState className="hx-st" />
        {daysSince !== null && daysSince >= 5 && !active && !comeback && <p className="hx-note">{daysSince} kundan beri zalda emassiz — qisqa mashq ham hisobga kiradi</p>}
        <div className="hx-ey">{eyebrow}</div>
        <h2 className="hx-ttl">{heading}</h2>
        {(meta || restMeta) && <p className="hx-meta num">{meta || restMeta}</p>}
        {mode === 'active' && (
          <div className="hx-prog" aria-hidden="true">
            <i style={{ width: `${activeTotal ? (activeDone / activeTotal) * 100 : 0}%` }} />
          </div>
        )}
        {mode === 'active' && staleHours >= 6 && (
          <div className="hx-stale">
            <span className="small">
              <b>{staleHours} soatdan beri ochiq.</b> {activeDone ? 'Yakunlashni unutdingizmi? Bajarilgan setlar saqlanadi.' : 'Hech bir set belgilanmagan.'}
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
        {cta}
        <div className="hx-under">
          {comeback && mode === 'start' && (
            <button className="hx-back" onClick={onStart}>
              To‘liq mashg‘ulot
            </button>
          )}
          {!isToday && mode !== 'rest' && (
            <button className="hx-back" onClick={() => setSel(t.today)}>
              <Icon name="left" size={16} /> Bugun
            </button>
          )}
          <button className="hx-all" onClick={() => setAllOpen(true)} aria-haspopup="dialog" aria-label="Yana: suv, tez mashg‘ulot, reja, cho‘zilish, kayfiyat, bugungi dars">
            <Icon name="up" size={20} /> Yana
          </button>
        </div>
      </section>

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

      <Sheet open={allOpen} onClose={() => setAllOpen(false)} label="Yana">
        {allOpen && (
          <HomeAll
            mode={mode}
            glasses={glasses}
            glassesGoal={glassesGoal}
            stretchId={stretchId}
            stretchMin={stretchMin}
            readiness={t.readinessToday}
            speech={speech}
            reja={reja}
            onClose={() => setAllOpen(false)}
            act={{ free: () => setFreeOpen(true), mood: () => setMoodOpen(true) }}
          />
        )}
      </Sheet>

      {/* kayfiyat — boshlashdan oldin (javob = boshlash) yoki «Yana»dan (faqat moslash) */}
      {readyStep}
      <ReadyStep
        open={moodOpen}
        img={img}
        current={t.readinessToday}
        onClose={() => setMoodOpen(false)}
        onPick={(v) => {
          setReadiness(v);
          setMoodOpen(false);
        }}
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

/** «Yana» — 6 ta narsa: suv (+1 stakan), tez mashg'ulot, reja, cho'zilish, kayfiyat, bugungi dars.
 * Qolganlari o'z bo'limida: ovqat — «Ovqat», maqsad va hisobot — «Natija», do'stlar — «Do'stlar»,
 * ro'yxat, o'zgartirish, ko'chirish, prognoz va rekord imkoniyati — «Reja», kutubxona va sozlamalar — profil. */
function HomeAll({
  mode,
  glasses,
  glassesGoal,
  stretchId,
  stretchMin,
  readiness,
  speech,
  reja,
  onClose,
  act,
}: {
  mode: Mode;
  glasses: number;
  glassesGoal: number;
  stretchId: string;
  stretchMin: number;
  readiness: number | undefined;
  speech: string;
  reja: { to: string; sub: string };
  onClose: () => void;
  act: { free: () => void; mood: () => void };
}) {
  const nav = useNavigate();
  const [toast, setToast] = useState<{ text: string; revert: () => void } | null>(null);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(id);
  }, [toast]);
  const addWater = useStore((s) => s.addWater);
  const stretchDone = Math.round(useStore((s) => s.stretchLog[isoDate()] ?? 0));
  const lessonsDone = useStore((s) => s.lessonsDone);
  const lesson = LESSONS.find((l) => !lessonsDone.includes(l.id)) ?? dailyPick(LESSONS);
  const voice = useUzVoice();
  const mood = readiness === undefined ? 'Bugun qandaysiz?' : readiness < 2.5 ? 'Charchagan' : readiness < 4 ? 'Odatdagidek' : 'Zo‘r';

  const drink = () => {
    addWater(250);
    setToast({ text: `Suv: ${glasses + 1} / ${glassesGoal} stakan`, revert: () => addWater(-250) });
  };
  // oyna tarixdan chiqib bo'lgach o'tamiz — aks holda orqaga qaytish bu sahifaga emas, oynaga tushadi
  const go = (to: string) => {
    onClose();
    afterSheetClosed(() => nav(to));
  };
  const run = (f: () => void) => {
    onClose();
    f();
  };
  const cells: { id: string; icon: string; label: string; sub: string; onClick: () => void }[] = [
    mode === 'active'
      ? { id: 'quick', icon: 'bolt', label: 'Tez mashg‘ulot', sub: 'Mashg‘ulot davom etyapti', onClick: () => go('/workout') }
      : { id: 'quick', icon: 'bolt', label: 'Tez mashg‘ulot', sub: 'O‘zingiz tanlaysiz', onClick: () => run(act.free) },
    { id: 'plan', icon: 'calendar', label: 'Reja', sub: reja.sub, onClick: () => go(reja.to) },
    { id: 'stretch', icon: 'updown', label: 'Cho‘zilish', sub: stretchDone ? `${stretchDone} / ${stretchMin} daqiqa` : `${stretchMin} daqiqa`, onClick: () => go(`/stretch/${stretchId}`) },
    { id: 'mood', icon: 'smile', label: 'Kayfiyat', sub: mood, onClick: () => run(act.mood) },
  ];

  return (
    <div className="yn">
      <div className="yn-head">
        <h3 className="yn-title">Yana</h3>
        {voice && (
          <button className="yn-speak" onClick={() => speakText(voice, speech)} aria-label="Ekrandagini ovozda o‘qib berish">
            <Icon name="volume" size={20} />
          </button>
        )}
      </div>

      <div className="yn-water">
        <Icon name="drop" size={24} />
        <div className="yn-txt">
          <b>Suv</b>
          <span className="num">
            {glasses} / {glassesGoal} stakan
          </span>
        </div>
        <button className="yn-add" onClick={drink} aria-label={`Bir stakan suv qo‘shish. Hozir ${glasses} / ${glassesGoal} stakan`}>
          +1 stakan
        </button>
      </div>

      <div className="yn-grid">
        {cells.map((x) => (
          <button key={x.id} className="yn-cell" onClick={x.onClick}>
            <Icon name={x.icon} size={24} />
            <b>{x.label}</b>
            <span>{x.sub}</span>
          </button>
        ))}
      </div>

      <button className="yn-row" onClick={() => go(`/lesson/${lesson.id}`)}>
        <Icon name="book" size={24} />
        <span className="yn-txt">
          <b>Bugungi dars</b>
          <span>
            {lesson.title} · {lesson.minutes} daqiqa
          </span>
        </span>
        <Icon name="right" size={20} />
      </button>

      {toast && (
        <div className="hk-toast" role="status">
          <Icon name="check" size={18} />
          <span>{toast.text}</span>
          <button
            onClick={() => {
              toast.revert();
              setToast(null);
            }}
          >
            Bekor qilish
          </button>
        </div>
      )}
    </div>
  );
}
