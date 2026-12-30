// Ovqat rasmi. Ochilmasa (internet yo'q, telefonda saqlanmagan) — «singan rasm» belgisi o'rniga `fallback` (taom belgisi)
// chiqadi; internet qaytsa, rasm o'zi qayta yuklanadi (ExerciseThumb bilan bir xil qoida).
import { useEffect, useState, type ReactNode } from 'react';
import { useOnline } from './States';

/** Rasm manzili va xato ushlagichi: ochilmagan rasm o'rniga undefined qaytadi */
export function useFoodSrc(src: string | null | undefined): [string | undefined, () => void] {
  const [bad, setBad] = useState<string | null>(null);
  const online = useOnline();
  useEffect(() => {
    if (online) setBad(null);
  }, [online]);
  return [src && src !== bad ? src : undefined, () => src && setBad(src)];
}

/** wrap — rasm atrofidagi doira yoki kvadrat (faqat rasm bor payt), masalan «lesson-ico food-photo» */
export function FoodImg({ src: url, className, wrap, fallback }: { src: string | null | undefined; className?: string; wrap?: string; fallback: ReactNode }) {
  const [src, onError] = useFoodSrc(url);
  if (!src) return fallback;
  const img = <img className={className} src={src} alt="" loading="lazy" decoding="async" crossOrigin="anonymous" onError={onError} />;
  return wrap ? (
    <span className={wrap} aria-hidden="true">
      {img}
    </span>
  ) : (
    img
  );
}
