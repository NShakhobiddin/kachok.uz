// Katalog matnlari uchun React hooklari. Data: RepDB (repdb.co)
import { useEffect, useMemo, useSyncExternalStore } from 'react';
import type { Exercise } from '../../types';
import { catText, getVersion, isLibLoaded, loadLib, subscribe } from './store';

/** katalog mashqiga yuklangan matnlarni qo‘shadi (asosiy mashq o‘zgarishsiz qaytadi) */
export function withText(ex: Exercise): Exercise {
  if (!ex.lib) return ex;
  const t = catText(ex.id);
  if (!t) return ex;
  const { safety: _s, ...rest } = t;
  return { ...ex, ...rest };
}

/** berilgan guruhlar matnini yuklaydi; yuklanganda komponent qayta chiziladi */
export function useCatTexts(libs: (string | undefined)[]): number {
  const v = useSyncExternalStore(subscribe, getVersion, getVersion);
  const key = [...new Set(libs.filter(Boolean))].sort().join(',');
  useEffect(() => {
    if (key) key.split(',').forEach((l) => void loadLib(l));
  }, [key]);
  return v;
}

/** to‘liq mashq (matnlari bilan) va «matn hali yuklanmoqda» belgisi */
export function useFullExercise(ex: Exercise | undefined): [Exercise | undefined, boolean] {
  const v = useCatTexts([ex?.lib]);
  const full = useMemo(() => (ex ? withText(ex) : undefined), [ex, v]);
  const loading = !!ex?.lib && !isLibLoaded(ex.lib);
  return [full, loading];
}
