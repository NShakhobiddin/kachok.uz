// Analitika: bot va Mini App harakatlari.
//  1) Har doim — shu bazaga (serversiz, lib/analytics.js; ko'rish — Mini App'dagi /admin sahifasi).
//  2) Ixtiyoriy — GBMetrics serveriga ham (manzil va kalit `settings` jadvalida, CI yozadi: scripts/tgcloud/setupMetrics.js).
// Xato bo'lsa jim o'tiladi — analitika bot ishiga xalaqit bermaydi. O'chirish: settings.analytics = 'off'.
import { db, fetch } from 'sdk';
import { sql } from 'sdk/db';
import { forgetAnalytics, recordEvents } from './analytics.js';

let cfg = null;
let cfgAt = 0;
/** testlar uchun */
export function resetMetricsCache() {
  cfg = null;
}

async function config() {
  if (!cfg || Date.now() - cfgAt > 5 * 60 * 1000) {
    let rows = [];
    try {
      rows = await db.all(sql`SELECT key, value FROM settings WHERE key IN ('gbm_url', 'gbm_key', 'analytics')`);
    } catch {
      rows = []; // settings jadvali hali yo'q (migratsiyadan oldin)
    }
    const m = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    cfg = {
      gbm: m.gbm_url && m.gbm_key ? { url: String(m.gbm_url).replace(/\/+$/, ''), key: String(m.gbm_key) } : null,
      local: m.analytics !== 'off',
    };
    cfgAt = Date.now();
  }
  return cfg.gbm;
}

/** GBMetrics serveri ulanganmi */
export async function metricsEnabled() {
  return !!(await config());
}

/** Analitika umuman yoqilganmi (serversiz yoki GBMetrics) */
export async function analyticsEnabled() {
  const gbm = await config();
  return cfg.local || !!gbm;
}

/** Bitta kirish nuqtasi: shu bazaga yozish + (ulangan bo'lsa) GBMetrics'ga uzatish */
export async function recordAndSend(events, channel) {
  if (!events || !events.length) return;
  await config();
  if (cfg.local) {
    try {
      await recordEvents(events, channel);
    } catch {
      /* analitika jadvallari hali yo'q (migratsiyadan oldin) — o'tkazib yuboriladi */
    }
  }
  await sendEvents(events, channel);
}

/** Eventlarni GBMetrics'ga yuborish (500 tadan). channel — hisobotdagi kanal: 'app' (Mini App) yoki 'bot' */
export async function sendEvents(events, channel) {
  if (!events || !events.length) return false;
  const c = await config();
  if (!c) return false;
  let ok = true;
  for (let i = 0; i < events.length; i += 500) {
    try {
      const res = await fetch(`${c.url}/api/v1/batch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Api-Key': c.key },
        body: JSON.stringify({ channel, events: events.slice(i, i + 500) }),
      });
      ok = ok && res.ok;
    } catch {
      ok = false;
    }
  }
  return ok;
}

/** Akkaunt o'chirilganda: shu bazadagi analitika va GBMetrics'dagi ma'lumot ham o'chiriladi */
export async function forgetUser(tgId) {
  try {
    await forgetAnalytics(tgId);
  } catch {
    /* jadval yo'q */
  }
  const c = await config();
  if (!c) return false;
  try {
    const res = await fetch(`${c.url}/api/v1/forget`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Api-Key': c.key },
      body: JSON.stringify({ user: { telegram_id: tgId } }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

const iso = (unixSec) => new Date((Number.isFinite(unixSec) ? unixSec * 1000 : Date.now())).toISOString();

function tgUser(from) {
  const u = { telegram_id: from.id };
  if (typeof from.username === 'string' && from.username) u.telegram_username = from.username.slice(0, 64);
  return u;
}

function tgTraits(from) {
  const t = {};
  if (typeof from.first_name === 'string' && from.first_name.trim()) t.first_name = from.first_name.trim().slice(0, 100);
  if (typeof from.last_name === 'string' && from.last_name.trim()) t.last_name = from.last_name.trim().slice(0, 100);
  if (typeof from.language_code === 'string') t.language = from.language_code.slice(0, 8);
  return t;
}

/** Botga kelgan xabar → GBMetrics eventlari (matnning o'zi yuborilmaydi, faqat turi va uzunligi) */
export function botEvents(message) {
  if (!message || !message.chat || message.chat.type !== 'private') return [];
  const from = message.from;
  if (!from || from.is_bot || !Number.isSafeInteger(from.id)) return [];
  const base = { event_id: `tg:m:${message.chat.id}:${message.message_id}`, timestamp: iso(message.date), user: tgUser(from) };
  const text = typeof message.text === 'string' ? message.text.trim() : '';
  const start = /^\/start(?:@\w+)?(?:\s+(\S+))?$/.exec(text);
  if (start) {
    return [{ ...base, event: 'bot_start', properties: start[1] ? { start_param: start[1].slice(0, 64) } : {}, traits: tgTraits(from) }];
  }
  if (message.contact) {
    // faqat foydalanuvchining O'Z raqami (handlers/message.js → savePhone bilan bir xil qoida)
    if (message.contact.user_id === from.id && message.contact.phone_number) {
      return [{ ...base, event: 'bot_contact_shared', user: { ...base.user, phone: String(message.contact.phone_number).slice(0, 20) }, properties: {}, traits: tgTraits(from) }];
    }
    return [{ ...base, event: 'bot_message', properties: { kind: 'foreign_contact' } }];
  }
  if (text.startsWith('/')) {
    return [{ ...base, event: 'bot_command', properties: { command: text.split(/\s+/)[0].split('@')[0].toLowerCase().slice(0, 32) } }];
  }
  const kind = text ? 'text' : ['photo', 'video', 'voice', 'sticker', 'document', 'location'].find((k) => message[k]) || 'other';
  return [{ ...base, event: 'bot_message', properties: text ? { kind, length: text.length } : { kind } }];
}

// --- Mini App eventlari (endpoints/track.js) ---------------------------------------------------

const NAME = /^[a-z][a-z0-9_]{1,63}$/;
/** Mini App yubora olmaydigan eventlar: pul, bot va CRM — ular faqat ishonchli manbadan keladi */
const BLOCKED = /^(membership_|payment_|subscription_|bot_|crm_|campaign_|checkin$|trial_visit$)/;
/** Mini App properties ichida bo'lmasligi kerak kalitlar (daromad hisoblanmasin) */
const BLOCKED_KEYS = new Set(['revenue', 'price', 'amount', 'currency', 'phone']);
export const MAX_APP_EVENTS = 50;

function cleanProps(p) {
  const out = {};
  if (!p || typeof p !== 'object' || Array.isArray(p)) return out;
  let n = 0;
  for (const [k, v] of Object.entries(p)) {
    if (n >= 20) break;
    if (!/^[a-z][a-z0-9_]{0,39}$/.test(k) || BLOCKED_KEYS.has(k)) continue;
    if (typeof v === 'string') out[k] = v.slice(0, 200);
    else if (typeof v === 'number' && Number.isFinite(v)) out[k] = v;
    else if (typeof v === 'boolean') out[k] = v;
    else continue;
    n++;
  }
  return out;
}

/**
 * Mini App'dan kelgan eventlarni tozalash. Foydalanuvchi — faqat Telegram tasdiqlagan initData'dan
 * (input ichidagi identifikatorlar e'tiborga olinmaydi).
 */
export function appEvents(input, initData, nowMs = Date.now()) {
  const u = initData && initData.user;
  if (!u || !Number.isSafeInteger(u.id) || u.id <= 0) return [];
  const list = input && Array.isArray(input.events) ? input.events.slice(0, MAX_APP_EVENTS) : [];
  const user = tgUser(u);
  const out = [];
  for (const e of list) {
    if (!e || typeof e !== 'object' || typeof e.event !== 'string' || !NAME.test(e.event) || BLOCKED.test(e.event)) continue;
    const ts = Number(e.ts);
    const t = Number.isFinite(ts) && ts > nowMs - 7 * 864e5 && ts < nowMs + 60e3 ? ts : nowMs;
    const ev = { event: e.event, timestamp: new Date(t).toISOString(), user, properties: cleanProps(e.properties) };
    if (typeof e.id === 'string' && /^[A-Za-z0-9_-]{6,40}$/.test(e.id)) ev.event_id = `app:${u.id}:${e.id}`;
    if (e.event === 'app_open') {
      ev.traits = tgTraits(u);
      if (typeof initData.start_param === 'string' && initData.start_param) ev.properties.start_param = initData.start_param.slice(0, 64);
    }
    out.push(ev);
  }
  return out;
}
