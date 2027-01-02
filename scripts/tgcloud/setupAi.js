// Ovqat AI yordamchisi sozlamalari — CI `.github/workflows/tgcloud.yml` har joylashda ishga tushiradi:
//   npx tgcloud run endpoints/setupAi "{ key, mode, max }"
//  • key  — Anthropic API kaliti (Secrets → ANTHROPIC_API_KEY). Bo'sh bo'lsa — AI o'chadi va bazadagi kalit ham o'chiriladi.
//  • mode — Variables → AI_FOOD: 'test' — faqat adminlarga (ADMIN_TG_IDS), 'on' — hammaga, boshqasi — o'chiq.
//  • max  — Variables → AI_FOOD_MAX: hammaga birga bir kunda nechta so'rov (bo'sh — 500).
// Bu fayl tgcloud/ ga faqat `run` paytida nusxalanadi va DEPLOY QILINMAYDI; haqiqiy Mini App chaqiruvi rad etiladi.
import { db, EndpointError } from 'sdk';
import { sql } from 'sdk/db';

const put = (k, v) => db.run(sql`INSERT INTO settings (key, value) VALUES (${k}, ${v}) ON CONFLICT(key) DO UPDATE SET value = excluded.value`);
const del = (k) => db.run(sql`DELETE FROM settings WHERE key = ${k}`);

export default async function (input, ctx) {
  if (ctx && ctx.initData && ctx.initData.user) throw new EndpointError('Ruxsat yo‘q', { code: 'FORBIDDEN' });
  const key = String(input.key ?? '').trim();
  const mode = String(input.mode ?? '').trim().toLowerCase();
  const max = String(input.max ?? '').trim();
  if (key && !/^[\w-]{20,400}$/.test(key)) throw new EndpointError('key noto‘g‘ri', { code: 'BAD_KEY' });
  if (!['', 'off', 'test', 'on'].includes(mode)) throw new EndpointError('mode: off, test yoki on', { code: 'BAD_MODE' });
  if (max && !/^\d{1,6}$/.test(max)) throw new EndpointError('max: butun son', { code: 'BAD_MAX' });
  if (key) await put('ai_key', key);
  else await del('ai_key');
  if (key && (mode === 'test' || mode === 'on')) await put('ai_food', mode);
  else await del('ai_food');
  if (max) await put('ai_max', max);
  else await del('ai_max');
  return { key: key ? 'bor' : 'yo‘q', mode: key && (mode === 'test' || mode === 'on') ? mode : 'off', max: max || 'standart' };
}
