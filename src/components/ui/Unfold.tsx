// Joyida ochiladigan ro'yxat: balandlik yoyiladi, qatorlar birin-ketin tushadi, pastdagi hamma narsa birga suriladi.
// Yopilganda animatsiya tugagach olib tashlanadi. Tez-tez bosilsa, yarim yo'ldan qaytadi. Uslub — styles/transitions.css
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { still } from '../../lib/pageMotion';

/** `gap` — ota ustundagi oraliq (px): ochilish boshida va yopilish oxirida shuncha sakrab ketmasin */
export function Unfold({ open, id, list, gap, className = '', children }: { open: boolean; id?: string; list?: boolean; gap?: number; className?: string; children: ReactNode }) {
  const [was, setWas] = useState(open);
  const [move, setMove] = useState(false);
  if (was !== open) {
    setWas(open);
    setMove(!still());
  }
  useEffect(() => {
    if (!move) return;
    const t = setTimeout(() => setMove(false), open ? 760 : 320);
    return () => clearTimeout(t);
  }, [move, open]);
  if (!open && !move) return null;
  const Box = list ? 'ul' : 'div';
  return (
    <div className={`unf${move ? ' mv' : ''}${open ? '' : ' out'}`} aria-hidden={open ? undefined : true} style={gap ? ({ '--g': `${gap}px` } as CSSProperties) : undefined}>
      <Box id={id} className={className}>
        {children}
      </Box>
    </div>
  );
}
