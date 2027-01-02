// Bulutga sinxronlash: { since, changes } → { docs, cursor, more } (faqat ro'yxatdan o'tganlar)
import { cardChanged } from '../lib/dayCard.js';
import { me } from '../lib/social.js';
import { sync } from '../lib/sync.js';

export default async function (input, ctx) {
  const user = await me(ctx);
  const res = await sync(user, input);
  // bot chatidagi kun kartasi ham yangilansin (fonda)
  await cardChanged(user.id, input.changes);
  return res;
}
