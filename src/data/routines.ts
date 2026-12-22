// Tayyor to'plamlar: zalda (butun tana, yuqori/pastki, itarish/tortish/oyoq…), uyda (kam jihoz bilan), tezkor (10–15 daqiqa),
// kardio, sog'liq uchun (shifokor va fizioterapevt tavsiyalariga asoslangan) va cho'zilish. Ayollar uchun tuzilganlari `women` bilan belgilanadi.
// Kuch to'plami oddiy mashg'ulot sifatida yoziladi (setlar, statistika); cho'zilish — taymerli rejimda.
// Yangi to'plamlar (zal, ayollar, tezkor, kardio…) — routineSets.ts da; bu faylda turlar, yordamchilar va avvalgi to'plamlar.
import { EXERCISE_MAP } from './exercises';
import { CATALOG_ON } from './katalog';
import { EXTRA_ROUTINES } from './routineSets';
import { retireRoutine } from './retired';
import type { EquipmentId, Exercise } from '../types';

export interface RoutineItem {
  id: string;
  /** uyda: setlar soni */
  sets?: number;
  /** uyda: takror (yoki vaqtli mashqda soniya) oralig'i */
  reps?: [number, number];
  /** cho'zilish: ushlash vaqti (berilmasa — mashqdagi hold) */
  sec?: number;
  /** shu mashq setlari orasidagi dam, soniya (berilmasa — to'plamniki) */
  rest?: number;
  /** 'linear' — har mashg'ulotda vazn qo'shiladi (5×5) */
  scheme?: 'linear';
}

/** Sog'liq uchun mashg'ulot: qaysi holat, kimning tavsiyasi, kimga mumkin emas va qachon to'xtash kerak */
export interface HealthInfo {
  /** holat: "Bel og'rig'i va umurtqa churrasi (grija)" */
  condition: string;
  /** asos: muallif yoki tashkilot, yil */
  source: string;
  who: string[];
  /** avval shifokor bilan maslahatlashing yoki bajarmang */
  caution: string[];
  /** darhol to'xtating */
  stop: string[];
  /** qancha va qancha vaqt */
  freq: string;
  /** mashqdan tashqari: yurish, tos tubi, nafas — matnli ko'rsatma */
  extras?: { title: string; text: string }[];
  /** mashg'ulot oxiridagi cho'zilish: shu holatga mos pozalar, afzalligi bo'yicha — birinchi ikkitasi chiqadi, qolgani zaxira (lib/bookends.ts) */
  cool: string[];
  /** keyin bajariladigan cho'zilish mashg'uloti */
  stretch?: string;
}

/** zal — zal jihozlari bilan; uyda — kam jihoz; tezkor — 15 daqiqagacha, jihozsiz; kardio; cho'zilish — taymerli; sog'liq — shifokor tavsiyalari */
export type RoutineKind = 'gym' | 'home' | 'express' | 'cardio' | 'stretch' | 'health';
/** qamrovi: tavsiya tanlash va kartadagi belgi uchun */
export type RoutineFocus = 'full' | 'upper' | 'lower' | 'push' | 'pull' | 'glutes' | 'arms' | 'core' | 'cardio';

export interface Routine {
  id: string;
  kind: RoutineKind;
  /** sog'liq uchun mashg'ulotlarda */
  health?: HealthInfo;
  title: string;
  /** qisqa tavsif: kimga va nima uchun */
  about: string;
  level: 1 | 2 | 3;
  /** shartli jihozlar (bo'lmasa mashg'ulot baribir ochiladi, kartada belgi chiqadi). Zal to'plamida bo'sh: mashqlar
   *  foydalanuvchining zalidagi jihozga qarab almashadi (lib/sets.ts → adaptRoutine) */
  needs: EquipmentId[];
  items: RoutineItem[];
  /** setlar orasidagi dam (soniya) */
  rest?: number;
  /** ayollar uchun tuzilgan: «Ayollar» toifasida ham chiqadi, ayol profilida birinchi tavsiya qilinadi */
  women?: boolean;
  /** erkaklar uchun tuzilgan (hozir — erkak sog'lig'i): faqat «Polvon» bo'limida, erkak profilida ko'rinadi.
   *  «Polvon»dagi umumiy to'plamlar (mushak, og'ir kuch, turnik…) — lib/sets.ts → MEN_PICKS */
  men?: boolean;
  /** asos: qaysi tavsiya, tadqiqot yoki uslub bo'yicha */
  basis?: string;
  focus?: RoutineFocus;
  /** onalik bosqichi: homiladorlik (pre) yoki tug'ruqdan keyin (post) va haftalar. Bosqichlar ro'yxatda yozilgan tartibda chiqadi */
  mom?: { phase: 'pre' | 'post'; weeks: string };
}

/* Homiladorlikdagi umumiy ogohlantirishlar (ACOG 804, 2020; Kanada yo'riqnomasi, 2019) — har uch bosqichda bir xil */
const PREG_CAUTION = [
  'Yurak yoki o‘pka kasalligi',
  'Bachadon bo‘yni yetishmovchiligi yoki serklyaj',
  '2–3-trimestrda qon ketishi; 26 haftadan keyin yo‘ldosh pastda (previa)',
  'Muddatidan oldin tug‘ruq xavfi yoki suv ketishi',
  'Preeklampsiya yoki homiladorlikdagi yuqori qon bosimi; og‘ir kamqonlik',
];
const PREG_STOP = [
  'Qindan qon ketishi yoki suv kelishi',
  'Muntazam og‘riqli qisqarishlar',
  'Mashqdan oldin ham hansirash, ko‘krak og‘rig‘i',
  'Bosh aylanishi, kuchli bosh og‘rig‘i',
  'Boldir og‘rig‘i yoki shishi, muvozanatni buzadigan holsizlik',
];
const KEGEL = {
  title: 'Tos tubi mashqi (Kegel)',
  text: 'Siydikni to‘xtatayotgandek tos tubini siqib torting, 5–10 soniya ushlang, to‘liq bo‘shating. 10 marta, kuniga 3 mahal. Homiladorlikda va tug‘ruqdan keyin siydik tuta olmaslik xavfini kamaytiradi (Cochrane, 2020).',
};
const PREG_SOURCE = 'Amerika akusher-ginekologlar kolleji (ACOG), 804-xulosa, 2020; Kanada homiladorlikda jismoniy faollik yo‘riqnomasi (Mottola va boshq., 2019)';
const POST_STOP = ['Qon ketishi kuchaysa yoki yana qizil bo‘lib qolsa', 'Siydik oqishi, tos sohasida og‘irlik yoki bosim', 'Chok sohasida og‘riq'];

const BASE_ROUTINES: Routine[] = [
  /* ===================== SOG'LIQ UCHUN ===================== */
  {
    id: 'health-back',
    kind: 'health',
    title: 'Bel uchun: McGill «Katta uchlik»',
    about:
      'Umurtqani bukmasdan va burmasdan bel atrofidagi mushaklar chidamliligini oshiradi. Asl dasturdagi «McGill qisqarishi» o‘rniga «o‘lik qo‘ng‘iz» olingan — bel ham neytral qoladi.',
    level: 1,
    needs: [],
    rest: 30,
    items: [
      { id: 'bird-dog', sets: 3, reps: [5, 6] },
      { id: 'side-plank', sets: 3, reps: [10, 15] },
      { id: 'dead-bug', sets: 3, reps: [5, 6] },
      { id: 'glute-bridge', sets: 2, reps: [10, 12] },
    ],
    health: {
      condition: 'Bel og‘rig‘i va umurtqa churrasi (grija) — o‘tkir davrdan keyin',
      source: 'Stuart McGill (Vaterloo universiteti, umurtqa biomexanikasi) — «Katta uchlik»; NICE NG59 (Buyuk Britaniya, 2016): bel og‘rig‘ida mashq — birinchi tavsiya',
      who: ['Bel og‘rig‘i yoki churrasi bor, shifokor faollikka ruxsat bergan', 'Uzoq o‘tiradiganlar — belni asrash uchun'],
      caution: [
        'Churra yangi aniqlangan yoki og‘riq oyoqqa tarqalsa — avval nevrolog yoki vertebrolog ko‘rigi',
        'O‘tkir og‘riqning birinchi 1–2 haftasida — faqat yengil yurish',
        'Chov yoki kindik churrasi bu mashqlar bilan davolanmaydi — jarroh bilan maslahatlashing',
      ],
      stop: ['Og‘riq oyoqqa tarqalsa yoki kuchaysa', 'Oyoqda uvishish yoki holsizlik paydo bo‘lsa', 'Siydik yoki axlatni tuta olmaslik, chot sohasi uvishishi — DARHOL tez yordam (103)'],
      freq: 'Har kuni yoki kunora, 6–8 hafta. Uyg‘ongandan keyin kamida 1 soat o‘tib (ertalab disk «shishgan» bo‘ladi). Har ushlash — 8–10 soniya.',
      // bel bukilmaydigan pozalar
      cool: ['hip-flexor-stretch', 'hamstring-stretch', 'calf-stretch'],
      extras: [
        { title: 'Boshida: mushuk–sigir', text: 'To‘rt oyoqda belni sekin yuqoriga va pastga 6–8 marta — faqat og‘riqsiz amplitudada. Bu cho‘zish emas, yumshoq harakatlantirish.' },
        { title: 'Har kuni yurish', text: 'Kuniga 20–30 daqiqa (bo‘lib bo‘lsa ham) tez yurish — bel og‘rig‘ida eng foydali harakatlardan biri.' },
        { title: 'Qilmang', text: 'Belni bukib press (krunch, «sit-up»), oyoqlarni tik ushlab egilish va burilib og‘ir ko‘tarish — tiklanguncha.' },
      ],
    },
  },
  /* --- Onalik: homiladorlik va tug'ruqdan keyin (bosqichlar shu tartibda chiqadi) --- */
  {
    id: 'health-preg-1',
    kind: 'health',
    women: true,
    mom: { phase: 'pre', weeks: '1–13 hafta' },
    title: '1-trimestr: kuchni saqlash',
    about: 'Homiladorlikning boshida mushak kuchi va chidamlilikni saqlaydi. Yengil gantel bilan, nafasni ushlamasdan — avval shug‘ullanmaganlar ham boshlasa bo‘ladi. Gantel tortishda bo‘sh qo‘lingiz bilan mustahkam stulga tayaning.',
    level: 1,
    needs: ['dumbbells', 'bench'],
    rest: 60,
    items: [
      { id: 'goblet-squat', sets: 2, reps: [10, 12] },
      { id: 'db-row', sets: 2, reps: [10, 12] },
      { id: 'glute-bridge', sets: 2, reps: [12, 15] },
      { id: 'incline-push-up', sets: 2, reps: [8, 12] },
      { id: 'bird-dog', sets: 2, reps: [6, 8] },
      { id: 'calf-raise', sets: 2, reps: [12, 15] },
    ],
    health: {
      condition: 'Asoratsiz homiladorlik — 1-trimestr',
      source: PREG_SOURCE,
      who: ['Asoratsiz homiladorlik, shifokor yoki akusher ruxsat bergan', 'Avval shug‘ullanganlar — odatiy yukni biroz yengillatib', 'Endi boshlayotganlar — yengil vazn bilan, asta oshirib'],
      caution: [...PREG_CAUTION, 'Ko‘ngil aynishi va holsizlik kuchli kunlarda — faqat yengil yurish'],
      stop: PREG_STOP,
      freq: 'Haftasiga 2–3 kun kuch mashqi + deyarli har kuni yurish (haftasiga jami kamida 150 daqiqa). Vazn — 10–12 marta bemalol ko‘tariladigan, tezlik — «gaplasha oladigan» darajada.',
      cool: ['cat-cow', 'hip-flexor-stretch', 'calf-stretch'],
      extras: [
        KEGEL,
        { title: 'Qilmang', text: 'Yiqilish yoki zarba xavfi bor sport (ot, chang‘i, kurash), issiq xonada mashq, nafasni ushlab kuchanish, och qoringa mashq.' },
        { title: 'Suv va harorat', text: 'Mashqdan oldin va keyin suv iching, salqin xonada shug‘ullaning — qizib ketmang.' },
      ],
    },
  },
  {
    id: 'health-pregnancy',
    kind: 'health',
    women: true,
    mom: { phase: 'pre', weeks: '14–33 hafta' },
    title: '2–3-trimestr: kuch va qulaylik',
    about: 'Bel og‘rig‘i, shish va charchoqni kamaytiradi, tug‘ruqqa tayyorlaydi. Chalqancha yotib bajariladigan mashqlarsiz — 2–3-trimestrga mos.',
    level: 1,
    needs: ['bands'],
    rest: 60,
    items: [
      { id: 'bw-squat', sets: 2, reps: [10, 12] },
      { id: 'band-row', sets: 2, reps: [12, 15] },
      { id: 'side-leg-raise', sets: 2, reps: [12, 15] },
      { id: 'clamshell', sets: 2, reps: [12, 15] },
      { id: 'bird-dog', sets: 2, reps: [6, 8] },
      { id: 'calf-raise', sets: 2, reps: [12, 15] },
    ],
    health: {
      condition: 'Asoratsiz homiladorlik',
      source: 'Amerika akusher-ginekologlar kolleji (ACOG), 804-xulosa, 2020; JSST (WHO) jismoniy faollik tavsiyasi, 2020',
      who: ['Asoratsiz homiladorlik, shifokor yoki akusher ruxsat bergan', 'Avval ham, endi boshlayotganlar ham — yengil boshlab, asta oshirib'],
      caution: PREG_CAUTION,
      stop: PREG_STOP,
      freq: 'Haftasiga 2–3 kun kuch mashqi + deyarli har kuni yurish yoki suzish (haftasiga jami 150 daqiqa). Tezlik — «gaplasha oladigan» darajada.',
      // chalqancha yotib, chuqur egilib yoki burilib bajariladigani yo'q
      cool: ['cat-cow', 'calf-stretch', 'hip-flexor-stretch'],
      extras: [
        KEGEL,
        { title: 'Qilmang', text: '2-trimestrdan chalqancha uzoq yotib mashq, qorinni bukuvchi press, yiqilish xavfi bor sport (ot, chang‘i), issiq xonada mashq, nafasni ushlab kuchanish.' },
        { title: 'Suv va harorat', text: 'Mashqdan oldin va keyin suv iching, salqin xonada shug‘ullaning — qizib ketmang.' },
      ],
    },
  },
  {
    id: 'health-preg-prep',
    kind: 'health',
    women: true,
    mom: { phase: 'pre', weeks: '34 haftadan' },
    title: 'Tug‘ruqqa tayyorgarlik: tos va nafas',
    about: 'Oxirgi haftalar uchun yengil to‘plam: tos, son va belni qo‘llab-quvvatlaydigan mushaklarni ishlatadi, nafasni tos tubi bilan birga ishlatishni o‘rgatadi.',
    level: 1,
    needs: [],
    rest: 45,
    items: [
      { id: 'box-squat', sets: 2, reps: [8, 10] },
      { id: 'standing-hip-abduction', sets: 2, reps: [10, 12] },
      { id: 'wall-push-ups', sets: 2, reps: [10, 12] },
      { id: 'bird-dog', sets: 2, reps: [6, 8] },
      { id: 'clamshell', sets: 2, reps: [10, 12] },
    ],
    health: {
      condition: 'Homiladorlikning oxirgi haftalari (34 haftadan)',
      source: PREG_SOURCE,
      who: ['Asoratsiz homiladorlik, shifokor yoki akusher ruxsat bergan', 'Katta mashqlar og‘ir bo‘lib qolgan kunlar uchun'],
      caution: PREG_CAUTION,
      stop: PREG_STOP,
      freq: 'Har kuni yoki kunora 15–20 daqiqa + yengil yurish. Har harakat sekin, nafas bilan birga.',
      // chalqancha yotib, chuqur egilib yoki burilib bajariladigani yo'q
      cool: ['cat-cow', 'calf-stretch', 'hip-flexor-stretch'],
      extras: [
        { title: 'Oxirida: mushuk–sigir va bola pozasi', text: 'To‘rt oyoqda belni sekin yuqoriga va pastga 8 marta. Keyin tizzalarni keng ochib «bola pozasi» — qorin tizzalar orasida, 30–60 soniya sekin nafas.' },
        { title: 'Diafragma nafasi', text: 'Yonboshlab yoki o‘tirib, burun orqali sekin nafas oling — qovurg‘alar yonga kengaysin, tos tubi bo‘shashsin. Og‘iz orqali uzoq chiqaring. 5 daqiqa, kuniga 1–2 mahal.' },
        { title: 'Tos tubini bo‘shatish', text: 'Tug‘ruqda tos tubi siqilishi emas, bo‘shay olishi muhim. Nafas olganda tos tubini «ochilayotgandek» qo‘yib yuboring. Kegelni davom ettiring, lekin har gal to‘liq bo‘shating.' },
        { title: 'Qilmang', text: 'Chalqancha uzoq yotib mashq, nafasni ushlab kuchanish, muvozanat talab qiladigan baland platforma va sakrash.' },
      ],
    },
  },
  {
    id: 'health-pp-early',
    kind: 'health',
    women: true,
    mom: { phase: 'post', weeks: '0–6 hafta' },
    title: 'Tug‘ruqdan keyin: ilk haftalar',
    about: 'Nafas, tos tubi va yurish bilan sekin tiklanish boshlanadi: belni bo‘shatadi, tos va dumba mushaklarini uyg‘otadi. Og‘irlik ko‘tarishsiz.',
    level: 1,
    needs: [],
    rest: 30,
    items: [
      { id: 'walking', sets: 1, reps: [300, 600] },
      { id: 'glute-bridge', sets: 2, reps: [8, 10] },
      { id: 'clamshell', sets: 2, reps: [10, 12] },
      { id: 'bird-dog', sets: 2, reps: [5, 6] },
    ],
    health: {
      condition: 'Tug‘ruqdan keyingi ilk haftalar (0–6 hafta)',
      source: 'ACOG, 804-xulosa, 2020 — asoratsiz tug‘ruqdan keyin o‘zini yaxshi his qilganda boshlash mumkin; Goom, Donnelly, Brockwell (Buyuk Britaniya, 2019); Cochrane sharhi (Woodley va boshq., 2020) — tos tubi mashqlari',
      who: ['Tabiiy, asoratsiz tug‘ruqdan keyin, o‘zini yaxshi his qilganda', 'Kesar kesishdan keyin — faqat shifokor ruxsati bilan'],
      caution: [
        'Kesar kesishdan keyin — shifokor ruxsatigacha faqat yurish, nafas va tos tubi mashqi',
        'Og‘ir yirtiq, ko‘p qon yo‘qotish yoki kamqonlik — avval shifokor',
        'Qorin o‘rtasida bo‘rtiq (diastaz) — chalqancha yotib boshni ko‘tarmang, fizioterapevtga ko‘rining',
      ],
      stop: [...POST_STOP, 'Chok qizarsa yoki isitma chiqsa', 'Boldir og‘rig‘i yoki shishi, hansirash'],
      freq: 'Har kuni 15–20 daqiqa, yurishni asta uzaytiring. Tos tubi va nafas — kuniga 3 mahal. Og‘irlik ko‘tarish, yugurish va sakrash — hali yo‘q.',
      cool: ['cat-cow', 'calf-stretch', 'hip-flexor-stretch'],
      extras: [
        { title: 'Tos tubi mashqi (Kegel)', text: 'Siydikni to‘xtatayotgandek siqing, 5–10 soniya ushlang, to‘liq bo‘shating. 10 marta, kuniga 3 mahal. Tug‘ruqdan keyingi birinchi kunlardan boshlasa bo‘ladi.' },
        { title: 'Qorin nafasi', text: 'Chalqancha, tizzalar bukik. Nafas chiqarganda qorin pastini ichkariga torting va tos tubini ko‘taring, 3–5 soniya. 10 marta.' },
        { title: 'Chaqaloqni ko‘tarishda', text: 'Ko‘tarishdan oldin nafas chiqarib, qorin pastini va tos tubini yengil torting. Belni emas, tizzani bukib ko‘taring.' },
      ],
      stretch: 'stretch-recovery',
    },
  },
  {
    id: 'health-postpartum',
    kind: 'health',
    women: true,
    mom: { phase: 'post', weeks: '6–12 hafta' },
    title: 'Tug‘ruqdan keyin: tos tubi va qorin',
    about: 'Tos tubi va qorinning chuqur mushaklarini tiklaydi, belni qo‘llab-quvvatlaydi. Krunch va plankasiz — qorin mushaklari ajralgan (diastaz) bo‘lsa ham xavfsiz boshlanish.',
    level: 1,
    needs: [],
    rest: 45,
    items: [
      { id: 'glute-bridge', sets: 2, reps: [10, 12] },
      { id: 'dead-bug', sets: 2, reps: [6, 8] },
      { id: 'bird-dog', sets: 2, reps: [6, 8] },
      { id: 'clamshell', sets: 2, reps: [12, 15] },
      { id: 'side-leg-raise', sets: 2, reps: [12, 15] },
      { id: 'bw-squat', sets: 2, reps: [10, 12] },
    ],
    health: {
      condition: 'Tug‘ruqdan keyingi tiklanish (6 haftadan keyin, ko‘rikdan so‘ng)',
      source: 'Goom, Donnelly, Brockwell — tug‘ruqdan keyin faollikka qaytish bo‘yicha tavsiya (Buyuk Britaniya, 2019); Cochrane sharhi (Woodley va boshq., 2020) — tos tubi mashqlari',
      who: ['Tug‘ruqdan 6–8 hafta o‘tgan, shifokor ko‘rigidan o‘tgan', 'Kesar kesishdan keyin — odatda 8–12 hafta va shifokor ruxsati bilan'],
      caution: [
        'Qorin o‘rtasida bo‘rtiq yoki chuqurcha (diastaz) aniq bo‘lsa — fizioterapevt ko‘rigi',
        'Siydik tuta olmaslik yoki tos sohasida og‘irlik hissi — avval tos tubi mutaxassisi',
      ],
      stop: POST_STOP,
      freq: 'Haftasiga 3–4 kun, 6–12 hafta. Tos tubi mashqi — har kuni. Yugurish va sakrashga — 12 haftadan oldin emas.',
      cool: ['hip-flexor-stretch', 'cat-cow', 'calf-stretch'],
      extras: [
        { title: 'Tos tubi mashqi (Kegel)', text: 'Siydikni to‘xtatayotgandek siqing, 5–10 soniya ushlang, to‘liq bo‘shating. 10 marta, kuniga 3 mahal. Keyin tez siqib-bo‘shatish ham 10 marta.' },
        { title: 'Qorin nafasi', text: 'Chalqancha, tizzalar bukik. Nafas chiqarganda qorin pastini ichkariga torting va tos tubini ko‘taring, 3–5 soniya. 10 marta — har mashqdan oldin.' },
      ],
    },
  },
  {
    id: 'health-pp-strong',
    kind: 'health',
    women: true,
    mom: { phase: 'post', weeks: '12 haftadan' },
    title: 'Tug‘ruqdan keyin: kuchga qaytish',
    about: 'Oyoq, dumba, orqa va qorinni gantel bilan kuchaytiradi — chaqaloqni ko‘tarish va yugurishga qaytish uchun asos.',
    level: 2,
    needs: ['dumbbells', 'box'],
    rest: 60,
    items: [
      { id: 'goblet-squat', sets: 3, reps: [8, 12] },
      { id: 'bent-over-db-row', sets: 3, reps: [10, 12] },
      { id: 'step-up', sets: 2, reps: [8, 10] },
      { id: 'single-leg-bridge', sets: 2, reps: [8, 10] },
      { id: 'side-plank', sets: 2, reps: [15, 25] },
      { id: 'farmers-carry', sets: 2, reps: [30, 40] },
    ],
    health: {
      condition: 'Tug‘ruqdan 12 hafta o‘tgach — kuch mashqlariga qaytish',
      source: 'Goom, Donnelly, Brockwell — tug‘ruqdan keyin yugurishga qaytish yo‘riqnomasi (Buyuk Britaniya, 2019); ACOG, 804-xulosa, 2020',
      who: ['Tug‘ruqdan 12 hafta o‘tgan, «6–12 hafta» to‘plamini bemalol bajara oladigan', 'Siydik oqishi, tos sohasida og‘irlik va og‘riq yo‘q'],
      caution: [
        'Diastaz yoki siydik tuta olmaslik saqlanib qolsa — fizioterapevt bilan',
        'Kesar kesishdan keyin chok sohasi og‘risa — vaznni kamaytiring',
        'Emizish davrida — mashqdan oldin emizish qulayroq, suvni ko‘proq iching',
      ],
      stop: [...POST_STOP.slice(1), 'Qorin o‘rtasida bo‘rtiq paydo bo‘lsa', 'Bel og‘rig‘i kuchaysa'],
      freq: 'Haftasiga 2–3 kun. Vaznni asta oshiring: 12 marta bemalol bo‘lsa — keyingi safar biroz og‘irroq. Har setda nafas chiqarib turib kuch bering.',
      cool: ['hip-flexor-stretch', 'hamstring-stretch', 'cat-cow'],
      extras: [
        { title: 'Yugurishdan oldin tekshiring', text: '30 daqiqa yurish, har oyoqda 10 soniya turish, har oyoqda 10 marta o‘tirish va 1 daqiqa joyida yengil yugurish — og‘riqsiz va siydik oqmasdan bo‘lsa, yugurishni asta boshlasa bo‘ladi (Goom, 2019).' },
        KEGEL,
      ],
    },
  },
  {
    id: 'health-mom-posture',
    kind: 'health',
    women: true,
    mom: { phase: 'post', weeks: 'istalgan vaqt' },
    title: 'Ona qomati: yelka va bo‘yin',
    about: 'Emizish va chaqaloqni ko‘tarishdan oldinga egilgan yelka va charchagan bo‘yin uchun: kuraklarni kuchaytiradi, keyin — ko‘krak qismi va umurtqani bo‘shatadigan yengil cho‘zilish.',
    level: 1,
    needs: ['bands'],
    rest: 30,
    items: [
      { id: 'banded-standing-row', sets: 2, reps: [12, 15] },
      { id: 'band-shoulder-external-rotation', sets: 2, reps: [12, 15] },
      { id: 'wall-slide', sets: 2, reps: [8, 10] },
      { id: 'reverse-fly', sets: 2, reps: [12, 15] },
    ],
    health: {
      condition: 'Emizish va chaqaloqni ko‘tarishdan bo‘yin va yelka charchashi',
      source: 'Andersen va boshq. (Daniya, 2008) — yelka va kurak mushaklarini kuchaytirish bo‘yin–yelka og‘rig‘ini sezilarli kamaytirgan',
      who: ['Emizayotgan va chaqaloq ko‘tarib yuradigan onalar', 'Tug‘ruqdan keyin istalgan bosqichda — o‘zini yaxshi his qilganda'],
      caution: ['Og‘riq qo‘lga tarqalsa yoki qo‘l uvishsa — avval nevrolog', 'Kesar kesishdan keyingi ilk haftalarda — faqat yengil lenta bilan'],
      stop: ['Qo‘lda uvishish yoki holsizlik', 'Bosh aylanishi, ko‘z oldi qorong‘ilashishi'],
      freq: 'Haftasiga 3 kun, 10–15 daqiqa. Lentani yengil tanlang: oxirgi 2–3 marta qiyin, lekin yelka ko‘tarilmasin.',
      // bosh polga tayanmaydi, qo'l boshdan yuqoriga ko'tarilmaydi
      cool: ['cat-cow', 'pilates-spine-twist', 'calf-stretch'],
      extras: [
        { title: 'Emizganda', text: 'Chaqaloqni yostiq bilan ko‘krak balandligiga ko‘taring — siz unga egilmang. Yelkani tushirib, orqani suyab o‘tiring.' },
        { title: 'Iyakni orqaga tortish', text: 'Boshni to‘g‘ri tutib, iyakni ichkariga torting, 5 soniya ushlang. 10 marta, kuniga 2–3 mahal.' },
      ],
      stretch: 'stretch-neck',
    },
  },
  {
    id: 'health-knee',
    kind: 'health',
    title: 'Tizza artrozi: tizzani mustahkamlash',
    about: 'Son, dumba va boldir mushaklari kuchaysa, tizzaga tushadigan yuk kamayadi va og‘riq pasayadi. Artrozda mashq — dorilar bilan teng birinchi davolash.',
    level: 1,
    needs: [],
    rest: 45,
    items: [
      { id: 'bw-squat', sets: 3, reps: [8, 10] },
      // jihozsiz to'plam: gantel va zinapoya talab qiladigan step-up o'rniga — devorga suyanib o'tirish (tizzaga yumshoq izometrik)
      { id: 'wall-sit', sets: 2, reps: [20, 30] },
      { id: 'glute-bridge', sets: 2, reps: [10, 12] },
      { id: 'side-leg-raise', sets: 2, reps: [12, 15] },
      { id: 'calf-raise', sets: 2, reps: [12, 15] },
    ],
    health: {
      condition: 'Tizza osteoartrozi (artroz) va tizza og‘rig‘i',
      source: 'OARSI (Xalqaro osteoartrit tadqiqot jamiyati) tavsiyasi, 2019; GLA:D dasturi (Daniya, Skou va Roos)',
      who: ['Tizza artrozi tashxisi bor', 'Tizzasi og‘riydigan, ko‘p o‘tiradigan katta yoshlilar'],
      caution: ['Tizza qizarib shishgan va issiq bo‘lsa — avval shifokor', 'Yaqinda operatsiya yoki jarohat bo‘lgan bo‘lsa'],
      stop: ['Og‘riq mashqdan keyin 24 soatdan ko‘p kuchayib tursa', 'Tizza «qulflanib» qolsa yoki bo‘shab ketsa'],
      freq: 'Haftasiga 2–3 kun, kamida 6–8 hafta. O‘tirib-turishda stuldan foydalaning; zinaga chiqish — past (15–20 sm) pog‘onada, gantelsiz.',
      // tiz cho'kilmaydi, tizza chuqur bukilmaydi
      cool: ['hamstring-stretch', 'calf-stretch'],
      extras: [
        { title: 'Og‘riq qoidasi', text: 'Mashq paytida yengil og‘riq (10 balldan 2–3) — normal. Ertasi kunga o‘tib ketishi kerak; o‘tmasa — keyingi safar takrorni kamaytiring.' },
        { title: 'Isitish', text: '5–10 daqiqa velotrenajyor yoki yurish — bo‘g‘im suyuqligi «isiydi», harakat yengillashadi.' },
        { title: 'Vazn', text: 'Ortiqcha vazn 5–10% kamaysa, tizza og‘rig‘i sezilarli kamayadi (OARSI).' },
      ],
      stretch: 'stretch-knee',
    },
  },
  {
    id: 'health-bp',
    kind: 'health',
    title: 'Qon bosimi uchun: izometrik mashq',
    about: 'Devorga suyanib o‘tirish (izometrik) — tadqiqotlarda qon bosimini eng ko‘p tushirgan mashq turi. 4 marta 2 daqiqadan, haftasiga 3 kun.',
    level: 1,
    needs: [],
    rest: 120,
    items: [{ id: 'wall-sit', sets: 4, reps: [90, 120] }],
    health: {
      condition: 'Qon bosimi biroz yuqori yoki dori bilan nazoratdagi gipertoniya',
      source: 'Edwards va boshq., British Journal of Sports Medicine, 2023 — 270 ta tadqiqot meta-tahlili: izometrik mashqlar (ayniqsa devorga suyanib o‘tirish) qon bosimini eng ko‘p pasaytirgan',
      who: ['Qon bosimi 130–139/85–89 atrofida yoki dori bilan nazoratda', 'Shifokor jismoniy faollikka ruxsat bergan'],
      caution: ['Qon bosimi 160/100 dan yuqori yoki nazoratsiz — avval shifokor', 'Tinch holatda 180/110 dan yuqori bo‘lsa — mashq qilmang', 'Yurak kasalligi yoki insult o‘tkazgan bo‘lsa — faqat shifokor ruxsati bilan'],
      stop: ['Ko‘krak og‘rig‘i, yurak tez urib ketishi', 'Bosh aylanishi, ko‘z oldi qorong‘ilashishi', 'Kuchli bosh og‘rig‘i'],
      freq: 'Haftasiga 3 kun, 4–8 hafta. Pasayish odatda 4–6 haftada seziladi. Tizza burchagini shunday tanlangki, 2 daqiqa zo‘rg‘a chidash mumkin bo‘lsin.',
      // bosh yurakdan pastga tushmaydi
      cool: ['hip-flexor-stretch', 'calf-stretch', 'cat-cow'],
      extras: [
        { title: 'Nafasni ushlamang', text: 'Butun vaqt bir tekis nafas oling. Nafasni ushlab kuchanish qon bosimini keskin oshiradi.' },
        { title: 'Yurish', text: 'Haftasiga 150 daqiqa tez yurish (JSST) va tuzni kamaytirish — izometrik mashqning ta’sirini kuchaytiradi.' },
      ],
    },
  },
  {
    id: 'health-neck',
    kind: 'health',
    title: 'Bo‘yin va yelka og‘rig‘i (kompyuter ortida)',
    about: 'Ofis xodimlari uchun: yelka va kuraklar mushaklarini kuchaytiruvchi mashqlar bo‘yin–yelka og‘rig‘ini sezilarli kamaytirgan. Keyin — bo‘yin uchun yengil cho‘zilish.',
    level: 1,
    needs: ['bands', 'dumbbells'],
    rest: 45,
    items: [
      { id: 'band-row', sets: 3, reps: [12, 15] },
      { id: 'reverse-fly', sets: 3, reps: [12, 15] },
      { id: 'lateral-raise', sets: 2, reps: [10, 12] },
      { id: 'bird-dog', sets: 2, reps: [6, 8] },
    ],
    health: {
      condition: 'Ofisda ishlovchilarda bo‘yin va yelka og‘rig‘i',
      source: 'Andersen va boshq. (Daniya, 2008) — ofis xodimlarida maxsus kuch mashqlari bo‘yin og‘rig‘ini sezilarli kamaytirgan',
      who: ['Uzoq kompyuter yoki telefon bilan ishlaydiganlar', 'Surunkali bo‘yin–yelka tarangligi'],
      caution: ['Og‘riq qo‘lga tarqalsa yoki qo‘l uvishsa — avval nevrolog', 'Bo‘yin jarohati bo‘lgan bo‘lsa'],
      stop: ['Bosh aylanishi, ko‘z oldi qorong‘ilashishi', 'Qo‘lda uvishish yoki holsizlik'],
      freq: 'Haftasiga 3 kun, 20 daqiqadan, 10 hafta. Vaznni yengil boshlang: oxirgi 2–3 takror og‘ir, lekin texnika toza.',
      // bosh polga tayanmaydi, qo'l boshdan yuqoriga ko'tarilmaydi
      cool: ['cat-cow', 'pilates-spine-twist', 'calf-stretch'],
      extras: [
        { title: 'Iyakni orqaga tortish', text: 'Boshni to‘g‘ri tutib, iyakni ichkariga torting («ikki qavat iyak»), 5 soniya ushlang. 10 marta, kuniga 2–3 mahal — ish joyida ham.' },
        { title: 'Har 30–45 daqiqada', text: 'Turib, yelkalarni orqaga 10 marta aylantiring va ekrandan uzoqqa qarang.' },
      ],
      stretch: 'stretch-neck',
    },
  },

  {
    id: 'health-meno',
    kind: 'health',
    women: true,
    title: 'Menopauza: suyak va mushak',
    about: 'Menopauzada suyak va mushak tez kamayadi. Og‘irlik bilan kuch mashqi, muvozanat va umurtqani yozuvchi harakat suyakni mustahkamlab, yiqilish xavfini kamaytiradi.',
    level: 2,
    needs: ['dumbbells', 'box'],
    rest: 60,
    items: [
      { id: 'goblet-squat', sets: 3, reps: [8, 10] },
      { id: 'db-rdl', sets: 3, reps: [8, 10] },
      { id: 'bent-over-db-row', sets: 3, reps: [8, 10] },
      { id: 'step-up', sets: 2, reps: [8, 10] },
      { id: 'superman', sets: 2, reps: [8, 10] },
      { id: 'heel-to-toe-walk', sets: 2, reps: [10, 15] },
      { id: 'farmers-carry', sets: 2, reps: [30, 40] },
    ],
    health: {
      condition: 'Menopauza va suyak zichligining kamayishi (osteopeniya)',
      source: 'Buyuk Britaniya osteoporoz konsensusi «Strong, steady and straight» (Brooke-Wavell va boshq., 2022); LIFTMOR tadqiqoti (Watson va boshq., Avstraliya, 2018)',
      who: ['Menopauzadagi va undan keyingi ayollar', 'Suyak zichligi kamaygan (osteopeniya), umurtqa sinmagan'],
      caution: [
        'Osteoporoz tashxisi bor yoki ilgari umurtqa singan bo‘lsa — avval shifokor yoki fizioterapevt',
        'Yuqori qon bosimi yoki yurak kasalligi — shifokor ruxsati bilan',
        'Bo‘g‘imlarda kuchli og‘riq — vaznni kamaytiring',
      ],
      stop: ['Belda yoki ko‘krak qafasida keskin og‘riq', 'Bosh aylanishi, ko‘krak og‘rig‘i, kuchli hansirash', 'Muvozanatni yo‘qotib yiqilay deyish'],
      freq: 'Haftasiga 2–3 kun. Vaznni asta oshiring — oxirgi 2–3 marta qiyin bo‘lsin, texnika toza. Boshida yengil vazn bilan texnikani o‘rganing.',
      // umurtqa oxirigacha bukilmaydi (osteoporoz konsensusi, 2022)
      cool: ['hip-flexor-stretch', 'calf-stretch', 'hamstring-stretch'],
      extras: [
        { title: 'Har kuni: zarba va muvozanat', text: 'Bo‘g‘imlar og‘rimasa — kuniga 50 ga yaqin yengil sakrash yoki zinadan tez chiqish. Tish yuvayotganda bir oyoqda 10–30 soniya turing. Umurtqa singan bo‘lsa — sakramang.' },
        { title: 'Qilmang', text: 'Belni kuchli bukib press (krunch, «sit-up»), oyoqni tik ushlab yerga egilib tegish, burilib og‘ir ko‘tarish — umurtqa uchun xavfli.' },
        { title: 'Ovqat', text: 'Har ovqatda oqsil, har kuni sut mahsuloti (kaltsiy). D vitamini darajasini shifokor bilan tekshiring.' },
      ],
    },
  },

  /* ---------- erkaklar sog'lig'i (faqat «Erkaklar uchun») ---------- */
  {
    id: 'health-men-pelvic',
    kind: 'health',
    men: true,
    title: 'Tos tubi: erkaklar uchun',
    about: 'Tos tubi mushaklari siydikni ushlab turadi va erektsiyada ishtirok etadi. Asosiysi — Kegel mashqi (pastda yozilgan), qolganlari dumba, qorin va belni mustahkamlaydi. Prostata operatsiyasidan oldin va keyin — shifokor ruxsati bilan.',
    level: 1,
    needs: [],
    rest: 30,
    items: [
      { id: 'glute-bridge', sets: 3, reps: [10, 12] },
      { id: 'bird-dog', sets: 2, reps: [8, 10] },
      { id: 'dead-bug', sets: 2, reps: [8, 10] },
      { id: 'side-plank', sets: 2, reps: [15, 30] },
      { id: 'bw-squat', sets: 2, reps: [10, 12] },
    ],
    health: {
      condition: 'Siydik tuta olmaslik (prostata operatsiyasidan keyin) va erektsiyaning susayishi',
      source: 'Cochrane sharhi: prostata operatsiyasidan keyingi siydik tuta olmaslikni jarrohliksiz davolash (Anderson va boshq., 2015); tos tubi mashqi va erektil disfunksiya — randomizatsiyalangan tadqiqot (Dorey va boshq., Buyuk Britaniya, 2005)',
      who: [
        'Prostata operatsiyasiga tayyorlanayotgan yoki undan keyingi erkaklar (shifokor ruxsati bilan)',
        'Yo‘talganda, aksirganda yoki og‘ir ko‘targanda siydik tomib ketadigan erkaklar',
        'Erektsiyasi susaygan erkaklar — shifokor ko‘rigidan keyin, davolashga qo‘shimcha sifatida',
      ],
      caution: [
        'Operatsiyadan keyin kateter olinguncha Kegel qilmang — keyin shifokor yoki fizioterapevt aytganidek boshlang',
        'Tos sohasida doimiy og‘riq bo‘lsa — avval shifokor',
        'Erektsiyaning susayishi yurak va qon tomir kasalligi belgisi bo‘lishi mumkin — shifokorga ko‘rining',
      ],
      stop: ['Tos, oraliq yoki belda og‘riq', 'Siydikda qon, siyganda achishish', 'Siydik tuta olmaslik kuchaysa'],
      freq: 'Kegel — har kuni, kuniga 3 mahal. Qolgan mashqlar — haftasiga 2–3 marta. Natija odatda 6–12 haftada seziladi.',
      cool: ['hip-flexor-stretch', 'hamstring-stretch', 'cat-cow'],
      extras: [
        {
          title: 'Kegel: mushakni topish',
          text: 'Siydikni yarmida to‘xtatayotgandek yoki yel chiqarmaslikka harakat qilayotgandek siqing — jinsiy a’zo asosi biroz tortiladi. Buni faqat bir marta, mushakni topish uchun qiling: siyish paytida mashq qilmang. Qorin, dumba va sonni bo‘sh qo‘ying, nafasni ushlamang.',
        },
        { title: 'Kegel: mashq', text: '5–10 soniya siqib ushlang, shuncha soniya to‘liq bo‘shating — 10 marta, kuniga 3 mahal: yotib, o‘tirib va tik turib. Oxirida 10 ta tez siqish.' },
        {
          title: 'Dalil haqida',
          text: 'Operatsiyadan keyin mashq hamma erkaklarga berilganda 1 yildan keyin siydik tuta olmaslik kamroq uchragan; muammo allaqachon boshlangan bo‘lsa, foydasi aniq emas. Erektsiya bo‘yicha bitta tadqiqotda 6 oyda 40 % erkakda to‘liq tiklangan. Dalil kuchli emas — davolash o‘rnini bosmaydi.',
        },
      ],
    },
  },
  {
    id: 'health-men-40',
    kind: 'health',
    men: true,
    title: '40 yoshdan keyin: mushak va kuch',
    about: 'Yosh bilan mushak va kuch asta kamayadi, og‘irlik bilan mashq buni sekinlashtiradi va qisman qaytaradi. Oyoq, orqa, itarish va yuk ko‘tarib yurish — kundalik hayotdagi harakatlar. Boshida yengil gantel bilan texnikani o‘rganing.',
    level: 2,
    needs: ['dumbbells', 'box'],
    rest: 75,
    items: [
      { id: 'goblet-squat', sets: 3, reps: [8, 12] },
      { id: 'db-rdl', sets: 3, reps: [8, 10] },
      { id: 'bent-over-db-row', sets: 3, reps: [8, 12] },
      { id: 'incline-push-up', sets: 3, reps: [8, 12] },
      { id: 'step-up', sets: 2, reps: [8, 10] },
      { id: 'farmers-carry', sets: 2, reps: [30, 40] },
      { id: 'side-plank', sets: 2, reps: [20, 30], rest: 30 },
    ],
    health: {
      condition: 'Yosh bilan mushak va kuchning kamayishi (sarkopeniya)',
      source: 'Meta-tahlil: 50 yoshdan katta odamlarda og‘irlik mashqi o‘rtacha 1,1 kg mushak qo‘shgan (Peterson va boshq., 2011); keksa yoshdagilar uchun ACSM tavsiyasi (2009)',
      who: ['40 yoshdan oshgan, mashqni endi boshlayotgan yoki uzoq tanaffusdan qaytayotgan erkaklar', 'Zinadan chiqish, yuk ko‘tarish og‘irlashganini sezayotganlar'],
      caution: [
        'Yuqori qon bosimi yoki yurak kasalligi — shifokor ruxsati bilan',
        'Bel yoki tizzada jarohat — vaznni kamaytiring, og‘rimaydigan oraliqda bajaring',
        'Ko‘tarayotganda nafasni ushlamang — kuch sarflaganda nafas chiqaring',
      ],
      stop: ['Ko‘krak og‘rig‘i, kuchli hansirash, bosh aylanishi', 'Yurakning notekis urishi', 'Bo‘g‘imda keskin og‘riq'],
      freq: 'Haftasiga 2–3 kun, kun oralatib. Vaznni asta oshiring: oxirgi 2–3 takror qiyin bo‘lsin, texnika toza. Qolgan kunlari — 30 daqiqa tez yurish.',
      cool: ['hip-flexor-stretch', 'hamstring-stretch', 'calf-stretch'],
      extras: [
        { title: 'Ovqat', text: 'Har ovqatda oqsil: go‘sht, tuxum, baliq, tvorog yoki dukkaklilar. Yosh oshgan sari mushak oqsilga sustroq javob beradi — bir ovqatda 25–30 g atrofida.' },
        { title: 'Yurak uchun', text: 'Kuch mashqiga qo‘shimcha haftasiga 150 daqiqa o‘rtacha kardio, masalan tez yurish (JSST tavsiyasi).' },
      ],
    },
  },

  /* ===================== UYDA ===================== */
  {
    id: 'home-glutes',
    kind: 'home',
    focus: 'glutes',
    women: true,
    title: 'Dumba va son — jihozsiz',
    about: 'Dumba va sonni shakllantirish uchun asosiy uy mashg‘uloti: o‘tirish, hamla, ko‘prik va dumbaning yon mushagi uchun mashqlar.',
    level: 1,
    needs: [],
    rest: 45,
    items: [
      { id: 'bw-squat', sets: 3, reps: [12, 15] },
      { id: 'reverse-lunge', sets: 3, reps: [8, 12] },
      { id: 'single-leg-bridge', sets: 3, reps: [10, 12] },
      { id: 'side-leg-raise', sets: 2, reps: [15, 20] },
      { id: 'fire-hydrant', sets: 2, reps: [12, 15] },
      { id: 'wall-sit', sets: 2, reps: [30, 45] },
    ],
  },
  {
    id: 'home-band-glutes',
    kind: 'home',
    focus: 'glutes',
    women: true,
    title: 'Mini-lenta bilan dumba',
    about: 'Halqa lenta dumbaning yon (o‘rta) mushagini ham ishlatadi — son va tos chizig‘i shakli uchun. Uyda ham, zalda ham bo‘ladi.',
    level: 1,
    needs: ['miniBand'],
    rest: 40,
    items: [
      { id: 'banded-lateral-walk', sets: 3, reps: [12, 15] },
      { id: 'glute-bridge', sets: 3, reps: [15, 20] },
      { id: 'clamshell', sets: 3, reps: [15, 20] },
      { id: 'glute-kickback', sets: 3, reps: [12, 15] },
      { id: 'fire-hydrant', sets: 2, reps: [12, 15] },
    ],
  },
  {
    id: 'home-beginner',
    kind: 'home',
    focus: 'full',
    title: 'Butun tana — yangi boshlovchilar',
    about: 'Jihozsiz: oyoq, ko‘krak, orqa va tana markazi. Haftasiga 2–3 marta — kuch mashqlariga birinchi qadam.',
    level: 1,
    needs: [],
    rest: 45,
    items: [
      { id: 'bw-squat', sets: 3, reps: [10, 15] },
      { id: 'knee-push-up', sets: 3, reps: [6, 12] },
      { id: 'glute-bridge', sets: 3, reps: [12, 15] },
      { id: 'superman', sets: 2, reps: [10, 12] },
      { id: 'bird-dog', sets: 2, reps: [8, 10] },
      { id: 'plank', sets: 2, reps: [20, 40] },
    ],
  },
  {
    id: 'home-dumbbells',
    kind: 'home',
    focus: 'full',
    title: 'Gantel bilan butun tana',
    about: 'Bir juft gantel yetarli: son, dumba, ko‘krak va yelka — zalga bormagan kunlar uchun to‘liq mashg‘ulot.',
    level: 2,
    needs: ['dumbbells'],
    rest: 60,
    items: [
      { id: 'sumo-squat', sets: 3, reps: [10, 12] },
      { id: 'db-rdl', sets: 3, reps: [10, 12] },
      { id: 'split-squat', sets: 3, reps: [8, 10] },
      { id: 'knee-push-up', sets: 3, reps: [8, 12] },
      { id: 'lateral-raise', sets: 3, reps: [12, 15] },
      { id: 'side-plank', sets: 2, reps: [20, 40] },
    ],
  },
  {
    id: 'home-core',
    kind: 'home',
    focus: 'core',
    title: 'Qorin va tana markazi',
    about: 'Qorin pressi, yon mushaklar va bel barqarorligi — umurtqa tabiiy holatda qoladigan, belni yuklamaydigan mashqlar.',
    level: 1,
    needs: [],
    rest: 30,
    items: [
      { id: 'dead-bug', sets: 3, reps: [8, 10] },
      { id: 'reverse-crunch', sets: 3, reps: [10, 15] },
      { id: 'side-plank', sets: 2, reps: [20, 40] },
      { id: 'bicycle-crunch', sets: 2, reps: [16, 20] },
      { id: 'bird-dog', sets: 2, reps: [8, 10] },
      { id: 'plank', sets: 2, reps: [30, 45] },
    ],
  },
  {
    id: 'home-posture',
    kind: 'home',
    focus: 'upper',
    title: 'Qaddi-qomat — lenta bilan',
    about: 'Kompyuter va telefon ortida bukchayib qolgan yelkalar uchun: kuraklar, orqa delta va bel. Rezina lenta kerak.',
    level: 1,
    needs: ['bands'],
    rest: 40,
    items: [
      { id: 'band-row', sets: 3, reps: [12, 15] },
      { id: 'reverse-fly', sets: 3, reps: [15, 20] },
      { id: 'superman', sets: 2, reps: [10, 12] },
      { id: 'bird-dog', sets: 2, reps: [8, 10] },
      { id: 'glute-bridge', sets: 2, reps: [15, 20] },
    ],
  },

  /* ===================== CHO‘ZILISH ===================== */
  {
    id: 'stretch-morning',
    kind: 'stretch',
    title: 'Ertalabki uyg‘onish',
    about: 'Uyqudan keyin qotgan umurtqa, tos va yelkani yumshatadi. Gilamcha ustida.',
    level: 1,
    needs: [],
    items: [{ id: 'cat-cow' }, { id: 'thread-needle' }, { id: 'down-dog' }, { id: 'hip-flexor-stretch' }, { id: 'cobra', sec: 20 }, { id: 'childs-pose' }],
  },
  {
    id: 'stretch-office',
    kind: 'stretch',
    title: 'Kompyuterdan keyin: bo‘yin va yelka',
    about: 'Uzoq o‘tirgandan keyin bo‘yin, yelka va ko‘krak tarangligini bo‘shatadi — birinchi uchtasini ishxonada ham bajarsa bo‘ladi.',
    level: 1,
    needs: [],
    items: [{ id: 'neck-stretch' }, { id: 'cross-body-shoulder' }, { id: 'doorway-chest' }, { id: 'thread-needle' }, { id: 'cat-cow' }, { id: 'childs-pose' }],
  },
  {
    id: 'stretch-back-hips',
    kind: 'stretch',
    title: 'Bel va tos uchun',
    about: 'Tos old qismi, dumba va son orqasi bo‘shasa, belga tushadigan taranglik kamayadi.',
    level: 1,
    needs: [],
    items: [{ id: 'cat-cow' }, { id: 'childs-pose' }, { id: 'hip-flexor-stretch' }, { id: 'figure-four' }, { id: 'hamstring-stretch' }, { id: 'supine-twist' }, { id: 'butterfly' }],
  },
  {
    id: 'stretch-after-legs',
    kind: 'stretch',
    title: 'Oyoq mashqidan keyin',
    about: 'Son oldi, son orqasi, dumba, son ichki qismi va boldir — oyoq kunidan keyin sekin tinchlanish uchun.',
    level: 1,
    needs: [],
    items: [{ id: 'quad-stretch' }, { id: 'hamstring-stretch' }, { id: 'figure-four' }, { id: 'butterfly' }, { id: 'calf-stretch' }, { id: 'hip-flexor-stretch' }],
  },
  {
    id: 'stretch-evening',
    kind: 'stretch',
    title: 'Uyqudan oldin',
    about: 'Yotib bajariladigan sokin cho‘zilishlar va sekin nafas — kun tarangligini tushirib, uyquga tayyorlaydi.',
    level: 1,
    needs: [],
    items: [{ id: 'childs-pose', sec: 45 }, { id: 'supine-twist' }, { id: 'figure-four' }, { id: 'hamstring-stretch' }, { id: 'butterfly', sec: 45 }],
  },
  {
    id: 'stretch-hips-deep',
    kind: 'stretch',
    title: 'Tos-son harakatchanligi',
    about: 'Chuqurroq cho‘zilishlar: kaptar pozasi, kapalak va tos oldi. O‘tirish chuqurligi va tos erkinligi uchun.',
    level: 2,
    needs: [],
    items: [{ id: 'cat-cow' }, { id: 'down-dog' }, { id: 'hip-flexor-stretch', sec: 40 }, { id: 'pigeon', sec: 40 }, { id: 'butterfly' }, { id: 'figure-four' }],
  },
  {
    id: 'stretch-gentle',
    kind: 'stretch',
    women: true,
    title: 'Og‘ir kunlar uchun yengil',
    about: 'Hayz kunlari yoki charchaganda: qorin va belni bo‘shatadigan sokin pozalar. Ba’zilarga og‘riqni yengillashtiradi; kuchli og‘riqda shifokorga murojaat qiling.',
    level: 1,
    needs: [],
    items: [{ id: 'childs-pose', sec: 45 }, { id: 'cat-cow' }, { id: 'supine-twist' }, { id: 'butterfly', sec: 45 }, { id: 'figure-four' }],
  },
  {
    id: 'stretch-knee',
    kind: 'stretch',
    title: 'Tizza uchun yengil cho‘zilish',
    about: 'Tizza og‘riganda yoki artrozda: boldir, son orqasi va umurtqani bo‘shatadi. Tiz cho‘kiladigan va tizza chuqur bukiladigan pozalarsiz.',
    level: 1,
    needs: [],
    items: [{ id: 'calf-stretch' }, { id: 'supine-twist', sec: 40 }, { id: 'hamstring-stretch', sec: 45 }],
  },
  {
    id: 'stretch-neck',
    kind: 'stretch',
    title: 'Bo‘yin uchun yengil cho‘zilish',
    about: 'Bo‘yin yoki yelka og‘riganda: ko‘krak qismi va umurtqani sekin bo‘shatadi. Bosh polga tayanmaydi, qo‘llar boshdan yuqoriga ko‘tarilmaydi.',
    level: 1,
    needs: [],
    items: [{ id: 'cat-cow' }, { id: 'supine-twist' }, { id: 'hip-flexor-stretch' }, { id: 'hamstring-stretch' }],
  },
  {
    id: 'stretch-recovery',
    kind: 'stretch',
    title: 'Tiklanish uchun yengil cho‘zilish',
    about: 'Tug‘ruqdan, kasallikdan yoki uzoq tanaffusdan keyin: bo‘yin, yelka, ko‘krak, bel va boldirni bo‘shatadi. Burilish va chuqur egilish yo‘q. Kesar kesishdan keyin — shifokor ruxsati bilan.',
    level: 1,
    needs: [],
    items: [{ id: 'neck-stretch' }, { id: 'cross-body-shoulder' }, { id: 'doorway-chest' }, { id: 'cat-cow' }, { id: 'calf-stretch' }],
  },
];

const KIND_ORDER: RoutineKind[] = ['gym', 'home', 'express', 'cardio', 'stretch', 'health'];
/** Hamma to'plamlar: tur bo'yicha, har tur ichida — yozilgan tartibda */
// eski rasmli mashqlar yangi rasmlisiga almashadi (faqat yangi rasmlar ulangan yig'mada)
const ALL_ROUTINES: Routine[] = KIND_ORDER.flatMap((k) => [...BASE_ROUTINES, ...EXTRA_ROUTINES].filter((r) => r.kind === k)).map(retireRoutine);
/** Katalog (RepDB) mashqlari bor to'plam video manzili sozlanmagan yig'ilishda ko'rsatilmaydi — mashqlar rasmsiz qolardi */
export const ROUTINES: Routine[] = ALL_ROUTINES.filter((r) => CATALOG_ON || r.items.every((i) => !EXERCISE_MAP[i.id]?.lib));

// prototipsiz obyekt: «constructor», «toString» kabi kalitlar (buzuq havola) topilmagan deb qaytadi, ilovani yiqitmaydi
export const ROUTINE_MAP: Record<string, Routine> = Object.assign(Object.create(null), Object.fromEntries(ROUTINES.map((r) => [r.id, r])));

/** Mashg'ulotdagi mashqlar (mavjudlari) */
export const routineExercises = (r: Routine): { item: RoutineItem; ex: Exercise }[] =>
  r.items.flatMap((item) => (EXERCISE_MAP[item.id] ? [{ item, ex: EXERCISE_MAP[item.id] }] : []));

/** Cho'zilishda bitta ushlash (soniya) */
export const holdSec = (item: RoutineItem, ex: Exercise) => item.sec ?? ex.hold ?? 30;

/** Cho'zilish ketma-ketligi: har tomonga alohida qadam, o'tish uchun 8 soniya */
export const TRANSITION_SEC = 8;
export interface StretchStep {
  ex: Exercise;
  sec: number;
  side?: 'o‘ng' | 'chap';
}
/** ok — shu odamga mos pozalar (cheklov va sog'liq bo'yicha mos kelmaydigani o'tkazib yuboriladi) */
export function stretchSteps(r: Routine, ok: (ex: Exercise) => boolean = () => true): StretchStep[] {
  return routineExercises(r).filter(({ ex }) => ok(ex)).flatMap(({ item, ex }) => {
    const sec = holdSec(item, ex);
    return ex.perSide ? [{ ex, sec, side: 'o‘ng' as const }, { ex, sec, side: 'chap' as const }] : [{ ex, sec }];
  });
}

/** Shu mashq setlari orasidagi dam (soniya) */
export const itemRest = (r: Pick<Routine, 'rest'>, item: RoutineItem) => item.rest ?? r.rest ?? 45;

/** zalda: asosiy mashqlar oldidan yengil vazn bilan isinish setlari */
const GYM_WARMUP_SEC = 300;

/** Taxminiy davomiylik (daqiqa) */
export function routineMinutes(r: Routine): number {
  if (r.kind === 'stretch') {
    const s = stretchSteps(r).reduce((a, st) => a + st.sec + TRANSITION_SEC, 0);
    return Math.max(1, Math.round(s / 60));
  }
  const s = routineExercises(r).reduce((a, { item, ex }) => {
    const sets = item.sets ?? 3;
    const reps = item.reps ? (item.reps[0] + item.reps[1]) / 2 : 10;
    const work = ex.timed ? reps : reps * 3.2;
    const rest = itemRest(r, item);
    // mashqdan mashqqa o'tish: odatda yarim daqiqa; davra uslubida (dam 10–20 s) — o'sha qisqa damning o'zi
    return a + sets * (work * (ex.unilateral ? 2 : 1) + rest) + Math.min(30, rest);
  }, r.kind === 'gym' ? GYM_WARMUP_SEC : 0);
  // 20 daqiqagacha — aniq, uzunlari 5 daqiqagacha yaxlitlanadi
  return s < 20 * 60 ? Math.max(5, Math.round(s / 60)) : Math.round(s / 60 / 5) * 5;
}

/** Uyda mashq qilsa bo'ladigan jihozlar (jihozsiz mashqlar ham shu bo'limda) */
export const HOME_EQUIPMENT: EquipmentId[] = ['dumbbells', 'kettlebell', 'bands', 'miniBand', 'fitball', 'box', 'pullupBar', 'abWheel'];
export const isHomeExercise = (ex: Exercise) =>
  ex.equipment.every((e) => HOME_EQUIPMENT.includes(e)) && (!ex.equipmentAny || ex.equipmentAny.some((e) => HOME_EQUIPMENT.includes(e)));
