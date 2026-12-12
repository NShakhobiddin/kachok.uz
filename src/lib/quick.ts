// Tez mashg'ulot (GYMbos 09): fokus (butun tana / yuqori / pastki), vaqt (15–60 daqiqa) va jihozga qarab mashqlar.
// Har set ~2,5 daqiqa (bajarish + dam): 3 setli mashq ~7,5 daqiqa, 30 daqiqa — 4 ta mashq. 15 daqiqada 2 setdan —
// 3 ta mashq (oyoq, ko'krak, orqa), aks holda butun tana uchun atigi 2 ta mashq chiqardi. Mashqlar guruhlardan navbat bilan olinadi (oyoq, ko'krak, orqa...),
// har guruhda eng samaralisidan boshlab; «Boshqasi» (shift) har guruhda keyingisini oladi. Jihoz yetmasa — kamroq
// mashq va haqiqiy daqiqa qaytadi (short).
import { EXERCISES } from '../data/exercises';
import { hasEquipment, isSafe } from '../engine/program';
import type { EquipmentId, Exercise, Injury, MuscleId } from '../types';

export type Focus = 'full' | 'upper' | 'lower';
export const FOCUS_NAME: Record<Focus, string> = { full: 'Butun tana', upper: 'Yuqori', lower: 'Pastki' };
export const QUICK_MINUTES = [15, 30, 45, 60] as const;
export const MIN_PER_SET = 2.5;
export const MIN_PER_EXERCISE = 3 * MIN_PER_SET;
/** qisqa mashg'ulotda (15 daqiqa) — 2 setdan, ko'proq mushak guruhi qamraladi */
export const setsForMinutes = (minutes: number) => (minutes <= 15 ? 2 : 3);
/** «Faqat gantel»: gantel va tana vazni */
export const DUMBBELL_ONLY: EquipmentId[] = ['dumbbells'];
/** har guruhda ko'rib chiqiladigan eng yaxshi mashqlar soni («Boshqasi» shular orasida aylanadi) */
const POOL = 5;

type Slot = 'legs' | 'chest' | 'back' | 'glutes' | 'shoulders' | 'arms' | 'core';
export const SLOT_NAME: Record<Slot, string> = { legs: 'Oyoq', chest: 'Ko‘krak', back: 'Orqa', glutes: 'Dumba', shoulders: 'Yelka', arms: 'Qo‘l', core: 'Qorin' };
const ORDER: Record<Focus, Slot[]> = {
  full: ['legs', 'chest', 'back', 'glutes', 'shoulders', 'arms', 'core'],
  upper: ['chest', 'back', 'shoulders', 'arms'],
  lower: ['legs', 'glutes', 'core'],
};
const SLOT_OF: Record<MuscleId, Slot> = {
  quads: 'legs',
  adductors: 'legs',
  calves: 'legs',
  glutes: 'glutes',
  hamstrings: 'glutes',
  chest: 'chest',
  lats: 'back',
  upperBack: 'back',
  traps: 'back',
  lowerBack: 'back',
  frontDelts: 'shoulders',
  sideDelts: 'shoulders',
  rearDelts: 'shoulders',
  biceps: 'arms',
  triceps: 'arms',
  forearms: 'arms',
  abs: 'core',
  obliques: 'core',
};

export interface QuickItem {
  ex: Exercise;
  /** guruh nomi: «Oyoq», «Ko‘krak»... */
  group: string;
}
export interface QuickPick {
  items: QuickItem[];
  /** haqiqiy taxminiy daqiqa (mashqlar soni × setlar × 2,5) */
  minutes: number;
  /** har mashqqa set soni (vaqtga qarab) */
  sets: number;
  /** tanlangan vaqtga yetarli mashq topilmadi */
  short: boolean;
}

export function quickPick(o: { focus: Focus; minutes: number; equipment: EquipmentId[]; injuries?: Injury[]; shift?: number; list?: Exercise[] }): QuickPick {
  const sets = setsForMinutes(o.minutes);
  const perEx = sets * MIN_PER_SET;
  const want = Math.max(1, Math.round(o.minutes / perEx));
  const shift = Math.max(0, o.shift ?? 0);
  const pools = ORDER[o.focus]
    .map((slot) => ({
      slot,
      // o‘zi tanlaganda RepDB katalogi (lib) olinmaydi; foydalanuvchi bergan ro‘yxat (o.list) — o‘zgarishsiz
      list: (o.list ?? EXERCISES.filter((e) => !e.lib))
        .filter((ex) => ex.kind !== 'stretch' && ex.primary.length > 0 && SLOT_OF[ex.primary[0]] === slot)
        .filter((ex) => hasEquipment(ex, o.equipment) && isSafe(ex, { injuries: o.injuries ?? [] }))
        .sort((a, b) => b.score - a.score || a.level - b.level)
        .slice(0, POOL),
    }))
    .filter((p) => p.list.length > 0);
  const items: QuickItem[] = [];
  for (let r = 0; items.length < want && pools.some((p) => r < p.list.length); r++)
    for (const p of pools) {
      if (items.length >= want) break;
      if (r < p.list.length) items.push({ ex: p.list[(r + shift) % p.list.length], group: SLOT_NAME[p.slot] });
    }
  return { items, minutes: Math.round(items.length * perEx), sets, short: items.length * perEx < o.minutes };
}
