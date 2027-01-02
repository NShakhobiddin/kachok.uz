export const DAYS = ['Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba', 'Yakshanba'];
export const DAYS_SHORT = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'];
export const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];

/** Dushanba = 0 */
export function weekdayIdx(d = new Date()): number {
  return (d.getDay() + 6) % 7;
}

export function isoDate(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function startOfWeek(d = new Date()): Date {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() - weekdayIdx(x));
  return x;
}

export function addDays(d: Date, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

/** shu hafta kunlariga (0 = Dushanba) to'g'ri keladigan eng yaqin n ta sana, bugunning o'zi ham kiradi */
export function datesOn(weekdays: number[], n: number, from = new Date()): Date[] {
  const on = new Set(weekdays);
  const out: Date[] = [];
  // kunlar bo'sh bo'lsa — cheksiz aylanmasin
  for (let i = 0; out.length < n && i < n * 7; i++) {
    const d = addDays(from, i);
    if (on.has(weekdayIdx(d))) out.push(d);
  }
  return out;
}

export function fmtDate(iso: string | Date, withYear = false): string {
  const d = typeof iso === 'string' ? new Date(iso.length === 10 ? iso + 'T00:00:00' : iso) : iso;
  return `${d.getDate()}-${MONTHS[d.getMonth()]}${withYear ? ` ${d.getFullYear()}` : ''}`;
}

export function fmtDuration(min: number): string {
  const m = Math.round(min);
  if (m < 60) return `${m} daq`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r ? `${h} soat ${r} daq` : `${h} soat`;
}

/** taxminiy davomiylik oddiy so'z bilan: «45 daqiqa», «1 soat», «1,5 soat» (5 daqiqaga, soat — yarimga yaxlitlanadi) */
export function fmtAbout(min: number): string {
  const m = Math.max(5, Math.round(min / 5) * 5);
  if (m < 60) return `${m} daqiqa`;
  const h = Math.round(min / 30) / 2;
  return `${String(h).replace('.', ',')} soat`;
}

export function fmtClock(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}

/** "15:05" (qurilma vaqti) */
export const clock = (d = new Date()) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
export const isClock = (v: unknown): v is string => typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);

export function daysBetween(a: Date, b: Date): number {
  return Math.round((startDay(b).getTime() - startDay(a).getTime()) / 86400000);
}

function startDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function greeting(d = new Date()): string {
  const h = d.getHours();
  if (h < 5) return 'Xayrli tun';
  if (h < 11) return 'Xayrli tong';
  if (h < 17) return 'Xayrli kun';
  return 'Xayrli kech';
}
