// Tana xaritasi (Mashqlar → Mushaklar) hisoblari: guruh mashqlari, qism bo'yicha EMG tartibi, haftalik set holati, mos to'plamlar.
import { ACTIVATION } from '../data/activation';
import { AREA_TITLE, BODY_CAT, catMuscles, type AreaId, type BodyCat } from '../data/bodyCats';
import { BODY_GROUP, type BodyGroup } from '../data/bodyGroups';
import { WEEKLY_TARGET } from '../data/catalog';
import { EXERCISE_MAP, EXERCISES, LIB_STRETCHES } from '../data/exercises';
import type { M3 } from '../data/muscles3d';
import { isHomeExercise, ROUTINES, type Routine } from '../data/routines';
import type { Exercise, MuscleId } from '../types';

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
  return rankFor(partKeys(g), g.muscles, list);
}

/** asosiy mushagi shulardan biri bo'lgan mashqlar: avval shu qismlarda EMG bilan o'lchangani (≥ PART_MIN), keyin score bo'yicha */
function rankFor(keys: M3[], muscles: MuscleId[], list: Exercise[]): Exercise[] {
  const rank = new Map<string, number>();
  const out = list.filter((e) => e.primary.some((m) => muscles.includes(m)));
  for (const e of out) {
    const { mvic } = maxAct(e.id, keys);
    rank.set(e.id, mvic >= PART_MIN ? 1000 + mvic : e.score);
  }
  return out.sort((a, b) => rank.get(b.id)! - rank.get(a.id)! || b.score - a.score);
}

/** kuch mashqlari (kardio — o'z bo'limida, tana qismlarida takrorlanmaydi) */
const strength = (list: Exercise[]) => list.filter((e) => e.pattern !== 'cardio');

/** tana qismining bitta guruhi (masalan, «Oyoq va dumba» → «Dumba») mashqlari */
export const catGroupExercises = (g: BodyGroup, list: Exercise[] = EXERCISES): Exercise[] => groupExercises(g, strength(list));

/** tana qismi mashqlari: guruhlaridan birining asosiy mushagini ishlatadi, har mashq bir marta */
export function catExercises(c: BodyCat, list: Exercise[] = EXERCISES): Exercise[] {
  const gs = c.groups.map((id) => BODY_GROUP[id]);
  return rankFor(gs.flatMap(partKeys), catMuscles(c), strength(list));
}

/** plitka yoki qism sahifasi ro'yxati: tana qismi, kardio yoki cho'zilish */
export function areaExercises(id: AreaId): Exercise[] {
  if (id === 'stretch') return [...LIB_STRETCHES].sort((a, b) => b.score - a.score);
  if (id === 'cardio') return EXERCISES.filter((e) => e.pattern === 'cardio').sort((a, b) => b.score - a.score);
  return catExercises(BODY_CAT[id]);
}

export type Place = 'gym' | 'home';
/** zalda hamma mashq bo'ladi; uyda — faqat uy jihozlari bilan bajariladiganlari */
export const inPlace = (e: Exercise, at: Place) => at === 'gym' || isHomeExercise(e);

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

let areaN: Record<Place, Record<AreaId, number>> | null = null;
/** plitkalardagi sonlar: zalda / uyda (mashqlar ro'yxati o'zgarmaydi — bir marta hisoblanadi) */
export function areaCounts(at: Place): Record<AreaId, number> {
  areaN ??= Object.fromEntries(
    (['gym', 'home'] as Place[]).map((p) => [p, Object.fromEntries((Object.keys(AREA_TITLE) as AreaId[]).map((id) => [id, areaExercises(id).filter((e) => inPlace(e, p)).length]))]),
  ) as Record<Place, Record<AreaId, number>>;
  return areaN[at];
}
