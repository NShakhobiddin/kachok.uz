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
import { alternatives, hasEquipment } from '../engine/program';
import { mesoCtx, nextPlanned, useMeso, useToday } from '../lib/useToday';
import { e1rm, exerciseHistory, fmtDose, fmtKg, inMinutes, loadExercise, platesPerSide, roundLoad, suggest, type Suggestion } from '../engine/progression';
import { e1rmFromSet, loadFor, RIR_LABEL, rirText } from '../engine/rpe';
import { detectPRs, PR_MARGIN } from '../engine/stats';
import { effortOf, effortRir, effortTarget, minutesLeft, nextSetKg, type Effort } from '../engine/plan';
import { DAYS, fmtClock } from '../lib/date';
import { useNow } from '../lib/hooks';
import { setFilled, useStore, workoutEdits, type FinishFeedback } from '../store/useStore';
import type { Exercise, MuscleGroup } from '../types';
import { ExercisePicker } from '../components/DayEditor';
import { Choice, parseNum, Toggle } from '../components/ui/controls';
import { HistorySheet } from '../components/HistorySheet';
import { FAILURE_TEXT, PreSetCheck } from '../components/Safety';
import { PainCheck } from '../components/PainCheck';
import { ILLUSTRATIONS } from '../data/illustrations';
import { RepThumb, useRepMotion } from '../components/RepMotion';
import { useCatTexts, useFullExercise, withText } from '../data/katalog/hooks';
import { safetyFor } from '../data/safety';
import { loadJump, needsPreSetCheck, reducedLoad } from '../engine/safety';
import { fx } from '../lib/fx';
import { restAlertOnce } from '../components/AppNotices';
import { confirmDialog } from '../lib/telegram';
import { SwipeFill, SwipeHint, useSwipeHint, useSwipeSets } from '../components/SwipeSet';
import { ActiveSetBg } from '../components/ActiveSetBg';
import { NetNeeded, OfflineBanner } from '../components/States';


/** shundan ko'p vaqt oldin tugagan dam (ilova qayta ochilganda) — signalsiz yopiladi */
const STALE_REST_MS = 60 * 1000;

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
  /** «Bitta yondashuv» ko'rinishi: tanlangan set (null — birinchi bajarilmagani), maqsad oynasi, o'z vazni mashqiga qo'shimcha vazn */
  const [sel, setSel] = useState<number | null>(null);
  const [targetOpen, setTargetOpen] = useState(false);
  const [addKg, setAddKg] = useState(false);
  /** setdan oldingi xavfsizlik ro'yxati yopilgan mashqlar (shu mashg'ulotda) */
  const [safetySeen, setSafetySeen] = useState<string[]>([]);
  const [pr, setPr] = useState<string | null>(null);
  const leaving = useRef(false);
  /** set bajarilgach ko'rsatiladigan keyingi qator (dam paneli ostida qolmasin) */
  const [scrollTarget, setScrollTarget] = useState<{ key: string } | null>(null);
  // "rekord" nishonlari va "qanchalik og'ir edi?" savoli ro'yxatdagi o'ringa bog'langan: mashq almashtirilsa yoki
  // set o'chirilsa o'rinlar suriladi — eskilari boshqa setga yopishib qolmasin
  const shape = st.active?.log.exercises.map((e) => `${e.exerciseId}:${e.sets.length}`).join('|') ?? '';
  const prevShape = useRef(shape);
  useEffect(() => {
    const before = prevShape.current.split('|');
    const after = shape.split('|');
    prevShape.current = shape;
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

  // set qatorini o'ngga surib bajarish: hook yuqorida (shartli return'dan oldin), amal pastda completeSet'ga ulanadi
  const swipeAct = useRef<(j: number) => void>(() => {});
  const swipe = useSwipeSets((j) => swipeAct.current(j));
  const swipeHint = useSwipeHint();

  // jadval ko'rinishi: set bajarilgach 5 soniya «Bekor qilish»; mashq tugasa — rasm ustida ✓ va shu 5 soniyadan keyin keyingi mashq
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    if (!undo) return;
    const t = setTimeout(() => setUndo(null), 5000);
    return () => clearTimeout(t);
  }, [undo]);
  useEffect(() => {
    if (undo || exDone === null || !active || exDone !== active.index || exDone >= active.log.exercises.length - 1) return;
    // oyna ochiq (set turi, menyu, og'riq) — foydalanuvchi shu mashq bilan ishlayapti, orqasida keyingisiga o'tmaymiz
    if (sheetStack.size() > 0) return;
    autoNext.current = true;
    setExDone(null);
    st.setActiveIndex(exDone + 1);
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  }, [undo, exDone, active, st, reduceMotion]);
  // hozirgi mashq videosi (RepDB): rasm o‘rnida aylanib turadi
  const [rep, repFail, repOff] = useRepMotion(active?.log.exercises[Math.min(active.index, active.log.exercises.length - 1)]?.exerciseId);
  // katalog mashqlari matnlari (maslahat, texnika, xavfsizlik) mashg‘ulot boshida yuklanadi — internetsiz ham kerak bo‘ladi
  useCatTexts(active?.log.exercises.map((e) => EXERCISE_MAP[e.exerciseId]?.lib) ?? []);

  if (!active || !profile) return leaving.current ? null : <Navigate to="/" replace />;
  const idx = Math.min(active.index, active.log.exercises.length - 1);
  const exLog = active.log.exercises[idx];
  const ex0 = EXERCISE_MAP[exLog?.exerciseId];
  const ex = ex0 && withText(ex0);
  const pe = active.plan[idx];
  const sug = sugs[idx];
  const elapsed = (now - new Date(active.log.startedAt).getTime()) / 1000;
  const doneSets = active.log.exercises.reduce((a, e) => a + e.sets.filter((s) => s.done).length, 0);
  const totalSets = active.log.exercises.reduce((a, e) => a + e.sets.length, 0);
  const filledSets = active.log.exercises.reduce((a, e) => a + e.sets.filter((s) => !s.done && setFilled(s, EXERCISE_MAP[e.exerciseId])).length, 0);
  const allDoneHere = exLog?.sets.length > 0 && exLog.sets.every((s) => s.done);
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
  // «Bitta yondashuv»: mashq tugadi, keyingisi bor — keyingi mashq kartasi (rasm, vazn, isinish) va «Tayyorman»
  const nextCard = !settings.woTable && allDoneHere && !isLast;
  const nextEx = !isLast ? EXERCISE_MAP[active.log.exercises[idx + 1]?.exerciseId] : undefined;
  // dam olish butun ekranda — ortidagi sahifa bosilmaydi va ekran o'quvchiga ko'rinmaydi
  const restFull = remaining !== null && !settings.woTable;
  const left = minutesLeft(
    active.log.exercises,
    active.plan.map((p) => p?.restSec ?? 90),
    active.plan.map((p, i) => {
      const e = EXERCISE_MAP[active.log.exercises[i]?.exerciseId];
      return p ? { reps: (p.repMin + p.repMax) / 2, timed: e?.timed, unilateral: e?.unilateral } : undefined;
    }),
  );
  const safety = ex ? safetyFor(ex.id) : undefined;
  const workingDone = !!exLog?.sets.some((s) => s.done && !s.warmup);
  const showPreSet = !!ex && needsPreSetCheck(ex, profile.injuries) && !workingDone && !safetySeen.includes(ex.id);
  // birinchi marta (taxminiy vazn) taqqoslash ma'nosiz — faqat tarix asosidagi tavsiyada
  const jump = ex && safety && safety.risk >= 2 && sug?.kind !== 'first' ? Math.max(0, ...exLog.sets.filter((s) => !s.warmup).map((s) => loadJump(s.kg, sug?.kg, ex.increment) ?? 0)) : 0;
  const failureSet = !!safety?.failure && exLog?.sets.some((s) => s.kind === 'failure');
  // og'riq: qolgan ishchi setlar 20% yengillashadi — haqiqatda ko'tarilgan vazndan (tavsiyadan emas), isinish setlari tegilmaydi;
  // yordamchi trenajyorda esa yordam ko'payadi
  const reduceRemaining = () => {
    const lastWork = [...exLog.sets].reverse().find((x) => x.done && !x.warmup && x.kg > 0);
    exLog.sets.forEach((s, j) => {
      if (s.done || s.warmup) return;
      const kg = s.kgSet ? s.kg : s.kg || lastWork?.kg || sug?.kg || 0;
      if (!(kg > 0)) return;
      const step = ex.increment > 0 ? ex.increment : 1;
      st.updateSet(idx, j, { kg: ex.assisted ? Math.max(kg + step, Math.round((kg * 1.25) / step) * step) : reducedLoad(kg, ex.increment), kgSet: true });
    });
    setPainOpen(false);
  };

  /** rejadan tashqari (qo'shilgan) set uchun: oldingi bajarilgan ishchi set */
  const extraBase = (j: number) => (j >= (pe?.sets ?? Infinity) ? [...exLog.sets.slice(0, j)].reverse().find((x) => x.done && !x.warmup) : undefined);
  /** over — «Bitta yondashuv» ko'rinishida ekranda ko'rsatilgan vazn va takror (ko'rgan narsangiz yoziladi) */
  const completeSet = async (j: number, over?: { kg: number; reps: number }) => {
    const s = exLog.sets[j];
    if (s.done) {
      // belgi qaytarilsa — bajarishdan oldingi qiymatlar ham qaytadi: aks holda ekrandagi kulrang tavsiya
      // «yozilgan» bo'lib qolib, yakunda «yozilgan setni ham saqlash» bilan bajarilgan deb saqlanardi
      const pre = preDone.current.get(`${idx}-${j}`);
      preDone.current.delete(`${idx}-${j}`);
      st.updateSet(idx, j, pre ? { done: false, kg: pre.kg, reps: pre.reps, kgSet: pre.kgSet } : { done: false });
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
    preDone.current.set(`${idx}-${j}`, { kg: s.kg, reps: s.reps, kgSet: s.kgSet });
    st.updateSet(idx, j, { kg, reps, done: true });
    const exFinished = exLog.sets.every((x, k) => x.done || k === j);
    if (settings.woTable) {
      setUndo({ ex: idx, set: j });
      setExDone(exFinished ? idx : null);
    }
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
    fx(record ? 'record' : exFinished ? 'exercise' : 'set');
    const lastSetOfWorkout = isLast && exLog.sets.every((x, k) => x.done || k === j);
    if (!lastSetOfWorkout) st.startRest(pe?.restSec ?? 90);
    const next = exLog.sets.findIndex((x, k) => k > j && !x.done);
    const nextAny = next >= 0 ? next : exLog.sets.findIndex((x, k) => k !== j && !x.done);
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
    const warmT = s.warmup ? sug?.warmups[wb] : undefined;
    // keyingi set vazni — oxirgi bajarilgan ishchi setdan (birinchisini kamaytirgan bo'lsangiz, qolganlari ham shunday)
    const prevW = [...exLog.sets.slice(0, j)].reverse().find((x) => x.done && !x.warmup);
    const typed = s.done || !!s.kgSet || s.kg > 0;
    // isinish maqsadi yo'q isinish seti — ish vaznining yarmi (ish vazni bilan isinish yozilib, soxta rekord bermasin)
    const warmKg = s.warmup ? (warmT?.kg ?? (sug?.kg ? roundLoad(loadExercise(ex, profile?.equipment), sug.kg * 0.5, settings.barKg) : 0)) : null;
    const kg = typed ? s.kg : (warmKg ?? prevW?.kg ?? extraBase(j)?.kg ?? sug?.kg ?? 0);
    const reps = s.reps || warmT?.reps || extraBase(j)?.reps || sug?.reps || pe?.repMin || 0;
    return { kg, reps, typed, no: j + 1 - wb };
  };
  // bir nechta set — hammasi ro'yxatda, qatorni o'ngga surib bajariladi (bitta set bo'lsa — katta − / + va «Bajardim»)
  const list = !table && (exLog?.sets.length ?? 0) >= 2;
  swipeAct.current = (j) => {
    swipeHint.seen();
    if (exLog.sets[j]?.done) return;
    if (!list) return void completeSet(j);
    const e = effOf(j);
    void completeSet(j, { kg: e.kg, reps: e.reps });
  };
  const firstOpen = exLog ? exLog.sets.findIndex((x) => !x.done) : -1;
  const cur = !list && sel !== null && exLog?.sets[sel] ? sel : firstOpen;
  const curSet = cur >= 0 ? exLog.sets[cur] : undefined;
  const curEff = curSet ? effOf(cur) : undefined;
  const warmBefore = cur >= 0 ? exLog.sets.slice(0, cur).filter((x) => x.warmup).length : 0;
  const workNo = cur + 1 - warmBefore;
  const workTotal = exLog ? exLog.sets.filter((x) => !x.warmup).length : 0;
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
  // isinish — ekranda «Batafsil» tugmasi yo'q: vaznning o'zini shu yerda aytamiz («Avval yengil isinish: 6 kg × 8»)
  const warmText = sug?.warmups.map((w) => (w.kg ? `${fmtKg(w.kg)}\u00a0kg\u00a0×\u00a0${w.reps}` : `${w.reps}\u00a0marta`)).join(' → ');
  const tipSub = curSet && !curSet.warmup && sug?.warmups.length && !exLog.sets.some((x) => x.done) ? `Avval yengil isinish: ${warmText}` : ex?.cues[0];

  const tipBtn = !!curSet && (
    <button className="wo-tip" onClick={() => setTargetOpen(true)} aria-label={`${tip} Batafsil: tavsiya sababi, isinish va disklar`}>
      <Icon name="target" size={20} />
      <span className="grow">
        <b>{tip}</b>
        {tipSub && <span>{tipSub}</span>}
      </span>
      <Icon name="right" size={16} />
    </button>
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
                <b style={{ width: `${e.sets.length ? (e.sets.filter((s) => s.done).length / e.sets.length) * 100 : 0}%` }} />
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
        /* Sarlavha: ‹ kichraytirish · «2 / 6 · mashq» · ☰ (bugungi mashqlar va Tugatish) + umumiy progress chizig'i */
        <WoHead inert={restFull} pos={`${idx + 1} / ${active.log.exercises.length}`} what={nextCard ? 'keyingi mashq' : 'mashq'} pct={totalSets ? doneSets / totalSets : 0} onMin={() => nav('/')} onList={() => setListOpen(true)} />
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
            </div>
            <button className="stage wo-fig thumb-img" onClick={() => setTechOpen(true)} aria-label={`${ex.name}: texnika${allDoneHere ? ' (bajarildi)' : ''}`}>
              {rep ? (
                <RepThumb key={rep.mp4} motion={rep} onFail={repFail} />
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
          <div className="card flush" style={{ position: 'relative' }}>
            <ActiveSetBg target={firstOpen >= 0 ? `${idx}-${firstOpen}` : null} />
            <div className="set-grid set-head">
              <span>SET</span>
              <span>OLDINGI</span>
              <span>{ex.assisted ? 'YORDAM KG' : ex.loadType === 'bodyweight' && !sug?.kg ? '+KG' : 'KG'}</span>
              <span>{ex.timed ? 'SONIYA' : 'TAKROR'}</span>
              <span />
            </div>
            {exLog.sets.map((s, j) => {
              const prev = sug?.last?.sets[j] ?? sug?.last?.sets[sug.last.sets.length - 1];
              return (
                <div key={j} data-scroll={`${idx}-${j}`} className={`set-grid set-row swipe-row ${s.done ? 'done' : ''} ${s.warmup ? 'warm' : ''}`} {...swipe.bind(j, s.done)}>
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

      {ex && !table && nextCard && nextEx && (
        <motion.div inert={restFull} key={`next-${idx}`} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.22 }} className="mt-12 stack gap-12">
          <p className="wo2-was" role="status">
            <Icon name="check" size={16} />
            <span>
              {ex.name} bajarildi
              {prSets.some((k) => k.startsWith(`${idx}-`)) && (
                <span className="wo2-pr">
                  {' · '}
                  <Icon name="trophy" size={14} /> rekord
                </span>
              )}
            </span>
          </p>
          <NextCard ex={nextEx} sug={sugs[idx + 1]} sets={active.log.exercises[idx + 1].sets.filter((x) => !x.warmup).length} pe={active.plan[idx + 1]} />
          <button className="btn btn-primary btn-xl btn-block wo2-ready" onClick={() => st.setActiveIndex(idx + 1)}>
            Tayyorman
          </button>
          <button className="btn btn-ghost btn-block" onClick={() => (fx('tap'), st.addSet(idx))} aria-label={`${ex.name}: yana bir set qo‘shish`}>
            <Icon name="plus" size={16} /> Yana bir set qo‘shish
          </button>
        </motion.div>
      )}

      {ex && !table && !nextCard && (
        <motion.div inert={restFull} key={idx} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.22 }} className="mt-12 stack gap-12">
          <div className="wo2-ex">
            <button className="wo2-ex-img" onClick={() => setTechOpen(true)} aria-label={`${ex.name}: qanday bajariladi`}>
              {rep ? (
                <RepThumb key={rep.mp4} motion={rep} onFail={repFail} />
              ) : repOff ? (
                <NetNeeded small />
              ) : ILLUSTRATIONS[ex.id] ? (
                <img src={ILLUSTRATIONS[ex.id]!.src} alt="" decoding="async" />
              ) : (
                <Figure spec={ex.anim} primary={ex.primary} secondary={ex.secondary} title={ex.name} hero={1} />
              )}
            </button>
            <div className="wo2-ex-t">
              <h2 className="display">{ex.name}</h2>
              <span className="num">{curSet ? (curSet.warmup ? 'Isinish seti' : `${workNo}-set (jami ${workTotal} ta)`) : `${workTotal} ta set bajarildi`}</span>
            </div>
          </div>

          {painBox}
          {presetBox}
          {noteBox}

          {!list && (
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
          )}

          {list ? (
            <>
              <div className="wo3-card">
                <ActiveSetBg target={firstOpen >= 0 ? `${idx}-${firstOpen}` : null} />
                <div className={`wo3-grid wo3-head ${showKg ? '' : 'nokg'}`} aria-hidden="true">
                  <span>Set</span>
                  <span>O‘tgan</span>
                  {showKg && <span>{ex.assisted ? 'Yordam' : 'kg'}</span>}
                  <span>{unit}</span>
                  <span />
                </div>
                {exLog.sets.map((s, j) => {
                  const e = effOf(j);
                  const last = s.warmup ? undefined : (lastSets[e.no - 1] ?? lastSets[lastSets.length - 1]);
                  const was = !last ? '—' : (last.kg ?? 0) > 0 ? `${fmtKg(last.kg ?? 0)} × ${last.reps}` : dose(last.reps);
                  const name = s.warmup ? 'Isinish seti' : `${e.no}-set`;
                  const rec = s.done && prSets.includes(`${idx}-${j}`);
                  return (
                    <div
                      key={j}
                      data-scroll={`${idx}-${j}`}
                      className={`wo3-grid wo3-row swipe-row ${showKg ? '' : 'nokg'} ${s.done ? 'done' : ''} ${j === firstOpen ? 'on' : ''}`}
                      {...swipe.bind(j, s.done)}
                    >
                      <button className={`wo3-no ${s.warmup ? 'w' : s.kind === 'drop' ? 'd' : s.kind === 'failure' ? 'f' : ''}`} onClick={() => setTypeFor(j)} aria-label={`${name}: turi yoki o‘chirish`}>
                        {s.warmup ? 'I' : s.kind === 'drop' ? 'D' : s.kind === 'failure' ? 'Ch' : e.no}
                      </button>
                      <span className="wo3-was num" aria-label={last ? `O‘tgan safar ${was}` : 'O‘tgan natija yo‘q'}>
                        {rec ? (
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
                    </div>
                  );
                })}
                <button className="wo3-add" onClick={() => (fx('tap'), st.addSet(idx))}>
                  <Icon name="plus" size={16} /> Set qo‘shish
                </button>
              </div>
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
              {!showKg && (
                <button className="small strong wo-addkg" onClick={() => setAddKg(true)}>
                  <Icon name="plus" size={16} /> Qo‘shimcha vazn bilan
                </button>
              )}
              {tipBtn}
            </>
          ) : curSet ? (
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
                  label={ex.timed ? 'Soniya' : 'Takror'}
                  onValue={(reps) => st.updateSet(idx, cur, { reps })}
                />
              </div>
              {!showKg && (
                <button className="small strong wo-addkg" onClick={() => setAddKg(true)}>
                  <Icon name="plus" size={16} /> Qo‘shimcha vazn bilan
                </button>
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
              {tipBtn}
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
          {nextBox}
          {!list && (allDoneHere || exLog.sets.length === 0) && (
            <button className="btn btn-ghost btn-block" onClick={() => (fx('tap'), st.addSet(idx))}>
              <Icon name="plus" size={16} /> Yana bir set
            </button>
          )}

          <div className="wo2-chips">
            <button onClick={() => setTechOpen(true)}>
              <Icon name="play" size={16} />
              Qanday bajariladi
            </button>
            <button onClick={() => setMenuOpen(true)} aria-label={`${ex.name}: almashtirish, og‘riq, eslatma, maqsad, tarix va boshqalar`}>
              <Icon name="more" size={18} />
              Yana
            </button>
          </div>
        </motion.div>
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
            style={{ position: 'fixed', top: 'calc(var(--safe-t) + 72px)', left: 16, right: 16, zIndex: 70, maxWidth: 528, margin: '0 auto', pointerEvents: 'none' }}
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

      {/* Dam olish: oddiy ko'rinishda — butun ekran (katta taymer, «Oxirgi set qanday bo'ldi?», keyingi set, Tayyorman) */}
      <AnimatePresence>
        {remaining !== null && !table && (
          <motion.div key="rest" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} className="wo2-rest" role="dialog" aria-label="Dam olish">
            <RestScreen
              remaining={remaining}
              total={active.restTotal}
              at={lastDone}
              sugs={sugs}
              head={<WoHead pos={`${idx + 1} / ${active.log.exercises.length}`} what="dam olish" pct={totalSets ? doneSets / totalSets : 0} onMin={() => nav('/')} onList={() => setListOpen(true)} />}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hozirgina bajarilgan set: 5 soniya «Bekor qilish» (dam paneli ustida) */}
      <AnimatePresence>
        {table && undo && (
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

      {/* Dam olish taymeri (jadval ko'rinishi) */}
      <AnimatePresence>
        {remaining !== null && table && (
          <motion.div initial={{ y: 200 }} animate={{ y: 0 }} exit={{ y: 220 }} transition={{ type: 'spring', damping: 26, stiffness: 300 }} className="rest-panel" ref={restRef}>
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
            {(
              [
                ['work', 'Ishchi set', 'Asosiy set — hajm va rekordlarga hisoblanadi'],
                ['warmup', 'Isinish', 'Yengil tayyorlov seti — hajm va rekordga kirmaydi'],
                ['drop', 'Drop-set', 'Vazn darhol kamaytirib davom ettirilgan set'],
                ['failure', 'Chegaragacha', 'Boshqa takror qila olmaguncha bajarilgan set'],
              ] as const
            ).map(([k, t, d]) => {
              const cur = exLog.sets[typeFor];
              const on = k === 'warmup' ? !!cur.warmup : k === 'work' ? !cur.warmup && !cur.kind : !cur.warmup && cur.kind === k;
              return (
                <Choice
                  key={k}
                  on={on}
                  title={t}
                  desc={d}
                  onClick={() => {
                    st.updateSet(idx, typeFor, { warmup: k === 'warmup', kind: k === 'drop' || k === 'failure' ? k : undefined, ...(k === 'failure' ? { rir: 0 } : {}) });
                    setTypeFor(null);
                  }}
                />
              );
            })}
            {exLog.sets.length > 1 && (
              <button
                className="btn btn-ghost btn-block"
                style={{ color: 'var(--danger)' }}
                onClick={() => {
                  st.removeSet(idx, typeFor);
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
                ['swap', 'Boshqa mashqqa almashtirish', 'Jihoz band yoki noqulay bo‘lsa', () => setSwapOpen(true)],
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
            <div className="row between gap-8">
              <h3 className="title">Bugungi mashqlar</h3>
              <span className="small muted num">{fmtClock(elapsed)}</span>
            </div>
            <p className="pl-line" style={{ marginTop: 0 }}>
              <b className="num">
                {doneSets} / {totalSets}
              </b>
              set{left ? ` · ~${left} daqiqa qoldi` : ''}
            </p>
            <ol className="pl-list wo2-list">
              {active.log.exercises.map((e, i) => {
                const x = EXERCISE_MAP[e.exerciseId];
                const d = e.sets.filter((q) => q.done).length;
                const done = e.sets.length > 0 && d === e.sets.length;
                // keyingi mashq kartasi ochiq — «hozir» keyingisi
                const now = i === (nextCard ? idx + 1 : idx);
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
                          {d}/{e.sets.length} set{kgNow && !done ? ` · ${fmtKg(kgNow).replace('.', ',')} kg` : ''}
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
        {ex && <TechniqueSheet ex={ex} />}
      </Sheet>

      <Sheet open={painOpen} onClose={() => setPainOpen(false)} label="Og‘riq">
        {painOpen && ex && (
          <PainCheck
            ex={ex}
            onMark={() => st.markPain(ex.id)}
            onReduce={reduceRemaining}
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
          style={shown.length >= 5 ? { fontSize: 'var(--fs-lg)' } : shown.length === 4 ? { fontSize: 'var(--fs-xl)' } : undefined}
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

function TechniqueSheet({ ex: ex0 }: { ex: Exercise }) {
  const ex = useFullExercise(ex0)[0] ?? ex0;
  const ill = ILLUSTRATIONS[ex.id];
  const [rep, repFail, repOff] = useRepMotion(ex.id);
  return (
    <div className="stack gap-12">
      <h3 className="title">{ex.name}</h3>
      {rep ? (
        <div className="stage" style={{ aspectRatio: '1 / 1' }}>
          <RepThumb key={rep.mp4} motion={rep} onFail={repFail} />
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
  const [saveDay, setSaveDay] = useState(true);
  // saqlamasdan chiqish — ikki bosqichda (bitta tasodifiy bosish butun mashg'ulotni o'chirmasin)
  const [discardAsk, setDiscardAsk] = useState(false);
  const [fbOpen, setFbOpen] = useState(false);
  const set = (g: MuscleGroup, k: keyof MuscleFeedback, v: number) => setFb((x) => ({ ...x, [g]: { ...x[g], [k]: v } }));
  // hooklar — har qanday «return»dan oldin: oyna ochiq turganda sinxron set sonini 0 ga o'zgartirsa, React yiqilmasin
  // hozir yakunlanayotgan kun hali tarixda yo'q — uni ham «bajarilgan» deb hisoblaymiz (aks holda keyingisi o'zi bo'lib chiqardi)
  const activeDayId = useStore((s) => s.active?.log.dayId);
  const next = useMemo(() => nextPlanned(t.days, t.today, new Set([...t.doneDayIds, ...(activeDayId ? [activeDayId] : [])]), t.baseDays), [t, activeDayId]);
  if (doneSets === 0 && filledSets > 0)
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
  if (doneSets === 0)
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
    <button className="btn btn-primary btn-xl btn-block" onClick={() => onFinish({ muscles: complete, pain: painAsk ? pain : [] }, canSaveDay && saveDay, filledSets > 0 && withFilled)}>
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
      <div className="stack gap-8">
        <span className="wo2-q">Biror joy og‘ridimi?</span>
        <div className="wo2-yn" role="radiogroup" aria-label="Biror joy og‘ridimi?">
          <button role="radio" aria-checked={painAsk === false} className={painAsk === false ? 'on' : ''} onClick={() => setPainAsk(false)}>
            Yo‘q
          </button>
          <button role="radio" aria-checked={painAsk === true} className={painAsk === true ? 'on warn' : ''} onClick={() => setPainAsk(true)}>
            Ha
          </button>
        </div>
        {painAsk && (
          <>
            <span className="tiny muted" style={{ textAlign: 'center' }}>
              Qaysi mashqda? Keyingi safar ogohlantirish va muqobil taklif chiqadi.
            </span>
            <div className="row wrap gap-6" style={{ justifyContent: 'center' }}>
              {exercises.map((e) => {
                const on = pain.includes(e.id);
                return (
                  <button
                    key={e.id}
                    className={`chip sm ${on ? 'on' : ''}`}
                    style={on ? { borderColor: 'var(--red)', background: 'var(--red-soft)' } : undefined}
                    onClick={() => setPain((p) => (on ? p.filter((x) => x !== e.id) : [...p, e.id]))}
                    aria-pressed={on}
                  >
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

/** Mashg'ulot sarlavhasi (oddiy ko'rinish): ‹ kichraytirish · «2 / 6 · mashq» · ☰ va umumiy progress */
function WoHead({ pos, what, pct, onMin, onList, inert }: { pos: string; what: string; pct: number; onMin: () => void; onList: () => void; inert?: boolean }) {
  return (
    <div className="wo2-head" inert={inert}>
      <div className="wo2-row">
        <button className="icon-btn" onClick={onMin} aria-label="Kichraytirish (mashg‘ulot saqlanadi)">
          <Icon name="down" />
        </button>
        <button className="wo2-mid" onClick={onList} aria-label={`${pos} ${what}. Bugungi mashqlar ro‘yxati`}>
          <b className="num">{pos}</b> · {what}
        </button>
        <button className="icon-btn wo2-menu" onClick={onList} aria-label="Bugungi mashqlar va tugatish">
          <Icon name="list" size={20} />
        </button>
      </div>
      <div className="wo2-bar" aria-hidden="true">
        <i style={{ width: `${Math.round(pct * 100)}%` }} />
      </div>
    </div>
  );
}

/** Keyingi mashq kartasi: video (bo‘lsa) yoki rasm, nomi, shtangaga qancha, isinish soni */
function NextCard({ ex, sug, sets, pe }: { ex: Exercise; sug?: Suggestion; sets: number; pe?: { repMin: number; repMax: number; scheme?: 'block' | 'linear' } }) {
  const ill = ILLUSTRATIONS[ex.id];
  const [rep, repFail, repOff] = useRepMotion(ex.id);
  // kuch blokida takror haftaga qarab belgilangan (masalan, 5) — dasturdagi oraliq emas
  const reps = pe && !(pe.scheme === 'block' && sug) ? fmtDose(ex, pe.repMin, pe.repMax) : sug?.reps ? fmtDose(ex, sug.reps) : '';
  // yugurish, velosiped — bitta uzluksiz set: «1 set» yozilmaydi
  const setsTxt = inMinutes(ex) && sets === 1 ? '' : reps ? `${sets} set, ` : `${sets} set`;
  const k = (x: number) => fmtKg(x).replace('.', ',');
  return (
    <div className="wo2-next">
      {rep ? (
        <div className="wo2-next-fig">
          <RepThumb key={rep.mp4} motion={rep} onFail={repFail} />
        </div>
      ) : repOff ? (
        <div className="wo2-next-fig">
          <NetNeeded />
        </div>
      ) : ill ? (
        <img src={ill.src} alt="" decoding="async" />
      ) : (
        <div className="wo2-next-fig">
          <Figure spec={ex.anim} primary={ex.primary} secondary={ex.secondary} title={ex.name} hero={1.6} />
        </div>
      )}
      <div className="wo2-next-in">
        <span className="wo2-next-k">KEYINGI</span>
        <h2 className="display">{ex.name}</h2>
        <p className="num">
          {sug?.kg ? (
            <>
              {ex.loadType === 'barbell' ? 'Shtangaga: ' : 'Vazn: '}
              <b>{k(sug.kg)} kg</b> · {setsTxt}{reps}
            </>
          ) : (
            <>
              <b>
                {setsTxt}
                {reps}
              </b>
              {ex.loadType !== 'bodyweight' && ex.loadType !== 'band' ? ' · vaznni o‘zingiz tanlaysiz' : ''}
            </>
          )}
        </p>
        {!!sug?.warmups.length && (
          <p>
            Avval <b>{sug.warmups.length} ta yengil</b> isinish seti
          </p>
        )}
      </div>
    </div>
  );
}

/** Dam olish (butun ekran): katta taymer, «Oxirgi set qanday bo'ldi?» → keyingi set darhol moslanadi, «Tayyorman» */
function RestScreen({ remaining, total, at, sugs, head }: { remaining: number; total: number; at: { ex: number; set: number } | null; sugs: Suggestion[]; head: React.ReactNode }) {
  const active = useStore((s) => s.active)!;
  const updateSet = useStore((s) => s.updateSet);
  const stopRest = useStore((s) => s.stopRest);
  const adjustRest = useStore((s) => s.adjustRest);
  const barKg = useStore((s) => s.settings.barKg);
  const exLog = at ? active.log.exercises[at.ex] : undefined;
  const done = at && exLog ? exLog.sets[at.set] : undefined;
  const ex = exLog ? EXERCISE_MAP[exLog.exerciseId] : undefined;
  const sug = at ? sugs[at.ex] : undefined;
  const pe = at ? active.plan[at.ex] : undefined;
  const target = effortTarget(sug?.rir ?? pe?.rir ?? 2);
  const rest = exLog && at ? exLog.sets.map((x, k) => ({ x, k })).filter(({ x, k }) => k !== at.set && !x.done) : [];
  const nxt = rest.find((r) => r.k > (at?.set ?? 0)) ?? rest[0];
  const kgless = !!ex && (ex.loadType === 'bodyweight' || ex.loadType === 'band') && !ex.assisted;
  // yordamchi trenajyor (kg — yordam: ko'p = yengil) va vaqtli mashq (takror — soniya) uchun vazn formulasi teskari/ma'nosiz
  const fixedKg = kgless || !!ex?.assisted || !!ex?.timed;
  // javob berilgunga qadar qolgan setlar vazni (javob almashtirilsa — shu asosdan qayta hisoblanadi)
  const [orig] = useState(() => new Map(rest.map(({ x, k }) => [k, x.kg])));
  const [base] = useState(() => (nxt ? nxt.x.kg || done?.kg || sug?.kg || 0 : 0));
  const ask = !!done?.done && !done.warmup && !!ex;
  const choice: Effort | null = ask && done.rir !== undefined ? effortOf(done.rir, target) : null;
  const nextReps = nxt ? nxt.x.reps || sug?.reps || pe?.repMin || 0 : 0;
  const nextKg = nxt ? nxt.x.kg || done?.kg || sug?.kg || 0 : 0;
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
  const nextEx = at && !nxt ? EXERCISE_MAP[active.log.exercises[at.ex + 1]?.exerciseId] : undefined;
  return (
    <div className="wo2-rest-in">
      {head}
      <div className="wo2-ring">
        <PlateRing remaining={remaining} total={total} size={200} />
        {remaining > 0 && (
          <button className="chip sm" onClick={() => adjustRest(15)} aria-label="Damni 15 soniyaga uzaytirish">
            +15 soniya
          </button>
        )}
      </div>
      {ask && (
        <>
          <p className="wo2-q">Oxirgi set qanday bo‘ldi?</p>
          <div className="wo2-3" role="radiogroup" aria-label="Oxirgi set qanday bo‘ldi?">
            {(
              [
                ['easy', 1, 'Oson'],
                ['good', 2, 'Yaxshi'],
                ['hard', 3, 'Qiyin'],
              ] as const
            ).map(([id, level, label]) => (
              <button key={id} role="radio" aria-checked={choice === id} className={choice === id ? 'on' : ''} onClick={() => pick(id)}>
                {/* qiyinlik — 1/2/3 ustun (emoji o'rniga) */}
                <span className="wo2-eff" aria-hidden="true">
                  {[1, 2, 3].map((b) => (
                    <i key={b} className={b <= level ? 'on' : ''} />
                  ))}
                </span>
                {label}
              </button>
            ))}
          </div>
        </>
      )}
      {nxt ? (
        <p className="wo2-nextset">
          Keyingi set
          <b className="num">{kgless || !(nextKg > 0) ? fmtDose(ex, nextReps) : `${k(nextKg)} kg × ${nextReps}`}</b>
        </p>
      ) : nextEx ? (
        <p className="wo2-nextset">
          Keyingi mashq
          <b>{nextEx.name}</b>
        </p>
      ) : null}
      {upd && (
        <p className={`wo2-upd ${diff < 0 ? 'down' : ''}`} role="status">
          {updDir && <Icon name={updDir} size={20} className="ico-inline" />} {upd}
        </p>
      )}
      <div className="wo2-rest-cta">
        <button className="btn btn-primary btn-xl btn-block" onClick={() => stopRest()}>
          {remaining > 0 ? 'Tayyorman' : 'Davom etish'}
        </button>
      </div>
    </div>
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
