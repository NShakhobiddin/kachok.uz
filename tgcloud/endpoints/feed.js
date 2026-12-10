// Lenta: o'zining va do'stlarining yozuvlari, eng yangisi birinchi: { before? } → { posts, more }
import { feed, limit, me } from '../lib/social.js';

export default async function (input, ctx) {
  const user = await me(ctx);
  await limit(`feed:${user.tg_id}`, 600, 3600);
  return feed(user, input.before);
}
