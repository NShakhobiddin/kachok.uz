// Tez mashg'ulot (GYMbos 09): fokus (butun tana / yuqori / pastki / dumba / qo'l / qorin), vaqt (15–60 daqiqa) va jihozga qarab mashqlar.
// Har set ~2,5 daqiqa (bajarish + dam): 3 setli mashq ~7,5 daqiqa, 30 daqiqa — 4 ta mashq. 15 daqiqada 2 setdan —
// 3 ta mashq (oyoq, ko'krak, orqa), aks holda butun tana uchun atigi 2 ta mashq chiqardi. Mashqlar guruhlardan navbat bilan olinadi (oyoq, ko'krak, orqa...),
// har guruhda eng samaralisidan boshlab; «Boshqasi» (shift) har guruhda keyingisini oladi. Jihoz yetmasa — kamroq
// mashq va haqiqiy daqiqa qaytadi (short). Tor fokusda (dumba, qo'l, qorin) guruhlar naqsh bo'yicha takrorlanadi:
// dumba — ko'prik/itarish, egilish, o'tirish yoki hamla, son orqasi (uch yo'nalish: Contreras 2015 uslubi).
//
// Tayyor to'plamlar bilan bir xil qoidalar (engine/rules.ts):
// · og'riq yoki sog'liq so'rovnomasiga to'g'ri kelmaydigan mashq kirmaydi, ehtiyotkorlik talab qiladigani — mosrog'i bo'lmasagina;
// · daraja: 3-darajali — faqat tajribaliga, boshlovchiga yuqori xavfli shtanga mashqi yo'q;
// · guruhda avval o'z harakati (orqa — tortish, yelka ko'tarish emas) va ko'p bo'g'imli mashq; bir xil harakat ketma-ket takrorlanmaydi;
// · og'ir shtanga (risk 3) — 30 daqiqagacha bitta, uzunroqda ikkitadan oshmaydi;
// · asosiy mashq yetmasa — katalogdan (RepDB) oddiy va xavfsizi bilan to'ldiriladi.
import { EXERCISES } from '../data/exercises';
import { isSuccessor } from '../data/retired';
import { riskOf } from '../data/safety';
import { hasEquipment } from '../engine/program';
import { allowed, cautionPenalty, riskyForPain, tooHard } from '../engine/rules';
import type { EquipmentId, Exercise, Injury, Level, MuscleId, Pattern, Profile } from '../types';

export type Focus = 'full' | 'upper' | 'lower' | 'glutes' | 'arms' | 'core';
export const FOCI: Focus[] = ['full', 'upper', 'lower', 'glutes', 'arms', 'core'];
export const FOCUS_NAME: Record<Focus, string> = { full: 'Butun tana', upper: 'Yuqori', lower: 'Pastki', glutes: 'Dumba', arms: 'Qo‘l', core: 'Qorin' };
/** qism tugmasi ostidagi izoh: qaysi mushaklar */
export const FOCUS_HINT: Record<Focus, string> = { full: 'hammasi bir oz', upper: 'ko‘krak, orqa, yelka', lower: 'son, dumba, boldir', glutes: 'dumba va son orqasi', arms: 'bitseps, triseps', core: 'press va bel' };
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

/** aniq mushaklar («ko'krak va triseps»): «AI bilan tuzish»da fokus o'rniga beriladi */
export type QuickPart = 'legs' | 'glutes' | 'chest' | 'back' | 'shoulders' | 'biceps' | 'triceps' | 'core';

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
  biceps: 'Bitseps',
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
/** «parts» berilganda: qo'l — bitseps va triseps alohida, qolgani odatdagi guruhlar (bilak kirmaydi) */
const partSlot = (ex: Exercise): Slot | null => {
  const m = ex.primary[0];
  return m === 'biceps' || m === 'triceps' ? m : m === 'forearms' ? null : SLOT_OF[m];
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

/** guruhning o'z harakatlari: avval shular, qolgani (trapetsiya, bel, boldir…) — faqat shular topilmasa */
const MAIN: Partial<Record<Slot, Pattern[]>> = {
  legs: ['squat', 'lunge', 'quadIso'],
  chest: ['hPush', 'iPush', 'fly'],
  back: ['hPull', 'vPull'],
  shoulders: ['vPush', 'lateral', 'rearDelt'],
  glutes: ['glute', 'hinge', 'lunge', 'squat', 'hamIso'],
  arms: ['biceps', 'triceps'],
};
/** guruhda shundan kam asosiy mashq qolsa — katalogdan to'ldiriladi */
const FILL_BELOW = 3;
/** bitta mashg'ulotda og'ir shtanga mashqlari (risk 3) chegarasi */
const heavyMax = (minutes: number) => (minutes <= 30 ? 1 : 2);
const heavy = (ex: Exercise) => (riskOf(ex) ?? 1) >= 3;

export interface QuickOpts {
  focus: Focus;
  /** faqat shu mushaklar (berilsa — fokus hisobga olinmaydi) */
  parts?: QuickPart[];
  minutes: number;
  equipment: EquipmentId[];
  injuries?: Injury[];
  /** sog'liq so'rovnomasi javoblari (PAR-Q) — profildan */
  healthFlags?: string[];
  level?: Level;
  shift?: number;
  list?: Exercise[];
  sex?: Profile['sex'];
}

export function quickPick(o: QuickOpts): QuickPick {
  const sets = setsForMinutes(o.minutes);
  const perEx = sets * MIN_PER_SET;
  const want = Math.max(1, Math.round(o.minutes / perEx));
  const shift = Math.max(0, o.shift ?? 0);
  const parts = o.parts?.length ? o.parts : undefined;
  const order: Slot[] = parts ?? (o.focus === 'full' && o.sex === 'female' ? FULL_FEMALE : ORDER[o.focus]);
  const who = { injuries: o.injuries ?? [], healthFlags: o.healthFlags ?? [] };
  const level = o.level ?? 'intermediate';
  const base = (o.list ?? EXERCISES).filter(
    (ex) => ex.kind !== 'stretch' && ex.pattern !== 'mobility' && ex.pattern !== 'cardio' && ex.primary.length > 0 && hasEquipment(ex, o.equipment) && allowed(ex, who) && !tooHard(ex, level) && !riskyForPain(ex, who),
  );
  // foydalanuvchi bergan ro'yxat (o.list) — o'zgarishsiz; aks holda RepDB katalogi faqat to'ldirish uchun (eski rasmli mashq o'rnini olganlari — asosiy)
  const extra = (ex: Exercise) => !o.list && !!ex.lib && !isSuccessor(ex.id);
  // baho: mashq samaradorligi; boshlovchiga murakkabrog'i orqada (o'z vazni bilan — ko'proq: og'irlikni kamaytirib bo'lmaydi), trenajyor va
  // gantel oldinda; ehtiyotkorlik kerak bo'lsa — orqaga; katalogdagisi teng bo'lsa — asosiysidan keyin
  const novice = (ex: Exercise) => (ex.level > 1 ? (ex.loadType === 'bodyweight' ? -4.5 : -1.5) : 0) + (ex.loadType === 'machine' || ex.loadType === 'dumbbell' ? 1 : 0);
  const fit = (ex: Exercise) => ex.score + (level === 'beginner' ? novice(ex) : 0) - cautionPenalty(ex, who) - (extra(ex) ? 1 : 0);
  const isMain = (ex: Exercise, slot: Slot) => MAIN[slot]?.includes(ex.pattern) ?? true;
  const best = (list: Exercise[]) => [...list].sort((a, b) => fit(b) - fit(a) || a.level - b.level);
  const pools = new Map<Slot, Exercise[]>(
    [...new Set(order)].map((slot) => {
      const all = base.filter((ex) => (parts ? partSlot(ex) : slotOf(ex, o.focus)) === slot);
      const own = all.filter((ex) => !extra(ex) && isMain(ex, slot));
      // ko'p bo'g'imlisi faqat qiyin o'z vazni mashqi bo'lsa ham (gantel bor, lekin yelkaga — pike otjimaniya) katalogdan qidiriladi
      const solid = own.some((ex) => ex.mechanics === 'compound' && !(ex.loadType === 'bodyweight' && ex.level > 1));
      const more = own.length < FILL_BELOW || (!!MAIN[slot] && !solid) ? all.filter((ex) => extra(ex) && isMain(ex, slot) && !heavy(ex) && ex.score > 2) : [];
      const main = [...own, ...more];
      // «Qo'l» jihozsiz yoki turnikda: yakkalovchi mashq kam — bitseps yoki triseps asosiy ishlaydigan otjimaniya va tortilish ham kiradi
      if ((o.focus === 'arms' || parts) && (slot === 'biceps' || slot === 'triceps') && main.length < FILL_BELOW)
        main.push(...base.filter((ex) => !main.includes(ex) && (ex.primary as string[]).includes(slot) && (ex.pattern === 'hPush' || ex.pattern === 'vPull') && !heavy(ex)));
      return [slot, best(main.length ? main : all.filter((ex) => !extra(ex))).slice(0, POOL)];
    }),
  );
  const items: QuickItem[] = [];
  const used = new Set<string>();
  const seen = new Map<Slot, number>();
  const same = new Map<Pattern, number>();
  let hard = 0;
  /** guruhdan navbatdagi mashq: bir xil harakat takrorlanmasin, guruhning birinchisi — ko'p bo'g'imli, og'ir shtanga chegarada */
  const next = (slot: Slot): Exercise | undefined => {
    const pool = pools.get(slot)!;
    const n = pool.length;
    const k = seen.get(slot) ?? 0;
    const left = pool
      .map((_, i) => pool[(i + shift) % n])
      .filter((ex) => !used.has(ex.id) && !(heavy(ex) && hard >= heavyMax(o.minutes)));
    const first = k === 0 && !!MAIN[slot];
    // dumba guruhida ko'prikcha (yakkalovchi) ham teng: hamla va o'tirish — «Oyoq»da, bu yerda faqat boshqasi qolmasa
    const compound = first && slot !== 'glutes' && left.some((ex) => ex.mechanics === 'compound');
    const legsMove = (ex: Exercise) => ex.pattern === 'squat' || ex.pattern === 'lunge';
    // oyoqning birinchisi — imkon qadar o'tirish (hamla emas): asosiy va o'rganish osonroq harakat
    const place = (ex: Exercise) => (first && slot === 'legs' && ex.pattern !== 'squat' ? 2.5 : slot === 'glutes' && legsMove(ex) ? 15 : 0);
    const cost = (ex: Exercise, i: number) => (same.get(ex.pattern) ?? 0) * 20 + (compound && ex.mechanics !== 'compound' ? 10 : 0) + place(ex) + i;
    return left.map((ex, i) => ({ ex, c: cost(ex, i) })).sort((a, b) => a.c - b.c)[0]?.ex;
  };
  // naqsh bo'ylab aylaniladi: har safar shu guruhning navbatdagi mashqi; guruh tugagan bo'lsa — o'tkazib yuboriladi
  for (let moved = true; moved && items.length < want; ) {
    moved = false;
    for (const slot of order) {
      if (items.length >= want) break;
      const ex = next(slot);
      if (!ex) continue;
      items.push({ ex, group: SLOT_NAME[slot] });
      used.add(ex.id);
      seen.set(slot, (seen.get(slot) ?? 0) + 1);
      same.set(ex.pattern, (same.get(ex.pattern) ?? 0) + 1);
      if (heavy(ex)) hard++;
      moved = true;
    }
  }
  // «short» — mashq yetmadi (vaqt 5 daqiqa qadam bilan tanlanadi: 40 daqiqada 5 ta mashq ≈ 38 daqiqa — bu yetishmovchilik emas)
  return { items, minutes: Math.round(items.length * perEx), sets, short: items.length < want };
}
