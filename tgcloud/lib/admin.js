// Admin hisobotlari (serversiz analitika): faqat settings.admin_ids dagi Telegram foydalanuvchilariga.
// Ma'lumot — lib/analytics.js yozgan jadvallardan. Chaqiruv — endpoints/admin.js (Mini App /admin sahifasi).
import { api, db, EndpointError } from 'sdk';
import { sql } from 'sdk/db';
import { localDay, recordEvents, TZ_MIN } from './analytics.js';
import { CHURN_DAYS, GOAL_LABELS, INACTIVE_DAYS, LEVEL_LABELS, PLATFORM_LABELS, SEX_LABELS, SOURCE_LABELS, STAGE_LABELS, cloudHistory, people, stageOf } from './people.js';

const DAY_MS = 864e5;
export { CHURN_DAYS, INACTIVE_DAYS };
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
export const pct = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : 0);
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
  // oldingi teng davr — o'zgarishni (↑/↓) ko'rsatish uchun
  const prevEnd = addDays(start, -1);
  const prevStart = addDays(start, -days);
  const active = await distinctActive(start, end);
  const activePrev = await distinctActive(prevStart, prevEnd);
  const dauPrev = await distinctActive(addDays(end, -1), addDays(end, -1));
  const newPrevRow = await db.get(sql`SELECT COUNT(*) AS n FROM ustats WHERE first_seen >= ${dayStartMs(prevStart)} AND first_seen < ${startMs}`);
  const wkPrevRow = await db.get(sql`SELECT SUM(count) AS n FROM ev_daily WHERE name = 'workout_completed' AND day >= ${prevStart} AND day <= ${prevEnd}`);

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

  // holatlar — to'liq profillar bo'yicha (bulutdagi mashg'ulot tarixi ham hisobga olinadi)
  const ppl = await people(now);
  const stageCount = { active: 0, inactive: 0, churned: 0, new: 0 };
  for (const p of ppl) stageCount[stageOf(p)]++;
  const blocked = ppl.filter((p) => p.blocked).length;
  const freshNoWorkout = ppl.filter((p) => !p.workouts && p.firstSeen && p.firstSeen >= now - 14 * DAY_MS && !p.blocked).length;

  const top = await db.all(sql`SELECT name, SUM(count) AS n FROM ev_daily WHERE day >= ${start} GROUP BY name ORDER BY n DESC LIMIT 12`);

  const workouts = Object.values(wkBy).reduce((a, b) => a + b, 0);
  const kpi = {
    active, activePrev, dau, dauPrev, wau, mau,
    stickiness: mau ? Math.round((avgDau / mau) * 1000) / 10 : 0,
    newUsers: n, newPrev: num(newPrevRow && newPrevRow.n),
    workouts, workoutsPrev: num(wkPrevRow && wkPrevRow.n),
  };
  const peakHour = totalHits ? hourTotals.indexOf(Math.max(...hourTotals)) : null;
  return {
    range: { days, start, end },
    kpi,
    insights: insightsOf({ days, kpi, stageCount, blocked, freshNoWorkout, sources, funnel, peakHour }),
    series: list.map((d) => ({ day: d, active: num(actBy[d] && actBy[d].n), app: num(actBy[d] && actBy[d].app), bot: num(actBy[d] && actBy[d].bot), new: newBy[d] || 0, workouts: wkBy[d] || 0 })),
    sources,
    funnel,
    retention: await retention(end),
    heatmap: { weekdays: WEEKDAYS, rows: heat, peakHour },
    stages: { total: ppl.length, active: stageCount.active, atRisk: stageCount.inactive, churned: stageCount.churned, noWorkout: stageCount.new, blocked },
    topEvents: top.map((r) => ({ name: r.name, count: num(r.n) })),
  };
}

const change = (cur, prev) => (prev ? Math.round(((cur - prev) / prev) * 100) : null);

/**
 * Oddiy tilda xulosalar (eng muhimi birinchi): nima bo'lyapti va nima qilish kerak.
 * action — ilovada bosilganda qaysi ro'yxat ochiladi.
 */
export function insightsOf({ days, kpi, stageCount, blocked, freshNoWorkout, sources, funnel, peakHour }) {
  const out = [];
  if (stageCount.inactive > 0) {
    out.push({ tone: 'warn', text: `${stageCount.inactive} kishi ${INACTIVE_DAYS}–${CHURN_DAYS} kundan beri mashg‘ulot qilmadi. Ularga eslatma yuboring.`, action: 'inactive' });
  }
  if (freshNoWorkout > 0) {
    out.push({ tone: 'warn', text: `${freshNoWorkout} ta yangi foydalanuvchi hali birinchi mashg‘ulotni qilmadi.`, action: 'new' });
  }
  const dNew = change(kpi.newUsers, kpi.newPrev);
  if (kpi.newUsers || kpi.newPrev) {
    out.push({
      tone: dNew != null && dNew < 0 ? 'bad' : 'ok',
      text: `${days} kunda ${kpi.newUsers} ta yangi foydalanuvchi${dNew != null ? ` (oldingi ${days} kunga nisbatan ${dNew > 0 ? '+' : ''}${dNew}%)` : ''}.`,
    });
  }
  const top = sources.find((x) => x.source !== 'togridan' && x.source !== 'nomaʼlum');
  if (top) out.push({ tone: 'info', text: `Eng ko‘p yangi foydalanuvchi «${SOURCE_LABELS[top.source] || top.source}» dan keldi: ${top.users} kishi, ${top.conversion}% i mashq qildi.` });
  const first = funnel[3];
  if (funnel[0].count >= 5) out.push({ tone: first.pct >= 50 ? 'ok' : 'warn', text: `Yangi kelganlarning ${first.pct}% i birinchi mashg‘ulotni qildi.` });
  if (peakHour != null) out.push({ tone: 'info', text: `Eng faol vaqt: ${peakHour}:00–${peakHour + 1}:00. Xabarlarni shu vaqtdan oldin yuboring.` });
  if (blocked > 0) out.push({ tone: 'bad', text: `${blocked} kishi botni bloklagan — ularga xabar bormaydi.`, action: 'blocked' });
  return out.slice(0, 5);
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

const SEGMENTS = ['inactive', 'new', 'active', 'churned', 'blocked', 'registered', 'all'];

/** Foydalanuvchilar ro'yxati — to'liq profillar bo'yicha (filtr, qidiruv, sahifalash) */
export async function usersList(input, now = Date.now()) {
  const seg = SEGMENTS.includes(input.segment) ? input.segment : 'inactive';
  const q = typeof input.q === 'string' ? input.q.trim().toLowerCase().slice(0, 40) : '';
  const offset = Number.isSafeInteger(input.offset) && input.offset >= 0 ? input.offset : 0;
  let list = (await people(now)).filter((p) => {
    const st = stageOf(p);
    if (seg === 'blocked') return p.blocked;
    if (seg === 'registered') return p.registered;
    if (seg === 'all') return true;
    if (seg === 'new') return st === 'new' && !p.blocked && p.firstSeen && p.firstSeen >= now - 14 * DAY_MS;
    return st === seg && (seg === 'active' || !p.blocked);
  });
  if (q) list = list.filter((p) => [p.name, p.username, p.phone, String(p.tgId)].some((v) => v && String(v).toLowerCase().includes(q)));
  list.sort(seg === 'inactive' || seg === 'churned' ? (a, b) => (b.lastWorkout || 0) - (a.lastWorkout || 0) : (a, b) => (b.lastSeen || b.firstSeen || 0) - (a.lastSeen || a.firstSeen || 0));
  return { segment: seg, total: list.length, offset, users: list.slice(offset, offset + 50).map((p) => ({ ...p, stage: stageOf(p) })) };
}

/** Bitta foydalanuvchi: to'liq profil, mashg'ulotlar tarixi (bulutdan), vazn va oxirgi harakatlari */
export async function userDetail(input, now = Date.now()) {
  const tg = Number(input.tgId);
  const [p] = await people(now, tg);
  if (!p) throw new EndpointError('Foydalanuvchi topilmadi', { code: 'NOT_FOUND' });
  const history = await cloudHistory(tg, now);
  const log = await activityLog({ tgId: tg });
  return {
    user: { ...p, stage: stageOf(p) },
    labels: {
      stage: STAGE_LABELS[stageOf(p)],
      goal: p.goal ? GOAL_LABELS[p.goal] || p.goal : null,
      level: p.level ? LEVEL_LABELS[p.level] || p.level : null,
      sex: p.sex ? SEX_LABELS[p.sex] || p.sex : null,
      platform: p.platform ? PLATFORM_LABELS[p.platform] || p.platform : null,
      source: SOURCE_LABELS[p.source] ?? p.source,
    },
    history,
    log: log.items.slice(0, 30),
  };
}

/** Auditoriya: kimlar foydalanadi (maqsad, daraja, jins, yosh, qurilma, til, manba) va nimalardan foydalanadi */
export async function audience(input, now = Date.now()) {
  const ppl = await people(now);
  const total = ppl.length;
  const count = (get, labels = {}) => {
    const m = new Map();
    let known = 0;
    for (const p of ppl) {
      const v = get(p);
      if (v == null || v === '') continue;
      known++;
      m.set(v, (m.get(v) || 0) + 1);
    }
    return { known, rows: [...m.entries()].map(([k, n]) => ({ key: String(k), label: labels[k] ?? String(k), count: n, pct: pct(n, known) })).sort((a, b) => b.count - a.count) };
  };
  const ageGroup = (a) => (!a ? null : a < 18 ? '18 gacha' : a < 25 ? '18–24' : a < 35 ? '25–34' : a < 45 ? '35–44' : '45+');
  const share = (f) => ({ count: ppl.filter(f).length, pct: pct(ppl.filter(f).length, total) });
  return {
    total,
    stages: count((p) => stageOf(p), STAGE_LABELS),
    goals: count((p) => p.goal, GOAL_LABELS),
    levels: count((p) => p.level, LEVEL_LABELS),
    sex: count((p) => p.sex, SEX_LABELS),
    ages: count((p) => ageGroup(p.age)),
    days: count((p) => (p.daysPerWeek ? `${p.daysPerWeek} kun/hafta` : null)),
    platforms: count((p) => p.platform, PLATFORM_LABELS),
    languages: count((p) => p.language, { uz: 'O‘zbek', ru: 'Rus', en: 'Ingliz' }),
    sources: count((p) => p.source || null, SOURCE_LABELS),
    features: [
      { label: 'Ro‘yxatdan o‘tgan (bulut)', ...share((p) => p.registered) },
      { label: 'Telefon raqamini bergan', ...share((p) => !!p.phone) },
      { label: 'Kamida 1 mashg‘ulot', ...share((p) => p.workouts > 0) },
      { label: '10+ mashg‘ulot', ...share((p) => p.workouts >= 10) },
      { label: 'Ovqat kundaligi', ...share((p) => p.foods > 0 || p.foodDays > 0) },
      { label: 'Darslarni o‘qigan', ...share((p) => p.lessons > 0) },
      { label: 'Do‘sti bor', ...share((p) => p.friends > 0) },
      { label: 'Eslatmalar yoqilgan', ...share((p) => p.reminders) },
      { label: 'Botni bloklagan', ...share((p) => p.blocked) },
    ],
  };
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
      await send({ chat_id: id, text: text.replace(/\{name\}/g, () => first) });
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
