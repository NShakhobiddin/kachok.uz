import { useEffect, useMemo, useState } from 'react';
import { EXERCISE_MAP } from '../data/exercises';
import { primaryGroup } from '../data/catalog';
import { mesoPace, mesoState, type MesoState } from '../engine/meso';
import { rotateLinear } from '../engine/program';
import { suggest, type Suggestion } from '../engine/progression';
import { applyWeekMoves } from '../engine/today';
import { useStore } from '../store/useStore';
import type { PlannedExercise, Program, WorkoutDay, WorkoutLog } from '../types';
import { isoDate, startOfWeek, weekdayIdx } from './date';
import { telegram } from './telegram';

export function useMeso(): MesoState | null {
  const program = useStore((s) => s.program);
  const logs = useStore((s) => s.logs);
  const level = useStore((s) => s.profile?.level ?? 'beginner');
  const daysPerWeek = useStore((s) => s.profile?.daysPerWeek);
  const daysHist = useStore((s) => s.profile?.daysHist);
  return useMemo(() => (program ? mesoState(program, logs, level, mesoPace(program, daysPerWeek ? { daysPerWeek, daysHist } : null)) : null), [program, logs, level, daysPerWeek, daysHist]);
}

/**
 * Har kun uchun A/B navbat kaliti (rotateLinear ga: juft — dastlabki tartib, toq — almashgan).
 * Chiziqli dasturda — bajarilgan mashg'ulotlar ketma-ketligidan: haftaning bajarilgan va hali oldindagi kunlari
 * navbat bilan; o'tkazib yuborilgan kun navbatni egallamaydi — A dan keyin har doim B keladi.
 * Boshqa dasturlarda — blok haftasi (meso.absWeek).
 */
export function rotationKeys(program: Program | null, meso: MesoState | null, logs: WorkoutLog[], weekStart: Date, today: number): Map<string, number> {
  const out = new Map<string, number>();
  if (!program) return out;
  if (program.method !== 'linear' || program.days.length !== 3) {
    for (const d of program.days) out.set(d.id, meso?.absWeek ?? 0);
    return out;
  }
  const ids = new Set(program.days.map((d) => d.id));
  const progLogs = logs.filter((l) => l.finishedAt && l.dayId && ids.has(l.dayId) && isoDate(new Date(l.startedAt)) >= program.startDate);
  let k = progLogs.filter((l) => new Date(l.startedAt) < weekStart).length;
  const doneIds = new Set(progLogs.filter((l) => new Date(l.startedAt) >= weekStart).map((l) => l.dayId));
  for (const d of [...program.days].sort((a, b) => a.weekday - b.weekday)) {
    const at = program.days.findIndex((x) => x.id === d.id);
    out.set(d.id, Math.abs(k - at));
    if (doneIds.has(d.id) || d.weekday >= today) k++;
  }
  return out;
}

/** Shu haftadagi kunlar: chiziqli dasturda A/B navbati (id va hafta kuni o'zgarmaydi) */
export function weekDays(program: Program | null, meso: MesoState | null, keys?: Map<string, number>): WorkoutDay[] {
  return (program?.days ?? []).map((d) => (program && (keys || meso) ? rotateLinear(program, d, keys?.get(d.id) ?? meso?.absWeek ?? 0) : d));
}

/**
 * Bugungi sana (YYYY-MM-DD): yarim tunda va ilovaga qaytilganda (fon rejimidan) yangilanadi —
 * ilova kechasi ochiq qolsa ham "bugun" eskirmaydi.
 */
export function useDateKey(): string {
  const [key, setKey] = useState(() => isoDate());
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const update = () => setKey(isoDate());
    const arm = () => {
      clearTimeout(timer);
      const now = new Date();
      const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1);
      timer = setTimeout(() => {
        update();
        arm();
      }, next.getTime() - now.getTime());
    };
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return;
      update();
      arm();
    };
    arm();
    // iOS Telegram WebView fondan qaytganda taymer ham, visibilitychange ham kechikishi mumkin; vaqt mintaqasi
    // o'zgarsa (safar) yarim tun taymeri noto'g'ri bo'ladi — har daqiqada arzon tekshiruv (bir xil sana qayta chizmaydi)
    const tick = setInterval(update, 60_000);
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', onVisible);
    window.addEventListener('pageshow', onVisible);
    const tg = telegram();
    tg?.onEvent?.('activated', onVisible);
    return () => {
      clearTimeout(timer);
      clearInterval(tick);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', onVisible);
      window.removeEventListener('pageshow', onVisible);
      tg?.offEvent?.('activated', onVisible);
    };
  }, []);
  return key;
}

export function useToday() {
  const program = useStore((s) => s.program);
  const logs = useStore((s) => s.logs);
  const readiness = useStore((s) => s.readiness);
  const weekMoves = useStore((s) => s.weekMoves);
  const createdAt = useStore((s) => s.profile?.createdAt);
  const meso = useMeso();
  const dateKey = useDateKey();
  return useMemo(() => {
    const now = new Date(dateKey + 'T12:00:00');
    const today = weekdayIdx(now);
    const ws = startOfWeek(now);
    const weekLogs = logs.filter((l) => l.finishedAt && new Date(l.startedAt) >= ws);
    const doneDays = new Set(weekLogs.map((l) => weekdayIdx(new Date(l.startedAt))));
    const doneDayIds = new Set(weekLogs.map((l) => l.dayId).filter(Boolean) as string[]);
    // reja kuni qaysi hafta kuni bajarilgan (boshqa kunga surib bajarilgan bo'lishi mumkin)
    const doneAt = new Map<string, number>();
    for (const l of weekLogs) if (l.dayId && !doneAt.has(l.dayId)) doneAt.set(l.dayId, weekdayIdx(new Date(l.startedAt)));
    const rotKeys = rotationKeys(program, meso, logs, ws, today);
    // «Ko‘chirish»: faqat shu haftaga boshqa kunga o'tkazilgan mashg'ulotlar
    const baseDays = weekDays(program, meso, rotKeys).sort((a, b) => a.weekday - b.weekday);
    const days = applyWeekMoves(baseDays, weekMoves, isoDate(ws));
    const todayDay = days.find((d) => d.weekday === today) ?? null;
    const todayLogs = logs.filter((l) => l.finishedAt && isoDate(new Date(l.startedAt)) === dateKey);
    // bugun dastur kuni bo'lsa — erkin mashg'ulot uni "bajarilgan" qilmaydi (rejadagi mashq ko'rinib turadi)
    const doneToday = todayDay ? todayLogs.some((l) => !!l.dayId) : todayLogs.length > 0;
    const trainedToday = todayLogs.length > 0;
    // bugun reja bo‘lmasa — shu haftada hali bajarilmagan birinchi kun (o‘tkazib yuborilganini tiklash).
    // Faqat ro'yxatdan o'tish / dastur boshlanishidan keyingi kunlar: yangi foydalanuvchiga "o'tkazib yubordingiz" deyilmaydi.
    const start = [program?.startDate, createdAt ? isoDate(new Date(createdAt)) : undefined].filter(Boolean).sort().pop() ?? '';
    const dayDate = (w: number) => isoDate(new Date(ws.getFullYear(), ws.getMonth(), ws.getDate() + w));
    /** ro'yxatdan o'tish / dastur boshlanishidan oldingi kun — «o'tkazib yuborilgan» emas */
    const beforeStart = (w: number) => dayDate(w) < start;
    const missed = days.find((d) => d.weekday < today && !doneDayIds.has(d.id) && !beforeStart(d.weekday)) ?? null;
    // keyingi hafta birinchi kuni: chiziqli A/B dasturida navbat keyingi hafta kaliti bilan (shu haftaniki bilan emas —
    // aks holda yakshanba «Kuch B» deyilib, dushanba «Kuch A» chiqardi)
    const nextWs = new Date(ws.getFullYear(), ws.getMonth(), ws.getDate() + 7);
    const nextBase = program?.method === 'linear' && program.days.length === 3 ? weekDays(program, meso, rotationKeys(program, meso, logs, nextWs, 0)).sort((a, b) => a.weekday - b.weekday) : baseDays;
    const nextDay = nextPlanned(days, today, doneDayIds, nextBase);
    const week = meso ? meso.week + 1 : 1;
    const deload = meso?.deload ?? false;
    const readinessToday = readiness[dateKey];
    return { today, todayDay, doneToday, trainedToday, doneDays, doneDayIds, doneAt, beforeStart, days, baseDays, missed, nextDay, week, deload, readinessToday, weekLogs, meso, dateKey, rotKeys };
  }, [program, logs, readiness, meso, createdAt, dateKey, weekMoves]);
}

/**
 * Navbatdagi mashg'ulot: bugundan keyingi, shu haftada hali bajarilmagan kun; qolmagan bo'lsa — keyingi haftaning birinchisi.
 * (Chorshanba mashg'uloti seshanba bajarilgan bo'lsa — keyingisi chorshanba emas, juma.)
 */
export function nextPlanned(days: WorkoutDay[], today: number, done: Set<string>, nextWeek: WorkoutDay[] = days): WorkoutDay | null {
  // keyingi hafta — ko'chirishlarsiz odatdagi jadval (ko'chirish faqat shu haftaga)
  return days.find((d) => d.weekday > today && !done.has(d.id)) ?? nextWeek[0] ?? null;
}

export type DotState = 'done' | 'missed' | 'planned' | 'rest';
/**
 * Hafta nuqtasi: ✓ — shu kuni mashq qilingan; reja kuni boshqa kunga surib bajarilgan bo'lsa, o'z kuni bo'sh
 * (bitta mashg'ulot ikki kunda ✓ bo'lib ko'rinmaydi); ro'yxatdan o'tishdan oldingi kun «o'tkazib yuborilgan» emas.
 */
export function dotState(t: Pick<ReturnType<typeof useToday>, 'days' | 'doneDays' | 'doneAt' | 'today' | 'beforeStart'>, i: number): DotState {
  const planned = t.days.find((x) => x.weekday === i);
  if (!planned) return t.doneDays.has(i) ? 'done' : 'rest';
  const at = t.doneAt.get(planned.id);
  if (at !== undefined) return at === i || t.doneDays.has(i) ? 'done' : 'rest';
  if (i < t.today) return t.beforeStart(i) ? 'rest' : 'missed';
  return 'planned';
}

/** Blok holatidan tavsiya konteksti: hafta, blok uzunligi va (chiziqli progressiyadan tashqari) haftalik RIR */
export function mesoCtx(meso: MesoState | null, program: Program | null) {
  return {
    deload: meso?.deload ?? false,
    rir: meso && !meso.deload && program?.method !== 'linear' ? meso.rir : undefined,
    week: meso?.week,
    mesoWeeks: program?.mesoWeeks,
    program: program ?? undefined,
    perWeek: meso?.pace,
  };
}

/** Mashg‘ulot uchun har bir mashq bo‘yicha bugungi tavsiya */
/** readiness: berilmasa — bugungi javob; null — odatdagi reja (tayyorliksiz, farqni ko'rsatish uchun) */
export function useDayPlan(day: WorkoutDay | null, readinessOverride?: number | null): { pe: PlannedExercise; sug: Suggestion }[] {
  const logs = useStore((s) => s.logs);
  const profile = useStore((s) => s.profile);
  const setDeltaRaw = useStore((s) => s.setDelta);
  const setDeltaMeso = useStore((s) => s.setDeltaMeso);
  const dateKey = useDateKey();
  const stored = useStore((s) => s.readiness[dateKey]);
  const readiness = readinessOverride === undefined ? stored : (readinessOverride ?? undefined);
  const program = useStore((s) => s.program);
  const barKg = useStore((s) => s.settings.barKg);
  const meso = useMeso();
  return useMemo(() => {
    if (!day || !profile) return [];
    // mushak fikri faqat shu blok ichida amal qiladi; har mushakka sessiyada bitta set qo'shiladi/olinadi
    const setDelta = meso && setDeltaMeso === meso.meso ? setDeltaRaw : {};
    const used = new Set<string>();
    return day.exercises
      .filter((pe) => EXERCISE_MAP[pe.exerciseId])
      .map((pe) => {
        const ex = EXERCISE_MAP[pe.exerciseId];
        // kardioda asosiy mushak yo‘q — mushak fikri unga tegishli emas
        const g = primaryGroup(ex);
        // %1RM / chiziqli sxemadagi asosiy mashqlarning seti blok rejasi bo'yicha — fikr yordamchi mashqqa tushadi
        const delta = pe.scheme || !g || used.has(g) ? 0 : (setDelta[g] ?? 0);
        if (!pe.scheme && g) used.add(g);
        const sug = suggest(ex, pe, logs, {
          bodyKg: profile.weightKg,
          sex: profile.sex,
          level: profile.level,
          ...mesoCtx(meso, program),
          readiness,
          setDelta: delta,
          barKg,
          equipment: profile.equipment,
        });
        return { pe, sug };
      });
  }, [day, profile, logs, setDeltaRaw, setDeltaMeso, readiness, meso, program, barKg]);
}
