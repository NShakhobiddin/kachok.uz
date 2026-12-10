// Lentadagi barcha ma'lumotlarimni o'chirish (yozuvlar, «💪», do'stliklar; akkaunt va bulutdagi ma'lumotlar qoladi)
import { deleteSocial, limit, me } from '../lib/social.js';

export default async function (input, ctx) {
  const user = await me(ctx);
  await limit(`del:${user.tg_id}`, 10, 3600);
  await deleteSocial(user);
  return { ok: true };
}
