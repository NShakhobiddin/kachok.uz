// Mashq → mushaklari, qisqa yozuvda (bot kartasidagi tana rasmini tanlash uchun: tgcloud/lib/bodyArt.js).
// Har mushak — bitta harf (keys dagi o'rni): «asosiylari|yordamchilari», masalan "a|bf".
import { EXERCISE_MAP } from '../../src/data/exercises';
import type { MuscleId } from '../../src/types';

const KEYS: MuscleId[] = ['chest', 'frontDelts', 'sideDelts', 'rearDelts', 'biceps', 'triceps', 'forearms', 'traps', 'lats', 'upperBack', 'lowerBack', 'abs', 'obliques', 'glutes', 'quads', 'hamstrings', 'adductors', 'calves'];
const code = (l: readonly MuscleId[]) => [...new Set(l)].map((m) => String.fromCharCode(97 + KEYS.indexOf(m))).sort().join('');

export function exMuscles(): { keys: MuscleId[]; map: Record<string, string> } {
  const map: Record<string, string> = {};
  for (const e of Object.values(EXERCISE_MAP).sort((a, b) => a.id.localeCompare(b.id))) {
    // kardio va cho'zilish tana rasmini o'zgartirmaydi
    if (e.pattern === 'cardio' || e.kind === 'stretch') continue;
    map[e.id] = `${code(e.primary)}|${code(e.secondary.filter((m) => !e.primary.includes(m)))}`;
  }
  return { keys: KEYS, map };
}
