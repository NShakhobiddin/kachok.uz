// Mushaklar, jihozlar, jarohatlar va sog‘liq foydalari katalogi.
import type { BenefitId, EquipmentId, Injury, MuscleGroup, MuscleId } from '../types';
import type { IconName } from '../components/ui/Icon';

/** asosiy mushak guruhi — hajm va set mantig‘i uchun; kardioda asosiy mushak yo‘q (undefined) */
export const primaryGroup = (ex: { primary: MuscleId[] }): MuscleGroup | undefined => (ex.primary.length ? MUSCLES[ex.primary[0]].group : undefined);
/** ko‘rsatish uchun mushaklar: kardioda asosiy mushak yo‘q — ishlaydiganlari (secondary) */
export const shownMuscles = (ex: { primary: MuscleId[]; secondary: MuscleId[] }): MuscleId[] => (ex.primary.length ? ex.primary : ex.secondary);

export const MUSCLES: Record<MuscleId, { name: string; group: MuscleGroup; view: 'front' | 'back' }> = {
  chest: { name: "Ko‘krak", group: 'chest', view: 'front' },
  frontDelts: { name: 'Old delta', group: 'shoulders', view: 'front' },
  sideDelts: { name: "O‘rta delta", group: 'shoulders', view: 'front' },
  rearDelts: { name: 'Orqa delta', group: 'shoulders', view: 'back' },
  biceps: { name: 'Bitseps', group: 'biceps', view: 'front' },
  triceps: { name: 'Triseps', group: 'triceps', view: 'back' },
  forearms: { name: 'Bilak', group: 'biceps', view: 'front' },
  traps: { name: 'Trapetsiya', group: 'back', view: 'back' },
  lats: { name: 'Keng orqa (qanotlar)', group: 'back', view: 'back' },
  upperBack: { name: "Orqa o‘rtasi", group: 'back', view: 'back' },
  lowerBack: { name: 'Bel', group: 'core', view: 'back' },
  abs: { name: 'Qorin pressi', group: 'core', view: 'front' },
  obliques: { name: 'Qiyshiq mushaklar', group: 'core', view: 'front' },
  glutes: { name: 'Dumba', group: 'glutes', view: 'back' },
  quads: { name: 'Son oldi (kvadritseps)', group: 'quads', view: 'front' },
  hamstrings: { name: 'Son orqasi', group: 'hamstrings', view: 'back' },
  adductors: { name: 'Son ichki qismi', group: 'quads', view: 'front' },
  calves: { name: 'Boldir', group: 'calves', view: 'back' },
};

export const GROUPS: Record<MuscleGroup, { name: string; muscles: MuscleId[] }> = {
  chest: { name: "Ko‘krak", muscles: ['chest'] },
  back: { name: 'Orqa', muscles: ['lats', 'upperBack', 'traps'] },
  shoulders: { name: 'Yelka', muscles: ['frontDelts', 'sideDelts', 'rearDelts'] },
  biceps: { name: 'Bitseps', muscles: ['biceps', 'forearms'] },
  triceps: { name: 'Triseps', muscles: ['triceps'] },
  quads: { name: 'Son oldi', muscles: ['quads', 'adductors'] },
  hamstrings: { name: 'Son orqasi', muscles: ['hamstrings'] },
  glutes: { name: 'Dumba', muscles: ['glutes'] },
  calves: { name: 'Boldir', muscles: ['calves'] },
  core: { name: 'Press va bel', muscles: ['abs', 'obliques', 'lowerBack'] },
};

export const GROUP_ORDER: MuscleGroup[] = ['chest', 'back', 'shoulders', 'biceps', 'triceps', 'quads', 'hamstrings', 'glutes', 'calves', 'core'];

/**
 * Haftalik set maqsadi (to‘g‘ridan-to‘g‘ri setlar). Pastki chegara — sezilarli o‘sish uchun minimal hajm,
 * yuqori — ko‘pchilik tiklana oladigan hajm (Schoenfeld 2017, Pelland 2026).
 */
/**
 * Haftalik hajm chegaralari (ishchi setlar; yordamchi mushakka 0.5 set — Pelland 2025), Renaissance Periodization:
 * MEV — o'sish uchun minimal, MAV — eng samarali oraliq, MRV — tiklana oladigan maksimum
 * (haftasiga 2 / 3 / 4 / 5+ marta mashq qilinganda). Bu murabbiylik baholari — individual farq katta,
 * shuning uchun dastur mushak bo'yicha fikr-mulohazaga qarab moslashadi.
 * Qoida: MRV (2 marta/hafta) ≥ MAV yuqori chegarasi ≥ WEEKLY_TARGET yuqori chegarasi. Orqa — RP: MRV ~25;
 * son orqasi — RP: MRV ~20; dumba — bu yerda o'tirish/tos bukilishi ham dumbaga asosiy set sifatida sanaladi,
 * shuning uchun RP ning to'g'ridan-to'g'ri ish uchun 4–12 MAV si o'rniga umumiy 8–16, MRV 16+.
 */
export const VOLUME_LANDMARKS: Record<MuscleGroup, { mev: number; mav: [number, number]; mrv: [number, number, number, number] }> = {
  chest: { mev: 6, mav: [12, 20], mrv: [20, 25, 30, 35] },
  back: { mev: 10, mav: [14, 22], mrv: [25, 28, 32, 35] },
  shoulders: { mev: 8, mav: [16, 22], mrv: [25, 30, 35, 40] },
  biceps: { mev: 8, mav: [14, 20], mrv: [20, 25, 30, 35] },
  triceps: { mev: 6, mav: [10, 14], mrv: [16, 20, 25, 30] },
  quads: { mev: 8, mav: [12, 18], mrv: [18, 22, 26, 30] },
  hamstrings: { mev: 4, mav: [10, 16], mrv: [20, 20, 22, 22] },
  glutes: { mev: 2, mav: [8, 16], mrv: [16, 20, 25, 30] },
  calves: { mev: 8, mav: [12, 16], mrv: [16, 20, 25, 30] },
  core: { mev: 2, mav: [10, 20], mrv: [25, 25, 25, 25] },
};

/** Mashq chastotasiga qarab MRV */
export const mrvAt = (g: MuscleGroup, perWeek: number) => VOLUME_LANDMARKS[g].mrv[Math.max(0, Math.min(3, perWeek - 2))];

export const WEEKLY_TARGET: Record<MuscleGroup, [number, number]> = {
  chest: [10, 20],
  back: [10, 22],
  shoulders: [8, 20],
  biceps: [6, 14],
  triceps: [6, 14],
  quads: [10, 18],
  hamstrings: [8, 16],
  glutes: [8, 16],
  calves: [6, 12],
  core: [6, 20],
};

export interface EquipmentInfo {
  id: EquipmentId;
  name: string;
  hint: string;
}

export const EQUIPMENT: EquipmentInfo[] = [
  { id: 'barbell', name: 'Shtanga', hint: 'Olimpik shtanga va disklar' },
  { id: 'rack', name: 'Shtanga ramasi', hint: "Stoyka yoki kvadrat rama — o‘tirish va jim uchun" },
  { id: 'bench', name: 'Skameyka', hint: "To‘g‘ri, gorizontal skameyka" },
  { id: 'inclineBench', name: 'Qiya skameyka', hint: 'Burchagi sozlanadigan skameyka' },
  { id: 'dumbbells', name: 'Gantellar', hint: "Turli og‘irlikdagi gantellar qatori" },
  { id: 'ezBar', name: 'EZ-shtanga', hint: 'Egri qisqa shtanga — bitseps va triseps uchun' },
  { id: 'kettlebell', name: 'Girya', hint: 'Bir yoki bir nechta girya' },
  { id: 'cable', name: 'Krossover (blok)', hint: "Balandligi o‘zgaradigan kabelli blok" },
  { id: 'latPulldown', name: 'Yuqori blok', hint: 'Orqa uchun tepadan tortish trenajyori' },
  { id: 'seatedRow', name: 'Pastki blok', hint: "O‘tirib gorizontal tortish trenajyori" },
  { id: 'smith', name: 'Smit mashinasi', hint: "Yo‘naltiruvchili shtanga" },
  { id: 'legPress', name: 'Oyoq press', hint: 'Platformani oyoq bilan itarish trenajyori' },
  { id: 'hackSquat', name: 'Gakk-mashina', hint: "Qiya yo‘naltiruvchida o‘tirish" },
  { id: 'legExtension', name: 'Oyoq yozish', hint: "O‘tirib tizzani yozish trenajyori" },
  { id: 'legCurl', name: 'Oyoq bukish', hint: 'Son orqa qismi uchun trenajyor' },
  { id: 'chestPress', name: "Ko‘krak press trenajyori", hint: "O‘tirib oldinga itarish" },
  { id: 'pecDeck', name: 'Batterflay', hint: "Qo‘llarni birlashtirish trenajyori" },
  { id: 'shoulderPress', name: 'Yelka press trenajyori', hint: 'Tepaga itarish trenajyori' },
  { id: 'hyperext', name: 'Giperekstenziya', hint: '45° bel va dumba stanogi' },
  { id: 'pullupBar', name: 'Turnik', hint: 'Tortilish uchun gorizontal tayoq' },
  { id: 'dipBars', name: 'Brusya', hint: 'Parallel tutqichlar' },
  { id: 'bands', name: 'Rezina lentalar', hint: 'Qarshilik lentalari' },
  { id: 'box', name: 'Platforma', hint: 'Step yoki mustahkam quti' },
  { id: 'cardio', name: 'Kardio', hint: "Yugurish yo‘lakchasi, velotrenajyor, eshkak" },
  { id: 'hipAbAd', name: 'Abduktor / adduktor', hint: "O‘tirib sonlarni ochish va yopish trenajyori" },
  { id: 'seatedCalf', name: "O‘tirib boldir trenajyori", hint: 'Tizza ustidagi yostiq bilan boldir ko‘tarish' },
  { id: 'assistedPullup', name: 'Gravitron', hint: 'Tortilish va brusda yordam beradigan trenajyor' },
  { id: 'preacher', name: 'Skott skameykasi', hint: 'Qo‘l yostiqqa tayanib bitseps bukish' },
  { id: 'tbar', name: 'T-shtanga', hint: 'Bir uchi qotirilgan shtanga yoki T-tortish trenajyori' },
  { id: 'abWheel', name: 'Press roligi', hint: 'Tutqichli g‘ildirak' },
  { id: 'fitball', name: 'Fitbol', hint: 'Katta gimnastik to‘p (55–75 sm)' },
  { id: 'miniBand', name: 'Mini-lenta', hint: 'Oyoqqa kiyiladigan halqa lenta' },
  // RepDB katalogi mashqlari uchun (dastur bu jihozlarni avtomatik tanlamaydi — faqat kutubxona va qo‘lda qo‘shish)
  { id: 'declineBench', name: 'Teskari qiya skameyka', hint: 'Bosh tomoni pastroq, oyoq qotiriladigan skameyka' },
  { id: 'trapBar', name: 'Trap-bar', hint: 'Olti burchakli shtanga — ichida turib ko‘tariladi' },
  { id: 'landmine', name: 'Landmayn', hint: 'Bir uchi polga qotirilgan shtanga' },
  { id: 'plates', name: 'Disk (blin)', hint: 'Shtanga diski qo‘lda ushlab ishlatiladi' },
  { id: 'trx', name: 'TRX (osma lentalar)', hint: 'Tepaga ilinadigan tutqichli lentalar' },
  { id: 'rings', name: 'Gimnastika halqalari', hint: 'Osma halqalar' },
  { id: 'bosu', name: 'BOSU', hint: 'Muvozanat uchun yarim shar' },
  { id: 'medBall', name: 'Tibbiy to‘p', hint: 'Og‘ir to‘p: slem-bol, uol-bol' },
  { id: 'battleRope', name: 'Jang arqoni', hint: 'Yo‘g‘on og‘ir arqon' },
  { id: 'sled', name: 'Chana (sled)', hint: 'Itariladigan yoki tortiladigan yuk aravasi' },
  { id: 'sandbag', name: 'Qum qop', hint: 'Tutqichli og‘ir qop' },
  { id: 'jumpRope', name: 'Arg‘amchi', hint: 'Sakrash arqoni' },
  { id: 'climbRope', name: 'Tirmashish arqoni', hint: 'Shiftga osilgan yo‘g‘on arqon' },
  { id: 'machine', name: 'Boshqa trenajyorlar', hint: 'Belt-squat, GHD, bitseps, triseps, boldir, yelka qisish va boshqa trenajyorlar' },
];

/** Katalogdan oldingi «To‘liq jihozlangan zal» (32 jihoz): shu ro'yxat to'liq bo'lgan eski profilga keyin qo'shilgan jihozlar ham beriladi */
const LEGACY_FULL_GYM: EquipmentId[] = ['barbell', 'rack', 'bench', 'inclineBench', 'dumbbells', 'ezBar', 'kettlebell', 'cable', 'latPulldown', 'seatedRow', 'smith', 'legPress', 'hackSquat', 'legExtension', 'legCurl', 'chestPress', 'pecDeck', 'shoulderPress', 'hyperext', 'pullupBar', 'dipBars', 'bands', 'box', 'cardio', 'hipAbAd', 'seatedCalf', 'assistedPullup', 'preacher', 'tbar', 'abWheel', 'fitball', 'miniBand'];
export function upgradeFullGym(eq: EquipmentId[]): EquipmentId[] {
  if (!LEGACY_FULL_GYM.every((id) => eq.includes(id))) return eq;
  return [...new Set([...eq, ...EQUIPMENT.map((e) => e.id)])];
}
/** Shtanga bor zalda disklar ham bor: «Oddiy zal» ro'yxatiga disk keyin qo'shildi — eski profilga ham bir marta beriladi */
export function addPlates(eq: EquipmentId[]): EquipmentId[] {
  return eq.includes('barbell') && !eq.includes('plates') ? [...eq, 'plates'] : eq;
}

export const EQUIPMENT_PRESETS: { id: string; name: string; desc: string; items: EquipmentId[] }[] = [
  {
    id: 'full',
    name: "To‘liq jihozlangan zal",
    desc: 'Shtanga, trenajyorlar, bloklar — hammasi bor',
    items: EQUIPMENT.map((e) => e.id),
  },
  {
    id: 'basic',
    name: 'Oddiy zal',
    desc: 'Shtanga, gantellar, asosiy trenajyorlar',
    items: ['barbell', 'plates', 'rack', 'bench', 'inclineBench', 'dumbbells', 'ezBar', 'cable', 'latPulldown', 'seatedRow', 'legPress', 'legCurl', 'legExtension', 'hipAbAd', 'pullupBar', 'dipBars', 'cardio'],
  },
  {
    id: 'home',
    name: 'Uy sharoiti',
    desc: 'Gantellar, skameyka, turnik, lentalar, fitbol',
    items: ['dumbbells', 'bench', 'inclineBench', 'pullupBar', 'bands', 'miniBand', 'fitball'],
  },
  {
    id: 'bodyweight',
    name: "Faqat o‘z vaznim",
    desc: 'Jihozsiz yoki faqat turnik',
    items: ['pullupBar'],
  },
];

/** Profil → «Jihozlar»: tez tanlash (bir bosishda butun ro'yxat). «Jihozsiz» — hech narsa, dastur o'z vazni bilan tuziladi */
export const EQUIPMENT_QUICK: { id: string; name: string; items: EquipmentId[] }[] = [
  { id: 'full', name: 'To‘liq zal', items: EQUIPMENT_PRESETS[0].items },
  { id: 'basic', name: 'Oddiy zal', items: EQUIPMENT_PRESETS[1].items },
  { id: 'home', name: 'Uyda', items: EQUIPMENT_PRESETS[2].items },
  { id: 'none', name: 'Jihozsiz', items: [] },
];

/** Profil → «Jihozlar»: 46 ta jihoz 4 guruhda, uy jihozlari birinchi (har jihoz faqat bitta guruhda) */
export const EQUIPMENT_GROUPS: { id: string; name: string; hint: string; items: EquipmentId[] }[] = [
  { id: 'home', name: 'Uy uchun', hint: 'Turnik, gantel, lenta, skameyka, fitbol', items: ['pullupBar', 'dumbbells', 'bands', 'miniBand', 'bench', 'inclineBench', 'kettlebell', 'dipBars', 'fitball'] },
  { id: 'bar', name: 'Shtanga va skameykalar', hint: 'Shtanga, disk, rama, EZ, trap-bar', items: ['barbell', 'plates', 'rack', 'ezBar', 'trapBar', 'landmine', 'declineBench', 'preacher'] },
  {
    id: 'machines',
    name: 'Trenajyorlar va bloklar',
    hint: 'Bloklar, oyoq press, smit, batterflay',
    items: ['cable', 'latPulldown', 'seatedRow', 'smith', 'legPress', 'hackSquat', 'legExtension', 'legCurl', 'chestPress', 'pecDeck', 'shoulderPress', 'hyperext', 'hipAbAd', 'seatedCalf', 'assistedPullup', 'tbar', 'machine'],
  },
  { id: 'func', name: 'Funksional va kardio', hint: 'Platforma, TRX, arqon, kardio', items: ['box', 'cardio', 'abWheel', 'trx', 'rings', 'bosu', 'medBall', 'battleRope', 'sled', 'sandbag', 'jumpRope', 'climbRope'] },
];

export const INJURIES: { id: Injury; name: string; note: string }[] = [
  { id: 'lowerBack', name: 'Bel', note: "Og‘ir o‘q yuklamasi va engashib ko‘tarish cheklanadi" },
  { id: 'knee', name: 'Tizza', note: "Chuqur o‘tirish va sakrashlar kamaytiriladi" },
  { id: 'shoulder', name: 'Yelka', note: 'Bosh ortidan va chuqur jim mashqlari olib tashlanadi' },
  { id: 'elbow', name: 'Tirsak', note: 'Fransuzcha jim kabi tirsakka og‘ir mashqlar almashtiriladi' },
  { id: 'wrist', name: "Bilak bo‘g‘imi", note: 'Gantel va neytral ushlash afzal' },
  { id: 'hip', name: "Tos-son bo‘g‘imi", note: "Chuqur bukilish va keng qadamlar kamaytiriladi" },
  { id: 'neck', name: "Bo‘yin", note: "Bo‘yinga bosim tushiradigan mashqlar chiqariladi" },
];

/** Tibbiy foydalar — tanadagi joylashuvi (old ko‘rinish siluetida, 0..100 x 0..220) */
export const BENEFITS: Record<BenefitId, { name: string; icon: IconName; x: number; y: number; text: string; source: string }> = {
  bone: {
    name: 'Suyak zichligi',
    icon: 'bone',
    x: 40,
    y: 116,
    text: "Og‘irlik suyakka bosim beradi va suyak hujayralari zichlikni oshiradi. 8 oylik og‘ir kuch mashqi bel umurtqalari zichligini +2,9% oshirgan.",
    source: 'watson2018',
  },
  heart: {
    name: 'Yurak va qon bosimi',
    icon: 'heart',
    x: 56,
    y: 62,
    text: "Muntazam kuch mashqlari qon bosimini pasaytiradi va yurak-qon tomir kasalliklari xavfini kamaytiradi.",
    source: 'cornelissen2013',
  },
  metabolic: {
    name: 'Qand va metabolizm',
    icon: 'drop',
    x: 62,
    y: 134,
    text: "Ishlayotgan mushak qondagi qandni insulinsiz ham so‘radi (GLUT4). Bu 2-tur diabet xavfini kamaytiradi va HbA1c ni pasaytiradi.",
    source: 'umpierre2011',
  },
  posture: {
    name: 'Qaddi-qomat',
    icon: 'spine',
    x: 50,
    y: 52,
    text: 'Gavdani tik ushlovchi mushaklar (kurak, bel, qorin va dumba) kuchaysa, uzoq o‘tirish va «bukchayish»dan keladigan noqulaylik kamayishi mumkin.',
    source: 'westcott2012',
  },
  backHealth: {
    name: 'Bel salomatligi',
    icon: 'spine',
    x: 50,
    y: 96,
    text: "Kuch va stabilizatsiya mashqlari surunkali bel og‘rig‘ida funksiyani eng yaxshi tiklaydigan usullar qatorida.",
    source: 'owen2020',
  },
  joints: {
    name: "Bo‘g‘imlar mustahkamligi",
    icon: 'joint',
    x: 40,
    y: 160,
    text: "Bo‘g‘im atrofidagi mushak va paylar kuchaysa, bo‘g‘im barqaror bo‘ladi va jarohat xavfi kamayadi.",
    source: 'acsm2026',
  },
  mood: {
    name: 'Kayfiyat va stress',
    icon: 'brain',
    x: 50,
    y: 14,
    text: "Kuch mashqlari depressiya alomatlarini sezilarli kamaytiradi va xavotirni pasaytiradi.",
    source: 'gordon2018',
  },
  longevity: {
    name: 'Uzoq umr',
    icon: 'pulse',
    x: 44,
    y: 66,
    text: "Haftasiga 30–60 daqiqa kuch mashqi umumiy o‘lim xavfini 10–17% ga kamaytiradi.",
    source: 'momma2022',
  },
  grip: {
    name: 'Qo‘l kuchi',
    icon: 'hand',
    x: 82,
    y: 118,
    text: "Kuchli qo‘l siqishi kundalik ishlarni yengillashtiradi va keksalikda mustaqil hayotga yordam beradi.",
    source: 'westcott2012',
  },
  balance: {
    name: 'Muvozanat',
    icon: 'balance',
    x: 58,
    y: 206,
    text: "Bir oyoqda bajariladigan mashqlar muvozanat va koordinatsiyani oshiradi — yiqilish xavfi kamayadi.",
    source: 'acsm2026',
  },
  core: {
    name: 'Tana markazi',
    icon: 'core',
    x: 50,
    y: 84,
    text: "Kuchli press va bel mushaklari umurtqani korset kabi ushlab, og‘ir ko‘tarishda belni himoya qiladi.",
    source: 'owen2020',
  },
  fatLoss: {
    name: "Yog‘ yoqish",
    icon: 'flame',
    x: 38,
    y: 88,
    text: "Mushak massasi oshsa, tinch holatdagi energiya sarfi ortadi; 10 haftalik kuch mashqi ~1,8 kg yog‘ni kamaytirgan.",
    source: 'westcott2012',
  },
};
