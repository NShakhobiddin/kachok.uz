// Bot uchun katalog ma'lumotlari (ilovadan yaratiladi; qo'lda o'zgartirmang):
//  • tgcloud/lib/exnames.js — mashq id → nomi
//  • tgcloud/lib/stretches.js — dam kuni kartasidagi cho'zilish to'plamlari (qadamlar: nomi, soniya)
// Ishlatish: npx vite-node scripts/tgcloud/genExNames.ts — katalog o'zgarsa qayta ishga tushiring (test farqni aytadi).
import fs from 'node:fs';
import { EXERCISE_MAP } from '../../src/data/exercises';
import { ROUTINE_MAP, routineMinutes, stretchSteps } from '../../src/data/routines';

const names = Object.fromEntries(
  Object.values(EXERCISE_MAP)
    .map((e) => [e.id, e.name] as const)
    .sort(([a], [b]) => a.localeCompare(b)),
);
fs.writeFileSync(
  new URL('../../tgcloud/lib/exnames.js', import.meta.url),
  `// AVTOMATIK yaratilgan: scripts/tgcloud/genExNames.ts (qo'lda o'zgartirmang). Mashq id → nomi.\nexport const EX_NAMES = ${JSON.stringify(names, null, 1)};\n`,
);

export const STRETCH_IDS = ['stretch-morning', 'stretch-evening'];
const stretches = Object.fromEntries(
  STRETCH_IDS.map((id) => {
    const r = ROUTINE_MAP[id];
    return [id, { t: r.title, m: routineMinutes(r), st: stretchSteps(r).map((s) => [s.side ? `${s.ex.name} — ${s.side}` : s.ex.name, s.sec]) }];
  }),
);
fs.writeFileSync(
  new URL('../../tgcloud/lib/stretches.js', import.meta.url),
  `// AVTOMATIK yaratilgan: scripts/tgcloud/genExNames.ts (qo'lda o'zgartirmang). Cho'zilish to'plamlari: t nomi, m daqiqa, st [[qadam, soniya]].\nexport const STRETCHES = ${JSON.stringify(stretches, null, 1)};\n`,
);
console.log(Object.keys(names).length, 'ta mashq;', STRETCH_IDS.map((id) => `${id}: ${stretches[id].st.length} qadam, ${stretches[id].m} daq`).join('; '));
