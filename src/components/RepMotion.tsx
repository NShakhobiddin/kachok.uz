// RepDB mashq videosi (src/data/repdb.ts): mashq sahifasining tepasida katta, mashg‘ulot ekranida kichik — ovozsiz, aylanib turadi.
// Video ochilmasa (internetsiz va keshda yo‘q, fayl hali joylanmagan) — o‘sha joyda hozirgi rasm ko‘rsatiladi.
// «Harakatni kamaytirish» yoki «trafikni tejash» yoqilgan bo‘lsa — o‘zi o‘ynamaydi: birinchi kadr turadi.
import { useEffect, useRef, useState, type RefObject } from 'react';
import { repdbMotion, type RepMotion } from '../data/repdb';
import { usePrefersReducedMotion } from '../lib/hooks';
import { useStore } from '../store/useStore';
import { warmCache } from './ExerciseMotion';

const failed = new Set<string>();

function saveData(): boolean {
  try {
    return !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  } catch {
    return false;
  }
}

/** mashq videosi (bo‘lsa va avval ochilmay qolmagan bo‘lsa) va «ochilmadi» belgisi — keyin shu sessiyada o‘sha fayl qayta so‘ralmaydi */
export function useRepMotion(id: string | undefined): [RepMotion | null, () => void] {
  const sex = useStore((s) => s.profile?.sex);
  const [, bump] = useState(0);
  const m = id ? repdbMotion(id, sex) : null;
  const fail = () => {
    if (!m || failed.has(m.mp4)) return;
    failed.add(m.mp4);
    bump((n) => n + 1);
  };
  return [m && !failed.has(m.mp4) ? m : null, fail];
}

/** fayl ochilmasa — onFail. React element sahifaga qo‘shilmasdan oldin kelgan «error»ni o‘tkazib yuboradi
 *  (sahifa bo‘lib-bo‘lib chiziladi, yuklash esa element yaratilishi bilan boshlanadi), shuning uchun o‘rnatilgach holat ham tekshiriladi */
function useLoadFail(ref: RefObject<HTMLVideoElement | HTMLImageElement | null>, src: string, onFail: () => void) {
  const cb = useRef(onFail);
  cb.current = onFail;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fail = () => cb.current();
    const broken = el instanceof HTMLVideoElement ? !!el.error : el.complete && el.naturalWidth === 0;
    if (broken) {
      fail();
      return;
    }
    el.addEventListener('error', fail);
    return () => el.removeEventListener('error', fail);
  }, [ref, src]);
}

/** mashq sahifasining tepasi: video, ustida «Sekin» va «To‘xtatish» (GYMbos 08 dagi kabi) */
export function RepHero({ motion, label, onFail }: { motion: RepMotion; label: string; onFail: () => void }) {
  const reduced = usePrefersReducedMotion();
  const auto = !reduced && !saveData();
  const [playing, setPlaying] = useState(auto);
  const [slow, setSlow] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);
  useLoadFail(ref, motion.mp4, onFail);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.playbackRate = slow ? 0.5 : 1;
    if (playing) v.play().catch(() => setPlaying(false));
    else v.pause();
  }, [playing, slow, motion.mp4]);
  return (
    <>
      <video
        ref={ref}
        className="mx-media mx-rep"
        src={motion.mp4}
        poster={motion.poster}
        muted
        loop
        playsInline
        autoPlay={auto}
        preload={auto ? 'auto' : 'metadata'}
        aria-label={label}
        onPlaying={(e) => warmCache(e.currentTarget.currentSrc)}
      />
      <div className="mx-ctl">
        <button onClick={() => setSlow((s) => !s)} aria-pressed={slow}>
          {slow ? 'Oddiy tezlik' : 'Sekin'}
        </button>
        <button onClick={() => setPlaying((p) => !p)}>{playing ? 'To‘xtatish' : 'Ko‘rsatish'}</button>
      </div>
    </>
  );
}

/** kichik ko‘rinish (mashg‘ulot ekrani): video aylanadi; harakat kamaytirilgan bo‘lsa — birinchi kadr rasmi */
export function RepThumb({ motion, onFail }: { motion: RepMotion; onFail: () => void }) {
  const reduced = usePrefersReducedMotion();
  const still = reduced || saveData();
  const ref = useRef<HTMLVideoElement & HTMLImageElement>(null);
  useLoadFail(ref, still ? motion.poster : motion.mp4, onFail);
  if (still) return <img ref={ref} className="rep-thumb" src={motion.poster} alt="" decoding="async" />;
  return (
    <video
      ref={ref}
      className="rep-thumb"
      src={motion.mp4}
      poster={motion.poster}
      muted
      loop
      playsInline
      autoPlay
      preload="auto"
      aria-hidden="true"
      onPlaying={(e) => warmCache(e.currentTarget.currentSrc)}
    />
  );
}
