// Akkaunt holati: { registered, name, phone, registeredAt }
import { me } from '../lib/social.js';
import { accountInfo, saveTz } from '../lib/account.js';

export default async function (input, ctx) {
  const user = await me(ctx);
  await saveTz(user, input);
  return accountInfo(user);
}
