// Botdan eslatmalar (scripts/tgcloud/remind.js orqali har soat — GitHub Actions: .github/workflows/reminders.yml):
//  • mashg'ulot yoki dam olish kuni, mahalliy vaqt bilan tanlangan soatda: kun kartasi (lib/dayCard.js); bugun shug'ullangan bo'lsa — yo'q
//  • dushanba: o'tgan hafta natijasi (mashg'ulotlar, setlar, kg) + hisobot havolasi — kartaning ichida
// Ma'lumot — bulutga sinxronlangan dastur va mashg'ulotlardan (faqat ro'yxatdan o'tganlar). Har tur kuniga bir marta.
import { api, db } from 'sdk';
import { sql } from 'sdk/db';
import { appUrl } from './bot.js';
import { isBlocked, sendCard, sweepCards } from './dayCard.js';
import { recordAndSend } from './metrics.js';
import { pruneAnalytics } from './analytics.js';
import { autoDigest } from './reports.js';

/** eslatma soatidan keyin shuncha soat ichida yuboriladi (rejalashtiruvchi kechiksa ham) */
const WINDOW_H = 3;
/** bir so'rovda o'qiladigan foydalanuvchilar */
export const REMIND_PAGE = 1000;
/** bir vaqtda yuboriladigan eslatmalar (Telegram: soniyasiga ~30 ta xabar) */
const TOGETHER = 4;
const DAY_MS = 24 * 3600 * 1000;

const localDate = (ms, tz) => new Date(ms + tz * 60000).toISOString().slice(0, 10);
const json = (s) => {
  try {
    return JSON.parse(s);
  } catch {
    return null;
  }
};
const fmtNum = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

/** Bir kunlik kalit (dedup) — birinchi bo'lib olgan yuboradi */
async function claim(uid, kind, day) {
  const r = await db.run(sql`INSERT INTO notified (user_id, kind, day) VALUES (${uid}, ${kind}, ${day}) ON CONFLICT DO NOTHING RETURNING user_id`);
  return (r.rows ?? []).length > 0;
}

/** Bitta foydalanuvchi uchun { kind, day, rest?, card: kun kartasi qo'shimchasi yoki null, msg: kartasiz — oddiy xabar } yoki null */
export async function reminderFor(u, nowMs, url) {
  const tz = Number(u.tz_offset ?? 300);
  const local = new Date(nowMs + tz * 60000);
  const hour = local.getUTCHours();
  const remindHour = Number(u.remind_hour ?? 8);
  if (hour < remindHour || hour >= remindHour + WINDOW_H) return null;
  const today = local.toISOString().slice(0, 10);
  const weekday = (local.getUTCDay() + 6) % 7; // Du = 0

  const progRow = await db.get(sql`SELECT data FROM docs WHERE user_id = ${u.id} AND kind = 'program' AND doc_id = 'current' AND deleted = 0`);
  const program = progRow ? json(progRow.data) : null;
  const days = Array.isArray(program?.days) ? program.days : [];
  // shu haftaga ko'chirilgan kunlar (ilovadagi «Boshqa kunga») — karta bilan bir xil
  const metaRow = await db.get(sql`SELECT data FROM docs WHERE user_id = ${u.id} AND kind = 'meta' AND doc_id = 'state' AND deleted = 0`);
  const wmRaw = metaRow ? json(metaRow.data)?.weekMoves : null;
  const weekStart = localDate(nowMs - weekday * DAY_MS, tz);
  const moves = wmRaw && wmRaw.week === weekStart && wmRaw.moves && typeof wmRaw.moves === 'object' ? wmRaw.moves : null;
  const day = days.find((d) => d && (moves && Number.isInteger(moves[d.id]) ? moves[d.id] : d.weekday) === weekday) ?? null;
  const logs = (await db.all(sql`SELECT data FROM docs WHERE user_id = ${u.id} AND kind = 'log' AND deleted = 0 AND updated_at >= ${nowMs - 16 * DAY_MS}`))
    .map((r) => json(r.data))
    .filter((l) => l && l.finishedAt && typeof l.startedAt === 'string');
  const trainedToday = logs.some((l) => localDate(Date.parse(l.startedAt), tz) === today);
  const name = (u.name || '').split(' ')[0];
  const hi = name ? `Salom, ${name}!` : 'Salom!';
  const train = !!day && !trainedToday;
  // dam olish kuni (dastur bor, bugun mashg'ulot yo'q va qilinmagan) — kartada cho'zilish va kunlik savol
  const rest = !day && days.length > 0 && !trainedToday;

  if (weekday === 0 && (await claim(u.id, 'week', today))) {
    const from = localDate(nowMs - 7 * DAY_MS, tz);
    const week = logs.filter((l) => {
      const d = localDate(Date.parse(l.startedAt), tz);
      return d >= from && d < today;
    });
    let sets = 0;
    let volume = 0;
    for (const l of week)
      for (const e of l.exercises ?? [])
        for (const s of e.sets ?? [])
          if (s && s.done && !s.warmup) {
            sets++;
            volume += (Number(s.kg) || 0) * (Number(s.reps) || 0);
          }
    const planned = days.length;
    const verdict = !week.length ? 'Bu hafta qaytamizmi? Kichik qadamdan boshlang: 30 daqiqa ham hisob.' : planned && week.length >= planned ? 'Reja to‘liq bajarildi, zo‘r!' : 'Bu hafta yana bir qadam oldinga!';
    const head = `${hi} O‘tgan hafta: ${week.length}${planned ? ` / ${planned}` : ''} mashg‘ulot${sets ? `, ${sets} set, ${fmtNum(volume)} kg` : ''}. ${verdict}`;
    // hafta natijasi kun kartasining ichida (bitta xabar); bugun karta kerak bo'lmasa (dastur yo'q, allaqachon shug'ullangan) — oddiy xabar
    const markup = url ? { reply_markup: { inline_keyboard: [[{ text: 'Hisobotni ochish', web_app: { url: `${url}report?w=${from}` } }]] } } : {};
    return { kind: 'week', day: today, card: train || rest ? { note: head, report: from } : null, msg: { chat_id: u.tg_id, text: head, ...markup } };
  }
  if (weekday !== 0 && (train || rest) && (await claim(u.id, 'day', today))) return { kind: 'day', day: today, ...(rest ? { rest: true } : {}), card: { note: hi } };
  return null;
}

/** Eslatmani yuborish: kun kartasi (eskisining o'rniga; biriktirish — fon vazifasida) yoki oddiy xabar. Bloklangan / juda ko'p so'rov — xato yuqoriga */
async function deliver(u, r, nowMs, send) {
  if (r.card) return (await sendCard(u, { now: nowMs, extra: r.card, send })).kind;
  await send(r.msg, 'sendMessage');
  return 'text';
}

/** Barcha eslatmalar (rejalashtiruvchi chaqiradi): { checked, sent, off, errors }. send(params, usul) — Bot API chaqiruvi */
export async function runReminders(nowMs = Date.now(), send = (p, method = 'sendMessage') => api[method](p)) {
  const base = await appUrl();
  const url = base && !base.endsWith('/') ? base + '/' : base;
  const out = { checked: 0, sent: 0, off: 0, errors: 0 };
  // analitika uchun: yuborilgan eslatmalar va botni bloklaganlar (oxirida birga yoziladi)
  const events = [];
  const at = new Date(nowMs).toISOString();
  await sweepCards();
  // faqat hozir eslatma oynasida turganlar (mahalliy soat — eslatma soatidan WINDOW_H soat ichida) — bazaning o'zida tanlanadi;
  // id bo'yicha sahifalab: foydalanuvchilar ko'paysa ham hech kim tushib qolmaydi (avval LIMIT 5000 tartibsiz edi)
  const utcMin = Math.floor(nowMs / 60000) % 1440;
  for (let after = 0; ; ) {
    const page = await db.all(sql`SELECT id, tg_id, name, tz_offset, remind_hour, tg_ver FROM users
      WHERE remind = 1 AND registered_at IS NOT NULL AND id > ${after}
        AND ((${utcMin} + tz_offset) % 1440 + 1440) % 1440 / 60 BETWEEN remind_hour AND remind_hour + ${WINDOW_H - 1}
      ORDER BY id LIMIT ${REMIND_PAGE}`);
    out.checked += page.length;
    // bir nechtasi birga: platforma bir chaqiruvga 3 soniya beradi (ulgurmaganlari keyingi soatda)
    for (let i = 0; i < page.length; i += TOGETHER) await Promise.all(page.slice(i, i + TOGETHER).map(remindOne));
    if (page.length < REMIND_PAGE) break;
    after = Number(page[page.length - 1].id);
  }

  async function remindOne(u) {
    let r = null;
    try {
      r = await reminderFor(u, nowMs, url);
      if (!r) return;
      const via = await deliver(u, r, nowMs, send);
      out.sent++;
      events.push({ event: 'bot_reminder_sent', event_id: `remind:${u.tg_id}:${r.kind}:${r.day}`, timestamp: at, user: { telegram_id: Number(u.tg_id) }, properties: { kind: r.kind, via, ...(r.rest ? { rest: true } : {}) } });
    } catch (e) {
      // foydalanuvchi botni bloklagan / botga hech yozmagan — eslatmalar o'chiriladi
      if (isBlocked(e)) {
        await db.run(sql`UPDATE users SET remind = 0 WHERE id = ${u.id}`);
        out.off++;
        events.push({ event: 'bot_blocked', timestamp: at, user: { telegram_id: Number(u.tg_id) }, properties: { via: 'reminder' } });
      } else {
        // vaqtinchalik xato — keyingi soatda qayta urinish uchun belgi olib tashlanadi
        if (r) await db.run(sql`DELETE FROM notified WHERE user_id = ${u.id} AND kind = ${r.kind} AND day = ${r.day}`);
        out.errors++;
      }
    }
  }
  await recordAndSend(events, 'bot');
  try {
    await pruneAnalytics(nowMs);
    // dushanba 9:00 dan keyin — adminlarga haftalik hisobot (haftada bir marta)
    out.digest = await autoDigest(nowMs, send);
  } catch {
    /* analitika jadvallari hali yo'q */
  }
  return out;
}
