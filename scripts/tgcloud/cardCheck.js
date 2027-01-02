// Kun kartasi haqiqiy Bot API'da yuboriladimi — CI `npx tgcloud run endpoints/cardCheck '{}'` bilan tekshiradi.
// Bu fayl tgcloud/ ga faqat `run` paytida nusxalanadi va DEPLOY QILINMAYDI; haqiqiy Mini App chaqiruvida rad etadi.
// Birinchi adminga (ADMIN_TG_IDS) jim xabarlar yuboriladi va darhol o'chiriladi; natija — har ko'rinishning xatosi (yoki ok):
// rich — jadvalli karta, photo — rasm va izoh (eski ilovalar uchun), widget — chatdagi jonli vidjet (Telegram hali ochmagan bo'lishi mumkin).
import { api, EndpointError } from 'sdk';
import { adminIds } from '../lib/admin.js';
import { appUrl } from '../lib/bot.js';
import { cardView, plainHtml, richHtml } from '../lib/cardView.js';

const SAMPLE = { d: '2026-01-05', wd: 'Dushanba', t: 'CI tekshiruvi', n: 2, m: 45, x: [['Sinov mashqi', '3 × 8–10, 40 kg'], ['Ikkinchi mashq', '3 × 10']], e: 0, s: [1, 8], k: [500, 2000], h: [0, 3], f: 0, mv: null, bk: null };

export default async function (input, ctx) {
  if (ctx && ctx.initData && ctx.initData.user) throw new EndpointError('Ruxsat yo‘q', { code: 'FORBIDDEN' });
  const [chat_id] = await adminIds();
  if (!chat_id) return { skipped: 'ADMIN_TG_IDS yo‘q' };
  const base = await appUrl();
  const url = base && !base.endsWith('/') ? `${base}/` : base;
  const img = url ? `${url}bot/m-full.jpg` : null;
  const view = cardView(SAMPLE, url);
  const reply_markup = { inline_keyboard: view.kb };
  const attempts = {
    rich: () => api.sendRichMessage({ chat_id, disable_notification: true, rich_message: { html: richHtml(view, img), skip_entity_detection: true }, reply_markup }),
    photo: () => api.sendPhoto({ chat_id, disable_notification: true, photo: img, caption: plainHtml(view), parse_mode: 'HTML', reply_markup }),
    widget: () => api.sendWidget({ chat_id, disable_notification: true, html: '<b>CI</b>' }),
  };
  const out = {};
  // parallel: uchala ko'rinish ham 3 soniyaga sig'sin
  await Promise.all(
    Object.entries(attempts).map(async ([k, run]) => {
      try {
        const m = await run();
        out[k] = 'ok';
        try {
          await api.deleteMessage({ chat_id, message_id: m.message_id });
        } catch {
          /* o'chmasa — admin chatida qoladi */
        }
      } catch (e) {
        out[k] = { code: Number(e && e.code) || 0, description: String((e && (e.description || e.message)) || e || '').slice(0, 200) };
      }
    }),
  );
  return out;
}
