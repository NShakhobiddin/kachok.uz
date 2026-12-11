// Data: RepDB (repdb.co). Katalog 17-guruh matnlari: son va dumba 3/4 (docs/mashqlar-katalogi-tz.md, 3.2 va 8-bo‘limlar).
import type { Mistake } from '../../types';
import { BREATH_BRACE, BREATH_PRESS, BREATH_PULL } from '../exerciseText';
import { C, S } from '../safetyText';
import type { JointRisk } from '../safety';
import {
  ABD_BEN,
  ADD_BEN,
  BOSU_BAIL,
  BOSU_CHECK,
  BOSU_WHY,
  BREATH_STEP,
  GLUTE_BACK_BEN,
  GLUTE_POSTURE,
  HAM_BEN,
  HAM_CURL_BACK,
  HIP_ABD,
  HIP_ADD,
  HIP_SQUAT,
  KNEE_KNEEL,
  KNEE_LUNGE,
  KNEE_PAD,
  KNEE_PISTOL,
  KNEE_SQUAT,
  LEG_JOINTS,
  LEG_MET,
  LUNGE_SPACE,
  M_ABD_LEAN,
  M_ABD_TOE,
  M_CURL_HIPS,
  M_CURL_JERK,
  M_HIP_TWIST,
  M_KNEE_FLOOR,
  M_LUNGE_KNEE,
  M_LUNGE_LEAN,
  M_LUNGE_SHORT,
  M_PELVIS_ROLL,
  M_PISTOL_DROP,
  M_SQ_HEELS,
  M_SQ_KNEES,
  M_STEP_LEAN,
  M_STEP_PUSH,
  M_SWING,
  M_THRUST_ARCH,
  M_THRUST_FEET,
  M_THRUST_HALF,
  PISTOL_BEN,
  PISTOL_CHECK,
  PISTOL_STEPS,
  PISTOL_WHY,
  QUAD_LONG_BEN,
  S_GROIN,
  S_HIP_OUT,
  SPLIT_BAL_BEN,
  SQUAT_KNEES,
  STEP_BAL_BEN,
  STEP_CHECK,
  STEP_FOOT,
  STEP_KNEE,
  STEP_STEPS,
  STEP_WHY,
  THRUST_BACK,
  THRUST_BENCH,
  THRUST_CUE,
  UNI_BEN,
  UNI_WEAK_FIRST,
} from './common';
import type { CatText } from './types';

/* ---------- shu guruh uchun umumiy bo‘laklar ---------- */
const BW_LUNGE_BAIL = 'Muvozanat yo‘qolsa oyoqlarni yaqinlashtirib, ikki oyoqda turing.';
const LOW_WHY = 'Polda yotib, o‘z vazni bilan — xavf juda past.';
const STACK_BAIL = 'Oyoqni sekin qaytaring — yuk blokka tushadi.';

const M_SLOW_DROP: Mistake = { title: 'Pastga «tushib» ketish', why: 'Tizza va son oldi payi keskin yuklanadi.', fix: 'Sekin tushing, amplitudani qisqartiring.' };
const M_FROG_KNEES: Mistake = { title: 'Tizzalarni yaqinlashtirish', why: 'Oyoq holati buziladi, son orqasi ishga qo‘shiladi.', fix: 'Tizzalarni yonga ochiq ushlang.' };
const M_TRUNK_ROCK: Mistake = { title: 'Gavdani tebratish', why: 'Harakat beldan bo‘ladi, son yon mushagi kam ishlaydi.', fix: 'Oyoqni pastroq ko‘taring, gavda qimirlamasin.' };
const M_SHOULDER_SINK: Mistake = { title: 'Tayanch yelkaga «osilish»', why: 'Yelka va bilak zo‘riqadi.', fix: 'Qo‘l bilan polni iting, yelkani quloqdan uzoqlashtiring.' };
const M_ELBOW_BEND: Mistake = { title: 'Tirsaklarni bukish', why: 'Yuk dumbadan qo‘llarga o‘tadi.', fix: 'Qo‘llarni tik ushlang.' };
const M_PULSE_UP: Mistake = { title: 'Har safar to‘liq turish', why: 'Mushak taranglikdan chiqadi — mashqning maqsadi yo‘qoladi.', fix: 'Harakatning pastki yarmida qoling.' };
const M_SISSY_SIT: Mistake = { title: 'Tosni orqaga chiqarish', why: 'Mashq oddiy o‘tirishga aylanib, son oldi kam ishlaydi.', fix: 'Dumbani qisib, tosni oldinda ushlang.' };
const M_RNC_FOLD: Mistake = { title: 'Tosni bukish', why: 'Yuk son oldidan ketadi, bel egiladi.', fix: 'Dumbani qisib, tosni yozilgan holda ushlang.' };
const M_BELT_PULL: Mistake = { title: 'Qo‘l bilan tortib turish', why: 'Yuk oyoqlardan qo‘llarga o‘tadi.', fix: 'Tutqichni yengil ushlang, oyoq bilan iting.' };
const M_BOSU_JUMP: Mistake = { title: 'BOSUdan sakrab tushish', why: 'Beqaror sirtdan sakrash to‘piqni qayiradi.', fix: 'Bir oyoqlab, sekin tushing.' };
const M_BOSU_EDGE: Mistake = { title: 'Oyoqni chetga qo‘yish', why: 'BOSU qiyshayib, to‘piq qayriladi.', fix: 'Oyoqni gumbaz o‘rtasiga qo‘ying.' };
const M_GHR_FOLD: Mistake = { title: 'Tosdan bukilish', why: 'Mashq giperekstenziyaga aylanib, son orqasi kam ishlaydi.', fix: 'Tizzadan boshgacha bir chiziq saqlang.' };
const M_KICK_ARCH: Mistake = { title: 'Belni egib ko‘tarish', why: 'Dumbaga amplituda qo‘shilmaydi, bel bo‘g‘imchalari siqiladi.', fix: 'Son gavda chizig‘iga yetganda to‘xtang, qorin qotgan.' };
const M_PAD_BELLY: Mistake = { title: 'Yostiq qoringa tushadi', why: 'Noqulay, qoringa bosim tushadi va tos to‘liq yozilmaydi.', fix: 'Yostiqni son bukimiga suring.' };
const M_EXT_KICK: Mistake = { title: 'Oyoqni silkitib otish', why: 'Inersiya ishlaydi, tizza bo‘g‘imi zarba oladi.', fix: 'Sekin ko‘taring, tepada 1 soniya to‘xtang.' };
const M_STACK_DROP: Mistake = { title: 'Yukni tashlab yuborish', why: 'Blok urilib, bo‘g‘imga zarba tushadi.', fix: 'Tushirishni 2–3 soniyada bajaring.' };
const M_CLAM_FAST: Mistake = { title: 'Tez va silkitib bajarish', why: 'Rezina keskin qaytadi, dumba yon mushagi kam ishlaydi.', fix: 'Sekin oching, tepada to‘xtang.' };

const RNC_KNEE: JointRisk = {
  at: 'knee',
  how: 'Orqaga og‘ishda to‘liq bukilgan tizza gavda og‘irligini ushlaydi — tizza qopqog‘i ostiga katta bosim.',
  mod: 'Tizza ostiga qalin to‘shak, qisqa amplituda; og‘riq bo‘lsa — oyoq yozish trenajyori.',
};
const SISSY_KNEE: JointRisk = {
  at: 'knee',
  how: 'Tizza oyoq uchidan ancha oldinga chiqadi — tizza qopqog‘i payiga juda katta yuklama.',
  mod: 'Amplitudani qisqartiring, tayanchni ushlang; tizza oldida og‘riq bo‘lsa — oyoq yozish trenajyori.',
};
const KNEEL_WRIST: JointRisk = {
  at: 'wrist',
  how: 'Tayanch bilak 90° bukilgan holda gavda og‘irligini ushlaydi.',
  mod: 'Mushtga yoki tirsakka tayaning.',
};
const TABLE_WRIST: JointRisk = {
  at: 'wrist',
  how: 'Qo‘llar orqada bo‘lganda bilak keskin bukilib, gavda og‘irligini ushlaydi.',
  mod: 'Barmoqlarni oyoq tomonga qarating yoki mushtga tayaning.',
};
const TABLE_SHOULDER: JointRisk = {
  at: 'shoulder',
  how: 'Qo‘llar orqada bo‘lganda yelka oldi cho‘ziladi; yelkalar quloqqa ko‘tarilsa, bo‘g‘im siqiladi.',
  mod: 'Yelkalarni pastga tushiring; og‘risa — polda ko‘prikcha.',
};
const GHR_KNEE: JointRisk = {
  at: 'knee',
  how: 'Tizza qopqog‘i yostiqqa bosiladi; yostiq noto‘g‘ri bo‘lsa, tizza ostiga ortiqcha bosim tushadi.',
  mod: 'Yostiqni moslang — tizza qopqog‘i yostiq chetidan orqada; og‘risa — yotib oyoq bukish.',
};
const GHR_BACK: JointRisk = {
  at: 'lowerBack',
  how: 'Tepada bel orqaga egilsa yoki tosdan bukilsangiz, bel zo‘riqadi.',
  mod: 'Gavda tizzadan boshgacha bir chiziqda; og‘risa — yotib oyoq bukish.',
};
const KICK_MACH_BACK: JointRisk = {
  at: 'lowerBack',
  how: 'Oyoqni haddan yuqori ko‘tarishda bel orqaga egilib, bo‘g‘imchalar siqiladi.',
  mod: 'Son gavda chizig‘igacha, qorin qotgan; og‘risa — ko‘prikcha.',
};
const LEGEXT_KNEE: JointRisk = {
  at: 'knee',
  how: 'Oxirgi 30° da tizza qopqog‘i ostiga bosim oshadi; vaznni «otish» bo‘g‘imga zarba beradi.',
  mod: 'Amplitudani og‘riqsiz oraliqqa cheklang, sekin sur’at.',
};

export const TEXT: Record<string, CatText> = {
  'frog-pump': {
    setup: [
      'Chalqancha yoting, tizzalarni yonga oching va oyoq kaftlarini bir-biriga tiring; tovonlar dumbaga yaqin.',
      'Qo‘llar yonda, kaftlar pastga.',
    ],
    steps: [
      'Qorinni qotirib, oyoq kaftlarining tashqi qirrasi bilan itarib tosni ko‘taring.',
      'Tepada dumbani qising — tos, tizza va yelka bir chiziqda.',
      'Tosni sekin, polga deyarli tekkuncha tushiring.',
      'Xohlasangiz tez, qisqa takrorlar bilan bajaring.',
    ],
    cues: ['Qovurg‘alar pastda — bel egilmaydi, harakat tosdan.', 'Tizzalar ochiq qoladi.', 'Oson bo‘lsa — tos ustiga gantel yoki disk qo‘ying.'],
    breathing: BREATH_PRESS,
    mistakes: [M_THRUST_ARCH, M_FROG_KNEES, M_THRUST_HALF],
    benefits: [GLUTE_BACK_BEN, GLUTE_POSTURE],
    safety: {
      risk: 1,
      why: 'Polda yotib, o‘z vazni bilan — xavf past. Asosiy xato — tepada belni egish.',
      joints: [THRUST_BACK],
      check: ['Polda to‘shak; tos ostida qattiq narsa yo‘q.'],
      stop: [S.back],
    },
  },

  lunge: {
    setup: ['Tik turing, oyoqlar tos kengligida.'],
    steps: [
      'Bir oyoq bilan oldinga uzun qadam tashlang.',
      'Orqa tizzani polga tomon tushiring — ikkala tizza taxminan to‘g‘ri burchakda.',
      'Old tovon bilan kuchli itarib, boshlang‘ich holatga qayting.',
      'Bir tomonni tugatib, oyoqni almashtiring.',
    ],
    cues: ['Qadam ikkala tizza to‘g‘ri burchak hosil qiladigan uzunlikda.', 'Gavda tik, nigoh oldinga.'],
    breathing: BREATH_BRACE,
    mistakes: [M_LUNGE_SHORT, M_LUNGE_KNEE, M_KNEE_FLOOR],
    benefits: [SPLIT_BAL_BEN, LEG_JOINTS],
    safety: {
      risk: 1,
      why: 'O‘z vazni bilan: asosiy xavf — qisqa qadam va tizzaning ichkariga qulashi.',
      joints: [KNEE_LUNGE],
      check: [LUNGE_SPACE],
      bail: BW_LUNGE_BAIL,
      stop: [S.knee],
    },
  },

  'pilates-kneeling-side-kick': {
    setup: [
      'Bir tizzada turing, shu tomondagi qo‘lni yelka ostida polga qo‘ying; ikkinchi qo‘l boshning orqasida yoki belda.',
      'Yuqori oyoqni yonga, tos sathidan biroz pastda cho‘zing.',
    ],
    steps: [
      'Gavdani qimirlatmay, oyoqni tos sathigacha ko‘taring.',
      'Tos og‘ib ketmay, bel egilmay, oyoqni nazorat bilan tushiring.',
      'Takrorlardan so‘ng tomonni almashtiring.',
    ],
    cues: ['Gavda oyoq bilan birga tebransa — amplitudani kichraytiring.', 'Tayanch yelkani quloqdan uzoqlashtiring.', 'Oyoqni otmang — sekin sur’at.'],
    breathing: 'Oyoqni ko‘tarayotganda nafas chiqaring, tushirayotganda nafas oling.',
    mistakes: [M_TRUNK_ROCK, M_SWING, M_SHOULDER_SINK],
    benefits: [ABD_BEN, { id: 'core', text: 'Gavdani qimirlatmay ushlash qorin yon mushaklarini ishlatadi.' }],
    safety: {
      risk: 1,
      why: 'O‘z vazni bilan — xavf past; tayanch bilak va tizza yuklanadi.',
      joints: [KNEE_KNEEL, KNEEL_WRIST],
      check: [KNEE_PAD],
      stop: [S.wrist, S_HIP_OUT],
    },
  },

  'pistol-squat': {
    setup: ['Bir oyoqda tik turing, ikkinchisini oldinga cho‘zing; qo‘llar muvozanat uchun oldinda.'],
    steps: PISTOL_STEPS,
    cues: ['Avval qutiga o‘tirib-turib kuch to‘plang.', 'Muvozanat qiyin bo‘lsa — ko‘krak oldida yengil yuk tuting.', 'Tayanch tovon polda qoladi.'],
    breathing: BREATH_BRACE,
    mistakes: [M_PISTOL_DROP, M_SQ_KNEES, M_SQ_HEELS],
    benefits: [PISTOL_BEN, UNI_BEN],
    safety: {
      risk: 2,
      why: PISTOL_WHY,
      joints: [KNEE_PISTOL],
      check: [PISTOL_CHECK],
      bail: 'Muvozanat yo‘qolsa erkin oyoqni polga qo‘ying yoki orqaga o‘tirib, qo‘llar bilan tayaning.',
      failure: 'form',
      stop: [S.knee],
    },
  },

  'reverse-nordic-curl': {
    setup: ['Tizzalarni yumshoq to‘shakka tos kengligida qo‘ying; boldir va oyoq usti polda, gavda tik.'],
    steps: [
      'Tosni yozilgan holda ushlab, qorinni qotiring.',
      'Gavdani tizzadan boshgacha bir chiziqda sekin orqaga og‘diring.',
      'Son oldi nazorat qila olguncha tushing.',
      'Son oldi bilan tortib, boshlang‘ich holatga qayting.',
    ],
    cues: ['Tos bukilmaydi — tizzadan boshgacha bir chiziq.', 'Faqat nazorat qila oladigan chuqurlikkacha tushing.'],
    breathing: 'Orqaga og‘ilayotganda nafas oling, qaytayotganda chiqaring.',
    mistakes: [M_RNC_FOLD, M_SLOW_DROP],
    benefits: [QUAD_LONG_BEN, { id: 'posture', text: 'Son oldini cho‘zib, uzoq o‘tirishdan qotgan tos oldini bo‘shatadi.' }],
    safety: {
      risk: 2,
      why: 'O‘z vazni bilan, lekin to‘liq bukilgan tizza katta yuklama oladi: keskin tushish tizza va son oldi payini zo‘riqtiradi.',
      joints: [RNC_KNEE],
      check: ['Tizza ostiga qalin, yumshoq to‘shak.', 'Avval kichik amplitudada sinab ko‘ring.'],
      bail: 'Qayta olmasangiz yonga burilib, qo‘llar bilan polga tayaning.',
      failure: 'form',
      stop: [S.knee],
    },
  },

  'reverse-tabletop-hip-pulses': {
    setup: [
      'Polga o‘tiring, tizzalar bukilgan, oyoq kaftlari polda; qo‘llar orqada polga tayangan.',
      'Qo‘l va oyoqlar bilan itarib, tosni tizza sathiga ko‘taring — gavda «stol» kabi tekis.',
    ],
    steps: [
      'Tirsaklar tik — tosni bir necha santimetr tushiring.',
      'Dumbani qisib, tosni yana sathga ko‘taring.',
      'Qisqa harakatni kerakli takrorcha davom ettiring va polga tushing.',
    ],
    cues: ['Qo‘llar tik: tirsaklar bukilsa — triseps mashqiga aylanadi.', 'Tovon va dumba bilan ko‘taring, bel bilan emas.', 'Ko‘krak ochiq, yelkalar quloqdan uzoqda.'],
    breathing: 'Ritm bilan nafas oling: tosni tushirganda nafas oling, ko‘targanda chiqaring.',
    mistakes: [M_ELBOW_BEND, M_THRUST_ARCH, M_SHOULDER_SINK],
    benefits: [GLUTE_BACK_BEN, { id: 'posture', text: 'Yelka oldini ochib, ko‘krakni to‘g‘rilaydi.' }],
    safety: {
      risk: 1,
      why: 'O‘z vazni bilan — xavf past; bilak va yelka orqada tayanch bo‘ladi.',
      joints: [TABLE_WRIST, TABLE_SHOULDER],
      check: ['Kaftlar sirpanmaydigan polda.'],
      stop: [S.wrist, S.shoulder],
    },
  },

  'shrimp-squat': {
    setup: ['Bir oyoqda turing; ikkinchi tizzani bukib, shu oyoq kaftini orqada bir xil tomondagi qo‘l bilan ushlang.'],
    steps: [
      'Ko‘krak tik, tayanch tizzani bukib, tosni pastga va biroz orqaga tushiring.',
      'Orqa tizza tayanch oyoq orqasida polga yengil tekkuncha tushing.',
      'Butun oyoq kafti bilan itarib, oyoqni yozib turing — orqa oyoqni qo‘yib yubormang.',
      'Takrorlardan so‘ng oyoqni almashtiring.',
    ],
    cues: ['Tizza polga urilmaydi — yengil tegadi.', 'Muvozanat uchun gavdani biroz oldinga eging; tovon polda.', 'Boshida bo‘sh qo‘l bilan tayanchni ushlang.'],
    breathing: BREATH_BRACE,
    mistakes: [M_PISTOL_DROP, M_KNEE_FLOOR, M_SQ_HEELS],
    benefits: [PISTOL_BEN, UNI_BEN],
    safety: {
      risk: 2,
      why: 'Bir oyoqda juda chuqur o‘tirish: tizzaning zo‘riqishi va muvozanat yo‘qolishi asosiy xavf.',
      joints: [KNEE_PISTOL],
      check: ['Orqa tizza tushadigan joyga yig‘ilgan to‘shak qo‘ying; yonida tayanch bo‘lsin.'],
      bail: 'Muvozanat yo‘qolsa orqa oyoqni qo‘yib yuborib, polga qo‘ying.',
      failure: 'form',
      stop: [S.knee],
    },
  },

  'side-lying-hip-adduction': {
    setup: [
      'Yonboshlab yoting, pastki oyoq tik.',
      'Yuqori oyoqni bukib, kaftini pastki son oldiga qo‘ying; boshni qo‘lga qo‘ying yoki tirsakka tayaning.',
    ],
    steps: ['Pastki oyoqni tik holda shiftga tomon ko‘taring.', 'Tepada bir lahza to‘xtang.', 'Oyoqni nazorat bilan tushiring; bir tomonni tugatib, almashtiring.'],
    cues: ['Tos ustma-ust — orqaga ag‘darilmang.', 'Amplituda kichik — sekin va aniq bajaring.'],
    breathing: 'Oyoqni ko‘tarayotganda nafas chiqaring, tushirayotganda nafas oling.',
    mistakes: [M_PELVIS_ROLL, M_SWING],
    benefits: [ADD_BEN, { id: 'balance', text: 'Son ichki mushaklari tosni ikki tomondan barqaror ushlaydi.' }],
    safety: {
      risk: 1,
      why: LOW_WHY,
      joints: [HIP_ADD],
      check: ['Polda to‘shak — son suyagi qattiq polga bosilmasin.'],
      stop: [S_GROIN],
    },
  },

  'sissy-squat': {
    setup: ['Tik turing, oyoqlar tos kengligida; qo‘llar oldinga cho‘zilgan yoki bir qo‘l tayanchda.'],
    steps: [
      'Oyoq uchlariga ko‘tarilib, tosni yozilgan holda ushlang — tana bir chiziq.',
      'Tizzalarni oldinga va pastga tushirib, gavdani orqaga og‘diring — tizzadan yelkagacha bir chiziq.',
      'Tizzalar polga yaqinlashguncha yoki nazorat qila olguncha tushing.',
      'Oyoq uchlari bilan itarib, tizzalarni orqaga qaytarib turing.',
    ],
    cues: ['Boshida bir qo‘l bilan devor yoki ustunni ushlang.', 'Tos oldinga itarilgan — orqaga o‘tirsangiz, oddiy o‘tirishga aylanadi.', 'Tizza oldida og‘riq bo‘lsa — amplitudani qisqartiring.'],
    breathing: BREATH_BRACE,
    mistakes: [M_SISSY_SIT, M_SLOW_DROP],
    benefits: [QUAD_LONG_BEN, { id: 'core', text: 'Qorin tanani tizzadan yelkagacha bir chiziqda ushlaydi.' }],
    safety: {
      risk: 2,
      why: 'Tizza oyoq uchidan ancha oldinga chiqadi — tizza qopqog‘i payiga juda katta yuklama.',
      joints: [SISSY_KNEE],
      check: ['Yonida devor yoki ustun bo‘lsin — bir qo‘l bilan ushlang.', 'Avval kichik amplitudada, yuksiz sinab ko‘ring.'],
      bail: 'Ko‘tarila olmasangiz tayanchga tortilib turing yoki tizzalarni yumshoq polga qo‘ying.',
      failure: 'form',
      stop: [S.knee],
    },
  },

  'squat-pulse': {
    setup: ['Oyoqlar yelka kengligida, uchlari biroz tashqariga; qo‘llar muvozanat uchun oldinda.'],
    steps: [
      'Son kamida polga parallel bo‘lguncha o‘tiring — ko‘krak tik, tovonlar polda.',
      'Pastdan bir necha santimetr ko‘tarilib, yana tushing.',
      'Tik turmasdan, pastki qismda qisqa harakatni davom ettiring.',
      'Set oxirida to‘liq turing.',
    ],
    cues: [SQUAT_KNEES, 'Harakat kichik va tez, lekin nazoratli — pastda sakramang.'],
    breathing: 'Bir maromda nafas oling — nafasni ushlab turmang.',
    mistakes: [M_SQ_KNEES, M_PULSE_UP, M_SQ_HEELS],
    benefits: [LEG_MET, LEG_JOINTS],
    safety: {
      risk: 1,
      why: 'O‘z vazni bilan — xavf past; uzoq vaqt pastda qolish tizzani charchatadi.',
      joints: [KNEE_SQUAT],
      check: ['Avval oddiy o‘tirib-turishni og‘riqsiz bajaring.'],
      stop: [S.knee],
    },
  },

  'standing-hip-abduction': {
    setup: ['Tik turing, qo‘llar belda, oyoqlar yaqin.'],
    steps: [
      'Og‘irlikni bir oyoqqa o‘tkazing, tayanch tizza yengil bukik.',
      'Ikkinchi oyoqni tik holda yonga ko‘taring — oyoq uchi oldinga, gavda tik.',
      'Gavdani egmasdan chiqadigan balandlikkacha ko‘taring.',
      'Oyoqni sekin tushiring; bir tomonni tugatib, almashtiring.',
    ],
    cues: ['Muvozanat qiyin bo‘lsa — devor yoki stulni ushlang.', 'Oson bo‘lsa — sonlarga mini-rezina taqing.'],
    breathing: 'Oyoqni ko‘tarayotganda nafas chiqaring, tushirayotganda nafas oling.',
    mistakes: [M_ABD_LEAN, M_ABD_TOE, M_SWING],
    benefits: [ABD_BEN, STEP_BAL_BEN],
    safety: {
      risk: 1,
      why: 'O‘z vazni bilan — xavf juda past; asosiy xato — gavdani yonga egish.',
      joints: [HIP_ABD],
      check: ['Yonida devor yoki stul bo‘lsin.'],
      stop: [S_HIP_OUT],
    },
  },

  'step-up-to-balance': {
    setup: ['Past, mahkam platforma yoki skameyka oldida turing.', STEP_FOOT],
    steps: STEP_STEPS,
    cues: ['Butun oyoq kafti platformada — pastdagi oyoq bilan itarmang.', 'Muvozanatda gavda tik, tos to‘g‘ri.', 'Boshida bir qo‘l bilan devorga tayaning.'],
    breathing: BREATH_STEP,
    mistakes: [M_STEP_PUSH, M_STEP_LEAN, M_LUNGE_KNEE],
    benefits: [STEP_BAL_BEN, UNI_BEN],
    safety: {
      risk: 2,
      why: STEP_WHY,
      joints: [STEP_KNEE],
      check: STEP_CHECK,
      bail: 'Muvozanat yo‘qolsa orqaga, polga tushing yoki devorga tayaning.',
      stop: [S.knee],
    },
  },

  'walking-lunge': {
    setup: ['Tik turing, oyoqlar tos kengligida, qo‘llar belda.'],
    steps: [
      'Bir oyoq bilan oldinga uzun qadam tashlang.',
      'Ikkala tizza taxminan to‘g‘ri burchakka bukilguncha pastga tushing.',
      'Old tovon bilan itarib, orqa oyoqni oldinga olib keling va keyingi qadamni tashlang.',
      'Oyoqlarni navbatma-navbat almashtirib, oldinga yuring.',
    ],
    cues: ['Gavda tik, qadam ravon.', 'Old tovon bilan iting.'],
    breathing: BREATH_BRACE,
    mistakes: [M_LUNGE_SHORT, M_LUNGE_LEAN, M_LUNGE_KNEE],
    benefits: [SPLIT_BAL_BEN, LEG_MET],
    safety: {
      risk: 1,
      why: 'O‘z vazni bilan, harakatda: asosiy xavf — muvozanat yo‘qolishi va qoqilish.',
      joints: [KNEE_LUNGE],
      check: ['Oldinda 8–10 m bo‘sh yo‘lak, pol sirpanchiq emas.'],
      bail: BW_LUNGE_BAIL,
      stop: [S.knee],
    },
  },

  'belt-squat': {
    setup: [
      'Trenajyor platformalariga chiqing, kamarni tosga mahkam bog‘lang va tik turib yukni tayanchlardan oling.',
      'Oyoqlar yelka kengligida, uchlari biroz tashqariga; tutqichlarni yengil ushlang.',
    ],
    steps: [
      'Tizza va tosni birga bukib, ko‘krak tik holda nazorat bilan tushing.',
      'Tovon polda va tizza oyoq uchi yo‘nalishida qoladigan chuqurlikkacha tushing.',
      'Butun oyoq kafti bilan itarib, tos va tizzalarni yozing.',
      'Oxirgi takrordan so‘ng yukni tayanchlarga qaytaring.',
    ],
    cues: ['Og‘irlik oyoq kafti o‘rtasida, ko‘krak tik.', 'Tutqich faqat muvozanat uchun — qo‘l bilan tortmang.'],
    breathing: BREATH_BRACE,
    mistakes: [M_SQ_KNEES, M_SQ_HEELS, M_BELT_PULL],
    benefits: [{ id: 'backHealth', text: 'Yuk tosga osiladi — umurtqaga og‘irlik tushmasdan oyoqlar kuchayadi.' }, LEG_MET],
    safety: {
      risk: 1,
      why: 'Yuk tosda, umurtqada emas — bel og‘rig‘ida qulay; asosiy xato — tizzalarning qulashi.',
      joints: [KNEE_SQUAT, HIP_SQUAT],
      check: ['Kamar tos suyaklari ustida mahkam, zanjir o‘rtada.', C.warm],
      bail: 'Ko‘tara olmasangiz sekin tushing va yukni tayanchlarga qo‘ying.',
      stop: [S.knee, S.hip],
    },
  },

  'balance-dome-glute-bridge': {
    setup: ['Chalqancha yoting, tizzalar bukilgan, ikki oyoq kafti BOSU gumbazi ustida.', 'Qo‘llar yonda, kaftlar polga.'],
    steps: [
      'Qorinni qotirib, oyoqlar bilan itarib tosni ko‘taring — yelkadan tizzagacha bir chiziq.',
      'Tepada dumbani qising, tos ikki tomonda bir sathda.',
      'Tosni sekin polga tushiring.',
    ],
    cues: ['Faqat tovon emas, butun oyoq kafti bilan iting — sirt barqarorroq.', 'Avval polda ko‘prikchani o‘zlashtiring.'],
    breathing: BREATH_PRESS,
    mistakes: [M_THRUST_ARCH, M_HIP_TWIST],
    benefits: [GLUTE_BACK_BEN, { id: 'core', text: 'Beqaror sirt dumba va qorinni tosni barqaror ushlashga majbur qiladi.' }],
    safety: {
      risk: 1,
      why: 'Polda yotib — yiqilish xavfi yo‘q; asosiy xato — tepada belni egish.',
      joints: [THRUST_BACK],
      check: [BOSU_CHECK],
      stop: [S.back],
    },
  },

  'balance-dome-squat': {
    setup: [
      'BOSUni gumbaz tepaga qaragan holda tekis polga qo‘ying va uning o‘rtasiga ikki oyoq bilan, tos kengligida chiqing.',
      'Muvozanatni toping, qo‘llarni oldinga cho‘zing.',
    ],
    steps: [
      'Tosni orqaga olib, tizzalarni bukib, son polga parallelga yaqinlashguncha tushing.',
      'Ko‘krak tik, tizzalar oyoq uchlari yo‘nalishida.',
      'Butun oyoq kafti bilan itarib turing; oxirida BOSUdan bir oyoqlab tushing.',
    ],
    cues: ['Avval BOSUda turish va o‘tirgan holda turib qolishni o‘rganing.', 'Tovon ko‘tarilsa yoki tizza qulasa — hozircha erta.', 'Boshida bir qo‘l bilan devor yoki ramani ushlang.'],
    breathing: BREATH_BRACE,
    mistakes: [M_SQ_KNEES, M_SQ_HEELS, M_BOSU_JUMP],
    benefits: [{ id: 'balance', text: 'Beqaror sirt to‘piq va tizza atrofidagi kichik mushaklarni ishlatadi.' }, LEG_JOINTS],
    safety: {
      risk: 2,
      why: BOSU_WHY,
      joints: [KNEE_SQUAT],
      check: [BOSU_CHECK],
      bail: BOSU_BAIL,
      stop: [S.knee],
    },
  },

  'balance-dome-step-up': {
    setup: ['BOSUni gumbaz tepaga qaragan holda tekis polga qo‘yib, uning oldida turing.', 'Bir oyoqni gumbaz o‘rtasiga to‘liq qo‘ying.'],
    steps: [
      'Butun oyoq kafti bilan itarib, oyoqni yozing va BOSUga chiqing; ikkinchi oyoqni yoniga qo‘ying.',
      'Bir lahza tik turib, og‘irlikni BOSU o‘rtasida ushlang.',
      'Avval ikkinchi oyoq, so‘ng ishlayotgan oyoq bilan polga tushing.',
      'Takrorlardan so‘ng oyoqni almashtiring.',
    ],
    cues: ['Oyoq gumbaz o‘rtasida — chetga bossangiz ag‘dariladi.', 'Pastdagi oyoq bilan sakramang.', 'Boshida bir qo‘l bilan devorga tayaning.'],
    breathing: BREATH_STEP,
    mistakes: [M_STEP_PUSH, M_BOSU_EDGE, M_LUNGE_KNEE],
    benefits: [STEP_BAL_BEN, UNI_BEN],
    safety: {
      risk: 2,
      why: BOSU_WHY,
      joints: [STEP_KNEE],
      check: [BOSU_CHECK],
      bail: BOSU_BAIL,
      stop: [S.knee],
    },
  },

  'single-leg-hip-thrust': {
    setup: [
      'Polga o‘tirib, orqa yuqorisini skameyka chetiga — kuraklardan biroz pastga — tirang.',
      'Ikki oyoq polda; so‘ng bir tizzani ko‘krakka tomon ko‘tarib ushlang.',
    ],
    steps: [
      'Iyak ko‘krakka yaqin, qo‘llar skameyka ustida.',
      'Tayanch oyoq tovoni bilan itarib, tosni yelkadan tizzagacha bir chiziqqa ko‘taring.',
      'Tepada dumbani qising, belni egmang; nazorat bilan tushing.',
      'Takrorlardan so‘ng oyoqni almashtiring.',
    ],
    cues: ['Tepada tayanch boldir tik — shunda dumba ko‘proq ishlaydi.', 'Tos ko‘tarilgan oyoq tomonga burilmaydi.', 'Avval ikki oyoqda tos ko‘tarishni o‘zlashtiring.'],
    breathing: BREATH_PRESS,
    mistakes: [M_THRUST_ARCH, M_HIP_TWIST, M_THRUST_HALF],
    benefits: [UNI_BEN, GLUTE_BACK_BEN],
    safety: {
      risk: 1,
      why: 'O‘z vazni bilan — xavf past; asosiy xato — tepada belni egish va tosni burish.',
      joints: [THRUST_BACK],
      check: [THRUST_BENCH],
      stop: [S.back],
    },
  },

  'glute-ham-raise': {
    setup: [
      'Oyoqlarni tovon tayanchi ostiga mahkamlang, sonlar yostiqda, tizza qopqog‘i yostiq chetidan biroz orqada.',
      'Qo‘llarni ko‘krakda chalishtiring; gavda tik, tizzalar yengil bukik.',
    ],
    steps: [
      'Tizzalarni yozib, gavdani tizzadan boshgacha bir chiziqda oldinga va pastga tushiring.',
      'Nazorat qila olguncha — taxminan gorizontalgacha tushing.',
      'Tizzalarni bukib, son orqasi va dumbani qisib, gavdani boshlang‘ich holatga torting.',
    ],
    cues: ['Tos yozilgan — tosdan bukilsangiz, mashq giperekstenziyaga aylanadi.', 'Tushishni sekin bajaring — eng qiyin qismi shu.', 'Boshida qo‘llar bilan yostiqqa itarib yordam bering.'],
    breathing: BREATH_PULL,
    mistakes: [M_GHR_FOLD, M_SLOW_DROP],
    benefits: [HAM_BEN, GLUTE_BACK_BEN],
    safety: {
      risk: 2,
      why: 'O‘z vazni bilan, lekin son orqasi cho‘zilgan holatda katta yuklama oladi: keskin tushish mushakni tortib yuborishi mumkin.',
      joints: [GHR_KNEE, GHR_BACK],
      check: ['Tovon tayanchi va yostiq bo‘yingizga moslangan, oyoqlar mahkam qotirilgan.'],
      bail: 'Ko‘tarila olmasangiz qo‘llar bilan yostiqqa tayanib qayting.',
      failure: 'form',
      stop: [S.ham, S.knee],
    },
  },

  'machine-glute-kickback': {
    setup: [
      'Trenajyorni moslang: tizzada turib, ko‘krak va bilaklar tayanchda, qo‘llar tutqichlarda.',
      'Bir oyoq kaftini oyoq plitasiga tirang, tizza bukilgan.',
    ],
    steps: [
      'Son bo‘g‘imidan yozib, plitani orqaga va yuqoriga — son gavda chizig‘iga yetguncha itaring.',
      'Tepada dumbani bir lahza qising.',
      'Oyoqni sekin qaytaring — yuk pastga tegmasin; takrorlardan so‘ng almashtiring.',
    ],
    cues: ['Harakat sondan — bel qimirlamaydi.', 'Tizzani plitaga qulflamang, son bilan iting.', 'Tepada qisqa to‘xtash silkitishdan ko‘ra ko‘proq ishlatadi.'],
    breathing: BREATH_PRESS,
    mistakes: [M_KICK_ARCH, M_SWING],
    benefits: [GLUTE_BACK_BEN, UNI_BEN],
    safety: {
      risk: 1,
      why: 'Trenajyor, yo‘nalish qotirilgan — xavf past; asosiy xato — tepada belni egish.',
      joints: [KICK_MACH_BACK],
      check: [C.stack, C.seat('ko‘krak tayanchi va tizza yostig‘i')],
      bail: STACK_BAIL,
      stop: [S.back],
    },
  },

  'plate-loaded-glute-drive': {
    setup: [
      'Disklarni ikki tomonga teng iling; o‘tirib, orqa yuqorisini yostiqqa tirang, oyoqlar platformada.',
      'Tos yostig‘ini son bukimiga — qoringa emas — moslang va tutqichlarni ushlang.',
      'Oyoqlarni tepada boldir tik bo‘ladigan masofaga qo‘ying.',
    ],
    steps: [
      'Dumbani qisib, tosni son gavda bilan bir chiziqqa kelguncha ko‘taring.',
      'Tepada bir lahza ushlab turing.',
      'Pastki nuqtaga yetmasdan biroz yuqorida to‘xtab, takrorlang.',
    ],
    cues: [THRUST_CUE, 'Tepada qovurg‘alar ochilsa — harakat beldan bo‘lyapti.'],
    breathing: BREATH_PRESS,
    mistakes: [M_THRUST_ARCH, M_THRUST_FEET, M_PAD_BELLY],
    benefits: [GLUTE_BACK_BEN, GLUTE_POSTURE],
    safety: {
      risk: 1,
      why: 'Trenajyor, orqa va oyoqlar tayanchda — xavf past; asosiy xato — tepada belni egish.',
      joints: [THRUST_BACK],
      check: ['Disklar ikki tomonda teng.', C.warm],
      bail: 'Tosni pastga tushiring — trenajyor yukni ushlab qoladi.',
      stop: [S.back],
    },
  },

  'single-leg-lying-leg-curl': {
    setup: [
      'Trenajyorga qorin bilan yoting, tizza o‘rindiq chetidan biroz tashqarida.',
      'Bir oyoq to‘pig‘ini valik ostiga qo‘ying, ikkinchisini trenajyordan chetda tuting.',
    ],
    steps: ['Tovonni dumbaga tomon tortib, oyoqni buking.', 'Tepada son orqasini qising.', 'Oyoqni nazorat bilan tushiring; bir tomonni tugatib, almashtiring.'],
    cues: ['Tos o‘rindiqqa bosilgan.', UNI_WEAK_FIRST],
    breathing: BREATH_PULL,
    mistakes: [M_CURL_HIPS, M_CURL_JERK],
    benefits: [HAM_BEN, UNI_BEN],
    safety: {
      risk: 1,
      why: 'Trenajyor, yuk kichik — xavf past; asosiy xato — tosni ko‘tarib, belni egish.',
      joints: [HAM_CURL_BACK],
      check: [C.stack, C.seat('valik to‘piq ustida, tizza trenajyor o‘qi bilan bir chiziqda')],
      bail: STACK_BAIL,
      stop: [S.ham, S.back],
    },
  },

  'single-leg-extension': {
    setup: [
      'O‘rindiqqa o‘tiring, bel tayanchga tegib tursin; tizza trenajyor o‘qi bilan bir chiziqda.',
      'Bir oyoqni valik ostiga qo‘ying, ikkinchisi polda yoki osilib turadi.',
    ],
    steps: [
      'Oyoqni deyarli to‘liq yozguncha ko‘taring.',
      'Tepada son oldini qising.',
      'Nazorat bilan tushiring — yukni tashlamang; bir tomonni tugatib, almashtiring.',
    ],
    cues: ['Tepada son oldini qattiq qising.', 'Bel tayanchda.', UNI_WEAK_FIRST],
    breathing: BREATH_PRESS,
    mistakes: [M_EXT_KICK, M_STACK_DROP],
    benefits: [UNI_BEN, { id: 'joints', text: 'Son oldi tizza qopqog‘ini to‘g‘ri yo‘nalishda ushlab, tizzani himoya qiladi.' }],
    safety: {
      risk: 1,
      why: 'Trenajyor, yo‘nalish qotirilgan. Tizza qopqog‘iga yuklama to‘liq yozilishga yaqin eng katta.',
      joints: [LEGEXT_KNEE],
      check: [C.stack, C.seat('tizza trenajyor o‘qi bilan bir chiziqda, valik to‘piq ustida')],
      bail: STACK_BAIL,
      stop: [S.knee],
    },
  },

  'banded-clamshell': {
    setup: [
      'Yonboshlab yoting, tos va tizzalar taxminan 45° bukilgan, oyoq kaftlari ustma-ust.',
      'Mini-rezinani ikkala oyoqqa tizzadan biroz yuqoriroq taqing.',
    ],
    steps: [
      'Oyoq kaftlari bir-biriga tegib turadi, tos qimirlamaydi.',
      'Yuqoridagi tizzani rezinaga qarshi «chig‘anoq» kabi oching.',
      'Tepada bir lahza to‘xtab, sekin qaytaring; bir tomonni tugatib, almashtiring.',
    ],
    cues: ['Sonlar ustma-ust — orqaga ag‘darilmang.', 'Og‘ir rezinadan ko‘ra sekin sur’at muhim.', 'Son yonida «yonish» — to‘g‘ri mushak ishlayapti.'],
    breathing: 'Tizzani ochayotganda nafas chiqaring, yopayotganda nafas oling.',
    mistakes: [M_PELVIS_ROLL, M_CLAM_FAST],
    benefits: [ABD_BEN, GLUTE_POSTURE],
    safety: {
      risk: 1,
      why: 'Polda yotib, yengil rezina bilan — xavf juda past.',
      joints: [HIP_ABD],
      check: [C.band],
      stop: [S_HIP_OUT],
    },
  },
};
