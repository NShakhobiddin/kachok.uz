// Bugun (1 + 4): bitta skelet — tepada qayerdasiz (hafta nuqtalari), o'rtada katta rasm,
// pastda nom, bitta katta tugma va «︿ Hammasi». Qolgan hamma imkoniyat (ro'yxat, ko'chirish, kayfiyat,
// rekord imkoniyati, suv, ovqat, cho'zilish, maqsad, do'stlar, hisobot, darslar, reja...) — «Hammasi» ichida:
// kun paneli (4 halqa), mashg'ulot chiplari, kataklar va qidiruv. Hech bir imkoniyat olib tashlanmagan.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CoachBanner } from '../components/CoachBanner';
import { ExercisePicker } from '../components/DayEditor';
import { MoveSheet, READY, ReadyStep, srcIdFor, useStartDay } from '../components/DayPlan';
import { NetState } from '../components/States';
import { useGoals } from '../components/Goals';
import { MEALS } from '../components/FoodDiary';
import { useMealIdeas } from '../components/Recipes';
import { RECIPE_PREFIX, fmtQty } from '../data/recipes';
import { speakText, useUzVoice } from '../components/SpeakButton';
import { Icon } from '../components/ui/Icon';
import { afterSheetClosed, Sheet } from '../components/ui/Sheet';
import { listFriends, socialReady, type Friend } from '../api/social';
import { EXERCISE_MAP, EXERCISES } from '../data/exercises';
import { ILLUSTRATIONS } from '../data/illustrations';
import { LESSONS } from '../data/lessons';
import { dailyPick } from '../data/motivation';
import { ROUTINE_MAP, routineMinutes } from '../data/routines';
import { fmtDay } from '../engine/goals';
import { estimateMinutes, manualPlanned } from '../engine/program';
import { EASY_READINESS, fmtKg } from '../engine/progression';
import { weekStreak, weekSummary } from '../engine/stats';
import { coachTip, type CoachTip } from '../engine/today';
import { activity } from '../lib/friends';
import { DAYS, DAYS_SHORT, addDays, daysBetween, fmtDuration, isoDate, startOfWeek } from '../lib/date';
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
const kg = (x: number) => fmtKg(x).replace('.', ',');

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
  const barKg = useStore((s) => s.settings.barKg);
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

  const ws = startOfWeek(new Date(t.dateKey + 'T12:00:00'));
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

  // bo'sh kunga mashq qo'shish; bekor qilish (suv qo‘shish va ko‘chirish ham shu yerdan bekor qilinadi)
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
  // yangi hafta boshida (du–cho) o'tgan hafta hisoboti haqida eslatma
  const reportSeen = useStore((s) => s.reportSeen);
  const prevWeek = addDays(ws, -7);
  const prevSum = useMemo(() => weekSummary(logs, prevWeek), [logs, prevWeek.getTime()]); // eslint-disable-line react-hooks/exhaustive-deps
  const showReport = t.today <= 2 && prevSum.workouts > 0 && reportSeen !== isoDate(prevWeek);

  const canStart = !active && !!day && day.exercises.length > 0 && !doneThisWeek && !(isToday && t.doneToday);
  const stretchId = t.trainedToday ? 'stretch-evening' : 'stretch-morning';
  const stretchMin = routineMinutes(ROUTINE_MAP[stretchId]);
  const mode: Mode = active ? 'active' : day && day.exercises.length === 0 ? 'empty' : canStart ? 'start' : day && doneThisWeek ? 'done' : day && isToday && t.doneToday ? 'trained' : 'rest';
  const restLike = mode === 'rest' || mode === 'trained';
  // 5+ kun tanaffusdan keyin bugungi ekran: «N kun bo'ldi» va lime «Yengil boshlash»
  const comeback = longBreak && isToday && (mode === 'start' || mode === 'rest' || mode === 'empty');
  const img = restLike ? REST_IMG : exImg;
  const nextText = t.nextDay && untilNext ? `${DAYS[t.nextDay.weekday].toLowerCase()}` : '';

  // murabbiy gapi (rekord imkoniyati yoki yengil kun) — «Hammasi» ichida
  const tired = t.readinessToday !== undefined && t.readinessToday < EASY_READINESS;
  const tip = useMemo(() => (mode === 'start' ? coachTip(plan, logs, { deload: t.deload, tired, barKg }) : null), [mode, plan, logs, t.deload, tired, barKg]);

  // «Eshitish» matni — ekrandagi asosiy narsa oddiy gap bilan
  const first = day?.exercises.map((pe) => EXERCISE_MAP[pe.exerciseId]).find(Boolean);
  const speech = comeback
    ? `${daysSince} kun bo‘ldi. 15 daqiqalik yengil mashg‘ulotdan boshlaymizmi? Boshlash uchun katta yashil tugmani bosing.`
    : mode === 'active'
      ? `Mashg‘ulot davom etyapti. ${activeDone} ta set bajarildi, ${Math.max(0, activeTotal - activeDone)} ta qoldi. Davom ettirish uchun yashil tugmani bosing.`
      : mode === 'start'
        ? `Salom${profile.name ? ', ' + profile.name : ''}! ${isToday ? 'Bugun' : DAYS[sel]} ${title.toLowerCase()} mashqi: ${day!.exercises.length} ta mashq, taxminan ${estMin} daqiqa.${first ? ` Birinchisi — ${first.name}.` : ''} Boshlash uchun katta yashil tugmani bosing.`
        : mode === 'done' || mode === 'trained'
          ? 'Barakalla! Bugungi mashq bajarildi. Endi suv iching, oqsilli ovqat yeng va kechqurun cho‘ziling.'
          : !isToday
            ? `${DAYS[sel]} — dam olish kuni. Bugungi kunga qaytish uchun tugmani bosing.`
            : `Bugun dam olish kuni. Mushaklar dam olganda o‘sadi. Xohlasangiz, ${stretchMin} daqiqalik yengil cho‘zilish qiling.${nextText ? ` Keyingi mashq — ${nextText}.` : ''}`;

  const waterGoal = Math.round((np.waterL + (t.todayDay ? np.waterTrainingL : 0)) * 1000);
  const glasses = Math.round(waterMl / 250);
  const glassesGoal = Math.max(1, Math.round(waterGoal / 250));

  const [allOpen, setAllOpen] = useState(false);
  const [moveOpen, setMoveOpen] = useState(false);
  const [moodOpen, setMoodOpen] = useState(false);
  const [tipOpen, setTipOpen] = useState(false);
  // «︿ Hammasi»: bosish yoki pastki qismni tepaga tortish
  const touchY = useRef<number | null>(null);

  // eyebrow, nom, qisqa ma'lumot va asosiy tugma — holatga qarab
  const eyebrow =
    mode === 'active'
      ? 'FAOL MASHG‘ULOT'
      : mode === 'done'
        ? '✓ BAJARILDI'
        : mode === 'trained'
          ? '✓ BUGUN MASHQ QILDINGIZ'
          : `${isToday ? 'BUGUN · ' : ''}${DAYS[sel].toUpperCase()}${past && mode === 'start' ? ' · O‘TKAZIB YUBORILGAN' : ''}`;
  const heading = comeback ? `${daysSince} kun bo‘ldi` : restLike ? (mode === 'trained' || (isToday && t.trainedToday) ? 'Barakalla! Endi tiklanish' : 'Dam olish kuni') : mode === 'empty' ? 'Bu kun hali bo‘sh' : title;
  const meta = comeback
    ? '15 daqiqadan boshlaymizmi?'
    : mode === 'active'
      ? `${activeDone} / ${activeTotal} set bajarildi`
      : mode === 'start'
        ? `${day!.exercises.length} ta mashq · ${fmtDuration(estMin)}${t.deload ? ' · yengil hafta' : ''}`
        : mode === 'empty'
          ? 'Bitta bosishda dastur mos mashqni o‘zi tanlaydi'
          : mode === 'done'
            ? dayLog
              ? `${fmtDuration(dayLog.durationMin)} · ${dayLog.exercises.reduce((a, e) => a + e.sets.filter((s) => s.done && !s.warmup).length, 0)} set`
              : ''
            : '';
  const restMeta = restLike && !comeback ? `Yengil cho‘zilish · ${stretchMin} daqiqa${nextText ? ` · keyingi mashq — ${nextText}` : ''}` : '';

  const cta = comeback ? (
    <button className="hx-go" onClick={lightStart}>
      <Icon name="play" size={24} /> YENGIL BOSHLASH
    </button>
  ) : mode === 'active' ? (
      <button className="hx-go" onClick={() => nav('/workout')}>
        <Icon name="play" size={24} /> DAVOM ETTIRISH
      </button>
    ) : mode === 'start' ? (
      <button className={`hx-go ${isToday ? '' : 'long'}`} onClick={onStart}>
        <Icon name="play" size={24} /> {isToday ? 'BOSHLASH' : 'BUGUN SHUNI BAJARISH'}
      </button>
    ) : mode === 'empty' ? (
      <button className="hx-go" onClick={plus}>
        <Icon name="plus" size={24} /> MASHQ QO‘SHISH
      </button>
    ) : mode === 'done' ? (
      <Link to={dayLog ? `/summary/${dayLog.id}` : '/progress'} className="hx-go ghost">
        NATIJANI KO‘RISH
      </Link>
    ) : isToday ? (
      <Link to={`/stretch/${stretchId}`} className="hx-go">
        <Icon name="play" size={24} /> CHO‘ZILISH
      </Link>
    ) : (
      <button className="hx-go ghost" onClick={() => setSel(t.today)}>
        Bugungi kunga qaytish
      </button>
    );
  // yangi narsa bor (hisobot, do'stlar bugun mashq qildi) — «Hammasi» yonida nuqta
  const friendsToday = useFriendsToday();
  const fresh = showReport || friendsToday.length > 0;

  return (
    <div className="page hx">
      {img ? <img className="hx-bg" src={img} alt="" decoding="async" /> : <div className="hx-bg blank" />}
      <div className="hx-shade" aria-hidden="true" />

      <header className="hx-head">
        <div style={{ minWidth: 0 }}>
          <h1>Salom{profile.name ? `, ${profile.name}` : ''}!</h1>
          <p className="num">
            bu hafta {t.weekLogs.length} / {profile.daysPerWeek}
            {streak > 1 ? ` · 🔥 ${streak} hafta` : ''}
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
              <i aria-hidden="true">{done ? <Icon name="check" size={10} stroke={3.6} /> : null}</i>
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
          <button className="hx-all" onClick={() => setAllOpen(true)} aria-haspopup="dialog" aria-label={`Hammasi: reja, suv, ovqat, cho‘zilish va boshqalar${fresh ? '. Yangi narsa bor' : ''}`}>
            <Icon name="up" size={18} /> Hammasi
            {fresh && <i className="hx-dot" aria-hidden="true" />}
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

      <Sheet open={allOpen} onClose={() => setAllOpen(false)} label="Hammasi">
        {allOpen && (
          <HomeAll
            mode={mode}
            isToday={isToday}
            canMove={mode === 'start' && isToday && !!t.todayDay}
            glasses={glasses}
            glassesGoal={glassesGoal}
            stretchId={stretchId}
            stretchMin={stretchMin}
            week={{ done: t.weekLogs.length, planned: profile.daysPerWeek }}
            readiness={t.readinessToday}
            tip={tip}
            speech={speech}
            report={showReport ? { week: isoDate(prevWeek), workouts: prevSum.workouts, planned: profile.daysPerWeek } : null}
            friends={friendsToday}
            onClose={() => setAllOpen(false)}
            act={{ move: () => setMoveOpen(true), free: () => setFreeOpen(true), mood: () => setMoodOpen(true), tip: () => setTipOpen(true) }}
          />
        )}
      </Sheet>

      {/* kayfiyat — boshlashdan oldin (javob = boshlash) yoki «Hammasi»dan (faqat moslash) */}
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

      <Sheet open={tipOpen} onClose={() => setTipOpen(false)} label="Rekord imkoniyati">
        {tipOpen && <TipBody tip={tip} />}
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

/** Murabbiy gapi: rekord imkoniyati yoki bugun yengilroq */
function TipBody({ tip }: { tip: CoachTip }) {
  return (
    <div className="stack gap-12">
      <h3 className="title">{tip?.kind === 'easy' ? 'Bugun yengilroq' : 'Rekord imkoniyati'}</h3>
      {!tip ? (
        <p className="muted">Bugun rejaning o‘zi yetarli — yangi rekord keyingi mashg‘ulotlarda chiqadi.</p>
      ) : tip.kind === 'pr' ? (
        <>
          <p className="hx-tip-big num">
            {tip.name} — {kg(tip.target.kg)} kg × {tip.target.reps}
          </p>
          <p className="muted num">
            Eng yaxshi natijangiz: {kg(tip.best.kg)} kg × {tip.best.reps}. Shuni bajarsangiz — yangi rekord. Texnika buzilsa, to‘xtang.
          </p>
        </>
      ) : tip.reason === 'deload' ? (
        <p className="muted">Yengil hafta: yuk kamroq — texnika va tiklanishga e’tibor bering. Keyingi haftadan yuk yana oshadi.</p>
      ) : (
        <p className="muted">Bugun charchagansiz: rekord shart emas — muhimi, ketma-ketlik uzilmaydi. Setlar va vazn biroz kamaytirildi.</p>
      )}
    </div>
  );
}

interface AllItem {
  id: string;
  icon: string;
  label: string;
  /** qisqa nom — chip va katakda */
  short?: string;
  sub?: string;
  /** katakda ko'rinadigan qisqa qiymat (foiz, vaqt, 3/3) */
  note?: string;
  /** qidiruv uchun qo'shimcha so'zlar */
  kw?: string;
  to?: string;
  run?: () => void;
  /** oyna ochiq qoladi (suv qo'shish, eshitish) */
  stay?: boolean;
  /** yangi narsa bor — yashil yoritiladi */
  hot?: boolean;
}

const uid = () => Math.random().toString(36).slice(2, 10);

/** Kun paneli halqasi: holat bir qarashda, bosilsa — shu yerda amal */
function HkRing({ icon, label, big, sub, frac, on, onClick, aria, expanded }: { icon: string; label: string; big: string; sub: string; frac: number; on?: boolean; onClick: () => void; aria: string; expanded?: boolean }) {
  const pct = Math.max(0, Math.min(1, frac)) * 100;
  return (
    <button className={`hk-ring ${on ? 'on' : ''}`} onClick={onClick} aria-label={aria} aria-expanded={expanded}>
      <span className="hk-ri" aria-hidden="true">
        <svg className="arc" viewBox="0 0 54 54">
          <circle cx="27" cy="27" r="22" className="bg" />
          {pct > 0 && <circle cx="27" cy="27" r="22" className="fg" pathLength={100} strokeDasharray={`${pct} 100`} />}
        </svg>
        <Icon name={icon} size={20} />
      </span>
      <span className="hk-rt" aria-hidden="true">
        {label}
        <b className="num">{big}</b>
        <em>{sub}</em>
      </span>
    </button>
  );
}

/** «Hammasi» — kun paneli: tepada 4 halqa (suv, ovqat, cho'zilish, reja), mashg'ulot chiplari va qolgan kataklar.
 * Har imkoniyat bitta joyda (takrorsiz); qidiruv — sarlavhadagi tugmada. */
function HomeAll({
  mode,
  isToday,
  canMove,
  glasses,
  glassesGoal,
  stretchId,
  stretchMin,
  week,
  readiness,
  tip,
  speech,
  report,
  friends,
  onClose,
  act,
}: {
  mode: Mode;
  isToday: boolean;
  canMove: boolean;
  glasses: number;
  glassesGoal: number;
  stretchId: string;
  stretchMin: number;
  week: { done: number; planned: number };
  readiness: number | undefined;
  tip: CoachTip;
  speech: string;
  report: { week: string; workouts: number; planned: number } | null;
  friends: Friend[];
  onClose: () => void;
  act: { move: () => void; free: () => void; mood: () => void; tip: () => void };
}) {
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [searching, setSearching] = useState(false);
  const [minH, setMinH] = useState<number | undefined>();
  const [foodOpen, setFoodOpen] = useState(false);
  const [toast, setToast] = useState<{ text: string; revert: () => void; water?: boolean } | null>(null);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(id);
  }, [toast]);
  const boxRef = useRef<HTMLDivElement>(null);
  const { np, eatenToday } = useNutrition();
  const ideas = useMealIdeas(np);
  const addWater = useStore((s) => s.addWater);
  const addFood = useStore((s) => s.addFood);
  const removeFood = useStore((s) => s.removeFood);
  const stretchDone = useStore((s) => s.stretchLog[isoDate()] ?? 0);
  const goal = useGoals().find((g) => !g.goal.doneAt);
  const lessonsDone = useStore((s) => s.lessonsDone);
  const lesson = LESSONS.find((l) => !lessonsDone.includes(l.id)) ?? dailyPick(LESSONS);
  const voice = useUzVoice();
  const pick = ideas.picks[0];
  const mood = readiness === undefined ? 'so‘ralmagan' : readiness < 2.5 ? 'charchagan' : readiness < 4 ? 'odatdagidek' : 'zo‘r';
  const eaten = Math.round(eatenToday);

  const drink = () => {
    addWater(250);
    setToast({ text: `Suv: ${glasses + 1} / ${glassesGoal} stakan`, revert: () => addWater(-250), water: true });
  };
  const eat = () => {
    if (!pick) return;
    const id = uid();
    addFood({ id, date: isoDate(), meal: ideas.slot, foodId: RECIPE_PREFIX + pick.recipe.id, name: pick.recipe.name, label: `${fmtQty(pick.servings)} porsiya`, kcal: pick.kcal, p: pick.p, f: pick.f, c: pick.c });
    setToast({ text: `«${pick.recipe.name}» kundalikka yozildi`, revert: () => removeFood(id) });
  };

  const items: Record<string, AllItem> = {
    list: { id: 'list', icon: 'list', label: 'Bugungi mashqlar', short: 'Ro‘yxat', sub: 'to‘liq ro‘yxat', kw: 'mashq royxat', to: '/plan' },
    edit: { id: 'edit', icon: 'edit', label: 'O‘zgartirish', sub: 'set, almashtirish', kw: 'tahrir set takror dam almashtirish qoshish', to: '/plan' },
    move: { id: 'move', icon: 'calendar', label: 'Boshqa kunga', short: 'Ko‘chirish', sub: 'shu hafta yoki har hafta', kw: 'kochirish ertaga', run: act.move },
    free: { id: 'free', icon: 'bolt', label: 'Erkin mashg‘ulot', short: 'Erkin', sub: 'o‘zingiz tanlaysiz', kw: 'erkin', run: act.free },
    mood: { id: 'mood', icon: 'pulse', label: 'Kayfiyat', short: readiness === undefined ? 'Kayfiyat' : `Kayfiyat: ${mood}`, sub: mood, kw: 'tayyorlik charchagan zor', run: act.mood },
    tip: {
      id: 'tip',
      icon: 'trophy',
      label: tip?.kind === 'easy' ? 'Bugun yengilroq' : 'Rekord imkoniyati',
      short: tip?.kind === 'pr' ? `Rekord ${kg(tip.target.kg)}×${tip.target.reps}` : tip?.kind === 'easy' ? 'Yengilroq' : 'Rekord',
      sub: tip?.kind === 'pr' ? `${kg(tip.target.kg)} × ${tip.target.reps}` : undefined,
      kw: 'rekord murabbiy',
      run: act.tip,
    },
    speak: { id: 'speak', icon: 'volume', label: 'Eshitish', sub: 'ovozda o‘qib beradi', kw: 'ovoz', run: () => speakText(voice, speech), stay: true },
    plan: { id: 'plan', icon: 'calendar', label: 'Hafta va oy', sub: 'reja', kw: 'reja hafta oy kalendar', to: '/plan?tab=hafta' },
    forecast: { id: 'forecast', icon: 'up', label: 'Prognoz', sub: 'oy oxirida', kw: 'prognoz yengil hafta oy', to: '/plan?tab=oy' },
    settings: { id: 'settings', icon: 'settings', label: 'Sozlamalar', sub: 'reja, kunlar', kw: 'sozlama usul kunlar dastur', to: '/program' },
    water: { id: 'water', icon: 'drop', label: `Suv · ${glasses} / ${glassesGoal}`, sub: '+1 stakan', kw: 'suv', run: drink, stay: true },
    food: pick
      ? { id: 'food', icon: 'food', label: 'Ovqat', sub: ideas.mode === 'over' ? 'kaloriya bajarildi' : `${MEALS[ideas.slot].toLowerCase()}: ${pick.recipe.name}`, kw: 'ovqat taom retsept', to: `/nutrition?tab=recipes&r=${pick.recipe.id}` }
      : { id: 'food', icon: 'food', label: 'Ovqat', kw: 'ovqat taom', to: '/nutrition' },
    diary: { id: 'diary', icon: 'food', label: 'Ovqat kundaligi', sub: `bugun ${eaten} / ${np.kcal} kkal`, kw: 'ovqat kundalik kaloriya', to: '/nutrition' },
    stretch: { id: 'stretch', icon: 'spine', label: 'Cho‘zilish', sub: `${stretchMin} daqiqa`, kw: 'chozilish', to: `/stretch/${stretchId}` },
    goal: { id: 'goal', icon: 'target', label: 'Maqsad', sub: goal ? goal.status.title : 'maqsad qo‘yish', note: goal ? (goal.status.eta ? `~${fmtDay(goal.status.eta)}` : `${Math.round(goal.status.progress * 100)}%`) : undefined, kw: 'maqsad', to: goal ? '/progress#goals' : '/progress?goal=new' },
    friends: { id: 'friends', icon: 'users', label: 'Do‘stlar', sub: friends.length ? `${friends[0].name || 'Do‘stingiz'} bugun mashq qildi` : undefined, note: friends.length ? `${friends.length} kishi bugun` : undefined, kw: 'dostlar lenta reyting', to: '/friends', hot: friends.length > 0 },
    report: { id: 'report', icon: 'chart', label: report ? 'O‘tgan hafta' : 'Hisobot', sub: report ? `${report.workouts}/${report.planned} mashg‘ulot` : undefined, note: report ? `${report.workouts}/${report.planned} · yangi` : undefined, kw: 'hisobot hafta', to: report ? `/report?w=${report.week}` : '/report', hot: !!report },
    lesson: { id: 'lesson', icon: 'book', label: 'Bugungi dars', short: 'Dars', sub: lesson.title, note: `${lesson.minutes} daq`, kw: 'dars ' + lesson.title, to: `/lesson/${lesson.id}` },
    routines: { id: 'routines', icon: 'heart', label: 'To‘plamlar', sub: 'uyda, sog‘liq', kw: 'toplam uy soglik dastur', to: '/routines?tab=health' },
    library: { id: 'library', icon: 'search', label: 'Mashqlar kutubxonasi', short: 'Kutubxona', sub: 'texnika, mushaklar', note: 'mashqlar', kw: 'kutubxona mushak texnika', to: '/library' },
  };
  if (!voice) delete items.speak;
  if (mode !== 'start') delete items.tip;
  if (!canMove) delete items.move;
  if (mode === 'active') delete items.free;
  if (!isToday || mode === 'done' || mode === 'trained') delete items.mood;

  const chips = ['list', 'edit', 'move', 'mood', 'free', 'tip'].filter((id) => items[id]).map((id) => items[id]);
  const cells = ['speak', 'forecast', 'goal', 'friends', 'report', 'lesson', 'routines', 'library', 'settings'].filter((id) => items[id]).map((id) => items[id]);
  const norm = (s: string) => s.toLowerCase().replace(/[‘’'ʻʼ`]/g, '');
  const found = searching && q.trim() ? Object.values(items).filter((x) => norm(`${x.label} ${x.short ?? ''} ${x.sub ?? ''} ${x.kw ?? ''}`).includes(norm(q.trim()))) : null;

  const go = (x: AllItem) => {
    if (x.run) {
      x.run();
      if (!x.stay) onClose();
      return;
    }
    onClose();
    // oyna tarixdan chiqib bo'lgach o'tamiz — aks holda orqaga qaytish bu sahifaga emas, oynaga tushadi
    afterSheetClosed(() => nav(x.to!));
  };
  // qidiruv ochilganda oyna balandligi saqlanadi — natija kam bo'lsa ham oyna sakramaydi
  const toggleSearch = () => {
    if (!searching) setMinH(boxRef.current?.offsetHeight);
    else {
      setQ('');
      setMinH(undefined);
    }
    setSearching(!searching);
  };
  const stretchShown = Math.round(stretchDone);

  return (
    <div ref={boxRef} className="stack gap-12 hk" style={minH ? { minHeight: minH } : undefined}>
      <div className="hk-head">
        <h3 className="title">Hammasi</h3>
        <button className={`hk-sbtn ${searching ? 'on' : ''}`} onClick={toggleSearch} aria-label={searching ? 'Qidiruvni yopish' : 'Qidirish'} aria-expanded={searching}>
          <Icon name="search" size={18} />
        </button>
      </div>
      {searching && (
        <label className="hx-search">
          <Icon name="search" size={18} />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="«suv», «ko‘chirish», «oy»…" aria-label="Qidirish" />
          <button type="button" className="hk-cancel" onClick={toggleSearch}>
            Bekor
          </button>
        </label>
      )}
      {searching ? (
        found ? (
          found.length ? (
            <div className="hx-fav">
              {found.map((x) => (
                <button key={x.id} className="hx-tile wide" onClick={() => go(x)}>
                  <Icon name={x.icon} size={20} />
                  <span>
                    {x.label}
                    {x.sub && <em>{x.sub}</em>}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <p className="small muted">Topilmadi. Boshqa so‘z bilan qidiring.</p>
          )
        ) : (
          <p className="small muted">Masalan: «suv», «ko‘chirish», «dars», «maqsad».</p>
        )
      ) : (
        <>
          <div className="hk-rings">
            <HkRing
              icon="drop"
              label="Suv"
              big={`${glasses} / ${glassesGoal}`}
              sub={glasses >= glassesGoal ? '✓ yetarli' : 'bosing: +1'}
              frac={glasses / glassesGoal}
              on={!!toast?.water}
              onClick={drink}
              aria={`Suv: ${glasses} / ${glassesGoal} stakan. Bosing — bir stakan qo‘shiladi`}
            />
            <HkRing
              icon="food"
              label="Ovqat"
              big={`${eaten}`}
              sub={`/ ${np.kcal} kkal`}
              frac={eaten / np.kcal}
              on={foodOpen}
              expanded={foodOpen}
              onClick={() => setFoodOpen(!foodOpen)}
              aria={`Ovqat: bugun ${eaten} / ${np.kcal} kkal. Keyingi ovqatni ko‘rish`}
            />
            <HkRing
              icon="spine"
              label="Cho‘zilish"
              big={`${stretchShown} / ${stretchMin}`}
              sub="daqiqa"
              frac={stretchDone / stretchMin}
              onClick={() => go(items.stretch)}
              aria={`Cho‘zilish: ${stretchShown} / ${stretchMin} daqiqa. Boshlash`}
            />
            <HkRing
              icon="calendar"
              label="Reja"
              big={`${week.done} / ${week.planned}`}
              sub="hafta va oy"
              frac={week.done / Math.max(1, week.planned)}
              onClick={() => go(items.plan)}
              aria={`Reja: bu hafta ${week.done} / ${week.planned} mashg‘ulot. Hafta va oyni ochish`}
            />
          </div>

          {foodOpen && (
            <div className="hk-food">
              {pick ? (
                <>
                  <div className="hk-food-k">{ideas.mode === 'over' ? 'KALORIYA BAJARILDI · YENGIL TAMADDI' : `KEYINGI OVQAT · ${MEALS[ideas.slot].toUpperCase()}`}</div>
                  <h4>{pick.recipe.name}</h4>
                  <p className="num">
                    {pick.kcal} kkal · {pick.p} g oqsil{pick.servings !== 1 ? ` · ${fmtQty(pick.servings)} porsiya` : ''}
                  </p>
                </>
              ) : (
                <h4>Bugungi ovqat</h4>
              )}
              <div className="hk-bar" aria-hidden="true">
                <i style={{ width: `${Math.min(100, (eaten / np.kcal) * 100)}%` }} />
              </div>
              <p className="hk-food-s num">
                bugun {eaten} / {np.kcal} kkal
              </p>
              <div className="hk-food-row">
                {pick ? (
                  <>
                    <button onClick={() => go(items.food)}>Retsept</button>
                    <button className="p" onClick={eat}>
                      Yedim
                    </button>
                  </>
                ) : (
                  <button className="p" onClick={() => go(items.diary)}>
                    Kundalikni ochish
                  </button>
                )}
              </div>
              {pick && (
                <button className="hk-link" onClick={() => go(items.diary)}>
                  Ovqat kundaligi <Icon name="right" size={14} />
                </button>
              )}
            </div>
          )}

          {chips.length > 0 && (
            <div>
              <div className="hx-gt">Bugungi mashg‘ulot</div>
              <div className="hk-chips">
                {chips.map((x) => (
                  <button key={x.id} className="hk-chip" onClick={() => go(x)}>
                    <Icon name={x.icon} size={18} />
                    {x.short ?? x.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <div className="hx-gt">Reja va boshqalar</div>
            <div className="hk-grid">
              {cells.map((x) => (
                <button key={x.id} className={`hk-cell ${x.hot ? 'hot' : ''}`} onClick={() => go(x)} aria-label={`${x.label}${x.sub ? `: ${x.sub}` : ''}`}>
                  <Icon name={x.icon} size={22} />
                  <span>{x.short ?? x.label}</span>
                  {x.note && <em className="num">{x.note}</em>}
                  {x.hot && <i className="hk-dot" aria-hidden="true" />}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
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
