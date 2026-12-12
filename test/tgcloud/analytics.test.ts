// Serversiz analitika: yozish (lib/analytics.js) va admin hisobotlari (lib/admin.js, endpoints/admin.js) — haqiqiy SQLite bilan.
import { beforeEach, describe, expect, it } from 'vitest';
import { EndpointError, replies } from './sdk';
import { db, resetDb, sql } from './sdk-db';
import * as schema from '../../tgcloud/schema.js';
import admin from '../../tgcloud/endpoints/admin.js';
import track from '../../tgcloud/endpoints/track.js';
import register from '../../tgcloud/endpoints/register.js';
import accountDelete from '../../tgcloud/endpoints/accountDelete.js';
import setupAnalytics from '../../scripts/tgcloud/setupAnalytics.js';
import { resetBotCache } from '../../tgcloud/lib/bot.js';
import { resetMetricsCache } from '../../tgcloud/lib/metrics.js';
import { LABELS_PER_NAME, NAMES_PER_DAY, OTHER_LABEL, labelOf, localDay, pruneAnalytics, recordEvents, sourceOf } from '../../tgcloud/lib/analytics.js';
import { APP_EVENTS_PER_DAY } from '../../tgcloud/endpoints/track.js';
import { activityLog, buttons, eventDetail, events, overview, sendToUsers, usersList } from '../../tgcloud/lib/admin.js';

// 2026-11-30 14:00 Toshkent
const NOW = Date.parse('2026-11-30T09:00:00Z');
const DAY = 864e5;
const at = (daysAgo: number, hour = 19) => new Date(NOW - daysAgo * DAY - (14 - hour) * 3600e3).toISOString();
const ev = (tg: number, event: string, daysAgo: number, properties: Record<string, unknown> = {}, extra: Record<string, unknown> = {}) => ({
  event,
  timestamp: at(daysAgo),
  user: { telegram_id: tg },
  properties,
  ...extra,
});

async function seed() {
  // 1 — Instagram'dan botga, keyin ilova, 3 ta mashg'ulot (faol)
  await recordEvents([ev(1, 'bot_start', 10, { start_param: 'src_instagram' }, { traits: { first_name: 'Aziz' } })], 'bot');
  await recordEvents(
    [
      ev(1, 'app_open', 9, { start_param: 'site_hero' }),
      ev(1, 'button_click', 9, { button: 'Boshlash', screen: 'Bugun' }),
      ev(1, 'button_click', 2, { button: 'Boshlash', screen: 'Bugun' }),
      ev(1, 'workout_completed', 9, { sets: 12 }),
      ev(1, 'workout_completed', 5, { sets: 14 }),
      ev(1, 'workout_completed', 0, { sets: 10 }),
    ],
    'app',
  );
  // 2 — do'st taklifi, 1 ta mashg'ulot 15 kun oldin (to'xtagan)
  await recordEvents([ev(2, 'bot_start', 20, { start_param: 'f_AB12CD34' }, { traits: { first_name: 'Malika' } })], 'bot');
  await recordEvents([ev(2, 'app_open', 15), ev(2, 'button_click', 15, { button: 'Boshlash', screen: 'Bugun' }), ev(2, 'workout_completed', 15)], 'app');
  // 3 — kecha ilovani ochdi, mashg'ulot yo'q (yangi)
  await recordEvents([ev(3, 'app_open', 1, {}, { traits: { first_name: 'Bek' } })], 'app');
  // 4 — botni blokladi
  await recordEvents([ev(4, 'bot_start', 3), ev(4, 'bot_blocked', 1)], 'bot');
  await recordEvents([ev(4, 'bot_button', 3, { button: '💪 Narxlar', type: 'reply' })], 'bot');
}

const ADMIN = { initData: { user: { id: 777, first_name: 'Admin' } } };
const USER = { initData: { user: { id: 888, first_name: 'Odam' } } };

beforeEach(() => {
  resetDb(schema);
  resetBotCache();
  resetMetricsCache();
  for (const k of Object.keys(replies)) delete replies[k];
  replies.getMe = () => ({ id: 1, is_bot: true, username: 'gym_bosbot', has_main_web_app: true });
});

describe('analitika: yozish', () => {
  it('manba va yorliqlar', () => {
    expect(sourceOf('src_instagram')).toBe('instagram');
    expect(sourceOf('site_kkal')).toBe('site_kkal');
    expect(sourceOf('f_AB12')).toBe('dost_taklifi');
    expect(sourceOf('link_x')).toBeNull();
    expect(labelOf({ event: 'button_click', properties: { screen: 'Bugun', button: 'Boshlash' } })).toBe('Bugun › Boshlash');
    expect(labelOf({ event: 'bot_start', properties: { start_param: 'f_X' } })).toBe('dost_taklifi');
  });

  it('ustats: birinchi manba, oxirgi mashg‘ulot, bloklash; passiv eventlar faollikka kirmaydi', async () => {
    await seed();
    const u = await db.all(sql`SELECT tg_id, name, source, workouts, blocked, last_seen, last_workout FROM ustats ORDER BY tg_id`);
    expect(u.map((r) => [r.tg_id, r.name, r.source, r.workouts, r.blocked])).toEqual([
      [1, 'Aziz', 'instagram', 3, 0],
      [2, 'Malika', 'dost_taklifi', 1, 0],
      [3, 'Bek', 'togridan', 0, 0],
      [4, '', 'togridan', 0, 1],
    ]);
    expect(u[3].last_seen).toBe(Date.parse(at(3))); // bot_blocked oxirgi faollik emas
    const days = await db.all(sql`SELECT day, app, bot FROM active_days WHERE tg_id = 1 ORDER BY day`);
    expect(days[0]).toEqual({ day: localDay(Date.parse(at(10))), app: 0, bot: 1 });
  });

  it('eski jurnal tozalanadi', async () => {
    await recordEvents([ev(1, 'screen_view', 100, { screen: 'Bugun' }), ev(1, 'screen_view', 1, { screen: 'Bugun' })], 'app');
    await pruneAnalytics(NOW);
    expect(await db.all(sql`SELECT COUNT(*) AS n FROM ev_log`)).toEqual([{ n: 1 }]);
  });

  it('kunlik yig‘indilar 400 kundan keyin, eslatma belgilari 60 kundan keyin tozalanadi', async () => {
    await recordEvents([ev(1, 'screen_view', 420, { screen: 'Bugun' }), ev(1, 'screen_view', 1, { screen: 'Bugun' })], 'app');
    await db.run(sql`INSERT INTO notified (user_id, kind, day) VALUES (1, 'day', ${localDay(NOW - 70 * DAY)}), (1, 'day', ${localDay(NOW - 2 * DAY)})`);
    await pruneAnalytics(NOW);
    expect(await db.all(sql`SELECT day FROM ev_daily`)).toEqual([{ day: localDay(Date.parse(at(1))) }]);
    expect(await db.all(sql`SELECT day FROM active_days`)).toEqual([{ day: localDay(Date.parse(at(1))) }]);
    expect(await db.all(sql`SELECT day FROM notified`)).toEqual([{ day: localDay(NOW - 2 * DAY) }]);
  });

  it('yorliqlar va nomlar soni cheklangan: ortig‘i «(boshqa)» ga, yangi nomlar — yozilmaydi', async () => {
    const many = Array.from({ length: LABELS_PER_NAME + 20 }, (_, i) => ev(1, 'screen_view', 1, { screen: `s${i}` }));
    await recordEvents(many, 'app');
    const rows = (await db.all(sql`SELECT label, count FROM ev_daily WHERE name = 'screen_view'`)) as { label: string; count: number }[];
    expect(rows.length).toBe(LABELS_PER_NAME + 1);
    expect(rows.find((r) => r.label === OTHER_LABEL)?.count).toBe(20);
    expect(rows.reduce((a, r) => a + Number(r.count), 0)).toBe(LABELS_PER_NAME + 20);
    const names = Array.from({ length: NAMES_PER_DAY + 5 }, (_, i) => ev(1, `ev_${i}`, 1));
    await recordEvents(names, 'app');
    const n = (await db.get(sql`SELECT COUNT(DISTINCT name) AS n FROM ev_daily WHERE day = ${localDay(Date.parse(at(1)))}`)) as { n: number };
    expect(Number(n.n)).toBe(NAMES_PER_DAY);
  });
});

describe('analitika: hisobotlar', () => {
  it('umumiy ko‘rinish: DAU/MAU, yangilar, manbalar, voronka, bosqichlar, soatlar', async () => {
    await seed();
    const o = await overview({ days: 30 }, NOW);
    expect(o.kpi).toMatchObject({ dau: 1, mau: 4, newUsers: 4, workouts: 4 });
    const src = Object.fromEntries(o.sources.map((s) => [s.source, s]));
    expect(src.instagram).toMatchObject({ users: 1, app: 1, trained: 1, conversion: 100 });
    expect(src.dost_taklifi.users).toBe(1);
    expect(o.funnel.map((f) => f.count)).toEqual([4, 3, 0, 2, 1]);
    expect(o.stages).toMatchObject({ total: 4, active: 1, atRisk: 1, noWorkout: 2, blocked: 1 });
    expect(o.heatmap.peakHour).toBe(19);
    expect(o.series).toHaveLength(30);
    expect(o.series[29]).toMatchObject({ active: 1, workouts: 1 });
    expect(o.retention.length).toBe(8);
  });

  it('tugmalar: necha marta, nechta odam, ekran, eng faol soat', async () => {
    await seed();
    const b = await buttons({ days: 30 }, NOW);
    expect(b.buttons[0]).toMatchObject({ channel: 'app', screen: 'Bugun', button: 'Boshlash', count: 3, users: 2, peakHour: 19 });
    expect(b.buttons.find((x) => x.channel === 'bot')).toMatchObject({ button: '💪 Narxlar', count: 1, users: 1 });
    expect(b.series[0].values.reduce((a, c) => a + c, 0)).toBe(3);
  });

  it('harakatlar, bitta harakat va jurnal', async () => {
    await seed();
    const e = await events({ days: 30 }, NOW);
    expect(e.events.find((x) => x.name === 'workout_completed')).toMatchObject({ count: 4, users: 2 });
    const d = await eventDetail({ name: 'workout_completed', days: 30 }, NOW);
    expect(d.values.reduce((a, c) => a + c, 0)).toBe(4);
    expect(d.hours[19]).toBe(4);
    expect(d.properties.find((p) => p.key === 'sets')!.top.length).toBeGreaterThan(0);
    const log = await activityLog({ tgId: 2 });
    expect(log.items.map((i) => i.name)).toEqual(['workout_completed', 'button_click', 'app_open', 'bot_start']);
    expect(log.items[0].user).toBe('Malika');
  });

  it('foydalanuvchilar: to‘xtaganlar va yangilar', async () => {
    await seed();
    const inactive = await usersList({ segment: 'inactive' }, NOW);
    expect(inactive.users.map((u) => [u.tgId, u.daysSinceWorkout])).toEqual([[2, 15]]);
    const fresh = await usersList({ segment: 'new' }, NOW);
    expect(fresh.users.map((u) => u.tgId)).toEqual([3]);
    expect((await usersList({ segment: 'all', q: 'Azi' }, NOW)).users.map((u) => u.tgId)).toEqual([1]);
  });

  it('xabar yuborish: {name}, bloklaganlar belgilanadi, faollik o‘zgarmaydi', async () => {
    await seed();
    const sent: { chat_id: number; text: string }[] = [];
    const send = async (p: unknown) => {
      const m = p as { chat_id: number; text: string };
      if (m.chat_id === 3) throw Object.assign(new Error('Forbidden'), { code: 403 });
      sent.push(m);
    };
    const before = await db.get(sql`SELECT last_seen FROM ustats WHERE tg_id = 2`);
    const r = await sendToUsers({ ids: [2, 3], text: 'Salom, {name}! Mashg‘ulotga qayting 💪' }, { id: 777 }, send);
    expect(r).toEqual({ sent: 1, blocked: 1, failed: 0 });
    expect(sent[0]).toEqual({ chat_id: 2, text: 'Salom, Malika! Mashg‘ulotga qayting 💪' });
    expect((await db.get(sql`SELECT blocked FROM ustats WHERE tg_id = 3`)).blocked).toBe(1);
    expect(await db.get(sql`SELECT last_seen FROM ustats WHERE tg_id = 2`)).toEqual(before);
    await expect(sendToUsers({ ids: [], text: 'x' }, { id: 777 }, send)).rejects.toBeInstanceOf(EndpointError);
  });
});

describe('analitika: kirish va oqim', () => {
  it('admin endpoint: faqat ADMIN_TG_IDS dagilar; boshqalarga hech qanday tafsilot aytilmaydi', async () => {
    try {
      await admin({ view: 'ping' }, USER);
      throw new Error('kutilmagan');
    } catch (e) {
      expect(e).toBeInstanceOf(EndpointError);
      expect((e as EndpointError).parameters).toEqual({ code: 'FORBIDDEN' });
      expect((e as EndpointError).description).not.toContain('888');
      expect((e as EndpointError).description).not.toMatch(/admin/i);
    }
    await setupAnalytics({ admins: '777' }, {});
    expect(await admin({ view: 'ping' }, ADMIN)).toEqual({ ok: true, id: 777 });
    await expect(admin({ view: 'ping' }, USER)).rejects.toBeInstanceOf(EndpointError);
    await expect(admin({ view: 'nope' }, ADMIN)).rejects.toBeInstanceOf(EndpointError);
  });

  it('bitta foydalanuvchidan sutkasiga ko‘pi bilan APP_EVENTS_PER_DAY ta event; ortig‘i jim tashlanadi', async () => {
    const A = { initData: { user: { id: 4002, first_name: 'Ko‘p' } } };
    const batch = Array.from({ length: 50 }, () => ({ event: 'screen_view', ts: Date.now(), properties: { screen: 'Bugun' } }));
    let total = 0;
    let last: { n: number; capped?: boolean } = { n: 0 };
    for (let i = 0; i < APP_EVENTS_PER_DAY / 50 + 2; i++) {
      last = (await track({ events: batch }, A)) as { n: number; capped?: boolean };
      total += last.n;
    }
    expect(total).toBe(APP_EVENTS_PER_DAY);
    expect(last).toMatchObject({ n: 0, capped: true });
    expect(await db.get(sql`SELECT COUNT(*) AS n FROM ev_log WHERE tg_id = 4002`)).toEqual({ n: APP_EVENTS_PER_DAY });
  });

  it('Mini App → track → shu bazada; akkaunt o‘chirilsa shaxsiy analitika o‘chadi', async () => {
    const A = { initData: { user: { id: 4001, first_name: 'Aziz' }, start_param: 'site_hero' } };
    await track({ events: [{ event: 'app_open', ts: Date.now() }, { event: 'button_click', ts: Date.now(), properties: { button: 'Boshlash', screen: 'Bugun' } }] }, A);
    expect(await db.get(sql`SELECT source, name FROM ustats WHERE tg_id = 4001`)).toEqual({ source: 'site_hero', name: 'Aziz' });
    expect(await db.get(sql`SELECT app, bot FROM active_days WHERE tg_id = 4001`)).toEqual({ app: 1, bot: 0 });
    await register({}, A);
    await accountDelete({}, A);
    expect(await db.all(sql`SELECT * FROM ustats`)).toEqual([]);
    expect(await db.all(sql`SELECT * FROM ev_log`)).toEqual([]);
    expect((await db.all(sql`SELECT * FROM ev_daily`)).length).toBeGreaterThan(0); // anonim yig'indi qoladi
  });
});

describe('analitika: bot', () => {
  const m = (id: number, text: string) => ({ message_id: 1, date: 1764500000, chat: { id, type: 'private' }, from: { id, first_name: 'X' }, text });

  it('bloklash: eski xabar kechikib kelsa ham bloklangan qoladi, botga yangi yozsa — ochiladi', async () => {
    await recordEvents([ev(5, 'bot_blocked', 1)], 'bot');
    await recordEvents([ev(5, 'bot_message', 3, { kind: 'text' })], 'bot');
    expect((await db.get(sql`SELECT blocked FROM ustats WHERE tg_id = 5`)).blocked).toBe(1);
    await recordEvents([ev(5, 'app_open', 0)], 'app'); // Mini App bloklashni bekor qilmaydi
    expect((await db.get(sql`SELECT blocked FROM ustats WHERE tg_id = 5`)).blocked).toBe(1);
    await recordEvents([ev(5, 'bot_start', 0)], 'bot');
    expect((await db.get(sql`SELECT blocked FROM ustats WHERE tg_id = 5`)).blocked).toBe(0);
  });

  it('/admin: admin — hisobot tugmasi, boshqalarga — odatdagi javob (admin paneli bilinmaydi)', async () => {
    const { calls } = await import('./sdk');
    const message = (await import('../../tgcloud/handlers/message.js')).default;
    replies.getChatMenuButton = () => ({ type: 'web_app', text: 'Ochish', web_app: { url: 'https://app1.tgcloud.ai/' } });
    await setupAnalytics({ admins: '777' }, {});
    calls.length = 0;
    await message(m(888, '/admin'));
    await message(m(777, '/admin'));
    const sent = calls.filter((c) => c.method === 'sendMessage').map((c) => c.params as { text: string; reply_markup?: { inline_keyboard: { web_app: { url: string } }[][] } });
    expect(sent[0].text).not.toContain('888');
    expect(sent[0].text).not.toMatch(/admin/i);
    expect(sent[0].text).toContain('Ilovani ochish');
    expect(JSON.stringify(sent[0].reply_markup)).not.toContain('/admin');
    expect(sent[1].reply_markup!.inline_keyboard[0][0].web_app.url).toBe('https://app1.tgcloud.ai/admin');
  });
});
