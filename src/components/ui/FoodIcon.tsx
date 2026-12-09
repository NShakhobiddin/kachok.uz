import { FOOD_ICON, type FoodIconName } from '../../data/foodIcons';

/** Ovqat belgisi (rasm bo‘lmaganda): chiziqli, matn rangida — idish fonini o‘rab turgan konteyner beradi. */
export function FoodIcon({ name, size = 24, className }: { name: FoodIconName; size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={size >= 40 ? 1.6 : 2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d={FOOD_ICON[name] ?? FOOD_ICON.pot} />
    </svg>
  );
}
