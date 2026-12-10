// Sinxronlash: mijoz o'zgargan hujjatlarni yuboradi va `since` dan keyingi o'zgarishlarni oladi.
// Ziddiyat qoidasi — eng so'nggi o'zgarish yutadi (updatedAt bo'yicha).
import { Hono } from 'hono';
import { z } from 'zod';
import { requireAuth, type AppEnv, type Deps } from '../app.js';
import type { Queryable } from '../db/index.js';
import { readJson, zodMessage } from '../lib/http.js';
import { list, SYNC_DOC_SCHEMAS } from '../lib/schemas.js';

/** active — davom etayotgan mashg'ulot (bitta, id «current»): tugasa yoki bekor qilinsa — o'chiriladi */
export const DOC_KINDS = ['profile', 'program', 'log', 'body', 'food', 'meta', 'active'] as const;
export const MAX_DOC_BYTES = 256 * 1024;
/** Bitta so'rovdagi o'zgarishlar (ilova 400 talik paketlarda yuboradi); baytlar — app.ts dagi SYNC_BODY_LIMIT */
const MAX_CHANGES = 400;
const PAGE = 500;
/** Javob sahifasi hajmi (bayt): bundan oshsa — qolgani keyingi sahifada (`more`) */
const PAGE_BYTES = 4 * 1024 * 1024;
/**
 * Bitta foydalanuvchining bulutdagi umumiy hajmi (faol foydalanuvchi yiliga ~1,5 MB yozadi) va hujjatlar (qatorlar) soni:
 * o'chirish belgilari (deleted) hajmsiz, lekin bazada joy egallaydi — sonsiz yaratib bo'lmasin (yiliga ~1 100 hujjat). Obyekt — testlarda kichraytiriladi
 */
export const LIMITS = { quotaBytes: 100 * 1024 * 1024, maxDocs: 50_000 };

const change = z.object({
  kind: z.enum(DOC_KINDS),
  id: z.string().min(1).max(64),
  updatedAt: z.number().int().nonnegative(),
  deleted: z.boolean().optional(),
  data: z.unknown().optional(),
});

const body = z.object({ since: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER).default(0), changes: list(change, MAX_CHANGES).default([]) });

/**
 * Foydalanuvchi hujjatlarini tranzaksiya oxirigacha qulflash. Barcha yozuvchilar (sinxronlash, murabbiy dasturi) va o'quvchilar
 * shu qulf ostida ishlaydi: seq tartibi commit tartibiga mos keladi va kursor hali commit qilinmagan hujjatlardan sakrab o'tmaydi.
 */
export async function lockUserDocs(q: Queryable, userId: string) {
  await q.query('SELECT pg_advisory_xact_lock(7301, hashtext($1))', [userId]);
}

type Row = { kind: string; id: string; data: unknown; updated_at: number; deleted: boolean; seq: number };

export function syncRoutes({ db, env }: Deps) {
  const r = new Hono<AppEnv>();
  r.use('*', requireAuth(env));

  r.post('/', async (c) => {
    const parsed = body.safeParse(await readJson(c));
    if (!parsed.success) return c.json({ error: 'bad_request', message: zodMessage(parsed.error) }, 400);
    const { since, changes } = parsed.data;
    const uid = c.get('uid');
    // kelajakdagi vaqt bilan yozib, boshqa qurilmalarni "yutib" qo'yishning oldini olish
    const maxTs = Date.now() + 5 * 60 * 1000;
    const sizes = new Map<string, number>();
    let incoming = 0;
    for (const ch of changes) {
      if (ch.deleted) continue;
      const bytes = Buffer.byteLength(JSON.stringify(ch.data ?? null));
      if (bytes > MAX_DOC_BYTES) return c.json({ error: 'too_large', message: `${ch.kind}/${ch.id} juda katta` }, 413);
      const v = SYNC_DOC_SCHEMAS[ch.kind].safeParse(ch.data);
      if (!v.success) return c.json({ error: 'bad_doc', message: `${ch.kind}/${ch.id}: ${zodMessage(v.error)}` }, 400);
      sizes.set(`${ch.kind}:${ch.id}`, bytes);
      incoming += bytes;
    }

    const out = await db.tx(async (q): Promise<{ rows: Row[]; more: boolean } | { status: 401 } | { status: 413; over: 'bytes' | 'docs' }> => {
      await lockUserDocs(q, uid);
      // akkaunt o'chirilgan, lekin access token hali amal qilmoqda
      if (!(await q.query('SELECT 1 FROM users WHERE id = $1', [uid])).rows.length) return { status: 401 };
      if (changes.length) {
        // kvota: qolgan (almashtirilmaydigan) hujjatlar hajmi + yangilari; yig'indi bazaning o'zida — qatorlarni o'qib kelmaymiz.
        // Qatorlar soni: yangi qator qo'shiladigan bo'lsagina tekshiriladi (mavjudini yangilash va o'chirish har doim mumkin)
        const touched = [...new Set(changes.map((ch) => `${ch.kind}:${ch.id}`))];
        const { rows } = await q.query<{ bytes: string | number; n: string | number; hit: string | number }>(
          `SELECT COALESCE(SUM(size) FILTER (WHERE NOT deleted AND NOT ((kind || ':' || id) = ANY($2::text[]))), 0) AS bytes,
                  count(*) AS n, count(*) FILTER (WHERE (kind || ':' || id) = ANY($2::text[])) AS hit
             FROM docs WHERE user_id = $1`,
          [uid, touched],
        );
        if (incoming > 0 && Number(rows[0]?.bytes ?? 0) + incoming > LIMITS.quotaBytes) return { status: 413, over: 'bytes' };
        const added = touched.length - Number(rows[0]?.hit ?? 0);
        if (added > 0 && Number(rows[0]?.n ?? 0) + added > LIMITS.maxDocs) return { status: 413, over: 'docs' };
      }
      for (const ch of changes) {
        await q.query(
          `INSERT INTO docs (user_id, kind, id, data, updated_at, deleted, seq, size)
           VALUES ($1, $2, $3, $4, $5, $6, nextval('docs_seq'), $7)
           ON CONFLICT (user_id, kind, id) DO UPDATE
             SET data = EXCLUDED.data, updated_at = EXCLUDED.updated_at, deleted = EXCLUDED.deleted, seq = nextval('docs_seq'), size = EXCLUDED.size
             WHERE docs.updated_at <= EXCLUDED.updated_at`,
          [uid, ch.kind, ch.id, ch.deleted ? null : JSON.stringify(ch.data ?? null), Math.min(ch.updatedAt, maxTs), !!ch.deleted, sizes.get(`${ch.kind}:${ch.id}`) ?? 0],
        );
      }
      // sahifa: ko'pi bilan PAGE hujjat va ~PAGE_BYTES bayt (kamida bitta hujjat)
      const heads = (await q.query<{ seq: number; size: number }>(`SELECT seq, size FROM docs WHERE user_id = $1 AND seq > $2 ORDER BY seq LIMIT $3`, [uid, since, PAGE + 1])).rows;
      let n = 0;
      for (let bytes = 0; n < heads.length && n < PAGE; n++) {
        bytes += Number(heads[n].size);
        if (n > 0 && bytes > PAGE_BYTES) break;
      }
      if (!n) return { rows: [], more: false };
      const { rows } = await q.query<Row>(`SELECT kind, id, data, updated_at, deleted, seq FROM docs WHERE user_id = $1 AND seq > $2 AND seq <= $3 ORDER BY seq`, [uid, since, heads[n - 1].seq]);
      return { rows, more: heads.length > n };
    });
    if ('status' in out) {
      if (out.status === 401) return c.json({ error: 'unauthorized', message: 'Qaytadan kiring' }, 401);
      if (out.over === 'docs') return c.json({ error: 'quota', message: `Bulutdagi yozuvlar soni chegaraga yetdi (${LIMITS.maxDocs} ta).` }, 413);
      return c.json({ error: 'quota', message: `Bulutdagi joy tugadi (${LIMITS.quotaBytes / 1024 / 1024} MB). Eski mashg‘ulot yoki ovqat yozuvlarini o‘chirib, qayta urinib ko‘ring.` }, 413);
    }
    const page = out.rows;
    return c.json({
      docs: page.map((d) => ({ kind: d.kind, id: d.id, data: d.data, updatedAt: Number(d.updated_at), deleted: d.deleted })),
      cursor: page.length ? Number(page[page.length - 1].seq) : since,
      more: out.more,
    });
  });

  return r;
}
