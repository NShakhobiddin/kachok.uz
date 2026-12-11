// Data: RepDB (repdb.co). Katalog 25-guruh matnlari: dinamik cho‘zilish (docs/mashqlar-katalogi-tz.md, 3.2 va 8-bo‘limlar).
import type { BenefitId, Mistake } from '../../types';
import { S } from '../safetyText';
import type { JointRisk } from '../safety';
import { BREATH_STEADY, DOG_MAT, DOG_WHY, OBL_BEN, S_GROIN, SHOULDER_DOG } from './common';
import type { CatText } from './types';

type Benefit = { id: BenefitId; text: string };

const MAT = 'Gilamchada, atrofda qo‘l-oyoqni yozishga yetarli bo‘sh joy bo‘lsin.';
const MAT_KNEE = 'Orqa tizza ostiga buklangan gilamcha yoki sochiq qo‘ying.';
const SEAT_CHECK = 'Gilamchada o‘tiring; tos tik turmasa, buklangan adyol ustiga o‘tiring.';
const ARMS_SPACE = 'Atrofda qo‘llarni yozishga yetarli bo‘sh joy bo‘lsin.';
const SWING_SPACE = 'Atrofda oyoqni silkitishga yetarli bo‘sh joy bo‘lsin; muvozanat qiyin bo‘lsa, devorni ushlang.';
const FLOW_WHY = 'O‘z vazni, sekin ritmik harakat — xavf past. Asosiy xato — chekka nuqtaga zo‘rlash va silkitish.';
const SWING_WHY = 'O‘z vazni, yengil silkinish — xavf past. Asosiy xavf — sovuq mushakni keskin, katta amplitudada silkitish.';
const SEAT_WHY = 'O‘tirib, o‘z vazni bilan sekin harakat — xavf past. Bel muammosida amplitudani kichik tuting.';
const S_STRETCH = 'Cho‘zilish o‘rniga o‘tkir yoki sanchiqli og‘riq — amplitudani kamaytiring yoki to‘xtang';

const WRIST_DOG: JointRisk = {
  at: 'wrist',
  how: 'Kaftlar polda — bilak orqaga bukilib, tana og‘irligining bir qismini ushlaydi.',
  mod: 'Barmoqlarni keng yoyib, barmoq asoslariga bosing; og‘risa — tirsakka tayanib bajaring.',
};
const BACK_FOLD: JointRisk = {
  at: 'lowerBack',
  how: 'Bel disk churrasida oldinga dumaloq bukilish og‘riqni kuchaytirishi mumkin.',
  mod: 'Amplitudani kichik tuting, tizzalarni biroz buking; og‘risa — «mushuk–sigir».',
};
const BACK_TWIST: JointRisk = {
  at: 'lowerBack',
  how: 'Tez yoki zo‘rlab burilish bel bo‘g‘imlarini buraluvchi yuk bilan zo‘riqtiradi.',
  mod: 'Sekin va kichik amplitudada buring; og‘risa — yotib burilish cho‘zilishi.',
};
const KNEE_FLOOR: JointRisk = {
  at: 'knee',
  how: 'Orqa tizza qattiq polda tana og‘irligini ushlaydi.',
  mod: 'Tizza ostiga buklangan gilamcha qo‘ying; og‘risa — tik turib yoki yotib cho‘zing.',
};

const M_FORCE: Mistake = { title: 'Chekka nuqtaga zo‘rlash', why: 'Keskin, og‘riqli cho‘zilish mushak yoki payni tortib yuborishi mumkin.', fix: 'Yengil tortilish sezilgan joyda to‘xtang, amplitudani asta oshiring.' };
const M_SWING_HARD: Mistake = { title: 'Birinchi silkinishdan zo‘r berish', why: 'Sovuq mushak keskin cho‘zilib, son orqasi yoki chov mushagi tortilishi mumkin.', fix: 'Kichik amplitudadan boshlab, har takrorda asta oshiring.' };
const M_KNEES_LOCKED: Mistake = { title: 'Tizzalarni qulflash', why: 'Son orqasi tortilib, harakat umurtqadan tosga o‘tadi va bel zo‘riqadi.', fix: 'Tizzalarni yumshoq, biroz bukilgan tuting.' };
const M_SHRUG: Mistake = { title: 'Yelkalarni quloqqa ko‘tarish', why: 'Bo‘yin va yelka usti zo‘riqadi.', fix: 'Yelkalarni pastga tushiring, qo‘llar yengil.' };

const WARMUP_BEN: Benefit = { id: 'joints', text: 'Mashg‘ulotdan oldin bo‘g‘imlarni butun amplitudada isitadi va harakatchanlikni oshiradi.' };
const SPINE_BEN: Benefit = { id: 'backHealth', text: 'Umurtqani yuklamasiz, segmentma-segment harakatlantiradi — bel «qotib qolganda» yumshatadi.' };

export const TEXT: Record<string, CatText> = {
  '90-90-switch': {
    setup: ['Polga o‘tiring: ikki tizza ham 90° bukilgan — biri oldinda, biri yonda-orqada; kaftlar orqada polga tayangan.'],
    steps: [
      'Gavdani tik tuting, ko‘krakni biroz oldinga chiqaring.',
      'Ikki tizzani biroz ko‘tarib, oyoqlarni sekin ikkinchi tomonga buring — oldingi oyoq orqaga, orqadagisi oldinga o‘tadi.',
      'Yangi tomonda 90/90 holatiga joylashing, kerak bo‘lsa qo‘llarga tayaning.',
      'Birinchi tomonga qayting va 45 soniya davomida navbatma-navbat almashtiring.',
    ],
    cues: ['Harakat son bo‘g‘imidan — gavda orqaga yotib ketmasin.', 'Tovonlar polda qoladi, tizzalar sekin «yelpig‘ich» kabi o‘tadi.', 'Ikki tomonda ham 90/90 qiyin bo‘lsa, avval holatni ushlab turishni mashq qiling.'],
    breathing: 'Har burilishda nafas chiqaring, yangi holatga joylashgach nafas oling — nafasni ushlab turmang.',
    mistakes: [
      { title: 'Orqaga yotib ketish', why: 'Gavda orqaga og‘sa, burilish son bo‘g‘imi o‘rniga beldan bo‘ladi.', fix: 'Kaftlarni tosga yaqinroq qo‘ying, ko‘krakni tik tuting.' },
      { title: 'Tizzalarni polga zo‘rlab bosish', why: 'Tizza ichki tomoni buraladi, son bo‘g‘imi chovda «chimchilanadi».', fix: 'Faqat qulay amplitudada buring; tizzalar polga tegmasa ham bo‘ladi.' },
    ],
    benefits: [
      { id: 'joints', text: 'Ikkala son bo‘g‘imining ichkariga va tashqariga burilishini birga mashq qildiradi.' },
      { id: 'longevity', text: 'Poldan turish, cho‘kkalash kabi kundalik harakatlar uchun tos harakatchanligini saqlaydi.' },
    ],
    safety: {
      risk: 1,
      why: FLOW_WHY,
      joints: [
        {
          at: 'hip',
          how: 'Son bo‘g‘imini chekka nuqtagacha burish chovda «chimchilovchi» og‘riq berishi mumkin.',
          mod: 'Tizzalarni kamroq tushiring, qo‘llarga ko‘proq tayaning yoki 90/90 holatini ushlab turish bilan cheklaning.',
        },
        {
          at: 'knee',
          how: 'Orqadagi oyoq tizzasi burilishda polga bosilib, buraluvchi yuk oladi.',
          mod: 'Oyoq kaftlarini kengroq qo‘ying, tizzani polga bosmang; og‘risa — «4» raqami cho‘zilishi.',
        },
      ],
      check: [MAT],
      stop: [S.hip, S.knee],
    },
  },

  'downward-dog-pedal': {
    setup: ['To‘rt oyoqlab turing, so‘ng tosni ko‘tarib «pastga qaragan it» holatiga chiqing: kaftlar yelka kengligida, tos baland.'],
    steps: [
      'Bir tizzani bukib, shu tovonni ko‘taring — ikkinchi tovon polga tomon bosiladi.',
      'Oyoqlarni velosiped pedali kabi navbatma-navbat almashtiring.',
      'Kaftlar bilan polni bir tekis itaring, tos baland qolsin.',
      '30 soniya davomida sekin almashtirib boring.',
    ],
    cues: ['Cho‘zilish boldir va tovon ustida seziladi — tosni pastga tushirmang.', 'Butun kaft, ayniqsa barmoq asoslari polga bosilgan.', 'Har tomonda 1–2 soniya to‘xtab, cho‘zilishni his qiling.'],
    breathing: 'Bir maromda nafas oling: tovon polga bosilganda nafas chiqaring.',
    mistakes: [
      { title: 'Tosni tushirib yuborish', why: 'Gavda plankaga o‘tib, boldir cho‘zilmaydi, yelkaga yuk ortadi.', fix: 'Tosni yuqoriga va orqaga itaring: qo‘llar va gavda bir chiziqda.' },
      M_SHRUG,
      { title: 'Tez «sakrab» almashtirish', why: 'Tovon keskin tushib, Axill payi silkinadi va cho‘zilish sezilmaydi.', fix: 'Sekin almashtiring, har tomonda qisqa to‘xtang.' },
    ],
    benefits: [{ id: 'joints', text: 'Boldir va to‘piq harakatchanligini oshiradi — cho‘kkalash va yugurishdan oldin yaxshi isinish.' }],
    safety: {
      risk: 1,
      why: DOG_WHY,
      joints: [WRIST_DOG, SHOULDER_DOG],
      check: [DOG_MAT],
      stop: [S.wrist, S.shoulder],
    },
  },

  'downward-dog-to-low-lunge': {
    setup: ['«Pastga qaragan it» holatida turing: kaftlar yelka kengligida, tos baland.', 'Pol qattiq bo‘lsa, orqa tizza tushadigan joyga buklangan gilamcha qo‘ying.'],
    steps: [
      'Og‘irlikni oldinga, yelkalarni kaft ustiga o‘tkazing va bir oyoqni kaftlar orasiga qadam qo‘ying.',
      'Orqa tizzani polga tushirib, tosni pastga va oldinga cho‘ktiring — past hamla.',
      'Qo‘llar bilan itarib, orqa tizzani ko‘taring va old oyoqni orqaga, «it» holatiga qaytaring.',
      'Keyin ikkinchi oyoq bilan qadam qo‘ying va 60 soniya navbatma-navbat almashtiring.',
    ],
    cues: ['Oyoqni kaftlar orasigacha to‘liq olib keling — qisqa qadamdan keyin oyoqni surmang.', 'Hamlada old tizza to‘piq ustida; orqa oyoqda son oldi cho‘ziladi.', 'Oyoq yetmasa, kaftlar ostiga blok yoki kitob qo‘ying.'],
    breathing: 'Qadam qo‘yib hamlaga tushganda nafas chiqaring, «it» holatiga qaytganda nafas oling.',
    mistakes: [
      { title: 'Qisqa qadam', why: 'Oyoq kaftlargacha yetmasa, hamla tor bo‘lib, son oldi cho‘zilmaydi.', fix: 'Tosni balandroq ko‘taring va oyoqni kaftlar orasigacha olib keling; kerak bo‘lsa qo‘l bilan yordam bering.' },
      { title: 'Old tizza oldinga ketishi', why: 'Tizza barmoqlardan ancha oldinga chiqsa, tizza qopqog‘iga bosim ortadi.', fix: 'Old tizzani to‘piq ustida ushlang, tosni pastga cho‘ktiring.' },
      { title: 'Tizzani polga tashlash', why: 'Orqa tizza qattiq polga zarb bilan tushib, qopqoq og‘riydi.', fix: 'Tizzani sekin qo‘ying, ostiga yumshoq narsa soling.' },
    ],
    benefits: [
      { id: 'joints', text: 'Son bukuvchilarini cho‘zadi, son orqasi va boldirni ham ochadi — uzoq o‘tiradiganlar uchun foydali.' },
      WARMUP_BEN,
    ],
    safety: {
      risk: 1,
      why: 'O‘z vazni, sekin harakat — xavf past. Bilakka tayanch yuklama, orqa tizzaga pol bosimi tushadi.',
      joints: [WRIST_DOG, KNEE_FLOOR],
      check: [DOG_MAT, MAT_KNEE],
      stop: [S.wrist, S.knee],
    },
  },

  'lateral-leg-swing': {
    setup: ['Tik turing, qorinni yengil tarang tuting; kerak bo‘lsa devor yoki mustahkam tayanchni ushlang.', 'Og‘irlikni bir oyoqqa o‘tkazing, ikkinchi oyoqni poldan biroz ko‘taring.'],
    steps: [
      'Erkin oyoqni tananing oldidan ikkinchi tomonga silkiting.',
      'Harakatni qaytarib, oyoqni yon tomonga qulay balandlikkacha silkiting.',
      'Har silkinishda amplitudani asta oshirib, 30 soniya bajaring.',
      'Keyin oyoqni almashtirib, xuddi shunday takrorlang.',
    ],
    cues: ['Tos va ko‘krak oldinga qaragan — tos oyoq bilan birga burilmasin.', 'Gavda tik: oyoq balandroq chiqishi uchun yonga egilmang.', 'Tayanch oyoq tizzasi yumshoq, oyoq kafti polga to‘liq bosilgan.'],
    breathing: BREATH_STEADY,
    mistakes: [
      { title: 'Gavdani yonga egish', why: 'Oyoq balandroq ko‘rinadi, lekin cho‘zilish son bo‘g‘imi o‘rniga beldan bo‘ladi.', fix: 'Gavdani tik tuting, amplitudani kichraytiring.' },
      M_SWING_HARD,
    ],
    benefits: [
      { id: 'joints', text: 'Son bo‘g‘imini yon tomonlarga isitadi — cho‘kkalash, hamla va yugurishdan oldin qulay.' },
      { id: 'balance', text: 'Bir oyoqda turib bajarilgani uchun muvozanat va tos barqarorligini ham mashq qildiradi.' },
    ],
    safety: {
      risk: 1,
      why: SWING_WHY,
      joints: [
        {
          at: 'hip',
          how: 'Katta amplitudada keskin silkitish chov va son ichki mushaklarini tortib yuborishi mumkin.',
          mod: 'Amplitudani kichik tuting va asta oshiring; chovda og‘riq bo‘lsa — «kapalak» cho‘zilishi.',
        },
      ],
      check: [SWING_SPACE],
      stop: [S_GROIN, S.hip],
    },
  },

  'leg-swing-front-to-back': {
    setup: ['Devor yoki tayanch yonida yonlama turing va uni yaqin qo‘l bilan ushlang.', 'Og‘irlikni tayanch tomondagi oyoqqa o‘tkazing, tashqi oyoqni poldan biroz ko‘taring.'],
    steps: [
      'Erkin oyoqni to‘g‘ri yoki biroz bukilgan holda oldinga, qulay balandlikkacha silkiting.',
      'Oyoqni tana orqasiga qaytaring — bel egilmasin.',
      'Amplitudani asta oshirib, 30 soniya bir maromda davom eting.',
      'Teskari tomonga o‘girilib, ikkinchi oyoq bilan takrorlang.',
    ],
    cues: ['Harakat son bo‘g‘imidan — gavda tik va qimirlamaydi.', 'Tayanch oyoq kafti polga bosilgan, tos oldinga qaragan.', 'Oldinga — son orqasi, orqaga — son oldi cho‘zilishini his qiling.'],
    breathing: BREATH_STEADY,
    mistakes: [
      { title: 'Orqaga silkitishda belni egish', why: 'Oyoq orqaga uzoqroq ketadi, lekin bel bo‘g‘imlari siqiladi.', fix: 'Qorinni yengil tarang tuting, oyoqni bel egilmaydigan nuqtagacha olib boring.' },
      { title: 'Oldinga silkitishda bukilish', why: 'Gavda oyoqqa tomon egilib, son orqasi cho‘zilmaydi.', fix: 'Ko‘krakni tik tuting, amplitudani kichraytiring.' },
      M_SWING_HARD,
    ],
    benefits: [{ id: 'joints', text: 'Son bo‘g‘imini oldinga-orqaga isitadi — yugurish, cho‘kkalash va hamladan oldin qulay.' }],
    safety: {
      risk: 1,
      why: SWING_WHY,
      joints: [
        {
          at: 'hip',
          how: 'Keskin, katta silkinish son orqasi yoki son bukuvchisini tortib yuborishi mumkin.',
          mod: 'Kichik amplitudadan boshlang, oyoqni biroz bukib silkiting.',
        },
        {
          at: 'lowerBack',
          how: 'Oyoqni orqaga uzoq silkitganda bel egilib, bo‘g‘imlar siqiladi.',
          mod: 'Orqaga amplitudani qisqartiring, qorinni tarang tuting.',
        },
      ],
      check: [SWING_SPACE],
      stop: [S.ham, S.back],
    },
  },

  'low-lunge-to-half-split': {
    setup: ['Past hamlada turing: orqa tizza polda, old tizza to‘piq ustida.', 'Kaftlarni old oyoqning ikki yoniga polga yoki bloklarga qo‘ying; orqa tizza ostiga yumshoq narsa soling.'],
    steps: [
      'Tosni orqaga, orqa tizza ustiga suring va old oyoqni to‘g‘rilang, oyoq uchini o‘zingizga torting.',
      'Yarim shpagatda 1–2 soniya to‘xtang — son orqasi cho‘zilishini his qiling.',
      'Tosni yana oldinga, past hamlaga suring — endi son oldi cho‘ziladi.',
      '45 soniya navbatma-navbat bajaring, so‘ng oyoqlarni almashtiring.',
    ],
    cues: ['Old oyoq kafti joyida qoladi — faqat tos harakatlanadi.', 'Belni dumaloqlamang: kerak bo‘lsa old tizzani biroz buking.', 'Qo‘llar polga yetmasa, bloklar yoki kitoblar qo‘ying.'],
    breathing: 'Yarim shpagatga o‘tishda nafas chiqaring, hamlaga qaytganda nafas oling.',
    mistakes: [
      { title: 'Belni dumaloqlab engashish', why: 'Cho‘zilish son orqasidan belga o‘tadi.', fix: 'Ko‘krakni oldinga cho‘zing, old tizzani biroz buking.' },
      { title: 'Old oyoqni surib yuborish', why: 'Oyoq kafti siljisa, harakat tos o‘rniga oyoqda bo‘ladi va cho‘zilish kamayadi.', fix: 'Old oyoqni joyida qoldirib, faqat tosni oldinga-orqaga suring.' },
      M_FORCE,
    ],
    benefits: [{ id: 'joints', text: 'Son orqasi va son bukuvchisini bitta harakatda navbatma-navbat cho‘zadi.' }],
    safety: {
      risk: 1,
      why: FLOW_WHY,
      joints: [KNEE_FLOOR],
      check: [MAT_KNEE],
      stop: [S.ham, S.knee],
    },
  },

  'open-book-stretch': {
    setup: ['Yonboshlab yoting: tos va tizzalar taxminan 90° bukilgan, tizzalar ustma-ust.', 'Ikki qo‘lni oldinga to‘g‘ri cho‘zing, kaftlar bir-biriga tegib tursin; bosh ostiga yostiq qo‘yish mumkin.'],
    steps: [
      'Tizzalarni bir-biriga bosib polda qoldiring va ustki qo‘lni keng yoy bo‘ylab tepaga ko‘taring.',
      'Qo‘lga ko‘z bilan ergashib, ko‘krak qismini burang va qo‘lni orqa tomonga «oching».',
      'Qulay chekka nuqtada nafas chiqarib, bir lahza to‘xtang.',
      'Qo‘lni xuddi shu yoy bo‘ylab qaytarib, kaftlarni birlashtiring.',
      '45 soniya bajaring, so‘ng boshqa yonboshga o‘girilib takrorlang.',
    ],
    cues: ['Burilish ko‘krak qismidan — tizzalar ajralmaydi, tos joyida qoladi.', 'Qo‘lni polga majburan tekkizmang: qayergacha qulay bo‘lsa, shu yergacha.', 'Ko‘krak va yelka oldi ochilishini his qiling.'],
    breathing: 'Qo‘lni ochayotganda nafas chiqaring, qaytarayotganda nafas oling.',
    mistakes: [
      { title: 'Tizzalarni ajratib yuborish', why: 'Tos ham buriladi va harakat ko‘krak qismi o‘rniga beldan bo‘ladi.', fix: 'Tizzalarni bir-biriga bosing; kerak bo‘lsa orasiga sochiq qo‘ying.' },
      { title: 'Qo‘lni polga majburlash', why: 'Yelka oldi zo‘riqadi, ko‘krak burilishi esa ko‘paymaydi.', fix: 'Qulay nuqtada to‘xtang, har nafasda biroz chuqurlashtiring.' },
    ],
    benefits: [
      { id: 'posture', text: 'Ko‘krak qismi burilishini tiklaydi va ko‘krakni ochadi — uzoq o‘tirib bukchayishga qarshi.' },
      { id: 'backHealth', text: 'Ko‘krak qismi harakatchan bo‘lsa, burilishlarda bel kamroq zo‘riqadi.' },
    ],
    safety: {
      risk: 1,
      why: 'Yotib, o‘z vazni bilan sekin harakat — xavf juda past.',
      joints: [
        {
          at: 'shoulder',
          how: 'Qo‘lni orqaga zo‘rlab tushirish yelka oldini haddan tashqari cho‘zadi.',
          mod: 'Amplitudani kichraytiring, tirsakni biroz bukib bajaring.',
        },
      ],
      check: [MAT],
      stop: [S.shoulder, S.back],
    },
  },

  'pilates-roll-down': {
    setup: ['Tik turing: oyoqlar tos kengligida, qo‘llar yonda erkin osilgan, tizzalar yumshoq.'],
    steps: [
      'Iyakni ko‘krakka tushiring va umurtqani yuqoridan boshlab birma-bir pastga «o‘rang».',
      'Qo‘llar va bosh erkin osilib tursin — to‘liq pastga tushganda bir lahza to‘xtang.',
      'Pastdan boshlab umurtqalarni birma-bir taxlab, sekin ko‘tariling; bosh eng oxirida ko‘tariladi.',
      '60 soniya davomida 4–6 marta takrorlang.',
    ],
    cues: ['Tizzalar biroz bukilgan — harakat son orqasidan emas, umurtqadan.', 'Og‘irlik oyoq kaftining o‘rtasida: tovonga yoki barmoqlarga ketmaydi.', 'Sekin bajaring — har bir umurtqani his qiling.'],
    breathing: 'Pastga o‘rashda nafas chiqaring, pastda nafas oling, ko‘tarilishda yana chiqaring.',
    mistakes: [
      { title: 'Shoshilish', why: 'Tez bajarilganda umurtqa bir bo‘lak bo‘lib bukiladi va harakat foydasi yo‘qoladi.', fix: 'Har umurtqaga taxminan 1 soniya ajrating.' },
      M_KNEES_LOCKED,
      { title: 'Boshni birinchi ko‘tarish', why: 'Bo‘yin zo‘riqadi, umurtqa birma-bir taxlanmaydi.', fix: 'Boshni eng oxirida, umurtqa to‘g‘rilangach ko‘taring.' },
    ],
    benefits: [SPINE_BEN, { id: 'posture', text: 'Umurtqa holatini his qilishni o‘rgatadi — tik turish va o‘tirishda foydali.' }],
    safety: {
      risk: 1,
      why: 'O‘z vazni, sekin harakat — xavf past. Bel disklarida muammo bo‘lsa, oldinga bukilish ehtiyotkorlik talab qiladi.',
      joints: [BACK_FOLD],
      check: ['Bosh aylanishga moyil bo‘lsangiz, devor yonida bajaring va juda sekin ko‘tariling.'],
      stop: [S.back, S.radiating],
    },
  },

  'pilates-saw': {
    setup: ['Polga o‘tiring: oyoqlar to‘g‘ri va tosdan biroz kengroq, qo‘llar yonga yelka balandligida yozilgan.', 'Ikki o‘tirg‘ich suyagi polga bosilgan; tos tik turmasa, buklangan adyol ustiga o‘tiring.'],
    steps: [
      'Gavdani bir tomonga buring — ikkala o‘tirg‘ich suyagi polda qoladi.',
      'Shu oyoq ustiga engashib, qarama-qarshi qo‘lni kichik barmoq yonidan o‘tkazib cho‘zing — «arralash».',
      'Umurtqani birma-bir to‘g‘rilab, markazga qayting.',
      'Ikkinchi tomonga xuddi shunday bajaring va 60 soniya navbatma-navbat davom eting.',
    ],
    cues: ['Avval buriling, keyin engashing — tartib muhim.', 'Orqadagi qo‘l ham orqaga cho‘zilib turadi.', 'Tos qimirlamaydi: bir dumba ko‘tarilsa, burilish yonga og‘ishga aylanadi.'],
    breathing: 'Burilishda nafas oling, engashib cho‘zilishda uzoq chiqaring, qaytishda yana oling.',
    mistakes: [
      { title: 'Bir dumbani ko‘tarish', why: 'Tos buriladi, gavda burilish o‘rniga yonga og‘adi.', fix: 'Ikki o‘tirg‘ich suyagini polga bosing, amplitudani kichraytiring.' },
      { title: 'Burilmasdan engashish', why: 'Harakat oddiy oldinga engashishga aylanib, qiyshiq mushaklar cho‘zilmaydi.', fix: 'Avval to‘liq buriling, keyin engashing.' },
    ],
    benefits: [{ id: 'backHealth', text: 'Umurtqani burilish va bukilishda birga harakatlantiradi, son orqasini ham cho‘zadi.' }, OBL_BEN],
    safety: {
      risk: 1,
      why: SEAT_WHY,
      joints: [
        {
          at: 'lowerBack',
          how: 'Burilib oldinga bukilish bel disklariga bosimni oshiradi; disk churrasida og‘riq berishi mumkin.',
          mod: 'Faqat burilishni bajaring, engashmang; yoki tizzalarni bukib, kichik amplitudada.',
        },
      ],
      check: [SEAT_CHECK],
      stop: [S.back, S.radiating],
    },
  },

  'pilates-spine-stretch-forward': {
    setup: ['Polga tik o‘tiring: oyoqlar to‘g‘ri va tosdan biroz kengroq, oyoq uchlari tepaga qaragan.', 'Qo‘llarni yelka balandligida oldinga cho‘zing; tos tik turmasa, buklangan adyol ustiga o‘tiring.'],
    steps: [
      'Iyakni tushirib, umurtqani yuqoridan boshlab birma-bir oldinga dumaloqlang.',
      'Qo‘llar oyoq uchlaridan o‘tib oldinga cho‘zilsin — tos tik qoladi.',
      'Pastdan boshlab umurtqalarni birma-bir taxlab, tik o‘tirgan holatga qayting.',
      '60 soniya davomida 5–6 marta takrorlang.',
    ],
    cues: ['Dumaloqlanish umurtqadan — tos oldinga ag‘darilmaydi.', 'Tovonlarni oldinga itaring, oyoqlar faol.', 'Qorin ichkariga tortilgan — gavda «C» harfi shaklida.'],
    breathing: 'Oldinga dumaloqlanishda nafas chiqaring, tik o‘tirib qaytishda nafas oling.',
    mistakes: [
      { title: 'Tosni oldinga ag‘darish', why: 'Harakat oddiy engashishga aylanadi, umurtqa birma-bir ishlamaydi.', fix: 'Tosni tik ushlang, dumaloqlanishni umurtqadan bajaring.' },
      M_SHRUG,
    ],
    benefits: [SPINE_BEN, { id: 'core', text: 'Qorin mushaklari harakatni boshqarib, ichki «korset»ni mashq qildiradi.' }],
    safety: {
      risk: 1,
      why: SEAT_WHY,
      joints: [BACK_FOLD],
      check: [SEAT_CHECK],
      stop: [S.back, S.radiating],
    },
  },

  'pilates-spine-twist': {
    setup: ['Polga tik o‘tiring: oyoqlar to‘g‘ri, birga yoki tos kengligida, oyoq uchlari tepaga qaragan.', 'Qo‘llarni yonga, yelka balandligida yozing; ikki o‘tirg‘ich suyagi polga bosilgan.'],
    steps: [
      'Umurtqani tepaga cho‘zib, gavdani «o‘stiring».',
      'Gavdani bir tomonga, tos qimirlamaydigan nuqtagacha buring.',
      'Markazga qayting va ikkinchi tomonga xuddi shunday buring.',
      '45 soniya navbatma-navbat bajaring.',
    ],
    cues: ['Oyoqlar — langar: bir oyoq oldinga siljisa, tos burilgan.', 'Har burilishdan oldin tepaga cho‘ziling, cho‘kib ketmang.', 'Bosh gavda bilan birga buriladi, oldinda ketmaydi.'],
    breathing: 'Burilishda nafas chiqaring, markazga qaytishda nafas oling.',
    mistakes: [
      { title: 'Tos bilan burilish', why: 'Burilish tos va beldan bo‘lib, ko‘krak qismi ishlamaydi.', fix: 'Oyoqlarni joyida ushlang, amplitudani kichraytiring.' },
      { title: 'Cho‘kib o‘tirish', why: 'Dumaloq orqada umurtqa yaxshi burilmaydi va bel zo‘riqadi.', fix: 'Tik o‘tira olmasangiz, buklangan adyol ustiga o‘tiring.' },
      { title: 'Boshni oldin burish', why: 'Bo‘yin zo‘riqadi, gavda esa kamroq buriladi.', fix: 'Bosh va gavdani birga buring.' },
    ],
    benefits: [{ id: 'posture', text: 'Tik o‘tirib burilish umurtqani cho‘zadi va qaddi-qomatni ushlab turuvchi mushaklarni ishlatadi.' }, OBL_BEN],
    safety: {
      risk: 1,
      why: SEAT_WHY,
      joints: [BACK_TWIST],
      check: [SEAT_CHECK],
      stop: [S.back, S_STRETCH],
    },
  },

  'standing-forward-fold-to-half-lift': {
    setup: ['Tik turing: oyoqlar tos kengligida, tizzalar yumshoq.'],
    steps: [
      'Tosdan oldinga engashing, kaftlarni boldirga, polga yoki bloklarga qo‘ying.',
      'Kaftlarni boldir bo‘ylab yuqoriga surib, ko‘krakni ko‘taring — orqa tekis, umurtqa cho‘zilgan.',
      'Yana pastga engashing, bosh va bo‘yinni bo‘shating.',
      '45 soniya davomida ikki holatni navbatma-navbat almashtiring.',
    ],
    cues: ['Tizzalar biroz bukilgan — harakat tosdan.', 'Yarim ko‘tarilishda yuqoriga qaramang: bo‘yin umurtqa davomida.', 'Ko‘tarilganda yelkalarni quloqdan uzoqlashtiring.'],
    breathing: 'Yarim ko‘tarilishda nafas oling, pastga engashganda nafas chiqaring.',
    mistakes: [
      { title: 'Yarim ko‘tarilishda bel dumaloq', why: 'Tekis orqa o‘rniga bukilgan orqa — mashqning maqsadi yo‘qoladi.', fix: 'Kaftlarni tizzagacha surib, ko‘krakni oldinga cho‘zing.' },
      { title: 'Yuqoriga qarash', why: 'Bo‘yin orqaga bukilib zo‘riqadi.', fix: 'Nigohni polga, biroz oldinga qarating.' },
      M_KNEES_LOCKED,
    ],
    benefits: [
      { id: 'backHealth', text: 'Dumaloq engashish va tekis orqa bilan tosdan bukilish farqini o‘rgatadi — og‘irlik ko‘tarishda foydali.' },
      { id: 'joints', text: 'Son orqasi va bel mushaklarini yumshoq cho‘zadi.' },
    ],
    safety: {
      risk: 1,
      why: 'O‘z vazni, sekin harakat — xavf past. Bosh pastda bo‘lgani uchun tez ko‘tarilganda bosh aylanishi mumkin.',
      joints: [
        {
          at: 'lowerBack',
          how: 'Disk churrasida dumaloq oldinga engashish og‘riqni kuchaytirishi mumkin.',
          mod: 'Kaftlarni bloklar yoki stulga qo‘yib, faqat tekis orqali yarim holatda bajaring.',
        },
      ],
      check: ['Qon bosimi past yoki bosh aylanishga moyil bo‘lsangiz, sekin ko‘tariling.'],
      stop: [S.back, S.radiating],
    },
  },

  'standing-side-bend-flow': {
    setup: ['Tik turing: oyoqlar tos kengligida, qo‘llar boshdan yuqorida, kaftlar birlashtirilgan.'],
    steps: [
      'Gavdani bir tomonga egiling — ikki tovon polda, tos tekis.',
      'Markazga qayting: qovurg‘alar tos ustida.',
      'Ikkinchi tomonga xuddi shunday egiling.',
      '45 soniya davomida navbatma-navbat bajaring.',
    ],
    cues: ['Faqat yonga egiling — ko‘krak oldinga yoki orqaga burilmaydi.', 'Ikki tovon polda: harakat gavdada qoladi.', 'Qo‘llar bilan tepaga va yonga cho‘zilib, tana yoni uzayishini his qiling.'],
    breathing: 'Egilishda nafas chiqaring, markazga qaytishda nafas oling.',
    mistakes: [
      { title: 'Ko‘krakni burish', why: 'Yonga egilish burilishga aylanadi va tana yoni cho‘zilmaydi.', fix: 'Ko‘krakni oldinga qaratib, ikki devor orasida turgandek egiling.' },
      { title: 'Chekkada silkitish', why: 'Chekka nuqtada sakratish bel va qovurg‘alar orasidagi mushaklarni tortib yuborishi mumkin.', fix: 'Nafas bilan sekin, bir maromda egiling.' },
    ],
    benefits: [{ id: 'joints', text: 'Tana yonini — qiyshiq mushaklar va keng orqa mushagini cho‘zadi, umurtqani yonga harakatlantiradi.' }],
    safety: {
      risk: 1,
      why: 'O‘z vazni, sekin harakat — xavf juda past.',
      joints: [
        {
          at: 'lowerBack',
          how: 'Chuqur va keskin yonga egilish bel bo‘g‘imlarini bir tomondan siqadi.',
          mod: 'Amplitudani kichraytiring, qo‘llarni belga qo‘yib bajaring.',
        },
        {
          at: 'shoulder',
          how: 'Qo‘llarni uzoq boshdan yuqorida ushlash og‘riqli yelkani zo‘riqtiradi.',
          mod: 'Bir qo‘lni belga qo‘ying yoki qo‘llarni ko‘krak oldida ushlang.',
        },
      ],
      check: [ARMS_SPACE],
      stop: [S.back, S.shoulder, S_STRETCH],
    },
  },

  'torso-twists': {
    setup: ['Tik turing: oyoqlar taxminan yelka kengligida, tizzalar yumshoq.', 'Qorinni yengil tarang tuting, qo‘llarni ko‘krak oldida birlashtiring, tirsaklar yonga.'],
    steps: [
      'Oyoqlarni siljitmay, qovurg‘a qafasini bir tomonga buring.',
      'Markaz orqali qaytib, ikkinchi tomonga buring.',
      'Qulay amplitudada, bir maromda 45 soniya davom eting.',
    ],
    cues: ['Burilish ko‘krak qismidan — belni burab yubormang.', 'Tos asosan oldinga qaragan, og‘irlik ikki oyoqda teng.', 'Bu harakatchanlik mashqi — silkitib otish emas.'],
    breathing: 'Burilishda nafas chiqaring, markazda nafas oling.',
    mistakes: [
      { title: 'Silkitib otish', why: 'Inersiya gavdani chekkadan oshirib, bel bo‘g‘imlarini zo‘riqtiradi.', fix: 'Nazorat bilan buriling, har tomonda sekinlashing.' },
      { title: 'Tos bilan birga burilish', why: 'Harakat ko‘krak qismidan emas, son va beldan bo‘ladi.', fix: 'Tosni oldinga qaratib ushlang, amplitudani kichraytiring.' },
    ],
    benefits: [{ id: 'joints', text: 'Ko‘krak qismi va gavdani burilishga isitadi — mashg‘ulot oldidan qulay.' }],
    safety: {
      risk: 1,
      why: 'O‘z vazni — xavf juda past; asosiy xato — gavdani silkitib otish.',
      joints: [BACK_TWIST],
      check: [ARMS_SPACE],
      stop: [S.back, S_STRETCH],
    },
  },

  'worlds-greatest-stretch': {
    setup: ['Otjimaniya holatida turing: kaftlar yelka ostida, tana to‘g‘ri chiziqda.'],
    steps: [
      'Bir oyoqni oldinga, shu tomondagi kaftning tashqarisiga qo‘yib, chuqur hamlaga tushing — orqa oyoq to‘g‘ri.',
      'Orqa oyoq tomondagi kaftni yelka ostida qoldirib, tosni polga tomon cho‘ktiring.',
      'Ko‘krakni old oyoq tomonga burib, shu qo‘lni shiftga ko‘taring va unga qarang.',
      'Bir nafas ushlang, qo‘lni polga tushiring va otjimaniya holatiga qayting.',
      'Ikkinchi tomonga bajaring va 60 soniya navbatma-navbat davom eting.',
    ],
    cues: ['Orqa tizza polga tegmaydi, orqa oyoq faol — son oldi cho‘ziladi.', 'Burilish ko‘krak qismidan, tos past va tekis qoladi.', 'Sekin harakatlaning, burilishda nafas chiqaring.'],
    breathing: 'Qo‘lni ko‘tarib burilganda nafas chiqaring, tushirganda nafas oling.',
    mistakes: [
      { title: 'Orqa tizzani tushirish', why: 'Orqa oyoq bo‘shasa, son bukuvchisi cho‘zilmaydi.', fix: 'Orqa oyoqni tarang tuting, tovondan orqaga itaring.' },
      { title: 'Yonga og‘ib burilish', why: 'Tos ochilib ketadi, ko‘krak qismi burilmaydi.', fix: 'Tosni past va tekis tuting, burilishni ko‘krakdan bajaring.' },
      { title: 'Oyoq kaftgacha yetmasligi', why: 'Hamla tor bo‘lib, tos cho‘kmaydi va cho‘zilish kamayadi.', fix: 'Oyoqni qo‘l bilan oldinga torting yoki kaftlar ostiga blok qo‘ying.' },
    ],
    benefits: [
      { id: 'joints', text: 'Son bukuvchisi, son orqasi, chov va ko‘krak qismini bitta harakatda ochadi — eng yaxshi isinish mashqlaridan biri.' },
      { id: 'longevity', text: 'Ko‘p bo‘g‘imni birdaniga harakatlantirib, kundalik harakat erkinligini saqlaydi.' },
    ],
    safety: {
      risk: 1,
      why: 'O‘z vazni, sekin harakat — xavf past. Bir qo‘lga tayanib burilganda bilakka yuk tushadi.',
      joints: [
        {
          at: 'wrist',
          how: 'Bir kaftga tayanib burilganda bilak tana og‘irligining katta qismini ushlaydi.',
          mod: 'Kaft ostiga blok qo‘ying yoki mushtga tayaning.',
        },
        {
          at: 'knee',
          how: 'Old tizza chuqur bukiladi; tizza ichkariga qulasa yoki oldinga ketsa zo‘riqadi.',
          mod: 'Hamlani qisqaroq qiling yoki orqa tizzani yumshoq narsaga qo‘yib bajaring.',
        },
      ],
      check: [MAT],
      stop: [S.wrist, S.knee, S.ham],
    },
  },
};
