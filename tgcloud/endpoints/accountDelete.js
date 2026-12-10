// Akkauntni o'chirish: bulutdagi ma'lumotlar, lenta, do'stliklar, raqam va GBMetrics'dagi analitika
import { limit, me } from '../lib/social.js';
import { deleteAccount } from '../lib/account.js';
import { forgetUser } from '../lib/metrics.js';

export default async function (input, ctx) {
  const user = await me(ctx);
  await limit(`del:${user.tg_id}`, 10, 3600);
  await deleteAccount(user);
  // GBMetrics'dagi (analitika/CRM) ma'lumotlari ham o'chiriladi; sozlanmagan bo'lsa — hech narsa qilinmaydi
  await forgetUser(user.tg_id);
  return { ok: true };
}
