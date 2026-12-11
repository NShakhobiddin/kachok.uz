// Data: RepDB (repdb.co). Katalog 22-guruh matnlari: butun tana (docs/mashqlar-katalogi-tz.md, 3.2 va 8-bo‘limlar).
import type { BenefitId, Mistake } from '../../types';
import { S } from '../safetyText';
import type { JointRisk } from '../safety';
import {
  BREATH_CARRY,
  BREATH_STEADY,
  CARRY_BEN,
  CARRY_PATH,
  DOG_MAT,
  KB_BAIL,
  KB_DROP,
  KB_HANDLE,
  KB_OH_BAIL,
  KB_SPACE,
  KB_TAKE,
  KNEE_LUNGE,
  KNEE_SQUAT,
  LEG_MET,
  LUNGE_SPACE,
  M_HIPS_SAG,
  M_KB_ARMS,
  M_KNEE_FLOOR,
  M_LUNGE_KNEE,
  M_SIDE_LEAN,
  M_SQ_KNEES,
  OBL_BEN,
  OHP_BEN,
  OVERHEAD_OK,
  PLANK_CORE_BEN,
  REV_LUNGE_BEN,
  S_CARDIO,
  SPLIT_BAL_BEN,
  SWING_BREATH,
  UNI_CORE_BEN,
  WRIST_KB,
  WRIST_PUSH,
} from './common';
import type { CatText } from './types';

type Benefit = { id: BenefitId; text: string };

/* ---------- shu guruh uchun umumiy bo‘laklar ---------- */
const BREATH_LUNGE_PRESS = 'Hamlaga tushayotganda nafas oling, giryani itarayotganda nafas chiqaring.';
const WINDMILL_SHOULDER: JointRisk = {
  at: 'shoulder',
  how: 'Yuk bosh ustida: tirsak bukilsa yoki qo‘l tik chiziqdan chiqsa, yelka bo‘g‘imi buralib zo‘riqadi.',
  mod: 'Yengil yuk; og‘risa — yukni pastdagi qo‘lda ushlab, yuqori qo‘lni bo‘sh holda bajaring.',
};
const WINDMILL_BACK: JointRisk = {
  at: 'lowerBack',
  how: 'Tosdan emas, beldan engashish yoki umurtqani burab tushish bel disklarini zo‘riqtiradi.',
  mod: 'Tosni yonga suring, harakatni sondan boshlang; amplituda bel tekis qoladigan joygacha.',
};
const WINDMILL_WHY = 'Yuk bosh ustida, gavda engashgan: qo‘l bukilsa yoki muvozanat yo‘qolsa yuk tushishi mumkin.';
const WINDMILL_BAIL = 'Muvozanat yo‘qolsa yukni yon tomonga, tanadan uzoqqa qo‘yib yuboring va chetga chiqing — ushlashga urinmang.';
const WINDMILL_CHECK = [OVERHEAD_OK, 'Atrofda 2 m bo‘sh joy.'];
const WINDMILL_BREATH = 'Engashayotganda nafas oling, tik turayotganda nafas chiqaring.';
const M_WINDMILL_ARM: Mistake = { title: 'Qo‘lning tik chiziqdan chiqishi', why: 'Yuk yelka bo‘g‘imini burab, zo‘riqtiradi.', fix: 'Nigoh yukda, qo‘l shiftga tik.' };
const M_WINDMILL_WAIST: Mistake = { title: 'Beldan engashish', why: 'Tos qimirlamaydi — yuk bel disklariga tushadi.', fix: 'Tosni yonga suring, harakatni sondan boshlang.' };
const WINDMILL_BEN: Benefit = { id: 'joints', text: 'Yelkani yuk ostida barqaror ushlash va son harakatchanligini birga yaxshilaydi.' };
const SWING_BACK: JointRisk = {
  at: 'lowerBack',
  how: 'Silkitish beldan bukilib qilinsa yoki tepada bel orqaga egilsa, bel disklari zo‘riqadi.',
  mod: 'Avval ikki qo‘lda silkitishni o‘zlashtiring; tepada tana tik, dumba qisilgan. Og‘risa — tos ko‘tarish.',
};
const SWING_WHY = 'Ballistik harakat: beldan silkitish va yukning qo‘ldan chiqib ketishi — asosiy xavf.';
const M_SWING_SQUAT: Mistake = { title: 'O‘tirib ketish', why: 'Kuch tosdan emas, tizzadan keladi — dumba kam ishlaydi.', fix: 'Tizzalar ozgina bukiladi, harakat tosdan.' };
const M_SWING_TWIST: Mistake = { title: 'Gavdaning burilishi', why: 'Bir qo‘ldagi yuk gavdani buradi — bel zo‘riqadi.', fix: 'Yelka va tos oldinga qaragan; bo‘sh qo‘l yonda faol.' };
const SWING_HEART: Benefit = { id: 'heart', text: 'Kuch va kardio birga — yurak urishi tez ko‘tariladi.' };
const SWING_ROT_BEN: Benefit = { id: 'core', text: 'Bir qo‘ldagi yuk gavdani burishga urinadi — qorin unga qarshi ishlaydi.' };
const KB_PRESS_SHOULDER: JointRisk = {
  at: 'shoulder',
  how: 'Tepada tirsak yonga yoyilsa yoki girya bosh ortiga ketsa, yelka tepasi qisiladi.',
  mod: 'Tirsak biroz oldinda, girya quloq yonidan tepaga; og‘risa — giryani yelka oldida ushlab faqat hamla.',
};
const KB_RACK_ONE = 'Giryani bir qo‘lda yelka oldidagi tayanch holatida ushlang: girya bilak ortida, tirsak pastda.';
const LUNGE_PRESS_WHY = 'Bir oyoqda, yuk bosh ustida: muvozanat yo‘qolishi va tizzaning ichkariga qulashi asosiy xavf.';
const PLANK_SHOULDER: JointRisk = {
  at: 'shoulder',
  how: 'Yelkalar bilakdan oldinga o‘tsa yoki «cho‘ksa», tana vazni yelka oldiga tushadi.',
  mod: 'Polni itarib, yelkalarni bilak ustida ushlang; og‘risa — qadamlarni qisqartiring.',
};

export const TEXT: Record<string, CatText> = {
  'dumbbell-windmill': {
    setup: [
      'Oyoqlarni yelkadan biroz keng qo‘ying; gantelni bir qo‘lda tepaga, tirsak to‘liq yozilgan holda ko‘taring.',
      'Oyoq uchlarini gantelga teskari tomonga biroz buring; nigoh gantelda.',
    ],
    steps: [
      'Tosni gantel tomonga yonga suring va gavdani ikkinchi oyoq tomon pastga engashtiring.',
      'Bo‘sh qo‘lni oyoq ichki tomoni bo‘ylab polga cho‘zing; gantelli qo‘l tik qoladi.',
      'Tos va qiyshiq mushaklar kuchi bilan tik holatga qayting.',
      'Bir tomonni tugatib, qo‘lni almashtiring.',
    ],
    cues: ['Gantelli qo‘l doim tik, nigoh gantelda.', 'Harakat tosdan — belni dumaloqlamang.', 'Avval yengil gantel bilan o‘rganing.'],
    breathing: WINDMILL_BREATH,
    mistakes: [M_WINDMILL_ARM, M_WINDMILL_WAIST],
    benefits: [OBL_BEN, WINDMILL_BEN],
    safety: {
      risk: 2,
      why: WINDMILL_WHY,
      joints: [WINDMILL_SHOULDER, WINDMILL_BACK],
      check: WINDMILL_CHECK,
      bail: WINDMILL_BAIL,
      failure: 'form',
      stop: [S.shoulder, S.back],
    },
  },

  'one-arm-dumbbell-swing': {
    setup: ['Oyoqlar yelka kengligida, gantel oldingizda polda.', 'Tosdan engashib, bel tekis holda gantelni bir qo‘l bilan dastasidan ushlang.'],
    steps: [
      'Gantelni oyoqlar orasidan orqaga «uzating» — tos orqaga.',
      'Dumbani keskin qisib tosni oldinga chiqaring — gantel ko‘krak balandligiga ko‘tariladi.',
      'Gantel tushayotganda tosni yana orqaga suring.',
      'Bir tomonni tugatib, qo‘lni almashtiring.',
    ],
    cues: ['Kuch tosdan — qo‘l faqat ushlab turadi.', 'Yelka va tos oldinga qaragan — gavda burilmasin.', 'Tepada tana tik, dumba qisilgan.'],
    breathing: SWING_BREATH,
    mistakes: [M_KB_ARMS, M_SWING_SQUAT, M_SWING_TWIST],
    benefits: [SWING_HEART, SWING_ROT_BEN],
    safety: {
      risk: 2,
      why: SWING_WHY,
      joints: [SWING_BACK],
      check: [KB_SPACE, 'Gantel disklari qotirilgan, kaftlar quruq.'],
      bail: 'To‘xtatish: gantelni oyoqlar orasiga qaytarib, polga qo‘ying. Qo‘ldan chiqib ketayotgan bo‘lsa — qo‘yib yuboring va chetga o‘ting.',
      failure: 'form',
      stop: [S.back],
    },
  },

  'kettlebell-farmers-walk': {
    setup: ['Ikki og‘ir giryani oyoqlar yoniga qo‘ying va ular orasida turing.', 'Tosdan bukilib, bel tekis holda dastalarni mahkam ushlang va tik turing.'],
    steps: [
      'Yelkalarni pastga va orqaga tushiring, qorinni qotiring.',
      'Qisqa, nazoratli qadamlar bilan to‘g‘ri yuring.',
      'Belgilangan vaqtdan so‘ng to‘xtang va giryalarni bel tekis holda polga qo‘ying.',
    ],
    cues: ['Yelkalar bir tekis — biror tomonga qiyshaymang.', 'Dastalarni mahkam siqing; girya songa urilmasin.', 'Ushlash bo‘shasa — giryalarni oyoqdan uzoqroq, yon tomonga qo‘ying.'],
    breathing: BREATH_CARRY,
    mistakes: [
      M_SIDE_LEAN,
      { title: 'Yelkalarni oldinga yumaloqlash', why: 'Yuk kurak va bo‘yinga tushadi.', fix: 'Ko‘krakni oching, yelkalarni pastga va orqaga torting.' },
      { title: 'Giryani bukchayib olish', why: 'Og‘ir yuk dumaloq bel bilan ko‘tariladi.', fix: 'Tosdan bukilib, bel tekis holda oling va qo‘ying.' },
    ],
    benefits: [{ id: 'grip', text: 'Qo‘l siqish kuchini tez oshiradi.' }, CARRY_BEN],
    safety: {
      risk: 1,
      why: 'Yuk pastda, qo‘lda — xavf past; asosiy xavf: giryani bukchayib olish va oyoqqa tushirish.',
      joints: [
        {
          at: 'lowerBack',
          how: 'Giryani dumaloq bel bilan olish-qo‘yish yoki yonga qiyshayib yurish bel disklarini zo‘riqtiradi.',
          mod: 'Giryalarni tosdan bukilib oling; og‘ir bo‘lsa — yengilroq yuk, qisqaroq vaqt.',
        },
      ],
      check: [CARRY_PATH, KB_HANDLE],
      bail: 'Ushlash bo‘shasa giryalarni yon tomonga, oyoqdan uzoqroq qo‘ying.',
      stop: [S.back],
    },
  },

  'kettlebell-lunge-press': {
    setup: [KB_RACK_ONE, 'Tik turing, oyoqlar tos kengligida.'],
    steps: [
      'Girya qarama-qarshi tomondagi oyoq bilan oldinga qadam tashlab, hamlaga tushing — orqa tizza poldan biroz yuqorida.',
      'Old tovon bilan itarib ko‘tariling va giryani tepaga, tirsak to‘liq yozilguncha itaring.',
      'Giryani yelka oldiga tushiring va keyingi hamlaga o‘ting.',
      'Bir tomonni tugatib, qo‘lni almashtiring.',
    ],
    cues: ['Girya tomonga qiyshaymang — qorin qotgan.', 'Old tizza oyoq uchi yo‘nalishida.', 'Tepada bel egilmasin — qovurg‘alar pastda.'],
    breathing: BREATH_LUNGE_PRESS,
    mistakes: [M_SIDE_LEAN, M_LUNGE_KNEE, M_KNEE_FLOOR],
    benefits: [SPLIT_BAL_BEN, OHP_BEN],
    safety: {
      risk: 2,
      why: LUNGE_PRESS_WHY,
      joints: [KNEE_LUNGE, KB_PRESS_SHOULDER],
      check: [LUNGE_SPACE, OVERHEAD_OK],
      bail: KB_OH_BAIL,
      stop: [S.knee, S.shoulder],
    },
  },

  'kettlebell-offset-reverse-lunge-and-press': {
    setup: [KB_RACK_ONE, 'Tik turing, oyoqlar tos kengligida.'],
    steps: [
      'Girya qarama-qarshi tomondagi oyoq bilan orqaga qadam tashlab hamlaga tushing.',
      'Pastki nuqtada giryani tepaga, tirsak to‘liq yozilguncha itaring.',
      'Old tovon bilan itarib tik turing, so‘ng giryani yelka oldiga tushiring.',
      'Bir tomonni tugatib, qo‘lni almashtiring.',
    ],
    cues: ['Tos oldinga qaragan — yuk tomonga burilmang.', 'Yuk tomonga egilishga qarshi turing — qorin qotgan.', 'Orqa tizzani nazorat bilan tushiring, polga urmang.'],
    breathing: BREATH_LUNGE_PRESS,
    mistakes: [M_SIDE_LEAN, M_KNEE_FLOOR, M_LUNGE_KNEE],
    benefits: [REV_LUNGE_BEN, UNI_CORE_BEN],
    safety: {
      risk: 2,
      why: LUNGE_PRESS_WHY,
      joints: [KNEE_LUNGE, KB_PRESS_SHOULDER],
      check: [LUNGE_SPACE, OVERHEAD_OK],
      bail: KB_OH_BAIL,
      stop: [S.knee, S.shoulder],
    },
  },

  'kettlebell-turkish-get-ups': {
    setup: [KB_TAKE, 'Giryani bir qo‘lda tepaga, to‘g‘ri qo‘lda ko‘taring; shu tomondagi tizzani bukib, oyoq kaftini polga qo‘ying.'],
    steps: [
      'Nigoh giryada: qarama-qarshi tirsakka, so‘ng kaftga tayanib o‘tiring.',
      'Tosni ko‘tarib, to‘g‘ri oyoqni ostdan orqaga o‘tkazing va tizzaga tushing — hamla holati.',
      'Gavdani tiklab, old oyoq bilan itarib tik turing; girya doim tepada, qo‘l to‘liq yozilgan.',
      'Xuddi shu bosqichlar bilan teskari tartibda polga qayting.',
    ],
    cues: ['Har bosqich alohida — bu bitta harakat emas, ketma-ketlik.', 'Tik turguningizcha nigoh giryada.', 'Avval yuksiz o‘rganing, keyin yengil girya oling.'],
    breathing: 'Har bosqichda bir maromda nafas oling; holat almashganda nafas chiqaring.',
    mistakes: [
      { title: 'Giryadan ko‘z uzish', why: 'Qo‘l tik chiziqdan chiqib, girya qulashi mumkin.', fix: 'Tik turguningizcha nigoh giryada.' },
      { title: 'Shoshilish', why: 'Bosqichlar aralashib, muvozanat yo‘qoladi.', fix: 'Har holatda 1 soniya to‘xtang.' },
      { title: 'Tirsakni bukish', why: 'Yuk mushakka tushadi, girya tushib ketishi mumkin.', fix: 'Qo‘l doim to‘liq yozilgan va qulflangan.' },
    ],
    benefits: [
      { id: 'joints', text: 'Yelkani yuk ostida barcha holatlarda barqaror ushlashni o‘rgatadi.' },
      { id: 'longevity', text: 'Poldan turish ko‘nikmasi — yosh o‘tgan sari mustaqillik uchun muhim.' },
    ],
    safety: {
      risk: 2,
      why: 'Girya butun mashq davomida yuz ustida: qo‘l bukilsa yoki muvozanat yo‘qolsa girya tushishi mumkin.',
      joints: [
        {
          at: 'shoulder',
          how: 'Qo‘l to‘liq yozilmasa yoki girya yelka ustidan chiqib ketsa, yelka bo‘g‘imi zo‘riqadi.',
          mod: 'Yengil yuk, har bosqichda to‘xtash; og‘risa — faqat kaftga tayanib o‘tirishgacha bajaring.',
        },
        WRIST_KB,
      ],
      check: ['Atrofda 2 m bo‘sh joy, ostida gilam.', OVERHEAD_OK],
      bail: `Tik holatda muvozanat yo‘qolsa giryani yon tomonga qo‘yib yuboring va chetga chiqing. Yotgan holatda: ${KB_BAIL}`,
      failure: 'form',
      stop: [S.shoulder, S.wrist],
    },
  },

  'kettlebell-windmills': {
    setup: [
      'Oyoqlarni yelkadan biroz keng qo‘ying; giryani bir qo‘lda tepaga, tirsak to‘liq yozilgan holda ko‘taring.',
      'Oyoq uchlarini giryaga teskari tomonga taxminan 45° buring; nigoh giryada.',
    ],
    steps: [
      'Girya tepada qolgan holda tosni yonga suring va gavdani pastga engashtiring.',
      'Bo‘sh qo‘lni oyoq kafti tomon cho‘zing.',
      'Tosni oldinga surib, tik holatga qayting.',
      'Bir tomonni tugatib, qo‘lni almashtiring.',
    ],
    cues: ['Butun harakat davomida nigoh giryada.', 'Tosni yonga suring — umurtqani dumaloqlamang.', 'Engashish barqaror bo‘lguncha yengil girya bilan ishlang.'],
    breathing: WINDMILL_BREATH,
    mistakes: [M_WINDMILL_ARM, M_WINDMILL_WAIST],
    benefits: [OBL_BEN, WINDMILL_BEN],
    safety: {
      risk: 2,
      why: WINDMILL_WHY,
      joints: [WINDMILL_SHOULDER, WINDMILL_BACK],
      check: WINDMILL_CHECK,
      bail: WINDMILL_BAIL,
      failure: 'form',
      stop: [S.shoulder, S.back],
    },
  },

  'one-arm-kettlebell-swing': {
    setup: ['Oyoqlar yelka kengligida, girya oldingizda polda.', 'Tosdan engashib, bel tekis holda giryani bir qo‘l bilan ushlang.'],
    steps: [
      'Giryani oyoqlar orasidan orqaga «uzating».',
      'Tosni keskin oldinga chiqarib, giryani ko‘krak balandligiga silkiting.',
      'Girya o‘z og‘irligi bilan oyoqlar orasiga qaytadi — tosni orqaga suring.',
      'Bir tomonni tugatib, qo‘lni almashtiring.',
    ],
    cues: ['Yelkalar oldinga qaragan — yuk gavdani burishiga yo‘l qo‘ymang.', 'Kuch tosdan, qo‘l bilan ko‘tarmang.', 'Belni tekis tutib engashing — o‘tirmang.'],
    breathing: SWING_BREATH,
    mistakes: [M_KB_ARMS, M_SWING_SQUAT, M_SWING_TWIST],
    benefits: [SWING_HEART, SWING_ROT_BEN],
    safety: {
      risk: 2,
      why: SWING_WHY,
      joints: [SWING_BACK],
      check: [KB_SPACE, KB_HANDLE],
      bail: KB_DROP,
      failure: 'form',
      stop: [S.back],
    },
  },

  'bear-crawl': {
    setup: ['To‘rt oyoqlab turing: kaftlar yelka ostida, tizzalar tos ostida.', 'Oyoq uchlariga tiralib, tizzalarni poldan bir necha santimetr ko‘taring.'],
    steps: [
      'Bel tekis va tos past holda o‘ng qo‘l va chap oyoqni birga oldinga qo‘ying.',
      'So‘ng chap qo‘l va o‘ng oyoq bilan qadam tashlang.',
      'Bir maromda, belgilangan vaqt davomida oldinga yuring.',
    ],
    cues: ['Qarama-qarshi qo‘l va oyoq birga harakatlanadi.', 'Tizzalar past, tos chayqalmaydi.', 'Kichik qadamlar — tos yelka sathida.'],
    breathing: BREATH_STEADY,
    mistakes: [
      { title: 'Tosni tepaga ko‘tarish', why: 'Qorin ishi kamayadi, yuk yelkaga o‘tadi.', fix: 'Tosni yelka sathida, tizzalarni past ushlang.' },
      { title: 'Tosni chayqatish', why: 'Gavda barqarorligi yo‘qoladi.', fix: 'Qadamni qisqartiring, sekinroq yuring.' },
    ],
    benefits: [
      { id: 'core', text: 'Harakatda gavdani barqaror ushlashni o‘rgatadi — qorin va yelka birga ishlaydi.' },
      { id: 'heart', text: 'Uzoqroq yurilsa yurak urishi ham ko‘tariladi.' },
    ],
    safety: {
      risk: 1,
      why: 'O‘z vazni bilan — xavf past; bilak va yelkaga tayanch yuklama tushadi.',
      joints: [WRIST_PUSH, PLANK_SHOULDER],
      check: [DOG_MAT, 'Oldinda 5–10 m bo‘sh yo‘lak.'],
      stop: [S.wrist, S.shoulder],
    },
  },

  inchworm: {
    setup: ['Tik turing, oyoqlar tos kengligida.'],
    steps: [
      'Tosdan oldinga engashib, kaftlarni oyoq oldiga polga qo‘ying — kerak bo‘lsa tizzalarni biroz buking.',
      'Qo‘llar bilan navbatma-navbat oldinga yurib, tanani polga yaqin to‘g‘ri chiziqqa keltiring.',
      'Tirsaklarni bukib, ko‘krakni poldan biroz yuqorida qisqa ushlang.',
      'Qo‘llarni oyoq tomon kichik qadamlar bilan qaytaring — tos ko‘tariladi.',
      'Tik turing yoki darhol keyingi takrorni boshlang.',
    ],
    cues: ['Tizzalar iloji boricha to‘g‘ri — son orqasi va boldir cho‘ziladi.', 'Plankada tos osilmaydi va tepaga chiqmaydi; oson variantda tirsakni bukmang.', 'Qadamlar kichik — juda uzoqqa chiqsangiz polga «qulaysiz».'],
    breathing: 'Qo‘llarda yurayotganda bir maromda nafas oling, pastki plankada nafas chiqaring.',
    mistakes: [
      M_HIPS_SAG,
      { title: 'Juda uzoqqa chiqish', why: 'Yelka va bel tana vaznini ushlay olmay, polga qulaysiz.', fix: 'Yelka kaft ustiga kelganda to‘xtang.' },
      { title: 'Belni dumaloqlab engashish', why: 'Cho‘zilish son orqasidan belga o‘tadi.', fix: 'Tosdan engashing, kerak bo‘lsa tizzalarni biroz buking.' },
    ],
    benefits: [{ id: 'joints', text: 'Son orqasi va boldirni cho‘zib, yelka va qorinni ishlatadi — yaxshi isinish mashqi.' }, PLANK_CORE_BEN],
    safety: {
      risk: 1,
      why: 'O‘z vazni, sekin harakat — xavf past; bilakka tayanch yuklama tushadi.',
      joints: [
        WRIST_PUSH,
        {
          at: 'lowerBack',
          how: 'To‘g‘ri oyoqda dumaloq bel bilan engashish bel disklarini zo‘riqtiradi.',
          mod: 'Tizzalarni bukib engashing; og‘risa — devorga tayanib son orqasini cho‘zish.',
        },
      ],
      check: [DOG_MAT],
      stop: [S.wrist, S.back],
    },
  },

  'sandbag-carry': {
    setup: [
      'Qum qop ustida turing, o‘tirib uni ikki qo‘l bilan quchoqlang — kaftlar yoki bilaklar ostida qulflangan.',
      'Bel tekis holda tik turib, qopni ko‘krakka mahkam bosing.',
    ],
    steps: [
      'Qorinni qotiring, ko‘krak tik; qop yelkalarni oldinga tortmaydigan balandlikda.',
      'Qisqa, nazoratli qadamlar bilan belgilangan vaqt davomida yuring.',
      'Yurish davomida qopni qisib turing.',
      'Oxirida o‘tirib, bel tekis holda qopni polga qo‘ying.',
    ],
    cues: ['Qop ko‘krakda baland — sirg‘alib tushsa, yuk belga o‘tadi.', 'Qadamlar qisqa, tos tekis — qop bilan chayqalmang.', 'Avval yengilroq qop bilan to‘liq masofani tik yuring.'],
    breathing: BREATH_CARRY,
    mistakes: [
      { title: 'Qopning pastga sirg‘alishi', why: 'Yuk tanadan uzoqlashib, bel zo‘riqadi.', fix: 'Qopni ko‘krakda baland, mahkam quchoqlang.' },
      { title: 'Orqaga og‘ish', why: 'Bel orqaga egilib, bo‘g‘imchalar siqiladi.', fix: 'Qorinni qotiring, qovurg‘alar pastda.' },
      { title: 'Qopni bukchayib olish', why: 'Og‘ir yuk dumaloq bel bilan ko‘tariladi.', fix: 'O‘tirib, qopni tanaga yaqin oling.' },
    ],
    benefits: [
      { id: 'core', text: 'Siljiydigan beqaror yuk oyoq, gavda va qo‘llarni birga ishlatadi.' },
      { id: 'longevity', text: 'Og‘ir narsalarni ko‘tarib yurish ko‘nikmasini mashq qiladi.' },
    ],
    safety: {
      risk: 2,
      why: 'Og‘ir, siljiydigan yuk: qopni dumaloq bel bilan olish va orqaga og‘ib yurish — asosiy xavf.',
      joints: [
        {
          at: 'lowerBack',
          how: 'Qopni bukchayib olish yoki orqaga og‘ib ko‘tarib yurish bel disklari va bo‘g‘imchalarini zo‘riqtiradi.',
          mod: 'Yengilroq qop, o‘tirib olish; og‘risa — fermer yurishi.',
        },
      ],
      check: [CARRY_PATH, 'Qop yoriqsiz, qum to‘kilmaydi.'],
      bail: 'Charchasangiz qopni o‘tirib polga qo‘ying; ushlash yo‘qolsa — qo‘yib yuboring va oyoqni tortib oling.',
      stop: [S.back],
    },
  },

  'sled-push': {
    setup: [
      'Chanaga disk qo‘ying, orqasida turib tutqichlarni ko‘krak balandligida ushlang.',
      'Oldinga engashing — boshdan orqa tovongacha qiya to‘g‘ri chiziq, qo‘llar to‘g‘ri.',
    ],
    steps: [
      'Qorinni qotiring, bir tizzani oldinga olib, orqa oyoq uchi bilan polni itaring.',
      'Qisqa, kuchli qadamlar bilan chanani oldinga suring.',
      'Tos past, bel tekis; nigoh chana oldida.',
      'Belgilangan vaqtdan so‘ng nazorat bilan to‘xtang va dam oling.',
    ],
    cues: ['Past turing — tiklansangiz itarish kuchi yo‘qoladi.', 'Oyoq uchida qisqa, tez qadamlar.', 'Chana to‘xtab qolsa — yuk bu set uchun og‘ir.'],
    breathing: BREATH_STEADY,
    mistakes: [
      { title: 'Tik turib itarish', why: 'Oyoq kuchi chanaga yetmaydi, qo‘l va yelka itaradi.', fix: 'Tanani qiya tuting, qo‘llar to‘g‘ri yoki biroz bukik.' },
      { title: 'Uzun qadamlar', why: 'Itarish sekinlashib, chana to‘xtaydi.', fix: 'Qisqa, tez qadamlar bilan oyoq uchidan itaring.' },
      { title: 'Belni dumaloqlash', why: 'Yuk belga o‘tadi.', fix: 'Qorinni qotiring, tosni past, belni tekis tuting.' },
    ],
    benefits: [LEG_MET, { id: 'joints', text: 'Umurtqaga og‘irlik tushmaydi va tushirish fazasi yo‘q — mushak og‘rig‘i kam bo‘ladi.' }],
    safety: {
      risk: 1,
      why: 'Yuk polda, umurtqaga tushmaydi — xavf past; asosiy xavf: sirpanish va haddan tashqari charchash.',
      joints: [
        {
          at: 'knee',
          how: 'Juda og‘ir chanani chuqur bukilgan tizza bilan itarish tizza qopqog‘iga bosimni oshiradi.',
          mod: 'Yengilroq yuk, qisqa masofa; og‘risa — velotrenajyor yoki oyoq press.',
        },
      ],
      check: ['Oldinda 15–20 m bo‘sh, tekis yo‘lak; poyabzal sirpanmaydi.'],
      stop: [S.knee, S_CARDIO],
    },
  },

  'wall-ball': {
    setup: [
      'Devorga yuzlanib, qo‘l uzunligida turing; oyoqlar yelka kengligida.',
      'Yumshoq uol-bolni ikki qo‘lda ko‘krak oldida ushlang, tirsaklar to‘p ostida.',
    ],
    steps: [
      'Ko‘krakni tik tutib, tos tizza sathiga yoki pastroq tushguncha o‘tiring — tovonlar polda.',
      'Oyoq va tos bilan keskin turing va shu turtki bilan to‘pni devordagi nishonga oting.',
      'Tushayotgan to‘pni ko‘krak sathida ilib, qo‘llar bilan yumshating.',
      'Ilish bilan darhol keyingi o‘tirishga o‘ting va takrorlang.',
    ],
    cues: ['To‘pni oyoqlar otadi — qo‘llar faqat harakatni tugatadi.', 'O‘tirishda to‘p tanaga yaqin, ko‘krak tik.', 'Ilish va o‘tirish — bitta harakat; tepada to‘xtamang.'],
    breathing: 'O‘tirayotganda nafas oling, otayotganda nafas chiqaring.',
    mistakes: [
      M_SQ_KNEES,
      { title: 'Faqat qo‘l bilan otish', why: 'Yelka tez charchaydi, to‘p nishonga yetmaydi.', fix: 'Oyoq va tos turtkisi bilan oting.' },
      { title: 'To‘pni uzoqda ushlash', why: 'Gavda oldinga egilib, bel dumaloqlanadi.', fix: 'To‘pni ko‘krakka yaqin, tirsaklarni ostida tuting.' },
    ],
    benefits: [LEG_MET, { id: 'heart', text: 'O‘tirish va otish birga — yurak urishi tez ko‘tariladi.' }],
    safety: {
      risk: 1,
      why: 'Yumshoq to‘p bilan — xavf past; asosiy xavf: to‘pni ila olmay yuzga tushirish va charchab belni dumaloqlash.',
      joints: [
        KNEE_SQUAT,
        {
          at: 'lowerBack',
          how: 'Charchaganda pastki nuqtada bel dumaloqlanadi.',
          mod: 'Chuqurlikni kamaytiring, yengilroq to‘p oling.',
        },
      ],
      check: ['To‘p yumshoq (uol-bol), devor mustahkam; atrofda bo‘sh joy.'],
      stop: [S.knee, S.back, S_CARDIO],
    },
  },
};
