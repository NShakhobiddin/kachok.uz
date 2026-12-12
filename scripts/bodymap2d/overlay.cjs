// rasm ustiga chegaralar: yashil — yangi (skript), qizil — eski (bodymap2d.ts)
const { chromium } = require('playwright');
const fs = require('fs');
const [,, art, newPaths, oldPaths, out] = process.argv;
const n = JSON.parse(fs.readFileSync(newPaths, 'utf8'));
const o = oldPaths ? JSON.parse(fs.readFileSync(oldPaths, 'utf8')) : null;
const b64 = fs.readFileSync(art).toString('base64');
const draw = (d, c) => ['front', 'back'].flatMap((v) => Object.values(d.paths[v]).map((p) => `<path d="${p}" fill="none" stroke="${c}" stroke-width="2"/>`)).join('');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${n.w}" height="${n.h}" viewBox="0 0 ${n.w} ${n.h}"><rect width="100%" height="100%" fill="#111"/><image href="data:image/png;base64,${b64}" width="${n.w}" height="${n.h}"/>${o ? draw(o, '#ff4d4d') : ''}${draw(n, '#d4fa50')}</svg>`;
(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: n.w, height: n.h }, deviceScaleFactor: 1 });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`);
  await pg.screenshot({ path: out, clip: { x: 0, y: 0, width: n.w, height: n.h } });
  await b.close();
})();
