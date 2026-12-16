import { FOOD_ICON, type FoodIconName } from '../../data/foodIcons';

/** Ovqat belgisi (rasm bo‘lmaganda): chiziqli, matn rangida — idish fonini o‘rab turgan konteyner beradi.
 *  Chiziq Icon bilan bir xil: 24 px gacha 1,5 px, kattasida to‘r bo‘yicha 1,5 birlik. */
export function FoodIcon({ name, size = 24, className }: { name: FoodIconName; size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={{ flex: 'none' }}
      aria-hidden="true"
    >
      <path d={FOOD_ICON[name] ?? FOOD_ICON.pot} vectorEffect={size <= 24 ? 'non-scaling-stroke' : undefined} />
    </svg>
  );
}
