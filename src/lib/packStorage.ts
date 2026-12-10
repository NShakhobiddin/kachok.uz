// Telefon xotirasi (localStorage, ~5 MB) to'lganda holat siqilgan holda saqlanadi (deflate + base64, JSON ~4–6 baravar kichrayadi).
// Oddiy holatda siqilmaydi (tez); faqat yozish sig'may qolganda. O'qishda ikkala ko'rinish ham tushuniladi.
// Store yuklanishidan oldin ham ishlatiladi (tgStorage, ErrorBoundary) — store'ni import qilmaydi.
import { deflateSync, inflateSync, strFromU8, strToU8 } from 'fflate';

const MARK = '\u0001z1:';

export const isPacked = (v: string | null | undefined): v is string => typeof v === 'string' && v.startsWith(MARK);

export function pack(v: string): string {
  const b = deflateSync(strToU8(v), { level: 6 });
  let s = '';
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return MARK + btoa(s);
}

export function unpack(v: string): string {
  const s = atob(v.slice(MARK.length));
  const b = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
  return strFromU8(inflateSync(b));
}

/** Saqlangan qiymat (siqilgan bo'lsa — ochiladi; buzuq bo'lsa — null) */
export function readStored(raw: string | null): string | null {
  if (!isPacked(raw)) return raw;
  try {
    return unpack(raw);
  } catch {
    return null;
  }
}
