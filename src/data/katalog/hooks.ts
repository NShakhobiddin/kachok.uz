// Katalog matnlari uchun React hooklari. Data: RepDB (repdb.co)
import { useEffect, useMemo, useSyncExternalStore } from 'react';
import type { Exercise } from '../../types';
import { catText, getVersion, isLibFailed, isLibLoaded, loadLib, subscribe } from './store';

/** katalog mashqiga yuklangan matnlarni qo‘shadi (asosiy mashq o‘zgarishsiz qaytadi); o‘z qadamlari yozilgan nusxada (sekin isinish) — o‘shalari qoladi */
export function withText(ex: Exercise): Exercise {
  if (!ex.lib) return ex;
  const t = catText(ex.id);
  if (!t) return ex;
  const { safety: _s, ...rest } = t;
  return { ...ex, ...rest, ...(ex.steps.length ? { steps: ex.steps } : {}) };
}

/** berilgan guruhlar matnini yuklaydi; yuklanganda komponent qayta chiziladi */
export function useCatTexts(libs: (string | undefined)[]): number {
  const v = useSyncExternalStore(subscribe, getVersion, getVersion);
  const key = [...new Set(libs.filter(Boolean))].sort().join(',');
  useEffect(() => {
    if (!key) return;
    const load = () => key.split(',').forEach((l) => void loadLib(l));
    load();
    // internet qaytganda yuklanmagan guruhlar qayta so'raladi
    window.addEventListener('online', load);
    return () => window.removeEventListener('online', load);
  }, [key]);
  return v;
}

/** to‘liq mashq (matnlari bilan), «matn hali yuklanmoqda» va «yuklab bo‘lmadi» belgilari */
export function useFullExercise(ex: Exercise | undefined): [Exercise | undefined, boolean, boolean] {
  const v = useCatTexts([ex?.lib]);
  const full = useMemo(() => (ex ? withText(ex) : undefined), [ex, v]);
  const loading = !!ex?.lib && !isLibLoaded(ex.lib);
  return [full, loading, loading && isLibFailed(ex!.lib!)];
}
