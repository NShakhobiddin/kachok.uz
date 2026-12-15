import { Icon } from './Icon';

/** Orqaga yoki Yopish — butun ilovada bitta ko‘rinish: 44 px doira (.nav-btn). To‘liq ekranli oqimda X o‘ngda turadi. */
export function BackButton({ onClick, close = false, label, className = '' }: { onClick: () => void; close?: boolean; label?: string; className?: string }) {
  return (
    <button type="button" className={`nav-btn ${className}`.trim()} onClick={onClick} aria-label={label ?? (close ? 'Yopish' : 'Orqaga')}>
      <Icon name={close ? 'x' : 'left'} size={20} />
    </button>
  );
}
