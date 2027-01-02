// Rasmlar ilovani og'irlashtirmasin: o'rnatishda (oldindan keshlash) yuklanmaydi, o'lchami va hajmi chegarada.
// Chegaralar scripts/images/place_food.py va place_art.py dagi BUDGET_KB bilan bir xil.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { WITH_ART } from '../../data/artImages';
import { WITH_IMG } from '../../data/foodImages';

const PUB = resolve(__dirname, '../../../public');

/** webp eni va bo'yi (VP8 / VP8L / VP8X sarlavhasidan) */
function webpSize(file: string): [number, number] {
  const b = readFileSync(file);
  const kind = b.toString('ascii', 12, 16);
  if (kind === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (kind === 'VP8L') {
    const n = b.readUInt32LE(21);
    return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1];
  }
  if (kind === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  throw new Error(`webp emas: ${file}`);
}

const FOOD: { dir: string; px: number; kb: number }[] = [
  { dir: 'food/thumb', px: 160, kb: 12 },
  { dir: 'food/card', px: 320, kb: 32 },
  { dir: 'food', px: 512, kb: 90 },
];

describe('rasm hajmi chegarasi', () => {
  it('taom rasmlari: har biri 3 o‘lchamda, o‘lchami to‘g‘ri, hajmi chegarada', () => {
    for (const id of WITH_IMG) {
      for (const f of FOOD) {
        const file = resolve(PUB, f.dir, `${id}.webp`);
        expect(existsSync(file), `${f.dir}/${id}`).toBe(true);
        expect(webpSize(file), `${f.dir}/${id}`).toEqual([f.px, f.px]);
        expect(statSync(file).size / 1024, `${f.dir}/${id} KB`).toBeLessThanOrEqual(f.kb);
      }
    }
  });

  it('bezak rasmlari kichik', () => {
    for (const key of WITH_ART) {
      const file = resolve(PUB, 'art', `${key}.webp`);
      const [w, h] = webpSize(file);
      const kb = key.startsWith('onb/sex-') ? 60 : 30;
      // o‘lcham place_art.py dagi bilan bir xil: medal va dars 192 kvadrat, «Siz kimsiz?» 360×480, maqsad, og‘riq va sog‘liq 168×224
      const px = key.startsWith('onb/sex-') ? [360, 480] : /^onb\/(goal|limit|health)-/.test(key) ? [168, 224] : [192, 192];
      expect([w, h], key).toEqual(px);
      expect(statSync(file).size / 1024, `${key} KB`).toBeLessThanOrEqual(kb);
    }
  });

  it('to‘plam plitkasi muqovalari (Flow): ro‘yxatdagi har biri bor, kvadrat va kichik', () => {
    const src = readFileSync(resolve(__dirname, '../../components/SetsHub.tsx'), 'utf8');
    const keys = [...(/TILE_COVERS = new Set<string>\(\[([^\]]*)\]/.exec(src)?.[1] ?? '').matchAll(/'([^']+)'/g)].map((m) => m[1]);
    expect(keys.length).toBeGreaterThan(0);
    for (const k of keys) {
      const file = resolve(PUB, 'toplam', `${k}.webp`);
      expect(existsSync(file), k).toBe(true);
      const [w, h] = webpSize(file);
      expect(w, k).toBe(h);
      expect(w, k).toBeLessThanOrEqual(512);
      expect(statSync(file).size / 1024, `${k} KB`).toBeLessThanOrEqual(12);
    }
  });

  it('taom va bezak rasmlari o‘rnatishda yuklanmaydi (faqat ochilganda)', () => {
    const cfg = readFileSync(resolve(__dirname, '../../../vite.config.ts'), 'utf8');
    const globs = /globPatterns:\s*\[([^\]]*)\]/.exec(cfg)?.[1] ?? '';
    expect(globs).not.toBe('');
    expect(globs).not.toMatch(/food|art\/|\*\*\/\*\.webp|\{[^}]*webp[^}]*\}/);
    // taom rasmlari boshqa domendan ham kelishi mumkin (Telegram Serverless → GitHub Pages) — naqsh url.pathname bo'yicha
    expect(cfg).toMatch(/urlPattern: \(\{ url \}\) => \/\\\/food\\\/\.\*\\\.webp\$\/\.test\(url\.pathname\)/);
    expect(cfg).toMatch(/urlPattern: \/\\\/art\\\/\.\*\\\.webp\$\//);
  });
});
