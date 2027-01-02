// Akkaunt holati: { registered, name, phone, registeredAt }
import { limit, me } from '../lib/social.js';
import { accountInfo, saveDevice } from '../lib/account.js';

export default async function (input, ctx) {
  const user = await me(ctx);
  await limit(`acc:${user.tg_id}`, 300, 3600);
  await saveDevice(user, input);
  return accountInfo(user);
}
