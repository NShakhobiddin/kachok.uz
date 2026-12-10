// Botdan eslatmalar: { on, hour?, tzOffset? } → akkaunt holati
import { limit, me } from '../lib/social.js';
import { setReminders } from '../lib/account.js';

export default async function (input, ctx) {
  const user = await me(ctx);
  await limit(`rem:${user.tg_id}`, 60, 3600);
  return setReminders(user, input);
}
