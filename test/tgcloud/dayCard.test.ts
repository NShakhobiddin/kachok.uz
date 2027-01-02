// Kun kartasi: ko'rinishi (rasm va jadval | rasm va izoh | matn), biriktirish, o'zini yangilash va tugmalari — haqiqiy SQLite bilan.
import fs from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import { cached, calls, queued, replies, taskCtl } from './sdk';
import { db, resetDb, sql } from './sdk-db';
import * as schema from '../../tgcloud/schema.js';
import account from '../../tgcloud/endpoints/account.js';
import accountDelete from '../../tgcloud/endpoints/accountDelete.js';
import register from '../../tgcloud/endpoints/register.js';
import sync from '../../tgcloud/endpoints/sync.js';
import callbackQuery from '../../tgcloud/handlers/callback_query.js';
import onMessage from '../../tgcloud/handlers/message.js';
import { resetBotCache } from '../../tgcloud/lib/bot.js';
import { ARTS, artOf, REST_ART } from '../../tgcloud/lib/bodyArt.js';
import { cardState } from '../../tgcloud/lib/card.js';
import { cardView, plainHtml, richHtml } from '../../tgcloud/lib/cardView.js';
import { onCardCallback, refreshCard, runDayCard, sendCard } from '../../tgcloud/lib/dayCard.js';
import { EX_MUSCLES, MUSCLE_KEYS } from '../../tgcloud/lib/exmuscles.js';
import { QUIZ } from '../../tgcloud/lib/quiz.js';
import { STRETCHES } from '../../tgcloud/lib/stretches.js';
import { exMuscles } from '../../scripts/tgcloud/exMuscles';
import { applyWeekMoves, freeDays } from '../../src/engine/today';
import { MUSCLES } from '../../src/data/catalog';
import type { WorkoutDay } from '../../src/types';

const A = { initData: { user: { id: 4001, first_name: 'Sardor' } } };
const URL = 'https://app1.tgcloud.ai/';
// 2026-11-25 — chorshanba (mashg'ulot kuni), 26 — payshanba (dam), Toshkent 08:30
const WED = Date.parse('2026-11-25T03:30:00Z');
const THU = Date.parse('2026-11-26T03:30:00Z');
const D = '2026-11-25';
const T = '2026-11-26';
const program = {
  method: 'hypertrophy',
  days: [
    { id: 'd1', title: 'Yuqori tana', weekday: 0, estMin: 50, exercises: [{ exerciseId: 'bench-press', sets: 3, repMin: 6, repMax: 10 }] },
    {
      id: 'd2',
      title: 'Pastki tana',
      weekday: 2,
      estMin: 55,
      exercises: [
        { exerciseId: 'back-squat', sets: 3, repMin: 6, repMax: 8 },
        { exerciseId: 'rdl', sets: 3, repMin: 8, repMax: 10 },
        { exerciseId: 'leg-press', sets: 3, repMin: 10, repMax: 10 },
        { exerciseId: 'calf-raise', sets: 3, repMin: 10, repMax: 15 },
      ],
    },
    { id: 'd3', title: 'Butun tana', weekday: 4, estMin: 45, exercises: [{ exerciseId: 'lat-pulldown', sets: 3, repMin: 8, repMax: 12 }] },
  ],
};
type Btn = { text: string; callback_data?: string; web_app?: { url: string }; style?: string };
type Params = {
  chat_id: number;
  message_id?: number;
  text?: string;
  caption?: string;
  photo?: string;
  media?: { media: string; caption: string };
  rich_message?: { html: string };
  reply_markup: { inline_keyboard: Btn[][] };
};
const of = (method: string) => calls.filter((c) => c.method === method).map((c) => c.params as Params);
const toasts = () => of('answerCallbackQuery').map((p) => p.text);
const kbd = (p: Params) => p.reply_markup.inline_keyboard.map((r) => r.map((b) => b.callback_data ?? b.web_app!.url.replace(URL, '/')));
const row = () => db.get(sql`SELECT * FROM day_cards WHERE user_id = 1`) as Promise<Record<string, unknown> | null>;
const user = () => db.get(sql`SELECT * FROM users WHERE tg_id = 4001`) as Promise<{ id: number; tg_id: number; tg_ver: number; tz_offset: number }>;
const put = (kind: string, id: string, data: unknown, updatedAt = Date.now()) => sync({ since: 0, changes: [{ kind, id, data, updatedAt }] }, A);
const meta = async () => JSON.parse(((await db.get(sql`SELECT data FROM docs WHERE user_id = 1 AND kind = 'meta' AND doc_id = 'state'`)) as { data: string }).data);
const fail = (code: number, description: string) => () => {
  throw Object.assign(new Error('x'), { code, description });
};
const cb = (data: string, id = 9, from = 4001, photo = true) => ({ id: 'cq1', from: { id: from }, data, message: { message_id: id, chat: { id: from, type: 'private' }, ...(photo ? { photo: [{}] } : {}) } });

let nextId = 100;
beforeEach(async () => {
  resetDb(schema);
  resetBotCache();
  calls.length = 0;
  queued.length = 0;
  cached.clear();
  taskCtl.fail = false;
  nextId = 100;
  for (const k of Object.keys(replies)) delete replies[k];
  replies.getChatMenuButton = () => ({ type: 'web_app', text: 'Ochish', web_app: { url: URL } });
  for (const m of ['sendRichMessage', 'sendPhoto', 'sendMessage']) replies[m] = () => ({ message_id: nextId++ });
  await register({}, A);
  await put('program', 'current', program, WED - 5000);
  await put('meta', 'state', { targets: { kcal: 2800, waterMl: 2000, waterTrainMl: 500 } }, WED - 5000);
  calls.length = 0;
  queued.length = 0;
});

describe('Kun kartasi: ko‘rinishi', () => {
  it('mashg‘ulot kuni: sarlavha, uchta mashq va qolgani, kunlik sonlar, tugmalar', async () => {
    const v = cardView(await cardState({ id: 1, tz_offset: 300 }, WED), URL);
    expect(v.title).toBe('Bugun: Pastki tana, 55 daqiqa');
    expect(v.rows.map((r: string[]) => r[1])).toEqual(['3 × 6–8', '3 × 8–10', '3 × 10']);
    expect(v.more).toBe('yana 1 ta mashq');
    expect(v.stats).toEqual([
      ['Ovqat', '0 / 2 800 kkal'],
      ['Suv', '0 / 10 stakan'],
      ['Hafta', '0 / 3 kun'],
    ]);
    const kb = kbd({ chat_id: 1, reply_markup: { inline_keyboard: v.kb } });
    expect(kb).toEqual([['/?start=1'], ['/ask?min=30', `k:e:${D}`], [`k:w:${D}`, '/nutrition?eat=1']]);
    // bitta yashil tugma; payshanba bo'sh — «Ertaga»
    expect(v.kb.flat().filter((b: Btn) => b.style)).toEqual([expect.objectContaining({ text: 'Boshlash', style: 'success' })]);
    expect(v.kb[1].map((b: Btn) => b.text)).toEqual(['30 daqiqam bor', 'Ertaga']);
    expect(v.art).toBe('lower');
  });

  it('dam kuni: cho‘zilish, keyingi mashg‘ulot, kunlik savol; bajarilgan kun: natija; dastursiz: tuzish', async () => {
    const rest = cardView(await cardState({ id: 1, tz_offset: 300 }, THU), URL);
    expect(rest.title).toBe('Bugun dam olish kuni');
    expect(rest.art).toBe(REST_ART);
    expect(rest.rows).toEqual([
      ['Cho‘zilish', '0 / 6 daqiqa'],
      ['Ertaga', 'Butun tana, 1 ta mashq'],
    ]);
    expect(kbd({ chat_id: 1, reply_markup: { inline_keyboard: rest.kb } })).toEqual([[`k:s:${T}:0:0:m`, `k:q:${T}`], [`k:w:${T}`, '/nutrition?eat=1'], ['/stretch/stretch-morning']]);

    const log = { id: 'L1', dayId: 'd2', startedAt: '2026-11-25T02:00:00.000Z', finishedAt: '2026-11-25T02:50:00.000Z', durationMin: 50, exercises: [{ exerciseId: 'back-squat', sets: [{ done: true, kg: 60, reps: 8 }, { done: true, kg: 60, reps: 8 }] }] };
    await put('log', 'L1', log, WED);
    const done = cardView(await cardState({ id: 1, tz_offset: 300 }, WED), URL);
    expect(done.title).toBe('Bugun: Pastki tana bajarildi');
    expect(done.rows).toEqual([['Vaqt', '50 daqiqa'], ['Setlar', '2 ta'], ['Ko‘tarilgan yuk', '960 kg']]);
    expect(kbd({ chat_id: 1, reply_markup: { inline_keyboard: done.kb } })[0]).toEqual(['/summary/L1']);
    // ertasi haftada vazn ko'rinadi
    const next = cardView(await cardState({ id: 1, tz_offset: 300 }, WED + 7 * 86400_000), URL);
    expect(next.rows[0][1]).toBe('3 × 6–8, 60 kg');

    await put('program', 'current', { days: [] }, WED + 1);
    const empty = cardView(await cardState({ id: 1, tz_offset: 300 }, THU), URL);
    expect(empty.title).toBe('Dastur hali tuzilmagan');
    expect(empty.stats.map((r: string[]) => r[0])).toEqual(['Ovqat', 'Suv']);
    expect(empty.kb[0][0]).toMatchObject({ text: 'Dastur tuzish', style: 'success' });
  });

  it('jadval va izoh: nomlar HTML dan himoyalangan, izoh 1024 belgidan oshmaydi, emoji yo‘q', async () => {
    const st = await cardState({ id: 1, tz_offset: 300 }, WED);
    const v = cardView({ ...st, t: '<b>A&B</b>' }, URL, { note: `Salom, <Ali>! ${'uzun gap '.repeat(300)}` });
    const html = richHtml(v, `${URL}bot/m-lower.jpg`);
    expect(html).toContain(`<img src="${URL}bot/m-lower.jpg"/><h4>Bugun: &lt;b&gt;A&amp;B&lt;/b&gt;, 55 daqiqa</h4>`);
    expect(html).toContain('<td align="right">3 × 6–8</td>');
    expect(html).not.toContain('<Ali>');
    const cap = plainHtml(v);
    expect(cap.length).toBeLessThanOrEqual(1000);
    expect(cap).toContain('<b>Bugun: &lt;b&gt;A&amp;B&lt;/b&gt;, 55 daqiqa</b>');
    expect(cap).toContain('Hafta: <b>0 / 3 kun</b>');
    expect(html + cap).not.toMatch(/\p{Extended_Pictographic}/u);
  });

  it('tana rasmi: har rasm fayli bor (ikki jins), mushaklar ro‘yxati ilovaniki bilan bir xil, tanlov to‘g‘ri', () => {
    expect({ keys: MUSCLE_KEYS, map: EX_MUSCLES }).toEqual(exMuscles());
    const known = new Set(Object.keys(MUSCLES));
    expect(MUSCLE_KEYS.every((k: string) => known.has(k))).toBe(true);
    for (const [name, a] of Object.entries(ARTS)) for (const k of [...a.on, ...a.dim]) expect(MUSCLE_KEYS, name).toContain(k);
    const files = fs.readdirSync('public/bot').sort();
    expect(files).toEqual([...Object.keys(ARTS), REST_ART].flatMap((n) => [`f-${n}.jpg`, `m-${n}.jpg`]).sort());
    const day = (...ids: string[]) => artOf(ids.map((exerciseId) => ({ exerciseId, sets: 3 })));
    expect(day('bench-press', 'db-shoulder-press', 'rope-triceps-pushdown')).toBe('push');
    expect(day('lat-pulldown', 'barbell-row', 'barbell-curl')).toBe('pull');
    expect(day('back-squat', 'bench-press', 'barbell-row')).toBe('full');
    expect(day('barbell-curl', 'rope-triceps-pushdown')).toBe('arms');
    expect(day('plank', 'crunch')).toBe('core');
    expect(day('yoq-mashq')).toBe(REST_ART);
    expect(artOf(undefined)).toBe(REST_ART);
  });
});

describe('Kun kartasi: yuborish va biriktirish', () => {
  it('yangi Telegram (10.1+) — jadvalli; eski yoki noma’lum — rasm va izoh; rasm o‘tmasa — matn', async () => {
    await sendCard(await user(), { now: WED });
    expect(of('sendPhoto')[0]).toMatchObject({ chat_id: 4001, photo: `${URL}bot/m-lower.jpg`, parse_mode: 'HTML' });
    expect(of('sendRichMessage')).toHaveLength(0);
    // ilova versiyani aytadi; noto'g'risi e'tiborsiz
    await account({ tgVersion: '10.1' }, A);
    expect((await user()).tg_ver).toBe(1001);
    await account({ tgVersion: 'x' }, A);
    expect((await user()).tg_ver).toBe(1001);
    await sendCard(await user(), { now: WED });
    expect(of('sendRichMessage')[0].rich_message!.html).toContain('<h4>Bugun: Pastki tana, 55 daqiqa</h4>');
    replies.sendRichMessage = fail(400, 'Bad Request: method not available');
    replies.sendPhoto = fail(400, 'Bad Request: wrong file identifier');
    const r = await sendCard(await user(), { now: WED });
    expect(r).toEqual({
      kind: 'text',
      why: [
        { kind: 'rich', code: 400, description: 'Bad Request: method not available' },
        { kind: 'photo', code: 400, description: 'Bad Request: wrong file identifier' },
      ],
    });
    expect(of('sendMessage')[0].text).toMatch(/^<b>Bugun: Pastki tana, 55 daqiqa<\/b>\n\n/);
  });

  it('rasm Telegram’ga bir marta yuklanadi: keyin o‘sha fayl; fayl eskirsa — manzildan qayta', async () => {
    replies.sendPhoto = () => ({ message_id: nextId++, photo: [{ file_id: 'kichik' }, { file_id: 'FILE1' }] });
    await sendCard(await user(), { now: WED });
    await sendCard(await user(), { now: WED });
    expect(of('sendPhoto').map((p) => p.photo)).toEqual([`${URL}bot/m-lower.jpg`, 'FILE1']);
    replies.sendPhoto = (p) => {
      if ((p as Params).photo === 'FILE1') return fail(400, 'Bad Request: wrong file identifier')();
      return { message_id: nextId++, photo: [{ file_id: 'FILE2' }] };
    };
    expect(await sendCard(await user(), { now: WED })).toEqual({ kind: 'photo', why: [] });
    await sendCard(await user(), { now: WED });
    expect(of('sendPhoto').map((p) => p.photo).slice(2)).toEqual(['FILE1', `${URL}bot/m-lower.jpg`, 'FILE2']);
  });

  it('bloklangan yoki «juda ko‘p so‘rov» — boshqa ko‘rinishda qayta yuborilmaydi, xato yuqoriga', async () => {
    for (const code of [403, 429]) {
      replies.sendPhoto = fail(code, 'x');
      await expect(sendCard(await user(), { now: WED })).rejects.toMatchObject({ code });
    }
    expect(of('sendMessage')).toHaveLength(0);
    expect(await row()).toBeNull();
  });

  it('chatda bitta karta: yangisi jim biriktiriladi, eskisi o‘chadi (48 soatdan eski — faqat uziladi)', async () => {
    await sendCard(await user(), { now: WED });
    await runDayCard({ uid: 1 }, WED);
    expect(of('pinChatMessage')).toEqual([{ chat_id: 4001, message_id: 100, disable_notification: true }]);
    expect(of('deleteMessage')).toHaveLength(0);
    await sendCard(await user(), { now: WED });
    // fon vazifasi ulgurmasdan yana yuborilsa ham eskilari qolib ketmaydi
    await sendCard(await user(), { now: WED });
    await runDayCard({ uid: 1 }, WED);
    expect(of('deleteMessage').map((p) => p.message_id)).toEqual([100, 101]);
    replies.deleteMessage = fail(400, "Bad Request: message can't be deleted");
    await sendCard(await user(), { now: WED });
    await runDayCard({ uid: 1 }, WED);
    expect(of('unpinChatMessage')).toEqual([{ chat_id: 4001, message_id: 102 }]);
    expect(await row()).toMatchObject({ message_id: 103, pinned: 1, old_id: null });
  });

  it('/bugun va /start — karta (start’da salom); biriktirish fonda, navbat ishlamasa — darhol; xizmat yozuviga javob yo‘q', async () => {
    const msg = (text: string) => ({ message_id: 5, chat: { id: 4001, type: 'private' }, from: { id: 4001, first_name: 'Sardor' }, text, date: 0 });
    await onMessage(msg('/bugun'));
    expect(of('sendPhoto')).toHaveLength(1);
    expect(queued).toEqual([{ name: 'dayCard', input: { uid: 1 } }]);
    taskCtl.fail = true;
    await onMessage(msg('/start'));
    expect(of('sendPhoto')[1].caption).toContain('Salom, Sardor!');
    expect(of('pinChatMessage').map((p) => p.message_id)).toEqual([101]);
    expect(of('deleteMessage').map((p) => p.message_id)).toEqual([100]);
    const before = calls.length;
    await onMessage({ message_id: 77, chat: { id: 4001, type: 'private' }, from: { id: 1, is_bot: true }, pinned_message: { message_id: 101 }, date: 0 });
    expect(calls.slice(before)).toEqual([{ method: 'deleteMessage', params: { chat_id: 4001, message_id: 77 } }]);
    // odam o'zi biror narsani biriktirsa — bot aralashmaydi
    await onMessage({ message_id: 78, chat: { id: 4001, type: 'private' }, from: { id: 4001 }, pinned_message: { message_id: 5 }, date: 0 });
    expect(calls).toHaveLength(before + 1);
  });
});

describe('Kun kartasi: o‘zini yangilaydi', () => {
  it('ilovadagi o‘zgarish: bitta kechiktirilgan vazifa; o‘zgarmasa — tahrir yo‘q; karta yo‘q bo‘lsa — vazifa ham yo‘q', async () => {
    await put('meta', 'state', { water: { [D]: 250 } }, WED);
    expect(queued).toHaveLength(0);
    await sendCard(await user(), { now: WED });
    queued.length = 0;
    await put('meta', 'state', { water: { [D]: 500 } }, WED + 1);
    await put('food', D, [{ id: 'f1', kcal: 696 }], WED + 2);
    await sync({ since: 0, changes: [{ kind: 'active', id: 'current', data: {}, updatedAt: WED + 3 }] }, A);
    await sync({ since: 0, changes: [] }, A);
    expect(queued).toEqual([{ name: 'dayCard', input: { uid: 1 }, delay: 6 }]);
    await runDayCard(queued[0].input, WED);
    expect(of('editMessageCaption')[0]).toMatchObject({ chat_id: 4001, message_id: 100 });
    expect(of('editMessageCaption')[0].caption).toContain('Ovqat: <b>696');
    expect(of('editMessageCaption')[0].caption).toContain('Suv: <b>2 / ');
    await runDayCard({ uid: 1 }, WED);
    expect(of('editMessageCaption')).toHaveLength(1);
    // vazifa boshlangach keyingi o'zgarish yana navbatga tushadi
    await put('meta', 'state', { water: { [D]: 750 } }, WED + 4);
    expect(queued).toHaveLength(2);
    // navbat ishlamasa ham sinxron xatosiz
    await db.run(sql`UPDATE day_cards SET queued = 0`);
    taskCtl.fail = true;
    await expect(put('meta', 'state', { water: { [D]: 1000 } }, WED + 5)).resolves.toBeTruthy();
  });

  it('yangi kun: har soatlik aylanish kechagi kartani bugungisiga almashtiradi (rasm ham), tunda va tashlab ketilganda — yo‘q', async () => {
    await sendCard(await user(), { now: WED, extra: { note: 'Salom!' } });
    await runDayCard({ after: 0 }, WED);
    expect(await row()).toMatchObject({ pinned: 1, day: D });
    // Toshkent 03:30 — hali tun
    await runDayCard({ after: 0 }, THU - 5 * 3600_000);
    expect(of('editMessageMedia')).toHaveLength(0);
    await runDayCard({ after: 0 }, THU);
    const m = of('editMessageMedia')[0].media!;
    expect(m.media).toBe(`${URL}bot/m-rest.jpg`);
    expect(m.caption).toMatch(/^<b>Bugun dam olish kuni<\/b>/);
    expect(m.caption).not.toContain('Salom!');
    expect(await row()).toMatchObject({ day: T });
    await runDayCard({ after: 0 }, THU + 15 * 86400_000);
    expect(of('editMessageMedia')).toHaveLength(1);
  });

  it('xabar chatdan o‘chirilgan yoki bot bloklangan — karta unutiladi; akkaunt o‘chsa — karta ham o‘chadi', async () => {
    await sendCard(await user(), { now: WED });
    await put('meta', 'state', { water: { [D]: 250 } }, WED);
    replies.editMessageCaption = fail(400, 'Bad Request: message to edit not found');
    expect(await refreshCard(1, WED)).toBe(false);
    expect(await row()).toBeNull();
    await sendCard(await user(), { now: WED });
    await accountDelete({}, A);
    expect(of('deleteMessage').at(-1)).toEqual({ chat_id: 4001, message_id: 101 });
    expect(await row()).toBeNull();
  });
});

describe('Kun kartasi: tugmalar', () => {
  it('+1 stakan: bulutga yoziladi, karta yangilanadi, qisqa javob', async () => {
    await sendCard(await user(), { now: WED, extra: { note: 'Salom!' } });
    await onCardCallback(cb(`k:w:${D}`, 100), WED);
    await onCardCallback(cb(`k:w:${D}`, 100), WED);
    expect((await meta()).water).toEqual({ [D]: 500 });
    expect(of('editMessageCaption').at(-1)!.caption).toContain('Suv: <b>2 / 10 stakan</b>');
    expect(toasts()).toEqual(['Suv: 1 / 10 stakan', 'Suv: 2 / 10 stakan']);
    // salom — faqat yangi kelgan kartada; hafta natijasi va hisobot tugmasi kun oxirigacha turadi
    expect(of('sendPhoto')[0].caption).toContain('Salom!');
    expect(of('editMessageCaption').at(-1)!.caption).not.toContain('Salom!');
    await sendCard(await user(), { now: WED, extra: { note: 'O‘tgan hafta: 2 / 3', report: '2026-11-16' } });
    await onCardCallback(cb(`k:w:${D}`, 101), WED);
    expect(of('editMessageCaption').at(-1)!.caption).toContain('O‘tgan hafta: 2 / 3');
    expect(kbd(of('editMessageCaption').at(-1)!).at(-1)).toEqual(['/report?w=2026-11-16']);
  });

  it('«Ertaga»: faqat shu hafta ko‘chadi (ilovadagi bo‘sh kunlar bilan bir xil), «bugun qilaman» — qaytaradi', async () => {
    await sendCard(await user(), { now: WED });
    await onCardCallback(cb(`k:e:${D}`, 100), WED);
    const wm = (await meta()).weekMoves;
    expect(wm).toEqual({ week: '2026-11-23', moves: { d2: 3 } });
    const days = program.days as unknown as WorkoutDay[];
    expect(freeDays(applyWeekMoves(days, undefined, '2026-11-23'), 2, 'd2')[0].weekday).toBe(3);
    expect(applyWeekMoves(days, wm, '2026-11-23').find((d) => d.id === 'd2')!.weekday).toBe(3);
    // boshqa meta kalitlari joyida
    expect((await meta()).targets.kcal).toBe(2800);
    expect(toasts().at(-1)).toBe('«Pastki tana» ertangi kunga ko‘chdi');
    const e = of('editMessageMedia').at(-1)!;
    expect(e.media!.media).toBe(`${URL}bot/m-rest.jpg`);
    expect(e.media!.caption).toContain('«Pastki tana» ertangi kunga ko‘chdi.');
    expect(e.reply_markup.inline_keyboard.flat().map((b) => b.text)).toContain('«Pastki tana»ni bugun qilaman');
    await onCardCallback(cb(`k:u:${D}`, 100), WED);
    expect((await meta()).weekMoves.moves).toEqual({ d2: 2 });
    expect(of('editMessageMedia').at(-1)!.media!.caption).toMatch(/^<b>Bugun: Pastki tana/);
    // ikkinchi marta bosilsa — hech narsa o'zgarmaydi
    await onCardCallback(cb(`k:u:${D}`, 100), WED);
    expect((await meta()).weekMoves.moves).toEqual({ d2: 2 });
  });

  it('ertaga band bo‘lsa — keyingi bo‘sh kun; hafta oxirida bo‘sh kun qolmasa — tugma yo‘q', async () => {
    const FRI = Date.parse('2026-11-27T03:30:00Z');
    await put('program', 'current', { ...program, days: [...program.days, { id: 'd4', title: 'Qo‘llar', weekday: 5, estMin: 30, exercises: [{ exerciseId: 'barbell-curl', sets: 3, repMin: 8, repMax: 12 }] }] }, WED);
    const fri = cardView(await cardState({ id: 1, tz_offset: 300 }, FRI), URL);
    expect(fri.kb[1][1].text).toBe('Yakshanbaga');
    const sat = cardView(await cardState({ id: 1, tz_offset: 300 }, FRI + 86400_000), URL);
    expect(sat.kb[1].map((b: Btn) => b.text)).toEqual(['15 daqiqam bor', 'Ertaga']);
    await put('program', 'current', { days: [{ id: 'd9', title: 'Yakshanba', weekday: 6, estMin: 45, exercises: program.days[0].exercises }] }, WED + 1);
    const sun = cardView(await cardState({ id: 1, tz_offset: 300 }, FRI + 2 * 86400_000), URL);
    expect(sun.kb[1].map((b: Btn) => b.text)).toEqual(['30 daqiqam bor']);
  });

  it('kunlik savol: variantlar; javobdan keyin belgilar, izoh, dars; ikkinchi javob hisoblanmaydi; oynada turganda o‘zi almashmaydi', async () => {
    await sendCard(await user(), { now: THU });
    await onCardCallback(cb(`k:q:${T}`, 100), THU);
    const view = of('editMessageCaption').at(-1)!;
    const item = QUIZ.find((x) => view.caption!.endsWith(x[0].replace(/&/g, '&amp;')))!;
    expect(kbd(view)).toEqual([...item[1].map((_: string, i: number) => [`k:a:${T}:${i}`]), [`k:r:${T}`]]);
    await put('meta', 'state', { water: { [T]: 250 } }, THU);
    expect(await refreshCard(1, THU + 1000)).toBe(false);
    const wrong = (item[2] + 1) % item[1].length;
    await onCardCallback(cb(`k:a:${T}:${wrong}`, 100), THU);
    expect(toasts().at(-1)).toBe('Noto‘g‘ri');
    const after = of('editMessageCaption').at(-1)!.caption!;
    expect(after).toContain(`✓ ${item[1][item[2]]}`);
    expect(after).toContain(`✗ ${item[1][wrong]}`);
    await onCardCallback(cb(`k:a:${T}:${item[2]}`, 100), THU);
    expect(toasts().at(-1)).toBe('Noto‘g‘ri');
    await onCardCallback(cb(`k:r:${T}`, 100), THU);
    expect(of('editMessageCaption').at(-1)!.reply_markup.inline_keyboard[0][1].text).toBe('Kunlik savol ✗');
    // oynada unutilsa — 15 daqiqadan keyin karta qaytadi
    await onCardCallback(cb(`k:q:${T}`, 100), THU);
    expect(await refreshCard(1, THU + 16 * 60_000)).toBe(true);
  });

  it('cho‘zilish: qadamma-qadam; tugagach o‘tgan vaqt ilovaga; juda tez bosilsa — yozilmaydi', async () => {
    const steps = STRETCHES['stretch-morning'].st;
    const t0 = Math.floor(THU / 1000);
    await onCardCallback(cb(`k:s:${T}:0:0:m`), THU);
    expect(of('editMessageCaption').at(-1)!.caption).toBe(`<b>${STRETCHES['stretch-morning'].t}, 1 / ${steps.length}</b>\n\n${steps[0][0]}\n\n${steps[0][1]} soniya ushlab turing, keyin «Keyingi»ni bosing.\n\nKeyingisi: ${steps[1][0]}`);
    expect(kbd(of('editMessageCaption').at(-1)!)).toEqual([[`k:s:${T}:1:${t0}:m`, `k:r:${T}`]]);
    await onCardCallback(cb(`k:s:${T}:${steps.length - 1}:${t0}:m`), THU + 300_000);
    expect(of('editMessageCaption').at(-1)!.reply_markup.inline_keyboard[0][0].text).toBe('Tugatish');
    await onCardCallback(cb(`k:s:${T}:${steps.length}:${t0}:m`), THU + 10_000);
    expect((await meta()).stretchLog).toBeUndefined();
    await onCardCallback(cb(`k:s:${T}:${steps.length}:${t0}:m`), THU + 360_000);
    expect(of('editMessageMedia').at(-1)!.media!.caption).toContain('Cho‘zilish tugadi: 6 daqiqa ilovaga yozildi.');
    expect((await meta()).stretchLog).toEqual({ [T]: 6 });
  });

  it('kechagi karta: amal bugunga yozilmaydi, karta bugungisiga almashadi; begona va buzuq so‘rovlar — hech narsa', async () => {
    await onCardCallback(cb(`k:w:${D}`), THU);
    expect((await meta()).water).toBeUndefined();
    expect(of('editMessageMedia').at(-1)!.media!.caption).toMatch(/^<b>Bugun dam olish kuni/);
    expect(toasts()).toEqual(['Yangi kun boshlandi, karta yangilandi']);
    const before = calls.filter((c) => c.method.startsWith('edit')).length;
    await onCardCallback(cb(`k:w:${D}`, 9, 999), WED);
    await onCardCallback(cb('boshqa'), WED);
    await onCardCallback(cb(`k:s:${D}:0:0:x`), WED);
    await callbackQuery({ id: 'cq2', from: { id: 4001 }, data: `k:w:${D}` });
    expect(calls.filter((c) => c.method.startsWith('edit'))).toHaveLength(before);
    expect(toasts().slice(1)).toEqual(['Avval ilovada ro‘yxatdan o‘ting', undefined, undefined, undefined]);
  });

  it('matnli (eski) karta ham ishlaydi: o‘z turida tahrirlanadi', async () => {
    await onCardCallback(cb(`k:w:${D}`, 9, 4001, false), WED);
    expect(of('editMessageText')[0]).toMatchObject({ message_id: 9, parse_mode: 'HTML' });
    expect(of('editMessageText')[0].text).toContain('Suv: <b>1 / 10 stakan</b>');
  });
});
