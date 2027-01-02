// AI taxmini qanchalik aniq? Ilova bazasidagi 50 ta tanish ovqatni nomi bilan so'raydi va 100 grammdagi kaloriyasini
// bazadagi bilan solishtiradi. Ishga tushirish (pullik, butun tekshiruv ≈ 0,02 $): .github/workflows/ai-check.yml
//   ANTHROPIC_API_KEY=… npx vite-node scripts/tgcloud/aiCheck.ts
import fs from 'node:fs';
import { FOOD_DB } from '../../src/data/foods';
import { plainName } from '../../src/engine/foodText';
import { AI_URL, aiHeaders, MAX_NAMES, readReply, readText, textRequest } from '../../tgcloud/lib/foodAiCore.js';

const IDS =
  'osh somsa lagmon manti shorva mastava shashlik norin chuchvara dimlama moshxorda xonim dolma beshbarmoq shawarma burger pizza hotdog non egg chicken-breast beef tvorog qatiq milk cheese rice buckwheat pasta potato oats banana apple grape watermelon melon tomato cucumber carrot beans chickpeas walnut almond honey chocolate cookies cola juice coffee-milk tea'.split(' ');
const key = process.env.ANTHROPIC_API_KEY;
if (!key) {
  console.error('ANTHROPIC_API_KEY yo‘q');
  process.exit(1);
}
const byId = new Map(FOOD_DB.map((f) => [f.id, f]));
const foods = [...IDS.map((id) => byId.get(id)).filter((f) => f !== undefined), ...FOOD_DB.filter((f) => f.kcal > 20 && !IDS.includes(f.id))].slice(0, 50);
const rows: { name: string; base: number; ai: number | null; unit: string }[] = [];
let tokens = [0, 0];
const ms: number[] = [];
for (let i = 0; i < foods.length; i += MAX_NAMES) {
  const part = foods.slice(i, i + MAX_NAMES);
  const names = part.map(plainName);
  const t = Date.now();
  const res = await fetch(AI_URL, { method: 'POST', headers: aiHeaders(key), body: JSON.stringify(textRequest(names)) });
  const data = (await res.json()) as { usage?: { input_tokens: number; output_tokens: number }; error?: { type?: string; message?: string } };
  if (!res.ok) {
    console.error(`HTTP ${res.status}: ${data.error?.type ?? ''} ${data.error?.message ?? ''}`);
    process.exit(1);
  }
  ms.push(Date.now() - t);
  tokens = [tokens[0] + (data.usage?.input_tokens ?? 0), tokens[1] + (data.usage?.output_tokens ?? 0)];
  const got = readText(readReply(data), names);
  part.forEach((f, k) => rows.push({ name: names[k], base: f.kcal, ai: got[k] ? Math.round((got[k].kcal / got[k].g) * 100) : null, unit: got[k] ? `1 ${got[k].unit} = ${got[k].g} g, ${got[k].kcal} kkal` : '' }));
}
const off = rows.filter((r) => r.ai !== null && r.base > 20).map((r) => Math.abs(r.ai! - r.base) / r.base);
const sorted = [...off].sort((a, b) => a - b);
const pct = (v: number) => `${Math.round(v * 100)} %`;
const out = [
  '### AI aniqligi (100 g dagi kaloriya, bazaga nisbatan)',
  `- Javob berdi: ${rows.filter((r) => r.ai !== null).length} / ${rows.length}`,
  `- O‘rtadagi farq: ${pct(sorted[sorted.length >> 1] ?? 1)}; 25 % gacha farqlilari: ${pct(off.filter((d) => d <= 0.25).length / (off.length || 1))}`,
  `- Bir so‘rov: ${Math.round(ms.reduce((a, b) => a + b, 0) / ms.length)} ms; jami token: ${tokens[0]} + ${tokens[1]} ≈ ${((tokens[0] * 0.1 + tokens[1] * 0.5) / 1e6).toFixed(4)} $`,
  '',
  '| Ovqat | Baza | AI | Farq | AI o‘lchovi |',
  '|---|---|---|---|---|',
  ...rows.map((r) => `| ${r.name} | ${Math.round(r.base)} | ${r.ai ?? '—'} | ${r.ai === null ? '—' : pct((r.ai - r.base) / r.base)} | ${r.unit} |`),
].join('\n');
console.log(out);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${out}\n`);
