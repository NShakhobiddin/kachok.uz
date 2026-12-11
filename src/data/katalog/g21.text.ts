// Data: RepDB (repdb.co). Katalog 21-guruh matnlari: qorin va kor 2/2 (docs/mashqlar-katalogi-tz.md, 3.2 va 8-bo‘limlar).
import type { BenefitId, Mistake } from '../../types';
import { C, S } from '../safetyText';
import type { JointRisk } from '../safety';
import {
  ABD_BEN,
  ABS_BEN,
  ABS_POSTURE_BEN,
  ADD_BEN,
  BACK_FLEX,
  BACK_LEGS,
  BOSU_CHECK,
  BREATH_CRUNCH,
  BREATH_LEG_LIFT,
  BREATH_RAISE,
  BREATH_STEADY,
  CORE_MAT,
  DIZZY,
  DOG_MAT,
  FITBALL_CHECK,
  M_ABD_TOE,
  M_ARCH,
  M_BACK_LIFT,
  M_CORE_RUSH,
  M_HIPS_SAG,
  M_LEG_SWING,
  M_NECK_PULL,
  M_SWING,
  NECK_CRUNCH,
  OBL_BEN,
  PLANK_CORE_BEN,
  PU_BAR,
  PU_BOX,
  S_GROIN,
  S_HIP_OUT,
  UNSTABLE_CORE_BEN,
  WRIST_PUSH,
} from './common';
import type { CatText } from './types';

type Benefit = { id: BenefitId; text: string };

/* ---------- shu guruh uchun umumiy bo‘laklar ---------- */
const BREATH_KNEE = 'Tizzani tortganda nafas chiqaring, oyoqni qaytarganda nafas oling.';
const BREATH_UP = 'Ko‘tarilayotganda nafas chiqaring, tushayotganda nafas oling.';
const BALL_BAIL = 'Muvozanat yo‘qolsa oyoqlarni fitboldan polga tushiring.';
const PLANK_SHOULDER: JointRisk = {
  at: 'shoulder',
  how: 'Yelkalar bilakdan oldinga o‘tsa yoki «cho‘ksa», tana vazni yelka oldiga tushadi.',
  mod: 'Polni itarib, yelkalarni bilak ustida ushlang; og‘risa — tirsakka tayanib planka.',
};
const SIDE_SHOULDER: JointRisk = {
  at: 'shoulder',
  how: 'Tayanch yelka «cho‘ksa», tana vazni yelka bo‘g‘imiga osilib qoladi.',
  mod: 'Polni itarib, yelkani quloqdan uzoq tuting; og‘risa — tizzalarga tayanib yon planka.',
};
const HANG_BACK: JointRisk = {
  at: 'lowerBack',
  how: 'Oyoqni silkitib otish yoki pastga tashlab yuborish belni keskin bukib-egadi.',
  mod: 'Har takrorni tinch osilgan holatdan boshlang; og‘risa — turnikda tizza ko‘tarish.',
};
const HANG_SHOULDER: JointRisk = {
  at: 'shoulder',
  how: 'Yelka to‘liq bo‘shatilgan holda tebranib osilish yelka kapsulasini zo‘riqtiradi.',
  mod: 'Yelkalarni biroz pastga tortib «faol» osiling; og‘risa — «kapitan kursisi»da tizza ko‘tarish.',
};
const HANG_WHY = 'Butun tana vazni qo‘llarda: silkinib bajarish yelka va belni keskin zo‘riqtiradi, kaft sirpansa yiqilish mumkin.';
const HANG_BAIL = 'Kuch yetmasa oyoqlarni sekin tushiring va turnikdan oyoq uchiga yumshoq tushing.';
const COPEN_HIP: JointRisk = {
  at: 'hip',
  how: 'Tana vazni son ichki mushaklarida — keskin harakat chov paylarini tortadi.',
  mod: 'Qisqa richag (tizza skameykada), sekin harakat; og‘risa — yonboshlab pastki oyoqni ko‘tarish.',
};
const COPEN_SHOULDER: JointRisk = {
  at: 'shoulder',
  how: 'Tirsak yelka ostida bo‘lmasa yoki yelka «cho‘ksa», tayanch yelka zo‘riqadi.',
  mod: 'Tirsak to‘g‘ri yelka ostida, polni itaring; og‘risa — setni qisqartiring.',
};
const COPEN_CHECK = ['Skameyka barqaror va sirpanmaydi.', 'Tirsak ostida yumshoq gilam.'];
const COPEN_BAIL = 'Chovda og‘riq sezilsa oyoqni skameykadan oling va polga yonboshlab tushing.';
const M_COPEN_DROP: Mistake = { title: 'Tosning tushib ketishi', why: 'Tana bir chiziqdan chiqadi — yuk son ichki mushaklaridan ketadi.', fix: 'Tosni baland ushlang; qiyin bo‘lsa takrorlarni kamaytiring.' };
const M_HANG_SWING: Mistake = { title: 'Tebranib ko‘tarish', why: 'Inersiya ishlaydi, press kam yuklanadi, yelka keskin zo‘riqadi.', fix: 'Har takrordan oldin to‘liq to‘xtang, qorinni qotiring.' };
const M_HANG_DROP: Mistake = { title: 'Oyoqlarni tashlab yuborish', why: 'Tushish fazasi yo‘qoladi, tana tebranib qoladi.', fix: 'Oyoqlarni 2–3 soniyada tushiring.' };
const M_SHOULDERS_FWD: Mistake = { title: 'Yelkalarning oldinga ketishi', why: 'Tana vazni yelka oldiga tushadi, bilak keskin bukiladi.', fix: 'Yelkalarni bilak ustida ushlang, polni itaring.' };
const GRIP_BEN: Benefit = { id: 'grip', text: 'Turnikda osilish qo‘l siqish kuchini oshiradi.' };

export const TEXT: Record<string, CatText> = {
  'pilates-roll-over': {
    setup: [
      'Gilamda chalqancha yoting: oyoqlar to‘g‘ri va birga, qo‘llar tana yonida, kaftlar polga qaragan.',
      'Qorinni qotiring, bo‘yin bo‘sh.',
    ],
    steps: [
      'Oyoqlarni tik holatga ko‘taring — bel polga bosilgan qoladi.',
      'Qo‘llarni polga bosib tosni ko‘taring va oyoqlarni bosh ortiga, pol bilan parallel holatgacha olib boring.',
      'Oyoqlarni biroz oching, panjalarni o‘zingizga torting va umurtqani bo‘g‘imma-bo‘g‘im polga tushiring.',
      'Oyoqlar tik holatga qaytgach, keyingi takrorni boshlang.',
    ],
    cues: ['Harakatni qorin boshqaradi — oyoqni silkitib otmang.', 'Og‘irlik kuraklarda, bo‘yinda emas: dumalash kurak sathida to‘xtaydi.', 'Avval kichik amplitudada — tosni biroz ko‘tarib o‘rganing.'],
    breathing: 'Oyoqlarni bosh ortiga olib borayotganda nafas chiqaring, tushayotganda nafas oling.',
    mistakes: [
      { title: 'Oyoqlarni otib yuborish', why: 'Inersiya tanani bo‘yinga «tashlaydi» — bo‘yin keskin bukiladi.', fix: 'Sekin, qorin kuchi bilan ko‘taring; qo‘llarni polga bosing.' },
      { title: 'Bo‘yinga og‘irlik berish', why: 'Bo‘yin umurtqalari tana vaznini ko‘taradi.', fix: 'Dumalashni kurak sathida to‘xtating, nigoh shiftda.' },
      { title: 'Polga birdaniga tushish', why: 'Bel keskin bukiladi, nazorat yo‘qoladi.', fix: 'Umurtqani bittadan, sekin tushiring.' },
    ],
    benefits: [ABS_BEN, { id: 'backHealth', text: 'Umurtqani bo‘g‘imma-bo‘g‘im bukib-yozish orqa harakatchanligini yaxshilaydi.' }],
    safety: {
      risk: 2,
      why: 'Bosh ortiga dumalashda tana vazni kurak va bo‘yinga tushadi; tez bajarilsa bo‘yin keskin bukiladi.',
      joints: [
        {
          at: 'neck',
          how: 'Oyoqlar bosh ortiga o‘tganda bo‘yin keskin bukilib, tana vaznining bir qismini ushlaydi.',
          mod: 'Tavsiya etilmaydi: bo‘yinda og‘riq yoki churra bo‘lsa bajarmang. O‘rniga — chalqancha yotib oyoq ko‘tarish yoki «o‘lik qo‘ng‘iz».',
        },
        {
          at: 'lowerBack',
          how: 'Oyoqni otib yuborish yoki tez tushish bel umurtqalarini keskin bukadi.',
          mod: 'Sekin, umurtqama-umurtqa tushing; tizzalarni biroz bukib amplitudani kichraytiring.',
        },
      ],
      check: ['Gilam yumshoq va sirpanmaydi; bosh ortida bo‘sh joy.'],
      bail: 'Qiyin bo‘lsa tizzalarni buking va sekin chalqancha holatga qayting.',
      failure: 'form',
      stop: [S.neck, S.back, DIZZY],
    },
  },

  'pilates-side-bend': {
    setup: [
      'Bir sonda yonboshlab o‘tiring: oyoqlar yonga cho‘zilgan, ustki oyoq kafti pastkisining oldida.',
      'Tayanch kaft yelka ostida polda, ustki qo‘l son ustida.',
    ],
    steps: [
      'Kaft va oyoqlarga tiralib tosni ko‘taring — tana yon plankaga chiqadi.',
      'Ustki qo‘lni bosh ustidan cho‘zing — kaftdan oyoqqacha uzun yoy hosil bo‘ladi.',
      'Tosni nazorat bilan gilamga tushiring, qo‘l son ustiga qaytadi.',
      'Takrorlarni tugatib, tomonni almashtiring.',
    ],
    cues: ['Polni itaring — tayanch yelka kaft ustida, quloqdan uzoq.', 'Ustki qo‘l uzunga cho‘ziladi — yonga «sinib» qolmang.', 'Ko‘tarilish va tushish bir xil sur’atda.'],
    breathing: BREATH_UP,
    mistakes: [
      { title: 'Yelkaning cho‘kishi', why: 'Tana vazni yelka bo‘g‘imiga osiladi.', fix: 'Polni itarib, yelkani quloqdan uzoq tuting.' },
      { title: 'Tosni oldinga yoki orqaga burish', why: 'Yon mushaklar o‘rniga yelka va bel ishlaydi.', fix: 'Tos va ko‘krak bir tekislikda, oldinga qaragan.' },
    ],
    benefits: [OBL_BEN, { id: 'joints', text: 'Yelkani tana vazni ostida barqaror ushlashni o‘rgatadi.' }],
    safety: {
      risk: 1,
      why: 'O‘z vazni bilan; tana vazni bitta qo‘lda — bilak va yelka zo‘riqishi asosiy xavf.',
      joints: [
        SIDE_SHOULDER,
        {
          at: 'wrist',
          how: 'Tana vazni bitta kaftda — bilak keskin orqaga bukiladi.',
          mod: 'Barmoqlarni keng yoying, kaft ostiga yupqa to‘shak qo‘ying; og‘risa — tirsakka tayanib yon planka.',
        },
      ],
      check: [CORE_MAT],
      stop: [S.shoulder, S.wrist],
    },
  },

  'plank-knee-tuck': {
    setup: ['Baland plankaga turing: kaftlar yelka ostida, tana boshdan tovongacha bir chiziqda.', 'Polni itarib, qorin va dumbani qotiring.'],
    steps: ['Bir tizzani ko‘krak ostiga torting — tos ko‘tarilmasin.', 'Oyoqni nazorat bilan orqaga, plankaga qaytaring.', 'Ikkinchi oyoq bilan takrorlang va navbatlashtiring.'],
    cues: ['Tos yelka sathida — ko‘tarilsa mashq «pike»ga aylanadi.', 'Tizzani qorin bilan torting, tayanch oyoqdan sakramang.', 'Bu «alpinist»ning sekin, nazoratli varianti.'],
    breathing: BREATH_KNEE,
    mistakes: [
      M_HIPS_SAG,
      { title: 'Tosni tepaga ko‘tarish', why: 'Planka buziladi, qorin kam ishlaydi.', fix: 'Tosni yelka sathida ushlang.' },
      M_CORE_RUSH,
    ],
    benefits: [ABS_BEN, PLANK_CORE_BEN],
    safety: {
      risk: 1,
      why: 'O‘z vazni bilan — xavf past; bilak va yelkaga tayanch yuklama tushadi.',
      joints: [WRIST_PUSH, PLANK_SHOULDER],
      check: [DOG_MAT],
      stop: [S.wrist, S.shoulder],
    },
  },

  'russian-twist': {
    setup: ['Polga o‘tiring, tizzalar bukilgan, oyoq kaftlari polda.', 'Gavdani biroz orqaga og‘diring, bel tekis; kaftlarni ko‘krak oldida birlashtiring.'],
    steps: [
      'Ko‘krak va yelkalarni bir tomonga buring, qo‘llar son yoniga boradi.',
      'Nazorat bilan o‘rtadan o‘tib, ikkinchi tomonga buring.',
      'Navbat bilan belgilangan marta takrorlang.',
    ],
    cues: ['Faqat qo‘llar emas — ko‘krak bilan birga buriling.', 'Ko‘krak ochiq, umurtqa uzun.', 'Oson bo‘lsa — oyoqlarni poldan ko‘taring yoki girya oling.'],
    breathing: 'Burilganda nafas chiqaring, o‘rtaga qaytganda nafas oling.',
    mistakes: [
      { title: 'Faqat qo‘llarni burish', why: 'Gavda qimirlamaydi — qiyshiq mushaklar kam ishlaydi.', fix: 'Ko‘krak va yelkalarni qo‘llar bilan birga buring.' },
      { title: 'Bukchayib o‘tirish', why: 'Bel yumaloqlanadi — yuk disklarga tushadi.', fix: 'Ko‘krakni oching, kamroq orqaga og‘iling.' },
      M_CORE_RUSH,
    ],
    benefits: [OBL_BEN, ABS_BEN],
    safety: {
      risk: 1,
      why: 'O‘z vazni bilan — xavf past; bukchayib tez burilish belga yoqmaydi.',
      joints: [
        {
          at: 'lowerBack',
          how: 'O‘tirgan holatda bukchayib burilish bel disklariga bosim beradi.',
          mod: 'Bel tekis, oyoqlar polda, amplituda kichik; og‘risa — Pallof press.',
        },
      ],
      check: [CORE_MAT],
      stop: [S.back],
    },
  },

  'scissor-kicks': {
    setup: ['Chalqancha yoting, oyoqlar to‘g‘ri; kaftlarni dumba ostiga qo‘ying.', 'Belni polga bosing, qorinni qotiring.'],
    steps: [
      'Ikkala oyoqni poldan ko‘taring.',
      'Bir oyoqni yuqoriga, ikkinchisini pastga — «qaychi» kabi navbat bilan almashtiring.',
      'Bir maromda, belgilangan marta takrorlang.',
    ],
    cues: ['Bel butun set davomida polga bosilgan.', 'Oyoqlar to‘g‘ri, pastdagi oyoq poldan bir necha santimetr yuqorida.', 'Boshqa variant: oyoqlarni yonma-yon chalishtirib bajarish.'],
    breathing: BREATH_STEADY,
    mistakes: [M_BACK_LIFT, M_LEG_SWING],
    benefits: [ABS_BEN, ABS_POSTURE_BEN],
    safety: {
      risk: 1,
      why: 'O‘z vazni bilan — xavf past; oyoqlar past tushsa bel egiladi.',
      joints: [BACK_LEGS],
      check: [CORE_MAT],
      stop: [S.back],
    },
  },

  'side-plank-leg-lift': {
    setup: [
      'Yonboshlab yoting: tirsak yelka ostida, oyoqlar ustma-ust.',
      'Tosni ko‘tarib, boshdan oyoqqacha bir chiziqda yon plankaga chiqing; ustki qo‘l belda.',
    ],
    steps: [
      'Ustki oyoqni to‘g‘ri holda tepaga ko‘taring.',
      'Tosni tushirmasdan, oyoqni nazorat bilan pastga tushiring.',
      'Bir tomonni tugatib, ikkinchi tomonga o‘ting.',
    ],
    cues: ['Tos butun set davomida baland.', 'Oyoqni tovon bilan boshlab ko‘taring.', 'Boshdan pastki oyoqqacha bir chiziq.'],
    breathing: BREATH_LEG_LIFT,
    mistakes: [
      { title: 'Tosning pastga tushishi', why: 'Yon mushaklar va dumba yuki kamayadi, yelka zo‘riqadi.', fix: 'Tosni ko‘tarib turing; qiyin bo‘lsa pastki tizzani buking.' },
      M_ABD_TOE,
    ],
    benefits: [OBL_BEN, ABD_BEN],
    safety: {
      risk: 1,
      why: 'O‘z vazni bilan; tana vazni bitta tirsakda — yelkani nazorat qilish kerak.',
      joints: [SIDE_SHOULDER],
      check: [CORE_MAT],
      stop: [S.shoulder, S_HIP_OUT],
    },
  },

  'sit-ups': {
    setup: [
      'Chalqancha yoting, tizzalar bukilgan, oyoq kaftlari polda.',
      'Barmoq uchlarini chakkaga qo‘ying yoki qo‘llarni ko‘krakda chalishtiring.',
    ],
    steps: [
      'Iyakni biroz tushirib, umurtqani bo‘g‘imma-bo‘g‘im buking va gavdani tik holatgacha ko‘taring.',
      'Tepada yarim soniya to‘xtang.',
      'Nazorat bilan, umurtqama-umurtqa polga tushing.',
    ],
    cues: ['Silkinmang — yuqoriga «o‘ralib» ko‘tariling.', 'Oyoqlar poldan uzilsa — ularni biror narsa ostiga qisting.', 'Qo‘llar boshni faqat ushlaydi, tortmaydi.'],
    breathing: BREATH_UP,
    mistakes: [
      M_NECK_PULL,
      { title: 'Silkinib ko‘tarilish', why: 'Inersiya ishlaydi, bel keskin bukiladi.', fix: 'Sekin, umurtqani bukib ko‘tariling.' },
      { title: 'Polga tashlanib tushish', why: 'Qaytish fazasi yo‘qoladi, bosh polga uriladi.', fix: 'Tushishni 2–3 soniyada bajaring.' },
    ],
    benefits: [ABS_BEN, ABS_POSTURE_BEN],
    safety: {
      risk: 1,
      why: 'O‘z vazni bilan; ko‘p takrorli bukilish va boshni qo‘l bilan tortish — asosiy xavf.',
      joints: [BACK_FLEX, NECK_CRUNCH],
      check: [CORE_MAT],
      stop: [S.back, S.neck],
    },
  },

  'supine-windshield-wipers': {
    setup: [
      'Chalqancha yoting, qo‘llar yon tomonga yoyilgan, kaftlar polda.',
      'Oyoqlarni tik ko‘taring — to‘g‘ri yoki (osonroq) tizzalar bukilgan holda.',
    ],
    steps: [
      'Ikkala oyoqni birga bir tomonga tushiring — yelkalar poldan uzilmaguncha.',
      'Qorin bilan oyoqlarni o‘rtaga qaytaring.',
      'Ikkinchi tomonga tushiring va navbatlashtiring.',
    ],
    cues: ['Ikkala yelka polda — amplitudani ular belgilaydi.', 'Oyoqlar birga, tos bir butun bo‘lib buriladi.', 'Avval tizzalar bukik holda o‘rganing, keyin to‘g‘ri oyoqda.'],
    breathing: 'Oyoqlarni yonga tushirganda nafas oling, o‘rtaga qaytarganda nafas chiqaring.',
    mistakes: [
      { title: 'Yelkaning poldan uzilishi', why: 'Burilish beldan bo‘ladi, qiyshiq mushaklar kam ishlaydi.', fix: 'Amplitudani kichraytiring, qo‘llarni polga bosing.' },
      M_LEG_SWING,
    ],
    benefits: [OBL_BEN, ABS_BEN],
    safety: {
      risk: 1,
      why: 'O‘z vazni bilan; to‘g‘ri oyoqlar uzun richag — past tushganda bel buraladi.',
      joints: [
        {
          at: 'lowerBack',
          how: 'Oyoqlar yonga past tushganda bel buralib, poldan uziladi.',
          mod: 'Tizzalarni bukib, amplitudani kichraytiring — yelkalar poldan uzilmasin.',
        },
      ],
      check: [CORE_MAT],
      stop: [S.back],
    },
  },

  'v-ups': {
    setup: ['Chalqancha yoting: qo‘llar bosh ortiga cho‘zilgan, oyoqlar to‘g‘ri va birga.', 'Qorinni qotiring, belni polga yaqinlashtiring.'],
    steps: [
      'Bir vaqtda gavda va to‘g‘ri oyoqlarni ko‘taring — tana dumbada «V» shaklini oladi.',
      'Qo‘llarni boldir yoki oyoq uchlariga cho‘zing, 1 soniya muvozanat saqlang.',
      'Gavda va oyoqlarni nazorat bilan polga tushiring.',
    ],
    cues: ['Oyoqlar to‘g‘ri — tizzalarni bukmang.', 'Tepada dumbada muvozanat, ko‘krak ochiq.', 'Qiyin bo‘lsa — tizzalarni ko‘krakka yig‘ib boshlang.'],
    breathing: BREATH_UP,
    mistakes: [
      { title: 'Polga tashlanib tushish', why: 'Bel egilib poldan uziladi, nazorat yo‘qoladi.', fix: 'Sekin tushing, oyoqlarni poldan biroz yuqorida to‘xtating.' },
      { title: 'Oyoqlarni otib yuborish', why: 'Inersiya ishlaydi, son bukuvchilari asosiy ishni oladi.', fix: 'Qo‘l va oyoqlarni bir tezlikda ko‘taring.' },
    ],
    benefits: [ABS_BEN, { id: 'balance', text: 'Tepada dumbada muvozanat — tanani boshqarish qobiliyatini oshiradi.' }],
    safety: {
      risk: 1,
      why: 'O‘z vazni bilan, lekin uzun richag — tushishda bel egilishi asosiy xavf.',
      joints: [BACK_LEGS],
      check: [CORE_MAT],
      stop: [S.back],
    },
  },

  'machine-seated-crunch': {
    setup: [
      'O‘rindiqni moslang: ko‘krak yostig‘i yoki tutqichlar ko‘krak yuqorisida, oyoqlar rolik ostida mahkam.',
      'Tutqichlarni ushlang, orqa suyanchiqqa tiraling.',
    ],
    steps: [
      'Qorinni qisqartirib, gavdani oldinga-pastga buking.',
      'Pastda 1 soniya qisib turing.',
      'Nazorat bilan boshlang‘ich holatga qayting — og‘irlik blokka urilmasin.',
    ],
    cues: ['Harakatni qorin boshlaydi, qo‘llar emas.', 'Qovurg‘alarni tosga yaqinlashtiring.', 'Silkinmang, sekin qayting.'],
    breathing: BREATH_CRUNCH,
    mistakes: [
      { title: 'Qo‘l bilan tortish', why: 'Ishni qo‘l va yelka bajaradi, qorin kam ishlaydi.', fix: 'Tutqichlarni faqat ushlang, qorindan buking.' },
      { title: 'Og‘ir vazn bilan silkinish', why: 'Inersiya ishlaydi, bel zo‘riqadi.', fix: 'Vaznni kamaytirib, sekin bajaring.' },
    ],
    benefits: [{ id: 'core', text: 'Vazn qo‘shish oson — qorin kuchini bosqichma-bosqich oshirish mumkin.' }, ABS_POSTURE_BEN],
    safety: {
      risk: 1,
      why: 'Trenajyor harakatni yo‘naltiradi — xavf past; og‘ir vazn bilan silkinish belga yoqmaydi.',
      joints: [
        {
          at: 'lowerBack',
          how: 'Og‘ir vaznda silkinib bukilish bel disklariga bosim beradi.',
          mod: 'Yengilroq vazn, kichikroq amplituda; og‘risa — planka yoki «o‘lik qo‘ng‘iz».',
        },
      ],
      check: [C.stack, C.seat('ko‘krak yostig‘i ko‘krak yuqorisida, oyoqlar rolik ostida')],
      stop: [S.back],
    },
  },

  'balance-dome-crunch': {
    setup: [
      'BOSUni gumbazi tepaga qilib qo‘ying, ustiga o‘tirib, beli gumbazga tegadigan qilib orqaga yoting.',
      'Tizzalar bukilgan, oyoq kaftlari polda tos kengligida; barmoq uchlari chakkada.',
    ],
    steps: [
      'Qovurg‘alarni tosga yaqinlashtirib, yelka va kuraklarni ko‘taring.',
      'Tepada qisqa to‘xtang — bel gumbazda qoladi.',
      'Sekin boshlang‘ich holatga qayting.',
    ],
    cues: ['Harakatni ko‘krak qafasi boshlaydi, bosh emas.', 'Oyoqlar polda mahkam, tos qimirlamaydi — BOSU dumalab ketmasin.', 'Avval kichik amplituda, keyin gumbaz ustida orqaroqqa tushing.'],
    breathing: BREATH_CRUNCH,
    mistakes: [
      M_NECK_PULL,
      { title: 'Juda orqaga tushish', why: 'Bel ortiqcha egilib, bo‘g‘imchalar siqiladi.', fix: 'Faqat yelkalar gumbaz orqasiga tushsin.' },
    ],
    benefits: [ABS_BEN, UNSTABLE_CORE_BEN],
    safety: {
      risk: 1,
      why: 'Pastda, o‘z vazni bilan — xavf past; BOSU sirpanishi va boshni tortish — asosiy xato.',
      joints: [
        NECK_CRUNCH,
        {
          at: 'lowerBack',
          how: 'Gumbaz ustida bel orqaga egiladi; juda orqaga tushish bel bo‘g‘imchalarini siqadi.',
          mod: 'Kichik amplitudadan boshlang; og‘risa — polda oddiy qisqarish.',
        },
      ],
      check: [BOSU_CHECK],
      stop: [S.neck, S.back],
    },
  },

  'bent-knee-copenhagen-raises': {
    setup: [
      'Skameyka yonida yonboshlab yoting, ustki oyoqning tizza ichki qismini skameykaga qo‘ying.',
      'Pastki tirsak yelka ostida, pastki oyoq tizzadan bukilgan.',
    ],
    steps: [
      'Tosni ko‘taring — boshdan ustki tizzagacha bir chiziq.',
      'Bukilgan pastki tizzani skameyka tomon yuqoriga ko‘taring, tos baland qoladi.',
      'Tizzani sekin tushiring, tos tushmasin.',
      'Takrorlarni tugatib, dam oling va tomonni almashtiring.',
    ],
    cues: ['Bu — to‘g‘ri oyoqli Kopengagen plankaga tayyorlov: qisqa richag yukni kamaytiradi.', 'Tos baland, tana bir chiziqda.', 'Sekin bajaring; chovda keskin tortilish sezilsa — to‘xtang.'],
    breathing: BREATH_LEG_LIFT,
    mistakes: [M_COPEN_DROP, M_SWING],
    benefits: [ADD_BEN, OBL_BEN],
    safety: {
      risk: 1,
      why: 'O‘z vazni bilan, qisqa richag; son ichki mushaklari keskin cho‘zilsa jarohatlanishi mumkin.',
      joints: [COPEN_HIP, COPEN_SHOULDER],
      check: COPEN_CHECK,
      bail: COPEN_BAIL,
      stop: [S_GROIN, S.hip],
    },
  },

  'copenhagen-plank-raises': {
    setup: [
      'Skameyka yonida yonboshlab yoting, ustki oyoqni (tizzani yoki oyoq kaftining ichki qismini) skameykaga qo‘ying.',
      'Pastki tirsak yelka ostida, pastki oyoq skameyka ostida osilib turadi.',
    ],
    steps: [
      'Tosni ko‘taring — boshdan ustki oyoqqacha bir chiziq.',
      'Pastki oyoqni yuqoriga — ustki oyoqqa deyarli tekkuncha ko‘taring.',
      'Pastki oyoqni sekin tushiring, tos baland qoladi.',
      'Takrorlarni tugatib, dam oling va tomonni almashtiring.',
    ],
    cues: ['Avval ustki tizzani skameykaga qo‘ying; oson bo‘lgach — oyoq kaftini.', 'Tos baland, tana bir chiziqda.', 'Sekin bajaring; chovda keskin tortilish sezilsa — to‘xtang.'],
    breathing: BREATH_LEG_LIFT,
    mistakes: [M_COPEN_DROP, M_SWING],
    benefits: [ADD_BEN, OBL_BEN],
    safety: {
      risk: 2,
      why: 'Uzun richag: tana vazni son ichki mushaklarida — chov jarohati va tizza ichki payiga yonlama yuk xavfi.',
      joints: [
        COPEN_HIP,
        {
          at: 'knee',
          how: 'Oyoq kafti skameykada bo‘lsa, tizza ichki payiga yonlama yuk tushadi.',
          mod: 'Ustki tizzani skameykaga qo‘yib bajaring; og‘risa — bukilgan oyoqli variant.',
        },
      ],
      check: COPEN_CHECK,
      bail: COPEN_BAIL,
      failure: 'form',
      stop: [S_GROIN, S.hip, S.knee],
    },
  },

  'medicine-ball-side-throw': {
    setup: [
      'Mustahkam devorga yoki ochiq maydonga yon tomoningiz bilan turing; oyoqlar yelkadan biroz keng.',
      'Tibbiy to‘pni ikki qo‘lda gavda oldida ushlang, tizzalar yengil bukik.',
    ],
    steps: [
      'Gavda va to‘pni nishonga teskari — orqa son tomonga buring, ko‘krak ochiq.',
      'Orqa sonni oldinga burib, orqa oyoq uchida aylaning — burilish tosdan boshlanadi.',
      'Gavda va qo‘llar ergashib, to‘pni ikki qo‘l bilan kuch bilan yonga oting.',
      'To‘pni oling, holatni tiklang; takrorlarni tugatib, tomonni almashtiring.',
    ],
    cues: ['Otish tosdan boshlanadi — gavda va qo‘llar unga ergashadi.', 'Portlovchi, lekin bel tekis — yonga egilmang.', 'Tez ota oladigan yengil to‘p tanlang.'],
    breathing: 'Otayotganda keskin nafas chiqaring, to‘pni olganda nafas oling.',
    mistakes: [
      { title: 'Faqat qo‘l bilan otish', why: 'Tos va qiyshiq mushaklar ishlamaydi, yelka zo‘riqadi.', fix: 'Avval tosni buring, qo‘llar oxirida ishlaydi.' },
      { title: 'Juda og‘ir to‘p', why: 'Burilish sekinlashib, otish itarishga aylanadi.', fix: 'Yengilroq to‘p oling — tezlik muhim.' },
    ],
    benefits: [OBL_BEN, { id: 'longevity', text: 'Tos va gavdaning burilish kuchini oshiradi — sport va kundalik harakatlarda foydali.' }],
    safety: {
      risk: 1,
      why: 'Yengil to‘p bilan — xavf past; bel bilan burilish va atrofdagilarga to‘p tegishi — asosiy xavf.',
      joints: [
        {
          at: 'lowerBack',
          how: 'Beldan burilish yoki yonga egilib otish bel disklarini zo‘riqtiradi.',
          mod: 'Burilish tos va oyoqdan, bel tekis; yengilroq to‘p oling.',
        },
      ],
      check: ['To‘p yo‘lida hech kim yo‘q; devor mustahkam.', 'To‘p yoriqsiz, qo‘lda sirpanmaydi.'],
      stop: [S.back],
    },
  },

  'hanging-pike': {
    setup: ['Turnikda yelka kengligida, kaftlar oldinga qaragan holda osiling.', 'Yelkalarni biroz pastga torting, qorinni qotiring — tana tinch.'],
    steps: [
      'Oyoqlarni iloji boricha to‘g‘ri holda, ravon yoy bo‘ylab yuqoriga ko‘taring.',
      'Oyoq uchlarini qo‘llar orasida turnikka yaqinlashtiring.',
      'Oyoqlarni sekin osilgan holatga tushiring, tebranishni to‘xtatib takrorlang.',
    ],
    cues: ['Silkinmang — har takror tinch osilgan holatdan boshlanadi.', 'To‘liq amplituda qiyin bo‘lsa — avval pol bilan parallelgacha ko‘taring.', 'Tepada tosni ko‘krak tomon «o‘rang».'],
    breathing: BREATH_RAISE,
    mistakes: [M_HANG_SWING, M_HANG_DROP],
    benefits: [ABS_BEN, GRIP_BEN],
    safety: {
      risk: 2,
      why: HANG_WHY,
      joints: [HANG_BACK, HANG_SHOULDER],
      check: [PU_BAR, PU_BOX],
      bail: HANG_BAIL,
      failure: 'form',
      stop: [S.back, S.shoulder],
    },
  },

  'toes-to-bar': {
    setup: ['Turnikda yelka kengligida, kaftlar oldinga qaragan holda to‘g‘ri qo‘llarda osiling.', 'Keng orqa mushak va qorinni qotiring — tana tebranmasin.'],
    steps: [
      'Oyoqlarni yuqoriga ko‘tarib, oyoq uchlarini turnikka yaqinlashtiring.',
      'Oyoq uchlari bilan turnikka qo‘llar orasida teging.',
      'Oyoqlarni nazorat bilan tushiring, tebranishni to‘xtatib takrorlang.',
    ],
    cues: ['Harakatni qorin boshlaydi — oyoq bilan tepmang.', 'Ko‘tarishda kuchli nafas chiqaring.', 'Turnikka yetmasangiz — avval turnikda oyoq ko‘tarishni o‘zlashtiring.'],
    breathing: 'Ko‘tarayotganda kuchli nafas chiqaring, tushirayotganda nafas oling.',
    mistakes: [M_HANG_SWING, M_HANG_DROP],
    benefits: [ABS_BEN, GRIP_BEN],
    safety: {
      risk: 2,
      why: HANG_WHY,
      joints: [HANG_BACK, HANG_SHOULDER],
      check: [PU_BAR, PU_BOX],
      bail: HANG_BAIL,
      failure: 'form',
      stop: [S.back, S.shoulder],
    },
  },

  'banded-pallof-press': {
    setup: [
      'Rezinani ko‘krak balandligida mahkam tayanchga iling va unga yon tomoningiz bilan turing.',
      'Rezina tortilguncha yonga qadam qo‘ying; uchini ikki qo‘lda ko‘krak o‘rtasida ushlang, tizzalar yumshoq.',
    ],
    steps: [
      'Qo‘llarni ko‘krakdan oldinga to‘liq to‘g‘rilang — gavda tayanch tomon burilmasin.',
      '1–2 soniya qimirlamay ushlang.',
      'Qo‘llarni nazorat bilan ko‘krakka qaytaring; takrorlardan so‘ng ikkinchi tomonga o‘giriling.',
    ],
    cues: ['Ish — gavdani qimirlatmaslikda, itarishda emas.', 'Qovurg‘alar pastda, dumba yengil qisilgan.', 'Qiyinlashtirish: tayanchdan uzoqroq turing yoki qalinroq rezina oling.'],
    breathing: 'Itarayotganda nafas chiqaring, ushlab turganda bir maromda nafas oling.',
    mistakes: [
      { title: 'Gavdaning burilishi', why: 'Burilishga qarshi turish — mashq maqsadi — yo‘qoladi.', fix: 'Yengilroq rezina oling yoki tayanchga yaqinroq turing.' },
      M_ARCH,
    ],
    benefits: [{ id: 'backHealth', text: 'Umurtqani burilishdan himoya qiluvchi mushaklarni kuchaytiradi — bel og‘rig‘ida xavfsiz kor mashqi.' }, OBL_BEN],
    safety: {
      risk: 1,
      why: 'Rezina bilan, tik turib — xavf past; asosiy xavf — rezina uzilishi yoki tayanchdan chiqib ketishi.',
      joints: [],
      check: [C.band],
      stop: [S.back],
    },
  },

  'medicine-ball-slam': {
    setup: [
      'Oyoqlar yelka kengligida turing, slem-to‘pni ikki qo‘lda tos oldida ushlang.',
      'Faqat sakramaydigan (slem) to‘p ishlating — oddiy tibbiy to‘p poldan qaytib yuzga sakraydi.',
    ],
    steps: [
      'Tosni to‘g‘rilab, to‘pni bosh ustiga ko‘taring va cho‘ziling.',
      'Qorinni qisqartirib, to‘pni oyoqlar orasiga, polga kuch bilan uring.',
      'O‘tirib, bel tekis holda to‘pni poldan oling va takrorlang.',
    ],
    cues: ['Butun tana bilan uring — faqat qo‘l bilan emas.', 'To‘pni olishda o‘tiring, bel bilan engashmang.', 'Har urishdan keyin bir lahza holatni tiklang.'],
    breathing: 'Ko‘targanda nafas oling, urganda keskin nafas chiqaring.',
    mistakes: [
      { title: 'To‘pni bukchayib olish', why: 'Tez sur’atda yumaloq bel bilan engashish bel disklarini zo‘riqtiradi.', fix: 'Tizza va tosni bukib, o‘tirib oling.' },
      { title: 'Sakraydigan to‘p', why: 'Oddiy tibbiy to‘p poldan qaytib yuz yoki iyakka uriladi.', fix: 'Faqat slem-to‘p (sakramaydigan) ishlating.' },
    ],
    benefits: [ABS_BEN, { id: 'heart', text: 'Tez sur’atda butun tana ishlaydi — yurak urishi tez ko‘tariladi.' }],
    safety: {
      risk: 1,
      why: 'Yengil to‘p bilan — xavf past; sakraydigan to‘p va bukchayib olish — asosiy xavf.',
      joints: [
        {
          at: 'lowerBack',
          how: 'To‘pni bukchayib olish va urishda belni keskin bukish bel disklarini zo‘riqtiradi.',
          mod: 'To‘pni o‘tirib, bel tekis holda oling; urishda tizza va tosdan buking.',
        },
        {
          at: 'shoulder',
          how: 'To‘pni bosh ustiga keskin ko‘tarish yelkani zo‘riqtiradi.',
          mod: 'Yengilroq to‘p oling; og‘risa — to‘pni ko‘krak balandligidan uring.',
        },
      ],
      check: ['To‘p sakramaydigan (slem) va yoriqsiz.', 'Atrofda bo‘sh joy, pol mustahkam.'],
      stop: [S.back, S.shoulder],
    },
  },

  'ball-pike': {
    setup: ['Baland plankaga turing: kaftlar yelka ostida, oyoq uchlari yoki boldirlar fitbol ustida.', 'Qorinni qotiring, oyoqlar to‘g‘ri.'],
    steps: [
      'Oyoqlarni to‘g‘ri ushlab, tosni tepaga ko‘taring — fitbol oyoq uchlari tomon dumalaydi.',
      'Tana teskari «V» shaklini oladi; tepada qisqa to‘xtang.',
      'Nazorat bilan fitbolni orqaga dumalatib, plankaga qayting.',
    ],
    cues: ['Oyoqlar to‘g‘ri — tizzalarni bukmang.', 'Harakat tosdan, beldan emas.', 'Qiyin bo‘lsa — avval fitbolda tizzani ko‘krakka tortishni o‘zlashtiring.'],
    breathing: 'Tosni ko‘targanda nafas chiqaring, plankaga qaytganda nafas oling.',
    mistakes: [M_HIPS_SAG, M_SHOULDERS_FWD],
    benefits: [ABS_BEN, UNSTABLE_CORE_BEN],
    safety: {
      risk: 2,
      why: 'Oyoqlar beqaror fitbolda, bosh pastda: muvozanat yo‘qolsa yuz bilan yiqilish xavfi bor.',
      joints: [WRIST_PUSH, PLANK_SHOULDER],
      check: [FITBALL_CHECK, 'Oldingizda bo‘sh joy, ostida gilam.'],
      bail: BALL_BAIL,
      failure: 'form',
      stop: [S.wrist, S.shoulder],
    },
  },

  'stability-ball-knee-tuck': {
    setup: ['Baland plankaga turing: kaftlar yelka ostida, boldirlar yoki oyoq ustki qismi fitbol ustida.', 'Tana boshdan tovongacha bir chiziqda, qorin qotgan.'],
    steps: [
      'Tizzalarni ko‘krakka tortib, fitbolni o‘zingizga dumalating.',
      'Oyoqlarni to‘liq yozib, fitbolni orqaga — plankaga qaytaring.',
      'Belgilangan marta takrorlang.',
    ],
    cues: ['Tos tepaga ko‘tarilmaydi — gavda tekis.', 'Yelkalar bilak ustida, oldinga ketmasin.', 'Sekin qaytish — mashqning yarmi.'],
    breathing: BREATH_KNEE,
    mistakes: [M_HIPS_SAG, M_SHOULDERS_FWD],
    benefits: [ABS_BEN, UNSTABLE_CORE_BEN],
    safety: {
      risk: 1,
      why: 'Oyoqlar beqaror fitbolda — asosiy xavf muvozanat yo‘qolishi; harakat past va qisqa.',
      joints: [WRIST_PUSH, PLANK_SHOULDER],
      check: [FITBALL_CHECK],
      bail: BALL_BAIL,
      stop: [S.wrist, S.shoulder],
    },
  },
};
