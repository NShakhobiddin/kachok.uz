// Mini App analitikasi: { events: [{ event, ts, id?, properties? }] } → GBMetrics (src/lib/metrics.ts yuboradi).
// Foydalanuvchini Telegram tasdiqlaydi (ctx.initData); daromad va bot eventlarini Mini App yubora olmaydi.
// GBMetrics sozlanmagan bo'lsa — { ok: false, off: true } (ilova yuborishni to'xtatadi).
import { EndpointError } from 'sdk';
import { limit } from '../lib/social.js';
import { appEvents, metricsEnabled, sendEvents } from '../lib/metrics.js';

export default async function (input, ctx) {
  const u = ctx && ctx.initData && ctx.initData.user;
  if (!u || !Number.isSafeInteger(u.id) || u.id <= 0) throw new EndpointError('Ilovani Telegram ichida oching', { code: 'NO_USER' });
  if (!(await metricsEnabled())) return { ok: false, off: true };
  await limit(`track:${u.id}`, 600, 3600);
  const events = appEvents(input, ctx.initData);
  const ok = events.length ? await sendEvents(events, 'app') : true;
  return { ok, n: events.length };
}
