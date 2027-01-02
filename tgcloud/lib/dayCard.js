// Kun kartasi: bot chatida bitta biriktirilgan xabar, kun davomida o'zi tahrirlanadi (Telegram'da xabar tahriri tovush chiqarmaydi).
//  • yuboriladi — ertalabki eslatma (lib/remind.js), /bugun va /start (handlers/message.js); eskisi o'chadi, yangisi biriktiriladi
//  • yangilanadi — ilovada biror narsa o'zgarsa (endpoints/sync → cardChanged → tasks/dayCard), tugma bosilsa va yangi kun boshlansa (sweepCards)
//  • tugmalar — onCardCallback: k:w suv, k:e boshqa kunga, k:u bugunga qaytarish, k:s cho'zilish, k:q savol, k:a javob, k:r karta
// Callback: k:<amal>:<kun>[:son[:vaqt[:to'plam]]] (≤ 64 bayt).
import { api, cache, db, tasks } from 'sdk';
import { sql } from 'sdk/db';
import { appUrl } from './bot.js';
import { answerQuiz, cardState } from './card.js';
import { cardView, plainHtml, quizView, richHtml, stretchOf, stretchView, toDay } from './cardView.js';
import { bumpStretch, bumpWater, moveWeekDay } from './sync.js';

const DAY_MS = 24 * 3600 * 1000;
/** jadvalli xabar (rich message) shu Bot API versiyasidan: eskiroq ilova uni ko'rsata olmaydi — unga rasm va izoh */
const RICH_FROM = 1001;
/** cho'zilish yoki savol ochiq turganda karta shuncha vaqt o'zi yangilanmaydi */
const BUSY_MS = 15 * 60 * 1000;
/** ilovadagi o'zgarishdan keyin: ketma-ket o'zgarishlar bitta tahrirga yig'iladi (soniya) */
const WAIT_SEC = 6;
/** shuncha kun ishlatilmagan karta tunda yangilanmaydi (tugmasi bosilsa — yangilanadi) */
const ALIVE_DAYS = 14;
const PAGE = 20;

const localDate = (ms, tz) => new Date(ms + tz * 60000).toISOString().slice(0, 10);
const json = (s) => {
  try {
    return JSON.parse(s) ?? {};
  } catch {
    return {};
  }
};
const text = (e) => String((e && (e.description || e.message)) || '');
export const isBlocked = (e) => !!e && (e.code === 403 || (e.code === 400 && /chat not found/i.test(text(e))));
const sameText = (e) => /not modified/i.test(text(e));
const isGone = (e) => /message to edit not found|message can't be edited|MESSAGE_ID_INVALID/i.test(text(e));
/** qisqa iz: o'zgarmagan karta qayta yuborilmaydi */
function hashOf(v) {
  let h = 2166136261;
  const s = JSON.stringify(v);
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
}

/** karta egasi (ro'yxatdan o'tgan) yoki null */
export async function cardUser(tgId) {
  const id = Number(tgId);
  if (!Number.isSafeInteger(id) || id <= 0) return null;
  const u = await db.get(sql`SELECT id, tg_id, name, tz_offset, registered_at, tg_ver FROM users WHERE tg_id = ${id}`);
  return u && u.registered_at != null ? u : null;
}
const rowOf = (uid) => db.get(sql`SELECT * FROM day_cards WHERE user_id = ${uid}`);
const baseUrl = async () => {
  const u = await appUrl();
  return u && !u.endsWith('/') ? `${u}/` : u;
};
const artUrl = (url, st) => (url ? `${url}bot/${st.sex}-${st.art}.jpg` : null);

const METHOD = { rich: 'sendRichMessage', photo: 'sendPhoto', text: 'sendMessage' };
/** yangi xabar parametrlari */
function message(kind, view, img) {
  const reply_markup = { inline_keyboard: view.kb };
  if (kind === 'rich') return { rich_message: { html: richHtml(view, img), skip_entity_detection: true }, reply_markup };
  if (kind === 'photo') return { photo: img, caption: plainHtml(view), parse_mode: 'HTML', reply_markup };
  return { text: plainHtml(view, 4000), parse_mode: 'HTML', link_preview_options: { is_disabled: true }, reply_markup };
}

/** Telegram'ga bir marta yuklangan rasm (file_id) 30 kun eslanadi: keyingi kartalarda uni qayta yuklab olmaydi — eslatmalar tezroq ketadi */
const ART_TTL = 30 * 24 * 3600;
async function knownArt(st, id) {
  const key = `art:${st.sex}-${st.art}`;
  try {
    if (id === undefined) return await cache.get(key);
    if (id) await cache.set(key, id, { ttl: ART_TTL });
    else await cache.delete(key);
  } catch {
    /* kesh ishlamasa — rasm manzil bo'yicha yuboriladi */
  }
  return null;
}

/** Mavjud xabarni tahrirlash. img — kerakli rasm; card.art bilan bir xil bo'lsa (yoki berilmasa) faqat izoh almashadi */
async function paint(chat_id, card, view, img) {
  const at = { chat_id, message_id: Number(card.message_id) };
  const reply_markup = { inline_keyboard: view.kb };
  if (card.kind === 'rich') return api.editMessageText({ ...at, rich_message: { html: richHtml(view, img ?? card.art), skip_entity_detection: true }, reply_markup });
  if (card.kind === 'photo')
    return img && img !== card.art
      ? api.editMessageMedia({ ...at, media: { type: 'photo', media: img, caption: plainHtml(view), parse_mode: 'HTML' }, reply_markup })
      : api.editMessageCaption({ ...at, caption: plainHtml(view), parse_mode: 'HTML', reply_markup });
  return api.editMessageText({ ...at, text: plainHtml(view, 4000), parse_mode: 'HTML', link_preview_options: { is_disabled: true }, reply_markup });
}

/** yangi kartani biriktirish, eskisini chatdan olib tashlash (48 soatdan eski xabar o'chmaydi — u faqat uziladi) */
async function settle(chat_id, row) {
  try {
    await api.pinChatMessage({ chat_id, message_id: Number(row.message_id), disable_notification: true });
  } catch {
    /* biriktirilmasa ham karta ishlaydi */
  }
  if (row.old_id) {
    const old = { chat_id, message_id: Number(row.old_id) };
    try {
      await api.deleteMessage(old);
    } catch {
      try {
        await api.unpinChatMessage(old);
      } catch {
        /* xabar allaqachon yo'q */
      }
    }
  }
  await db.run(sql`UPDATE day_cards SET pinned = 1, old_id = NULL WHERE user_id = ${row.user_id} AND message_id = ${row.message_id}`);
}

/**
 * Yangi karta yuborish. extra — cardView dagidek { note, report }. Biriktirish va eskisini olib tashlash — fon vazifasida: settleSoon yoki
 * (ko'p odamga yuborilganda) sweepCards, shunda 3 soniyalik chegaraga sig'adi.
 * Natija: { kind, why } — why: yuborilmagan turlar sababi. Bloklangan yoki juda ko'p so'rov — xato yuqoriga.
 */
export async function sendCard(u, { now = Date.now(), extra = {}, send = (p, method) => api[method](p) } = {}) {
  const st = await cardState(u, now);
  const url = await baseUrl();
  const view = cardView(st, url, extra);
  const img = artUrl(url, st);
  const kinds = [...(img && Number(u.tg_ver) >= RICH_FROM ? ['rich'] : []), ...(img ? ['photo'] : []), 'text'];
  const why = [];
  let sent = null;
  let kind = 'text';
  for (kind of kinds) {
    try {
      const saved = kind === 'photo' ? await knownArt(st) : null;
      if (saved) {
        try {
          sent = await send({ chat_id: u.tg_id, ...message(kind, view, saved) }, METHOD[kind]);
          break;
        } catch (e) {
          if (isBlocked(e) || (e && e.code === 429)) throw e;
          await knownArt(st, null);
        }
      }
      sent = await send({ chat_id: u.tg_id, ...message(kind, view, img) }, METHOD[kind]);
      const file = kind === 'photo' && Array.isArray(sent && sent.photo) ? sent.photo[sent.photo.length - 1] : null;
      if (file && file.file_id) await knownArt(st, file.file_id);
      break;
    } catch (e) {
      if (isBlocked(e) || (e && e.code === 429) || kind === 'text') throw e;
      why.push({ kind, code: Number(e && e.code) || 0, description: text(e).slice(0, 200) });
    }
  }
  const id = Number(sent && sent.message_id);
  if (!Number.isSafeInteger(id) || id <= 0) return { kind, why };
  const old = await rowOf(u.id);
  // oldingisi hali biriktirilmagan bo'lsa (fon vazifasi kutilmoqda) — uning eskisi ham yo'qolib ketmasin
  if (old && !Number(old.pinned) && old.old_id) await settle(u.tg_id, old);
  await db.run(
    sql`INSERT INTO day_cards (user_id, message_id, kind, day, hash, art, extra, old_id, pinned, busy, queued, seen_at)
        VALUES (${u.id}, ${id}, ${kind}, ${st.d}, ${hashOf(view)}, ${img}, ${JSON.stringify(extra)}, NULL, 0, 0, 0, ${now})
        ON CONFLICT(user_id) DO UPDATE SET old_id = day_cards.message_id, message_id = excluded.message_id, kind = excluded.kind, day = excluded.day, hash = excluded.hash,
          art = excluded.art, extra = excluded.extra, pinned = 0, busy = 0, queued = 0, seen_at = excluded.seen_at`,
  );
  return { kind, why };
}

/** yuborilgan kartani fonda biriktirish; navbat ishlamasa — shu yerda */
export async function settleSoon(u) {
  try {
    await tasks.enqueue('dayCard', { uid: u.id });
  } catch {
    const row = await rowOf(u.id);
    if (row && !Number(row.pinned)) await settle(u.tg_id, row);
  }
}
/** hammaniki fonda: yangi kartalarni biriktirish va kechagi kartalarni bugungisiga almashtirish (har soatda; eslatmalar yuborilib bo'lgach) */
export async function sweepCards() {
  try {
    await tasks.enqueue('dayCard', { after: 0 }, { delay: 15 });
  } catch {
    /* keyingi soatda */
  }
}

/** tahrirda qoladigan gap: hafta natijasi — shu kun oxirigacha; «Salom» esa faqat yangi kartada */
function keepOf(row, day) {
  const x = row.day === day ? json(row.extra) : {};
  return x.report ? x : {};
}
/** karta qatorini tahrirdan keyin yangilash */
const saveRow = (row, st, view, img, extra) =>
  db.run(sql`UPDATE day_cards SET day = ${st.d}, hash = ${hashOf(view)}, art = ${img}, extra = ${JSON.stringify(extra)}, busy = 0 WHERE user_id = ${row.user_id} AND message_id = ${row.message_id}`);

/** Kartani hozirgi holatga keltirish (ilovadagi o'zgarish, yangi kun). O'zgarmagan bo'lsa — so'rov yuborilmaydi. true — tahrirlandi */
export async function refreshCard(uid, now = Date.now()) {
  const row = await rowOf(uid);
  if (!row || Number(row.busy) > now) return false;
  const u = await db.get(sql`SELECT id, tg_id, tz_offset, registered_at FROM users WHERE id = ${uid}`);
  if (!u || u.registered_at == null) return false;
  const st = await cardState(u, now);
  const url = await baseUrl();
  const extra = keepOf(row, st.d);
  const view = cardView(st, url, extra);
  const img = artUrl(url, st);
  if (row.day === st.d && hashOf(view) === row.hash) return false;
  try {
    await paint(u.tg_id, row, view, img);
  } catch (e) {
    // foydalanuvchi xabarni o'chirgan yoki botni bloklagan — karta endi kuzatilmaydi
    if (isGone(e) || isBlocked(e)) await db.run(sql`DELETE FROM day_cards WHERE user_id = ${uid} AND message_id = ${row.message_id}`);
    if (!sameText(e)) return false;
  }
  await saveRow(row, st, view, img, extra);
  return true;
}

/** Ilova ma'lumot yubordi (endpoints/sync): kartasi bor odamniki biroz kutib yangilanadi. Xato sinxronni to'xtatmaydi */
export async function cardChanged(uid, changes, now = Date.now()) {
  if (!Array.isArray(changes) || !changes.some((c) => c && ['program', 'log', 'meta', 'food', 'profile'].includes(c.kind))) return;
  try {
    const row = await db.get(sql`SELECT queued FROM day_cards WHERE user_id = ${uid}`);
    if (!row) return;
    // navbatda turgan vazifa bu o'zgarishni ham ko'radi (u boshlanishida belgini o'chiradi)
    const wait = Number(row.queued) > now - 60_000;
    await db.run(sql`UPDATE day_cards SET seen_at = ${now}, queued = ${wait ? Number(row.queued) : now} WHERE user_id = ${uid}`);
    if (!wait) await tasks.enqueue('dayCard', { uid }, { delay: WAIT_SEC });
  } catch {
    /* karta keyingi o'zgarishda yoki tugma bosilganda yangilanadi */
  }
}

/** Fon vazifasi (tasks/dayCard): { uid } — bitta karta; { after } — biriktirilmaganlar va kechagi kartalar, sahifalab */
export async function runDayCard(input, now = Date.now()) {
  if (Number.isSafeInteger(input.uid)) {
    await db.run(sql`UPDATE day_cards SET queued = 0 WHERE user_id = ${input.uid}`);
    const r = await db.get(sql`SELECT c.*, u.tg_id FROM day_cards c JOIN users u ON u.id = c.user_id WHERE c.user_id = ${input.uid}`);
    if (r && !Number(r.pinned)) await settle(r.tg_id, r);
    await refreshCard(input.uid, now);
    return;
  }
  const after = Number.isSafeInteger(input.after) ? input.after : 0;
  const sec = Math.floor(now / 1000);
  // tunda o'zgarmaydi: yangi kun kartasi mahalliy soat 5 dan
  const rows = await db.all(sql`SELECT c.*, u.tg_id FROM day_cards c JOIN users u ON u.id = c.user_id
    WHERE c.user_id > ${after} AND (c.pinned = 0 OR (c.seen_at > ${now - ALIVE_DAYS * DAY_MS}
      AND c.day < strftime('%Y-%m-%d', ${sec} + u.tz_offset * 60, 'unixepoch') AND strftime('%H', ${sec} + u.tz_offset * 60, 'unixepoch') >= '05'))
    ORDER BY c.user_id LIMIT ${PAGE}`);
  for (const r of rows) {
    if (!Number(r.pinned)) await settle(r.tg_id, r);
    await refreshCard(Number(r.user_id), now);
  }
  if (rows.length === PAGE) await tasks.enqueue('dayCard', { after: Number(rows[PAGE - 1].user_id) });
}

/** Akkaunt o'chirilganda: karta chatdan ham ketadi */
export async function dropCard(u) {
  const row = await rowOf(u.id);
  if (!row) return;
  await db.run(sql`DELETE FROM day_cards WHERE user_id = ${u.id}`);
  try {
    await api.deleteMessage({ chat_id: u.tg_id, message_id: Number(row.message_id) });
  } catch {
    /* 48 soatdan eski — chatda qoladi, tugmalari javob bermaydi */
  }
}

/** Karta tugmalari (handlers/callback_query) */
export async function onCardCallback(cq, now = Date.now()) {
  const toast = (t) => api.answerCallbackQuery({ callback_query_id: cq.id, ...(t ? { text: t } : {}) });
  const m = /^k:([wrsqaeu]):(\d{4}-\d{2}-\d{2})(?::(\d{1,2}))?(?::(\d{1,10}))?(?::([me]))?$/.exec(String(cq?.data ?? ''));
  const msg = cq && cq.message;
  if (!m || !msg || !msg.chat) return toast();
  const u = await cardUser(cq.from && cq.from.id);
  if (!u) return toast('Avval ilovada ro‘yxatdan o‘ting');
  const [, act, day, n, t, rk] = m;
  const url = await baseUrl();
  const row = await rowOf(u.id);
  const own = row && Number(row.message_id) === msg.message_id;
  // eski (kuzatilmaydigan) karta ham ishlayveradi: turi xabarning o'zidan bilinadi
  const card = own ? row : { message_id: msg.message_id, kind: msg.rich_message ? 'rich' : msg.photo ? 'photo' : 'text', art: null, day, extra: null };
  if (own) await db.run(sql`UPDATE day_cards SET seen_at = ${now} WHERE user_id = ${u.id}`);
  const edit = async (view, img) => {
    try {
      await paint(msg.chat.id, card, view, img);
    } catch {
      /* o'zgarmagan yoki juda eski xabar */
    }
  };
  /** kartaning o'zi (note — shu tahrirdagi gap) */
  const showCard = async (st, note) => {
    const extra = keepOf(card, st.d);
    const view = cardView(st, url, note ? { ...extra, note } : extra);
    const img = artUrl(url, st);
    await edit(view, img);
    if (own) await saveRow(row, st, view, img, extra);
  };
  /** karta o'rnidagi vaqtinchalik oyna: cho'zilish yoki savol */
  const showStep = async (view) => {
    await edit(view);
    if (own) await db.run(sql`UPDATE day_cards SET busy = ${now + BUSY_MS}, hash = '' WHERE user_id = ${u.id}`);
  };

  // kechagi karta: bosilgan amal bugunga yozilmaydi, karta bugungisiga almashadi
  if (day !== localDate(now, Number(u.tz_offset ?? 300))) {
    await showCard(await cardState(u, now));
    return toast('Yangi kun boshlandi, karta yangilandi');
  }
  if (act === 'w') {
    await bumpWater(u.id, day, 250);
    const st = await cardState(u, now);
    await showCard(st);
    return toast(`Suv: ${st.s[0]} / ${st.s[1]} stakan`);
  }
  if (act === 'e' || act === 'u') {
    const st = await cardState(u, now);
    const weekday = (new Date(Date.parse(day)).getUTCDay() + 6) % 7;
    const week = localDate(Date.parse(day) - weekday * DAY_MS, 0);
    if (act === 'e' && st.mv) {
      const [gap, name, id] = st.mv;
      await moveWeekDay(u.id, week, id, weekday + gap);
      const moved = `«${st.t}» ${gap === 1 ? 'ertangi kunga' : toDay(name)} ko‘chdi`;
      await showCard(await cardState(u, now), `${moved}.`);
      return toast(moved);
    }
    if (act === 'u' && st.bk) {
      await moveWeekDay(u.id, week, st.bk[0], weekday);
      await showCard(await cardState(u, now));
      return toast('Bugunga qaytdi');
    }
    await showCard(st);
    return toast();
  }
  if (act === 's' && rk) {
    const steps = stretchOf(rk).st;
    const i = Number(n ?? 0);
    const sec = Math.floor(now / 1000);
    const t0 = Number(t) || sec;
    if (i < steps.length) {
      await showStep(stretchView(day, rk, i, t0));
      return toast(i ? '' : 'Boshladik');
    }
    // tugadi: o'tgan vaqt bo'yicha daqiqalar (juda tez bosib chiqilsa — yozilmaydi)
    let note = 'Cho‘zilish tugadi.';
    if (sec - t0 >= 30) {
      const min = Math.min(30, Math.max(1, Math.round((sec - t0) / 60)));
      await bumpStretch(u.id, day, min);
      note = `Cho‘zilish tugadi: ${min} daqiqa ilovaga yozildi.`;
    }
    await showCard(await cardState(u, now), note);
    return toast('Barakalla!');
  }
  if (act === 'q' || act === 'a') {
    if (act === 'a' && n !== undefined) await answerQuiz(u.id, day, Number(n));
    const st = await cardState(u, now);
    if (!st.q) {
      await showCard(st);
      return toast();
    }
    await showStep(quizView(st));
    return toast(act === 'a' ? (st.q[2] === st.q[3] ? 'To‘g‘ri!' : 'Noto‘g‘ri') : '');
  }
  await showCard(await cardState(u, now));
  return toast();
}
