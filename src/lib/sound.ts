// Qisqa signallar (dam tugadi, poza tugadi). iOS/Safari ovozni faqat foydalanuvchi teginishidan keyin yoqadi:
// shuning uchun bitta umumiy AudioContext har teginishda "uyg'otiladi" (installAudioUnlock) va taymerdan qayta ishlatiladi.
let ctx: AudioContext | null = null;
// iOS: telefon qo'ng'irog'i, Siri yoki boshqa ilova ovozi kontekstni «interrupted» holatiga o'tkazadi.
// Ba'zan resume() dan keyin ham ovoz chiqmaydi — shunda keyingi teginishda kontekst yangidan yaratiladi.
let interrupted = false;

function create(): AudioContext | null {
  const C = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!C) return null;
  const c = new C();
  c.onstatechange = () => {
    if ((c.state as string) === 'interrupted') interrupted = true;
  };
  return c;
}

function context(fresh = false): AudioContext | null {
  try {
    if (ctx && (ctx.state === 'closed' || (fresh && interrupted))) {
      if (ctx.state !== 'closed') void ctx.close().catch(() => {});
      ctx = null;
      interrupted = false;
    }
    ctx ??= create();
    if (ctx && ctx.state !== 'running') {
      const c = ctx;
      void c.resume().then(
        () => {
          if (c.state === 'running') interrupted = false;
        },
        () => {
          interrupted = true;
        },
      );
    }
    return ctx;
  } catch {
    return null;
  }
}

/** Ilova ochilganda bir marta: har teginishda ovoz kontekstini yoqib qo'yadi (fon rejimidan va qo'ng'iroqdan qaytganda ham) */
export function installAudioUnlock() {
  const unlock = () => void context(true);
  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('touchend', unlock, { passive: true });
  window.addEventListener('keydown', unlock, { passive: true });
  // ilovaga qaytganda: teginishsiz ham uyg'otishga urinadi (Android va iOS'ning ko'p holatlarida yetarli)
  const wake = () => {
    if (document.visibilityState === 'visible' && ctx) void context();
  };
  document.addEventListener('visibilitychange', wake);
  window.addEventListener('focus', wake);
  window.addEventListener('pageshow', wake);
}

/** Ohanglar ketma-ketligi: [chastota Gts, boshlanishi s, davomiyligi s] */
export function playTones(tones: [number, number, number][], gain = 0.25) {
  const c = context();
  if (!c) return;
  try {
    for (const [freq, at, dur] of tones) {
      const o = c.createOscillator();
      const g = c.createGain();
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, c.currentTime + at);
      g.gain.exponentialRampToValueAtTime(gain, c.currentTime + at + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + at + dur);
      o.connect(g).connect(c.destination);
      o.start(c.currentTime + at);
      o.stop(c.currentTime + at + dur + 0.01);
    }
  } catch {
    /* ovoz mavjud emas */
  }
}

/**
 * Yumshoq qo'ng'iroqcha (marimba/kristall): asosiy ton + tez so'nadigan obertonlar, keskin «pip» emas.
 * Har nota: 6 ms da ko'tariladi, keyin eksponensial so'nadi — quloqqa yoqimli, takrorlansa ham charchatmaydi.
 */
function bell(c: AudioContext, out: AudioNode, freq: number, at: number, dur: number, gain: number) {
  const t0 = c.currentTime + at;
  // [chastota koeffitsiyenti, nisbiy balandlik, so'nish ulushi]
  const partials: [number, number, number][] = [
    [1, 1, 1],
    [2, 0.28, 0.45],
    [3, 0.08, 0.25],
  ];
  for (const [mul, rel, decay] of partials) {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'sine';
    o.frequency.value = freq * mul;
    const end = t0 + dur * decay;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gain * rel, t0 + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, end);
    o.connect(g).connect(out);
    o.start(t0);
    o.stop(end + 0.02);
  }
}

/** Notalar (Gts): C6 E6 G6 C7 va h.k. */
const N = { C5: 523.3, E5: 659.3, G5: 784, A5: 880, C6: 1046.5, D6: 1174.7, E6: 1318.5, G6: 1568, A6: 1760, C7: 2093, E7: 2637 };

/** Kuy: [nota, boshlanishi s, davomiyligi s, balandligi] */
const CHIMES = {
  /** set bajarildi — ikki nota pastdan yuqoriga, qisqa va yengil */
  set: [
    [N.G5, 0, 0.55, 0.16],
    [N.C6, 0.085, 0.7, 0.16],
  ],
  /** mashq tugadi — uch notali arpedjio */
  exercise: [
    [N.C6, 0, 0.6, 0.15],
    [N.E6, 0.09, 0.6, 0.14],
    [N.G6, 0.18, 0.9, 0.14],
  ],
  /** rekord — to'rt nota, oxirgisi uzoqroq jaranglaydi */
  record: [
    [N.C6, 0, 0.5, 0.14],
    [N.E6, 0.08, 0.5, 0.13],
    [N.G6, 0.16, 0.6, 0.13],
    [N.C7, 0.26, 1.2, 0.13],
  ],
  /** nimadir qo'shildi (ovqat, vazn, maqsad) — ikki yengil nota */
  add: [
    [N.E6, 0, 0.32, 0.11],
    [N.A6, 0.06, 0.45, 0.1],
  ],
  /** muvaffaqiyat (dars o'qildi, kun ko'chirildi) — kvinta */
  success: [
    [N.A5, 0, 0.45, 0.12],
    [N.E6, 0.08, 0.6, 0.12],
  ],
  /** mashg'ulot boshlandi — pastdan yuqoriga, «oldinga!» */
  start: [
    [N.C6, 0, 0.35, 0.13],
    [N.G6, 0.1, 0.7, 0.13],
  ],
  /** mashg'ulot yakunlandi — beshta nota, uzun jarang */
  finish: [
    [N.C6, 0, 0.5, 0.13],
    [N.E6, 0.09, 0.5, 0.12],
    [N.G6, 0.18, 0.55, 0.12],
    [N.C7, 0.28, 0.8, 0.12],
    [N.E7, 0.4, 1.4, 0.09],
  ],
  /** ehtiyot bo'ling (bekor qilish, o'chirish) — past, pasayuvchi, juda yumshoq */
  warn: [
    [N.A5, 0, 0.35, 0.09],
    [N.E5, 0.11, 0.5, 0.09],
  ],
  /** dam tugashiga 3-2-1 — juda yengil, qisqa «tik» */
  countdown: [[N.G6, 0, 0.14, 0.07]],
  /** reaksiya (yoqdi) — kichik baland «pik» */
  like: [[N.C7, 0, 0.22, 0.07]],
  /** dam tugadi — «din-din-don»: e'tiborni tortadi, lekin keskin emas */
  rest: [
    [N.E6, 0, 0.45, 0.2],
    [N.E6, 0.2, 0.45, 0.2],
    [N.A6, 0.42, 0.9, 0.2],
  ],
} satisfies Record<string, [number, number, number, number][]>;

/** Suv tomchisi: qisqa «blup» — ton tez ko'tariladi va so'nadi */
function drop(c: AudioContext, out: AudioNode, at: number, from: number, to: number, gain: number) {
  const t0 = c.currentTime + at;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(from, t0);
  o.frequency.exponentialRampToValueAtTime(to, t0 + 0.09);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16);
  o.connect(g).connect(out);
  o.start(t0);
  o.stop(t0 + 0.2);
}

export type Chime = keyof typeof CHIMES | 'water';

export function chime(kind: Chime) {
  const c = context();
  if (!c) return;
  try {
    // bir nechta nota ustma-ust tushsa ham xirillamasin
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -10;
    comp.connect(c.destination);
    if (kind === 'water') {
      drop(c, comp, 0, 520, 1250, 0.22);
      drop(c, comp, 0.07, 760, 1700, 0.1);
      return;
    }
    for (const [f, at, dur, g] of CHIMES[kind]) bell(c, comp, f, at, dur, g);
  } catch {
    /* ovoz mavjud emas */
  }
}
