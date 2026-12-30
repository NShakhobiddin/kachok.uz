// Set qatorini surish qoidasi (sof funksiya, testlanadi): o'ngga — bajarildi, chapga — o'chirish.
// Qator enining yarmidan o'tsa yoki tez siltansa (60 px dan ko'p va 0,6 px/ms dan tez) — amal bajariladi.
export function swipeDone(dx: number, width: number, ms: number) {
  if (dx <= 0 || width <= 0) return false;
  return dx >= width * 0.5 || (dx > 60 && dx / Math.max(1, ms) > 0.6);
}

/** barmoq qancha yurganda surish boshlanadi (gorizontal), va qancha vertikal yursa — bu skroll */
export const SWIPE_START = 8;
export const SWIPE_CANCEL_Y = 10;

/**
 * Surish qaysi tomonga boshlandi: 1 — o'ngga, -1 — chapga, 0 — hali emas. Asosan gorizontal harakat: chetdan boshlangan bosh barmoq
 * yoy chizadi (~50° gacha qiyshiq) — u ham hisob; qiyshiq skroll siltovi oxirida |dy| ≤ 0,6·|dx| sharti bilan to'xtatiladi
 */
export function swipeDir(dx: number, dy: number): 1 | -1 | 0 {
  const x = Math.abs(dx);
  if (x < SWIPE_START || x <= Math.abs(dy) * 0.75) return 0;
  return dx > 0 ? 1 : -1;
}
/** o'chirib bo'lmaydigan (yagona) set chapga surilsa — qator ozgina ergashadi va joyiga qaytadi */
export const swipeStuck = (dx: number) => Math.min(44, Math.abs(dx) * 0.3);
