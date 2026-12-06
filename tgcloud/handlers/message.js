// Shaxsiy chatdagi xabarlar: kontakt — ro'yxatdan o'tishda raqamni ulash; /start — salom va ilovani ochish tugmasi
// (/start f_KOD — do'st taklifi); ro'yxatdan o'tgan foydalanuvchiga /start va /bugun — «Bugungi karta». Har xabar analitikaga ham yoziladi (lib/metrics.js).
import { api } from 'sdk';
import { savePhone } from '../lib/account.js';
import { adminReply, startReply } from '../lib/bot.js';
import { cardMessage, widgetError } from '../lib/card.js';
import { isAdmin } from '../lib/admin.js';
import { botEvents, recordAndSend } from '../lib/metrics.js';

export default async function (message) {
  const text = message && typeof message.text === 'string' ? message.text.trim() : '';
  // /bugun va ro'yxatdan o'tgan foydalanuvchining /start'i — «Bugungi karta» vidjeti (eski Telegram'da yoki xatoda — oddiy matn).
  // Ro'yxatdan o'tmagan: /start — salom; /bugun — nima qilish kerakligi. /start f_KOD (do'st taklifi) — har doim salom.
  const isStart = /^\/start(@\w+)?$/i.test(text);
  const isToday = /^\/bugun(@\w+)?$/i.test(text);
  if ((isStart || isToday) && message.chat && message.chat.type === 'private') {
    const name = ((message.from && message.from.first_name) || '').slice(0, 64).trim();
    const card = await cardMessage(message.from && message.from.id, Date.now(), isStart ? `Salom${name ? `, ${name}` : ''}! 👋` : '');
    if (card) {
      const events = botEvents(message);
      try {
        await api.sendWidget(card.widget);
      } catch (e) {
        // sabab analitikaga (/admin → Harakatlar) va adminning o'ziga — xabar tagida
        const why = widgetError(e);
        if (events[0]) events.push({ ...events[0], event_id: `${events[0].event_id}:widget`, event: 'widget_error', properties: why, traits: undefined });
        // kutilgan holat (production'da vidjetlar botga hali ochilmagan) — adminga ham ko'rsatilmaydi; CI «Vidjet tekshiruvi» kuzatadi
        const admin = !/WIDGET_NOT_ALLOWED/.test(why.description) && (await isAdmin(message.from && message.from.id));
        await api.sendMessage(admin ? { ...card.text, text: `${card.text.text}\n\n⚙️ Vidjet yuborilmadi (faqat adminga ko‘rinadi): ${why.code} ${why.description}` } : card.text);
      }
      await recordAndSend(events, 'bot');
      return;
    }
    if (isToday) {
      const r = await startReply(message);
      if (r) {
        await api.sendMessage({
          ...r,
          text: '📋 Bugungi karta ilovada ro‘yxatdan o‘tgandan keyin ishlaydi: pastdagi tugma bilan GYMbos’ni oching va telefon raqamingizni ulang. Keyin /bugun ni qayta yozing.',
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
