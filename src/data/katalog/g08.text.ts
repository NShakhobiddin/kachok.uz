// Data: RepDB (repdb.co). Katalog 8-guruh matnlari: yelka 1/3 (docs/mashqlar-katalogi-tz.md, 3.2 va 8-bo‘limlar).
import { BREATH_PRESS, BREATH_PULL } from '../exerciseText';
import { C, S } from '../safetyText';
import {
  BACK_ROW,
  BREATH_OHP,
  BREATH_RAISE,
  BREATH_ROW,
  BREATH_SHRUG,
  CARRY_BACK,
  CARRY_BAIL,
  CARRY_BEN,
  CARRY_PATH,
  CARRY_SHOULDER,
  DB_OH_BAIL,
  DB_OH_CHECK,
  EZ_BEN,
  FRONT_BEN,
  FRONT_WHY,
  LANDMINE_BEN,
  LANDMINE_FIX,
  LANDMINE_WHY,
  LIGHT_CHECK,
  LOWBACK_OHP,
  M_ARCH,
  M_BAR_FWD,
  M_CARRY_ARCH,
  M_CARRY_ELBOW,
  M_FRONT_HIGH,
  M_FRONT_SWING,
  M_HEAD_FWD,
  M_PRESS_HALF,
  M_ROW_SWING,
  M_SEAT_ARCH,
  M_SHRUG,
  M_SHRUG_ELBOW,
  M_SHRUG_ROLL,
  M_STAND_SWING,
  M_TWIST,
  M_UPRIGHT_HANDS,
  M_UPRIGHT_HIGH,
  M_WRIST_BACK,
  NECK_SHRUG,
  OHP_BAIL,
  OHP_BEN,
  OHP_BONE,
  OHP_CHIN,
  OHP_RACK,
  OHP_WHY,
  OVERHEAD_OK,
  ROW_BAIL,
  ROW_LIFT,
  ROW_WHY,
  SHOULDER_FRONT,
  SHOULDER_OHP,
  SHOULDER_SMITH_OH,
  SHOULDER_UPRIGHT,
  SHRUG_BEN,
  SHRUG_WHY,
  SMITH_BAIL,
  SMITH_OH_STOPS,
  SMITH_RACK,
  UNI_BEN,
  UPRIGHT_BEN,
  UPRIGHT_WHY,
  WRIST_BAR,
  WRIST_UPRIGHT,
} from './common';
import type { CatText } from './types';

const UPRIGHT_STEPS = [
  'Tirsaklarni yon tomonga va yuqoriga olib, shtangani tanaga yaqin torting.',
  'Tirsaklar yelka sathiga yetganda — shtanga pastki ko‘krakda — qisqa to‘xtang.',
  'Nazorat bilan qo‘llar to‘liq to‘g‘rilanguncha tushiring.',
];
const SHRUG_STEPS = [
  'Ko‘krak ko‘tarilgan, iyak tekis holda yelkalarni quloqqa tomon tik ko‘taring.',
  'Tepada 1 soniya qisib turing.',
  'Yelkalar to‘liq tushguncha nazorat bilan pastga qayting.',
];
const CARRY_BREATH = 'Qorinni tarang tutib, qisqa va bir maromda nafas oling — yurish davomida nafasni ushlab turmang.';
const M_FLARE = { title: 'Tirsaklarni yoyish', why: 'Yelka oldi qisiladi, yuk ko‘krakdan chiqib ketadi.', fix: 'Tirsaklar tanaga 45° atrofida.' };

export const TEXT: Record<string, CatText> = {
  'barbell-front-raise': {
    setup: ['Shtangani ustdan, yelka kengligida ushlab, son oldida to‘g‘ri qo‘llarda tuting.', 'Oyoqlar tos kengligida, tizzalar yumshoq, qorin qotgan.'],
    steps: [
      'Qo‘llarni deyarli to‘g‘ri holda shtangani oldinga va yuqoriga ko‘taring.',
      'Shtanga yelka sathiga yetganda qisqa to‘xtang.',
      'Nazorat bilan son oldiga tushiring.',
    ],
    cues: ['Gavda qimirlamaydi — faqat qo‘llar', 'Bilaklar to‘g‘ri, orqaga qayrilmaydi', 'Yengil vazn, sekin tushirish'],
    breathing: BREATH_RAISE,
    mistakes: [M_FRONT_SWING, M_FRONT_HIGH, M_SHRUG],
    benefits: [FRONT_BEN],
    safety: { risk: 1, why: FRONT_WHY, joints: [SHOULDER_FRONT], check: [LIGHT_CHECK], stop: [S.shoulder] },
  },

  'barbell-rear-delt-row': {
    setup: [
      'Shtangani ustdan, yelkadan keng ushlab, tosdan bukiling: bel tekis, gavda polga deyarli parallel.',
      'Qo‘llar to‘g‘ri osilgan, tizzalar biroz bukik.',
    ],
    steps: [
      'Tirsaklarni yon tomonga va yuqoriga olib, shtangani ko‘krak yuqorisiga torting.',
      'Tepada yelka orqasi va kuraklarni qisib, qisqa to‘xtang.',
      'Shtangani nazorat bilan to‘g‘ri qo‘llargacha tushiring.',
    ],
    cues: ['Tirsaklar yonga — tana bilan «T» harfi', 'Oddiy engashib tortishdan yengilroq vazn', 'Gavda burchagi o‘zgarmaydi'],
    breathing: BREATH_ROW,
    mistakes: [
      M_ROW_SWING,
      { title: 'Tirsaklarni tanaga yaqin tortish', why: 'Yuk yelka orqasidan keng mushakka o‘tadi.', fix: 'Tirsaklarni yelka chizig‘i bo‘ylab yonga oling.' },
      M_SHRUG,
    ],
    benefits: [{ id: 'posture', text: 'Yelka orqasi va kuraklarni kuchaytirib, oldinga egilgan yelkalarni to‘g‘rilaydi.' }],
    safety: { risk: 2, why: ROW_WHY, joints: [BACK_ROW], check: [ROW_LIFT], bail: ROW_BAIL, stop: [S.back, S.shoulder] },
  },

  'behind-the-neck-press': {
    setup: ['Shtangani ramadan yelkadan keng ushlab, trapetsiya ustiga — bosh ortiga qo‘ying.', 'O‘tiring yoki tik turing, qorin va dumba qotgan.'],
    steps: [
      'Shtangani tik yuqoriga, qo‘llar to‘g‘rilanguncha itaring.',
      'Tepada qisqa to‘xtang — shtanga bosh ustida.',
      'Faqat yelka og‘riqsiz yetadigan chuqurlikkacha — odatda quloq sathigacha — sekin tushiring.',
    ],
    cues: ['Bilaklar shtanga ostida, tik', 'Yengil vazn — rekord uchun emas', 'Bosh tik, oldinga egilmaydi'],
    breathing: BREATH_OHP,
    mistakes: [
      { title: 'Juda chuqur tushirish', why: 'Yelka eng zaif holatda yuklanib, kapsula va pay zo‘riqadi.', fix: 'Quloq sathida to‘xtang; chuqurroq — faqat og‘riqsiz bo‘lsa.' },
      { title: 'Boshni oldinga egish', why: 'Bo‘yin zo‘riqadi, shtanga bo‘yinga urilishi mumkin.', fix: 'Nigoh oldinga, bosh tik.' },
      M_ARCH,
    ],
    benefits: [{ id: 'longevity', text: 'Yelkaning oldi va yon qismini birga ishlatadi — harakatchan yelkali tajribali sportchilar uchun.' }],
    safety: {
      risk: 3,
      why: 'Ko‘pchilik murabbiylar tavsiya etmaydi: yelka eng zaif holatda yuklanadi, bo‘yin oldinga egiladi. Xuddi shu mushaklarni oldidan jim xavfsizroq ishlatadi.',
      joints: [
        {
          at: 'shoulder',
          how: 'Shtanga bosh ortiga tushganda yelka tashqi aylanishning chekka holatida yuklanadi — qisilish va kapsula zo‘riqishi.',
          mod: 'Tavsiya etilmaydi: turib yoki o‘tirib shtanga jimini oldidan bajaring yoki landmayn jimiga o‘ting.',
        },
        {
          at: 'neck',
          how: 'Shtanga o‘tishi uchun bosh oldinga egiladi, shtanga bo‘yinga tegishi mumkin.',
          mod: 'Bo‘yin og‘rig‘ida bajarmang — oldidan jimga o‘ting.',
        },
      ],
      check: [OVERHEAD_OK, 'Ramada yoki Smitda bajaring: to‘sinlar yelka sathida.'],
      bail: 'Ko‘tara olmasangiz shtangani nazorat bilan trapetsiyaga yoki to‘sinlarga tushiring — boshdan yuqorida tashlamang.',
      failure: 'form',
      stop: [S.shoulder, S.neck],
    },
  },

  'landmine-press': {
    setup: [
      'Shtanganing bir uchini landmayn tayanchiga qo‘ying, ikkinchi uchiga disk taqing.',
      'Shtanga uchini ikki kaft bilan ko‘krak oldida ushlang; oyoqlar tos kengligida yoki biri oldinda.',
    ],
    steps: [
      'Qorinni qotirib, shtangani oldinga va yuqoriga — yoy bo‘ylab itaring.',
      'Qo‘llar deyarli to‘liq yozilganda to‘xtang, tirsaklarni qulflamang.',
      'Nazorat bilan ko‘krak oldiga qaytaring.',
    ],
    cues: ['Gavda tik, oldinga yotmang', 'Kuraklar shtanga bilan birga oldinga harakatlanadi', 'Og‘irroq vaznda — tizzalardan yengil turtki'],
    breathing: BREATH_PRESS,
    mistakes: [
      { title: 'Oldinga yotib itarish', why: 'Mashq qiya jimga aylanib, yelka kam ishlaydi.', fix: 'Gavdani tik tuting, qorinni qotiring.' },
      M_ARCH,
      M_FLARE,
    ],
    benefits: [LANDMINE_BEN, OHP_BEN],
    safety: { risk: 1, why: LANDMINE_WHY, joints: [], check: [LANDMINE_FIX, C.collars], stop: [S.shoulder] },
  },

  'one-arm-landmine-press': {
    setup: [
      'Shtanganing bir uchini landmayn tayanchiga qo‘ying, ikkinchi uchiga disk taqing.',
      'Shtanga uchini bir qo‘lda yelka oldida ushlang; tik turing yoki bir tizzada turing.',
    ],
    steps: [
      'Qorinni qotirib, shtangani oldinga va yuqoriga — yoy bo‘ylab itaring.',
      'Qo‘l deyarli to‘liq yozilganda to‘xtang.',
      'Nazorat bilan yelka oldiga qaytaring.',
      'Bir tomonni tugatib, ikkinchisiga o‘ting.',
    ],
    cues: ['Gavda ishlayotgan qo‘l tomonga burilmaydi', 'Kurak shtanga bilan birga oldinga', 'Ikkala tomonda bir xil takror'],
    breathing: BREATH_PRESS,
    mistakes: [
      M_TWIST,
      { title: 'Yonga qiyshayish', why: 'Bel yonga egilib, yuk yelkadan chiqadi.', fix: 'Tos va yelkalar bir tekisda, qorin qotgan.' },
      M_SHRUG,
    ],
    benefits: [UNI_BEN, LANDMINE_BEN],
    safety: { risk: 1, why: LANDMINE_WHY, joints: [], check: [LANDMINE_FIX, C.collars], stop: [S.shoulder] },
  },

  'paused-ohp': {
    setup: ['Shtangani ramadan yelkadan biroz keng ushlab, ko‘krak yuqorisiga qo‘ying.', 'Oyoqlar tos kengligida, dumba va qorin qotgan.'],
    steps: [
      'Shtangani tik yuqoriga, qo‘llar to‘liq yozilguncha itaring.',
      'Nazorat bilan ko‘krak yuqorisiga tushiring.',
      'Shtanga yelkada to‘liq 1 soniya to‘xtasin — taranglikni bo‘shatmang.',
      'Oyoq turtkisisiz, joyidan yana itaring.',
    ],
    cues: ['Pauza — sakratish yo‘q', 'Shtanga yo‘li oyoq o‘rtasi ustida tik', 'Har takrordan oldin qayta qotiring'],
    breathing: BREATH_OHP,
    mistakes: [
      { title: 'Pauzani qisqartirish', why: 'Shtanga yelkadan sakrab chiqadi — mashq maqsadi yo‘qoladi.', fix: 'Ichingizda «bir» deb sanab, keyin itaring.' },
      M_ARCH,
      M_BAR_FWD,
    ],
    benefits: [{ id: 'longevity', text: 'Inersiyasiz itarish jimning eng qiyin nuqtasida kuchni oshiradi.' }, OHP_BEN],
    safety: {
      risk: 3,
      why: OHP_WHY,
      joints: [SHOULDER_OHP, LOWBACK_OHP],
      check: [C.warm, C.collars, OHP_RACK],
      bail: OHP_BAIL,
      failure: 'spot',
      stop: [S.shoulder, S.back, S.head],
    },
  },

  'push-press': {
    setup: [
      'Shtangani ramadan yelka kengligida ushlab, yelka oldiga — ko‘krak yuqorisiga qo‘ying.',
      'Oyoqlar tos kengligida, tirsaklar shtangadan biroz oldinda, qorin qotgan.',
    ],
    steps: [
      'Gavdani tik ushlab, tizzalarni qisqa va tez bukib, 5–10 sm cho‘king.',
      'Oyoqlar bilan keskin itarilib, shtangaga turtki bering.',
      'Turtkini davom ettirib, qo‘llar bilan shtangani tepada to‘liq yozing.',
      'Shtangani nazorat bilan yelkaga tushiring, tizzalar yumshoq qabul qilsin.',
    ],
    cues: ['Cho‘kish tik — tovonlar polda, tizzalar oldinga', 'Oyoqlar boshlaydi, qo‘llar tugatadi', 'Tepada shtanga quloq ustida'],
    breathing: BREATH_OHP,
    mistakes: [
      { title: 'Chuqur cho‘kish', why: 'Turtki kuchsizlanib, gavda oldinga egiladi.', fix: 'Qisqa cho‘king — 5–10 sm, gavda tik.' },
      { title: 'Oldinga egilib cho‘kish', why: 'Shtanga oldinga ketadi, bel va yelka zo‘riqadi.', fix: 'Tizzalar oldinga, gavda tik, og‘irlik tovonda.' },
      M_ARCH,
    ],
    benefits: [{ id: 'longevity', text: 'Oyoq va yelka kuchini birlashtiradi — oddiy jimdan og‘irroq vazn ko‘tarish imkonini beradi.' }, OHP_BONE],
    safety: {
      risk: 3,
      why: 'Og‘ir shtanga tez sur’atda bosh ustiga chiqadi: yo‘l oldinga og‘sa yoki bel egilsa — yelka va bel jarohati, shtanga yuzga tegishi mumkin.',
      joints: [SHOULDER_OHP, LOWBACK_OHP],
      check: [C.warm, C.collars, OHP_RACK],
      bail: OHP_BAIL,
      failure: 'form',
      stop: [S.shoulder, S.back, S.knee],
    },
  },

  'seated-barbell-overhead-press': {
    setup: [
      'Suyanchig‘i tik skameykani rama ichiga qo‘ying, ilgaklar o‘tirgandagi yelka sathida.',
      'Orqani suyanchiqqa tirab o‘tiring, oyoqlar polda; shtangani yelkadan biroz keng ushlab oling.',
    ],
    steps: [
      'Shtangani o‘mrov suyagi ustida ushlab, qorinni qotiring.',
      'Tik yuqoriga, qo‘llar to‘liq yozilguncha itaring; tepada bosh biroz oldinga.',
      'Nazorat bilan o‘mrov suyagigacha tushiring.',
    ],
    cues: ['Orqa suyanchiqda — belni egib qiya jimga aylantirmang', 'Shtanga tik, oldinga emas', 'Qovurg‘alar pastda'],
    breathing: BREATH_OHP,
    mistakes: [M_SEAT_ARCH, M_BAR_FWD, M_WRIST_BACK],
    benefits: [{ id: 'backHealth', text: 'Suyanchiq belni ushlab turadi — tik turib jimga qaraganda belga yuklama kamroq.' }, OHP_BONE],
    safety: {
      risk: 2,
      why: 'Shtanga yuz ustidan o‘tadi, lekin suyanchiq va ilgaklar xavfni kamaytiradi.',
      joints: [SHOULDER_OHP, WRIST_BAR],
      check: [C.collars, 'Ilgaklar yoki to‘sinlar o‘tirgandagi yelka sathida — ko‘tara olmasangiz shtangani ularga qo‘yasiz.', OHP_CHIN],
      bail: 'Shtangani nazorat bilan o‘mrov suyagiga, so‘ng ilgaklarga qaytaring — boshdan yuqorida tashlamang.',
      failure: 'spot',
      stop: [S.shoulder, S.wrist],
    },
  },

  shrug: {
    setup: ['Shtangani ramadan son o‘rtasi sathidan, ustdan yelka kengligida ushlab oling.', 'Tik turing: qo‘llar to‘g‘ri, yelkalar bo‘sh, tizzalar yumshoq.'],
    steps: SHRUG_STEPS,
    cues: ['Faqat tik yuqoriga — aylantirmang', 'Qo‘llar ilmoq — tirsak bukilmaydi', 'Og‘ir vaznda bilak bog‘ichi yordam beradi'],
    breathing: BREATH_SHRUG,
    mistakes: [M_SHRUG_ROLL, M_SHRUG_ELBOW, M_HEAD_FWD],
    benefits: [SHRUG_BEN],
    safety: {
      risk: 1,
      why: SHRUG_WHY,
      joints: [NECK_SHRUG],
      check: [C.collars, 'Shtangani poldan emas, ramadan son sathidan oling.'],
      stop: [S.neck],
    },
  },

  thruster: {
    setup: [
      'Shtangani ramadan yelka kengligida ushlab, yelka oldiga qo‘ying: tirsaklar baland, shtanga yelkada yotadi.',
      'Oyoqlar yelka kengligida, oyoq uchlari biroz tashqariga.',
    ],
    steps: [
      'Gavdani tik ushlab, son polga parallel bo‘lguncha cho‘kkalang.',
      'Tovonlar bilan keskin turing.',
      'Turish turtkisi bilan shtangani bir harakatda tepaga itaring — qo‘llar to‘liq yozilsin.',
      'Shtangani yelkaga tushiring va keyingi cho‘kkalashni boshlang.',
    ],
    cues: ['Tirsaklar baland — shtanga bilakda emas, yelkada', 'Cho‘kkalash va jim — bitta uzluksiz harakat', 'Tepada shtanga quloq ustida'],
    breathing: 'Pastga tushishdan oldin nafas olib qorinni qotiring, shtanga tepaga chiqqanda nafas chiqaring.',
    mistakes: [
      { title: 'Tirsaklarni tushirish', why: 'Shtanga yelkadan sirg‘alib, bilak va bel zo‘riqadi.', fix: 'Pastda ham tirsaklarni baland tuting.' },
      { title: 'To‘xtab-to‘xtab bajarish', why: 'Oyoq turtkisi yo‘qolib, yelka yukni yolg‘iz ko‘taradi.', fix: 'Turish va itarish bitta uzluksiz harakat bo‘lsin.' },
      M_ARCH,
    ],
    benefits: [{ id: 'metabolic', text: 'Oyoq va yelkani bir harakatda ishlatib, ko‘p energiya sarflaydi.' }, OHP_BEN],
    safety: {
      risk: 2,
      why: 'Cho‘kkalash va jim birga: charchoqda texnika tez buziladi, shtanga bosh ustida.',
      joints: [
        {
          at: 'wrist',
          how: 'Tirsaklar tushsa, shtanga yelkadan bilakka o‘tadi — bilak keskin bukiladi.',
          mod: 'Ushlashni kengroq qiling, barmoqlar bo‘shroq; og‘risa gantellar bilan bajaring.',
        },
        LOWBACK_OHP,
      ],
      check: [C.warm, C.collars, 'Yengil vazn bilan boshlang — charchoq texnikani tez buzadi.'],
      bail: 'Ko‘tara olmasangiz shtangani yelkaga tushiring va ramaga qaytaring; tepada muvozanat yo‘qolsa — oldinga tashlab, orqaga cheking.',
      failure: 'form',
      stop: [S.wrist, S.back, S.knee],
    },
  },

  'upright-row': {
    setup: ['Shtangani ustdan, yelka kengligida yoki biroz kengroq ushlab, son oldida to‘g‘ri qo‘llarda tuting.', 'Tik turing, qorin qotgan, tizzalar yumshoq.'],
    steps: UPRIGHT_STEPS,
    cues: ['Tirsaklar doim kaftdan balandda', 'Shtanga tanaga yaqin', 'Ko‘krakdan yuqori tortmang'],
    breathing: BREATH_PULL,
    mistakes: [M_UPRIGHT_HIGH, M_UPRIGHT_HANDS, M_STAND_SWING],
    benefits: [UPRIGHT_BEN],
    safety: { risk: 2, why: UPRIGHT_WHY, joints: [SHOULDER_UPRIGHT, WRIST_UPRIGHT], check: [LIGHT_CHECK], stop: [S.shoulder, S.wrist] },
  },

  'z-press': {
    setup: [
      'Shtangani ramaga polda o‘tirgandagi yelka sathida qo‘ying.',
      'Polda oyoqlarni to‘g‘ri, biroz ochib o‘tiring; shtangani yelkadan biroz keng ushlab, ko‘krak yuqorisiga oling.',
    ],
    steps: [
      'Tik o‘tiring, qorin va dumbani qotiring — orqaga og‘mang.',
      'Shtangani tik yuqoriga itaring; yuzdan o‘tgach boshni biroz oldinga chiqaring.',
      'Qo‘llar to‘liq yozilsin, shtanga tana o‘rtasi ustida.',
      'Nazorat bilan ko‘krak yuqorisiga tushiring.',
    ],
    cues: ['Yengil boshlang — oyoq va suyanchiq yordami yo‘q', 'Qovurg‘alar pastda, bel tekis', 'Orqaga og‘sangiz — vazn og‘ir'],
    breathing: BREATH_OHP,
    mistakes: [
      { title: 'Orqaga og‘ish', why: 'Muvozanat buziladi, bel egilib zo‘riqadi.', fix: 'Vaznni kamaytiring, gavdani tik tuting.' },
      { title: 'Bel dumaloqlanishi', why: 'Son orqasi tarang bo‘lsa, tos orqaga ag‘darilib bel bukiladi.', fix: 'Dumba ostiga yupqa mat yoki disk qo‘ying.' },
      M_BAR_FWD,
    ],
    benefits: [{ id: 'core', text: 'Suyanchiq va oyoq yordamisiz itarish gavda mushaklarini kuchli ishlatadi.' }],
    safety: {
      risk: 3,
      why: 'Polda o‘tirib qochib bo‘lmaydi: shtanga yuz ustidan o‘tadi, muvozanat yo‘qolsa uni tashlash qiyin.',
      joints: [
        SHOULDER_OHP,
        {
          at: 'lowerBack',
          how: 'Son orqasi tarang bo‘lsa tos orqaga ag‘dariladi va bel bukilgan holda yuk oladi.',
          mod: 'Dumba ostiga yupqa mat qo‘ying, yengil vazn; og‘riq bo‘lsa — suyanchiqli o‘rindiqda jim.',
        },
      ],
      check: [C.collars, 'To‘sinlar o‘tirgandagi yelka sathida — ko‘tara olmasangiz shtangani ularga qo‘yasiz.', 'Yengil vazn bilan boshlang — bu tik turib jimdan ancha qiyin.'],
      bail: 'Shtangani nazorat bilan ko‘krak yuqorisiga va to‘sinlarga tushiring; tepada muvozanat yo‘qolsa — oldinga itarib yuboring.',
      failure: 'form',
      stop: [S.shoulder, S.back],
    },
  },

  'seated-smith-machine-shoulder-press': {
    setup: ['Suyanchig‘i tik skameykani Smit ichiga qo‘ying: shtanga burun oldidan o‘tadigan joyda.', 'Orqani suyanchiqqa tirab o‘tiring, shtangani yelkadan biroz keng ushlang.'],
    steps: [
      'Shtangani burab ilgakdan chiqaring va yelka sathida ushlang.',
      'Tik yuqoriga, qo‘llar to‘liq yozilguncha itaring.',
      'Nazorat bilan iyak sathigacha tushiring.',
    ],
    cues: ['Oyoqlar polda mahkam', 'Qorin qotgan, bel suyanchiqda', 'Pastda iyak sathi — chuqur tushmang'],
    breathing: BREATH_PRESS,
    mistakes: [
      { title: 'Skameyka noto‘g‘ri joyda', why: 'Shtanga yuzga yoki bosh ortiga tushadi, yelka qisiladi.', fix: 'Shtanga burun oldidan o‘tadigan qilib skameykani suring.' },
      M_SEAT_ARCH,
      M_PRESS_HALF,
    ],
    benefits: [{ id: 'joints', text: 'Qotirilgan yo‘l muvozanat talab qilmaydi — yelkani xavfsiz yuklashni boshlash uchun qulay.' }],
    safety: {
      risk: 2,
      why: 'Qotirilgan yo‘l va ilgaklar — xavf o‘rtachadan past. Asosiy xato — skameykani noto‘g‘ri qo‘yish.',
      joints: [SHOULDER_SMITH_OH],
      check: [SMITH_OH_STOPS, C.seat('suyanchiq tik, shtanga burun oldidan o‘tadi')],
      bail: SMITH_BAIL,
      stop: [S.shoulder],
    },
  },

  'smith-machine-shoulder-press': {
    setup: ['Smit shtangasini yelka sathiga o‘rnating, uning ostida tik turing — oyoqlar tos kengligida.', 'Shtangani yelkadan biroz keng ushlang.'],
    steps: [
      'Shtangani burab ilgakdan chiqaring, qorin va dumbani qotiring.',
      'Tik yuqoriga, qo‘llar to‘liq yozilguncha itaring; yuzdan o‘tishda boshni biroz orqaga oling.',
      'Nazorat bilan yelka sathigacha tushiring.',
    ],
    cues: ['Avval shtanga yo‘lining tagida to‘g‘ri turing', 'Qovurg‘alar pastda, bel egilmaydi', 'Oyoqlar bilan silkitmang'],
    breathing: BREATH_OHP,
    mistakes: [
      { title: 'Shtanga yo‘lidan chetda turish', why: 'Qotirilgan yo‘l tanaga mos kelmay, yelka va bel zo‘riqadi.', fix: 'Shtanga yuz oldidan tik o‘tadigan joyda turing.' },
      M_ARCH,
      M_PRESS_HALF,
    ],
    benefits: [{ id: 'joints', text: 'Qotirilgan yo‘l muvozanatni osonlashtiradi — tik turib jimni o‘rganish uchun qulay.' }, OHP_BEN],
    safety: {
      risk: 2,
      why: 'Qotirilgan yo‘l va ilgaklar xavfni kamaytiradi, lekin tik turganda bel orqaga egilishi mumkin.',
      joints: [SHOULDER_SMITH_OH, LOWBACK_OHP],
      check: [SMITH_OH_STOPS, 'Shtanga yuz oldidan tik o‘tadigan joyda turganingizni tekshiring.'],
      bail: SMITH_BAIL,
      stop: [S.shoulder, S.back],
    },
  },

  'smith-machine-upright-row': {
    setup: ['Smit shtangasini son sathiga o‘rnating, ustdan yelkadan biroz keng ushlang.', 'Shtangaga yaqin tik turing, qo‘llar to‘g‘ri.'],
    steps: ['Shtangani burab ilgakdan chiqaring, yelkalar orqada, qorin qotgan.', ...UPRIGHT_STEPS],
    cues: ['Tirsaklar kaftdan baland', 'Ko‘krak sathida to‘xtang — o‘mrovgacha emas', 'Qisilish sezilsa — ushlashni kengaytiring'],
    breathing: BREATH_PULL,
    mistakes: [
      M_UPRIGHT_HIGH,
      M_UPRIGHT_HANDS,
      { title: 'Tor ushlash', why: 'Yelka ko‘proq ichkariga buriladi — qotirilgan yo‘lda qisilish kuchayadi.', fix: 'Ushlashni yelkadan kengroq qiling.' },
    ],
    benefits: [UPRIGHT_BEN],
    safety: {
      risk: 2,
      why: UPRIGHT_WHY,
      joints: [SHOULDER_UPRIGHT, WRIST_UPRIGHT],
      check: [SMITH_RACK, LIGHT_CHECK],
      bail: 'Charchasangiz shtangani burab eng yaqin ilgakka iling.',
      stop: [S.shoulder, S.wrist],
    },
  },

  'ez-bar-front-raise': {
    setup: ['EZ-shtangani ichki bukilishlaridan ustdan ushlab, son oldida tuting.', 'Tirsaklar biroz bukik, tizzalar yumshoq, qorin qotgan.'],
    steps: [
      'Tirsak burchagini o‘zgartirmay, shtangani yoy bo‘ylab yelka sathigacha ko‘taring.',
      'Tepada qisqa to‘xtang.',
      'Xuddi shu yoy bo‘ylab nazorat bilan tushiring.',
    ],
    cues: ['Gavda qimirlamaydi', 'Yelka sathida to‘xtang', 'Shtangani tanadan uzoqqa silkitmang'],
    breathing: BREATH_RAISE,
    mistakes: [M_FRONT_SWING, M_FRONT_HIGH, M_SHRUG],
    benefits: [FRONT_BEN, EZ_BEN],
    safety: { risk: 1, why: FRONT_WHY, joints: [SHOULDER_FRONT], check: [LIGHT_CHECK], stop: [S.shoulder] },
  },

  'ez-bar-shrug': {
    setup: ['EZ-shtangani ustdan ushlab, son oldida to‘g‘ri qo‘llarda tuting.', 'Tik turing: yelkalar bo‘sh, tizzalar yumshoq.'],
    steps: SHRUG_STEPS,
    cues: ['Faqat tik yuqoriga — aylantirmang', 'Qo‘llar to‘g‘ri', 'Pastda yelkalarni to‘liq tushiring'],
    breathing: BREATH_SHRUG,
    mistakes: [M_SHRUG_ROLL, M_SHRUG_ELBOW, M_HEAD_FWD],
    benefits: [SHRUG_BEN],
    safety: { risk: 1, why: SHRUG_WHY, joints: [NECK_SHRUG], check: [C.collars], stop: [S.neck] },
  },

  'ez-bar-upright-row': {
    setup: ['EZ-shtangani egik qismlaridan, yelka kengligida ustdan ushlang.', 'Tik turing, shtanga son oldida, qorin qotgan.'],
    steps: UPRIGHT_STEPS,
    cues: ['Tirsaklar kaftdan baland', 'Shtanga tanaga yaqin', 'Ko‘krak sathida to‘xtang'],
    breathing: BREATH_PULL,
    mistakes: [M_UPRIGHT_HIGH, M_UPRIGHT_HANDS, M_STAND_SWING],
    benefits: [UPRIGHT_BEN, EZ_BEN],
    safety: {
      risk: 2,
      why: UPRIGHT_WHY,
      joints: [
        SHOULDER_UPRIGHT,
        { at: 'wrist', how: 'Tor ushlashda tepada bilaklar bukiladi.', mod: 'Ushlashni kengroq qiling; og‘risa — gantelni yonga ko‘tarish.' },
      ],
      check: [LIGHT_CHECK],
      stop: [S.shoulder, S.wrist],
    },
  },

  'arnold-press': {
    setup: [
      'Suyanchiqli o‘rindiqqa o‘tiring, gantellarni tizzadan yelka oldiga ko‘taring.',
      'Kaftlar o‘zingizga qaragan, tirsaklar oldinda — bitseps bukishning tepa holati kabi.',
    ],
    steps: [
      'Gantellarni yuqoriga itarib, ayni paytda kaftlarni oldinga qaratib buring.',
      'Tepada qo‘llar deyarli to‘liq yozilsin, kaftlar oldinga qaragan.',
      'Teskari yo‘l bilan — burib — boshlang‘ich holatga tushiring.',
    ],
    cues: ['Burilish butun harakat bo‘ylab bir tekis', 'Oddiy jimdan yengilroq vazn', 'Bel suyanchiqda, egilmaydi'],
    breathing: BREATH_PRESS,
    mistakes: [
      { title: 'Avval burib, keyin itarish', why: 'Ikki alohida harakat bo‘lib, yelka foydasiz zo‘riqadi.', fix: 'Burish va itarishni bir vaqtda, silliq bajaring.' },
      M_ARCH,
      { title: 'Juda og‘ir gantel', why: 'Burilishni nazorat qilib bo‘lmaydi, yelka qisiladi.', fix: 'Oddiy gantel jimidan 20–30% yengil vazn oling.' },
    ],
    benefits: [{ id: 'joints', text: 'Yelkaning oldi va yon qismini katta amplitudada ishlatadi.' }],
    safety: {
      risk: 2,
      why: 'Gantellar bosh ustida aylanadi: ushlash yoki muvozanat yo‘qolsa gantel boshga tushishi mumkin; pastki holat yelkaga noqulay.',
      joints: [
        {
          at: 'shoulder',
          how: 'Pastda kaftlar ichkariga, tirsaklar oldinda — og‘ir vaznda bu holatda yelka oldi qisiladi.',
          mod: 'Yengil vazn, burilishni qisqartiring yoki neytral ushlab gantel jimi.',
        },
      ],
      check: [DB_OH_CHECK],
      bail: DB_OH_BAIL,
      stop: [S.shoulder],
    },
  },

  'db-overhead-carry': {
    setup: ['Gantelni yelkaga ko‘tarib, bir qo‘lda tepaga itaring — tirsak to‘liq qulflangan.', 'Bitseps quloq yonida, gantel yelka va tos ustida.'],
    steps: [
      'Qovurg‘alarni pastga tortib, qorinni qotiring.',
      'Qisqa, nazoratli qadamlar bilan oldinga yuring.',
      'Nigoh oldinda — gantelga qaramang.',
      'Masofa yoki vaqt tugagach, gantelni nazorat bilan tushiring va qo‘lni almashtiring.',
    ],
    cues: ['Tirsak qulflangan — yuk suyakda', 'Gavda yonga qiyshaymaydi', 'Ikki tomonda bir xil masofa'],
    breathing: CARRY_BREATH,
    mistakes: [
      M_CARRY_ELBOW,
      M_CARRY_ARCH,
      { title: 'Yonga qiyshayish', why: 'Bel yonga egilib, yuk yelka ustidan chiqadi.', fix: 'Tosni tekis tuting, yengilroq gantel oling.' },
    ],
    benefits: [CARRY_BEN, UNI_BEN],
    safety: {
      risk: 2,
      why: 'Yuk bosh ustida harakatda: muvozanat yo‘qolsa gantel tushishi mumkin, bel egilishi xavfli.',
      joints: [CARRY_SHOULDER, CARRY_BACK],
      check: [CARRY_PATH, OVERHEAD_OK],
      bail: CARRY_BAIL,
      stop: [S.shoulder, S.back],
    },
  },

  'double-db-overhead-carry': {
    setup: ['Ikki gantelni yelkaga ko‘tarib, tepaga itaring — ikkala tirsak to‘liq qulflangan.', 'Qo‘llar gantellarga qarab cho‘zilgan, yelkalar faol.'],
    steps: [
      'Qovurg‘alarni pastga tortib, qorinni qattiq qotiring.',
      'Qisqa, aniq qadamlar bilan oldinga yuring — gantellar yelka ustida.',
      'Masofa yoki vaqt tugagach, gantellarni nazorat bilan yelkaga, so‘ng sonlarga tushiring.',
    ],
    cues: ['Bir qo‘ldagi vazndan yengilroq boshlang', 'Bel egila boshlasa — set tugadi', 'Qisqa va bir maromda nafas'],
    breathing: CARRY_BREATH,
    mistakes: [
      M_CARRY_ARCH,
      M_CARRY_ELBOW,
      { title: 'Uzoq masofa, buzilgan holat', why: 'Charchoqda bel egilib, yelka paylari zo‘riqadi.', fix: 'Qisqa, toza masofalar bajaring.' },
    ],
    benefits: [CARRY_BEN],
    safety: {
      risk: 2,
      why: 'Ikkala qo‘l bosh ustida — muvozanat uchun bo‘sh qo‘l yo‘q; bel egilishi va gantel tushishi asosiy xavf.',
      joints: [CARRY_SHOULDER, CARRY_BACK],
      check: [CARRY_PATH, 'Gantellarni tashlash mumkin bo‘lgan joyda bajaring.'],
      bail: 'Charchasangiz gantellarni yelkaga tushiring; muvozanat yo‘qolsa ularni yon tomonga, tanadan uzoqqa qo‘yib yuborib chetga chiqing.',
      stop: [S.shoulder, S.back],
    },
  },
};
