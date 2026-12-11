// Data: RepDB (repdb.co). Katalog 20-guruh matnlari: qorin va kor 1/2 (docs/mashqlar-katalogi-tz.md, 3.2 va 8-bo‘limlar).
import type { Mistake } from '../../types';
import { C, S } from '../safetyText';
import type { JointRisk } from '../safety';
import {
  ABS_BEN,
  ABS_POSTURE_BEN,
  BACK_FLEX,
  BACK_LEGS,
  BREATH_CARRY,
  BREATH_CRUNCH,
  BREATH_LEG_LIFT,
  BREATH_RAISE,
  BREATH_STEADY,
  CARRY_PATH,
  CORE_MAT,
  DIZZY,
  DOG_MAT,
  DOG_START,
  DOG_WHY,
  GLUTE_BACK_BEN,
  M_BACK_LIFT,
  M_CORE_RUSH,
  M_HIPS_SAG,
  M_LEG_SWING,
  M_NECK_PULL,
  M_SHRUG,
  NECK_CRUNCH,
  OBL_BEN,
  PLANK_CORE_BEN,
  SHOULDER_DOG,
  TABLE_SHOULDER,
  TABLE_WRIST,
  UNI_BEN,
  UNI_CORE_BEN,
  WRIST_PUSH,
} from './common';
import type { CatText } from './types';

/* ---------- shu guruh uchun umumiy bo‘laklar ---------- */
const BREATH_DOG_KNEE = 'Tizzani tortganda nafas chiqaring, oyoqni qaytarganda nafas oling.';
const CHAIR_SETUP = [
  'Tayanchga kiring: orqa yostiqqa tiralgan, bilaklar yostiqlarda, qo‘llar tutqichlarni ushlagan.',
  'Oyoqlar pastga erkin osilib turadi.',
];
const CHAIR_CHECK = 'Tayanch mahkam, bilak yostiqlari butun.';
const CHAIR_BACK: JointRisk = {
  at: 'lowerBack',
  how: 'Oyoqlar silkitilsa yoki tushishda bel yostiqdan uzilsa, bel egiladi.',
  mod: 'Tizzalarni bukib, kichikroq amplitudada; og‘risa — «o‘lik qo‘ng‘iz».',
};
const ROLL_BACK: JointRisk = {
  at: 'lowerBack',
  how: 'Press tanani ushlay olmasa, bel pastga osiladi — bel umurtqalari orqaga egilib siqiladi.',
  mod: 'Tavsiya etilmaydi: planka yoki «o‘lik qo‘ng‘iz». Shifokor ruxsati bilan — qisqa masofa, dumbani qisib, tosni orqaga «o‘rang».',
};
const ROLL_SHOULDER: JointRisk = {
  at: 'shoulder',
  how: 'Eng uzoq nuqtada qo‘llar bosh ustiga cho‘zilgan holda tana vaznini ushlaydi — yelka oldi zo‘riqadi.',
  mod: 'Masofani qisqartiring, qo‘llar yelka sathidan oldinga ko‘p ketmasin; og‘risa — planka.',
};
const PLANK_BACK: JointRisk = {
  at: 'lowerBack',
  how: 'Tos pastga tushib bel egilsa, bel bo‘g‘imchalari siqiladi.',
  mod: 'Tizzalarda planka holatida bajaring yoki oyoqni pastroq ko‘taring.',
};
const M_DOG_HIPS: Mistake = { title: 'Tosni tushirib yuborish', why: 'Mashq «alpinist»ga aylanib, qorin ishi kamayadi.', fix: 'Tosni baland ushlang, harakatni sekinlating.' };

export const TEXT: Record<string, CatText> = {
  'barbell-ab-rollout': {
    setup: [
      'Shtangaga ikki tomondan bir xil, katta diametrli disk taqing va polga qo‘ying.',
      'Shtanga orqasida tiz cho‘king, uni yelka kengligida ushlang — qo‘llar to‘g‘ri, yelkalar shtanga ustida.',
    ],
    steps: [
      'Qorin va dumbani qattiq qotiring, tosni biroz orqaga «o‘rang».',
      'Shtangani oldinga — bel tekis qola oladigan masofagacha dumalating.',
      'Qorin va keng mushak kuchi bilan shtangani boshlang‘ich holatga qaytaring.',
    ],
    cues: ['Tos osila boshlasa — shu joyda to‘xtang: bu sizning chegarangiz.', 'Masofani asta-sekin uzaytiring; boshida devorga qarab dumalating.', 'Qo‘llar to‘g‘ri — tirsakni bukmang.'],
    breathing: 'Oldinga dumalatayotganda nafas oling, qaytarayotganda nafas chiqaring.',
    mistakes: [
      { title: 'Belning pastga osilishi', why: 'Press ushlay olmay qoladi — yuk bel umurtqalariga tushadi.', fix: 'Masofani qisqartiring, dumbani qisib tosni orqaga «o‘rang».' },
      { title: 'Tosdan qaytish', why: 'Qaytishni tos bukilib boshlasa, ishni son bukuvchilari bajaradi.', fix: 'Qaytishni qorindan boshlang — tos va yelka birga harakatlanadi.' },
    ],
    benefits: [ABS_BEN, { id: 'backHealth', text: 'Belning orqaga egilishiga qarshi ishlaydi — bel barqarorligini oshiradi.' }],
    safety: {
      risk: 2,
      why: 'Uzun richag: kuch yetmay qolganda bel pastga osilib, keskin orqaga egiladi; yelka bosh ustida yuklanadi.',
      joints: [ROLL_BACK, ROLL_SHOULDER],
      check: ['Tizza ostida yumshoq gilam yoki yostiq.', 'Disklar qisqich bilan mahkam, oldinda 2 m bo‘sh joy.'],
      bail: 'Qaytib kela olmasangiz — tizzalarni bukib, tosni pastga tushiring va qorin bilan polga yoting.',
      failure: 'form',
      stop: [S.back, S.shoulder],
    },
  },

  'dumbbell-side-bend': {
    setup: ['Tik turing, bir qo‘lda gantel yon tomonda, ikkinchi qo‘l belda yoki bosh ortida.', 'Oyoqlar tos kengligida, tizzalar yengil bukik.'],
    steps: [
      'Gantelni son bo‘ylab sirg‘antirib, gantel tomonga yonga egiling.',
      'Qarama-qarshi tomondagi qiyshiq mushaklar bilan tanani tik holatga qaytaring.',
      'Bir tomonni tugatib, gantelni ikkinchi qo‘lga oling.',
    ],
    cues: ['Faqat yonga — oldinga yoki orqaga og‘ilmang.', 'Gantel songa yaqin.', 'Ikki qo‘lda gantel bo‘lsa, ular bir-birini muvozanatlaydi — bitta gantel samaraliroq.'],
    breathing: 'Egilayotganda nafas oling, tik turayotganda nafas chiqaring.',
    mistakes: [
      { title: 'Oldinga yoki orqaga og‘ilish', why: 'Harakat qiyshiq mushaklardan belga o‘tadi.', fix: 'Yelka va tos bir tekislikda — devor bo‘ylab egilgandek.' },
      M_CORE_RUSH,
    ],
    benefits: [OBL_BEN, UNI_CORE_BEN],
    safety: {
      risk: 1,
      why: 'Yengil gantel bilan — xavf past. Asosiy xato — og‘ir vazn bilan tez va oldinga egilish.',
      joints: [
        {
          at: 'lowerBack',
          how: 'Og‘ir vaznda keskin egilish bel mushaklari va disklarini zo‘riqtiradi.',
          mod: 'Yengil vazn, sekin harakat; og‘risa — bir qo‘lda yuk ko‘tarib yurish yoki yon planka.',
        },
      ],
      check: ['Ko‘zgu oldida bajaring — oldinga og‘ilmayotganingizni ko‘rasiz.'],
      stop: [S.back],
    },
  },

  'kettlebell-russian-twist': {
    setup: [
      'Polga o‘tiring, tizzalar bukilgan; girya ikki qo‘lda ko‘krak oldida.',
      'Gavdani biroz orqaga og‘diring, bel tekis — oyoqlar polda yoki qiyinroq variantda poldan ko‘tarilgan.',
    ],
    steps: [
      'Butun gavdani bir tomonga burib, giryani son yoniga olib boring.',
      'Nazorat bilan o‘rtadan o‘tib, ikkinchi tomonga buring.',
      'Navbat bilan belgilangan marta takrorlang.',
    ],
    cues: ['Faqat qo‘llar emas — ko‘krak bilan birga buriling.', 'Umurtqa tik, bukchaymang.', 'Oyoqlar qimirlamaydi.'],
    breathing: 'Burilganda nafas chiqaring, o‘rtaga qaytganda nafas oling.',
    mistakes: [
      { title: 'Faqat qo‘llarni burish', why: 'Gavda qimirlamaydi — qiyshiq mushaklar kam ishlaydi.', fix: 'Ko‘krak va yelkalarni girya bilan birga buring.' },
      { title: 'Bukchayib o‘tirish', why: 'Bukilgan belda burilish disklarga ortiqcha yuk beradi.', fix: 'Ko‘krakni ko‘taring, kerak bo‘lsa oyoqlarni polga qo‘ying.' },
    ],
    benefits: [OBL_BEN, ABS_POSTURE_BEN],
    safety: {
      risk: 1,
      why: 'Yengil girya bilan xavf past, lekin bukilgan bel bilan burilish disklarni yuklaydi.',
      joints: [
        {
          at: 'lowerBack',
          how: 'O‘tirgan holda bukilgan belni yuk bilan burish bel disklariga bosim beradi.',
          mod: 'Tavsiya etilmaydi: Pallof press yoki yon planka. Shifokor ruxsati bilan — yuksiz, oyoqlar polda, kichik amplituda.',
        },
      ],
      check: [CORE_MAT],
      stop: [S.back, S.radiating],
    },
  },

  'suitcase-carry': {
    setup: [
      'Giryani bir oyoq yoniga qo‘ying, oyoqlar tos kengligida.',
      'Tosdan engashib, bel tekis holda dastani bir qo‘lda oling va tik turing — girya yon tomonda osilib tursin.',
    ],
    steps: [
      'Shu yelkani pastga va orqaga torting, qorinni yondan turtilishga tayyordek qotiring.',
      'Gavdani tik va to‘g‘ri tutib, oddiy teng qadamlar bilan yuring.',
      'Belgilangan masofa yoki vaqtdan so‘ng giryani nazorat bilan qo‘ying va qo‘lni almashtiring.',
    ],
    cues: ['Yukdan uzoqqa og‘ilmang — gavda tik.', 'Bo‘sh qo‘l yon tomonda bo‘shashgan — muvozanat uchun chiqarmang.', 'Ikki tomonga bir xil masofa.'],
    breathing: BREATH_CARRY,
    mistakes: [
      { title: 'Yuk tomonga og‘ilish', why: 'Qiyshiq mushaklar ishlamay, bel yonga bukiladi.', fix: 'Yengilroq yuk oling, qarama-qarshi tomonni qotiring.' },
      { title: 'Bo‘sh qo‘lni yonga chiqarish', why: 'Qo‘l muvozanatni ushlab, tananing ishini kamaytiradi.', fix: 'Bo‘sh qo‘l bo‘shashgan holda yon tomonda.' },
    ],
    benefits: [UNI_CORE_BEN, { id: 'grip', text: 'Bir qo‘lda uzoq ushlash panja kuchini oshiradi.' }],
    safety: {
      risk: 1,
      why: 'Yuk past osilib turadi — xavf past; asosiy xato — yukni poldan bukilgan bel bilan olish.',
      joints: [
        {
          at: 'lowerBack',
          how: 'Yukni bukilgan bel bilan olish yoki yonga og‘ilib yurish bel mushaklarini zo‘riqtiradi.',
          mod: 'Yengilroq yuk, qisqa masofa; yukni tosdan engashib oling va xuddi shunday qo‘ying.',
        },
      ],
      check: [CARRY_PATH],
      bail: 'Ushlay olmasangiz giryani oyoqdan uzoqroqqa, yon tomonga qo‘yib yuboring.',
      stop: [S.back],
    },
  },

  'low-to-high-cable-woodchopper': {
    setup: [
      'Blokni eng pastga o‘rnating, dasta taqing; blokka yonboshlab turing, oyoqlar yelka kengligida.',
      'Dastani ikki qo‘lda ushlang: qo‘llar pastda, blokka yaqin son yonida, tizzalar yengil bukik.',
    ],
    steps: [
      'Dastani tana bo‘ylab diagonal — qarama-qarshi yelkadan yuqoriga torting, gavdani burib.',
      'Blokka yaqin oyoq uchida burilib, tizza va tosni ham burilishga qo‘shing.',
      'Dastani shu diagonal bo‘ylab nazorat bilan pastga qaytaring.',
      'Bir tomonni tugatib, teskari turib takrorlang.',
    ],
    cues: ['Qo‘llar deyarli to‘g‘ri — harakat gavda va tosdan.', 'Nigoh qo‘llar ketidan.', 'Qaytishda tros gavdani tortib ketmasin.'],
    breathing: 'Yuqoriga tortayotganda nafas chiqaring, qaytarayotganda nafas oling.',
    mistakes: [
      { title: 'Faqat qo‘llar bilan tortish', why: 'Gavda burilmasa, qiyshiq mushaklar kam ishlaydi, yelka charchaydi.', fix: 'Ko‘krak va tosni burib, qo‘llarni to‘g‘ri tuting.' },
      { title: 'Oyoqni burmaslik', why: 'Tos qotib qolsa, burilish tizza va beldan bo‘ladi.', fix: 'Blokka yaqin oyoq uchida aylaning.' },
      M_CORE_RUSH,
    ],
    benefits: [OBL_BEN, { id: 'balance', text: 'Kuchni oyoqdan gavda orqali qo‘llarga uzatishni o‘rgatadi — sport harakatlari uchun foydali.' }],
    safety: {
      risk: 1,
      why: 'Blokda, yengil vazn bilan — xavf past; asosiy xato — burilishni beldan bajarish.',
      joints: [
        {
          at: 'lowerBack',
          how: 'Oyoq qotgan holda keskin burilish bel umurtqalarini buraydi.',
          mod: 'Oyoqni burib, harakatni tosdan boshlang; og‘risa — Pallof press.',
        },
      ],
      check: [C.stack],
      stop: [S.back],
    },
  },

  'weighted-wall-crunch': {
    setup: [
      'Chalqancha yoting, oyoqlarni tik ko‘taring yoki tovonlarni devorga tirang — tos qimirlamasin.',
      'Diskni ikki qo‘lda ko‘krakka bosib ushlang.',
    ],
    steps: ['Kuraklarni poldan uzib, qovurg‘alarni tosga tomon buking.', 'Tepada qorinni qising.', 'Nazorat bilan tushing.'],
    cues: ['Bo‘yin bo‘shashgan — iyakni ko‘krakka bosmang.', 'Bel polga bosilgan.', 'Disk ko‘krakda qoladi, yuzga ko‘tarilmaydi.'],
    breathing: BREATH_CRUNCH,
    mistakes: [
      { title: 'Bo‘yin bilan tortish', why: 'Bo‘yin zo‘riqadi, qorin kam ishlaydi.', fix: 'Iyak va ko‘krak orasida musht sig‘adigan masofa qoldiring.' },
      M_CORE_RUSH,
    ],
    benefits: [ABS_BEN, ABS_POSTURE_BEN],
    safety: {
      risk: 1,
      why: 'Yengil disk bilan — xavf past. Asosiy xato — bo‘yinni oldinga tortish.',
      joints: [BACK_FLEX, NECK_CRUNCH],
      check: [CORE_MAT, 'Diskni ko‘krakda mahkam ushlang — yuzga tushmasin.'],
      stop: [S.neck, S.back],
    },
  },

  'bench-leg-pull-in': {
    setup: [
      'Skameykaga o‘tiring, qo‘llar bilan uning chetini tos yonida ushlang va gavdani biroz orqaga og‘diring.',
      'Oyoqlarni oldinga cho‘zing — oyoqlar poldan yuqorida.',
    ],
    steps: [
      'Tizzalarni ko‘krakka torting, gavdani ularga tomon biroz oldinga olib keling.',
      'Tepada qorinni qising.',
      'Oyoqlarni nazorat bilan yozing — polga tegizmang.',
    ],
    cues: ['Ko‘krak ko‘tarilgan, bel to‘g‘ri.', 'Oyoqlarni tashlab yubormang — sekin yozing.'],
    breathing: 'Tizzalarni tortganda nafas chiqaring, yozganda nafas oling.',
    mistakes: [
      M_LEG_SWING,
      { title: 'Yelkalarni bukchaytirish', why: 'Ko‘krak cho‘kib, harakat qorindan qo‘llarga o‘tadi.', fix: 'Ko‘krakni ko‘taring, yelkalar pastda.' },
    ],
    benefits: [ABS_BEN, ABS_POSTURE_BEN],
    safety: {
      risk: 1,
      why: 'Skameykada o‘tirib — xavf past; oyoqlar uzoq cho‘zilganda bel egilishi mumkin.',
      joints: [
        {
          at: 'lowerBack',
          how: 'Oyoqlar uzoq cho‘zilganda bel orqaga egilib zo‘riqadi.',
          mod: 'Oyoqlarni kamroq yozing, tizzalar bukik qolsin.',
        },
      ],
      check: ['Skameyka mahkam, chayqalmaydi.'],
      stop: [S.back],
    },
  },

  'captains-chair-knee-raise': {
    setup: CHAIR_SETUP,
    steps: [
      'Qorinni qotirib, tizzalarni ko‘krakka tomon ko‘taring.',
      'Tepada tosni biroz oldinga «o‘rab», bir lahza ushlang.',
      'Oyoqlarni sekin pastga tushiring.',
    ],
    cues: ['Orqa yostiqdan uzilmaydi.', 'Tebranish to‘xtagach keyingi takrorni boshlang.', 'Yelkalar quloqdan uzoq.'],
    breathing: BREATH_RAISE,
    mistakes: [
      M_LEG_SWING,
      { title: 'Faqat sondan ko‘tarish', why: 'Tos bukilmasa, ishni son bukuvchilari bajaradi, qorin kam ishlaydi.', fix: 'Tepada tosni ko‘krakka tomon «o‘rang».' },
    ],
    benefits: [ABS_BEN, { id: 'backHealth', text: 'Orqa tayanchda — turnikda osilishdan ko‘ra belga yengilroq.' }],
    safety: {
      risk: 1,
      why: 'Orqa va bilak tayanchda — turnikda osilishdan xavfsizroq. Asosiy xato — oyoqlarni silkitish.',
      joints: [CHAIR_BACK],
      check: [CHAIR_CHECK],
      stop: [S.back, S.shoulder],
    },
  },

  'captains-chair-leg-raise': {
    setup: CHAIR_SETUP,
    steps: [
      'Qorinni qotirib, oyoqlarni to‘g‘ri holda polga parallel yoki biroz yuqoriroq ko‘taring.',
      'Tepada bir lahza ushlang.',
      'Oyoqlarni sekin pastga tushiring.',
    ],
    cues: ['Oyoqlar imkon qadar to‘g‘ri.', 'Qiyin bo‘lsa tizzalarni biroz buking.', 'Orqa yostiqdan uzilmaydi.'],
    breathing: BREATH_RAISE,
    mistakes: [
      M_LEG_SWING,
      { title: 'Belni yostiqdan uzish', why: 'Bel egilib, yuk bel umurtqalariga tushadi.', fix: 'Orqani yostiqqa bosib, qorinni qotiring.' },
    ],
    benefits: [ABS_BEN, ABS_POSTURE_BEN],
    safety: {
      risk: 1,
      why: 'To‘g‘ri oyoq — uzun richag, tizza ko‘tarishdan qiyinroq. Asosiy xatolar — silkitish va belni egish.',
      joints: [CHAIR_BACK],
      check: [CHAIR_CHECK],
      stop: [S.back, S.shoulder],
    },
  },

  cocoons: {
    setup: ['Chalqancha yoting: qo‘llar bosh ortiga cho‘zilgan, oyoqlar to‘g‘ri va poldan biroz ko‘tarilgan.'],
    steps: [
      'Bir vaqtda tizzalarni ko‘krakka torting va qo‘llarni oldinga olib kelib, qisqaring.',
      'Tepada qo‘llar bilan boldirlarga tegishga harakat qiling.',
      'Qo‘l va oyoqlarni nazorat bilan yana cho‘zilgan holatga qaytaring — polga tegizmang.',
    ],
    cues: ['Takrorlar orasida qo‘l va oyoqlar polga tegmaydi.', 'Bel polga bosilgan.'],
    breathing: 'Yig‘ilayotganda nafasni keskin chiqaring, cho‘zilayotganda nafas oling.',
    mistakes: [M_BACK_LIFT, M_CORE_RUSH],
    benefits: [ABS_BEN, { id: 'balance', text: 'Qo‘l va oyoqni birga boshqarish harakat muvofiqligini yaxshilaydi.' }],
    safety: {
      risk: 1,
      why: 'O‘z vazni bilan, yerda — xavf past; cho‘zilgan holatda bel poldan uzilishi mumkin.',
      joints: [BACK_LEGS],
      check: [CORE_MAT],
      stop: [S.back],
    },
  },

  'cross-body-crunch': {
    setup: ['Chalqancha yoting, tizzalar bukilgan, oyoqlar polda; barmoq uchlari quloq orqasida.'],
    steps: [
      'Qisqarib, gavdani burib, o‘ng tirsakni chap tizzaga yaqinlashtiring — tizza ham tortiladi.',
      'Nazorat bilan boshlang‘ich holatga qayting.',
      'Keyingi takrorda chap tirsak va o‘ng tizza — navbat bilan davom eting.',
    ],
    cues: ['Burilish qovurg‘alardan — tirsak faqat yelkaga ergashadi.', 'Bel polda qoladi.'],
    breathing: BREATH_CRUNCH,
    mistakes: [
      M_NECK_PULL,
      { title: 'Faqat tirsakni olib kelish', why: 'Yelka burilmasa, qiyshiq mushaklar ishlamaydi.', fix: 'Yelkani tizzaga tomon buring.' },
    ],
    benefits: [OBL_BEN, ABS_POSTURE_BEN],
    safety: {
      risk: 1,
      why: 'O‘z vazni bilan — xavf past. Asosiy xato — boshni qo‘llar bilan tortish.',
      joints: [NECK_CRUNCH, BACK_FLEX],
      check: [CORE_MAT],
      stop: [S.neck, S.back],
    },
  },

  'decline-crunch': {
    setup: [
      'Oyoqlarni qiya skameyka tepasidagi valiklar ostiga mahkamlang va chalqancha yoting.',
      'Qo‘llar ko‘krakda chalishtirilgan yoki barmoq uchlari chakkada.',
    ],
    steps: ['Umurtqani bukib, gavdani tizzalarga tomon ko‘taring.', 'Tepada qorinni qising.', 'Nazorat bilan skameykaga tushing.'],
    cues: ['Umurtqa bo‘g‘imma-bo‘g‘im «o‘raladi» — bo‘yin bilan tortmang.', 'Pastga tashlanib tushmang.', 'Qiyalik qancha katta — shuncha qiyin.'],
    breathing: BREATH_CRUNCH,
    mistakes: [
      M_NECK_PULL,
      { title: 'Pastga tashlanib tushish', why: 'Qorin yukni ushlamaydi, bel skameykaga uriladi.', fix: 'Tushishni 2–3 soniyada bajaring.' },
    ],
    benefits: [ABS_BEN, ABS_POSTURE_BEN],
    safety: {
      risk: 1,
      why: 'Bosh pastda, qiya skameykada — xavf past; tez tushish va bo‘yin bilan tortish asosiy xatolar.',
      joints: [BACK_FLEX, NECK_CRUNCH],
      check: ['Oyoqlar valiklar ostida mahkam.'],
      stop: [S.neck, DIZZY],
    },
  },

  'downward-dog-knee-tuck': {
    setup: [DOG_START],
    steps: [
      'Polni itarib, qorinni qotiring — bel uzun.',
      'Bir tizzani ko‘krak ostiga torting — ustki orqa biroz dumaloqlanadi.',
      'Oyoqni nazorat bilan joyiga qaytaring va ikkinchi oyoq bilan takrorlang.',
    ],
    cues: ['Tos baland — tushsa, mashq «alpinist»ga aylanadi.', 'Tizzani qorin bilan torting, sakramang.', 'Yelkalar quloqdan uzoq.'],
    breathing: BREATH_DOG_KNEE,
    mistakes: [M_DOG_HIPS, M_SHRUG],
    benefits: [ABS_BEN, { id: 'joints', text: 'Yelka, son orqasi va boldirni cho‘zib, harakatchanlikni oshiradi.' }],
    safety: {
      risk: 1,
      why: DOG_WHY,
      joints: [WRIST_PUSH, SHOULDER_DOG],
      check: [DOG_MAT],
      stop: [S.wrist, S.shoulder],
    },
  },

  'downward-dog-to-knee-drive': {
    setup: [DOG_START, 'Bir oyoqni orqaga-yuqoriga ko‘taring — «uch oyoqli it».'],
    steps: [
      'Ikkala kaftni polga bosib, og‘irlikni biroz oldinga o‘tkazing.',
      'Ustki orqani dumaloqlab, ko‘tarilgan tizzani tirsak yoki burunga tomon olib keling.',
      'Oyoqni nazorat bilan yana orqaga-yuqoriga yozing.',
      'Bir tomonni tugatib, oyoqni almashtiring.',
    ],
    cues: ['Tizza kelganda ustki orqa dumaloqlansin.', 'Yelkalar kaftlar ustida — oldinga o‘tib ketmang.', 'Oyoqni tos tekis qoladigan balandlikkacha ko‘taring.'],
    breathing: BREATH_DOG_KNEE,
    mistakes: [
      { title: 'Yelkalarni kaftlardan oldinga chiqarish', why: 'Yelka va bilakka ortiqcha yuk tushadi.', fix: 'Yelkalarni kaftlar ustida ushlang.' },
      { title: 'Oyoqni juda baland ko‘tarish', why: 'Tos buralib, bel egiladi.', fix: 'Tos tekis qoladigan balandlikkacha ko‘taring.' },
    ],
    benefits: [ABS_BEN, UNI_BEN],
    safety: {
      risk: 1,
      why: DOG_WHY,
      joints: [WRIST_PUSH, SHOULDER_DOG],
      check: [DOG_MAT],
      stop: [S.wrist, S.shoulder],
    },
  },

  'dragon-flag': {
    setup: ['Skameykaga chalqancha yoting va uni bosh ortidan ikki qo‘lda mahkam ushlang.'],
    steps: [
      'Tanani ko‘tarib, faqat ustki orqa skameykada qoladigan qilib tik chiziqqa chiqing.',
      'Yelkadan oyoq uchigacha qattiq, to‘g‘ri chiziq saqlang.',
      'Tanani shu chiziqda, deyarli gorizontal holatgacha juda sekin tushiring.',
      'Yana tepaga ko‘tariling va takrorlang.',
    ],
    cues: ['Harakat faqat yelkadan — tos bukilmaydi.', 'Tushish — mashqning asosi: imkon qadar sekin.', 'Avval tizzalar bukik yoki bir oyoqli variantdan boshlang.'],
    breathing: 'Tushishdan oldin nafas olib qorinni qotiring, tepaga qaytgach nafas chiqaring.',
    mistakes: [
      { title: 'Tosni bukish', why: 'Chiziq buzilib, mashq oyoq ko‘tarishga aylanadi.', fix: 'Dumbani qisib, tanani to‘g‘ri ushlang; qiyin bo‘lsa tizzalarni buking.' },
      { title: 'Belni egib tushish', why: 'Bel orqaga egilib, umurtqalar siqiladi.', fix: 'Faqat bel tekis qoladigan chuqurlikkacha tushing.' },
    ],
    benefits: [ABS_BEN, { id: 'posture', text: 'Butun tanani bir chiziqda ushlash kuchini oshiradi.' }],
    safety: {
      risk: 3,
      why: 'Murakkab mashq: tana faqat ustki orqada turadi — kuch yetmasa bel keskin egiladi yoki tana skameykaga tushadi.',
      joints: [
        {
          at: 'lowerBack',
          how: 'Tana tushayotganda bel egilsa, bel umurtqalariga katta yuk tushadi.',
          mod: 'Tavsiya etilmaydi: «o‘lik qo‘ng‘iz» yoki planka. Shifokor ruxsati bilan — tizzalar bukik, qisqa amplituda.',
        },
        {
          at: 'neck',
          how: 'Og‘irlik ustki orqa va bo‘yinga tushadi; bosh skameykaga bosilsa bo‘yin bukiladi.',
          mod: 'Og‘irlik kuraklarda bo‘lsin, bosh neytral; bo‘yin og‘risa — bajarmang.',
        },
      ],
      check: ['Skameyka mahkam, chayqalmaydi.', 'Avval tizzalar bukik variantda 3 set × 5 marta toza bajaring.'],
      bail: 'Ushlay olmasangiz tizzalarni bukib ko‘krakka torting va tosni skameykaga sekin tushiring.',
      failure: 'form',
      stop: [S.back, S.neck],
    },
  },

  'flutter-kicks': {
    setup: ['Chalqancha yoting, oyoqlar to‘g‘ri; kaftlarni dumba ostiga yoki yon tomonga qo‘ying.'],
    steps: [
      'Qorinni qotirib, ikkala oyoqni poldan bir necha santimetr ko‘taring.',
      'Oyoqlarni navbat bilan kichik amplitudada yuqoriga-pastga silkiting.',
      'Belgilangan vaqt davomida davom eting.',
    ],
    cues: ['Bel butun set davomida polga bosilgan.', 'Harakat kichik va bir maromda.', 'Bel egilsa — oyoqlarni balandroq ko‘taring.'],
    breathing: BREATH_STEADY,
    mistakes: [
      M_BACK_LIFT,
      { title: 'Katta va tez silkitish', why: 'Inersiya ishlaydi, bel poldan uziladi.', fix: 'Kichik, bir tekis harakat.' },
    ],
    benefits: [ABS_BEN, ABS_POSTURE_BEN],
    safety: {
      risk: 1,
      why: 'O‘z vazni bilan — xavf past; oyoqlar past bo‘lsa bel egiladi.',
      joints: [BACK_LEGS],
      check: [CORE_MAT],
      stop: [S.back],
    },
  },

  'heel-touches': {
    setup: [
      'Chalqancha yoting, tizzalar bukilgan, oyoqlar polda tos kengligida.',
      'Bosh va yelkalarni poldan biroz ko‘tarib, qo‘llarni yon tomonda pastga cho‘zing.',
    ],
    steps: [
      'Gavdani bir tomonga egib, shu qo‘l bilan tovonga cho‘ziling.',
      'O‘rtaga qayting va ikkinchi tovonga cho‘ziling.',
      'Bir maromda navbat bilan davom eting.',
    ],
    cues: ['Bo‘yin uzun, iyak ko‘krakdan uzoq.', 'Kuraklar poldan biroz ko‘tarilgan — undan ortiq emas.', 'Oyoqlar va bel polda.'],
    breathing: BREATH_STEADY,
    mistakes: [
      { title: 'Boshni oldinga cho‘zish', why: 'Bo‘yin zo‘riqadi, qorin kam ishlaydi.', fix: 'Harakatni qovurg‘alardan boshlang, bo‘yin uzun.' },
      M_CORE_RUSH,
    ],
    benefits: [OBL_BEN, ABS_POSTURE_BEN],
    safety: {
      risk: 1,
      why: 'O‘z vazni bilan, kichik amplituda — xavf juda past.',
      joints: [
        {
          at: 'neck',
          how: 'Bosh uzoq vaqt poldan ko‘tarilgan holda turadi — bo‘yin charchab zo‘riqadi.',
          mod: 'Setlar orasida boshni polga qo‘ying; og‘risa — bir qo‘lni bosh ostiga qo‘ying.',
        },
      ],
      check: [CORE_MAT],
      stop: [S.neck],
    },
  },

  'jackknife-sit-up': {
    setup: ['Chalqancha yoting, qo‘llar bosh ortiga cho‘zilgan, oyoqlar to‘g‘ri.'],
    steps: [
      'Bir vaqtda gavda va to‘g‘ri oyoqlarni poldan ko‘taring.',
      'Qo‘llarni oyoq uchlariga cho‘zing — ular tos ustida uchrashadi.',
      'Gavda va oyoqlarni nazorat bilan polga tushiring.',
    ],
    cues: ['Qo‘l va oyoq bir tezlikda — oyoqni otib yubormang.', 'Qaytishda bel egilsa — sekinlashing va polga to‘liq tushmang.'],
    breathing: 'Ko‘tarilayotganda nafas chiqaring, tushayotganda nafas oling.',
    mistakes: [
      { title: 'Oyoqlarni otib yuborish', why: 'Inersiya ishlaydi, son bukuvchilari asosiy ishni oladi.', fix: 'Qo‘l va oyoqlarni bir tezlikda ko‘taring.' },
      M_BACK_LIFT,
    ],
    benefits: [ABS_BEN, ABS_POSTURE_BEN],
    safety: {
      risk: 1,
      why: 'O‘z vazni bilan, lekin uzun richag — tushishda bel egilishi asosiy xavf.',
      joints: [BACK_LEGS],
      check: [CORE_MAT],
      stop: [S.back],
    },
  },

  'lying-leg-raise': {
    setup: ['Chalqancha yoting, oyoqlar to‘g‘ri; kaftlar dumba ostida yoki bosh ortidagi mahkam narsani ushlagan.'],
    steps: [
      'Qorinni qotirib, oyoqlarni birga, tik holatgacha (yoki imkon qadar) ko‘taring.',
      'Tepada bir lahza to‘xtang.',
      'Oyoqlarni polga tegizmay, sekin tushiring.',
    ],
    cues: ['Bel butun takror davomida polga bosilgan.', 'Son orqasi tortsa — tizzalarni biroz buking.', 'Tushishni ko‘tarishdan sekinroq bajaring.'],
    breathing: BREATH_RAISE,
    mistakes: [M_BACK_LIFT, M_LEG_SWING],
    benefits: [ABS_BEN, ABS_POSTURE_BEN],
    safety: {
      risk: 1,
      why: 'O‘z vazni bilan — xavf past; oyoqlar pastga tushganda bel poldan uzilishi asosiy xato.',
      joints: [BACK_LEGS],
      check: [CORE_MAT],
      stop: [S.back],
    },
  },

  'pilates-leg-pull-back': {
    setup: [
      'Polga o‘tiring, oyoqlar to‘g‘ri; kaftlarni tos ortiga, barmoqlar oldinga qaragan holda qo‘ying.',
      'Kaft va tovonlarga bosib, tosni teskari planka holatiga ko‘taring.',
    ],
    steps: [
      'Tosni baland va tekis ushlab, bir to‘g‘ri oyoqni tos qimirlamaydigan balandlikkacha ko‘taring.',
      'Oyoqni nazorat bilan tushiring va ikkinchisini ko‘taring.',
      'Setni tugatib, tosni polga tushiring.',
    ],
    cues: ['Tos tusha boshlasa — oyoqni pastroq ko‘taring.', 'Ko‘krak ochiq, yelkalar quloqdan uzoq.', 'Son orqasi tortsa — tizzalarni biroz buking.'],
    breathing: BREATH_LEG_LIFT,
    mistakes: [
      { title: 'Tosni tushirish', why: 'Dumba ishdan chiqib, yelka va bilak yuklanadi.', fix: 'Dumbani qisib, tosni baland ushlang.' },
      M_SHRUG,
    ],
    benefits: [GLUTE_BACK_BEN, { id: 'posture', text: 'Yelkalarni orqaga ochib, ko‘krakni to‘g‘rilashga yordam beradi.' }],
    safety: {
      risk: 1,
      why: 'O‘z vazni bilan — xavf past; qo‘llar orqada bo‘lgani uchun bilak va yelka yuklanadi.',
      joints: [TABLE_WRIST, TABLE_SHOULDER],
      check: [DOG_MAT],
      stop: [S.wrist, S.shoulder],
    },
  },

  'pilates-leg-pull-front': {
    setup: ['Baland planka holatiga keling: kaftlar yelka ostida, tana boshdan tovongacha bir chiziqda.'],
    steps: [
      'Qorinni qotirib, dumbani qising — tos burilmasin.',
      'Bir to‘g‘ri oyoqni tos sathidan biroz yuqoriga ko‘taring.',
      'Oyoqni nazorat bilan tushiring va ikkinchisini ko‘taring.',
      'Navbat bilan belgilangan marta takrorlang.',
    ],
    cues: ['Oyoqni beldan emas, dumbadan ko‘taring.', 'Og‘irlik ikki kaftda teng.', 'Tos qiyshaysa — oyoqni pastroq ko‘taring.'],
    breathing: BREATH_LEG_LIFT,
    mistakes: [
      M_HIPS_SAG,
      { title: 'Tosni burish', why: 'Tana burilib, bel zo‘riqadi va qorin burilishga qarshi ishlamaydi.', fix: 'Ikkala tos suyagi polga qaragan holda ushlang.' },
    ],
    benefits: [PLANK_CORE_BEN, GLUTE_BACK_BEN],
    safety: {
      risk: 1,
      why: 'O‘z vazni bilan — xavf past; bilak va yelka tayanchda, bel osilmasin.',
      joints: [WRIST_PUSH, PLANK_BACK],
      check: [DOG_MAT],
      stop: [S.wrist, S.back],
    },
  },
};
