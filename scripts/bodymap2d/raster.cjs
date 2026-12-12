// mushak chegaralarini yorliq xaritasiga aylantirish: har mushak R=indeks+1 (old), G=indeks+1 (orqa)
const { chromium } = require('playwright');
const fs = require('fs');
const [,, pathsFile, out] = process.argv;
const d = JSON.parse(fs.readFileSync(pathsFile, 'utf8'));
const names = [...new Set([...Object.keys(d.paths.front), ...Object.keys(d.paths.back)])].sort();
let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${d.w}" height="${d.h}" viewBox="0 0 ${d.w} ${d.h}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#000"/>`;
for (const v of ['front', 'back']) for (const [k, p] of Object.entries(d.paths[v])) svg += `<path d="${p}" fill="rgb(${names.indexOf(k) + 1},0,0)"/>`;
svg += '</svg>';
(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: d.w, height: d.h }, deviceScaleFactor: 1 });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`);
  await pg.screenshot({ path: out, clip: { x: 0, y: 0, width: d.w, height: d.h } });
  await b.close();
  fs.writeFileSync(out + '.names.json', JSON.stringify(names));
})();
