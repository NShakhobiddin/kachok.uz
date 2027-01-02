// Bot kun kartasidagi tana rasmlari: public/bot/<m|f>-<nom>.jpg — ilovaning o'z 2D tana xaritasidan (BodyMap2D), ro'yxat — tgcloud/lib/bodyArt.js.
// 1) npx vite-node scripts/tgcloud/genBodyArt.tsx <papka> — HTML sahifalarni yozadi; 2) node scripts/tgcloud/bodyArtShot.cjs <papka> — JPG ga oladi (Playwright).
import fs from 'node:fs';
import path from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { BodyMap2D } from '../../src/components/BodyMap2D';
import type { MuscleId } from '../../src/types';
import { ARTS, REST_ART } from '../../tgcloud/lib/bodyArt.js';

const out = process.argv.find((a) => a.startsWith('/') && !a.includes('node') && !a.endsWith('.tsx'));
if (!out) throw new Error('papka: npx vite-node scripts/tgcloud/genBodyArt.tsx /tmp/tana');
fs.mkdirSync(out, { recursive: true });
const pub = path.resolve('public');
const all: Record<string, { on: string[]; dim: string[] }> = { ...ARTS, [REST_ART]: { on: [], dim: [] } };
for (const body of ['male', 'female'] as const)
  for (const [name, a] of Object.entries(all)) {
    const map = renderToStaticMarkup(<BodyMap2D primary={a.on as MuscleId[]} secondary={a.dim as MuscleId[]} body={body} height={400} />).replace('href="/', `href="file://${pub}/`);
    fs.writeFileSync(
      path.join(out, `${body === 'male' ? 'm' : 'f'}-${name}.html`),
      `<!doctype html><meta charset="utf-8"><style>:root{--accent:#d4fa50}html,body{margin:0;background:#0b0b0c}body{width:960px;height:450px;display:flex;align-items:center;justify-content:center}svg{max-width:none!important}</style>${map}`,
    );
  }
console.log(Object.keys(all).length * 2, 'ta sahifa:', out);
