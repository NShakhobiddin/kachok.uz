// Do'stlikni bekor qilish: { id }
import { limit, me, removeFriend } from '../lib/social.js';

export default async function (input, ctx) {
  const user = await me(ctx);
  await limit(`unf:${user.tg_id}`, 120, 3600);
  await removeFriend(user, input.id);
  return { ok: true };
}
