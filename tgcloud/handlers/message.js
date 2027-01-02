// Shaxsiy chatdagi xabarlar: kontakt — ro'yxatdan o'tishda raqamni ulash; /start — salom va ilovani ochish tugmasi
// (/start f_KOD — do'st taklifi); ro'yxatdan o'tgan foydalanuvchiga /start va /bugun — kun kartasi (lib/dayCard.js). Har xabar analitikaga ham yoziladi (lib/metrics.js).
import { api } from 'sdk';
import { savePhone } from '../lib/account.js';
import { adminReply, startReply } from '../lib/bot.js';
import { cardUser, sendCard, settleSoon } from '../lib/dayCard.js';
import { isAdmin } from '../lib/admin.js';
import { botEvents, recordAndSend } from '../lib/metrics.js';

export default async function (message) {
  // «Bot xabarni biriktirdi» degan xizmat yozuvi: karta har kuni yangilanadi — chat shu yozuvlar bilan to'lmasin. Bunga javob ham yozilmaydi
  if (message && message.pinned_message) {
    if (message.from && message.from.is_bot && message.chat) {
      try {
        await api.deleteMessage({ chat_id: message.chat.id, message_id: message.message_id });
      } catch {
        /* o'chmasa — qoladi */
      }
    }
    return;
  }
  const text = message && typeof message.text === 'string' ? message.text.trim() : '';
  // /bugun va ro'yxatdan o'tgan foydalanuvchining /start'i — kun kartasi.
  // Ro'yxatdan o'tmagan: /start — salom; /bugun — nima qilish kerakligi. /start f_KOD (do'st taklifi) — har doim salom.
  const isStart = /^\/start(@\w+)?$/i.test(text);
  const isToday = /^\/bugun(@\w+)?$/i.test(text);
  if ((isStart || isToday) && message.chat && message.chat.type === 'private') {
    const name = ((message.from && message.from.first_name) || '').slice(0, 64).trim();
    const u = await cardUser(message.from && message.from.id);
    if (u) {
      const events = botEvents(message);
      const { why } = await sendCard(u, { extra: isStart ? { note: `Salom${name ? `, ${name}` : ''}!` } : {} });
      await settleSoon(u);
      if (why.length) {
        // karta oddiyroq ko'rinishda ketdi: sababi analitikaga (/admin → Harakatlar) va adminning o'ziga
        if (events[0]) events.push({ ...events[0], event_id: `${events[0].event_id}:card`, event: 'card_error', properties: why[0], traits: undefined });
        if (await isAdmin(message.from.id))
          await api.sendMessage({ chat_id: message.chat.id, text: `Karta to‘liq ko‘rinishda yuborilmadi (faqat adminga ko‘rinadi):\n${why.map((w) => `${w.kind}: ${w.code} ${w.description}`).join('\n')}` });
      }
      await recordAndSend(events, 'bot');
      return;
    }
    if (isToday) {
      const r = await startReply(message);
      if (r) {
        await api.sendMessage({
          ...r,
          text: 'Bugungi karta ilovada ro‘yxatdan o‘tgandan keyin ishlaydi: pastdagi tugma bilan GYMbos’ni oching va telefon raqamingizni ulang. Keyin /bugun ni qayta yozing.',
        });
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
