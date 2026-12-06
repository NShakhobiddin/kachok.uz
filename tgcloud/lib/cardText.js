// «Bugungi karta»ning matnli varianti — Telegram vidjetni yubormasa (production'da vidjetlar botga hali ochilmagan:
// INPUT_MEDIA_WIDGET_NOT_ALLOWED; eski ilova). Xabar + tugmalar (callback_query, handlers/callback_query.js):
// 💧 +1 stakan suv, 🧘 cho'zilish (qadamma-qadam, tugagach daqiqalar ilovaga), ❓ kunlik savol.
// Callback: k:<amal>:<kun>[:son[:vaqt[:to'plam]]] (≤ 64 bayt); o'tgan kun kartasi o'zgarmaydi.
import { api, db } from "sdk";
import { sql } from "sdk/db";
import { answerQuiz, cardState } from "./card.js";
import { STRETCHES } from "./stretches.js";
import { bumpStretch, bumpWater } from "./sync.js";

const ROUTINE = { m: "stretch-morning", e: "stretch-evening" };
const sp = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
const localDate = (ms, tz) =>
  new Date(ms + tz * 60000).toISOString().slice(0, 10);

/** Birinchi qator (xabar tahrirlanganda): mashg'ulot yoki dam olish kuni */
export function cardHead(st) {
  if (!st.t) return "🧘 Bugun dam olish kuni — mushaklar tiklanadi.";
  if (st.f) return `💪 ${st.t} — bajarildi!`;
  return `💪 Bugun — ${st.t}: ${st.n} ta mashq${st.m ? `, ~${st.m} daqiqa` : ""}.`;
}

/**
 * Karta matni va tugmalari (cardState holatidan). head — boshidagi matn; note — qo'shimcha qator (masalan «✓ Cho'zilish tugadi»);
 * rows — ostidagi ilova tugmalari (web_app). Natija: { text, reply_markup }
 */
export function textCard(
  st,
  { head = cardHead(st), note = "", rows = [] } = {},
) {
  const rest = !st.t;
  const body = [];
  if (!rest && st.f)
    body.push(
      `✅ ${st.f[0]} daqiqa · ${st.f[1]} set · ${sp(st.f[2])} kg${st.f[3] ? ` · ${st.f[3]} ta rekord 🏆` : ""}`,
    );
  else if (!rest) {
    body.push(...st.x.map(([n, d]) => `• ${n}${d ? ` — ${d}` : ""}`));
    if (st.e) body.push(`• yana ${st.e} ta mashq`);
  } else if (st.nx) body.push(`📅 ${st.nx}`);
  const rings = `💧 Suv ${st.s[0]}/${st.s[1]} stakan · 🍽 ${sp(st.k[0])}${st.k[1] ? `/${sp(st.k[1])}` : ""} kkal · ${rest && st.z ? `🧘 ${st.z[0]}/${st.z[1]} daq` : `📅 hafta ${st.h[0]}/${st.h[1]}`}`;
  const kb = [];
  if (rest && st.rt && st.rt.length) {
    const rk = st.rt[0][0] === STRETCHES[ROUTINE.e].st[0][0] ? "e" : "m";
    const q = st.q;
    kb.push([
      {
        text: `🧘 Cho‘zilish · ${st.z[1]} daq`,
        callback_data: `k:s:${st.d}:0:0:${rk}`,
      },
      ...(q
        ? [
            {
              text: `❓ ${q[2] < 0 ? "Kunlik savol" : `Savol ${q[2] === q[3] ? "✓" : "✗"}`}${q[6] ? ` 🔥${q[6]}` : ""}`,
              callback_data: `k:q:${st.d}`,
            },
          ]
        : []),
    ]);
  }
  kb.push([{ text: "💧 +1 stakan suv", callback_data: `k:w:${st.d}` }]);
  kb.push(...rows);
  return {
    text: [head, body.join("\n"), note, rings].filter(Boolean).join("\n\n"),
    reply_markup: { inline_keyboard: kb },
  };
}

/** Cho'zilish qadami: nomi, soniya, keyingisi; «Keyingi» / «To'xtatish» */
function stretchStep(day, rk, i, t0) {
  const r = STRETCHES[ROUTINE[rk]];
  const [name, sec] = r.st[i];
  const last = i + 1 >= r.st.length;
  const text = [
    `🧘 ${r.t} · ${i + 1}/${r.st.length}`,
    `${name}`,
    `⏱ ${sec} soniya ushlab turing, keyin «${last ? "Tugatish" : "Keyingi"}»ni bosing.`,
    last ? "" : `Keyingisi: ${r.st[i + 1][0]}`,
  ]
    .filter(Boolean)
    .join("\n\n");
  return {
    text,
    reply_markup: {
      inline_keyboard: [
        [
          {
            text: last ? "✓ Tugatish" : "▶ Keyingi",
            callback_data: `k:s:${day}:${i + 1}:${t0}:${rk}`,
          },
          { text: "⏹ To‘xtatish", callback_data: `k:r:${day}` },
        ],
      ],
    },
  };
}

/** Kunlik savol: javobgacha — variantlar tugma; javobdan keyin — belgilar, izoh va dars */
function quizView(st) {
  const [q, opts, a, c, e, lesson, streak] = st.q;
  const head = `❓ Kunlik savol${streak ? ` · 🔥 ${streak} ketma-ket` : ""}\n\n${q}`;
  if (a < 0) {
    return {
      text: head,
      reply_markup: {
        inline_keyboard: [
          ...opts.map((o, i) => [
            { text: o, callback_data: `k:a:${st.d}:${i}` },
          ]),
          [{ text: "⬅ Kartaga", callback_data: `k:r:${st.d}` }],
        ],
      },
    };
  }
  const marks = opts
    .map((o, i) => `${i === c ? "✅" : i === a ? "❌" : "▫️"} ${o}`)
    .join("\n");
  const verdict = `${a === c ? "✓ To‘g‘ri!" : "✗ Noto‘g‘ri."} ${e}${lesson ? `\n📖 «${lesson}» darsidan` : ""}`;
  return {
    text: `${head}\n\n${marks}\n\n${verdict}`,
    reply_markup: {
      inline_keyboard: [[{ text: "⬅ Kartaga", callback_data: `k:r:${st.d}` }]],
    },
  };
}

/** Matnli karta tugmalari (handlers/callback_query): k:w suv, k:r karta, k:s cho'zilish qadami, k:q savol, k:a javob */
export async function onCardCallback(cq, nowMs = Date.now()) {
  const toast = (text) =>
    api.answerCallbackQuery({
      callback_query_id: cq.id,
      ...(text ? { text } : {}),
    });
  const m =
    /^k:([wrsqa]):(\d{4}-\d{2}-\d{2})(?::(\d{1,2}))?(?::(\d{1,10}))?(?::([me]))?$/.exec(
      String(cq?.data ?? ""),
    );
  const msg = cq && cq.message;
  if (!m || !msg || !msg.chat) return toast();
  const tgId = Number(cq.from && cq.from.id);
  const u =
    Number.isSafeInteger(tgId) && tgId > 0
      ? await db.get(
          sql`SELECT id, tg_id, tz_offset, registered_at FROM users WHERE tg_id = ${tgId}`,
        )
      : null;
  if (!u || u.registered_at == null)
    return toast("Avval ilovada ro‘yxatdan o‘ting");
  const day = m[2];
  if (day !== localDate(nowMs, Number(u.tz_offset ?? 300)))
    return toast("Bu karta kechagi — /bugun yozing");
  // xabardagi ilova tugmalari (Boshlash, Hisobot...) tahrirda ham qoladi
  const rows = (msg.reply_markup?.inline_keyboard ?? []).filter(
    (r) => r.length && r.every((b) => b.web_app || b.url),
  );
  const edit = async (v) => {
    try {
      await api.editMessageText({
        chat_id: msg.chat.id,
        message_id: msg.message_id,
        ...v,
      });
    } catch {
      /* «message is not modified» yoki eski xabar */
    }
  };
  const act = m[1];
  if (act === "w") {
    await bumpWater(u.id, day, 250);
    const st = await cardState(u, nowMs);
    await edit(textCard(st, { rows }));
    return toast(`💧 ${st.s[0]}/${st.s[1]} stakan`);
  }
  if (act === "s" && m[5]) {
    const steps = STRETCHES[ROUTINE[m[5]]].st;
    const i = Number(m[3] ?? 0);
    const nowSec = Math.floor(nowMs / 1000);
    const t0 = Number(m[4]) || nowSec;
    if (i < steps.length) {
      await edit(stretchStep(day, m[5], i, t0));
      return toast(i ? "" : "🧘 Boshladik!");
    }
    // tugadi: o'tgan vaqt bo'yicha daqiqalar (juda tez bosib chiqilsa — yozilmaydi)
    const sec = nowSec - t0;
    let note = "✓ Cho‘zilish tugadi.";
    if (sec >= 30) {
      const min = Math.min(30, Math.max(1, Math.round(sec / 60)));
      await bumpStretch(u.id, day, min);
      note = `✓ Cho‘zilish tugadi — ${min} daqiqa ilovaga yozildi.`;
    }
    await edit(textCard(await cardState(u, nowMs), { note, rows }));
    return toast("Barakalla! 🧘");
  }
  if (act === "q" || act === "a") {
    if (act === "a" && m[3] !== undefined)
      await answerQuiz(u.id, day, Number(m[3]));
    const st = await cardState(u, nowMs);
    if (!st.q) {
      await edit(textCard(st, { rows }));
      return toast();
    }
    await edit({
      ...quizView(st),
      reply_markup: {
        inline_keyboard: [
          ...quizView(st).reply_markup.inline_keyboard,
          ...rows,
        ],
      },
    });
    if (act === "a")
      return toast(st.q[2] === st.q[3] ? "✓ To‘g‘ri!" : "✗ Noto‘g‘ri");
    return toast();
  }
  await edit(textCard(await cardState(u, nowMs), { rows }));
  return toast();
}
