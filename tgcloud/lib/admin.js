// Admin hisobotlari (serversiz analitika): faqat settings.admin_ids dagi Telegram foydalanuvchilariga.
// Ma'lumot — lib/analytics.js yozgan jadvallardan. Chaqiruv — endpoints/admin.js (Mini App /admin sahifasi).
import { api, db, EndpointError } from 'sdk';
import { sql } from 'sdk/db';
import { localDay, recordEvents, TZ_MIN } from './analytics.js';

const DAY_MS = 864e5;
export const INACTIVE_DAYS = 10;
export const CHURN_DAYS = 45;
const WEEKDAYS = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'];

/** Admin ro'yxati (CI yozadi: ADMIN_TG_IDS) */
export async function adminIds() {
  try {
    const row = await db.get(sql`SELECT value FROM settings WHERE key = 'admin_ids'`);
    return String((row && row.value) || '')
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isSafeInteger(n) && n > 0);
  } catch {
    return [];
  }
}

export async function isAdmin(tgId) {
  return (await adminIds()).includes(tgId);
}

export async function requireAdmin(ctx) {
  const u = ctx && ctx.initData && ctx.initData.user;
  if (!u || !Number.isSafeInteger(u.id)) throw new EndpointError('Ilovani Telegram ichida oching', { code: 'NO_USER' });
  // admin bo'lmaganlarga hech qanday tafsilot aytilmaydi (ilova ularni bosh sahifaga qaytaradi)
  if (!(await isAdmin(u.id))) throw new EndpointError('Sahifa topilmadi', { code: 'FORBIDDEN' });
  return u;
}

const dayList = (start, end) => {
  const out = [];
  for (let t = Date.parse(start + 'T00:00:00Z'); t <= Date.parse(end + 'T00:00:00Z'); t += DAY_MS) out.push(new Date(t).toISOString().slice(0, 10));
  return out;
};
const addDays = (day, n) => new Date(Date.parse(day + 'T00:00:00Z') + n * DAY_MS).toISOString().slice(0, 10);
const dowOf = (day) => (new Date(day + 'T00:00:00Z').getUTCDay() + 6) % 7;
const mondayOf = (day) => addDays(day, -dowOf(day));
/** mahalliy kun boshi (unix ms) */
const dayStartMs = (day) => Date.parse(day + 'T00:00:00Z') - TZ_MIN * 60000;
const pct = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : 0);
const num = (v) => Number(v || 0);

function range(input, now) {
  const days = [7, 30, 90].includes(input && input.days) ? input.days : 30;
  const end = localDay(now);
  const start = addDays(end, -(days - 1));
  return { days, start, end, startMs: dayStartMs(start) };
}

async function distinctActive(from, to) {
  const r = await db.get(sql`SELECT COUNT(DISTINCT tg_id) AS n FROM active_days WHERE day >= ${from} AND day <= ${to}`);
  return num(r && r.n);
}

/** Umumiy ko'rinish: faollik, yangi foydalanuvchilar, manbalar, voronka, retention, soatlar, bosqichlar */
export async function overview(input, now = Date.now()) {
  const { days, start, end, startMs } = range(input, now);
  const list = dayList(start, end);

  const dau = await distinctActive(end, end);
  const wau = await distinctActive(addDays(end, -6), end);
  const mau = await distinctActive(addDays(end, -29), end);
  const act = await db.all(sql`SELECT day, COUNT(*) AS n, SUM(app) AS app, SUM(bot) AS bot FROM active_days WHERE day >= ${start} GROUP BY day`);
  const actBy = Object.fromEntries(act.map((r) => [r.day, r]));
  const avgDau = list.reduce((s, d) => s + num(actBy[d] && actBy[d].n), 0) / list.length;

  const fresh = await db.all(sql`SELECT u.tg_id, u.first_seen, u.source, u.workouts,
      (SELECT MAX(a.app) FROM active_days a WHERE a.tg_id = u.tg_id) AS opened_app,
      r.registered_at
    FROM ustats u LEFT JOIN users r ON r.tg_id = u.tg_id WHERE u.first_seen >= ${startMs}`);
  const newBy = {};
  const src = {};
  for (const r of fresh) {
    const d = localDay(num(r.first_seen));
    newBy[d] = (newBy[d] || 0) + 1;
    const s = (src[r.source || 'nomaʼlum'] ||= { source: r.source || 'nomaʼlum', users: 0, app: 0, registered: 0, trained: 0 });
    s.users++;
    if (num(r.opened_app)) s.app++;
    if (r.registered_at != null) s.registered++;
    if (num(r.workouts) > 0) s.trained++;
  }
  const sources = Object.values(src)
    .map((s) => ({ ...s, conversion: pct(s.trained, s.users) }))
    .sort((a, b) => b.users - a.users);
  const n = fresh.length;
  const step = (label, count) => ({ label, count, pct: pct(count, n) });
  const funnel = [
    step('Yangi foydalanuvchi', n),
    step('Ilovani ochdi', fresh.filter((r) => num(r.opened_app)).length),
    step('Ro‘yxatdan o‘tdi', fresh.filter((r) => r.registered_at != null).length),
    step('1-mashg‘ulot', fresh.filter((r) => num(r.workouts) >= 1).length),
    step('3+ mashg‘ulot', fresh.filter((r) => num(r.workouts) >= 3).length),
  ];

  const wk = await db.all(sql`SELECT day, SUM(count) AS n FROM ev_daily WHERE name = 'workout_completed' AND day >= ${start} GROUP BY day`);
  const wkBy = Object.fromEntries(wk.map((r) => [r.day, num(r.n)]));

  const heat = Array.from({ length: 7 }, () => Array(24).fill(0));
  for (const r of await db.all(sql`SELECT day, hour, count FROM act_hourly WHERE kind = 'all' AND day >= ${start}`)) heat[dowOf(r.day)][num(r.hour)] += num(r.count);
  const hourTotals = Array.from({ length: 24 }, (_, h) => heat.reduce((s, row) => s + row[h], 0));
  const totalHits = hourTotals.reduce((a, b) => a + b, 0);

  const nowMs = now;
  const st = await db.get(sql`SELECT
      COUNT(*) AS total,
      SUM(CASE WHEN workouts > 0 AND last_workout >= ${nowMs - INACTIVE_DAYS * DAY_MS} THEN 1 ELSE 0 END) AS active,
      SUM(CASE WHEN workouts > 0 AND last_workout < ${nowMs - INACTIVE_DAYS * DAY_MS} AND last_workout >= ${nowMs - CHURN_DAYS * DAY_MS} THEN 1 ELSE 0 END) AS at_risk,
      SUM(CASE WHEN workouts > 0 AND last_workout < ${nowMs - CHURN_DAYS * DAY_MS} THEN 1 ELSE 0 END) AS churned,
      SUM(CASE WHEN workouts = 0 THEN 1 ELSE 0 END) AS no_workout,
      SUM(blocked) AS blocked
    FROM ustats`);

  const top = await db.all(sql`SELECT name, SUM(count) AS n FROM ev_daily WHERE day >= ${start} GROUP BY name ORDER BY n DESC LIMIT 12`);

  return {
    range: { days, start, end },
    kpi: { dau, wau, mau, stickiness: mau ? Math.round((avgDau / mau) * 1000) / 10 : 0, newUsers: n, workouts: Object.values(wkBy).reduce((a, b) => a + b, 0) },
    series: list.map((d) => ({ day: d, active: num(actBy[d] && actBy[d].n), app: num(actBy[d] && actBy[d].app), bot: num(actBy[d] && actBy[d].bot), new: newBy[d] || 0, workouts: wkBy[d] || 0 })),
    sources,
    funnel,
    retention: await retention(end),
    heatmap: { weekdays: WEEKDAYS, rows: heat, peakHour: totalHits ? hourTotals.indexOf(Math.max(...hourTotals)) : null },
    stages: { total: num(st && st.total), active: num(st && st.active), atRisk: num(st && st.at_risk), churned: num(st && st.churned), noWorkout: num(st && st.no_workout), blocked: num(st && st.blocked) },
    topEvents: top.map((r) => ({ name: r.name, count: num(r.n) })),
  };
}

/** Haftalik kogortalar: birinchi kelgan haftasi bo'yicha, N-haftada necha foiz qaytgan */
async function retention(today, weeks = 8) {
  const thisMon = mondayOf(today);
  const firstMon = addDays(thisMon, -7 * (weeks - 1));
  const users = await db.all(sql`SELECT tg_id, first_seen FROM ustats WHERE first_seen >= ${dayStartMs(firstMon)}`);
  const cohort = new Map();
  for (const u of users) cohort.set(num(u.tg_id), mondayOf(localDay(num(u.first_seen))));
  const seen = new Map();
  for (const r of await db.all(sql`SELECT tg_id, day FROM active_days WHERE day >= ${firstMon}`)) {
    const c = cohort.get(num(r.tg_id));
    if (!c) continue;
    const k = Math.floor((Date.parse(mondayOf(r.day)) - Date.parse(c)) / (7 * DAY_MS));
    if (k < 0) continue;
    if (!seen.has(r.tg_id)) seen.set(r.tg_id, new Set());
    seen.get(r.tg_id).add(k);
  }
  const rows = [];
  for (let i = 0; i < weeks; i++) {
    const mon = addDays(firstMon, 7 * i);
    const members = [...cohort.entries()].filter(([, c]) => c === mon).map(([id]) => id);
    const maxK = Math.floor((Date.parse(thisMon) - Date.parse(mon)) / (7 * DAY_MS));
    const cells = [];
    for (let k = 0; k <= maxK; k++) cells.push(members.length ? Math.round((members.filter((id) => seen.get(id)?.has(k)).length / members.length) * 100) : null);
    rows.push({ week: mon, size: members.length, cells });
  }
  return rows;
}

/** Tugmalar: qaysi tugma (ekran bilan) necha marta, nechta odam, eng faol soat — oxirgi 90 kunlik jurnaldan */
export async function buttons(input, now = Date.now()) {
  const { days, start, startMs } = range(input, now);
  const rows = await db.all(sql`SELECT name,
      COALESCE(json_extract(props, '$.screen'), '') AS screen,
      COALESCE(json_extract(props, '$.button'), '?') AS button,
      COUNT(*) AS n, COUNT(DISTINCT tg_id) AS users
    FROM ev_log WHERE name IN ('button_click', 'bot_button') AND ts >= ${startMs}
    GROUP BY name, screen, button ORDER BY n DESC LIMIT 150`);
  const hours = await db.all(sql`SELECT COALESCE(json_extract(props, '$.button'), '?') AS button, ((ts / 3600000) + ${TZ_MIN / 60}) % 24 AS h, COUNT(*) AS n
    FROM ev_log WHERE name IN ('button_click', 'bot_button') AND ts >= ${startMs} GROUP BY button, h`);
  const peak = {};
  for (const r of hours) if (!peak[r.button] || num(r.n) > peak[r.button].n) peak[r.button] = { h: num(r.h), n: num(r.n) };
  const total = rows.reduce((s, r) => s + num(r.n), 0);
  const list = rows.map((r) => ({
    channel: r.name === 'bot_button' ? 'bot' : 'app',
    screen: r.name === 'bot_button' ? 'Bot' : String(r.screen || '—'),
    button: String(r.button),
    count: num(r.n),
    users: num(r.users),
    share: pct(num(r.n), total),
    peakHour: peak[r.button] ? peak[r.button].h : null,
  }));
  const top = list.slice(0, 5);
  const daily = await db.all(sql`SELECT day, label, SUM(count) AS n FROM ev_daily WHERE name IN ('button_click', 'bot_button') AND day >= ${start} GROUP BY day, label`);
  const series = top.map((b) => {
    const label = b.channel === 'bot' ? b.button : `${b.screen} › ${b.button}`;
    const by = Object.fromEntries(daily.filter((r) => r.label === label).map((r) => [r.day, num(r.n)]));
    return { name: b.button, values: dayList(start, localDay(now)).map((d) => by[d] || 0) };
  });
  return { range: { days, start }, total, buttons: list, series, days: dayList(start, localDay(now)) };
}

/** Barcha harakatlar: necha marta, nechta odam */
export async function events(input, now = Date.now()) {
  const { days, start, startMs } = range(input, now);
  const counts = await db.all(sql`SELECT name, channel, SUM(count) AS n FROM ev_daily WHERE day >= ${start} GROUP BY name, channel ORDER BY n DESC`);
  const users = await db.all(sql`SELECT name, COUNT(DISTINCT tg_id) AS u FROM ev_log WHERE ts >= ${startMs} GROUP BY name`);
  const u = Object.fromEntries(users.map((r) => [r.name, num(r.u)]));
  const total = counts.reduce((s, r) => s + num(r.n), 0);
  return {
    range: { days, start },
    total,
    events: counts.map((r) => ({ name: r.name, channel: r.channel, count: num(r.n), users: u[r.name] || 0, share: pct(num(r.n), total) })),
  };
}

/** Bitta harakat tahlili: kunlar, soatlar, xususiyatlar */
export async function eventDetail(input, now = Date.now()) {
  const name = typeof input.name === 'string' ? input.name.slice(0, 64) : '';
  const { days, start, startMs } = range(input, now);
  const daily = await db.all(sql`SELECT day, SUM(count) AS n FROM ev_daily WHERE name = ${name} AND day >= ${start} GROUP BY day`);
  const by = Object.fromEntries(daily.map((r) => [r.day, num(r.n)]));
  const logs = await db.all(sql`SELECT tg_id, ts, props FROM ev_log WHERE name = ${name} AND ts >= ${startMs} ORDER BY ts DESC LIMIT 5000`);
  const hours = Array(24).fill(0);
  const props = {};
  for (const l of logs) {
    hours[(Math.floor(num(l.ts) / 3600000) + TZ_MIN / 60) % 24]++;
    let p = {};
    try {
      p = JSON.parse(l.props) || {};
    } catch {
      p = {};
    }
    for (const [k, v] of Object.entries(p)) {
      const m = (props[k] ||= {});
      const key = String(v).slice(0, 60);
      m[key] = (m[key] || 0) + 1;
    }
  }
  return {
    name,
    range: { days, start },
    days: dayList(start, localDay(now)),
    values: dayList(start, localDay(now)).map((d) => by[d] || 0),
    hours,
    users: new Set(logs.map((l) => l.tg_id)).size,
    properties: Object.entries(props)
      .map(([key, vals]) => ({ key, top: Object.entries(vals).sort((a, b) => b[1] - a[1]).slice(0, 10) }))
      .slice(0, 8),
  };
}

/** Faoliyat jurnali: kim, qachon, nima qildi (eng yangisi birinchi) */
export async function activityLog(input) {
  const name = typeof input.name === 'string' && /^[a-z_]{2,64}$/.test(input.name) ? input.name : null;
  const tg = Number.isSafeInteger(input.tgId) ? input.tgId : null;
  const before = Number.isSafeInteger(input.before) ? input.before : Number.MAX_SAFE_INTEGER;
  const rows = await db.all(sql`SELECT l.id, l.tg_id, l.ts, l.name, l.channel, l.props, u.name AS uname, u.username
    FROM ev_log l LEFT JOIN ustats u ON u.tg_id = l.tg_id
    WHERE l.id < ${before} ${name ? sql`AND l.name = ${name}` : sql``} ${tg ? sql`AND l.tg_id = ${tg}` : sql``}
    ORDER BY l.id DESC LIMIT 50`);
  return {
    items: rows.map((r) => ({ id: num(r.id), tgId: num(r.tg_id), ts: num(r.ts), name: r.name, channel: r.channel, props: safeJson(r.props), user: r.uname || (r.username ? '@' + r.username : `#${r.tg_id}`) })),
    more: rows.length === 50,
  };
}

const safeJson = (s) => {
  try {
    return JSON.parse(s) || {};
  } catch {
    return {};
  }
};

const SEGMENTS = ['inactive', 'new', 'active', 'blocked', 'all'];

/** Foydalanuvchilar ro'yxati: inactive — mashg'ulotni to'xtatganlar (10–45 kun), new — hali mashg'ulot qilmagan yangilar */
export async function usersList(input, now = Date.now()) {
  const seg = SEGMENTS.includes(input.segment) ? input.segment : 'inactive';
  const q = typeof input.q === 'string' ? input.q.trim().slice(0, 40) : '';
  const offset = Number.isSafeInteger(input.offset) && input.offset >= 0 ? input.offset : 0;
  const inactiveFrom = now - CHURN_DAYS * DAY_MS;
  const inactiveTo = now - INACTIVE_DAYS * DAY_MS;
  const where =
    seg === 'inactive'
      ? sql`u.workouts > 0 AND u.last_workout < ${inactiveTo} AND u.last_workout >= ${inactiveFrom} AND u.blocked = 0`
      : seg === 'new'
        ? sql`u.workouts = 0 AND u.first_seen >= ${now - 14 * DAY_MS} AND u.blocked = 0`
        : seg === 'active'
          ? sql`u.workouts > 0 AND u.last_workout >= ${inactiveTo}`
          : seg === 'blocked'
            ? sql`u.blocked = 1`
            : sql`1 = 1`;
  const like = `%${q}%`;
  const rows = await db.all(sql`SELECT u.tg_id, u.name, u.username, u.source, u.first_seen, u.last_seen, u.last_workout, u.workouts, u.blocked,
      r.phone, r.registered_at
    FROM ustats u LEFT JOIN users r ON r.tg_id = u.tg_id
    WHERE ${where} ${q ? sql`AND (u.name LIKE ${like} OR u.username LIKE ${like} OR r.phone LIKE ${like})` : sql``}
    ORDER BY ${seg === 'inactive' ? sql`u.last_workout DESC` : sql`u.last_seen DESC`} LIMIT 50 OFFSET ${offset}`);
  const cnt = await db.get(sql`SELECT COUNT(*) AS n FROM ustats u LEFT JOIN users r ON r.tg_id = u.tg_id WHERE ${where}`);
  return { segment: seg, total: num(cnt && cnt.n), offset, users: rows.map(userRow(now)) };
}

const userRow = (now) => (r) => ({
  tgId: num(r.tg_id),
  name: r.name || (r.username ? '@' + r.username : `#${r.tg_id}`),
  username: r.username || null,
  phone: r.phone || null,
  registered: r.registered_at != null,
  source: r.source || '',
  firstSeen: num(r.first_seen),
  lastSeen: num(r.last_seen),
  lastWorkout: r.last_workout == null ? null : num(r.last_workout),
  daysSinceWorkout: r.last_workout == null ? null : Math.round((Date.parse(localDay(now)) - Date.parse(localDay(num(r.last_workout)))) / DAY_MS),
  workouts: num(r.workouts),
  blocked: !!num(r.blocked),
});

/** Bitta foydalanuvchi: qisqacha va oxirgi harakatlari */
export async function userDetail(input, now = Date.now()) {
  const tg = Number(input.tgId);
  const r = await db.get(sql`SELECT u.*, r.phone, r.registered_at FROM ustats u LEFT JOIN users r ON r.tg_id = u.tg_id WHERE u.tg_id = ${tg}`);
  if (!r) throw new EndpointError('Foydalanuvchi topilmadi', { code: 'NOT_FOUND' });
  const act = await db.get(sql`SELECT COUNT(*) AS n FROM active_days WHERE tg_id = ${tg} AND day >= ${localDay(now - 29 * DAY_MS)}`);
  const log = await activityLog({ tgId: tg });
  return { user: userRow(now)(r), activeDays30: num(act && act.n), log: log.items };
}

/** Tanlanganlarga bot orqali xabar ({name} — ism). Bir chaqiruvda 30 tagacha (Telegram limiti) */
export async function sendToUsers(input, admin, send = (p) => api.sendMessage(p)) {
  const ids = Array.isArray(input.ids) ? [...new Set(input.ids.filter((x) => Number.isSafeInteger(x) && x > 0))].slice(0, 30) : [];
  const text = typeof input.text === 'string' ? input.text.trim() : '';
  if (!ids.length || text.length < 2 || text.length > 2000) throw new EndpointError('Qabul qiluvchi va matn (2–2000 belgi) kerak', { code: 'INVALID' });
  const out = { sent: 0, blocked: 0, failed: 0 };
  const events = [];
  for (const id of ids) {
    const u = await db.get(sql`SELECT name FROM ustats WHERE tg_id = ${id}`);
    const first = ((u && u.name) || '').split(' ')[0] || 'do‘stim';
    try {
      await send({ chat_id: id, text: text.replace(/\{name\}/g, first) });
      out.sent++;
      events.push({ event: 'crm_message_sent', timestamp: new Date().toISOString(), user: { telegram_id: id }, properties: { by: admin.id } });
    } catch (e) {
      const blocked = e && (e.code === 403 || (e.code === 400 && /chat not found/i.test(String(e.description ?? ''))));
      if (blocked) {
        out.blocked++;
        events.push({ event: 'bot_blocked', timestamp: new Date().toISOString(), user: { telegram_id: id }, properties: { via: 'admin' } });
      } else out.failed++;
    }
  }
  await recordEvents(events, 'bot');
  return out;
}
