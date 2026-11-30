// Shaxsiy chatdagi xabarlar: kontakt — ro'yxatdan o'tishda raqamni ulash; /start — salom va ilovani ochish tugmasi
// (/start f_KOD — do'st taklifi). Har xabar analitikaga ham yoziladi (lib/metrics.js).
import { api } from 'sdk';
import { savePhone } from '../lib/account.js';
import { adminReply, startReply } from '../lib/bot.js';
import { isAdmin } from '../lib/admin.js';
import { botEvents, recordAndSend } from '../lib/metrics.js';

export default async function (message) {
  const text = message && typeof message.text === 'string' ? message.text.trim() : '';
  const reply = message && message.contact
    ? await savePhone(message)
    : /^\/admin(@\w+)?$/.test(text)
      ? await adminReply(message, isAdmin)
      : await startReply(message);
  if (reply) await api.sendMessage(reply);
  // analitika (serversiz + ixtiyoriy GBMetrics) — javobdan keyin; xato bo'lsa jim o'tadi
  await recordAndSend(botEvents(message), 'bot');
}
