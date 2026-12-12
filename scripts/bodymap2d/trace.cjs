// Yorliq xaritasidan (R = mushak indeksi + 1) har ko'rinish va mushak uchun SVG yo'l — bodymap2d.ts formatida (butun sonlar)
const fs = require('fs');
// potrace: npm i --no-save potrace@2.1.8 (jimp u bilan keladi)
const potrace = require('potrace');
const Jimp = require('jimp');
const [,, predFile, namesFile, out] = process.argv;
const names = JSON.parse(fs.readFileSync(namesFile, 'utf8'));
const MIN_PX = 150;
const trace = (img) => new Promise((res, rej) => potrace.trace(img, { turdSize: 20, optTolerance: 0.4, alphaMax: 1, threshold: 128, blackOnWhite: true }, (e, svg) => (e ? rej(e) : res(svg))));
(async () => {
  const src = await Jimp.read(predFile);
  const { width: w, height: h } = src.bitmap;
  const half = { front: [0, w / 2], back: [w / 2, w / 2] };
  const paths = { front: {}, back: {} };
  for (const view of ['front', 'back']) {
    const [x0, hw] = half[view];
    for (let k = 0; k < names.length; k++) {
      const m = new Jimp(w, h, 0xffffffff);
      let n = 0;
      src.scan(x0, 0, hw, h, (x, y, i) => {
        if (src.bitmap.data[i] === k + 1) {
          m.bitmap.data[i] = m.bitmap.data[i + 1] = m.bitmap.data[i + 2] = 0;
          n++;
        }
      });
      if (n < MIN_PX) continue;
      const d = (await trace(m)).match(/ d="([^"]+)"/)?.[1];
      if (d) paths[view][names[k]] = d.replace(/-?\d+(\.\d+)?/g, (num) => String(Math.round(Number(num)))).replace(/([MLCZ])\s+/g, '$1').replace(/\s+/g, ' ').trim();
    }
  }
  fs.writeFileSync(out, JSON.stringify({ w, h, half, paths }));
  console.log('front', Object.keys(paths.front).length, 'back', Object.keys(paths.back).length, '→', out);
})();
