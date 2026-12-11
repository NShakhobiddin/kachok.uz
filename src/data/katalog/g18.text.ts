// Data: RepDB (repdb.co). Katalog 18-guruh matnlari: son va dumba 4/4 (docs/mashqlar-katalogi-tz.md, 3.2 va 8-bo‘limlar).
import type { Mistake } from '../../types';
import { BREATH_BRACE, BREATH_PRESS, BREATH_PULL } from '../exerciseText';
import { C, S } from '../safetyText';
import type { JointRisk } from '../safety';
import {
  ABD_BEN,
  ADD_BEN,
  BACK_HINGE_LIGHT,
  BAND_FOOT,
  BREATH_KNEE_OPEN,
  BREATH_LEG_LIFT,
  BREATH_STEADY,
  FITBALL_CHECK,
  GLUTE_BACK_BEN,
  GLUTE_POSTURE,
  HAM_BEN,
  HAM_CURL_BACK,
  HINGE_CUE,
  HINGE_POSTURE,
  HINGE_STOP,
  HIP_ABD,
  HIP_ADD,
  KNEE_BULG,
  KNEE_KNEEL,
  KNEE_PAD,
  KNEE_PISTOL,
  KNEE_SQUAT,
  LEG_JOINTS,
  M_ABD_LEAN,
  M_ABD_TOE,
  M_ADD_TWIST,
  M_ARM_PULL,
  M_BAND_FAST,
  M_BOX_DROP,
  M_CURL_JERK,
  M_HINGE_SQUAT,
  M_HIP_SWING,
  M_HIP_TWIST,
  M_HIPS_SAG,
  M_KNEES_IN_BAND,
  M_LUNGE_KNEE,
  M_LUNGE_LEAN,
  M_LUNGE_SHORT,
  M_PISTOL_DROP,
  M_ROUND,
  M_SQ_HALF,
  M_SQ_HEELS,
  M_SQ_KNEES,
  M_SWING,
  M_THRUST_ARCH,
  M_THRUST_HALF,
  M_TOP_LEAN,
  MINI_KNEES,
  PISTOL_BEN,
  S_GROIN,
  S_HIP_OUT,
  SPLIT_BAL_BEN,
  STACK_BAIL,
  STEP_BAL_BEN,
  THRUST_BACK,
  THRUST_BENCH,
  THRUST_CUE,
  TRX_ANCHOR,
  TRX_EVEN,
  UNI_BEN,
  UNSTABLE_CORE_BEN,
  WRIST_PALM,
} from './common';
import type { CatText } from './types';

/* ---------- shu guruh uchun umumiy bo‘laklar ---------- */
const BAND_LOW_WHY = 'Yengil rezina bilan — xavf juda past.';
const BAND_TAUT = 'Rezina butun harakat davomida tarang.';
const BREATH_LEG_PULL = 'Oyoqni tortayotganda nafas chiqaring, qaytarayotganda nafas oling.';

const M_TRUNK_TILT: Mistake = { title: 'Gavdani yonga og‘dirish', why: 'Harakat sondan emas, gavdadan bo‘ladi.', fix: 'Oyoqni pastroq ko‘taring, ikkala kaft polga teng bosilsin.' };
const M_KNEEL_ARCH: Mistake = { title: 'Tepada belni egish', why: 'Harakat dumbadan belga o‘tadi.', fix: 'Qovurg‘alarni pastga tushiring, tosni oldinga «burang».' };
const M_BAND_SLACK: Mistake = { title: 'Rezina bo‘shab qoladi', why: 'Pastki nuqtada yuk yo‘qolib, dumba kam ishlaydi.', fix: 'Tayanchdan uzoqroq turing.' };
const M_LEAN_BACK: Mistake = { title: 'Orqaga og‘ilish', why: 'Gavda harakati dumba ishini kamaytiradi.', fix: 'Gavda tik, faqat tizzalar harakatlanadi.' };
const M_STAND_UP: Mistake = { title: 'Qadamlar orasida tik turish', why: 'Dumba taranglikdan chiqadi.', fix: 'Butun set davomida chorak o‘tirishda qoling.' };
const M_TKE_HEEL: Mistake = { title: 'Tovonni ko‘tarish', why: 'Harakat oyoq uchiga o‘tib, son oldi kam ishlaydi.', fix: 'Butun oyoq kafti polda.' };
const M_TKE_HIP: Mistake = { title: 'Tos bilan itarish', why: 'Son oldi o‘rniga tos harakatlanadi.', fix: 'Tosni joyida ushlang, faqat tizzani yozing.' };
const M_FEET_CLOSE: Mistake = { title: 'Oyoqlar devorga juda yaqin', why: 'Tizza oyoq uchidan oldinga chiqib, tizzaga bosim oshadi.', fix: 'Oyoqlarni oldinroq qo‘ying: pastda boldir deyarli tik.' };

const BAND_NECK: JointRisk = {
  at: 'neck',
  how: 'Rezina bo‘yin suyagiga bosilsa, bo‘yin og‘riydi.',
  mod: 'Rezinani trapetsiya mushagiga, bo‘yin suyagidan pastroqqa qo‘ying; og‘risa — rezina bilan rumincha tortish.',
};
const TKE_KNEE: JointRisk = {
  at: 'knee',
  how: 'Tizzani orqaga keskin «qulflash» bo‘g‘im orqasini zo‘riqtiradi.',
  mod: 'To‘liq yozing, lekin orqaga bukmang; operatsiyadan keyin — reabilitolog rejasi bo‘yicha.',
};
const TRX_CURL_BACK: JointRisk = {
  at: 'lowerBack',
  how: 'Tos tushib ketsa yoki bel ortiqcha egilsa, bel zo‘riqadi.',
  mod: 'Tosni pastroq ushlang yoki tosni polda qoldirib, faqat oyoqni buking.',
};

export const TEXT: Record<string, CatText> = {
  'banded-fire-hydrant': {
    setup: [MINI_KNEES, 'To‘rt oyoqlab turing: kaftlar yelka ostida, tizzalar tos ostida, bel tekis.'],
    steps: [
      'Qorinni qotiring, bel tekis qolsin.',
      'Bir tizzani 90° bukilgan holda yonga — son polga parallel bo‘lguncha ko‘taring.',
      'Tepada dumbani qisib, bir lahza ushlang.',
      'Oyoqni sekin tushiring; bir tomonni tugatib, almashtiring.',
    ],
    cues: ['Gavda burilmaydi va og‘maydi.', BAND_TAUT],
    breathing: BREATH_LEG_LIFT,
    mistakes: [M_TRUNK_TILT, M_SWING],
    benefits: [ABD_BEN, GLUTE_POSTURE],
    safety: {
      risk: 1,
      why: 'To‘rt oyoqlab, yengil rezina bilan — xavf past; tayanch tizza va bilak yuklanadi.',
      joints: [KNEE_KNEEL, WRIST_PALM],
      check: [C.band, KNEE_PAD],
      stop: [S.wrist, S_HIP_OUT],
    },
  },

  'banded-glute-bridge': {
    setup: ['Chalqancha yoting, tizzalar bukilgan, oyoqlar yelka kengligida polda.', MINI_KNEES],
    steps: [
      'Belni polga bosib, qorinni qotiring.',
      'Tovonlar bilan itarib, dumbani qisib tosni ko‘taring — tizzalar rezinaga qarshi tashqariga.',
      'Tepada yelkadan tizzagacha bir chiziq — bir lahza to‘xtang.',
      'Nazorat bilan tushiring.',
    ],
    cues: ['Tizzalar ichkariga tortilsa — tashqariga iting.', 'Tos yelka va tizza sathida to‘xtaydi — bel egilmaydi.', 'Tepada qattiq qising: tez yarim takror oson, lekin foydasiz.'],
    breathing: BREATH_PRESS,
    mistakes: [M_THRUST_ARCH, M_KNEES_IN_BAND, M_THRUST_HALF],
    benefits: [GLUTE_BACK_BEN, ABD_BEN],
    safety: {
      risk: 1,
      why: 'Polda yotib, yengil rezina bilan — xavf past. Asosiy xato — tepada belni egish.',
      joints: [THRUST_BACK],
      check: [C.band],
      stop: [S.back],
    },
  },

  'banded-good-morning': {
    setup: [
      'Uzun halqa rezinaning bir uchiga ikki oyoq bilan chiqing, ikkinchi uchini bo‘yin orqasidan — trapetsiya ustidan o‘tkazing.',
      'Oyoqlar tos kengligida, tizzalar yengil bukik.',
    ],
    steps: ['Bel tekis holda tosni orqaga olib, sondan bukiling.', 'Son orqasi tortilguncha engashing.', 'Tosni oldinga itarib, tik turing.'],
    cues: [HINGE_CUE, 'Ko‘krak oldinga, bel tekis.', 'To‘liq amplitudaga imkon beradigan yengil rezina oling.'],
    breathing: BREATH_PULL,
    mistakes: [M_ROUND, M_HINGE_SQUAT],
    benefits: [HAM_BEN, HINGE_POSTURE],
    safety: {
      risk: 1,
      why: 'Yengil rezina bilan — xavf past, engashishni o‘rganish uchun qulay. Asosiy xato — belni dumaloqlash.',
      joints: [BACK_HINGE_LIGHT, BAND_NECK],
      check: [C.band, BAND_FOOT],
      stop: [S.back, S.neck],
    },
  },

  'banded-hip-thrust': {
    setup: [
      'Mini-rezinani tizzadan biroz yuqoriroq taqing; polga o‘tirib, orqa yuqorisini skameykaga tirang.',
      'Tizzalar bukilgan, oyoqlar tos kengligida — rezina tarang.',
    ],
    steps: [
      'Tovonlar bilan itarib, tosni yelkadan tizzagacha bir chiziqqa ko‘taring.',
      'Tepada dumbani qattiq qising, tizzalar rezinaga qarshi tashqarida.',
      'Tosni nazorat bilan tushiring.',
    ],
    cues: [THRUST_CUE, BAND_TAUT, 'Tepada boldirlar tik.'],
    breathing: BREATH_PRESS,
    mistakes: [M_THRUST_ARCH, M_KNEES_IN_BAND, M_THRUST_HALF],
    benefits: [GLUTE_BACK_BEN, ABD_BEN],
    safety: {
      risk: 1,
      why: 'Yengil rezina, past balandlik — xavf past. Asosiy xato — tepada belni egish.',
      joints: [THRUST_BACK],
      check: [THRUST_BENCH, C.band],
      stop: [S.back],
    },
  },

  'banded-kneeling-hip-thrust': {
    setup: [
      'Uzun rezinani mahkam ustunga, tizzada turgandagi tos balandligida bog‘lang va tosga iling.',
      'Ustunga orqa o‘girib tizzada turing, tizzalar tos kengligida; rezina tarang bo‘ladigan masofaga chiqing.',
    ],
    steps: [
      'Bel tekis, qorin qotgan holda tosni tovonlarga tomon orqaga olib boring.',
      'Dumbani qisib, tosni oldinga — gavda tik bo‘lguncha iting.',
      'Tepada dumbani qattiq qising.',
      'Rezinaga qarshilik qilib, sekin orqaga qayting.',
    ],
    cues: ['Tepada belni egmang — harakat tosdan.', 'Pastda ham rezina tarang qolsin.'],
    breathing: BREATH_PRESS,
    mistakes: [M_KNEEL_ARCH, M_BAND_SLACK],
    benefits: [GLUTE_BACK_BEN, GLUTE_POSTURE],
    safety: {
      risk: 1,
      why: 'Tizzada turib, yengil rezina bilan — xavf past.',
      joints: [KNEE_KNEEL, THRUST_BACK],
      check: [C.band, KNEE_PAD],
      stop: [S.back],
    },
  },

  'banded-romanian-deadlift': {
    setup: ['Uzun halqa rezinaga ikki oyoq bilan chiqing, ikkinchi uchini ikki qo‘lda ushlang.', 'Oyoqlar tos kengligida, tizzalar yengil bukik.'],
    steps: ['Tosni orqaga olib, qo‘llarni son bo‘ylab pastga sirg‘antiring.', 'Son orqasi tortilguncha engashing — bel tekis.', 'Tosni oldinga itarib, tik turing.'],
    cues: ['Rezina oyoqlarga yaqin.', HINGE_STOP, 'Bu engashish, o‘tirish emas — tizzalar deyarli bukilmaydi.'],
    breathing: BREATH_PULL,
    mistakes: [M_ROUND, M_HINGE_SQUAT],
    benefits: [HAM_BEN, { id: 'backHealth', text: 'Engashish texnikasini yengil yuk bilan o‘rgatadi — isinish uchun ham qulay.' }],
    safety: {
      risk: 1,
      why: 'Yengil rezina bilan — xavf past; asosiy xato — belni dumaloqlash.',
      joints: [BACK_HINGE_LIGHT],
      check: [C.band, BAND_FOOT],
      stop: [S.back],
    },
  },

  'banded-seated-hip-abduction': {
    setup: ['Skameyka yoki stulga o‘tiring, mini-rezina tizzalar atrofida.', 'Oyoqlar polda tos kengligida, gavda tik.'],
    steps: [
      'Dumbani qisib, tizzalarni rezinaga qarshi tashqariga iting.',
      'Eng chekka nuqtada bir lahza ushlang.',
      'Tizzalarni sekin boshlang‘ich holatga qaytaring — rezina tarang qolsin.',
    ],
    cues: ['Orqaga og‘ilmang, silkitmang.', 'Nazoratli harakatga imkon beradigan rezina tanlang.'],
    breathing: BREATH_KNEE_OPEN,
    mistakes: [M_LEAN_BACK, M_BAND_FAST],
    benefits: [ABD_BEN, GLUTE_POSTURE],
    safety: {
      risk: 1,
      why: 'O‘tirib, yengil rezina bilan — xavf juda past.',
      joints: [HIP_ABD],
      check: [C.band],
      stop: [S_HIP_OUT],
    },
  },

  'banded-squat': {
    setup: [MINI_KNEES, 'Oyoqlar yelka kengligida, uchlari biroz tashqariga.'],
    steps: ['Tizzalarni rezinaga qarshi tashqariga itarib, pastga o‘tiring.', 'Son polga parallel yoki pastroq bo‘lguncha tushing.', 'Tovon bilan itarib turing.'],
    cues: ['Butun takror davomida tizzalar tashqariga.', 'Ko‘krak tik, bel tekis.'],
    breathing: BREATH_BRACE,
    mistakes: [M_KNEES_IN_BAND, M_SQ_HEELS, M_SQ_HALF],
    benefits: [LEG_JOINTS, ABD_BEN],
    safety: {
      risk: 1,
      why: 'O‘z vazni va yengil rezina bilan — xavf past; rezina tizzalar holatini o‘rgatadi.',
      joints: [KNEE_SQUAT],
      check: [C.band],
      stop: [S.knee],
    },
  },

  'banded-standing-curl': {
    setup: [
      'Rezinani bir to‘piqqa iling, ikkinchi uchini tayanch oyoq ostiga yoki oldingi mahkam nuqtaga mahkamlang.',
      'Tik turing, tayanch tizza yengil bukik; kerak bo‘lsa biror narsani ushlang.',
    ],
    steps: [
      'Sonni qimirlatmay, tovonni dumbaga tomon orqaga va yuqoriga buking.',
      'Tepada son orqasini qising.',
      'Nazorat bilan to‘liq cho‘zilguncha tushiring; bir tomonni tugatib, almashtiring.',
    ],
    cues: ['Faqat boldir harakatlanadi — son joyida.', 'Tushishni nazorat qila olmasangiz — yengilroq rezina oling.'],
    breathing: BREATH_PULL,
    mistakes: [M_HIP_SWING, M_CURL_JERK],
    benefits: [HAM_BEN, UNI_BEN],
    safety: {
      risk: 1,
      why: BAND_LOW_WHY,
      joints: [],
      check: [C.band, 'Yonida devor yoki stul — muvozanat uchun.'],
      stop: [S.ham],
    },
  },

  'banded-standing-hip-abduction': {
    setup: ['Mini-rezinani to‘piqlarga yoki tizzadan biroz yuqoriga taqing.', 'Tik turing, tizzalar yengil bukik, qorin qotgan.'],
    steps: [
      'Og‘irlikni bir oyoqqa o‘tkazing, gavda barqaror.',
      'Erkin oyoqni sekin yonga oching — harakat sondan.',
      'Nazorat bilan qaytaring; bir tomonni tugatib, almashtiring.',
    ],
    cues: ['Gavda tik — yonga og‘ilmang.', BAND_TAUT],
    breathing: BREATH_LEG_LIFT,
    mistakes: [M_ABD_LEAN, M_SWING, M_ABD_TOE],
    benefits: [ABD_BEN, STEP_BAL_BEN],
    safety: {
      risk: 1,
      why: 'Yengil rezina bilan — xavf juda past; asosiy xato — gavdani yonga egish.',
      joints: [HIP_ABD],
      check: [C.band],
      stop: [S_HIP_OUT],
    },
  },

  'banded-standing-hip-adduction': {
    setup: [
      'Uzun rezinani mahkam tayanchga to‘piq balandligida bog‘lang.',
      'Tayanchga yonboshlab turing, unga yaqin oyoqni halqaga kiriting va rezina tarang bo‘ladigan masofaga chiqing.',
    ],
    steps: [
      'Tayanch oyoq yengil bukik, gavda tik.',
      'Ishlayotgan oyoqni tana oldidan tayanch oyoq tomonga torting.',
      'Sekin qaytaring; bir tomonni tugatib, almashtiring.',
    ],
    cues: ['Faqat ishlayotgan oyoq harakatlanadi.', 'Qaytishni sekin bajaring — son ichi cho‘ziladi.'],
    breathing: BREATH_LEG_PULL,
    mistakes: [M_ADD_TWIST, M_SWING],
    benefits: [ADD_BEN, UNI_BEN],
    safety: {
      risk: 1,
      why: BAND_LOW_WHY,
      joints: [HIP_ADD],
      check: [C.band],
      stop: [S_GROIN],
    },
  },

  'banded-sumo-walk': {
    setup: ['Mini-rezinani boldirlarga, to‘piqdan biroz yuqoriga taqing.', 'Oyoqlar yelkadan kengroq — chorak o‘tirish holatiga tushing.'],
    steps: [
      'Yonga keng qadam tashlang — rezina tarang.',
      'Ikkinchi oyoqni faqat qisman yaqinlashtiring, rezina bo‘shamasin.',
      'Belgilangan masofagacha yuring, so‘ng ikkinchi oyoq bilan boshlab qayting.',
      'Butun set davomida pastda qoling.',
    ],
    cues: ['Qadamlar kichik va nazoratli, oyoq uchlari biroz tashqariga.', 'Qadamlar orasida tik turmang.'],
    breathing: BREATH_STEADY,
    mistakes: [M_KNEES_IN_BAND, M_STAND_UP],
    benefits: [ABD_BEN, LEG_JOINTS],
    safety: {
      risk: 1,
      why: 'Yengil rezina bilan — xavf juda past; atrofda bo‘sh joy kerak.',
      joints: [KNEE_SQUAT],
      check: [C.band, 'Yon tomonda 4–5 m bo‘sh joy.'],
      stop: [S.knee],
    },
  },

  'banded-terminal-knee-extension': {
    setup: [
      'Uzun rezinani mahkam tayanchga tizza balandligida bog‘lang.',
      'Halqaga kirib, rezinani bir tizza orqasiga qo‘ying va tizza yengil bukilguncha orqaga chiqing.',
    ],
    steps: ['Son oldini qisib, tizzani rezinaga qarshi to‘liq yozing.', 'To‘liq yozilganda bir lahza qising.', 'Sekin qaytaring; bir tomonni tugatib, almashtiring.'],
    cues: ['Tovon polda qoladi.', 'Faqat tizza harakatlanadi — tos joyida.'],
    breathing: 'Tizzani yozayotganda nafas chiqaring, bukayotganda nafas oling.',
    mistakes: [M_TKE_HEEL, M_TKE_HIP],
    benefits: [
      { id: 'joints', text: 'Tizza qopqog‘ini ushlab turuvchi son oldi ichki qismini kuchaytiradi — tizza reabilitatsiyasida qo‘llanadi.' },
      UNI_BEN,
    ],
    safety: {
      risk: 1,
      why: 'Yengil rezina, kichik amplituda — xavf juda past.',
      joints: [TKE_KNEE],
      check: [C.band],
      stop: [S.knee],
    },
  },

  'single-leg-box-squat': {
    setup: [
      'Tizza balandligidagi mahkam quti yoki skameykaga orqa o‘girib turing.',
      'Og‘irlikni bir oyoqqa o‘tkazing, ikkinchisini oldinga ko‘taring; qo‘llar oldinga cho‘zilgan.',
    ],
    steps: [
      'Tosni orqaga olib, tayanch tizzani bukib, qutiga nazorat bilan tushing.',
      'Qutiga yengil o‘tiring — «yiqilmang», erkin oyoq poldan yuqorida.',
      'Butun oyoq kafti bilan itarib, tik turing.',
      'Takrorlardan so‘ng oyoqni almashtiring.',
    ],
    cues: ['Baland qutidan boshlang, kuch oshgani sari pasaytiring.', 'Tizza oyoq uchi yo‘nalishida, tovon polda.', 'Qo‘llar muvozanat yuki vazifasini bajaradi.'],
    breathing: BREATH_BRACE,
    mistakes: [M_BOX_DROP, M_SQ_KNEES, M_SQ_HEELS],
    benefits: [PISTOL_BEN, UNI_BEN],
    safety: {
      risk: 2,
      why: 'Bir oyoqda o‘tirish: quti chuqurlikni cheklaydi, lekin tizza va muvozanat asosiy xavf bo‘lib qoladi.',
      joints: [KNEE_PISTOL],
      check: ['Quti mahkam, sirpanmaydi; balandligi tizza sathida.'],
      bail: 'Qiyin bo‘lsa qutiga o‘tiring va ikki oyoq bilan turing.',
      failure: 'form',
      stop: [S.knee],
    },
  },

  'band-pull-through': {
    setup: [
      'Rezinani pol sathida mahkam bog‘lang va unga orqa o‘girib turing: rezina oyoqlar orasidan o‘tib, uchi ikki qo‘lda.',
      'Rezina tarang bo‘lguncha oldinga yuring; oyoqlar yelka kengligida, tizzalar yengil bukik.',
    ],
    steps: [
      'Tosni orqaga olib, bel tekis holda sondan bukiling — qo‘llar oyoqlar orasidan pastga tushadi.',
      'Tosni oldinga itarib, dumbani qisib tik turing — qo‘llar tos oldiga ko‘tariladi.',
      'Tepada orqaga og‘ilmay to‘xtang va nazorat bilan qayta bukiling.',
    ],
    cues: [HINGE_CUE, 'Tepada rezina bo‘shasa — tayanchdan uzoqroq turing.', 'Tepada tik turing — orqaga og‘ilmang.'],
    breathing: BREATH_PULL,
    mistakes: [M_ROUND, M_TOP_LEAN, M_HINGE_SQUAT],
    benefits: [GLUTE_BACK_BEN, HINGE_POSTURE],
    safety: {
      risk: 1,
      why: 'Yengil rezina orqadan tortadi — bo‘g‘imlarga yengil engashish mashqi. Asosiy xato — belni dumaloqlash.',
      joints: [BACK_HINGE_LIGHT],
      check: [C.band],
      stop: [S.back],
    },
  },

  'stability-ball-hip-bridge': {
    setup: ['Chalqancha yoting, ikki oyoqni fitbol ustiga qo‘ying.', 'Qo‘llar yonda, kaftlar polga.'],
    steps: [
      'Dumbani qisib, tovonlarni fitbolga bosib tosni ko‘taring.',
      'Tepada yelkadan tizzagacha bir chiziq.',
      'Tosni nazorat bilan tushiring — fitbol dumalab ketmasin.',
    ],
    cues: ['Oyoqlarni fitbolga to‘g‘ri pastga bosing — u siljishga harakat qiladi.', 'Tana bir chiziqqa yetganda to‘xtang.'],
    breathing: BREATH_PRESS,
    mistakes: [M_THRUST_ARCH, M_HIP_TWIST],
    benefits: [GLUTE_BACK_BEN, UNSTABLE_CORE_BEN],
    safety: {
      risk: 1,
      why: 'Polda yotib — yiqilish xavfi yo‘q; asosiy xato — tepada belni egish.',
      joints: [THRUST_BACK],
      check: [FITBALL_CHECK],
      stop: [S.back],
    },
  },

  'stability-ball-wall-squat': {
    setup: ['Fitbolni bel va devor orasiga qo‘ying.', 'Oyoqlarni devordan taxminan 30 sm oldinga, yelkadan biroz kengroq qo‘ying.'],
    steps: ['Pastga o‘tiring — fitbol orqa bo‘ylab yuqoriga dumalaydi.', 'Son polga parallel bo‘lganda to‘xtang.', 'Tovon bilan itarib turing.'],
    cues: ['Og‘irlik tovon va oyoq o‘rtasida.', 'Fitboldan uzoqlashmang — u ravon dumalasin.'],
    breathing: BREATH_BRACE,
    mistakes: [M_SQ_KNEES, M_SQ_HEELS, M_FEET_CLOSE],
    benefits: [LEG_JOINTS, { id: 'backHealth', text: 'Fitbol orqani yo‘naltiradi — o‘tirish texnikasini xavfsiz o‘rganishga qulay.' }],
    safety: {
      risk: 1,
      why: 'O‘z vazni bilan, orqa fitbolda — xavf past.',
      joints: [KNEE_SQUAT],
      check: [FITBALL_CHECK],
      stop: [S.knee],
    },
  },

  'standing-leg-curl': {
    setup: [
      'Trenajyorni valik boldir orqasida, tovondan biroz yuqorida bo‘ladigan qilib moslang; unga qarab turib tutqichlarni ushlang.',
      'Og‘irlikni tayanch oyoqqa o‘tkazing, tos to‘g‘ri, gavda tik.',
    ],
    steps: [
      'Ishlayotgan tizzani bukib, tovonni dumbaga tomon imkon qadar yuqori torting.',
      'Bir lahza to‘xtab, son orqasini qising.',
      'Oyoq deyarli to‘g‘ri bo‘lguncha sekin tushiring — yuk pastga tegmasin; takrorlardan so‘ng almashtiring.',
    ],
    cues: ['Son joyida, tos to‘g‘ri — tos orqaga silkinsa, vazn og‘ir.', 'Tushirish ko‘tarishdan ikki barobar sekin.', 'Tayanch tizza yengil bukik.'],
    breathing: BREATH_PULL,
    mistakes: [M_HIP_SWING, M_CURL_JERK],
    benefits: [HAM_BEN, UNI_BEN],
    safety: {
      risk: 1,
      why: 'Trenajyor, yuk kichik — xavf past; asosiy xato — tosni silkitib, belni egish.',
      joints: [HAM_CURL_BACK],
      check: [C.stack, C.seat('valik tovondan biroz yuqorida, tizza trenajyor o‘qi bilan bir chiziqda')],
      bail: STACK_BAIL,
      stop: [S.ham, S.back],
    },
  },

  'trx-hamstring-curl': {
    setup: ['Chalqancha yoting, tovonlarni TRX ilmoqlariga qo‘ying, tizzalar 90° bukilgan.', 'Tosni ko‘tarib, tizzadan yelkagacha bir chiziq hosil qiling.'],
    steps: [
      'Tosni baland ushlab, oyoqlarni oldinga yozing.',
      'Tovonlarni dumbaga tomon tortib, son orqasini kuchli qising.',
      'Oyoqlarni sekin yozing — tos tushmasin.',
    ],
    cues: ['Qorin qotgan — tos osilib qolmaydi.', 'Yozishni sekin bajaring.'],
    breathing: BREATH_PULL,
    mistakes: [M_HIPS_SAG, M_CURL_JERK],
    benefits: [HAM_BEN, { id: 'core', text: 'Tosni havoda ushlash dumba va qorinni ham ishlatadi.' }],
    safety: {
      risk: 1,
      why: 'Polda yotib — xavf past; charchaganda son orqasi tortishib qolishi mumkin.',
      joints: [TRX_CURL_BACK],
      check: [TRX_ANCHOR, 'Ilmoqlar poldan 20–30 sm balandda.'],
      stop: [S.ham, S.back],
    },
  },

  'trx-lunge': {
    setup: ['TRX’ga orqa o‘girib turing, qo‘llar belda yoki muvozanat uchun erkin.', 'Bir oyoq ustini TRX ilmoqlariga qo‘yib, uni orqaga cho‘zing.'],
    steps: [
      'Qorinni qotirib, gavda tik holda old tizzani bukib pastga tushing.',
      'Old son polga parallel yoki biroz pastroq bo‘lguncha tushing.',
      'Old tovon bilan itarib, oyoqni yozing.',
      'Bir tomonni tugatib, oyoqni almashtiring.',
    ],
    cues: ['Old tizza oyoq uchi yo‘nalishida.', 'Tayanchdan masofa bilan qiyinlikni o‘zgartiring.', 'Tushishni sekin bajaring.'],
    breathing: BREATH_BRACE,
    mistakes: [M_LUNGE_KNEE, M_LUNGE_LEAN, M_LUNGE_SHORT],
    benefits: [SPLIT_BAL_BEN, UNI_BEN],
    safety: {
      risk: 2,
      why: 'Orqa oyoq osilib turadi: muvozanat yo‘qolishi va oyoqning ilmoqdan chiqib ketishi asosiy xavf.',
      joints: [KNEE_BULG],
      check: [TRX_ANCHOR, 'Avval yuksiz bolgarcha split-o‘tirishni o‘zlashtiring.'],
      bail: 'Muvozanat yo‘qolsa orqa oyoqni ilmoqdan chiqarib, polga qo‘ying.',
      stop: [S.knee],
    },
  },

  'trx-pistol-squat': {
    setup: ['TRX tutqichlarini ikki qo‘lda ushlab, qo‘llar tik holda tayanchga qarab turing.', 'Bir oyoqni oldinga cho‘zib, poldan ko‘taring.'],
    steps: [
      'Tosni orqaga olib, tayanch tizzani bukib, imkon qadar chuqur tushing.',
      'Ko‘krak tik; TRX muvozanat va yordam uchun.',
      'Tovon bilan itarib, oyoqni to‘liq yozib turing.',
      'Bir tomonni tugatib, oyoqni almashtiring.',
    ],
    cues: ['Lentalar butun harakat davomida tarang.', 'Qo‘llar qancha kam tortsa — shuncha qiyin.', 'Tayanch tovon polda.'],
    breathing: BREATH_BRACE,
    mistakes: [M_PISTOL_DROP, M_SQ_KNEES, M_ARM_PULL],
    benefits: [PISTOL_BEN, UNI_BEN],
    safety: {
      risk: 1,
      why: 'TRX muvozanatni ushlab turadi — erkin «pistolet»dan xavfsizroq; asosiy yuk tizzada.',
      joints: [KNEE_PISTOL],
      check: [TRX_ANCHOR, TRX_EVEN],
      bail: 'Qiyin bo‘lsa lentalarga ko‘proq tayaning yoki erkin oyoqni polga qo‘ying.',
      stop: [S.knee],
    },
  },

  'trx-squat': {
    setup: [
      'TRX’ga qarab turing, tutqichlarni kaftlar bir-biriga qaragan holda ushlang, qo‘llar tik.',
      'Biroz orqaga og‘iling, tana tik, oyoqlar yelka kengligida.',
    ],
    steps: [
      'Tosni orqaga olib, tizzalarni bukib, stulga o‘tirgandek tushing.',
      'Son polga parallel yoki qulay chuqurlikkacha tushing — lentalar tarang.',
      'Tovonlar bilan itarib, tos va tizzalarni to‘liq yozing.',
    ],
    cues: ['Ko‘krak tik, nigoh oldinga.', 'Tizzalarni biroz tashqariga iting.', 'TRX tushish va turishni yengillashtiradi — yangi boshlovchilar uchun qulay.'],
    breathing: BREATH_BRACE,
    mistakes: [M_SQ_KNEES, M_SQ_HEELS, M_ARM_PULL],
    benefits: [LEG_JOINTS, { id: 'longevity', text: 'Yordam bilan o‘tirib-turish — kuchi kam yoki tizzasi og‘riydiganlar uchun xavfsiz boshlanish.' }],
    safety: {
      risk: 1,
      why: 'TRX tana og‘irligining bir qismini oladi — xavf past.',
      joints: [KNEE_SQUAT],
      check: [TRX_ANCHOR, TRX_EVEN],
      stop: [S.knee],
    },
  },
};
