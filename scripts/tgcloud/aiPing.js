// Botning serveridan AI'ga ulanish sinovi (.github/workflows/ai-check.yml): bitta nom so'raladi, qancha vaqt ketgani yoziladi.
//   cp scripts/tgcloud/aiPing.js tgcloud/tasks/aiPing.js && npx tgcloud run tasks/aiPing '{}'
// tgcloud/ ga faqat `run` paytida nusxalanadi va DEPLOY QILINMAYDI.
import { db } from 'sdk';
import { sql } from 'sdk/db';
import { callAi } from '../lib/foodAi.js';
import { readText, textRequest } from '../lib/foodAiCore.js';

export default async function () {
  const row = await db.get(sql`SELECT value FROM settings WHERE key = 'ai_key'`);
  if (!row) return { ok: false, err: 'no_key' };
  const t = Date.now();
  try {
    const names = ['Bibimbap'];
    const [v] = readText(await callAi(row.value, textRequest(names)), names);
    return { ok: !!v, ms: Date.now() - t, javob: v };
  } catch (e) {
    return { ok: false, ms: Date.now() - t, err: (e && e.err) || String(e && e.message).slice(0, 120) };
  }
}
