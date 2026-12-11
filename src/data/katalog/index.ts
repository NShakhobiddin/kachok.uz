// RepDB katalogi: animatsiyasi bor barcha qo‘shimcha mashqlar (docs/mashqlar-katalogi-tz.md). Data: RepDB (repdb.co)
// Indeks (gNN.meta.ts) shu yerda yig‘iladi, matnlar (gNN.text.ts) — store.ts orqali kerak bo‘lganda.
// Videolar yopiq repoda: VITE_MEDIA_URL bo‘sh bo‘lsa katalog ro‘yxatlarda ko‘rinmaydi (rasmi yo‘q mashq ko‘rsatilmaydi).
import type { Exercise } from '../../types';
import type { CatMeta } from './types';

const MODS = import.meta.glob<{ META: CatMeta[] }>('./*.meta.ts', { eager: true });

export const CATALOG: Exercise[] = Object.entries(MODS)
  .sort(([a], [b]) => a.localeCompare(b))
  .flatMap(([path, m]) => {
    const lib = path.replace(/^\.\//, '').replace(/\.meta\.ts$/, '');
    return m.META.map((x): Exercise => ({ ...x, lib, setup: [], steps: [], cues: [], breathing: '', mistakes: [], benefits: [] }));
  });

export const CATALOG_IDS: ReadonlySet<string> = new Set(CATALOG.map((e) => e.id));

/** katalog ro‘yxatlarda ko‘rinadimi: videolar ulangan bo‘lsagina */
export const CATALOG_ON: boolean = !!import.meta.env.VITE_MEDIA_URL;
