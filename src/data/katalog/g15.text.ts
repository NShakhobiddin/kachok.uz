// Data: RepDB (repdb.co). Katalog 15-guruh matnlari: son va dumba 1/4 (docs/mashqlar-katalogi-tz.md, 3.2 va 8-bo‘limlar).
import type { Mistake } from '../../types';
import { BREATH_BRACE, BREATH_PRESS } from '../exerciseText';
import { C, S } from '../safetyText';
import type { JointRisk } from '../safety';
import {
  BACK_BEN,
  BACK_HINGE_LIGHT,
  BACK_SQUAT,
  BAR_LUNGE_BAIL,
  BULG_CHECK,
  GLUTE_BACK_BEN,
  GLUTE_POSTURE,
  HAM_BEN,
  HINGE_CUE,
  HINGE_POSTURE,
  HINGE_STOP,
  HIP_BULG,
  HIP_SQUAT,
  KNEE_BULG,
  KNEE_LUNGE,
  KNEE_SQUAT,
  LEG_JOINTS,
  LEG_MET,
  LUNGE_SPACE,
  M_BAR_AWAY,
  M_HINGE_SQUAT,
  M_LUNGE_KNEE,
  M_LUNGE_LEAN,
  M_LUNGE_SHORT,
  M_ROUND,
  M_SQ_HALF,
  M_SQ_HEELS,
  M_SQ_KNEES,
  M_SQ_ROUND,
  M_THRUST_ARCH,
  M_THRUST_FEET,
  M_THRUST_HALF,
  SMITH_BAIL,
  SMITH_FEET,
  SMITH_LEG_WHY,
  SMITH_RACK,
  SPLIT_BAL_BEN,
  SQUAT_BAIL,
  SQUAT_BAR,
  SQUAT_BONE,
  SQUAT_FOOT,
  SQUAT_KNEES,
  SQUAT_WHY,
  THRUST_BACK,
  THRUST_BENCH,
  THRUST_CUE,
  THRUST_PAD,
  THRUST_TOP,
  UNI_BEN,
} from './common';
import type { CatText } from './types';

const RACK_OUT = 'Ramada shtangani trapetsiyaga olib chiqing va tik turing, oyoqlar tos kengligida.';
const EMPTY_BAR = 'Avval bo‘sh shtanga bilan muvozanatni sinang.';
const LUNGE_BACK: JointRisk = {
  at: 'lowerBack',
  how: 'Shtanga ostida gavda oldinga tashlansa yoki bel egilsa, bel yuklanadi.',
  mod: 'Vaznni kamaytiring, gavdani tik tuting; og‘riq bo‘lsa — gantel bilan hamla.',
};
const M_ELBOWS_DROP: Mistake = { title: 'Tirsaklar tushadi', why: 'Og‘irlik yelkadan sirg‘alib, gavda oldinga engashadi — bel yuklanadi.', fix: 'Tirsaklarni yuqoriga tuting, vaznni kamaytiring.' };

export const TEXT: Record<string, CatText> = {
  'barbell-box-squat': {
    setup: [
      'Qutini yoki skameykani orqangizga qo‘ying: o‘tirganda son polga parallel bo‘ladigan balandlik.',
      'Shtangani trapetsiyaga olib ramadan chiqing, oyoqlar yelkadan biroz kengroq.',
    ],
    steps: [
      'Qorinni qotirib, tosni orqaga itaring va nazorat bilan qutiga tushing.',
      'Qutiga «tushib» emas, tegib o‘tiring — ko‘krak tik, boldirlar deyarli tik.',
      'Mushaklarni bo‘shatmay qisqa to‘xtang.',
      'Butun oyoq kafti bilan itarib turing.',
    ],
    cues: ['Pastga emas, orqaga o‘tiring — qutiga tos bilan teging.', 'To‘xtashda qorin va bel qotgan qoladi.', SQUAT_KNEES],
    breathing: BREATH_BRACE,
    mistakes: [
      { title: 'Qutida bo‘shashish', why: 'Bel bo‘shashib, umurtqaga yuqoridan og‘irlik tushadi — jarohat ko‘pincha shu yerda.', fix: 'Qutiga faqat teging, qorinni qotirgan holda to‘xtang.' },
      { title: 'Qutiga «tushib» o‘tirish', why: 'Umurtqaga pastdan zarba tushadi.', fix: 'Qutigacha nazorat bilan, sekin tushing.' },
      M_SQ_KNEES,
    ],
    benefits: [SQUAT_BONE, { id: 'joints', text: 'Quti chuqurlikni belgilaydi va tizzaga yuklamani kamaytiradi — tos bilan o‘tirishni o‘rgatadi.' }],
    safety: {
      risk: 3,
      why: 'Og‘ir shtanga umurtqa ustida: qutida bo‘shashsangiz yoki «tushib» o‘tirsangiz, belga zarba tushadi.',
      joints: [
        {
          at: 'lowerBack',
          how: 'Qutida bo‘shashib o‘tirish yoki «tushish» umurtqani siqadi va disklarga zarba beradi.',
          mod: 'Tavsiya etilmaydi: kubok o‘tirish yoki oyoq press. Shifokor ruxsati bilan — yengil vazn, qutiga faqat tegish.',
        },
        HIP_SQUAT,
      ],
      check: [C.warm, C.pinsSquat, 'Quti yoki skameyka sirpanmaydi va qimirlamaydi.'],
      bail: 'Qutiga o‘tirib qoling, so‘ng shtangani orqaga — to‘sinlarga tushiring. Ramasiz: qo‘llarni qo‘yib yuborib, oldinga chiqing — shtanga orqaga tushadi.',
      failure: 'spot',
      stop: [S.radiating, S.back],
    },
  },

  'barbell-bulgarian-split-squat': {
    setup: [
      'Ramada shtangani trapetsiyaga oling va skameykadan taxminan bir qadam oldinda, unga orqa o‘girib turing.',
      'Bir oyoq ustki qismini orqadagi skameykaga qo‘ying; old oyoq shunday uzoqlikdaki, pastda boldir deyarli tik.',
    ],
    steps: [
      'Qorinni qotirib, old son va tosni bukib orqa tizzani polga tomon tushiring.',
      'Old son polga deyarli parallel bo‘lguncha tushing, ko‘krak tik.',
      'Old oyoq kafti o‘rtasi bilan itarib qayting.',
      'Bir oyoqda takrorlarni tugatib, oyoqni almashtiring.',
    ],
    cues: ['Og‘irlik old oyoqda — orqa oyoq faqat muvozanat uchun.', 'Old tizza oyoq uchi yo‘nalishida.', 'Oddiy o‘tirishdan ancha yengil vazn oling.'],
    breathing: BREATH_BRACE,
    mistakes: [M_LUNGE_SHORT, M_LUNGE_KNEE, M_LUNGE_LEAN],
    benefits: [SPLIT_BAL_BEN, LEG_JOINTS],
    safety: {
      risk: 3,
      why: 'Shtanga yelkada va bir oyoqda muvozanat: yiqilish va old tizzaning zo‘riqishi asosiy xavf.',
      joints: [HIP_BULG, KNEE_BULG],
      check: [C.pinsSquat, BULG_CHECK, EMPTY_BAR],
      bail: 'Muvozanat yo‘qolsa orqa oyoqni polga tushirib, ikki oyoqda turing. Ramada — pastga tushib, shtangani to‘sinlarga qo‘ying.',
      failure: 'form',
      stop: [S.knee, S.hip],
    },
  },

  'barbell-glute-bridge': {
    setup: ['Polga chalqancha yoting, tizzalar bukilgan, oyoqlar polda — tos kengligida.', 'Shtangani son ustidan tos bukimiga dumalatib keling; ostiga qalin yostiq qo‘ying.'],
    steps: ['Shtangani ikki qo‘l bilan ushlab, tovonlar bilan itarib tosni ko‘taring.', 'Tepada dumbani qising — tos tana bilan bir chiziqda.', 'Nazorat bilan tosni polga tushiring.'],
    cues: ['Tovon bilan iting, oyoq uchi bilan emas.', 'Tepada qovurg‘alar pastda — bel egilmasin.', SQUAT_KNEES],
    breathing: BREATH_PRESS,
    mistakes: [M_THRUST_ARCH, M_THRUST_HALF, M_SQ_KNEES],
    benefits: [GLUTE_BACK_BEN, GLUTE_POSTURE],
    safety: {
      risk: 2,
      why: 'Shtanga tos suyagi ustida: og‘ir vaznda ezilish va og‘riq; tepada belni egish — asosiy xato.',
      joints: [THRUST_BACK],
      check: [THRUST_PAD, C.collars],
      bail: 'Tosni polga tushiring va shtangani oyoq tomonga dumalatib chiqing.',
      stop: [S.back, S.ham],
    },
  },

  'barbell-lunge': {
    setup: [RACK_OUT],
    steps: [
      'Bir oyoq bilan oldinga uzun qadam tashlang.',
      'Orqa tizzani polga tomon tushiring — old son polga parallel bo‘lguncha.',
      'Old tovon bilan itarib, boshlang‘ich holatga qayting.',
      'Bir tomonni tugatib, oyoqni almashtiring.',
    ],
    cues: ['Qadam shunday uzunki, old tizza to‘piq ustida qoladi.', 'Gavda tik, qorin shtanga ostida qotgan.', 'Polni old tovon bilan iting.'],
    breathing: BREATH_BRACE,
    mistakes: [M_LUNGE_SHORT, M_LUNGE_KNEE, M_LUNGE_LEAN],
    benefits: [SPLIT_BAL_BEN, LEG_MET],
    safety: {
      risk: 3,
      why: 'Shtanga yelkada va qadam bilan harakat: muvozanat yo‘qolsa shtanga bilan yiqilish mumkin; old tizza zo‘riqadi.',
      joints: [KNEE_LUNGE, LUNGE_BACK],
      check: [LUNGE_SPACE, EMPTY_BAR],
      bail: BAR_LUNGE_BAIL,
      failure: 'form',
      stop: [S.knee, S.back],
    },
  },

  'barbell-reverse-lunge': {
    setup: [RACK_OUT],
    steps: [
      'Bir oyoqni orqaga uzun qadam bilan qo‘ying.',
      'Orqa tizzani nazorat bilan polga tomon tushiring.',
      'Old tovon bilan itarib, oyoqni joyiga qaytaring.',
      'Bir tomonni tugatib, oyoqni almashtiring.',
    ],
    cues: ['Orqaga yetarlicha uzun qadam — old boldir deyarli tik.', 'Orqa tizza to‘g‘ri pastga tushadi, gavda oldinga ketmaydi.', 'Ko‘krak tik, tos to‘g‘ri.'],
    breathing: BREATH_BRACE,
    mistakes: [
      M_LUNGE_LEAN,
      M_LUNGE_KNEE,
      { title: 'Orqa tizzani polga urish', why: 'Tizza qopqog‘i zarba oladi.', fix: 'Tizzani poldan 2–3 sm yuqorida to‘xtating.' },
    ],
    benefits: [SPLIT_BAL_BEN, { id: 'joints', text: 'Orqaga qadam old tizzaga oldinga hamladan kamroq yuklama beradi.' }],
    safety: {
      risk: 3,
      why: 'Shtanga yelkada, bir oyoqda: muvozanat yo‘qolishi asosiy xavf; orqaga qadam tizzaga oldinga hamladan yengilroq.',
      joints: [KNEE_LUNGE, LUNGE_BACK],
      check: [LUNGE_SPACE, EMPTY_BAR],
      bail: BAR_LUNGE_BAIL,
      failure: 'form',
      stop: [S.knee, S.back],
    },
  },

  'good-morning': {
    setup: ['Ramada shtangani trapetsiyaga olib chiqing; oyoqlar tos kengligida, tizzalar biroz bukilgan.'],
    steps: [
      'Tizza burchagini saqlab, tosni orqaga itaring va gavdani oldinga engashtiring.',
      'Bel tekis holda gavda polga deyarli parallel bo‘lguncha yoki son orqasi tarang tortilguncha tushing.',
      'Tosni oldinga itarib, tik holatga qayting va dumbani qising.',
    ],
    cues: [HINGE_CUE, HINGE_STOP, 'Juda yengil vazndan boshlang — richag uzun.'],
    breathing: BREATH_BRACE,
    mistakes: [
      M_ROUND,
      M_HINGE_SQUAT,
      { title: 'Ko‘krakni tushirish', why: 'Tos orqaga ketmay, bel bukiladi — umurtqa zo‘riqadi.', fix: 'Avval tos orqaga, keyin gavda oldinga.' },
    ],
    benefits: [BACK_BEN, HINGE_POSTURE],
    safety: {
      risk: 3,
      why: 'Shtanga yelkada, gavda engashgan: richag uzun, bel dumaloqlansa umurtqaga yuklama keskin oshadi.',
      joints: [
        {
          at: 'lowerBack',
          how: 'Pastda bel dumaloqlansa, shtanga richagi umurtqa disklariga katta bosim beradi.',
          mod: 'Tavsiya etilmaydi: giperekstenziya, tos ko‘tarish yoki yengil gantel bilan rumincha tortish.',
        },
        { at: 'neck', how: 'Boshni yuqoriga ko‘tarib engashsangiz, bo‘yin shtanga ostida zo‘riqadi.', mod: 'Nigoh polga, bosh umurtqa chizig‘ida; shtanga trapetsiya ustida.' },
      ],
      check: [C.warm, C.pinsSquat, SQUAT_BAR],
      bail: 'Ko‘tara olmasangiz, tizzalarni bukib o‘tiring va shtangani to‘sinlarga qo‘ying. Ramasiz — shtangani orqaga tashlab, oldinga chiqing.',
      failure: 'form',
      stop: [S.back, S.radiating, S.ham],
    },
  },

  'heel-elevated-squat': {
    setup: ['Tovonlar ostiga disk yoki maxsus taglik qo‘ying, oyoqlar yelka kengligida.', 'Ramada shtangani trapetsiyaga olib chiqing.'],
    steps: ['Qorinni qotirib, gavdani tik tutgan holda o‘tiring.', 'Son polga parallel yoki pastroq bo‘lguncha tushing.', 'Butun oyoq kafti bilan itarib turing.'],
    cues: ['Ko‘tarilgan tovon gavdani tikroq tutadi — son oldi ko‘proq ishlaydi.', SQUAT_KNEES, 'Past taglikdan boshlang, harakatchanlik oshgach ko‘taring.'],
    breathing: BREATH_BRACE,
    mistakes: [M_SQ_KNEES, M_SQ_HALF, M_SQ_ROUND],
    benefits: [{ id: 'joints', text: 'Son oldi mushagini kuchaytirib, tizzani barqaror qiladi.' }, SQUAT_BONE],
    safety: {
      risk: 3,
      why: SQUAT_WHY,
      joints: [
        { at: 'knee', how: 'Tizza oldinga ko‘proq chiqadi — tizza qopqog‘i ostiga yuklama oshadi.', mod: 'Og‘riqsiz chuqurlik, sekin tushish; og‘riq bo‘lsa — tagligini pasaytiring.' },
        BACK_SQUAT,
      ],
      check: [C.warm, C.pinsSquat, 'Tovon ostidagi disk yoki taglik mahkam, sirpanmaydi.'],
      bail: SQUAT_BAIL,
      failure: 'spot',
      stop: [S.knee, S.back],
    },
  },

  'overhead-squat': {
    setup: ['Shtangani keng ushlash bilan bosh ustida, to‘liq yozilgan qo‘llarda ushlang.', 'Oyoqlar yelkadan biroz kengroq.'],
    steps: ['Tosni orqaga itarib, tizzalarni bukib o‘tiring.', 'Shtanga butun harakatda oyoq kafti o‘rtasi ustida qolsin.', 'Tovon bilan itarib turing.'],
    cues: ['Qo‘ltiqlar oldinga qaragan — shtanga «qulflanadi».', 'Gavda oddiy o‘tirishdan tikroq.', 'Avval tayoq yoki bo‘sh shtanga bilan harakatchanlikni oching.'],
    breathing: BREATH_BRACE,
    mistakes: [
      { title: 'Shtanga oldinga ketadi', why: 'Muvozanat yo‘qoladi, yelka va bel zo‘riqadi.', fix: 'Shtangani oyoq o‘rtasi ustida tuting, chuqurlikni kamaytiring.' },
      { title: 'Tirsaklar bukiladi', why: 'Shtanga tushib ketadi, yelka zo‘riqadi.', fix: 'Qo‘llarni to‘liq yozing, shtangani yuqoriga iting.' },
      M_SQ_ROUND,
    ],
    benefits: [
      { id: 'core', text: 'Butun tana bir zanjirdek ishlaydi — qorin va yelka barqarorligi kuchayadi.' },
      { id: 'posture', text: 'Yelka, ko‘krak umurtqasi va to‘piq harakatchanligini oshiradi.' },
    ],
    safety: {
      risk: 3,
      why: 'Shtanga bosh ustida, chuqur o‘tirishda: muvozanat yo‘qolsa shtanga tushadi; yelka va bel eng zaif holatda.',
      joints: [
        { at: 'shoulder', how: 'Yelka harakatchanligi yetmasa, bosh ustidagi og‘irlik yelka bo‘g‘imini zo‘riqtiradi.', mod: 'Tavsiya etilmaydi: old o‘tirish yoki kubok o‘tirish — og‘irlik bosh ustida emas.' },
        BACK_SQUAT,
      ],
      check: ['Atrofda bo‘sh joy, rezina disklar — shtangani tashlash mumkin bo‘lsin.', 'Avval tayoq yoki bo‘sh shtanga bilan chuqurlikni toping.'],
      bail: 'Ko‘tara olmasangiz, shtangani oldinga yoki orqaga tashlab, o‘zingiz teskari tomonga chiqing — ushlab qolishga urinmang.',
      failure: 'form',
      stop: [S.shoulder, S.back, S.wrist],
    },
  },

  'pause-squat': {
    setup: ['Ramada shtangani trapetsiyaga olib chiqing, oyoqlar yelka kengligida.'],
    steps: ['Qorinni qotirib, son polga parallel bo‘lguncha o‘tiring.', 'Pastda 2–3 soniya to‘xtang — mushaklar tarang.', 'Butun oyoq kafti bilan itarib turing.'],
    cues: ['To‘xtashda bo‘shashmang — qorin va bel qotgan.', 'Pastda chayqalmang va oldinga qulamang.', 'Oddiy o‘tirishdan yengilroq vazn oling.'],
    breathing: BREATH_BRACE,
    mistakes: [{ title: 'Pastda bo‘shashish', why: 'Bel dumaloqlanadi, tizza va bel paylari yuklanadi.', fix: 'To‘xtashda ham qorinni qotirib turing.' }, M_SQ_ROUND, M_SQ_KNEES],
    benefits: [{ id: 'joints', text: '«Sakrash»siz pastdan turish tizza va tos atrofidagi mushaklarni kuchaytiradi.' }, SQUAT_BONE],
    safety: {
      risk: 3,
      why: SQUAT_WHY,
      joints: [BACK_SQUAT, KNEE_SQUAT],
      check: [C.warm, C.pinsSquat, C.collars],
      bail: SQUAT_BAIL,
      failure: 'spot',
      stop: [S.radiating, S.back, S.knee],
    },
  },

  'barbell-sumo-squat': {
    setup: ['Oyoqlarni yelkadan keng qo‘ying, uchlari tashqariga buralgan.', 'Ramada shtangani trapetsiyaga olib chiqing.'],
    steps: ['Qorinni qotirib, ko‘krakni tik tutib, tos va tizzalarni bukib o‘tiring.', 'Tizzalarni oyoq uchlari tomon yoyib, chuqur tushing.', 'Tovon bilan itarib turing.'],
    cues: ['Tizzalar tashqariga — oyoq uchlari yo‘nalishida.', 'Shtanga oyoq o‘rtasi ustida tik harakatlansin.', 'Pastda bel dumaloqlanmasin.'],
    breathing: BREATH_BRACE,
    mistakes: [
      M_SQ_KNEES,
      M_SQ_ROUND,
      { title: 'Juda keng turish', why: 'Son bo‘g‘imi qisiladi, tizzalar oyoq uchidan chiqib ketadi.', fix: 'Kenglikni og‘riqsiz holatga moslang.' },
    ],
    benefits: [{ id: 'joints', text: 'Son ichki mushaklari va dumbani kuchaytiradi — tos barqarorligi oshadi.' }, SQUAT_BONE],
    safety: {
      risk: 3,
      why: SQUAT_WHY,
      joints: [
        {
          at: 'hip',
          how: 'Keng turish va chuqur o‘tirish son bo‘g‘imini «qisadi», son ichki paylari cho‘ziladi.',
          mod: 'Tavsiya etilmaydi: oyoq press yoki tos ko‘tarish. Shifokor ruxsati bilan — torroq turish, qisqa amplituda.',
        },
        BACK_SQUAT,
      ],
      check: [C.warm, C.pinsSquat, C.collars],
      bail: SQUAT_BAIL,
      failure: 'spot',
      stop: [S.hip, S.back, S.knee],
    },
  },

  'zercher-squat': {
    setup: [
      'Shtangani ramada bel balandligiga qo‘ying va sochiq yoki yumshoq qoplama bilan o‘rang.',
      'Shtangani tirsak bukimlariga oling, qo‘llarni ko‘krak oldida birlashtiring va ramadan chiqing.',
    ],
    steps: [
      'Oyoqlar yelka kengligida, qorin qotgan, tirsaklar baland va bir-biriga yaqin.',
      'Son kamida polga parallel bo‘lguncha o‘tiring.',
      'Oyoq kafti o‘rtasi bilan itarib turing.',
      'Setni tugatib, shtangani ramaga qaytaring.',
    ],
    cues: ['Tirsaklar baland — shtanga kaftga dumalamasin.', 'Gavda tik; ko‘krak tushsa — vaznni kamaytiring.', SQUAT_KNEES],
    breathing: BREATH_BRACE,
    mistakes: [M_SQ_ROUND, M_ELBOWS_DROP, M_SQ_KNEES],
    benefits: [{ id: 'core', text: 'Oldindagi yuk gavdani tik ushlashga majbur qiladi — qorin va orqa o‘rtasi kuchayadi.' }, SQUAT_BONE],
    safety: {
      risk: 3,
      why: 'Og‘ir shtanga tirsakda, oldinda: gavda engashsa belga katta yuk; tirsak bukimi ezilishi mumkin.',
      joints: [
        { at: 'elbow', how: 'Shtanga tirsak bukimini ezadi — og‘ir vaznda og‘riq va ko‘karish.', mod: 'Qalin qoplama ishlating, vaznni kamaytiring; og‘riq bo‘lsa — old o‘tirish.' },
        { at: 'lowerBack', how: 'Oldindagi yuk gavdani tortadi; tirsaklar tushsa bel dumaloqlanadi.', mod: 'Tavsiya etilmaydi: kubok o‘tirish yoki oyoq press — umurtqaga yuklama kam.' },
      ],
      check: [C.pinsSquat, 'Shtanga yumshoq qoplama yoki sochiq bilan o‘ralgan.'],
      bail: 'Ramada: pastga o‘tirib, shtangani to‘sinlarga qo‘ying. Ramasiz: qo‘llarni ochib, shtangani oldingizga — polga tushiring va orqaga chekining.',
      failure: 'form',
      stop: [S.back, S.elbow],
    },
  },

  'smith-machine-bulgarian-split': {
    setup: [
      'Skameykani Smit mashinasi orqasiga qo‘ying va shtangani trapetsiyaga oling.',
      'Bir oyoqni orqadagi skameykaga qo‘ying, old oyoq oldinroqda — pastda boldir deyarli tik.',
    ],
    steps: [
      'Shtangani ilgakdan chiqaring va orqa tizzani polga tomon tushiring.',
      'Old son polga deyarli parallel bo‘lguncha tushing.',
      'Old tovon bilan itarib qayting.',
      'Bir oyoqni tugatib, almashtiring.',
    ],
    cues: ['Og‘irlik old oyoqda.', 'Old tizza oyoq uchi yo‘nalishida.', 'Holatni avval bo‘sh shtanga bilan toping.'],
    breathing: BREATH_BRACE,
    mistakes: [M_LUNGE_SHORT, M_LUNGE_KNEE],
    benefits: [SPLIT_BAL_BEN, LEG_JOINTS],
    safety: {
      risk: 2,
      why: 'Smit yo‘li muvozanatni yengillashtiradi, lekin old oyoqqa yuklama katta; qisqa qadam tizzani zo‘riqtiradi.',
      joints: [HIP_BULG, KNEE_BULG],
      check: [SMITH_RACK, BULG_CHECK],
      bail: SMITH_BAIL,
      stop: [S.knee, S.hip],
    },
  },

  'smith-machine-front-squat': {
    setup: [
      'Shtangani ko‘krak yuqorisi balandligiga qo‘ying va uni yelka oldi va o‘mrov ustiga oling.',
      'Qo‘llarni shtanga ustida chalishtiring yoki ochiq ushlang, tirsaklarni baland ko‘taring.',
    ],
    steps: [
      'Shtangani ilgakdan chiqaring; oyoqlar yelka kengligida va shtangadan biroz oldinda.',
      'Tirsaklar baland, gavda tik holda son kamida parallel bo‘lguncha o‘tiring.',
      'Oyoq kafti o‘rtasi bilan itarib turing.',
    ],
    cues: ['Tirsaklar baland — tushsa shtanga qo‘lga dumalaydi.', 'Shtangadan biroz oldinda turish gavdani tik tutadi.', SQUAT_KNEES],
    breathing: BREATH_BRACE,
    mistakes: [M_ELBOWS_DROP, M_SQ_KNEES, M_SQ_HALF],
    benefits: [{ id: 'joints', text: 'Son oldini kuchaytiradi, gavda tik — belga yuklama kam.' }, SQUAT_BONE],
    safety: {
      risk: 2,
      why: SMITH_LEG_WHY,
      joints: [{ at: 'wrist', how: 'Ochiq ushlashda bilak keskin orqaga bukiladi.', mod: 'Qo‘llarni shtanga ustida chalishtirib ushlang.' }, KNEE_SQUAT],
      check: [SMITH_RACK, SMITH_FEET],
      bail: SMITH_BAIL,
      failure: 'spot',
      stop: [S.knee, S.wrist],
    },
  },

  'smith-machine-good-morning': {
    setup: [
      'Shtangani yelka balandligiga qo‘ying, trapetsiyaga olib ilgakdan chiqaring; oyoqlar tos kengligida.',
      'Tizzalarni biroz buking va shu burchakni saqlang — bu o‘tirish emas.',
    ],
    steps: [
      'Tosni to‘g‘ri orqaga itarib, gavdani oldinga engashtiring — bel tekis, bosh umurtqa chizig‘ida.',
      'Son orqasi kuchli tortilganda to‘xtang — gavda polga deyarli parallel.',
      'Tosni oldinga itarib turing va dumbani qising.',
    ],
    cues: ['Avval tos orqaga, keyin gavda oldinga.', HINGE_STOP, 'O‘tirishdagidan ancha yengil vazn oling.'],
    breathing: BREATH_BRACE,
    mistakes: [M_ROUND, M_HINGE_SQUAT],
    benefits: [BACK_BEN, HAM_BEN],
    safety: {
      risk: 2,
      why: 'Yo‘l qotirilgan, lekin gavda engashganda richag uzun: bel dumaloqlansa umurtqaga yuklama keskin oshadi.',
      joints: [
        { at: 'lowerBack', how: 'Mashina sizni son orqasi chegarasidan pastga olib ketishi mumkin — bel dumaloqlanadi.', mod: 'Tavsiya etilmaydi: giperekstenziya yoki tos ko‘tarish.' },
      ],
      check: [SMITH_RACK, 'Bo‘sh shtanga bilan boshlang.'],
      bail: SMITH_BAIL,
      failure: 'form',
      stop: [S.back, S.radiating],
    },
  },

  'smith-machine-hip-thrust': {
    setup: [
      'Skameykani Smit ichiga, shtangaga parallel qo‘ying — shtanga tos bukimi ustiga tushadigan joyda.',
      'Polga o‘tirib, orqa yuqorisini skameykaga tirang va tosni shtanga ostiga suring; ostiga yostiq qo‘ying.',
    ],
    steps: [
      'Oyoqlar polda, tos kengligida; shtangani ilgakdan chiqaring.',
      'Tovonlar bilan itarib, son va gavda bir chiziq bo‘lguncha tosni ko‘taring.',
      'Tepada dumbani qising, so‘ng tosni poldan biroz yuqorigacha nazorat bilan tushiring.',
    ],
    cues: [THRUST_CUE, THRUST_TOP, 'Tovon bilan iting.'],
    breathing: BREATH_PRESS,
    mistakes: [M_THRUST_ARCH, M_THRUST_FEET, M_THRUST_HALF],
    benefits: [GLUTE_BACK_BEN, GLUTE_POSTURE],
    safety: {
      risk: 1,
      why: 'Yo‘l qotirilgan, to‘xtatgichlar bor — xavf past. Asosiy xato — skameykani noto‘g‘ri joylash va tepada belni egish.',
      joints: [THRUST_BACK],
      check: ['Skameykani yuk qo‘yishdan oldin joylang — shtanga faqat tik harakatlanadi.', 'To‘xtatgichlarni pastki nuqtadagi shtanga sathiga qo‘ying.', THRUST_PAD],
      bail: 'Tosni tushiring — shtanga to‘xtatgichlarga tushadi, so‘ng ostidan siljib chiqing.',
      stop: [S.back, S.ham],
    },
  },

  'smith-machine-rdl': {
    setup: [
      'Shtangani son o‘rtasi balandligiga qo‘ying va unga qarab turing — shtanga sonlarga tegib turadi.',
      'Shtangani ustdan, tos kengligidan biroz kengroq ushlab ilgakdan chiqaring.',
    ],
    steps: [
      'Tizzalar biroz bukilgan holda tosni orqaga itaring — shtanga son bo‘ylab sirg‘alib tushadi.',
      'Son orqasi kuchli tortilguncha tushing, bel tekis.',
      'Tosni oldinga itarib turing, shtanga tanaga yaqin.',
    ],
    cues: [HINGE_CUE, HINGE_STOP, 'Yo‘l qotirilgan — harakatni tosdan o‘rganing.'],
    breathing: BREATH_BRACE,
    mistakes: [M_ROUND, M_HINGE_SQUAT],
    benefits: [BACK_BEN, HAM_BEN],
    safety: {
      risk: 2,
      why: 'Yo‘l qotirilgan, lekin harakat sondan bukilish: bel dumaloqlansa umurtqa zo‘riqadi.',
      joints: [BACK_HINGE_LIGHT],
      check: [SMITH_RACK, C.warm],
      bail: SMITH_BAIL,
      failure: 'form',
      stop: [S.ham, S.back],
    },
  },

  'smith-machine-reverse-lunge': {
    setup: ['Shtangani trapetsiya sathiga qo‘ying, yelkaga olib ilgakdan chiqaring; oyoqlar tos ostida.'],
    steps: [
      'Bir oyoqni to‘g‘ri orqaga qo‘yib, orqa tizzani polga tomon tushiring — old boldir tik.',
      'Orqa tizza poldan biroz yuqorida, old son polga deyarli parallel bo‘lganda to‘xtang.',
      'Old tovon bilan itarib, orqa oyoqni shtanga ostiga qaytaring.',
      'Bir tomonni tugatib, oyoqni almashtiring.',
    ],
    cues: ['Orqaga yetarlicha uzun qadam — aks holda old tizza oldinga ketadi.', 'Old oyoq joyidan qimirlamaydi.', 'Qorin qotgan — shtangaga suyanmang.'],
    breathing: BREATH_BRACE,
    mistakes: [M_LUNGE_SHORT, M_LUNGE_KNEE],
    benefits: [SPLIT_BAL_BEN, LEG_JOINTS],
    safety: {
      risk: 2,
      why: SMITH_LEG_WHY,
      joints: [KNEE_LUNGE],
      check: [SMITH_RACK, SMITH_FEET],
      bail: SMITH_BAIL,
      stop: [S.knee],
    },
  },

  'smith-machine-split-squat': {
    setup: [
      'Shtangani yelkadan biroz pastga qo‘ying, trapetsiyaga olib ilgakdan chiqaring.',
      'Bir oyoq bilan oldinga uzun qadam tashlang; orqa oyoq polda, tovon ko‘tarilgan.',
    ],
    steps: ['Ikkala tizzani bukib to‘g‘ri pastga tushing — orqa tizza poldan biroz yuqorida.', 'Old tovon bilan itarib qayting, oyoqlar joyida.', 'Takrorlarni tugatib, oyoqni almashtiring.'],
    cues: ['To‘g‘ri pastga tushing, oldinga emas.', 'Qadam uzunligini avval yuksiz toping.', 'Zaif oyoqdan boshlang, ikki tomonda bir xil takror.'],
    breathing: BREATH_BRACE,
    mistakes: [M_LUNGE_SHORT, M_LUNGE_KNEE],
    benefits: [SPLIT_BAL_BEN, LEG_JOINTS],
    safety: {
      risk: 2,
      why: SMITH_LEG_WHY,
      joints: [KNEE_LUNGE],
      check: [SMITH_RACK, SMITH_FEET],
      bail: SMITH_BAIL,
      stop: [S.knee],
    },
  },

  'ez-bar-romanian-deadlift': {
    setup: ['EZ-shtangani ichki egilgan joylaridan ustdan ushlab, son o‘rtasida tuting.', 'Oyoqlar tos kengligida, tizzalar biroz bukilgan, ko‘krak ochiq.'],
    steps: ['Tosni orqaga itaring — shtanga son bo‘ylab sirg‘alib tushadi.', 'Son orqasi kuchli tortilguncha tushing, bel tekis.', 'Tosni oldinga itarib turing, shtanga tanaga yaqin.'],
    cues: [HINGE_CUE, 'Tizzalar deyarli bukilmaydi — bu o‘tirish emas.', HINGE_STOP],
    breathing: BREATH_BRACE,
    mistakes: [M_ROUND, M_BAR_AWAY, M_HINGE_SQUAT],
    benefits: [BACK_BEN, HAM_BEN],
    safety: {
      risk: 2,
      why: 'Son orqasi cho‘zilgan holda ishlaydi: bel tekis qolsa xavfsiz, dumaloqlansa yoki shtanga uzoqlashsa — bel zo‘riqadi.',
      joints: [BACK_HINGE_LIGHT],
      check: ['Shtanga son va boldirga yaqin harakatlanadi.'],
      bail: 'EZ-shtangani nazorat bilan polga qo‘ying.',
      failure: 'form',
      stop: [S.ham, S.back],
    },
  },

  'db-somersault-squat': {
    setup: ['Oyoqlarni yelka kengligida qo‘ying, gantelni ikki qo‘lda tutqichidan ushlang.', 'Tosni biroz orqaga olib engashing — qo‘llar to‘g‘ri, gantel tizza oldida.'],
    steps: [
      'Gantelni tizza oldida tutgan holda tos va tizzalarni bukib, chuqur o‘tiring.',
      'Oyoq kafti bilan itarib, tosni engashgan boshlang‘ich holatga ko‘taring.',
      'To‘liq tik turmasdan, harakatni bir maromda takrorlang.',
    ],
    cues: ['Bel butun harakatda tekis.', SQUAT_KNEES, 'Yengil gantel oling, sekin bajaring.'],
    breathing: BREATH_BRACE,
    mistakes: [M_ROUND, M_SQ_KNEES, M_SQ_HEELS],
    benefits: [LEG_JOINTS, { id: 'metabolic', text: 'Son, dumba va son orqasi uzluksiz ishlaydi — mushak chidamliligi oshadi.' }],
    safety: {
      risk: 1,
      why: 'Yengil gantel, past balandlik — xavf past. Asosiy xato — engashganda belni dumaloqlash.',
      joints: [KNEE_SQUAT, BACK_HINGE_LIGHT],
      check: ['Atrofda bo‘sh joy, pol sirpanchiq emas.'],
      bail: 'Gantelni oldingizdagi polga qo‘ying.',
      stop: [S.knee, S.back],
    },
  },

  'db-squat': {
    setup: ['Oyoqlar yelka kengligida, har qo‘lda bittadan gantel — qo‘llar yonda.'],
    steps: ['Qorinni qotirib, ko‘krakni tik tuting.', 'Tos va tizzalarni bukib, son parallel yoki pastroq bo‘lguncha o‘tiring.', 'Tovon bilan itarib turing.'],
    cues: [SQUAT_KNEES, 'Gantellar yonda osilib turadi — tebranmaydi.', 'Ushlash charchasa — lyamka.'],
    breathing: BREATH_BRACE,
    mistakes: [M_SQ_KNEES, M_SQ_ROUND, M_SQ_HALF],
    benefits: [SQUAT_BONE, LEG_JOINTS],
    safety: {
      risk: 1,
      why: 'Yuk yonda, nisbatan yengil: ko‘tara olmasangiz gantellarni shunchaki qo‘yasiz.',
      joints: [KNEE_SQUAT, HIP_SQUAT],
      check: ['Gantellarni poldan bel tekis holda, o‘tirib oling.'],
      bail: 'Gantellarni yon tomonga, polga qo‘ying.',
      stop: [S.knee],
    },
  },

  'db-step-up-to-balance': {
    setup: ['Past, mahkam platforma yoki skameyka oldida turing, har qo‘lda bittadan gantel.', 'Bir oyoqni to‘liq kaft bilan platforma ustiga qo‘ying.'],
    steps: [
      'Oldingi oyoq kafti bilan itarib, oyoqni yozing va platformaga ko‘tariling.',
      'Ko‘tarilayotganda ikkinchi tizzani son tos sathiga yetguncha oldinga ko‘taring.',
      'Ishlayotgan oyoqda tik turib, bir lahza muvozanatni ushlang.',
      'Erkin oyoqni, so‘ng ishlayotgan oyoqni nazorat bilan polga tushiring; takrorlardan so‘ng almashtiring.',
    ],
    cues: ['Gantellar yonda osilib turadi — qo‘l bilan tortmang.', 'Muvozanatda gavda tik, tos to‘g‘ri.', 'Avval yengil gantel va past platforma.'],
    breathing: 'Ko‘tarilayotganda nafas chiqaring, tushayotganda nafas oling.',
    mistakes: [
      { title: 'Pastdagi oyoq bilan sakrash', why: 'Ish ishlayotgan oyoqdan pastdagi oyoqqa o‘tadi.', fix: 'Pastdagi oyoq faqat polni tark etadi — itarmaydi.' },
      { title: 'Muvozanatda orqaga og‘ish', why: 'Yiqilish xavfi, bel egiladi.', fix: 'Gavdani tik, tosni to‘g‘ri tuting; yengilroq gantel oling.' },
      M_LUNGE_KNEE,
    ],
    benefits: [{ id: 'balance', text: 'Bir oyoqda muvozanat va tos barqarorligini yaxshilaydi.' }, UNI_BEN],
    safety: {
      risk: 2,
      why: 'Balandlikka chiqib bir oyoqda muvozanat: platforma qimirlasa yoki oyoq sirpansa — yiqilish.',
      joints: [
        { at: 'knee', how: 'Platforma juda baland bo‘lsa, tizza chuqur bukilgan holda yuklanadi; tushishda «sakrash» tizzaga zarba.', mod: 'Pastroq platforma, sekin va nazorat bilan tushing.' },
      ],
      check: ['Platforma qimirlamaydi, sirpanmaydi; balandligi tizza sathidan past.', 'Oyoq kafti platformaga to‘liq qo‘yiladi.'],
      bail: 'Muvozanat yo‘qolsa gantellarni yonga qo‘yib yuboring va orqaga, polga tushing.',
      stop: [S.knee],
    },
  },

  'dumbbell-front-squat': {
    setup: ['Har qo‘lda bittadan gantel ushlab, ularning bir uchini yelka ustiga qo‘ying.', 'Tirsaklar baland, gavda tik, oyoqlar yelka kengligida.'],
    steps: ['Tos va tizzalarni bukib, son polga parallel bo‘lguncha o‘tiring.', 'Tirsaklar baland, gavda tik qolsin.', 'Butun oyoq kafti bilan itarib turing.'],
    cues: ['Tirsaklar baland — gantellar yelkada turadi.', 'Tos ikki tovon orasiga o‘tiradi, oldinga bukilmaydi.', SQUAT_FOOT],
    breathing: BREATH_BRACE,
    mistakes: [M_ELBOWS_DROP, M_SQ_KNEES, M_SQ_HEELS],
    benefits: [{ id: 'core', text: 'Oldindagi yuk gavdani tik ushlashga majbur qiladi — qorin kuchayadi.' }, LEG_JOINTS],
    safety: {
      risk: 1,
      why: 'Yuk old tomonda va nisbatan yengil: gavda tik qoladi, ko‘tara olmasangiz gantellarni tushirasiz.',
      joints: [HIP_SQUAT, KNEE_SQUAT],
      check: ['Gantellarni yelkaga son yordamida, bel tekis holda ko‘taring.'],
      bail: 'Gantellarni yon tomonga tushirib, polga qo‘ying — oyoq ustiga emas.',
      stop: [S.knee],
    },
  },

  'dumbbell-hip-thrust': {
    setup: [
      'Polga o‘tirib, orqa yuqorisini skameykaga tirang; tizzalar bukilgan, oyoqlar polda.',
      'Gantelni tos bukimiga qo‘ying, ostiga sochiq yoki yostiq qo‘ying va ikki qo‘l bilan ushlang.',
    ],
    steps: ['Qorinni qotirib, tovonlar bilan itarib tosni ko‘taring — yelkadan tizzagacha bir chiziq.', 'Tepada dumbani qattiq qising.', 'Nazorat bilan tosni pastga tushiring.'],
    cues: [THRUST_CUE, 'Tovon bilan iting.', 'Tushirishni sekin bajaring.'],
    breathing: BREATH_PRESS,
    mistakes: [M_THRUST_ARCH, M_THRUST_FEET, M_THRUST_HALF],
    benefits: [GLUTE_BACK_BEN, GLUTE_POSTURE],
    safety: {
      risk: 1,
      why: 'Yengil yuk, past balandlik — xavf past. Asosiy xato — tepada belni egish.',
      joints: [THRUST_BACK],
      check: [THRUST_BENCH, 'Gantel ostida sochiq yoki yostiq.'],
      bail: 'Tosni polga tushiring va gantelni yonga oling.',
      stop: [S.back],
    },
  },
};
