// Mashqlar → 8 ta plitka muqovalari: tana xaritasidan (public/bodymap2d/tana.webp, ayol.webp) kesib, kerakli mushaklarni lime
// rang va yengil nur bilan yoritadi. Erkak va ayol uchun alohida: public/bodymap2d/qism-{m|f}-<id>.webp (src/data/bodyCats.ts).
//
//   npx vite-node scripts/bodymap2d/covers.ts            — hammasini yaratadi
//   npx vite-node scripts/bodymap2d/covers.ts -- --png   — tekshirish uchun PNG ham (scripts/bodymap2d/out/, gitga kirmaydi)
//
// O'lcham 2,2 : 1. Plitkada (~1,9 : 1) chetlari, qism sahifasi sarlavhasida (~2,6 : 1) usti-osti kesiladi — shuning uchun
// yoritilgan mushaklar har doim markazdagi 85 % × 85 % «xavfsiz» maydonga sig'adi.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { AREA_TITLE, areaCover, BODY_CAT, type AreaId } from '../../src/data/bodyCats';
import { BODY_GROUP, type BodyGroupId } from '../../src/data/bodyGroups';
import { BODYMAP2D, type Body2D, type View2D } from '../../src/data/bodymap2d';
import type { M3 } from '../../src/data/muscles3d';

const W = 720;
const H = 328;
const SAFE = 0.85;
const LIME = '#d4fa50';
const root = path.resolve(import.meta.dirname, '../..');
const png = process.argv.includes('--png');

interface Panel {
  view: View2D;
  /** yoritiladigan mushaklar */
  lit: M3[];
  /** kadr shu mushaklar atrofida (berilmasa — yoritilganlar); 'all' — butun gavda */
  frame?: M3[] | 'all';
  /** kadr atrofidagi bo'sh joy (kadr o'lchamiga nisbatan) */
  pad?: number;
  /** yoritish kuchi (cho'zilishda — yumshoqroq) */
  alpha?: number;
}
interface Spec {
  panels: Panel[];
  /** kardio: yurak nuri va puls chizig'i */
  heart?: boolean;
}

const parts = (...gs: BodyGroupId[]): M3[] => gs.flatMap((g) => BODY_GROUP[g].parts.map(([k]) => k));
const on = (body: Body2D, v: View2D, ks: M3[]) => ks.filter((k) => BODYMAP2D[body].paths[v][k]);

function spec(id: AreaId, body: Body2D): Spec {
  const two = (ks: M3[], pad = 0.1): Panel[] => (['front', 'back'] as View2D[]).map((view) => ({ view, lit: on(body, view, ks), pad }));
  switch (id) {
    case 'chest':
      return { panels: [{ view: 'front', lit: parts('chest'), frame: [...parts('chest'), 'deltAnt', 'deltLat'], pad: 0.12 }] };
    case 'back':
      return { panels: [{ view: 'back', lit: on(body, 'back', parts('back', 'traps')), pad: 0.08 }] };
    case 'shoulders':
      return { panels: two(parts('shoulders'), 0.14) };
    case 'arms':
      return { panels: two(parts('biceps', 'triceps', 'forearms'), 0.06) };
    case 'legs':
      return { panels: two(parts('glutes', 'quads', 'hamstrings', 'adductors', 'calves'), 0.04) };
    case 'core':
      return { panels: [{ view: 'front', lit: parts('core'), frame: [...parts('core'), 'pecMid'], pad: 0.08 }] };
    case 'cardio':
      return { panels: [{ view: 'front', lit: [], frame: [...parts('chest', 'core'), 'deltAnt', 'deltLat'], pad: 0.1 }], heart: true };
    case 'stretch':
      // uzun mushaklar: son orqasi, boldir, bel, keng mushak; oldida — son oldi, yonbosh va ko'krak
      return {
        panels: [
          { view: 'front', lit: on(body, 'front', [...parts('quads', 'chest', 'adductors'), 'externalOblique']), frame: 'all', pad: 0.03, alpha: 0.62 },
          { view: 'back', lit: on(body, 'back', [...parts('hamstrings', 'calves'), 'erectors', 'lats', 'gluteMax']), frame: 'all', pad: 0.03, alpha: 0.62 },
        ],
      };
  }
}

const nums = (d: string) => (d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
function bbox(ds: string[]): [number, number, number, number] {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const d of ds) {
    const n = nums(d);
    for (let i = 0; i + 1 < n.length; i += 2) {
      x0 = Math.min(x0, n[i]); x1 = Math.max(x1, n[i]);
      y0 = Math.min(y0, n[i + 1]); y1 = Math.max(y1, n[i + 1]);
    }
  }
  return [x0, y0, x1, y1];
}

/** xarita rasmi — sahifaga ichiga joylanadi (setContent sahifasi file:// rasmni ocholmaydi) */
const imgCache = new Map<string, string>();
const imgData = (rel: string) => {
  if (!imgCache.has(rel)) imgCache.set(rel, 'data:image/webp;base64,' + fs.readFileSync(path.join(root, 'public', rel)).toString('base64'));
  return imgCache.get(rel)!;
};

/** bitta ustun (panel): xarita kesimi, kerakli mushaklar yoritilgan */
function panelSvg(body: Body2D, p: Panel, i: number, n: number, heart: boolean): { svg: string; heartAt?: [number, number] } {
  const map = BODYMAP2D[body];
  const [hx, hw] = map.half[p.view];
  const paths = map.paths[p.view];
  const frameKeys = p.frame === 'all' ? (Object.keys(paths) as M3[]) : (p.frame ?? p.lit);
  let [x0, y0, x1, y1] = bbox(frameKeys.map((k) => paths[k]!).filter(Boolean));
  const pad = p.pad ?? 0.1;
  const bw = x1 - x0, bh = y1 - y0;
  x0 -= bw * pad; x1 += bw * pad; y0 -= bh * pad; y1 += bh * pad;
  // panelning xavfsiz maydoni (butun rasmning markazdagi 85 % qismi bilan kesishmasi)
  const pw = W / n, px = i * pw;
  const sx0 = Math.max(px, (W * (1 - SAFE)) / 2), sx1 = Math.min(px + pw, (W * (1 + SAFE)) / 2);
  const sy0 = (H * (1 - SAFE)) / 2, sy1 = (H * (1 + SAFE)) / 2;
  const s = Math.min((sx1 - sx0) / (x1 - x0), (sy1 - sy0) / (y1 - y0));
  const vbW = pw / s, vbH = H / s;
  const vbX = (x0 + x1) / 2 - ((sx0 + sx1) / 2 - px) / s;
  const vbY = (y0 + y1) / 2 - (sy0 + sy1) / 2 / s;
  const u = 1 / s; // bitta piksel — xarita birligida
  const alpha = p.alpha ?? 1;
  const lit = p.lit.map((k) => paths[k]).filter(Boolean) as string[];
  const cid = `c${i}`;
  let extra = '';
  let heartAt: [number, number] | undefined;
  if (heart) {
    // yurak: ko'krak o'rtasidan biroz chapda (rasmda — o'ngda), ko'krak mushagi markazi balandligida
    const [, py0, , py1] = bbox(['pecMid', 'pecLower'].map((k) => paths[k as M3]!).filter(Boolean));
    const cx = hx + hw / 2 + hw * 0.045, cy = py0 + (py1 - py0) * 0.55;
    extra = `<circle cx="${cx}" cy="${cy}" r="${26 * u * 4.2}" fill="url(#hg)"/>`;
    heartAt = [px + (cx - vbX) * s, (cy - vbY) * s];
  }
  const svg = `<svg class="pn" width="${pw}" height="${H}" viewBox="${vbX} ${vbY} ${vbW} ${vbH}" style="left:${px}px">
    <defs>
      <clipPath id="${cid}"><rect x="${hx}" y="0" width="${hw}" height="${map.h}"/></clipPath>
      <filter id="dim${i}"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="linear" slope="${heart ? 0.62 : 0.76}"/><feFuncG type="linear" slope="${heart ? 0.62 : 0.76}"/><feFuncB type="linear" slope="${heart ? 0.64 : 0.78}"/></feComponentTransfer></filter>
      <filter id="glow${i}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${7 * u}"/></filter>
      <linearGradient id="lg${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3ff7c"/><stop offset="1" stop-color="#bfe83a"/></linearGradient>
      <radialGradient id="hg"><stop offset="0" stop-color="${LIME}" stop-opacity=".45"/><stop offset=".45" stop-color="${LIME}" stop-opacity=".12"/><stop offset="1" stop-color="${LIME}" stop-opacity="0"/></radialGradient>
    </defs>
    <g clip-path="url(#${cid})">
      <image href="${imgData(map.img)}" width="${map.w}" height="${map.h}" filter="url(#dim${i})"/>
      ${lit.length ? `<g filter="url(#glow${i})" opacity="${0.55 * alpha}">${lit.map((d) => `<path d="${d}" fill="${LIME}"/>`).join('')}</g>
      <g opacity="${alpha}">${lit.map((d) => `<path d="${d}" fill="url(#lg${i})" stroke="rgba(10,10,10,.55)" stroke-width="${1.6 * u}" stroke-linejoin="round"/>`).join('')}</g>` : ''}
      ${extra}
    </g>
  </svg>`;
  return { svg, heartAt };
}

/** kardio: puls chizig'i — yurak ustida «urish», chetlarga qarab so'nadi */
const HEART = 'M0 9.5 C-1 8.6 -10.5 2.6 -10.5 -3.2 C-10.5 -7 -7.6 -9.6 -4.4 -9.6 C-2.4 -9.6 -0.8 -8.5 0 -7 C0.8 -8.5 2.4 -9.6 4.4 -9.6 C7.6 -9.6 10.5 -7 10.5 -3.2 C10.5 2.6 1 8.6 0 9.5 Z';
function pulse([hx, hy]: [number, number]): string {
  // «urish» yurakdan chapda, chiziq yurak ortidan o'tadi
  const k = hx - 92;
  const pts: [number, number][] = [[0, hy], [k - 64, hy], [k - 54, hy - 9], [k - 44, hy], [k - 26, hy], [k - 18, hy + 14], [k - 4, hy - 58], [k + 10, hy + 32], [k + 22, hy], [W, hy]];
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  return `<svg class="pn" width="${W}" height="${H}" style="left:0">
    <defs><linearGradient id="pf" x1="0" x2="1"><stop offset="0" stop-color="${LIME}" stop-opacity="0"/><stop offset=".3" stop-color="${LIME}" stop-opacity=".85"/><stop offset=".7" stop-color="${LIME}" stop-opacity=".85"/><stop offset="1" stop-color="${LIME}" stop-opacity="0"/></linearGradient>
    <filter id="pg" x="-10%" y="-50%" width="120%" height="200%"><feGaussianBlur stdDeviation="4"/></filter></defs>
    <path d="${d}" fill="none" stroke="url(#pf)" stroke-width="7" stroke-linejoin="round" stroke-linecap="round" filter="url(#pg)" opacity=".7"/>
    <path d="${d}" fill="none" stroke="url(#pf)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
    <g transform="translate(${hx} ${hy}) scale(3.1)">
      <path d="${HEART}" fill="${LIME}" filter="url(#hb)" opacity=".8"/>
      <path d="${HEART}" fill="url(#hf)" stroke="#0b0b0c" stroke-width=".7"/>
    </g>
    <defs><filter id="hb" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="2.6"/></filter>
    <linearGradient id="hf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8ff8a"/><stop offset="1" stop-color="#bfe83a"/></linearGradient></defs>
  </svg>`;
}

function html(id: AreaId, body: Body2D): string {
  const sp = spec(id, body);
  const ps = sp.panels.map((p, i) => panelSvg(body, p, i, sp.panels.length, !!sp.heart && i === 0));
  const at = ps.find((p) => p.heartAt)?.heartAt;
  return `<!doctype html><html><body style="margin:0;background:#000">
  <div id="cv" style="position:relative;width:${W}px;height:${H}px;overflow:hidden;background:radial-gradient(70% 95% at 50% 42%, #202024 0%, #151517 58%, #0e0e10 100%)">
    <style>.pn{position:absolute;top:0}</style>
    ${ps.map((p) => p.svg).join('')}
    ${at ? pulse(at) : ''}
  </div></body></html>`;
}

const require = createRequire(import.meta.url);
const { chromium } = require('playwright') as typeof import('playwright');
const outDir = path.join(root, 'scripts/bodymap2d/out');
if (png) fs.mkdirSync(outDir, { recursive: true });
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
let total = 0;
for (const body of ['male', 'female'] as Body2D[])
  for (const id of Object.keys(AREA_TITLE) as AreaId[]) {
    await pg.setContent(html(id, body), { waitUntil: 'load' });
    await pg.waitForFunction(() => [...document.querySelectorAll('image')].every((i) => (i as SVGImageElement).getBBox().width > 0));
    await pg.waitForTimeout(150);
    const shot = await pg.locator('#cv').screenshot({ type: 'png' });
    if (png) fs.writeFileSync(path.join(outDir, `${body}-${id}.png`), shot);
    // WebP — Chromium'ning o'zida (qo'shimcha kutubxonasiz)
    const webp: string = await pg.evaluate(async (b64) => {
      const im = new Image();
      im.src = 'data:image/png;base64,' + b64;
      await im.decode();
      const c = document.createElement('canvas');
      c.width = im.width; c.height = im.height;
      c.getContext('2d')!.drawImage(im, 0, 0);
      return c.toDataURL('image/webp', 0.8).split(',')[1];
    }, shot.toString('base64'));
    const file = path.join(root, 'public', areaCover(id, body));
    fs.writeFileSync(file, Buffer.from(webp, 'base64'));
    const kb = fs.statSync(file).size / 1024;
    total += kb;
    console.log(`${path.relative(root, file)}  ${kb.toFixed(1)} KB  (${id === 'cardio' || id === 'stretch' ? AREA_TITLE[id] : BODY_CAT[id].title})`);
  }
console.log(`jami ${total.toFixed(0)} KB`);
await b.close();
