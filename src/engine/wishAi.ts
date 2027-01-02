// AI tushungan istak (api/wishAi.ts) bilan qoidalar tushungani (engine/wish.ts) ni birlashtirish. Xavfsizlik qoidalarda qoladi:
// og'riq va kasallik belgisi qaysi biridan kelsa ham hisobga olinadi — AI uni o'chirib yubora olmaydi.
import type { EquipmentId, Goal, Injury } from '../types';
import type { Wish, WishPart } from './wish';
import { understood } from './wish';

export const AI_GEAR: EquipmentId[] = ['dumbbells', 'kettlebell', 'pullupBar', 'bands', 'barbell', 'bench', 'dipBars', 'fitball', 'abWheel'];
export const AI_PARTS: WishPart[] = ['full', 'upper', 'lower', 'glutes', 'arms', 'core', 'chest', 'back', 'shoulders', 'biceps', 'triceps'];
export const AI_INJURIES: Injury[] = ['shoulder', 'lowerBack', 'knee', 'wrist', 'elbow', 'neck', 'hip'];
export const AI_GOALS: Goal[] = ['muscle', 'strength', 'fatLoss', 'recomp', 'health'];

const many = <T>(v: unknown, values: readonly T[]): T[] => [...new Set((Array.isArray(v) ? v : []).filter((x) => values.includes(x as T)))] as T[];
const one = <T>(v: unknown, values: readonly T[]): T | undefined => (values.includes(v as T) ? (v as T) : undefined);
const int = (v: unknown, min: number, max: number) => (typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max ? v : undefined);

/** server javobi → istak; null — buzuq yoki hech narsa aytilmagan */
export function readAiWish(x: unknown): Wish | null {
  if (!x || typeof x !== 'object') return null;
  const a = x as Record<string, unknown>;
  const weekdays = many(a.weekdays, [0, 1, 2, 3, 4, 5, 6]);
  const place = one(a.place, ['gym', 'home'] as const);
  const gear = place !== 'gym' && Array.isArray(a.gear) ? many(a.gear, AI_GEAR) : undefined;
  const w: Wish = {
    forever: a.forever === true,
    minutes: int(a.minutes, 5, 240),
    place: place ?? (gear ? 'home' : undefined),
    gear,
    parts: many(a.parts, AI_PARTS),
    load: one(a.load, ['heavy', 'light'] as const),
    pain: many(a.pain, AI_INJURIES),
    days: int(a.days, 2, 6),
    weekdays: weekdays.length ? weekdays : undefined,
    goal: one(a.goal, AI_GOALS),
    alarm: one(a.alarm, ['now', 'doctor', 'mother'] as const),
    care: a.care === true || undefined,
    unknown: [],
  };
  return understood(w) ? w : null;
}

/** AI aytgani ustun, u aytmagani qoidalardan; og'riq, kasallik va xavfli belgi — ikkalasidan */
export function mergeWish(rules: Wish, ai: Wish | null): Wish {
  if (!ai) return rules;
  // joy va jihoz — birga: «zaldaman» deb tushunilgan gapga qoidalar topgan uy jihozlari qo'shilmasin
  const spot = ai.place ? { place: ai.place, gear: ai.gear } : { place: rules.place, gear: rules.gear };
  return {
    forever: ai.forever || rules.forever,
    minutes: ai.minutes ?? rules.minutes,
    ...spot,
    parts: ai.parts.length ? ai.parts : rules.parts,
    load: ai.load ?? rules.load,
    pain: [...new Set([...rules.pain, ...ai.pain])],
    days: ai.days ?? rules.days,
    weekdays: ai.weekdays ?? rules.weekdays,
    goal: ai.goal ?? rules.goal,
    alarm: rules.alarm ?? ai.alarm,
    care: rules.care || ai.care,
    unknown: [],
  };
}

/** AI kerakmi: qoidalar tushunmagan yoki ba'zi so'zlari tushunarsiz qolgan uzunroq gap. Xavfli belgi topilgan bo'lsa — AI kutilmaydi */
export const needsAi = (w: Wish, text: string) => !w.alarm && (!understood(w) || (w.unknown.length > 0 && text.trim().split(/\s+/).length >= 5));
