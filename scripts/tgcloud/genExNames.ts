// Bot uchun katalog ma'lumotlari (ilovadan yaratiladi; qo'lda o'zgartirmang):
//  • tgcloud/lib/exnames.js — mashq id → nomi
//  • tgcloud/lib/exmuscles.js — mashq id → mushaklari (kun kartasidagi tana rasmi uchun)
//  • tgcloud/lib/stretches.js — dam kuni kartasidagi cho'zilish to'plamlari (qadamlar: nomi, soniya)
//  • tgcloud/lib/quiz.js — dam kuni kartasidagi «Kunlik savol» (ilovadagi darslar testlaridan)
//  • tgcloud/lib/widget.js — «Bugungi karta» vidjeti, siqilgan (manba: scripts/tgcloud/widget/card.html)
// Ishlatish: npx vite-node scripts/tgcloud/genExNames.ts — katalog o'zgarsa qayta ishga tushiring (test farqni aytadi).
import fs from 'node:fs';
import { EXERCISE_MAP } from '../../src/data/exercises';
import { ROUTINE_MAP, routineMinutes, stretchSteps } from '../../src/data/routines';
import { exMuscles } from './exMuscles';
import { quizItems } from './quizItems';
import { buildWidget } from './widget';

const names = Object.fromEntries(
  Object.values(EXERCISE_MAP)
    .map((e) => [e.id, e.name] as const)
    .sort(([a], [b]) => a.localeCompare(b)),
);
fs.writeFileSync(
  new URL('../../tgcloud/lib/exnames.js', import.meta.url),
  `// AVTOMATIK yaratilgan: scripts/tgcloud/genExNames.ts (qo'lda o'zgartirmang). Mashq id → nomi.\nexport const EX_NAMES = ${JSON.stringify(names, null, 1)};\n`,
);

const muscles = exMuscles();
fs.writeFileSync(
  new URL('../../tgcloud/lib/exmuscles.js', import.meta.url),
  `// AVTOMATIK yaratilgan: scripts/tgcloud/genExNames.ts (qo'lda o'zgartirmang). Mashq id → mushaklari: «asosiylari|yordamchilari», harf — MUSCLE_KEYS dagi o'rni (a — birinchisi).\nexport const MUSCLE_KEYS = ${JSON.stringify(muscles.keys)};\nexport const EX_MUSCLES = ${JSON.stringify(muscles.map, null, 1)};\n`,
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
const quiz = quizItems();
fs.writeFileSync(
  new URL('../../tgcloud/lib/quiz.js', import.meta.url),
  `// AVTOMATIK yaratilgan: scripts/tgcloud/genExNames.ts (qo'lda o'zgartirmang). Kunlik savol: [savol, [javoblar], to'g'ri javob, izoh, dars].\nexport const QUIZ = ${JSON.stringify(quiz, null, 1)};\n`,
);
const widget = buildWidget();
fs.writeFileSync(
  new URL('../../tgcloud/lib/widget.js', import.meta.url),
  `// AVTOMATIK yaratilgan: scripts/tgcloud/genExNames.ts (qo'lda o'zgartirmang). Manba: scripts/tgcloud/widget/card.html.\nexport const WIDGET_HTML = ${JSON.stringify(widget)};\n`,
);
console.log('vidjet:', Buffer.byteLength(widget), 'bayt;', quiz.length, 'ta savol;', Object.keys(names).length, 'ta mashq;', STRETCH_IDS.map((id) => `${id}: ${stretches[id].st.length} qadam, ${stretches[id].m} daq`).join('; '));
