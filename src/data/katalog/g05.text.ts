// Data: RepDB (repdb.co). Katalog 5-guruh matnlari: orqa 2/4 (docs/mashqlar-katalogi-tz.md, 3.2 va 8-bo‘limlar).
import { BREATH_BRACE, BREATH_PULL } from '../exerciseText';
import { C, S } from '../safetyText';
import {
  BACK_BENCH_ROW,
  BACK_HINGE_LIGHT,
  BACK_ROW,
  BACK_UNI,
  BREATH_DL,
  BREATH_PULLOVER,
  BREATH_ROW,
  BREATH_SHRUG,
  CHEST_SUP_BEN,
  DL_BEN,
  LOWBACK_PULLOVER,
  M_CHEST_OFF,
  M_ELBOW_ANGLE,
  M_HEAD_FWD,
  M_LEAN_BACK,
  M_PULLOVER_ARCH,
  M_PULLOVER_HEAVY,
  M_ROUND,
  M_ROW_ARMS,
  M_ROW_SWING,
  M_SHRUG,
  M_SHRUG_ELBOW,
  M_SHRUG_ROLL,
  M_TWIST,
  NECK_SHRUG,
  PULLOVER_BEN,
  ROW_BEN,
  ROW_WHY,
  SHOULDER_PULLOVER,
  SHRUG_BEN,
  UNI_BEN,
} from './common';
import type { CatText } from './types';

/* Kikstend o‘lik tortish: uch variant uchun umumiy qismlar */
const KICK_STANCE = 'Bir oyoqni yarim qadam orqaga qo‘ying: orqa oyoq faqat barmoq uchi bilan polga tegadi, vazn old oyoqda.';
const KICK_DOWN = 'Tosni orqaga surib, bel tekis holda og‘irlikni old oyoq boldiri bo‘ylab tushiring.';
const KICK_STOP = 'Old oyoq son orqasida cho‘zilish sezilganda to‘xtang.';
const KICK_UP = 'Old oyoq tovoni bilan itarib, tosni oldinga surib tik turing.';
const KICK_SWITCH = 'Bir tomondagi barcha takrorlardan keyin oyoqlarni almashtiring.';
const KICK_CUES = ['Vaznning 80–90% old oyoqda', 'Orqa oyoq — faqat muvozanat uchun tirgak', 'Tos kvadrat — burilmaydi'];
const KICK_MISTAKES = [
  M_ROUND,
  { title: 'Vaznni orqa oyoqqa tashlash', why: 'Mashq ikki oyoqli tortishga aylanib, old oyoq kam ishlaydi.', fix: 'Orqa oyoq barmoq uchiga faqat tegib tursin.' },
  { title: 'Tosni burish', why: 'Gavda buralib, belga notekis yuklama tushadi.', fix: 'Ikki son suyagi oldinga qarasin; yengilroq vazn oling.' },
];
const KICK_BEN = [
  { id: 'balance' as const, text: 'Bir oyoqli tortishga yaqin, lekin barqarorroq — muvozanat kamroq xalaqit beradi.' },
  { id: 'backHealth' as const, text: 'Dumba va son orqasini har tomondan alohida kuchaytirib, nomutanosiblikni kamaytiradi.' },
];
const KICK_CHECK = 'Vaznsiz 5–6 takror bilan holatni sinang.';
const KICK_WHY = 'Bir tomonga yuklamali engashish: bel dumaloqlansa yoki tos burilsa — bel zo‘riqadi.';
const SUP_WHY = 'Ko‘krak tayanchli — bel yuklanmaydi, xavf past.';

export const TEXT: Record<string, CatText> = {
  'chest-supported-dumbbell-shrug': {
    setup: ['Qiya skameykani taxminan 30° ga qo‘ying.', 'Skameykaga ko‘krak bilan yotib, gantellarni to‘g‘ri qo‘llarda osiltiring.'],
    steps: [
      'Yelkalarni quloqqa tomon yuqoriga va biroz orqaga ko‘taring.',
      'Tepada trapetsiyani 1 soniya qisib turing.',
      'Nazorat bilan pastga tushiring.',
    ],
    cues: ['Ko‘krak tayanchda — gavda silkinmaydi', 'Yo‘nalish: yuqoriga va orqaga', 'Qo‘llar to‘g‘ri, tirsak bukilmaydi'],
    breathing: BREATH_SHRUG,
    mistakes: [M_SHRUG_ROLL, M_SHRUG_ELBOW, M_CHEST_OFF],
    benefits: [{ id: 'posture', text: 'Yelkalarni orqaga tortuvchi mushaklarni ishlatib, qaddi-qomatni tuzatadi.' }],
    safety: {
      risk: 1,
      why: 'Ko‘krak tayanchli, amplituda qisqa — xavf past. Asosiy xato — yelkalarni aylantirish.',
      joints: [NECK_SHRUG],
      check: ['Gantellarni skameyka yoniga qo‘yib, yotgach oling — skameyka qimirlamasin.'],
      bail: 'Gantellarni nazorat bilan polga qo‘ying.',
      stop: [S.neck],
    },
  },

  'db-kickstand-deadlift': {
    setup: [KICK_STANCE, 'Gantelni bir qo‘lda ushlang — u old oyoq boldiri yonida harakatlanadi.'],
    steps: [KICK_DOWN, KICK_STOP, KICK_UP, KICK_SWITCH],
    cues: KICK_CUES,
    breathing: BREATH_BRACE,
    mistakes: KICK_MISTAKES,
    benefits: KICK_BEN,
    safety: {
      risk: 2,
      why: KICK_WHY,
      joints: [BACK_UNI],
      check: [KICK_CHECK],
      bail: 'Muvozanat yo‘qolsa orqa oyoqqa tayaning va gantelni nazorat bilan polga qo‘ying.',
      stop: [S.back, S.ham],
    },
  },

  'double-db-kickstand-deadlift': {
    setup: [KICK_STANCE, 'Ikki gantelni old oyoqning ikki yonida, qo‘llar to‘g‘ri holda ushlang.'],
    steps: [KICK_DOWN, KICK_STOP, KICK_UP, KICK_SWITCH],
    cues: ['Gantellar oyoqqa yaqin harakatlanadi', KICK_CUES[0], KICK_CUES[2]],
    breathing: BREATH_BRACE,
    mistakes: KICK_MISTAKES,
    benefits: KICK_BEN,
    safety: {
      risk: 2,
      why: 'Ikki gantel bilan yuk kattaroq: bel dumaloqlansa yoki tos burilsa — bel zo‘riqadi.',
      joints: [BACK_UNI],
      check: [KICK_CHECK, 'Avval bir gantelli variantni o‘zlashtiring.'],
      bail: 'Muvozanat yo‘qolsa orqa oyoqqa tayaning va gantellarni oyoqlar yoniga, polga qo‘ying.',
      stop: [S.back, S.ham],
    },
  },

  'dumbbell-bench-pull': {
    setup: [
      'Gantellarni skameyka ostiga, yelka sathiga qo‘ying.',
      'Skameykaga yuztuban yoting: ko‘krak skameyka chetida, oyoqlar uchiga tayangan.',
      'Gantellarni neytral ushlang, qo‘llar to‘g‘ri osilgan.',
    ],
    steps: [
      'Tirsaklarni orqaga va yuqoriga olib, gantellarni ko‘krak yoniga torting.',
      'Tepada kuraklarni qisib 1 soniya ushlang.',
      'Pastda kuraklar ajralib, qo‘llar to‘liq to‘g‘rilanguncha tushiring.',
    ],
    cues: ['Ko‘krak skameykadan uzilmaydi', 'Tortish — tirsak bilan, bilak bukilmaydi', 'Pastda to‘liq cho‘zilish'],
    breathing: BREATH_PULL,
    mistakes: [M_CHEST_OFF, M_ROW_ARMS, { title: 'Boshni ko‘tarish', why: 'Bo‘yin orqaga bukilib zo‘riqadi.', fix: 'Nigoh polga, bosh gavda bilan bir chiziqda.' }],
    benefits: [ROW_BEN, CHEST_SUP_BEN],
    safety: {
      risk: 1,
      why: SUP_WHY,
      joints: [],
      check: ['Skameyka mustahkam, gantellar yaqin joyda — yotgach olinadi.'],
      bail: 'Gantellarni nazorat bilan polga qo‘ying.',
      stop: [S.shoulder, S.biceps],
    },
  },

  'dumbbell-deadlift': {
    setup: [
      'Oyoqlar son kengligida, gantellar oyoqlar yonida polda.',
      'Tosni orqaga surib, tizzalarni bukib engashing va gantellarni ushlang: bel tekis, ko‘krak ko‘tarilgan.',
    ],
    steps: [
      'Qorinni qotirib, tovonlar bilan polni itaring.',
      'Gantellarni oyoqlar bo‘ylab ko‘tarib tik turing.',
      'Tepada tosni to‘liq to‘g‘rilang — belni orqaga egmang.',
      'Sondan bukilib, gantellarni boldir o‘rtasigacha tushiring.',
    ],
    cues: ['Vazn oyoq kafti o‘rtasida', 'Gantellar oyoqlarga yaqin', 'Bo‘yin umurtqa bilan bir chiziqda'],
    breathing: BREATH_DL,
    mistakes: [M_ROUND, { title: 'Yuqoriga qarash', why: 'Bo‘yin orqaga bukilib zo‘riqadi.', fix: 'Nigohni 2–3 m oldingizdagi polga qarating.' }, M_LEAN_BACK],
    benefits: [{ id: 'backHealth', text: 'O‘lik tortishni o‘rganish uchun qulay boshlanish — shtangasiz, yengilroq vazn bilan.' }, DL_BEN],
    safety: {
      risk: 2,
      why: 'Gantellar yengilroq, lekin xato shtangadagi kabi: bel dumaloqlansa yoki gantellar tanadan uzoqlashsa — bel zo‘riqadi.',
      joints: [BACK_HINGE_LIGHT],
      check: [C.warm, 'Gantellar oyoqlar yonida, tanaga yaqin harakatlansin.'],
      bail: 'Gantellarni oyoqlar yoniga, nazorat bilan polga qo‘ying.',
      failure: 'form',
      stop: [S.back, S.radiating],
    },
  },

  'dumbbell-face-pull': {
    setup: [
      'Gantellarni ushlab, tosni orqaga surib engashing — gavda polga deyarli parallel, bel tekis.',
      'Qo‘llar yelka ostida to‘g‘ri osilgan, kaftlar orqaga qaragan.',
    ],
    steps: [
      'Tirsaklarni yon tomonga va yuqoriga olib, gantellarni yuz sathiga torting.',
      'Tepada yelka orqasi va kuraklarni 1 soniya qising.',
      'Nazorat bilan pastga tushiring.',
    ],
    cues: ['Harakatni tirsak boshlaydi', 'Yelka tirsak bilan bir sathda — keng yoy', 'Yengil vazn: texnika vazndan muhim'],
    breathing: BREATH_PULL,
    mistakes: [
      { title: 'Og‘ir vazn', why: 'Gavda silkinib, ish yelka orqasidan bel va trapetsiyaga o‘tadi.', fix: 'Yengil gantel bilan 12–20 takror bajaring.' },
      { title: 'Tirsaklarni tanaga bosish', why: 'Mashq oddiy tortishga aylanib, yelka orqasi kam ishlaydi.', fix: 'Tirsaklarni yon tomonga, yelka sathiga ko‘taring.' },
      M_SHRUG,
    ],
    benefits: [{ id: 'posture', text: 'Yelka orqasi va kuraklar orasini kuchaytirib, oldinga egilgan yelkalarni tuzatadi.' }],
    safety: {
      risk: 1,
      why: 'Yengil vazn bilan bajariladi — xavf past; engashgan holat belni statik yuklaydi.',
      joints: [
        {
          at: 'lowerBack',
          how: 'Engashgan holatda bel statik yuklama ostida; gavda silkitilsa zo‘riqadi.',
          mod: 'Qiya skameykaga ko‘krak bilan yotib bajaring.',
        },
      ],
      check: ['Yengil gantel tanlang: 12–20 takror texnikani buzmasdan bajarilsin.'],
      stop: [S.shoulder, S.back],
    },
  },

  'jefferson-curl': {
    setup: [
      'Juda yengil gantelni to‘g‘ri qo‘llarda ushlab tik turing, oyoqlar son kengligida.',
      'Chuqurroq cho‘zilish kerak bo‘lsa, mustahkam past platforma ustida turing.',
    ],
    steps: [
      'Iyakni ko‘krakka tortib, umurtqani tepadan boshlab bo‘g‘imma-bo‘g‘im buking.',
      'Gantel osilib tursin, oyoqlar deyarli to‘g‘ri — sekin pastga egiling.',
      'Pastda bel to‘liq dumaloq, son orqasida cho‘zilish seziladi.',
      'Teskari tartibda — pastdan yuqoriga umurtqani birma-bir «terib» tik turing.',
    ],
    cues: ['Juda yengil vazn — bu kuch emas, harakatchanlik mashqi', 'Sondan bukilmang: umurtqa bo‘g‘imma-bo‘g‘im bukiladi', 'Sekin, pastda sakratmang'],
    breathing: 'Pastga egilayotganda sekin nafas chiqaring, tepaga ko‘tarilayotganda nafas oling.',
    mistakes: [
      { title: 'Og‘ir vazn', why: 'Bukilgan umurtqaga katta yuk tushib, disklar zo‘riqadi.', fix: 'Bo‘sh qo‘l yoki 2–5 kg dan boshlang, asta oshiring.' },
      { title: 'Sakratish', why: 'Inersiya bukilgan umurtqani keskin zo‘riqtiradi.', fix: 'Har yo‘nalishni 3–5 soniyada sekin bajaring.' },
      { title: 'Sondan engashish', why: 'Mashq o‘lik tortishga aylanib, umurtqa harakatchanligi ishlamaydi.', fix: 'Tosni qotirib, harakatni bosh va ko‘krakdan boshlang.' },
    ],
    benefits: [{ id: 'joints', text: 'Umurtqa va son orqasi egiluvchanligini nazorat ostida oshiradi.' }],
    safety: {
      risk: 2,
      why: 'Yuk ostida umurtqa ataylab bukiladi: yengil vazn va sekin sur’atda foydali, og‘ir vazn yoki tez bajarishda — disklarga xavfli.',
      joints: [
        {
          at: 'lowerBack',
          how: 'Bukilgan umurtqaga yuk tushganda disklarga bosim oshadi.',
          mod: 'Tavsiya etilmaydi: bel churrasi yoki og‘rig‘ida bajarmang — o‘rniga «Mushuk–sigir» yoki son orqasini cho‘zish.',
        },
      ],
      check: ['Faqat juda yengil vazn: bo‘sh qo‘l bilan boshlang.', 'Platforma ustida tursangiz — u mustahkam va sirpanmaydi.'],
      bail: 'Noqulaylik sezilsa gantelni polga qo‘ying va tizzalarni bukib tik turing.',
      stop: [S.back, S.radiating, S.ham],
    },
  },

  'renegade-row': {
    setup: [
      'Ikki olti qirrali gantelni yelka kengligida qo‘ying va dastalariga tayanib baland planka holatiga o‘ting.',
      'Oyoqlarni keng qo‘ying — tos qimirlamay turishi osonroq. Tana boshdan tovongacha bir chiziqda.',
    ],
    steps: [
      'Qorin va dumbani qotiring.',
      'Bir gantelni tirsakni qovurg‘alar bo‘ylab orqaga olib, son tomonga torting.',
      'Tos polga parallel qoladi — gavda burilmaydi.',
      'Gantelni nazorat bilan polga qo‘ying va ikkinchi qo‘l bilan takrorlang.',
    ],
    cues: ['Yengil gantel: maqsad — burilishga qarshilik', 'Tepada qisqa pauza — nazoratni ko‘rsatadi', 'Yelkalar quloqdan uzoq'],
    breathing: BREATH_PULL,
    mistakes: [
      { title: 'Tosni burish', why: 'Gavda buralib, qorin mushaklari ishlamaydi va bel zo‘riqadi.', fix: 'Oyoqlarni kengroq qo‘ying, vaznni kamaytiring.' },
      { title: 'Belning osilib qolishi', why: 'Tos pastga tushsa, bel umurtqalari zo‘riqadi.', fix: 'Qorin va dumbani qotirib, tanani bir chiziqda tuting.' },
      { title: 'Dumaloq gantel', why: 'Gantel aylanib ketib, bilak qayriladi.', fix: 'Olti qirrali gantel ishlating, dastani mahkam ushlang.' },
    ],
    benefits: [{ id: 'core', text: 'Qorin va yon mushaklarni burilishga qarshi ishlatadi — orqa va kor birga mashq qiladi.' }, ROW_BEN],
    safety: {
      risk: 2,
      why: 'Tana vazni gantel dastasi orqali bilakka tushadi: gantel aylansa bilak qayriladi; charchaganda bel osilib qoladi.',
      joints: [
        {
          at: 'wrist',
          how: 'Tana vazni gantel dastasi orqali bilakka tushadi; gantel aylansa bilak keskin bukiladi.',
          mod: 'Olti qirrali gantel, bilak to‘g‘ri; og‘risa — ko‘krak tayanchli tortishga o‘ting.',
        },
        {
          at: 'lowerBack',
          how: 'Planka holatida bel osilib qolsa, bel umurtqalari zo‘riqadi.',
          mod: 'Tizzalarga tayanib bajaring yoki skameykaga tayanib tortishga o‘ting.',
        },
      ],
      check: ['Faqat olti qirrali (dumalamaydigan) gantel; pol sirpanmaydi.'],
      bail: 'Muvozanat yo‘qolsa gantelni qo‘yib yuboring va tizzalarga tushing.',
      stop: [S.wrist, S.back],
    },
  },

  'single-arm-chest-supported-dumbbell-row': {
    setup: [
      'Qiya skameykani 30–45° ga qo‘yib, ko‘krak bilan yoting.',
      'Gantelni bir qo‘lda ushlang, qo‘l to‘g‘ri pastga osilgan; ikkinchi qo‘l skameykani ushlaydi.',
    ],
    steps: [
      'Tirsakni tanadan o‘tguncha orqaga olib, gantelni biqinga torting.',
      'Tepada kurakni qisib 1 soniya ushlang.',
      'Nazorat bilan tushiring; bir tomonni tugatib, qo‘lni almashtiring.',
    ],
    cues: ['Ko‘krak tayanchda', 'Ikki tomonda takrorlar soni teng', 'Gavda burilmaydi'],
    breathing: BREATH_PULL,
    mistakes: [M_CHEST_OFF, M_TWIST, M_ROW_ARMS],
    benefits: [ROW_BEN, UNI_BEN],
    safety: {
      risk: 1,
      why: SUP_WHY,
      joints: [],
      check: ['Skameyka mustahkam; gantelni yotgach oling.'],
      bail: 'Gantelni nazorat bilan polga qo‘ying.',
      stop: [S.shoulder, S.biceps],
    },
  },

  'chest-supported-kettlebell-row': {
    setup: ['Qiya skameykaga ko‘krak bilan yoting, ikki qo‘lda bittadan girya osilib tursin.', 'Qorinni qotirib, kuraklarni biroz yig‘ing.'],
    steps: [
      'Giryalarni son tomonga, tirsaklarni tanaga yaqin olib torting.',
      'Tepada kuraklarni qisib qisqa pauza qiling.',
      'Sekin, nazorat bilan pastga tushiring.',
    ],
    cues: ['Gavda chayqalmaydi', 'Tortishni orqa mushaklari boshlaydi', 'Tirsaklar tanaga yaqin — keng mushak ishlaydi'],
    breathing: BREATH_PULL,
    mistakes: [M_CHEST_OFF, M_ROW_ARMS, { title: 'Tirsaklarni yoyish', why: 'Yuk keng mushakdan yelka orqasiga o‘tadi.', fix: 'Tirsaklarni biqinga yaqin olib boring.' }],
    benefits: [ROW_BEN, CHEST_SUP_BEN],
    safety: {
      risk: 1,
      why: SUP_WHY,
      joints: [],
      check: ['Giryalarni skameyka yoniga qo‘yib, yotgach oling.'],
      bail: 'Giryalarni nazorat bilan polga qo‘ying.',
      stop: [S.shoulder, S.biceps],
    },
  },

  'double-kettlebell-row': {
    setup: [
      'Ikki giryani oyoqlar yoniga qo‘ying, oyoqlar son kengligida.',
      'Tosni orqaga surib engashing, bel tekis; giryalarni ushlang — qo‘llar yelka ostida osilgan.',
    ],
    steps: [
      'Tirsaklarni orqaga olib, giryalarni sonlar tomonga torting.',
      'Tepada kuraklarni qising.',
      'Nazorat bilan tushiring — gavda burchagi o‘zgarmaydi.',
    ],
    cues: ['Tortayotganda tik turib ketmang', 'Nigoh oldinroqdagi polda', 'Qorin qotgan'],
    breathing: BREATH_ROW,
    mistakes: [M_ROW_SWING, M_ROUND, M_ROW_ARMS],
    benefits: [ROW_BEN, { id: 'grip', text: 'Girya dastasini ushlab turish ushlash kuchini oshiradi.' }],
    safety: {
      risk: 2,
      why: ROW_WHY,
      joints: [BACK_ROW],
      check: ['Giryalarni poldan bel tekis holda, sondan bukilib oling.'],
      bail: 'Giryalarni nazorat bilan polga qo‘ying. Charchoqdan gavda silkitila boshlasa — set tugadi.',
      failure: 'form',
      stop: [S.back, S.radiating],
    },
  },

  'floor-kettlebell-pullover': {
    setup: [
      'Polga chalqancha yoting, tizzalar bukik, oyoq kaftlari polda.',
      'Giryani dastasidan ikki qo‘l bilan ushlab, ko‘krak ustiga ko‘taring — tirsaklar biroz bukik.',
    ],
    steps: [
      'Tirsak burchagini qotirib, giryani yoy bo‘ylab bosh ortiga tushiring.',
      'Qo‘llarning yuqori qismi polga tekkanda to‘xtang.',
      'Keng mushak bilan giryani o‘sha yoy bo‘ylab ko‘krak ustiga qaytaring.',
    ],
    cues: ['Bel polga bosilgan', 'Tepada keng mushakni qising', 'Dastani mahkam ushlang'],
    breathing: BREATH_PULLOVER,
    mistakes: [
      M_PULLOVER_ARCH,
      M_ELBOW_ANGLE,
      { title: 'Giryani polga urish', why: 'Yelka keskin zo‘riqadi, girya qo‘ldan chiqishi mumkin.', fix: 'Qo‘llar polga sekin tegsin, pastda «sakratmang».' },
    ],
    benefits: [PULLOVER_BEN, { id: 'joints', text: 'Pol amplitudani cheklaydi — yelkaga skameykadagi variantdan yengilroq.' }],
    safety: {
      risk: 1,
      why: 'Pol harakatni cheklaydi — yelka haddan cho‘zilmaydi. Asosiy xavf — giryani yuz ustida ushlab turish.',
      joints: [
        {
          at: 'shoulder',
          how: 'Bosh ortida yelka cho‘zilgan holatda; og‘ir girya yelka bo‘g‘imini zo‘riqtiradi.',
          mod: 'Yengilroq girya oling, qo‘llar polga tegmasdan oldin to‘xtang.',
        },
      ],
      check: ['Girya dastasini butun kaft bilan mahkam o‘rab ushlang.'],
      bail: 'Ushlay olmasangiz giryani ko‘krak ustiga qaytaring va yonboshga ag‘darilib polga qo‘ying.',
      stop: [S.shoulder],
    },
  },

  'kettlebell-deadlift': {
    setup: [
      'Oyoqlar yelka kengligida, girya oyoqlar orasida — oyoq kafti o‘rtasi chizig‘ida.',
      'Tosni orqaga surib, tizzalarni bukib engashing va dastani ikki qo‘l bilan ushlang; bel tekis.',
    ],
    steps: [
      'Qorinni qotirib, polni oyoqlar bilan itaring.',
      'Giryani boldirga yaqin olib, tik turing.',
      'Tepada tosni to‘g‘rilang, yelkalar orqaga.',
      'Sondan bukilib, giryani nazorat bilan polga qo‘ying.',
    ],
    cues: ['Polni itaring — bel bilan ko‘tarmang', 'Girya boldirga yaqin', 'Nigoh oldinroqdagi polda'],
    breathing: BREATH_DL,
    mistakes: [
      M_ROUND,
      { title: 'O‘tirib ko‘tarish', why: 'Tizzalar ko‘p bukilib, mashq o‘tirishga aylanadi — dumba va son orqasi kam ishlaydi.', fix: 'Tosni orqaga suring, boldir deyarli tik qolsin.' },
      M_LEAN_BACK,
    ],
    benefits: [{ id: 'backHealth', text: 'Poldan to‘g‘ri ko‘tarishni o‘rgatadi — kundalik hayotda og‘ir narsalarni ko‘tarish xavfsizroq bo‘ladi.' }],
    safety: {
      risk: 2,
      why: 'Asosiy xato — giryani dumaloq bel bilan poldan ko‘tarish. To‘g‘ri bajarilsa — o‘lik tortishni o‘rganish uchun eng xavfsiz boshlanish.',
      joints: [BACK_HINGE_LIGHT],
      check: ['Girya oyoqlar orasida, boldirga yaqin turadi.'],
      bail: 'Giryani nazorat bilan oyoqlar orasiga qo‘ying.',
      stop: [S.back, S.radiating],
    },
  },

  'kettlebell-kickstand-deadlift': {
    setup: [KICK_STANCE, 'Giryani old oyoq yoniga qo‘ying va uni bir qo‘l bilan dastasidan ushlang.'],
    steps: [KICK_DOWN, KICK_STOP, KICK_UP, KICK_SWITCH],
    cues: ['Girya boldirga yaqin tushadi', KICK_CUES[0], KICK_CUES[2]],
    breathing: BREATH_BRACE,
    mistakes: KICK_MISTAKES,
    benefits: KICK_BEN,
    safety: {
      risk: 2,
      why: KICK_WHY,
      joints: [BACK_UNI],
      check: [KICK_CHECK],
      bail: 'Muvozanat yo‘qolsa orqa oyoqqa tayaning va giryani nazorat bilan polga qo‘ying.',
      stop: [S.back, S.ham],
    },
  },

  'kettlebell-pullover': {
    setup: [
      'Skameykaga yoting, oyoqlar polda; giryani shoxlaridan (dastaning ikki yon qismidan) ushlang.',
      'Giryani ko‘krak ustiga ko‘taring, tirsaklar biroz bukik.',
    ],
    steps: [
      'Tirsak burchagini qotirib, giryani yoy bo‘ylab bosh ortiga tushiring.',
      'Qo‘llar gavda chizig‘iga yetganda to‘xtang.',
      'Keng mushak bilan giryani ko‘krak ustiga qaytaring.',
    ],
    cues: ['Bel skameykaga bosilgan', 'Shoxlarni mahkam siqing — pastda girya ag‘darilishga intiladi', 'Og‘riqsiz chuqurlikkacha'],
    breathing: BREATH_PULLOVER,
    mistakes: [M_PULLOVER_ARCH, M_ELBOW_ANGLE, M_PULLOVER_HEAVY],
    benefits: [PULLOVER_BEN],
    safety: {
      risk: 2,
      why: 'Girya yuz ustida yoy bo‘ylab harakatlanadi va pastda ag‘darilishga intiladi; yelka kuchli cho‘ziladi.',
      joints: [SHOULDER_PULLOVER, LOWBACK_PULLOVER],
      check: ['Giryani shoxlaridan butun kaft bilan mahkam ushlang.', 'Giryani sonlarga qo‘yib o‘tiring, so‘ng u bilan birga orqaga yoting.'],
      bail: 'Ushlay olmasangiz giryani ko‘krak ustiga qaytarib, ko‘kragingizga qo‘ying — bosh ortida qo‘yib yubormang.',
      stop: [S.shoulder, S.back],
    },
  },

  'kettlebell-shrug': {
    setup: ['Ikki qo‘lda bittadan girya, kaftlar tanaga qaragan; oyoqlar son kengligida tik turing.'],
    steps: [
      'Qo‘llar to‘g‘ri, yelkalar bo‘sh.',
      'Yelkalarni quloqqa tomon tik ko‘taring va trapetsiyani qising.',
      'Qisqa ushlab, sekin tushiring.',
    ],
    cues: ['Faqat yelkalar harakatlanadi', 'Tik yuqoriga va pastga', 'Qorin qotgan, bel neytral'],
    breathing: BREATH_SHRUG,
    mistakes: [M_SHRUG_ROLL, M_SHRUG_ELBOW, M_HEAD_FWD],
    benefits: [SHRUG_BEN],
    safety: {
      risk: 1,
      why: 'Qisqa amplituda, xavf past. Asosiy xato — yelkalarni aylantirish va boshni oldinga cho‘zish.',
      joints: [NECK_SHRUG],
      check: ['Giryalarni poldan bel tekis holda, o‘tirib oling.'],
      stop: [S.neck],
    },
  },

  'kettlebell-single-leg-deadlift': {
    setup: ['Giryani bir qo‘lda ushlab, qarama-qarshi oyoqda turing.', 'Tayanch oyoq tizzasi biroz bukik va qotgan.'],
    steps: [
      'Tosdan engashib, bo‘sh oyoqni to‘g‘ri orqaga uzating.',
      'Gavda polga parallel bo‘lguncha giryani polga tomon tushiring.',
      'Tayanch oyoq tovoni bilan itarib, tik holatga qayting.',
      'Bir tomonni tugatib, oyoqni almashtiring.',
    ],
    cues: ['Tos kvadrat — ko‘tarilgan oyoq uchi pastga qaraydi', 'Nigoh bir nuqtada — muvozanat oson', 'Bel tekis, bosh umurtqa bilan bir chiziqda'],
    breathing: 'Tepada nafas olib qorinni qotiring, ko‘tarilgach nafas chiqaring.',
    mistakes: [
      { title: 'Tos ochilib ketadi', why: 'Gavda buriladi, son orqasi o‘rniga bel ishlaydi.', fix: 'Ko‘tarilgan oyoq uchini polga qarating, sekin bajaring.' },
      M_ROUND,
      { title: 'Tayanch tizzani qulflash', why: 'Tizza zo‘riqadi va muvozanat yomonlashadi.', fix: 'Tizzani biroz bukik holda qotiring.' },
    ],
    benefits: [{ id: 'balance', text: 'Bir oyoqda muvozanat — yiqilishning oldini olishga yordam beradi.' }, KICK_BEN[1]],
    safety: {
      risk: 2,
      why: 'Bir oyoqda engashish: muvozanat va bel holatini bir vaqtda nazorat qilish kerak.',
      joints: [BACK_UNI],
      check: ['Yonida devor yoki tayanch bo‘lsin.', 'Vaznsiz 5–6 takror bilan muvozanatni sinang.'],
      bail: 'Muvozanat yo‘qolsa giryani polga qo‘yib, ikkinchi oyoqni polga tushiring.',
      stop: [S.back, S.ham],
    },
  },

  'one-arm-kettlebell-row': {
    setup: [
      'Bir qo‘l va bir tizzani skameykaga qo‘ying: gavda polga deyarli parallel, bel tekis.',
      'Giryani ikkinchi qo‘lda ushlang, qo‘l to‘g‘ri osilgan.',
    ],
    steps: [
      'Tirsakni orqaga olib, giryani son tomonga torting.',
      'Tepada kurakni qising.',
      'Nazorat bilan tushiring; bir tomonni tugatib, qo‘lni almashtiring.',
    ],
    cues: ['Gavda burilmaydi', 'Orqa bilan torting, qo‘l bilan emas', 'Nigoh oldinroqdagi polda'],
    breathing: BREATH_PULL,
    mistakes: [M_TWIST, M_ROW_ARMS, M_ROUND],
    benefits: [ROW_BEN, UNI_BEN],
    safety: {
      risk: 1,
      why: 'Bir qo‘l va tizza skameykada — bel tayanchli, xavf past.',
      joints: [BACK_BENCH_ROW],
      check: ['Bir qo‘l va bir tizza skameykada — bel tekis, gavda polga deyarli parallel.'],
      stop: [S.back],
    },
  },

  'cable-bent-over-row': {
    setup: [
      'Pastki blokka to‘g‘ri yoki V-dasta ulang.',
      'Dastani ushlab blokdan bir-ikki qadam orqaga chiqing va tosni orqaga surib engashing; tizzalar biroz bukik.',
    ],
    steps: [
      'Dastani ko‘krak pastiga torting, tirsaklar orqaga.',
      'Tepada kuraklarni qising.',
      'Blokning tortishiga qarshilik qilib, qo‘llar to‘liq cho‘zilguncha qaytaring.',
    ],
    cues: ['Engashish burchagi qotgan — tik turib ketmang', 'Bel boshdan tosgacha tekis', 'Qaytishda sekin'],
    breathing: BREATH_ROW,
    mistakes: [
      M_ROW_SWING,
      M_ROUND,
      { title: 'Blok tortib ketishi', why: 'Qaytishda nazorat yo‘qolsa, gavda oldinga tortilib bel zo‘riqadi.', fix: 'Oyoqlarni mahkam tirang, vaznni kamaytiring.' },
    ],
    benefits: [ROW_BEN],
    safety: {
      risk: 2,
      why: 'Engashgan holatda bel statik yuklama ostida; blok gavdani oldinga ham tortadi.',
      joints: [BACK_ROW],
      check: [C.stack],
      bail: 'Dastani nazorat bilan blokka qaytaring — qo‘yib yubormang.',
      failure: 'form',
      stop: [S.back, S.radiating],
    },
  },
};
