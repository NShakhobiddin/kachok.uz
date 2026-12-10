// Taklif kodi va havolasi: { code, invite, bot }
import { friendCode, limit, me } from '../lib/social.js';
import { inviteLink } from '../lib/bot.js';

export default async function (input, ctx) {
  const user = await me(ctx);
  await limit(`code:${user.tg_id}`, 60, 3600);
  const code = await friendCode(user);
  return { code, ...(await inviteLink(code)) };
}
