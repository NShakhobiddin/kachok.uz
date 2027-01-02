// Ovqat AI yordamchisi: kalitsiz o'chiq, limitlar, umumiy baza, rasm saqlanmasligi, xato javoblar.
// AI'ga haqiqiy so'rov yuborilmaydi: javob — sdk.fetch nusxasi orqali.
import { beforeEach, describe, expect, it } from 'vitest';
import { cached, EndpointError, fetched, fetchReply, queued, taskCtl } from './sdk';
import { db, resetDb, sql } from './sdk-db';
import * as schema from '../../tgcloud/schema.js';
import endpoint from '../../tgcloud/endpoints/foodAi.js';
import task from '../../tgcloud/tasks/foodAi.js';
import accountDelete from '../../tgcloud/endpoints/accountDelete.js';
import setupAi from '../../scripts/tgcloud/setupAi.js';
import { LIMITS, resetAiCache } from '../../tgcloud/lib/foodAi.js';
import { aiKey, cleanPortion, MAX_NAMES, photoRequest, readPhoto, textRequest, uzText } from '../../tgcloud/lib/foodAiCore.js';
import { FOOD_NAMES } from '../../src/data/lexicon';
import { foodKeyOf } from '../../src/engine/foodText';

const KEY = 'sk-ant-test_key-1234567890abcdef';
const ctx = (id: number) => ({ initData: { user: { id, first_name: 'Test' } } });
const A = ctx(501);
const B = ctx(502);
type Any = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const call = (input: Any, c = A) => endpoint(input, c) as Promise<Any>;

const P = { unit: 'kosa', g: 600, kcal: 731, protein: 30, fat: 25, carbs: 95, veg: 150 };
const reply = (json: unknown, stop = 'end_turn') => (fetchReply.fn = () => ({ status: 200, body: { stop_reason: stop, content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: JSON.stringify(json) }] } }));
/** navbatdagi vazifalarni bajarish */
const work = async () => {
  for (const q of queued.splice(0)) await task(q.input);
};
const on = async (mode = 'on', max = '') => {
  await setupAi({ key: KEY, mode, max }, undefined);
  resetAiCache();
};
const text = async (names: string[], c = A) => {
  const r = await call({ op: 'text', names }, c);
  await work();
  return r.job ? { ...r, got: await call({ op: 'get', job: r.job }, c) } : r;
};
const PHOTO = `/9j/${'A'.repeat(130_000)}`;
const jobs = () => db.all(sql`SELECT * FROM ai_jobs ORDER BY id`) as Promise<Any[]>;

beforeEach(() => {
  resetDb(schema);
  resetAiCache();
  fetched.length = 0;
  queued.length = 0;
  cached.clear();
  taskCtl.fail = false;
  reply({ foods: [{ i: 0, food: true, ...P }] });
});

describe('yoqilishi', () => {
  it('kalit yoki AI_FOOD bo‘lmasa — o‘chiq, AI’ga so‘rov ketmaydi', async () => {
    expect(await call({ op: 'state' })).toEqual({ on: false });
    await setupAi({ key: '', mode: 'on' }, undefined);
    resetAiCache();
    expect(await call({ op: 'state' })).toEqual({ on: false });
    await setupAi({ key: KEY, mode: '' }, undefined);
    resetAiCache();
    expect(await call({ op: 'text', names: ['Bibimbap'] })).toEqual({ on: false });
    expect(await call({ op: 'photo', photo: PHOTO })).toEqual({ on: false });
    expect(queued).toHaveLength(0);
    expect(fetched).toHaveLength(0);
  });
  it('test — faqat adminlarga, on — hammaga; kalit olib tashlansa bazadan ham o‘chadi', async () => {
    await db.run(sql`INSERT INTO settings (key, value) VALUES ('admin_ids', '501')`);
    await on('test');
    expect(await call({ op: 'state' })).toEqual({ on: true, text: 5, photo: 3 });
    expect(await call({ op: 'state' }, B)).toEqual({ on: false });
    await on('on');
    expect((await call({ op: 'state' }, B)).on).toBe(true);
    await setupAi({ key: '', mode: 'on' }, undefined);
    expect(await db.all(sql`SELECT key FROM settings WHERE key LIKE 'ai_%'`)).toEqual([]);
  });
  it('sozlamani Mini App’dan o‘zgartirib bo‘lmaydi; noto‘g‘ri qiymat rad etiladi', async () => {
    await expect(setupAi({ key: KEY, mode: 'on' }, A)).rejects.toThrow(EndpointError);
    await expect(setupAi({ key: 'qisqa', mode: 'on' }, undefined)).rejects.toThrow(EndpointError);
    await expect(setupAi({ key: KEY, mode: 'yes' }, undefined)).rejects.toThrow(EndpointError);
  });
});

describe('matn', () => {
  it('notanish nom fon vazifasida hisoblanadi, keyin hammaga bazadan — so‘rovsiz va limitsiz', async () => {
    await on();
    const r = await text(['Bibimbap']);
    const food = { unit: 'kosa', g: 600, kcal: 730, p: 30, f: 25, c: 95, veg: 150 };
    expect(r.got).toEqual({ state: 'done', foods: { Bibimbap: food } });
    expect(await call({ op: 'state' })).toEqual({ on: true, text: 4, photo: 3 });
    const sent = JSON.parse(fetched[0].init.body!);
    expect(fetched[0].url).toBe('https://api.anthropic.com/v1/messages');
    expect(fetched[0].init.headers!['x-api-key']).toBe(KEY);
    expect(sent.messages).toEqual([{ role: 'user', content: '["Bibimbap"]' }]);
    // boshqa odam, boshqacha yozuv — bazadan
    const b = await call({ op: 'text', names: ['бибимбап'] }, B);
    expect(b).toEqual({ on: true, foods: { бибимбап: food }, limit: [] });
    expect(fetched).toHaveLength(1);
    expect(await call({ op: 'state' }, B)).toEqual({ on: true, text: 5, photo: 3 });
    // umumiy bazada kim so'ragani yo'q
    expect(Object.keys((await db.get(sql`SELECT * FROM ai_foods`)) as object).sort()).toEqual(['created_at', 'data', 'key', 'name']);
  });
  it('kuniga 5 ta; ortig‘i — limit, ovqat bo‘lmagani va xato hisobga kirmaydi', async () => {
    await on();
    reply({ foods: [{ i: 0, food: false, ...P, kcal: 0 }] });
    expect((await text(['asdfgh'])).got).toEqual({ state: 'done', foods: {} });
    fetchReply.fn = () => ({ status: 529, body: { type: 'error' } });
    expect((await text(['Paella'])).got).toEqual({ state: 'fail' });
    expect(fetched).toHaveLength(3); // 529 da yana bir marta urinadi
    expect((await call({ op: 'state' })).text).toBe(5);
    fetchReply.fn = () => ({ status: 401, body: {} });
    await text(['Paella']);
    expect(fetched).toHaveLength(4); // noto'g'ri kalitda takrorlamaydi
    expect((await jobs()).at(-1)!.result).toBe('{"err":"http_401"}');
    reply({ foods: [0, 1, 2, 3, 4].map((i) => ({ i, food: true, ...P })) });
    const r = await text(['a1x', 'b1x', 'd1x', 'e1x', 'f1x', 'g1x']);
    expect(Object.keys(r.got.foods)).toHaveLength(5);
    expect(r.limit).toEqual(['g1x']);
    expect(await text(['h1x'])).toEqual({ on: true, foods: {}, limit: ['h1x'] });
    expect((await text(['a1x'])).foods.a1x).toBeTruthy(); // bazadagisi limitda ham ochiq
  });
  it('bir vaqtda bosilsa ham limitdan oshmaydi', async () => {
    await on();
    const rs = await Promise.all(['a', 'b', 'c', 'd'].map((x) => call({ op: 'text', names: [`${x}1q`, `${x}2q`] })));
    const n = (await jobs()).reduce((a, j) => a + j.n, 0);
    expect(n).toBeLessThanOrEqual(LIMITS.text);
    expect(rs.some((r) => r.limit.length)).toBe(true);
  });
  it('hammaga birga kunlik chegara; muvaffaqiyatsiz urinishlar ham cheksiz emas', async () => {
    await on('on', '2');
    await text(['x1x']);
    await text(['x2x'], B);
    expect(await call({ op: 'state' }, ctx(503))).toEqual({ on: true, text: 0, photo: 0 });
    expect((await text(['x3x'], ctx(503))).limit).toEqual(['x3x']);
    resetDb(schema);
    await on();
    fetchReply.fn = () => ({ status: 400, body: {} });
    for (let i = 0; i < LIMITS.textTries; i++) await text([`z${i}z`]);
    expect((await call({ op: 'state' })).text).toBe(0);
  });
  it('rad etish, chala va buzuq javob — xato; vazifa navbatga tushmasa ham', async () => {
    await on();
    for (const stop of ['refusal', 'max_tokens', 'schema_enforcement_failed']) {
      reply({ foods: [{ i: 0, food: true, ...P }] }, stop);
      expect((await text([`r ${stop}`])).got).toEqual({ state: 'fail' });
    }
    fetchReply.fn = () => Promise.reject(new Error('network'));
    expect((await text(['tarmoq yo‘q'])).got).toEqual({ state: 'fail' });
    taskCtl.fail = true;
    expect(await text(['Paella'])).toEqual({ on: true, foods: {}, limit: [], fail: ['Paella'] });
    expect((await call({ op: 'state' })).text).toBe(5);
  });
  it('noto‘g‘ri kirish: uzun ro‘yxat, son, bo‘sh nom', async () => {
    await on();
    expect(await call({ op: 'text', names: 'x' })).toEqual({ on: true, foods: {}, limit: [] });
    expect(await call({ op: 'text', names: [1, '', '…', null] })).toEqual({ on: true, foods: {}, limit: [] });
    await call({ op: 'text', names: Array.from({ length: 500 }, (_, i) => `n${i}n`) });
    expect((queued[0].input.names as string[]).length).toBeLessThanOrEqual(MAX_NAMES);
  });
});

describe('natija faqat egasiga', () => {
  it('boshqaning ishi — topilmaydi; osilib qolgani 90 soniyadan keyin xato va limitdan chiqadi', async () => {
    await on();
    const r = await call({ op: 'text', names: ['Paella'] });
    expect(await call({ op: 'get', job: r.job })).toEqual({ state: 'wait' });
    expect(await call({ op: 'get', job: r.job }, B)).toEqual({ state: 'fail' });
    expect(await call({ op: 'get', job: '1 OR 1' })).toEqual({ state: 'fail' });
    expect((await call({ op: 'state' })).text).toBe(4);
    await db.run(sql`UPDATE ai_jobs SET created_at = created_at - 100`);
    expect(await call({ op: 'get', job: r.job })).toEqual({ state: 'fail' });
    expect((await call({ op: 'state' })).text).toBe(5);
  });
  it('vazifa ikki marta kelsa — bir marta bajariladi; kechagidan eski ishlar tozalanadi', async () => {
    await on();
    await call({ op: 'text', names: ['Paella'] });
    const { input } = queued[0];
    await task(input);
    await task(input);
    await task({});
    expect(fetched).toHaveLength(1);
    await db.run(sql`UPDATE ai_jobs SET day = '2020-01-01'`);
    await text(['Oromtoy']);
    expect(await jobs()).toHaveLength(1);
  });
  it('akkaunt o‘chirilsa natijalar o‘chadi, bugungi sanoq qoladi', async () => {
    await on();
    await text(['Bibimbap']);
    await accountDelete({}, A);
    expect((await jobs())[0]).toMatchObject({ result: '{}', state: 'done', n: 1 });
    expect((await call({ op: 'state' })).text).toBe(4);
  });
});

describe('rasm', () => {
  const MANTI = { name: "qo'y go'shtli manti", unit: 'dona', g: 50, kcal: 110, protein: 5, fat: 5.5, carbs: 10, veg: 5 };
  const ok = { status: 'ok', foods: [{ ...MANTI, qty: 5, other: [{ ...MANTI, name: 'Xonim' }, { ...MANTI, name: "Qo'y go'shtli manti" }] }], ask: [] };
  const photo = async (c = A) => {
    const r = await call({ op: 'photo', photo: PHOTO }, c);
    await work();
    return r.job ? call({ op: 'get', job: r.job }, c) : r;
  };
  it('butun rasm AI’ga boradi, keshdan darrov o‘chadi, bazaga yozilmaydi', async () => {
    await on();
    reply(ok);
    const r = await call({ op: 'photo', photo: PHOTO });
    expect(cached.size).toBe(3);
    expect(JSON.stringify(queued)).not.toContain('AAAA');
    await work();
    expect(cached.size).toBe(0);
    const sent = JSON.parse(fetched[0].init.body!);
    expect(sent.messages[0].content[0]).toEqual({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: PHOTO } });
    expect(JSON.stringify(await jobs())).not.toContain('AAAA');
    const got = await call({ op: 'get', job: r.job });
    expect(got).toMatchObject({ state: 'done', status: 'ok', ask: null, foods: [{ name: 'Qo‘y go‘shtli manti', unit: 'dona', g: 50, kcal: 110, qty: 5 }] });
    expect(got.foods[0].other.map((o: Any) => o.name)).toEqual(['Xonim']); // o'zi bilan bir xil nom takrorlanmaydi
  });
  it('kuniga 3 ta; xira va ovqatsiz rasm hisobga kirmaydi', async () => {
    await on();
    reply({ status: 'blurry', foods: [], ask: [] });
    expect(await photo()).toEqual({ state: 'done', status: 'blurry', foods: [], ask: null });
    reply({ status: 'ok', foods: [], ask: [] });
    expect((await photo()).status).toBe('no_food');
    expect((await call({ op: 'state' })).photo).toBe(3);
    reply(ok);
    for (let i = 0; i < 3; i++) expect((await photo()).status).toBe('ok');
    expect(await photo()).toEqual({ on: true, limit: true });
    expect(await call({ op: 'state' })).toEqual({ on: true, text: 5, photo: 0 });
  });
  it('JPEG bo‘lmagan yoki juda katta narsa qabul qilinmaydi; kesh yo‘qolsa — xato', async () => {
    await on();
    for (const x of ['', 'salom', `/9j/${'A'.repeat(300_000)}`, `iVBO${'A'.repeat(5000)}`, `/9j/${'<'.repeat(5000)}`, 5]) expect(await call({ op: 'photo', photo: x })).toEqual({ on: true, fail: true });
    expect(await jobs()).toHaveLength(0);
    const r = await call({ op: 'photo', photo: PHOTO });
    cached.clear();
    await work();
    expect(await call({ op: 'get', job: r.job })).toEqual({ state: 'fail' });
    expect(fetched).toHaveLength(0);
  });
});

describe('javobni tekshirish', () => {
  it('mumkin bo‘lmagan sonlar o‘tmaydi, kaloriya tarkibiga moslanadi', () => {
    expect(cleanPortion(P)).toMatchObject({ kcal: 730 });
    for (const bad of [{ g: 0 }, { g: 5000 }, { kcal: -5 }, { kcal: NaN }, { protein: 900 }, { unit: 'vedro' }, { veg: '5' }]) expect(cleanPortion({ ...P, ...bad })).toBeNull();
    expect(cleanPortion({ ...P, kcal: 100 })!.kcal).toBe(730); // 4·30 + 9·25 + 4·95 = 725
    expect(cleanPortion({ ...P, unit: 'stakan', g: 500, kcal: 210, protein: 2, fat: 0, carbs: 16 })!.kcal).toBe(210); // pivo
    expect(cleanPortion({ ...P, unit: 'chashka', g: 250, kcal: 2, protein: 0, fat: 0, carbs: 0.5, veg: 0 })!.kcal).toBe(0);
  });
  it('savol faqat o‘sha ovqatga va kamida ikki javob bo‘lsa', () => {
    const f = { ...P, name: 'Manti', qty: 2.3, other: [] };
    const opt = (label: string) => ({ ...P, label, name: `Manti ${label}` });
    const ask = (food: number, options: unknown[]) => [{ food, question: "Manti ichida nima bor?", options }];
    const r = readPhoto({ status: 'ok', foods: [{ ...f, g: 0 }, f], ask: ask(1, [opt("go'sht"), opt('qovoq')]) });
    expect(r.foods).toHaveLength(1);
    expect(r.foods[0].qty).toBe(2.5);
    expect(r.ask).toMatchObject({ food: 0, q: 'Manti ichida nima bor?', options: [{ label: 'Go‘sht' }, { label: 'Qovoq' }] });
    expect(readPhoto({ status: 'ok', foods: [f], ask: ask(0, [opt('qovoq')]) }).ask).toBeNull();
    expect(readPhoto({ status: 'ok', foods: [f], ask: ask(7, [opt('a'), opt('b')]) }).ask).toBeNull();
    expect(readPhoto(null).status).toBe('no_food');
  });
  it('yozuv: o‘/g‘ va tutuq, uzunlik, yashirin belgilar', () => {
    expect(uzText(" Ko'k  cho`p\u202e <b> ta'm ")).toBe('Ko‘k cho‘p b ta’m');
    expect(uzText('а'.repeat(200))).toHaveLength(60);
    expect(uzText(5 as unknown as string)).toBe('');
  });
  it('kalit ilovadagi bilan bir xil — hamma ovqat nomida', () => {
    for (const [name] of FOOD_NAMES) expect(aiKey(name)).toBe(foodKeyOf(name));
    for (const s of ['Қатиқ', 'Щи', 'O‘zbekcha  Osh!', 'Gözleme', 'Cherry cola']) expect(aiKey(s)).toBe(foodKeyOf(s));
  });
  it('so‘rov shakli: model, past kuch, taqiqlangan maydonlarsiz', () => {
    for (const r of [textRequest(['a']), photoRequest('x')] as Any[]) {
      expect(r.model).toBe('claude-haiku-5-5');
      expect(r.output_config.effort).toBe('low');
      for (const k of ['temperature', 'top_p', 'top_k', 'thinking', 'fallbacks']) expect(r).not.toHaveProperty(k);
      const walk = (s: Any): void => {
        if (s.type === 'object') {
          expect(s.additionalProperties).toBe(false);
          expect(s.required).toEqual(Object.keys(s.properties));
          Object.values(s.properties).forEach((x) => walk(x as Any));
        } else if (s.type === 'array') walk(s.items);
      };
      walk(r.output_config.format.schema);
    }
  });
});
