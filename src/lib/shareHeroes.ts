// Ulashish oynasidagi yutuq kartochkalari (izoh 12, «C»): mashg'ulotdan eng yaxshisi avtomatik tanlanadi —
// yangi rekord, jami ko'tarilgan kg, ketma-ket haftalar. Har birida 5 ustunli o'sish grafigi (oxirgisi — bugun).
import { EXERCISE_MAP } from '../data/exercises';
import { e1rm, fmtKg } from '../engine/progression';
import type { DaysPlan } from '../engine/daysHist';
import { logSets, logVolume, volumeComparison, weekNeed, weekSummary, type PR } from '../engine/stats';
import type { WorkoutLog } from '../types';
import { addDays, fmtDuration, startOfWeek } from './date';
import type { HeroCard } from './shareCard';

const kgs = (n: number) => fmtKg(n).replace('.', ',');
const doneSets = (l: WorkoutLog, id: string) => l.exercises.filter((e) => e.exerciseId === id).flatMap((e) => e.sets.filter((s) => s.done && !s.warmup && s.kg > 0 && s.reps > 0));
const topSet = <T extends { kg: number; reps: number }>(sets: T[]) => sets.reduce((a, b) => (e1rm(b.kg, b.reps) > e1rm(a.kg, a.reps) ? b : a));
const finishedBefore = (logs: WorkoutLog[], log: WorkoutLog) => logs.filter((l) => l.id !== log.id && !!l.finishedAt && l.startedAt < log.startedAt);

/** Rekord kartochkasi: eng og'ir rekord; «o‘tgan safar» — shu mashqning oldingi mashg'ulotdagi eng kuchli seti */
export function recordHero(log: WorkoutLog, logs: WorkoutLog[], prs: PR[], date: string, today: boolean): HeroCard | null {
  if (!prs.length) return null;
  const pr = prs.reduce((a, b) => (b.kg > a.kg || (b.kg === a.kg && b.value > a.value) ? b : a));
  const ex = EXERCISE_MAP[pr.exerciseId];
  if (!ex) return null;
  const before = finishedBefore(logs, log).sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  const last = before.find((l) => doneSets(l, pr.exerciseId).length);
  const prev = last ? topSet(doneSets(last, pr.exerciseId)) : null;
  const dKg = prev ? Math.round((pr.kg - prev.kg) * 10) / 10 : 0;
  const dReps = prev ? pr.reps - prev.reps : 0;
  // 4 hafta oldindan shu haftagacha: har haftadagi eng kuchli set (1RM bo'yicha), oxirgisi — shu mashg'ulot
  const ws = startOfWeek(new Date(log.startedAt));
  const bars = [4, 3, 2, 1].map((k) => {
    const from = addDays(ws, -7 * k).getTime();
    const to = addDays(ws, -7 * (k - 1)).getTime();
    const sets = before.filter((l) => +new Date(l.startedAt) >= from && +new Date(l.startedAt) < to).flatMap((l) => doneSets(l, pr.exerciseId));
    return sets.length ? Math.max(...sets.map((s) => e1rm(s.kg, s.reps))) : 0;
  });
  return {
    kind: 'hero',
    tag: 'record',
    date,
    label: prs.length > 1 ? `${prs.length} ta yangi rekord` : 'Yangi rekord',
    title: ex.name,
    big: `${kgs(pr.kg)} kg × ${pr.reps}`,
    note: prev ? `o‘tgan safar ${kgs(prev.kg)} kg × ${prev.reps}` : undefined,
    gain: dKg > 0 ? `+${kgs(dKg)} kg` : dReps > 0 ? `+${dReps} marta` : undefined,
    bars: [...bars, e1rm(pr.kg, pr.reps)],
    barFrom: '4 hafta oldin',
    barTo: today ? 'bugun' : 'shu kun',
  };
}

/** Jami kg kartochkasi: ustunlar — oxirgi 5 ta mashg'ulotning hajmi (shu mashg'ulot bilan) */
export function volumeHero(log: WorkoutLog, logs: WorkoutLog[], date: string, today: boolean): HeroCard | null {
  const vol = logVolume(log);
  if (vol <= 0) return null;
  const cmp = volumeComparison(vol);
  const prev = finishedBefore(logs, log)
    .sort((a, b) => a.startedAt.localeCompare(b.startedAt))
    .slice(-4)
    .map(logVolume);
  return {
    kind: 'hero',
    tag: 'volume',
    date,
    label: today ? 'Bugun ko‘tardim' : 'Ko‘tardim',
    title: log.title,
    big: `${Math.round(vol).toLocaleString('ru-RU')} kg`,
    note: `${fmtDuration(log.durationMin)} · ${logSets(log)} set`,
    accentNote: vol >= 830 ? `≈ ${cmp.text}` : undefined,
    bars: prev.length ? [...prev, vol] : [],
    barFrom: prev.length > 1 ? `${prev.length} mashg‘ulot oldin` : 'o‘tgan safar',
    barTo: today ? 'bugun' : 'shu kun',
  };
}

/** Ketma-ket haftalar (kamida 2): ustunlar — oxirgi 5 haftaning mashg'ulotlari soni */
export function streakHero(logs: WorkoutLog[], streak: number, plan: DaysPlan, date: string, now = new Date()): HeroCard | null {
  if (streak < 2) return null;
  // shu hafta hali bajarilmagan bo'lsa, ketma-ketlik o'tgan haftada tugaydi — grafik ham o'sha haftagacha
  const cur = startOfWeek(now);
  const thisDone = weekSummary(logs, cur).workouts >= weekNeed(plan, cur);
  const ws = thisDone ? cur : addDays(cur, -7);
  // reja o'zgargan bo'lsa — shu haftalarning hammasiga to'g'ri keladigan (eng kichik) son
  const need = Math.min(...Array.from({ length: streak }, (_, k) => weekNeed(plan, addDays(ws, -7 * k))));
  const bars = [4, 3, 2, 1, 0].map((k) => weekSummary(logs, addDays(ws, -7 * k)).workouts);
  return {
    kind: 'hero',
    tag: 'streak',
    date,
    label: 'Ketma-ket haftalar',
    title: `Haftasiga kamida ${need} mashg‘ulot`,
    big: `${streak} hafta`,
    note: 'birorta hafta qoldirilmadi',
    bars,
    barFrom: thisDone ? '4 hafta oldin' : '5 hafta oldin',
    barTo: thisDone ? 'bu hafta' : 'o‘tgan hafta',
  };
}

/** Kartochkalar tartibi: rekord bo'lsa — u birinchi; uzoq (4+ hafta) ketma-ketlik jami kg dan oldin */
export function workoutHeroes(log: WorkoutLog, logs: WorkoutLog[], prs: PR[], streak: number, plan: DaysPlan, date: string, today: boolean): HeroCard[] {
  const rec = recordHero(log, logs, prs, date, today);
  const vol = volumeHero(log, logs, date, today);
  const str = streakHero(logs, streak, plan, date);
  const order = streak >= 4 ? [rec, str, vol] : [rec, vol, str];
  return order.filter((c): c is HeroCard => !!c);
}

/** «Surib boshqasini tanlang: …» uchun nomlar */
export const HERO_NAME: Record<HeroCard['tag'], string> = { record: 'yangi rekord', volume: 'jami kg', streak: 'ketma-ket haftalar' };
