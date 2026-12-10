// Kuchsiz qurilmani aniqlash: html.lite — oyna (blur) effektlari o'chadi (src/styles/glass.css).
// iPhone'lar blur'ni GPU'da yengil chizadi, shuning uchun faqat Android va «trafikni tejash» rejimi tekshiriladi.
// Telegram Android foydalanuvchi agentida qurilma sinfi bor: «...; SDK 33; LOW)» / AVERAGE / HIGH.

type Nav = Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };

export function isLowEnd(nav: Nav = navigator): boolean {
  const ua = nav.userAgent || '';
  if (nav.connection?.saveData) return true;
  const tg = /Telegram-Android\/[^(]*\([^)]*;\s*(LOW|AVERAGE|HIGH)\)/i.exec(ua)?.[1]?.toUpperCase();
  if (tg === 'LOW') return true;
  if (tg === 'HIGH' || !/Android/i.test(ua)) return false;
  const mem = nav.deviceMemory ?? 8;
  const cores = nav.hardwareConcurrency || 8;
  return mem <= 3 || cores <= 4 || (tg === 'AVERAGE' && mem <= 4);
}

export function applyPerfMode() {
  try {
    if (isLowEnd()) document.documentElement.classList.add('lite');
  } catch {
    /* navigator yo'q (test muhiti) */
  }
}
