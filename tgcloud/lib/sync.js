// Bulutga sinxronlash (server/src/routes/sync.ts bilan bir xil protokol): mijoz o'zgargan hujjatlarni yuboradi,
// `since` dan keyingi o'zgarishlarni oladi. Ziddiyatda eng so'nggi o'zgarish (updatedAt) yutadi.
// seq — foydalanuvchi bo'yicha: har yozuv bitta SQL so'rovda max(seq)+1 oladi (SQLite yozuvlari ketma-ket — kursor sakramaydi).
import { db, EndpointError } from 'sdk';
import { sql } from 'sdk/db';
import { limit } from './social.js';

/** active — davom etayotgan mashg'ulot (bitta, id «current»): tugasa yoki bekor qilinsa — o'chiriladi */
export const DOC_KINDS = ['profile', 'program', 'log', 'body', 'food', 'meta', 'active'];
export const MAX_DOC_BYTES = 256 * 1024;
export const MAX_CHANGES = 400;
const PAGE = 200;
const PAGE_BYTES = 1024 * 1024;
/**
 * Bitta foydalanuvchining chegaralari: hajm va hujjatlar soni (o'chirilganlik belgilarisiz) — bazani cheksiz to'ldirib bo'lmasin.
 * Faol foydalanuvchi yiliga ~1 000 hujjat (mashg'ulot, har kungi vazn va ovqat) va ~1,5 MB yozadi — bu chegaralar o'nlab yillarga yetadi.
 * Obyekt: testlarda kichraytiriladi.
 */
export const LIMITS = { quotaBytes: 100 * 1024 * 1024, maxDocs: 50_000 };
/** Har qator uchun qo'shimcha hajm (kalitlar, indeks) — kvotada hisoblanadi: bo'sh hujjatlar ham "bepul" emas */
const ROW_BYTES = 64;
// O'chirilganlik belgilari (tombstone) tozalanmaydi: ular kichik (ma'lumotsiz qator) va kvotaga kirmaydi.
// Tozalansa, uzoq vaqt ochilmagan qurilma o'chirilgan yozuvni «yangi» deb qaytarib yuborardi.

const bad = (description, code = 'BAD_REQUEST') => {
  throw new EndpointError(description, { code });
};

/** UTF-8 bayt soni */
function utf8Len(s) {
  let n = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c < 0x80) n += 1;
    else if (c < 0x800) n += 2;
    else if (c >= 0xd800 && c <= 0xdbff) {
      n += 4;
      i++;
    } else n += 3;
  }
  return n;
}

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

export async function sync(user, input) {
  if (user.registered_at == null) bad('Avval ro‘yxatdan o‘ting', 'NOT_REGISTERED');
  const since = input.since === undefined ? 0 : input.since;
  if (!Number.isSafeInteger(since) || since < 0) bad('since noto‘g‘ri');
  const changes = input.changes === undefined ? [] : input.changes;
  if (!Array.isArray(changes) || changes.length > MAX_CHANGES) bad('changes noto‘g‘ri');
  const uid = user.id;
  await limit(`sync:${user.tg_id}`, 600, 3600);
  // kelajakdagi vaqt bilan yozib, boshqa qurilmalarni "yutib" qo'yishning oldini olish
  const maxTs = Date.now() + 5 * 60 * 1000;
  const prepared = [];
  let incoming = 0;
  for (const ch of changes) {
    if (!isObj(ch) || !DOC_KINDS.includes(ch.kind) || typeof ch.id !== 'string' || ch.id.length < 1 || ch.id.length > 64) bad('hujjat noto‘g‘ri');
    if (!Number.isSafeInteger(ch.updatedAt) || ch.updatedAt < 0) bad(`${ch.kind}/${ch.id}: updatedAt noto‘g‘ri`);
    if (ch.deleted !== undefined && typeof ch.deleted !== 'boolean') bad(`${ch.kind}/${ch.id}: deleted noto‘g‘ri`);
    let json = null;
    let size = 0;
    if (!ch.deleted) {
      const okShape = ch.kind === 'food' ? Array.isArray(ch.data) : isObj(ch.data);
      if (!okShape) bad(`${ch.kind}/${ch.id}: ma’lumot noto‘g‘ri`, 'BAD_DOC');
      json = JSON.stringify(ch.data);
      size = utf8Len(json);
      if (size > MAX_DOC_BYTES) bad(`${ch.kind}/${ch.id} juda katta`, 'TOO_LARGE');
      incoming += size;
    }
    prepared.push({ kind: ch.kind, id: ch.id, json, size, deleted: ch.deleted ? 1 : 0, updatedAt: Math.min(ch.updatedAt, maxTs) });
  }

  if (prepared.length) {
    // kvota: qolgan (shu paketda almashtirilmaydigan) tirik hujjatlar + yangilari (har qatorga qo'shimcha hajm); hujjatlar soni ham cheklangan.
    // Yig'indi bazaning o'zida — barcha qatorlarni o'qib kelmaymiz (mashg'ulot davomida har set yuboriladi)
    const touched = JSON.stringify([...new Set(prepared.map((p) => `${p.kind}:${p.id}`))]);
    const rest = await db.get(
      sql`SELECT COALESCE(SUM(CASE WHEN deleted = 0 AND (kind || ':' || doc_id) NOT IN (SELECT value FROM json_each(${touched})) THEN 1 ELSE 0 END), 0) AS n,
                 COALESCE(SUM(CASE WHEN deleted = 0 AND (kind || ':' || doc_id) NOT IN (SELECT value FROM json_each(${touched})) THEN size ELSE 0 END), 0) AS bytes,
                 COUNT(*) AS all_rows
          FROM docs WHERE user_id = ${uid}`,
    );
    // o'chirilganlik belgilari (tombstone) son chegarasiga kirmaydi — eski yozuvlarni o'chirish joy bo'shatishi kerak; paketdagi o'chirishlar ham
    const live = prepared.filter((p) => !p.deleted).length;
    const count = Number(rest?.n ?? 0) + live;
    const total = Number(rest?.bytes ?? 0) + incoming + count * ROW_BYTES;
    const quota = `Bulutdagi joy tugadi (${LIMITS.quotaBytes / 1024 / 1024} MB). Eski mashg‘ulot yoki ovqat yozuvlarini o‘chirib, qayta urinib ko‘ring.`;
    if (count > LIMITS.maxDocs || (incoming > 0 && total > LIMITS.quotaBytes)) bad(quota, 'QUOTA');

    // serverda yo'q hujjatga o'chirilganlik belgisi yangi qator yozadi va kvotaga kirmaydi — bunday belgilar faqat qatorlarning
    // umumiy chegarasigacha saqlanadi (aks holda mavjud bo'lmagan id lar bilan bazani cheksiz to'ldirish mumkin edi)
    if (prepared.some((p) => p.deleted)) {
      const have = new Set(
        (await db.all(sql`SELECT kind || ':' || doc_id AS k FROM docs WHERE user_id = ${uid} AND (kind || ':' || doc_id) IN (SELECT value FROM json_each(${touched}))`)).map((r) => r.k),
      );
      let room = LIMITS.maxDocs * 2 - Number(rest?.all_rows ?? 0);
      for (const p of prepared) {
        const key = `${p.kind}:${p.id}`;
        if (have.has(key)) continue;
        if (p.deleted && room <= 0) {
          p.skip = true;
          continue;
        }
        room--;
        have.add(key);
      }
    }
  }

  for (const p of prepared) {
    if (p.skip) continue;
    await db.run(
      sql`INSERT INTO docs (user_id, kind, doc_id, data, updated_at, deleted, seq, size)
          VALUES (${uid}, ${p.kind}, ${p.id}, ${p.json}, ${p.updatedAt}, ${p.deleted}, (SELECT COALESCE(max(seq), 0) + 1 FROM docs WHERE user_id = ${uid}), ${p.size})
          ON CONFLICT(user_id, kind, doc_id) DO UPDATE
            SET data = excluded.data, updated_at = excluded.updated_at, deleted = excluded.deleted, seq = excluded.seq, size = excluded.size
            WHERE docs.updated_at <= excluded.updated_at`,
    );
  }

  // sahifa: ko'pi bilan PAGE hujjat va ~PAGE_BYTES bayt (kamida bitta hujjat)
  const heads = await db.all(sql`SELECT seq, size FROM docs WHERE user_id = ${uid} AND seq > ${since} ORDER BY seq LIMIT ${PAGE + 1}`);
  let n = 0;
  for (let bytes = 0; n < heads.length && n < PAGE; n++) {
    bytes += Number(heads[n].size);
    if (n > 0 && bytes > PAGE_BYTES) break;
  }
  if (!n) return { docs: [], cursor: since, more: false };
  const last = Number(heads[n - 1].seq);
  const rows = await db.all(sql`SELECT kind, doc_id, data, updated_at, deleted, seq FROM docs WHERE user_id = ${uid} AND seq > ${since} AND seq <= ${last} ORDER BY seq`);
  return {
    docs: rows.map((d) => ({ kind: d.kind, id: d.doc_id, data: Number(d.deleted) || d.data == null ? null : JSON.parse(d.data), updatedAt: Number(d.updated_at), deleted: Boolean(Number(d.deleted)) })),
    cursor: last,
    more: heads.length > n,
  };
}

/**
 * Bot kartasidan meta:state hujjatini o'zgartirish: change(meta) — hujjatni joyida o'zgartiradi va natijani qaytaradi. Yangi seq bilan yoziladi;
 * vaqt belgisi hujjatdagidan katta qilinadi — ilova uni "yangi" deb oladi va kalitma-kalit birlashtiradi (ilovada o'sha paytda o'zgarganlari ham saqlanadi).
 */
async function editMeta(uid, change) {
  // o'qish → o'zgartirish → yozish: oraliqda boshqa yozuv (ilova sinxroni, ikkinchi tugma bosilishi) bo'lsa, uni bosib ketmaslik uchun
  // faqat o'qilgan nusxa (seq) o'zgarmagan bo'lsa yoziladi; aks holda yangisini o'qib qayta urinadi
  for (let attempt = 0; attempt < 5; attempt++) {
    const row = await db.get(sql`SELECT data, updated_at, deleted, seq FROM docs WHERE user_id = ${uid} AND kind = 'meta' AND doc_id = 'state'`);
    let meta = {};
    if (row && !Number(row.deleted) && row.data) {
      try {
        const v = JSON.parse(row.data);
        if (isObj(v)) meta = v;
      } catch {
        /* buzuq hujjat — yangisi yoziladi */
      }
    }
    const result = change(meta);
    const json = JSON.stringify(meta);
    const at = Math.max(Date.now(), (row ? Number(row.updated_at) : 0) + 1);
    const r = row
      ? await db.run(
          sql`UPDATE docs SET data = ${json}, updated_at = ${at}, deleted = 0, size = ${utf8Len(json)},
                seq = (SELECT COALESCE(max(seq), 0) + 1 FROM docs WHERE user_id = ${uid})
              WHERE user_id = ${uid} AND kind = 'meta' AND doc_id = 'state' AND seq = ${Number(row.seq)}
              RETURNING seq`,
        )
      : await db.run(
          sql`INSERT INTO docs (user_id, kind, doc_id, data, updated_at, deleted, seq, size)
              VALUES (${uid}, 'meta', 'state', ${json}, ${at}, 0, (SELECT COALESCE(max(seq), 0) + 1 FROM docs WHERE user_id = ${uid}), ${utf8Len(json)})
              ON CONFLICT(user_id, kind, doc_id) DO NOTHING
              RETURNING seq`,
        );
    if (r.rows && r.rows.length) return result;
  }
  throw new EndpointError('Band — qayta urinib ko‘ring', { code: 'BUSY' });
}

/** Hisoblagichga qo'shish (suv — ml, cho'zilish — daqiqa): meta[key][kun]. Natija — kunning yangi qiymati */
export const bumpMeta = (uid, key, day, delta, max) =>
  editMeta(uid, (meta) => {
    const counter = isObj(meta[key]) ? { ...meta[key] } : {};
    counter[day] = Math.min(max, Math.max(0, Math.round(((Number(counter[day]) || 0) + delta) * 10) / 10));
    meta[key] = counter;
    return counter[day];
  });
/** Kunni faqat shu haftaga boshqa kunga ko'chirish (ilovadagi «Boshqa kunga» bilan bir xil: meta.weekMoves) */
export const moveWeekDay = (uid, week, dayId, weekday) =>
  editMeta(uid, (meta) => {
    const wm = isObj(meta.weekMoves) && meta.weekMoves.week === week && isObj(meta.weekMoves.moves) ? meta.weekMoves.moves : {};
    meta.weekMoves = { week, moves: { ...wm, [dayId]: weekday } };
  });
/** +ml suv (kunlik 20 L gacha) */
export const bumpWater = (uid, day, ml) => bumpMeta(uid, 'water', day, ml, 20000);
/** +daqiqa cho'zilish (ilovadagi addStretch bilan bir xil: stretchLog) */
export const bumpStretch = (uid, day, min) => bumpMeta(uid, 'stretchLog', day, min, 600);
