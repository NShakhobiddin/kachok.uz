// Mini App analitikasi: { events: [{ event, ts, id?, properties? }] } → shu baza (serversiz) + ixtiyoriy GBMetrics.
// src/lib/metrics.ts yuboradi. Foydalanuvchini Telegram tasdiqlaydi (ctx.initData); daromad va bot eventlarini
// Mini App yubora olmaydi. Analitika o'chirilgan bo'lsa (settings.analytics = 'off') — { ok: false, off: true }.
// Bitta foydalanuvchidan sutkasiga ko'pi bilan APP_EVENTS_PER_DAY ta event yoziladi: ortig'i jim tashlanadi (ilova qayta yubormasin —
// xato emas, { ok: true, capped: true }), aks holda bitta akkaunt jurnal va hisoblagichlarni cheksiz to'ldira olardi.
import { countHits, limit, tgUser } from '../lib/social.js';
import { analyticsEnabled, appEvents, recordAndSend } from '../lib/metrics.js';

export const APP_EVENTS_PER_DAY = 3000;

export default async function (input, ctx) {
  const u = tgUser(ctx);
  if (!(await analyticsEnabled())) return { ok: false, off: true };
  await limit(`track:${u.id}`, 600, 3600);
  const events = appEvents(input, ctx.initData);
  if (!events.length) return { ok: true, n: 0 };
  const used = await countHits(`trackev:${u.id}`, 86400, events.length);
  const room = APP_EVENTS_PER_DAY - (used - events.length);
  if (room <= 0) return { ok: true, n: 0, capped: true };
  const kept = room < events.length ? events.slice(0, room) : events;
  await recordAndSend(kept, 'app');
  return { ok: true, n: kept.length, ...(kept.length < events.length ? { capped: true } : {}) };
}
