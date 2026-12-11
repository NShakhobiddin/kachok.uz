// RepDB katalogi: animatsiyasi bor barcha qo‘shimcha mashqlar (docs/mashqlar-katalogi-tz.md). Data: RepDB (repdb.co)
// Indeks (gNN.meta.ts) shu yerda yig‘iladi, matnlar (gNN.text.ts) — store.ts orqali kerak bo‘lganda.
// Videolar yopiq repoda: VITE_MEDIA_URL bo‘sh bo‘lsa katalog ro‘yxatlarda ko‘rinmaydi (rasmi yo‘q mashq ko‘rsatilmaydi).
import type { Exercise, LoadType } from '../../types';
import type { CatMeta } from './types';

/** og‘irlik qadami (kg) standarti: shtanga 2,5; gantel 2; trenajyor 5; blok 2,5; girya 4; lenta va o‘z vazni 0 */
const INCREMENT: Record<LoadType, number> = { barbell: 2.5, dumbbell: 2, machine: 5, cable: 2.5, kettlebell: 4, bodyweight: 0, band: 0 };

const MODS = import.meta.glob<{ META: CatMeta[] }>('./*.meta.ts', { eager: true });

export const CATALOG: Exercise[] = Object.entries(MODS)
  .sort(([a], [b]) => a.localeCompare(b))
  .flatMap(([path, m]) => {
    const lib = path.replace(/^\.\//, '').replace(/\.meta\.ts$/, '');
    return m.META.map((x): Exercise => ({ ...x, increment: x.increment ?? INCREMENT[x.loadType], lib, setup: [], steps: [], cues: [], breathing: '', mistakes: [], benefits: [] }));
  });

export const CATALOG_IDS: ReadonlySet<string> = new Set(CATALOG.map((e) => e.id));

/** katalog ro‘yxatlarda ko‘rinadimi: videolar ulangan bo‘lsagina */
export const CATALOG_ON: boolean = !!import.meta.env.VITE_MEDIA_URL;

/** qidiruv uchun qo‘shimcha nomlar (aka.ts): asosiy to‘plamga kirmaydi, birinchi qidiruvda bir marta yuklanadi */
let akaLoad: Promise<Record<string, string[]>> | null = null;
export const loadCatalogAka = (): Promise<Record<string, string[]>> =>
  (akaLoad ??= import('./aka').then(
    (m) => m.AKA,
    () => {
      akaLoad = null;
      return {};
    },
  ));
