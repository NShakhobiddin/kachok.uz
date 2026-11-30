// GBMetrics (analitika/CRM) ulanishi: bot xabarlari, Mini App eventlari, eslatmalar va akkaunt o'chirish.
// Haqiqiy SQLite bilan; tashqi so'rovlar — sdk.fetch nusxasi (fetched) orqali tekshiriladi.
import { beforeEach, describe, expect, it } from 'vitest';
import { EndpointError, fetched, fetchReply, replies } from './sdk';
import { db, resetDb, sql } from './sdk-db';
import * as schema from '../../tgcloud/schema.js';
import message from '../../tgcloud/handlers/message.js';
import track from '../../tgcloud/endpoints/track.js';
import register from '../../tgcloud/endpoints/register.js';
import reminders from '../../tgcloud/endpoints/reminders.js';
import sync from '../../tgcloud/endpoints/sync.js';
import accountDelete from '../../tgcloud/endpoints/accountDelete.js';
import setupMetrics from '../../scripts/tgcloud/setupAnalytics.js';
import { resetBotCache } from '../../tgcloud/lib/bot.js';
import { appEvents, botEvents, resetMetricsCache } from '../../tgcloud/lib/metrics.js';
import { runReminders } from '../../tgcloud/lib/remind.js';

const URL = 'https://metrics.gymbos.uz';
const KEY = 'sk_bot_test_key_1234567890';
const A = { initData: { user: { id: 4001, first_name: 'Aziz', username: 'aziz' }, start_param: 'site_hero' } };

const msg = (text: string | null, extra: Record<string, unknown> = {}) => ({
  message_id: 7,
  date: 1764500000,
  chat: { id: 4001, type: 'private' },
  from: { id: 4001, first_name: 'Aziz', username: 'aziz', language_code: 'uz' },
  ...(text === null ? {} : { text }),
  ...extra,
});
const body = (i = 0) => JSON.parse(fetched[i].init.body as string);

async function configure() {
  expect(await setupMetrics({ url: URL + '/', key: KEY }, {})).toEqual({ admins: 0, analytics: 'on', gbmetrics: URL });
  resetMetricsCache();
}

beforeEach(() => {
  resetDb(schema);
  resetBotCache();
  resetMetricsCache();
  fetched.length = 0;
  fetchReply.fn = () => ({ status: 200, body: { ok: true } });
  for (const k of Object.keys(replies)) delete replies[k];
  replies.getMe = () => ({ id: 1, is_bot: true, username: 'gym_bosbot', has_main_web_app: true });
  replies.getChatMenuButton = () => ({ type: 'web_app', text: 'Ochish', web_app: { url: 'https://app1.tgcloud.ai/' } });
});

describe('GBMetrics: sozlash', () => {
  it('GBMetrics sozlanmagan bo‘lsa — tashqariga hech narsa ketmaydi (faqat shu bazaga yoziladi)', async () => {
    await message(msg('/start src_instagram'));
    expect(fetched).toHaveLength(0);
    expect(await track({ events: [{ event: 'app_open' }] }, A)).toEqual({ ok: true, n: 1 });
    expect(fetched).toHaveLength(0);
  });

  it('ANALYTICS=off — Mini App yuborishni to‘xtatadi', async () => {
    await setupMetrics({ analytics: 'off' }, {});
    resetMetricsCache();
    expect(await track({ events: [{ event: 'app_open' }] }, A)).toEqual({ ok: false, off: true });
  });

  it('setupAnalytics: Mini App chaqira olmaydi, noto‘g‘ri manzil/kalit/admin rad etiladi, url=off — uzadi, bo‘sh — o‘zgarishsiz', async () => {
    await expect(setupMetrics({ url: URL, key: KEY }, A)).rejects.toBeInstanceOf(EndpointError);
    await expect(setupMetrics({ url: 'http://x.uz', key: KEY }, {})).rejects.toBeInstanceOf(EndpointError);
    await expect(setupMetrics({ url: URL, key: 'short' }, {})).rejects.toBeInstanceOf(EndpointError);
    await expect(setupMetrics({ admins: '123,abc' }, {})).rejects.toBeInstanceOf(EndpointError);
    await configure();
    expect((await setupMetrics({ admins: '111, 222' }, {})).gbmetrics).toBe('unchanged');
    expect(await db.all(sql`SELECT key, value FROM settings ORDER BY key`)).toEqual([
      { key: 'admin_ids', value: '111,222' },
      { key: 'gbm_key', value: KEY },
      { key: 'gbm_url', value: URL },
    ]);
    expect((await setupMetrics({ url: 'off' }, {})).gbmetrics).toBe('off');
    expect(await db.all(sql`SELECT * FROM settings`)).toEqual([]);
  });
});

describe('GBMetrics: bot', () => {
  it('/start src_… — bot_start manba bilan, kalit sarlavhada, kanal bot', async () => {
    await configure();
    await message(msg('/start src_instagram'));
    expect(fetched[0].url).toBe(`${URL}/api/v1/batch`);
    expect(fetched[0].init.headers!['X-Api-Key']).toBe(KEY);
    const b = body();
    expect(b.channel).toBe('bot');
    expect(b.events[0]).toMatchObject({
      event: 'bot_start',
      event_id: 'tg:m:4001:7',
      user: { telegram_id: 4001, telegram_username: 'aziz' },
      properties: { start_param: 'src_instagram' },
      traits: { first_name: 'Aziz', language: 'uz' },
    });
  });

  it('do‘st taklifi /start f_KOD ham yuboriladi; matn emas, faqat uzunligi', async () => {
    await configure();
    await message(msg('/start f_AB12CD34'));
    await message(msg('salom, narxlar qancha?'));
    expect(body(0).events[0].properties).toEqual({ start_param: 'f_AB12CD34' });
    expect(body(1).events[0]).toMatchObject({ event: 'bot_message', properties: { kind: 'text', length: 22 } });
    expect(JSON.stringify(body(1))).not.toContain('narxlar');
  });

  it('kontakt: faqat o‘z raqami telefon bilan ketadi, begonasi — yo‘q', async () => {
    await configure();
    await message(msg(null, { contact: { phone_number: '+998901112233', first_name: 'Aziz', user_id: 4001 } }));
    await message(msg(null, { contact: { phone_number: '+998909999999', first_name: 'X', user_id: 9999 } }));
    expect(body(0).events[0]).toMatchObject({ event: 'bot_contact_shared', user: { telegram_id: 4001, phone: '+998901112233' } });
    expect(body(1).events[0]).toMatchObject({ event: 'bot_message', properties: { kind: 'foreign_contact' } });
    expect(body(1).events[0].user.phone).toBeUndefined();
  });

  it('GBMetrics ishlamasa ham bot javob beradi', async () => {
    await configure();
    fetchReply.fn = () => Promise.reject(new Error('network'));
    const { calls } = await import('./sdk');
    calls.length = 0;
    await message(msg('/start'));
    expect(calls.some((c) => c.method === 'sendMessage')).toBe(true);
  });

  it('guruh chatlari va botlar e’tiborsiz', () => {
    expect(botEvents({ ...msg('/start'), chat: { id: -1, type: 'group' } })).toEqual([]);
    expect(botEvents({ ...msg('/start'), from: { id: 5, is_bot: true, first_name: 'B' } })).toEqual([]);
  });
});

describe('GBMetrics: Mini App eventlari (endpoints/track)', () => {
  it('foydalanuvchi faqat initData’dan, app_open — start_param va ism bilan, kanal app', async () => {
    await configure();
    const now = Date.now();
    const r = await track({
      events: [
        { event: 'app_open', ts: now, id: 'abc123def' },
        { event: 'button_click', ts: now, properties: { button: 'Mashg‘ulotni boshlash', screen: 'Bugun' } },
      ],
      user: { telegram_id: 1 },
    }, A);
    expect(r).toEqual({ ok: true, n: 2 });
    const b = body();
    expect(b.channel).toBe('app');
    expect(b.events[0]).toMatchObject({
      event: 'app_open', event_id: 'app:4001:abc123def',
      user: { telegram_id: 4001, telegram_username: 'aziz' },
      properties: { start_param: 'site_hero' }, traits: { first_name: 'Aziz' },
    });
    expect(b.events[1].properties).toEqual({ button: 'Mashg‘ulotni boshlash', screen: 'Bugun' });
  });

  it('daromad, abonement va bot eventlari, noto‘g‘ri nomlar va narx kalitlari tashlab yuboriladi', () => {
    const out = appEvents({
      events: [
        { event: 'membership_purchased', properties: { price: 999 } },
        { event: 'bot_blocked' },
        { event: 'Bad Name' },
        { event: 'workout_completed', properties: { price: 1, revenue: 2, phone: '+998', duration_min: 55, nested: { a: 1 } } },
      ],
    }, A.initData);
    expect(out.map((e) => e.event)).toEqual(['workout_completed']);
    expect(out[0].properties).toEqual({ duration_min: 55 });
  });

  it('ko‘pi bilan 50 ta event; eski/kelajak vaqt — hozirgi vaqt bilan almashtiriladi', () => {
    const now = Date.parse('2026-11-30T10:00:00Z');
    const many = Array.from({ length: 80 }, () => ({ event: 'screen_view', ts: 0 }));
    const out = appEvents({ events: many }, A.initData, now);
    expect(out).toHaveLength(50);
    expect(out[0].timestamp).toBe('2026-11-30T10:00:00.000Z');
  });

  it('Telegram’siz chaqiruv rad etiladi', async () => {
    await configure();
    await expect(track({ events: [] }, {})).rejects.toBeInstanceOf(EndpointError);
  });
});

describe('GBMetrics: eslatmalar va akkaunt', () => {
  const B = { initData: { user: { id: 4002, first_name: 'Sardor' } } };
  const prog = { method: 'hypertrophy', days: [{ id: 'd2', title: 'Pastki tana', weekday: 2, estMin: 55, exercises: [{ exerciseId: 'back-squat' }] }] };

  it('yuborilgan eslatma va botni bloklash GBMetrics’ga bitta so‘rovda boradi', async () => {
    await configure();
    await register({}, B);
    await reminders({ on: true, hour: 8, tzOffset: 300 }, B);
    await sync({ since: 0, changes: [{ kind: 'program', id: 'current', data: prog, updatedAt: Date.now() }] }, B);
    const WED_0830 = Date.parse('2026-11-25T03:30:00Z');
    await runReminders(WED_0830, async () => undefined);
    expect(body(0).events[0]).toMatchObject({ event: 'bot_reminder_sent', user: { telegram_id: 4002 }, properties: { kind: 'day' } });
    fetched.length = 0;
    await db.run(sql`DELETE FROM notified`);
    await runReminders(WED_0830, async () => {
      throw Object.assign(new Error('Forbidden'), { code: 403 });
    });
    expect(body(0).events[0]).toMatchObject({ event: 'bot_blocked', user: { telegram_id: 4002 } });
  });

  it('akkaunt o‘chirilganda GBMetrics’dagi ma’lumot ham o‘chiriladi', async () => {
    await configure();
    await register({}, B);
    await accountDelete({}, B);
    expect(fetched[0].url).toBe(`${URL}/api/v1/forget`);
    expect(JSON.parse(fetched[0].init.body as string)).toEqual({ user: { telegram_id: 4002 } });
  });
});
