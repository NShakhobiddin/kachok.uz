// «Bugungi karta»ning tugmali matnli varianti (vidjet yuborilmaganda): suv, cho'zilish, kunlik savol — haqiqiy SQLite bilan.
import { beforeEach, describe, expect, it } from "vitest";
import { calls, replies } from "./sdk";
import { resetDb } from "./sdk-db";
import * as schema from "../../tgcloud/schema.js";
import register from "../../tgcloud/endpoints/register.js";
import sync from "../../tgcloud/endpoints/sync.js";
import callbackQuery from "../../tgcloud/handlers/callback_query.js";
import onMessage from "../../tgcloud/handlers/message.js";
import { resetBotCache } from "../../tgcloud/lib/bot.js";
import { onCardCallback } from "../../tgcloud/lib/cardText.js";
import { QUIZ } from "../../tgcloud/lib/quiz.js";
import { STRETCHES } from "../../tgcloud/lib/stretches.js";

const A = { initData: { user: { id: 4001, first_name: "Sardor" } } };
// 2026-11-26 — payshanba, Toshkent 08:30: dam olish kuni
const THU = Date.parse("2026-11-26T03:30:00Z");
const DAY = "2026-11-26";
const program = {
  method: "hypertrophy",
  days: [
    {
      id: "d1",
      title: "Yuqori tana",
      weekday: 0,
      estMin: 50,
      exercises: [
        { exerciseId: "bench-press", sets: 3, repMin: 6, repMax: 10 },
      ],
    },
    {
      id: "d2",
      title: "Pastki tana",
      weekday: 2,
      estMin: 55,
      exercises: [{ exerciseId: "back-squat", sets: 3, repMin: 6, repMax: 8 }],
    },
  ],
};
const APP_ROW = [
  { text: "💪 Ilovani ochish", web_app: { url: "https://app1.tgcloud.ai/" } },
];

type Kb = { text: string; callback_data?: string; web_app?: object }[][];
type Edit = {
  chat_id: number;
  message_id: number;
  text: string;
  reply_markup: { inline_keyboard: Kb };
};
const cb = (data: string, from = 4001) => ({
  id: "cq1",
  from: { id: from },
  data,
  message: {
    message_id: 9,
    chat: { id: from, type: "private" },
    reply_markup: {
      inline_keyboard: [[{ text: "💧", callback_data: "k:w:x" }], APP_ROW],
    },
  },
});
const edits = () =>
  calls
    .filter((c) => c.method === "editMessageText")
    .map((c) => c.params as Edit);
const lastEdit = () => edits()[edits().length - 1];
const toasts = () =>
  calls
    .filter((c) => c.method === "answerCallbackQuery")
    .map((c) => (c.params as { text?: string }).text);
const metaDoc = async () => {
  const docs = (await sync({ since: 0, changes: [] }, A)).docs as {
    kind: string;
    data: {
      water?: Record<string, number>;
      stretchLog?: Record<string, number>;
    };
  }[];
  return docs.find((d) => d.kind === "meta")?.data ?? {};
};

beforeEach(async () => {
  resetDb(schema);
  resetBotCache();
  calls.length = 0;
  for (const k of Object.keys(replies)) delete replies[k];
  replies.getChatMenuButton = () => ({
    type: "web_app",
    text: "Ochish",
    web_app: { url: "https://app1.tgcloud.ai/" },
  });
  await register({}, A);
  await sync(
    {
      since: 0,
      changes: [
        {
          kind: "program",
          id: "current",
          data: program,
          updatedAt: THU - 5000,
        },
      ],
    },
    A,
  );
});

describe("Tugmali karta: suv", () => {
  it("+1 stakan — bulutga yoziladi, xabar yangilanadi, ilova tugmasi qoladi, qisqa javob", async () => {
    // handler ulangan (bugungi vaqt bilan — bu karta «kechagi»)
    await callbackQuery(cb(`k:w:${DAY}`));
    expect(toasts()).toEqual(["Bu karta kechagi — /bugun yozing"]);
    await onCardCallback(cb(`k:w:${DAY}`), THU);
    await onCardCallback(cb(`k:w:${DAY}`), THU);
    expect((await metaDoc()).water).toEqual({ [DAY]: 500 });
    expect(lastEdit()).toMatchObject({ chat_id: 4001, message_id: 9 });
    expect(lastEdit().text).toContain("💧 Suv 2/8 stakan");
    expect(lastEdit().reply_markup.inline_keyboard.at(-1)).toEqual(APP_ROW);
    expect(toasts().at(-1)).toBe("💧 2/8 stakan");
  });
});

describe("Tugmali karta: kunlik savol", () => {
  it("savol → variant tugmalari; javob → ✅/❌, izoh, dars; ikkinchi javob hisoblanmaydi", async () => {
    await onCardCallback(cb(`k:q:${DAY}`), THU);
    const view = lastEdit();
    const item = QUIZ.find((x) => view.text.endsWith(x[0]))!;
    expect(view.text).toMatch(/^❓ Kunlik savol\n\n/);
    expect(
      view.reply_markup.inline_keyboard.map((r) => r[0].callback_data),
    ).toEqual([
      ...item[1].map((_, i) => `k:a:${DAY}:${i}`),
      `k:r:${DAY}`,
      undefined,
    ]);
    const wrong = (item[2] + 1) % item[1].length;
    await onCardCallback(cb(`k:a:${DAY}:${wrong}`), THU);
    expect(toasts().at(-1)).toBe("✗ Noto‘g‘ri");
    expect(lastEdit().text).toContain(`✅ ${item[1][item[2]]}`);
    expect(lastEdit().text).toContain(`❌ ${item[1][wrong]}`);
    expect(lastEdit().text).toContain(
      `✗ Noto‘g‘ri. ${item[3]}\n📖 «${item[4]}» darsidan`,
    );
    await onCardCallback(cb(`k:a:${DAY}:${item[2]}`), THU);
    expect(toasts().at(-1)).toBe("✗ Noto‘g‘ri");
    // kartaga qaytganda tugmada natija
    await onCardCallback(cb(`k:r:${DAY}`), THU);
    expect(lastEdit().reply_markup.inline_keyboard[0][1].text).toBe(
      "❓ Savol ✗",
    );
  });
});

describe("Tugmali karta: cho‘zilish", () => {
  const steps = STRETCHES["stretch-morning"].st;
  it("qadamma-qadam: nomi, soniya, keyingisi; tugagach o‘tgan vaqt bo‘yicha daqiqalar ilovaga", async () => {
    await onCardCallback(cb(`k:s:${DAY}:0:0:m`), THU);
    const t0 = Math.floor(THU / 1000);
    expect(lastEdit().text).toBe(
      `🧘 ${STRETCHES["stretch-morning"].t} · 1/${steps.length}\n\n${steps[0][0]}\n\n⏱ ${steps[0][1]} soniya ushlab turing, keyin «Keyingi»ni bosing.\n\nKeyingisi: ${steps[1][0]}`,
    );
    expect(
      lastEdit().reply_markup.inline_keyboard[0].map((b) => b.callback_data),
    ).toEqual([`k:s:${DAY}:1:${t0}:m`, `k:r:${DAY}`]);
    expect(toasts().at(-1)).toBe("🧘 Boshladik!");
    // oxirgi qadam — «Tugatish»
    await onCardCallback(
      cb(`k:s:${DAY}:${steps.length - 1}:${t0}:m`),
      THU + 300_000,
    );
    expect(lastEdit().reply_markup.inline_keyboard[0][0]).toMatchObject({
      text: "✓ Tugatish",
      callback_data: `k:s:${DAY}:${steps.length}:${t0}:m`,
    });
    await onCardCallback(
      cb(`k:s:${DAY}:${steps.length}:${t0}:m`),
      THU + 360_000,
    );
    expect(lastEdit().text).toContain(
      "✓ Cho‘zilish tugadi — 6 daqiqa ilovaga yozildi.",
    );
    expect(lastEdit().text).toContain("🧘 6/6 daq");
    expect((await metaDoc()).stretchLog).toEqual({ [DAY]: 6 });
  });

  it("juda tez bosib chiqilsa — daqiqalar yozilmaydi; kechqurungi to‘plam ham ishlaydi", async () => {
    const t0 = Math.floor(THU / 1000);
    await onCardCallback(
      cb(`k:s:${DAY}:${STRETCHES["stretch-evening"].st.length}:${t0}:e`),
      THU + 10_000,
    );
    expect(lastEdit().text).toContain("✓ Cho‘zilish tugadi.");
    expect((await metaDoc()).stretchLog).toBeUndefined();
    await onCardCallback(cb(`k:s:${DAY}:2:${t0}:e`), THU);
    expect(lastEdit().text).toContain(STRETCHES["stretch-evening"].st[2][0]);
  });
});

describe("Tugmali karta: himoya", () => {
  it("kechagi karta, ro‘yxatdan o‘tmagan, noto‘g‘ri ma’lumot — hech narsa o‘zgarmaydi", async () => {
    await onCardCallback(cb("k:w:2026-11-25"), THU);
    await onCardCallback(cb(`k:w:${DAY}`, 999), THU);
    await onCardCallback(cb("boshqa"), THU);
    await onCardCallback(cb(`k:s:${DAY}:0:0:x`), THU);
    expect(edits()).toHaveLength(0);
    expect(toasts()).toEqual([
      "Bu karta kechagi — /bugun yozing",
      "Avval ilovada ro‘yxatdan o‘ting",
      undefined,
      undefined,
    ]);
    expect((await metaDoc()).water).toBeUndefined();
  });

  it("/bugun: vidjet ruxsat etilmasa (INPUT_MEDIA_WIDGET_NOT_ALLOWED) — tugmali karta", async () => {
    replies.sendWidget = () => {
      throw Object.assign(new Error("x"), {
        code: 400,
        description: "Bad Request: INPUT_MEDIA_WIDGET_NOT_ALLOWED",
      });
    };
    const now = Date.now;
    Date.now = () => THU;
    try {
      await onMessage({
        message_id: 5,
        chat: { id: 4001, type: "private" },
        from: { id: 4001, first_name: "Sardor" },
        text: "/bugun",
        date: 0,
      });
    } finally {
      Date.now = now;
    }
    const m = calls.find((c) => c.method === "sendMessage")!.params as {
      text: string;
      reply_markup: { inline_keyboard: Kb };
    };
    expect(m.text).toMatch(
      /^🧘 Bugun dam olish kuni — mushaklar tiklanadi\. Shu yerda cho‘ziling yoki kunlik savolga javob bering\.\n\n📅 /,
    );
    expect(
      m.reply_markup.inline_keyboard.map((r) =>
        r.map((b) => b.callback_data ?? "app"),
      ),
    ).toEqual([[`k:s:${DAY}:0:0:m`, `k:q:${DAY}`], [`k:w:${DAY}`], ["app"]]);
  });
});
