// Ro'yxatdan o'tish: Telegram akkaunti (platforma tasdiqlaydi) + ixtiyoriy telefon raqami.
// Raqam faqat Telegram'ning o'zidan keladi: Mini App requestContact → foydalanuvchi o'z kontaktini botga yuboradi →
// handlers/message.js uni shu yerda saqlaydi (boshqa odamning kontakti qabul qilinmaydi).
import { db, EndpointError } from 'sdk';
import { sql } from 'sdk/db';
import { dropCard } from './dayCard.js';
import { deleteSocial } from './social.js';

const iso = (ms) => (ms == null ? null : new Date(Number(ms)).toISOString());

export function accountInfo(user) {
  return {
    registered: user.registered_at != null,
    name: user.name || '',
    phone: user.phone || null,
    registeredAt: iso(user.registered_at),
    remind: !!Number(user.remind),
    remindHour: user.remind_hour == null ? 8 : Number(user.remind_hour),
  };
}

/** Eslatmalar: { on, hour?, tzOffset? } — faqat ro'yxatdan o'tganlar (eslatma bulutdagi dastur bo'yicha tuziladi) */
export async function setReminders(user, input) {
  if (user.registered_at == null) throw new EndpointError('Avval ro‘yxatdan o‘ting', { code: 'NOT_REGISTERED' });
  const on = input.on === true ? 1 : 0;
  const hour = Number.isInteger(input.hour) && input.hour >= 5 && input.hour <= 22 ? input.hour : user.remind_hour ?? 8;
  const tz = Number.isInteger(input.tzOffset) && input.tzOffset >= -720 && input.tzOffset <= 840 ? input.tzOffset : user.tz_offset ?? 300;
  await db.run(sql`UPDATE users SET remind = ${on}, remind_hour = ${hour}, tz_offset = ${tz} WHERE id = ${user.id}`);
  Object.assign(user, { remind: on, remind_hour: hour, tz_offset: tz });
  return accountInfo(user);
}

/** «10.1» → 1001; noto'g'ri bo'lsa — 0 */
const verOf = (v) => {
  const m = /^(\d{1,2})\.(\d{1,2})$/.exec(typeof v === 'string' ? v : '');
  return m ? Number(m[1]) * 100 + Number(m[2]) : 0;
};

/**
 * Qurilma ma'lumoti: vaqt mintaqasi (daqiqa, UTC dan farq) — bot kartasi «bugun»ni foydalanuvchi soati bo'yicha hisoblasin; tgVersion — Telegram
 * ilovasi qo'llaydigan Bot API versiyasi — karta jadval bilan yoki oddiy ko'rinishda chizilsin. Mintaqa avval faqat eslatma yoqilganda yozilardi —
 * qolganlar uchun UTC+5 qabul qilinib, chet eldagilarning suvi boshqa kunga tushardi.
 */
export async function saveDevice(user, input) {
  const tz = input && Number.isInteger(input.tzOffset) && input.tzOffset >= -720 && input.tzOffset <= 840 ? input.tzOffset : user.tz_offset;
  const ver = (input && verOf(input.tgVersion)) || Number(user.tg_ver ?? 0);
  if (tz === user.tz_offset && ver === Number(user.tg_ver ?? 0)) return;
  await db.run(sql`UPDATE users SET tz_offset = ${tz}, tg_ver = ${ver} WHERE id = ${user.id}`);
  Object.assign(user, { tz_offset: tz, tg_ver: ver });
}

export async function register(user) {
  if (user.registered_at == null) {
    const t = Date.now();
    await db.run(sql`UPDATE users SET registered_at = ${t} WHERE id = ${user.id} AND registered_at IS NULL`);
    const row = await db.get(sql`SELECT registered_at FROM users WHERE id = ${user.id}`);
    user.registered_at = row ? row.registered_at : t;
  }
  return accountInfo(user);
}

/** Akkauntni butunlay o'chirish: bulutdagi ma'lumotlar, lenta, do'stliklar */
export async function deleteAccount(user) {
  await dropCard(user);
  await db.run(sql`DELETE FROM docs WHERE user_id = ${user.id}`);
  await db.run(sql`DELETE FROM notified WHERE user_id = ${user.id}`);
  await db.run(sql`DELETE FROM quiz_answers WHERE user_id = ${user.id}`);
  // AI so'rovlarining natijasi o'chadi; bugungi sanog'i qoladi (o'chirib-qayta kirib limitni chetlab o'tib bo'lmasin), ertaga u ham yo'qoladi
  await db.run(sql`UPDATE ai_jobs SET result = '{}', state = CASE WHEN state = 'done' THEN 'done' ELSE 'fail' END WHERE tg_id = ${user.tg_id}`);
  await deleteSocial(user);
  await db.run(sql`DELETE FROM users WHERE id = ${user.id}`);
}

/** Botga kelgan kontakt: faqat yuboruvchining o'z raqami saqlanadi. Javob (sendMessage) yoki null */
export async function savePhone(message) {
  const c = message.contact;
  const from = message.from;
  if (!c || !message.chat || message.chat.type !== 'private') return null;
  if (!from || c.user_id !== from.id) return { chat_id: message.chat.id, text: 'Faqat o‘zingizning raqamingizni ulashing — ilovadagi «Raqam bilan ro‘yxatdan o‘tish» tugmasi orqali.' };
  const digits = String(c.phone_number || '').replace(/\D/g, '').slice(0, 15);
  if (digits.length < 7) return null;
  const name = [from.first_name, from.last_name].filter((s) => typeof s === 'string' && s.trim()).join(' ').trim().slice(0, 60);
  await db.run(
    sql`INSERT INTO users (tg_id, name, phone, created_at) VALUES (${from.id}, ${name}, ${digits}, ${(Date.now() / 1000) | 0})
        ON CONFLICT(tg_id) DO UPDATE SET phone = excluded.phone`,
  );
  return { chat_id: message.chat.id, text: '✅ Raqamingiz GYMbos akkauntiga ulandi. Ilovaga qaytishingiz mumkin.' };
}
