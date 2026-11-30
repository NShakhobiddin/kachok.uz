// Reaksiya qo'yish, almashtirish yoki olib tashlash: { id, on, emoji?: 'muscle' | 'fire' | 'clap' }
import { me, setKudos } from '../lib/social.js';

export default async function (input, ctx) {
  await setKudos(await me(ctx), input.id, input.on !== false, input.emoji);
  return { ok: true };
}
