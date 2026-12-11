// Katalog matnlarini kerak bo‘lganda yuklash va saqlash (React’siz — dvigatel ham ishlatadi). Data: RepDB (repdb.co)
import type { CatText } from './types';

const LOADERS = import.meta.glob<{ TEXT: Record<string, CatText> }>('./*.text.ts');
const cache: Record<string, CatText> = Object.create(null);
const loaded = new Set<string>();
/** yuklab bo‘lmagan guruhlar (internet yo‘q va keshda ham yo‘q) — «Yuklanmoqda…» abadiy qolmasin */
const failed = new Set<string>();
const pending = new Map<string, Promise<void>>();
const listeners = new Set<() => void>();
let version = 0;

/** yuklangan matn (yo‘q bo‘lsa — hali yuklanmagan) */
export const catText = (id: string): CatText | undefined => cache[id];
export const isLibLoaded = (lib: string) => loaded.has(lib);
export const isLibFailed = (lib: string) => failed.has(lib);

/** guruh matnlarini yuklash (bir marta); internetsiz ham ishlaydi — fayllar xizmat ishchisi keshida */
export function loadLib(lib: string): Promise<void> {
  if (loaded.has(lib)) return Promise.resolve();
  const p0 = pending.get(lib);
  if (p0) return p0;
  const load = LOADERS[`./${lib}.text.ts`];
  if (!load) return Promise.resolve();
  // qayta urinish: avvalgi xato belgisi olib tashlanadi
  if (failed.delete(lib)) bump();
  const p = load()
    .then((m) => {
      Object.assign(cache, m.TEXT);
      loaded.add(lib);
      bump();
    })
    .catch(() => {
      failed.add(lib);
      bump();
    })
    .finally(() => pending.delete(lib));
  pending.set(lib, p);
  return p;
}

function bump() {
  version++;
  listeners.forEach((f) => f());
}

export function subscribe(f: () => void) {
  listeners.add(f);
  return () => {
    listeners.delete(f);
  };
}
export const getVersion = () => version;
