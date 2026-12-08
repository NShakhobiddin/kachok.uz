// To'liq foydalanuvchi profili (analitika + bulut), auditoriya, CSV hisobotlar va haftalik hisobot — haqiqiy SQLite bilan.
import { beforeEach, describe, expect, it } from 'vitest';
import { InputFile, replies } from './sdk';
import { resetDb } from './sdk-db';
import * as schema from '../../tgcloud/schema.js';
import register from '../../tgcloud/endpoints/register.js';
import sync from '../../tgcloud/endpoints/sync.js';
import setupAnalytics from '../../scripts/tgcloud/setupAnalytics.js';
import { resetBotCache } from '../../tgcloud/lib/bot.js';
import { recordEvents } from '../../tgcloud/lib/analytics.js';
import { audience, overview, userDetail, usersList } from '../../tgcloud/lib/admin.js';
import { people } from '../../tgcloud/lib/people.js';
import { autoDigest, digestText, exportReport, toCsv, utf8 } from '../../tgcloud/lib/reports.js';

const NOW = Date.parse('2026-11-30T09:00:00Z'); // dushanba, 14:00 Toshkent
const DAY = 864e5;
const iso = (daysAgo: number, hour = 19) => new Date(NOW - daysAgo * DAY - (14 - hour) * 3600e3).toISOString();
const ev = (tg: number, event: string, daysAgo: number, properties: Record<string, unknown> = {}, traits?: Record<string, unknown>) => ({
  event,
  timestamp: iso(daysAgo),
  user: { telegram_id: tg, telegram_username: 'u' + tg },
  properties,
  ...(traits ? { traits } : {}),
});

/** Analitikadan oldin ro'yxatdan o'tgan foydalanuvchi: faqat bulutdagi tarix bor */
async function cloudUser() {
  const ctx = { initData: { user: { id: 9001, first_name: 'Dilnoza' } } };
  await register({}, ctx);
  const log = (id: string, daysAgo: number, kg: number) => ({
    kind: 'log', id, updatedAt: 1,
    data: { id, title: 'Kuch A', startedAt: iso(daysAgo, 18), finishedAt: iso(daysAgo, 19), durationMin: 50, exercises: [{ exerciseId: 'squat', sets: [{ kg, reps: 5, done: true }, { kg, reps: 5, done: true }] }] },
  });
  await sync(
    {
      since: 0,
      changes: [
        { kind: 'profile', id: 'me', updatedAt: 1, data: { name: 'Dilnoza', sex: 'female', age: 27, heightCm: 165, weightKg: 62, goal: 'fatLoss', level: 'beginner', daysPerWeek: 3, sessionMin: 45, equipment: ['barbell'], injuries: [] } },
        log('l1', 30, 40),
        log('l2', 20, 45),
        log('l3', 15, 50),
        { kind: 'body', id: '2026-10-01', updatedAt: 1, data: { date: '2026-10-01', weightKg: 64 } },
        { kind: 'body', id: '2026-11-20', updatedAt: 1, data: { date: '2026-11-20', weightKg: 61.5 } },
        { kind: 'food', id: '2026-11-20', updatedAt: 1, data: [{ id: 'f1', date: '2026-11-20', meal: 0, name: 'Osh', kcal: 600, p: 20, f: 25, c: 70 }] },
        { kind: 'meta', id: 'state', updatedAt: 1, data: { lessonsDone: ['protein', 'sleep'] } },
      ],
    },
    ctx,
  );
}

async function appUser() {
  await recordEvents([ev(1, 'bot_start', 5, { start_param: 'site_hero' }, { first_name: 'Aziz', language: 'uz' })], 'bot');
  await recordEvents(
    [
      ev(1, 'app_open', 5, { platform: 'android', version: 'abc123' }),
      ev(1, 'program_created', 5, { goal: 'muscle', level: 'intermediate', days: 4, method: 'hypertrophy' }),
      ev(1, 'workout_completed', 4, { duration_min: 55, sets: 18, volume_kg: 5200, prs: 2 }),
      ev(1, 'workout_completed', 1, { duration_min: 45, sets: 14, volume_kg: 4100, prs: 0 }),
      ev(1, 'food_logged', 1, { kcal: 450 }),
      ev(1, 'food_logged', 1, { kcal: 650 }),
      ev(1, 'lesson_completed', 2, { lesson: 'protein' }),
    ],
    'app',
  );
}

beforeEach(() => {
  resetDb(schema);
  resetBotCache();
  for (const k of Object.keys(replies)) delete replies[k];
  replies.getChatMenuButton = () => ({ type: 'web_app', text: 'Ochish', web_app: { url: 'https://app1.tgcloud.ai/' } });
});

describe('to‘liq profil', () => {
  it('ilova harakatlaridan: qurilma, til, dastur, mashg‘ulot/ovqat/dars hisoblari', async () => {
    await appUser();
    const [p] = await people(NOW, 1);
    expect(p).toMatchObject({
      name: 'Aziz', username: 'u1', source: 'site_hero', platform: 'android', language: 'uz', version: 'abc123',
      goal: 'muscle', level: 'intermediate', daysPerWeek: 4, method: 'hypertrophy',
      workouts: 2, minutes: 100, sets: 32, volume: 9300, prs: 2, foods: 2, kcalAvg: 550, lessons: 1, daysSinceWorkout: 1,
    });
  });

  it('analitikadan oldin ro‘yxatdan o‘tgan: bulutdagi anketa, mashg‘ulotlar, vazn, ovqat va darslar', async () => {
    await cloudUser();
    const [p] = await people(NOW, 9001);
    expect(p).toMatchObject({
      name: 'Dilnoza', registered: true, workouts: 3, minutes: 150, daysSinceWorkout: 15, sex: 'female', age: 27, heightCm: 165,
      goal: 'fatLoss', level: 'beginner', daysPerWeek: 3, weightStart: 64, weightNow: 61.5, foodDays: 1, lessons: 2, equipment: 1,
    });
    const inactive = await usersList({ segment: 'inactive' }, NOW);
    expect(inactive.users.map((u) => u.tgId)).toEqual([9001]);
    const d = await userDetail({ tgId: 9001 }, NOW);
    expect(d.labels).toMatchObject({ stage: 'To‘xtagan', goal: 'Ozish', level: 'Yangi boshlovchi', sex: 'Ayol' });
    expect(d.history.workouts[0]).toMatchObject({ title: 'Kuch A', minutes: 50, sets: 2, volume: 500 });
    expect(d.history.weeks.reduce((a, b) => a + b, 0)).toBe(3);
    expect(d.history.weights.map((w) => w.kg)).toEqual([64, 61.5]);
  });

  it('auditoriya: maqsad, daraja, jins, qurilma va imkoniyatlardan foydalanish', async () => {
    await appUser();
    await cloudUser();
    const a = await audience({}, NOW);
    expect(a.total).toBe(2);
    expect(a.goals.rows.map((r) => r.label).sort()).toEqual(['Mushak massasi', 'Ozish']);
    expect(a.platforms.rows[0]).toMatchObject({ label: 'Android', count: 1, pct: 100 });
    expect(a.features.find((f) => f.label === 'Kamida 1 mashg‘ulot')).toMatchObject({ count: 2, pct: 100 });
    expect(a.features.find((f) => f.label === 'Ro‘yxatdan o‘tgan (bulut)')).toMatchObject({ count: 1, pct: 50 });
  });

  it('asosiy sahifa: oldingi davr bilan solishtirish va oddiy xulosalar', async () => {
    await appUser();
    await cloudUser();
    const o = await overview({ days: 7 }, NOW);
    expect(o.kpi).toMatchObject({ newUsers: 1, workouts: 2, workoutsPrev: 0 });
    const texts = o.insights.map((i) => i.text).join('\n');
    expect(texts).toContain('1 kishi 10–45 kundan beri mashg‘ulot qilmadi');
    expect(o.insights[0].action).toBe('inactive');
    expect(o.insights.length).toBeLessThanOrEqual(5);
  });
});

describe('hisobotlar', () => {
  it('utf8 va CSV: Excel uchun BOM, ";" va qo‘shtirnoq', () => {
    const s = 'Mashg‘ulot 💪 "A";B';
    expect(Array.from(utf8(s))).toEqual(Array.from(new TextEncoder().encode(s)));
    expect(toCsv(['a', 'b'], [['x;y', true], [1, null]])).toBe('﻿a;b\r\n"x;y";ha\r\n1;\r\n');
    // formula in'ektsiyasi: ism «=...», «@...», «-...» — matnga aylanadi; telefon va manfiy son o'zgarmaydi
    expect(toCsv(['n'], [['=HYPERLINK("x")'], ['@SUM(A1)'], ['-2+3'], ['+998901112233'], [-5], ['-5']])).toBe('﻿n\r\n"\'=HYPERLINK(""x"")"\r\n\'@SUM(A1)\r\n\'-2+3\r\n+998901112233\r\n-5\r\n-5\r\n');
  });

  it('foydalanuvchilar fayli bot orqali adminning o‘ziga ketadi', async () => {
    await appUser();
    await cloudUser();
    const sent: { chat_id: number; document: InputFile; caption: string }[] = [];
    const r = await exportReport({ kind: 'users' }, { id: 777 }, NOW, async (p) => void sent.push(p as (typeof sent)[number]));
    expect(r).toMatchObject({ ok: true, rows: 2, file: 'gymbos_foydalanuvchilar_2026-11-30.csv' });
    expect(sent[0].chat_id).toBe(777);
    expect(sent[0].document.filename).toBe(r.file);
    expect(sent[0].document.options).toEqual({ type: 'text/csv' });
    const text = new TextDecoder('utf-8', { ignoreBOM: true }).decode(sent[0].document.bytes);
    expect(text.startsWith('﻿Telegram ID;Ism;Username;Telefon;Holat')).toBe(true);
    expect(text).toContain('9001;Dilnoza;');
    expect(text).toContain('Ozish;Yangi boshlovchi;3;45;Ayol;27;165;64;61.5');
    expect(sent[0].caption).toContain('2 qator');
  });

  it('kunlik, jurnal va tugmalar fayllari', async () => {
    await appUser();
    await recordEvents([ev(1, 'button_click', 1, { button: 'Boshlash', screen: 'Bugun' })], 'app');
    const files: Record<string, string> = {};
    for (const kind of ['daily', 'log', 'buttons']) {
      await exportReport({ kind, days: 7 }, { id: 777 }, NOW, async (p) => {
        const d = (p as { document: InputFile }).document;
        files[kind] = new TextDecoder().decode(d.bytes);
      });
    }
    expect(files.daily.split('\r\n')[1].startsWith('2026-11-30;')).toBe(true);
    expect(files.daily.split('\r\n')).toHaveLength(9); // sarlavha + 7 kun + oxirgi bo'sh qator
    expect(files.log).toContain('workout_completed');
    expect(files.log).toContain('duration_min: 55');
    expect(files.buttons).toContain('Boshlash;Bugun;ilova;1;1');
    await expect(exportReport({ kind: 'nope' }, { id: 1 }, NOW, async () => undefined)).rejects.toThrow();
  });

  it('haftalik hisobot: dushanba 9:00 dan keyin har adminga bir marta', async () => {
    await appUser();
    await setupAnalytics({ admins: '777,778' }, {});
    const text = await digestText(NOW);
    expect(text).toContain('haftalik hisobot');
    expect(text).toContain('Mashg‘ulotlar: 2');
    const sent: { chat_id: number; text: string; reply_markup?: unknown }[] = [];
    const send = async (p: unknown) => void sent.push(p as (typeof sent)[number]);
    expect(await autoDigest(NOW, send)).toBe(2);
    expect(await autoDigest(NOW + 3600e3, send)).toBe(0);
    expect(sent.map((s) => s.chat_id)).toEqual([777, 778]);
    expect(JSON.stringify(sent[0].reply_markup)).toContain('https://app1.tgcloud.ai/admin');
    expect(await autoDigest(NOW - 6 * 3600e3, send)).toBe(0); // dushanba 8:00
    expect(await autoDigest(NOW + DAY, send)).toBe(0); // seshanba
  });
});
