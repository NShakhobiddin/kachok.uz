// Data: RepDB (repdb.co). Katalog 16-guruh matnlari: son va dumba 2/4 (docs/mashqlar-katalogi-tz.md, 3.2 va 8-bo‘limlar).
import type { Mistake } from '../../types';
import { BREATH_BRACE, BREATH_PRESS } from '../exerciseText';
import { C, FALL_BAIL, S } from '../safetyText';
import type { JointRisk } from '../safety';
import {
  ABD_BEN,
  ADD_BEN,
  BACK_BEN,
  BACK_HINGE_LIGHT,
  BREATH_STEP,
  BULG_CHECK,
  GLUTE_BACK_BEN,
  GLUTE_POSTURE,
  HAM_BEN,
  HIP_ABD,
  HIP_ADD,
  HIP_BULG,
  HIP_SQUAT,
  KB_HANDLE,
  KNEE_BULG,
  KNEE_LUNGE,
  KNEE_PISTOL,
  KNEE_SQUAT,
  LEG_JOINTS,
  LEG_MET,
  LP_BACK,
  LP_BAIL,
  LP_HIP,
  LP_JOINT_BEN,
  LP_KNEE,
  LP_SEAT,
  LP_STOPS,
  LP_WHY,
  LUNGE_SPACE,
  LUNGE_WHY,
  M_ABD_LEAN,
  M_ABD_TOE,
  M_ADD_TWIST,
  M_HINGE_SQUAT,
  M_KNEE_FLOOR,
  M_LP_BUTT,
  M_LP_LOCK,
  M_LUNGE_KNEE,
  M_LUNGE_LEAN,
  M_LUNGE_SHORT,
  M_PISTOL_DROP,
  M_ROUND,
  M_SIDE_LEAN,
  M_SLRDL_HIP,
  M_SQ_HALF,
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
  PISTOL_WHY,
  REV_LUNGE_BEN,
  S_GROIN,
  S_HIP_OUT,
  SLRDL_BACK,
  SLRDL_CHECK,
  SLRDL_WHY,
  SPLIT_BAL_BEN,
  SQUAT_FOOT,
  SQUAT_KNEES,
  STEP_BAIL,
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
  UNI_CORE_BEN,
  WRIST_KB,
} from './common';
import type { CatText } from './types';

/* ---------- shu guruh uchun umumiy bo‘laklar ---------- */
const GOBLET = 'Giryani dastasining ikki yonidan («shoxlaridan») ushlab, ko‘krak oldida tuting; tirsaklar pastga qaragan.';
const GOBLET_BAIL = 'Giryani oyoqlar orasiga, polga qo‘ying — oyoq ustiga emas.';
const KB_FALL_BAIL = 'Muvozanat yo‘qolsa giryani oldinga, polga qo‘yib yuboring va ikki oyoqda turing — ushlab qolishga urinmang.';
const KB_FROM_FLOOR = 'Giryani poldan bel tekis holda, o‘tirib oling.';

const PISTOL_STEPS = [
  'Tosni orqaga olib, tayanch tizzani sekin buking; erkin oyoq oldinga cho‘zilgan, poldan yuqorida.',
  'Dumba tovonga yaqinlashguncha yoki son polga parallel bo‘lguncha tushing.',
  'Tovon bilan itarib, oyoqni to‘liq yozib turing.',
  'Bir tomonni tugatib, oyoqni almashtiring.',
];
const PISTOL_ANKLE = 'To‘piq qattiq bo‘lsa, tovon ostiga yupqa disk qo‘ying.';

const SLRDL_STEPS = [
  'Tayanch son bo‘g‘imidan bukiling: tos orqaga ketadi, erkin oyoq orqaga cho‘ziladi.',
  'Ikkala son suyagi polga qaragan — tos yonga ochilmaydi.',
  'Yukni tayanch oyoq panjasiga tomon, son orqasi tortilguncha tushiring.',
  'Tosni oldinga itarib, nazorat bilan tik turing; bir tomonni tugatib, almashtiring.',
];
const SLRDL_CUES = ['Kutganingizdan yengilroq boshlang — muvozanat cheklaydi, kuch emas.', 'Nigoh 1–2 m oldindagi bitta nuqtada.', 'Burilib ketsangiz — to‘xtab, amplitudani qisqartiring.'];
const SLRDL_FREE = 'Bo‘sh qo‘l muvozanat uchun yonda, erkin oyoq poldan biroz yuqorida.';
const SLRDL_BAIL = 'Muvozanat yo‘qolsa erkin oyoqni darhol polga qo‘ying; yukni oyoq ustiga emas, yonga tushiring.';

const REV_STEPS = [
  'Bir oyoqni orqaga uzun qadam bilan qo‘ying.',
  'Orqa tizzani nazorat bilan polga tomon tushiring — old son polga parallel.',
  'Old tovon bilan itarib, oyoqni joyiga qaytaring.',
  'Bir tomonni tugatib yoki navbatma-navbat oyoqni almashtiring.',
];
const REV_WHY = 'Orqaga qadam: muvozanat oson tiklanadi, old tizzaga yuklama oldinga hamladan kam.';

const LP_RELEASE = 'Platformani biroz itarib, yon to‘xtatgichlarni oching.';
const LP_LOWER = 'Tizza va tosni bukib, platformani nazorat bilan tos o‘rindiqdan uzilmaydigan nuqtagacha tushiring.';
const LP_PRESS = 'Butun oyoq kafti bilan itarib, oyoqlarni yozing — tizza qulflanmaydi.';
const LP_RACK = 'Oxirgi takrordan so‘ng to‘xtatgichlarni yopib, platformani joyiga qo‘ying.';

const CUFF = 'Manjet to‘piqqa mahkam taqilgan, karabin halqaga to‘liq kirgan.';
const CABLE_HIP_WHY = 'Yengil yuk, bir oyoqda turib: asosiy xavf — sirpanish va silkitib chov yoki son paylarini tortib olish.';
const CABLE_HIP_BAIL = 'Oyoqni sekin pastga qaytaring; muvozanat yo‘qolsa ramani mahkam ushlang.';
const BREATH_LEG_LIFT = 'Oyoqni ko‘tarayotganda nafas chiqaring, qaytarayotganda nafas oling.';

const M_GOBLET_AWAY: Mistake = { title: 'Giryani ko‘krakdan uzoqlashtirish', why: 'Yuk oldinga ketib, gavda egiladi va bel zo‘riqadi.', fix: 'Girya ko‘krakka tegib tursin.' };
const M_ROT_KNEE: Mistake = { title: 'Tizza bilan burilish', why: 'Old tizza buralib, paylariga yonlama bosim tushadi.', fix: 'Old tizza joyida; burilish faqat ko‘krak va tosdan.' };
const M_ROT_SWING: Mistake = { title: 'Giryani silkitib burish', why: 'Inersiya belni buraydi, muvozanat yo‘qoladi.', fix: 'Sekin, nazorat bilan buring; yengilroq girya oling.' };
const M_TOP_LEAN: Mistake = { title: 'Tepada orqaga og‘ish', why: 'Dumba qisilishi o‘rniga bel egiladi, bo‘g‘imchalar siqiladi.', fix: 'Tepada tik turing: tos oldinga, qovurg‘alar pastda.' };
const M_RACK_LOOSE: Mistake = { title: 'Girya yelkadan uzoqlashadi', why: 'Tirsak tushib, girya bilakni bukadi va gavdani oldinga tortadi.', fix: 'Tirsakni ko‘krakka yaqin, mushtni to‘g‘ri tuting.' };
const M_LP_HEEL: Mistake = { title: 'Tovonni platformadan uzish', why: 'Itarish oyoq uchiga o‘tib, tizzaga bosim oshadi.', fix: 'Butun oyoq kafti platformada; tovon bilan iting.' };
const M_BOX_DROP: Mistake = { title: 'Qutiga «yiqilib» o‘tirish', why: 'Qorin tarangligi yo‘qoladi, umurtqa zarba oladi.', fix: 'Qutiga faqat yengil teging va darhol turing.' };
const M_BOX_ROCK: Mistake = { title: 'Turishda oldinga tebranish', why: 'Inersiya ishlaydi, og‘irlik oyoq uchiga o‘tib tizzaga bosim oshadi.', fix: 'Oyoq kafti o‘rtasi bilan iting, gavdani silkitmang.' };
const M_COSSACK_DEEP: Mistake = { title: 'Haddan chuqur tushish', why: 'Pastda bel dumaloqlanib, son ichki paylari zo‘riqadi.', fix: 'Ko‘krak tik va tovon polda qoladigan chuqurlikkacha tushing.' };

const ROT_BACK: JointRisk = {
  at: 'lowerBack',
  how: 'Yuk bilan keskin burilish bel bo‘g‘imchalari va disklarini buraydi.',
  mod: 'Burilishni kichraytiring, girya ko‘krakka yaqin; og‘riq bo‘lsa — burilishsiz orqaga hamla.',
};
const COSSACK_HIP: JointRisk = {
  at: 'hip',
  how: 'Keng va chuqur yon o‘tirishda tos-son bo‘g‘imi va son ichki paylari eng chekka nuqtagacha cho‘ziladi.',
  mod: 'Tavsiya etilmaydi: yonga qadam bilan yarim o‘tirish yoki oyoqlar keng holda oyoq press — amplituda nazoratli.',
};

export const TEXT: Record<string, CatText> = {
  'dumbbell-pistol-squat': {
    setup: ['Har qo‘lda bittadan yengil gantel, qo‘llar yonda.', 'Bir oyoqda tik turing, ikkinchisini oldinga cho‘zib, poldan ko‘taring.'],
    steps: PISTOL_STEPS,
    cues: ['Avval yuksiz «pistolet»ni o‘rganing — gantel faqat keyin.', 'Gantellar pastga osilib turadi, ko‘krak tik.', PISTOL_ANKLE],
    breathing: BREATH_BRACE,
    mistakes: [M_PISTOL_DROP, M_SQ_KNEES, M_SQ_HEELS],
    benefits: [PISTOL_BEN, UNI_BEN],
    safety: {
      risk: 2,
      why: PISTOL_WHY,
      joints: [KNEE_PISTOL],
      check: [PISTOL_CHECK],
      bail: FALL_BAIL,
      failure: 'form',
      stop: [S.knee],
    },
  },

  'one-arm-single-leg-dumbbell-romanian-deadlift': {
    setup: ['Bir oyoqda turing, gantel tayanch oyoqqa qarama-qarshi qo‘lda.', SLRDL_FREE],
    steps: SLRDL_STEPS,
    cues: SLRDL_CUES,
    breathing: BREATH_BRACE,
    mistakes: [M_SLRDL_HIP, M_ROUND, M_HINGE_SQUAT],
    benefits: [HAM_BEN, UNI_CORE_BEN],
    safety: {
      risk: 2,
      why: SLRDL_WHY,
      joints: [SLRDL_BACK],
      check: [SLRDL_CHECK],
      bail: SLRDL_BAIL,
      failure: 'form',
      stop: [S.ham, S.back],
    },
  },

  'db-reverse-lunge': {
    setup: ['Har qo‘lda bittadan gantel, qo‘llar yonda; oyoqlar tos kengligida.'],
    steps: REV_STEPS,
    cues: ['Old tizza oyoq uchi yo‘nalishida.', 'Gavda tik — oldinga engashmang.', 'Orqa tizzani polga yumshoq yaqinlashtiring, urmang.'],
    breathing: BREATH_BRACE,
    mistakes: [M_LUNGE_LEAN, M_LUNGE_KNEE, M_KNEE_FLOOR],
    benefits: [SPLIT_BAL_BEN, REV_LUNGE_BEN],
    safety: {
      risk: 1,
      why: REV_WHY,
      joints: [KNEE_LUNGE],
      check: [LUNGE_SPACE],
      bail: FALL_BAIL,
      stop: [S.knee],
    },
  },

  'kb-goblet-squat': {
    setup: [GOBLET, 'Oyoqlar yelka kengligidan biroz kengroq, uchlari biroz tashqariga.'],
    steps: ['Qorinni qotirib, tos va tizzalarni bukib pastga o‘tiring.', 'Girya ko‘krakka yaqin, gavda tik; tirsaklar tizzalar orasiga tushadi.', 'Butun oyoq kafti bilan itarib turing.'],
    cues: [SQUAT_KNEES, 'Pastda tizzalarni tashqariga iting.', SQUAT_FOOT],
    breathing: BREATH_BRACE,
    mistakes: [M_SQ_KNEES, M_SQ_HEELS, M_GOBLET_AWAY],
    benefits: [LEG_JOINTS, { id: 'posture', text: 'Oldindagi yuk gavdani tik ushlashni o‘rgatadi — o‘tirish texnikasini o‘rganishga qulay.' }],
    safety: {
      risk: 1,
      why: 'Yuk oldinda va yengil: gavda tik qoladi, ko‘tara olmasangiz giryani polga qo‘yasiz.',
      joints: [KNEE_SQUAT, HIP_SQUAT],
      check: [KB_HANDLE, KB_FROM_FLOOR],
      bail: GOBLET_BAIL,
      stop: [S.knee, S.hip],
    },
  },

  'kb-step-up-to-balance': {
    setup: ['Past, mahkam platforma yoki skameyka oldida turing, har qo‘lda bittadan girya.', STEP_FOOT],
    steps: STEP_STEPS,
    cues: ['Giryalar yonda osilib turadi — qo‘l bilan tortmang.', 'Muvozanatda gavda tik, tos to‘g‘ri.', 'Avval yengil girya va past platforma.'],
    breathing: BREATH_STEP,
    mistakes: [M_STEP_PUSH, M_STEP_LEAN, M_LUNGE_KNEE],
    benefits: [STEP_BAL_BEN, UNI_BEN],
    safety: {
      risk: 2,
      why: STEP_WHY,
      joints: [STEP_KNEE],
      check: STEP_CHECK,
      bail: STEP_BAIL,
      stop: [S.knee],
    },
  },

  'kettlebell-bulgarian-split-squat': {
    setup: ['Skameykaga orqa o‘girib turing, bir oyoq ustini skameykaga qo‘ying.', 'Har qo‘lda bittadan girya, qo‘llar yonda.'],
    steps: [
      'Gavda tik, qorin qotgan.',
      'Ikkala tizzani bukib pastga tushing — old tizza oyoq uchi yo‘nalishida.',
      'Old son polga parallel yoki biroz pastroq bo‘lsin, orqa tizza polga yaqin.',
      'Old tovon bilan itarib qayting; bir tomonni tugatib, almashtiring.',
    ],
    cues: ['Old oyoq skameykadan yetarlicha uzoqda — pastda noqulaylik bo‘lmasin.', 'Tushishni sekin bajaring.', 'Bitta girya bo‘lsa — old oyoqqa qarama-qarshi qo‘lda tuting.'],
    breathing: BREATH_BRACE,
    mistakes: [M_LUNGE_SHORT, M_LUNGE_LEAN, M_LUNGE_KNEE],
    benefits: [SPLIT_BAL_BEN, UNI_BEN],
    safety: {
      risk: 2,
      why: LUNGE_WHY,
      joints: [KNEE_BULG, HIP_BULG],
      check: [BULG_CHECK, KB_HANDLE],
      bail: 'Muvozanat yo‘qolsa giryalarni yon tomonga qo‘yib yuboring va orqa oyoqni polga tushiring.',
      failure: 'form',
      stop: [S.knee, S.hip],
    },
  },

  'kettlebell-goblet-lunge': {
    setup: [GOBLET, 'Tik turing, oyoqlar tos kengligida.'],
    steps: [
      'Bir oyoq bilan oldinga nazoratli qadam tashlang.',
      'Ikkala tizza taxminan to‘g‘ri burchakka bukilguncha tosni tushiring — orqa tizza poldan biroz yuqorida.',
      'Old tovon bilan itarib, boshlang‘ich holatga qayting.',
      'Bir tomonni tugatib yoki navbatma-navbat oyoqni almashtiring.',
    ],
    cues: ['Old tizza to‘piq ustida, oyoq uchi yo‘nalishida.', 'Ko‘krak tik, girya ko‘krakka tegib turadi.'],
    breathing: BREATH_BRACE,
    mistakes: [M_LUNGE_SHORT, M_LUNGE_KNEE, M_KNEE_FLOOR],
    benefits: [SPLIT_BAL_BEN, LEG_JOINTS],
    safety: {
      risk: 2,
      why: LUNGE_WHY,
      joints: [KNEE_LUNGE],
      check: [LUNGE_SPACE],
      bail: 'Muvozanat yo‘qolsa oyoqlarni yaqinlashtirib ikki oyoqda turing; giryani oldinga, polga qo‘ying.',
      stop: [S.knee],
    },
  },

  'kettlebell-hip-thrust': {
    setup: [
      'Polga o‘tirib, orqa yuqorisini skameykaga tirang; tizzalar bukilgan, oyoqlar polda.',
      'Giryani tos bukimiga qo‘ying, ostiga sochiq qo‘yib, ikki qo‘l bilan mahkam ushlang.',
    ],
    steps: ['Qorinni qotirib, tovonlar bilan itarib tosni ko‘taring — yelkadan tizzagacha bir chiziq.', 'Tepada dumbani qattiq qising.', 'Nazorat bilan tosni pastga tushiring.'],
    cues: [THRUST_CUE, 'Tovon bilan iting; tizzalar oyoq uchlari yo‘nalishida.', 'Tushirishni sekin bajaring.'],
    breathing: BREATH_PRESS,
    mistakes: [M_THRUST_ARCH, M_THRUST_FEET, M_THRUST_HALF],
    benefits: [GLUTE_BACK_BEN, GLUTE_POSTURE],
    safety: {
      risk: 1,
      why: 'Yengil yuk, past balandlik — xavf past. Asosiy xato — tepada belni egish; girya tos ustida dumalab ketmasin.',
      joints: [THRUST_BACK],
      check: [THRUST_BENCH, 'Girya ostida sochiq yoki yostiq, ikki qo‘l bilan ushlangan.'],
      bail: 'Tosni polga tushiring va giryani yonga dumalatib oling.',
      stop: [S.back],
    },
  },

  'kettlebell-pistol-squat': {
    setup: ['Giryani ikki qo‘l bilan ko‘krak oldida ushlang.', 'Bir oyoqda tik turing, ikkinchisini oldinga cho‘zib, poldan ko‘taring.'],
    steps: PISTOL_STEPS,
    cues: ['Tushayotganda giryani biroz oldinga uzating — u muvozanat yuki.', 'Tayanch tovon polda qoladi.', PISTOL_ANKLE],
    breathing: BREATH_BRACE,
    mistakes: [M_PISTOL_DROP, M_SQ_KNEES, M_SQ_HEELS],
    benefits: [PISTOL_BEN, { id: 'core', text: 'Bir oyoqda chuqur o‘tirish qorin mushaklarini kuchli ishlatadi.' }],
    safety: {
      risk: 2,
      why: PISTOL_WHY,
      joints: [KNEE_PISTOL],
      check: [PISTOL_CHECK],
      bail: KB_FALL_BAIL,
      failure: 'form',
      stop: [S.knee],
    },
  },

  'kettlebell-reverse-lunge': {
    setup: [GOBLET, 'Tik turing, oyoqlar tos kengligida.'],
    steps: REV_STEPS,
    cues: ['Old boldir deyarli tik, oyoq kafti polda to‘liq.', 'Orqa tizza to‘g‘ri pastga tushadi.', 'Old tizza oyoq uchi yo‘nalishida.'],
    breathing: BREATH_BRACE,
    mistakes: [M_LUNGE_LEAN, M_LUNGE_KNEE, M_KNEE_FLOOR],
    benefits: [SPLIT_BAL_BEN, REV_LUNGE_BEN],
    safety: {
      risk: 1,
      why: REV_WHY,
      joints: [KNEE_LUNGE],
      check: [LUNGE_SPACE],
      bail: 'Muvozanat yo‘qolsa orqa oyoqni oldinga olib, ikki oyoqda turing; kerak bo‘lsa giryani polga qo‘ying.',
      stop: [S.knee],
    },
  },

  'kettlebell-rotational-lunge': {
    setup: ['Giryani ikki qo‘l bilan ko‘krak oldida ushlang, oyoqlar tos kengligida.'],
    steps: [
      'Bir oyoqni orqaga qo‘yib, ikkala tizza bukilguncha pastga tushing.',
      'Pastda gavdani old oyoq tomonga buring va giryani qo‘llar deyarli tik holda shu tomonga olib boring.',
      'Gavdani o‘rtaga qaytaring va old tovon bilan itarib tik turing.',
      'Bir tomonni tugatib, oyoqni almashtiring.',
    ],
    cues: ['Burilish gavda va tosdan — tizzadan emas.', 'Old tizza to‘piq ustida, joyidan qimirlamaydi.', 'Ko‘krak tik; yengil girya bilan boshlang.'],
    breathing: 'Pastga tushayotganda nafas oling, burilishda va turayotganda chiqaring.',
    mistakes: [M_ROT_KNEE, M_ROT_SWING, M_LUNGE_LEAN],
    benefits: [{ id: 'core', text: 'Oyoqlar bilan birga qorin yon mushaklari burilishda ishlaydi.' }, SPLIT_BAL_BEN],
    safety: {
      risk: 2,
      why: 'Bir oyoqda pastda turib gavdani burish: muvozanat yo‘qolishi, bel va tizzaning buralishi asosiy xavf.',
      joints: [KNEE_LUNGE, ROT_BACK],
      check: [LUNGE_SPACE, 'Avval yuksiz yoki juda yengil girya bilan sinang.'],
      bail: 'Muvozanat yo‘qolsa giryani ko‘krakka tortib, ikki oyoqda turing; yiqilayotgan bo‘lsangiz giryani yonga qo‘yib yuboring.',
      failure: 'form',
      stop: [S.knee, S.back],
    },
  },

  'kettlebell-squat': {
    setup: ['Oyoqlar yelka kengligida, giryani ikki qo‘l bilan dastasidan ushlang — u oyoqlar orasida osilib turadi.'],
    steps: ['Qorinni qotirib, ko‘krakni tik tuting.', 'Tos va tizzalarni bukib pastga o‘tiring — girya tanaga yaqin, oyoqlar orasidan pastga tushadi.', 'Butun oyoq kafti bilan itarib turing.'],
    cues: ['Girya qarshi og‘irlik bo‘lib, chuqurroq o‘tirishga yordam beradi.', SQUAT_KNEES, 'Ko‘krak tik, bel tekis.'],
    breathing: BREATH_BRACE,
    mistakes: [M_SQ_KNEES, M_SQ_HALF, M_SQ_HEELS],
    benefits: [LEG_JOINTS, LEG_MET],
    safety: {
      risk: 1,
      why: 'Yengil yuk qo‘lda, pastda: gavda tik qoladi, ko‘tara olmasangiz giryani polga qo‘yasiz.',
      joints: [KNEE_SQUAT],
      check: [KB_HANDLE, KB_FROM_FLOOR],
      bail: GOBLET_BAIL,
      stop: [S.knee],
    },
  },

  'kettlebell-sumo-deadlift': {
    setup: ['Oyoqlar keng, uchlari biroz tashqariga; girya oyoqlar orasida, polda.', 'Bel tekis holda tosni orqaga olib, dastani ikki qo‘l bilan ushlang.'],
    steps: [
      'Qorinni qotirib, pol bilan itarib tos va tizzalarni birga yozing.',
      'Tepada dumbani qising — bel orqaga egilmaydi.',
      'Tosni orqaga olib, giryani nazorat bilan polga qaytaring.',
    ],
    cues: ['Tizzalar oyoq uchlari tomon tashqariga yo‘naladi.', 'Pastda yelkalar tosdan yuqorida; tushib ketsa — oyoqlarni biroz toraytiring.', 'Girya tanaga yaqin.'],
    breathing: BREATH_BRACE,
    mistakes: [M_ROUND, M_SQ_KNEES, M_TOP_LEAN],
    benefits: [BACK_BEN, { id: 'longevity', text: 'Poldan og‘ir narsani xavfsiz ko‘tarish texnikasini o‘rgatadi.' }],
    safety: {
      risk: 1,
      why: 'Yuk oyoqlar orasida, tanaga yaqin — richag qisqa, o‘rganish oson. Asosiy xato — belni dumaloqlash.',
      joints: [BACK_HINGE_LIGHT],
      check: [KB_HANDLE],
      bail: 'Ko‘tara olmasangiz giryani bel tekis holda, tosni orqaga olib polga qo‘ying.',
      stop: [S.back, S.radiating],
    },
  },

  'one-arm-kettlebell-front-squat': {
    setup: [
      'Giryani bir qo‘lda yelka oldidagi tayanch holatida ushlang: girya bilak tashqarisida, tirsak ko‘krakka yaqin.',
      'Oyoqlar yelka kengligida.',
    ],
    steps: [
      'Qorinni qotirib, tos va tizzalarni bukib pastga o‘tiring.',
      'Gavda tik — yuk tomonga og‘ilmang va burilmang.',
      'Butun oyoq kafti bilan itarib turing; bir tomonni tugatib, qo‘lni almashtiring.',
    ],
    cues: ['Girya ko‘krak va bilakka zich tegib turadi.', 'Oyoqlar bilan polni «yoying» — tizzalar tashqariga.', 'Bo‘sh qo‘l muvozanat uchun yonda.'],
    breathing: BREATH_BRACE,
    mistakes: [M_SIDE_LEAN, M_SQ_KNEES, M_RACK_LOOSE],
    benefits: [UNI_CORE_BEN, LEG_JOINTS],
    safety: {
      risk: 2,
      why: 'Yuk bir tomonda, yelka oldida: gavdaning yonga og‘ishi va bilakning bukilishi asosiy xavf.',
      joints: [KNEE_SQUAT, WRIST_KB],
      check: [KB_HANDLE, 'Giryani yelkaga ikki qo‘l yordamida, bel tekis holda olib chiqing.'],
      bail: 'Ko‘tara olmasangiz giryani ikki qo‘l bilan ushlab, oyoqlar orasidan polga tushiring.',
      stop: [S.knee, S.wrist],
    },
  },

  'one-arm-single-leg-kettlebell-romanian-deadlift': {
    setup: ['Bir oyoqda turing, girya tayanch oyoqqa qarama-qarshi qo‘lda.', SLRDL_FREE],
    steps: SLRDL_STEPS,
    cues: SLRDL_CUES,
    breathing: BREATH_BRACE,
    mistakes: [M_SLRDL_HIP, M_ROUND, M_HINGE_SQUAT],
    benefits: [HAM_BEN, UNI_CORE_BEN],
    safety: {
      risk: 2,
      why: SLRDL_WHY,
      joints: [SLRDL_BACK],
      check: [SLRDL_CHECK, KB_HANDLE],
      bail: SLRDL_BAIL,
      failure: 'form',
      stop: [S.ham, S.back],
    },
  },

  'cable-standing-hip-abduction': {
    setup: ['Pastki blokka to‘piq manjetini ulab, uni blokdan uzoqroqdagi oyoqqa taqing.', 'Blokka yonboshlab turing, ramani ushlang va ikkinchi oyoqda tik turing.'],
    steps: [
      'Oyoq tik, uchi oldinga — manjetli oyoqni gavdani egmasdan yonga ko‘taring.',
      'Tepada 1 soniya to‘xtab, son yonini qising.',
      'Oyoqni sekin tushiring — og‘irlik bloki pastga tegmasin.',
      'Takrorlardan so‘ng tomonni almashtiring.',
    ],
    cues: ['Gavda tik, tos to‘g‘ri — blokdan uzoqqa og‘ilmang.', 'Balandlik emas, nazorat muhim.'],
    breathing: BREATH_LEG_LIFT,
    mistakes: [M_ABD_LEAN, M_ABD_TOE, M_SWING],
    benefits: [ABD_BEN, GLUTE_POSTURE],
    safety: {
      risk: 1,
      why: CABLE_HIP_WHY,
      joints: [HIP_ABD],
      check: [C.stack, CUFF],
      bail: CABLE_HIP_BAIL,
      stop: [S_HIP_OUT, S.hip],
    },
  },

  'cable-standing-hip-adduction': {
    setup: ['Pastki blokka to‘piq manjetini ulab, uni blokka yaqinroq oyoqqa taqing.', 'Blokka yonboshlab turing, ramani ushlang; manjetli oyoq yonga chiqib turadi.'],
    steps: [
      'Oyoq tik — manjetli oyoqni tosni burmasdan tayanch oyoq oldidan o‘tkazing.',
      'Bir lahza to‘xtab, son ichini qising.',
      'Oyoqni sekin yonga qaytaring — tros taranglikda qolsin.',
      'Takrorlardan so‘ng tomonni almashtiring.',
    ],
    cues: ['Tos va ko‘krak oldinga qaragan.', 'Nazorat qila oladigan amplituda — katta silkinishdan taranglikdagi kichik harakat yaxshi.', 'Yengil boshlang — son ichki mushaklari tez charchaydi.'],
    breathing: BREATH_LEG_LIFT,
    mistakes: [M_ADD_TWIST, M_SWING],
    benefits: [ADD_BEN, UNI_BEN],
    safety: {
      risk: 1,
      why: CABLE_HIP_WHY,
      joints: [HIP_ADD],
      check: [C.stack, CUFF],
      bail: CABLE_HIP_BAIL,
      stop: [S_GROIN, S.hip],
    },
  },

  'close-stance-leg-press': {
    setup: [LP_SEAT, 'Oyoqlarni platforma o‘rtasiga yaqin qo‘ying — oyoq uchlari va tizzalar bir yo‘nalishda.'],
    steps: [LP_RELEASE, LP_LOWER, LP_PRESS, LP_RACK],
    cues: ['Tizzalar oyoq uchlari ustidan bemalol yuradigan darajada tor turing.', 'Tovonlar platformada qoladi.'],
    breathing: BREATH_PRESS,
    mistakes: [M_LP_BUTT, M_LP_HEEL, M_LP_LOCK],
    benefits: [LP_JOINT_BEN, LEG_MET],
    safety: {
      risk: 2,
      why: LP_WHY,
      joints: [LP_KNEE, LP_BACK],
      check: [LP_STOPS, C.warm],
      bail: LP_BAIL,
      stop: [S.knee, S.back],
    },
  },

  'high-foot-leg-press': {
    setup: [LP_SEAT, 'Oyoqlarni platformaning yuqori qismiga yelka kengligida qo‘ying — oyoq uchlari tizzalar yo‘nalishida.'],
    steps: [LP_RELEASE, LP_LOWER, LP_PRESS, LP_RACK],
    cues: ['Tos o‘rindiqqa «og‘ir» bosilib turadi — chuqurlik uchun uni bukmang.', 'Butun oyoq kafti bilan iting.'],
    breathing: BREATH_PRESS,
    mistakes: [M_LP_BUTT, M_LP_LOCK, M_SQ_KNEES],
    benefits: [LP_JOINT_BEN, GLUTE_POSTURE],
    safety: {
      risk: 2,
      why: LP_WHY,
      joints: [LP_HIP, LP_BACK],
      check: [LP_STOPS, C.warm],
      bail: LP_BAIL,
      stop: [S.back, S.hip],
    },
  },

  'horizontal-leg-press': {
    setup: ['O‘rindiqqa o‘tiring, bel tayanchga tegib tursin.', 'Oyoqlarni platformaga yelka kengligida qo‘ying.'],
    steps: [
      'Butun oyoq kafti bilan itarib, oyoqlarni yozing — tizza qulflanmaydi.',
      'Tizzalarni nazorat bilan ko‘krakka tomon buking, bel o‘rindiqdan uzilmaguncha.',
      'Takrorlang; oxirida blokni sekin joyiga qaytaring.',
    ],
    cues: ['Bel o‘rindiqdan ko‘tarilmaydi.', 'Tepada tizza yengil bukik qoladi.'],
    breathing: BREATH_PRESS,
    mistakes: [M_LP_LOCK, M_LP_BUTT, M_SQ_KNEES],
    benefits: [LP_JOINT_BEN, LEG_MET],
    safety: {
      risk: 1,
      why: 'O‘tirgan holda, bel tayanchda, yuk blokda — xavf past. Asosiy xato — tizzani qulflash va tosni o‘rindiqdan uzish.',
      joints: [LP_KNEE, LP_BACK],
      check: [C.stack, LP_SEAT],
      bail: 'Ko‘tara olmasangiz tizzalarni sekin bukib, blokni nazorat bilan joyiga qaytaring.',
      stop: [S.knee, S.back],
    },
  },

  'single-leg-press': {
    setup: [LP_SEAT, 'Bir oyoqni platforma o‘rtasiga qo‘ying, ikkinchisini platformadan tashqarida, yonda tuting.'],
    steps: [
      LP_RELEASE,
      'Tizzani bukib, platformani tizza taxminan to‘g‘ri burchak bo‘lguncha tushiring.',
      'Tovon bilan itarib, oyoqni yozing — tizza qulflanmaydi.',
      'Bir tomonni tugatib, to‘xtatgichlarni yoping va oyoqni almashtiring.',
    ],
    cues: ['Oyoq kafti platformada to‘liq va o‘rtada.', 'Tizza ichkariga qulamaydi.', 'Tos o‘rindiqda to‘g‘ri — burilmaydi.'],
    breathing: BREATH_PRESS,
    mistakes: [M_SQ_KNEES, M_LP_LOCK, M_LP_BUTT],
    benefits: [UNI_BEN, LP_JOINT_BEN],
    safety: {
      risk: 2,
      why: 'Bir oyoq bilan: tizza va tos bir tomondan yuklanadi, oyoq platformadan sirpansa tizza zarba oladi.',
      joints: [LP_KNEE, LP_BACK],
      check: [LP_STOPS, 'Ikki oyoqdagi vazningizning yarmidan kamrog‘idan boshlang.'],
      bail: LP_BAIL,
      stop: [S.knee, S.back],
    },
  },

  'wide-stance-leg-press': {
    setup: [LP_SEAT, 'Oyoqlarni platformada keng, uchlarini biroz tashqariga qo‘ying — tizzalar uchlari yo‘nalishida bemalol yursin.'],
    steps: [LP_RELEASE, LP_LOWER, LP_PRESS, LP_RACK],
    cues: ['Kenglik va oyoq burchagi tos nazorat qila oladigancha — kengroq har doim yaxshi emas.', 'Tizzalar oyoq uchlari tomon harakatlanadi.'],
    breathing: BREATH_PRESS,
    mistakes: [M_SQ_KNEES, M_LP_BUTT, M_LP_LOCK],
    benefits: [ADD_BEN, LP_JOINT_BEN],
    safety: {
      risk: 2,
      why: LP_WHY,
      joints: [LP_HIP, LP_KNEE],
      check: [LP_STOPS, C.warm],
      bail: LP_BAIL,
      stop: [S.hip, S_GROIN],
    },
  },

  'box-squat': {
    setup: ['Quti yoki skameykaga orqa o‘girib turing, oyoqlar yelka kengligida.', 'Qo‘llarni muvozanat uchun oldinga cho‘zing.'],
    steps: [
      'Tosni orqaga olib, tizzalarni bukib, qutiga tomon orqaga o‘tiring.',
      'Qutiga dumba bilan yengil teging — unga «yiqilib» o‘tirmang.',
      'Oyoq kafti o‘rtasi bilan itarib turing, tepada dumbani qising.',
    ],
    cues: ['Quti balandligi — son taxminan polga parallel; harakatchanlik oshgani sari pasaytiring.', 'Og‘irlik oyoq kafti o‘rtasida.', 'Teging va turing: qutida bo‘shashmang.'],
    breathing: BREATH_BRACE,
    mistakes: [M_BOX_DROP, M_SQ_KNEES, M_BOX_ROCK],
    benefits: [LEG_JOINTS, { id: 'longevity', text: 'Stuldan turish kabi kundalik harakatni mashq qiladi — keksalikda mustaqillikni saqlaydi.' }],
    safety: {
      risk: 1,
      why: 'O‘z vazni bilan, chuqurlik quti bilan cheklangan — xavf past. Quti qimirlasa yoki unga «yiqilib» o‘tirilsa — xavf.',
      joints: [KNEE_SQUAT],
      check: ['Quti yoki skameyka mahkam, sirpanmaydi.'],
      bail: 'Qiyin bo‘lsa qutiga o‘tirib dam oling va qo‘llar yordamida turing.',
      stop: [S.knee],
    },
  },

  'cossack-squat': {
    setup: ['Oyoqlarni juda keng qo‘ying, uchlari biroz tashqariga.'],
    steps: [
      'Og‘irlikni bir oyoqqa o‘tkazib, shu tizzani bukib chuqur o‘tiring.',
      'Ikkinchi oyoq tik: tovon polda, oyoq uchi tepaga qaragan.',
      'Harakatchanlik imkon bergancha tushing, ko‘krak tik.',
      'Bukilgan oyoq bilan itarib o‘rtaga qayting va ikkinchi tomonga o‘ting.',
    ],
    cues: ['Ishlayotgan tovon polda — oyoq uchiga ko‘chmang.', 'Muvozanat qiyin bo‘lsa, ko‘krak oldida yengil yuk tuting.'],
    breathing: 'Yonga tushayotganda nafas oling, o‘rtaga qaytayotganda chiqaring.',
    mistakes: [M_SQ_HEELS, M_SQ_KNEES, M_COSSACK_DEEP],
    benefits: [{ id: 'joints', text: 'Tos-son bo‘g‘imi harakatchanligi va son ichki mushaklari egiluvchanligini oshiradi.' }, UNI_BEN],
    safety: {
      risk: 1,
      why: 'O‘z vazni bilan: asosiy xavf — son ichi va chovni haddan cho‘zish.',
      joints: [COSSACK_HIP, KNEE_SQUAT],
      check: ['Avval qisqa amplitudada, qo‘l bilan tayanchni ushlab sinab ko‘ring.'],
      bail: 'Qiyin bo‘lsa qo‘llarni polga qo‘yib tayaning va o‘rtaga qayting.',
      stop: [S_GROIN, S.knee],
    },
  },
};
