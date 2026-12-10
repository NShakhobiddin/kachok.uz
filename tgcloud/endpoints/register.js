// Ro'yxatdan o'tish (Telegram akkaunti bilan; raqam — ixtiyoriy, bot orqali): { registered, name, phone, registeredAt }
import { me } from '../lib/social.js';
import { register, saveTz } from '../lib/account.js';

export default async function (input, ctx) {
  const user = await me(ctx);
  await saveTz(user, input);
  return register(user);
}
