// Ro'yxatdan o'tish (Telegram akkaunti bilan; raqam — ixtiyoriy, bot orqali): { registered, name, phone, registeredAt }
import { limit, me } from '../lib/social.js';
import { register, saveDevice } from '../lib/account.js';

export default async function (input, ctx) {
  const user = await me(ctx);
  await limit(`reg:${user.tg_id}`, 30, 3600);
  await saveDevice(user, input);
  return register(user);
}
