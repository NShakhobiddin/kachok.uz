// Shaxsiy chatdagi xabarlar: kontakt — ro'yxatdan o'tishda raqamni ulash; /start — salom va ilovani ochish tugmasi
// (/start f_KOD — do'st taklifi). Har xabar GBMetrics'ga event bo'lib ham yuboriladi (lib/metrics.js).
import { api } from 'sdk';
import { savePhone } from '../lib/account.js';
import { startReply } from '../lib/bot.js';
import { botEvents, sendEvents } from '../lib/metrics.js';

export default async function (message) {
  const reply = message && message.contact ? await savePhone(message) : await startReply(message);
  if (reply) await api.sendMessage(reply);
  // analitika (GBMetrics) — javobdan keyin; sozlanmagan yoki xato bo'lsa jim o'tadi
  await sendEvents(botEvents(message), 'bot');
}
