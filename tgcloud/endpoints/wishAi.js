// «Nima qilib beray?» AI'si: { op: 'state' } — nimasi yoqilgan; { op: 'text', text }; { op: 'voice', audio, type }; { op: 'get', job }
import { limit, me, tgUser } from '../lib/social.js';
import { askVoice, askWish, getWish, wishState } from '../lib/wishAi.js';

export default async function (input, ctx) {
  // natija tez-tez so'raladi: foydalanuvchi qatori va hisoblagichlar yangilanmaydi
  if (input.op === 'get') return getWish(tgUser(ctx).id, input);
  const user = await me(ctx);
  if (input.op === 'text' || input.op === 'voice') {
    await limit(`aiw:${user.tg_id}`, 60, 3600);
    return input.op === 'text' ? askWish(user, input) : askVoice(user, input);
  }
  return wishState(user);
}
