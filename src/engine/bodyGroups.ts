// Tana xaritasi (Mashqlar → Mushaklar) hisoblari: guruh mashqlari, qism bo'yicha EMG tartibi, haftalik set holati, mos to'plamlar.
import { ACTIVATION } from '../data/activation';
import type { BodyGroup } from '../data/bodyGroups';
import { WEEKLY_TARGET } from '../data/catalog';
import { EXERCISE_MAP, EXERCISES } from '../data/exercises';
import type { M3 } from '../data/muscles3d';
import { ROUTINES, type Routine } from '../data/routines';
import type { Exercise } from '../types';

/** qism tanlanganda mashq ro'yxatiga kirishi uchun eng kam faollik (% MVIC) */
export const PART_MIN = 40;

/** mashqda shu mushaklarning eng yuqori EMG faolligi (jadvalda yo'q bo'lsa 0) */
export function maxAct(id: string, parts: M3[]): { mvic: number; est: boolean } {
  const a = ACTIVATION[id]?.muscles;
  let best = { mvic: 0, est: false };
  if (!a) return best;
  for (const k of parts) {
    const v = a[k];
    if (v && v.mvic > best.mvic) best = { mvic: v.mvic, est: !!v.est };
  }
  return best;
}

const partKeys = (g: BodyGroup) => g.parts.map(([k]) => k);

/**
 * Guruh mashqlari: asosiy mushagi shu guruhda. Tartib — avval EMG bilan o'lchangani (guruh qismlarida eng yuqori %),
 * keyin qolgani samaradorlik bahosi (score) bo'yicha.
 */
export function groupExercises(g: BodyGroup, list: Exercise[] = EXERCISES): Exercise[] {
  const keys = partKeys(g);
  const rank = new Map<string, number>();
  const out = list.filter((e) => e.primary.some((m) => g.muscles.includes(m)));
  for (const e of out) {
    const { mvic } = maxAct(e.id, keys);
    rank.set(e.id, mvic >= PART_MIN ? 1000 + mvic : e.score);
  }
  return out.sort((a, b) => rank.get(b.id)! - rank.get(a.id)! || b.score - a.score);
}

/** qismni kuchli ishlatadigan mashqlar (≥ PART_MIN % MVIC), kamayish tartibida; o'lchangani teng qiymatda oldinda */
export function partExercises(m: M3, list: Exercise[] = EXERCISES): { ex: Exercise; mvic: number; est: boolean }[] {
  const ids = new Set(list.map((e) => e.id));
  return Object.entries(ACTIVATION)
    .flatMap(([id, a]) => {
      const v = a.muscles[m];
      return v && v.mvic >= PART_MIN && ids.has(id) && EXERCISE_MAP[id] ? [{ ex: EXERCISE_MAP[id], mvic: v.mvic, est: !!v.est }] : [];
    })
    .sort((a, b) => b.mvic - a.mvic || Number(a.est) - Number(b.est) || b.ex.score - a.ex.score);
}

/** «Eng samarali»: guruh qismlaridan birini eng kuchli ishlatadigan mashqlar (har mashq bir marta, eng yuqori qiymati bilan) */
export function bestForGroup(g: BodyGroup, n = 5, list: Exercise[] = EXERCISES): { ex: Exercise; mvic: number; est: boolean; part: M3 }[] {
  const best = new Map<string, { ex: Exercise; mvic: number; est: boolean; part: M3 }>();
  for (const k of partKeys(g))
    for (const r of partExercises(k, list)) {
      const cur = best.get(r.ex.id);
      if (!cur || r.mvic > cur.mvic) best.set(r.ex.id, { ...r, part: k });
    }
  return [...best.values()].sort((a, b) => b.mvic - a.mvic || Number(a.est) - Number(b.est)).slice(0, n);
}

/** shu guruhni nishonlagan tayyor to'plamlar: kamida 2 mashqi guruhni asosiy ishlatadi, ko'pi oldinda */
export function routinesForGroup(g: BodyGroup, n = 3, routines: Routine[] = ROUTINES): Routine[] {
  return routines
    .filter((r) => r.kind !== 'stretch')
    .map((r) => ({ r, hit: r.items.filter((i) => EXERCISE_MAP[i.id]?.primary.some((m) => g.muscles.includes(m))).length }))
    .filter((x) => x.hit >= 2)
    .sort((a, b) => b.hit - a.hit || a.r.items.length - b.r.items.length)
    .slice(0, n)
    .map((x) => x.r);
}

export type WeekState = 'low' | 'ok' | 'high';
export const WEEK_STATE_TEXT: Record<WeekState, string> = { low: 'Kam', ok: 'Me’yorda', high: 'Ko‘p' };

/** shu haftadagi setlar tavsiya oralig'iga nisbatan */
export function weekState(g: BodyGroup, sets: number): { target: [number, number]; state: WeekState } {
  const target = WEEKLY_TARGET[g.vol];
  return { target, state: sets < target[0] ? 'low' : sets > target[1] ? 'high' : 'ok' };
}
