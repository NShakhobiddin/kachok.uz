// Qisqa signallar (dam tugadi, poza tugadi). iOS/Safari ovozni faqat foydalanuvchi teginishidan keyin yoqadi:
// shuning uchun bitta umumiy AudioContext har teginishda "uyg'otiladi" (installAudioUnlock) va taymerdan qayta ishlatiladi.
let ctx: AudioContext | null = null;

function context(): AudioContext | null {
  try {
    const C = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!C) return null;
    ctx ??= new C();
    if (ctx.state === 'suspended') void ctx.resume().catch(() => {});
    return ctx;
  } catch {
    return null;
  }
}

/** Ilova ochilganda bir marta: har teginishda ovoz kontekstini yoqib qo'yadi (fon rejimidan qaytganda ham) */
export function installAudioUnlock() {
  const unlock = () => void context();
  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('touchend', unlock, { passive: true });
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
const N = { G5: 784, A5: 880, C6: 1046.5, D6: 1174.7, E6: 1318.5, G6: 1568, A6: 1760, C7: 2093 };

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
  /** dam tugadi — «din-din-don»: e'tiborni tortadi, lekin keskin emas */
  rest: [
    [N.E6, 0, 0.45, 0.2],
    [N.E6, 0.2, 0.45, 0.2],
    [N.A6, 0.42, 0.9, 0.2],
  ],
} satisfies Record<string, [number, number, number, number][]>;

export type Chime = keyof typeof CHIMES;

export function chime(kind: Chime) {
  const c = context();
  if (!c) return;
  try {
    // bir nechta nota ustma-ust tushsa ham xirillamasin
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -10;
    comp.connect(c.destination);
    for (const [f, at, dur, g] of CHIMES[kind]) bell(c, comp, f, at, dur, g);
  } catch {
    /* ovoz mavjud emas */
  }
}
