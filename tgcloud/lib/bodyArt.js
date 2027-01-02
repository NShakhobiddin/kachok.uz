// Kun kartasidagi tana rasmi (lib/dayCard.js): kunning mashqlari qaysi mushaklarni ishlatsa, shunga eng yaqin tayyor rasm tanlanadi.
// Rasmlar — public/bot/<m|f>-<nom>.jpg (npx vite-node scripts/tgcloud/genBodyArt.tsx — shu ro'yxatdan chizadi).
import { EX_MUSCLES, MUSCLE_KEYS } from './exmuscles.js';

/** yordamchi mushak — xira yonadi */
export const DIM = 0.35;
/** rasmlar: to'liq yongan (on) va xira (dim) mushaklar */
export const ARTS = {
  full: { on: ['chest', 'frontDelts', 'lats', 'upperBack', 'quads', 'glutes', 'hamstrings'], dim: ['sideDelts', 'rearDelts', 'triceps', 'biceps', 'abs'] },
  upper: { on: ['chest', 'frontDelts', 'sideDelts', 'lats', 'upperBack', 'biceps', 'triceps'], dim: ['rearDelts', 'forearms', 'traps'] },
  lower: { on: ['quads', 'glutes', 'hamstrings'], dim: ['calves', 'adductors', 'lowerBack'] },
  legscore: { on: ['quads', 'glutes', 'hamstrings', 'calves', 'abs'], dim: ['obliques', 'adductors', 'lowerBack'] },
  glutes: { on: ['glutes', 'hamstrings'], dim: ['quads', 'adductors', 'lowerBack'] },
  quads: { on: ['quads'], dim: ['glutes', 'adductors'] },
  push: { on: ['chest', 'frontDelts', 'sideDelts', 'triceps'], dim: [] },
  pull: { on: ['lats', 'upperBack', 'rearDelts', 'biceps'], dim: ['traps', 'forearms'] },
  chest: { on: ['chest'], dim: ['frontDelts', 'triceps'] },
  back: { on: ['lats', 'upperBack'], dim: ['traps', 'biceps', 'rearDelts', 'lowerBack'] },
  chestback: { on: ['chest', 'lats', 'upperBack'], dim: ['frontDelts', 'triceps', 'biceps', 'rearDelts'] },
  shoulders: { on: ['frontDelts', 'sideDelts', 'rearDelts'], dim: ['traps', 'triceps'] },
  arms: { on: ['biceps', 'triceps'], dim: ['forearms'] },
  delts: { on: ['frontDelts', 'sideDelts', 'rearDelts', 'biceps', 'triceps'], dim: ['forearms', 'traps'] },
  core: { on: ['abs', 'obliques'], dim: ['lowerBack'] },
};
/** dam kuni yoki mushaksiz mashqlar (kardio) — yonmagan tana */
export const REST_ART = 'rest';

/** mashqlar → mushak og'irligi: asosiy — 1, yordamchi — DIM, setlar soniga ko'paytiriladi */
function loadOf(exercises) {
  const v = {};
  for (const pe of exercises) {
    const code = pe && EX_MUSCLES[pe.exerciseId];
    if (!code) continue;
    const sets = Number(pe.sets) > 0 ? Number(pe.sets) : 3;
    code.split('|').forEach((part, i) => {
      for (const ch of part) {
        const k = MUSCLE_KEYS[ch.charCodeAt(0) - 97];
        v[k] = (v[k] ?? 0) + sets * (i ? DIM : 1);
      }
    });
  }
  return v;
}

/** kun → rasm nomi (eng o'xshashi; o'xshashlik — vektorlar orasidagi burchak kosinusi) */
export function artOf(exercises) {
  const day = loadOf(Array.isArray(exercises) ? exercises : []);
  const len = Math.hypot(...Object.values(day));
  if (!len) return REST_ART;
  let best = REST_ART;
  let top = 0;
  for (const [name, a] of Object.entries(ARTS)) {
    const sum = a.on.reduce((s, k) => s + (day[k] ?? 0), 0) + DIM * a.dim.reduce((s, k) => s + (day[k] ?? 0), 0);
    const sim = sum / (len * Math.sqrt(a.on.length + DIM * DIM * a.dim.length));
    if (sim > top) {
      top = sim;
      best = name;
    }
  }
  return best;
}
