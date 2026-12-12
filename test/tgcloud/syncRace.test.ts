// bumpMeta (bot tugmasi: +suv, +cho'zilish) — o'qish va yozish orasida boshqa yozuv bo'lsa, uni bosib ketmaydi.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { db, resetDb, sql } from './sdk-db';
import * as schema from '../../tgcloud/schema.js';
import register from '../../tgcloud/endpoints/register.js';
import sync from '../../tgcloud/endpoints/sync.js';
import { bumpWater } from '../../tgcloud/lib/sync.js';
import { countHits } from '../../tgcloud/lib/social.js';

const A = { initData: { user: { id: 5001, first_name: 'Nodir' } } };
const DAY = '2026-12-12';
const meta = async () => {
  const docs = (await sync({ since: 0, changes: [] }, A)).docs as { kind: string; data: Record<string, unknown> }[];
  return docs.find((d) => d.kind === 'meta')?.data ?? {};
};
const uid = async () => Number(((await db.get(sql`SELECT id FROM users WHERE tg_id = ${5001}`)) as { id: number }).id);

beforeEach(async () => {
  resetDb(schema);
  vi.restoreAllMocks();
  await register({}, A);
});

describe('bumpMeta poygasi', () => {
  it('oraliqda ilova meta hujjatini yangilasa — ilovaning yozuvi ham, +250 ml ham saqlanadi', async () => {
    const id = await uid();
    await sync({ since: 0, changes: [{ kind: 'meta', id: 'state', data: { water: { [DAY]: 250 }, theme: 'dark' }, updatedAt: Date.now() - 1000 }] }, A);
    const get = db.get.bind(db);
    let first = true;
    vi.spyOn(db, 'get').mockImplementation(async (q) => {
      const row = await get(q);
      if (first && /FROM docs WHERE user_id/.test(JSON.stringify(q))) {
        first = false;
        // bot o'qigandan keyin ilova o'z hujjatini yozdi (suv 500 ga, yangi maydon)
        await sync({ since: 0, changes: [{ kind: 'meta', id: 'state', data: { water: { [DAY]: 500 }, theme: 'dark', units: 'kg' }, updatedAt: Date.now() }] }, A);
      }
      return row;
    });
    expect(await bumpWater(id, DAY, 250)).toBe(750);
    const m = await meta();
    expect(m.water).toEqual({ [DAY]: 750 });
    expect(m.units).toBe('kg');
  });
  it('hujjat yo‘q — yaratiladi; ketma-ket bosishlar qo‘shiladi', async () => {
    const id = await uid();
    await bumpWater(id, DAY, 250);
    await bumpWater(id, DAY, 250);
    expect((await meta()).water).toEqual({ [DAY]: 500 });
  });
});

describe('countHits', () => {
  it('n bilan qo‘shadi va oynada yig‘adi', async () => {
    expect(await countHits('t:1', 86400, 40)).toBe(40);
    expect(await countHits('t:1', 86400, 10)).toBe(50);
  });
});
