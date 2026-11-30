// Taom rasmlari uchun Flow to‘plami: har taom va retsept uchun bitta prompt (ilova dizayniga mos — qora fon, lime aksent).
// Ishlatish: npx vite-node scripts/images/food-pack.ts -- <chiqish> [--products]
//   --products — faqat mahsulotlar (foods.ts: rasmi hali yo‘q, taom va retsept emas), muhimlik tartibida
// Natija: har papkaga natija.png → python3 scripts/images/place_food.py <papka> (public/food/<id>.webp va ro‘yxat)
import { mkdirSync, writeFileSync } from 'node:fs';
import { DISHES } from '../../src/data/dishes';
import { FOOD_DB, FOOD_MAP } from '../../src/data/foods';
import { foodImg } from '../../src/data/foodImages';
import { RECIPES } from '../../src/data/recipes';
import { DISH_SHOTS, PRODUCT_FIRST, PRODUCT_SHOTS, RECIPE_SHOTS, type FoodShot } from './foodSpecs';

const args = process.argv.slice(2).filter((a) => a !== '--');
const products = args.includes('--products');
const [out] = args.filter((a) => !a.startsWith('--'));
if (!out) throw new Error('chiqish papkasi kerak');

const prompt = (s: FoodShot, product = false) =>
  [
    `Photorealistic professional food photograph of ${s.dish}.`,
    `Serving: ${s.serve}.`,
    product
      ? 'Camera: 45° angle from above, 50mm lens, shallow depth of field; the food centered and filling about 65% of the square frame, fully visible; a simple everyday portion as eaten at home in Uzbekistan.'
      : 'Camera: 45° angle from above, 50mm lens, shallow depth of field; the dish centered and filling about 70% of the square frame, the whole plate or bowl visible.',
    'Styling: authentic, appetizing, home-style Uzbek presentation; realistic textures and portion size; light natural steam only if the dish is hot.',
    'Scene (matches the app design): deep charcoal-black background (#0B0B0C) and a dark slate table surface, soft warm key light from the top left, a very subtle neon lime-green (#D4FA50) rim light on the edge of the plate, gentle shadows, no clutter.',
    'Square 1:1, high detail. Absolutely no text, letters, numbers, logos, watermarks, hands, people or cutlery other than mentioned.',
  ].join('\n');

if (products) {
  // taom va retsept emas, rasmi hali yo'q mahsulotlar; birinchi — eng ko'p yoziladiganlar
  const todo = FOOD_DB.filter((f) => f.cat !== 'dish' && !foodImg(f.id));
  const missing = todo.filter((f) => !PRODUCT_SHOTS[f.id]).map((f) => f.id);
  if (missing.length) throw new Error(`foodSpecs: mahsulot tavsifi yo‘q: ${missing.join(', ')}`);
  const rank = (id: string) => (PRODUCT_FIRST.includes(id) ? PRODUCT_FIRST.indexOf(id) : 1000);
  const list = [...todo].sort((a, b) => rank(a.id) - rank(b.id));
  const pm = [
    '# GYMbos — mahsulot rasmlari (Flow)',
    '',
    'Har papkadagi **prompt.txt** ni labs.google/flow’ga qo‘ying (Nano Banana Pro yoki Imagen), 2–4 variant yarating.',
    'Eng chiroylisi va haqiqatga yaqinini shu papkaga `natija.png` deb saqlang. Hammasini zip qilib yuboring — ilovaga joylayman.',
    '',
    'Uslub taom rasmlari bilan bir xil: qora fon, to‘q tosh stol, chetida ozgina lime rangli yorug‘lik. Tekshirish: mahsulot o‘ziga o‘xshasin,',
    'yozuv, yorliq (etiketka), logotip va qo‘l bo‘lmasin.',
    '',
    `**1-navbat** — 1–${PRODUCT_FIRST.length}-papkalar: kundalikka eng ko‘p yoziladiganlar. Avval shularni qilsangiz, ilovada darhol ko‘rinadi.`,
    '',
  ];
  // hamma promptlar bitta faylda — Flow’ga ketma-ket nusxalash uchun
  const all: string[] = [];
  let k = 0;
  for (const f of list) {
    const dir = `${out}/3_mahsulotlar/${String(++k).padStart(2, '0')}_${f.id}`;
    mkdirSync(dir, { recursive: true });
    writeFileSync(`${dir}/prompt.txt`, prompt(PRODUCT_SHOTS[f.id], true));
    writeFileSync(`${dir}/job.json`, JSON.stringify({ id: f.id }, null, 1));
    if (k === PRODUCT_FIRST.length + 1) pm.push('', '**2-navbat**', '');
    pm.push(`${k}. \`${f.id}\` — ${f.name}`);
    all.push(`===== ${String(k).padStart(2, '0')}_${f.id} — ${f.name} =====`, prompt(PRODUCT_SHOTS[f.id], true), '');
  }
  writeFileSync(`${out}/HAMMA-PROMPTLAR.txt`, all.join('\n'));
  writeFileSync(`${out}/ROYXAT.md`, pm.join('\n') + '\n');
  console.log(`tayyor: ${out} (${list.length} ta mahsulot)`);
  process.exit(0);
}

const md: string[] = [
  '# GYMbos — taom rasmlari (Flow)',
  '',
  'Har papkadagi **prompt.txt** ni labs.google/flow’ga qo‘ying (Nano Banana Pro yoki Imagen), 2–4 variant yarating.',
  'Eng chiroylisi va haqiqatga yaqinini shu papkaga `natija.png` deb saqlang. Hammasini zip qilib yuboring — ilovaga joylayman.',
  '',
  'Tekshirish: taom o‘ziga o‘xshasin (osh — sabzili guruch, manti — bug‘da pishgan va hokazo), matn va qo‘l bo‘lmasin, fon qora.',
  '',
  '## 1. Milliy taomlar',
  '',
];
let n = 0;
for (const d of DISHES) {
  const s = DISH_SHOTS[d.id];
  if (!s) throw new Error(`foodSpecs: ${d.id} yo‘q`);
  const dir = `${out}/1_taomlar/${String(++n).padStart(2, '0')}_${d.id}`;
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/prompt.txt`, prompt(s));
  writeFileSync(`${dir}/job.json`, JSON.stringify({ id: d.id }, null, 1));
  md.push(`${n}. \`${d.id}\` — ${FOOD_MAP[d.id].name}`);
}
md.push('', '## 2. Retseptlar', '');
n = 0;
for (const r of RECIPES) {
  const s = RECIPE_SHOTS[r.id];
  if (!s) throw new Error(`foodSpecs: retsept ${r.id} yo‘q`);
  const dir = `${out}/2_retseptlar/${String(++n).padStart(2, '0')}_${r.id}`;
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/prompt.txt`, prompt(s));
  writeFileSync(`${dir}/job.json`, JSON.stringify({ id: `rcp-${r.id}` }, null, 1));
  md.push(`${n}. \`${r.id}\` — ${r.name}`);
}
writeFileSync(`${out}/ROYXAT.md`, md.join('\n') + '\n');
console.log(`tayyor: ${out} (${DISHES.length} taom, ${RECIPES.length} retsept)`);
