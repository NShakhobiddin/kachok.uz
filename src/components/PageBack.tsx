// Ichki sahifalarda «Orqaga»: ilova ichidagi oldingi sahifaga (to'g'ridan-to'g'ri ochilgan bo'lsa — fallback sahifaga).
// Asosiy 4 bo'limda (Bugun, Mashqlar, Ovqat, Natija) ishlatilmaydi — u yerda pastki panel bor.
import { useBack } from '../lib/useBack';
import { BackButton } from './ui/BackButton';

export function PageBack({ fallback = '/' }: { fallback?: string }) {
  const back = useBack(fallback);
  return (
    <div className="back-bar">
      <BackButton onClick={back} />
    </div>
  );
}
