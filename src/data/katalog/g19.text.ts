// Data: RepDB (repdb.co). Katalog 19-guruh matnlari: boldir (docs/mashqlar-katalogi-tz.md, 3.2 va 8-bo‘limlar).
import type { BenefitId, Mistake } from '../../types';
import { BREATH_PRESS } from '../exerciseText';
import { C, FALL_BAIL, S } from '../safetyText';
import type { JointRisk } from '../safety';
import { BREATH_STEADY, DIZZY, SQUAT_BAR, UNI_BEN, WALL_SUPPORT } from './common';
import type { CatText } from './types';

type Benefit = { id: BenefitId; text: string };

/* ---------- shu guruh uchun umumiy bo‘laklar ---------- */
const CALF_KNEES = 'Tizzalar to‘g‘ri, lekin qulflanmagan.';
const CALF_PAUSE = 'Pastda 1 soniya to‘xtang — «prujina» qilmang.';
const CALF_BIG_TOE = 'Og‘irlik bosh barmoq tomonda — to‘piq tashqariga qayrilmasin.';
const CALF_RISE = 'Panjalar bilan itarib, tovonlarni iloji boricha baland ko‘taring.';
const CALF_SQUEEZE = 'Tepada 1 soniya boldirni qising.';
const C_PLATFORM = 'Platforma chetida tursangiz, u sirpanmasin; bo‘sh qo‘l bilan tirgakka ushlang.';
const C_FOOTING = 'Panjalar platforma chetida mahkam, poyabzal tagi sirpanchiq emas.';
const S_SHIN = 'Boldir suyagi oldida o‘tkir, nuqtali og‘riq';

const M_CALF_BOUNCE: Mistake = { title: 'Pastda «prujina» qilish', why: 'Ishni Axill payi elastikligi oladi, boldir kam ishlaydi.', fix: 'Pastda 1 soniya to‘xtang, so‘ng ko‘tariling.' };
const M_CALF_SHORT: Mistake = { title: 'Faqat yuqori yarmida ishlash', why: 'Boldir cho‘zilgan holatda ishlamaydi — o‘sish stimuli kamayadi.', fix: 'Tovonni to‘liq tushiring, panjalarda baland ko‘tariling.' };
const M_CALF_ROLL: Mistake = { title: 'Oyoqni tashqariga ag‘darish', why: 'To‘piq qayrilib, og‘irlik kichik barmoqqa tushadi.', fix: 'Og‘irlikni bosh barmoq tomonda ushlang.' };
const M_CALF_KNEES: Mistake = { title: 'Tizzalarni bukib itarish', why: 'Son oldi yordam beradi, boldir kam ishlaydi.', fix: 'Tizzalarni deyarli to‘g‘ri ushlang.' };
const M_HEEL_DROP: Mistake = { title: 'Tovonni tashlab yuborish', why: 'Axill payi zarba oladi, mushak taranglikdan chiqadi.', fix: 'Tovonni 2 soniyada tushiring.' };

const CALF_BAL_BEN: Benefit = { id: 'balance', text: 'Boldir kuchi yurish, zinapoya va muvozanat uchun muhim.' };
const CALF_HEART_BEN: Benefit = { id: 'heart', text: 'Boldir «ikkinchi yurak» — oyoqdan qonni yuqoriga qaytaradi.' };
const CALF_ANKLE_BEN: Benefit = { id: 'joints', text: 'Axill payi va to‘piqni mustahkamlaydi — yugurish va sakrashga tayyorlaydi.' };

const CALF_SPINE: JointRisk = {
  at: 'lowerBack',
  how: 'Og‘ir yuk yelkadan umurtqaga bosadi — bel og‘rig‘ida noqulay.',
  mod: 'Bel og‘risa — o‘tirib boldir ko‘tarish yoki oyoq pressida boldir ko‘tarish.',
};
const DONKEY_BACK: JointRisk = {
  at: 'lowerBack',
  how: 'Engashganda bel dumaloqlansa, yostiq bosimi belga tushadi.',
  mod: 'Bel tekis, bilaklar tayanchda; og‘risa — o‘tirib boldir ko‘tarish.',
};

export const TEXT: Record<string, CatText> = {
  'barbell-calf-raise': {
    setup: [SQUAT_BAR, 'Shtangani ramadan olib, bir-ikki qadam orqaga chiqing; oyoqlar tos kengligida.'],
    steps: [CALF_RISE, CALF_SQUEEZE, 'Tovonlarni sekin tushiring — past platformada tursangiz, uning chetidan pastroqqa.'],
    cues: [CALF_KNEES, 'Sekin harakat — shtanga ostida muvozanat saqlanadi.', CALF_BIG_TOE],
    breathing: BREATH_PRESS,
    mistakes: [M_CALF_BOUNCE, M_CALF_KNEES, M_CALF_ROLL],
    benefits: [CALF_BAL_BEN, CALF_ANKLE_BEN],
    safety: {
      risk: 2,
      why: 'Shtanga yelkada, tayanch faqat panjalarda — muvozanat yo‘qolishi asosiy xavf. Og‘ir shtangani baland platformada ko‘tarmang.',
      joints: [CALF_SPINE],
      check: [C.collars, 'Avval yengil vazn bilan, platformasiz, polda bajaring.'],
      bail: 'Muvozanat yo‘qolsa tovonlarni polga tushiring; yiqilayotgan bo‘lsangiz — shtangani orqaga tashlab, oldinga chiqing.',
      stop: [S.achilles, S.back],
    },
  },

  'smith-machine-calf-raise': {
    setup: [
      'Smit shtangasini tos sathidan biroz pastda o‘rnating va unga orqa o‘girib turing.',
      'Shtangani orqadan ikki qo‘lda, qo‘llar to‘g‘ri holda ushlang va ilgakdan chiqaring.',
    ],
    steps: [CALF_RISE, 'Tepada boldirni qattiq qising.', 'Tovonlarni nazorat bilan tushiring — past platformada tursangiz, chetidan pastroqqa.'],
    cues: ['Qo‘llar to‘g‘ri — shtangani faqat ushlab turadi, tortmaydi.', 'Qisqa tez takrorlar o‘rniga to‘liq amplituda va sekin sur’at.', CALF_KNEES],
    breathing: BREATH_PRESS,
    mistakes: [M_CALF_BOUNCE, M_CALF_SHORT],
    benefits: [CALF_BAL_BEN, { id: 'grip', text: 'Shtangani orqada ushlash qo‘l panjasini ham kuchaytiradi.' }],
    safety: {
      risk: 1,
      why: 'Yo‘naltirgich shtangani ushlab turadi — xavf past; qo‘l ushlashi asosiy cheklov.',
      joints: [],
      check: ['Smit to‘xtatgichlari shtanganing pastki nuqtasidan biroz pastda.'],
      bail: 'Ushlab tura olmasangiz bilakni burib, shtangani ilgakka qaytaring.',
      stop: [S.achilles],
    },
  },

  'dumbbell-calf-raise': {
    setup: [
      'Ikki qo‘lda gantel ushlang, qo‘llar yonda.',
      'Polda turing yoki — chuqurroq cho‘zilish uchun — panjalarni past platforma chetiga qo‘ying, tovonlar havoda.',
    ],
    steps: [CALF_RISE, CALF_SQUEEZE, 'Tovonlarni sekin polga yoki platformadan pastga tushiring.'],
    cues: [CALF_KNEES, CALF_BIG_TOE, 'Platformada muvozanat qiyin bo‘lsa — bitta gantel oling, bo‘sh qo‘l bilan tirgakka ushlang.'],
    breathing: BREATH_PRESS,
    mistakes: [M_CALF_BOUNCE, M_CALF_ROLL],
    benefits: [CALF_BAL_BEN, { id: 'grip', text: 'Gantel ushlash qo‘l panjasini ham kuchaytiradi.' }],
    safety: {
      risk: 1,
      why: 'Xavf past. Platforma chetida asosiy xavf — muvozanatni yo‘qotib, panja sirg‘alishi.',
      joints: [],
      check: [C_PLATFORM],
      bail: FALL_BAIL,
      stop: [S.achilles],
    },
  },

  'kettlebell-tibialis-raise': {
    setup: [
      'Skameyka chetiga o‘tiring, bir oyoqni oldinga cho‘zing — tovon tayanchda, oyoq kafti erkin.',
      'Yengil girya dastasini oyoq kaftining old qismiga, barmoqlar ustidan iling.',
    ],
    steps: [
      'Oyoq uchini boldirga tomon iloji boricha yuqori torting — tovon joyida.',
      'Tepada bir lahza ushlang.',
      'Oyoq uchi pastga qaraguncha sekin tushiring.',
      'Takrorlardan so‘ng oyoqni almashtiring.',
    ],
    cues: ['Faqat to‘piq harakatlanadi — tizza va son joyida.', 'Boldir oldi tez charchaydi — yengil giryadan boshlang.'],
    breathing: 'Oyoq uchini ko‘tarayotganda nafas chiqaring, tushirayotganda nafas oling.',
    mistakes: [
      { title: 'Giryani tashlab yuborish', why: 'Girya oyoqdan sirg‘alib tushishi mumkin, mushak ishi yo‘qoladi.', fix: 'Tushirishni 2–3 soniyada bajaring.' },
      { title: 'Tizza bilan yordam berish', why: 'Harakat to‘piqdan songa o‘tadi.', fix: 'Oyoqni to‘g‘ri va qimirlamay ushlang.' },
    ],
    benefits: [
      { id: 'joints', text: 'Boldir oldini kuchaytiradi — yugurishdagi boldir oldi og‘rig‘ining oldini olishga yordam beradi.' },
      { id: 'balance', text: 'Oyoq uchini ko‘tara olish qoqilib yiqilishning oldini oladi.' },
    ],
    safety: {
      risk: 1,
      why: 'Yengil girya, kichik harakat — xavf past; asosiy xavf — girya oyoqdan sirg‘alib tushishi.',
      joints: [],
      check: ['Girya dastasi oyoqda mahkam, ostida bo‘sh joy — tushsa oyoqqa urilmasin.'],
      stop: [S_SHIN],
    },
  },

  'hack-squat-calf-raise': {
    setup: [
      'Gakk-mashinaga kiring: yelkalar yostiq ostida, orqa tayanchga tirangan.',
      'Panjalarni platformaning pastki chetiga qo‘ying — tovonlar havoda, tizzalar yengil bukik.',
    ],
    steps: [CALF_RISE, CALF_SQUEEZE, 'Tovonlarni platformadan pastga — to‘liq cho‘zilguncha sekin tushiring.'],
    cues: [CALF_PAUSE, 'Tizzalar holati o‘zgarmaydi — o‘tirishga aylantirmang.', 'Panjalarda iloji boricha baland ko‘tariling.'],
    breathing: BREATH_PRESS,
    mistakes: [M_CALF_BOUNCE, M_CALF_KNEES, M_CALF_SHORT],
    benefits: [CALF_BAL_BEN, CALF_ANKLE_BEN],
    safety: {
      risk: 1,
      why: 'Trenajyor yukni yo‘naltiradi — xavf past; panja platformadan sirg‘alsa, yuk birdan tizzaga tushadi.',
      joints: [CALF_SPINE],
      check: [C_FOOTING, 'Ushlagichlarni set oxirida darhol qaytaring.'],
      bail: 'Ko‘tara olmasangiz tizzalarni biroz bukib, ushlagichlarni qaytaring.',
      stop: [S.achilles, S.back],
    },
  },

  'bodyweight-calf-raise': {
    setup: ['Tekis polda turing, oyoqlar tos kengligida.', 'Muvozanat uchun barmoq uchlari bilan devor yoki stulga tegib turish mumkin.'],
    steps: ['Panjalarda iloji boricha baland ko‘tariling.', 'Tepada boldirni qising.', 'Tovonlarni polga sekin tushiring.'],
    cues: ['Tushishni ko‘tarishdan sekinroq bajaring.', CALF_BIG_TOE],
    breathing: BREATH_PRESS,
    mistakes: [M_HEEL_DROP, M_CALF_ROLL],
    benefits: [CALF_HEART_BEN, CALF_BAL_BEN],
    safety: {
      risk: 1,
      why: 'O‘z vazni bilan, tekis polda — xavf juda past.',
      joints: [],
      check: [WALL_SUPPORT],
      stop: [S.achilles],
    },
  },

  'donkey-calf-raise': {
    setup: ['Tosdan engashib, kaftlarni oldingizdagi polga qo‘ying — tos baland, oyoqlar deyarli to‘g‘ri.', 'Oyoqlar tos kengligida, og‘irlik panjalarda.'],
    steps: ['Tovonlarni iloji boricha pastga tushirib, boldirni cho‘zing.', 'Panjalarda iloji boricha baland ko‘tariling, boldirni qising.', 'Nazorat bilan chuqur cho‘zilishgacha tushing.'],
    cues: ['Tepada qisqa to‘xtang.', 'Platforma chetida tursangiz — cho‘zilish chuqurroq.', 'Qiyinlashtirish: bir oyoqda bajaring.'],
    breathing: BREATH_PRESS,
    mistakes: [M_CALF_KNEES, M_CALF_SHORT],
    benefits: [CALF_HEART_BEN, { id: 'joints', text: 'Engashgan holat boldirni chuqur cho‘zadi — to‘piq harakatchanligini oshiradi.' }],
    safety: {
      risk: 1,
      why: 'O‘z vazni bilan — xavf past. Bosh pastda: qon bosimi yuqori bo‘lsa, setdan keyin sekin turing.',
      joints: [],
      check: ['Kaftlar ostida sirpanchiq bo‘lmagan gilam.'],
      stop: [S.achilles, DIZZY],
    },
  },

  'heel-to-toe-walk': {
    setup: ['Poldagi to‘g‘ri chiziqni tanlang va ustida turing, qo‘llar yonga yelka sathida yoyilgan.'],
    steps: [
      'Oldinga qadam tashlab, tovonni tayanch oyoq uchiga tegizib, aniq uning oldiga qo‘ying.',
      'Og‘irlikni oldingi oyoqqa nazorat bilan o‘tkazing va bir lahza to‘xtang.',
      'Orqa oyoqni oldinga olib, yana tovonni uchga tegizib qo‘ying — chiziqdan chiqmang.',
      'Belgilangan qadamni yurib, burilib orqaga qayting.',
    ],
    cues: ['Oyoqqa emas, oldingizdagi bir nuqtaga qarang.', 'Sekin yuring — shoshilsangiz mashq oddiy yurishga aylanadi.', 'Qiyinlashtirish: qo‘llarni ko‘krakda chalishtiring.'],
    breathing: BREATH_STEADY,
    mistakes: [
      { title: 'Tez yurish', why: 'Muvozanat talabi yo‘qoladi — mashq foydasiz bo‘ladi.', fix: 'Har qadamda bir lahza to‘xtang.' },
      { title: 'Oyoqqa qarash', why: 'Bosh egilib, muvozanat yomonlashadi.', fix: 'Nigoh oldinda, bir nuqtada.' },
    ],
    benefits: [
      { id: 'balance', text: 'Muvozanat va qadam aniqligini oshiradi — yiqilish xavfini kamaytiradi.' },
      { id: 'longevity', text: 'Yoshi kattalar uchun yiqilishning oldini olishning oddiy va xavfsiz mashqi.' },
    ],
    safety: {
      risk: 1,
      why: 'Tekis polda, o‘z vazni bilan — xavf past; asosiy xavf — muvozanatni yo‘qotib yiqilish.',
      joints: [],
      check: ['Devor yonida bajaring — kerak bo‘lsa unga tegining.', 'Yo‘lda to‘siq va sirpanchiq gilam yo‘q.'],
      bail: 'Muvozanat yo‘qolsa oyoqni yonga qo‘yib, keng turing.',
      stop: [DIZZY],
    },
  },

  'single-leg-calf-raise': {
    setup: ['Bir oyoqda turing, ikkinchisini tizzadan bukib poldan ko‘taring.', 'Qorinni qotiring; muvozanat uchun barmoq uchlari bilan devorga tegishingiz mumkin.'],
    steps: ['Tayanch oyoq panjasida iloji boricha baland ko‘tariling.', 'Tepada boldirni qising.', 'Tovonni polga sekin tushiring; bir tomonni tugatib, almashtiring.'],
    cues: ['Tepada qisqa to‘xtang.', CALF_BIG_TOE, 'Juda oson bo‘lsa — ishlayotgan tomonda gantel ushlang.'],
    breathing: BREATH_PRESS,
    mistakes: [M_HEEL_DROP, M_CALF_ROLL],
    benefits: [UNI_BEN, CALF_ANKLE_BEN],
    safety: {
      risk: 1,
      why: 'O‘z vazni bilan — xavf past; bir oyoqda muvozanat uchun devorga tegining.',
      joints: [],
      check: [WALL_SUPPORT],
      stop: [S.achilles],
    },
  },

  'plate-loaded-donkey-calf-raise': {
    setup: [
      'Disklarni yuklang, panjalarni platforma chetiga qo‘ying — tovonlar havoda.',
      'Tosdan engashib, yostiqni tos ustiga joylang, bilaklarni oldingi tayanchga qo‘ying.',
    ],
    steps: [
      'Tizzalar to‘g‘ri, bel tekis, gavda polga deyarli parallel.',
      'Panjalar bilan itarib, tovonlarni iloji boricha baland ko‘taring va to‘xtang.',
      'Tovonlarni platformadan pastga — kuchli cho‘zilishgacha sekin tushiring.',
    ],
    cues: [
      'Engashish — mashqning mohiyati: tik tursangiz, oddiy boldir ko‘tarishga aylanadi.',
      'Tizzalar bukilmaydi — bukilsa, ish kambalasimon mushakka o‘tadi.',
      'Pastki cho‘zilishni qisqartirmang.',
    ],
    breathing: BREATH_PRESS,
    mistakes: [
      { title: 'Gavdani ko‘tarib olish', why: 'Cho‘zilish yo‘qolib, mashq oddiy boldir ko‘tarishga aylanadi.', fix: 'Gavdani polga deyarli parallel ushlang.' },
      M_CALF_KNEES,
      M_CALF_SHORT,
    ],
    benefits: [CALF_BAL_BEN, { id: 'joints', text: 'Chuqur cho‘zilishda ishlash boldir va Axill payi elastikligini oshiradi.' }],
    safety: {
      risk: 1,
      why: 'Trenajyor, yuk tosda — xavf past; asosiy xato — belni dumaloqlash.',
      joints: [DONKEY_BACK],
      check: ['Disklar ikki tomonda teng.', C_FOOTING],
      stop: [S.achilles, S.back],
    },
  },

  'machine-calf-raise': {
    setup: ['Panjalarni platforma chetiga qo‘ying — tovonlar havoda.', 'Yelka yostiqlari ostiga kiring, gavda tik.'],
    steps: ['Tovonlarni platformadan pastga tushirib, boldirni to‘liq cho‘zing.', 'Panjalar bilan itarib, iloji boricha baland ko‘tariling.', 'Tepada boldirni qising va sekin tushiring.'],
    cues: [CALF_KNEES, CALF_PAUSE, 'Charchaganda ham amplitudani qisqartirmang.'],
    breathing: BREATH_PRESS,
    mistakes: [M_CALF_BOUNCE, M_CALF_SHORT, M_CALF_KNEES],
    benefits: [CALF_BAL_BEN, CALF_HEART_BEN],
    safety: {
      risk: 1,
      why: 'Trenajyor — xavf past; og‘ir yukda «prujina» qilish Axill payini zo‘riqtiradi.',
      joints: [CALF_SPINE],
      check: [C.stack, C.seat('yelka yostiqlari shunday balandlikdaki, pastda tovonlar to‘liq tusha oladi')],
      bail: 'Ko‘tara olmasangiz tovonlarni sekin tushiring — yuk blokka tushadi.',
      stop: [S.achilles, S.back],
    },
  },
};
