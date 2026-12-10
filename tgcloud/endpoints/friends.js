// Do'stlar ro'yxati: { friends: [{ id, name, since, last_post }] }
import { limit, listFriends, me } from '../lib/social.js';

export default async function (input, ctx) {
  const user = await me(ctx);
  await limit(`fr:${user.tg_id}`, 300, 3600);
  return { friends: await listFriends(user.id) };
}
