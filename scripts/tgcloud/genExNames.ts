// Bot uchun mashq nomlari (tgcloud/lib/exnames.js): ilova katalogidan yaratiladi.
// Ishlatish: npx vite-node scripts/tgcloud/genExNames.ts — katalog o'zgarsa qayta ishga tushiring (test farqni aytadi).
import fs from 'node:fs';
import { EXERCISE_MAP } from '../../src/data/exercises';

const names = Object.fromEntries(
  Object.values(EXERCISE_MAP)
    .map((e) => [e.id, e.name] as const)
    .sort(([a], [b]) => a.localeCompare(b)),
);
const body = `// AVTOMATIK yaratilgan: scripts/tgcloud/genExNames.ts (qo'lda o'zgartirmang). Mashq id → nomi.\nexport const EX_NAMES = ${JSON.stringify(names, null, 1)};\n`;
fs.writeFileSync(new URL('../../tgcloud/lib/exnames.js', import.meta.url), body);
console.log(Object.keys(names).length, 'ta mashq');
