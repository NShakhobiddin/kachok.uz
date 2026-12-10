// Ilova bo'ylab his: bitta joydan ovoz va tebranish (sozlamalardagi «Ovoz» va «Tebranish»ga bo'ysunadi).
// Qoidalar: oddiy bosish va tanlov — faqat yengil tebranish (ovozsiz, charchatmasin);
// muhim voqea (set, qo'shish, suv, boshlash, yakun, rekord) — yumshoq qo'ng'iroqcha ovoz + tebranish.
import { useStore } from '../store/useStore';
import { chime, type Chime } from './sound';
import { haptic, type HapticKind } from './telegram';

const MAP = {
  /** ± tugma, qator surilib yarmidan o'tdi */
  tap: { h: 'tick' },
  /** tanlov o'zgardi: kun, variant, tab, kayfiyat */
  select: { h: 'select' },
  /** almashtirgich yoqildi/o'chdi */
  toggle: { h: 'tick' },
  set: { s: 'set', h: 'set' },
  exercise: { s: 'exercise', h: 'exercise' },
  record: { s: 'record', h: 'record' },
  rest: { s: 'rest', h: 'done' },
  countdown: { s: 'countdown', h: 'tick' },
  add: { s: 'add', h: 'add' },
  water: { s: 'water', h: 'water' },
  success: { s: 'success', h: 'add' },
  start: { s: 'start', h: 'start' },
  finish: { s: 'finish', h: 'finish' },
  warn: { s: 'warn', h: 'warn' },
  remove: { h: 'remove' },
  like: { s: 'like', h: 'tick' },
} satisfies Record<string, { s?: Chime; h?: HapticKind }>;

export type Fx = keyof typeof MAP;

export function fx(kind: Fx) {
  const { sound, vibrate } = useStore.getState().settings;
  const m: { s?: Chime; h?: HapticKind } = MAP[kind];
  if (vibrate && m.h) haptic(m.h);
  if (sound && m.s) chime(m.s);
}
