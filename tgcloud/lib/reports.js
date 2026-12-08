// Hisobotlar: to'liq ma'lumot Excel'da ochiladigan CSV fayl bo'lib bot orqali adminning o'ziga yuboriladi
// (Mini App'dan fayl yuklab olish Telegram'da ishonchsiz), va har dushanba — qisqa haftalik hisobot xabari.
import { api, db, EndpointError, InputFile } from 'sdk';
import { sql } from 'sdk/db';
import { localDay, TZ_MIN } from './analytics.js';
import { adminIds, buttons, overview, pct } from './admin.js';
import { GOAL_LABELS, LEVEL_LABELS, PLATFORM_LABELS, SEX_LABELS, SOURCE_LABELS, STAGE_LABELS, people, stageOf } from './people.js';
import { appUrl } from './bot.js';

const DAY_MS = 864e5;

/** UTF-8 baytlar (runtime'da TextEncoder borligi hujjatlanmagan) */
export function utf8(str) {
  const out = [];
  for (let i = 0; i < str.length; i++) {
    let c = str.charCodeAt(i);
    if (c >= 0xd800 && c <= 0xdbff && i + 1 < str.length) {
      const d = str.charCodeAt(i + 1);
      if (d >= 0xdc00 && d <= 0xdfff) {
        c = 0x10000 + ((c - 0xd800) << 10) + (d - 0xdc00);
        i++;
      }
    }
    if (c < 0x80) out.push(c);
    else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
    else if (c < 0x10000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    else out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
  }
  return new Uint8Array(out);
}

/** CSV: ";" ajratgich (O'zbekiston/Rossiya sozlamali Excel shuni kutadi) va UTF-8 BOM — Excel'da to'g'ri ochiladi */
export function toCsv(header, rows) {
  const cell = (v) => {
    if (v == null) return '';
    let s = typeof v === 'boolean' ? (v ? 'ha' : 'yo‘q') : String(v);
    // Excel formula in'ektsiyasi: foydalanuvchi ismi «=HYPERLINK(...)» bo'lsa — matn bo'lib qolsin (oddiy son/telefon tegilmaydi)
    if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s) && !/^[+-]?\d[\d\s.,:]*$/.test(s)) s = "'" + s;
    return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return '﻿' + [header, ...rows].map((r) => r.map(cell).join(';')).join('\r\n') + '\r\n';
}

const pad = (n) => String(n).padStart(2, '0');
/** Toshkent vaqti: 2026-12-05 19:30 */
export function localTime(ms) {
  if (!ms) return '';
  const d = new Date(ms + TZ_MIN * 60000);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
}
const dateOnly = (ms) => (ms ? localDay(ms) : '');

export async function usersCsv(now = Date.now()) {
  const ppl = (await people(now)).sort((a, b) => (b.lastSeen || 0) - (a.lastSeen || 0));
  const header = [
    'Telegram ID', 'Ism', 'Username', 'Telefon', 'Holat', 'Ro‘yxatdan o‘tgan', 'Manba', 'Birinchi kelgan', 'Oxirgi faollik',
    'Faol kunlar (30 kun)', 'Mashg‘ulotlar', 'Birinchi mashg‘ulot', 'Oxirgi mashg‘ulot', 'Oxirgi mashg‘ulotdan beri (kun)',
    'Jami daqiqa', 'Setlar', 'Hajm (kg)', 'Rekordlar', 'Ovqat yozuvlari', 'Ovqat yozilgan kunlar', 'O‘rtacha kkal (yozuv)',
    'Darslar', 'Do‘stlar', 'Lentadagi yozuvlar', 'Eslatmalar', 'Eslatma soati', 'Maqsad', 'Daraja', 'Kun/hafta', 'Mashg‘ulot (daq)',
    'Jins', 'Yosh', 'Bo‘y (sm)', 'Vazn boshida (kg)', 'Vazn hozir (kg)', 'Qurilma', 'Til', 'Ilova versiyasi', 'Botni bloklagan',
  ];
  const rows = ppl.map((p) => [
    p.tgId, p.name, p.username || '', p.phone ? '+' + String(p.phone).replace(/^\+/, '') : '', STAGE_LABELS[stageOf(p)],
    p.registered ? localTime(p.registeredAt) : 'yo‘q', SOURCE_LABELS[p.source] ?? p.source, localTime(p.firstSeen), localTime(p.lastSeen),
    p.activeDays30, p.workouts, dateOnly(p.firstWorkout), localTime(p.lastWorkout), p.daysSinceWorkout ?? '',
    p.minutes, p.sets, p.volume, p.prs, p.foods, p.foodDays, p.kcalAvg ?? '',
    p.lessons, p.friends, p.posts, p.reminders, p.remindHour != null ? `${p.remindHour}:00` : '', GOAL_LABELS[p.goal] ?? p.goal ?? '',
    LEVEL_LABELS[p.level] ?? p.level ?? '', p.daysPerWeek ?? '', p.sessionMin ?? '', SEX_LABELS[p.sex] ?? p.sex ?? '', p.age ?? '',
    p.heightCm ?? '', p.weightStart ?? '', p.weightNow ?? '', PLATFORM_LABELS[p.platform] ?? p.platform ?? '', p.language ?? '', p.version ?? '', p.blocked,
  ]);
  return { csv: toCsv(header, rows), rows: rows.length };
}

export async function logCsv(days, now = Date.now()) {
  const rows = await db.all(sql`SELECT l.tg_id, l.ts, l.name, l.channel, l.props, u.name AS uname, u.username
    FROM ev_log l LEFT JOIN ustats u ON u.tg_id = l.tg_id WHERE l.ts >= ${now - days * DAY_MS} ORDER BY l.ts DESC LIMIT 50000`);
  const header = ['Vaqt', 'Telegram ID', 'Ism', 'Username', 'Harakat', 'Kanal', 'Tafsilotlar'];
  const out = rows.map((r) => {
    let props = '';
    try {
      props = Object.entries(JSON.parse(r.props) || {}).map(([k, v]) => `${k}: ${v}`).join(', ');
    } catch {
      props = '';
    }
    return [localTime(Number(r.ts)), r.tg_id, r.uname || '', r.username || '', r.name, r.channel === 'bot' ? 'bot' : 'ilova', props];
  });
  return { csv: toCsv(header, out), rows: out.length };
}

export async function dailyCsv(days, now = Date.now()) {
  const end = localDay(now);
  const start = localDay(now - (days - 1) * DAY_MS);
  const act = new Map((await db.all(sql`SELECT day, COUNT(*) AS n, SUM(app) AS app, SUM(bot) AS bot FROM active_days WHERE day >= ${start} GROUP BY day`)).map((r) => [r.day, r]));
  const ev = await db.all(sql`SELECT day, name, SUM(count) AS n FROM ev_daily WHERE day >= ${start} GROUP BY day, name`);
  const by = new Map();
  for (const r of ev) by.set(`${r.day}|${r.name}`, Number(r.n));
  const fresh = new Map();
  for (const r of await db.all(sql`SELECT first_seen FROM ustats WHERE first_seen >= ${Date.parse(start + 'T00:00:00Z') - TZ_MIN * 60000}`)) {
    const d = localDay(Number(r.first_seen));
    fresh.set(d, (fresh.get(d) || 0) + 1);
  }
  const header = ['Sana', 'Faol foydalanuvchilar', 'Ilovada faol', 'Botda faol', 'Yangi', 'Ilovani ochish', 'Mashg‘ulotlar', 'Ovqat yozuvlari', 'Darslar', 'Tugma bosishlar', 'Bot /start', 'Bloklashlar'];
  const rows = [];
  for (let t = Date.parse(end + 'T00:00:00Z'); t >= Date.parse(start + 'T00:00:00Z'); t -= DAY_MS) {
    const d = new Date(t).toISOString().slice(0, 10);
    const a = act.get(d);
    const g = (n) => by.get(`${d}|${n}`) || 0;
    rows.push([d, a ? Number(a.n) : 0, a ? Number(a.app) : 0, a ? Number(a.bot) : 0, fresh.get(d) || 0, g('app_open'), g('workout_completed'), g('food_logged'), g('lesson_completed'), g('button_click') + g('bot_button'), g('bot_start'), g('bot_blocked')]);
  }
  return { csv: toCsv(header, rows), rows: rows.length };
}

export async function buttonsCsv(days, now = Date.now()) {
  const b = await buttons({ days: Math.min(days, 90) }, now);
  const header = ['Tugma', 'Ekran / joy', 'Kanal', 'Bosildi', 'Noyob odam', 'Ulush %', 'Eng faol soat'];
  const rows = b.buttons.map((x) => [x.button, x.screen, x.channel === 'bot' ? 'bot' : 'ilova', x.count, x.users, x.share, x.peakHour != null ? `${x.peakHour}:00` : '']);
  return { csv: toCsv(header, rows), rows: rows.length };
}

const EXPORTS = {
  users: { title: 'Foydalanuvchilar (to‘liq profil)', file: 'foydalanuvchilar', make: (d, now) => usersCsv(now) },
  daily: { title: 'Kunlik statistika', file: 'kunlik', make: dailyCsv },
  log: { title: 'Harakatlar jurnali', file: 'jurnal', make: logCsv },
  buttons: { title: 'Tugmalar', file: 'tugmalar', make: buttonsCsv },
};

/** Faylni yasab, bot orqali adminning o'ziga yuborish */
export async function exportReport(input, admin, now = Date.now(), send = (p) => api.sendDocument(p)) {
  const ex = EXPORTS[input.kind];
  if (!ex) throw new EndpointError('Noma’lum hisobot', { code: 'BAD_REPORT' });
  const days = [7, 30, 90].includes(input.days) ? input.days : 30;
  const { csv, rows } = await ex.make(days, now);
  const name = `gymbos_${ex.file}_${localDay(now)}.csv`;
  const caption = `📎 ${ex.title}${input.kind === 'users' ? '' : ` — oxirgi ${days} kun`}\n${rows} qator · Excel'da oching`;
  await send({ chat_id: admin.id, document: new InputFile(utf8(csv), name, { type: 'text/csv' }), caption });
  return { ok: true, rows, file: name };
}

// --- Haftalik hisobot ---------------------------------------------------------------------------

const arrow = (cur, prev) => {
  if (!prev) return cur ? ' (yangi)' : '';
  const d = Math.round(((cur - prev) / prev) * 100);
  return d === 0 ? ' (o‘zgarmadi)' : ` (${d > 0 ? '↑' : '↓'}${Math.abs(d)}%)`;
};

/** Oxirgi 7 kun xulosasi — bot xabari matni */
export async function digestText(now = Date.now()) {
  const o = await overview({ days: 7 }, now);
  const b = await buttons({ days: 7 }, now);
  const k = o.kpi;
  const from = o.range.start.split('-').reverse().slice(0, 2).join('.');
  const to = o.range.end.split('-').reverse().slice(0, 2).join('.');
  const lines = [
    `📊 GYMbos — haftalik hisobot (${from}–${to})`,
    '',
    `👥 Faol foydalanuvchilar: ${k.active}${arrow(k.active, k.activePrev)}`,
    `🆕 Yangi: ${k.newUsers}${arrow(k.newUsers, k.newPrev)}`,
    `💪 Mashg‘ulotlar: ${k.workouts}${arrow(k.workouts, k.workoutsPrev)}`,
  ];
  if (o.stages.atRisk) lines.push(`⚠️ To‘xtaganlar: ${o.stages.atRisk} kishi — eslatma yuborish mumkin`);
  const src = o.sources.find((x) => x.source !== 'togridan' && x.source !== 'nomaʼlum');
  if (src) lines.push(`🔗 Eng ko‘p kelgan manba: ${SOURCE_LABELS[src.source] ?? src.source} (${src.users})`);
  if (b.buttons[0]) lines.push(`🔘 Eng ko‘p bosilgan tugma: ${b.buttons[0].button} (${b.buttons[0].count})`);
  const fn = o.funnel;
  if (fn[0].count) lines.push(`🎯 Yangilarning ${pct(fn[3].count, fn[0].count)}% i birinchi mashg‘ulotni qildi`);
  return lines.join('\n');
}

async function adminButton() {
  const url = await appUrl();
  if (!url) return undefined;
  return { inline_keyboard: [[{ text: '📊 Hisobotlarni ochish', web_app: { url: `${url.endsWith('/') ? url : url + '/'}admin` } }]] };
}

/** Haftalik hisobotni hozir yuborish (admin so'raganda — faqat o'ziga) */
export async function sendDigest(admin, now = Date.now(), send = (p) => api.sendMessage(p)) {
  await send({ chat_id: admin.id, text: await digestText(now), reply_markup: await adminButton() });
  return { ok: true };
}

/** Har dushanba 9:00 dan keyin bir marta — barcha adminlarga (eslatmalar rejalashtiruvchisi har soat chaqiradi) */
export async function autoDigest(now = Date.now(), send = (p) => api.sendMessage(p)) {
  const local = new Date(now + TZ_MIN * 60000);
  if (local.getUTCDay() !== 1 || local.getUTCHours() < 9) return 0;
  const week = localDay(now);
  const ids = await adminIds();
  if (!ids.length) return 0;
  let text = null;
  let markup;
  let sent = 0;
  for (const id of ids) {
    const r = await db.run(sql`INSERT INTO notified (user_id, kind, day) VALUES (${id}, 'admin_digest', ${week}) ON CONFLICT DO NOTHING RETURNING user_id`);
    if (!(r.rows ?? []).length) continue;
    if (text == null) {
      text = await digestText(now);
      markup = await adminButton();
    }
    try {
      await send({ chat_id: id, text, reply_markup: markup });
      sent++;
    } catch {
      /* admin botni bloklagan — keyingi haftada yana urinadi */
    }
  }
  return sent;
}
