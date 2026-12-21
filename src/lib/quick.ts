// Tez mashg'ulot (GYMbos 09): fokus (butun tana / yuqori / pastki / dumba / qo'l / qorin), vaqt (15–60 daqiqa) va jihozga qarab mashqlar.
// Har set ~2,5 daqiqa (bajarish + dam): 3 setli mashq ~7,5 daqiqa, 30 daqiqa — 4 ta mashq. 15 daqiqada 2 setdan —
// 3 ta mashq (oyoq, ko'krak, orqa), aks holda butun tana uchun atigi 2 ta mashq chiqardi. Mashqlar guruhlardan navbat bilan olinadi (oyoq, ko'krak, orqa...),
// har guruhda eng samaralisidan boshlab; «Boshqasi» (shift) har guruhda keyingisini oladi. Jihoz yetmasa — kamroq
// mashq va haqiqiy daqiqa qaytadi (short). Tor fokusda (dumba, qo'l, qorin) guruhlar naqsh bo'yicha takrorlanadi:
// dumba — ko'prik/itarish, egilish, o'tirish yoki hamla, son orqasi (uch yo'nalish: Contreras 2015 uslubi).
import { EXERCISES } from '../data/exercises';
import { isSuccessor } from '../data/retired';
import { hasEquipment, isSafe } from '../engine/program';
import type { EquipmentId, Exercise, Injury, MuscleId, Profile } from '../types';

export type Focus = 'full' | 'upper' | 'lower' | 'glutes' | 'arms' | 'core';
export const FOCI: Focus[] = ['full', 'upper', 'lower', 'glutes', 'arms', 'core'];
export const FOCUS_NAME: Record<Focus, string> = { full: 'Butun tana', upper: 'Yuqori', lower: 'Pastki', glutes: 'Dumba', arms: 'Qo‘l', core: 'Qorin' };
/** qism tugmasi ostidagi izoh: qaysi mushaklar */
export const FOCUS_HINT: Record<Focus, string> = { full: 'hammasi bir oz', upper: 'ko‘krak, orqa, yelka', lower: 'son, dumba, boldir', glutes: 'dumba va son orqasi', arms: 'biseps, triseps', core: 'press va bel' };
/** vaqt chizg'ichi: 15–60 daqiqa, 5 daqiqa qadam */
export const QUICK_MINUTES: readonly number[] = Array.from({ length: 10 }, (_, i) => 15 + i * 5);
export const MIN_PER_SET = 2.5;
export const MIN_PER_EXERCISE = 3 * MIN_PER_SET;
/** qisqa mashg'ulotda (15 daqiqa) — 2 setdan, ko'proq mushak guruhi qamraladi */
export const setsForMinutes = (minutes: number) => (minutes <= 15 ? 2 : 3);
/** «Faqat gantel»: gantel va tana vazni */
export const DUMBBELL_ONLY: EquipmentId[] = ['dumbbells'];
/** har guruhda ko'rib chiqiladigan eng yaxshi mashqlar soni («Boshqasi» shular orasida aylanadi) */
const POOL = 5;

type Slot = 'legs' | 'chest' | 'back' | 'glutes' | 'shoulders' | 'arms' | 'core' | 'thrust' | 'hinge' | 'hamIso' | 'biceps' | 'triceps' | 'abs' | 'obliques' | 'lowerBack';
export const SLOT_NAME: Record<Slot, string> = {
  legs: 'Oyoq',
  chest: 'Ko‘krak',
  back: 'Orqa',
  glutes: 'Dumba',
  shoulders: 'Yelka',
  arms: 'Qo‘l',
  core: 'Qorin',
  thrust: 'Dumba',
  hinge: 'Son orqasi',
  hamIso: 'Son orqasi',
  biceps: 'Biseps',
  triceps: 'Triseps',
  abs: 'Qorin',
  obliques: 'Yon qorin',
  lowerBack: 'Bel',
};
/** guruhlar navbati; tor fokusda guruh naqshda bir necha marta keladi (har safar shu guruhning keyingi mashqi) */
const ORDER: Record<Focus, Slot[]> = {
  full: ['legs', 'chest', 'back', 'glutes', 'shoulders', 'arms', 'core'],
  upper: ['chest', 'back', 'shoulders', 'arms'],
  lower: ['legs', 'glutes', 'core'],
  glutes: ['thrust', 'hinge', 'legs', 'thrust', 'hamIso', 'legs', 'thrust', 'hinge'],
  arms: ['biceps', 'triceps'],
  core: ['abs', 'obliques', 'abs', 'lowerBack'],
};
/** ayol profilida butun tana: pastki qism oldinda (15 daqiqada — oyoq, dumba, orqa); hajm va tamoyil bir xil */
const FULL_FEMALE: Slot[] = ['legs', 'glutes', 'back', 'chest', 'shoulders', 'core', 'arms'];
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
/** mashq shu fokusda qaysi guruhga kiradi (kirmasa — null) */
function slotOf(ex: Exercise, focus: Focus): Slot | null {
  const m = ex.primary[0];
  if (focus === 'glutes') {
    if (m === 'glutes') return ex.pattern === 'glute' ? 'thrust' : ex.pattern === 'hinge' ? 'hinge' : 'legs';
    if (m === 'hamstrings') return ex.pattern === 'hamIso' ? 'hamIso' : 'hinge';
    // son oldi — faqat o'tirish va hamla (dumba ham ishlaydi); tizza yozish va boldir kirmaydi
    return m === 'quads' && (ex.pattern === 'squat' || ex.pattern === 'lunge') ? 'legs' : null;
  }
  if (focus === 'arms') return m === 'biceps' ? 'biceps' : m === 'triceps' ? 'triceps' : null;
  if (focus === 'core') return m === 'abs' ? 'abs' : m === 'obliques' ? 'obliques' : m === 'lowerBack' ? 'lowerBack' : null;
  return SLOT_OF[m];
}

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

export function quickPick(o: { focus: Focus; minutes: number; equipment: EquipmentId[]; injuries?: Injury[]; shift?: number; list?: Exercise[]; sex?: Profile['sex'] }): QuickPick {
  const sets = setsForMinutes(o.minutes);
  const perEx = sets * MIN_PER_SET;
  const want = Math.max(1, Math.round(o.minutes / perEx));
  const shift = Math.max(0, o.shift ?? 0);
  const order = o.focus === 'full' && o.sex === 'female' ? FULL_FEMALE : ORDER[o.focus];
  // o‘zi tanlaganda RepDB katalogi (lib) olinmaydi — faqat eski rasmli mashq o‘rnini olganlari; foydalanuvchi bergan ro‘yxat (o.list) — o‘zgarishsiz
  const base = (o.list ?? EXERCISES.filter((e) => !e.lib || isSuccessor(e.id))).filter(
    (ex) => ex.kind !== 'stretch' && ex.primary.length > 0 && hasEquipment(ex, o.equipment) && isSafe(ex, { injuries: o.injuries ?? [] }),
  );
  const pools = new Map<Slot, Exercise[]>(
    [...new Set(order)].map((slot) => [
      slot,
      base
        .filter((ex) => slotOf(ex, o.focus) === slot)
        // «Oyoq» guruhida boldir mashqlari oxirida: aks holda jihozsiz profilda yagona oyoq mashqi boldir ko‘tarish bo‘lardi (o‘tirish, hamla emas)
        .sort((a, b) => Number(a.pattern === 'calf') - Number(b.pattern === 'calf') || b.score - a.score || a.level - b.level)
        .slice(0, POOL),
    ]),
  );
  const taken = new Map<Slot, number>();
  const items: QuickItem[] = [];
  // naqsh bo'ylab aylaniladi: har safar shu guruhning navbatdagi mashqi; guruh tugagan bo'lsa — o'tkazib yuboriladi
  for (let moved = true; moved && items.length < want; ) {
    moved = false;
    for (const slot of order) {
      if (items.length >= want) break;
      const list = pools.get(slot)!;
      const k = taken.get(slot) ?? 0;
      if (k >= list.length) continue;
      items.push({ ex: list[(k + shift) % list.length], group: SLOT_NAME[slot] });
      taken.set(slot, k + 1);
      moved = true;
    }
  }
  // «short» — mashq yetmadi (vaqt 5 daqiqa qadam bilan tanlanadi: 40 daqiqada 5 ta mashq ≈ 38 daqiqa — bu yetishmovchilik emas)
  return { items, minutes: Math.round(items.length * perEx), sets, short: items.length < want };
}
