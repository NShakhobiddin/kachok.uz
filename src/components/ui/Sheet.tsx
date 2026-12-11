import { AnimatePresence, motion, useDragControls, useIsPresent } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './Icon';

/**
 * Ochiq oynalar ro'yxati: Telegram'ning "Orqaga" tugmasi (Android'da apparat tugmasi ham) avval eng ustidagi oynani yopadi —
 * aks holda Mini App yopilib yoki boshqa sahifaga o'tib ketardi (lib/telegram.ts useTelegramBridge).
 */
const stack: { close: () => void }[] = [];
/**
 * Yopilgan oynaning tarixdagi belgisini olib tashlash bir lahzaga kechiktiriladi: shu orada boshqa oyna ochilsa
 * (masalan, «⋯» menyusidan «Almashtirish»), u yangi belgi qo'shmaydi — o'sha joyni egallaydi. Aks holda kechikkan
 * history.back() yangi oynani darhol yopib qo'yardi.
 */
let pendingBack: { timer: ReturnType<typeof setTimeout>; token: string } | null = null;
const subs = new Set<() => void>();
/**
 * Sahifa aylanishini qulflash — hisoblagich bilan: ikki oyna birga yopilsa (masalan, ichki oynadagi havola boshqa sahifaga olib ketsa)
 * har biri «avvalgi» qiymatni qaytarishi tartibga bog'liq bo'lib, qulf abadiy qolib ketardi.
 */
let scrollLocks = 0;
const lockScroll = () => {
  if (scrollLocks++ === 0) document.body.style.overflow = 'hidden';
};
const unlockScroll = () => {
  scrollLocks = Math.max(0, scrollLocks - 1);
  if (scrollLocks === 0) document.body.style.overflow = '';
};
const emit = () => subs.forEach((f) => f());
export const sheetStack = {
  size: () => stack.length,
  closeTop: () => stack[stack.length - 1]?.close(),
  subscribe: (f: () => void) => {
    subs.add(f);
    return () => void subs.delete(f);
  },
};

/**
 * Oyna yopilgach boshqa sahifaga o‘tish kerak bo‘lsa — shu orqali: yopilgan oyna tarixdagi belgisini history.back() bilan
 * olib tashlaydi (asinxron). Undan oldin nav() qilinsa, kechikkan «orqaga» yangi sahifadan qaytarib yuboradi.
 * Belgi hali turgan bo‘lsa — popstate kutiladi (ko‘pi bilan 600 ms), bo‘lmasa darhol.
 */
export function afterSheetClosed(fn: () => void) {
  if (typeof window === 'undefined' || !window.history.state?.sheet) {
    fn();
    return;
  }
  let done = false;
  const run = () => {
    if (done) return;
    done = true;
    window.removeEventListener('popstate', run);
    fn();
  };
  window.addEventListener('popstate', run);
  setTimeout(run, 600);
}

/**
 * Ochiq oyna ichidagi havola (Link yoki nav()) yangi sahifaga o'tsa, oynaning tarixdagi belgisi yangi sahifa ostida
 * «o'lik» yozuv bo'lib qolardi: o'sha sahifadan «Orqaga» bosilganda ekranda hech narsa o'zgarmasdi. Shuning uchun
 * joriy yozuv oyna belgisi bo'lsa, yangi sahifa uning o'rnini egallaydi (tarix chuqurligi o'zgarmaydi — router hisobi to'g'ri qoladi).
 */
if (typeof window !== 'undefined' && !(window.history as History & { __sheetPatched?: boolean }).__sheetPatched) {
  const h = window.history as History & { __sheetPatched?: boolean };
  const push = h.pushState.bind(h);
  h.pushState = (data: unknown, unused: string, url?: string | URL | null) => {
    const next = data as { sheet?: string } | null;
    if (h.state?.sheet && !next?.sheet) return h.replaceState(data, unused, url);
    return push(data, unused, url);
  };
  h.__sheetPatched = true;
}

/**
 * Ochiq oyna (pastki oyna yoki to'liq ekran): Telegram/telefon «Orqaga»si va Escape avval shuni yopadi, sahifa aylanishi qulflanadi.
 * Ochilganda tarixga belgi qo'yiladi (manzil o'zgarmaydi), yopilganda olib tashlanadi.
 */
export function useBackClose(open: boolean, onClose: () => void) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    const entry = { close: () => closeRef.current() };
    stack.push(entry);
    emit();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && stack[stack.length - 1] === entry && entry.close();
    window.addEventListener('keydown', onKey);
    lockScroll();
    // brauzer/telefon "orqaga"si avval oynani yopsin: ochilganda tarixga belgi qo'yiladi (manzil o'zgarmaydi)
    const token = Math.random().toString(36).slice(2);
    let popped = false;
    try {
      if (pendingBack && window.history.state?.sheet === pendingBack.token) {
        // oldingi oyna hozirgina yopildi — uning tarixdagi joyini shu oyna oladi
        clearTimeout(pendingBack.timer);
        pendingBack = null;
        window.history.replaceState({ ...window.history.state, sheet: token }, '');
      } else window.history.pushState({ ...window.history.state, sheet: token }, '');
    } catch {
      /* tarix mavjud emas */
    }
    const onPop = () => {
      if (window.history.state?.sheet !== token) {
        popped = true;
        closeRef.current();
      }
    };
    window.addEventListener('popstate', onPop);
    return () => {
      window.removeEventListener('popstate', onPop);
      // tugma, fon yoki tortish bilan yopilgan — tarixdagi belgini olib tashlaymiz (boshqa sahifaga o'tilgan bo'lsa — tegmaymiz);
      // bir lahza kutiladi: shu orada boshqa oyna ochilsa, belgini u egallaydi (yuqoriga qarang)
      if (!popped && window.history.state?.sheet === token) {
        if (pendingBack) clearTimeout(pendingBack.timer);
        pendingBack = {
          token,
          timer: setTimeout(() => {
            pendingBack = null;
            if (window.history.state?.sheet === token) window.history.back();
          }, 0),
        };
      }
      const i = stack.indexOf(entry);
      if (i >= 0) stack.splice(i, 1);
      emit();
      window.removeEventListener('keydown', onKey);
      unlockScroll();
    };
  }, [open]);
}

/** Yopilish animatsiyasi davomida oyna bosilmaydi — ikki marta bosilganda ovqat/mashq ikki marta qo'shilmasin */
function PresenceGuard({ children }: { children: React.ReactNode }) {
  const present = useIsPresent();
  return <div style={{ display: 'contents', pointerEvents: present ? undefined : 'none' }}>{children}</div>;
}

export function Sheet({ open, onClose, children, label }: { open: boolean; onClose: () => void; children: React.ReactNode; label?: string }) {
  // pastga tortib yopish faqat tutqichdan: butun oynada drag bo'lsa framer `touch-action: pan-x` qo'yadi
  // va oynaning o'zini barmoq bilan aylantirib bo'lmay qoladi (pastdagi "Saqlash" tugmalariga yetib bo'lmaydi)
  const drag = useDragControls();
  const panel = useRef<HTMLDivElement>(null);
  useBackClose(open, onClose);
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
  // body ga portal: sahifa animatsiyasi (opacity) yaratadigan qatlam kontekstida pastki menyu ostida qolmasin
  return createPortal(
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
    </AnimatePresence>,
    document.body,
  );
}
