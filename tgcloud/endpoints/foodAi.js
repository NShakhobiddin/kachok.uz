// Ovqat AI yordamchisi: { op: 'state' } — yoqilganmi va bugun nechta qoldi; { op: 'text', names }; { op: 'photo', photo }; { op: 'get', job }
import { limit, me, tgUser } from '../lib/social.js';
import { aiState, askPhoto, askText, getJob } from '../lib/foodAi.js';

export default async function (input, ctx) {
  // natija tez-tez so'raladi: foydalanuvchi qatori va hisoblagichlar yangilanmaydi
  if (input.op === 'get') return getJob(tgUser(ctx).id, input);
  const user = await me(ctx);
  if (input.op === 'text' || input.op === 'photo') {
    await limit(`ai:${user.tg_id}`, 60, 3600);
    return input.op === 'text' ? askText(user, input) : askPhoto(user, input);
  }
  return aiState(user);
}
