// Mashg'ulot paytidagi «Nima bo‘ldi?»: gapdan nima bo'lganini tushunish, joyi band bo'lsa — uchta almashtirish,
// vaqt kam bo'lsa — qolgan mashg'ulotni aytilgan daqiqaga sig'dirish. Sof funksiyalar (testlanadi), internetsiz ishlaydi.
import { EQUIPMENT } from '../data/catalog';
import { EXERCISE_MAP } from '../data/exercises';
import { foodKeyOf } from '../engine/foodText';
import { minutesLeft } from '../engine/plan';
import { alternatives, hasEquipment } from '../engine/program';
import { parseWish } from '../engine/wish';
import type { EquipmentId, Exercise, ExerciseLog, PlannedExercise, Profile } from '../types';
import { exOpen } from './woSets';

export type Trouble = 'busy' | 'time' | 'pain' | 'heavy' | 'alarm';

const BUSY = /^(band(mi|lar|man)?$|navbat|ochered|zanyat|kutyap|kutib|boshamay|boshama|ishlamayap|buzil|buzuk|yokmay|almashtir)/;
const HEAVY = /^(ogir|kotarolma|kotaraolma|tyajel|tyagel|kiyin|kiynal|kuchim|charcha)/;
const HURRY = /^(shoshil|shoshyap|ulgurma|ketish|ketay|kechik|tugatish|toplan)/;

/** «joyi band», «10 daqiqam qoldi», «yelkam og'riyapti», «ko'tarolmayapman» → nima qilish kerak. Og'riq hammasidan ustun */
export function parseTrouble(text: string): { kind: Trouble | null; minutes?: number } {
  const w = parseWish(text);
  const k = text.split(/[^\p{L}\p{N}‘’'ʻʼ`]+/u).filter(Boolean).map(foodKeyOf);
  const has = (re: RegExp) => k.some((x) => re.test(x));
  if (w.alarm) return { kind: 'alarm' };
  if (w.pain.length || (has(/^(ogri|zirk|sanch|bolit|bolyat|latedi|shikast)/) && !has(/^ogri(ma|k?siz)/))) return { kind: 'pain' };
  if (has(BUSY) || /\b(joyi?|trenajor|trenajyor|jihoz|skameyka|shtanga)\b.*\b(yok|yuk)\b/.test(k.join(' ')) || /\bboshka mashk/.test(k.join(' '))) return { kind: 'busy' };
  if (w.minutes) return { kind: 'time', minutes: w.minutes };
  if (has(HURRY) || /\bvakt\w*\b.*\b(kam|yok|oz)/.test(k.join(' '))) return { kind: 'time' };
  if (has(HEAVY) || w.load || /\bkila? ?olma/.test(k.join(' '))) return { kind: 'heavy' };
  return { kind: null };
}

/** skameyka va rama — joy, asosiy jihoz emas: «Gantel», «Shtanga» deb ataladi */
const SEATS: EquipmentId[] = ['bench', 'inclineBench', 'declineBench', 'rack'];
const tools = (e: Exercise) => [...e.equipment, ...(e.equipmentAny ?? [])].filter((x) => !SEATS.includes(x));
export const toolName = (e: Exercise) => {
  const id = tools(e)[0] ?? e.equipment[0] ?? e.equipmentAny?.[0];
  const name = id === 'dumbbells' ? 'Gantel' : (EQUIPMENT.find((x) => x.id === id)?.name ?? 'Jihozsiz');
  // «Oyoq press · Oyoq press» takrorlanmasin
  return name === e.name ? 'Trenajyor' : name;
};

/** Joyi band: shu mushakka ko'pi bilan uchta mashq — band jihozsiz, bir-biridan boshqa jihozda va bugungi ro'yxatda yo'q */
export function busySwaps(exId: string, p: Profile, today: string[]): Exercise[] {
  const ex = EXERCISE_MAP[exId];
  if (!ex) return [];
  const taken = new Set(tools(ex));
  const all = alternatives(exId, p).filter((e) => hasEquipment(e, p.equipment) && !today.includes(e.id) && !e.kind);
  const free = all.filter((e) => !tools(e).some((t) => taken.has(t)));
  const out: Exercise[] = [];
  const seen = new Set<string>();
  // avval har jihozdan bittadan, keyin qolganlari; bo'sh jihoz yetmasa — shu jihozdagi boshqa mashqlar
  for (const list of [free, free, all])
    for (const e of list) {
      if (out.length >= 3) return out;
      if (out.includes(e) || (list === free && seen.size < 3 && seen.has(toolName(e)) && free.some((x) => !seen.has(toolName(x))))) continue;
      out.push(e);
      seen.add(toolName(e));
    }
  return out;
}

type Plan = (PlannedExercise | undefined)[];
/** Qolgan daqiqa: har mashqning o'z dami va takrorlari bilan (mashg'ulot sahifasidagi «~N daqiqa qoldi») */
export const leftMinutes = (exs: ExerciseLog[], plan: Plan, warmed = false) =>
  minutesLeft(
    exs,
    plan.map((p) => p?.restSec ?? 90),
    plan.map((p, i) => {
      const e = EXERCISE_MAP[exs[i]?.exerciseId];
      return p ? { reps: (p.repMin + p.repMax) / 2, timed: e?.timed, unilateral: e?.unilateral } : undefined;
    }),
    warmed,
  );

export interface Fit {
  /** qoladigan mashqlarning avvalgi o'rinlari */
  keep: number[];
  exercises: ExerciseLog[];
  /** qolgan mashqlar rejasi: dam qisqargan bo'lishi mumkin */
  plan: PlannedExercise[];
  minutes: number;
  /** butunlay olib tashlanadiganlar */
  gone: string[];
  /** qoladigan bajarilmagan ishchi setlar va ular nechta mashqda */
  sets: number;
  open: number;
}

/** qisqa mashg'ulotdagi dam: 90 soniya («Tez mashg'ulot» bilan bir xil), 6 martagacha og'ir setlarda — 2 daqiqa */
const shortRest = (p: PlannedExercise): PlannedExercise => ({ ...p, restSec: Math.min(p.restSec, p.repMax <= 6 ? 120 : 90) });

/** Qolgan ishni daqiqaga sig'dirish: avval dam qisqaradi, keyin setlar 2 tagacha kamayadi (ko'pidan boshlab), so'ng oxiridan
 *  yakkalovchi mashqlar, oxirida qolganlari tushadi. Bajarilgan setlar va hozir turgan mashq (idx) doim qoladi. */
export function fitMinutes(exs: ExerciseLog[], full: PlannedExercise[], minutes: number, idx = 0, warmed = false): Fit {
  const cur = exs.map((e) => ({ ...e, sets: [...e.sets] }));
  let keep = exs.map((_, i) => i);
  const plan = leftMinutes(exs, full, warmed) > minutes ? full.map((p) => p && shortRest(p)) : full;
  const left = () =>
    leftMinutes(
      keep.map((i) => cur[i]),
      keep.map((i) => plan[i]),
      warmed,
    );
  const work = (i: number) => cur[i].sets.filter((s) => !s.warmup);
  const openN = (i: number) => work(i).filter((s) => !s.done).length;
  while (left() > minutes) {
    const live = keep.filter((i) => openN(i) > 0);
    const min = live.length > 1 ? 2 : 1;
    const long = live.filter((i) => work(i).length > min).sort((a, b) => openN(b) - openN(a) || b - a)[0];
    if (long !== undefined) {
      const sets = cur[long].sets;
      let j = sets.length - 1;
      while (sets[j].done || sets[j].warmup) j--;
      sets.splice(j, 1);
      continue;
    }
    const whole = live.filter((i) => !cur[i].sets.some((s) => s.done));
    if (live.length <= 1) break;
    const spare = whole.filter((i) => i !== idx);
    if (!spare.length) break;
    const iso = spare.filter((i) => EXERCISE_MAP[cur[i].exerciseId]?.mechanics !== 'compound');
    const drop = (iso.length ? iso : spare).at(-1)!;
    keep = keep.filter((i) => i !== drop);
  }
  const live = keep.filter((i) => openN(i) > 0);
  // mashq butunlay tushganda vaqt ortib qolishi mumkin: olingan setlar bittadan qaytadi (avval turgan mashqi)
  const gap = (i: number) => exs[i].sets.length - cur[i].sets.length;
  const order = [...live].sort((a, b) => Number(b === idx) - Number(a === idx) || a - b);
  for (let more = true; more; ) {
    more = false;
    for (const i of order) {
      if (!gap(i)) continue;
      cur[i].sets.push(exs[i].sets[exs[i].sets.length - gap(i)]);
      if (left() <= minutes) more = true;
      else cur[i].sets.pop();
    }
  }
  return {
    keep,
    exercises: keep.map((i) => cur[i]),
    plan: keep.map((i) => plan[i]),
    minutes: left(),
    gone: exs.filter((_, i) => !keep.includes(i)).map((e) => e.exerciseId),
    sets: live.reduce((a, i) => a + openN(i), 0),
    open: live.length,
  };
}

/** Keyingi bajarilmagan mashq (oxirida bo'lsa — boshidan); boshqasi qolmagan — null */
export function nextOpen(exs: ExerciseLog[], idx: number): number | null {
  const order = [...exs.keys()].slice(idx + 1).concat([...exs.keys()].slice(0, idx));
  return order.find((i) => exOpen(exs[i].sets)) ?? null;
}
