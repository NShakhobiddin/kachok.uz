// AI yordamchilari sozlamalari (ovqat — lib/foodAi.js, «Nima qilib beray?» va ovoz — lib/wishAi.js) — CI `.github/workflows/tgcloud.yml` har joylashda ishga tushiradi:
//   npx tgcloud run endpoints/setupAi "{ key, mode, max, wish, voice }"
//  • key  — Anthropic API kaliti (Secrets → ANTHROPIC_API_KEY). Bo'sh bo'lsa — AI o'chadi va bazadagi kalit ham o'chiriladi.
//  • mode — Variables → AI_FOOD: 'test' — faqat adminlarga (ADMIN_TG_IDS), 'on' — hammaga, boshqasi — o'chiq.
//  • wish — Variables → AI_WISH: gapni tushunish va ovoz; qiymatlari AI_FOOD bilan bir xil.
//  • voice — ElevenLabs API kaliti (Secrets → ELEVENLABS_API_KEY): ovozni matnga aylantirish. Bo'sh bo'lsa — mikrofon tugmasi chiqmaydi.
//  • max  — Variables → AI_FOOD_MAX: hammaga birga bir kunda nechta so'rov (bo'sh — 500).
// Bu fayl tgcloud/ ga faqat `run` paytida nusxalanadi va DEPLOY QILINMAYDI; haqiqiy Mini App chaqiruvi rad etiladi.
import { db, EndpointError } from 'sdk';
import { sql } from 'sdk/db';

const put = (k, v) => db.run(sql`INSERT INTO settings (key, value) VALUES (${k}, ${v}) ON CONFLICT(key) DO UPDATE SET value = excluded.value`);
const del = (k) => db.run(sql`DELETE FROM settings WHERE key = ${k}`);
/** yoqilgan holatlar */
const live = (m) => m === 'test' || m === 'on';

export default async function (input, ctx) {
  if (ctx && ctx.initData && ctx.initData.user) throw new EndpointError('Ruxsat yo‘q', { code: 'FORBIDDEN' });
  const key = String(input.key ?? '').trim();
  const mode = String(input.mode ?? '').trim().toLowerCase();
  const max = String(input.max ?? '').trim();
  const wish = String(input.wish ?? '').trim().toLowerCase();
  const voice = String(input.voice ?? '').trim();
  if (key && !/^[\w-]{20,400}$/.test(key)) throw new EndpointError('key noto‘g‘ri', { code: 'BAD_KEY' });
  if (voice && !/^[\w-]{20,400}$/.test(voice)) throw new EndpointError('voice noto‘g‘ri', { code: 'BAD_KEY' });
  if (![mode, wish].every((m) => ['', 'off', 'test', 'on'].includes(m))) throw new EndpointError('mode, wish: off, test yoki on', { code: 'BAD_MODE' });
  if (max && !/^\d{1,6}$/.test(max)) throw new EndpointError('max: butun son', { code: 'BAD_MAX' });
  if (key) await put('ai_key', key);
  else await del('ai_key');
  if (key && live(mode)) await put('ai_food', mode);
  else await del('ai_food');
  if (voice) await put('voice_key', voice);
  else await del('voice_key');
  if ((key || voice) && live(wish)) await put('ai_wish', wish);
  else await del('ai_wish');
  if (max) await put('ai_max', max);
  else await del('ai_max');
  return { key: key ? 'bor' : 'yo‘q', mode: key && live(mode) ? mode : 'off', max: max || 'standart', voice: voice ? 'bor' : 'yo‘q', wish: (key || voice) && live(wish) ? wish : 'off' };
}
