// Maxsus holatlar (dizayn paketi, ekranlar/15-holatlar.png): internet yo'q, yuklanish, saqlanmadi.
// Bo'sh holat — EmptyBody.tsx (tana xaritasi og'ir, asosiy paketga kirmasin);
// uzoq tanaffus kartasi — Bugun sahifasida (Home.tsx), chunki u bugungi rejadan mashq oladi.
import { useEffect, useState, type CSSProperties } from 'react';
import { Icon } from './ui/Icon';
import { cloudSignedIn, syncNow } from '../api/sync';
import { useStore } from '../store/useStore';

/** navigator.onLine + online/offline hodisalari */
export function useOnline() {
  const [on, setOn] = useState(() => typeof navigator === 'undefined' || navigator.onLine !== false);
  useEffect(() => {
    const up = () => setOn(true);
    const down = () => setOn(false);
    window.addEventListener('online', up);
    window.addEventListener('offline', down);
    return () => {
      window.removeEventListener('online', up);
      window.removeEventListener('offline', down);
    };
  }, []);
  return on;
}

/** Internet yo'q: sariq chegarali banner (text — ikkinchi qator) */
export function OfflineBanner({ className = '', text = 'Mashq qilavering, hammasi telefonda saqlanadi.' }: { className?: string; text?: string }) {
  if (useOnline()) return null;
  return (
    <div className={`st-off ${className}`} role="status">
      <Icon name="wifiOff" size={24} />
      <span className="st-off-t">
        <b>Internet yo‘q</b>
        <span>{text}</span>
      </span>
    </div>
  );
}

/** mashq videosi yoki rasmi ochilmadi (internet yo‘q, telefonda saqlanmagan): o‘rnida «Internet kerak». small — faqat belgi (kichik rasm) */
export function NetNeeded({ small = false }: { small?: boolean }) {
  return (
    <div className={`net-need${small ? ' sm' : ''}`} role="img" aria-label="Internet kerak: video internet bilan ochiladi">
      <Icon name="wifiOff" size={small ? 20 : 30} />
      {!small && <b>Internet kerak</b>}
    </div>
  );
}

/** Bulutga saqlanmadi (internet bor, lekin sinxron xato berdi): setlar telefonda, qayta urinish */
export function SaveFailed({ className = '' }: { className?: string }) {
  const online = useOnline();
  const status = useStore((s) => s.sync.status);
  const signed = useStore((s) => cloudSignedIn(s));
  // qayta urinish bosilgan bo'lsa, javob kelguncha karta joyida qoladi
  const [tried, setTried] = useState(false);
  useEffect(() => {
    if (status === 'idle') setTried(false);
  }, [status]);
  if (!online || !signed || !(status === 'error' || (status === 'syncing' && tried))) return null;
  return (
    <section className={`st-card ${className}`} role="alert">
      <h3 className="st-title">Saqlanmadi</h3>
      <p className="st-text">Setlar telefonda turibdi, yo‘qolmaydi.</p>
      <button
        className="btn btn-secondary btn-block"
        disabled={status === 'syncing'}
        onClick={() => {
          setTried(true);
          void syncNow();
        }}
      >
        {status === 'syncing' ? 'Urinib ko‘rilmoqda…' : 'Hozir urinib ko‘rish'}
      </button>
    </section>
  );
}

/** Internet yo'q yoki saqlanmadi — qaysi biri bo'lsa */
export function NetState({ className }: { className?: string }) {
  return (
    <>
      <OfflineBanner className={className} />
      <SaveFailed className={className} />
    </>
  );
}

/** Yuklanish: kulrang bloklar (pulsatsiya; prefers-reduced-motion — to'xtaydi) */
export function Skeleton({ w = '100%', h = 16, r = 12, style }: { w?: number | string; h?: number; r?: number; style?: CSSProperties }) {
  return <span className="sk" aria-hidden="true" style={{ width: w, height: h, borderRadius: r, ...style }} />;
}

/** Ro'yxat qatori: kvadrat rasm va ikki chiziq */
export function SkeletonRows({ n = 3, label = 'Yuklanmoqda' }: { n?: number; label?: string }) {
  return (
    <div className="stack gap-8" role="status" aria-label={label}>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="st-card st-skrow">
          <Skeleton w={48} h={48} />
          <span className="st-sklines">
            <Skeleton w="72%" />
            <Skeleton w="48%" h={12} />
          </span>
        </div>
      ))}
    </div>
  );
}

/** Butun sahifa yuklanayotganda: sarlavha va bir nechta karta */
export function PageSkeleton({ label = 'Yuklanmoqda', note }: { label?: string; note?: string }) {
  return (
    <div className="page" role="status" aria-label={label}>
      <div className="stack gap-12" aria-hidden="true">
        <Skeleton w="55%" h={40} />
        {note && <p className="st-text">{note}</p>}
        <Skeleton h={160} r={24} />
        {[0, 1, 2].map((i) => (
          <div key={i} className="st-card st-skrow">
            <Skeleton w={48} h={48} />
            <span className="st-sklines">
              <Skeleton w="72%" />
              <Skeleton w="48%" h={12} />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
