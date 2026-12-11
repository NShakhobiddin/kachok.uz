// Data: RepDB (repdb.co). Katalog 13-guruh matnlari: qo‘l 3/3 (docs/mashqlar-katalogi-tz.md, 3.2 va 8-bo‘limlar).
import { BREATH_PRESS, BREATH_PULL } from '../exerciseText';
import { BAR_DOWN, C, S } from '../safetyText';
import {
  BONE,
  BREATH_KICK,
  CURL_BEN,
  CURL_JOINT_BEN,
  CURL_PIN,
  CURL_WHY,
  ELBOW_EXT,
  HAMMER_BEN,
  HAMMER_CUE,
  KB_HANDLE,
  KICK_BACK,
  KICK_CHECK,
  KICK_WHY,
  M_ARCH,
  M_BODY_SAG,
  M_CURL_DROP,
  M_CURL_ELBOW,
  M_CURL_SWING,
  M_DIP_DEEP,
  M_DIP_FLARE,
  M_DIP_SHRUG,
  M_EXT_ARM,
  M_EXT_FAST,
  M_EXT_FLARE,
  M_KICK_DROP,
  M_PREACHER_LIFT,
  M_PUSHDOWN_ELBOW,
  M_PUSHDOWN_LEAN,
  M_ROUND,
  M_SHRUG,
  M_SIDE_LEAN,
  MACH_ARM_SEAT,
  OH_EXT_SEAT,
  OH_EXT_WHY,
  PLANK_CORE_BEN,
  PREACHER_ELBOW,
  PREACHER_SEAT,
  PUSHDOWN_PIN,
  PUSHDOWN_ROPE,
  PUSHDOWN_WHY,
  SHOULDER_DIP,
  SHOULDER_DIP_MACH,
  SHOULDER_FLOOR_DIP,
  SHOULDER_OH_EXT,
  TRI_BEN,
  TRX_ANCHOR,
  TRX_EVEN,
  UNI_BEN,
  WRIST_DIP,
  WRIST_FLOOR_DIP,
} from './common';
import type { CatText } from './types';

const FLOOR_DIP_WHY = 'O‘z vazni, past balandlik — xavf past. Bilak va yelka oldiga yuklama tushadi.';
const FLOOR_CHECK = 'Sirpanmaydigan yuzada bajaring.';
const MACH_WHY = 'Yo‘nalish trenajyorda qotirilgan — xavf past.';
const DIP_MACH_WHY = 'Yo‘nalish trenajyorda qotirilgan, orqa tayanchda — brusyadan xavfsizroq.';
const DIP_MACH_SEAT = 'o‘tirganda dastalar yelka sathida';
const M_DIP_MACH_LEAN = { title: 'Tayanchdan uzilish', why: 'Gavda oldinga egilib, yuk ko‘krak va yelkaga o‘tadi.', fix: 'Orqani tayanchga bosib, faqat qo‘llar bilan bosing.' };
const DIP_MACH_CUES = ['Orqa tayanchdan uzilmaydi.', 'Yelkalarni quloqqa qismang.', 'Tepada tirsak 90° — undan yuqori ko‘tarilmang.'];

export const TEXT: Record<string, CatText> = {
  'kettlebell-overhead-tricep-extension': {
    setup: [
      'Giryani shoxlaridan ikki qo‘lda teskari ushlang — girya tepada — va qo‘llarni bosh ustida to‘liq yozing.',
      'O‘tiring yoki tik turing; qorin va dumba qotgan.',
    ],
    steps: ['Faqat tirsaklarni bukib, giryani bosh ortiga yoy bo‘ylab tushiring.', 'Qo‘lning yuqori qismi tik va boshga yaqin qolsin.', 'Tirsaklarni yozib, giryani tepaga qaytaring.'],
    cues: ['Tirsaklar oldinga qaragan, yonga yoyilmaydi.', 'Shoxlarni qattiq ushlang.', 'Bel egilmasin — qovurg‘alar pastda.'],
    breathing: BREATH_PRESS,
    mistakes: [M_EXT_FLARE, M_ARCH, M_EXT_FAST],
    benefits: [TRI_BEN],
    safety: {
      risk: 2,
      why: OH_EXT_WHY,
      joints: [SHOULDER_OH_EXT, ELBOW_EXT],
      check: [OH_EXT_SEAT, KB_HANDLE],
      bail: 'Giryani bosh ortidan tepaga qaytarib, oldingizdan ko‘krakka tushiring; ushlash bo‘shay boshlasa — set tugadi.',
      stop: [S.elbow, S.shoulder],
    },
  },

  'kettlebell-skull-crusher': {
    setup: ['Polda chalqancha yoting, tizzalar bukilgan, oyoqlar polda.', 'Giryani shoxlaridan ikki qo‘lda ushlab, ko‘krak ustida qo‘llarni yozing.'],
    steps: [
      'Qo‘lning yuqori qismini biroz bosh tomonga og‘dirib qotiring.',
      'Tirsaklarni bukib, giryani peshona yonidan bosh ortiga — poldan biroz yuqorigacha tushiring.',
      'Tirsaklarni yozib, giryani qaytaring.',
    ],
    cues: ['Faqat bilaklar harakatlanadi.', 'Girya polga urilmasin.', 'Sekin tushiring.'],
    breathing: BREATH_PRESS,
    mistakes: [M_EXT_FLARE, M_EXT_FAST, M_EXT_ARM],
    benefits: [TRI_BEN],
    safety: {
      risk: 2,
      why: 'Girya yuz ustidan o‘tadi; tirsak payiga yuklama katta.',
      joints: [ELBOW_EXT],
      check: [KB_HANDLE, 'Yengil girya bilan boshlang — og‘irligi bilakdan pastda osilib, nazoratni qiyinlashtiradi.'],
      bail: 'Giryani ko‘krak ustiga olib kelib, ko‘krakka qo‘ying — yuz ustida ushlab turmang.',
      stop: [S.elbow],
    },
  },

  'one-arm-kettlebell-bicep-curl': {
    setup: ['Tik turing, giryani bir qo‘lda dastasidan ushlang — kaft oldinga.'],
    steps: [
      'Tirsakni tana yonida qotirib, giryani yelka tomon bukib ko‘taring.',
      'Tepada bitsepsni qising.',
      'Nazorat bilan to‘liq tushiring.',
      'Bir tomonni tugatib, ikkinchi qo‘lga o‘ting.',
    ],
    cues: [CURL_PIN, 'Dastani qattiq ushlang — bilak burilmasin.', 'Gavda yonga og‘masin.'],
    breathing: BREATH_PULL,
    mistakes: [M_CURL_SWING, M_SIDE_LEAN],
    benefits: [CURL_BEN, UNI_BEN],
    safety: {
      risk: 1,
      why: CURL_WHY,
      joints: [],
      check: [KB_HANDLE],
      stop: [S.biceps],
    },
  },

  'one-arm-kettlebell-tricep-kickback': {
    setup: [
      'Tos bilan engashing: bel tekis, tizzalar yumshoq; bo‘sh qo‘lni tizzaga tirash mumkin.',
      'Giryani dastasidan ushlang, kaft tanaga qaragan; qo‘lning yuqori qismi polga parallel, bilak pastga osilgan.',
    ],
    steps: [
      'Qo‘lning yuqori qismini qimirlatmay, qo‘lni orqaga to‘liq yozing.',
      'Oxirgi nuqtada trisepsni qising.',
      'Nazorat bilan boshlang‘ich holatga qayting.',
      'Bir tomonni tugatib, ikkinchi qo‘lga o‘ting.',
    ],
    cues: ['Faqat bilak harakatlanadi.', 'Girya pastda buralmasin — dastani qattiq ushlang.', 'Bel tekis.'],
    breathing: BREATH_KICK,
    mistakes: [M_KICK_DROP, M_ROUND],
    benefits: [TRI_BEN, UNI_BEN],
    safety: {
      risk: 1,
      why: KICK_WHY,
      joints: [KICK_BACK],
      check: [KICK_CHECK],
      stop: [S.back, S.elbow],
    },
  },

  'cable-hammer-curl': {
    setup: ['Pastki blokka arqon taqing va blokka qarab turing.', 'Arqonni neytral ushlang — kaftlar bir-biriga qaragan.'],
    steps: ['Tirsaklarni tana yonida qotirib, arqonni yelka tomon bukib ko‘taring.', 'Tepada qising.', 'Sekin, to‘liq yozilguncha tushiring.'],
    cues: [HAMMER_CUE, CURL_PIN, 'Kabel tortishini pastda ham his qiling.'],
    breathing: BREATH_PULL,
    mistakes: [M_CURL_SWING, M_CURL_ELBOW],
    benefits: [HAMMER_BEN, CURL_BEN],
    safety: {
      risk: 1,
      why: 'Blokda yuklama bir tekis — xavf past.',
      joints: [],
      check: [C.stack],
      stop: [S.elbow],
    },
  },

  'cable-tricep-kickback': {
    setup: ['Pastki blokka dasta taqing, uni bir qo‘lda ushlab tos bilan engashing.', 'Qo‘lning yuqori qismini tanaga yopishtiring, tirsak 90° bukilgan.'],
    steps: [
      'Qo‘lning yuqori qismini qimirlatmay, dastani orqaga — qo‘l to‘liq yozilguncha itaring.',
      'Oxirgi nuqtada trisepsni qising.',
      'Nazorat bilan qaytaring.',
      'Bir tomonni tugatib, ikkinchi qo‘lga o‘ting.',
    ],
    cues: ['Faqat bilak harakatlanadi.', 'Bel tekis, bosh umurtqa chizig‘ida.', 'Kabel oxirgi nuqtada ham tarang.'],
    breathing: BREATH_KICK,
    mistakes: [M_KICK_DROP, M_ROUND],
    benefits: [TRI_BEN, UNI_BEN],
    safety: {
      risk: 1,
      why: 'Blokda yengil vazn — xavf past.',
      joints: [],
      check: [C.stack],
      stop: [S.elbow],
    },
  },

  'rope-triceps-pushdown': {
    setup: [
      'Yuqori blokka arqon taqing va unga qarab turing; oyoqlar tos kengligida, tizzalar yumshoq.',
      'Arqonni kaftlar bir-biriga qaragan holda ushlang, tirsaklarni tanaga yopishtiring.',
    ],
    steps: [
      'Qo‘lning yuqori qismini qimirlatmay, arqonni pastga — qo‘llar to‘liq yozilguncha bosing.',
      'Pastda arqon uchlarini biroz yonga ajrating va trisepsni qising.',
      'Bilaklar polga parallel bo‘lguncha sekin qaytaring.',
    ],
    cues: [PUSHDOWN_PIN, 'Yelkalar pastda, ko‘krak ochiq.', 'Qaytishda tirsaklar oldinga suzmasin.'],
    breathing: BREATH_PRESS,
    mistakes: [M_PUSHDOWN_ELBOW, M_PUSHDOWN_LEAN],
    benefits: [TRI_BEN],
    safety: {
      risk: 1,
      why: PUSHDOWN_WHY,
      joints: [],
      check: [C.stack, PUSHDOWN_ROPE],
      stop: [S.elbow],
    },
  },

  'single-arm-tricep-pushdown': {
    setup: ['Yuqori blokka bitta dasta taqing va unga qarab turing.', 'Dastani bir qo‘lda ushlang, tirsakni tanaga yopishtiring.'],
    steps: [
      'Dastani pastga — qo‘l to‘liq yozilguncha bosing.',
      'Pastda trisepsni qising.',
      'Sekin boshlang‘ich holatga qayting.',
      'Bir tomonni tugatib, ikkinchi qo‘lga o‘ting.',
    ],
    cues: [PUSHDOWN_PIN, 'Gavda burilmasin.', 'Zaif qo‘ldan boshlang.'],
    breathing: BREATH_PRESS,
    mistakes: [M_PUSHDOWN_ELBOW, M_PUSHDOWN_LEAN],
    benefits: [TRI_BEN, UNI_BEN],
    safety: {
      risk: 1,
      why: PUSHDOWN_WHY,
      joints: [],
      check: [C.stack, PUSHDOWN_ROPE],
      stop: [S.elbow],
    },
  },

  'v-bar-tricep-pushdown': {
    setup: ['Yuqori blokka V-dasta taqing va unga qarab turing.', 'Dastani ustdan ushlang; tirsaklar tanaga yopishgan, bilaklar polga parallel.'],
    steps: ['Dastani pastga — qo‘llar to‘liq yozilguncha bosing.', 'Pastda trisepsni qising.', 'Nazorat bilan boshlang‘ich holatga qayting.'],
    cues: [PUSHDOWN_PIN, 'Bilaklar to‘g‘ri — dasta ustida bukilmaydi.', 'Yelkalar pastda.'],
    breathing: BREATH_PRESS,
    mistakes: [M_PUSHDOWN_ELBOW, M_PUSHDOWN_LEAN],
    benefits: [TRI_BEN],
    safety: {
      risk: 1,
      why: PUSHDOWN_WHY,
      joints: [],
      check: [C.stack, PUSHDOWN_ROPE],
      stop: [S.elbow],
    },
  },

  'crab-dips': {
    setup: [
      'Polga o‘tiring: tizzalar bukilgan, oyoqlar polda, kaftlar orqada — barmoqlar tovon tomonga.',
      'Kaft va oyoqlarga tayanib, tosni tizza sathigacha ko‘taring.',
    ],
    steps: [
      'Tirsaklarni to‘g‘ri orqaga bukib, tosni polga tomon tushiring — o‘tirib qolmang.',
      'Qo‘llarni to‘liq yozib qayting, tos baland.',
      'Belgilangan marta takrorlang, so‘ng tosni polga tushiring.',
    ],
    cues: ['Tirsaklar orqaga qaragan, yonga yoyilmaydi.', 'Yelkalarni quloqqa qismang.', 'Tos butun set davomida ko‘tarilgan.'],
    breathing: BREATH_PRESS,
    mistakes: [M_DIP_FLARE, M_SHRUG],
    benefits: [TRI_BEN, PLANK_CORE_BEN],
    safety: {
      risk: 1,
      why: FLOOR_DIP_WHY,
      joints: [SHOULDER_FLOOR_DIP, WRIST_FLOOR_DIP],
      check: [FLOOR_CHECK],
      stop: [S.shoulder, S.wrist],
    },
  },

  'reverse-plank-dips': {
    setup: [
      'Polga oyoqlarni to‘g‘ri cho‘zib o‘tiring, kaftlar tos ortida — barmoqlar oldinga.',
      'Kaft va tovonlarga tayanib, tosni teskari planka holatiga ko‘taring.',
    ],
    steps: ['Tirsaklarni to‘g‘ri orqaga bukib, tosni biroz pastga tushiring.', 'Qo‘llarni to‘liq yozib qayting, tos baland.', 'Belgilangan marta takrorlang.'],
    cues: ['Tana boshdan tovongacha bir chiziq.', 'Dumba qotgan — tos osilmaydi.', 'Amplituda qisqa — yelka og‘rimasin.'],
    breathing: BREATH_PRESS,
    mistakes: [M_BODY_SAG, M_DIP_FLARE],
    benefits: [TRI_BEN, PLANK_CORE_BEN],
    safety: {
      risk: 1,
      why: FLOOR_DIP_WHY,
      joints: [SHOULDER_FLOOR_DIP, WRIST_FLOOR_DIP],
      check: [FLOOR_CHECK],
      stop: [S.shoulder, S.wrist],
    },
  },

  'machine-bicep-curl': {
    setup: [
      'O‘rindiqni moslang: qo‘lning orqa qismi yostiqqa to‘liq yotadi, tirsak trenajyor o‘qi bilan bir chiziqda.',
      'Dastalarni pastdan ushlang.',
    ],
    steps: ['Dastalarni yelka tomon bukib ko‘taring.', 'Tepada bitsepsni qising.', 'Nazorat bilan, qo‘l deyarli to‘g‘ri bo‘lguncha tushiring.'],
    cues: ['Qo‘llar yostiqdan uzilmaydi.', 'Pastda tirsakni oxirigacha yozmang.'],
    breathing: BREATH_PULL,
    mistakes: [M_PREACHER_LIFT, M_CURL_DROP],
    benefits: [CURL_JOINT_BEN],
    safety: {
      risk: 1,
      why: MACH_WHY,
      joints: [],
      check: [C.stack, C.seat(MACH_ARM_SEAT)],
      stop: [S.biceps],
    },
  },

  'assisted-dips': {
    setup: ['Yengillashtiruvchi vaznni tanlang: u qancha og‘ir bo‘lsa, shuncha oson.', 'Tizzalarni yostiqqa qo‘yib, brusya dastalarini ushlang va qo‘llarni to‘liq yozib tayaning.'],
    steps: [
      'Tirsaklarni orqaga bukib, yelka tirsak sathiga tushguncha tushing.',
      'Itarib, qo‘llarni to‘liq yozing.',
      'Setni tugatgach, oyoqlarni platformaga qo‘yib tushing.',
    ],
    cues: ['Yelkalar pastda, quloqdan uzoq.', 'Gavda biroz oldinga — ko‘krak ko‘proq ishlaydi.', 'Chuqur tushmang — yelka og‘rimasin.'],
    breathing: BREATH_PRESS,
    mistakes: [M_DIP_DEEP, M_DIP_SHRUG],
    benefits: [BONE, { id: 'joints', text: 'Brusyaga tayyorlaydi: yengillashtirilgan vazn bilan to‘g‘ri texnikani o‘rgatadi.' }],
    safety: {
      risk: 1,
      why: 'Trenajyor tana vaznining bir qismini ko‘taradi — oddiy brusyadan xavfsizroq. Pastda yelka chuqur cho‘ziladi.',
      joints: [SHOULDER_DIP, WRIST_DIP],
      check: [C.stack, BAR_DOWN],
      stop: [S.shoulder, S.pec],
    },
  },

  'seated-dip-machine': {
    setup: ['O‘rindiqni moslang: o‘tirganda dastalar yelka sathida bo‘lsin.', 'Orqani tayanchga qo‘yib, dastalarni yonda ushlang; tirsaklar bukilgan.'],
    steps: [
      'Yelkalarni pastda, ko‘krakni ochiq tutib, dastalarni qo‘llar yozilguncha pastga bosing.',
      'Pastda trisepsni qising — tirsakni keskin qulflamang.',
      'Tirsak taxminan 90° bo‘lguncha sekin qaytaring.',
    ],
    cues: DIP_MACH_CUES,
    breathing: BREATH_PRESS,
    mistakes: [M_SHRUG, M_DIP_MACH_LEAN],
    benefits: [TRI_BEN],
    safety: {
      risk: 1,
      why: DIP_MACH_WHY,
      joints: [SHOULDER_DIP_MACH],
      check: [C.stack, C.seat(DIP_MACH_SEAT)],
      stop: [S.shoulder, S.elbow],
    },
  },

  'plate-loaded-seated-dip-machine': {
    setup: ['Disklarni o‘qqa teng taqing va o‘rindiqni moslang: o‘tirganda dastalar yelka sathida bo‘lsin.', 'Orqani tayanchga qo‘yib, dastalarni yonda ushlang; tirsaklar bukilgan.'],
    steps: [
      'Yelkalarni pastda, ko‘krakni ochiq tutib, dastalarni qo‘llar yozilguncha pastga bosing.',
      'Pastda trisepsni qising — tirsakni keskin qulflamang.',
      'Tirsak taxminan 90° bo‘lguncha sekin qaytaring.',
      'Setni tugatib, richagni xavfsizlik to‘xtatgichiga qaytaring, so‘ng turing.',
    ],
    cues: DIP_MACH_CUES,
    breathing: BREATH_PRESS,
    mistakes: [M_SHRUG, M_DIP_MACH_LEAN],
    benefits: [TRI_BEN],
    safety: {
      risk: 1,
      why: DIP_MACH_WHY,
      joints: [SHOULDER_DIP_MACH],
      check: [C.collars, C.seat(DIP_MACH_SEAT)],
      stop: [S.shoulder, S.elbow],
    },
  },

  'machine-preacher-curl': {
    setup: ['O‘rindiqni moslang: qo‘ltiq yostiq tepasida, qo‘lning orqa qismi yostiqqa to‘liq yotadi.', 'Dastalarni ushlang: qo‘llar pastda deyarli to‘g‘ri, lekin qulflanmagan.'],
    steps: ['Dastalarni yelka tomon bukib ko‘taring va tepada qattiq qising.', 'Sekin boshlang‘ich holatga tushiring.', 'Belgilangan marta takrorlang.'],
    cues: ['Pastda tirsakni oxirigacha yozmang.', 'Qo‘llar yostiqdan uzilmaydi.'],
    breathing: BREATH_PULL,
    mistakes: [M_PREACHER_LIFT, M_CURL_DROP],
    benefits: [CURL_JOINT_BEN],
    safety: {
      risk: 1,
      why: 'Yo‘nalish va tayanch qotirilgan — xavf past. Asosiy xavf — pastda tirsakni keskin yozish.',
      joints: [PREACHER_ELBOW],
      check: [C.stack, C.seat(PREACHER_SEAT)],
      stop: [S.biceps, S.elbow],
    },
  },

  'trx-bicep-curl': {
    setup: ['TRX tasmalarini o‘rta uzunlikka moslang va mahkamlash nuqtasiga qarab turing.', 'Dastalarni pastdan ushlab, qo‘llar to‘liq yozilguncha orqaga og‘ing.'],
    steps: [
      'Tanani to‘g‘ri tutib, tirsaklarni bukib ko‘krakni qo‘llarga torting.',
      'Tepada bitsepsni qising — dastalar peshona yonida.',
      'Nazorat bilan qo‘llarni to‘liq yozing.',
    ],
    cues: ['Tirsaklar yelka sathida qotgan — faqat bilak harakatlanadi.', 'Tana qattiq taxtadek.', 'Qanchalik orqaga og‘sangiz, shunchalik qiyin.'],
    breathing: BREATH_PULL,
    mistakes: [M_BODY_SAG, { title: 'Tirsaklarni tushirib yuborish', why: 'Mashq tortishga aylanib, bitseps o‘rniga orqa ishlaydi.', fix: 'Tirsaklarni yelka sathida qotiring.' }],
    benefits: [CURL_BEN, PLANK_CORE_BEN],
    safety: {
      risk: 1,
      why: 'O‘z vazni, burchakni o‘zingiz tanlaysiz — xavf past.',
      joints: [],
      check: [TRX_ANCHOR, TRX_EVEN],
      stop: [S.biceps],
    },
  },

  'trx-tricep-extension': {
    setup: ['Mahkamlash nuqtasiga orqa o‘girib turing, dastalarni ustdan ushlang.', 'Oldinga og‘ing va qo‘llarni yelka sathida oldinga to‘liq yozing — tasmalar tarang.'],
    steps: [
      'Tirsaklarni baland qotirib, ularni bukib tanani oldinga tushiring — qo‘llar chakka tomon.',
      'Tirsaklarni keskin yozib, tanani boshlang‘ich holatga qaytaring.',
      'Trisepsni qising, tana planka holatida.',
    ],
    cues: ['Tirsaklar yelka sathida — pastga tushmaydi.', 'Dumba va qorin qotgan.', 'Oyoqlar orqaroqda bo‘lsa — qiyinroq.'],
    breathing: BREATH_PRESS,
    mistakes: [M_BODY_SAG, M_EXT_FLARE],
    benefits: [TRI_BEN, PLANK_CORE_BEN],
    safety: {
      risk: 1,
      why: 'O‘z vazni, burchakni o‘zingiz tanlaysiz — xavf past. Pastda tirsak chuqur bukiladi.',
      joints: [{ at: 'elbow', how: 'Pastda tirsak chuqur bukilgan holda tana og‘irligi — triseps payi zo‘riqadi.', mod: 'Tikroq turing (yengilroq), amplitudani qisqartiring.' }],
      check: [TRX_ANCHOR, TRX_EVEN],
      stop: [S.elbow],
    },
  },

  'machine-triceps-extension': {
    setup: [
      'O‘rindiqni moslang: qo‘lning orqa qismi yostiqqa to‘liq yotadi, tirsak trenajyor o‘qi bilan bir chiziqda.',
      'Orqani tayanchga qo‘yib, dastalarni yelka yonida ushlang.',
    ],
    steps: ['Qo‘llarni yostiqqa bosgan holda, dastalarni pastga — qo‘llar to‘liq yozilguncha itaring.', 'Oxirgi nuqtada trisepsni qising.', 'Nazorat bilan qaytaring.'],
    cues: ['Qo‘llar yostiqdan uzilmaydi.', 'Orqa tayanchda — gavda bilan bosmang.'],
    breathing: BREATH_PRESS,
    mistakes: [M_PUSHDOWN_LEAN, M_EXT_FAST],
    benefits: [TRI_BEN],
    safety: {
      risk: 1,
      why: MACH_WHY,
      joints: [],
      check: [C.stack, C.seat(MACH_ARM_SEAT)],
      stop: [S.elbow],
    },
  },
};
