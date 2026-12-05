// Mini App analitikasi: { events: [{ event, ts, id?, properties? }] } → shu baza (serversiz) + ixtiyoriy GBMetrics.
// src/lib/metrics.ts yuboradi. Foydalanuvchini Telegram tasdiqlaydi (ctx.initData); daromad va bot eventlarini
// Mini App yubora olmaydi. Analitika o'chirilgan bo'lsa (settings.analytics = 'off') — { ok: false, off: true }.
import { EndpointError } from 'sdk';
import { limit } from '../lib/social.js';
import { analyticsEnabled, appEvents, recordAndSend } from '../lib/metrics.js';

export default async function (input, ctx) {
  const u = ctx && ctx.initData && ctx.initData.user;
  if (!u || !Number.isSafeInteger(u.id) || u.id <= 0) throw new EndpointError('Ilovani Telegram ichida oching', { code: 'NO_USER' });
  if (!(await analyticsEnabled())) return { ok: false, off: true };
  await limit(`track:${u.id}`, 600, 3600);
  const events = appEvents(input, ctx.initData);
  await recordAndSend(events, 'app');
  return { ok: true, n: events.length };
}
