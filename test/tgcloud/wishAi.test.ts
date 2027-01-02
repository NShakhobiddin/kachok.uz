// «Nima qilib beray?» AI'si: kalitsiz o'chiq, limitlar, ovoz saqlanmasligi, javobni tekshirish. Haqiqiy so'rov yuborilmaydi.
import { beforeEach, describe, expect, it } from 'vitest';
import { cached, EndpointError, fetched, fetchReply, FormData, InputFile, queued, taskCtl } from './sdk';
import { db, resetDb, sql } from './sdk-db';
import * as schema from '../../tgcloud/schema.js';
import endpoint from '../../tgcloud/endpoints/wishAi.js';
import food from '../../tgcloud/endpoints/foodAi.js';
import task from '../../tgcloud/tasks/wishAi.js';
import foodTask from '../../tgcloud/tasks/foodAi.js';
import accountDelete from '../../tgcloud/endpoints/accountDelete.js';
import setupAi from '../../scripts/tgcloud/setupAi.js';
import { LIMITS, resetAiCache } from '../../tgcloud/lib/foodAi.js';
import { MAX_AUDIO } from '../../tgcloud/lib/wishAi.js';
import { audioType, bytesOf, GEAR, GOALS, INJURIES, MAX_WISH, PARTS, readWish, wishRequest } from '../../tgcloud/lib/wishAiCore.js';
import { EQUIPMENT } from '../../src/data/catalog';
import { AI_GEAR, AI_GOALS, AI_INJURIES, AI_PARTS, readAiWish } from '../../src/engine/wishAi';
import { MAX_CHARS } from '../../src/lib/recorder';

const KEY = 'sk-ant-test_key-1234567890abcdef';
const VKEY = 'sk_voice_1234567890abcdef1234567890';
const ctx = (id: number) => ({ initData: { user: { id, first_name: 'Maxfiy Ism' } } });
const A = ctx(601);
const B = ctx(602);
type Any = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const call = (input: Any, c = A) => endpoint(input, c) as Promise<Any>;
const on = async (o: Any = {}) => {
  await setupAi({ key: KEY, voice: VKEY, wish: 'on', ...o }, undefined);
  resetAiCache();
};
const NONE = { about: true, forever: false, minutes: 0, place: 'none', gear_said: false, gear: [], parts: [], load: 'none', pain: [], days: 0, weekdays: [], goal: 'none', alarm: 'none', care: false };
const reply = (json: unknown, stop = 'end_turn') => (fetchReply.fn = () => ({ status: 200, body: { stop_reason: stop, content: [{ type: 'text', text: JSON.stringify(json) }] } }));
const heard = (text: unknown) => (fetchReply.fn = () => ({ status: 200, body: { language_code: 'uzb', text, words: [] } }));
const work = async () => {
  for (const q of queued.splice(0)) await (q.name === 'wishAi' ? task : foodTask)(q.input);
};
const run = async (input: Any, c = A) => {
  const r = await call(input, c);
  await work();
  return r.job ? call({ op: 'get', job: r.job }, c) : r;
};
const jobs = () => db.all(sql`SELECT * FROM ai_jobs ORDER BY id`) as Promise<Any[]>;
const RAW = Uint8Array.from({ length: 90_000 }, (_, i) => (i * 7 + (i >> 8)) & 255);
const AUDIO = Buffer.from(RAW).toString('base64');
const say = { op: 'voice', audio: AUDIO, type: 'audio/webm;codecs=opus' };

beforeEach(() => {
  resetDb(schema);
  resetAiCache();
  fetched.length = 0;
  queued.length = 0;
  cached.clear();
  taskCtl.fail = false;
  reply({ ...NONE, minutes: 30 });
});

describe('yoqilishi', () => {
  it('kalit yoki AI_WISH bo‘lmasa — o‘chiq, hech qayerga so‘rov ketmaydi', async () => {
    const off = { ai: null, voice: null };
    expect(await call({ op: 'state' })).toEqual(off);
    await on({ wish: '' });
    expect(await call({ op: 'state' })).toEqual(off);
    await on({ key: '', voice: '' });
    expect(await call({ op: 'state' })).toEqual(off);
    expect(await call({ op: 'text', text: 'yarim soat' })).toEqual({ off: true });
    expect(await call(say)).toEqual({ off: true });
    expect([queued.length, fetched.length, (await jobs()).length]).toEqual([0, 0, 0]);
  });
  it('tushunish va ovoz alohida yoqiladi; test — faqat adminlarga; ovqat AI’si ulardan mustaqil', async () => {
    await on({ voice: '' });
    expect(await call({ op: 'state' })).toEqual({ ai: 15, voice: null });
    expect(await call(say)).toEqual({ off: true });
    await on({ key: '' });
    expect(await call({ op: 'state' })).toEqual({ ai: null, voice: 15 });
    expect(await food({ op: 'state' }, A)).toEqual({ on: false });
    await db.run(sql`INSERT INTO settings (key, value) VALUES ('admin_ids', '601')`);
    await on({ wish: 'test' });
    expect(await call({ op: 'state' })).toEqual({ ai: 15, voice: 15 });
    expect(await call({ op: 'state' }, B)).toEqual({ ai: null, voice: null });
    await on({ key: '', voice: '' });
    expect(await db.all(sql`SELECT key FROM settings WHERE key LIKE 'ai_%' OR key = 'voice_key'`)).toEqual([]);
    await expect(setupAi({ voice: 'qisqa' }, undefined)).rejects.toThrow(EndpointError);
    await expect(setupAi({ key: KEY, wish: 'ha' }, undefined)).rejects.toThrow(EndpointError);
  });
});

describe('gap', () => {
  it('faqat gapning o‘zi yuboriladi; natija bir marta o‘qiladi va bazadan o‘chadi', async () => {
    await on();
    reply({ ...NONE, minutes: 30, place: 'gym', load: 'heavy', pain: ['lowerBack'] });
    const r = await call({ op: 'text', text: "Yarim soat bor, zaldaman, belim og'riyapti" });
    await work();
    const sent = JSON.parse(fetched[0].init.body as string);
    expect(sent.messages).toEqual([{ role: 'user', content: 'Yarim soat bor, zaldaman, belim og‘riyapti' }]);
    expect(JSON.stringify(fetched)).not.toMatch(/Maxfiy|601/);
    expect(await call({ op: 'get', job: r.job }, B)).toEqual({ state: 'fail' });
    expect(await call({ op: 'get', job: r.job })).toEqual({ state: 'done', wish: { forever: false, parts: [], pain: ['lowerBack'], minutes: 30, place: 'gym', load: 'heavy' } });
    expect((await jobs())[0].result).toBe('{}');
    expect(await call({ op: 'get', job: r.job })).toEqual({ state: 'fail' });
    expect(await call({ op: 'state' })).toEqual({ ai: 14, voice: 15 });
  });
  it('kunlik chegara odamiga va hammaga; ovqat va gap hisobi aralashmaydi', async () => {
    await on({ mode: 'on' });
    for (let i = 0; i < LIMITS.wish; i++) expect((await run({ op: 'text', text: `gap ${i}` })).state).toBe('done');
    expect(await run({ op: 'text', text: 'yana' })).toEqual({ limit: true });
    expect(await call({ op: 'state' })).toEqual({ ai: 0, voice: 15 });
    expect(await food({ op: 'state' }, A)).toEqual({ on: true, text: 5, photo: 3 });
    await on({ max: '15' });
    expect(await call({ op: 'state' }, B)).toEqual({ ai: 0, voice: 0 });
    expect(await run({ op: 'text', text: 'salom' }, B)).toEqual({ limit: true });
  });
  it('xato, rad etish va navbat xatosi — fail, limitdan chiqadi', async () => {
    await on();
    for (const stop of ['refusal', 'max_tokens', 'schema_enforcement_failed']) {
      reply(NONE, stop);
      expect(await run({ op: 'text', text: 'yarim soat' })).toEqual({ state: 'fail' });
    }
    fetchReply.fn = () => ({ status: 401, body: {} });
    expect(await run({ op: 'text', text: 'yarim soat' })).toEqual({ state: 'fail' });
    taskCtl.fail = true;
    expect(await run({ op: 'text', text: 'yarim soat' })).toEqual({ fail: true });
    expect(await run({ op: 'text', text: '  ' })).toEqual({ fail: true });
    expect((await call({ op: 'state' })).ai).toBe(15);
  });
  it('boshqa AI vazifasi bu ishni ocholmaydi; o‘qilmagan matn 10 daqiqadan keyin o‘chadi', async () => {
    await on({ mode: 'on' });
    const r = await call({ op: 'text', text: 'belim og‘riyapti' });
    await work();
    await db.run(sql`UPDATE ai_jobs SET created_at = created_at - 700`);
    await call({ op: 'text', text: 'yana' });
    expect((await jobs())[0].result).toBe('{}');
    expect(await call({ op: 'get', job: r.job })).toEqual({ state: 'fail' });
    await accountDelete({}, A);
    expect((await jobs()).every((j) => j.result === '{}')).toBe(true);
  });
});

describe('ovoz', () => {
  it('butun yozuv matnga aylantirishga boradi, keshdan darrov o‘chadi, bazaga yozilmaydi', async () => {
    await on();
    heard("  Yarim soat vaqtim bor,\nzaldaman  ");
    const r = await call(say);
    expect(cached.size).toBe(Math.ceil(AUDIO.length / 60_000));
    expect(JSON.stringify(queued).length).toBeLessThan(200);
    await work();
    expect(cached.size).toBe(0);
    expect(fetched[0].url).toBe('https://api.elevenlabs.io/v1/speech-to-text');
    expect(fetched[0].init.headers).toEqual({ 'xi-api-key': VKEY });
    const form = (fetched[0].init.body as FormData).items;
    expect(Object.fromEntries(form.filter(([, v]) => typeof v === 'string'))).toEqual({ model_id: 'scribe_v2', language_code: 'uz', timestamps_granularity: 'none', tag_audio_events: 'false', no_verbatim: 'true', diarize: 'false' });
    const file = form.at(-1)![1] as InputFile;
    expect(file.filename).toBe('ovoz.webm');
    expect(file.options).toEqual({ type: 'audio/webm' });
    expect(Buffer.from(file.bytes).equals(Buffer.from(RAW))).toBe(true);
    expect(await call({ op: 'get', job: r.job })).toEqual({ state: 'done', text: 'Yarim soat vaqtim bor, zaldaman' });
    expect(JSON.stringify(await jobs())).not.toContain('zaldaman');
    expect((await call({ op: 'state' })).voice).toBe(14);
  });
  it('hech narsa eshitilmasa — bo‘sh matn, limitdan olinmaydi; band bo‘lsa yana bir marta', async () => {
    await on();
    heard('');
    expect(await run(say)).toEqual({ state: 'done', text: '' });
    expect((await call({ op: 'state' })).voice).toBe(15);
    fetchReply.fn = () => ({ status: 503, body: {} });
    fetched.length = 0;
    expect(await run(say)).toEqual({ state: 'fail' });
    expect(fetched).toHaveLength(2);
    heard({ x: 1 });
    expect(await run(say)).toEqual({ state: 'done', text: '' });
  });
  it('boshqa turdagi, buzuq yoki katta fayl qabul qilinmaydi; kesh yo‘qolsa — xato', async () => {
    await on();
    for (const x of [{ type: 'video/mp4' }, { type: '__proto__' }, { type: undefined }, { audio: '' }, { audio: 5 }, { audio: 'A'.repeat(MAX_AUDIO + 4) }, { audio: '<'.repeat(900) }]) expect(await call({ ...say, ...x })).toEqual({ fail: true });
    expect(await jobs()).toHaveLength(0);
    const r = await call(say);
    cached.clear();
    await work();
    expect(await call({ op: 'get', job: r.job })).toEqual({ state: 'fail' });
    expect(fetched).toHaveLength(0);
  });
  it('base64 → baytlar: har uzunlikda', () => {
    for (const n of [0, 1, 2, 3, 4, 5, 255, 256, 1000]) expect(Buffer.from(bytesOf(Buffer.from(RAW.slice(0, n)).toString('base64'))).equals(Buffer.from(RAW.slice(0, n)))).toBe(true);
    expect(['audio/webm;codecs=opus', 'AUDIO/MP4', 'audio/ogg', 'audio/wav', ''].map(audioType)).toEqual(['audio/webm', 'audio/mp4', 'audio/ogg', null, null]);
  });
});

describe('javobni tekshirish', () => {
  it('ro‘yxatlar ilovadagi bilan bir xil', () => {
    expect([GEAR, PARTS, INJURIES, GOALS]).toEqual([AI_GEAR, AI_PARTS, AI_INJURIES, AI_GOALS]);
    expect(GEAR.every((id) => EQUIPMENT.some((e) => e.id === id))).toBe(true);
    expect(MAX_CHARS).toBe(MAX_AUDIO);
    expect(JSON.stringify(wishRequest('x'))).toContain('"additionalProperties":false');
  });
  it('aytilmagani bo‘sh qoladi; mumkin bo‘lmagan qiymat tushib qoladi', () => {
    expect(readWish(NONE)).toBeNull();
    expect(readWish({ ...NONE, about: false, minutes: 30 })).toBeNull();
    expect(readWish(null)).toBeNull();
    expect(readWish({ ...NONE, minutes: 100000, parts: ['legs', 'back', 'back'], weekdays: [9, 4, 0], days: 7, gear_said: true, gear: ['pushka'] })).toEqual({ forever: false, parts: ['back'], pain: [], days: 6, weekdays: [0, 4], gear: [] });
    expect(readWish({ ...NONE, alarm: 'now' })).toEqual({ forever: false, parts: [], pain: [], alarm: 'now' });
    expect(MAX_WISH).toBe(300);
  });
  it('server bergani ilova o‘quvchisidan o‘tadi', () => {
    const w = readAiWish(readWish({ ...NONE, minutes: 45, place: 'home', gear_said: true, gear: ['dumbbells'], parts: ['glutes'], goal: 'fatLoss', days: 3, care: true }));
    expect(w).toMatchObject({ minutes: 45, place: 'home', gear: ['dumbbells'], parts: ['glutes'], goal: 'fatLoss', days: 3, care: true });
  });
});
