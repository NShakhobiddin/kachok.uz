// Oyna paneli: chiqish/yopilish animatsiyasi va pastga tortib yopish (framer-motion). Sheet.tsx uni kerak bo'lganda yuklaydi.
import { AnimatePresence, motion, useDragControls, useIsPresent } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { Icon } from './Icon';

/** Yopilish animatsiyasi davomida oyna bosilmaydi — ikki marta bosilganda ovqat/mashq ikki marta qo'shilmasin */
function PresenceGuard({ children }: { children: React.ReactNode }) {
  const present = useIsPresent();
  return <div style={{ display: 'contents', pointerEvents: present ? undefined : 'none' }}>{children}</div>;
}

export default function SheetPanel({ open, onClose, children, label }: { open: boolean; onClose: () => void; children: React.ReactNode; label?: string }) {
  // pastga tortib yopish faqat tutqichdan: butun oynada drag bo'lsa framer `touch-action: pan-x` qo'yadi
  // va oynaning o'zini barmoq bilan aylantirib bo'lmay qoladi (pastdagi "Saqlash" tugmalariga yetib bo'lmaydi)
  const drag = useDragControls();
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    // ekran o'quvchi va klaviatura uchun: fokus oynaga, yopilganda — avvalgi joyiga
    const before = document.activeElement as HTMLElement | null;
    const t = setTimeout(() => {
      // oyna ichidagi maydon o'zi fokus olgan bo'lsa (autoFocus) — tegmaymiz
      if (panel.current && !panel.current.contains(document.activeElement)) panel.current.focus({ preventScroll: true });
    }, 50);
    return () => {
      clearTimeout(t);
      // fokus avvalgi joyiga — faqat u hech qayerda bo'lmasa (yangi ochilgan maydon, masalan eslatma, fokusni yo'qotmasin)
      const ae = document.activeElement;
      if (!ae || ae === document.body || panel.current?.contains(ae)) before?.focus?.({ preventScroll: true });
    };
  }, [open]);
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="sheet-backdrop" aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            ref={panel}
            tabIndex={-1}
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-label={label}
            initial={{ y: '100%', x: '-50%' }}
            animate={{ y: 0, x: '-50%' }}
            exit={{ y: '100%', x: '-50%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 340 }}
            drag="y"
            dragControls={drag}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 120 || info.velocity.y > 600) onClose();
            }}
          >
            <PresenceGuard>
              <div className="sheet-grip" aria-hidden="true" onPointerDown={(e) => drag.start(e)} />
              {/* joy egallamaydi: nol balandlikdagi «yopishqoq» qatlam ichida — oyna aylantirilganda ham tepada */}
              <div className="sheet-close-wrap">
                <button type="button" className="sheet-close" onClick={onClose} aria-label="Yopish">
                  <Icon name="x" size={18} />
                </button>
              </div>
              {children}
            </PresenceGuard>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
