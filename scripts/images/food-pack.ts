// Taom rasmlari uchun Flow to‘plami: har taom va retsept uchun bitta prompt (ilova dizayniga mos — qora fon, lime aksent).
// Ishlatish: npx vite-node scripts/images/food-pack.ts -- <chiqish> [--products]
//   --products — faqat mahsulotlar (foods.ts: rasmi hali yo‘q, taom va retsept emas), muhimlik tartibida
// Natija: har papkaga natija.png → python3 scripts/images/place_food.py <papka> (public/food/<id>.webp va ro‘yxat)
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { DISHES } from '../../src/data/dishes';
import { FOOD_DB, FOOD_MAP } from '../../src/data/foods';
import { foodImg } from '../../src/data/foodImages';
import { RECIPES } from '../../src/data/recipes';
import { DISH_SHOTS, PRODUCT_FIRST, PRODUCT_SHOTS, RECIPE_SHOTS, type FoodShot } from './foodSpecs';

const args = process.argv.slice(2).filter((a) => a !== '--');
const products = args.includes('--products');
const [out] = args.filter((a) => !a.startsWith('--'));
if (!out) throw new Error('chiqish papkasi kerak');

// Uslub — ilovadagi mavjud taom rasmlari bilan bir xil (qora fon, to‘q tosh stol, chapdan iliq yorug‘lik, ko‘k Rishton idishlar).
const STYLE =
  'Style (must match the rest of the set): dark, moody Uzbek home-food photography — near-black charcoal background (#0B0B0C), dark slate stone tabletop, one soft warm light from the upper left with gentle shadow falloff, true-to-life colors, sharp focus on the food and a slightly soft background, light natural steam only if the food is hot.';
const AVOID =
  'Do not include: any text, letters, numbers, labels, logos or printed packaging, watermarks, hands, people, extra cutlery or props, white or bright backgrounds, neon colors, cartoon or 3D-render look, deformed or duplicated food.';

const prompt = (s: FoodShot, product = false) =>
  [
    product ? 'Photorealistic low-key food photograph for a fitness app’s food catalog.' : 'Photorealistic professional food photograph for a fitness app’s food catalog.',
    `Subject: ${s.dish}.`,
    `Serving: ${s.serve}.`,
    product
      ? 'Composition: a single clear hero subject, centered, filling about 65% of the square 1:1 frame with even dark margins on all sides; camera about 40° from above, 50mm lens; the whole item visible, nothing cropped; instantly recognizable even as a tiny 48-pixel thumbnail.'
      : 'Composition: the dish centered and filling about 70% of the square 1:1 frame, the whole plate or bowl visible; camera about 45° from above, 50mm lens, shallow depth of field.',
    STYLE,
    'Realism: a normal single portion as eaten at home in Uzbekistan; appetizing, natural textures, not over-styled.',
    AVOID,
  ].join('\n');

/** uslub namunasi: ilovadagi tayyor rasmlar (Flow’da «reference / ingredient» sifatida qo‘shish uchun) */
const STYLE_REFS = ['osh', 'manti', 'rcp-qatiq-almond', 'rcp-protein-shake'];

if (products) {
  // taom va retsept emas, rasmi hali yo'q mahsulotlar; birinchi — eng ko'p yoziladiganlar
  const todo = FOOD_DB.filter((f) => f.cat !== 'dish' && !foodImg(f.id));
  const missing = todo.filter((f) => !PRODUCT_SHOTS[f.id]?.check).map((f) => f.id);
  if (missing.length) throw new Error(`foodSpecs: mahsulot tavsifi yo‘q: ${missing.join(', ')}`);
  const rank = (id: string) => (PRODUCT_FIRST.includes(id) ? PRODUCT_FIRST.indexOf(id) : 1000);
  const list = [...todo].sort((a, b) => rank(a.id) - rank(b.id));
  mkdirSync(`${out}/0_uslub`, { recursive: true });
  for (const id of STYLE_REFS) copyFileSync(`public/food/${id}.webp`, `${out}/0_uslub/${id}.webp`);
  const pm = [
    '# GYMbos — mahsulot rasmlari (Flow)',
    '',
    `${list.length} ta mahsulotning rasmi yo‘q — ilovada hozir ular o‘rnida chiziqli belgi turibdi. Rasm kelsa, belgi o‘rniga rasm chiqadi.`,
    '',
    '## Qanday qilinadi',
    '',
    '1. labs.google/flow → yangi loyiha → rasm yaratish (model: **Nano Banana Pro**, bo‘lmasa Imagen), o‘lcham **1:1 (kvadrat)**.',
    '2. Uslub bir xil chiqishi uchun `0_uslub/` papkasidagi 1–2 rasmni namuna (reference / ingredient) sifatida qo‘shing — bular ilovadagi tayyor rasmlar.',
    '3. Papkadagi **prompt.txt** matnini to‘liq qo‘ying va 4 ta variant yarating (hammasi bitta faylda: `HAMMA-PROMPTLAR.txt`).',
    '4. Jadvaldagi «Nimaga qarang» ustuni bo‘yicha eng to‘g‘risini tanlang va shu papkaga **`natija.png`** deb saqlang.',
    '5. Bir nechta papka tayyor bo‘lsa ham yuboravering — hammasini zip qilib yuborsangiz, ilovaga joylayman.',
    '',
    '**Har bir rasmda tekshiring:** fon qora (oq yoki yorqin emas) · mahsulot markazda, chetlari kesilmagan · kichik qilib ko‘rganda ham taniladi ·',
    'yozuv, yorliq (etiketka), logotip, qo‘l yo‘q · porsiya odatdagidek (bir kishilik).',
    '',
    `**1-navbat** — 1–${PRODUCT_FIRST.length}-papkalar: kundalikka eng ko‘p yoziladiganlar. Avval shularni qilsangiz, ilovada darhol ko‘rinadi.`,
    '',
    '| № | Papka | Mahsulot | Nimaga qarang |',
    '|---|---|---|---|',
  ];
  // hamma promptlar bitta faylda — Flow’ga ketma-ket nusxalash uchun
  const all: string[] = [];
  let k = 0;
  for (const f of list) {
    const dir = `${out}/3_mahsulotlar/${String(++k).padStart(2, '0')}_${f.id}`;
    mkdirSync(dir, { recursive: true });
    writeFileSync(`${dir}/prompt.txt`, prompt(PRODUCT_SHOTS[f.id], true));
    writeFileSync(`${dir}/job.json`, JSON.stringify({ id: f.id }, null, 1));
    if (k === PRODUCT_FIRST.length + 1) pm.push('', '**2-navbat**', '', '| № | Papka | Mahsulot | Nimaga qarang |', '|---|---|---|---|');
    pm.push(`| ${k} | \`${String(k).padStart(2, '0')}_${f.id}\` | ${f.name} | ${PRODUCT_SHOTS[f.id].check ?? ''} |`);
    all.push(`===== ${String(k).padStart(2, '0')}_${f.id} — ${f.name} (tekshiring: ${PRODUCT_SHOTS[f.id].check}) =====`, prompt(PRODUCT_SHOTS[f.id], true), '');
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
