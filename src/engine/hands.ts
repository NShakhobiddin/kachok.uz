// Qo'l o'lchovi: ovqat tarozi va jadvalsiz, o'z qo'li bilan o'lchanadi (kaft, musht, hovuch, qoshiq). Kunlik me'yor ham shu o'lchovda.
// Bitta o'lchov qiymati — foods.ts dagi odatiy mahsulotlar o'rtachasi (hands.test.ts tekshiradi):
//   kaft   — 100 g go'sht yoki baliq, 3 ta tuxum, 180 g tvorog
//   musht  — 150 g pishgan guruch, grechka yoki makaron, 70 g non, 200 g kartoshka
//   hovuch — 130 g sabzavot yoki meva
//   qoshiq — 1 osh qoshiq (14 g) yog'
// Usul taxminiy, lekin tarozisiz usullar ichida eng qulayi: Gibson va b., 2016 (doi.org/10.1017/jns.2016.22).

/** [kaft, musht, hovuch, qoshiq] */
export type Hands = [number, number, number, number];
export interface Macro {
  kcal: number;
  p: number;
  f: number;
  c: number;
}

export const HAND_NAMES = ['kaft', 'musht', 'hovuch', 'qoshiq'] as const;
export const HAND: readonly Macro[] = [
  { kcal: 188, p: 26.3, f: 8.4, c: 1.3 },
  { kcal: 183, p: 5.3, f: 0.8, c: 38.9 },
  { kcal: 49, p: 0.8, f: 0.2, c: 12.5 },
  { kcal: 124, p: 0, f: 14, c: 0 },
];
export const NO_HANDS: Hands = [0, 0, 0, 0];

export const addHands = (a: Hands, b: Hands): Hands => [a[0] + b[0], a[1] + b[1], a[2] + b[2], a[3] + b[3]];
export const mulHands = (h: Hands, k: number): Hands => [h[0] * k, h[1] * k, h[2] * k, h[3] * k];

/** Qo'l o'lchovidagi ovqatning kaloriya va makrolari */
export function handsMacro(h: Hands): Macro {
  const s = (k: keyof Macro) => h.reduce((a, n, i) => a + n * HAND[i][k], 0);
  return { kcal: Math.round(s('kcal')), p: Math.round(s('p') * 10) / 10, f: Math.round(s('f') * 10) / 10, c: Math.round(s('c') * 10) / 10 };
}

/**
 * Makrolardan qo'l o'lchoviga: sabzavot (hovuch) makrolardan bilinmaydi — alohida beriladi, qolgani tenglamadan chiqadi.
 * Faqat kaloriya ma'lum bo'lsa (qo'lda kiritilgan) — oddiy aralash ovqatdek bo'linadi: chorak kaft, yarmi musht, chorak qoshiq.
 */
export function macroHands(v: Macro, hovuch = 0): Hands {
  if (v.kcal <= 0) return [0, 0, hovuch, 0];
  if (v.p + v.f + v.c <= 0) return [(v.kcal * 0.25) / HAND[0].kcal, (v.kcal * 0.5) / HAND[1].kcal, 0, (v.kcal * 0.25) / HAND[3].kcal];
  const [K, M, V, Q] = HAND;
  const p = Math.max(0, v.p - hovuch * V.p);
  const c = Math.max(0, v.c - hovuch * V.c);
  // p = k·Kp + m·Mp;  c = k·Kc + m·Mc
  const det = K.p * M.c - M.p * K.c;
  const k = Math.max(0, (p * M.c - c * M.p) / det);
  const m = Math.max(0, (c - k * K.c) / M.c);
  const q = Math.max(0, (v.f - k * K.f - m * M.f - hovuch * V.f) / Q.f);
  return [k, m, hovuch, q];
}

const normCache = new Map<string, Hands>();
/**
 * Kunlik me'yor qo'l o'lchovida: butun sonlar ichidan kaloriya va oqsili eng yaqini (farq 3% dan oshmaydi).
 * Sabzavot kamida 4 hovuch (~500 g). Oqsil kam chiqishi ko'p chiqishidan yomonroq — ikki barobar «jarima».
 */
export function handNorm(np: { kcal: number; protein: number; fat: number }): Hands {
  const key = `${np.kcal}:${np.protein}:${np.fat}`;
  const had = normCache.get(key);
  if (had) return had;
  let best: Hands = [4, 5, 4, 2];
  let bestScore = Infinity;
  for (let k = 2; k <= 12; k++)
    for (let m = 1; m <= 20; m++)
      for (let h = 4; h <= 6; h++)
        for (let q = 1; q <= 10; q++) {
          const kcal = k * HAND[0].kcal + m * HAND[1].kcal + h * HAND[2].kcal + q * HAND[3].kcal;
          const e = Math.abs(kcal / np.kcal - 1);
          if (e > 0.12) continue;
          const rp = (k * HAND[0].p + m * HAND[1].p + h * HAND[2].p) / Math.max(1, np.protein);
          const rf = (k * HAND[0].f + m * HAND[1].f + h * HAND[2].f + q * HAND[3].f) / Math.max(1, np.fat);
          const score = 5 * e + 3 * Math.max(0, 1 - rp) + Math.abs(rp - 1) + 0.8 * Math.abs(rf - 1) + 0.02 * Math.abs(h - 4);
          if (score < bestScore) {
            bestScore = score;
            best = [k, m, h, q];
          }
        }
  normCache.set(key, best);
  return best;
}

/** ko'rsatish uchun yarimgacha yaxlitlash */
export const half = (n: number) => Math.round(n * 2) / 2;
