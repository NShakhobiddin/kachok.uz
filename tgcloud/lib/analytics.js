// Serversiz analitika: bot va Mini App harakatlari shu bazaning o'ziga yoziladi (alohida server shart emas).
//  • ev_daily    — kun × event × yorliq hisoblagichi (tugmalar, ekranlar, manbalar)
//  • active_days — kim qaysi kuni faol bo'lgan (DAU/MAU, retention)
//  • act_hourly  — soatlar bo'yicha faollik (issiqlik xaritasi)
//  • ev_log      — oxirgi 90 kunlik harakatlar jurnali (kim, qachon, nima)
//  • ustats      — har foydalanuvchi bo'yicha qisqacha (manba, oxirgi faollik, mashg'ulotlar soni)
// O'qish — endpoints/admin.js (Mini App'dagi /admin sahifasi, faqat adminlar).
import { db } from 'sdk';
import { sql } from 'sdk/db';

/** Toshkent: UTC+5, yozgi vaqt yo'q */
export const TZ_MIN = 300;
export const LOG_DAYS = 90;
const DAY_MS = 864e5;
/** Foydalanuvchi o'zi qilmagan harakatlar — faollik (DAU) va "oxirgi faollik"ga kirmaydi */
const PASSIVE = new Set(['bot_reminder_sent', 'bot_blocked', 'crm_message_sent']);
/** Jurnalga yozilmaydigan (faqat hisoblagich): eslatmalar ko'p bo'ladi */
const NO_LOG = new Set(['bot_reminder_sent']);

export const localDay = (ms) => new Date(ms + TZ_MIN * 60000).toISOString().slice(0, 10);
export const localHour = (ms) => new Date(ms + TZ_MIN * 60000).getUTCHours();

/** /start yoki startapp parametri → manba: src_instagram → instagram, site_hero → site_hero, f_KOD → dost_taklifi */
export function sourceOf(param) {
  if (typeof param !== 'string' || !param) return null;
  if (param.startsWith('src_')) return param.slice(4, 64) || null;
  if (param.startsWith('site_')) return param.slice(0, 64);
  if (param.startsWith('f_')) return 'dost_taklifi';
  return null;
}

/** Hisoblagich uchun yorliq: qaysi tugma, qaysi ekran, qaysi manba... */
export function labelOf(e) {
  const p = e.properties || {};
  const s = (v, n) => String(v ?? '').slice(0, n);
  switch (e.event) {
    case 'button_click':
      return `${s(p.screen || '?', 40)} › ${s(p.button || '?', 40)}`;
    case 'bot_button':
      return s(p.button || '?', 60);
    case 'screen_view':
      return s(p.screen || '?', 40);
    case 'bot_start':
    case 'app_open':
      return sourceOf(p.start_param) || '';
    case 'bot_command':
      return s(p.command, 32);
    case 'lesson_completed':
      return s(p.lesson, 60);
    case 'bot_message':
    case 'bot_reminder_sent':
      return s(p.kind, 20);
    default:
      return '';
  }
}

const bump = (m, key, make) => {
  const cur = m.get(key) || make();
  cur.n++;
  m.set(key, cur);
  return cur;
};

/**
 * Eventlarni yozish (metrics.js formati: { event, timestamp, user: { telegram_id, telegram_username }, properties, traits }).
 * channel — 'app' (Mini App) yoki 'bot'.
 */
export async function recordEvents(events, channel) {
  if (!events || !events.length) return 0;
  const ch = channel === 'bot' ? 'bot' : 'app';
  const daily = new Map();
  const active = new Map();
  const hourly = new Map();
  const users = new Map();
  const logs = [];
  for (const e of events) {
    const tg = Number(e.user && e.user.telegram_id);
    if (!Number.isSafeInteger(tg) || tg <= 0 || typeof e.event !== 'string') continue;
    const ts = Date.parse(e.timestamp) || Date.now();
    const day = localDay(ts);
    const label = labelOf(e);
    const passive = PASSIVE.has(e.event);
    bump(daily, `${day}|${e.event}|${label}`, () => ({ day, name: e.event, label, n: 0 }));
    if (!passive) {
      const a = bump(active, `${tg}|${day}`, () => ({ tg, day, app: 0, bot: 0, n: 0 }));
      a[ch] = 1;
      const hour = localHour(ts);
      bump(hourly, `${day}|${hour}|all`, () => ({ day, hour, kind: 'all', n: 0 }));
      if (e.event === 'workout_completed') bump(hourly, `${day}|${hour}|workout`, () => ({ day, hour, kind: 'workout', n: 0 }));
    }
    const u = users.get(tg) || { tg, first: ts, last: 0, lastWorkout: 0, workouts: 0, n: 0, name: '', username: null, source: '', blockedAt: 0, botSeen: 0 };
    u.first = Math.min(u.first, ts);
    if (!passive) {
      u.last = Math.max(u.last, ts);
      u.n++;
      // botga yozgan bo'lsa — bot uni bloklamagan (Mini App'dagi faollik buni isbotlamaydi)
      if (ch === 'bot') u.botSeen = Math.max(u.botSeen, ts);
    }
    if (e.event === 'bot_blocked') u.blockedAt = Math.max(u.blockedAt, ts);
    if (e.event === 'workout_completed') {
      u.workouts++;
      u.lastWorkout = Math.max(u.lastWorkout, ts);
    }
    const tr = e.traits || {};
    const name = [tr.first_name, tr.last_name].filter((x) => typeof x === 'string' && x.trim()).join(' ').trim();
    if (name) u.name = name.slice(0, 60);
    if (typeof e.user.telegram_username === 'string' && e.user.telegram_username) u.username = e.user.telegram_username.slice(0, 64);
    if (!u.source && (e.event === 'bot_start' || e.event === 'app_open')) u.source = sourceOf((e.properties || {}).start_param) || 'togridan';
    users.set(tg, u);
    if (!NO_LOG.has(e.event)) logs.push({ tg, ts, name: e.event, props: JSON.stringify(e.properties || {}).slice(0, 500) });
  }

  for (const d of daily.values()) {
    await db.run(sql`INSERT INTO ev_daily (day, name, label, channel, count) VALUES (${d.day}, ${d.name}, ${d.label}, ${ch}, ${d.n})
      ON CONFLICT(day, name, label) DO UPDATE SET count = ev_daily.count + excluded.count`);
  }
  for (const a of active.values()) {
    await db.run(sql`INSERT INTO active_days (tg_id, day, app, bot, events) VALUES (${a.tg}, ${a.day}, ${a.app}, ${a.bot}, ${a.n})
      ON CONFLICT(tg_id, day) DO UPDATE SET app = MAX(active_days.app, excluded.app), bot = MAX(active_days.bot, excluded.bot),
      events = active_days.events + excluded.events`);
  }
  for (const h of hourly.values()) {
    await db.run(sql`INSERT INTO act_hourly (day, hour, kind, count) VALUES (${h.day}, ${h.hour}, ${h.kind}, ${h.n})
      ON CONFLICT(day, hour, kind) DO UPDATE SET count = act_hourly.count + excluded.count`);
  }
  for (const u of users.values()) {
    await db.run(sql`INSERT INTO ustats (tg_id, name, username, source, first_seen, last_seen, last_workout, workouts, events, blocked, blocked_at, bot_seen)
      VALUES (${u.tg}, ${u.name}, ${u.username}, ${u.source}, ${u.first}, ${u.last || u.first}, ${u.lastWorkout || null}, ${u.workouts}, ${u.n},
        ${u.blockedAt > u.botSeen ? 1 : 0}, ${u.blockedAt || null}, ${u.botSeen || null})
      ON CONFLICT(tg_id) DO UPDATE SET
        name = CASE WHEN excluded.name <> '' THEN excluded.name ELSE ustats.name END,
        username = COALESCE(excluded.username, ustats.username),
        source = CASE WHEN ustats.source = '' THEN excluded.source ELSE ustats.source END,
        first_seen = MIN(ustats.first_seen, excluded.first_seen),
        last_seen = MAX(ustats.last_seen, ${u.last || 0}),
        last_workout = NULLIF(MAX(COALESCE(ustats.last_workout, 0), COALESCE(excluded.last_workout, 0)), 0),
        workouts = ustats.workouts + excluded.workouts,
        events = ustats.events + excluded.events,
        blocked = CASE WHEN MAX(COALESCE(ustats.blocked_at, 0), ${u.blockedAt}) > MAX(COALESCE(ustats.bot_seen, 0), ${u.botSeen}) THEN 1 ELSE 0 END,
        blocked_at = NULLIF(MAX(COALESCE(ustats.blocked_at, 0), ${u.blockedAt}), 0),
        bot_seen = NULLIF(MAX(COALESCE(ustats.bot_seen, 0), ${u.botSeen}), 0)`);
  }
  for (const l of logs) {
    await db.run(sql`INSERT INTO ev_log (tg_id, ts, name, channel, props) VALUES (${l.tg}, ${l.ts}, ${l.name}, ${ch}, ${l.props})`);
  }
  return logs.length;
}

/** Eski yozuvlarni tozalash (eslatmalar rejalashtiruvchisi har soat chaqiradi) */
export async function pruneAnalytics(nowMs = Date.now()) {
  const logCut = nowMs - LOG_DAYS * DAY_MS;
  await db.run(sql`DELETE FROM ev_log WHERE id IN (SELECT id FROM ev_log WHERE ts < ${logCut} LIMIT 5000)`);
  await db.run(sql`DELETE FROM act_hourly WHERE day < ${localDay(nowMs - 120 * DAY_MS)}`);
}

/** Akkaunt o'chirilganda: shaxsga bog'liq analitika o'chiriladi (anonim kunlik yig'indilar qoladi) */
export async function forgetAnalytics(tgId) {
  await db.run(sql`DELETE FROM ev_log WHERE tg_id = ${tgId}`);
  await db.run(sql`DELETE FROM active_days WHERE tg_id = ${tgId}`);
  await db.run(sql`DELETE FROM ustats WHERE tg_id = ${tgId}`);
}
