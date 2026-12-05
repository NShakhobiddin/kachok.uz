// Analitika sozlamalari — CI `.github/workflows/tgcloud.yml` har joylashda ishga tushiradi:
//   npx tgcloud run endpoints/setupAnalytics "{ admins, analytics, url, key }"
//  • admins    — /admin sahifasini ko'ra oladigan Telegram ID lar (vergul bilan; repo Variables → ADMIN_TG_IDS).
//                Bo'sh — admin yo'q (hisobotlar yopiq). Har joylashda shu qiymat bilan almashtiriladi.
//  • analytics — 'off' bo'lsa harakatlar yozilmaydi (repo Variables → ANALYTICS=off). Standart — yoqilgan.
//  • url, key  — ixtiyoriy GBMetrics serveri (Variables → GBM_URL, Secrets → GBM_BOT_KEY). url='off' — uzish,
//                bo'sh — o'zgarishsiz qoldiriladi.
// Bu fayl tgcloud/ ga faqat `run` paytida nusxalanadi va DEPLOY QILINMAYDI; haqiqiy Mini App chaqiruvi rad etiladi.
import { db, EndpointError } from 'sdk';
import { sql } from 'sdk/db';

const put = (k, v) => db.run(sql`INSERT INTO settings (key, value) VALUES (${k}, ${v}) ON CONFLICT(key) DO UPDATE SET value = excluded.value`);
const del = (...keys) => Promise.all(keys.map((k) => db.run(sql`DELETE FROM settings WHERE key = ${k}`)));

export default async function (input, ctx) {
  if (ctx && ctx.initData && ctx.initData.user) throw new EndpointError('Ruxsat yo‘q', { code: 'FORBIDDEN' });
  const out = {};

  const admins = String(input.admins ?? '')
    .split(/[\s,;]+/)
    .filter(Boolean);
  if (admins.some((a) => !/^\d{1,15}$/.test(a))) throw new EndpointError('admins: faqat raqamli Telegram ID lar', { code: 'BAD_ADMINS' });
  if (admins.length) await put('admin_ids', admins.join(','));
  else await del('admin_ids');
  out.admins = admins.length;

  if (input.analytics === 'off') await put('analytics', 'off');
  else await del('analytics');
  out.analytics = input.analytics === 'off' ? 'off' : 'on';

  const url = typeof input.url === 'string' ? input.url.trim().replace(/\/+$/, '') : '';
  const key = typeof input.key === 'string' ? input.key.trim() : '';
  if (url === 'off') {
    await del('gbm_url', 'gbm_key');
    out.gbmetrics = 'off';
  } else if (url) {
    if (!/^https:\/\/[A-Za-z0-9.-]+(:\d+)?(\/[A-Za-z0-9._~/-]*)?$/.test(url)) throw new EndpointError('url https:// bilan boshlansin', { code: 'BAD_URL' });
    if (key.length < 16 || key.length > 200) throw new EndpointError('key noto‘g‘ri', { code: 'BAD_KEY' });
    await put('gbm_url', url);
    await put('gbm_key', key);
    out.gbmetrics = url;
  } else out.gbmetrics = 'unchanged';
  return out;
}
