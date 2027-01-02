// «Yana nima yesam?»: kun oxirigacha qaysi guruhdan qancha qolgani va guruhlar tartibi.
import { half, type Hands } from './hands';

/** Qolgani (yarimgacha yaxlit) — Kundalikdagi hisoblagichlar bilan bir xil son chiqadi; me'yordan oshsa — nol */
export const handsLeft = (norm: Hands, eaten: Hands): Hands => norm.map((n, i) => Math.max(0, n - half(eaten[i]))) as Hands;

/** Odatdagi tartib: oqsil, sabzavot, don, yog' */
export const GROUP_ORDER: readonly number[] = [0, 2, 1, 3];

/** Eng ko'p yetishmayotgani tepada. Yog' doim pastroqda (ko'pi ovqatning o'zida bor), to'lgan guruhlar — oxirida */
export function groupOrder(norm: Hands, eaten: Hands): number[] {
  const left = handsLeft(norm, eaten);
  const rank = (i: number) => (left[i] <= 0 ? 2 : i === 3 ? 1 : 0);
  return [...GROUP_ORDER].sort((a, b) => rank(a) - rank(b) || left[b] / norm[b] - left[a] / norm[a] || GROUP_ORDER.indexOf(a) - GROUP_ORDER.indexOf(b));
}
