// «Nima qilib beray?» oynasi uchun AI (botning serverida): aytilgan gap → matn (ElevenLabs), matn → istak (Anthropic).
// Mashg'ulotni ilovaning o'zi tuzadi: AI faqat gapni tushunadi, qoidalar tushunmagan yoki uzun gaplarda.
//  • Yoqilishi: settings.ai_wish ('test' — adminlarga, 'on' — hammaga) va kalitlar: ai_key — tushunish, voice_key — ovoz. Har biri alohida
//    ishlaydi; kalit bo'lmasa — o'sha qismi o'chiq (mikrofon tugmasi ham chiqmaydi), ilova qoidalar bilan ishlayveradi.
//  • Xarajat: odamiga kuniga 15 ta gap va 15 ta ovoz; kunlik umumiy chegara ovqat AI'si bilan birga (settings.ai_max).
//  • Maxfiylik: ovoz bazaga yozilmaydi — bir necha soniya keshda turadi. Matn natijasi ilova o'qishi bilan o'chiriladi.
//    Xizmatlarga faqat ovoz yoki gapning o'zi ketadi: ism, raqam va profil yuborilmaydi.
import { cache, db, fetch, FormData, InputFile, tasks } from 'sdk';
import { sql } from 'sdk/db';
import { isAdmin } from './admin.js';
import { callAi, CHUNK, claim, config, dayFull, finish, left, newJob, sec, STALE } from './foodAi.js';
import { uzText } from './foodAiCore.js';
import { AUDIO, audioType, bytesOf, MAX_WISH, readSpeech, readWish, STT_URL, sttFields, wishRequest } from './wishAiCore.js';

/** ovoz, base64 belgilar (20 soniya: telefonga qarab 60–200 ming) */
export const MAX_AUDIO = 220_000;
/** o'qilmay qolgan matnlar shuncha vaqtdan keyin o'chiriladi, soniya */
const KEEP = 600;

const allowed = async (c, tgId) => c.wish === 'on' || (c.wish === 'test' && (await isAdmin(tgId)));

/** { ai, voice } — bugun nechta qoldi; null — o'chiq */
export async function wishState(user) {
  const c = await config();
  if (!(c.key || c.voiceKey) || !(await allowed(c, user.tg_id))) return { ai: null, voice: null };
  const full = await dayFull(c);
  const rest = (on, kind) => (!on ? null : full ? 0 : left(user.tg_id, kind));
  return { ai: await rest(c.key, 'wish'), voice: await rest(c.voiceKey, 'voice') };
}

const forget = () => db.run(sql`UPDATE ai_jobs SET result = '{}' WHERE kind IN ('wish', 'voice') AND result <> '{}' AND created_at < ${sec() - KEEP}`);

/** matn → { job } | { limit } | { off } | { fail } */
export async function askWish(user, input) {
  const c = await config();
  if (!c.key || !(await allowed(c, user.tg_id))) return { off: true };
  const text = uzText(input.text, MAX_WISH);
  if (text.length < 2) return { fail: true };
  const id = await newJob(c, user.tg_id, 'wish', 1);
  if (id === null) return { limit: true };
  await forget();
  try {
    await tasks.enqueue('wishAi', { id, text });
  } catch {
    await finish(id, 'fail', 0, {});
    return { fail: true };
  }
  return { job: id };
}

const voiceKey = (id, i) => `ai:voice:${id}:${i}`;
const drop = (id, parts) => Promise.all(Array.from({ length: parts }, (_, i) => cache.delete(voiceKey(id, i)).catch(() => {})));

/** ovoz (base64) → { job } | { limit } | { off } | { fail } */
export async function askVoice(user, input) {
  const c = await config();
  if (!c.voiceKey || !(await allowed(c, user.tg_id))) return { off: true };
  const audio = typeof input.audio === 'string' ? input.audio : '';
  const type = audioType(input.type);
  if (!type || audio.length < 400 || audio.length > MAX_AUDIO || !/^[A-Za-z0-9+/]+={0,2}$/.test(audio)) return { fail: true };
  const id = await newJob(c, user.tg_id, 'voice', 1);
  if (id === null) return { limit: true };
  await forget();
  const parts = Math.ceil(audio.length / CHUNK);
  try {
    await Promise.all(Array.from({ length: parts }, (_, i) => cache.set(voiceKey(id, i), audio.slice(i * CHUNK, (i + 1) * CHUNK), { ttl: 120 })));
    await tasks.enqueue('wishAi', { id, parts, type });
  } catch {
    await finish(id, 'fail', 0, {});
    await drop(id, parts);
    return { fail: true };
  }
  return { job: id };
}

/** ish holati: { state: 'wait' | 'fail' } yoki { state: 'done', wish | text } — faqat o'ziniki va bir marta */
export async function getWish(tgId, input) {
  const id = input.job;
  const r = Number.isSafeInteger(id) ? await db.get(sql`SELECT state, result, created_at FROM ai_jobs WHERE id = ${id} AND tg_id = ${tgId} AND kind IN ('wish', 'voice')`) : null;
  if (!r || r.state === 'fail') return { state: 'fail' };
  if (r.state !== 'done') return { state: Number(r.created_at) > sec() - STALE ? 'wait' : 'fail' };
  if (r.result === '{}') return { state: 'fail' };
  await db.run(sql`UPDATE ai_jobs SET result = '{}' WHERE id = ${id}`);
  return { state: 'done', ...JSON.parse(r.result) };
}

/** ElevenLabs'ga so'rov; band bo'lsa — yana bir marta. Xato — `err` kodi bilan (kalit va javob matni yozilmaydi) */
export async function callStt(key, audio, type) {
  const bytes = bytesOf(audio);
  let status = 0;
  for (let i = 0; i < 2; i++) {
    const form = new FormData();
    for (const [k, v] of Object.entries(sttFields)) form.append(k, v);
    form.append('file', new InputFile(bytes, `ovoz.${AUDIO[type]}`, { type }));
    const res = await fetch(STT_URL, { method: 'POST', headers: { 'xi-api-key': key }, body: form });
    if (res.ok) return readSpeech(await res.json());
    status = res.status;
    if (status !== 429 && status < 500) break;
  }
  throw Object.assign(new Error('stt'), { err: `http_${status}` });
}

async function runVoice(c, { id, parts, type }) {
  const n = Number.isInteger(parts) ? Math.min(10, Math.max(1, parts)) : 1;
  const chunks = await cache.getMany(Array.from({ length: n }, (_, i) => voiceKey(id, i)));
  await drop(id, n);
  if (chunks.some((x) => typeof x !== 'string')) throw Object.assign(new Error('stt'), { err: 'audio_lost' });
  const text = await callStt(c.voiceKey, chunks.join(''), audioType(type));
  // hech narsa eshitilmasa — limitdan olinmaydi
  return { n: text ? 1 : 0, result: { text } };
}

/** tasks/wishAi.js shu yerga kiradi: { id, text } yoki { id, parts, type } */
export async function runWish(input) {
  const id = input && input.id;
  const kind = await claim(id);
  if (!kind) return;
  try {
    const c = await config();
    if (!(kind === 'voice' ? c.voiceKey : c.key)) throw Object.assign(new Error('ai'), { err: 'no_key' });
    const { n, result } = kind === 'voice' ? await runVoice(c, input) : { n: 1, result: { wish: readWish(await callAi(c.key, wishRequest(input.text))) } };
    await finish(id, 'done', n, result);
  } catch (e) {
    await finish(id, 'fail', 0, { err: (e && e.err) || 'error' });
  }
}
