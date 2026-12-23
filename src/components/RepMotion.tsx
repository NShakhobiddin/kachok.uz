// RepDB mashq videosi (src/data/repdb.ts): mashq sahifasining tepasida katta, mashg‘ulot ekranida kichik — ovozsiz, aylanib turadi.
// Video ochilmasa (internet yo‘q va keshda yo‘q) — o‘sha joyda «Internet kerak» (States.tsx, NetNeeded); internet qaytsa, o‘zi qayta yuklanadi.
// «Harakatni kamaytirish» yoki «trafikni tejash» yoqilgan bo‘lsa — o‘zi o‘ynamaydi: birinchi kadr turadi.
import { useEffect, useRef, useState, type RefObject } from 'react';
import { repdbMotion, type RepMotion } from '../data/repdb';
import { usePrefersReducedMotion } from '../lib/hooks';
import { useStore } from '../store/useStore';
import { warmCache } from './ExerciseMotion';
import { useOnline } from './States';

function saveData(): boolean {
  try {
    return !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  } catch {
    return false;
  }
}

/** mashq videosi, «ochilmadi» belgisi va «internet kerak» holati (video bor, lekin ochilmadi) — internet qaytganda yana urinadi */
export function useRepMotion(id: string | undefined): [RepMotion | null, () => void, boolean] {
  const sex = useStore((s) => s.profile?.sex);
  const online = useOnline();
  const [bad, setBad] = useState<string | null>(null);
  useEffect(() => {
    if (online) setBad(null);
  }, [online]);
  const m = id ? repdbMotion(id, sex) : null;
  const src = m && (m.mp4 ?? m.poster);
  const off = !!src && bad === src;
  const fail = () => setBad(src);
  return [off ? null : m, fail, off];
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

/** mashq sahifasining tepasi: video, ustida «Sekin» va «To‘xtatish» (GYMbos 08 dagi kabi); qotib turiladigan pozada — rasm, tugmasiz */
export function RepHero({ motion, name, onFail }: { motion: RepMotion; name: string; onFail: () => void }) {
  if (motion.mp4) return <HeroVideo motion={motion} label={`${name}: harakat`} onFail={onFail} />;
  return <HeroStill motion={motion} name={name} onFail={onFail} />;
}

function HeroStill({ motion, name, onFail }: { motion: RepMotion; name: string; onFail: () => void }) {
  const ref = useRef<HTMLImageElement>(null);
  useLoadFail(ref, motion.poster, onFail);
  return <img ref={ref} className="mx-media mx-rep" src={motion.poster} alt={name} crossOrigin="anonymous" decoding="async" />;
}

function HeroVideo({ motion, label, onFail }: { motion: RepMotion; label: string; onFail: () => void }) {
  const reduced = usePrefersReducedMotion();
  const auto = !reduced && !saveData();
  const [playing, setPlaying] = useState(auto);
  const [slow, setSlow] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);
  useLoadFail(ref, motion.mp4 ?? '', onFail);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.playbackRate = slow ? 0.5 : 1;
    if (playing) v.play().catch(() => setPlaying(false));
    else v.pause();
  }, [playing, slow, motion.mp4]);
  return (
    <>
      {/* video ostida — ro‘yxatdagi kichik rasmning o‘zi (keshda tayyor): sahifa ochilayotganda video yuklanguncha joyi bo‘sh turmaydi */}
      <img className="mx-media mx-rep" src={motion.poster} alt="" crossOrigin="anonymous" decoding="sync" />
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

/** kichik ko‘rinish (mashg‘ulot ekrani): video aylanadi; harakat kamaytirilgan yoki poza qotib turiladigan bo‘lsa — rasm */
export function RepThumb({ motion, onFail }: { motion: RepMotion; onFail: () => void }) {
  const reduced = usePrefersReducedMotion();
  const video = reduced || saveData() ? undefined : motion.mp4;
  const ref = useRef<HTMLVideoElement & HTMLImageElement>(null);
  useLoadFail(ref, video ?? motion.poster, onFail);
  if (!video) return <img ref={ref} className="rep-thumb" src={motion.poster} alt="" crossOrigin="anonymous" decoding="async" />;
  return (
    <video
      ref={ref}
      className="rep-thumb"
      src={video}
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
