// Shaxsiy chatdagi xabarlar: kontakt — ro'yxatdan o'tishda raqamni ulash; /start — salom va ilovani ochish tugmasi
// (/start f_KOD — do'st taklifi). Har xabar analitikaga ham yoziladi (lib/metrics.js).
import { api } from 'sdk';
import { savePhone } from '../lib/account.js';
import { adminReply, startReply } from '../lib/bot.js';
import { cardMessage } from '../lib/card.js';
import { isAdmin } from '../lib/admin.js';
import { botEvents, recordAndSend } from '../lib/metrics.js';

export default async function (message) {
  const text = message && typeof message.text === 'string' ? message.text.trim() : '';
  // /bugun — «Bugungi karta» vidjeti (eski Telegram'da yoki xatoda — oddiy matn); ro'yxatdan o'tmagan — /start javobi
  if (/^\/bugun(@\w+)?$/i.test(text) && message.chat && message.chat.type === 'private') {
    const card = await cardMessage(message.from && message.from.id);
    if (card) {
      try {
        await api.sendWidget(card.widget);
      } catch {
        await api.sendMessage(card.text);
      }
      await recordAndSend(botEvents(message), 'bot');
      return;
    }
  }
  const reply = message && message.contact
    ? await savePhone(message)
    : ((/^\/admin(@\w+)?$/.test(text) && (await adminReply(message, isAdmin))) || (await startReply(message)));
  if (reply) await api.sendMessage(reply);
  // analitika (serversiz + ixtiyoriy GBMetrics) — javobdan keyin; xato bo'lsa jim o'tadi
  await recordAndSend(botEvents(message), 'bot');
}
