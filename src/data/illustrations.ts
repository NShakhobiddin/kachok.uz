// Mashq illyustratsiyalari: AI yordamida yaratilgan, texnikasi va mushak yoritilishi EMG jadvali bilan tekshirilgan rasmlar.
// Rasmlarda matn yo'q — mushak nomlari, foizlar va texnika belgilari ilovada ustiga qo'yiladi (koordinatalar — rasmning %).
// Generatsiya: scripts/images (README) — ilova animatsiyasidagi to'g'ri poza namunasi bilan; har biri ko'zdan kechirilgan.
// Foizlar shu yerda yozilmaydi: activationFor(mashq) dan olinadi, shuning uchun jadval bilan doim bir xil.
import type { M3 } from './muscles3d';

export interface IlluLabel {
  key: M3;
  /** qisqa nom (rasm ustida); berilmasa — M3_INFO nomi */
  name?: string;
  /** mushakdagi nuqta, % */
  x: number;
  y: number;
  /** yorliq ustuni va balandligi */
  side: 'l' | 'r';
  ly: number;
}

export interface IlluCheck {
  text: string;
  x: number;
  y: number;
  side: 'l' | 'r';
  ly: number;
}

export interface Illustration {
  src: string;
  /** qaysi holat tasvirlangan */
  phase: string;
  alt: string;
  /** mushak yorliqlari rasmdagi joyi bilan; berilmasa — EMG bo'yicha eng faol mushaklar burchakdagi ro'yxatda */
  labels?: IlluLabel[];
  /** texnika belgilari rasmdagi joyi bilan; berilmasa — mashqning asosiy maslahatlari rasm ostida */
  checks?: IlluCheck[];
  /** harakatning ikkinchi cheti (o'sha kamera va odam) — ikki kadrli harakat uchun.
   *  mainSrc — asosiy kadrning ikkinchi kadr masshtabiga moslangan nusxasi (faqat harakatda; yorliqlar asl rasmda) */
  pair?: { src: string; phase: string; mainSrc?: string };
  /** 3D harakat videosi nomi (MoveKit, ilova uslubiga o‘tkazilgan; public/videos/<uslub>/<nom>.*): «Harakat» bo‘limida ikki kadr o‘rniga; ochilmasa — kadrlar */
  video?: string;
}

/** video uslublari (sinov): oq — MoveKit asli, kulrang va to‘q — qora fon, lime mushak */
export const VIDEO_STYLES = [
  ['kulrang', 'Kulrang'],
  ['toq', 'To‘q'],
  ['oq', 'Oq'],
] as const;
export type VideoStyle = (typeof VIDEO_STYLES)[number][0];
export const videoSrc = (name: string, style: VideoStyle) => {
  const b = `${import.meta.env.BASE_URL}videos/${style}/${name}`;
  return { mp4: `${b}.mp4`, webm: `${b}.webm`, poster: `${b}.webp` };
};

const img = (f: string) => `${import.meta.env.BASE_URL}illustrations/${f}`;

export const ILLUSTRATIONS: Partial<Record<string, Illustration>> = {
  'back-squat': {
    src: img('back-squat-bottom.webp'),
    phase: 'Pastki nuqta',
    pair: { src: img('alt/back-squat.webp'), phase: 'Yuqori nuqta', mainSrc: img('alt/back-squat-bottom-m.webp') },
    alt: 'Shtanga bilan o‘tirib-turish, pastki nuqta: shtanga trapetsiya ustida, son pol bilan parallel; son oldi, dumba va bel mushaklari lime rangda yonmoqda',
    labels: [
      { key: 'rectusFemoris', name: 'To‘g‘ri son', x: 37, y: 56, side: 'l', ly: 42 },
      { key: 'vastusLateralis', name: 'Tashqi son', x: 34, y: 59, side: 'l', ly: 56 },
      { key: 'gastrocnemius', name: 'Boldir', x: 33.9, y: 73.7, side: 'l', ly: 77 },
      { key: 'erectors', name: 'Bel rostlovchi', x: 53, y: 40, side: 'r', ly: 42 },
      { key: 'gluteMax', name: 'Katta dumba', x: 55, y: 57, side: 'r', ly: 56 },
      { key: 'adductors', name: 'Ichki son', x: 53, y: 64, side: 'r', ly: 70 },
    ],
    checks: [
      { text: 'Nigoh 2 m oldinga, bo‘yin tabiiy', x: 37, y: 19, side: 'l', ly: 6 },
      { text: 'Shtanga trapetsiya ustida', x: 47, y: 27.5, side: 'r', ly: 36 },
      { text: 'Ushlash yelkadan biroz keng, tirsaklar pastga', x: 41, y: 40, side: 'l', ly: 42 },
      { text: 'Bel tekis, tabiiy egilish saqlangan', x: 53, y: 44, side: 'r', ly: 54 },
      { text: 'Son pol bilan parallel', x: 46, y: 59, side: 'l', ly: 57 },
      { text: 'Tizza oyoq uchi yo‘nalishida', x: 27, y: 63, side: 'l', ly: 71 },
      { text: 'Tovonlar yerda, og‘irlik oyoq kafti o‘rtasida', x: 39.2, y: 88.7, side: 'r', ly: 85 },
    ],
  },
  'bench-press': {
    src: img('bench-press.webp'),
    phase: 'Pastki nuqta',
    pair: { src: img('alt/bench-press.webp'), phase: 'Yuqori nuqta' },
    alt: 'Shtanga bilan yotib jim, pastki nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'pecMid', name: 'Ko‘krak (o‘rta)', x: 46, y: 53, side: 'l', ly: 14 },
      { key: 'deltAnt', name: 'Old delta', x: 38, y: 57, side: 'l', ly: 30 },
      { key: 'tricepsLong', name: 'Triseps', x: 34, y: 62, side: 'l', ly: 46 },
    ],
    checks: [
      { text: 'Shtanga ko‘krakka tegadi', x: 44, y: 52, side: 'l', ly: 28 },
      { text: 'Bilaklar tik, tirsak 45–70°', x: 42, y: 55, side: 'l', ly: 44 },
      { text: 'Kuraklar yig‘ilgan, dumba skameykada', x: 72, y: 58, side: 'r', ly: 60 },
      { text: 'Oyoqlar polda', x: 88, y: 77, side: 'r', ly: 84 },
    ],
  },
  deadlift: {
    src: img('deadlift.webp'),
    phase: 'Boshlang‘ich holat',
    pair: { src: img('alt/deadlift.webp'), phase: 'Yuqori nuqta' },
    alt: 'O‘lik tortish, boshlang‘ich holat: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'erectors', name: 'Bel rostlovchi', x: 41, y: 36, side: 'l', ly: 30 },
      { key: 'gluteMax', name: 'Katta dumba', x: 32, y: 44, side: 'l', ly: 44 },
      { key: 'medialHamstrings', name: 'Son orqasi', x: 40, y: 56, side: 'l', ly: 60 },
      { key: 'forearmFlexors', name: 'Bilak', x: 63, y: 58, side: 'r', ly: 62 },
    ],
    checks: [
      { text: 'Bel tekis', x: 48, y: 32, side: 'r', ly: 30 },
      { text: 'Tos tizzadan baland, yelkadan past', x: 33, y: 42, side: 'l', ly: 20 },
      { text: 'Qo‘llar tik, tirsak to‘g‘ri', x: 52, y: 55, side: 'r', ly: 48 },
      { text: 'Shtanga oyoq kafti o‘rtasi ustida', x: 47, y: 71, side: 'r', ly: 82 },
    ],
  },
  rdl: {
    src: img('rdl.webp'),
    phase: 'Pastki nuqta',
    pair: { src: img('alt/rdl.webp'), phase: 'Yuqori nuqta' },
    alt: 'Rumincha o‘lik tortish, pastki nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'erectors', name: 'Bel rostlovchi', x: 40, y: 35, side: 'l', ly: 22 },
      { key: 'medialHamstrings', name: 'Son orqasi', x: 41, y: 56, side: 'l', ly: 66 },
      { key: 'forearmFlexors', name: 'Bilak', x: 58, y: 52, side: 'r', ly: 40 },
    ],
    checks: [
      { text: 'Bel tekis', x: 47, y: 29, side: 'r', ly: 14 },
      { text: 'Tos orqaga, tizza yengil bukilgan', x: 30, y: 42, side: 'l', ly: 44 },
      { text: 'Shtanga oyoqqa yaqin, tizzadan pastda', x: 53.2, y: 62.9, side: 'r', ly: 84 },
    ],
  },
  ohp: {
    src: img('ohp.webp'),
    phase: 'Yuqori nuqta',
    pair: { src: img('alt/ohp.webp'), phase: 'Boshlang‘ich holat' },
    alt: 'Turib shtanga jimi, yuqori nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'deltAnt', name: 'Old delta', x: 44.5, y: 30, side: 'l', ly: 44 },
      { key: 'deltLat', name: 'O‘rta delta', x: 58.5, y: 29, side: 'r', ly: 44 },
    ],
    checks: [
      { text: 'Shtanga oyoq kafti o‘rtasi ustida', x: 50, y: 17, side: 'r', ly: 6 },
      { text: 'Qorin va dumba tarang, orqaga egilmaydi', x: 48, y: 48, side: 'l', ly: 62 },
      { text: 'Oyoqlar tos kengligida', x: 45, y: 88, side: 'r', ly: 84 },
    ],
  },
  'pull-up': {
    src: img('pull-up.webp'),
    phase: 'Yuqori nuqta',
    pair: { src: img('alt/pull-up.webp'), phase: 'Pastki nuqta' },
    video: 'pull-up',
    alt: 'Turnikda tortilish, yuqori nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'teresMajor', name: 'Katta yumaloq', x: 41, y: 20, side: 'l', ly: 18 },
      { key: 'lats', name: 'Orqaning keng mushagi', x: 48, y: 27, side: 'l', ly: 32 },
      { key: 'infraspinatus', name: 'Qirra osti', x: 56, y: 19, side: 'r', ly: 20 },
    ],
    checks: [
      { text: 'Ushlash yelkadan biroz keng', x: 37, y: 11, side: 'l', ly: 6 },
      { text: 'Iyak turnikdan oshadi', x: 52, y: 10, side: 'r', ly: 6 },
      { text: 'Yelkalar pastda, ko‘krak oldinga', x: 49, y: 18, side: 'r', ly: 34 },
      { text: 'Tana tik, oyoqlar silkinmaydi', x: 48, y: 62, side: 'l', ly: 62 },
    ],
  },
  'barbell-row': {
    src: img('barbell-row.webp'),
    phase: 'Yuqori nuqta',
    pair: { src: img('alt/barbell-row.webp'), phase: 'Pastki nuqta' },
    alt: 'Engashib shtanga tortish, yuqori nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'trapMid', name: 'Trapetsiya o‘rtasi', x: 52, y: 39.5, side: 'r', ly: 8 },
      { key: 'deltPost', name: 'Orqa delta', x: 57.5, y: 40.5, side: 'r', ly: 28 },
      { key: 'erectors', name: 'Bel rostlovchi', x: 38, y: 43.5, side: 'l', ly: 22 },
      { key: 'lats', name: 'Orqaning keng mushagi', x: 44, y: 44, side: 'l', ly: 36 },
    ],
    checks: [
      { text: 'Bel tekis, tana oldinga egilgan', x: 39, y: 43.5, side: 'l', ly: 56 },
      { text: 'Shtanga qoringa tortiladi', x: 50, y: 52, side: 'r', ly: 62 },
      { text: 'Tirsak orqaga, ~45°', x: 44.5, y: 36.5, side: 'r', ly: 16 },
      { text: 'Tizzalar yengil bukilgan', x: 47, y: 68, side: 'l', ly: 74 },
    ],
  },
  'hip-thrust': {
    src: img('hip-thrust.webp'),
    phase: 'Yuqori nuqta',
    pair: { src: img('alt/hip-thrust.webp'), phase: 'Pastki nuqta' },
    alt: 'Shtanga bilan tos ko‘tarish, yuqori nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'gluteMax', name: 'Katta dumba', x: 60, y: 78, side: 'r', ly: 40 },
      { key: 'vastusLateralis', name: 'Son: tashqi', x: 79, y: 66, side: 'r', ly: 52 },
      { key: 'erectors', name: 'Bel rostlovchi', x: 45.7, y: 72.6, side: 'l', ly: 48 },
    ],
    checks: [
      { text: 'Kurak pasti skameyka chetida', x: 30, y: 70, side: 'l', ly: 36 },
      { text: 'Yelka–tos–tizza bir chiziqda', x: 60.8, y: 72.6, side: 'r', ly: 26 },
      { text: 'Boldirlar tik', x: 85, y: 80, side: 'r', ly: 52 },
    ],
  },
  'push-up': {
    src: img('push-up.webp'),
    phase: 'Yuqori nuqta',
    pair: { src: img('alt/push-up.webp'), phase: 'Pastki nuqta' },
    alt: 'Otjimaniya, yuqori nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'pecMid', name: 'Ko‘krak (o‘rta)', x: 71, y: 46, side: 'l', ly: 26 },
      { key: 'deltAnt', name: 'Old delta', x: 70, y: 42, side: 'r', ly: 18 },
      { key: 'tricepsLateral', name: 'Triseps', x: 66, y: 55, side: 'r', ly: 46 },
    ],
    checks: [
      { text: 'Qo‘llar yelka ostida, biroz kengroq', x: 70, y: 72, side: 'r', ly: 66 },
      { text: 'Tana boshdan tovongacha tekis', x: 40, y: 49, side: 'l', ly: 44 },
      { text: 'Oyoq uchlari yerda', x: 12, y: 63, side: 'l', ly: 76 },
      { text: 'Bosh tabiiy, nigoh polga', x: 88.7, y: 39.2, side: 'r', ly: 26 },
    ],
  },
  'front-squat': {
    src: img('front-squat.webp'),
    phase: 'Pastki nuqta',
    pair: { src: img('alt/front-squat.webp'), phase: 'Yuqori nuqta' },
    alt: 'Old o‘tirish, pastki nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'vastusLateralis', name: 'Son: tashqi', x: 37, y: 63, side: 'l', ly: 56 },
      { key: 'vastusMedialis', name: 'Son: ichki bosh', x: 43, y: 67, side: 'l', ly: 70 },
      { key: 'rectusFemoris', name: 'Son: to‘g‘ri', x: 64, y: 61, side: 'r', ly: 50 },
    ],
    checks: [
      { text: 'Shtanga old deltada, o‘mrov oldida', x: 53, y: 41, side: 'l', ly: 18 },
      { text: 'Tana deyarli tik', x: 52, y: 52, side: 'r', ly: 30 },
      { text: 'Son pol bilan parallel', x: 60, y: 65, side: 'r', ly: 62 },
      { text: 'Tovonlar yerda', x: 36, y: 86, side: 'l', ly: 88 },
    ],
  },
  'lat-pulldown': {
    src: img('lat-pulldown.webp'),
    phase: 'Qisqargan holat',
    pair: { src: img('alt/lat-pulldown.webp'), phase: 'Boshlang‘ich holat' },
    alt: 'Yuqori blokni ko‘krakka tortish, qisqargan holat: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [{ key: 'lats', name: 'Orqaning keng mushagi', x: 60, y: 45, side: 'r', ly: 50 }],
    checks: [
      { text: 'Shtanga yuz oldidan ko‘krak yuqorisiga', x: 50, y: 30, side: 'l', ly: 22 },
      { text: 'Tirsaklar pastga, biroz orqaga', x: 37, y: 43, side: 'l', ly: 34 },
      { text: 'Ko‘krak oldinga, biroz orqaga egilish', x: 50, y: 36, side: 'l', ly: 56 },
    ],
  },
  'goblet-squat': {
    src: img('goblet-squat.webp'),
    phase: 'Pastki nuqta',
    pair: { src: img('alt/goblet-squat.webp'), phase: 'Yuqori nuqta' },
    alt: 'Gantel bilan «kubok» o‘tirish, pastki nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'vastusLateralis', name: 'Son: tashqi', x: 53.2, y: 69.4, side: 'r', ly: 74 },
      { key: 'gluteMax', name: 'Katta dumba', x: 37, y: 70, side: 'l', ly: 70 },
      { key: 'erectors', name: 'Bel rostlovchi', x: 41.5, y: 58, side: 'l', ly: 48 },
    ],
    checks: [
      { text: 'Tana tik, ko‘krak ochiq', x: 47, y: 45, side: 'l', ly: 30 },
      { text: 'Gantel ko‘krak oldida', x: 58, y: 52, side: 'r', ly: 44 },
      { text: 'Son pol bilan parallel', x: 54.3, y: 70.4, side: 'r', ly: 62 },
      { text: 'Tovonlar yerda', x: 50, y: 93, side: 'r', ly: 88 },
    ],
  },
  'smith-squat': {
    src: img('smith-squat.webp'),
    phase: 'Pastki nuqta',
    pair: { src: img('alt/smith-squat.webp'), phase: 'Yuqori nuqta' },
    alt: 'Smit mashinasida o‘tirish, pastki nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'vastusLateralis', name: 'Son: tashqi', x: 60, y: 64, side: 'r', ly: 74 },
      { key: 'gluteMax', name: 'Katta dumba', x: 40, y: 66, side: 'l', ly: 70 },
      { key: 'erectors', name: 'Bel rostlovchi', x: 43, y: 57, side: 'l', ly: 50 },
    ],
    checks: [
      { text: 'Bel tekis', x: 44, y: 62, side: 'l', ly: 40 },
      { text: 'Shtanga trapetsiya ustida', x: 54, y: 48, side: 'r', ly: 30 },
      { text: 'Son pol bilan parallel', x: 52.2, y: 70.4, side: 'r', ly: 60 },
    ],
  },
  'leg-press': {
    src: img('leg-press.webp'),
    phase: 'Pastki nuqta',
    pair: { src: img('alt/leg-press.webp'), phase: 'Yozilgan holat' },
    alt: 'Oyoq press, pastki nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'vastusLateralis', name: 'Son: tashqi', x: 34.9, y: 55.4, side: 'r', ly: 20 },
      { key: 'rectusFemoris', name: 'Son: to‘g‘ri', x: 36, y: 46.8, side: 'l', ly: 20 },
      { key: 'gluteMax', name: 'Katta dumba', x: 37, y: 68, side: 'l', ly: 62 },
    ],
    checks: [
      { text: 'Bel va tos o‘rindiqda', x: 30, y: 64, side: 'l', ly: 76 },
      { text: 'Oyoqlar platforma o‘rtasida', x: 57, y: 44, side: 'r', ly: 52 },
      { text: 'Tizza oyoq uchi yo‘nalishida', x: 38.5, y: 43, side: 'r', ly: 70 },
    ],
  },
  'hack-squat': {
    src: img('hack-squat.webp'),
    phase: 'Pastki nuqta',
    pair: { src: img('alt/hack-squat.webp'), phase: 'Yuqori nuqta' },
    alt: 'Gakk-mashinada o‘tirish, pastki nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'rectusFemoris', name: 'Son: to‘g‘ri', x: 38, y: 46, side: 'l', ly: 34 },
      { key: 'vastusLateralis', name: 'Son: tashqi', x: 41, y: 50, side: 'l', ly: 50 },
      { key: 'gluteMax', name: 'Katta dumba', x: 55, y: 52, side: 'r', ly: 60 },
    ],
    checks: [
      { text: 'Yelkalar yostiq ostida', x: 64, y: 27.4, side: 'r', ly: 12 },
      { text: 'Bel yostiqqa tegib', x: 58, y: 44, side: 'r', ly: 30 },
      { text: 'Tovonlar platformada', x: 28.5, y: 72.6, side: 'l', ly: 80 },
    ],
  },
  'bw-squat': {
    src: img('bw-squat.webp'),
    phase: 'Pastki nuqta',
    pair: { src: img('alt/bw-squat.webp'), phase: 'Yuqori nuqta' },
    alt: 'O‘z vazni bilan o‘tirish, pastki nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'rectusFemoris', name: 'Son: to‘g‘ri', x: 48, y: 68, side: 'r', ly: 62 },
      { key: 'vastusLateralis', name: 'Son: tashqi', x: 42.5, y: 68.3, side: 'r', ly: 76 },
      { key: 'gluteMax', name: 'Katta dumba', x: 32, y: 70, side: 'l', ly: 70 },
    ],
    checks: [
      { text: 'Ko‘krak ochiq, bel tekis', x: 40, y: 52, side: 'l', ly: 40 },
      { text: 'Qo‘llar oldinga cho‘zilgan', x: 70, y: 47, side: 'r', ly: 34 },
      { text: 'Son pol bilan parallel', x: 45.7, y: 68.3, side: 'r', ly: 60 },
      { text: 'Tovonlar yerda', x: 39.2, y: 92, side: 'r', ly: 88 },
    ],
  },
  'db-rdl': {
    src: img('db-rdl.webp'),
    phase: 'Pastki nuqta',
    pair: { src: img('alt/db-rdl.webp'), phase: 'Yuqori nuqta' },
    alt: 'Gantel bilan rumincha tortish, pastki nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'erectors', name: 'Bel rostlovchi', x: 40, y: 45, side: 'l', ly: 34 },
      { key: 'medialHamstrings', name: 'Son orqasi', x: 37.1, y: 61.8, side: 'l', ly: 70 },
      { key: 'forearmFlexors', name: 'Bilak', x: 53, y: 64, side: 'r', ly: 56 },
    ],
    checks: [
      { text: 'Bel tekis', x: 46.8, y: 42.5, side: 'r', ly: 24 },
      { text: 'Tos orqaga, tizza yengil bukilgan', x: 33, y: 52, side: 'l', ly: 50 },
      { text: 'Gantellar oyoqqa yaqin', x: 53, y: 72, side: 'r', ly: 74 },
    ],
  },
  'kb-swing': {
    src: img('kb-swing.webp'),
    phase: 'Yuqori nuqta',
    pair: { src: img('alt/kb-swing.webp'), phase: 'Pastki nuqta' },
    alt: 'Girya silkitish, yuqori nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'gluteMax', name: 'Katta dumba', x: 36, y: 47, side: 'l', ly: 46 },
      { key: 'medialHamstrings', name: 'Son orqasi', x: 37.6, y: 61.8, side: 'l', ly: 66 },
      { key: 'forearmFlexors', name: 'Bilak', x: 62, y: 20, side: 'r', ly: 30 },
    ],
    checks: [
      { text: 'Qo‘llar to‘g‘ri, girya ko‘krak balandligida', x: 75, y: 24, side: 'r', ly: 12 },
      { text: 'Tana bir tik chiziqda', x: 40, y: 30, side: 'r', ly: 44 },
      { text: 'Dumba qisilgan, tos to‘liq yozilgan', x: 40, y: 47, side: 'r', ly: 58 },
      { text: 'Oyoqlar yerda', x: 41.4, y: 92, side: 'l', ly: 80 },
    ],
  },
  'back-extension': {
    src: img('back-extension.webp'),
    phase: 'Yuqori nuqta',
    pair: { src: img('alt/back-extension.webp'), phase: 'Pastki nuqta' },
    alt: 'Giperekstenziya, yuqori nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'gluteMax', name: 'Katta dumba', x: 53, y: 40, side: 'l', ly: 22 },
      { key: 'bicepsFemoris', name: 'Son orqasi', x: 42, y: 55, side: 'l', ly: 40 },
      { key: 'erectors', name: 'Bel rostlovchi', x: 61, y: 31, side: 'r', ly: 50 },
    ],
    checks: [
      { text: 'Tana bir chiziqda, belni ortiqcha egmang', x: 62, y: 32, side: 'l', ly: 8 },
      { text: 'Yostiq son bo‘g‘imidan pastda', x: 60, y: 47, side: 'r', ly: 60 },
      { text: 'Oyoqlar rolik ostida', x: 18, y: 75, side: 'l', ly: 58 },
    ],
  },
  'split-squat': {
    src: img('split-squat.webp'),
    phase: 'Pastki nuqta',
    pair: { src: img('alt/split-squat.webp'), phase: 'Yuqori nuqta' },
    alt: 'Gantel bilan split-o‘tirish, pastki nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'gluteMax', name: 'Katta dumba', x: 47, y: 66, side: 'l', ly: 56 },
      { key: 'vastusLateralis', name: 'Son: tashqi', x: 65.1, y: 64, side: 'r', ly: 60 },
    ],
    checks: [
      { text: 'Tana tik', x: 55, y: 40, side: 'l', ly: 30 },
      { text: 'Old tizza oyoq uchi ustida', x: 74.8, y: 69.4, side: 'r', ly: 46 },
      { text: 'Orqa tizza yerga yaqin', x: 48, y: 88, side: 'l', ly: 76 },
      { text: 'Old tovon yerda', x: 66.1, y: 93, side: 'r', ly: 86 },
    ],
  },
  bulgarian: {
    src: img('bulgarian.webp'),
    phase: 'Pastki nuqta',
    pair: { src: img('alt/bulgarian.webp'), phase: 'Yuqori nuqta' },
    alt: 'Bolgarcha split-o‘tirish, pastki nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'gluteMax', name: 'Katta dumba', x: 52, y: 63, side: 'l', ly: 40 },
      { key: 'vastusLateralis', name: 'Son: tashqi', x: 71.5, y: 64, side: 'r', ly: 54 },
    ],
    checks: [
      { text: 'Orqa oyoq skameykada', x: 25.2, y: 66.1, side: 'l', ly: 24 },
      { text: 'Tana biroz oldinga, bel tekis', x: 58, y: 42, side: 'r', ly: 24 },
      { text: 'Old son parallel', x: 72.6, y: 64, side: 'r', ly: 42 },
      { text: 'Old tovon yerda', x: 75.8, y: 93, side: 'r', ly: 86 },
    ],
  },
  'step-up': {
    src: img('step-up.webp'),
    phase: 'Boshlang‘ich holat',
    pair: { src: img('alt/step-up.webp'), phase: 'Yuqori nuqta' },
    alt: 'Platformaga chiqish, boshlang‘ich holat: old oyoq butun kafti bilan qutida, orqa oyoq yerda; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'gluteMax', name: 'Katta dumba', x: 41, y: 50, side: 'l', ly: 40 },
      { key: 'vastusLateralis', name: 'Son: tashqi', x: 56, y: 53, side: 'r', ly: 46 },
    ],
    checks: [
      { text: 'Tana biroz oldinga, bel tekis', x: 43, y: 34, side: 'l', ly: 22 },
      { text: 'Tizza oyoq uchi yo‘nalishida', x: 66, y: 57, side: 'r', ly: 60 },
      { text: 'Butun oyoq kafti qutida', x: 58.6, y: 75.8, side: 'r', ly: 80 },
      { text: 'Orqa oyoq bilan itarmang', x: 31, y: 88, side: 'l', ly: 84 },
    ],
  },
  'bw-split-squat': {
    src: img('bw-split-squat.webp'),
    phase: 'Pastki nuqta',
    pair: { src: img('alt/bw-split-squat.webp'), phase: 'Yuqori nuqta' },
    alt: 'O‘z vazni bilan split-o‘tirish, pastki nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'gluteMax', name: 'Katta dumba', x: 47, y: 66, side: 'l', ly: 56 },
      { key: 'rectusFemoris', name: 'Son: to‘g‘ri', x: 62.9, y: 62.9, side: 'r', ly: 56 },
      { key: 'vastusLateralis', name: 'Son: tashqi', x: 65.1, y: 67.2, side: 'r', ly: 70 },
    ],
    checks: [
      { text: 'Tana tik, qo‘llar belda', x: 52, y: 42, side: 'l', ly: 30 },
      { text: 'Old tizza oyoq uchi ustida', x: 73.7, y: 69.4, side: 'r', ly: 44 },
      { text: 'Orqa tizza yerga yaqin', x: 48.9, y: 89.8, side: 'r', ly: 86 },
    ],
  },
  'leg-extension': {
    src: img('leg-extension.webp'),
    phase: 'Yuqori nuqta',
    pair: { src: img('alt/leg-extension.webp'), phase: 'Boshlang‘ich holat' },
    alt: 'Oyoq yozish trenajyori, yuqori nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'rectusFemoris', name: 'Son: to‘g‘ri', x: 47, y: 49, side: 'l', ly: 26 },
      { key: 'vastusLateralis', name: 'Son: tashqi', x: 50, y: 53, side: 'l', ly: 40 },
    ],
    checks: [
      { text: 'Oyoqlar to‘liq yozilgan', x: 37, y: 55, side: 'l', ly: 30 },
      { text: 'Rolik boldir pastida', x: 22, y: 53, side: 'l', ly: 70 },
      { text: 'Orqa suyanchiqda, qo‘llar dastakda', x: 66, y: 58, side: 'r', ly: 70 },
    ],
  },
  'leg-curl': {
    src: img('leg-curl.webp'),
    phase: 'Qisqargan holat',
    pair: { src: img('alt/leg-curl.webp'), phase: 'Boshlang‘ich holat' },
    alt: 'O‘tirib oyoq bukish, qisqargan holat: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [{ key: 'bicepsFemoris', name: 'Son orqasi', x: 52, y: 58, side: 'r', ly: 30 }],
    checks: [
      { text: 'Son yostiq ostida mahkam', x: 52, y: 48, side: 'r', ly: 14 },
      { text: 'Orqa suyanchiqda', x: 23, y: 29, side: 'l', ly: 24 },
      { text: 'Tizza to‘liq bukilgan, tovon o‘rindiq ostida', x: 49, y: 77, side: 'r', ly: 46 },
    ],
  },
  'glute-bridge': {
    src: img('glute-bridge.webp'),
    phase: 'Yuqori nuqta',
    pair: { src: img('alt/glute-bridge.webp'), phase: 'Pastki nuqta' },
    alt: 'Ko‘prikcha, yuqori nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'gluteMax', name: 'Katta dumba', x: 58.6, y: 73.7, side: 'l', ly: 40 },
      { key: 'vastusLateralis', name: 'Son: tashqi', x: 73.7, y: 59.7, side: 'r', ly: 40 },
    ],
    checks: [
      { text: 'Yelka–tos–tizza bir chiziqda', x: 60, y: 62, side: 'r', ly: 22 },
      { text: 'Oyoq kaftlari yerda, tovon dumbaga yaqin', x: 82, y: 90, side: 'r', ly: 45 },
      { text: 'Qo‘llar yerda', x: 61, y: 86, side: 'l', ly: 62 },
    ],
  },
  'calf-raise': {
    src: img('calf-raise.webp'),
    phase: 'Yuqori nuqta',
    pair: { src: img('alt/calf-raise.webp'), phase: 'Pastki nuqta' },
    alt: 'Boldir ko‘tarish, yuqori nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'gastrocnemius', name: 'Boldir', x: 44, y: 64, side: 'l', ly: 62 },
      { key: 'soleus', name: 'Kambalasimon', x: 45, y: 72, side: 'r', ly: 78 },
    ],
    checks: [
      { text: 'Tana tik', x: 47, y: 33, side: 'r', ly: 30 },
      { text: 'Tizzalar to‘g‘ri', x: 47, y: 56, side: 'r', ly: 56 },
      { text: 'Oyoq uchlari zina chetida', x: 46, y: 82, side: 'r', ly: 90 },
    ],
  },
  'db-bench': {
    src: img('db-bench.webp'),
    phase: 'Yuqori nuqta',
    pair: { src: img('alt/db-bench.webp'), phase: 'Pastki nuqta' },
    alt: 'Gantel bilan yotib jim, yuqori nuqta: qo‘llar yozilgan, gantellar ko‘krak ustida; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'pecMid', name: 'Ko‘krak (o‘rta)', x: 39, y: 55, side: 'r', ly: 40 },
      { key: 'tricepsLateral', name: 'Triseps', x: 29.6, y: 51.1, side: 'l', ly: 40 },
    ],
    checks: [
      { text: 'Qo‘llar yozilgan, gantellar ko‘krak ustida', x: 32, y: 30, side: 'r', ly: 20 },
      { text: 'Kuraklar yig‘ilgan', x: 28, y: 62, side: 'l', ly: 72 },
      { text: 'Oyoqlar polda', x: 87.7, y: 90.9, side: 'r', ly: 84 },
    ],
  },
  'machine-chest-press': {
    src: img('machine-chest-press.webp'),
    phase: 'Boshlang‘ich holat',
    pair: { src: img('alt/machine-chest-press.webp'), phase: 'Itarilgan holat' },
    alt: 'Ko‘krak press trenajyori, boshlang‘ich holat: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'pecMid', name: 'Ko‘krak (o‘rta)', x: 45, y: 32, side: 'l', ly: 14 },
      { key: 'pecUpper', name: 'Ko‘krak (yuqori)', x: 55, y: 28.5, side: 'r', ly: 14 },
      { key: 'deltAnt', name: 'Old delta', x: 62, y: 30, side: 'r', ly: 30 },
    ],
    checks: [
      { text: 'Dastaklar ko‘krak o‘rtasi sathida', x: 23, y: 34, side: 'l', ly: 46 },
      { text: 'Kuraklar yostiqda', x: 63, y: 26, side: 'r', ly: 46 },
      { text: 'Oyoqlar polda', x: 22, y: 86, side: 'l', ly: 76 },
    ],
  },
  dips: {
    src: img('dips.webp'),
    phase: 'Pastki nuqta',
    pair: { src: img('alt/dips.webp'), phase: 'Yuqori nuqta' },
    alt: 'Brusyada qo‘l bukish, pastki nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'tricepsLateral', name: 'Triseps', x: 42.5, y: 29.6, side: 'l', ly: 40 },
      { key: 'pecLower', name: 'Ko‘krak (past)', x: 55, y: 38, side: 'r', ly: 30 },
      { key: 'deltAnt', name: 'Old delta', x: 51.5, y: 31.5, side: 'r', ly: 16 },
    ],
    checks: [
      { text: 'Tana ~20–30° oldinga', x: 50, y: 33, side: 'l', ly: 14 },
      { text: 'Yelkalar quloqdan uzoq, pastda', x: 52.2, y: 20.9, side: 'r', ly: 48 },
      { text: 'Tizzalar bukilgan', x: 46, y: 65, side: 'l', ly: 80 },
    ],
  },
  'incline-db-press': {
    src: img('incline-db-press.webp'),
    phase: 'Pastki nuqta',
    pair: { src: img('alt/incline-db-press.webp'), phase: 'Yuqori nuqta' },
    alt: 'Qiya skameykada gantel jimi, pastki nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'pecUpper', name: 'Ko‘krak (yuqori)', x: 31, y: 46, side: 'r', ly: 30 },
      { key: 'deltAnt', name: 'Old delta', x: 23, y: 51, side: 'l', ly: 30 },
    ],
    checks: [
      { text: 'Skameyka ~30–45°', x: 31.7, y: 61.8, side: 'l', ly: 62 },
      { text: 'Gantellar ko‘krak yuqorisi yonida', x: 37, y: 37, side: 'r', ly: 14 },
      { text: 'Oyoqlar polda', x: 78, y: 90.9, side: 'r', ly: 84 },
    ],
  },
  'incline-bench': {
    src: img('incline-bench.webp'),
    phase: 'Pastki nuqta',
    pair: { src: img('alt/incline-bench.webp'), phase: 'Yuqori nuqta' },
    alt: 'Qiya skameykada shtanga jimi, pastki nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'pecUpper', name: 'Ko‘krak (yuqori)', x: 43, y: 44, side: 'r', ly: 30 },
      { key: 'deltAnt', name: 'Old delta', x: 34, y: 48, side: 'l', ly: 46 },
    ],
    checks: [
      { text: 'Shtanga o‘mrov ostiga tushadi', x: 40, y: 42, side: 'r', ly: 14 },
      { text: 'Skameyka ~30–45°', x: 30, y: 62, side: 'l', ly: 66 },
      { text: 'Oyoqlar polda', x: 82, y: 84, side: 'r', ly: 84 },
    ],
  },
  'cable-fly': {
    src: img('cable-fly.webp'),
    phase: 'Boshlang‘ich holat',
    pair: { src: img('alt/cable-fly.webp'), phase: 'Qisqargan holat' },
    alt: 'Krossoverda qo‘l birlashtirish, boshlang‘ich holat: qo‘llar keng ochilgan, tirsak biroz bukilgan; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'pecMid', name: 'Ko‘krak (o‘rta)', x: 45, y: 28, side: 'l', ly: 40 },
      { key: 'pecLower', name: 'Ko‘krak (past)', x: 55, y: 31, side: 'r', ly: 42 },
      { key: 'deltAnt', name: 'Old delta', x: 37, y: 25, side: 'l', ly: 22 },
    ],
    checks: [
      { text: 'Tirsaklar biroz bukilgan, qotgan', x: 28, y: 30, side: 'l', ly: 46 },
      { text: 'Dastaklar ko‘krak sathida, keng', x: 82, y: 33, side: 'r', ly: 46 },
      { text: 'Tana tik, ko‘krak ochiq', x: 50, y: 40, side: 'r', ly: 64 },
    ],
  },
  'pec-deck': {
    src: img('pec-deck.webp'),
    phase: 'Boshlang‘ich holat',
    pair: { src: img('alt/pec-deck.webp'), phase: 'Qisqargan holat' },
    alt: 'Batterflay trenajyori, boshlang‘ich holat: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'pecMid', name: 'Ko‘krak (o‘rta)', x: 54, y: 32, side: 'r', ly: 30 },
      { key: 'deltAnt', name: 'Old delta', x: 40, y: 30, side: 'l', ly: 16 },
    ],
    checks: [
      { text: 'Orqa yostiqqa tegib', x: 58, y: 20, side: 'r', ly: 16 },
      { text: 'Tirsaklar yelka sathida', x: 30.6, y: 32.8, side: 'r', ly: 36 },
      { text: 'Oyoqlar polda', x: 28, y: 86, side: 'l', ly: 80 },
    ],
  },
  'db-fly': {
    src: img('db-fly.webp'),
    phase: 'Pastki nuqta',
    pair: { src: img('alt/db-fly.webp'), phase: 'Yuqori nuqta' },
    video: 'db-fly',
    alt: 'Gantel bilan qo‘l yoyish, pastki nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'pecMid', name: 'Ko‘krak (o‘rta)', x: 56, y: 35, side: 'l', ly: 36 },
      { key: 'deltAnt', name: 'Old delta', x: 48, y: 28.5, side: 'l', ly: 22 },
    ],
    checks: [
      { text: 'Qo‘llar keng yoyilgan, tirsak ~20° bukilgan', x: 37, y: 25, side: 'l', ly: 8 },
      { text: 'Gantellar ko‘krak sathida', x: 82, y: 57, side: 'r', ly: 50 },
      { text: 'Oyoqlar polda', x: 37.1, y: 88.7, side: 'l', ly: 86 },
    ],
  },
  'db-shoulder-press': {
    src: img('db-shoulder-press.webp'),
    phase: 'Boshlang‘ich holat',
    pair: { src: img('alt/db-shoulder-press.webp'), phase: 'Yuqori nuqta' },
    alt: 'O‘tirib gantel jimi, boshlang‘ich holat: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'deltAnt', name: 'Old delta', x: 37, y: 40.5, side: 'l', ly: 48 },
      { key: 'deltLat', name: 'O‘rta delta', x: 66.5, y: 39, side: 'r', ly: 48 },
    ],
    checks: [
      { text: 'Gantellar quloq sathida, bilak tik', x: 30, y: 30, side: 'l', ly: 14 },
      { text: 'Orqa suyanchiqda, tik', x: 56, y: 33, side: 'r', ly: 64 },
      { text: 'Oyoqlar polda', x: 46, y: 92, side: 'l', ly: 84 },
    ],
  },
  'machine-shoulder-press': {
    src: img('machine-shoulder-press.webp'),
    phase: 'Boshlang‘ich holat',
    pair: { src: img('alt/machine-shoulder-press.webp'), phase: 'Yuqori nuqta' },
    alt: 'Yelka press trenajyori, boshlang‘ich holat: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'deltAnt', name: 'Old delta', x: 63, y: 32, side: 'r', ly: 40 },
      { key: 'deltLat', name: 'O‘rta delta', x: 42.5, y: 32, side: 'l', ly: 40 },
      { key: 'tricepsLateral', name: 'Triseps', x: 68.5, y: 38, side: 'r', ly: 56 },
    ],
    checks: [
      { text: 'Dastaklar iyak sathida', x: 32, y: 21, side: 'l', ly: 14 },
      { text: 'Orqa yostiqqa tegib', x: 67, y: 45, side: 'l', ly: 58 },
      { text: 'Oyoqlar polda', x: 25, y: 79, side: 'l', ly: 80 },
    ],
  },
  'pike-push-up': {
    src: img('pike-push-up.webp'),
    phase: 'Pastki nuqta',
    pair: { src: img('alt/pike-push-up.webp'), phase: 'Yuqori nuqta' },
    alt: 'Pike otjimaniya, pastki nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'deltAnt', name: 'Old delta', x: 74, y: 66, side: 'r', ly: 46 },
      { key: 'tricepsLateral', name: 'Triseps', x: 61.5, y: 66, side: 'l', ly: 22 },
    ],
    checks: [
      { text: 'Tos baland — teskari V', x: 50, y: 37, side: 'l', ly: 10 },
      { text: 'Bosh polga tomon tushadi', x: 86, y: 77, side: 'r', ly: 92 },
      { text: 'Oyoqlar tik', x: 33, y: 58, side: 'l', ly: 40 },
    ],
  },
  'lateral-raise': {
    src: img('lateral-raise.webp'),
    phase: 'Yuqori nuqta',
    pair: { src: img('alt/lateral-raise.webp'), phase: 'Boshlang‘ich holat' },
    alt: 'Gantelni yonga ko‘tarish, yuqori nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'deltLat', name: 'O‘rta delta', x: 39, y: 23.5, side: 'l', ly: 40 },
      { key: 'trapUpper', name: 'Trapetsiya (yuqori)', x: 55, y: 20, side: 'r', ly: 40 },
    ],
    checks: [
      { text: 'Qo‘llar aynan yelka sathida', x: 75, y: 23, side: 'r', ly: 10 },
      { text: 'Yelka ko‘tarilmaydi', x: 56, y: 20, side: 'r', ly: 58 },
      { text: 'Tana tik, silkinmaydi', x: 50, y: 40, side: 'l', ly: 62 },
    ],
  },
  'cable-lateral-raise': {
    src: img('cable-lateral-raise.webp'),
    phase: 'Yuqori nuqta',
    pair: { src: img('alt/cable-lateral-raise.webp'), phase: 'Boshlang‘ich holat' },
    alt: 'Blokda yonga ko‘tarish, yuqori nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'deltLat', name: 'O‘rta delta', x: 41, y: 21.5, side: 'l', ly: 30 },
      { key: 'trapUpper', name: 'Trapetsiya (yuqori)', x: 46, y: 20.5, side: 'r', ly: 30 },
    ],
    checks: [
      { text: 'Qo‘l yelka sathigacha', x: 28, y: 23, side: 'l', ly: 14 },
      { text: 'Ikkinchi qo‘l ramada', x: 72, y: 33, side: 'r', ly: 46 },
      { text: 'Tana tik', x: 52, y: 36, side: 'l', ly: 60 },
    ],
  },
  'face-pull': {
    src: img('face-pull.webp'),
    phase: 'Qisqargan holat',
    pair: { src: img('alt/face-pull.webp'), phase: 'Boshlang‘ich holat' },
    alt: 'Arqonni yuzga tortish, qisqargan holat: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'deltPost', name: 'Orqa delta', x: 38, y: 24, side: 'l', ly: 30 },
      { key: 'trapMid', name: 'Trapetsiya o‘rtasi', x: 46.5, y: 24.5, side: 'l', ly: 46 },
    ],
    checks: [
      { text: 'Arqon yuz tomon, qo‘llar quloq yonida', x: 55, y: 13, side: 'r', ly: 16 },
      { text: 'Tirsaklar baland va keng', x: 35, y: 21, side: 'l', ly: 14 },
      { text: 'Kuraklar yig‘ilgan', x: 47, y: 26, side: 'r', ly: 36 },
      { text: 'Tana tik', x: 47, y: 38, side: 'r', ly: 64 },
    ],
  },
  'reverse-fly': {
    src: img('reverse-fly.webp'),
    phase: 'Qisqargan holat',
    pair: { src: img('alt/reverse-fly.webp'), phase: 'Boshlang‘ich holat' },
    alt: 'Lentani yoyish, qisqargan holat: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'deltPost', name: 'Orqa delta', x: 37, y: 21, side: 'l', ly: 22 },
      { key: 'trapMid', name: 'Trapetsiya o‘rtasi', x: 45, y: 26, side: 'r', ly: 30 },
      { key: 'rhomboids', name: 'Rombsimon', x: 46, y: 31, side: 'l', ly: 36 },
    ],
    checks: [
      { text: 'Qo‘llar to‘g‘ri, yelka sathida', x: 70, y: 22, side: 'r', ly: 10 },
      { text: 'Kuraklar yig‘ilgan', x: 47, y: 28, side: 'r', ly: 40 },
      { text: 'Tana tik', x: 46, y: 45, side: 'l', ly: 60 },
    ],
  },
  'db-row': {
    src: img('db-row.webp'),
    phase: 'Yuqori nuqta',
    pair: { src: img('alt/db-row.webp'), phase: 'Pastki nuqta' },
    alt: 'Bir qo‘llab gantel tortish, yuqori nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'lats', name: 'Orqaning keng mushagi', x: 62, y: 33, side: 'l', ly: 14 },
      { key: 'trapMid', name: 'Trapetsiya o‘rtasi', x: 76, y: 26.5, side: 'r', ly: 14 },
      { key: 'deltPost', name: 'Orqa delta', x: 71, y: 28, side: 'r', ly: 46 },
    ],
    checks: [
      { text: 'Tana polga parallel, bel tekis', x: 60, y: 30, side: 'l', ly: 38 },
      { text: 'Gantel songa tortiladi', x: 48, y: 43, side: 'r', ly: 46 },
      { text: 'Tirsak tanaga yaqin', x: 50, y: 34, side: 'l', ly: 22 },
      { text: 'Tizza va qo‘l skameykada', x: 35, y: 66, side: 'l', ly: 62 },
    ],
  },
  'cable-row': {
    src: img('cable-row.webp'),
    phase: 'Qisqargan holat',
    pair: { src: img('alt/cable-row.webp'), phase: 'Boshlang‘ich holat' },
    alt: 'O‘tirib blok tortish, qisqargan holat: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'lats', name: 'Orqaning keng mushagi', x: 19, y: 50, side: 'r', ly: 36 },
      { key: 'trapMid', name: 'Trapetsiya o‘rtasi', x: 19, y: 40, side: 'r', ly: 20 },
    ],
    checks: [
      { text: 'Tana tik, qimirlamaydi', x: 27, y: 40, side: 'r', ly: 18 },
      { text: 'Dastak kindikka tortiladi', x: 30, y: 49, side: 'r', ly: 36 },
      { text: 'Tizzalar biroz bukilgan', x: 44, y: 57, side: 'r', ly: 54 },
    ],
  },
  'chest-supported-row': {
    src: img('chest-supported-row.webp'),
    phase: 'Yuqori nuqta',
    pair: { src: img('alt/chest-supported-row.webp'), phase: 'Pastki nuqta' },
    alt: 'Ko‘krak tayanchli gantel tortish, yuqori nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'trapMid', name: 'Trapetsiya o‘rtasi', x: 67, y: 16.5, side: 'r', ly: 8 },
      { key: 'deltPost', name: 'Orqa delta', x: 59, y: 19, side: 'r', ly: 24 },
      { key: 'lats', name: 'Orqaning keng mushagi', x: 57, y: 27, side: 'l', ly: 22 },
    ],
    checks: [
      { text: 'Ko‘krak yostiqda', x: 70, y: 27, side: 'r', ly: 52 },
      { text: 'Tirsaklar orqaga ~45°', x: 47, y: 20, side: 'l', ly: 10 },
      { text: 'Bo‘yin tabiiy', x: 75, y: 20, side: 'r', ly: 36 },
    ],
  },
  'inverted-row': {
    src: img('inverted-row.webp'),
    phase: 'Yuqori nuqta',
    pair: { src: img('alt/inverted-row.webp'), phase: 'Pastki nuqta' },
    alt: 'Avstraliyacha tortilish, yuqori nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'lats', name: 'Orqaning keng mushagi', x: 62, y: 45, side: 'r', ly: 58 },
      { key: 'deltPost', name: 'Orqa delta', x: 68, y: 40, side: 'r', ly: 16 },
    ],
    checks: [
      { text: 'Ko‘krak shtangaga tortiladi', x: 62, y: 37, side: 'l', ly: 18 },
      { text: 'Tana boshdan tovongacha tekis', x: 45, y: 55, side: 'l', ly: 48 },
      { text: 'Tovonlar yerda', x: 14, y: 82, side: 'l', ly: 70 },
    ],
  },
  'chin-up': {
    src: img('chin-up.webp'),
    phase: 'Yuqori nuqta',
    pair: { src: img('alt/chin-up.webp'), phase: 'Pastki nuqta' },
    alt: 'Teskari ushlab tortilish, yuqori nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'lats', name: 'Orqaning keng mushagi', x: 57, y: 36, side: 'r', ly: 44 },
      { key: 'teresMajor', name: 'Katta yumaloq', x: 57, y: 29, side: 'r', ly: 30 },
    ],
    checks: [
      { text: 'Iyak turnikdan oshadi', x: 50, y: 15, side: 'r', ly: 8 },
      { text: 'Tana tik, oyoqlar birga', x: 46, y: 62, side: 'r', ly: 60 },
    ],
  },
  'db-shrug': {
    src: img('db-shrug.webp'),
    phase: 'Yuqori nuqta',
    pair: { src: img('alt/db-shrug.webp'), phase: 'Pastki nuqta' },
    alt: 'Gantel bilan yelka qisish, yuqori nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'trapUpper', name: 'Trapetsiya (yuqori)', x: 45, y: 17, side: 'l', ly: 20 },
      { key: 'trapMid', name: 'Trapetsiya o‘rtasi', x: 50, y: 28, side: 'r', ly: 30 },
    ],
    checks: [
      { text: 'Yelkalar tik yuqoriga, aylantirilmaydi', x: 58, y: 18, side: 'r', ly: 14 },
      { text: 'Qo‘llar to‘g‘ri', x: 37, y: 40, side: 'l', ly: 40 },
      { text: 'Bo‘yin tabiiy', x: 50, y: 14, side: 'l', ly: 6 },
    ],
  },
  'barbell-curl': {
    src: img('barbell-curl.webp'),
    phase: 'Yuqori nuqta',
    pair: { src: img('alt/barbell-curl.webp'), phase: 'Pastki nuqta' },
    alt: 'Shtanga bilan bitseps, yuqori nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'biceps', name: 'Bitseps', x: 44.5, y: 30, side: 'l', ly: 30 },
      { key: 'brachioradialis', name: 'Yelka-bilak', x: 48, y: 30, side: 'r', ly: 30 },
    ],
    checks: [
      { text: 'Tirsaklar tana yonida', x: 43, y: 35, side: 'l', ly: 46 },
      { text: 'Bilak to‘g‘ri', x: 51, y: 25, side: 'r', ly: 12 },
      { text: 'Tana orqaga egilmaydi', x: 39, y: 40, side: 'r', ly: 56 },
    ],
  },
  'db-curl': {
    src: img('db-curl.webp'),
    phase: 'Yuqori nuqta',
    pair: { src: img('alt/db-curl.webp'), phase: 'Pastki nuqta' },
    alt: 'Gantel bilan bitseps, yuqori nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'biceps', name: 'Bitseps', x: 48.5, y: 29, side: 'l', ly: 30 },
      { key: 'brachialis', name: 'Brakhialis', x: 46, y: 32.5, side: 'r', ly: 36 },
    ],
    checks: [
      { text: 'Kaft yelkaga qaragan', x: 55, y: 26, side: 'r', ly: 14 },
      { text: 'Tirsak tana yonida', x: 47, y: 35, side: 'l', ly: 48 },
      { text: 'Silkinmasdan', x: 46, y: 41, side: 'r', ly: 58 },
    ],
  },
  'hammer-curl': {
    src: img('hammer-curl.webp'),
    phase: 'Boshlang‘ich holat',
    pair: { src: img('alt/hammer-curl.webp'), phase: 'Yuqori nuqta' },
    alt: 'Bolg‘a bukish, boshlang‘ich holat: gantel neytral ushlangan, kaft songa qaragan; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'biceps', name: 'Bitseps', x: 46, y: 31, side: 'r', ly: 26 },
      { key: 'brachialis', name: 'Brakhialis', x: 46, y: 37, side: 'l', ly: 34 },
      { key: 'brachioradialis', name: 'Yelka-bilak', x: 47.5, y: 45, side: 'r', ly: 44 },
    ],
    checks: [
      { text: 'Kaftlar bir-biriga qaragan', x: 50, y: 51, side: 'r', ly: 58 },
      { text: 'Tirsak tana yonida', x: 46, y: 41, side: 'l', ly: 48 },
      { text: 'Tana tik', x: 51, y: 34, side: 'l', ly: 20 },
    ],
  },
  'incline-curl': {
    src: img('incline-curl.webp'),
    phase: 'Yuqori nuqta',
    pair: { src: img('alt/incline-curl.webp'), phase: 'Pastki nuqta' },
    alt: 'Qiya skameykada bitseps, yuqori nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'biceps', name: 'Bitseps', x: 22, y: 48, side: 'r', ly: 58 },
      { key: 'brachialis', name: 'Brakhialis', x: 19.5, y: 51.5, side: 'r', ly: 72 },
    ],
    checks: [
      { text: 'Skameyka ~45–60°', x: 10, y: 32, side: 'l', ly: 24 },
      { text: 'Yelka pastga osilgan, qimirlamaydi', x: 22, y: 45, side: 'r', ly: 22 },
    ],
  },
  'cable-curl': {
    src: img('cable-curl.webp'),
    phase: 'Yuqori nuqta',
    pair: { src: img('alt/cable-curl.webp'), phase: 'Pastki nuqta' },
    alt: 'Blokda bitseps, yuqori nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'biceps', name: 'Bitseps', x: 39.5, y: 29, side: 'l', ly: 30 },
      { key: 'brachialis', name: 'Brakhialis', x: 37.5, y: 33.5, side: 'l', ly: 44 },
    ],
    checks: [
      { text: 'Tirsaklar tana yonida', x: 37, y: 37, side: 'l', ly: 60 },
      { text: 'Tutqich yelka sathigacha', x: 46.5, y: 20, side: 'r', ly: 14 },
      { text: 'Tana tik', x: 34, y: 40, side: 'r', ly: 58 },
    ],
  },
  pushdown: {
    src: img('pushdown.webp'),
    phase: 'Pastki nuqta',
    pair: { src: img('alt/pushdown.webp'), phase: 'Boshlang‘ich holat' },
    alt: 'Blokda triseps, pastki nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'tricepsLateral', name: 'Triseps: tashqi', x: 41, y: 39, side: 'l', ly: 36 },
      { key: 'tricepsLong', name: 'Triseps: uzun', x: 39.5, y: 44, side: 'l', ly: 50 },
    ],
    checks: [
      { text: 'Tirsaklar tanaga yopishgan', x: 41, y: 45, side: 'r', ly: 30 },
      { text: 'Qo‘llar to‘liq yozilgan', x: 42, y: 53, side: 'r', ly: 46 },
      { text: 'Tana tik yoki biroz oldinga, qorin tarang', x: 45, y: 46, side: 'l', ly: 66 },
    ],
  },
  'overhead-extension': {
    src: img('overhead-extension.webp'),
    phase: 'Pastki nuqta',
    pair: { src: img('alt/overhead-extension.webp'), phase: 'Yuqori nuqta' },
    alt: 'Bosh ortidan triseps, pastki nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'tricepsLong', name: 'Triseps: uzun', x: 48.5, y: 27, side: 'r', ly: 22 },
      { key: 'tricepsMedial', name: 'Triseps: ichki', x: 49.5, y: 20.5, side: 'r', ly: 38 },
    ],
    checks: [
      { text: 'Tirsaklar tepaga, bosh yonida', x: 51, y: 18, side: 'l', ly: 10 },
      { text: 'Gantel bosh orqasiga tushadi', x: 38, y: 32, side: 'l', ly: 30 },
      { text: 'Qovurg‘alar pastda', x: 50, y: 40, side: 'r', ly: 56 },
    ],
  },
  'skull-crusher': {
    src: img('skull-crusher.webp'),
    phase: 'Pastki nuqta',
    pair: { src: img('alt/skull-crusher.webp'), phase: 'Yuqori nuqta' },
    alt: 'Fransuzcha jim, pastki nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'tricepsLateral', name: 'Triseps: tashqi', x: 33, y: 52, side: 'l', ly: 36 },
      { key: 'tricepsLong', name: 'Triseps: uzun', x: 30, y: 57, side: 'r', ly: 40 },
    ],
    checks: [
      { text: 'Shtanga bosh tepasi ortiga tushadi', x: 13, y: 48, side: 'l', ly: 22 },
      { text: 'Tirsaklar tepaga, yoyilmaydi', x: 30, y: 48, side: 'r', ly: 24 },
      { text: 'Oyoqlar polda', x: 82, y: 89, side: 'r', ly: 84 },
    ],
  },
  'close-grip-bench': {
    src: img('close-grip-bench.webp'),
    phase: 'Pastki nuqta',
    pair: { src: img('alt/close-grip-bench.webp'), phase: 'Yuqori nuqta' },
    alt: 'Tor ushlab yotib jim, pastki nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'tricepsLateral', name: 'Triseps', x: 37, y: 68, side: 'r', ly: 56 },
      { key: 'pecUpper', name: 'Ko‘krak (yuqori)', x: 30, y: 58, side: 'r', ly: 40 },
    ],
    checks: [
      { text: 'Ushlash yelka kengligida', x: 41, y: 55, side: 'l', ly: 24 },
      { text: 'Tirsak tanaga yaqin, ~20–30°', x: 43, y: 68, side: 'l', ly: 80 },
      { text: 'Oyoqlar polda', x: 80, y: 88, side: 'r', ly: 84 },
    ],
  },
  'bench-dip': {
    src: img('bench-dip.webp'),
    phase: 'Pastki nuqta',
    pair: { src: img('alt/bench-dip.webp'), phase: 'Yuqori nuqta' },
    alt: 'Skameykada orqa tayanch, pastki nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'tricepsLateral', name: 'Triseps', x: 31, y: 49.5, side: 'l', ly: 40 },
      { key: 'deltAnt', name: 'Old delta', x: 41, y: 49.5, side: 'r', ly: 36 },
    ],
    checks: [
      { text: 'Qo‘llar skameyka chetida', x: 32, y: 68, side: 'l', ly: 62 },
      { text: 'Yelka pol bilan parallel', x: 31, y: 50, side: 'l', ly: 24 },
      { text: 'Orqa skameykaga yaqin', x: 34, y: 63, side: 'r', ly: 54 },
      { text: 'Oyoqlar oldinda, tovon yerda', x: 86, y: 86, side: 'r', ly: 70 },
    ],
  },
  plank: {
    src: img('plank.webp'),
    phase: 'Ushlab turish',
    alt: 'Planka, ushlab turish: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'rectusAbdominis', name: 'Qorin to‘g‘ri mushagi', x: 64, y: 84, side: 'l', ly: 60 },
      { key: 'externalOblique', name: 'Qiyshiq mushaklar', x: 62, y: 81.5, side: 'r', ly: 58 },
    ],
    checks: [
      { text: 'Tirsak yelka ostida', x: 76, y: 91, side: 'r', ly: 62 },
      { text: 'Boshdan tovongacha bir chiziq', x: 50, y: 78, side: 'l', ly: 44 },
      { text: 'Bel osilmaydi, tos ko‘tarilmaydi', x: 57, y: 77.5, side: 'r', ly: 44 },
    ],
  },
  'hanging-leg-raise': {
    src: img('hanging-leg-raise.webp'),
    phase: 'Yuqori nuqta',
    pair: { src: img('alt/hanging-leg-raise.webp'), phase: 'Pastki nuqta' },
    alt: 'Turnikda oyoq ko‘tarish, yuqori nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'rectusAbdominis', name: 'Qorin to‘g‘ri mushagi', x: 41, y: 42, side: 'r', ly: 30 },
      { key: 'iliopsoas', name: 'Son bukuvchi', x: 40.5, y: 48, side: 'l', ly: 56 },
      { key: 'externalOblique', name: 'Qiyshiq mushaklar', x: 37.5, y: 43, side: 'l', ly: 40 },
    ],
    checks: [
      { text: 'Qo‘llar to‘g‘ri, yelka faol', x: 37, y: 12, side: 'r', ly: 10 },
      { text: 'Oyoqlar to‘g‘ri, gorizontal', x: 62, y: 47, side: 'r', ly: 50 },
      { text: 'Silkinmasdan, tana tik', x: 34, y: 30, side: 'l', ly: 22 },
    ],
  },
  'cable-crunch': {
    src: img('cable-crunch.webp'),
    phase: 'Qisqargan holat',
    pair: { src: img('alt/cable-crunch.webp'), phase: 'Boshlang‘ich holat' },
    alt: 'Blokda press, qisqargan holat: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'rectusAbdominis', name: 'Qorin to‘g‘ri mushagi', x: 42, y: 58, side: 'l', ly: 40 },
      { key: 'externalOblique', name: 'Qiyshiq mushaklar', x: 34, y: 53, side: 'l', ly: 56 },
    ],
    checks: [
      { text: 'Arqon boshga yaqin ushlangan', x: 60, y: 53, side: 'r', ly: 22 },
      { text: 'Qovurg‘a tosga tomon bukilgan', x: 46, y: 50, side: 'r', ly: 44 },
      { text: 'Tos tizza ustida qimirlamaydi', x: 35, y: 64, side: 'l', ly: 72 },
    ],
  },
  crunch: {
    src: img('crunch.webp'),
    phase: 'Yuqori nuqta',
    pair: { src: img('alt/crunch.webp'), phase: 'Pastki nuqta' },
    alt: 'Pressga qisqarish, yuqori nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'rectusAbdominis', name: 'Qorin to‘g‘ri mushagi', x: 47, y: 80, side: 'r', ly: 50 },
      { key: 'externalOblique', name: 'Qiyshiq mushaklar', x: 40, y: 83, side: 'l', ly: 44 },
    ],
    checks: [
      { text: 'Kuraklar yerdan ko‘tarilgan', x: 24, y: 73, side: 'l', ly: 85 },
      { text: 'Bel yerda qoladi', x: 46, y: 87, side: 'r', ly: 62 },
      { text: 'Tizzalar bukilgan, oyoq yerda', x: 80, y: 87, side: 'r', ly: 80 },
    ],
  },
  // <auto> scripts/images/place.py — generatsiya qilingan va tekshirilgan rasmlar (yorliqlar EMG ro'yxatida)
  'assisted-pull-up': {
    src: img('assisted-pull-up.webp'),
    phase: 'Yuqori nuqta',
    alt: 'Gravitronda tortilish, yuqori nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    pair: { src: img('alt/assisted-pull-up.webp'), phase: 'Boshlang‘ich holat' },
  },
  'ball-leg-curl': {
    src: img('ball-leg-curl.webp'),
    phase: 'Qisqargan holat',
    alt: 'Fitbolda oyoq bukish, qisqargan holat: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    pair: { src: img('alt/ball-leg-curl.webp'), phase: 'Boshlang‘ich holat' },
  },
  'banded-lateral-walk': {
    src: img('banded-lateral-walk.webp'),
    phase: 'Qisqargan holat',
    alt: 'Mini-lenta bilan yonga yurish, qisqargan holat: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    pair: { src: img('alt/banded-lateral-walk.webp'), phase: 'Boshlang‘ich holat' },
  },
  butterfly: {
    src: img('butterfly.webp'),
    phase: 'Cho‘zilgan holat',
    pair: { src: img('alt/butterfly.webp'), phase: 'Chuqurroq holat' },
    alt: 'Kapalak, cho‘zilgan holat: to‘g‘ri texnika; cho‘ziladigan mushaklar lime rangda',
  },
  'cable-kickback': {
    src: img('cable-kickback.webp'),
    phase: 'Yuqori nuqta',
    alt: 'Blokda oyoqni orqaga uzatish, yuqori nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    pair: { src: img('alt/cable-kickback.webp'), phase: 'Boshlang‘ich holat' },
  },
  'cat-cow': {
    src: img('cat-cow.webp'),
    phase: '«Mushuk» holati',
    alt: 'Mushuk–sigir, «mushuk» holati: to‘g‘ri texnika; cho‘ziladigan mushaklar lime rangda',
    pair: { src: img('alt/cat-cow.webp'), phase: '«Sigir» holati' },
  },
  'childs-pose': {
    src: img('childs-pose.webp'),
    phase: 'Cho‘zilgan holat',
    pair: { src: img('alt/childs-pose.webp'), phase: 'Boshlang‘ich holat' },
    alt: 'Bola pozasi, cho‘zilgan holat: to‘g‘ri texnika; cho‘ziladigan mushaklar lime rangda',
  },
  clamshell: {
    src: img('clamshell.webp'),
    phase: 'Yuqori nuqta',
    alt: '«Chig‘anoq», yuqori nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    pair: { src: img('alt/clamshell.webp'), phase: 'Boshlang‘ich holat' },
  },
  'fire-hydrant': {
    src: img('fire-hydrant.webp'),
    phase: 'Yuqori nuqta',
    alt: 'Tizzani yonga ko‘tarish, yuqori nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    pair: { src: img('alt/fire-hydrant.webp'), phase: 'Boshlang‘ich holat' },
  },
  'glute-kickback': {
    src: img('glute-kickback.webp'),
    phase: 'Yuqori nuqta',
    alt: 'To‘rt oyoqlab orqaga tepish, yuqori nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    pair: { src: img('alt/glute-kickback.webp'), phase: 'Boshlang‘ich holat' },
  },
  'hamstring-stretch': {
    src: img('hamstring-stretch.webp'),
    phase: 'Cho‘zilgan holat',
    alt: 'Son orqasini cho‘zish, cho‘zilgan holat: to‘g‘ri texnika; cho‘ziladigan mushaklar lime rangda',
    pair: { src: img('alt/hamstring-stretch.webp'), phase: 'Boshlang‘ich holat' },
  },
  'hip-flexor-stretch': {
    // asosiy kadrda yorug'lik old (bo'shashgan) oyoqda edi — to'g'ri yoritilgan kadr qoldi (2026-11 auditi, Flow-6 da qayta)
    src: img('alt/hip-flexor-stretch.webp'),
    phase: 'Tiz cho‘kib turish',
    alt: 'Tiz cho‘kib son bukuvchisini cho‘zish: orqa oyoq tizzasi yerda, tos tik; cho‘ziladigan mushaklar (orqa oyoq son oldi va tos oldi) lime rangda',
  },
  'neck-stretch': {
    src: img('neck-stretch.webp'),
    phase: 'Cho‘zilgan holat',
    alt: 'Bo‘yinni yonga cho‘zish, cho‘zilgan holat: to‘g‘ri texnika; cho‘ziladigan mushaklar lime rangda',
    pair: { src: img('alt/neck-stretch.webp'), phase: 'Boshlang‘ich holat' },
  },
  'quad-stretch': {
    src: img('quad-stretch.webp'),
    phase: 'Cho‘zilgan holat',
    alt: 'Tik turib son oldini cho‘zish, cho‘zilgan holat: to‘g‘ri texnika; cho‘ziladigan mushaklar lime rangda',
    pair: { src: img('alt/quad-stretch.webp'), phase: 'Boshlang‘ich holat' },
  },
  'reverse-crunch': {
    src: img('reverse-crunch.webp'),
    phase: 'Qisqargan holat',
    pair: { src: img('alt/reverse-crunch.webp'), phase: 'Boshlang‘ich holat' },
    alt: 'Teskari qisqarish, qisqargan holat: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
  },
  'reverse-lunge': {
    src: img('reverse-lunge.webp'),
    phase: 'Pastki nuqta',
    pair: { src: img('alt/reverse-lunge.webp'), phase: 'Boshlang‘ich holat' },
    alt: 'Orqaga hamla, pastki nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
  },
  'side-leg-raise': {
    src: img('side-leg-raise.webp'),
    phase: 'Yuqori nuqta',
    alt: 'Yonboshlab oyoq ko‘tarish, yuqori nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    pair: { src: img('alt/side-leg-raise.webp'), phase: 'Boshlang‘ich holat' },
  },
  'single-leg-bridge': {
    src: img('single-leg-bridge.webp'),
    phase: 'Yuqori nuqta',
    pair: { src: img('alt/single-leg-bridge.webp'), phase: 'Boshlang‘ich holat' },
    alt: 'Bir oyoqda ko‘prikcha, yuqori nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
  },
  'sumo-squat': {
    src: img('sumo-squat.webp'),
    phase: 'Pastki nuqta',
    alt: 'Sumo o‘tirish, pastki nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    pair: { src: img('alt/sumo-squat.webp'), phase: 'Boshlang‘ich holat' },
  },
  superman: {
    src: img('superman.webp'),
    phase: 'Yuqori nuqta',
    alt: '«Supermen», yuqori nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    pair: { src: img('alt/superman.webp'), phase: 'Boshlang‘ich holat' },
  },
  'supine-twist': {
    src: img('supine-twist.webp'),
    phase: 'Cho‘zilgan holat',
    alt: 'Yotib burilish, cho‘zilgan holat: to‘g‘ri texnika; cho‘ziladigan mushaklar lime rangda',
    pair: { src: img('alt/supine-twist.webp'), phase: 'Boshlang‘ich holat' },
  },
  'thread-needle': {
    src: img('thread-needle.webp'),
    phase: 'Pastki holat',
    alt: 'Ignaga ip o‘tkazish, pastki holat: to‘g‘ri texnika; cho‘ziladigan mushaklar lime rangda',
    pair: { src: img('alt/thread-needle.webp'), phase: 'Ochilgan holat' },
  },
  'wall-sit': {
    src: img('wall-sit.webp'),
    phase: 'Ushlab turish',
    pair: { src: img('alt/wall-sit.webp'), phase: 'Boshlang‘ich holat' },
    alt: 'Devorga suyanib o‘tirish, ushlab turish: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
  },
  'dead-bug': {
    src: img('dead-bug.webp'),
    phase: 'Boshlang‘ich holat',
    pair: { src: img('alt/dead-bug.webp'), phase: 'Cho‘zilgan holat' },
    alt: '«O‘lik qo‘ng‘iz», boshlang‘ich holat: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    labels: [
      { key: 'rectusAbdominis', name: 'Qorin to‘g‘ri mushagi', x: 42, y: 66, side: 'r', ly: 74 },
      { key: 'iliopsoas', name: 'Son bukuvchi', x: 52, y: 55, side: 'r', ly: 58 },
    ],
    checks: [
      { text: 'Qo‘llar tik yuqoriga', x: 30, y: 38, side: 'l', ly: 22 },
      { text: 'Son tik, tizza 90°', x: 57, y: 44, side: 'r', ly: 28 },
      { text: 'Bel polga bosilgan', x: 45, y: 73, side: 'l', ly: 86 },
    ],
  },
  'bird-dog': {
    src: img('bird-dog.webp'),
    phase: 'Cho‘zilgan holat',
    alt: '«Qush-it», cho‘zilgan holat: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    pair: { src: img('alt/bird-dog.webp'), phase: 'Boshlang‘ich holat' },
  },
  'hip-abduction': {
    src: img('hip-abduction.webp'),
    phase: 'Ochilgan holat',
    alt: 'Trenajyorda sonni ochish, ochilgan holat: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    pair: { src: img('alt/hip-abduction.webp'), phase: 'Boshlang‘ich holat' },
  },
  'straight-arm-pulldown': {
    src: img('straight-arm-pulldown.webp'),
    phase: 'Pastki nuqta',
    alt: 'Blokda to‘g‘ri qo‘l bilan pastga tortish, pastki nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    pair: { src: img('alt/straight-arm-pulldown.webp'), phase: 'Boshlang‘ich holat' },
  },
  'lying-leg-curl': {
    src: img('lying-leg-curl.webp'),
    phase: 'Bukilgan holat',
    alt: 'Yotib oyoq bukish, bukilgan holat: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    pair: { src: img('alt/lying-leg-curl.webp'), phase: 'Boshlang‘ich holat' },
  },
  'db-lunge': {
    src: img('db-lunge.webp'),
    phase: 'Pastki nuqta',
    alt: 'Gantel bilan oldinga hamla, pastki nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    pair: { src: img('alt/db-lunge.webp'), phase: 'Boshlang‘ich holat' },
  },
  'cable-overhead-extension': {
    src: img('cable-overhead-extension.webp'),
    phase: 'Pastki nuqta',
    pair: { src: img('alt/cable-overhead-extension.webp'), phase: 'Yuqori nuqta' },
    alt: 'Blokda bosh ortidan triseps, pastki nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
  },
  'jump-squat': {
    src: img('jump-squat.webp'),
    phase: 'Sakrash',
    alt: 'Sakrab o‘tirib-turish, sakrash: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    pair: { src: img('alt/jump-squat.webp'), phase: 'Pastki nuqta' },
  },
  'side-plank': {
    src: img('side-plank.webp'),
    phase: 'Ushlab turish',
    alt: 'Yon planka, ushlab turish: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    pair: { src: img('alt/side-plank.webp'), phase: 'Boshlang‘ich holat' },
  },
  'cable-pull-through': {
    src: img('cable-pull-through.webp'),
    phase: 'Pastki nuqta',
    alt: 'Blokda oyoq orasidan tortish, pastki nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    pair: { src: img('alt/cable-pull-through.webp'), phase: 'Boshlang‘ich holat' },
  },
  't-bar-row': {
    src: img('t-bar-row.webp'),
    phase: 'Pastki nuqta',
    pair: { src: img('alt/t-bar-row.webp'), phase: 'Yuqori nuqta' },
    alt: 'T-shtanga tortish, pastki nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
  },
  'calf-stretch': {
    src: img('calf-stretch.webp'),
    phase: 'Cho‘zilgan holat',
    alt: 'Boldirni devorda cho‘zish, cho‘zilgan holat: to‘g‘ri texnika; cho‘ziladigan mushaklar lime rangda',
    pair: { src: img('alt/calf-stretch.webp'), phase: 'Boshlang‘ich holat' },
  },
  'doorway-chest': {
    src: img('doorway-chest.webp'),
    phase: 'Cho‘zilgan holat',
    alt: 'Eshik romida ko‘krakni cho‘zish, cho‘zilgan holat: to‘g‘ri texnika; cho‘ziladigan mushaklar lime rangda',
    pair: { src: img('alt/doorway-chest.webp'), phase: 'Boshlang‘ich holat' },
  },
  cobra: {
    src: img('cobra.webp'),
    phase: 'Yuqori holat',
    alt: 'Kobra, yuqori holat: to‘g‘ri texnika; cho‘ziladigan mushaklar lime rangda',
    pair: { src: img('alt/cobra.webp'), phase: 'Boshlang‘ich holat' },
  },
  pigeon: {
    src: img('pigeon.webp'),
    phase: 'Cho‘zilgan holat',
    alt: 'Kaptar pozasi, cho‘zilgan holat: to‘g‘ri texnika; cho‘ziladigan mushaklar lime rangda',
    pair: { src: img('alt/pigeon.webp'), phase: 'Chuqurroq holat' },
  },
  'reverse-pec-deck': {
    src: img('reverse-pec-deck.webp'),
    phase: 'Ochilgan holat',
    alt: 'Batterflayda orqa delta, ochilgan holat: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    pair: { src: img('alt/reverse-pec-deck.webp'), phase: 'Boshlang‘ich holat' },
  },
  'db-reverse-fly': {
    src: img('db-reverse-fly.webp'),
    phase: 'Yuqori nuqta',
    alt: 'Engashib gantel yoyish (orqa delta), yuqori nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    pair: { src: img('alt/db-reverse-fly.webp'), phase: 'Boshlang‘ich holat' },
  },
  'sumo-deadlift': {
    src: img('sumo-deadlift.webp'),
    phase: 'Pastki nuqta',
    alt: 'Sumo o‘lik tortish, pastki nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    pair: { src: img('alt/sumo-deadlift.webp'), phase: 'Yuqori nuqta' },
  },
  'down-dog': { src: img('down-dog.webp'), phase: 'Cho‘zilgan holat', alt: 'Pastga qaragan it, cho‘zilgan holat: to‘g‘ri texnika; cho‘ziladigan mushaklar lime rangda' },
  'single-leg-rdl': {
    src: img('single-leg-rdl.webp'),
    phase: 'Pastki nuqta',
    alt: 'Bir oyoqda rumincha tortish, pastki nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    pair: { src: img('alt/single-leg-rdl.webp'), phase: 'Boshlang‘ich holat' },
  },
  'lateral-lunge': {
    src: img('lateral-lunge.webp'),
    phase: 'Pastki nuqta',
    alt: 'Yonga hamla, pastki nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    pair: { src: img('alt/lateral-lunge.webp'), phase: 'Boshlang‘ich holat' },
  },
  'incline-push-up': {
    src: img('incline-push-up.webp'),
    phase: 'Pastki nuqta',
    alt: 'Qiya otjimaniya (skameyka yoki stolga), pastki nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    pair: { src: img('alt/incline-push-up.webp'), phase: 'Yuqori nuqta' },
  },
  'knee-push-up': {
    src: img('knee-push-up.webp'),
    phase: 'Pastki nuqta',
    alt: 'Tizzada otjimaniya, pastki nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    pair: { src: img('alt/knee-push-up.webp'), phase: 'Boshlang‘ich holat' },
  },
  'band-row': {
    src: img('band-row.webp'),
    phase: 'Qisqargan holat',
    alt: 'O‘tirib rezina lentani tortish, qisqargan holat: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    pair: { src: img('alt/band-row.webp'), phase: 'Boshlang‘ich holat' },
  },
  'bicycle-crunch': {
    src: img('bicycle-crunch.webp'),
    phase: 'Qisqargan holat',
    alt: '«Velosiped», qisqargan holat: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    pair: { src: img('alt/bicycle-crunch.webp'), phase: 'Ikkinchi tomon' },
  },
  'hip-adduction': {
    src: img('hip-adduction.webp'),
    phase: 'Yopilgan holat',
    alt: 'Trenajyorda sonni yopish, yopilgan holat: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    pair: { src: img('alt/hip-adduction.webp'), phase: 'Boshlang‘ich holat' },
  },
  'ab-wheel': {
    src: img('ab-wheel.webp'),
    phase: 'Cho‘zilgan holat',
    alt: 'Rolikda press, cho‘zilgan holat: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    pair: { src: img('alt/ab-wheel.webp'), phase: 'Boshlang‘ich holat' },
  },
  'cross-body-shoulder': {
    src: img('cross-body-shoulder.webp'),
    phase: 'Cho‘zilgan holat',
    alt: 'Qo‘lni ko‘krak oldidan tortish, cho‘zilgan holat: to‘g‘ri texnika; cho‘ziladigan mushaklar lime rangda',
    pair: { src: img('alt/cross-body-shoulder.webp'), phase: 'Boshlang‘ich holat' },
  },
  'figure-four': {
    src: img('figure-four.webp'),
    phase: 'Cho‘zilgan holat',
    alt: '«4» raqami, cho‘zilgan holat: to‘g‘ri texnika; cho‘ziladigan mushaklar lime rangda',
    pair: { src: img('alt/figure-four.webp'), phase: 'Boshlang‘ich holat' },
  },
  'preacher-curl': {
    src: img('preacher-curl.webp'),
    phase: 'Yuqori nuqta',
    alt: 'Skott skameykasida bitseps, yuqori nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    pair: { src: img('alt/preacher-curl.webp'), phase: 'Boshlang‘ich holat' },
  },
  'curtsy-lunge': {
    src: img('curtsy-lunge.webp'),
    phase: 'Pastki nuqta',
    alt: 'Reverans hamla, pastki nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    pair: { src: img('alt/curtsy-lunge.webp'), phase: 'Boshlang‘ich holat' },
  },
  'nordic-curl': {
    src: img('nordic-curl.webp'),
    phase: 'Tushish',
    alt: 'Nordik bukilish, tushish: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    pair: { src: img('alt/nordic-curl.webp'), phase: 'Boshlang‘ich holat' },
  },
  'hanging-knee-raise': {
    src: img('hanging-knee-raise.webp'),
    phase: 'Yuqori nuqta',
    alt: 'Turnikda tizza ko‘tarish, yuqori nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    pair: { src: img('alt/hanging-knee-raise.webp'), phase: 'Boshlang‘ich holat' },
  },
  'mountain-climber': {
    src: img('mountain-climber.webp'),
    phase: 'Qisqargan holat',
    alt: '«Alpinist», qisqargan holat: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    pair: { src: img('alt/mountain-climber.webp'), phase: 'Ikkinchi oyoq' },
  },
  'pallof-press': {
    src: img('pallof-press.webp'),
    phase: 'Qo‘llar oldinda',
    alt: 'Pallof press (burilishga qarshi), qo‘llar oldinda: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    pair: { src: img('alt/pallof-press.webp'), phase: 'Boshlang‘ich holat' },
  },
  'seated-calf-raise': {
    src: img('seated-calf-raise.webp'),
    phase: 'Yuqori nuqta',
    alt: 'O‘tirib boldir ko‘tarish, yuqori nuqta: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    pair: { src: img('alt/seated-calf-raise.webp'), phase: 'Pastki nuqta' },
  },
  'farmers-carry': {
    src: img('farmers-carry.webp'),
    phase: 'Yurish',
    alt: 'Fermer yurishi, yurish: to‘g‘ri texnika; ishlayotgan mushaklar lime rangda yonmoqda',
    pair: { src: img('alt/farmers-carry.webp'), phase: 'Keyingi qadam' },
  },
  // </auto>
};
