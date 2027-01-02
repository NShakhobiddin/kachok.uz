// Tanishuv rasmlari: «Nimani hisobga olaylik?» (og'riydigan joy) va «Tez sog'liq tekshiruvi» — ilovaning o'z tana xaritasidan
// (public/bodymap2d/tana.webp va ayol.webp, CC BY-SA 4.0) kesib olinadi, og'riydigan joy qizil yonadi. AI ishlatilmaydi.
// Ishlatish: node scripts/images/onb_body.mjs [chiqish-papka]   (standart — public/art/onb; 168×224 webp)
// Yangi id qo'shilsa — src/data/artImages.ts ro'yxatiga ham yoziladi.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const OUT = process.argv[2] ?? 'public/art/onb';
const src = (f) => `data:image/webp;base64,${readFileSync(`public/bodymap2d/${f}.webp`).toString('base64')}`;
const IMG = { male: { href: src('tana'), w: 1104, h: 1214 }, female: { href: src('ayol'), w: 898, h: 1286 } };

// og'riq nuqtalari: at — markazlar, r — yonish radiusi, box — kesim markazi va balandligi (rasm pikselida)
const LIMITS = {
  lowerBack: { r: 84, male: { at: [[828, 462]], box: [828, 462, 400] }, female: { at: [[677, 498]], box: [677, 498, 390] } },
  knee: { r: 62, male: { at: [[184, 850], [366, 850]], box: [275, 850, 470] }, female: { at: [[156, 882], [294, 882]], box: [225, 882, 450] } },
  shoulder: { r: 84, male: { at: [[104, 228]], box: [144, 228, 380] }, female: { at: [[96, 290]], box: [136, 290, 370] } },
  elbow: { r: 66, male: { at: [[78, 400]], box: [114, 400, 340] }, female: { at: [[74, 456]], box: [110, 456, 340] } },
  wrist: { r: 52, male: { at: [[34, 556]], box: [78, 556, 320] }, female: { at: [[26, 606]], box: [72, 606, 320] } },
  hip: { r: 80, male: { at: [[164, 520]], box: [208, 520, 420] }, female: { at: [[132, 566]], box: [178, 566, 410] } },
  neck: { r: 66, male: { at: [[826, 150]], box: [826, 150, 360] }, female: { at: [[677, 196]], box: [677, 196, 360] } },
};
// sog'liq belgilari erkak tanasi ustida chizilgan; ayolda — shu koordinatalar surilib, kichraytirilgan ko'rinishda
const FIT = { male: '', female: 'translate(225 326) scale(.86) translate(-276 -300)' };
const STAR = 'M0-26l7 17 18 2-13 13 3 18-15-9-16 9 4-18-13-13 18-2z';
const CHEST = { male: [276, 340, 440], female: [225, 366, 400] };
const HEALTH = {
  heart: { box: CHEST, draw: (k) => twice(k, 'M300 372c-46-34-78-62-78-102 0-26 20-46 44-46 14 0 27 7 34 18 7-11 20-18 34-18 24 0 44 20 44 46 0 40-32 68-78 102z') },
  // ko'krak og'rig'i va bosh aylanishi: ko'krak va bosh yonadi, bosh atrofida yulduzli halqa
  dizzy: {
    box: { male: [276, 182, 440], female: [225, 208, 430] },
    at: { male: [[274, 44, 62], [276, 262, 92]], female: [[224, 84, 52], [225, 318, 78]] },
    ring: { male: 'translate(274 60)', female: 'translate(224 92) scale(.86)' },
  },
  chronic: { box: CHEST, draw: (k) => twice(k, 'M256 232c0-16-12-26-26-22-40 14-66 92-66 150 0 30 22 44 46 36 30-10 46-24 46-50z', 'M296 232c0-16 12-26 26-22 40 14 66 92 66 150 0 30-22 44-46 36-30-10-46-24-46-50z') },
  bone: { box: { male: [184, 850, 341], female: [156, 886, 326] }, at: { male: [[184, 850, 82]], female: [[156, 882, 74]] } },
  doctor: {
    box: { male: [276, 280, 440], female: [225, 318, 400] },
    draw: () => '<g fill="none" stroke="#ff6a5c" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"><path d="M206 128c-10 70-12 128 66 172 78-44 76-102 66-172"/><path d="M272 300v64c0 40 78 40 78-10"/><circle cx="350" cy="326" r="26" fill="#2a2a2f"/></g>',
  },
};
/** organ: orqasida yumshoq qizil yorug'lik, ustida o'zi */
const twice = (k, ...ds) => `<g fill="#ff5a4c" filter="url(#${k}b)" opacity=".85">${ds.map((d) => `<path d="${d}"/>`).join('')}</g><g fill="url(#${k}f)" stroke="#ff8d82" stroke-width="3">${ds.map((d) => `<path d="${d}"/>`).join('')}</g>`;

/** bitta rasm: tana, qizarib turgan joylar (at: [x, y, r]) va ustidagi belgi */
function tile(k, sex, [cx, cy, z], at = [], halo = 0, over = '') {
  const { href, w, h } = IMG[sex];
  const zw = (z * 54) / 72;
  // old va orqa gavda bitta rasmda yonma-yon — qo'shni gavda kesimga tushmasin
  const x0 = cx < w / 2 ? 0 : w / 2;
  const body = (extra) => `<image href="${href}" width="${w}" height="${h}" clip-path="url(#${k}c)" ${extra}/>`;
  return `<svg id="${k}" viewBox="${cx - zw / 2} ${cy - z / 2} ${zw} ${z}" width="168" height="224"><defs>
    <clipPath id="${k}c"><rect x="${x0}" width="${w / 2}" height="${h}"/></clipPath>
    <filter id="${k}t" color-interpolation-filters="sRGB"><feColorMatrix values="1.5 .4 0 0 .22  .42 0 0 0 .02  .34 0 0 0 .01  0 0 0 1 0"/></filter>
    <filter id="${k}b" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="16"/></filter>
    <radialGradient id="${k}g"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <radialGradient id="${k}h"><stop offset="0" stop-color="#ff5a4c" stop-opacity=".75"/><stop offset=".5" stop-color="#ff5a4c" stop-opacity=".28"/><stop offset="1" stop-color="#ff5a4c" stop-opacity="0"/></radialGradient>
    <radialGradient id="${k}f"><stop offset="0" stop-color="#ff7468"/><stop offset="1" stop-color="#e5281a"/></radialGradient>
    <mask id="${k}m">${at.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${k}g)"/>`).join('')}</mask></defs>
    ${body('style="filter:brightness(.82)"')}<g mask="url(#${k}m)">${body(`filter="url(#${k}t)"`)}</g>
    ${halo ? at.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r * halo}" fill="url(#${k}h)" style="mix-blend-mode:screen"/>`).join('') : ''}${over}</svg>`;
}

const tiles = {};
for (const sex of ['male', 'female']) {
  const { w, h } = IMG[sex];
  tiles[`limit-none-${sex}`] = tile(`n${sex}`, sex, [w / 4, h / 2, h * 1.03]);
  for (const [id, l] of Object.entries(LIMITS)) tiles[`limit-${id}-${sex}`] = tile(`l${id}${sex}`, sex, l[sex].box, l[sex].at.map(([x, y]) => [x, y, l.r * 1.15]), 1.65);
  for (const [id, d] of Object.entries(HEALTH)) {
    const k = `h${id}${sex}`;
    const ring = d.ring ? `<g transform="${d.ring[sex]}" stroke="#ff6a5c" stroke-width="11" stroke-linecap="round"><path fill="none" d="M-98-26c-36 26 18 52 98 52s134-26 98-52"/><g fill="#ff6a5c" stroke="none"><path transform="translate(-118 -38)" d="${STAR}"/><path transform="translate(104 -50)" d="${STAR}"/></g></g>` : '';
    tiles[`health-${id}-${sex}`] = tile(k, sex, d.box[sex], d.at?.[sex], 0, d.draw ? `<g transform="${FIT[sex]}">${d.draw(k)}</g>` : ring);
  }
}

mkdirSync(OUT, { recursive: true });
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: 168, height: 224 } });
for (const [name, svg] of Object.entries(tiles)) {
  await pg.setContent(`<style>body{margin:0;background:#1c1c20}svg{display:block}</style>${svg}`);
  await pg.waitForFunction(() => [...document.querySelectorAll('image')].length > 0);
  await pg.evaluate(() => Promise.all([...new Set([...document.querySelectorAll('image')].map((i) => i.getAttribute('href')))].map((u) => Object.assign(new Image(), { src: u }).decode())));
  const png = (await pg.screenshot()).toString('base64');
  const webp = await pg.evaluate(async (p) => {
    const im = Object.assign(new Image(), { src: `data:image/png;base64,${p}` });
    await im.decode();
    const c = Object.assign(document.createElement('canvas'), { width: im.width, height: im.height });
    c.getContext('2d').drawImage(im, 0, 0);
    return c.toDataURL('image/webp', 0.86).split(',')[1];
  }, png);
  writeFileSync(`${OUT}/${name}.webp`, Buffer.from(webp, 'base64'));
}
await b.close();
console.log(Object.keys(tiles).length, 'ta rasm →', OUT);
