// Mashq harakati: ikki kadr (boshlanish va harakatning ikkinchi cheti) navbatma-navbat, silliq almashadi.
// Kadrlar — bitta kamera va bitta odam bilan yaratilgan rasmlar; vaqt — mashq tempidan (tushirish sekinroq, ko'tarish tezroq).
// 3D videosi bor mashqda — video aylanadi (ochilmasa, masalan internetsiz — o‘sha ikki kadr).
import { useEffect, useMemo, useRef, useState } from 'react';
import { VIDEO_STYLES, videoSrc, type Illustration, type VideoStyle } from '../data/illustrations';
import { usePrefersReducedMotion } from '../lib/hooks';
import type { Exercise, Phase } from '../types';
import { Icon } from './ui/Icon';

interface Frame {
  src: string;
  phase: string;
}

/** boshlanish kadri birinchi: "Boshlang‘ich holat" bo'lsa — u; aks holda mashq qaysi fazadan boshlanishiga qarab (o'tirish — yuqoridan, tortish — pastdan) */
export function motionFrames(ex: Exercise, ill: Illustration): Frame[] {
  // masshtabi ikkinchi kadrga moslangan nusxa bo'lsa — harakatda o'shani (odam "o'sib" ketmasin)
  const main = { src: ill.pair?.mainSrc ?? ill.src, phase: ill.phase };
  if (!ill.pair) return [main];
  const pair = ill.pair;
  const START = 'Boshlang‘ich holat';
  if (main.phase === START) return [main, pair];
  if (pair.phase === START) return [pair, main];
  const first = (ex.anim?.frames ?? []).find((f) => f.phase === 'down' || f.phase === 'up')?.phase;
  const isBottom = (f: Frame) => f.phase === 'Pastki nuqta';
  // avval tushiriladigan mashqda (o'tirish, jim) boshlanish — yuqori holat; avval ko'tariladiganda (tortish, bukish) — pastki
  const startIsBottom = first === 'up';
  return isBottom(main) === startIsBottom ? [main, pair] : [pair, main];
}

/** mashq tempidan: birinchi va ikkinchi harakat davomiyligi (ms) va qaysi biri kuch fazasi */
function tempo(ex: Exercise) {
  const segs: { phase: Phase; dur: number }[] = [];
  for (const f of (ex.anim?.frames ?? [])) {
    const last = segs[segs.length - 1];
    if (last && last.phase === f.phase) last.dur += f.dur;
    else segs.push({ phase: f.phase, dur: f.dur });
  }
  const moves = segs.filter((s) => s.phase === 'up' || s.phase === 'down');
  const clamp = (v: number) => Math.min(2200, Math.max(700, v));
  return {
    go: { phase: moves[0]?.phase ?? 'down', ms: clamp(moves[0]?.dur ?? 1200) },
    back: { phase: moves[1]?.phase ?? 'up', ms: clamp(moves[1]?.dur ?? 900) },
  };
}

const CUE: Record<'up' | 'down', string> = {
  up: 'Kuch bilan · nafas chiqaring',
  down: 'Nazorat bilan · nafas oling',
};

const STYLE_KEY = 'gymbos.videoStyle';
function savedStyle(): VideoStyle {
  try {
    const v = localStorage.getItem(STYLE_KEY);
    if (VIDEO_STYLES.some(([k]) => k === v)) return v as VideoStyle;
  } catch {
    /* saqlash yopiq — standart uslub */
  }
  return 'kulrang';
}

/** video to‘liq faylini keshga qo‘yish (bir marta, o‘ynay boshlagandan keyin): keyingi ochilishda darhol va internetsiz */
export function warmCache(url: string) {
  if (!url || !('caches' in window)) return;
  window.setTimeout(() => {
    caches
      .open('kachok-videos')
      .then((c) => c.match(url).then((hit) => (hit ? undefined : c.add(url))))
      .catch(() => undefined);
  }, 1500);
}

function VideoMotion({ ex, ill, name, compact, onFail }: { ex: Exercise; ill: Illustration; name: string; compact: boolean; onFail: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduced = usePrefersReducedMotion();
  const [style, setStyle] = useState<VideoStyle>(savedStyle);
  const [playing, setPlaying] = useState(!reduced);
  const [slow, setSlow] = useState(false);
  const src = videoSrc(name, style);
  useEffect(() => {
    if (ref.current) ref.current.playbackRate = slow ? 0.5 : 1;
  }, [slow, style]);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (playing) v.play().catch(() => setPlaying(false));
    else v.pause();
  }, [playing, style]);
  const choose = (k: VideoStyle) => {
    setStyle(k);
    try {
      localStorage.setItem(STYLE_KEY, k);
    } catch {
      /* saqlanmasa ham ishlayveradi */
    }
  };
  return (
    <div className={`motion ${compact ? 'compact' : ''}`}>
      <figure className={`illu motion-stage motion-video${style === 'oq' ? ' light' : ''}`} aria-label={`${ex.name}: 3D harakat`}>
        <video
          key={style}
          ref={ref}
          poster={src.poster}
          muted
          loop
          playsInline
          autoPlay={!reduced}
          preload="auto"
          aria-label={ill.alt}
          onPlaying={(e) => warmCache(e.currentTarget.currentSrc)}
        >
          <source src={src.mp4} type="video/mp4" />
          <source src={src.webm} type="video/webm" onError={onFail} />
        </video>
        <figcaption className="illu-phase">3D harakat</figcaption>
      </figure>
      <div className="motion-bar">
        <div className="segmented motion-seg" role="radiogroup" aria-label="Video rangi">
          {VIDEO_STYLES.map(([k, t]) => (
            <button key={k} role="radio" aria-checked={style === k} className={style === k ? 'on' : ''} onClick={() => choose(k)}>
              {t}
            </button>
          ))}
        </div>
        {!compact && (
          <button className="chip sm" onClick={() => setSlow((s) => !s)} aria-label="Tezlik" aria-pressed={slow}>
            {slow ? '0.5×' : '1×'}
          </button>
        )}
        <button className="icon-btn filled" style={{ width: 40, height: 40 }} onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'To‘xtatish' : 'Harakatni ko‘rsatish'}>
          <Icon name={playing ? 'pause' : 'play'} size={16} />
        </button>
      </div>
    </div>
  );
}

export function ExerciseMotion({ ex, ill, compact = false }: { ex: Exercise; ill: Illustration; compact?: boolean }) {
  const [videoFailed, setVideoFailed] = useState(false);
  if (ill.video && !videoFailed) return <VideoMotion ex={ex} ill={ill} name={ill.video} compact={compact} onFail={() => setVideoFailed(true)} />;
  return <FrameMotion ex={ex} ill={ill} compact={compact} />;
}

function FrameMotion({ ex, ill, compact }: { ex: Exercise; ill: Illustration; compact: boolean }) {
  const frames = useMemo(() => motionFrames(ex, ill), [ex, ill]);
  const t = useMemo(() => tempo(ex), [ex]);
  const reduced = usePrefersReducedMotion();
  const [playing, setPlaying] = useState(!reduced);
  const [slow, setSlow] = useState(false);
  // kadrlar orasidagi almashish qisqa (ikki rasm ustma-ust ko'rinmasin), holatda turish — tempo bo'yicha
  // 0 — boshlanishda turish, 1 — ikkinchi chetga o'tish, 2 — u yerda turish, 3 — qaytish
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [frozen, setFrozen] = useState(0);
  const k = slow ? 2 : 1;
  const two = frames.length === 2;
  const FADE = 380;

  useEffect(() => {
    if (!playing || !two) return;
    const wait = step === 0 ? t.go.ms * k : step === 2 ? t.back.ms * k : FADE * k;
    const id = window.setTimeout(() => setStep((s) => ((s + 1) % 4) as 0 | 1 | 2 | 3), wait);
    return () => window.clearTimeout(id);
  }, [playing, step, two, k, t]);

  const at = !two ? 0 : playing ? (step === 1 || step === 2 ? 1 : 0) : frozen;
  // harakat yo'nalishi: boshlanishdan ikkinchi chetga — birinchi faza (masalan, tushirish), qaytish — ikkinchi
  const moving: 'up' | 'down' | null = !playing || !two ? null : ((step === 0 || step === 1 ? t.go.phase : t.back.phase) as 'up' | 'down');
  const pick = (i: number) => {
    setPlaying(false);
    setFrozen(i);
  };
  const toggle = () => {
    if (!playing) setStep(0);
    setPlaying((p) => !p);
  };

  return (
    <div className={`motion ${compact ? 'compact' : ''}`}>
      <figure className="illu motion-stage" aria-label={`${ex.name}: ${frames.map((f) => f.phase.toLowerCase()).join(' → ')}`}>
        <img src={frames[0].src} alt={ill.alt} decoding="async" />
        {two && <img src={frames[1].src} alt="" aria-hidden="true" decoding="async" className="motion-top" style={{ opacity: at, transitionDuration: `${FADE * k}ms` }} />}
        <figcaption className="illu-phase">{frames[at].phase}</figcaption>
        {moving && <span className={`motion-cue ${moving}`}>{CUE[moving]}</span>}
      </figure>
      {two && (
        <div className="motion-bar">
          <div className="segmented motion-seg" role="radiogroup" aria-label="Holat">
            {frames.map((f, i) => (
              <button key={f.src} role="radio" aria-checked={!playing && at === i} className={!playing && at === i ? 'on' : ''} onClick={() => pick(i)}>
                {i + 1}. {f.phase}
              </button>
            ))}
          </div>
          {!compact && (
            <button className="chip sm" onClick={() => setSlow((s) => !s)} aria-label="Tezlik" aria-pressed={slow}>
              {slow ? '0.5×' : '1×'}
            </button>
          )}
          <button className="icon-btn filled" style={{ width: 40, height: 40 }} onClick={toggle} aria-label={playing ? 'To‘xtatish' : 'Harakatni ko‘rsatish'}>
            <Icon name={playing ? 'pause' : 'play'} size={16} />
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * Mashq sahifasining tepasi (GYMbos 08): katta harakat — 3D video yoki ikki kadr, ustida faqat «Sekin» va «To‘xtatish».
 * Kadrlar almashishi — opacity; reduced-motion da avtomatik o‘ynamaydi.
 */
export function ExerciseHero({ ex, ill }: { ex: Exercise; ill: Illustration }) {
  const reduced = usePrefersReducedMotion();
  const [playing, setPlaying] = useState(!reduced);
  const [slow, setSlow] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const video = ill.video && !videoFailed ? videoSrc(ill.video, savedStyle()) : null;
  const frames = useMemo(() => motionFrames(ex, ill), [ex, ill]);
  const t = useMemo(() => tempo(ex), [ex]);
  const two = frames.length === 2;
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const ref = useRef<HTMLVideoElement>(null);
  const k = slow ? 2 : 1;
  const FADE = 380;

  useEffect(() => {
    if (video || !playing || !two) return;
    const wait = step === 0 ? t.go.ms * k : step === 2 ? t.back.ms * k : FADE * k;
    const id = window.setTimeout(() => setStep((s) => ((s + 1) % 4) as 0 | 1 | 2 | 3), wait);
    return () => window.clearTimeout(id);
  }, [video, playing, step, two, k, t]);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.playbackRate = slow ? 0.5 : 1;
    if (playing) v.play().catch(() => setPlaying(false));
    else v.pause();
  }, [playing, slow, video?.mp4]);

  const at = two && (step === 1 || step === 2) ? 1 : 0;
  return (
    <>
      {video ? (
        <video
          ref={ref}
          className="mx-media"
          poster={video.poster}
          muted
          loop
          playsInline
          autoPlay={!reduced}
          preload="auto"
          aria-label={ill.alt}
          onPlaying={(e) => warmCache(e.currentTarget.currentSrc)}
        >
          <source src={video.mp4} type="video/mp4" />
          <source src={video.webm} type="video/webm" onError={() => setVideoFailed(true)} />
        </video>
      ) : (
        <>
          <img className="mx-media" src={frames[0].src} alt={ill.alt} decoding="async" />
          {two && <img className="mx-media mx-top" src={frames[1].src} alt="" aria-hidden="true" decoding="async" style={{ opacity: at, transitionDuration: `${FADE * k}ms` }} />}
        </>
      )}
      {(video || two) && (
        <div className="mx-ctl">
          <button onClick={() => setSlow((s) => !s)} aria-pressed={slow}>
            {slow ? 'Oddiy tezlik' : 'Sekin'}
          </button>
          <button
            onClick={() => {
              if (!playing) setStep(0);
              setPlaying((p) => !p);
            }}
          >
            {playing ? 'To‘xtatish' : 'Ko‘rsatish'}
          </button>
        </div>
      )}
    </>
  );
}
