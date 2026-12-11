// Data: RepDB (repdb.co). Katalog 10-guruh matnlari: yelka 3/3 (docs/mashqlar-katalogi-tz.md, 3.2 va 8-bo‘limlar).
import type { BenefitId, Mistake } from '../../types';
import type { JointRisk } from '../safety';
import { BREATH_PRESS, BREATH_PULL } from '../exerciseText';
import { C, S } from '../safetyText';
import {
  BREATH_OHP,
  BREATH_RAISE,
  FRONT_BEN,
  FRONT_WHY,
  KB_HANDLE,
  KB_OH_BAIL,
  KB_SPACE,
  LATERAL_BEN,
  LIGHT_CHECK,
  LOWBACK_OHP,
  M_ARCH,
  M_FRONT_HIGH,
  M_FRONT_SWING,
  M_HIPS_SAG,
  M_KB_WRIST,
  M_OH_FLARE,
  M_PP_DEEP,
  M_PP_LEAN,
  M_REAR_TUCK,
  M_SEAT_ARCH,
  M_SHRUG,
  M_SIDE_LEAN,
  M_STAND_SWING,
  M_UPRIGHT_HANDS,
  M_UPRIGHT_HIGH,
  OHP_BEN,
  OVERHEAD_OK,
  REAR_BEN,
  SHOULDER_FRONT,
  SHOULDER_OHP,
  SHOULDER_UPRIGHT,
  TRX_ANCHOR,
  TRX_EVEN,
  UNI_BEN,
  UNI_CORE_BEN,
  UPRIGHT_BEN,
  UPRIGHT_WHY,
  WRIST_KB,
  WRIST_PUSH,
} from './common';
import type { CatText } from './types';

type Benefit = { id: BenefitId; text: string };

// yelkani tashqariga burish (blok va rezina)
const ER_STEP = 'Tirsakni joyidan qo‘zg‘atmay, bilakni tashqariga — tayanchdan uzoqqa buring.';
const ER_CUES = ['Tirsak tanaga yopishgan — eshik oshig‘idek faqat aylanadi.', 'Bilak to‘g‘ri, yelka pastda, gavda burilmaydi.', 'Yengil yuk, sekin takrorlar.'];
const ER_BREATH = 'Tashqariga burganda nafas chiqaring, sekin qaytganda nafas oling.';
const M_ER_ELBOW: Mistake = {
  title: 'Tirsakni tanadan uzoqlashtirish',
  why: 'Yirik yelka mushaklari ishni o‘ziga oladi, aylantiruvchi kichik mushaklar ishlamaydi.',
  fix: 'Tirsak va qovurg‘a orasiga buklangan sochiq qo‘yib, uni tushirmang.',
};
const M_ER_HEAVY: Mistake = { title: 'Og‘ir yuk olish', why: 'Harakat gavdani burish bilan bajariladi, yelka ichi zo‘riqadi.', fix: 'Yengil yuk bilan 12–20 takrorni sekin bajaring.' };
const ER_BEN: Benefit = { id: 'joints', text: 'Yelkani tashqariga buruvchi kichik mushaklarni (rotator manjet) kuchaytirib, bo‘g‘imni barqaror qiladi.' };
const ER_POSTURE: Benefit = { id: 'posture', text: 'Yelkalarning oldinga «yig‘ilib» qolishiga qarshi ishlaydi — jim va tortish mashqlarini muvozanatlaydi.' };

// orqa delta va «Y» ko‘tarish
const M_FLY_ELBOW: Mistake = { title: 'Tirsaklarni bukib-yozish', why: 'Mashq tortishga aylanib, yelka orqasi kam ishlaydi.', fix: 'Tirsaklarni biroz bukilgan holda qotirib qo‘ying.' };

// disk trenajyorida yonga ko‘tarish
const LAT_MACH_SEAT = 'tayanchlarning aylanish o‘qi yelka uchi bilan bir sathda bo‘lsin';
const M_LAT_SEAT: Mistake = {
  title: 'O‘rindiqni moslamaslik',
  why: 'O‘q yelkadan past bo‘lsa, yostiq qo‘lni tana bo‘ylab suradi — yelkaning yon qismi kam ishlaydi.',
  fix: 'Aylanish o‘qini yelka uchi bilan bir sathga keltiring.',
};
const M_LAT_HIGH: Mistake = { title: 'Yelkadan baland ko‘tarish', why: 'Oxirgi qism trapetsiyaga o‘tadi, yelka tepasi qisiladi.', fix: 'Qo‘llar yelka sathida to‘xtasin.' };
const SHOULDER_LAT_MACH: JointRisk = {
  at: 'shoulder',
  how: 'O‘rindiq noto‘g‘ri moslansa yoki qo‘l yelkadan baland ko‘tarilsa, yelka tepasidagi pay qisiladi.',
  mod: 'O‘qni yelka bilan tenglang, yelka sathigacha ko‘taring; og‘riqli oraliqni qisqartiring.',
};
const LAT_MACH_WHY = 'Yo‘nalish trenajyorda qotirilgan, yuk kichik — xavf past. Asosiy xato — o‘rindiqni moslamaslik.';

// yerdagi oqim mashqlari («it» holatlari)
const DOG_START = '«Pastga qaragan it» holatiga keling: tos baland, kaftlar yelka kengligida, barmoqlar keng yoyilgan.';
const DOG_HANDS = 'Kaftlar joyida — faqat tos harakatlanadi.';
const DOG_MAT = 'Gilam yoki sirpanmaydigan yuzada bajaring.';
const DOG_WHY = 'O‘z vazni, sekin harakat — xavf past. Bilak va yelkaga tayanch yuklama tushadi.';
const SHOULDER_DOG: JointRisk = {
  at: 'shoulder',
  how: 'Yelkalar quloqqa «cho‘kib» qolsa, tana og‘irligi yelka tepasiga tushadi.',
  mod: 'Polni itarib, yelkalarni quloqdan uzoq tuting; og‘risa tizzalarni bukib, tosni pastroq tuting.',
};

// qo‘lda tik turib otjimaniya
const SHOULDER_HSPU: JointRisk = {
  at: 'shoulder',
  how: 'Butun tana vazni tepadagi yelkaga tushadi; harakatchanlik yetmasa bel egilib, yelka tepasi qisiladi.',
  mod: 'Pike otjimaniya yoki oyoqlarni qutiga qo‘yib bajaring; amplitudani qisqartiring.',
};
const NECK_HSPU: JointRisk = {
  at: 'neck',
  how: 'Nazoratsiz tushishda bosh polga urilib, bo‘yin siqiladi.',
  mod: 'Bosh ostiga yumshoq yostiq qo‘ying va sekin tushing; bo‘yin og‘risa bajarmang.',
};

const SHOULDER_MACH_ONE: JointRisk = {
  at: 'shoulder',
  how: 'O‘rindiq past bo‘lsa yoki dasta chuqur tushsa, yelka tepasi qisiladi.',
  mod: 'O‘rindiqni balandroq qo‘ying; pastda tirsak yelka sathidan biroz pastda to‘xtasin.',
};

export const TEXT: Record<string, CatText> = {
  'one-arm-kettlebell-bottoms-up-press': {
    setup: [
      'Juda yengil giryani bir qo‘lda yelka oldiga oling va teskari aylantiring: girya tepada, dasta kaftda.',
      'Dastani qattiq siqing; bilak to‘g‘ri va tik, tirsak girya ostida.',
    ],
    steps: [
      'Qorin va dumbani qotiring, bo‘sh qo‘lni yonga oling.',
      'Giryani og‘dirmasdan to‘g‘ri tepaga itaring.',
      'Tepada qo‘lni to‘liq yozing — girya hamon tik turadi.',
      'Giryani tik holda sekin yelka oldiga tushiring.',
      'Bir tomonni tugatib, ikkinchi qo‘lga o‘ting.',
    ],
    cues: ['Dastani butun set davomida qattiq siqing.', 'Bilak, tirsak va girya bir tik chiziqda.', 'Girya og‘a boshlasa — set tugadi, kurashmang.'],
    breathing: BREATH_OHP,
    mistakes: [
      { title: 'Og‘ir girya olish', why: 'Girya muvozanatni yo‘qotib ag‘dariladi, bilak va yelka keskin zo‘riqadi.', fix: 'Oddiy girya jimidagidan ancha yengil girya bilan boshlang.' },
      { title: 'Ushlashni bo‘shatish', why: 'Girya yonga ag‘darilib, qo‘ldan tushib ketadi.', fix: 'Dastani har takrorda qattiq siqing.' },
      M_SIDE_LEAN,
    ],
    benefits: [
      { id: 'grip', text: 'Teskari girya ushlash kuchi va bilak barqarorligini keskin oshiradi.' },
      { id: 'joints', text: 'Yelkani to‘g‘ri chiziqda ushlashga o‘rgatib, bo‘g‘im barqarorligini oshiradi.' },
    ],
    safety: {
      risk: 2,
      why: 'Yuk kichik, lekin girya ag‘darilib yelka yoki yuzga tushishi mumkin; bilak va yelkadan aniq nazorat talab qiladi.',
      joints: [
        SHOULDER_OHP,
        {
          at: 'wrist',
          how: 'Teskari girya bilakni yon va orqaga bukishga intiladi — bilak bo‘g‘imi zo‘riqadi.',
          mod: 'Juda yengil girya, bilak tik; og‘risa oddiy girya jimiga o‘ting.',
        },
      ],
      check: [OVERHEAD_OK, 'Juda yengil girya oling — oddiy jimdagi vaznning taxminan yarmi.', KB_HANDLE],
      bail: 'Girya og‘a boshlasa, ushlab qolishga urinmang: tirsakni bukib yelka oldiga tushiring yoki yon tomonga qo‘yib yuborib chetga chiqing.',
      failure: 'form',
      stop: [S.shoulder, S.wrist],
    },
  },

  'one-arm-kettlebell-push-press': {
    setup: ['Giryani bir qo‘lda yelka oldidagi tayanch holatiga oling: girya bilak ustida, tirsak pastda.', 'Oyoqlar yelka kengligida, og‘irlik butun tovonda.'],
    steps: [
      'Gavdani tik tutib, tizzalarni biroz bukib qisqa cho‘king.',
      'Oyoqlar bilan keskin itarib, shu kuch bilan giryani tepaga uzating.',
      'Tepada qo‘lni to‘liq yozing, bitseps quloq yonida.',
      'Giryani nazorat bilan yelka oldiga tushiring, tizzalar yumshoq.',
      'Bir tomonni tugatib, ikkinchi qo‘lga o‘ting.',
    ],
    cues: ['Cho‘kish qisqa va tez — yarim cho‘kkalash emas.', 'Oyoq itarishi tugayotganda qo‘l ishga tushadi.', 'Tepada qovurg‘alar pastda, bel egilmaydi.'],
    breathing: BREATH_OHP,
    mistakes: [M_PP_DEEP, M_PP_LEAN, M_KB_WRIST],
    benefits: [
      { id: 'longevity', text: 'Oyoqdan qo‘lgacha kuchni tez uzatishni o‘rgatadi — portlovchi kuch yosh bilan birinchi kamayadi.' },
      UNI_CORE_BEN,
    ],
    safety: {
      risk: 2,
      why: 'Oyoq turtkisi og‘irroq girya ko‘tarishga imkon beradi; xavf — tepada belni egish va giryani boshdan yuqorida yo‘qotish.',
      joints: [SHOULDER_OHP, LOWBACK_OHP],
      check: [OVERHEAD_OK, KB_SPACE],
      bail: KB_OH_BAIL,
      failure: 'form',
      stop: [S.shoulder, S.back],
    },
  },

  'one-arm-kettlebell-shoulder-press': {
    setup: ['Giryani bir qo‘lda yelka oldidagi tayanch holatiga oling: girya bilak ustida, tirsak pastda va tanaga yaqin.', 'Oyoqlar tos kengligida, dumba va qorin qotgan.'],
    steps: [
      'Giryani to‘g‘ri tepaga itaring, tirsak biroz oldinda.',
      'Tepada qo‘lni to‘liq yozing, bitseps quloq yonida.',
      'Gavdani tik tuting — giryadan qarama-qarshi tomonga og‘mang.',
      'Giryani nazorat bilan yelka oldiga tushiring.',
      'Bir tomonni tugatib, ikkinchi qo‘lga o‘ting.',
    ],
    cues: ['Bo‘sh qo‘lni ham musht qilib qotiring.', 'Dumbani siqing — qovurg‘alar ko‘tarilmasin.', 'Musht to‘g‘ri, girya bilak ustida.'],
    breathing: BREATH_OHP,
    mistakes: [M_SIDE_LEAN, M_KB_WRIST, M_ARCH],
    benefits: [UNI_CORE_BEN, UNI_BEN],
    safety: {
      risk: 2,
      why: 'Girya boshdan yuqorida: muvozanat yo‘qolsa yoki bel egilsa, yelka va bel zo‘riqadi.',
      joints: [SHOULDER_OHP, WRIST_KB],
      check: [OVERHEAD_OK, KB_HANDLE],
      bail: KB_OH_BAIL,
      stop: [S.shoulder, S.wrist],
    },
  },

  'cable-external-rotation': {
    setup: [
      'Blok dastasini tirsak sathiga o‘rnating va blokka yon bilan turing; dastani blokdan uzoqdagi qo‘lda ushlang.',
      'Tirsakni 90° bukib, tanaga yopishtiring; bilak qorin oldida.',
    ],
    steps: [ER_STEP, 'Oxirgi nuqtada bir lahza to‘xtang.', 'Sekin, nazorat bilan boshlang‘ich holatga qayting.', 'Bir tomonni tugatib, ikkinchi qo‘lga o‘ting.'],
    cues: ER_CUES,
    breathing: ER_BREATH,
    mistakes: [M_ER_ELBOW, M_ER_HEAVY, M_SHRUG],
    benefits: [ER_BEN, ER_POSTURE],
    safety: {
      risk: 1,
      why: 'Yengil vazn, kichik harakat — xavf past. Asosiy xato — og‘ir vazn bilan gavdani burish.',
      joints: [],
      check: [C.stack, 'Yengil vazn — 12–20 takrorni sekin bajara oladigan.'],
      stop: [S.shoulder],
    },
  },

  'cable-front-raise': {
    setup: ['Pastki blokka dasta taqing va blokka orqa o‘girib turing; kabel oyoqlar orasidan o‘tadi.', 'Dastani bir qo‘lda ushlang: qo‘l to‘g‘ri, son oldida.'],
    steps: [
      'Qorinni qotirib, qo‘lni to‘g‘ri holda oldinga yelka sathigacha ko‘taring.',
      'Tepada bir lahza to‘xtang.',
      'Nazorat bilan son oldiga tushiring.',
      'Bir tomonni tugatib, ikkinchi qo‘lga o‘ting.',
    ],
    cues: ['Gavda tik — orqaga og‘mang.', 'Bilak to‘g‘ri, tirsak biroz yumshoq.', 'Kabel tortishini pastda ham his qiling.'],
    breathing: BREATH_RAISE,
    mistakes: [M_FRONT_SWING, M_FRONT_HIGH, M_SHRUG],
    benefits: [FRONT_BEN, UNI_BEN],
    safety: {
      risk: 1,
      why: FRONT_WHY,
      joints: [SHOULDER_FRONT],
      check: [C.stack, LIGHT_CHECK],
      stop: [S.shoulder],
    },
  },

  'cable-reverse-fly': {
    setup: [
      'Ikkala blokni yelka sathiga o‘rnating va ularning o‘rtasida turing.',
      'Chap dastani o‘ng qo‘lda, o‘ng dastani chap qo‘lda ushlang — kabellar oldingizda kesishadi.',
    ],
    steps: [
      'Qo‘llar oldinga, yelka sathida; tirsaklar biroz bukilgan.',
      'Tirsaklar bilan boshlab, qo‘llarni keng yoy bo‘ylab yon va orqaga — yelka chizig‘igacha oling.',
      'Belni egmasdan kuraklarni bir lahza qising.',
      'Dastalarni sekin kesishgan holatga qaytaring.',
    ],
    cues: ['Tirsak burchagi o‘zgarmasin — aks holda mashq tortishga aylanadi.', 'Yelkalar pastda, bo‘yin bo‘sh.', 'Oxirgi nuqtada yuk eng og‘ir — uni nazorat qiling.'],
    breathing: 'Qo‘llarni yoyganda nafas chiqaring, sekin qaytarganda nafas oling.',
    mistakes: [M_FLY_ELBOW, M_SHRUG, M_ARCH],
    benefits: [REAR_BEN, { id: 'joints', text: 'Yelka orqasini kuchaytirib, ko‘krak mashqlari bilan muvozanat yaratadi.' }],
    safety: {
      risk: 1,
      why: 'Yengil vazn, yo‘nalish qulay — xavf past. Asosiy xato — og‘ir vazn bilan tirsaklarni bukish.',
      joints: [],
      check: [C.stack, LIGHT_CHECK],
      stop: [S.shoulder],
    },
  },

  'cable-upright-row': {
    setup: ['Pastki blokka to‘g‘ri dasta yoki arqon taqing va blokka qarab turing.', 'Dastani son oldida, yelka kengligida ushlang.'],
    steps: ['Tirsaklar bilan boshlab, dastani tana bo‘ylab tepaga torting.', 'Tirsaklar yelka sathiga yetganda to‘xtang.', 'Dastani nazorat bilan son oldiga tushiring.'],
    cues: ['Tirsaklar doim kaftdan balandda.', 'Dasta tanaga yaqin harakatlanadi.', 'Yelkalarni quloqqa qismang.'],
    breathing: BREATH_RAISE,
    mistakes: [M_UPRIGHT_HIGH, M_UPRIGHT_HANDS, M_STAND_SWING],
    benefits: [UPRIGHT_BEN],
    safety: {
      risk: 1,
      why: UPRIGHT_WHY,
      joints: [
        SHOULDER_UPRIGHT,
        { at: 'wrist', how: 'Tor ushlashda tepada bilaklar keskin bukiladi.', mod: 'Ushlashni kengroq qiling yoki arqon taqing — bilak erkinroq harakatlanadi.' },
      ],
      check: [C.stack, LIGHT_CHECK],
      stop: [S.shoulder, S.wrist],
    },
  },

  'straight-bar-cable-front-raise': {
    setup: [
      'Pastki blokka to‘g‘ri dasta taqing va blokka orqa o‘girib turing; kabel oyoqlar orasidan oldinga o‘tadi.',
      'Dastani ustdan, yelka kengligida ushlang; qo‘llar son oldida.',
    ],
    steps: ['Tirsaklarni deyarli to‘g‘ri tuting, qorinni qotiring.', 'Dastani yoy bo‘ylab oldinga yelka sathigacha ko‘taring.', 'Nazorat bilan son oldiga tushiring.'],
    cues: ['Gavda tik — orqaga og‘mang.', 'Yelka sathida to‘xtang.', 'Bilaklar to‘g‘ri — dasta ostida bukilmaydi.'],
    breathing: BREATH_RAISE,
    mistakes: [M_FRONT_SWING, M_FRONT_HIGH, M_SHRUG],
    benefits: [FRONT_BEN],
    safety: {
      risk: 1,
      why: FRONT_WHY,
      joints: [SHOULDER_FRONT],
      check: [C.stack, LIGHT_CHECK],
      stop: [S.shoulder],
    },
  },

  'bodyweight-lateral-raise': {
    setup: ['Tik turing, oyoqlar tos kengligida; qo‘llar yonda.'],
    steps: ['Tirsaklarni biroz bukib, qo‘llarni yonga polga parallel bo‘lguncha ko‘taring.', 'Tepada bir lahza to‘xtang.', 'Qo‘llarni sekin tushiring.'],
    cues: ['Tirsaklar bilan boshlang, kaftlar bilan emas.', 'Yelkalarni quloqqa qismang.', 'Tushirish sekin — 2–3 soniya.'],
    breathing: BREATH_RAISE,
    mistakes: [M_SHRUG, { title: 'Tez silkitish', why: 'Yuk yo‘qligida mushak faqat sekin harakatda yaxshi ishlaydi.', fix: 'Ko‘tarish 1 soniya, tushirish 2–3 soniya.' }],
    benefits: [{ id: 'joints', text: 'Uskunasiz yelkani isitadi va harakatni o‘rgatadi — gantel bilan ko‘tarishga tayyorlaydi.' }],
    safety: {
      risk: 1,
      why: 'Yuksiz harakat — xavf deyarli yo‘q.',
      joints: [],
      check: ['Atrofda qo‘llarni yoyishga yetarli joy bo‘lsin.'],
      stop: [S.shoulder],
    },
  },

  'bodyweight-overhead-press': {
    setup: ['Tik turing, oyoqlar tos kengligida; qo‘llar yelka sathida, mushtlar bo‘sh, kaftlar oldinga.', 'Tirsaklar bilaklar ostida.'],
    steps: [
      'Qorin va dumbani qotiring, qovurg‘alar pastda.',
      'Qo‘llarni tirsaklar to‘liq yozilguncha tepaga itaring — yelkalar quloq yonida.',
      'Qo‘llarni nazorat bilan yelka sathiga tushiring.',
    ],
    cues: ['Tepada qo‘llar yelka ustida, yuz oldida emas.', 'Qo‘lni balandroq ko‘tarish uchun belni egmang.', 'Harakat silliq chiqqach — yengil gantel yoki rezina qo‘shing.'],
    breathing: BREATH_PRESS,
    mistakes: [
      M_ARCH,
      { title: 'Qo‘llarni oldinga itarish', why: 'Noto‘g‘ri yo‘nalish o‘rganiladi — yuk qo‘shilganda yelka zo‘riqadi.', fix: 'Tepada qo‘llar quloq yonida, yelka ustida.' },
    ],
    benefits: [{ id: 'posture', text: 'Uskunasiz tepaga itarish texnikasini o‘rgatadi va yelka harakatchanligini saqlaydi.' }],
    safety: {
      risk: 1,
      why: 'Yuksiz harakat — xavf deyarli yo‘q. Maqsad — to‘g‘ri yo‘nalishni o‘rganish.',
      joints: [],
      check: [OVERHEAD_OK],
      stop: [S.shoulder],
    },
  },

  'downward-dog-to-plank': {
    setup: [DOG_START],
    steps: [
      'Og‘irlikni oldinga o‘tkazib, tosni tana to‘g‘ri chiziq bo‘lguncha tushiring — baland planka.',
      'Plankada bir lahza turing: qovurg‘alar pastda, dumba qotgan.',
      'Polni itarib, tosni yana «pastga qaragan it» holatiga ko‘taring.',
      'Belgilangan marta navbatma-navbat takrorlang.',
    ],
    cues: [DOG_HANDS, 'Ikkala holatda ham yelkalar quloqdan uzoq.', 'Plankaga o‘tishda bel osilsa — sekinlashing.'],
    breathing: 'Plankaga o‘tganda nafas oling, tosni ko‘targanda nafas chiqaring.',
    mistakes: [M_HIPS_SAG, M_SHRUG],
    benefits: [
      { id: 'core', text: 'Yelka va qorinni harakatda ishlatib, tanani mashg‘ulotga tayyorlaydi.' },
      { id: 'joints', text: 'Yelka, son orqasi va boldirni cho‘zib, harakatchanlikni oshiradi.' },
    ],
    safety: {
      risk: 1,
      why: DOG_WHY,
      joints: [WRIST_PUSH, SHOULDER_DOG],
      check: [DOG_MAT],
      stop: [S.wrist, S.shoulder],
    },
  },

  'downward-dog-to-upward-dog': {
    setup: [DOG_START],
    steps: [
      'Oldinga planka holatiga o‘ting va biroz pastga tushing.',
      'Ko‘krakni qo‘llar orasidan oldinga va tepaga chiqaring — «yuqoriga qaragan it»: sonlar poldan uzilgan.',
      'Yelkalarni orqaga va pastga torting, bo‘yin uzun.',
      'Oyoq barmoqlarini bukib, polni itaring va tosni yana tepaga ko‘taring.',
      'Belgilangan marta navbatma-navbat takrorlang.',
    ],
    cues: [DOG_HANDS, '«Yuqoriga qaragan it»da oyoq ustini polga bosing — sonlar ko‘tariladi.', 'O‘rtadagi o‘tishni silkitmasdan, sekin bajaring.'],
    breathing: 'Ko‘krakni ochganda nafas oling, tosni ko‘targanda nafas chiqaring.',
    mistakes: [
      { title: 'Belga «osilish»', why: 'Yelka va qorin bo‘sh bo‘lsa, butun egilish belga tushadi.', fix: 'Polni kaftlar bilan itaring, sonlarni ko‘taring, egilishni ko‘krakdan boshlang.' },
      M_SHRUG,
    ],
    benefits: [
      { id: 'backHealth', text: 'Umurtqani bukish va yozish orasida yumshoq harakatlantiradi.' },
      { id: 'joints', text: 'Yelka, ko‘krak va son oldini cho‘zib, harakatchanlikni oshiradi.' },
    ],
    safety: {
      risk: 1,
      why: 'O‘z vazni, sekin harakat — xavf past. Bel egilishi og‘riqsiz bo‘lishi kerak.',
      joints: [
        WRIST_PUSH,
        {
          at: 'lowerBack',
          how: '«Yuqoriga qaragan it»da bel keskin egilsa, bel bo‘g‘imchalari siqiladi.',
          mod: 'Egilishni kamaytiring: sonlar polda qolsin («kobra»); og‘risa faqat planka va «pastga qaragan it».',
        },
      ],
      check: [DOG_MAT],
      stop: [S.back, S.wrist],
    },
  },

  'handstand-push-ups': {
    setup: [
      'Ikki past tutqichni yelka kengligida qo‘ying; o‘rganish bosqichida ularni devor yoniga qo‘ying.',
      'Tutqichlarni ushlab, qo‘lda tik turish holatiga chiqing: qorin qotgan, tana to‘g‘ri, oyoqlar birga.',
    ],
    steps: [
      'Tirsaklarni bukib, boshni tutqichlar orasiga sekin tushiring.',
      'Bosh tutqichlar sathiga yetganda to‘xtang.',
      'Tutqichlarni itarib, muvozanatni saqlagan holda qo‘llarni to‘liq yozing.',
      'Belgilangan marta takrorlang, keyin oyoqlarni nazorat bilan polga tushiring.',
    ],
    cues: ['Pastga tushish sekin — tushib ketmang.', 'Qovurg‘alar pastda, tana qo‘llar ustida — bel egilmasin.', 'Avval devorga tayanib va pike otjimaniya bilan o‘rganing.'],
    breathing: 'Tushganda nafas oling, itarganda nafas chiqaring; qorin doim qotgan.',
    mistakes: [
      { title: 'Pastga tushib ketish', why: 'Bosh polga yoki tutqichga uriladi, bo‘yin zo‘riqadi.', fix: '2–3 soniyada sekin tushing; kuch yetmasa amplitudani qisqartiring.' },
      { title: 'Belni «banan» qilib egish', why: 'Muvozanat yo‘qoladi, bel bo‘g‘imchalari siqiladi.', fix: 'Qorin va dumbani qotiring, oyoqlar qo‘llar ustida tursin.' },
      M_OH_FLARE,
    ],
    benefits: [
      { id: 'core', text: 'Tepaga itarish kuchi bilan butun tana nazoratini rivojlantiradi.' },
      { id: 'balance', text: 'Teskari holatda muvozanatni boshqarishni o‘rgatadi.' },
    ],
    safety: {
      risk: 3,
      why: 'Butun tana vazni boshdan yuqorida: muvozanat yoki kuch yo‘qolsa, bosh va bo‘yinga yiqilish xavfi bor.',
      joints: [SHOULDER_HSPU, NECK_HSPU],
      check: [
        'Pike otjimaniyani 10 marta toza bajara olasiz va devorga tayanib qo‘lda 30 soniya tura olasiz.',
        'Atrofda 2 m bo‘sh joy, bosh ostida yumshoq gilam.',
        'Tutqichlar sirpanmaydi va qimirlamaydi.',
      ],
      bail: 'Muvozanat yo‘qolsa bir qo‘lni oldinga qadam qilib, tanani yonga burib oyoqqa tushing; kuch tugasa oyoqlarni devordan sekin tushiring.',
      failure: 'form',
      stop: [S.neck, S.shoulder, S.wrist],
    },
  },

  'wall-slide': {
    setup: [
      'Devorga orqa o‘girib, oyoqlarni undan bir qisqa qadam oldinga qo‘ying; bel devorga yengil tegsin.',
      'Qo‘llarni yelka sathida devorga qo‘ying: tirsaklar 90° bukilgan, kaft orqasi devorda.',
    ],
    steps: [
      'Qovurg‘alarni pastda tutib, qo‘llarni devor bo‘ylab tepaga sirg‘antiring.',
      'Tirsak va kaftlar imkon qadar devordan uzilmasin.',
      'Tepada yelkalarni ko‘tarmasdan bir lahza to‘xtang.',
      'Qo‘llarni sekin boshlang‘ich holatga tushiring.',
    ],
    cues: ['Bel va qovurg‘alar devorda — bel egilsa amplitudani qisqartiring.', 'Kuraklarni pastga va yonga torting — quloqlardan uzoq.', 'Kaftlar devordan uzila boshlagan joyda to‘xtang.'],
    breathing: 'Qo‘llarni ko‘targanda nafas chiqaring, tushirganda nafas oling.',
    mistakes: [
      { title: 'Belni devordan uzish', why: 'Bel egilib, yelka harakatchanligi yetishmasligi yashiriladi.', fix: 'Qovurg‘alarni pastga tushirib, belni devorga yengil bosing.' },
      M_SHRUG,
    ],
    benefits: [
      { id: 'posture', text: 'Kuraklarni boshqaruvchi mushaklarni kuchaytirib, egilgan yelkalarni to‘g‘rilaydi.' },
      { id: 'joints', text: 'Qo‘lni tepaga erkin ko‘tarishni yaxshilaydi — jim mashqlariga tayyorlaydi.' },
    ],
    safety: {
      risk: 1,
      why: 'Yuksiz, devorga tayangan harakat — xavf deyarli yo‘q.',
      joints: [],
      check: ['Kuchanmang: faqat og‘riqsiz amplitudada bajaring.'],
      stop: [S.shoulder],
    },
  },

  'plate-loaded-lateral-raise': {
    setup: ['Disklarni ikki tomonga teng taqing va orqani tayanchga qo‘yib o‘tiring.', 'Yelkaning tashqi tomonini yostiqlarga tiring: tirsaklar bukilgan, qo‘llar pastda.'],
    steps: ['Yostiqlarni yon va tepaga itarib, qo‘llarni yelka sathigacha ko‘taring.', 'Tepada bir lahza to‘xtang.', 'Nazorat bilan qo‘llarni yonga tushiring.'],
    cues: ['Kaft bilan emas, yelka bilan itaring — dastani qattiq siqmang.', 'Yelka sathida to‘xtang.', 'Yelkalarni quloqqa qismang.'],
    breathing: BREATH_RAISE,
    mistakes: [M_LAT_SEAT, M_LAT_HIGH, M_SHRUG],
    benefits: [LATERAL_BEN],
    safety: {
      risk: 1,
      why: LAT_MACH_WHY,
      joints: [SHOULDER_LAT_MACH],
      check: [C.seat(LAT_MACH_SEAT), 'Disklar ikki tomonda teng taqilgan.'],
      stop: [S.shoulder],
    },
  },

  'single-arm-plate-loaded-lateral-raise': {
    setup: [
      'O‘rindiqni moslang: aylanish o‘qi yelka uchi bilan bir sathda; diskni faqat ishlaydigan tomonga taqing.',
      'Orqani tayanchga qo‘yib o‘tiring, ishchi yelkaning tashqi tomonini yostiqqa tiring.',
    ],
    steps: [
      'Bo‘sh qo‘l bilan narigi dastani ushlang yoki uni tizzaga qo‘ying; gavda tik.',
      'Yostiqni yon va tepaga itarib, qo‘lni yelka sathigacha ko‘taring.',
      'Nazorat bilan tushiring.',
      'Bir tomonni tugatib, diskni ikkinchi tomonga o‘tkazing va takrorlang.',
    ],
    cues: ['Zaif qo‘ldan boshlang — u takrorlar sonini belgilaydi.', 'Gavda ishchi tomonga og‘masin.', 'Yelka sathida to‘xtang.'],
    breathing: BREATH_RAISE,
    mistakes: [
      M_SIDE_LEAN,
      M_LAT_HIGH,
      { title: 'Kuchli qo‘lga qarab o‘lchash', why: 'Nomutanosiblik saqlanib qoladi.', fix: 'Ikkala tomonga zaif qo‘l bajargan vazn va takrorni bering.' },
    ],
    benefits: [LATERAL_BEN, UNI_BEN],
    safety: {
      risk: 1,
      why: LAT_MACH_WHY,
      joints: [SHOULDER_LAT_MACH],
      check: [C.seat(LAT_MACH_SEAT)],
      stop: [S.shoulder],
    },
  },

  'band-shoulder-external-rotation': {
    setup: [
      'Rezinani tirsak sathida mahkam tayanchga iling va unga yon bilan turing — ishlaydigan qo‘l tayanchdan uzoq tomonda.',
      'Tirsakni 90° bukib, tanaga yopishtiring; bilak qorin oldida, rezina yengil taranglikda.',
    ],
    steps: [ER_STEP, 'Bilak biroz tashqariga qaraganda to‘xtang.', 'Rezinaga qarshilik qilib, sekin boshlang‘ich holatga qayting.', 'Bir tomonni tugatib, ikkinchi qo‘lga o‘ting.'],
    cues: ER_CUES,
    breathing: ER_BREATH,
    mistakes: [M_ER_ELBOW, M_SHRUG],
    benefits: [ER_BEN, ER_POSTURE],
    safety: {
      risk: 1,
      why: 'Yengil rezina, kichik harakat — xavf past.',
      joints: [],
      check: [C.band],
      stop: [S.shoulder],
    },
  },

  'banded-overhead-press': {
    setup: ['Rezina o‘rtasiga oyoqlarni tos kengligida qo‘yib turing.', 'Rezina uchlarini yelka sathida ushlang: kaftlar oldinga, tirsaklar bukilgan.'],
    steps: ['Qorin va dumbani qotiring, qovurg‘alar pastda.', 'Qo‘llarni to‘liq yozilguncha to‘g‘ri tepaga itaring.', 'Tepada bir lahza to‘xtang, so‘ng nazorat bilan yelkaga tushiring.'],
    cues: ['Qo‘llar yuzga yaqin, tepada quloq yonida.', 'Rezina tepada eng kuchli — belni egmang.', 'Qiyinlashtirish uchun uchlarni qo‘lga o‘rang yoki qattiqroq rezina oling.'],
    breathing: BREATH_PRESS,
    mistakes: [M_ARCH, M_OH_FLARE],
    benefits: [OHP_BEN, { id: 'joints', text: 'Rezina pastda yengil, tepada og‘ir — bo‘g‘imga yumshoq yuklama beradi, uyda ham bajariladi.' }],
    safety: {
      risk: 1,
      why: 'Rezina yengil, boshdan yuqorida og‘irlik yo‘q — xavf past. Asosiy xavf — rezina oyoq ostidan sirg‘anib chiqishi.',
      joints: [],
      check: [C.band, 'Rezina oyoq ostida mahkam: oyoqlarni uning o‘rtasiga qo‘ying.'],
      stop: [S.shoulder],
    },
  },

  'single-arm-machine-shoulder-press': {
    setup: ['O‘rindiqni moslang: dasta yelka sathida boshlansin; orqani tayanchga mahkam qo‘ying.', 'Bir dastani bilak to‘g‘ri holda ushlang, bo‘sh qo‘lni tayanchga qo‘ying.'],
    steps: [
      'Dastani tepaga itaring — tayanchdan uzilmang va gavdani burmang.',
      'Tepada qo‘lni deyarli to‘liq yozing.',
      'Tirsak boshlang‘ich chiziqdan biroz pastga tushguncha nazorat bilan qayting.',
      'Bir tomonni tugatib, ikkinchi qo‘lga o‘ting.',
    ],
    cues: ['Zaif qo‘ldan boshlang — u vazn va takrorni belgilaydi.', 'Qovurg‘alar pastda, orqa tayanchda.', 'Og‘riqli nuqtadan oldin to‘xtang.'],
    breathing: BREATH_PRESS,
    mistakes: [M_SEAT_ARCH, M_SIDE_LEAN],
    benefits: [UNI_BEN, { id: 'joints', text: 'Qotirilgan yo‘nalish yelkani xavfsiz yuklaydi — tiklanish davri va boshlovchilar uchun qulay.' }],
    safety: {
      risk: 1,
      why: 'Yo‘nalish trenajyorda qotirilgan, orqa tayanchda — xavf past.',
      joints: [SHOULDER_MACH_ONE],
      check: [C.stack, C.seat('dasta yelka sathida boshlansin')],
      stop: [S.shoulder],
    },
  },

  'trx-face-pull': {
    setup: [
      'Mahkamlash nuqtasiga qarab turing, TRX dastalarini ustdan ushlang — kaftlar pastga qaragan.',
      'Qo‘llar to‘liq yozilguncha orqaga og‘ing: tana boshdan tovongacha bir chiziq.',
    ],
    steps: ['Tirsaklarni baland va keng olib, dastalarni yuzga torting.', 'Oxirgi nuqtada kuraklarni qising.', 'Qo‘llarni nazorat bilan to‘liq yozing.'],
    cues: ['Tana qattiq taxtadek — bel egilmaydi.', 'Tortishni kuraklar bilan boshlang, faqat qo‘l bilan emas.', 'Qanchalik yotiqroq bo‘lsangiz, shunchalik qiyin.'],
    breathing: BREATH_PULL,
    mistakes: [M_HIPS_SAG, M_REAR_TUCK],
    benefits: [REAR_BEN, { id: 'joints', text: 'Yelka orqasi va aylantiruvchi mushaklarni birga ishlatib, yelka bo‘g‘imini himoya qiladi.' }],
    safety: {
      risk: 1,
      why: 'O‘z vazni, burchakni o‘zingiz tanlaysiz — xavf past. Asosiy xavf — dasta yoki mahkamlash bo‘shab ketishi.',
      joints: [],
      check: [TRX_ANCHOR, TRX_EVEN],
      stop: [S.shoulder],
    },
  },

  'trx-y-fly': {
    setup: ['Mahkamlash nuqtasiga qarab turing, dastalarni ustdan ushlang.', 'Qo‘llar oldinga to‘g‘ri yozilguncha orqaga og‘ing; tana planka holatida.'],
    steps: [
      'Tirsaklarni biroz bukilgan holda qotiring.',
      'Qo‘llarni yon va tepaga «Y» shaklida ko‘tarib, tanani mahkamlash nuqtasiga torting.',
      'Tepada kuraklarni pastga va bir-biriga qising.',
      'Tasmalarga qarshilik qilib, sekin boshlang‘ich holatga qayting.',
    ],
    cues: ['Tirsak burchagi o‘zgarmaydi.', 'Kuraklar pastda — yelkalar quloqqa ko‘tarilmasin.', 'Qanchalik orqaga og‘sangiz, shunchalik qiyin.'],
    breathing: BREATH_RAISE,
    mistakes: [M_HIPS_SAG, M_SHRUG, M_FLY_ELBOW],
    benefits: [REAR_BEN, { id: 'joints', text: 'Kuraklarni pastga tortuvchi mushaklarni kuchaytirib, qo‘lni tepaga xavfsiz ko‘tarishga yordam beradi.' }],
    safety: {
      risk: 1,
      why: 'O‘z vazni, burchakni o‘zingiz tanlaysiz — xavf past. Tepada yelka og‘riqsiz bo‘lishi kerak.',
      joints: [],
      check: [TRX_ANCHOR, TRX_EVEN, OVERHEAD_OK],
      stop: [S.shoulder],
    },
  },
};
