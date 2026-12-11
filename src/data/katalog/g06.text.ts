// Data: RepDB (repdb.co). Katalog 6-guruh matnlari: orqa 3/4 (docs/mashqlar-katalogi-tz.md, 3.2 va 8-bo‘limlar).
import { BREATH_BRACE, BREATH_PULL } from '../exerciseText';
import { BAR_DOWN, C, S } from '../safetyText';
import {
  CABLE_ROW_BACK,
  ELBOW_UNDER,
  LAT_BEN,
  LOWBACK_PULLOVER,
  M_ELBOW_ANGLE,
  M_HEAD_FWD,
  M_KIP,
  M_PD_ARMS,
  M_PD_HALF,
  M_PD_LEAN,
  M_PD_SWING,
  M_PU_DROP,
  M_PU_HALF,
  M_PULLOVER_ARCH,
  M_PULLOVER_HEAVY,
  M_ROUND,
  M_ROW_ARMS,
  M_ROW_SWING,
  M_SHRUG,
  M_WRIST_UNDER,
  PD_SEAT,
  PU_BAR,
  PU_BOX,
  PU_ELBOW,
  PU_SHOULDER,
  PU_WHY,
  PULLOVER_BEN,
  ROW_BEN,
  SHOULDER_PULLOVER,
  UNI_BEN,
} from './common';
import type { CatText } from './types';

const PD_WHY = 'Trenajyor, yuklama sozlanadi — xavf past.';
const PU_STOP = [S.shoulder, S.elbow, S.biceps];
const OVERHEAD_OK = 'Yelkangiz tepada to‘liq va og‘riqsiz harakatlanishini oldindan tekshiring.';
const SEATED_WHY = 'O‘tirib, oyoq tayanchli — xavf past. Asosiy xato — gavdani burish va silkitish.';
const M_LEAN_ROW = { title: 'Orqaga og‘ish', why: 'Gavda og‘irligi ishni bajarib, orqa mushaklari kam ishlaydi.', fix: 'Vaznni kamaytiring, gavdani tik tuting.' };
const M_TURN = { title: 'Gavdani burib tortish', why: 'Gavda aylanib, keng mushak o‘rniga yon mushaklar ishlaydi.', fix: 'Ikki yelka oldinga qarasin, vaznni kamaytiring.' };

export const TEXT: Record<string, CatText> = {
  'close-grip-lat-pulldown': {
    setup: [PD_SEAT, 'Tor V-dastani kaftlar bir-biriga qaragan holda ushlang, qo‘llar tepada to‘g‘ri.'],
    steps: [
      'Kuraklarni pastga tushirib harakatni boshlang.',
      'Tirsaklarni pastga va orqaga olib, dastani ko‘krak yuqorisiga torting.',
      'Pastda keng mushakni qisib, nazorat bilan qo‘llar to‘g‘rilanguncha qaytaring.',
    ],
    cues: ['Biroz orqaga og‘ing — yotib olmang', 'Tirsak bilan torting, kaft bilan emas', 'Inersiyasiz, bir tekis'],
    breathing: BREATH_PULL,
    mistakes: [M_PD_LEAN, M_PD_SWING, M_PD_HALF],
    benefits: [LAT_BEN],
    safety: { risk: 1, why: PD_WHY, joints: [], check: [PD_SEAT, C.stack], stop: [S.shoulder, S.elbow] },
  },

  'kneeling-cable-row': {
    setup: [
      'Blokni ko‘krak balandligiga qo‘ying, arqon yoki ikki dastali tutqich ulang.',
      'Blokka qarab tik tiz cho‘king — og‘irlik bloki tagiga tushib qolmaydigan masofada.',
    ],
    steps: [
      'Dastani ikki qo‘l bilan ko‘krak sathida, oldinda ushlang.',
      'Tirsaklarni orqaga olib, dastani to‘sh suyagiga torting va kuraklarni qising.',
      'Nazorat bilan qo‘llar to‘liq cho‘zilguncha qaytaring.',
    ],
    cues: ['Tik turing — orqaga og‘ib tugatmang', 'Qorin va dumba qotgan', 'Avval kuraklar, keyin qo‘llar'],
    breathing: BREATH_PULL,
    mistakes: [M_LEAN_ROW, M_ROW_ARMS, M_SHRUG],
    benefits: [ROW_BEN, { id: 'core', text: 'Tiz cho‘kkan holat tosdan yordamni olib tashlaydi — kor butun set davomida ishlaydi.' }],
    safety: {
      risk: 1,
      why: 'Yengil-o‘rta vazn, tiz cho‘kib bajariladi — xavf past.',
      joints: [],
      check: [C.stack, 'Tizzalar ostiga yumshoq to‘shama qo‘ying.'],
      stop: [S.shoulder, S.knee],
    },
  },

  'one-arm-lat-pulldown': {
    setup: ['Yuqori blokka bitta dasta ulang va son yostig‘i ostiga o‘tiring.', 'Dastani bir qo‘l bilan ushlang, qo‘l tepada to‘liq to‘g‘ri.'],
    steps: [
      'Tirsakni son tomonga tushirib, dastani yelkaga torting.',
      'Pastda qisqa pauza qilib, keng mushakni qising.',
      'Nazorat bilan qo‘lni tepaga to‘liq cho‘zing; bir tomonni tugatib, qo‘lni almashtiring.',
    ],
    cues: ['Tepada blok tomonga biroz og‘ing — cho‘zilish chuqurroq', 'Tirsak bilan torting', 'Qaytish sekin'],
    breathing: BREATH_PULL,
    mistakes: [M_TURN, M_PD_ARMS, M_PD_HALF],
    benefits: [LAT_BEN, UNI_BEN],
    safety: { risk: 1, why: PD_WHY, joints: [], check: [PD_SEAT, C.stack], stop: [S.shoulder, S.elbow] },
  },

  'one-arm-seated-cable-row': {
    setup: ['O‘tirib oyoqlarni tayanchga qo‘ying, tizzalar biroz bukik.', 'Bitta dastani bir qo‘l bilan ushlang: gavda tik, qorin qotgan.'],
    steps: [
      'Kurakni orqaga tortib, dastani pastki qovurg‘alarga torting.',
      'Gavdani burmay, yelkani ko‘tarmay qisqa pauza qiling.',
      'Nazorat bilan qo‘lni cho‘zing — kurak oldinga chiqadi, bel dumaloqlanmaydi; keyin qo‘lni almashtiring.',
    ],
    cues: ['Ikki yelka ham oldinga qaraydi', 'Tirsak tanaga yaqin', 'Oldinda kurak cho‘ziladi, bel emas'],
    breathing: BREATH_PULL,
    mistakes: [M_TURN, M_SHRUG, M_LEAN_ROW],
    benefits: [ROW_BEN, UNI_BEN],
    safety: { risk: 1, why: SEATED_WHY, joints: [CABLE_ROW_BACK], check: [C.stack], stop: [S.back, S.shoulder] },
  },

  'reverse-grip-lat-pulldown': {
    setup: ['Yuqori blokka to‘g‘ri dasta ulang, son yostig‘ini sozlab o‘tiring.', 'Dastani yelka kengligida ostdan ushlang.'],
    steps: [
      'Ko‘krakni ko‘tarib, tirsaklarni pastga va biqinga olib dastani ko‘krak yuqorisiga torting.',
      'Pastda keng mushak va bitsepsni qising.',
      'Nazorat bilan qo‘llar to‘liq cho‘zilguncha qaytaring.',
    ],
    cues: ['Ko‘krak yuqorida, haddan orqaga og‘mang', 'Tirsak bilan torting', 'Tepada tirsakni yumshoq to‘g‘rilang'],
    breathing: BREATH_PULL,
    mistakes: [M_PD_LEAN, M_PD_SWING, M_WRIST_UNDER],
    benefits: [LAT_BEN],
    safety: {
      risk: 1,
      why: 'Trenajyor, yuklama sozlanadi — xavf past; ostdan ushlashda bitseps payi ko‘proq yuklanadi.',
      joints: [ELBOW_UNDER],
      check: [PD_SEAT, C.stack],
      stop: [S.elbow, S.biceps],
    },
  },

  'wide-grip-seated-cable-row': {
    setup: ['O‘tirib oyoqlarni tayanchga qo‘ying, tizzalar biroz bukik.', 'Keng dastani yelkadan kengroq ustdan ushlang, gavda tik.'],
    steps: [
      'Tirsaklarni yon tomonga va orqaga olib, dastani qorin yuqorisiga torting.',
      'Tepada kuraklarni qising.',
      'Nazorat bilan qo‘llar cho‘zilguncha qaytaring.',
    ],
    cues: ['Gavda tik — oldinga-orqaga chayqalmaydi', 'Tirsaklar keng va baland', 'Tizzalar biroz bukik'],
    breathing: BREATH_PULL,
    mistakes: [M_ROW_SWING, M_ROW_ARMS, M_SHRUG],
    benefits: [ROW_BEN],
    safety: { risk: 1, why: SEATED_WHY, joints: [CABLE_ROW_BACK], check: [C.stack], stop: [S.back, S.shoulder] },
  },

  'plate-pullover': {
    setup: [
      'Skameykaga yoting, oyoqlar polga mahkam tiralgan.',
      'Diskni ikki qo‘l bilan chetlaridan mahkam ushlab, ko‘krak ustiga qo‘llar deyarli to‘g‘ri holda ko‘taring.',
    ],
    steps: [
      'Tirsak burchagini qotirib, diskni yoy bo‘ylab bosh ortiga tushiring.',
      'Toza, og‘riqsiz cho‘zilish nuqtasida to‘xtang.',
      'Keng mushak bilan diskni o‘sha yoy bo‘ylab ko‘krak ustiga qaytaring.',
    ],
    cues: ['Tirsaklar yumshoq va qotgan', 'Yelkani haddan cho‘zmang', 'Oyoqlar polga mahkam'],
    breathing: 'Diskni bosh ortiga tushirayotganda chuqur nafas oling, ko‘krak ustiga qaytarayotganda chiqaring.',
    mistakes: [M_PULLOVER_ARCH, M_ELBOW_ANGLE, M_PULLOVER_HEAVY],
    benefits: [PULLOVER_BEN],
    safety: {
      risk: 2,
      why: 'Disk yuz ustida yoy bo‘ylab harakatlanadi: barmoqlar bo‘shasa yuzga tushadi; pastda yelka kuchli cho‘ziladi.',
      joints: [SHOULDER_PULLOVER, LOWBACK_PULLOVER],
      check: ['Diskni chetlaridan butun kaft bilan ushlang — teshigidan barmoq bilan ilmang.', 'Yengil diskdan boshlang: 5–10 kg yetarli.'],
      bail: 'Ushlay olmasangiz diskni ko‘krak ustiga qaytarib, ko‘kragingizga qo‘ying — bosh ortida qo‘yib yubormang.',
      stop: [S.shoulder, S.back],
    },
  },

  'bodyweight-good-morning': {
    setup: ['Oyoqlar son kengligida, qo‘llar bosh ortida — tirsaklar yon tomonga.', 'Tizzalar biroz bukik, qorin qotgan.'],
    steps: [
      'Tosni orqaga surib, bel tekis holda gavdani oldinga engashtiring.',
      'Son orqasida cho‘zilish sezilganda yoki gavda polga parallelga yaqinlashganda to‘xtang.',
      'Tosni oldinga itarib, tik holatga qayting.',
    ],
    cues: ['Tos bilan orqadagi eshikni yopayotgandek', 'Boshdan dumg‘azagacha umurtqa tekis', 'Chuqurlik — son orqasi ruxsat berguncha'],
    breathing: BREATH_BRACE,
    mistakes: [
      M_ROUND,
      { title: 'Tizzalarni bukib o‘tirish', why: 'Harakat o‘tirishga aylanib, son orqasi cho‘zilmaydi.', fix: 'Tizza burchagini o‘zgartirmang — harakat faqat tosda.' },
      { title: 'Boshni qo‘llar bilan bosish', why: 'Bo‘yin oldinga bukilib zo‘riqadi.', fix: 'Qo‘llar boshga faqat tegib tursin, tirsaklar yon tomonga.' },
    ],
    benefits: [{ id: 'backHealth', text: 'Sondan bukilishni o‘rgatadi — og‘irlik bilan o‘lik tortishga tayyorlaydi.' }],
    safety: {
      risk: 1,
      why: 'O‘z vazni bilan — xavf past. Asosiy xato — sondan emas, beldan bukilish.',
      joints: [
        {
          at: 'lowerBack',
          how: 'Bel dumaloqlansa, yuk sondan bel bo‘g‘imlariga o‘tadi.',
          mod: 'Amplitudani kamaytiring; og‘riq bo‘lsa — ko‘prikcha yoki tos ko‘tarish.',
        },
      ],
      check: ['Avval oyna oldida, yon tomondan qarab bel tekisligini tekshiring.'],
      stop: [S.back, S.ham],
    },
  },

  'machine-back-extension': {
    setup: [
      'Trenajyorga o‘tiring, oyoqlar tayanchda; orqa yostiq kuraklarning pastki uchida — bo‘yinga tegmasin.',
      'Yon dastalarni ushlang va gavdani biroz oldinga egib boshlang.',
    ],
    steps: [
      'Bel mushaklari bilan yostiqni orqaga itaring.',
      'Gavda tik yoki biroz orqada — neytral holatda to‘xtang.',
      'Og‘irlikka qarshilik qilib, sekin boshlang‘ich holatga qayting.',
    ],
    cues: ['Harakat beldan — bosh va yelkani orqaga otmang', 'Ikki yo‘nalish ham sekin', 'Yengil vazndan boshlang'],
    breathing: 'Orqaga itarayotganda nafas chiqaring, qaytayotganda nafas oling.',
    mistakes: [
      { title: 'Haddan orqaga egilish', why: 'Bel bo‘g‘imchalari siqilib, og‘riq paydo bo‘ladi.', fix: 'Neytral, tik holatda to‘xtang.' },
      { title: 'Yostiq noto‘g‘ri joyda', why: 'Juda baland — bo‘yinni bosadi, juda past — amplituda yo‘qoladi.', fix: 'Yostiqni kuraklarning pastki uchiga moslang.' },
      { title: 'Og‘ir vazn va tezlik', why: 'Bel inersiya bilan keskin yuklanadi.', fix: 'Yengil vazn, sekin va nazoratli takrorlar.' },
    ],
    benefits: [{ id: 'backHealth', text: 'Bel mushaklarini nazoratli yuklama bilan alohida kuchaytiradi.' }],
    safety: {
      risk: 1,
      why: 'Trenajyor, yuklama sozlanadi — xavf past. Asosiy xato — haddan orqaga egilish va og‘ir vazn.',
      joints: [
        {
          at: 'lowerBack',
          how: 'Tana neytraldan o‘tib orqaga egilsa yoki og‘ir vazn keskin olinsa, bel bo‘g‘imchalari zo‘riqadi.',
          mod: 'Yengil vazn, qisqaroq amplituda; og‘riq bo‘lsa — ko‘prikcha.',
        },
      ],
      check: [C.seat('orqa yostiq kuraklar ostida, oyoqlar tayanchda'), C.stack],
      stop: [S.back, S.radiating],
    },
  },

  'rope-climb': {
    setup: [
      'Arqonni boshingizdan iloji boricha yuqoridan ikki qo‘l bilan ushlang.',
      'Arqonni bir oyoq atrofiga o‘rang yoki ikki oyoq orasida qisib, «oyoq qulfi» qiling.',
    ],
    steps: [
      'Qo‘llar bilan tortib, tizzalarni ko‘krakka torting.',
      'Oyoqlar bilan arqonni qisib, oyoq qulfi ustida tik turing.',
      'Qo‘llarni navbat bilan yuqoriroq oling, oyoqlarni bo‘shatib, yuqoriroqda qayta qising.',
      'Tushishda qo‘llarni navbat bilan pastroq oling, tezlikni oyoqlar bilan nazorat qiling — sirpanmang.',
    ],
    cues: ['Avval oyoq qulfini past balandlikda o‘rganing', 'Oyoqlar ishning yarmini oladi', 'Tushish — mashqning bir qismi'],
    breathing: 'Tortayotganda nafas chiqaring, oyoq qulfida turganda nafas oling.',
    mistakes: [
      { title: 'Faqat qo‘l bilan chiqish', why: 'Qo‘llar tez charchab, balandda kuch tugaydi.', fix: 'Har tortishdan keyin oyoq qulfiga tayaning.' },
      { title: 'Sirpanib tushish', why: 'Kaftlar kuyadi, nazorat yo‘qolib yiqilish mumkin.', fix: 'Qo‘lma-qo‘l, oyoqlar bilan tormozlab tushing.' },
      { title: 'Yuqoridan sakrash', why: 'Balanddan qo‘nish tizza va to‘piqni jarohatlaydi.', fix: 'Doim pastgacha nazorat bilan tushing.' },
    ],
    benefits: [{ id: 'grip', text: 'Ushlash kuchi, keng mushak va qorinni bir vaqtda kuchaytiradi.' }],
    safety: {
      risk: 3,
      why: 'Balandlikda bajariladi: ushlash bo‘shasa yoki sirpanib tushilsa — yiqilish va kaft kuyishi xavfi.',
      joints: [
        {
          at: 'shoulder',
          how: 'Charchagan holda osilib qolish va keskin tortish yelka bo‘g‘imini zo‘riqtiradi.',
          mod: 'Past balandlikda, oyoq qulfi bilan mashq qiling; og‘risa — turnikda tortilishga o‘ting.',
        },
        {
          at: 'elbow',
          how: 'Ko‘p takrorli tortish tirsak paylarini zo‘riqtiradi.',
          mod: 'Setlar orasida yetarli dam oling, hajmni asta oshiring.',
        },
      ],
      check: ['Arqon mahkam osilgan, ostida yumshoq mat bor.', 'Avval yarim balandlikkacha chiqib-tushishni o‘rganing.', 'Kaftlar quruq; kerak bo‘lsa magneziya.'],
      bail: 'Kuch tugasa oyoq qulfida turib dam oling, so‘ng qo‘lma-qo‘l pastga tushing — sakramang.',
      failure: 'form',
      stop: PU_STOP,
    },
  },

  'behind-the-neck-lat-pulldown': {
    setup: ['Son yostig‘ini sozlab o‘tiring, dastani yelkadan keng ustdan ushlang.', 'Gavda tik, iyak biroz oldinga egilgan.'],
    steps: [
      'Tirsaklarni pastga va yon tomonga olib, dastani bosh orqasiga torting.',
      'Dasta bo‘yin asosiga yaqinlashganda to‘xtang — bo‘yinga tekkizmang.',
      'Nazorat bilan qo‘llar tepada to‘liq cho‘zilguncha qaytaring.',
    ],
    cues: ['Faqat yelka to‘liq va og‘riqsiz harakatlansa', 'O‘rtacha vazn', 'Boshni keskin oldinga tashlamang'],
    breathing: BREATH_PULL,
    mistakes: [
      { title: 'Dastani bo‘yinga urish', why: 'Bo‘yin umurtqalari zarba oladi.', fix: 'Dasta bo‘yin asosidan 3–5 sm uzoqda to‘xtasin.' },
      { title: 'Og‘ir vazn', why: 'Yelka eng zaif holatida katta yuk oladi.', fix: 'Vaznni kamaytiring yoki ko‘krakka tortishga o‘ting.' },
      M_HEAD_FWD,
    ],
    benefits: [{ id: 'posture', text: 'Keng mushakning yuqori qismi va trapetsiyani ishlatadi — ko‘krakka tortish bilan bir xil mushaklar.' }],
    safety: {
      risk: 3,
      why: 'Ko‘pchilik murabbiylar tavsiya etmaydi: yelka eng zaif holatda yuklanadi, bo‘yin oldinga egiladi. Xuddi shu mushaklarni ko‘krakka tortish xavfsiz ishlatadi.',
      joints: [
        {
          at: 'shoulder',
          how: 'Bosh ortiga tortish yelkani tashqi aylanishning chekka holatiga olib boradi — qisilish va kapsula zo‘riqishi.',
          mod: 'Tavsiya etilmaydi: yuqori blokni ko‘krakka torting, yelka kengligida yoki neytral tutqich bilan.',
        },
        {
          at: 'neck',
          how: 'Dastani o‘tkazish uchun bosh oldinga egiladi, dasta bo‘yinga tegishi mumkin.',
          mod: 'Bo‘yin og‘rig‘ida bajarmang — ko‘krakka tortishga o‘ting.',
        },
      ],
      check: [OVERHEAD_OK, PD_SEAT],
      stop: [S.shoulder, S.neck],
    },
  },

  'v-bar-lat-pulldown': {
    setup: ['Yuqori blokka V-dasta ulang, son yostig‘ini sozlab o‘tiring.', 'Dastani kaftlar bir-biriga qaragan holda ushlang, qo‘llar tepada to‘liq cho‘zilgan.'],
    steps: [
      'Tirsaklarni pastga va biroz orqaga olib, dastani to‘sh suyagiga torting.',
      'Pastda keng mushakni qisib turing.',
      'Sekin, nazorat bilan tepaga qaytaring.',
    ],
    cues: ['Qovurg‘alarni tosga tortayotgandek', 'Neytral ushlash yelkaga qulay', 'Tepada to‘liq cho‘zilish'],
    breathing: BREATH_PULL,
    mistakes: [M_PD_LEAN, M_PD_ARMS, M_PD_HALF],
    benefits: [LAT_BEN, { id: 'joints', text: 'Neytral ushlash yelka va bilakka boshqa ushlashlardan qulayroq.' }],
    safety: { risk: 1, why: PD_WHY, joints: [], check: [PD_SEAT, C.stack], stop: [S.shoulder, S.elbow] },
  },

  'archer-pull-ups': {
    setup: ['Turnikni yelkadan ancha keng, ustdan ushlab osiling.'],
    steps: [
      'Tanani bir qo‘l tomonga surib tortiling — o‘sha qo‘l bukiladi.',
      'Ikkinchi qo‘l deyarli to‘g‘ri qolib, faqat yo‘naltiradi.',
      'Iyakni ishlayotgan qo‘lga olib boring.',
      'Nazorat bilan osilishga qayting va tomonni almashtiring.',
    ],
    cues: ['To‘g‘ri qo‘l — faqat yordamchi', 'Iyak ishlayotgan kaft tomon', 'Avval keng ushlab tortilishni o‘zlashtiring'],
    breathing: BREATH_PULL,
    mistakes: [
      M_KIP,
      { title: 'To‘g‘ri qo‘lni bukish', why: 'Mashq oddiy keng tortilishga aylanadi.', fix: 'Yordamchi qo‘lni to‘g‘ri tuting, amplitudani kamaytiring.' },
      M_PU_DROP,
    ],
    benefits: [{ id: 'longevity', text: 'Bir qo‘llab tortilishga tayyorlaydi — tana vazniga nisbatan kuchni oshiradi.' }, UNI_BEN],
    safety: {
      risk: 2,
      why: 'Tana vazni asosan bir qo‘lga tushadi: yelka va tirsak zo‘riqishi xavfi oddiy tortilishdan yuqori.',
      joints: [PU_SHOULDER, PU_ELBOW],
      check: [PU_BAR, PU_BOX],
      bail: BAR_DOWN,
      stop: PU_STOP,
    },
  },

  'behind-the-neck-pull-ups': {
    setup: ['Turnikni yelkadan keng, ustdan ushlab, qo‘llar to‘liq to‘g‘ri holda osiling.'],
    steps: [
      'Gavdani tik tutib, tirsaklarni pastga va yon tomonga torting.',
      'Turnik bosh orqasidan o‘tib, bo‘yin orqasi u bilan bir sathga kelguncha tortiling — bo‘yin turnikka tegmasin.',
      'Nazorat bilan to‘liq osilishga tushing, boshni keskin oldinga tashlamang.',
    ],
    cues: ['Faqat yelka to‘liq va og‘riqsiz bo‘lsa', 'Turnikni bo‘yinga tekkizmang', 'Xuddi shu mushaklarni oddiy tortilish xavfsiz ishlatadi'],
    breathing: BREATH_PULL,
    mistakes: [
      { title: 'Bo‘yinni turnikka urish', why: 'Bo‘yin umurtqalari zarba oladi.', fix: 'Turnikdan 5 sm uzoqda to‘xtang yoki oddiy tortilishga o‘ting.' },
      M_KIP,
      M_HEAD_FWD,
    ],
    benefits: [{ id: 'posture', text: 'Keng mushak va kuraklar orasini ishlatadi — oddiy keng tortilish bilan bir xil mushaklar.' }],
    safety: {
      risk: 3,
      why: 'Keng tarqalgan tavsiya — bajarmaslik: yelka eng zaif holatda tana vaznini ko‘taradi, foydasi oddiy tortilishdan ortiq emas.',
      joints: [
        {
          at: 'shoulder',
          how: 'Tepada yelka tashqi aylanishning chekka holatida tana vaznini ko‘taradi — qisilish va kapsula jarohati xavfi.',
          mod: 'Tavsiya etilmaydi: oddiy yoki keng ushlab ko‘krakka tortiling.',
        },
        {
          at: 'neck',
          how: 'Turnik bo‘yinga tegsa yoki bosh keskin oldinga tashlansa, bo‘yin umurtqalari zo‘riqadi.',
          mod: 'Bo‘yin og‘rig‘ida bajarmang — oddiy tortilishga o‘ting.',
        },
      ],
      check: [OVERHEAD_OK, PU_BAR],
      bail: BAR_DOWN,
      stop: [S.shoulder, S.neck],
    },
  },

  'close-grip-pull-ups': {
    setup: ['Turnikni yelka kengligida yoki torroq, kaftlar oldinga qaragan holda ushlab osiling.'],
    steps: [
      'Kuraklarni pastga tushirib harakatni boshlang.',
      'Iyak turnikdan oshguncha tortiling.',
      'Nazorat bilan qo‘llar to‘liq to‘g‘rilanguncha tushing.',
    ],
    cues: ['Tor ushlash — bitseps ko‘proq ishlaydi', 'Silkinmasdan', 'Pastda to‘liq osilish'],
    breathing: BREATH_PULL,
    mistakes: [M_KIP, M_PU_HALF, M_PU_DROP],
    benefits: [LAT_BEN],
    safety: { risk: 2, why: PU_WHY, joints: [PU_SHOULDER, PU_ELBOW], check: [PU_BAR, PU_BOX], bail: BAR_DOWN, stop: PU_STOP },
  },

  'commando-pull-up': {
    setup: [
      'Turnik ostida yonlama turing va uni kaftlar bir-biriga qaragan holda, bir qo‘l ikkinchisining oldida ushlang.',
      'Qo‘llar to‘g‘ri holda osiling, qorin qotgan.',
    ],
    steps: [
      'Kuraklarni pastga tushirib harakatni boshlang.',
      'Boshingiz turnikning bir tomonidan o‘tguncha tortiling.',
      'Tepada ko‘krak turnikka yaqin, qisqa pauza qiling.',
      'Nazorat bilan to‘liq osilishga tushing; keyingi takrorda boshni ikkinchi tomonga o‘tkazing.',
    ],
    cues: ['Oyoqlar va gavda qimirlamaydi', 'Tomonlarni teng almashtiring', 'Oz takrordan boshlang'],
    breathing: BREATH_PULL,
    mistakes: [
      M_KIP,
      { title: 'Bir tomonga ko‘proq', why: 'Bir tomondagi qo‘l va keng mushak ko‘proq ishlab, nomutanosiblik paydo bo‘ladi.', fix: 'Har takrorda boshni navbat bilan ikki tomonga o‘tkazing.' },
      M_PU_DROP,
    ],
    benefits: [{ id: 'core', text: 'Yonlama ushlash qorin va yon mushaklarni ham ishga soladi.' }, LAT_BEN],
    safety: {
      risk: 2,
      why: 'Tana vazni bilan, oddiy tortilishdan qiyinroq: silkitish va boshni turnikka urish — asosiy xavf.',
      joints: [PU_SHOULDER, PU_ELBOW],
      check: [PU_BAR, PU_BOX],
      bail: BAR_DOWN,
      stop: PU_STOP,
    },
  },

  'muscle-ups': {
    setup: ['Turnikni «soxta ushlash» bilan oling: bilak turnik ustida, kaft ichi pastga qaragan.', 'Qo‘llar to‘g‘ri holda osiling, qorin qotgan.'],
    steps: [
      'Portlovchi harakat bilan turnikni to‘sh suyagi tomon torting.',
      'Ko‘krak turnikka yetganda tirsaklarni tez oldinga — turnik ustiga aylantiring.',
      'Bruslardagi kabi itarib, qo‘llar to‘liq to‘g‘rilanguncha turnik ustiga chiqing.',
      'Xuddi shu yo‘l bilan nazorat qilib osilishga tushing.',
    ],
    cues: ['Iyakka emas, to‘sh suyagiga torting', 'O‘tishni avval past halqada yoki rezina bilan o‘rganing', 'Ikki tirsak birga va tez aylanadi'],
    breathing: 'Tortishdan oldin nafas oling, turnik ustiga itarayotganda chiqaring.',
    mistakes: [
      { title: 'Bir qo‘l bilan o‘tish', why: 'Tirsaklar navbat bilan o‘tsa, bir yelka keskin zo‘riqadi.', fix: 'Ikki tirsakni bir vaqtda aylantiring; kerak bo‘lsa rezina bilan.' },
      { title: 'Past tortish', why: 'Kuch yetmay o‘tish nuqtasida yelka keskin bukiladi.', fix: 'Avval 10–12 ta toza tortilish va 15 ta brusni o‘zlashtiring.' },
      { title: 'Pastga «tushib ketish»', why: 'Tez tushish yelka va tirsakka zarba beradi.', fix: 'Tushishni ham nazorat bilan bajaring.' },
    ],
    benefits: [{ id: 'longevity', text: 'Tortish va itarishni bitta harakatda birlashtiradi — tana vazni bilan kuch va chaqqonlikni oshiradi.' }],
    safety: {
      risk: 3,
      why: 'Portlovchi, osilib bajariladigan murakkab mashq: o‘tish nuqtasida yelka, tirsak va bilak keskin yuklanadi.',
      joints: [
        {
          at: 'shoulder',
          how: 'O‘tish nuqtasida yelka chuqur bukilgan holda butun tana vaznini qabul qiladi.',
          mod: 'Yelka og‘rig‘ida tavsiya etilmaydi; avval tortilish va bruslarni kuchaytiring.',
        },
        {
          at: 'wrist',
          how: 'Soxta ushlashda bilak keskin bukiladi va tana vaznini ushlaydi.',
          mod: 'Soxta ushlashni osilib alohida mashq qiling; og‘risa — rezina bilan yengillating.',
        },
      ],
      check: ['Turnik mahkam, atrofda bo‘sh joy, ostida mat.', 'Kamida 10 ta toza tortilish va 15 ta brusni bajara olasiz.', 'Bilak va yelkani yaxshilab qizdiring.'],
      bail: BAR_DOWN,
      failure: 'form',
      stop: [S.shoulder, S.elbow, S.wrist],
    },
  },

  'negative-pull-ups': {
    setup: ['Turnik ostiga platforma qo‘ying yoki sakrab tepaga chiqing.', 'Turnikni yelka kengligida ushlab, iyak turnikdan yuqori holatga keling.'],
    steps: [
      'Tepada qisqa ushlab turing.',
      'Kuraklarni faol tutib, 3–5 soniyada sekin pastga tushing.',
      'Pastda qo‘llar to‘liq to‘g‘rilansin.',
      'Platformaga qayting va takrorlang.',
    ],
    cues: ['Oxirgi uchdan bir qismda ham sekinlikni saqlang', 'Kuraklar faol — «osilib qolmang»', 'Sekin tusha olmasangiz — set tugadi'],
    breathing: 'Tepada nafas oling, sekin tushayotganda bir tekis chiqaring.',
    mistakes: [
      { title: 'Tez tushish', why: 'Mashq foydasi aynan sekin tushishda — tez tushish uni yo‘qotadi va tirsakka zarba beradi.', fix: 'Har takrorni 3–5 soniya sanang.' },
      { title: 'Sakrab tepaga chiqish', why: 'Noto‘g‘ri sakrashda qo‘l turnikdan chiqib ketishi mumkin.', fix: 'Platformadan tepaga chiqing.' },
      { title: 'Pastda yelkani bo‘shatish', why: 'Yelka kapsulasi keskin cho‘ziladi.', fix: 'Pastda ham kuraklarni biroz faol tuting.' },
    ],
    benefits: [{ id: 'longevity', text: 'Birinchi to‘liq tortilishga eng tez yo‘l — tushish fazasida kuch tezroq oshadi.' }],
    safety: {
      risk: 1,
      why: 'Tana vazni bilan, faqat tushish — xavf past; tez tushish tirsakka zarba beradi.',
      joints: [PU_ELBOW],
      check: ['Platforma mustahkam va sirpanmaydi.', PU_BAR],
      bail: BAR_DOWN,
      stop: [S.elbow, S.shoulder],
    },
  },

  'neutral-grip-pull-ups': {
    setup: ['Parallel dastalarni kaftlar bir-biriga qaragan holda ushlab, qo‘llar to‘liq to‘g‘ri holda osiling.'],
    steps: [
      'Kuraklarni pastga va orqaga tortib harakatni boshlang.',
      'Tirsaklarni qovurg‘alarga olib, iyak dastalardan oshguncha tortiling.',
      'Tepada keng mushakni qising.',
      'Nazorat bilan to‘liq osilishga tushing.',
    ],
    cues: ['Har takror kuraklardan boshlanadi', 'Oyoqlar silkinmaydi', 'Neytral ushlash yelkaga qulay'],
    breathing: BREATH_PULL,
    mistakes: [M_KIP, M_PU_HALF, M_PU_DROP],
    benefits: [LAT_BEN, { id: 'joints', text: 'Neytral ushlash yelka va tirsakka oddiy tortilishdan qulayroq.' }],
    safety: { risk: 2, why: PU_WHY, joints: [PU_SHOULDER, PU_ELBOW], check: [PU_BAR, PU_BOX], bail: BAR_DOWN, stop: PU_STOP },
  },
};
