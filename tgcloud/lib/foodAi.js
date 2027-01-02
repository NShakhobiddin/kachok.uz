// Ovqat AI yordamchisi (botning serverida). Ilova bazasida yo'q ovqat nomi yoki ovqat rasmi → taxminiy o'lchov.
// Endpoint 3 soniyadan ko'p ishlay olmaydi, AI esa sekinroq javob beradi: shuning uchun so'rov fon vazifasiga
// (tasks/foodAi.js) beriladi, ilova natijani `get` bilan so'rab turadi.
//  • Yoqilishi: settings.ai_key (kalit) va settings.ai_food ('test' — faqat adminlarga, 'on' — hammaga); CI yozadi
//    (scripts/tgcloud/setupAi.js). Ikkalasidan biri bo'lmasa — o'chiq: ilova AI'siz, avvalgidek ishlaydi.
//  • Xarajat: odamiga kuniga 5 ta nom va 3 ta rasm, hammaga birga — kunlik umumiy chegara (settings.ai_max).
//  • Bir marta hisoblangan nom umumiy bazaga (ai_foods) tushadi: keyin u hammaga bepul va darrov topiladi.
//  • Rasm bazaga yozilmaydi: bir necha soniya keshda turadi, AI'ga yuborilishi bilan o'chiriladi.
import { cache, db, fetch, tasks } from 'sdk';
import { sql } from 'sdk/db';
import { isAdmin } from './admin.js';
import { localDay } from './analytics.js';
import { AI_URL, aiHeaders, aiKey, MAX_NAME, MAX_NAMES, photoRequest, readPhoto, readReply, readText, textRequest, uzText } from './foodAiCore.js';

/** text/photo — ovqat, wish/voice — «Nima qilib beray?» (lib/wishAi.js): kuniga bitta odamga; tries — muvaffaqiyatsizlari bilan;
 *  day — hammaga birga bir kunlik so'rovlar */
export const LIMITS = { text: 5, photo: 3, wish: 15, voice: 15, textTries: 20, photoTries: 10, wishTries: 30, voiceTries: 30, day: 500 };
/** rasm, base64 belgilar (ilova 768 px JPEG yuboradi — odatda 60–120 ming) */
export const MAX_PHOTO = 220_000;
export const CHUNK = 60_000;
/** shu vaqtda tugamagan ish — bajarilmagan hisoblanadi (limitdan chiqadi), soniya */
export const STALE = 90;

export const sec = () => (Date.now() / 1000) | 0;

/* ---------------- Sozlama ---------------- */

let cfg = null;
let cfgAt = 0;
/** testlar uchun */
export function resetAiCache() {
  cfg = null;
}
export async function config() {
  if (!cfg || Date.now() - cfgAt > 60_000) {
    let rows = [];
    try {
      rows = await db.all(sql`SELECT key, value FROM settings WHERE key IN ('ai_key', 'ai_food', 'ai_max', 'ai_wish', 'voice_key')`);
    } catch {
      rows = []; // jadval hali yo'q (migratsiyadan oldin)
    }
    const m = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    const max = Number(m.ai_max);
    cfg = { key: m.ai_key || '', mode: m.ai_food || '', wish: m.ai_wish || '', voiceKey: m.voice_key || '', max: Number.isSafeInteger(max) && max >= 0 && m.ai_max ? max : LIMITS.day };
    cfgAt = Date.now();
  }
  return cfg;
}
const enabled = async (c, tgId) => !!c.key && (c.mode === 'on' || (c.mode === 'test' && (await isAdmin(tgId))));

/* ---------------- Hisob ---------------- */

/** bugun ishlatilgani: bajarilgan va hozir bajarilayotgan ishlar (xato va xira rasm kirmaydi) */
export async function left(tgId, kind) {
  const r = await db.get(
    sql`SELECT COALESCE(SUM(n), 0) AS n, COUNT(*) AS tries FROM (
          SELECT CASE WHEN state = 'done' OR (state IN ('wait', 'run') AND created_at > ${sec() - STALE}) THEN n ELSE 0 END AS n
          FROM ai_jobs WHERE tg_id = ${tgId} AND kind = ${kind} AND day = ${localDay(Date.now())})`,
  );
  return Number(r.tries) >= LIMITS[`${kind}Tries`] ? 0 : Math.max(0, LIMITS[kind] - Number(r.n));
}
export const dayFull = async (c) => Number((await db.get(sql`SELECT COUNT(*) AS n FROM ai_jobs WHERE day = ${localDay(Date.now())}`)).n) >= c.max;

export async function aiState(user) {
  const c = await config();
  if (!(await enabled(c, user.tg_id))) return { on: false };
  const full = await dayFull(c);
  return { on: true, text: full ? 0 : await left(user.tg_id, 'text'), photo: full ? 0 : await left(user.tg_id, 'photo') };
}

/** yangi ish; chegara bir so'rovning o'zida tekshiriladi (parallel bosishlar o'tib ketmasin). null — joy yo'q */
export async function newJob(c, tgId, kind, n) {
  const t = sec();
  const day = localDay(Date.now());
  const r = await db.run(
    sql`INSERT INTO ai_jobs (tg_id, day, kind, n, state, created_at)
        SELECT ${tgId}, ${day}, ${kind}, ${n}, 'wait', ${t}
        WHERE (SELECT COUNT(*) FROM ai_jobs WHERE day = ${day}) < ${c.max}
          AND (SELECT COUNT(*) FROM ai_jobs WHERE tg_id = ${tgId} AND kind = ${kind} AND day = ${day}) < ${LIMITS[`${kind}Tries`]}
          AND (SELECT COALESCE(SUM(n), 0) FROM ai_jobs WHERE tg_id = ${tgId} AND kind = ${kind} AND day = ${day}
                AND (state = 'done' OR (state IN ('wait', 'run') AND created_at > ${t - STALE}))) + ${n} <= ${LIMITS[kind]}
        RETURNING id`,
  );
  if (!r.rows || !r.rows[0]) return null;
  // eski ishlar kerak emas: faqat bugungi hisob uchun yashaydi
  await db.run(sql`DELETE FROM ai_jobs WHERE day < ${localDay(Date.now() - 24 * 3600 * 1000)}`);
  return Number(r.rows[0].id);
}
export const finish = (id, state, n, result) => db.run(sql`UPDATE ai_jobs SET state = ${state}, n = ${n}, result = ${JSON.stringify(result)} WHERE id = ${id}`);

/* ---------------- Ilovadan ---------------- */

/** nomlar → { foods: { nom: o'lchov }, limit: [nom], job } — job bo'lsa, qolganlari `get` dan */
export async function askText(user, input) {
  const c = await config();
  if (!(await enabled(c, user.tg_id))) return { on: false };
  const names = [...new Set((Array.isArray(input.names) ? input.names : []).slice(0, MAX_NAMES * 2).map((s) => uzText(s, MAX_NAME)))].filter((s) => aiKey(s).length > 1);
  const foods = {};
  const miss = [];
  for (const name of names) {
    const row = await db.get(sql`SELECT data FROM ai_foods WHERE key = ${aiKey(name)}`);
    if (row) foods[name] = JSON.parse(row.data);
    else miss.push(name);
  }
  const room = miss.length ? Math.min(MAX_NAMES, (await dayFull(c)) ? 0 : await left(user.tg_id, 'text')) : 0;
  const ask = miss.slice(0, room);
  const id = ask.length ? await newJob(c, user.tg_id, 'text', ask.length) : null;
  if (id === null) return { on: true, foods, limit: miss };
  try {
    await tasks.enqueue('foodAi', { id, names: ask });
  } catch {
    await finish(id, 'fail', 0, { err: 'enqueue' });
    return { on: true, foods, limit: miss.slice(room), fail: ask };
  }
  return { on: true, foods, limit: miss.slice(room), job: id };
}

const photoKey = (id, i) => `ai:photo:${id}:${i}`;

/** rasm (JPEG, base64) → { job } yoki { limit: true } */
export async function askPhoto(user, input) {
  const c = await config();
  if (!(await enabled(c, user.tg_id))) return { on: false };
  const photo = typeof input.photo === 'string' ? input.photo : '';
  // JPEG base64 doim «/9j/» bilan boshlanadi
  if (photo.length < 1000 || photo.length > MAX_PHOTO || !photo.startsWith('/9j/') || !/^[A-Za-z0-9+/]+={0,2}$/.test(photo)) return { on: true, fail: true };
  const id = await newJob(c, user.tg_id, 'photo', 1);
  if (id === null) return { on: true, limit: true };
  const parts = Math.ceil(photo.length / CHUNK);
  try {
    await Promise.all(Array.from({ length: parts }, (_, i) => cache.set(photoKey(id, i), photo.slice(i * CHUNK, (i + 1) * CHUNK), { ttl: 120 })));
    await tasks.enqueue('foodAi', { id, parts });
  } catch {
    await finish(id, 'fail', 0, { err: 'enqueue' });
    await dropPhoto(id, parts);
    return { on: true, fail: true };
  }
  return { on: true, job: id };
}

const dropPhoto = (id, parts) => Promise.all(Array.from({ length: parts }, (_, i) => cache.delete(photoKey(id, i)).catch(() => {})));

/** ish holati: { state: 'wait' } | { state: 'done', foods | status… } | { state: 'fail' } — faqat o'ziniki */
export async function getJob(tgId, input) {
  const id = input.job;
  const r = Number.isSafeInteger(id) ? await db.get(sql`SELECT state, result, created_at FROM ai_jobs WHERE id = ${id} AND tg_id = ${tgId}`) : null;
  if (!r || r.state === 'fail') return { state: 'fail' };
  if (r.state !== 'done') return { state: Number(r.created_at) > sec() - STALE ? 'wait' : 'fail' };
  return { state: 'done', ...JSON.parse(r.result) };
}

/* ---------------- Fon vazifasi ---------------- */

/** AI'ga so'rov; band bo'lsa — yana bir marta. Xato — `err` kodi bilan (kalit va javob matni yozilmaydi) */
export async function callAi(key, body) {
  let status = 0;
  for (let i = 0; i < 2; i++) {
    const res = await fetch(AI_URL, { method: 'POST', headers: aiHeaders(key), body: JSON.stringify(body) });
    if (res.ok) return readReply(await res.json());
    status = res.status;
    if (status !== 429 && status < 500) break;
  }
  throw Object.assign(new Error('ai'), { err: `http_${status}` });
}

async function runText(key, names) {
  const got = readText(await callAi(key, textRequest(names)), names);
  const foods = {};
  for (let i = 0; i < names.length; i++) {
    if (!got[i]) continue;
    foods[names[i]] = got[i];
    await db.run(
      sql`INSERT INTO ai_foods (key, name, data, created_at) VALUES (${aiKey(names[i])}, ${names[i]}, ${JSON.stringify(got[i])}, ${sec()}) ON CONFLICT(key) DO NOTHING`,
    );
  }
  // ovqat emas yoki tushunarsiz bo'lsa — limitdan olinmaydi
  return { n: Object.keys(foods).length, result: { foods } };
}

async function runPhoto(key, id, parts) {
  const chunks = await cache.getMany(Array.from({ length: parts }, (_, i) => photoKey(id, i)));
  await dropPhoto(id, parts);
  if (chunks.some((x) => typeof x !== 'string')) throw Object.assign(new Error('ai'), { err: 'photo_lost' });
  const result = readPhoto(await callAi(key, photoRequest(chunks.join(''))));
  return { n: result.status === 'ok' ? 1 : 0, result };
}

/** navbatdagi ishni olish: turi yoki null (allaqachon olingan, yo'q) */
export async function claim(id) {
  if (!Number.isSafeInteger(id)) return null;
  const r = await db.run(sql`UPDATE ai_jobs SET state = 'run' WHERE id = ${id} AND state = 'wait' RETURNING kind`);
  return r.rows && r.rows[0] ? r.rows[0].kind : null;
}

/** tasks/foodAi.js shu yerga kiradi: { id, names } yoki { id, parts } */
export async function runJob(input) {
  const id = input && input.id;
  const kind = await claim(id);
  if (!kind) return;
  try {
    const { key } = await config();
    if (!key) throw Object.assign(new Error('ai'), { err: 'no_key' });
    const { n, result } = kind === 'photo' ? await runPhoto(key, id, input.parts) : await runText(key, input.names);
    await finish(id, 'done', n, result);
  } catch (e) {
    await finish(id, 'fail', 0, { err: (e && e.err) || 'error' });
  }
}
