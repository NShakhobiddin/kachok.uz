// Botdan eslatmalar: mashg'ulot kuni ertalab va dushanba — haftalik natija (haqiqiy SQLite bilan).
import { beforeEach, describe, expect, it } from 'vitest';
import { EndpointError, replies } from './sdk';
import { db, resetDb, sql } from './sdk-db';
import * as schema from '../../tgcloud/schema.js';
import register from '../../tgcloud/endpoints/register.js';
import reminders from '../../tgcloud/endpoints/reminders.js';
import sync from '../../tgcloud/endpoints/sync.js';
import { resetBotCache } from '../../tgcloud/lib/bot.js';
import { REMIND_PAGE, runReminders } from '../../tgcloud/lib/remind.js';

const A = { initData: { user: { id: 3001, first_name: 'Sardor', last_name: 'Aliyev' } } };
// 2026-11-25 — chorshanba (weekday 2); Toshkent UTC+5
const at = (iso: string) => Date.parse(iso);
const WED_0830 = at('2026-11-25T03:30:00Z');
const MON_0900 = at('2026-11-30T04:00:00Z');

const program = (method = 'hypertrophy') => ({
  method,
  days: [
    { id: 'd1', title: 'Yuqori tana', weekday: 0, estMin: 50, exercises: [{ exerciseId: 'bench-press' }, { exerciseId: 'row' }] },
    { id: 'd2', title: 'Pastki tana', weekday: 2, estMin: 55, exercises: [{ exerciseId: 'back-squat' }, { exerciseId: 'rdl' }, { exerciseId: 'calf' }] },
    { id: 'd3', title: 'Butun tana', weekday: 4, estMin: 45, exercises: [{ exerciseId: 'deadlift' }] },
  ],
});
const log = (id: string, startedAt: string, sets: [number, number][]) => ({
  kind: 'log',
  id,
  updatedAt: Date.parse(startedAt),
  data: { id, title: 't', startedAt, finishedAt: startedAt, exercises: [{ exerciseId: 'back-squat', sets: sets.map(([kg, reps]) => ({ kg, reps, done: true })) }] },
});

async function setup(extra: unknown[] = [], prog = program()) {
  await register({}, A);
  await reminders({ on: true, hour: 8, tzOffset: 300 }, A);
  await sync({ since: 0, changes: [{ kind: 'program', id: 'current', data: prog, updatedAt: Date.now() }, ...extra] }, A);
}

type Sent = { method: string; chat_id: number; text?: string; caption?: string; chat_data?: string; html?: string; reply_markup?: { inline_keyboard: { text: string; web_app?: { url: string } }[][] } };
const sent: Sent[] = [];
const send = async (p: unknown, method = 'sendMessage') => void sent.push({ ...(p as Sent), method });
/** yuborilgan xabar matni: kartada — izoh, oddiy xabarda — matn */
const body = (m: Sent) => m.caption ?? m.text ?? '';
const card = (m: Sent) => JSON.parse(m.chat_data!);

beforeEach(() => {
  resetDb(schema);
  resetBotCache();
  sent.length = 0;
  for (const k of Object.keys(replies)) delete replies[k];
  replies.getMe = () => ({ id: 1, is_bot: true, username: 'gym_bosbot', has_main_web_app: true });
  replies.getChatMenuButton = () => ({ type: 'web_app', text: 'Ochish', web_app: { url: 'https://app1.tgcloud.ai/' } });
});

describe('Eslatmalar', () => {
  it('mashg‘ulot kuni 8:00 da — bugungi reja va "Boshlash"; ikkinchi marta yuborilmaydi', async () => {
    await setup();
    expect(await runReminders(WED_0830, send)).toMatchObject({ checked: 1, sent: 1 });
    // «Bugungi karta» vidjeti: izohda — matn, ostida — «Boshlash», ichida — holat
    expect(sent[0].method).toBe('sendWidget');
    expect(sent[0].chat_id).toBe(3001);
    expect(body(sent[0])).toContain('Salom, Sardor!');
    expect(body(sent[0])).toContain('Pastki tana: 3 ta mashq, ~55 daqiqa');
    expect(sent[0].reply_markup!.inline_keyboard[0][0].web_app!.url).toBe('https://app1.tgcloud.ai/');
    expect(card(sent[0])).toMatchObject({ d: '2026-11-25', wd: 'Chorshanba', t: 'Pastki tana', n: 3, m: 55, f: 0 });
    expect(card(sent[0]).x.map((r: string[]) => r[0])).toEqual(['Shtanga bilan o‘tirib-turish', 'Rumincha o‘lik tortish']);
    await runReminders(WED_0830 + 3600_000, send);
    expect(sent).toHaveLength(1);
  });

  it('bugun allaqachon shug‘ullangan yoki vaqt oynasidan tashqari — xabar yo‘q', async () => {
    await setup([log('L1', '2026-11-25T02:00:00Z', [[100, 5]]), log('L2', '2026-11-26T02:00:00Z', [[100, 5]])]);
    await runReminders(WED_0830, send);
    await runReminders(at('2026-11-26T03:30:00Z'), send); // payshanba — dam, lekin shug'ullangan
    await runReminders(at('2026-11-27T08:00:00Z'), send); // juma 13:00 — oynadan tashqari
    expect(sent).toHaveLength(0);
  });

  it('dam olish kuni — cho‘zilish / nafas kartasi, kuniga bitta; dastur yo‘q — xabar yo‘q', async () => {
    await setup();
    const THU = at('2026-11-26T03:30:00Z');
    expect(await runReminders(THU, send)).toMatchObject({ sent: 1 });
    expect(sent[0].method).toBe('sendWidget');
    expect(body(sent[0])).toBe('🧘 Salom, Sardor! Bugun dam olish kuni — 6 daqiqa cho‘zilish, 1 daqiqa nafas mashqi va kunlik savol shu yerning o‘zida.');
    expect(card(sent[0])).toMatchObject({ wd: 'Payshanba', t: '', z: [0, 6], nx: 'Ertaga: Butun tana · 1 mashq' });
    expect(card(sent[0]).rt.length).toBeGreaterThan(3);
    const btn = sent[0].reply_markup!.inline_keyboard[0][0];
    expect(btn.text).toBe('📱 Ilovada cho‘zilish');
    expect(btn.web_app!.url).toBe('https://app1.tgcloud.ai/stretch/stretch-morning');
    await runReminders(THU + 3600_000, send);
    expect(sent).toHaveLength(1);
    // dastur hali tuzilmagan — dam kuni ham, mashg'ulot kuni ham jim
    sent.length = 0;
    await setup([], { method: 'hypertrophy', days: [] });
    await runReminders(at('2026-11-27T03:30:00Z'), send);
    expect(sent).toHaveLength(0);
  });

  it('dam olish kuni, vidjet yuborilmasa — tugmali matnli karta: cho‘zilish, kunlik savol, suv va ilova', async () => {
    await setup();
    const sendNoWidget = async (p: unknown, method = 'sendMessage') => {
      if (method === 'sendWidget') throw Object.assign(new Error('x'), { code: 400, description: 'Bad Request: method not found' });
      await send(p, method);
    };
    await runReminders(at('2026-11-26T03:30:00Z'), sendNoWidget);
    expect(sent[0].method).toBe('sendMessage');
    expect(sent[0].text).toBe(
      '🧘 Salom, Sardor! Bugun dam olish kuni — mushaklar tiklanadi. 6 daqiqalik cho‘zilishni shu yerda qiling yoki kunlik savolga javob bering.\n\n📅 Ertaga: Butun tana · 1 mashq\n\n💧 Suv 0/8 stakan · 🍽 0 kkal · 🧘 0/6 daq',
    );
    const kb = sent[0].reply_markup!.inline_keyboard as { text: string; callback_data?: string; web_app?: object }[][];
    expect(kb.map((r) => r.map((b) => b.callback_data ?? 'app'))).toEqual([['k:s:2026-11-26:0:0:m', 'k:q:2026-11-26'], ['k:w:2026-11-26'], ['app']]);
    expect(kb[2][0].text).toBe('📱 Ilovada cho‘zilish');
  });

  it('dushanba dam kuni bo‘lsa — hafta natijasi dam kuni kartasi izohida', async () => {
    const prog = program();
    prog.days[0].weekday = 1; // «Yuqori tana» seshanbaga
    await setup([], prog);
    await runReminders(MON_0900, send);
    expect(sent).toHaveLength(1);
    expect(sent[0].method).toBe('sendWidget');
    expect(body(sent[0])).toContain('O‘tgan hafta: 0/3 mashg‘ulot');
    expect(body(sent[0])).toContain('Bugun dam olish kuni — 6 daqiqa cho‘zilish');
    expect(card(sent[0])).toMatchObject({ wd: 'Dushanba', t: '', nx: 'Ertaga: Yuqori tana · 2 mashq' });
    const kb = sent[0].reply_markup!.inline_keyboard;
    expect(kb[1][0].web_app!.url).toBe('https://app1.tgcloud.ai/stretch/stretch-morning');
  });

  it('dushanba: o‘tgan hafta natijasi + bugungi reja; hisobot havolasi', async () => {
    await setup([log('L1', '2026-11-23T13:00:00Z', [[100, 5], [100, 5]]), log('L2', '2026-11-25T13:00:00Z', [[60, 10]]), log('old', '2026-11-16T13:00:00Z', [[50, 5]])]);
    await runReminders(MON_0900, send);
    expect(sent).toHaveLength(1);
    expect(sent[0].method).toBe('sendWidget');
    expect(body(sent[0])).toContain('O‘tgan hafta: 2/3 mashg‘ulot, 3 set, 1 600 kg');
    expect(body(sent[0])).toContain('Bugun — Yuqori tana');
    expect(card(sent[0]).h).toEqual([0, 3]);
    const kb = sent[0].reply_markup!.inline_keyboard;
    expect(kb[0][0].web_app!.url).toBe('https://app1.tgcloud.ai/report?w=2026-11-23');
    expect(kb[1][0].text).toMatch(/boshlash/i);
  });

  it('chiziqli A/B dasturida kun nomi aytilmaydi (navbatni ilova hisoblaydi)', async () => {
    await setup([], program('linear'));
    await runReminders(WED_0830, send);
    expect(body(sent[0])).toContain('Bugun — kuch mashg‘uloti');
    expect(card(sent[0])).toMatchObject({ t: 'Kuch mashg‘uloti', x: [] });
  });

  it('eslatma o‘chiq yoki ro‘yxatdan o‘tmagan — xabar yo‘q; boshqa soat va mintaqa hisobga olinadi', async () => {
    await setup();
    await reminders({ on: false }, A);
    await runReminders(WED_0830, send);
    expect(sent).toHaveLength(0);
    await reminders({ on: true, hour: 19, tzOffset: 180 }, A); // Moskva 19:00 = 16:00 UTC
    await runReminders(at('2026-11-25T16:10:00Z'), send);
    expect(sent).toHaveLength(1);
  });

  it('bot bloklangan (403) — eslatmalar o‘chadi; vaqtinchalik xato — keyingi soatda qayta urinadi', async () => {
    await setup();
    const fail = (code: number) => async () => {
      throw Object.assign(new Error('x'), { code, description: code === 403 ? 'Forbidden: bot was blocked by the user' : 'Too Many Requests' });
    };
    expect(await runReminders(WED_0830, fail(429))).toMatchObject({ errors: 1 });
    expect(await runReminders(WED_0830 + 3600_000, send)).toMatchObject({ sent: 1 });
    await setup();
    expect(await runReminders(at('2026-11-27T03:30:00Z'), fail(403))).toMatchObject({ off: 1 });
    expect(await runReminders(at('2026-11-27T04:30:00Z'), send)).toMatchObject({ checked: 0 });
  });

  it('vidjet yuborilmasa (eski Telegram, Bot API xatosi) — oddiy matnli eslatma', async () => {
    await setup();
    const sendNoWidget = async (p: unknown, method = 'sendMessage') => {
      if (method === 'sendWidget') throw Object.assign(new Error('x'), { code: 400, description: 'Bad Request: method not found' });
      await send(p, method);
    };
    expect(await runReminders(WED_0830, sendNoWidget)).toMatchObject({ sent: 1, errors: 0 });
    expect(sent[0].method).toBe('sendMessage');
    expect(sent[0].text).toContain('Pastki tana: 3 ta mashq');
    // mashqlar ro'yxati va halqalar matnda, tugmalar: suv va «Boshlash»
    expect(sent[0].text).toContain('• Shtanga bilan o‘tirib-turish');
    expect(sent[0].text).toContain('💧 Suv 0/');
    const kb = sent[0].reply_markup!.inline_keyboard;
    expect(kb[0][0].text).toBe('💧 +1 stakan suv');
    expect(kb[kb.length - 1][0].text).toMatch(/boshlash/i);
  });

  it('kun boshqa kunga ko‘chirilgan bo‘lsa — eslatma yangi kuni keladi', async () => {
    // chorshanbadagi «Pastki tana» shu hafta payshanbaga ko'chirilgan
    await setup([{ kind: 'meta', id: 'state', updatedAt: Date.now(), data: { weekMoves: { week: '2026-11-23', moves: { d2: 3 } } } }]);
    await runReminders(WED_0830, send);
    // chorshanba endi dam kuni — ertaga ko'chirilgan mashg'ulot
    expect(card(sent[0])).toMatchObject({ wd: 'Chorshanba', t: '', nx: 'Ertaga: Pastki tana · 3 mashq' });
    await runReminders(at('2026-11-26T03:30:00Z'), send);
    expect(sent).toHaveLength(2);
    expect(card(sent[1])).toMatchObject({ wd: 'Payshanba', t: 'Pastki tana' });
  });

  it('sozlash: ro‘yxatdan o‘tmagan — rad; noto‘g‘ri soat/mintaqa — eskisi qoladi', async () => {
    try {
      await reminders({ on: true }, A);
      expect.unreachable();
    } catch (e) {
      expect((e as EndpointError).parameters?.code).toBe('NOT_REGISTERED');
    }
    await register({}, A);
    const r = await reminders({ on: true, hour: 99, tzOffset: 99999 }, A);
    expect(r).toMatchObject({ remind: true, remindHour: 8 });
  });
});

describe('Eslatmalar: ko‘p foydalanuvchi', () => {
  it('sahifalab o‘qiladi — hech kim tushib qolmaydi; soati kelmaganlar o‘qilmaydi', async () => {
    await setup();
    // A (id 1) — 8:00, Toshkent; qo'shimcha: oynadagilar (8:00, UTC+5) va oynadan tashqaridagilar (20:00)
    const n = REMIND_PAGE * 2 + 5;
    const rows = Array.from({ length: n + 300 }, (_, i) => `(${100000 + i}, 'U', ${Date.now()}, 1, 300, ${i < n ? 8 : 20})`).join(',');
    await db.run(sql`INSERT INTO users (tg_id, name, registered_at, remind, tz_offset, remind_hour) VALUES ${sql.raw(rows)}`);
    // UTC-3 dagi foydalanuvchi: mahalliy 00:30 — eslatma soati 0 (yarim tun) bo'lsa ham oynada
    await db.run(sql`INSERT INTO users (tg_id, name, registered_at, remind, tz_offset, remind_hour) VALUES (999999, 'W', ${Date.now()}, 1, -180, 0)`);
    const out = await runReminders(WED_0830, send);
    expect(out.checked).toBe(1 + n + 1);
    expect(sent.filter((m) => m.chat_id === 3001)).toHaveLength(1);
  });
});
