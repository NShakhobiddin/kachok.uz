// «Bugungi karta» vidjeti haqiqiy Bot API'da yuboriladimi — CI `npx tgcloud run endpoints/widgetCheck '{}'` bilan tekshiradi.
// Bu fayl tgcloud/ ga faqat `run` paytida nusxalanadi va DEPLOY QILINMAYDI; haqiqiy Mini App chaqiruvida rad etadi.
// Birinchi adminga (ADMIN_TG_IDS) jim xabar yuboriladi va darhol o'chiriladi; natija — har urinishning xatosi (yoki ok).
import { api, EndpointError } from "sdk";
import { adminIds } from "../lib/admin.js";
import { widgetError, WIDGET_HTML } from "../lib/card.js";

export default async function (input, ctx) {
  if (ctx && ctx.initData && ctx.initData.user)
    throw new EndpointError("Ruxsat yo‘q", { code: "FORBIDDEN" });
  const [chat_id] = await adminIds();
  if (!chat_id) return { skipped: "ADMIN_TG_IDS yo‘q" };
  const attempts = {
    // 1) ishlab chiqarishdagidek: karta HTML, holat, so'rovlar, izoh va tugma
    card: {
      html: WIDGET_HTML,
      chat_data: "{}",
      allow_queries: true,
      show_caption_above_media: true,
      caption: "CI: vidjet tekshiruvi",
      reply_markup: {
        inline_keyboard: [[{ text: "OK", callback_data: "ci" }]],
      },
    },
    // 2) eng oddiy vidjet — muammo parametrlardami yoki usulning o'zidami
    minimal: { html: "<b>CI</b>" },
  };
  const out = {};
  for (const [k, p] of Object.entries(attempts)) {
    try {
      const m = await api.sendWidget({
        chat_id,
        disable_notification: true,
        ...p,
      });
      out[k] = "ok";
      try {
        await api.deleteMessage({ chat_id, message_id: m.message_id });
      } catch {
        /* o'chmasa — admin chatida qoladi */
      }
    } catch (e) {
      out[k] = widgetError(e);
    }
  }
  return out;
}
