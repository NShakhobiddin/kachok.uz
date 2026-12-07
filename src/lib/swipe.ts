// Set qatorini surib bajarish qoidasi (sof funksiya, testlanadi).
// Qator enining yarmidan o'tsa yoki tez siltansa (60 px dan ko'p va 0,6 px/ms dan tez) — set bajarildi.
export function swipeDone(dx: number, width: number, ms: number) {
  if (dx <= 0 || width <= 0) return false;
  return dx >= width * 0.5 || (dx > 60 && dx / Math.max(1, ms) > 0.6);
}

/** barmoq qancha yurganda surish boshlanadi (gorizontal), va qancha vertikal yursa — bu skroll */
export const SWIPE_START = 8;
export const SWIPE_CANCEL_Y = 10;
