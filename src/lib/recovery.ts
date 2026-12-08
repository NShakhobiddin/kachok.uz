// Tiklanish xaritasi uchun bitta jumla: qaysi qism tayyor, qaysi biriga yana dam kerak.
// Qiymatlar muscleRecovery() dan (src/engine/stats.ts): 1 — to'liq tiklangan, 0 — juda charchagan.
import type { MuscleId } from '../types';

/** BodyMap2D bilan bir xil chegaralar: ≥ 0,8 — tayyor, 0,45–0,8 — tiklanmoqda, pastrog'i — charchagan */
export const READY = 0.8;
export const RECOVERING = 0.45;

// muscleRecovery() modeli: tiklanish = 1 − charchoq / 8, charchoq 36 soatda yarmiga tushadi
const FULL = 8;
const HALF_H = 36;

/** Tayyor (≥ 0,8) bo'lishigacha taxminiy soat */
export function hoursToReady(r: number): number {
  const fatigue = FULL * (1 - Math.min(1, Math.max(0, r)));
  const limit = FULL * (1 - READY);
  return fatigue <= limit ? 0 : HALF_H * Math.log2(fatigue / limit);
}

interface Part {
  name: string;
  /** jo'nalish kelishigi: «…ga dam bering» */
  dat: string;
  muscles: MuscleId[];
}
const REGIONS: (Part & { parts: Part[] })[] = [
  {
    name: 'yuqori tana',
    dat: 'yuqori tanaga',
    muscles: [],
    parts: [
      { name: 'orqa', dat: 'orqaga', muscles: ['lats', 'upperBack', 'traps'] },
      { name: 'ko‘krak', dat: 'ko‘krakka', muscles: ['chest'] },
      { name: 'yelka', dat: 'yelkaga', muscles: ['frontDelts', 'sideDelts', 'rearDelts'] },
      { name: 'bitseps', dat: 'bitsepsga', muscles: ['biceps', 'forearms'] },
      { name: 'triseps', dat: 'trisepsga', muscles: ['triceps'] },
    ],
  },
  {
    name: 'oyoqlar',
    dat: 'oyoqlarga',
    muscles: [],
    parts: [
      { name: 'son oldi', dat: 'son oldiga', muscles: ['quads', 'adductors'] },
      { name: 'son orqasi', dat: 'son orqasiga', muscles: ['hamstrings'] },
      { name: 'dumba', dat: 'dumbaga', muscles: ['glutes'] },
      { name: 'boldir', dat: 'boldirga', muscles: ['calves'] },
    ],
  },
  {
    name: 'press va bel',
    dat: 'press va belga',
    muscles: [],
    parts: [
      { name: 'press', dat: 'pressga', muscles: ['abs', 'obliques'] },
      { name: 'bel', dat: 'belga', muscles: ['lowerBack'] },
    ],
  },
];
/** press va bel — ro'yxatda doim alohida («…, press va belga»), «va» ikki marta takrorlanmasin */
const CORE = REGIONS[2];

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** «a, b va c» (oxirgisida o'zi «va» bo'lsa — vergul: «oyoqlar, press va bel») */
const list = (xs: string[]) => {
  if (xs.length < 2) return xs[0] ?? '';
  const last = xs[xs.length - 1];
  return `${xs.slice(0, -1).join(', ')}${last.includes(' va ') ? ', ' : ' va '}${last}`;
};
/** «a, b va c-ga»: kelishik faqat oxirgisida */
const listDat = (xs: Part[]) => list([...xs.slice(0, -1).map((x) => x.name), xs[xs.length - 1].dat]);

export interface RecoverySummary {
  title: string;
  text: string;
  /** charchagan yoki tiklanayotgan qismlar soni */
  resting: number;
}

/** «Yuqori tana tayyor.» + «Oyoqlarga yana 2 kun dam bering.» */
export function recoverySummary(rec: Partial<Record<MuscleId, number>>): RecoverySummary {
  const val = (m: MuscleId) => rec[m] ?? 1;
  const rows = REGIONS.map((reg) => {
    const parts = reg.parts.map((p) => ({ ...p, min: Math.min(...p.muscles.map(val)), hours: Math.max(...p.muscles.map((m) => hoursToReady(val(m)))) }));
    const tired = parts.filter((p) => p.min < READY);
    return { reg, parts, tired, ready: parts.filter((p) => p.min >= READY) };
  });
  const tired = rows.flatMap((r) => r.tired);
  if (!tired.length) return { title: 'Hammasi tayyor', text: 'Barcha mushaklar tiklangan — istalgan mashg‘ulot mos.', resting: 0 };

  const hours = Math.max(...tired.map((p) => p.hours));
  const when = hours < 18 ? 'ertagacha' : `yana ${Math.max(1, Math.round(hours / 24))} kun`;
  const readyParts = rows.flatMap((r) => r.ready.map((p) => p.name));
  const some = (xs: string[]) => (xs.length <= 3 ? list(xs) : `${xs.slice(0, 2).join(', ')} va boshqalar`);
  // ko'pchiligi hali tiklanmoqda (masalan, butun tana mashg'ulotidan keyin)
  if (tired.length > readyParts.length) {
    const text = readyParts.length ? `${cap(some(readyParts))} tayyor, qolganiga ${when} dam bering.` : `Butun tanaga ${when} dam bering.`;
    return { title: 'Tana tiklanmoqda', text, resting: tired.length };
  }

  // dam kerak: butun qism charchagan bo'lsa — qism nomi, aks holda mushak guruhlari; eng charchagani oldin, ko'pi bilan 3 ta
  const rest = rows
    .flatMap((r): (Part & { min: number })[] => (!r.tired.length ? [] : r.ready.length || r.reg === CORE ? r.tired : [{ ...r.reg, min: Math.min(...r.tired.map((p) => p.min)) }]))
    .sort((a, b) => a.min - b.min);
  const restText = rest.length > 3 ? `${rest.slice(0, 2).map((p) => p.name).join(', ')} va boshqalarga` : listDat(rest);

  // tayyor: butun yuqori tana yoki oyoqlar bo'lsa — qism nomi; aks holda guruhlar («orqa, yelka va boshqalar»)
  const readyRegions = rows.filter((r) => !r.tired.length).map((r) => r.reg);
  const title = readyRegions.length > 1 || (readyRegions.length === 1 && readyRegions[0] !== CORE) ? list(readyRegions.map((r) => r.name)) : some(readyParts);
  return { title: `${cap(title)} tayyor`, text: `${cap(restText)} ${when} dam bering.`, resting: tired.length };
}
