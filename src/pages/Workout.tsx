import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { HoldTimer } from '../components/HoldTimer';
import { PlateStack } from '../components/Barbell';
import { ExerciseIllustration } from '../components/ExerciseIllustration';
import { ExerciseThumb } from '../components/ExerciseThumb';
import { ExerciseMotion } from '../components/ExerciseMotion';
import { Figure } from '../components/figure/Figure';
import { PlateRing } from '../components/PlateRing';
import { Icon } from '../components/ui/Icon';
import { Note } from '../components/ui/Fold';
import { Sheet, sheetStack } from '../components/ui/Sheet';
import { GROUPS, MUSCLES, shownMuscles } from '../data/catalog';
import { FB_TEXT, type MuscleFeedback } from '../engine/meso';
import { EXERCISES, EXERCISE_MAP } from '../data/exercises';
import { alternatives, easierVariants, hasEquipment } from '../engine/program';
import { mesoCtx, nextPlanned, useMeso, useToday } from '../lib/useToday';
import { e1rm, exerciseHistory, fmtDose, fmtKg, inMinutes, loadExercise, platesPerSide, roundLoad, suggest, type Suggestion } from '../engine/progression';
import { e1rmFromSet, loadFor, RIR_LABEL, rirText } from '../engine/rpe';
import { detectPRs, PR_MARGIN } from '../engine/stats';
import { effortOf, effortRir, effortTarget, nextSetKg, type Effort } from '../engine/plan';
import { DAYS, fmtClock } from '../lib/date';
import { useNow } from '../lib/hooks';
import { setFilled, useStore, workoutEdits, type FinishFeedback } from '../store/useStore';
import type { EquipmentId, Exercise, ExerciseLog, MuscleGroup, PlannedExercise, SetLog } from '../types';
import { ExercisePicker } from '../components/DayEditor';
import { EaseSheet } from '../components/EaseSheet';
import { Choice, parseNum, Toggle } from '../components/ui/controls';
import { HistorySheet } from '../components/HistorySheet';
import { FAILURE_TEXT, PreSetCheck } from '../components/Safety';
import { PainCheck } from '../components/PainCheck';
import { HelpSheet } from '../components/HelpSheet';
import { ILLUSTRATIONS } from '../data/illustrations';
import { RepThumb, useRepMotion } from '../components/RepMotion';
import { useCatTexts, useFullExercise, withText } from '../data/katalog/hooks';
import { safetyFor } from '../data/safety';
import { loadJump, needsPreSetCheck, personalSafety, reducedLoad } from '../engine/safety';
import { fx } from '../lib/fx';
import { restAlertOnce } from '../components/AppNotices';
import { confirmDialog } from '../lib/telegram';
import { SwipeDel, SwipeFill, SwipeHint, useSwipeHint, useSwipeSets } from '../components/SwipeSet';
import { CardioStep, StepHead, useCardio } from '../components/CardioStep';
import { ActiveSetBg } from '../components/ActiveSetBg';
import { NetNeeded, OfflineBanner } from '../components/States';
import { bookSub, cardioWarm, holdSec, workoutBookends } from '../lib/bookends';
import { leftMinutes, nextOpen, type Fit } from '../lib/trouble';
import { takeHelp } from '../lib/wishApply';
import { canDropSet, donePct, exFinished, exOpen, placeAfterDrop, placeAfterPut, setTotals, shownSets } from '../lib/woSets';
import { BookThumb } from '../components/BookThumb';


/** shundan ko'p vaqt oldin tugagan dam (ilova qayta ochilganda) — signalsiz yopiladi */
const STALE_REST_MS = 60 * 1000;
/** dam paneli set qatori lime bo'lib to'lgach ko'tariladi (soniya) */
const REST_WAIT = 0.26;
/** «Qaytarish» yozuvi turadigan vaqt */
const SNACK_MS = 8000;

/** o'chirilgan setlar: yozuv va qaytarish uchun hammasi (o'rni, qiymati, belgilashdan oldingi qiymati, rekord nishoni) */
interface Snack {
  text: string;
  ex: number;
  exId: string;
  items: { j: number; set: SetLog; pre?: { kg: number; reps: number; kgSet?: boolean }; rec: boolean }[];
  /** set emas, butun mashg'ulot o'zgargan («Vaqtim kam») — avvalgisini qaytarish */
  revert?: () => void;
}

/** belgi qo'yishdan oldingi qiymatlar — mashg'ulot bo'yicha, komponentdan tashqarida: mashg'ulot kichraytirilib qayta ochilsa ham
 *  belgi qaytarilganda kulrang tavsiya «yozilgan» bo'lib qolmaydi (aks holda yakunda bajarilgan deb saqlanardi) */
const PRE_DONE = new Map<string, Map<string, { kg: number; reps: number; kgSet?: boolean }>>();
function preDoneFor(id: string) {
  let m = PRE_DONE.get(id);
  if (!m) {
    PRE_DONE.clear();
    m = new Map();
    PRE_DONE.set(id, m);
  }
  return m;
}

/** isinish va cho'zilish belgilari — shu mashg'ulot uchun (ilova yopilib ochilsa ham saqlanadi) */
const BOOK_KEY = 'kachok-wo-book';
function useBookDone(id: string) {
  const read = () => {
    try {
      const v = JSON.parse(localStorage.getItem(BOOK_KEY) ?? 'null') as { id?: string; done?: unknown } | null;
      return v?.id === id && Array.isArray(v.done) ? (v.done.filter((x) => typeof x === 'string') as string[]) : [];
    } catch {
      return [];
    }
  };
  const [done, setDone] = useState<string[]>(read);
  const [forId, setForId] = useState(id);
  if (forId !== id) {
    setForId(id);
    setDone(read());
  }
  const toggle = useCallback(
    (key: string, on?: boolean) =>
      setDone((d) => {
        const has = d.includes(key);
        const want = on ?? !has;
        if (want === has) return d;
        const next = want ? [...d, key] : d.filter((k) => k !== key);
        try {
          localStorage.setItem(BOOK_KEY, JSON.stringify({ id, done: next }));
        } catch {
          /* xotira to'la yoki yopiq — belgi faqat shu ochilishda turadi */
        }
        return next;
      }),
    [id],
  );
  return [done, toggle] as const;
}

/** «necha marta» savoli — tanish mashqlarga tabiiy so'z bilan, qolganlariga — mashq nomi bilan */
const ASK_TEXT: Record<string, string> = {
  'pull-up': 'Hozir turnikda necha marta tortila olasiz?',
  'chin-up': 'Hozir teskari ushlab necha marta tortila olasiz?',
  dips: 'Hozir brusyada necha marta ko‘tarila olasiz?',
};

export default function Workout() {
  const nav = useNavigate();
  const active = useStore((s) => s.active);
  const logs = useStore((s) => s.logs);
  const profile = useStore((s) => s.profile);
  const program = useStore((s) => s.program);
  const settings = useStore((s) => s.settings);
  const st = useStore();
  const now = useNow(250);
  const [finishOpen, setFinishOpen] = useState(false);
  const [swapOpen, setSwapOpen] = useState(false);
  /** dam olish paytida "qanchalik og'ir edi?" deb so'raladigan set */
  const [lastDone, setLastDone] = useState<{ ex: number; set: number } | null>(null);
  /** jadval: hozirgina bajarilgan set (5 s «Bekor qilish») va shu bilan tugagan mashq (rasm ustida ✓, keyin keyingisi) */
  const [undo, setUndo] = useState<{ ex: number; set: number } | null>(null);
  /** bajarilgan setning bajarishdan oldingi qiymatlari («mashq-set» kaliti) — belgi qaytarilganda tiklanadi */
  const preDone = { current: preDoneFor(active?.log.id ?? '') };
  const [exDone, setExDone] = useState<number | null>(null);
  const autoNext = useRef(false);
  const [typeFor, setTypeFor] = useState<number | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [noteEdit, setNoteEdit] = useState(false);
  const [prSets, setPrSets] = useState<string[]>([]);
  const exNotes = useStore((s) => s.exNotes);
  const setExNote = useStore((s) => s.setExNote);
  const [addOpen, setAddOpen] = useState(false);
  /** joriy mashq amallari (⋯) va barcha mashqlar ro'yxati */
  const [menuOpen, setMenuOpen] = useState(false);
  const [listOpen, setListOpen] = useState(false);
  const [techOpen, setTechOpen] = useState(false);
  const [painOpen, setPainOpen] = useState(false);
  /** «Nima bo‘ldi?»: joyi band, vaqt kam, og'riq, juda og'ir («Bugun»dan shu oyna bilan ham ochiladi) */
  const [helpOpen, setHelpOpen] = useState(takeHelp);
  /** «Yengilroq variant» oynasi («Hozircha qila olmayman», «Hali yo‘q» javobi, ⋯ menyusi) */
  const [easeOpen, setEaseOpen] = useState(false);
  /** «Bitta yondashuv» ko'rinishi: tanlangan set (null — birinchi bajarilmagani), maqsad oynasi, o'z vazni mashqiga qo'shimcha vazn */
  const [sel, setSel] = useState<number | null>(null);
  const [targetOpen, setTargetOpen] = useState(false);
  const [addKg, setAddKg] = useState(false);
  /** setdan oldingi xavfsizlik ro'yxati yopilgan mashqlar (shu mashg'ulotda) */
  const [safetySeen, setSafetySeen] = useState<string[]>([]);
  const [pr, setPr] = useState<string | null>(null);
  /** isinish / cho'zilish pozasi oynasi (taymer va texnika) */
  const [bookEx, setBookEx] = useState<{ ex: Exercise; key: string } | null>(null);
  const exIdsKey = active?.log.exercises.map((e) => e.exerciseId).join('|') ?? '';
  const equipment = profile?.equipment;
  const routineId = active?.routineId;
  const cardioAt = active?.cardio;
  const book = useMemo(() => workoutBookends(exIdsKey ? exIdsKey.split('|') : [], equipment, profile, routineId, cardioAt), [exIdsKey, equipment, profile, routineId, cardioAt]);
  const [bookDone, toggleBook] = useBookDone(active?.log.id ?? '');
  /** 1-qadam: kardio trenajyorda isinish (taymer, tanlangan trenajyor, o'tkazib yuborilgani) */
  const [cardio, setCardio] = useCardio(active?.log.id ?? '');
  const [cardioTech, setCardioTech] = useState<Exercise | null>(null);
  /** set o'chirildi — pastda «Qaytarish» */
  const [snack, setSnack] = useState<Snack | null>(null);
  const leaving = useRef(false);
  /** hozirgina belgilangan qator: belgisi bir marta «sakraydi» (mashq qayta ochilganda takrorlanmaydi) */
  const justDone = useRef({ key: '', t: 0 });
  /** set bajarilgach ko'rsatiladigan keyingi qator (dam paneli ostida qolmasin) */
  const [scrollTarget, setScrollTarget] = useState<{ key: string } | null>(null);
  // "rekord" nishonlari va "qanchalik og'ir edi?" savoli ro'yxatdagi o'ringa bog'langan: mashq almashtirilsa yoki
  // set o'chirilsa o'rinlar suriladi — eskilari boshqa setga yopishib qolmasin
  const shape = st.active?.log.exercises.map((e) => `${e.exerciseId}:${e.sets.length}`).join('|') ?? '';
  const prevShape = useRef(shape);
  /** set o'chirish/qaytarish: o'rinlar shu yerning o'zida surilgan — quyidagi tozalash kerak emas */
  const moved = useRef(false);
  useEffect(() => {
    const before = prevShape.current.split('|');
    const after = shape.split('|');
    prevShape.current = shape;
    if (moved.current) {
      moved.current = false;
      return;
    }
    // ro'yxat boshqa yo'l bilan o'zgardi — eski «Qaytarish» noto'g'ri joyga qo'yib yubormasin
    setSnack(null);
    // faqat oxiriga set/mashq qo'shilgan bo'lsa — o'rinlar o'zgarmaydi
    const appended = before.every((b, i) => {
      const [id, n] = b.split(':');
      const [id2, n2] = (after[i] ?? '').split(':');
      return id === id2 && Number(n2) >= Number(n);
    });
    if (appended) return;
    setPrSets([]);
    setLastDone(null);
    setSel(null);
  }, [shape]);
  // boshqa mashqqa o'tilganda — yana birinchi bajarilmagan set
  const activeIndex = active?.index;
  useEffect(() => {
    setSel(null);
    setAddKg(false);
    setUndo(null);
    setExDone(null);
    // oldingi mashq uchun ochilgan oynalar yangi mashqqa tegib ketmasin
    setTypeFor(null);
    setMenuOpen(false);
    setPainOpen(false);
    setEaseOpen(false);
    autoNext.current = false;
  }, [activeIndex]);

  // Ekran o‘chmasligi uchun. Brauzer fon rejimida qulfni bo'shatadi — ilovaga qaytilganda qayta olinadi.
  useEffect(() => {
    type Lock = { release: () => Promise<void>; released?: boolean };
    const wl = (navigator as unknown as { wakeLock?: { request: (t: 'screen') => Promise<Lock> } }).wakeLock;
    if (!wl) return;
    let lock: Lock | null = null;
    let alive = true;
    const acquire = () => {
      if (document.visibilityState !== 'visible' || lock?.released === false) return;
      wl.request('screen')
        .then((l) => {
          if (alive) lock = l;
          else l.release().catch(() => {});
        })
        .catch(() => {});
    };
    acquire();
    document.addEventListener('visibilitychange', acquire);
    return () => {
      alive = false;
      document.removeEventListener('visibilitychange', acquire);
      lock?.release().catch(() => {});
    };
  }, []);

  const meso = useMeso();
  const sugs: Suggestion[] = useMemo(() => {
    if (!active || !profile) return [];
    return active.plan.map((pe) => {
      const ex = EXERCISE_MAP[pe.exerciseId];
      // katalogda yo'q mashq (yangilanishda olib tashlangan) — sahifa yiqilmasin
      if (!ex) return { kg: null, reps: pe.repMin, sets: pe.sets, rir: pe.rir, kind: 'first', reason: '', warmups: [] } as Suggestion;
      // setlar soni mashg'ulot boshlanganda belgilangan (active.plan) — bu yerda faqat vazn va RIR
      const ctx = { bodyKg: profile.weightKg, sex: profile.sex, level: profile.level, ...mesoCtx(meso, program), readiness: active.readiness, barKg: settings.barKg, equipment: profile.equipment };
      return { ...suggest(ex, pe, logs, ctx), sets: pe.sets };
    });
  }, [active?.plan, logs, profile, meso, program, active?.readiness, settings.barKg]); // eslint-disable-line react-hooks/exhaustive-deps

  const remaining = active?.restEndsAt ? (active.restEndsAt - now) / 1000 : null;
  // dam paneli balandligi: setlar uning ostida qolmasin (sahifa pastki bo'shlig'i va scroll-padding)
  const [restH, setRestH] = useState(0);
  const roRef = useRef<ResizeObserver | null>(null);
  const restRef = useCallback((el: HTMLDivElement | null) => {
    roRef.current?.disconnect();
    roRef.current = null;
    if (!el) return setRestH(0);
    const ro = new ResizeObserver(() => setRestH(el.offsetHeight));
    ro.observe(el);
    roRef.current = ro;
  }, []);
  useEffect(() => {
    document.documentElement.style.scrollPaddingBottom = restH ? `${restH + 24}px` : '';
    return () => {
      document.documentElement.style.scrollPaddingBottom = '';
    };
  }, [restH]);
  // yopishqoq sarlavha balandligi: ro'yxatda ochilgan mashq uning ostida qolmasin
  const [headH, setHeadH] = useState(0);
  const headRo = useRef<ResizeObserver | null>(null);
  const headRef = useCallback((el: HTMLDivElement | null) => {
    headRo.current?.disconnect();
    headRo.current = null;
    if (!el) return setHeadH(0);
    const ro = new ResizeObserver(() => setHeadH(el.offsetHeight));
    ro.observe(el);
    headRo.current = ro;
  }, []);
  useEffect(() => {
    document.documentElement.style.scrollPaddingTop = headH ? `${headH + 8}px` : '';
    return () => {
      document.documentElement.style.scrollPaddingTop = '';
    };
  }, [headH]);
  // Dam tugadi: har bir dam olish uchun bir marta signal, 4 soniyadan keyin panel o'zi yopiladi.
  // Ilova ancha keyin ochilsa (eski, saqlangan taymer) — signalsiz yopiladi.
  const restEndsAt = active?.restEndsAt ?? null;
  const restExpired = remaining !== null && remaining <= 0;
  // dam tugashiga 3, 2, 1 soniya — yengil «tik» (har soniyada bir marta)
  const restLeft = remaining !== null && remaining > 0 ? Math.ceil(remaining) : null;
  const counted = useRef<number | null>(null);
  useEffect(() => {
    if (restLeft === null || restLeft > 3) {
      counted.current = null;
      return;
    }
    if (counted.current === restLeft) return;
    counted.current = restLeft;
    fx('countdown');
  }, [restLeft]);
  useEffect(() => {
    if (!restExpired || restEndsAt === null) return;
    if (Date.now() - restEndsAt > STALE_REST_MS) {
      useStore.getState().stopRest();
      return;
    }
    // «din-din-don» va tebranish (sozlamaga bo'ysunadi); boshqa sahifada signal berilgan bo'lsa — takrorlanmaydi
    if (restAlertOnce(restEndsAt)) fx('rest');
    const t = setTimeout(() => useStore.getState().stopRest(), 4000);
    return () => clearTimeout(t);
  }, [restEndsAt, restExpired]);
  // set bajarilgach keyingi qator ko'rinsin (dam paneli balandligi o'zgarsa ham)
  useEffect(() => {
    if (!scrollTarget) return;
    const raf = requestAnimationFrame(() => document.querySelector(`[data-scroll="${scrollTarget.key}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
    const clear = setTimeout(() => setScrollTarget((t) => (t === scrollTarget ? null : t)), 1500);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(clear);
    };
  }, [scrollTarget, restH]);

  // set qatorini o'ngga surib bajarish, chapga surib o'chirish: hook yuqorida (shartli return'dan oldin), amal pastda completeSet'ga ulanadi
  const swipeAct = useRef<(j: number) => void>(() => {});
  const swipeDel = useRef<(j: number) => void>(() => {});
  const swipe = useSwipeSets(
    (j) => swipeAct.current(j),
    (j) => swipeDel.current(j),
    () => (fx('warn'), setSnack({ text: 'Bitta set qolishi kerak', ex: -1, exId: '', items: [] })),
  );
  const swipeHint = useSwipeHint();

  // jadval ko'rinishi: set bajarilgach 5 soniya «Bekor qilish»; mashq tugasa — rasm ustida ✓ va shu 5 soniyadan keyin keyingi mashq
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    if (!undo) return;
    const t = setTimeout(() => setUndo(null), 5000);
    return () => clearTimeout(t);
  }, [undo]);
  useEffect(() => {
    if (!snack) return;
    const t = setTimeout(() => setSnack(null), snack.items.length || snack.revert ? SNACK_MS : 3000);
    return () => clearTimeout(t);
  }, [snack]);
  const woTable = !!settings.woTable;
  const exCount = active?.log.exercises.length ?? 0;
  useEffect(() => {
    if (exDone === null || activeIndex !== exDone) return;
    if (woTable) {
      if (undo || exDone >= exCount - 1) return;
      // oyna ochiq (set turi, menyu, og'riq) — foydalanuvchi shu mashq bilan ishlayapti, orqasida keyingisiga o'tmaymiz
      if (sheetStack.size() > 0) return;
      autoNext.current = true;
      setExDone(null);
      st.setActiveIndex(exDone + 1);
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      return;
    }
    // ro'yxat: mashq tugadi — bir lahzadan keyin keyingi bajarilmagan mashq ochiladi (oxirgisi bo'lsa — cho'zilishga suriladi)
    const t = setTimeout(() => {
      const a = useStore.getState().active;
      if (!a || a.index !== exDone || sheetStack.size() > 0) return;
      const exs = a.log.exercises;
      if (!exs[exDone] || !exFinished(exs[exDone].sets)) return;
      const open = (i: number) => exOpen(exs[i].sets);
      const order = [...exs.keys()];
      const next = order.find((i) => i > exDone && open(i)) ?? order.find((i) => i < exDone && open(i));
      setExDone(null);
      if (next !== undefined) st.setActiveIndex(next);
      else document.querySelector('[data-sec="end"]')?.scrollIntoView({ block: 'start', behavior: reduceMotion ? 'auto' : 'smooth' });
    }, 900);
    return () => clearTimeout(t);
  }, [undo, exDone, activeIndex, exCount, woTable, st, reduceMotion]);
  // ro'yxat: boshqa mashq ochilganda — u sarlavha ostiga suriladi (qayta ochilgan mashg'ulotda ham hozirgi mashqqa)
  const firstIdx = useRef(true);
  useEffect(() => {
    const first = firstIdx.current;
    firstIdx.current = false;
    if (woTable || (first && !activeIndex)) return;
    const raf = requestAnimationFrame(() => document.querySelector('[data-cur]')?.scrollIntoView({ block: 'start', behavior: first || reduceMotion ? 'auto' : 'smooth' }));
    return () => cancelAnimationFrame(raf);
  }, [activeIndex]); // eslint-disable-line react-hooks/exhaustive-deps
  // 1-qadam taymeri: 3, 2, 1 — «tik», tugaganda signal va qadam yig'iladi (ilova ancha keyin ochilsa — signalsiz)
  const cardioEx = woTable ? undefined : cardioWarm(book.warm);
  const cardioKey = cardioEx ? `w:${cardioEx.id}` : '';
  const cardioLeft = cardioEx && cardio.end !== null ? Math.ceil((cardio.end - now) / 1000) : null;
  useEffect(() => {
    if (cardioLeft === null || !cardioEx || cardio.end === null) return;
    if (cardioLeft > 0) {
      if (cardioLeft <= 3) fx('countdown');
      return;
    }
    if (Date.now() - cardio.end < STALE_REST_MS) fx('rest');
    toggleBook(cardioKey, true);
    setCardio({ end: null, skip: undefined, sec: holdSec(cardioEx) });
  }, [cardioLeft]); // eslint-disable-line react-hooks/exhaustive-deps
  // hali tugatilmagan va o'tkazib yuborilmagan 1-qadam: mashqlar yig'ilib turadi. Setlar boshlangan bo'lsa — faqat o'zi qayta ochgan bo'lsa
  const anySet = !!active?.log.exercises.some((e) => e.sets.some((s) => s.done));
  const cardioOn = !!cardioEx && !bookDone.includes(cardioKey) && (cardio.end !== null || (cardio.skip === undefined ? !anySet : !cardio.skip));
  const wasCardio = useRef(cardioOn);
  useEffect(() => {
    if (wasCardio.current === cardioOn) return;
    wasCardio.current = cardioOn;
    if (woTable) return;
    // qadam tugadi yoki qayta ochildi: birinchi mashq — sahifa boshida, boshqasi — sarlavha ostida
    const raf = requestAnimationFrame(() => {
      const behavior = reduceMotion ? 'auto' : 'smooth';
      if (cardioOn || !activeIndex) window.scrollTo({ top: 0, behavior });
      else document.querySelector('[data-cur]')?.scrollIntoView({ block: 'start', behavior });
    });
    return () => cancelAnimationFrame(raf);
  }, [cardioOn]); // eslint-disable-line react-hooks/exhaustive-deps
  // hozirgi mashq videosi (RepDB): rasm o‘rnida aylanib turadi
  const curExId = active?.log.exercises[Math.min(active.index, active.log.exercises.length - 1)]?.exerciseId;
  const [rep, repFail, repOff] = useRepMotion(curExId);
  // hozirgi mashqning yengilroq variantlari (o'z vazni bilan murakkab mashq: tortilish, pike otjimaniya…)
  const easeVars = useMemo(() => (curExId && profile ? easierVariants(curExId, profile) : null), [curExId, profile]);
  // katalog mashqlari matnlari (maslahat, texnika, xavfsizlik) mashg‘ulot boshida yuklanadi — internetsiz ham kerak bo‘ladi
  useCatTexts(active?.log.exercises.map((e) => EXERCISE_MAP[e.exerciseId]?.lib) ?? []);

  if (!active || !profile) return leaving.current ? null : <Navigate to="/" replace />;
  const idx = Math.min(active.index, active.log.exercises.length - 1);
  const exLog = active.log.exercises[idx];
  const ex0 = EXERCISE_MAP[exLog?.exerciseId];
  const ex = ex0 && withText(ex0);
  const pe = active.plan[idx];
  const sug = sugs[idx];
  const anyDone = !!exLog?.sets.some((s) => s.done);
  const easeOk = !!ex && ex.loadType === 'bodyweight' && ex.level >= 2 && !!easeVars?.ready.length;
  const asked = ex ? active.asked?.[ex.id] : undefined;
  // «Hozir necha marta qila olasiz?» — boshlovchiga, shu mashqni birinchi marta (tarixi yo'q), hali set bajarilmagan; «6 va ko‘p» — savol yopiladi
  const askNow = easeOk && !ex.timed && profile.level === 'beginner' && !sug?.last && !anyDone && (pe?.repMin ?? 0) >= 2 && asked?.ans !== 'many';
  const easedFromEx = pe?.easedFrom ? EXERCISE_MAP[pe.easedFrom] : undefined;
  const elapsed = (now - new Date(active.log.startedAt).getTime()) / 1000;
  // sanoqda faqat ishchi setlar: isinish qo'shilsa ham «0 / 12 set» o'zgarmaydi
  const { done: doneSets, total: totalSets } = setTotals(active.log.exercises);
  const filledSets = active.log.exercises.reduce((a, e) => a + e.sets.filter((s) => !s.done && !s.warmup && setFilled(s, EXERCISE_MAP[e.exerciseId])).length, 0);
  const allDoneHere = !!exLog && exFinished(exLog.sets);
  // og'riq tufayli to'xtatilgan (seti bajarilmagan) mashq ham hisobga olinadi
  const lastWithEx = ex
    ? [...logs].filter((l) => l.finishedAt && (l.exercises.some((e) => e.exerciseId === ex.id) || l.painEx?.includes(ex.id))).sort((a, b) => b.startedAt.localeCompare(a.startedAt))[0]
    : undefined;
  const painLast = !!ex && !!lastWithEx?.painEx?.includes(ex.id);
  const doneExercises = active.log.exercises.filter((e) => e.sets.some((s) => s.done && !s.warmup));
  const finishGroups = [...new Set(doneExercises.flatMap((e) => EXERCISE_MAP[e.exerciseId]?.primary.map((m) => MUSCLES[m].group) ?? []))];
  const finishExercises = [...new Map(doneExercises.map((e) => [e.exerciseId, { id: e.exerciseId, name: EXERCISE_MAP[e.exerciseId]?.name ?? e.exerciseId }])).values()];
  const finishPRs = finishOpen ? detectPRs(active.log, logs).map((r) => ({ name: EXERCISE_MAP[r.exerciseId]?.name ?? r.exerciseId, text: `${fmtKg(r.kg).replace('.', ',')} kg × ${r.reps}` })) : [];
  // dasturga faqat shu mashg'ulotdagi almashtirish/qo'shimchalar yoziladi
  const dayEdits = workoutEdits(active, program);
  const canSaveDay = !!dayEdits;
  const isLast = idx === active.log.exercises.length - 1;
  const warmed = !!cardioEx && !cardioOn;
  const left = leftMinutes(active.log.exercises, active.plan, warmed);
  const safety = ex ? safetyFor(ex.id) : undefined;
  const workingDone = !!exLog?.sets.some((s) => s.done && !s.warmup);
  const showPreSet = !!ex && needsPreSetCheck(ex, profile.injuries) && !workingDone && !safetySeen.includes(ex.id);
  // shaxsiy cheklov (jarohat) bo'lsa — tekshiruv kartada ochiq qoladi; qolgan hollarda «Texnika» ichida
  const preSetInCard = showPreSet && (() => {
    const ps = personalSafety(ex!, profile.injuries);
    return ps.joints.length > 0 || ps.avoid.length > 0;
  })();
  // birinchi marta (taxminiy vazn) taqqoslash ma'nosiz — faqat tarix asosidagi tavsiyada
  const jump = ex && safety && safety.risk >= 2 && sug?.kind !== 'first' ? Math.max(0, ...exLog.sets.filter((s) => !s.warmup).map((s) => loadJump(s.kg, sug?.kg, ex.increment) ?? 0)) : 0;
  const failureSet = !!safety?.failure && exLog?.sets.some((s) => s.kind === 'failure');
  // og'riq: qolgan ishchi setlar 20% yengillashadi — haqiqatda ko'tarilgan vazndan (tavsiyadan emas), isinish setlari tegilmaydi;
  // yordamchi trenajyorda esa yordam ko'payadi
  const lighterSets = (factor: number) => {
    const lastWork = exLog ? [...exLog.sets].reverse().find((x) => x.done && !x.warmup && x.kg > 0) : undefined;
    return (exLog?.sets ?? []).flatMap((s, j) => {
      if (s.done || s.warmup) return [];
      const kg = s.kgSet ? s.kg : s.kg || lastWork?.kg || sug?.kg || 0;
      if (!(kg > 0)) return [];
      const step = ex.increment > 0 ? ex.increment : 1;
      return [{ j, from: kg, kg: ex.assisted ? Math.max(kg + step, Math.round(kg / factor / step) * step) : reducedLoad(kg, ex.increment, factor) }];
    });
  };
  const reduceRemaining = (factor = 0.8) => {
    lighterSets(factor).forEach((x) => st.updateSet(idx, x.j, { kg: x.kg, kgSet: true }));
    setPainOpen(false);
  };

  // «Nima bo‘ldi?»: juda og'ir — qolgan setlar 10% yengil; joyi band — keyingi bajarilmagan mashq
  const lighter = helpOpen ? lighterSets(0.9).filter((x) => x.kg !== x.from) : [];
  const openNext = nextOpen(active.log.exercises, idx);

  /** rejadan tashqari (qo'shilgan) set uchun: oldingi bajarilgan ishchi set */
  const extraBase = (j: number) => (exLog.sets.slice(0, j).filter((x) => !x.warmup).length >= (pe?.sets ?? Infinity) ? [...exLog.sets.slice(0, j)].reverse().find((x) => x.done && !x.warmup) : undefined);
  const isNew = (j: number) => justDone.current.key === `${idx}-${j}` && !!exLog?.sets[j]?.done && performance.now() - justDone.current.t < 900;
  /** over — «Bitta yondashuv» ko'rinishida ekranda ko'rsatilgan vazn va takror (ko'rgan narsangiz yoziladi) */
  const completeSet = async (j: number, over?: { kg: number; reps: number }) => {
    const s = exLog.sets[j];
    // «Qatorni o‘ngga suring» — faqat birinchi marta: birinchi set qanday belgilansa ham, keyin chiqmaydi
    if (!s.done) swipeHint.seen();
    if (s.done) {
      // belgi qaytarilsa — bajarishdan oldingi qiymatlar ham qaytadi: aks holda ekrandagi kulrang tavsiya
      // «yozilgan» bo'lib qolib, yakunda «yozilgan setni ham saqlash» bilan bajarilgan deb saqlanardi
      const pre = preDone.current.get(`${idx}-${j}`);
      preDone.current.delete(`${idx}-${j}`);
      st.updateSet(idx, j, pre ? { done: false, kg: pre.kg, reps: pre.reps, kgSet: pre.kgSet } : { done: false });
      setExDone(null);
      // belgi olib tashlandi — "rekord" nishoni ham (vazn o'zgartirilib qayta belgilanishi mumkin)
      setPrSets((p) => p.filter((k) => k !== `${idx}-${j}`));
      return;
    }
    // qo'lda kiritilgan 0 kg (yuksiz tortilish) — tavsiya bilan almashtirilmaydi;
    // «Set qo'shish» bilan qo'shilgan set bo'sh: belgilanganda oldingi ishchi set qiymati olinadi
    const base = extraBase(j);
    // isinish seti: ish vazni emas — isinish maqsadi (yoki ish vaznining yarmi)
    const warm = s.warmup && !over ? effOf(j) : null;
    const kg = over ? over.kg : s.kgSet ? s.kg : s.kg || (warm ? warm.kg : base?.kg || sug?.kg || 0);
    const reps = over ? over.reps : s.reps || (warm ? warm.reps : base?.reps || sug?.reps || pe?.repMin || 0);
    // xato yozilgan vazn (80 o'rniga 800) — soxta rekord va keyingi tavsiyalarni buzmasin: avval so'raymiz
    if (kg > 0 && !ex.assisted) {
      const hist = exerciseHistory(ex.id, logs);
      const bestKg = hist.length ? Math.max(...hist.flatMap((h) => h.sets.map((x) => x.kg))) : 0;
      const limit = bestKg ? bestKg * 1.5 + 20 : sug?.kg ? sug.kg * 2 + 20 : 300;
      if (kg > limit && !(await confirmDialog(`${fmtKg(kg)} kg — avvalgi natijalaringizdan ancha og‘ir. To‘g‘ri yozilganmi?`))) return;
    }
    justDone.current = { key: `${idx}-${j}`, t: performance.now() };
    preDone.current.set(`${idx}-${j}`, { kg: s.kg, reps: s.reps, kgSet: s.kgSet });
    st.updateSet(idx, j, { kg, reps, done: true });
    const finished = exFinished(exLog.sets.map((x, k) => (k === j ? { ...x, done: true } : x)));
    if (settings.woTable) setUndo({ ex: idx, set: j });
    setSnack(null);
    setExDone(finished ? idx : null);
    setLastDone({ ex: idx, set: j });
    setSel(null);
    let record = false;
    // rekordni darhol aniqlash
    if (kg > 0 && !s.warmup && ex.loadType !== 'bodyweight' && !ex.assisted) {
      const hist = exerciseHistory(ex.id, logs);
      if (hist.length) {
        const best = Math.max(...hist.flatMap((h) => h.sets.map((x) => e1rm(x.kg, x.reps))));
        const bestKg = Math.max(...hist.flatMap((h) => h.sets.map((x) => x.kg)));
        const doneBefore = exLog.sets.filter((x, k) => x.done && !x.warmup && k !== j);
        const sessionBest = Math.max(0, ...doneBefore.map((x) => e1rm(x.kg, x.reps)));
        const cur = e1rm(kg, reps);
        if ((cur > best * PR_MARGIN || kg > bestKg) && cur > sessionBest) {
          record = true;
          setPrSets((p) => [...p, `${idx}-${j}`]);
          setPr(`${fmtKg(kg)} kg × ${reps} — ${kg > bestKg ? 'eng og‘ir vazn' : 'eng kuchli set'}!`);
          setTimeout(() => setPr(null), 3200);
        }
      }
    }
    // his: set — yengil «tuk-tuk» va ikki nota; mashq tugadi — arpedjio; rekord — to'rt nota
    fx(record ? 'record' : finished ? 'exercise' : 'set');
    if (!(isLast && finished)) st.startRest(pe?.restSec ?? 90);
    // o'tkazib yuborilgan isinish setiga qaytarmaymiz (isinishning o'zi belgilanayotgan bo'lsa — keyingi isinish ham hisob)
    const open = (x: SetLog, k: number) => k !== j && !x.done && (!x.warmup || !!s.warmup);
    const next = exLog.sets.findIndex((x, k) => k > j && open(x, k));
    const nextAny = next >= 0 ? next : exLog.sets.findIndex(open);
    setScrollTarget({ key: nextAny >= 0 ? `${idx}-${nextAny}` : 'next-ex' });
  };

  // ---- «Bitta yondashuv» ko'rinishi (oddiy): ekranda faqat hozirgi set ----
  const table = !!settings.woTable;
  /** «Bekor qilish»: hozirgina bajarilgan set qaytadi, dam to'xtaydi, keyingi mashqqa o'tilmaydi */
  const undoSet = () => {
    const u = undo;
    setUndo(null);
    setExDone(null);
    if (!u || u.ex !== idx || !exLog.sets[u.set]?.done) return;
    void completeSet(u.set);
    st.stopRest();
    setLastDone(null);
    setPr(null);
    setScrollTarget({ key: `${idx}-${u.set}` });
  };
  /** j-set uchun ekranda ko'rinadigan vazn va takror: yozilgan bo'lsa — o'zi, aks holda isinish maqsadi / oldingi ishchi set / tavsiya */
  const effOf = (j: number) => {
    const s = exLog.sets[j];
    const wb = exLog.sets.slice(0, j).filter((x) => x.warmup).length;
    const warmT = s.warmup ? warmAim(exLog.sets, j, ex, sug, profile?.equipment, settings.barKg) : null;
    // keyingi set vazni — oxirgi bajarilgan ishchi setdan (birinchisini kamaytirgan bo'lsangiz, qolganlari ham shunday)
    const prevW = [...exLog.sets.slice(0, j)].reverse().find((x) => x.done && !x.warmup);
    const typed = s.done || !!s.kgSet || s.kg > 0;
    const kg = typed ? s.kg : (warmT?.kg ?? prevW?.kg ?? extraBase(j)?.kg ?? sug?.kg ?? 0);
    const reps = s.reps || warmT?.reps || extraBase(j)?.reps || sug?.reps || pe?.repMin || 0;
    return { kg, reps, typed, no: j + 1 - wb };
  };
  // bir nechta set — hammasi ro'yxatda, qatorni o'ngga surib bajariladi (rejada bitta set bo'lsa — katta − / + va «Bajardim»).
  // Setlari o'chirilib bittasi qolsa ham ro'yxat turaveradi: ko'rinish birdan almashib qolmasin
  const list = !table && ((exLog?.sets.length ?? 0) >= 2 || (!!exLog?.sets.length && (pe?.sets ?? 1) >= 2));
  /** isinish setlari — ro'yxatda alohida bo'lim, har biri o'z qatorida (ishchi setlarga aralashmaydi) */
  const warmJs = list ? exLog.sets.flatMap((x, j) => (x.warmup ? [j] : [])) : [];
  const warmDone = warmJs.length > 0 && warmJs.every((j) => exLog.sets[j].done);
  swipeAct.current = (j) => {
    swipeHint.seen();
    if (exLog.sets[j]?.done) return;
    if (!list) return void completeSet(j);
    const e = effOf(j);
    void completeSet(j, { kg: e.kg, reps: e.reps });
  };
  /** o'rinlar surilganda: belgilashdan oldingi qiymatlar, rekord nishonlari va «qanday bo'ldi?» savoli o'z setida qoladi */
  const movePlaces = (exI: number, to: (j: number) => number | null) => {
    moved.current = true;
    justDone.current = { key: '', t: 0 };
    const key = (k: string) => {
      const [e, j] = k.split('-').map(Number);
      const at = e === exI ? to(j) : j;
      return at === null ? null : `${e}-${at}`;
    };
    const pre = [...preDone.current].flatMap(([k, v]) => (key(k) ? [[key(k)!, v] as const] : []));
    preDone.current.clear();
    pre.forEach(([k, v]) => preDone.current.set(k, v));
    setPrSets((p) => p.flatMap((k) => key(k) ?? []));
    setLastDone((d) => (d?.ex !== exI ? d : ((at) => (at === null ? null : { ex: exI, set: at }))(to(d.set))));
    setSel(null);
    setUndo(null);
    setTypeFor(null);
    // qatorlar o'rni bo'yicha kalitlangan: surilganda bajarilgan qatorning lime foni qaytadan oqmasin
    const box = document.querySelector<HTMLElement>('[data-sets]');
    if (!box) return;
    box.dataset.still = '';
    setTimeout(() => delete box.dataset.still, 80);
  };
  const dropSets = (js: number[], text: string) => {
    const items = js.map((j) => ({ j, set: exLog.sets[j], pre: preDone.current.get(`${idx}-${j}`), rec: prSets.includes(`${idx}-${j}`) }));
    movePlaces(idx, (j) => placeAfterDrop(js, j));
    st.removeSets(idx, js);
    fx('tap');
    setSnack({ text, ex: idx, exId: exLog.exerciseId, items });
    // qolgan setlar bajarilgan bo'lsa — mashq shu bilan tugadi, ro'yxat keyingisini ochadi
    if (!table && !allDoneHere && exFinished(exLog.sets.filter((_, j) => !js.includes(j)))) setExDone(idx);
  };
  /** bitta set (chapga surib yoki «Set turi» oynasidan); yagona ishchi set o'chmaydi */
  const dropSet = (j: number) => {
    if (!canDropSet(exLog.sets, j)) return;
    dropSets([j], exLog.sets[j].warmup ? 'Isinish seti o‘chirildi' : `${effOf(j).no}-set o‘chirildi`);
  };
  /** ✕ — belgilanmagan isinish setlari birdaniga olib tashlanadi */
  const dropWarm = () =>
    dropSets(
      warmJs.filter((j) => !exLog.sets[j].done),
      'Isinish olib tashlandi',
    );
  swipeDel.current = (j) => {
    swipeHint.seen();
    dropSet(j);
  };
  const undoDrop = () => {
    const x = snack;
    setSnack(null);
    if (!x?.items.length || active.log.exercises[x.ex]?.exerciseId !== x.exId) return;
    const js = x.items.map((i) => i.j);
    setExDone(null);
    movePlaces(x.ex, (j) => placeAfterPut(js, j));
    st.putSets(x.ex, x.items);
    for (const i of x.items) if (i.pre) preDone.current.set(`${x.ex}-${i.j}`, i.pre);
    setPrSets((p) => [...p, ...x.items.filter((i) => i.rec).map((i) => `${x.ex}-${i.j}`)]);
    if (x.ex !== idx) st.setActiveIndex(x.ex);
    fx('tap');
  };
  /** «Vaqtim kam»: qolgan mashg'ulot qisqaradi; o'rinlar surilsa — belgilar o'z mashqida qoladi, 8 soniya «Qaytarish» */
  const trimTo = (f: Fit) => {
    const was = { exercises: active.log.exercises, plan: active.plan, index: active.index };
    const at = (i: number) => f.keep.indexOf(i);
    const shift = (to: (i: number) => number) => {
      moved.current = true;
      const key = (k: string) => k.replace(/^\d+/, (i) => String(to(Number(i))));
      const pre = [...preDone.current];
      preDone.current.clear();
      pre.forEach(([k, v]) => preDone.current.set(key(k), v));
      setPrSets((p) => p.map(key));
      setLastDone((d) => d && { ...d, ex: to(d.ex) });
      setSel(null);
      setUndo(null);
      setExDone(null);
    };
    const put = (exercises: ExerciseLog[], plan: PlannedExercise[], index: number) => {
      const a = useStore.getState().active;
      if (a) useStore.setState({ active: { ...a, plan, index, log: { ...a.log, exercises } } });
    };
    shift(at);
    // turgan mashqi tushib qolgan yoki tugagan bo'lsa — keyingi bajarilmagani
    const here = at(idx);
    put(f.exercises, f.plan, here >= 0 && exOpen(f.exercises[here].sets) ? here : Math.max(0, f.exercises.findIndex((e) => exOpen(e.sets))));
    setSnack({
      text: `Qisqardi: ${f.minutes} daqiqa`,
      ex: -1,
      exId: '',
      items: [],
      revert: () => {
        setSnack(null);
        // shu orada biror narsa o'zgargan bo'lsa — eskisi ustiga yozilmaydi
        if (useStore.getState().active?.log.exercises !== f.exercises) return;
        shift((i) => f.keep[i] ?? i);
        put(was.exercises, was.plan, was.index);
        fx('tap');
      },
    });
    fx('tap');
  };
  const workTotal = exLog ? exLog.sets.filter((x) => !x.warmup).length : 0;
  const openAny = exLog ? exLog.sets.findIndex((x) => !x.done) : -1;
  // ro'yxatda navbatdagi — birinchi bajarilmagan ishchi set (isinish alohida qatorda, o'tkazib yuborilsa ham bo'ladi)
  const firstOpen = !list || !workTotal ? openAny : exLog.sets.findIndex((x) => !x.done && !x.warmup);
  const cur = !list && sel !== null && exLog?.sets[sel] ? sel : firstOpen;
  const curSet = cur >= 0 ? exLog.sets[cur] : undefined;
  const curEff = curSet ? effOf(cur) : undefined;
  const warmBefore = cur >= 0 ? exLog.sets.slice(0, cur).filter((x) => x.warmup).length : 0;
  const workNo = cur + 1 - warmBefore;
  const kgTyped = !!curEff?.typed;
  const effKg = curEff?.kg ?? 0;
  const effReps = curEff?.reps ?? 0;
  const kgless = !!ex && (ex.loadType === 'bodyweight' || ex.loadType === 'band') && !ex.assisted;
  const showKg = !kgless || addKg || effKg > 0 || (list && exLog.sets.some((x) => x.kg > 0));
  // vazn noma'lum (birinchi marta) — «0 kg» emas, bo'sh katak: o'zi yozadi
  const kgUnknown = !kgTyped && effKg === 0 && !kgless;
  const unit = ex?.timed ? 'soniya' : 'marta';
  // o'tgan natija matni: uzoq kardioda daqiqa (1200 soniya emas — 20 daqiqa)
  const dose = (n: number) => fmtDose(ex, n).replace(' ', '\u00a0');
  const lastSets = sug?.last?.sets ?? [];
  const prevSet = lastSets[Math.max(0, workNo - 1)] ?? lastSets[lastSets.length - 1];
  const tip = (() => {
    if (!curSet) return '';
    if (curSet.warmup) return 'Isinish — yengil, shoshilmasdan. Mushak va bo‘g‘imlar tayyorlanadi.';
    if (!prevSet)
      return kgUnknown
        ? 'Birinchi marta — yengil vazn tanlang va shu yerga yozing.'
        : effKg > 0
          ? 'Birinchi marta — vazn taxminiy. Og‘ir bo‘lsa, kamaytiring.'
          : 'Birinchi marta — texnikani tekshiring, qiynalsangiz kamroq bajaring.';
    const pk = prevSet.kg ?? 0;
    const was = pk > 0 ? `${fmtKg(pk)}\u00a0kg\u00a0×\u00a0${prevSet.reps}` : dose(prevSet.reps);
    if (!(pk > 0 && effKg > 0)) return `O‘tgan safar ${was} edi.`;
    const d = Math.round((effKg - pk) * 100) / 100;
    const diff = d > 0 ? `bugun +${fmtKg(d)}\u00a0kg` : d < 0 ? `bugun ${fmtKg(-d)}\u00a0kg yengilroq` : effReps > prevSet.reps ? `bugun ${dose(effReps)}` : 'bugun ham shunday';
    return `O‘tgan safar ${was} edi — ${diff}.`;
  })();
  // sarlavha ostidagi bitta lime qator: qisqa maslahat (bosilsa — «Bugungi maqsad»: sababi, isinish, disklar)
  const tipShort = (() => {
    if (!curSet) return '';
    if (curSet.warmup) return 'Yengil isinish seti';
    if (!prevSet) return kgUnknown ? 'Birinchi marta — yengil vazn tanlang' : effKg > 0 ? 'Birinchi marta — vazn taxminiy' : 'Birinchi marta — texnikaga e’tibor bering';
    const pk = prevSet.kg ?? 0;
    if (!(pk > 0 && effKg > 0)) return `O‘tgan safar ${pk > 0 ? `${fmtKg(pk)}\u00a0kg\u00a0×\u00a0${prevSet.reps}` : dose(prevSet.reps)} edi`;
    const d = Math.round((effKg - pk) * 100) / 100;
    return d > 0 ? `Bugun +${fmtKg(d)}\u00a0kg` : d < 0 ? `Bugun ${fmtKg(-d)}\u00a0kg yengilroq` : effReps > prevSet.reps ? `Bugun ${dose(effReps)}` : 'Bugun ham o‘tgan safardek';
  })();
  const tipWhy = !!curSet && !curSet.warmup && !!prevSet && (prevSet.kg ?? 0) > 0 && effKg > 0 && Math.round((effKg - (prevSet.kg ?? 0)) * 100) !== 0;
  // isinish — ekranda «Batafsil» tugmasi yo'q: vaznning o'zini shu yerda aytamiz («Avval yengil isinish: 6 kg × 8»)
  const warmText = sug?.warmups.map((w) => (w.kg ? `${fmtKg(w.kg)}\u00a0kg\u00a0×\u00a0${w.reps}` : `${w.reps}\u00a0marta`)).join(' → ');
  const tipSub = curSet && !curSet.warmup && sug?.warmups.length && !exLog.sets.some((x) => x.done) ? `Avval yengil isinish: ${warmText}` : ex?.cues[0];

  const tipLine = !!curSet && !!tipShort && (sug ? (
    <button type="button" className="wo4-tipline" onClick={() => setTargetOpen(true)} aria-label={`${tip} ${tipSub ?? ''} Batafsil: tavsiya sababi, isinish va disklar`}>
      {tipShort}
      <span className="wo4-tipline-q"> · {tipWhy ? 'nega?' : 'batafsil'}</span>
    </button>
  ) : (
    <span className="wo4-tipline">{tipShort}</span>
  ));
  // birinchi marta: «Hozir necha marta qila olasiz?» — javobga qarab maqsad (1–5 → 3 marta) yoki yengilroq variant (Hali yo‘q)
  const askBox = askNow && !!pe && (() => {
    const base = asked?.repMin ?? pe.repMin;
    const opts = [
      ['none', 'Hali yo‘q'],
      ['some', base > 2 ? `1–${base - 1}` : '1'],
      ['many', `${base} va ko‘p`],
    ] as const;
    return (
      <div className="ease-q" role="group" aria-label="Necha marta qila olasiz">
        <b>{ASK_TEXT[ex.id] ?? `Hozir «${ex.name}»ni necha marta qila olasiz?`}</b>
        <div className="ease-qa" role="radiogroup">
          {opts.map(([v, label]) => (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={asked?.ans === v}
              className={asked?.ans === v ? 'on' : ''}
              onClick={() => {
                fx('select');
                if (v === 'none') setEaseOpen(true);
                else st.answerAbility(idx, v);
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <span className="small muted ease-q-note">
          {asked?.ans === 'some' ? `Bugun maqsad ${pe.repMin} marta, keyin har safar +1 — rejadagi ${base}–${pe.repMax} martagacha` : 'Javobga qarab maqsad va mashq moslanadi'}
        </span>
      </div>
    );
  })();
  // har darajaga: o'z vazni bilan murakkab mashq chiqmasa — yengilroq variant (savol ko'rinib turganda — uning «Hali yo‘q» javobi bor)
  const easeLink = easeOk && !askNow && !allDoneHere && (
    <button type="button" className="ease-link" onClick={() => setEaseOpen(true)}>
      <Icon name="stepDown" size={20} />
      Hozircha qila olmayman
    </button>
  );
  // yengil variantda o'tgan safar barcha setlar yuqori chegarada — asl mashqni sinash taklifi
  const upBox = !!easedFromEx && sug?.kind === 'up' && !anyDone && (() => {
    const ls = sug.last?.sets ?? [];
    const min = ls.length ? Math.min(...ls.map((x) => x.reps)) : pe!.repMax;
    const all = ls.every((x) => x.reps === min);
    return (
      <div className="ease-up">
        <b>
          <Icon name="stepUp" size={20} />
          <span>
            O‘tgan safar {ls.length || pe!.sets} set × {min}
            {all ? '' : '+'} {ex?.timed ? 'soniya' : 'marta'} bajardingiz
          </span>
        </b>
        <span className="small">Bugun «{easedFromEx.name}»ni sinab ko‘ring. Chiqmasa — yana yengilroq variantga o‘tasiz.</span>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => (fx('tap'), st.uneaseActive(idx))}>
          Sinab ko‘rish
        </button>
      </div>
    );
  })();
  // «Turnikda tortilish o‘rniga · Qaytarish» — set bajarilmaguncha bir bosishda aslga qaytadi
  const fromLine = !!easedFromEx && (
    <span className="ease-from">
      {easedFromEx.name} o‘rniga
      {!anyDone && (
        <>
          {' · '}
          <button type="button" className="hit" onClick={() => (fx('tap'), st.uneaseActive(idx))}>
            Qaytarish
          </button>
        </>
      )}
    </span>
  );
  const painBox = painLast && (
    <div className="notice warn">
      <Icon name="alert" />
      <div className="grow">
        <span className="small">
          <b>O‘tgan safar bu mashqda bo‘g‘im og‘ridi.</b> Vaznni kamaytiring va amplitudani og‘riqsiz qiling — og‘riq takrorlansa, almashtiring.
        </span>
        <button className="small strong mt-4" style={{ color: 'var(--accent)', display: 'block' }} onClick={() => setSwapOpen(true)}>
          Muqobil mashqni tanlash
        </button>
      </div>
    </div>
  );
  const presetBox = showPreSet && !!ex && (
    <PreSetCheck key={ex.id} ex={ex} injuries={profile.injuries} onDone={() => setSafetySeen((x) => [...x, ex.id])} />
  );
  const noteBox = !!ex && (noteEdit || !!exNotes[ex.id]) && (
    <div className="ex-note">
      {noteEdit ? (
        <textarea
          className="input"
          rows={2}
          maxLength={200}
          autoFocus
          defaultValue={exNotes[ex.id] ?? ''}
          placeholder="Masalan: o‘rindiq 4-teshik, keng ushlash, belbog‘ bilan"
          aria-label="Mashq eslatmasi"
          onBlur={(e) => {
            setExNote(ex.id, e.target.value);
            setNoteEdit(false);
          }}
          style={{ height: 'auto', paddingTop: 12, resize: 'none' }}
        />
      ) : (
        <button className="row gap-8" style={{ width: '100%', textAlign: 'left' }} onClick={() => setNoteEdit(true)}>
          <Icon name="edit" size={15} style={{ flex: 'none', color: 'var(--yellow)' }} />
          <span className="small">{exNotes[ex.id]}</span>
        </button>
      )}
    </div>
  );
  const warnBox = (
    <>
      {jump > 0 && (
        <div className="notice gold small" role="status">
          <Icon name="alert" size={18} />
          <span>
            <b>Tavsiyadan {jump}% og‘ir.</b> Vaznning keskin oshishi — jarohatning keng tarqalgan sababi. Birinchi takrorlarda texnikani tekshiring; buzilsa, vaznni qaytaring.
          </span>
        </div>
      )}
      {failureSet && safety?.failure && (
        <div className={`notice ${safety.failure === 'form' ? 'warn' : 'gold'} small`} role="status">
          <Icon name="alert" size={18} />
          <span>{FAILURE_TEXT[safety.failure]}</span>
        </div>
      )}
    </>
  );
  const nextBox = (
    <>
      {allDoneHere && !isLast && (
        <button data-scroll="next-ex" className="btn btn-primary btn-block wo-next-btn" onClick={() => st.setActiveIndex(idx + 1)}>
          Keyingi: {EXERCISE_MAP[active.log.exercises[idx + 1].exerciseId]?.name} <Icon name="right" size={18} />
        </button>
      )}
      {allDoneHere && isLast && (
        <button data-scroll="next-ex" className="btn btn-success btn-block wo-next-btn" onClick={() => setFinishOpen(true)}>
          <Icon name="trophy" size={18} /> Mashg‘ulotni yakunlash
        </button>
      )}
    </>
  );


  // ---- «Bitta ro'yxat»: isinish → asosiy mashqlar → cho'zilish; hozirgi mashq ochiq, qolganlari bir qatordan ----
  const warmLeft = book.warm.filter((x) => !bookDone.includes(`w:${x.id}`)).length;
  const coolLeft = book.cool.filter((x) => !bookDone.includes(`c:${x.id}`)).length;
  const mainDone = !active.log.exercises.some((e) => exOpen(e.sets));
  const phase = (cardioEx ? cardioOn : warmLeft > 0 && doneSets === 0) ? 'warm' : !mainDone ? 'main' : coolLeft ? 'cool' : 'end';
  const pathText =
    phase === 'warm'
      ? `Isinish · ${book.warm.length} ta, ~${book.warmMin} daqiqa`
      : phase === 'cool'
        ? `Cho‘zilish · ${book.cool.length} ta, ~${book.coolMin} daqiqa`
        : phase === 'end'
          ? 'Hammasi bajarildi'
          : `Asosiy · ${idx + 1}-mashq, ${active.log.exercises.length} tadan`;
  const goPath = () =>
    document.querySelector(phase === 'warm' ? '[data-sec="warm"]' : phase === 'main' ? '[data-cur]' : '[data-sec="end"]')?.scrollIntoView({ block: 'start', behavior: reduceMotion ? 'auto' : 'smooth' });
  const tickBook = (key: string) => {
    if (!bookDone.includes(key)) fx('set');
    toggleBook(key);
  };
  const curSub = !ex
    ? ''
    : curSet
      ? [curSet.warmup ? 'Isinish seti' : workTotal > 1 ? `${workNo}-set, ${workTotal} tadan` : '1 set', effReps ? (showKg && effKg > 0 ? `${fmtKg(effKg)} kg × ${effReps}` : fmtDose(ex, effReps)) : '']
          .filter(Boolean)
          .join(' · ')
      : `${workTotal} ta set bajarildi`;
  // isinish setlari hali qo'shilmagan va hech bir set bajarilmagan — tavsiyadagi isinishni bir bosishda qo'shish
  const warmAdd = !anyDone && !exLog.sets.some((x) => x.warmup) ? (sug?.warmups.length ?? 0) : 0;
  /** ro'yxatdagi set qatori: o'ngga surilsa — bajarildi, chapga — o'chadi */
  const setRow = (s: SetLog, j: number) => {
    const e = effOf(j);
    const last = s.warmup ? undefined : (lastSets[e.no - 1] ?? lastSets[lastSets.length - 1]);
    const was = !last ? '—' : (last.kg ?? 0) > 0 ? `${fmtKg(last.kg ?? 0)} × ${last.reps}` : dose(last.reps);
    const name = s.warmup ? `${warmJs.indexOf(j) + 1}-isinish seti` : `${e.no}-set`;
    const rec = s.done && prSets.includes(`${idx}-${j}`);
    return (
      <div
        key={j}
        data-scroll={`${idx}-${j}`}
        className={`wo3-grid wo3-row swipe-row ${showKg ? '' : 'nokg'} ${s.done ? 'done' : ''} ${j === firstOpen ? 'on' : ''} ${isNew(j) ? 'is-new' : ''}`}
        {...swipe.bind(j, { done: s.done, del: canDropSet(exLog.sets, j) })}
      >
        <button className={`wo3-no ${s.warmup ? 'w' : s.kind === 'drop' ? 'd' : s.kind === 'failure' ? 'f' : ''}`} onClick={() => setTypeFor(j)} aria-label={`${name}: turi yoki o‘chirish`}>
          {s.warmup ? 'I' : s.kind === 'drop' ? 'D' : s.kind === 'failure' ? 'Ch' : e.no}
        </button>
        <span className="wo3-was num" aria-label={s.warmup ? undefined : last ? `O‘tgan safar ${was}` : 'O‘tgan natija yo‘q'}>
          {s.warmup ? null : rec ? (
            <b>
              <Icon name="trophy" size={12} /> rekord
            </b>
          ) : (
            was
          )}
        </span>
        {showKg && (
          <NumCell decimal max={650} label={`${name}: ${ex.assisted ? 'yordam vazni' : 'vazn'}, kg`} placeholder={e.kg > 0 ? fmtKg(e.kg) : '—'} value={s.kg} zero={s.kgSet} onValue={(kg, typed) => st.updateSet(idx, j, { kg, kgSet: typed })} />
        )}
        <NumCell max={ex.timed ? 3600 : 100} label={`${name}: ${ex.timed ? 'soniya' : 'takror'}`} placeholder={e.reps ? String(e.reps) : '—'} value={s.reps} onValue={(reps) => st.updateSet(idx, j, { reps })} />
        <button
          className={`wo3-ck ${s.done ? 'on' : ''}`}
          onClick={() => void (s.done ? completeSet(j) : completeSet(j, { kg: e.kg, reps: e.reps }))}
          aria-label={s.done ? `${name}: belgini olib tashlash` : `${name} bajarildi`}
          aria-pressed={s.done}
        >
          <Icon name="check" size={20} />
        </button>
        <SwipeFill />
        <SwipeDel />
      </div>
    );
  };
  /** isinish — ish setlari ustida alohida bo'lim: har bir isinish seti o'z qatorida, ✕ — bajarilmaganlarini birdaniga olib tashlash */
  const warmRows = warmJs.length > 0 && (
    <div className="wo5-warm">
      <div className={`wo3-grid wo5-warm-h ${showKg ? '' : 'nokg'}`}>
        <b>
          <Icon name="flame" size={20} />
          Isinish
        </b>
        {showKg && <span aria-hidden="true">{ex.assisted ? 'Yordam' : 'kg'}</span>}
        <span aria-hidden="true">{unit}</span>
        {!warmDone && workTotal > 0 && (
          <button type="button" className="wo5-warm-x" onClick={dropWarm} aria-label="Isinishni olib tashlash">
            <Icon name="x" size={20} />
          </button>
        )}
      </div>
      {warmJs.map((j) => setRow(exLog.sets[j], j))}
    </div>
  );
  const curCard = !!ex && !table && (
    <motion.div key={`cur-${idx}`} className="wo4-cur" data-cur="" initial={reduceMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }}>
      <div className="wo4-cur-top">
        <button className="wo4-img" onClick={() => setTechOpen(true)} aria-label={`${ex.name}: qanday bajariladi`}>
          {rep ? (
            <RepThumb key={rep.poster} motion={rep} onFail={repFail} />
          ) : repOff ? (
            <NetNeeded small />
          ) : ILLUSTRATIONS[ex.id] ? (
            <img src={ILLUSTRATIONS[ex.id]!.src} alt="" decoding="async" />
          ) : (
            <Figure spec={ex.anim} primary={ex.primary} secondary={ex.secondary} title={ex.name} hero={1} />
          )}
        </button>
        <div className="wo4-tx">
          <h2 className="wo4-name">{ex.name}</h2>
          {tipLine || <span className="sub num">{curSub}</span>}
          {fromLine}
        </div>
        <button className="wo4-more" onClick={() => setMenuOpen(true)} aria-label={`${ex.name}: almashtirish, og‘riq, eslatma, maqsad, tarix va boshqalar`}>
          <Icon name="more" />
        </button>
      </div>

      {(painBox || (preSetInCard && presetBox) || noteBox) && (
        <div className="wo4-pad">
          {painBox}
          {preSetInCard && presetBox}
          {noteBox}
        </div>
      )}

      {list ? (
        <>
          <div className="wo3-card flat" data-sets="">
            <ActiveSetBg target={firstOpen >= 0 ? `${idx}-${firstOpen}` : null} />
            {warmRows}
            {workTotal > 0 && (
              <div className={`wo3-grid wo3-head ${showKg ? '' : 'nokg'}`} aria-hidden="true">
                <span>Set</span>
                <span>O‘tgan</span>
                {showKg && <span>{ex.assisted ? 'Yordam' : 'kg'}</span>}
                <span>{unit}</span>
                <span />
              </div>
            )}
            {exLog.sets.map((s, j) => (s.warmup ? null : setRow(s, j)))}
          </div>
          <div className="wo4-pad">
            {ex.timed &&
              firstOpen >= 0 &&
              (() => {
                const e = effOf(firstOpen);
                const secs = e.reps || 30;
                return (
                  <HoldTimer
                    key={`hold-${idx}-${firstOpen}`}
                    seconds={secs}
                    label={exLog.sets[firstOpen].warmup ? 'Isinish seti' : `${e.no}-set`}
                    onFinish={() => void completeSet(firstOpen, { kg: e.kg, reps: secs })}
                    onStop={(sec) => sec > 0 && st.updateSet(idx, firstOpen, { reps: sec })}
                  />
                );
              })()}
            {swipeHint.show && firstOpen >= 0 && <SwipeHint />}
            {(easeLink || !showKg) && (
              <div className="wo-links">
                {easeLink}
                {!showKg && (
                  <button className="small strong wo-addkg" onClick={() => setAddKg(true)}>
                    <Icon name="plus" size={16} /> Qo‘shimcha vazn bilan
                  </button>
                )}
              </div>
            )}
            {upBox || askBox}
            {warnBox}
          </div>
        </>
      ) : (
        <div className="wo4-pad">
          <div className="wo-setlbl">
            <div className="wo-pips" role="group" aria-label="Setlar">
              {exLog.sets.map((x, j) => (
                <button
                  key={j}
                  className={`wo-pip ${x.done ? 'done' : ''} ${j === cur ? 'on' : ''} ${x.warmup ? 'warm' : ''}`}
                  onClick={() => setSel(j)}
                  aria-pressed={j === cur}
                  aria-label={`${x.warmup ? 'Isinish' : `${j + 1 - exLog.sets.slice(0, j).filter((q) => q.warmup).length}-set`}${x.done ? ', bajarildi' : ''}`}
                />
              ))}
            </div>
            {curSet?.done && <span>bu set bajarilgan</span>}
          </div>
          {curSet ? (
            <div className="stack gap-12" data-scroll={`${idx}-${cur}`}>
              <div className={`wo-steps ${showKg ? '' : 'one'}`}>
                {showKg && (
                  <BigStepper
                    key={`kg-${idx}-${cur}`}
                    decimal
                    max={650}
                    step={ex.increment > 0 ? ex.increment : 2.5}
                    value={kgUnknown ? null : effKg}
                    placeholder="?"
                    start={ex.loadType === 'barbell' ? settings.barKg : 5}
                    unit="kg"
                    note={ex.assisted ? 'yordam' : kgless ? 'qo‘shimcha' : ex.loadType === 'dumbbell' ? 'bitta gantel' : undefined}
                    label={ex.assisted ? 'Yordam vazni, kg' : 'Vazn, kg'}
                    onValue={(kg) => st.updateSet(idx, cur, { kg, kgSet: true })}
                  />
                )}
                <BigStepper
                  key={`r-${idx}-${cur}`}
                  min={1}
                  max={ex.timed ? 3600 : 100}
                  step={ex.timed ? 5 : 1}
                  value={effReps}
                  unit={unit}
                  label={ex.timed ? 'Soniya' : 'Marta'}
                  onValue={(reps) => st.updateSet(idx, cur, { reps })}
                />
              </div>
              {(easeLink || !showKg) && (
                <div className="wo-links">
                  {easeLink}
                  {!showKg && (
                    <button className="small strong wo-addkg" onClick={() => setAddKg(true)}>
                      <Icon name="plus" size={16} /> Qo‘shimcha vazn bilan
                    </button>
                  )}
                </div>
              )}
              {curSet.done ? (
                <div className="row gap-8">
                  <button className="btn btn-secondary grow" onClick={() => completeSet(cur)}>
                    Belgini olib tashlash
                  </button>
                  <button className="btn btn-primary grow" onClick={() => setSel(null)}>
                    Davom etish
                  </button>
                </div>
              ) : (
                <>
                  {ex.timed && (
                    <HoldTimer
                      key={`hold-${idx}-${cur}`}
                      seconds={effReps || 30}
                      label={curSet.warmup ? 'Isinish seti' : `${workNo}-set`}
                      onFinish={() => void completeSet(cur, { kg: effKg, reps: effReps || 30 })}
                      onStop={(sec) => sec > 0 && st.updateSet(idx, cur, { reps: sec })}
                    />
                  )}
                  <button className="btn btn-primary btn-block wo-done-btn" onClick={() => completeSet(cur, { kg: effKg, reps: effReps })}>
                    <Icon name="check" size={26} />
                    BAJARDIM
                  </button>
                </>
              )}
              {upBox || askBox}
            </div>
          ) : (
            exLog.sets.length > 0 && (
              <div className="card wo-alldone">
                <span className="wo-alldone-ic">
                  <Icon name="check" size={22} />
                </span>
                <div className="grow" style={{ minWidth: 0 }}>
                  <b>Mashq bajarildi</b>
                  <span className="small muted num">
                    {exLog.sets
                      .filter((x) => x.done && !x.warmup)
                      .map((x) => (x.kg > 0 ? `${fmtKg(x.kg)} kg × ${x.reps}` : dose(x.reps)))
                      .join(' · ')}
                  </span>
                </div>
              </div>
            )
          )}
          {warnBox}
        </div>
      )}

      {/* pastda uchta teng tugma: set qo'shish, isinish setlari (tavsiyadan), texnika («Setdan oldin» tekshiruvi shu ichida) */}
      <div className="wo4-acts3">
        <button type="button" onClick={() => (fx('tap'), st.addSet(idx))} aria-label="Set qo‘shish">
          <Icon name="plus" size={18} />
          Set
        </button>
        {warmAdd > 0 && (
          <button type="button" onClick={() => (fx('tap'), st.addWarmups(idx, warmAdd))} aria-label={`Isinish setlarini qo‘shish: ${warmText}`}>
            <Icon name="flame" size={18} style={{ color: 'var(--yellow)' }} />
            Isinish · {warmAdd}
          </button>
        )}
        <button type="button" onClick={() => setTechOpen(true)} aria-label={showPreSet && !preSetInCard ? `Texnika va setdan oldin tekshiruv` : 'Texnika: qanday bajariladi'}>
          <Icon name="play" size={16} style={{ color: 'var(--accent)' }} />
          Texnika
          {showPreSet && !preSetInCard && <i className="wo4-acts3-dot" aria-hidden="true" />}
        </button>
      </div>
    </motion.div>
  );

  return (
    <div className="page no-tab" style={{ paddingTop: 0, paddingBottom: `calc(var(--safe-b) + ${Math.max(140, restH + 40)}px)` }}>
      {table ? (
        <>
          {/* Sarlavha: xavfsiz chekinish sarlavhaning o'zida — yopishganda status bar / Telegram tugmalari ostiga kirmaydi */}
          <div className="row between gap-8" style={{ position: 'sticky', top: 0, zIndex: 20, background: 'var(--bg)', padding: 'calc(var(--safe-t) + 14px) 0 10px' }}>
            <button className="icon-btn" onClick={() => nav('/')} aria-label="Kichraytirish (mashg‘ulot saqlanadi)">
              <Icon name="down" />
            </button>
            <div className="stack" style={{ alignItems: 'center' }}>
              <span className="small strong ellipsis" style={{ maxWidth: 180 }}>
                {active.log.title}
              </span>
              <span className="tiny faint num" style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>
                {fmtClock(elapsed)} · {doneSets}/{totalSets} set
              </span>
            </div>
            <button className="btn btn-success btn-sm" onClick={() => setFinishOpen(true)}>
              Tugatish
            </button>
          </div>

          {/* har mashq — bitta bo'lak: bajarilgan setlar ulushi */}
          <div className="seg-progress" aria-hidden="true">
            {active.log.exercises.map((e, i) => (
              <i key={i} style={i === idx ? { background: 'rgba(212, 250, 80, 0.22)' } : undefined}>
                <b style={{ width: `${donePct(e.sets)}%` }} />
              </i>
            ))}
          </div>

          {/* Mashqlar orasida: ‹ oldingi · ro'yxat · keyingi › */}
          <div className="wo-nav mt-12">
            <button className="icon-btn" disabled={idx === 0} onClick={() => st.setActiveIndex(idx - 1)} aria-label="Oldingi mashq">
              <Icon name="left" />
            </button>
            <button className="wo-nav-mid" onClick={() => setListOpen(true)} aria-label="Barcha mashqlar ro‘yxati">
              <span className="strong num">
                Mashq {idx + 1} / {active.log.exercises.length}
              </span>
              <Icon name="down" size={16} />
            </button>
            <button className="icon-btn" disabled={isLast} onClick={() => st.setActiveIndex(idx + 1)} aria-label="Keyingi mashq">
              <Icon name="right" />
            </button>
          </div>
        </>
      ) : (
        /* Sarlavha: kichraytirish · o'tgan vaqt va mashg'ulot nomi · ⋯ (bugungi mashqlar) · Tugatish; qayerdaligimiz va bo'lakli chiziq */
        <div className="wo4-head" ref={headRef}>
          <div className="wo4-top">
            <button className="icon-btn" onClick={() => nav('/')} aria-label="Kichraytirish (mashg‘ulot saqlanadi)">
              <Icon name="down" />
            </button>
            <div className="wo4-clock">
              <b className="num" aria-label={`O‘tgan vaqt ${fmtClock(elapsed)}`}>
                {fmtClock(elapsed)}
              </b>
              <span>{active.log.title}</span>
            </div>
            <button className="icon-btn" onClick={() => setListOpen(true)} aria-label="Bugungi mashqlar, mashq qo‘shish va tugatish">
              <Icon name="more" />
            </button>
            <button className="wo4-fin" onClick={() => setFinishOpen(true)}>
              Tugatish
            </button>
          </div>
          <button className="wo4-path" onClick={goPath}>
            <span className="ellipsis">{pathText}</span>
            <Icon name="right" size={16} />
            <span className="num">
              {doneSets} / {totalSets} set
            </span>
          </button>
          {/* har mashq — bitta bo'lak (eni setlar soniga qarab), isinish va cho'zilish — chetlarida */}
          <div className="wo4-seg" aria-hidden="true">
            {book.warm.map((x) => (
              <i key={`w-${x.id}`}>
                <span style={{ width: bookDone.includes(`w:${x.id}`) ? '100%' : cardioLeft !== null && x === cardioEx ? `${Math.max(0, 1 - cardioLeft / holdSec(x)) * 100}%` : 0 }} />
              </i>
            ))}
            {book.warm.length > 0 && <b />}
            {active.log.exercises.map((e, i) => (
              <i key={i} className={i === idx ? 'cur' : ''} style={{ flexGrow: Math.max(1, shownSets(e.sets).length) }}>
                <span style={{ width: `${donePct(e.sets)}%` }} />
              </i>
            ))}
            {book.cool.length > 0 && <b />}
            {book.cool.map((x) => (
              <i key={`c-${x.id}`}>
                <span style={{ width: bookDone.includes(`c:${x.id}`) ? '100%' : 0 }} />
              </i>
            ))}
          </div>
        </div>
      )}

      {/* Internet yo'q: setlar baribir telefonda saqlanadi */}
      <OfflineBanner className="wo-st" />

      {ex && table && (
        <motion.div
          key={idx}
          // o'zi o'tganda (mashq tugadi) — pastdan tepaga 420 ms; qo'lda ‹ › — yondan
          initial={autoNext.current ? { opacity: 0, y: 32 } : { opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={reduceMotion ? { duration: 0 } : autoNext.current ? { duration: 0.42, ease: [0.22, 1, 0.36, 1] } : { duration: 0.22 }}
          className="mt-16 stack gap-12"
        >
          <div className="wo-head">
            <div className="grow stack gap-6" style={{ minWidth: 0 }}>
              <div className="row between gap-8">
                <span className="eyebrow accent" style={{ minWidth: 0 }}>
                  {shownMuscles(ex).map((m) => MUSCLES[m].name).join(', ')}
                </span>
                <button className="icon-btn wo-more" onClick={() => setMenuOpen(true)} aria-label={`${ex.name}: texnika, almashtirish, tarix, eslatma, og‘riq`}>
                  <Icon name="more" size={22} />
                </button>
              </div>
              <h2 className="display wo-title">{ex.name}</h2>
              {fromLine}
            </div>
            <button className="stage wo-fig thumb-img" onClick={() => setTechOpen(true)} aria-label={`${ex.name}: texnika${allDoneHere ? ' (bajarildi)' : ''}`}>
              {rep ? (
                <RepThumb key={rep.poster} motion={rep} onFail={repFail} />
              ) : repOff ? (
                <NetNeeded />
              ) : ILLUSTRATIONS[ex.id] ? (
                <img src={ILLUSTRATIONS[ex.id]!.src} alt="" decoding="async" />
              ) : (
                <Figure spec={ex.anim} primary={ex.primary} secondary={ex.secondary} title={ex.name} hero={1} />
              )}
              {allDoneHere && (
                <motion.span className="wo-fig-done" aria-hidden="true" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: reduceMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}>
                  <Icon name="check" size={48} />
                </motion.span>
              )}
            </button>
          </div>
          {painBox}

          {presetBox}

          {noteBox}

          {sug && <TargetCard ex={ex} sug={sug} repMax={pe?.scheme === 'block' ? sug.reps : (pe?.repMax ?? sug.reps)} barKg={settings.barKg} />}

          {/* Setlar jadvali */}
          <div className="card flush" style={{ position: 'relative' }} data-sets="">
            <ActiveSetBg target={firstOpen >= 0 ? `${idx}-${firstOpen}` : null} />
            <div className="set-grid set-head">
              <span>SET</span>
              <span>O‘TGAN</span>
              <span>{ex.assisted ? 'YORDAM KG' : ex.loadType === 'bodyweight' && !sug?.kg ? '+KG' : 'KG'}</span>
              <span>{ex.timed ? 'SONIYA' : 'MARTA'}</span>
              <span />
            </div>
            {exLog.sets.map((s, j) => {
              const prev = sug?.last?.sets[j] ?? sug?.last?.sets[sug.last.sets.length - 1];
              return (
                <div key={j} data-scroll={`${idx}-${j}`} className={`set-grid set-row swipe-row ${s.done ? 'done' : ''} ${s.warmup ? 'warm' : ''} ${isNew(j) ? 'is-new' : ''}`} {...swipe.bind(j, { done: s.done, del: canDropSet(exLog.sets, j) })}>
                  <button
                    style={{ minWidth: 34, height: 40 }}
                    className={`pill-num set-type ${s.warmup ? 'w' : s.kind === 'drop' ? 'd' : s.kind === 'failure' ? 'f' : ''}`}
                    onClick={() => setTypeFor(j)}
                    aria-label={`${j + 1}-set turi: ${s.warmup ? 'isinish' : s.kind === 'drop' ? 'drop-set' : s.kind === 'failure' ? 'chegaragacha' : 'ishchi set'}`}
                  >
                    {s.warmup ? 'I' : s.kind === 'drop' ? 'D' : s.kind === 'failure' ? 'Ch' : j + 1 - exLog.sets.slice(0, j).filter((x) => x.warmup).length}
                  </button>
                  <span className="small faint num stack prev-cell" aria-label={prev ? `O‘tgan safar ${fmtKg(prev.kg ?? 0)}×${prev.reps}` : 'O‘tgan natija yo‘q'}>
                    <span>{prev ? `${fmtKg(prev.kg ?? 0)}×${prev.reps}` : '—'}</span>
                    {prSets.includes(`${idx}-${j}`) && s.done ? (
                      <span className="rir-badge" style={{ color: 'var(--record)' }}>
                        <Icon name="trophy" size={11} /> rekord
                      </span>
                    ) : (
                      s.done && s.rir !== undefined && <span className="rir-badge">zaxira {s.rir >= 4 ? '4+' : s.rir}</span>
                    )}
                  </span>
                  <NumCell decimal max={650} label={`${j + 1}-set vazn`} placeholder={extraBase(j)?.kg ? fmtKg(extraBase(j)!.kg) : sug?.kg ? fmtKg(sug.kg) : '0'} value={s.kg} zero={s.kgSet} onValue={(kg, typed) => st.updateSet(idx, j, { kg, kgSet: typed })} />
                  <NumCell max={ex.timed ? 3600 : 100} label={`${j + 1}-set takror`} placeholder={String(extraBase(j)?.reps || (sug?.reps ?? pe?.repMin ?? ''))} value={s.reps} onValue={(reps) => st.updateSet(idx, j, { reps })} />
                  <button className={`set-check ${s.done ? 'on' : ''}`} onClick={() => completeSet(j)} aria-label={s.done ? 'Bekor qilish' : 'Set bajarildi'} aria-pressed={s.done}>
                    <Icon name="check" size={18} />
                  </button>
                  <SwipeFill />
                  <SwipeDel />
                </div>
              );
            })}
            {swipeHint.show && firstOpen >= 0 && (
              <div style={{ padding: '12px 16px' }}>
                <SwipeHint />
              </div>
            )}
            <div className="row" style={{ borderTop: '1px solid var(--line)' }}>
              <button className="btn btn-ghost btn-sm grow" onClick={() => (fx('tap'), st.addSet(idx))}>
                <Icon name="plus" size={16} /> Set qo‘shish
              </button>
            </div>
          </div>

          {warnBox}

          {nextBox}
        </motion.div>
      )}

      {!table && (
        <>
          {cardioEx && cardioOn && (
            <CardioStep
              ex={cardioEx}
              state={cardio}
              now={now}
              onChange={setCardio}
              onFinish={(sec) => {
                fx('exercise');
                toggleBook(cardioKey, true);
                setCardio({ end: null, skip: undefined, sec });
              }}
              onTech={setCardioTech}
            />
          )}
          {cardioEx && !cardioOn && (
            <div className="wo5-done" data-sec="warm">
              {bookDone.includes(cardioKey) ? (
                <StepHead n={1} name={cardioEx.name} note={`${Math.max(1, Math.round((cardio.sec ?? holdSec(cardioEx)) / 60))} daqiqa`} state="ok" onOpen={() => (toggleBook(cardioKey, false), setCardio({ skip: false, end: null }))} openLabel={`${cardioEx.name}: bajarildi. Qayta ochish`} />
              ) : (
                <StepHead n={1} name={cardioEx.name} note="o‘tkazildi" state="off" onOpen={() => setCardio({ skip: false, end: null })} openLabel={`${cardioEx.name}: o‘tkazib yuborildi. Ochish`} />
              )}
            </div>
          )}
          {!cardioEx && book.warm.length > 0 && (
            <BookSection sec="warm" name="Isinish" foldText="Isinish bajarildi" prefix="w" items={book.warm} min={book.warmMin} done={bookDone} onOpen={(x, key) => setBookEx({ ex: x, key })} onToggle={tickBook} />
          )}

          <section className="wo4-sec" aria-label="Asosiy mashqlar">
            {cardioEx ? (
              <StepHead n={2} name="Asosiy mashqlar" note={cardioOn && !doneSets ? `${totalSets} set` : `${doneSets} / ${totalSets} set`} state={cardioOn ? 'off' : mainDone ? 'ok' : 'on'} />
            ) : (
              <h3 className="wo4-sec-h">
                <span>Asosiy</span>
                <span className="num">
                  {doneSets} / {totalSets} set
                </span>
              </h3>
            )}
            {active.log.exercises.map((e, i) =>
              i === idx && curCard && !cardioOn ? (
                curCard
              ) : (
                <ExRow key={i} log={e} ex={EXERCISE_MAP[e.exerciseId]} sug={sugs[i]} pe={active.plan[i]} rec={prSets.some((k) => k.startsWith(`${i}-`))} onOpen={() => (cardioOn && setCardio({ skip: true, end: null }), st.setActiveIndex(i))} />
              ),
            )}
          </section>

          <div data-sec="end">
            {book.cool.length > 0 && (
              <BookSection sec="cool" name="Cho‘zilish" foldText="Cho‘zilish bajarildi" prefix="c" items={book.cool} min={book.coolMin} done={bookDone} onOpen={(x, key) => setBookEx({ ex: x, key })} onToggle={tickBook} />
            )}
            {mainDone && (
              <button className="btn btn-primary btn-block wo4-end" onClick={() => setFinishOpen(true)}>
                <Icon name="trophy" size={18} /> Mashg‘ulotni yakunlash
              </button>
            )}
            <button className="wo4-add" onClick={() => setAddOpen(true)}>
              <Icon name="plus" size={20} /> Mashq qo‘shish
            </button>
          </div>
        </>
      )}

      {/* Rekord banneri */}
      <AnimatePresence>
        {pr && (
          <motion.div
            initial={{ y: -80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -80, opacity: 0 }}
            transition={{ type: 'spring', damping: 18 }}
            // sarlavha ("Tugatish") ostida; bosishlarni o'tkazib yuboradi — tagidagi tugmalar ishlayveradi
            style={{ position: 'fixed', top: table || !headH ? 'calc(var(--safe-t) + 72px)' : headH + 8, left: 16, right: 16, zIndex: 70, maxWidth: 528, margin: '0 auto', pointerEvents: 'none' }}
            className="notice gold pr-banner"
            role="status"
          >
            <Icon name="trophy" style={{ color: 'var(--record)' }} />
            <span>
              <b>Yangi rekord!</b> {pr}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dam olish: oddiy ko'rinishda — pastki panel (vaqt, +15 s, Tayyorman, keyingi set, «N-set qanday bo'ldi?»); ro'yxat ochiq qoladi */}
      <AnimatePresence>
        {remaining !== null && !table && (
          <motion.div
            key="rest"
            ref={restRef}
            className="wo4-dock"
            role="region"
            aria-label="Dam olish"
            initial={reduceMotion ? { opacity: 0 } : { y: '100%' }}
            animate={reduceMotion ? { opacity: 1 } : { y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { y: '100%', transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] } }}
            transition={reduceMotion ? { duration: 0.15 } : { type: 'tween', duration: 0.42, ease: [0.32, 0.72, 0, 1], delay: REST_WAIT }}
          >
            <RestDock key={lastDone ? `${lastDone.ex}-${lastDone.set}` : '-'} remaining={remaining} total={active.restTotal} at={lastDone} sugs={sugs} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hozirgina bajarilgan set: 5 soniya «Bekor qilish» (dam paneli ustida) */}
      <AnimatePresence>
        {table && undo && !snack && (
          <motion.button
            key="undo"
            className="undo-pill"
            style={{ bottom: `calc(var(--safe-b) + ${remaining !== null && restH ? restH + 24 : 24}px)` }}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: reduceMotion ? 0 : 0.16 }}
            onClick={undoSet}
          >
            Bekor qilish
          </motion.button>
        )}
      </AnimatePresence>

      {/* set o'chirildi: 8 soniya «Qaytarish» (dam paneli ustida) */}
      <AnimatePresence>
        {snack && (
          <motion.div
            key="snack"
            className="wo-snack"
            role="status"
            style={{ bottom: `calc(var(--safe-b) + ${remaining !== null && restH ? restH + 12 : 24}px)` }}
            initial={{ opacity: 0, y: reduceMotion ? 0 : 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduceMotion ? 0 : 24 }}
            transition={{ duration: reduceMotion ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <span>{snack.text}</span>
            {(snack.items.length > 0 || snack.revert) && (
              <button type="button" onClick={snack.revert ?? undoDrop}>
                <Icon name="undo" size={18} /> Qaytarish
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dam olish taymeri (jadval ko'rinishi) */}
      <AnimatePresence>
        {remaining !== null && table && (
          <motion.div initial={{ y: 200 }} animate={{ y: 0, transition: { type: 'spring', damping: 26, stiffness: 300, delay: reduceMotion ? 0 : REST_WAIT } }} exit={{ y: 220 }} transition={{ type: 'spring', damping: 26, stiffness: 300 }} className="rest-panel" ref={restRef}>
            {lastDone && <EffortAsk key={`${lastDone.ex}-${lastDone.set}`} at={lastDone} sugs={sugs} />}
            <PlateRing remaining={remaining} total={active.restTotal} size={112} />
            <div className="stack gap-8 grow">
              <span className="small muted">{remaining > 0 ? 'Keyingi setgacha dam oling' : 'Vaqt bo‘ldi — keyingi set!'}</span>
              <div className="row gap-6">
                {remaining > 0 && (
                  <button className="btn btn-secondary btn-sm" onClick={() => st.adjustRest(15)} aria-label="Damni 15 soniyaga uzaytirish">
                    +15 s
                  </button>
                )}
                <button className="btn btn-primary btn-sm grow" onClick={() => st.stopRest()}>
                  {remaining > 0 ? 'Tayyorman' : 'Davom etish'}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Sheet open={typeFor !== null} onClose={() => setTypeFor(null)} label="Set turi">
        {typeFor !== null && exLog?.sets[typeFor] && (
          <div className="stack gap-8">
            <h3 className="title">Set turi</h3>
            <p className="st-sub">
              {(() => {
                // jadvaldagi raqam (isinish setlari sanalmaydi) va ekrandagi vazn × takror
                const e = effOf(typeFor);
                const w = exLog.sets[typeFor].warmup;
                return `${w ? 'Isinish seti' : `${e.no}-set`}${e.kg > 0 && e.reps > 0 ? ` · ${fmtKg(e.kg)} kg × ${e.reps}` : ''} · punktir — ishchi vazn`;
              })()}
            </p>
            {(
              [
                ['work', 'Ishchi set', 'Rejadagi vazn bilan. Hajm va rekordlarga kiradi'],
                ['warmup', 'Isinish', 'Yengil set, asosiylardan oldin. Hisobga kirmaydi'],
                ['drop', 'Drop-set', 'Dam olmasdan vaznni kamaytirib davom etasiz'],
                ['failure', 'Chegaragacha', 'Yana bitta takror chiqmaguncha'],
              ] as const
            ).map(([k, t, d]) => {
              const cur = exLog.sets[typeFor];
              const on = k === 'warmup' ? !!cur.warmup : k === 'work' ? !cur.warmup && !cur.kind : !cur.warmup && cur.kind === k;
              return (
                <Choice
                  key={k}
                  on={on}
                  icon={<SetTypeGlyph k={k} />}
                  title={t}
                  desc={d}
                  onClick={() => {
                    st.updateSet(idx, typeFor, { warmup: k === 'warmup', kind: k === 'drop' || k === 'failure' ? k : undefined, ...(k === 'failure' ? { rir: 0 } : {}) });
                    setTypeFor(null);
                  }}
                />
              );
            })}
            {canDropSet(exLog.sets, typeFor) && (
              <button
                className="btn btn-ghost btn-block"
                style={{ color: 'var(--danger)' }}
                onClick={() => {
                  dropSet(typeFor);
                  setTypeFor(null);
                }}
              >
                <Icon name="trash" size={16} /> Setni o‘chirish
              </button>
            )}
          </div>
        )}
      </Sheet>

      <Sheet open={menuOpen} onClose={() => setMenuOpen(false)} label="Mashq amallari">
        {menuOpen && ex && (
          <div className="stack gap-8">
            <h3 className="title">{ex.name}</h3>
            {(
              [
                ['spark', 'Nima bo‘ldi?', 'Joyi band, vaqtim kam, og‘riq bor, juda og‘ir', () => setHelpOpen(true)],
                ['swap', 'Boshqa mashqqa almashtirish', 'Jihoz band yoki noqulay bo‘lsa', () => setSwapOpen(true)],
                ...(easeOk ? ([['stepDown', 'Yengilroq variant', 'Hozircha qila olmasangiz — osonroq usul', () => setEaseOpen(true)]] as const) : []),
                ['alert', 'Og‘riq bor', 'Vaznni kamaytirish, almashtirish yoki o‘tkazib yuborish', () => setPainOpen(true)],
                ['edit', exNotes[ex.id] ? 'Eslatmani o‘zgartirish' : 'Eslatma yozish', 'Masalan: o‘rindiq 4-teshik, keng ushlash', () => setNoteEdit(true)],
                ...(table ? ([['info', 'Texnika', 'Qanday bajariladi, ko‘p uchraydigan xatolar', () => setTechOpen(true)]] as const) : ([['target', 'Bugungi maqsad', 'Nima uchun shu vazn, isinish va grifga disklar', () => setTargetOpen(true)]] as const)),
                ['chart', 'O‘tgan natijalar', 'Avvalgi mashg‘ulotlardagi vazn va takrorlar', () => setHistoryOpen(true)],
                ...(!table && cur >= 0 ? ([['list', 'Set turi', 'Isinish, drop-set, chegaragacha yoki o‘chirish', () => setTypeFor(cur)]] as const) : []),
                ...(!table ? ([['plus', 'Set qo‘shish', 'Shu mashqqa yana bitta set', () => (fx('tap'), st.addSet(idx))]] as const) : []),
                ...(active.log.exercises.length > 1
                  ? ([
                      [
                        'trash',
                        'Mashqni olib tashlash',
                        exLog.sets.some((x) => x.done) ? 'Bajarilgan setlari ham o‘chadi · dastur o‘zgarmaydi' : 'Faqat bugungi mashg‘ulotdan · dastur o‘zgarmaydi',
                        async () => {
                          if (exLog.sets.some((x) => x.done) && !(await confirmDialog(`«${ex.name}» va uning bajarilgan setlari bugungi mashg‘ulotdan o‘chirilsinmi?`))) return;
                          st.removeActiveExercise(idx);
                        },
                      ],
                    ] as const)
                  : []),
                table
                  ? (['spark', 'Oddiy ko‘rinish', 'Ekranda bitta set — katta tugmalar bilan', () => st.setSettings({ woTable: false })] as const)
                  : (['grid', 'Jadval ko‘rinishi', 'Hamma setlar bitta jadvalda — tajribali foydalanuvchilar uchun', () => st.setSettings({ woTable: true })] as const),
              ] as const
            ).map(([icon, title, desc, run]) => (
              <button
                key={title}
                className="choice"
                onClick={() => {
                  setMenuOpen(false);
                  run();
                }}
              >
                <span className="pill-num" style={icon === 'alert' || icon === 'trash' ? { color: 'var(--red)' } : undefined}>
                  <Icon name={icon} size={16} />
                </span>
                <div className="grow">
                  <div className="ch-title">{title}</div>
                  <div className="ch-desc">{desc}</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </Sheet>

      <Sheet open={listOpen} onClose={() => setListOpen(false)} label="Bugungi mashqlar">
        {listOpen && (
          <div className="stack gap-8">
            {/* soat tepadagi panelda ko'rinib turadi — bu yerda «Yopish» tugmasi ostida qolardi */}
            <h3 className="title">Bugungi mashqlar</h3>
            <p className="pl-line" style={{ marginTop: 0 }}>
              <b className="num">
                {doneSets} / {totalSets}
              </b>
              set{left ? ` · ~${left} daqiqa qoldi` : ''}
            </p>
            <ol className="pl-list wo2-list">
              {active.log.exercises.map((e, i) => {
                const x = EXERCISE_MAP[e.exerciseId];
                const own = shownSets(e.sets);
                const d = own.filter((q) => q.done).length;
                const done = exFinished(e.sets);
                const now = i === idx;
                const kgNow = e.sets.find((q) => !q.done && q.kg > 0)?.kg ?? sugs[i]?.kg;
                return (
                  <li key={i}>
                    <button
                      className={`pl-row ${now ? 'cur' : ''} ${done && !now ? 'dim' : ''}`}
                      onClick={() => {
                        st.setActiveIndex(i);
                        setListOpen(false);
                      }}
                      aria-current={now ? 'step' : undefined}
                    >
                      {x ? <ExerciseThumb ex={x} size={44} /> : <span className="pill-num">{i + 1}</span>}
                      <span className="pl-row-t">
                        <b>{x?.name ?? e.exerciseId}</b>
                        <span className="num">
                          {d}/{own.length} set{kgNow && !done ? ` · ${fmtKg(kgNow).replace('.', ',')} kg` : ''}
                        </span>
                      </span>
                      {now ? (
                        <span className="wo2-now">HOZIR</span>
                      ) : done ? (
                        <span className="pl-ok" aria-label="bajarildi">
                          <Icon name="check" size={14} />
                        </span>
                      ) : (
                        <span className="pl-ring" aria-hidden="true" />
                      )}
                    </button>
                  </li>
                );
              })}
            </ol>
            <button
              className="btn btn-ghost btn-block"
              onClick={() => {
                setListOpen(false);
                setAddOpen(true);
              }}
            >
              <Icon name="plus" size={18} /> Mashq qo‘shish
            </button>
            <button
              className="btn btn-secondary btn-block"
              onClick={() => {
                setListOpen(false);
                setFinishOpen(true);
              }}
            >
              <Icon name="check" size={18} /> Mashg‘ulotni tugatish
            </button>
          </div>
        )}
      </Sheet>

      <Sheet open={historyOpen} onClose={() => setHistoryOpen(false)} label="Mashq tarixi">
        {historyOpen && ex && <HistorySheet ex={ex} />}
      </Sheet>

      <Sheet open={targetOpen} onClose={() => setTargetOpen(false)} label="Bugungi maqsad">
        {targetOpen && ex && sug && (
          <div className="stack gap-12">
            <h3 className="title">{ex.name}</h3>
            <TargetCard ex={ex} sug={sug} repMax={pe?.scheme === 'block' ? sug.reps : (pe?.repMax ?? sug.reps)} barKg={settings.barKg} />
            {lastWithEx && (
              <button
                className="btn btn-secondary btn-block"
                onClick={() => {
                  setTargetOpen(false);
                  setHistoryOpen(true);
                }}
              >
                <Icon name="chart" size={18} /> O‘tgan natijalar
              </button>
            )}
          </div>
        )}
      </Sheet>

      <Sheet open={techOpen} onClose={() => setTechOpen(false)} label="Texnika">
        {ex && (
          <TechniqueSheet
            ex={ex}
            extra={showPreSet && !preSetInCard && <PreSetCheck key={ex.id} ex={ex} injuries={profile.injuries} expanded onDone={() => setSafetySeen((x) => [...x, ex.id])} />}
          />
        )}
      </Sheet>

      {/* 1-qadam: tanlangan trenajyor texnikasi (taymer kartaning o'zida) */}
      <Sheet open={!!cardioTech} onClose={() => setCardioTech(null)} label={cardioTech?.name ?? 'Texnika'}>
        {cardioTech && <TechniqueSheet ex={cardioTech} />}
      </Sheet>

      {/* isinish / cho'zilish pozasi: taymer tugasa — belgilanadi */}
      <Sheet open={!!bookEx} onClose={() => setBookEx(null)} label={bookEx?.ex.name ?? 'Poza'}>
        {bookEx && (
          <TechniqueSheet
            ex={bookEx.ex}
            extra={
              <HoldTimer
                key={bookEx.key}
                seconds={holdSec(bookEx.ex)}
                label={bookEx.ex.perSide ? 'Yarmida tomonni almashtiring' : 'Ushlab turing'}
                onFinish={() => {
                  toggleBook(bookEx.key, true);
                  setBookEx(null);
                }}
                onStop={() => {}}
              />
            }
          />
        )}
      </Sheet>

      <Sheet open={helpOpen} onClose={() => setHelpOpen(false)} label="Nima bo‘ldi?">
        {helpOpen && ex && (
          <HelpSheet
            ex={ex}
            active={active}
            profile={profile}
            warmed={warmed}
            acts={{
              swap: (id) => (st.swapActive(idx, id), setHelpOpen(false)),
              swapList: () => (setHelpOpen(false), setSwapOpen(true)),
              next: openNext === null ? undefined : () => (st.setActiveIndex(openNext), setHelpOpen(false)),
              trim: (f) => (trimTo(f), setHelpOpen(false)),
              pain: () => (setHelpOpen(false), setPainOpen(true)),
              lighter: lighter.length
                ? {
                    text: `${fmtKg(lighter[0].from)} kg → ${fmtKg(lighter[0].kg)} kg, qolgan ${lighter.length} set`,
                    run: () => (reduceRemaining(0.9), setHelpOpen(false)),
                  }
                : undefined,
              ease: easeOk ? () => (setHelpOpen(false), setEaseOpen(true)) : undefined,
            }}
          />
        )}
      </Sheet>

      <Sheet open={painOpen} onClose={() => setPainOpen(false)} label="Og‘riq">
        {painOpen && ex && (
          <PainCheck
            ex={ex}
            onMark={() => st.markPain(ex.id)}
            onReduce={() => reduceRemaining()}
            onSwap={() => {
              setPainOpen(false);
              setSwapOpen(true);
            }}
            onSkip={() => {
              setPainOpen(false);
              if (isLast) setFinishOpen(true);
              else st.setActiveIndex(idx + 1);
            }}
          />
        )}
      </Sheet>

      <Sheet open={swapOpen} onClose={() => setSwapOpen(false)} label="Almashtirish">
        {ex && swapOpen && (
          <ExercisePicker
            title="Band yoki og‘riq bo‘lsa — almashtiring"
            equipment={profile.equipment}
            list={alternatives(ex.id, profile).filter((e) => hasEquipment(e, profile.equipment))}
            onPick={(id) => {
              st.swapActive(idx, id);
              setSwapOpen(false);
            }}
          />
        )}
      </Sheet>

      <Sheet open={easeOpen} onClose={() => setEaseOpen(false)} label="Yengilroq variant">
        {easeOpen && ex && pe && easeVars && (
          <EaseSheet
            ex={ex}
            pe={pe}
            setsLeft={Math.max(1, exLog.sets.filter((x) => !x.done).length)}
            variants={easeVars}
            profile={profile}
            program={program}
            onPick={(id, all) => {
              fx('tap');
              st.easeActive(idx, id, all);
              setEaseOpen(false);
            }}
            onMore={() => {
              setEaseOpen(false);
              setSwapOpen(true);
            }}
          />
        )}
      </Sheet>

      <Sheet open={addOpen} onClose={() => setAddOpen(false)} label="Mashq qo‘shish">
        {addOpen && (
          <ExercisePicker
            title="Mashq qo‘shish"
            search
            equipment={profile.equipment}
            list={EXERCISES}
            onPickMany={(ids) => {
              const first = st.active?.log.exercises.length ?? 0;
              ids.forEach(st.addActiveExercise);
              st.setActiveIndex(first);
              setAddOpen(false);
            }}
          />
        )}
      </Sheet>

      <Sheet open={finishOpen} onClose={() => setFinishOpen(false)} label="Yakunlash">
        {finishOpen && (
          <FinishSheet
            title={active.log.title}
            minutes={Math.max(1, Math.round(elapsed / 60))}
            prs={finishPRs}
            doneSets={doneSets}
            totalSets={totalSets}
            filledSets={filledSets}
            warmed={anySet}
            groups={finishGroups}
            exercises={finishExercises}
            canSaveDay={canSaveDay}
            initialPain={active.log.painEx}
            onDiscard={() => {
              leaving.current = true;
              fx('warn');
              st.discardWorkout();
              nav('/');
            }}
            onFinish={(fb, saveDay, withFilled) => {
              leaving.current = true;
              if (withFilled) st.markFilledDone();
              if (saveDay && dayEdits && active.log.dayId) st.applyWorkoutToDay(active.log.dayId, dayEdits);
              const log = st.finishWorkout(fb);
              if (log) fx('finish');
              setFinishOpen(false);
              nav(log ? `/summary/${log.id}` : '/', { replace: true, state: log ? { fresh: true } : undefined });
            }}
          />
        )}
      </Sheet>
    </div>
  );
}

/**
 * Set katagi: yozilgan matn (masalan "22." yoki "17,5") maydonda saqlanadi, to'g'ri son bo'lsa darhol yoziladi.
 * Tashqaridan qiymat o'zgarsa (o'tgan natijani ko'chirish, "Qo'llash") — o'sha ko'rsatiladi.
 */
/** zero — qiymat 0 bo'lsa ham ko'rsatiladi (qo'lda kiritilgan); onValue ning ikkinchi argumenti — maydon bo'sh emas */
function NumCell({ value, onValue, decimal, label, placeholder, zero, max = Infinity }: { value: number; onValue: (v: number, typed: boolean) => void; decimal?: boolean; label: string; placeholder: string; zero?: boolean; max?: number }) {
  const [draft, setDraft] = useState<string | null>(null);
  const parse = (raw: string) => {
    if (!raw.trim()) return 0;
    if (!decimal && !/^\s*\d+\s*$/.test(raw)) return NaN;
    const v = parseNum(raw);
    // manfiy va aql bovar qilmaydigan qiymat (8000 kg, 500 takror) — e'tiborsiz
    if (!Number.isFinite(v) || v < 0 || v > max) return NaN;
    return decimal ? Math.round(v * 100) / 100 : Math.round(v);
  };
  const shown = draft !== null && parse(draft) === value ? draft : value || zero ? (decimal ? fmtKg(value) : String(value)) : '';
  return (
    <input
      className="set-input"
      inputMode={decimal ? 'decimal' : 'numeric'}
      aria-label={label}
      placeholder={placeholder}
      value={shown}
      onChange={(e) => {
        const raw = e.target.value;
        const v = parse(raw);
        if (!Number.isFinite(v)) return; // harf va h.k. — e'tiborsiz
        setDraft(raw);
        const typed = raw.trim() !== '';
        if (v !== value || typed !== !!zero) onValue(v, typed);
      }}
      onBlur={() => setDraft(null)}
      onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
    />
  );
}

/**
 * «Bitta yondashuv» ko'rinishi: katta − / + va o'rtada yoziladigan son.
 * value null — noma'lum (bo'sh katak, placeholder). Bosilganda matn belgilanadi — darhol yangi son yoziladi.
 */
function BigStepper({
  value,
  onValue,
  step,
  unit,
  note,
  label,
  decimal,
  placeholder,
  min = 0,
  max = Infinity,
  start,
}: {
  value: number | null;
  onValue: (v: number) => void;
  step: number;
  unit: string;
  /** birlik ostidagi izoh: «bitta gantel», «yordam» */
  note?: string;
  label: string;
  decimal?: boolean;
  placeholder?: string;
  min?: number;
  max?: number;
  /** son noma'lum bo'lsa «+» shu qiymatdan boshlaydi (masalan, grif vazni) */
  start?: number;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  /** bosib fokuslanganda: keyingi mouseup/touchend kursorni qo'yib, belgilashni bekor qilmasin */
  const justFocused = useRef(false);
  // kasr vergul bilan (42,5) — yozishda nuqta ham qabul qilinadi
  const fmt = (v: number) => (decimal ? fmtKg(v).replace('.', ',') : String(v));
  const shown = draft ?? (value === null ? '' : fmt(value));
  const cur = value ?? 0;
  const parse = (raw: string) => {
    if (!decimal && !/^\s*\d+\s*$/.test(raw)) return NaN;
    const v = parseNum(raw);
    if (!Number.isFinite(v) || v < 0 || v > max) return NaN;
    return decimal ? Math.round(v * 100) / 100 : Math.round(v);
  };
  const bump = (d: number) => {
    fx('tap');
    setDraft(null);
    onValue(Math.min(max, Math.max(min, Math.round((cur + d) * 100) / 100)));
  };
  return (
    <div className="wo-stepper">
      <button className="wo-stepper-btn" onClick={() => bump(-step)} disabled={value === null || cur - step < min} aria-label={`${label}: ${fmt(step)} kamaytirish`}>
        <Icon name="minus" size={22} />
      </button>
      <label className="wo-stepper-v">
        <input
          inputMode={decimal ? 'decimal' : 'numeric'}
          aria-label={label}
          value={shown}
          placeholder={placeholder}
          // uzun son (102.5) katakdan chiqib ketmasin
          style={shown.length >= 5 ? { fontSize: 'var(--fs-md)' } : shown.length === 4 ? { fontSize: 'var(--fs-lg)' } : undefined}
          onFocus={(e) => {
            setDraft(shown);
            justFocused.current = true;
            const t = e.currentTarget;
            requestAnimationFrame(() => t.select());
          }}
          onMouseUp={(e) => {
            if (!justFocused.current) return;
            justFocused.current = false;
            e.preventDefault();
            e.currentTarget.select();
          }}
          onChange={(e) => {
            const raw = e.target.value;
            if (!raw.trim()) return setDraft(raw); // tozalab yangisini yozish — eski son qaytib kelmasin
            const v = parse(raw);
            if (!Number.isFinite(v)) return;
            setDraft(raw);
            onValue(v);
          }}
          onBlur={() => setDraft(null)}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        />
        <span>{unit}</span>
        {note && <small>{note}</small>}
      </label>
      <button className="wo-stepper-btn" onClick={() => (value === null ? onValue(start ?? step) : bump(step))} disabled={cur + step > max} aria-label={`${label}: ${fmt(step)} qo‘shish`}>
        <Icon name="plus" size={22} />
      </button>
    </div>
  );
}

function TargetCard({ ex, sug, repMax, barKg }: { ex: Exercise; sug: Suggestion; repMax: number; barKg: number }) {
  const [plates, setPlates] = useState(false);
  const icon = sug.kind === 'up' ? 'up' : sug.kind === 'down' || sug.kind === 'deload' || sug.kind === 'easy' ? 'down' : sug.kind === 'first' ? 'spark' : 'target';
  const color = sug.kind === 'up' ? 'var(--accent)' : sug.kind === 'down' || sug.kind === 'easy' || sug.kind === 'deload' ? 'var(--yellow)' : 'var(--accent)';
  const pp = sug.kg && ex.loadType === 'barbell' ? platesPerSide(sug.kg, ex.id.includes('curl') || ex.id.includes('skull') ? 10 : barKg) : null;
  return (
    <div className="card glow stack gap-10 target-card">
      <div className="row between">
        <span className="eyebrow accent">Bugungi maqsad</span>
        <span className="tag num" title="Zaxira — set oxirida yana nechta takror qila olishingiz kerak (RIR)">
          {sug.sets} set · zaxira {String(sug.rir).replace('.', ',')}
        </span>
      </div>
      <div className="row gap-8" style={{ alignItems: 'baseline' }}>
        {sug.kg ? (
          <span className="score">
            {fmtKg(sug.kg)}
            <small>kg</small>
          </span>
        ) : (
          // vazn hali noma’lum (birinchi marta): katta «—» oq chiziqqa o‘xshab qolardi — aniq ko‘rsatma
          <span className="score" style={{ fontSize: '1.6em' }}>
            {ex.loadType === 'bodyweight' ? 'O‘z vazni' : 'Yengil vazn'}
          </span>
        )}
        <span className="title muted num">
          × {sug.reps}
          {repMax > sug.reps ? `–${repMax}` : ''} {ex.timed ? 's' : ''}
        </span>
        {sug.estimated && <span className="tag">taxminiy</span>}
      </div>
      <div className="row gap-8 small" style={{ alignItems: 'flex-start' }}>
        <Icon name={icon} size={16} style={{ color, flex: 'none', marginTop: 2 }} />
        <span className="muted">{sug.reason}</span>
      </div>
      {sug.warmups.length > 0 && (
        <div className="small" style={{ color: 'var(--text-2)' }}>
          <b style={{ color: 'var(--text)' }}>Isinish:</b> {sug.warmups.map((w) => `${fmtKg(w.kg ?? 0)}×${w.reps}`).join(' → ')}
        </div>
      )}
      {pp && (
        <>
          <button className="small strong row gap-6" style={{ color: 'var(--accent)' }} onClick={() => setPlates((v) => !v)}>
            <Icon name="plate" size={16} /> {plates ? 'Disklarni yashirish' : 'Qaysi disklar taqiladi?'}
          </button>
          {plates && (
            <div className="stack gap-4">
              <PlateStack plates={pp.plates} />
              <span className="tiny muted">
                Har tomonga: {pp.plates.length ? pp.plates.map(fmtKg).join(' + ') : 'disk yo‘q'} kg · grif {ex.id.includes('curl') || ex.id.includes('skull') ? 10 : barKg} kg
              </span>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function TechniqueSheet({ ex: ex0, extra }: { ex: Exercise; extra?: React.ReactNode }) {
  // to'liq matn katalogdan; nom berilganidek (trenajyordagi isinish — «Kardio trenajyorda»)
  const full = useFullExercise(ex0)[0];
  const ex = full ? { ...full, name: ex0.name } : ex0;
  const ill = ILLUSTRATIONS[ex.id];
  const [rep, repFail, repOff] = useRepMotion(ex.id);
  return (
    <div className="stack gap-12">
      <h3 className="title">{ex.name}</h3>
      {rep ? (
        <div className="stage" style={{ aspectRatio: '1 / 1' }}>
          <RepThumb key={rep.poster} motion={rep} onFail={repFail} />
        </div>
      ) : repOff ? (
        <div className="stage" style={{ aspectRatio: '1 / 1' }}>
          <NetNeeded />
        </div>
      ) : ill?.pair ? (
        <ExerciseMotion ex={ex} ill={ill} compact />
      ) : ill ? (
        <ExerciseIllustration ex={ex} ill={ill} layer="form" />
      ) : (
        <div className="stage" style={{ aspectRatio: '1 / 0.8' }}>
          <Figure spec={ex.anim} primary={ex.primary} secondary={ex.secondary} hero={1 / 0.8} />
        </div>
      )}
      {extra}
      <ol className="steps">
        {ex.steps.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ol>
      {safetyFor(ex.id)?.bail && (
        <div className="notice info small">
          <Icon name="shield" size={18} />
          <span>
            <b>Ko‘tara olmasangiz:</b> {safetyFor(ex.id)!.bail}
          </span>
        </div>
      )}
      <div className="stack gap-6">
        {ex.mistakes.slice(0, 2).map((m) => (
          <div key={m.title} className="notice warn small">
            <Icon name="alert" size={18} />
            <span>
              <b>{m.title}.</b> {m.fix}
            </span>
          </div>
        ))}
      </div>
      <Link to={`/exercise/${ex.id}`} className="btn btn-secondary btn-block">
        To‘liq sahifa
      </Link>
    </div>
  );
}

function FinishSheet({
  title,
  minutes,
  prs,
  doneSets,
  totalSets,
  filledSets,
  warmed,
  groups,
  exercises,
  canSaveDay,
  initialPain,
  onFinish,
  onDiscard,
}: {
  title: string;
  minutes: number;
  /** shu mashg'ulotdagi rekordlar */
  prs: { name: string; text: string }[];
  doneSets: number;
  totalSets: number;
  /** vazn/takror yozilgan, lekin ✓ bosilmagan setlar */
  filledSets: number;
  /** bitta bo'lsa ham set (isinish ham) belgilangan */
  warmed: boolean;
  groups: MuscleGroup[];
  exercises: { id: string; name: string }[];
  canSaveDay: boolean;
  initialPain?: string[];
  onFinish: (fb: FinishFeedback, saveDay: boolean, withFilled: boolean) => void;
  onDiscard: () => void;
}) {
  const t = useToday();
  // ✓ bosishni unutgan setlar — odatda bajarilgan: saqlash oldindan yoqilgan
  const [withFilled, setWithFilled] = useState(true);
  const [fb, setFb] = useState<Partial<Record<MuscleGroup, Partial<MuscleFeedback>>>>({});
  const [pain, setPain] = useState<string[]>(initialPain ?? []);
  const [painAsk, setPainAsk] = useState<boolean | null>(initialPain?.length ? true : null);
  // «Ha» bosildi, lekin mashq tanlanmadi — saqlashda so'raymiz (aks holda og'riq jim yo'qolib ketardi)
  const [painMiss, setPainMiss] = useState(false);
  const painBox = useRef<HTMLDivElement>(null);
  const answerPain = (yes: boolean) => {
    setPainAsk(yes);
    setPainMiss(false);
    // bitta mashq bo'lsa tanlash shart emas — o'zi belgilanadi
    if (yes && exercises.length === 1) setPain([exercises[0].id]);
  };
  const [saveDay, setSaveDay] = useState(true);
  // saqlamasdan chiqish — ikki bosqichda (bitta tasodifiy bosish butun mashg'ulotni o'chirmasin)
  const [discardAsk, setDiscardAsk] = useState(false);
  const [fbOpen, setFbOpen] = useState(false);
  const set = (g: MuscleGroup, k: keyof MuscleFeedback, v: number) => setFb((x) => ({ ...x, [g]: { ...x[g], [k]: v } }));
  // hooklar — har qanday «return»dan oldin: oyna ochiq turganda sinxron set sonini 0 ga o'zgartirsa, React yiqilmasin
  // hozir yakunlanayotgan kun hali tarixda yo'q — uni ham «bajarilgan» deb hisoblaymiz (aks holda keyingisi o'zi bo'lib chiqardi)
  const activeDayId = useStore((s) => s.active?.log.dayId);
  const next = useMemo(() => nextPlanned(t.days, t.today, new Set([...t.doneDayIds, ...(activeDayId ? [activeDayId] : [])]), t.baseDays), [t, activeDayId]);
  if (doneSets === 0 && !warmed && filledSets > 0)
    return (
      <div className="stack gap-12">
        <h3 className="title">Setlar belgilanmagan</h3>
        <p className="muted">
          {filledSets} ta setga vazn va takror yozilgan, lekin <Icon name="check" size={15} className="ico-inline" /> bosilmagan. Ularni bajarilgan deb saqlaymizmi?
        </p>
        <button className="btn btn-success btn-block" onClick={() => onFinish({ muscles: {}, pain }, false, true)}>
          <Icon name="check" size={18} /> {filledSets} ta setni saqlash
        </button>
        {/* yozilgan setlar bor — bitta tasodifiy bosish ularni o'chirib yubormasin */}
        {discardAsk ? (
          <div className="row gap-8">
            <button className="btn btn-secondary grow" onClick={() => setDiscardAsk(false)}>
              Qaytish
            </button>
            <button className="btn btn-danger grow" onClick={onDiscard}>
              Ha, o‘chirish
            </button>
          </div>
        ) : (
          <button className="btn btn-ghost btn-block" onClick={() => setDiscardAsk(true)}>
            Saqlamasdan chiqish
          </button>
        )}
      </div>
    );
  if (doneSets === 0 && !warmed)
    return (
      <div className="stack gap-12">
        <h3 className="title">Hech qanday set belgilanmagan</h3>
        <p className="muted">
          Mashg‘ulotni saqlash uchun kamida bitta setni <Icon name="check" size={15} className="ico-inline" /> bilan belgilang. Yoki mashg‘ulotni bekor qiling.
        </p>
        <button className="btn btn-danger btn-block" onClick={onDiscard}>
          Mashg‘ulotni bekor qilish
        </button>
      </div>
    );
  const complete = Object.fromEntries(Object.entries(fb).filter(([, f]) => f?.pump && f.work && f.recovery)) as FinishFeedback['muscles'];
  const answered = Object.keys(complete).length;
  const rows: { k: keyof MuscleFeedback; q: string; o: readonly string[] }[] = [
    { k: 'pump', q: 'To‘lish (pump)', o: FB_TEXT.pump },
    { k: 'work', q: 'Yuklama', o: FB_TEXT.work },
    { k: 'recovery', q: 'O‘tgan safardan keyin', o: FB_TEXT.recovery },
  ];
  const saved = doneSets + (withFilled ? filledSets : 0);
  const save = (
    <button
      className="btn btn-primary btn-xl btn-block"
      onClick={() => {
        if (painAsk && !pain.length && exercises.length) {
          setPainMiss(true);
          painBox.current?.scrollIntoView({ block: 'center' });
          return;
        }
        onFinish({ muscles: complete, pain: painAsk ? pain : [] }, canSaveDay && saveDay, filledSets > 0 && withFilled);
      }}
    >
      <Icon name="check" size={20} /> Saqlash
    </button>
  );
  return (
    <div className="stack gap-12">
      <div className="wo2-fin">
        <span aria-hidden="true">
          <Icon name="trophy" size={30} />
        </span>
        <h3>Barakalla!</h3>
        <p className="num">
          {title} · {minutes} daqiqa · {saved} set
        </p>
        {saved < totalSets && <p className="tiny faint num">{totalSets - saved} ta bo‘sh set saqlanmaydi</p>}
      </div>
      {prs.length > 0 && (
        <div className="wo2-pr">
          <span className="wo2-pr-k">
            <Icon name="trophy" size={14} /> {prs.length} ta yangi rekord
          </span>
          {prs.map((r) => (
            <div key={r.name}>
              {r.name}
              <span className="num">{r.text}</span>
            </div>
          ))}
        </div>
      )}
      {next && (
        <p className="wo2-nextday">
          Keyingi mashg‘ulot:{' '}
          <b>
            {next.weekday <= t.today ? 'keyingi ' : ''}
            {DAYS[next.weekday].toLowerCase()} — {next.title}
          </b>
        </p>
      )}
      {filledSets > 0 && (
        <label className="row between gap-12">
          <span className="small">
            <b>Yozilgan {filledSets} ta setni ham saqlash</b>
            <span className="muted" style={{ display: 'block' }}>
              Vazn va takror yozilgan, lekin <Icon name="check" size={14} className="ico-inline" /> bosilmagan
            </span>
          </span>
          <Toggle on={withFilled} onChange={setWithFilled} label="Yozilgan setlarni saqlash" />
        </label>
      )}
      {canSaveDay && (
        <label className="row between gap-12">
          <span className="small">
            <b>O‘zgarishlarni dasturga saqlash</b>
            <span className="muted" style={{ display: 'block' }}>
              Bugun almashtirilgan va qo‘shilgan mashqlar keyingi safar ham bo‘ladi
            </span>
          </span>
          <Toggle on={saveDay} onChange={setSaveDay} label="Dasturga saqlash" />
        </label>
      )}
      <div className="stack gap-8" ref={painBox}>
        <span className="wo2-q">Biror joy og‘ridimi?</span>
        <div className="wo2-yn" role="radiogroup" aria-label="Biror joy og‘ridimi?">
          <button role="radio" aria-checked={painAsk === false} className={painAsk === false ? 'on' : ''} onClick={() => answerPain(false)}>
            Yo‘q
          </button>
          <button role="radio" aria-checked={painAsk === true} className={painAsk === true ? 'on warn' : ''} onClick={() => answerPain(true)}>
            Ha
          </button>
        </div>
        {painAsk && (
          <>
            <span className="small muted" style={{ textAlign: 'center' }}>
              Qaysi mashqda? Keyingi safar ogohlantirish va muqobil taklif chiqadi.
            </span>
            {painMiss && !pain.length && (
              <p className="pain-miss" role="alert">
                Og‘rigan mashqni belgilang. Og‘rimagan bo‘lsa, «Yo‘q»ni bosing.
              </p>
            )}
            <div className="pain-ex">
              {exercises.map((e) => {
                const on = pain.includes(e.id);
                return (
                  <button key={e.id} className={on ? 'on' : ''} onClick={() => setPain((p) => (on ? p.filter((x) => x !== e.id) : [...p, e.id]))} aria-pressed={on}>
                    {on && <Icon name="check" size={16} />}
                    {e.name}
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
      {groups.length > 0 && (
        <div className="card tight stack gap-8">
          <button className="row between gap-8" style={{ width: '100%', textAlign: 'left', minHeight: 40 }} onClick={() => setFbOpen((v) => !v)} aria-expanded={fbOpen}>
            <span className="small">
              <b>Mushaklar bo‘yicha fikr (ixtiyoriy)</b>
              <span className="muted" style={{ display: 'block' }}>
                {answered ? `${answered} ta mushak baholandi` : 'Keyingi haftadagi setlar soni shunga qarab moslashadi'}
              </span>
            </span>
            <Icon name={fbOpen ? 'up' : 'down'} size={18} />
          </button>
          {fbOpen && (
            <>
              <Note label="Bu savollar nima uchun">
                Har bir mushak uchun 3 ta qisqa javob — keyingi haftada shu mushakka setlar soni alohida moslashadi (RP metodikasi). Javob bermasangiz ham bo‘ladi.
              </Note>
              {groups.map((g) => (
                <div key={g} className="stack gap-8" style={{ paddingTop: 8, borderTop: '1px solid var(--line)' }}>
                  <span className="strong">{GROUPS[g].name}</span>
                  {rows.map((r) => (
                    <div key={r.k} className="stack gap-4">
                      <span className="tiny muted">{r.q}</span>
                      <div className="row gap-4">
                        {r.o.map((o, i) => (
                          <button
                            key={o}
                            className={`chip sm fb-chip ${fb[g]?.[r.k] === i + 1 ? 'on' : ''}`}
                            style={{ flex: '1 1 0', minWidth: 0, whiteSpace: 'normal', height: 'auto', minHeight: 36, lineHeight: 1.15, textAlign: 'center', padding: '4px 4px' }}
                            onClick={() => set(g, r.k, i + 1)}
                            aria-pressed={fb[g]?.[r.k] === i + 1}
                          >
                            {o}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </>
          )}
        </div>
      )}
      {/* Saqlash har doim ko'rinadi: savollar uzun bo'lsa ham pastda yopishib turadi */}
      <div
        style={{
          position: 'sticky',
          bottom: 0,
          zIndex: 2,
          margin: '0 -4px',
          padding: '10px 4px calc(var(--safe-b, 0px) + 6px)',
          background: 'linear-gradient(to bottom, transparent, var(--bg-2) 14px)',
        }}
      >
        {save}
      </div>
      {discardAsk ? (
        <div className="stack gap-8 mt-8">
          <p className="small muted" style={{ textAlign: 'center' }}>
            {doneSets ? `Bajarilgan ${doneSets} ta set saqlanmaydi.` : 'Mashg‘ulot saqlanmaydi.'} Ishonchingiz komilmi?
          </p>
          <div className="row gap-8">
            <button className="btn btn-secondary grow" onClick={() => setDiscardAsk(false)}>
              Qaytish
            </button>
            <button className="btn btn-danger grow" onClick={onDiscard}>
              Ha, o‘chirish
            </button>
          </div>
        </div>
      ) : (
        <button className="btn btn-ghost btn-block" onClick={() => setDiscardAsk(true)}>
          Saqlamasdan chiqish
        </button>
      )}
    </div>
  );
}

/** Setlar nuqtalari: bajarilgan — to'la, hozirgisi — halqa */
function Dots({ sets, cur = -1 }: { sets: SetLog[]; cur?: number }) {
  return (
    <span className="wo4-dots" aria-hidden="true">
      {sets.map((s, j) => (
        <i key={j} className={s.done ? 'd' : j === cur ? 'c' : ''} />
      ))}
    </span>
  );
}

/** Yig'ilgan mashq qatori: rasm, nom, «3 set · 45 kg × 10» (bajarilgani: «3/3 set · 80 × 10, 80 × 9»), setlar nuqtalari; bosilsa — ochiladi */
function ExRow({ log, ex, sug, pe, rec, onOpen }: { log: ExerciseLog; ex?: Exercise; sug?: Suggestion; pe?: PlannedExercise; rec: boolean; onOpen: () => void }) {
  const own = shownSets(log.sets);
  const n = own.length;
  const d = own.filter((s) => s.done).length;
  const done = exFinished(log.sets);
  const name = ex?.name ?? log.exerciseId;
  let sub: string;
  if (done) {
    const got = log.sets.filter((s) => !s.warmup).map((s) => (s.kg > 0 ? `${fmtKg(s.kg)} × ${s.reps}` : fmtDose(ex, s.reps)));
    sub = [`${d}/${n} set`, got.join(', ')].filter(Boolean).join(' · ');
  } else {
    const open = log.sets.find((s) => !s.done && !s.warmup) ?? log.sets.find((s) => !s.done);
    const kgless = !!ex && (ex.loadType === 'bodyweight' || ex.loadType === 'band') && !ex.assisted;
    const kg = open?.kg || (kgless ? 0 : sug?.kg || 0);
    const reps = open?.reps || sug?.reps || pe?.repMin || 0;
    // yugurish, velosiped — bitta uzluksiz set: «1 set» yozilmaydi
    const setsTxt = d > 0 ? `${d}/${n} set` : inMinutes(ex) && n === 1 ? '' : `${n} set`;
    sub = [setsTxt, reps ? (kg > 0 ? `${fmtKg(kg)} kg × ${reps}` : fmtDose(ex, reps)) : ''].filter(Boolean).join(' · ');
  }
  return (
    <button className={`wo4-row wo4-go ${done ? 'done' : ''}`} onClick={onOpen} aria-label={`${name}: ${sub}${done ? ', bajarildi' : ''}${rec ? ', rekord' : ''}`}>
      {ex ? <ExerciseThumb ex={ex} size={52} /> : <span className="wo4-ph" />}
      <span className="wo4-tx">
        <b>{name}</b>
        <span className="sub num">
          {rec && <Icon name="trophy" size={14} className="wo4-rec" />}
          {sub}
        </span>
        <Dots sets={own} />
      </span>
      {done ? (
        <span className="wo4-ok">
          <Icon name="check" size={16} />
        </span>
      ) : (
        <Icon name="right" size={20} className="wo4-chev" />
      )}
    </button>
  );
}

/** Isinish yoki cho'zilish: pozalar (bosilsa — taymer va texnika, o'ngda — belgi); hammasi bajarilsa — bitta yig'ilgan qator */
function BookSection({
  sec,
  name,
  foldText,
  prefix,
  items,
  min,
  done,
  onOpen,
  onToggle,
}: {
  sec: string;
  name: string;
  foldText: string;
  prefix: 'w' | 'c';
  items: Exercise[];
  min: number;
  done: string[];
  onOpen: (ex: Exercise, key: string) => void;
  onToggle: (key: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const left = items.filter((x) => !done.includes(`${prefix}:${x.id}`)).length;
  const names = items.map((x) => x.name).join(', ');
  return (
    <section className="wo4-sec" data-sec={sec} aria-label={name}>
      <h3 className={`wo4-sec-h ${left ? '' : 'ok'}`}>
        <span>{name}</span>
        <span className="num">
          {!left && <Icon name="check" size={16} />}
          {items.length - left} / {items.length}
        </span>
      </h3>
      {!left && !open ? (
        <button className="wo4-fold" onClick={() => setOpen(true)} aria-expanded={false} aria-label={`${foldText}: ${names}. Ochish`}>
          <span className="wo4-stack" aria-hidden="true">
            {items.map((x) => (
              <ExerciseThumb key={x.id} ex={x} size={36} />
            ))}
          </span>
          <span className="wo4-tx">
            <b>{foldText}</b>
            <span className="sub">
              {names} · {min} daqiqa
            </span>
          </span>
          <Icon name="down" size={20} />
        </button>
      ) : (
        items.map((x) => {
          const key = `${prefix}:${x.id}`;
          const d = done.includes(key);
          return (
            <div key={x.id} className={`wo4-row ${d ? 'done' : ''}`}>
              <button className="wo4-go" onClick={() => onOpen(x, key)} aria-label={`${x.name}, ${bookSub(x)}: taymer va qanday bajariladi`}>
                <BookThumb ex={x} size={52} />
                <span className="wo4-tx">
                  <b>{x.name}</b>
                  <span className="sub num wrap">{bookSub(x)}</span>
                </span>
              </button>
              <button className={`wo4-tick ${d ? 'on' : ''}`} onClick={() => onToggle(key)} aria-pressed={d} aria-label={d ? `${x.name}: belgini olib tashlash` : `${x.name} bajarildi`}>
                <Icon name="check" size={20} />
              </button>
            </div>
          );
        })
      )}
    </section>
  );
}

/** Dam olish (pastki panel): qolgan vaqt, +15 s, «Tayyorman», keyingi set va «N-set qanday bo'ldi?» → qolgan setlar vazni darhol moslanadi */
/** Isinish setining maqsadi (j — setlar ichidagi o'rni). Rejada yo'q ortiqcha isinish seti — ish vaznining yarmi
 *  (ish vazni bilan isinish yozilib, soxta rekord bermasin) */
function warmAim(sets: SetLog[], j: number, ex: Exercise | undefined, sug: Suggestion | undefined, equipment: EquipmentId[] | undefined, barKg: number): { kg: number; reps?: number } {
  const aim = sug?.warmups[sets.slice(0, j).filter((x) => x.warmup).length];
  return { kg: aim?.kg ?? (ex && sug?.kg ? roundLoad(loadExercise(ex, equipment), sug.kg * 0.5, barKg) : 0), reps: aim?.reps };
}

function RestDock({ remaining, total, at, sugs }: { remaining: number; total: number; at: { ex: number; set: number } | null; sugs: Suggestion[] }) {
  const active = useStore((s) => s.active)!;
  const updateSet = useStore((s) => s.updateSet);
  const stopRest = useStore((s) => s.stopRest);
  const adjustRest = useStore((s) => s.adjustRest);
  const barKg = useStore((s) => s.settings.barKg);
  const equipment = useStore((s) => s.profile?.equipment);
  const exLog = at ? active.log.exercises[at.ex] : undefined;
  const done = at && exLog ? exLog.sets[at.set] : undefined;
  const ex = exLog ? EXERCISE_MAP[exLog.exerciseId] : undefined;
  const sug = at ? sugs[at.ex] : undefined;
  const pe = at ? active.plan[at.ex] : undefined;
  const target = effortTarget(sug?.rir ?? pe?.rir ?? 2);
  const rest = exLog && at ? exLog.sets.map((x, k) => ({ x, k })).filter(({ x, k }) => k !== at.set && !x.done && (!x.warmup || !!done?.warmup)) : [];
  const nxt = rest.find((r) => r.k > (at?.set ?? 0)) ?? rest[0];
  const kgless = !!ex && (ex.loadType === 'bodyweight' || ex.loadType === 'band') && !ex.assisted;
  // yordamchi trenajyor (kg — yordam: ko'p = yengil) va vaqtli mashq (takror — soniya) uchun vazn formulasi teskari/ma'nosiz
  const fixedKg = kgless || !!ex?.assisted || !!ex?.timed;
  // javob berilgunga qadar qolgan setlar vazni (javob almashtirilsa — shu asosdan qayta hisoblanadi)
  const [orig] = useState(() => new Map(rest.map(({ x, k }) => [k, x.kg])));
  // keyingi set isinish bo'lsa — uning o'z maqsadi; ishchi set bo'lsa — yozilgani, hozirgi ishchi setniki yoki tavsiya (isinish vazni emas)
  const aim = nxt?.x.warmup && exLog ? warmAim(exLog.sets, nxt.k, ex, sug, equipment, barKg) : null;
  const nextKg = !nxt ? 0 : nxt.x.kg || (aim ? aim.kg : (!done?.warmup && done?.kg) || sug?.kg || 0);
  const [base] = useState(nextKg);
  const ask = !!done?.done && !done.warmup && !!ex;
  const choice: Effort | null = ask && done.rir !== undefined ? effortOf(done.rir, target) : null;
  const nextReps = nxt ? nxt.x.reps || aim?.reps || sug?.reps || pe?.repMin || 0 : 0;
  const pick = (e: Effort) => {
    if (!at || !done || !ex) return;
    const rir = effortRir(e, target);
    updateSet(at.ex, at.set, { rir });
    if (fixedKg || !nxt || !(base > 0)) return;
    const kg = nextSetKg(ex, done, rir, base, nextReps, target, barKg);
    rest.forEach(({ k }) => updateSet(at.ex, k, { kg: kg === base ? (orig.get(k) ?? 0) || base : kg }));
  };
  const k = (x: number) => fmtKg(x).replace('.', ',');
  const diff = nextKg - base;
  const upd = !choice
    ? null
    : fixedKg || !nxt
      ? choice === 'easy'
        ? 'Yozib qo‘yildi — keyingi safar yuk oshadi'
        : 'Yozib qo‘yildi'
      : diff > 0
        ? `Oson bo‘ldi — ${k(diff)} kg qo‘shildi`
        : diff < 0
          ? `Qiyin bo‘ldi — ${k(-diff)} kg kamaytirildi`
          : choice === 'good'
            ? 'Reja bo‘yicha — vazn o‘zgarmaydi'
            : 'Yozib qo‘yildi — vazn shu qoladi';
  // yuk o'zgargan bo'lsa — yo'nalish belgisi (matndagi ↑/↓ o'rniga ikonka)
  const updDir = choice && !fixedKg && nxt && diff !== 0 ? (diff > 0 ? 'up' : 'down') : null;
  // mashq tugadi — keyingisi: keyingi bajarilmagan mashq (ro'yxat o'zi shunga o'tadi)
  const exs = active.log.exercises;
  const openEx = (i: number) => exOpen(exs[i].sets);
  const nextI = at && !nxt ? ([...exs.keys()].find((i) => i > at.ex && openEx(i)) ?? [...exs.keys()].find((i) => i !== at.ex && openEx(i))) : undefined;
  const nextEx = nextI !== undefined ? EXERCISE_MAP[exs[nextI].exerciseId] : undefined;
  const no = (j: number) => (exLog ? j + 1 - exLog.sets.slice(0, j).filter((x) => x.warmup).length : j + 1);
  const left = Math.max(0, Math.ceil(remaining));
  const pct = total > 0 ? Math.min(100, Math.max(0, (1 - remaining / total) * 100)) : 100;
  return (
    <>
      <div className="wo4-rest">
        <div className="wo4-rest-t" role="timer" aria-live="off" aria-label={remaining > 0 ? `Dam olish: ${left} soniya qoldi` : 'Dam vaqti tugadi'}>
          <span>{remaining > 0 ? 'Dam olish' : 'Vaqt bo‘ldi'}</span>
          <b className="num">{fmtClock(left)}</b>
        </div>
        {remaining > 0 && (
          <button className="wo4-pill" onClick={() => adjustRest(15)} aria-label="Damni 15 soniyaga uzaytirish">
            +15 s
          </button>
        )}
        <button className="wo4-pill go" onClick={() => stopRest()}>
          {remaining > 0 ? 'Tayyorman' : 'Davom etish'}
        </button>
      </div>
      <div className="wo4-rest-bar" aria-hidden="true">
        <i style={{ width: `${pct}%` }} />
      </div>
      {(nxt || nextEx) && (
        <p className="wo4-rest-n">
          Keyingisi:{' '}
          {nxt ? (
            <b className="num">
              {nxt.x.warmup ? 'isinish seti' : `${no(nxt.k)}-set`} · {kgless || !(nextKg > 0) ? fmtDose(ex, nextReps) : `${k(nextKg)} kg × ${nextReps}`}
            </b>
          ) : (
            <b>{nextEx!.name}</b>
          )}
        </p>
      )}
      {ask && at && (
        <div className="wo4-eff">
          <span id="wo4-eff-q">{no(at.set)}-set qanday bo‘ldi?</span>
          <div className="wo4-eff-b" role="radiogroup" aria-labelledby="wo4-eff-q">
            {(
              [
                ['easy', 'Oson'],
                ['good', 'Yaxshi'],
                ['hard', 'Qiyin'],
              ] as const
            ).map(([id, label]) => (
              <button key={id} role="radio" aria-checked={choice === id} className={choice === id ? 'on' : ''} onClick={() => pick(id)}>
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
      {upd && (
        <p className={`wo4-upd ${diff < 0 ? 'down' : ''}`} role="status">
          {updDir && <Icon name={updDir} size={16} className="ico-inline" />} {upd}
        </p>
      )}
    </>
  );
}

/** Dam olish paytida: oxirgi set qanchalik og'ir bo'ldi (RIR) va keyingi setlar uchun vazn maslahati */
function EffortAsk({ at, sugs }: { at: { ex: number; set: number }; sugs: Suggestion[] }) {
  const active = useStore((s) => s.active)!;
  const updateSet = useStore((s) => s.updateSet);
  const barKg = useStore((s) => s.settings.barKg);
  const equipment = useStore((s) => s.profile?.equipment);
  const exLog = active.log.exercises[at.ex];
  const set = exLog?.sets[at.set];
  const ex0 = exLog ? EXERCISE_MAP[exLog.exerciseId] : undefined;
  const ex = ex0 && loadExercise(ex0, equipment);
  const sug = sugs[at.ex];
  if (!set || !set.done || !ex || !sug || ex.loadType === 'bodyweight' || ex.loadType === 'band') return null;
  const target = effortTarget(sug.rir);
  if (set.rir === undefined)
    return (
      <div className="effort">
        <span className="small">
          <b>Oxirgi set qanchalik og‘ir edi?</b> <span className="muted">Yana nechta takror qila olardingiz</span>
        </span>
        <div className="row gap-6" role="group" aria-label="Zaxiradagi takrorlar (RIR)">
          {[0, 1, 2, 3, 4].map((r) => (
            <button key={r} className={`chip effort-chip ${r === target ? 'target' : ''}`} onClick={() => updateSet(at.ex, at.set, { rir: r })} aria-label={RIR_LABEL[r]}>
              {r === 4 ? '4+' : r}
            </button>
          ))}
        </div>
      </div>
    );
  // keyingi bajarilmagan setlar uchun vazn
  const rest = exLog.sets.map((x, k) => ({ x, k })).filter(({ x, k }) => k > at.set && !x.done);
  let advice: { kg: number; from: number } | null = null;
  if (rest.length && set.kg > 0 && set.reps > 0 && !ex.assisted && !ex.timed) {
    const reps = rest[0].x.reps || sug.reps;
    const from = rest[0].x.kg || sug.kg || set.kg;
    const e1 = e1rmFromSet(set.kg, set.reps, set.rir);
    const kg = roundLoad(ex, Math.min(from * 1.1, Math.max(from * 0.9, loadFor(e1, reps, target))), barKg);
    if (Math.abs(kg - from) >= Math.max(ex.increment || 1, from * 0.02)) advice = { kg, from };
  }
  const off = set.rir - target;
  return (
    <div className="effort">
      <span className="small">
        <b>{rirText(set.rir)}</b> <span className="muted">{off === 0 ? '— aynan reja bo‘yicha.' : off > 0 ? `— rejadan yengil (maqsad ${target}).` : `— rejadan og‘ir (maqsad ${target}).`}</span>
      </span>
      {advice && (
        <div className="row between gap-8">
          <span className="small">
            Keyingi setlar: <b className="num">{fmtKg(advice.kg)} kg</b>{' '}
            <span className="muted num">
              ({advice.kg > advice.from ? '+' : ''}
              {fmtKg(advice.kg - advice.from)})
            </span>
          </span>
          <button className="btn btn-secondary btn-xs" onClick={() => rest.forEach(({ k }) => updateSet(at.ex, k, { kg: advice!.kg }))}>
            Qo‘llash
          </button>
        </div>
      )}
    </div>
  );
}

/** Set turi belgisi: ustunchalar — setlar vazni, punktir — ishchi vazn. Ishchi — teng, isinish — o'sib boradi,
 * drop-set — kamayib boradi, chegaragacha — qizil shiftgacha. Rang jadvaldagi belgilar bilan bir xil. */
function SetTypeGlyph({ k }: { k: 'work' | 'warmup' | 'drop' | 'failure' }) {
  const bars = k === 'work' ? [21, 21, 21] : k === 'warmup' ? [8, 12.5, 16] : k === 'drop' ? [21, 14.5, 8.5] : [14, 21, 26.5];
  return (
    <span className={`st-glyph st-${k}`} aria-hidden="true">
      <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
        {k === 'failure' && <path d="M2 4.5h32" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />}
        <path d="M2 11h32" stroke="rgb(243 242 236 / .32)" strokeWidth="1.2" strokeDasharray="2.5 2.5" />
        {bars.map((h, i) => (
          <rect key={i} x={4 + i * 10.5} y={32 - h} width="7" height={h} rx="2" fill="currentColor" opacity={k === 'failure' ? [0.45, 0.7, 1][i] : 1} />
        ))}
      </svg>
    </span>
  );
}
