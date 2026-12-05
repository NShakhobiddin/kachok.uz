// Foydalanuvchilar: bitta to'liq profil — analitika (ustats, uprofile, active_days) + akkaunt (users) +
// bulutdagi ma'lumotlar (docs: anketa, mashg'ulotlar, vazn, ovqat, darslar) + do'stlar.
// Analitika ishga tushishidan oldin ro'yxatdan o'tganlar ham shu yerda (bulutdagi tarixi bilan) ko'rinadi.
import { db } from 'sdk';
import { sql } from 'sdk/db';
import { localDay } from './analytics.js';

const DAY_MS = 864e5;
export const INACTIVE_DAYS = 10;
export const CHURN_DAYS = 45;

export const GOAL_LABELS = { fatLoss: 'Ozish', muscle: 'Mushak massasi', strength: 'Kuch', recomp: 'Shakl berish', health: 'Sog‘liq va tonus' };
export const LEVEL_LABELS = { beginner: 'Yangi boshlovchi', intermediate: 'O‘rta', advanced: 'Tajribali' };
export const SEX_LABELS = { male: 'Erkak', female: 'Ayol' };
export const PLATFORM_LABELS = { ios: 'iPhone', android: 'Android', tdesktop: 'Kompyuter (Telegram Desktop)', macos: 'Mac', weba: 'Veb', webk: 'Veb', web: 'Veb', unigram: 'Windows (Unigram)' };
export const SOURCE_LABELS = { togridan: 'To‘g‘ridan-to‘g‘ri', dost_taklifi: 'Do‘st taklifi', '': 'Noma’lum' };

const num = (v) => (v == null ? 0 : Number(v) || 0);
const json = (s) => {
  try {
    return s ? JSON.parse(s) : null;
  } catch {
    return null;
  }
};
const ms = (iso) => {
  const t = typeof iso === 'string' ? Date.parse(iso) : NaN;
  return Number.isFinite(t) ? t : 0;
};
const calDays = (now, t) => (t ? Math.round((Date.parse(localDay(now)) - Date.parse(localDay(t))) / DAY_MS) : null);

/** Bulutga sinxronlangan ma'lumotlar xulosasi (ro'yxatdan o'tganlar): tg_id → {...} */
async function cloud(onlyTg) {
  const rows = await db.all(sql`SELECT r.tg_id, r.name, r.phone, r.created_at, r.registered_at, r.remind, r.remind_hour,
      (SELECT data FROM docs WHERE user_id = r.id AND kind = 'profile' AND doc_id = 'me' AND deleted = 0) AS profile,
      (SELECT COUNT(*) FROM docs WHERE user_id = r.id AND kind = 'log' AND deleted = 0) AS logs,
      (SELECT MAX(json_extract(data, '$.finishedAt')) FROM docs WHERE user_id = r.id AND kind = 'log' AND deleted = 0) AS last_log,
      (SELECT MIN(json_extract(data, '$.finishedAt')) FROM docs WHERE user_id = r.id AND kind = 'log' AND deleted = 0) AS first_log,
      (SELECT SUM(json_extract(data, '$.durationMin')) FROM docs WHERE user_id = r.id AND kind = 'log' AND deleted = 0) AS log_min,
      (SELECT COUNT(*) FROM docs WHERE user_id = r.id AND kind = 'food' AND deleted = 0) AS food_days,
      (SELECT json_extract(data, '$.weightKg') FROM docs WHERE user_id = r.id AND kind = 'body' AND deleted = 0 AND json_extract(data, '$.weightKg') IS NOT NULL ORDER BY doc_id ASC LIMIT 1) AS w_first,
      (SELECT json_extract(data, '$.weightKg') FROM docs WHERE user_id = r.id AND kind = 'body' AND deleted = 0 AND json_extract(data, '$.weightKg') IS NOT NULL ORDER BY doc_id DESC LIMIT 1) AS w_last,
      (SELECT json_array_length(json_extract(data, '$.lessonsDone')) FROM docs WHERE user_id = r.id AND kind = 'meta' AND doc_id = 'state' AND deleted = 0) AS lessons,
      (SELECT COUNT(*) FROM friendships WHERE user_id = r.id) AS friends,
      (SELECT COUNT(*) FROM posts WHERE user_id = r.id) AS posts
    FROM users r ${onlyTg ? sql`WHERE r.tg_id = ${onlyTg}` : sql``}`);
  const out = new Map();
  for (const r of rows) out.set(num(r.tg_id), r);
  return out;
}

function merge(tg, s, up, c, act30, now) {
  const prof = c ? json(c.profile) : null;
  const cloudLast = c ? ms(c.last_log) : 0;
  const lastWorkout = Math.max(num(s && s.last_workout), cloudLast) || null;
  const firstSeen = Math.min(...[s && num(s.first_seen), c && num(c.created_at) * 1000].filter((x) => x > 0)) || null;
  const workouts = Math.max(num(s && s.workouts), num(c && c.logs));
  const foods = num(up && up.foods);
  return {
    tgId: tg,
    name: (s && s.name) || (c && c.name) || (prof && prof.name) || '',
    username: (s && s.username) || null,
    phone: (c && c.phone) || null,
    registered: !!(c && c.registered_at != null),
    registeredAt: c && c.registered_at != null ? num(c.registered_at) : null,
    source: (s && s.source) || '',
    firstSeen: Number.isFinite(firstSeen) ? firstSeen : null,
    lastSeen: Math.max(num(s && s.last_seen), lastWorkout || 0) || null,
    activeDays30: num(act30),
    workouts,
    firstWorkout: c ? ms(c.first_log) || null : null,
    lastWorkout,
    daysSinceWorkout: calDays(now, lastWorkout),
    minutes: Math.max(num(up && up.dur_min), num(c && c.log_min)),
    sets: num(up && up.sets),
    volume: num(up && up.volume),
    prs: num(up && up.prs),
    foods,
    foodDays: num(c && c.food_days),
    kcalAvg: foods ? Math.round(num(up.kcal) / foods) : null,
    lessons: Math.max(num(up && up.lessons), num(c && c.lessons)),
    friends: Math.max(num(c && c.friends), num(up && up.friends_added)),
    posts: num(c && c.posts),
    reminders: !!(c && num(c.remind)),
    remindHour: c && num(c.remind) ? num(c.remind_hour) : null,
    blocked: !!(s && num(s.blocked)),
    goal: (prof && prof.goal) || (up && up.goal) || null,
    level: (prof && prof.level) || (up && up.level) || null,
    daysPerWeek: (prof && num(prof.daysPerWeek)) || (up && num(up.days)) || null,
    sessionMin: (prof && num(prof.sessionMin)) || null,
    method: (prof && prof.method) || (up && up.method) || null,
    sex: (prof && prof.sex) || null,
    age: (prof && num(prof.age)) || null,
    heightCm: (prof && num(prof.heightCm)) || null,
    weightStart: num(c && c.w_first) || (prof && num(prof.weightKg)) || null,
    weightNow: num(c && c.w_last) || (prof && num(prof.weightKg)) || null,
    equipment: prof && Array.isArray(prof.equipment) ? prof.equipment.length : null,
    injuries: prof && Array.isArray(prof.injuries) ? prof.injuries.length : null,
    platform: (up && up.platform) || null,
    language: (up && up.language) || null,
    version: (up && up.version) || null,
  };
}

/** Barcha foydalanuvchilar (yoki bittasi) — to'liq profil bilan */
export async function people(now = Date.now(), onlyTg = null) {
  const where = onlyTg ? sql`WHERE tg_id = ${onlyTg}` : sql``;
  const st = new Map((await db.all(sql`SELECT * FROM ustats ${where}`)).map((r) => [num(r.tg_id), r]));
  const up = new Map((await db.all(sql`SELECT * FROM uprofile ${where}`)).map((r) => [num(r.tg_id), r]));
  const act = new Map(
    (await db.all(sql`SELECT tg_id, COUNT(*) AS n FROM active_days WHERE day >= ${localDay(now - 29 * DAY_MS)} ${onlyTg ? sql`AND tg_id = ${onlyTg}` : sql``} GROUP BY tg_id`)).map((r) => [num(r.tg_id), r.n]),
  );
  const cl = await cloud(onlyTg);
  const ids = new Set([...st.keys(), ...cl.keys()]);
  return [...ids].map((tg) => merge(tg, st.get(tg), up.get(tg), cl.get(tg), act.get(tg), now));
}

/** Holat: faol / to'xtagan / ketgan / hali mashq qilmagan */
export function stageOf(p) {
  if (!p.workouts) return 'new';
  if (p.daysSinceWorkout != null && p.daysSinceWorkout < INACTIVE_DAYS) return 'active';
  if (p.daysSinceWorkout != null && p.daysSinceWorkout <= CHURN_DAYS) return 'inactive';
  return 'churned';
}

export const STAGE_LABELS = { active: 'Mashq qilyapti', inactive: 'To‘xtagan', churned: 'Ketgan', new: 'Hali mashq qilmagan' };

/** Bitta foydalanuvchining bulutdagi mashg'ulotlari: oxirgi 12 ta va haftalik chastota (oxirgi 8 hafta), vazn tarixi */
export async function cloudHistory(tgId, now = Date.now()) {
  const u = await db.get(sql`SELECT id FROM users WHERE tg_id = ${tgId}`);
  if (!u) return { workouts: [], weeks: [], weights: [] };
  const logs = await db.all(sql`SELECT data FROM docs WHERE user_id = ${u.id} AND kind = 'log' AND deleted = 0 ORDER BY json_extract(data, '$.finishedAt') DESC LIMIT 300`);
  const workouts = [];
  const perWeek = new Map();
  for (const r of logs) {
    const l = json(r.data);
    if (!l) continue;
    const t = ms(l.finishedAt || l.startedAt);
    const ex = Array.isArray(l.exercises) ? l.exercises : [];
    let sets = 0;
    let vol = 0;
    for (const e of ex) for (const s of Array.isArray(e.sets) ? e.sets : []) {
      if (s && s.done === false) continue;
      sets++;
      vol += num(s && s.kg) * num(s && s.reps);
    }
    if (workouts.length < 12) workouts.push({ at: t, title: String(l.title || '').slice(0, 60), minutes: num(l.durationMin), exercises: ex.length, sets, volume: Math.round(vol) });
    const wk = Math.floor((Date.parse(localDay(now)) - Date.parse(localDay(t))) / (7 * DAY_MS));
    if (wk >= 0 && wk < 8) perWeek.set(wk, (perWeek.get(wk) || 0) + 1);
  }
  const weeks = Array.from({ length: 8 }, (_, i) => perWeek.get(7 - i) || 0);
  const weights = (await db.all(sql`SELECT doc_id, json_extract(data, '$.weightKg') AS w FROM docs WHERE user_id = ${u.id} AND kind = 'body' AND deleted = 0 AND json_extract(data, '$.weightKg') IS NOT NULL ORDER BY doc_id DESC LIMIT 12`))
    .map((r) => ({ date: r.doc_id, kg: num(r.w) }))
    .reverse();
  return { workouts, weeks, weights };
}
