// «Qo‘llash»: yangi haftalik reja profil va dasturga yoziladi. Avvalgisi eslab qolinadi — «Bugun»da «Bekor qilish» bilan qaytadi.
import { useStore } from '../store/useStore';
import type { Profile } from '../types';

export interface Undo {
  text: string;
  revert: () => void;
}
let waiting: Undo | null = null;

export function applyForever(next: Profile) {
  const { profile, program, weekMoves, body } = useStore.getState();
  useStore.getState().setProfile(next, true);
  waiting = { text: 'Yangi hafta qo‘llandi', revert: () => useStore.setState({ profile, program, weekMoves, body }) };
}
/** «Bugun»dagi «Nima bo‘ldi?» qatori: mashg'ulot sahifasi shu oyna bilan ochiladi (bir marta) */
let help = false;
export const askHelp = () => {
  help = true;
};
export function takeHelp() {
  const v = help;
  help = false;
  return v;
}
/** bir marta o'qiladi (sahifa qayta ochilganda takror chiqmasin) */
export function takeApplied(): Undo | null {
  const u = waiting;
  waiting = null;
  return u;
}
