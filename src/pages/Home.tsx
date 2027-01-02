// Bugun («Hafta halqalari»): tepada GYMbos belgisi, «Eshitish» tugmasi, profil (burchagida olov). Kayfiyat «Boshlash»da so'raladi, javobi — kartada.
// Hafta — 7 kun: mashq kunlarida halqa (bajarilsa to'la), dam kunlari oddiy raqam. Ostida Ovqat va Suv plitkalari,
// keyin tanlangan kun kartasi (nom, qisqa ma'lumot, tana xaritasi); mashqlar ro'yxati karta tagidagi tugma bilan ochiladi.
// Pastda bitta katta tugma va yonida «Boshqacha»: vaqt kam, charchoq, ko'chirish, cho'zilish, boshqa mashq, dars.
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { BodyMap2DLazy as BodyMap2D } from '../components/BodyMap2DLazy';
import { CoachBanner } from '../components/CoachBanner';
import { Battery, moodOf, READY, ReadyStep, rx, srcIdFor, useStartDay } from '../components/DayPlan';
import { ExerciseThumb } from '../components/ExerciseThumb';
import { Logo } from '../components/Logo';
import { NetState } from '../components/States';
import { speakText, useUzVoice } from '../components/SpeakButton';
import { Icon, type IconName } from '../components/ui/Icon';
import { afterSheetClosed, Sheet } from '../components/ui/Sheet';
import { Unfold } from '../components/ui/Unfold';
import { EXERCISE_MAP } from '../data/exercises';
import { ILLUSTRATIONS } from '../data/illustrations';
import { repdbMotion } from '../data/repdb';
import { holdSec, ROUTINE_MAP, routineExercises, routineMinutes } from '../data/routines';
import { fmtKcal } from '../engine/plate';
import { estimateMinutes } from '../engine/program';
import { EASY_READINESS, fmtKg } from '../engine/progression';
import { allowed } from '../engine/rules';
import { muscleRecovery, weekStreak } from '../engine/stats';
import { todayLesson } from '../lib/lessons';
import { stretchFor } from '../lib/sets';
import { exFinished, setTotals, shownSets } from '../lib/woSets';
import { addDays, DAYS, DAYS_SHORT, daysBetween, fmtDuration, isoDate, startOfWeek } from '../lib/date';
import { useArmed } from '../lib/hooks';
import { bodyRegions, dayTitle, isNamedDay } from '../lib/plainTitle';
import { recoverySummary } from '../lib/recovery';
import { useNutrition } from '../lib/useNutrition';
import { dotState, useDayPlan, useToday } from '../lib/useToday';
import { useStore } from '../store/useStore';
import type { Exercise, MuscleId } from '../types';
import { fx } from '../lib/fx';
import { askHelp, takeApplied } from '../lib/wishApply';

/** «AI bilan tuzish» oynasi: birinchi yuklanishda kerak emas */
const AskSheet = lazy(() => import('../components/AskSheet').then((m) => ({ default: m.AskSheet })));

const REST_IMG = `${import.meta.env.BASE_URL}illustrations/hamstring-stretch.webp`;
type Mode = 'active' | 'start' | 'done' | 'empty' | 'trained' | 'rest';

/** shuncha soatdan ko'p ochiq turgan mashg'ulot — unutilgan hisoblanadi */
const STALE_H = 6;

/** mashqlar ro'yxati qaysi tashrifda ochilgan (manzil kaliti) */
let listOpenAt = '';

export default function Home() {
  const nav = useNavigate();
  const [params, setParams] = useSearchParams();
  const profile = useStore((s) => s.profile)!;
  const program = useStore((s) => s.program);
  const logs = useStore((s) => s.logs);
  const active = useStore((s) => s.active);
  const finishWorkout = useStore((s) => s.finishWorkout);
  const discardWorkout = useStore((s) => s.discardWorkout);
  const setReadiness = useStore((s) => s.setReadiness);
  const t = useToday();
  const { np, eatenToday } = useNutrition();
  const waterMl = useStore((s) => s.water[t.dateKey] ?? 0);
  const addWater = useStore((s) => s.addWater);
  const voice = useUzVoice();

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
  // «charchagan» javobisiz reja — kartada «17 set o‘rniga 11» deb farqi aytiladi
  const usual = useDayPlan(day, null);
  const srcId = day ? srcIdFor(program, t.meso, t.rotKeys, day) : null;

  const now = new Date();
  const doneThisWeek = !!day && t.doneDayIds.has(day.id);
  const dayLog = day ? t.weekLogs.find((l) => l.dayId === day.id) : undefined;
  const past = sel < t.today;
  const isToday = sel === t.today;
  const streak = useMemo(() => weekStreak(logs, profile), [logs, profile]);
  const estMin = useMemo(() => (plan.length ? estimateMinutes(plan.map(({ pe, sug }) => ({ ...pe, sets: sug.sets }))) : 0), [plan]);
  // Reja va kun sahifasidagi bilan bir xil son (5 ga yaxlitlanmaydi): «32 daqiqa»
  const estText = `${Math.max(1, Math.round(estMin))} daqiqa`;

  // rasm: faol / tanlangan kun mashqlaridan birinchisi — videosi bo‘lsa uning kadri (mashq sahifasidagi personaj), bo‘lmasa eski rasm
  const exIds = active ? active.log.exercises.map((e) => e.exerciseId) : (day?.exercises.map((pe) => pe.exerciseId) ?? []);
  const exImg = exIds.map((id) => repdbMotion(id, profile.sex)?.poster ?? ILLUSTRATIONS[id]?.src).find(Boolean) ?? null;
  // foydalanuvchi nom bergan kun (davom etayotgan mashg'ulot ham) — o'sha nom bilan
  const titleDay = active ? program?.days.find((d) => d.id === active.log.dayId) : day;
  const title = dayTitle(titleDay, exIds);

  // boshlash: tayyorlik bugun so'ralmagan bo'lsa — avval butun ekranda bitta savol (3 ta yuz)
  // kayfiyat ekranida rasm o'rniga: kun nomi, «N mashq · ~M daqiqa» va bugun ishlaydigan mushaklar (neon yonadi)
  const readyDay = exIds.length ? { title, meta: `${exIds.length} mashq · ~${estText}`, primary: muscles(exIds, 'primary') } : null;
  const { start: onStart, sheet: readyStep } = useStartDay(day, plan, { full: true, img: exImg, ready: readyDay });
  // bo'sh kunga mashq qo'shish va uni bekor qilish
  const addAutoPlanned = useStore((s) => s.addAutoPlanned);
  const setProgram = useStore((s) => s.setProgram);
  const [undo, setUndo] = useState<{ text: string; revert: () => void } | null>(takeApplied);
  const [askOpen, setAskOpen] = useState(false);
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

  // unutilgan mashg'ulot: STALE_H soatdan ko'p ochiq turgan bo'lsa yakunlash taklif qilinadi
  const discard = useArmed();
  const openMin = active ? Math.max(1, Math.floor((now.getTime() - new Date(active.log.startedAt).getTime()) / 60000)) : 0;
  const staleHours = Math.floor(openMin / 60);
  const stale = staleHours >= STALE_H;
  // ochiq mashg'ulot vaqti kartada ko'rinadi — sahifa ochiq turganda ham yangilanib boradi
  const isLive = !!active;
  const [, tick] = useState(0);
  useEffect(() => {
    if (!isLive) return;
    const id = setInterval(() => tick((n) => n + 1), 30_000);
    return () => clearInterval(id);
  }, [isLive]);
  const { done: activeDone, total: activeTotal } = setTotals(active?.log.exercises ?? []);
  const finished = logs.filter((l) => l.finishedAt);
  const lastLog = finished.reduce<(typeof finished)[number] | undefined>((a, l) => (!a || l.startedAt > a.startedAt ? l : a), undefined);
  const daysSince = lastLog ? daysBetween(new Date(lastLog.startedAt), now) : null;
  // 5+ kun tanaffus: «N kun bo'ldi — 15 daqiqadan boshlaymizmi?» (to'liq mashg'ulot ham qoladi)
  const longBreak = daysSince !== null && daysSince >= 5 && !active;
  // yengil boshlash — Tez mashg'ulot ekrani 15 daqiqa bilan: har mashqdan 2 set, «charchagan» tayyorlik (vazn kamayadi)
  const lightStart = () => nav('/quick?min=15&light=1');
  const untilNext = t.nextDay ? (t.nextDay.weekday - t.today + 7) % 7 || 7 : null;

  const canStart = !active && !!day && day.exercises.length > 0 && !doneThisWeek && !(isToday && t.doneToday);
  // ?start=1 — bot kartasidagi «Boshlash»: bugungi mashg'ulot darhol boshlanadi, ochig'i bo'lsa — davom etadi.
  // Manzil avval tozalanadi (orqaga qaytganda qayta boshlanmasin), keyin boshlanadi
  const startLink = params.get('start') === '1';
  const [startNow, setStartNow] = useState(false);
  useEffect(() => {
    if (startLink) {
      setStartNow(true);
      setParams({}, { replace: true });
    } else if (startNow) {
      setStartNow(false);
      if (active) nav('/workout');
      else if (canStart && isToday) onStart();
    }
  }, [startLink, startNow]); // eslint-disable-line react-hooks/exhaustive-deps
  // og'riq yoki kasallik belgilangan bo'lsa — unga mos cho'zilish (lib/sets.ts → stretchFor)
  const stretchId = stretchFor(profile, t.trainedToday ? 'stretch-evening' : 'stretch-morning')!.id;
  const stretchMin = routineMinutes(ROUTINE_MAP[stretchId]);
  const mode: Mode = active ? 'active' : day && day.exercises.length === 0 ? 'empty' : canStart ? 'start' : day && doneThisWeek ? 'done' : day && isToday && t.doneToday ? 'trained' : 'rest';
  const restLike = mode === 'rest' || mode === 'trained';
  // 5+ kun tanaffusdan keyin bugungi ekran: «N kun bo'ldi» va lime «Yengil boshlash».
  // Bugun dam kuni bo'lsa ochiladigan o'tkazib yuborilgan kun ham shunday — to'liq mashg'ulot karta ichida qoladi
  const carried = !t.todayDay && !t.trainedToday && !!t.missed && sel === t.missed.weekday;
  const comeback = longBreak && (isToday || carried) && (mode === 'start' || mode === 'rest' || mode === 'empty');
  const img = restLike ? REST_IMG : exImg;
  const nextText = t.nextDay && untilNext ? `${DAYS[t.nextDay.weekday].toLowerCase()}` : '';

  // «Eshitish» matni — ekrandagi asosiy narsa oddiy gap bilan
  const first = day?.exercises.map((pe) => EXERCISE_MAP[pe.exerciseId]).find(Boolean);
  const speech = comeback
    ? `${daysSince} kun bo‘ldi. 15 daqiqalik yengil mashg‘ulotdan boshlaymizmi? Boshlash uchun katta yashil tugmani bosing.`
    : mode === 'active'
      ? `Mashg‘ulot davom etyapti. ${activeDone} ta set bajarildi, ${Math.max(0, activeTotal - activeDone)} ta qoldi. Davom ettirish uchun yashil tugmani bosing.`
      : mode === 'start'
        ? `Salom${profile.name ? ', ' + profile.name : ''}! ${isToday ? 'Bugun' : DAYS[sel]} ${isNamedDay(titleDay) ? title : `${title.toLowerCase()} mashqi`}: ${day!.exercises.length} ta mashq, taxminan ${estText}.${first ? ` Birinchisi — ${first.name}.` : ''} Boshlash uchun katta yashil tugmani bosing.`
        : mode === 'done' || mode === 'trained'
          ? 'Barakalla! Bugungi mashq bajarildi. Endi suv iching, oqsilli ovqat yeng va kechqurun cho‘ziling.'
          : !isToday
            ? `${DAYS[sel]} — dam olish kuni. Bugunga qaytish uchun pastdagi tugmani bosing.`
            : `Bugun dam olish kuni. Mushaklar dam olganda o‘sadi. Xohlasangiz, ${stretchMin} daqiqalik yengil cho‘zilish qiling.${nextText ? ` Keyingi mashq — ${nextText}.` : ''}`;

  // ovqat sahifasi bilan bir xil: reja kuni yoki bugun erkin mashg'ulot qilingan bo'lsa — mashq kuni me'yori
  const waterGoal = Math.round((np.waterL + (t.todayDay || t.trainedToday ? np.waterTrainingL : 0)) * 1000);
  const glasses = Math.round(waterMl / 250);
  const glassesGoal = Math.max(1, Math.round(waterGoal / 250));
  const kcalLeft = np.kcal - eatenToday;
  const drink = () => {
    // stakan qo'shildi — «blup»; kunlik me'yorga yetdi — muvaffaqiyat
    fx(glasses + 1 === glassesGoal ? 'success' : 'water');
    addWater(250);
    setUndo({ text: `Suv: ${glasses + 1} / ${glassesGoal} stakan`, revert: () => addWater(-250) });
  };

  const [allOpen, setAllOpen] = useState(false);
  const [moodOpen, setMoodOpen] = useState(false);

  // eyebrow, nom, qisqa ma'lumot va asosiy tugma — holatga qarab
  const eyebrow =
    mode === 'active'
      ? stale
        ? 'Mashg‘ulot tugatilmagan'
        : 'Mashg‘ulot davom etyapti'
      : mode === 'done'
        ? `${DAYS[sel]}, bajarildi`
        : mode === 'trained'
          ? 'Bugun mashq qildingiz'
          : isToday
            ? `Bugun, ${DAYS[sel].toLowerCase()}`
            : `${DAYS[sel]}${past && mode === 'start' && !t.beforeStart(sel) ? ', o‘tkazib yuborilgan' : ''}`;
  const heading = comeback ? `${daysSince} kun bo‘ldi` : restLike ? (mode === 'trained' || (isToday && t.trainedToday) ? 'Barakalla! Endi tiklanish' : 'Dam olish kuni') : mode === 'empty' ? 'Bu kun hali bo‘sh' : title;
  const meta = comeback
    ? '15 daqiqadan boshlaymizmi?'
    : mode === 'active'
      ? `${activeDone} / ${activeTotal} set bajarildi`
      : mode === 'start'
        ? `${day!.exercises.length} ta mashq, taxminan ${estText}${t.deload ? ', yengil hafta' : ''}`
        : mode === 'empty'
          ? 'Bitta bosishda dastur mos mashqni o‘zi tanlaydi'
          : mode === 'done'
            ? dayLog
              ? `${dayLog.exercises.reduce((a, e) => a + e.sets.filter((s) => s.done && !s.warmup).length, 0)} ta set, ${fmtDuration(dayLog.durationMin)}`
              : ''
            : '';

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
        <Icon name="play" size={24} /> {isToday ? 'Boshlash' : 'Bugun bajarish'}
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
        <Icon name="left" size={20} /> Bugunga qaytish
      </button>
    );
  // hafta rejasi: bugun mashg'ulot kuni bo'lsa — bugungi kun yoyilgan holda ochiladi (u yerda ko'chirish)
  const canMoveToday = !!t.todayDay && !t.doneToday && !t.doneDayIds.has(t.todayDay.id) && !active;
  const planTo = t.todayDay ? `/plan?tab=hafta&day=${t.today}` : '/plan?tab=hafta';
  // «Charchadim» — bitta bosishda: bugungi tayyorlik «charchagan» (setlar va vazn biroz kamayadi); bekor qilsa avvalgi javob qaytadi
  const tired = () => {
    const prev = t.readinessToday;
    fx('select');
    setReadiness(READY[0].v);
    setUndo({ text: 'Yengillashtirildi: setlar va vazn biroz kamaydi', revert: () => setReadiness(prev) });
  };

  // 3.1 «Kun plitkalari»: tanlangan kun kartasi (o'ng tomonda tana xaritasi) va o'sha kunning mashqlari
  const rec = useMemo(() => muscleRecovery(logs), [logs]);
  const recSum = useMemo(() => recoverySummary(rec), [rec]);
  const ws = useMemo(() => startOfWeek(new Date(t.dateKey + 'T12:00:00')), [t.dateKey]);
  // mashqlar ro'yxati karta tagidagi tugma bilan ochiladi; boshqa kun tanlansa yopiladi
  // ro'yxatdan mashqqa kirib «orqaga» qaytilsa — ochiq holida turadi (sahifa bosilgan qatorga yig'iladi)
  const here = useLocation().key;
  const [listOpen, setOpen] = useState(() => listOpenAt === here);
  const setListOpen = (v: boolean) => {
    listOpenAt = v ? here : '';
    setOpen(v);
  };
  const [listFor, setListFor] = useState(sel);
  if (listFor !== sel) {
    setListFor(sel);
    setListOpen(false);
  }
  const doneIds = dayLog ? dayLog.exercises.filter((e) => e.sets.some((x) => x.done && !x.warmup)).map((e) => e.exerciseId) : [];
  const mapIds = mode === 'done' && doneIds.length ? doneIds : exIds;
  const regions = mode === 'start' || mode === 'active' ? bodyRegions(mapIds).slice(0, 3) : [];
  // qisqa ma'lumot ikonka bilan: mashq kunida — mashqlar, setlar, vaqt; dam kunida — tiklanish va keyingi mashq
  type MetaItem = [icon: IconName, text: string];
  const workSets = plan.reduce((a, { sug }) => a + sug.sets, 0);
  // bugungi holat javobi berilgan bo'lsa — kartada: nima o'zgargani va «O‘zgartirish» («Boshlash» endi qayta so'ramaydi)
  const mood = t.readinessToday === undefined ? null : moodOf(t.readinessToday);
  const usualSets = usual.reduce((a, { sug }) => a + sug.sets, 0);
  const isTired = t.readinessToday !== undefined && t.readinessToday < EASY_READINESS;
  const moodRow =
    !mood || mode !== 'start' || comeback
      ? null
      : !isTired
        ? [mood.label, 'bugungi holatingiz']
        : usualSets > workSets
          ? ['Yengillashtirildi', `charchagansiz: ${usualSets} set o‘rniga ${workSets}`]
          : [mood.label, t.deload ? 'yengil hafta, setlar shundoq ham kam' : 'vazn biroz yengilroq'];
  const doneSets = dayLog ? dayLog.exercises.reduce((a, e) => a + e.sets.filter((s) => s.done && !s.warmup).length, 0) : 0;
  const metaItems: MetaItem[] = comeback
    ? [['timer', meta]]
    : mode === 'start'
      ? [['dumbbell', `${day!.exercises.length} ta mashq`], ['list', `${workSets} set`], ['clock', estText], ...(t.deload ? [['trendDown', 'yengil hafta'] as MetaItem] : [])]
      : mode === 'done' && dayLog
        ? [['list', `${doneSets} set`], ['clock', fmtDuration(dayLog.durationMin)]]
        : restLike
          ? [['pulse', recSum.title], ...(nextText ? [['calendar', `Keyingi mashq — ${nextText}`] as MetaItem] : [])]
          : [];
  const stretch = ROUTINE_MAP[stretchId];
  type Row = { key: string; ex: Exercise; sub: string; done?: boolean; to: string };
  const rows: Row[] =
    mode === 'active'
      ? active!.log.exercises.flatMap((e, i) => {
          const ex = EXERCISE_MAP[e.exerciseId];
          if (!ex) return [];
          const own = shownSets(e.sets);
          return [{ key: e.exerciseId + i, ex, sub: `${own.filter((x) => x.done).length} / ${own.length} set`, done: exFinished(e.sets), to: '/workout' }];
        })
      : mode === 'done' && dayLog
        ? dayLog.exercises.flatMap((e, i) => {
            const ex = EXERCISE_MAP[e.exerciseId];
            const work = e.sets.filter((x) => x.done && !x.warmup);
            if (!ex || !work.length) return [];
            const top = Math.max(...work.map((x) => x.kg));
            return [{ key: e.exerciseId + i, ex, sub: `${work.length} set${top > 0 ? ` · ${fmtKg(top)} kg` : ''}`, done: true, to: `/exercise/${ex.id}` }];
          })
        : restLike && !comeback
          ? routineExercises(stretch).filter(({ ex }) => allowed(ex, profile)).map(({ item, ex }, i) => ({ key: ex.id + i, ex, sub: `${holdSec(item, ex)} soniya${ex.perSide ? ', har tomonga' : ''}`, to: `/exercise/${ex.id}` }))
          : plan.map(({ pe, sug }, i) => {
              const ex = EXERCISE_MAP[pe.exerciseId];
              return { key: pe.exerciseId + i, ex, sub: rx(pe, sug, ex), to: `/exercise/${ex.id}` };
            });
  const listTitle = restLike && !comeback ? (stretchId === 'stretch-evening' ? 'Kechki cho‘zilish' : stretchId === 'stretch-morning' ? 'Ertalabki cho‘zilish' : 'Yengil cho‘zilish') : mode === 'done' ? 'Bajarilgan mashqlar' : 'Mashqlar';
  const listCount = restLike && !comeback ? `${rows.length} ta · ${stretchMin} daq` : `${rows.length} ta`;
  // karta bosilsa: mashg'ulot kuni — to'liq mashg'ulot sahifasi, faol — mashg'ulot, bajarilgan — natija
  const cardTo = mode === 'active' ? '/workout' : mode === 'start' ? `/day/${sel}` : mode === 'done' && dayLog ? `/summary/${dayLog.id}` : null;
  const map =
    mode === 'empty' ? null : restLike && !comeback ? (
      <BodyMap2D recovery={rec} views={['front', 'back']} height={132} />
    ) : (
      <BodyMap2D primary={muscles(mapIds, 'primary')} secondary={muscles(mapIds, 'secondary')} views={['front', 'back']} height={132} />
    );
  // chapga-o'ngga surish: kun almashadi (pastki qism)
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const under = [
    comeback && mode === 'start' && (
      <button key="full" className="hx-back" onClick={onStart}>
        To‘liq mashg‘ulot
      </button>
    ),
    // dam kuni (masalan, ilova o'rnatilgan kuni) ham mashq qilmoqchi bo'lsa — navbatdagi mashg'ulot ochiladi
    isToday && mode === 'rest' && !t.trainedToday && !comeback && t.nextDay && !t.doneDayIds.has(t.nextDay.id) && (
      <button key="train" className="hx-back" onClick={() => setSel(t.nextDay!.weekday)}>
        <Icon name="dumbbell" size={16} /> Mashq qilaman
      </button>
    ),
  ].filter(Boolean);

  return (
    <div className="page kp">
      <h1 className="sr-only">Bugun</h1>
      {/* tepada: GYMbos belgisi, «Eshitish» (o'zbek ovozi bo'lsa), profil — burchagida haftalar ketma-ketligi */}
      <header className="hb-top">
        <Logo size={18} flat />
        {voice && (
          <button className="hb-ib" onClick={() => speakText(voice, speech)} aria-label="Ekrandagini ovozda o‘qib berish">
            <Icon name="volume" size={20} />
          </button>
        )}
        <Link to="/profile" className="hx-av" aria-label={`Profil va sozlamalar${streak > 1 ? `. ${streak} hafta ketma-ket` : ''}`}>
          {profile.name ? profile.name[0].toUpperCase() : <Icon name="user" size={20} />}
          {streak > 1 && (
            <span className="hb-badge num" aria-hidden="true">
              <Icon name="flame" size={16} />
              {streak}
            </span>
          )}
        </Link>
      </header>

      {/* Hafta: mashq kunida halqa (bajarilsa to'la, faol mashg'ulotda qisman), dam kuni — raqam. Bosilsa o'sha kun ochiladi */}
      <div className="hb-week" role="tablist" aria-label={`Hafta kunlari. Bu hafta ${t.weekLogs.length} / ${profile.daysPerWeek} mashg‘ulot`}>
        {DAYS_SHORT.map((d, i) => {
          const planned = t.days.find((x) => x.weekday === i);
          const state = dotState(t, i);
          const done = state === 'done';
          const live = !!active && !!planned && active.log.dayId === planned.id;
          const p = done ? 1 : live && activeTotal ? activeDone / activeTotal : 0;
          return (
            <button
              key={d}
              role="tab"
              aria-selected={sel === i}
              aria-label={`${DAYS[i]}${i === t.today ? ' (bugun)' : ''}: ${planned ? planned.title : 'dam olish'}${done ? ', bajarildi' : planned && t.doneAt.has(planned.id) ? ', boshqa kuni bajarildi' : ''}`}
              className={`${state} ${i === t.today ? 'today' : ''} ${sel === i ? 'sel' : ''}`}
              onClick={() => (i !== sel && fx('select'), setSel(i))}
            >
              <small>{d}</small>
              <span className="hb-d">
                {state !== 'rest' && (
                  <svg viewBox="0 0 40 40" aria-hidden="true">
                    <circle className="tr" cx="20" cy="20" r="18" />
                    {p > 0 && <circle className="pr" cx="20" cy="20" r="18" strokeDasharray={`${(2 * Math.PI * 18 * Math.min(p, 0.999)).toFixed(1)} 200`} />}
                  </svg>
                )}
                <b className="num">{addDays(ws, i).getDate()}</b>
              </span>
            </button>
          );
        })}
      </div>

      {/* bugungi ovqat va suv: ovqat — «Ovqat» bo'limiga, suv — bitta bosishda +1 stakan */}
      <div className="hb-tiles">
        <Link to="/nutrition" className="hb-tile">
          <span className="k">
            <i className="food" aria-hidden="true" />
            Ovqat
          </span>
          <b className="num">{kcalLeft >= 0 ? `${fmtKcal(kcalLeft)} kkal qoldi` : `${fmtKcal(-kcalLeft)} kkal ortiqcha`}</b>
        </Link>
        <div className="hb-tile water">
          <span className="k">
            <i className="water" aria-hidden="true" />
            Suv
          </span>
          <b className="num">
            {glasses} / {glassesGoal} stakan
          </b>
          <button className="hb-plus" onClick={drink} aria-label={`Bir stakan suv qo‘shish. Hozir ${glasses} / ${glassesGoal} stakan`}>
            <span>
              <Icon name="plus" size={20} />
            </span>
          </button>
        </div>
      </div>

      <CoachBanner />
      <NetState className="kp-st" />

      <div
        className="kp-day"
        aria-live="polite"
        onTouchStart={(e) => (swipe.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
        onTouchEnd={(e) => {
          const s0 = swipe.current;
          swipe.current = null;
          if (!s0) return;
          const dx = e.changedTouches[0].clientX - s0.x;
          const dy = e.changedTouches[0].clientY - s0.y;
          if (!(Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5)) return;
          const to = Math.min(6, Math.max(0, sel + (dx < 0 ? 1 : -1)));
          if (to === sel) return;
          fx('select');
          setSel(to);
        }}
      >
        {/* yakunlanmagan mashg'ulot: karta pastki menyudagi nuqta bilan bir xil qizil — nuqta nima uchun yonayotgani ko'rinib turadi */}
        <section className={`kp-sum ${mode === 'active' ? 'live' : ''} ${isToday && (mode === 'start' || mode === 'active') ? 'hot' : ''} ${cardTo ? 'link' : ''}`}>
          <div className="kp-ey">
            {mode === 'active' ? (
              <>
                <i className="kp-live" aria-hidden="true" />
                <span>
                  {eyebrow}{' '}
                  {/* daqiqa o'zgarganda ekran o'qigich qayta-qayta gapirmasin */}
                  <span className="num" aria-live="off">
                    {stale ? `${staleHours} soat` : fmtDuration(openMin)}
                  </span>
                </span>
              </>
            ) : (
              eyebrow
            )}
            {cardTo && <Icon name="right" size={16} />}
          </div>
          <div className="kp-top">
            <div className="kp-sum-t">
              <h2 className="kp-ttl">
                {cardTo ? (
                  <Link to={cardTo} className="kp-open">
                    {heading}
                  </Link>
                ) : (
                  heading
                )}
              </h2>
              {metaItems.length > 0 ? (
                <p className="kp-meta num">
                  {metaItems.map(([ic, tx]) => (
                    <span key={tx}>
                      <Icon name={ic} size={16} />
                      {tx}
                    </span>
                  ))}
                </p>
              ) : (
                meta && <p className="kp-meta num">{meta}</p>
              )}
              {regions.length > 0 && <span className="sr-only">Ishlaydigan joylar: {regions.join(', ')}</span>}
              {mode === 'active' && (
                <div className="hx-prog" aria-hidden="true">
                  <i style={{ width: `${activeTotal ? (activeDone / activeTotal) * 100 : 0}%` }} />
                </div>
              )}
            </div>
            {map && (
              <div className="kp-map" aria-hidden="true">
                {map}
              </div>
            )}
          </div>
          {under.length > 0 && <div className="kp-under">{under}</div>}
          {moodRow && (
            <button className="kp-mood" onClick={() => setMoodOpen(true)} aria-haspopup="dialog">
              <Battery bars={mood!.bars} size={24} />
              <span className="grow">
                <b>{moodRow[0]}</b>
                <span className="num">{moodRow[1]}</span>
              </span>
              <em>O‘zgartirish</em>
            </button>
          )}
          {rows.length > 0 && (
            <button className="kp-foot" aria-expanded={listOpen} aria-controls="kp-list" onClick={() => setListOpen(!listOpen)}>
              {listTitle}
              <span className="num">· {listCount}</span>
              <Icon name={listOpen ? 'up' : 'down'} size={16} />
            </button>
          )}
        </section>

        <Unfold open={listOpen && rows.length > 0} list id="kp-list" className="kp-list">
          {rows.map((r) => (
            <li key={r.key}>
              <Link to={r.to} className="kp-row">
                <ExerciseThumb ex={r.ex} size={46} />
                <span className="kp-row-t">
                  <b>{r.ex.name}</b>
                  <span className="num">{r.sub}</span>
                </span>
                {r.done && <Icon name="check" size={20} />}
              </Link>
            </li>
          ))}
        </Unfold>

        {mode === 'active' && stale && (
          <div className="hx-stale">
            <span className="small">
              <b>{staleHours} soatdan beri ochiq.</b> {activeDone ? 'Yakunlashni unutdingizmi? Bajarilgan setlar saqlanadi.' : 'Hech bir set belgilanmagan.'}
            </span>
            <div className="hx-stale-b">
              {activeDone > 0 && (
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    const log = finishWorkout();
                    if (log) fx('finish');
                    if (log) nav(`/summary/${log.id}`, { state: { fresh: true } });
                  }}
                >
                  Yakunlash
                </button>
              )}
              {discard.armed ? (
                <button className="btn btn-danger btn-sm" onClick={() => discard.ready() && (fx('warn'), discardWorkout())}>
                  Ha, o‘chirilsin
                </button>
              ) : (
                <button className="btn btn-ghost btn-sm" onClick={discard.arm}>
                  Saqlamasdan o‘chirish
                </button>
              )}
            </div>
          </div>
        )}

      </div>

      {/* bitta asosiy tugma va yonida «Boshqacha» — reja bo'yicha bo'lmasa: vaqt kam, charchoq, ko'chirish, cho'zilish, boshqa mashq, dars */}
      <div className="kp-dock">
        {cta}
        <button className="kp-yana" onClick={() => setAllOpen(true)} aria-haspopup="dialog" aria-label="Bugun boshqacha bo‘lsa: vaqt kam, charchoq, kunni ko‘chirish, cho‘zilish, boshqa mashq, bugungi dars">
          <Icon name="shuffle" size={22} />
          <span>Boshqacha</span>
        </button>
      </div>
      {/* o'z so'zi bilan: bir martalik mashg'ulot yoki haftalik reja; mashg'ulot ketayotganda — «Nima bo‘ldi?» oynasi */}
      <button className="ask-row" onClick={() => (active ? (askHelp(), nav('/workout')) : setAskOpen(true))} aria-haspopup="dialog">
        <Icon name="spark" size={24} />
        <span>
          <b>{active ? 'Nima bo‘ldi?' : 'AI bilan tuzish'}</b>
          <small>{active ? 'Joyi band, vaqtim kam, og‘riq bor' : <>«Yarim soatim bor, zaldaman<i>, katta vazn</i>»</>}</small>
        </span>
      </button>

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

      {askOpen && (
        <Suspense fallback={null}>
          <AskSheet
            open
            onClose={() => setAskOpen(false)}
            onWish={(wish) => {
              setAskOpen(false);
              afterSheetClosed(() => nav('/ask', { state: { wish } }));
            }}
          />
        </Suspense>
      )}

      <Sheet open={allOpen} onClose={() => setAllOpen(false)} label="Bugun boshqacha?">
        {allOpen && (
          <HomeAll
            mode={mode}
            canMove={canMoveToday}
            planTo={planTo}
            stretchId={stretchId}
            stretchMin={stretchMin}
            readiness={t.readinessToday}
            onClose={() => setAllOpen(false)}
            act={{ mood: () => setMoodOpen(true), tired }}
          />
        )}
      </Sheet>

      {/* kayfiyat — boshlashdan oldin (javob = boshlash) yoki kartadagi «O‘zgartirish» / «Boshqacha» dan (faqat moslash) */}
      {readyStep}
      <ReadyStep
        open={moodOpen}
        img={img}
        day={restLike ? null : readyDay}
        current={t.readinessToday}
        onClose={() => setMoodOpen(false)}
        onPick={(v) => {
          fx('select');
          setReadiness(v);
          setMoodOpen(false);
        }}
      />
    </div>
  );
}

/** mashqlar ishlatadigan mushaklar (takrorsiz) — tana xaritasi uchun */
function muscles(ids: string[], k: 'primary' | 'secondary'): MuscleId[] {
  return [...new Set(ids.flatMap((id) => EXERCISE_MAP[id]?.[k] ?? []))];
}

/** «Bugun boshqacha?» — reja bo'yicha bo'lmasa, odam o'z holatini tanlaydi:
 * Vaqtim kam → 15 daqiqalik tez mashg'ulot; Charchadim → bugungi mashg'ulot yengillashadi (bekor qilsa bo'ladi);
 * Bugun bora olmayman → hafta rejasi, bugungi kun ko'chiriladi; Tanam qotib qoldi → cho'zilish;
 * Boshqa mashq qilaman → tez mashg'ulot (qism, vaqt, jihoz); Bir narsa o'rganay → bugungi dars. Pastda — haftalik reja.
 * Mashqsiz kunda — «Bugungi holatim» (kayfiyat). Suv va «Eshitish» — Bugun ekranining tepasida; ovqat — «Ovqat», maqsad va hisobot — «Natija». */
function HomeAll({
  mode,
  canMove,
  planTo,
  stretchId,
  stretchMin,
  readiness,
  onClose,
  act,
}: {
  mode: Mode;
  canMove: boolean;
  planTo: string;
  stretchId: string;
  stretchMin: number;
  readiness: number | undefined;
  onClose: () => void;
  act: { mood: () => void; tired: () => void };
}) {
  const nav = useNavigate();
  const stretchDone = Math.round(useStore((s) => s.stretchLog[isoDate()] ?? 0));
  const lessonsDone = useStore((s) => s.lessonsDone);
  const lesson = todayLesson(lessonsDone);
  const isTired = readiness !== undefined && readiness < EASY_READINESS;
  // oyna tarixdan chiqib bo'lgach o'tamiz — aks holda orqaga qaytish bu sahifaga emas, oynaga tushadi
  const go = (to: string) => {
    onClose();
    afterSheetClosed(() => nav(to));
  };
  const run = (f: () => void) => {
    onClose();
    f();
  };
  // faol mashg'ulotda yangi mashg'ulot boshlanmaydi; «Charchadim» — faqat bugun boshlanadigan mashg'ulot bo'lsa
  type Row = { id: string; icon: IconName; q: string; a: string; onClick: () => void };
  const R = (r: Row) => r;
  const rows: Row[] = [
    ...(mode !== 'active' ? [R({ id: 'short', icon: 'clock', q: 'Vaqtim kam', a: '15 daqiqalik mashg‘ulot', onClick: () => go('/quick?min=15') })] : []),
    ...(mode === 'start'
      ? [
          isTired
            ? R({ id: 'tired', icon: 'battery', q: 'Charchadim', a: 'Yengillashtirilgan · o‘zgartirish', onClick: () => run(act.mood) })
            : R({ id: 'tired', icon: 'battery', q: 'Charchadim', a: 'Mashg‘ulot yengillashadi', onClick: () => run(act.tired) }),
        ]
      : mode !== 'active'
        ? // reja mashqi yo'q kun: javob tez mashg'ulot va to'plamlarga ta'sir qiladi
          [R({ id: 'mood', icon: 'battery', q: 'Bugungi holatim', a: readiness === undefined ? 'Charchagan bo‘lsangiz, mashqlar yengillashadi' : `${moodOf(readiness).label} · o‘zgartirish`, onClick: () => run(act.mood) })]
        : []),
    ...(canMove ? [R({ id: 'move', icon: 'calendarMove', q: 'Bugun bora olmayman', a: 'Boshqa kunga ko‘chiramiz', onClick: () => go(planTo) })] : []),
    {
      id: 'stretch',
      icon: 'stretch',
      q: 'Tanam qotib qoldi',
      a: stretchDone ? `Cho‘zilish: ${stretchDone} / ${stretchMin} daqiqa` : `${stretchMin} daqiqalik cho‘zilish`,
      onClick: () => go(`/stretch/${stretchId}`),
    },
    ...(mode !== 'active' ? [R({ id: 'quick', icon: 'dumbbell', q: 'Boshqa mashq qilaman', a: 'Qism, vaqt va jihozni tanlang', onClick: () => go('/quick') })] : []),
    { id: 'lesson', icon: 'book', q: 'Bir narsa o‘rganay', a: `${lesson.title} · ${lesson.minutes} daqiqa`, onClick: () => go(`/lesson/${lesson.id}`) },
  ];

  return (
    <div className="yn">
      <div className="yn-head">
        <h3 className="yn-title">Bugun boshqacha?</h3>
        <p className="yn-sub">Holatingizni tanlang — mos yo‘lni beramiz</p>
      </div>

      <div className="yn-list">
        {rows.map((r) => (
          <button key={r.id} className="yn-item" onClick={r.onClick}>
            <span className="yn-ic">
              <Icon name={r.icon} size={20} />
            </span>
            <span className="yn-txt">
              <b>{r.q}</b>
              <span>{r.a}</span>
            </span>
            <Icon name="right" size={20} className="yn-chev" />
          </button>
        ))}
      </div>

      <button className="yn-link" onClick={() => go(planTo)}>
        <Icon name="calendar" size={20} /> Haftalik reja
      </button>
    </div>
  );
}
