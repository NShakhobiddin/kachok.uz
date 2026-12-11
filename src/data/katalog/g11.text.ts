// Data: RepDB (repdb.co). Katalog 11-guruh matnlari: qo‘l 1/3 (docs/mashqlar-katalogi-tz.md, 3.2 va 8-bo‘limlar).
import { BREATH_PRESS, BREATH_PULL } from '../exerciseText';
import type { JointRisk } from '../safety';
import { BENCH_BAIL, C, DB_PRESS_BAIL, S } from '../safetyText';
import {
  CG_BEN,
  CURL_BEN,
  CURL_CHECK,
  CURL_JOINT_BEN,
  CURL_PIN,
  CURL_WHY,
  ELBOW_CURL,
  ELBOW_EXT,
  M_ARCH,
  M_CG_FLARE,
  M_CG_NARROW,
  M_CURL_DROP,
  M_CURL_ELBOW,
  M_CURL_HALF,
  M_CURL_SWING,
  M_EXT_ARM,
  M_EXT_FAST,
  M_EXT_FLARE,
  M_PREACHER_LIFT,
  M_REVERSE_WRIST,
  M_SHRUG,
  OH_EXT_SEAT,
  OH_EXT_WHY,
  PREACHER_ELBOW,
  PREACHER_SEAT,
  PREACHER_WHY,
  REVERSE_BEN,
  SHOULDER_CG,
  SHOULDER_OH_EXT,
  TRI_BEN,
  UNI_BEN,
  WRIST_CG,
  WRIST_REVERSE,
  WRIST_STRAIGHT_BAR,
} from './common';
import type { CatText } from './types';

const OH_BAR_BAIL = 'Shtangani bosh ortidan tepaga qaytarib, oldingizdan yelkaga va sonlarga tushiring; ushlash bo‘shay boshlasa — set tugadi.';
const REV_CUE = 'Bilak qo‘l bilan bir chiziqda — orqaga bukilmaydi.';
const REV_WHY = 'Yengil vazn, xavf past. Asosiy xato — bilakni orqaga bukish.';
const ELBOW_CGP: JointRisk = {
  at: 'elbow',
  how: 'Tirsaklar tanaga yopishgan holda og‘ir vazn — triseps payi va tirsak bo‘g‘imi yuklanadi.',
  mod: 'Vaznni kamaytiring, tirsaklarni tanaga 20–30° burchakda tuting; og‘risa — blokda triseps.',
};

export const TEXT: Record<string, CatText> = {
  'barbell-overhead-extension': {
    setup: ['Shtangani yelka kengligida ustdan ushlang va qo‘llar to‘liq yozilguncha tepaga chiqaring.', 'O‘tiring yoki tik turing; qorin va dumba qotgan.'],
    steps: [
      'Qo‘lning yuqori qismini qotirib, tirsaklarni bukib shtangani bosh ortiga yoy bo‘ylab tushiring.',
      'Triseps cho‘zilganini his qilganda to‘xtang.',
      'Tirsaklarni yozib, shtangani tepaga qaytaring va trisepsni qising.',
    ],
    cues: ['Tirsaklar oldinga qaragan, yonga yoyilmaydi.', 'Faqat bilaklar harakatlanadi.', 'Bel egilmasin — qovurg‘alar pastda.'],
    breathing: BREATH_PRESS,
    mistakes: [M_EXT_FLARE, M_ARCH, M_EXT_FAST],
    benefits: [TRI_BEN],
    safety: {
      risk: 2,
      why: OH_EXT_WHY,
      joints: [SHOULDER_OH_EXT, ELBOW_EXT],
      check: [OH_EXT_SEAT, C.collars],
      bail: OH_BAR_BAIL,
      stop: [S.elbow, S.shoulder],
    },
  },

  'barbell-preacher-curl': {
    setup: ['Skott skameykasiga o‘tiring: qo‘ltiq tayanch tepasida, qo‘lning orqa qismi yostiqqa to‘liq yotadi.', 'Shtangani pastdan, yelka kengligida ushlang; tirsaklar biroz bukilgan.'],
    steps: ['Qo‘lni yostiqdan uzmasdan shtangani yelka tomon bukib ko‘taring.', 'Tepada bitsepsni bir lahza qising.', 'Shtangani sekin, qo‘l deyarli to‘g‘ri bo‘lguncha tushiring.'],
    cues: ['Pastda tirsakni oxirigacha yozmang — bitseps tarang qolsin.', 'Bilaklar to‘g‘ri, qo‘l bilan bir chiziqda.', 'Ko‘krak yostiqda, orqaga og‘mang.'],
    breathing: BREATH_PULL,
    mistakes: [M_PREACHER_LIFT, M_CURL_DROP],
    benefits: [CURL_JOINT_BEN],
    safety: {
      risk: 1,
      why: PREACHER_WHY,
      joints: [PREACHER_ELBOW, WRIST_STRAIGHT_BAR],
      check: [C.seat(PREACHER_SEAT)],
      stop: [S.biceps, S.elbow],
    },
  },

  'cheat-curl': {
    setup: ['Shtangani pastdan, yelka kengligida ushlang; tik turing, tizzalar yumshoq.', 'Bu usul oddiy bitsepsni toza bajara oladiganlar uchun — setning so‘nggi takrorlarida.'],
    steps: [
      'Tos va tizzalarning kichik turtkisi bilan harakatni boshlang.',
      'Shtangani keskin yelka tomon bukib ko‘taring.',
      'Tepada bitsepsni qising.',
      'Shtangani 3–4 soniyada sekin, to‘liq tushiring — asosiy ish shu yerda.',
    ],
    cues: ['Turtki kichik — ishning ko‘pini bitseps bajaradi.', 'Orqaga og‘mang, bel tik.', 'Tirsaklar tana yonida.'],
    breathing: BREATH_PULL,
    mistakes: [
      { title: 'Kuchli silkitish', why: 'Ishni bel bajaradi, bel jarohati xavfi ortadi.', fix: 'Turtkini kichraytiring, vaznni kamaytiring.' },
      M_CURL_DROP,
      M_CURL_ELBOW,
    ],
    benefits: [CURL_BEN],
    safety: {
      risk: 2,
      why: 'Turtki og‘irroq vazn ko‘tarishga imkon beradi — bel va bitseps payi zo‘riqishi mumkin.',
      joints: [
        {
          at: 'lowerBack',
          how: 'Gavda orqaga tashlansa, bel umurtqalari og‘ir yuk ostida egiladi.',
          mod: 'Tavsiya etilmaydi: Skott skameykasida yoki oddiy bitseps — gavda harakatlanmaydi.',
        },
        ELBOW_CURL,
      ],
      check: ['Oddiy bitsepsni 8–10 marta toza bajara olasiz.', CURL_CHECK],
      stop: [S.back, S.biceps],
    },
  },

  'close-grip-barbell-curl': {
    setup: ['Shtangani pastdan, yelkadan torroq ushlang; qo‘llar son oldida to‘liq yozilgan.', 'Tirsaklar tana yonida.'],
    steps: ['Tirsakni bukib, shtangani yelka tomon ko‘taring.', 'Tepada bitsepsni qising.', 'Nazorat bilan to‘liq yozilguncha tushiring.'],
    cues: [CURL_PIN, 'Tor ushlash bilakni og‘ritsa — EZ-shtanga oling.'],
    breathing: BREATH_PULL,
    mistakes: [M_CURL_SWING, M_CURL_ELBOW],
    benefits: [CURL_BEN],
    safety: {
      risk: 1,
      why: CURL_WHY,
      joints: [WRIST_STRAIGHT_BAR, ELBOW_CURL],
      check: [CURL_CHECK],
      stop: [S.biceps, S.wrist],
    },
  },

  'close-grip-incline-bench': {
    setup: [
      'Skameykani 30–45° qiyalikka qo‘ying va yoting: ko‘zlar shtanga ostida, kuraklar yig‘ilgan, oyoqlar polda.',
      'Shtangani yelka kengligida ushlang va qo‘llarni yozib ramadan oling.',
    ],
    steps: [
      'Tirsaklarni tanaga yaqin tutib, shtangani ko‘krakning yuqori qismiga tushiring.',
      'Ko‘krakka yengil tekkizib, to‘xtamasdan itarib qayting.',
      'Tepada qo‘llarni to‘liq yozing.',
      'Setni tugatib, shtangani ramaga qaytaring.',
    ],
    cues: ['Tirsaklar tanaga 30–45° burchakda.', 'Juda tor ushlamang — yelka kengligi yetarli.', 'Kuraklar skameykada yig‘ilgan.'],
    breathing: BREATH_PRESS,
    mistakes: [
      M_CG_NARROW,
      M_CG_FLARE,
      { title: 'Ko‘krakdan sakratish', why: 'Yuk inersiya bilan chiqadi, ko‘krak qafasi va yelka zo‘riqadi.', fix: 'Ko‘krakka yengil tekkizib, nazorat bilan itaring.' },
    ],
    benefits: [TRI_BEN, CG_BEN],
    safety: {
      risk: 3,
      why: 'Og‘ir shtanga yuz va ko‘krak ustida: ko‘tara olmasangiz ostida qolish xavfi; tor ushlash bilakni zo‘riqtiradi.',
      joints: [SHOULDER_CG, WRIST_CG],
      check: [C.warm, C.thumb, C.pinsBench],
      bail: BENCH_BAIL,
      failure: 'spot',
      stop: [S.wrist, S.shoulder, S.pec],
    },
  },

  'drag-curl': {
    setup: ['Shtangani pastdan, yelka kengligida ushlang; shtanga son oldida, tirsaklar yonda.', 'Oddiy bitsepsdagidan ancha yengil vazn oling.'],
    steps: [
      'Shtangani tana bo‘ylab sudrab tepaga torting.',
      'Shtanga ko‘tarilgan sari tirsaklarni orqaga olib boring — shtanga tanadan uzilmaydi.',
      'Shtanga ko‘krak o‘rtasiga yetganda to‘xtang.',
      'Xuddi shu yo‘l bilan nazorat bilan tushiring.',
    ],
    cues: ['Shtanga doim tanaga tegib turadi.', 'Tirsaklar oldinga emas, orqaga harakatlanadi.', 'Yelkalarni quloqqa qismang.'],
    breathing: BREATH_PULL,
    mistakes: [
      { title: 'Shtangani tanadan uzoqlashtirish', why: 'Mashq oddiy bitsepsga aylanib, yelka oldi ishga qo‘shiladi.', fix: 'Shtangani tanaga yopishtirib, tirsaklarni orqaga oling.' },
      M_SHRUG,
      M_CURL_SWING,
    ],
    benefits: [CURL_BEN],
    safety: {
      risk: 1,
      why: 'Yengil vazn, xavf past. Tirsaklar orqaga ketganda yelka oldi cho‘ziladi.',
      joints: [
        {
          at: 'shoulder',
          how: 'Tirsaklar orqaga olinganda yelka oldi cho‘ziladi; yelkalar oldinga «tushsa», bo‘g‘im qisiladi.',
          mod: 'Tirsaklarni og‘riqsiz nuqtagacha olib boring, yelkalarni orqaga torting.',
        },
      ],
      check: ['Oddiy bitsepsdagidan 30–40% yengil vazn bilan boshlang.'],
      stop: [S.shoulder, S.biceps],
    },
  },

  'reverse-curl': {
    setup: ['Shtangani ustdan, yelka kengligida ushlang; qo‘llar son oldida.', 'Tirsaklar tana yonida.'],
    steps: ['Bilakni to‘g‘ri tutib, shtangani yelka tomon bukib ko‘taring.', 'Tepada bir lahza to‘xtang.', 'Nazorat bilan to‘liq tushiring.'],
    cues: [REV_CUE, CURL_PIN, 'Oddiy bitsepsdan yengilroq vazn oling.'],
    breathing: BREATH_PULL,
    mistakes: [M_REVERSE_WRIST, M_CURL_SWING],
    benefits: [REVERSE_BEN],
    safety: {
      risk: 1,
      why: REV_WHY,
      joints: [WRIST_REVERSE, ELBOW_CURL],
      check: [CURL_CHECK],
      stop: [S.wrist, S.elbow],
    },
  },

  'close-grip-ez-bar-bench-press': {
    setup: [
      'EZ-shtangani sonlarga qo‘yib skameykaga o‘tiring; yotayotganda uni ko‘krak ustiga oling.',
      'Ichki egiklaridan ushlang, qo‘llarni ko‘krak ustida to‘liq yozing; kuraklar yig‘ilgan, oyoqlar polda.',
    ],
    steps: [
      'Tirsaklarni tanaga yaqin tutib, shtangani ko‘krakning pastki qismiga tushiring.',
      'Itarib, qo‘llarni to‘liq yozing.',
      'Belgilangan marta takrorlang, keyin shtangani ko‘krakka olib o‘tiring.',
    ],
    cues: ['Tirsaklar tanaga 30–45° burchakda.', 'Bilaklar to‘g‘ri — shtanga kaft asosida.', 'Sekin tushiring, ko‘krakdan sakratmang.'],
    breathing: BREATH_PRESS,
    mistakes: [M_CG_FLARE, M_EXT_FAST],
    benefits: [TRI_BEN, CG_BEN],
    safety: {
      risk: 2,
      why: 'Ramasiz, yengilroq jim: shtanga ko‘krak ustida — ko‘tara olmasangiz ko‘krakka tushadi.',
      joints: [SHOULDER_CG, ELBOW_CGP],
      check: ['Vazn shtangani sonlardan o‘zingiz ko‘tarib ola oladigan darajada bo‘lsin.', 'Og‘ir vaznda — sug‘urtachi.'],
      bail: 'Shtangani ko‘krak ustiga qo‘yib, qorin tomon dumalating va o‘tiring — bo‘yin ustida ushlab turmang.',
      failure: 'spot',
      stop: [S.elbow, S.shoulder],
    },
  },

  'close-grip-ez-bar-curl': {
    setup: ['EZ-shtangani ichki egiklaridan, kaftlar yuqoriga qaragan holda ushlang.', 'Tirsaklar tana yonida, qo‘llar to‘liq yozilgan.'],
    steps: ['Shtangani yelka sathigacha bukib ko‘taring.', 'Tepada bitsepsni qattiq qising.', 'Nazorat bilan to‘liq cho‘zilguncha tushiring.'],
    cues: [CURL_PIN, 'Gavdani silkitmang.'],
    breathing: BREATH_PULL,
    mistakes: [M_CURL_ELBOW, M_CURL_SWING],
    benefits: [CURL_BEN],
    safety: {
      risk: 1,
      why: CURL_WHY,
      joints: [ELBOW_CURL],
      check: [CURL_CHECK],
      stop: [S.biceps],
    },
  },

  'ez-bar-curl': {
    setup: ['EZ-shtangani qiya qismlaridan, kaftlar yuqoriga qaragan holda ushlang.', 'Tirsaklar tana yonida, qo‘llar son oldida.'],
    steps: ['Tirsaklarni qimirlatmay, shtangani yelka tomon bukib ko‘taring.', 'Tepada bitsepsni qising.', 'Nazorat bilan to‘liq tushiring.'],
    cues: [CURL_PIN, 'Ichki yoki tashqi egikdan ushlab urg‘uni o‘zgartirish mumkin.', 'Egik dasta bilakni tabiiy burchakda tutadi.'],
    breathing: BREATH_PULL,
    mistakes: [M_CURL_SWING, M_CURL_HALF],
    benefits: [CURL_BEN, CURL_JOINT_BEN],
    safety: {
      risk: 1,
      why: CURL_WHY,
      joints: [ELBOW_CURL],
      check: [CURL_CHECK],
      stop: [S.biceps],
    },
  },

  'ez-bar-lying-tricep-extension': {
    setup: ['Skameykaga yoting, EZ-shtangani ichki egiklaridan ushlang va ko‘krak ustida qo‘llarni tik yozing.'],
    steps: [
      'Qo‘lning yuqori qismini qotirib, tirsakni bukib shtangani bosh tepasidan biroz orqaga tushiring — peshonaga emas.',
      'Pastda bir lahza to‘xtang.',
      'Tirsaklarni yozib, shtangani boshlang‘ich holatga qaytaring.',
    ],
    cues: ['Qo‘lning yuqori qismi tik yoki biroz bosh tomonga og‘gan.', 'Tirsaklar yelka kengligida, yonga yoyilmaydi.', '2–3 soniyada sekin tushiring.'],
    breathing: BREATH_PRESS,
    mistakes: [M_EXT_FLARE, M_EXT_FAST, M_EXT_ARM],
    benefits: [TRI_BEN],
    safety: {
      risk: 2,
      why: 'Shtanga yuz va peshona ustida harakatlanadi; tirsak payiga yuklama katta.',
      joints: [
        {
          at: 'elbow',
          how: ELBOW_EXT.how,
          mod: 'Tavsiya etilmaydi: arqon bilan blokda triseps — tirsakka yuklama yumshoqroq. Shifokor ruxsati bilan — yengil vazn, qisqaroq amplituda.',
        },
      ],
      check: [C.collars, 'Shtangani peshonaga emas, bosh tepasidan biroz orqaga tushiring.', 'Og‘ir vaznda — sug‘urtachi.'],
      bail: 'Shtangani ko‘krak tomonga olib kelib, ko‘krak ustiga qo‘ying — yuz ustida ushlab turmang.',
      failure: 'spot',
      stop: [S.elbow],
    },
  },

  'ez-bar-overhead-extension': {
    setup: ['EZ-shtangani ichki egiklaridan ustdan ushlang va qo‘llar to‘liq yozilguncha tepaga chiqaring.', 'O‘tirib bajarish belga yengilroq; tik turganda qorin va dumbani qotiring.'],
    steps: [
      'Faqat tirsaklarni bukib, shtangani bosh ortiga yoy bo‘ylab tushiring.',
      'Qo‘lning yuqori qismi tik va boshga yaqin qolsin.',
      'Tirsaklarni yozib, shtangani tepaga qaytaring.',
    ],
    cues: ['Tirsaklar yonga yoyilsa — vaznni kamaytiring.', 'Pastda triseps chuqur cho‘zilsin, lekin og‘riqsiz.', 'Bel egilmasin — qovurg‘alar pastda.'],
    breathing: BREATH_PRESS,
    mistakes: [M_EXT_FLARE, M_ARCH, M_EXT_ARM],
    benefits: [TRI_BEN],
    safety: {
      risk: 2,
      why: OH_EXT_WHY,
      joints: [SHOULDER_OH_EXT, ELBOW_EXT],
      check: [OH_EXT_SEAT, C.collars],
      bail: OH_BAR_BAIL,
      stop: [S.elbow, S.shoulder],
    },
  },

  'ez-bar-reverse-curl': {
    setup: ['EZ-shtangani egiklaridan ustdan ushlang; qo‘llar son oldida.', 'Tirsaklar tana yonida.'],
    steps: ['Bilakni to‘g‘ri tutib, shtangani yelka tomon bukib ko‘taring.', 'Tepada bir lahza to‘xtang.', 'Nazorat bilan to‘liq tushiring.'],
    cues: [REV_CUE, CURL_PIN, 'EZ-shtanga bilakni to‘g‘ri shtangadan kamroq buraydi.'],
    breathing: BREATH_PULL,
    mistakes: [M_REVERSE_WRIST, M_CURL_SWING],
    benefits: [REVERSE_BEN],
    safety: {
      risk: 1,
      why: REV_WHY,
      joints: [WRIST_REVERSE],
      check: [CURL_CHECK],
      stop: [S.wrist],
    },
  },

  'ez-bar-spider-curl': {
    setup: ['Qiya skameykaga ko‘krak bilan yoting; EZ-shtangani pastdan ushlang.', 'Qo‘llar yelkadan tik pastga osilgan.'],
    steps: ['Qo‘lning yuqori qismini qimirlatmay, shtangani yelka tomon bukib ko‘taring.', 'Tepada bitsepsni qising.', 'Nazorat bilan to‘liq cho‘zilguncha tushiring.'],
    cues: ['Qo‘llar tik osilgan — oldinga yoki orqaga suzmaydi.', 'Skameyka silkitishga yo‘l qo‘ymaydi — faqat bitseps ishlaydi.', 'Har takrorni to‘liq cho‘zilishdan boshlang.'],
    breathing: BREATH_PULL,
    mistakes: [
      { title: 'Qo‘lni oldinga chiqarish', why: 'Yelka oldi ishga qo‘shilib, bitseps yuki kamayadi.', fix: 'Qo‘llar yelkadan tik pastga osilgan holda qolsin.' },
      M_CURL_DROP,
    ],
    benefits: [CURL_JOINT_BEN, CURL_BEN],
    safety: {
      risk: 1,
      why: 'Ko‘krak tayanchda, silkitish imkonsiz — xavf past.',
      joints: [ELBOW_CURL],
      check: [C.seat('skameyka 30–45°, ko‘krak tayanch tepasida')],
      stop: [S.biceps],
    },
  },

  'close-grip-db-bench-press': {
    setup: ['Skameykaga yoting, gantellarni ko‘krak ustida bir-biriga tegizib ushlang — kaftlar bir-biriga qaragan.', 'Kuraklar yig‘ilgan, oyoqlar polda.'],
    steps: ['Gantellarni bir-biriga siqib, tirsaklarni tanaga yaqin tutib ko‘krakka tushiring.', 'Gantellarni ajratmasdan tepaga itaring.', 'Tepada trisepsni qising.'],
    cues: ['Gantellar butun set davomida bir-biriga siqilgan.', 'Tirsaklar tanaga yaqin.', 'Sekin tushiring.'],
    breathing: BREATH_PRESS,
    mistakes: [
      { title: 'Gantellarni ajratib yuborish', why: 'Mashq oddiy jimga aylanib, triseps kam ishlaydi.', fix: 'Gantellarni bir-biriga doim siqib turing.' },
      M_CG_FLARE,
    ],
    benefits: [TRI_BEN, CG_BEN],
    safety: {
      risk: 2,
      why: 'Gantellar ko‘krak va yuz ustida: ko‘tara olmasangiz ularni yon tomonga qo‘yib yuborish mumkin.',
      joints: [SHOULDER_CG, ELBOW_CGP],
      check: [C.dbStart],
      bail: DB_PRESS_BAIL,
      stop: [S.elbow, S.shoulder],
    },
  },

  'concentration-curl': {
    setup: ['Skameyka chetiga oyoqlarni keng qo‘yib o‘tiring, gantelni bir qo‘lda ushlang.', 'Tirsakni son ichki tomoniga tiring, qo‘l pastga to‘liq yozilgan.'],
    steps: [
      'Qo‘lning yuqori qismini qimirlatmay, gantelni yelka tomon bukib ko‘taring.',
      'Tepada bitsepsni qattiq qising.',
      'Nazorat bilan to‘liq cho‘zilguncha tushiring.',
      'Bir tomonni tugatib, ikkinchi qo‘lga o‘ting.',
    ],
    cues: ['Faqat bilak harakatlanadi.', 'Gavda bilan yordam bermang.', 'Ikkala qo‘lda takrorlar soni bir xil.'],
    breathing: BREATH_PULL,
    mistakes: [{ title: 'Gavda bilan tortish', why: 'Bel va yelka ishga qo‘shilib, bitseps yuki kamayadi.', fix: 'Gavda qimirlamasin, vaznni kamaytiring.' }, M_CURL_HALF],
    benefits: [CURL_JOINT_BEN, UNI_BEN],
    safety: {
      risk: 1,
      why: 'Tayanch bilan, yengil vazn — xavf past.',
      joints: [],
      check: ['Tirsak songa mahkam tiralgan.'],
      stop: [S.biceps],
    },
  },

  'cross-body-hammer-curl': {
    setup: ['Tik turing, gantellarni yonda neytral ushlang — kaftlar tanaga qaragan.'],
    steps: [
      'Bir gantelni tana oldidan qarama-qarshi yelka tomon bukib ko‘taring.',
      'Tirsak tana yonida qolsin.',
      'Nazorat bilan tushiring va ikkinchi qo‘l bilan takrorlang.',
      'Navbatma-navbat belgilangan marta bajaring.',
    ],
    cues: [CURL_PIN, 'Gavdani silkitmang.', 'Gantelni tashlab yubormang — sekin tushiring.'],
    breathing: BREATH_PULL,
    mistakes: [M_CURL_SWING, M_CURL_DROP],
    benefits: [CURL_BEN, { id: 'joints', text: 'Neytral ushlash tirsak va bilakni kamroq zo‘riqtiradi — tirsak og‘rig‘ida qulay variant.' }],
    safety: {
      risk: 1,
      why: 'Neytral ushlash — tirsak va bilak uchun qulay, xavf past.',
      joints: [],
      check: [CURL_CHECK],
      stop: [S.elbow],
    },
  },

  'db-preacher-curl': {
    setup: ['Skott skameykasiga o‘tiring, qo‘lning orqa qismini yostiqqa to‘liq qo‘ying.', 'Ikki qo‘lda gantelni pastdan ushlang, qo‘llar yostiq bo‘ylab pastga yozilgan.'],
    steps: ['Tirsaklarni yostiqdan uzmay, gantellarni yelka tomon bukib ko‘taring.', 'Tepada bitsepsni bir lahza qising.', 'Gantellarni sekin, qo‘l deyarli to‘g‘ri bo‘lguncha tushiring.'],
    cues: ['Pastda tirsakni oxirigacha yozmang.', 'Ko‘krak yostiqda — orqaga og‘mang.', 'Gantellarni tashlab yubormang.'],
    breathing: BREATH_PULL,
    mistakes: [M_PREACHER_LIFT, M_CURL_DROP],
    benefits: [CURL_JOINT_BEN, CURL_BEN],
    safety: {
      risk: 1,
      why: PREACHER_WHY,
      joints: [PREACHER_ELBOW],
      check: [C.seat(PREACHER_SEAT)],
      stop: [S.biceps, S.elbow],
    },
  },

  'db-reverse-curl': {
    setup: ['Gantellarni yonda ustdan ushlang — kaftlar orqaga qaragan.', 'Tirsaklar tana yonida.'],
    steps: ['Bilakni to‘g‘ri tutib, gantellarni yelka sathigacha bukib ko‘taring.', 'Tepada bir lahza to‘xtang.', 'Nazorat bilan to‘liq tushiring.'],
    cues: [REV_CUE, CURL_PIN, 'Sekin, nazorat bilan bajaring.'],
    breathing: BREATH_PULL,
    mistakes: [M_REVERSE_WRIST, M_CURL_SWING],
    benefits: [REVERSE_BEN],
    safety: {
      risk: 1,
      why: REV_WHY,
      joints: [WRIST_REVERSE],
      check: [CURL_CHECK],
      stop: [S.wrist],
    },
  },
};
