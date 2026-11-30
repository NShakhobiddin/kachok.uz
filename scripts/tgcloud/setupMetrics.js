// GBMetrics (analitika va CRM) ulanishi — CI `.github/workflows/tgcloud.yml` ishga tushiradi:
//   npx tgcloud run endpoints/setupMetrics "{ url: '<GBM_URL>', key: '<GBM_BOT_KEY>' }"
// Manzil va kalit `settings` jadvaliga yoziladi (repoda kalit saqlanmaydi). Bo'sh url — ulanish o'chiriladi.
// Bu fayl tgcloud/ ga faqat `run` paytida nusxalanadi va DEPLOY QILINMAYDI; haqiqiy Mini App chaqiruvi rad etiladi.
import { db, EndpointError } from 'sdk';
import { sql } from 'sdk/db';

export default async function (input, ctx) {
  if (ctx && ctx.initData && ctx.initData.user) throw new EndpointError('Ruxsat yo‘q', { code: 'FORBIDDEN' });
  const url = typeof input.url === 'string' ? input.url.trim().replace(/\/+$/, '') : '';
  const key = typeof input.key === 'string' ? input.key.trim() : '';
  if (!url) {
    await db.run(sql`DELETE FROM settings WHERE key IN ('gbm_url', 'gbm_key')`);
    return { metrics: 'off' };
  }
  if (!/^https:\/\/[A-Za-z0-9.-]+(:\d+)?(\/[A-Za-z0-9._~/-]*)?$/.test(url)) throw new EndpointError('url https:// bilan boshlansin', { code: 'BAD_URL' });
  if (key.length < 16 || key.length > 200) throw new EndpointError('key noto‘g‘ri', { code: 'BAD_KEY' });
  for (const [k, v] of [['gbm_url', url], ['gbm_key', key]]) {
    await db.run(sql`INSERT INTO settings (key, value) VALUES (${k}, ${v}) ON CONFLICT(key) DO UPDATE SET value = excluded.value`);
  }
  return { metrics: 'on', url };
}
