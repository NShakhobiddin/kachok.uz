// Data: RepDB (repdb.co). Katalog 4-guruh matnlari: orqa 1/4 (docs/mashqlar-katalogi-tz.md, 3.2 va 8-bo‘limlar).
import { BREATH_BRACE, BREATH_PULL } from '../exerciseText';
import { C, S } from '../safetyText';
import {
  BACK_BEN,
  BACK_DL,
  BACK_ROW,
  BREATH_DL,
  BREATH_PULLOVER,
  BREATH_ROW,
  BREATH_SHRUG,
  DL_BAIL,
  DL_BEN,
  DL_BRACE,
  ELBOW_UNDER,
  EZ_BEN,
  HIP_DL,
  LOWBACK_PULLOVER,
  M_BAR_AWAY,
  M_HEAD_FWD,
  M_PULLOVER_ARCH,
  M_PULLOVER_HEAVY,
  M_ROUND,
  M_ROW_ARMS,
  M_ROW_SWING,
  M_SHRUG,
  M_SHRUG_ELBOW,
  M_SHRUG_ROLL,
  NECK_SHRUG,
  PULLOVER_BEN,
  ROW_BAIL,
  ROW_BEN,
  ROW_LIFT,
  SHOULDER_PULLOVER,
  SHRUG_BEN,
  SMITH_BAIL,
  SMITH_RACK,
} from './common';
import type { CatText } from './types';

const PULLOVER_BAIL = 'Ushlay olmasangiz shtangani ko‘krak ustiga qaytarib, ko‘krak va sonlarga tushiring — bosh ortida qo‘yib yubormang.';
const PULLOVER_LIGHT = 'Yengil vazndan boshlang: harakat cho‘zilishga qurilgan, og‘ir vazn shart emas.';
const M_ELBOW_ANGLE = {
  title: 'Tirsak burchagini o‘zgartirish',
  why: 'Tirsak bukilib-yozilsa mashq triseps mashqiga aylanadi, keng mushak kam ishlaydi.',
  fix: 'Tirsak burchagini butun takror davomida bir xil tuting.',
};
const M_WRIST_UNDER = {
  title: 'Bilakni bukish',
  why: 'Ostdan ushlashda bilak orqaga bukilsa, bilak va tirsak zo‘riqadi.',
  fix: 'Bilaklar to‘g‘ri, shtanga kaftning pastki qismida yotsin.',
};
const CHEST_OFF = {
  title: 'Ko‘krakni tayanchdan uzish',
  why: 'Gavda silkinib, inersiya ishni bajaradi va bel yuklanadi.',
  fix: 'Vaznni kamaytiring, ko‘krak va qorinni tayanchga bosib turing.',
};
const PULL_WHY = 'Shtanga yuz ustida yoy bo‘ylab harakatlanadi: ushlash bo‘shasa yuzga tushadi; pastki nuqtada yelka kuchli cho‘ziladi.';
const ROW_WHY = 'Engashgan holatda bel butun set davomida statik yuklama ostida: gavda silkitilsa yoki bel dumaloqlansa — bel jarohati xavfi.';

export const TEXT: Record<string, CatText> = {
  'barbell-pullover': {
    setup: [
      'Skameykaga yoting, oyoqlar polga mustahkam, bosh skameyka chetida.',
      'Shtangani yelka kengligida ustdan ushlab, ko‘krak ustiga olib chiqing — tirsaklar biroz bukik.',
    ],
    steps: [
      'Tirsak burchagini o‘zgartirmay, shtangani yoy bo‘ylab bosh ortiga tushiring.',
      'Qo‘ltiq va ko‘krakda cho‘zilish sezilganda yoki qo‘llar bosh sathiga yetganda to‘xtang.',
      'Keng mushak kuchi bilan shtangani o‘sha yoy bo‘ylab ko‘krak ustiga qaytaring.',
    ],
    cues: ['Tirsaklar biroz bukik va qotgan', 'Qovurg‘alar pastda, bel skameykadan ko‘tarilmaydi', 'Harakatni qo‘l bilan emas, qo‘ltiq ostidan boshlang'],
    breathing: BREATH_PULLOVER,
    mistakes: [M_PULLOVER_ARCH, M_ELBOW_ANGLE, M_PULLOVER_HEAVY],
    benefits: [PULLOVER_BEN],
    safety: {
      risk: 2,
      why: PULL_WHY,
      joints: [SHOULDER_PULLOVER, LOWBACK_PULLOVER],
      check: [C.thumb, C.collars, PULLOVER_LIGHT],
      bail: PULLOVER_BAIL,
      stop: [S.shoulder, S.back],
    },
  },

  'behind-the-back-barbell-shrug': {
    setup: [
      'Shtangani ramada son orqasi balandligiga qo‘ying.',
      'Ramaga orqa o‘girib, shtangani orqada ustdan, yelka kengligida ushlang va bir qadam oldinga chiqing.',
    ],
    steps: [
      'Qo‘llar to‘g‘ri, ko‘krak ko‘tarilgan holda tik turing.',
      'Yelkalarni quloqqa tomon tik yuqoriga ko‘taring.',
      'Tepada 1 soniya qisib turing va nazorat bilan tushiring.',
    ],
    cues: ['Faqat tik yuqoriga va pastga — aylantirmang', 'Shtanga dumbaga tegib harakatlanadi', 'Nigoh oldinga, bo‘yin neytral'],
    breathing: BREATH_SHRUG,
    mistakes: [M_SHRUG_ROLL, M_SHRUG_ELBOW, M_HEAD_FWD],
    benefits: [{ id: 'posture', text: 'Orqadan ushlash yelkalarni orqaga tortadi — trapetsiya va kuraklar orasidagi mushaklar ishlaydi.' }, SHRUG_BEN],
    safety: {
      risk: 1,
      why: 'Qisqa amplituda, xavf past. Asosiy xato — yelkalarni aylantirish va boshni oldinga cho‘zish; shtangani orqadan olish noqulay.',
      joints: [NECK_SHRUG],
      check: ['Shtangani ramadan oling — poldan orqaga engashib ko‘tarmang.', 'Ushlash yetmasa — lyamka.'],
      bail: 'Shtangani ramaga qaytaring yoki nazorat bilan orqaga, polga tushiring.',
      stop: [S.neck],
    },
  },

  'bench-pull': {
    setup: [
      'Baland skameyka oling: yuztuban yotib qo‘llarni to‘g‘ri osiltirganda shtangaga yetishingiz kerak.',
      'Shtangani skameyka ostiga qo‘ying, yuztuban yotib uni yelkadan biroz kengroq ustdan ushlang.',
    ],
    steps: [
      'Ko‘krakni skameykaga bosib, shtangani skameykaning pastki yuzasiga tomon torting.',
      'Tepada kuraklarni qisib 1 soniya ushlang.',
      'Qo‘llar to‘liq to‘g‘rilanguncha nazorat bilan tushiring.',
    ],
    cues: ['Ko‘krak skameykadan ko‘tarilmaydi', 'Tirsaklar orqaga va yuqoriga — bilak bilan bukmang', 'Pastda to‘liq cho‘zilish'],
    breathing: BREATH_PULL,
    mistakes: [
      CHEST_OFF,
      M_ROW_ARMS,
      { title: 'Qisqa amplituda', why: 'Pastda cho‘zilmasa, orqa mushaklari to‘liq ishlamaydi.', fix: 'Har takrorda qo‘llarni to‘liq to‘g‘rilang.' },
    ],
    benefits: [ROW_BEN, { id: 'backHealth', text: 'Ko‘krak tayanchli: orqa mushaklari belga yuklama tushmasdan ishlaydi.' }],
    safety: {
      risk: 1,
      why: 'Ko‘krak tayanchli — bel yuklanmaydi. Asosiy xavf — baland skameykaga chiqish-tushish va shtangani polga qo‘yish.',
      joints: [],
      check: [C.collars, 'Skameyka mustahkam va chayqalmaydi; chiqish uchun pog‘ona qo‘ying.'],
      bail: 'Shtangani nazorat bilan polga tushiring, so‘ng skameykadan tushing.',
      stop: [S.shoulder, S.biceps],
    },
  },

  'bent-arm-barbell-pullover': {
    setup: [
      'Skameykaga yoting, oyoqlar polga mustahkam; shtangani yelka kengligidan torroq ustdan ushlang.',
      'Shtangani ko‘krak ustiga olib chiqing va tirsaklarni taxminan 90° ga buking.',
    ],
    steps: [
      'Tirsak burchagini qotirib, shtangani yoy bo‘ylab bosh orqasiga tushiring.',
      'Qo‘ltiq ostida kuchli cho‘zilish sezilganda to‘xtang.',
      'Keng mushak bilan tirsaklarni oldinga tortib, shtangani ko‘krak ustiga qaytaring.',
    ],
    cues: ['Faqat yelka harakatlanadi — tirsak burchagi o‘zgarmaydi', 'Tirsaklarni yon tomonga yoymang', 'Qovurg‘alar pastda, bel skameykada'],
    breathing: BREATH_PULLOVER,
    mistakes: [
      M_PULLOVER_ARCH,
      M_ELBOW_ANGLE,
      { title: 'Tirsaklarni yoyish', why: 'Yuk keng mushakdan yelka bo‘g‘imiga o‘tadi.', fix: 'Tirsaklarni bir-biriga parallel, yelka kengligida tuting.' },
    ],
    benefits: [PULLOVER_BEN],
    safety: {
      risk: 2,
      why: 'Bukik qo‘lda richag qisqa, shuning uchun vazn kattaroq olinadi: shtanga yuz ustidan o‘tadi, pastda yelka kuchli cho‘ziladi.',
      joints: [SHOULDER_PULLOVER, LOWBACK_PULLOVER],
      check: [C.thumb, C.collars],
      bail: PULLOVER_BAIL,
      stop: [S.shoulder, S.back],
    },
  },

  'deficit-deadlift': {
    setup: [
      'Barqaror 2–5 sm balandlikdagi platforma yoki disk ustiga chiqing; shtanga oyoq kafti o‘rtasi ustida.',
      'Tosni orqaga surib engashing, shtangani tizzalar tashqarisidan yelka kengligida ushlang.',
      'Bel tekis, ko‘krak ko‘tarilgan, boldir shtangaga tegib turadi.',
    ],
    steps: [
      'Shtangani tortib bo‘shliqni yo‘qoting va oyoqlar bilan polni itaring.',
      'Shtangani boldir va sonlar bo‘ylab yuqoriga olib chiqing.',
      'Tepada tos va tizzalarni birga to‘g‘rilang — orqaga egilmang.',
      'Sondan bukilib, shtangani nazorat bilan polga tushiring.',
    ],
    cues: ['Odatdagi o‘lik tortishdan 10–20% yengilroq vazn', 'Start chuqur — bel dumaloqlanishi oson: ko‘krak oldinga', 'Shtanga tanaga «yopishgan»'],
    breathing: BREATH_DL,
    mistakes: [
      M_ROUND,
      { title: 'Juda baland platforma', why: 'Pastki holat haddan chuqurlashib, bel tekis qolmaydi.', fix: '2–5 sm yetarli: bel tekis qoladigan balandlikni tanlang.' },
      M_BAR_AWAY,
    ],
    benefits: [{ id: 'backHealth', text: 'Poldan uzilish kuchini oshiradi — o‘lik tortishning eng og‘ir nuqtasini mustahkamlaydi.' }, DL_BEN],
    safety: {
      risk: 3,
      why: 'Start holati chuqur: bel dumaloqlanishi odatdagi o‘lik tortishdan osonroq. Og‘ir vazn va charchoq — bel jarohatining asosiy sababi.',
      joints: [BACK_DL, HIP_DL],
      check: [C.warm, C.collars, 'Platforma mustahkam va sirpanmaydi: ikki oyoq butunlay ustida.'],
      bail: DL_BAIL,
      failure: 'form',
      stop: [S.radiating, S.back, S.ham],
    },
  },

  'pause-deadlift': {
    setup: [
      'Shtanga oyoq kafti o‘rtasi ustida, oyoqlar son kengligida.',
      'Engashib shtangani tizzalar tashqarisidan yelka kengligida ushlang: bel tekis, boldir shtangaga tegib turadi.',
    ],
    steps: [
      'Shtangani tortib bo‘shliqni yo‘qoting va poldan uzing.',
      'Shtanga tizzadan biroz o‘tganda 2–3 soniya to‘xtang.',
      'Pauzada bel tekis, shtanga sonda — so‘ng tosni oldinga itarib ko‘tarishni tugating.',
      'Nazorat bilan polga tushiring va har takrorni qaytadan boshlang.',
    ],
    cues: ['Pauzada korsetni bo‘shatmang', 'Shtanga sonlarga tegib turadi', 'Odatdagi o‘lik tortishdan 20–30% yengil'],
    breathing: 'Ko‘tarishdan oldin chuqur nafas olib qorinni qotiring; pauzada nafasni ushlab turing, tepada qulflagach chiqaring.',
    mistakes: [
      M_ROUND,
      { title: 'Pauzada bo‘shashish', why: 'Korset bo‘shasa, bel yuk ostida egiladi.', fix: 'Pauza davomida qorin va kuraklarni tarang tuting, nafasni ushlang.' },
      M_BAR_AWAY,
    ],
    benefits: [{ id: 'backHealth', text: 'Pauza inersiyani yo‘qotadi: tizzadan yuqorida bel holatini nazorat qilishni o‘rgatadi.' }, DL_BEN],
    safety: {
      risk: 3,
      why: 'Og‘ir vazn pauzada uzoq ushlanadi: charchoqda bel dumaloqlanishi xavfi ortadi.',
      joints: [BACK_DL, HIP_DL],
      check: [C.warm, C.collars, DL_BRACE],
      bail: DL_BAIL,
      failure: 'form',
      stop: [S.radiating, S.back, S.biceps],
    },
  },

  'pendlay-row': {
    setup: [
      'Shtanga polda, oyoq kafti o‘rtasi ustida; oyoqlar son kengligida.',
      'Tosni orqaga surib, gavda polga deyarli parallel bo‘lguncha engashing, tizzalar biroz bukik.',
      'Shtangani yelkadan biroz kengroq ustdan ushlang, bel tekis.',
    ],
    steps: [
      'Shtangani poldan portlovchi harakat bilan ko‘krak pastiga torting.',
      'Tirsaklar orqaga va yuqoriga, kuraklar yig‘iladi.',
      'Shtangani nazorat bilan polga qo‘ying va har takrorni to‘liq to‘xtashdan boshlang.',
    ],
    cues: ['Har takror poldan — sakratmang', 'Gavda burchagi o‘zgarmaydi', 'Tirsaklar yon tomonga emas, orqaga'],
    breathing: BREATH_ROW,
    mistakes: [
      M_ROW_SWING,
      { title: 'Shtangani poldan sakratish', why: 'Inersiya ishni bajaradi, har takrorda bel holati yo‘qoladi.', fix: 'Shtangani polga qo‘yib, 1 soniya to‘xtang va qayta torting.' },
      M_ROUND,
    ],
    benefits: [ROW_BEN, { id: 'backHealth', text: 'Gavdani polga parallel ushlash bel mushaklarining statik chidamliligini oshiradi.' }],
    safety: {
      risk: 2,
      why: 'Gavda polga parallel — belga statik yuklama eng katta. Portlovchi tortishda bel dumaloqlansa yoki gavda silkitilsa — jarohat xavfi.',
      joints: [BACK_ROW],
      check: [C.warm, C.collars, 'Har takrordan oldin bel tekis va qorin qotgan holatni tiklang.'],
      bail: ROW_BAIL,
      failure: 'form',
      stop: [S.back, S.radiating, S.biceps],
    },
  },

  'rack-pull': {
    setup: [
      'Ramaning xavfsizlik to‘sinlarini tizza balandligiga qo‘yib, shtangani ularning ustiga qo‘ying.',
      'Oyoqlar son kengligida, shtangani oyoqlar tashqarisidan yelka kengligida ushlang.',
    ],
    steps: [
      'Kuraklarni orqaga tortib, qorinni qotiring.',
      'Oyoqlar bilan itarib va tosni oldinga surib, shtangani ko‘taring.',
      'Tepada tos va tizzalarni to‘liq to‘g‘rilang — orqaga egilmang.',
      'Shtangani nazorat bilan to‘sinlarga qaytaring va har takrordan oldin qayta tayyorlaning.',
    ],
    cues: ['Harakat — sondan bukilish, shtanga tanaga yaqin', 'Yuqori orqa tarang — yelkalar oldinga tushmasin', 'Tepada belni orqaga egmang'],
    breathing: BREATH_DL,
    mistakes: [
      { title: 'Juda og‘ir vazn', why: 'Qisqa amplituda katta vaznga yo‘l ochadi — bel va bitseps payi zo‘riqadi.', fix: 'O‘lik tortish vazniga yaqin vazndan boshlang, texnikani saqlang.' },
      { title: 'Tepada orqaga «yotish»', why: 'Bel umurtqalari ortiqcha bukilib, disklarga bosim oshadi.', fix: 'Dumbani qisib, tik holatda to‘xtang.' },
      M_ROUND,
    ],
    benefits: [{ id: 'grip', text: 'Og‘ir vaznni ushlab turish ushlash kuchi va trapetsiyani rivojlantiradi.' }, BACK_BEN],
    safety: {
      risk: 2,
      why: 'Amplituda qisqa, lekin vazn odatdagidan og‘ir olinadi: bel dumaloqlansa yoki tepada orqaga egilsa — bel zo‘riqadi.',
      joints: [
        {
          at: 'lowerBack',
          how: 'Og‘ir vaznda bel dumaloqlansa yoki tepada orqaga egilsa, disklar va bel paylari ortiqcha yuklanadi.',
          mod: 'Faqat shifokor ruxsati bilan: yengil vazn, bel tekis. Og‘risa — tos ko‘tarish yoki giperekstenziyaga o‘ting.',
        },
      ],
      check: [C.warm, C.collars, 'To‘sinlar ikki tomonda bir xil balandlikda va mahkam o‘rnatilgan.'],
      bail: 'Shtangani to‘sinlarga qo‘yib yuboring va bir qadam orqaga chiqing.',
      stop: [S.back, S.radiating, S.biceps],
    },
  },

  'reverse-grip-bent-over-row': {
    setup: [
      'Shtangani yelka kengligida ostdan (kaftlar oldinga qaragan) ushlab tik turing.',
      'Tosni orqaga surib engashing: gavda pol bilan 30–45°, tizzalar biroz bukik, bel tekis.',
    ],
    steps: [
      'Tirsaklarni tanaga yaqin orqaga olib, shtangani qorin pastiga torting.',
      'Tepada kuraklarni qisib 1 soniya ushlang.',
      'Qo‘llar to‘g‘rilanguncha nazorat bilan tushiring.',
    ],
    cues: ['Tirsaklar tanaga yaqin — keng mushakning pastki qismi ishlaydi', 'Gavda burchagi o‘zgarmaydi', 'Pastda tirsakni yumshoq to‘g‘rilang'],
    breathing: BREATH_ROW,
    mistakes: [M_ROW_SWING, M_ROW_ARMS, M_WRIST_UNDER],
    benefits: [ROW_BEN],
    safety: {
      risk: 2,
      why: 'Engashgan holatda bel statik yuklama ostida; ostdan ushlashda bitseps payi ham yuklanadi.',
      joints: [BACK_ROW, ELBOW_UNDER],
      check: [C.warm, C.collars, ROW_LIFT],
      bail: ROW_BAIL,
      failure: 'form',
      stop: [S.back, S.radiating, S.biceps],
    },
  },

  'stiff-leg-deadlift': {
    setup: [
      'Shtangani poldan (bel tekis) ko‘tarib tik turing: oyoqlar son kengligida, ushlash yelka kengligida.',
      'Tizzalarni biroz buking va shu burchakni butun set davomida saqlang.',
    ],
    steps: [
      'Tosni orqaga surib, shtangani sonlar va boldir bo‘ylab pastga tushiring.',
      'Bel tekis qoladigan va son orqasi kuchli cho‘zilgan nuqtagacha tushiring.',
      'Tosni oldinga itarib, shtanga oyoqlar bo‘ylab tik holatga qayting.',
    ],
    cues: ['Tizzalar deyarli to‘g‘ri, lekin qulflanmagan', 'Shtanga oyoqlarga tegib harakatlanadi', 'Chuqurlik — bel tekis qolguncha'],
    breathing: BREATH_BRACE,
    mistakes: [
      M_ROUND,
      M_BAR_AWAY,
      { title: 'Tizzalarni bukib o‘tirish', why: 'Mashq oddiy o‘lik tortishga aylanib, son orqasi cho‘zilmaydi.', fix: 'Tizza burchagini o‘zgartirmang — harakat faqat tosda.' },
    ],
    benefits: [{ id: 'backHealth', text: 'Son orqasi va dumbani cho‘zilgan holatda kuchaytirib, bel uchun tayanchni mustahkamlaydi.' }],
    safety: {
      risk: 2,
      why: 'Son orqasi cho‘zilgan holda ishlaydi: chuqurlik egiluvchanlikdan oshsa, harakat beldan bukilishga aylanadi.',
      joints: [
        {
          at: 'lowerBack',
          how: 'Pastga tushish son orqasining cho‘zilish chegarasidan oshsa, bel dumaloqlanadi.',
          mod: 'Tavsiya etilmaydi: tos ko‘tarish, giperekstenziya yoki yengil gantel bilan rumincha tortish.',
        },
      ],
      check: [C.warm, C.collars, 'Shtanga sonlar va boldirga tegib harakatlanadi — tanadan uzoqlashmasin.'],
      bail: 'Shtangani nazorat bilan polga yoki ramaga qo‘ying; ushlash yetmasa — lyamka.',
      failure: 'form',
      stop: [S.ham, S.back, S.radiating],
    },
  },

  'chest-supported-smith-machine-row': {
    setup: [
      'Qiya skameykani Smit ichiga shtangaga qaratib qo‘ying: yotganda qo‘llar to‘g‘ri osilib, shtangaga yetsin.',
      'Skameykaga ko‘krak bilan yoting, oyoqlar polga mahkam tiralgan.',
      'Shtangani yelkadan biroz kengroq ustdan ushlab, ilgaklardan chiqaring.',
    ],
    steps: [
      'Tirsaklarni orqaga olib, shtangani ko‘krak pastiga torting.',
      'Tepada kuraklarni qisib 1 soniya ushlang.',
      'Qo‘llar to‘liq to‘g‘rilanguncha nazorat bilan tushiring.',
    ],
    cues: ['Ko‘krak har takrorda tayanchda', 'Tirsaklar tanadan o‘tganda to‘xtang', 'Vaznni orqa kuchiga moslang'],
    breathing: BREATH_PULL,
    mistakes: [
      CHEST_OFF,
      M_ROW_ARMS,
      { title: 'Yelkalarni oldinga burish', why: 'Tepada haddan ortiq tortilsa, yelka oldinga «yumalaydi».', fix: 'Tirsaklar tana chizig‘idan o‘tganda to‘xtang.' },
    ],
    benefits: [ROW_BEN, { id: 'backHealth', text: 'Bel yuklanmaydi — engashib tortish mumkin bo‘lmagan kunlar uchun xavfsiz tanlov.' }],
    safety: {
      risk: 1,
      why: 'Ko‘krak tayanchli, shtanga yo‘naltirilgan — bel yuklanmaydi, xavf past.',
      joints: [],
      check: ['Skameyka Smit ichida qimirlamaydi; setdan keyin shtangani burab ilgaklarga iling.'],
      bail: SMITH_BAIL,
      stop: [S.shoulder, S.biceps],
    },
  },

  'smith-machine-bent-over-row': {
    setup: [
      'Smit shtangasini tizzadan biroz pastroq balandlikka qo‘ying, oyoqlar yelka kengligida.',
      'Shtangani yelkadan biroz kengroq ustdan ushlab, ilgaklardan chiqaring.',
      'Tosni orqaga surib, gavda pol bilan taxminan 45° bo‘lguncha engashing.',
    ],
    steps: [
      'Tirsaklarni orqaga olib, shtangani ko‘krak pastiga torting.',
      'Tepada kuraklarni qising.',
      'Nazorat bilan tushiring — gavda burchagi o‘zgarmaydi.',
    ],
    cues: ['Charchaganda gavdani ko‘tarmang', 'Nigoh oldinroqdagi polda, bo‘yin neytral', 'Qorin butun set qotgan'],
    breathing: BREATH_ROW,
    mistakes: [M_ROW_SWING, M_ROW_ARMS, M_ROUND],
    benefits: [ROW_BEN],
    safety: {
      risk: 2,
      why: 'Shtanga yo‘naltirilgan, lekin engashgan holat belga statik yuklama beradi.',
      joints: [BACK_ROW],
      check: [SMITH_RACK],
      bail: SMITH_BAIL,
      failure: 'form',
      stop: [S.back, S.radiating],
    },
  },

  'smith-machine-reverse-grip-bent-over-row': {
    setup: [
      'Smit shtangasini tizzadan biroz pastroq qo‘ying va uni yelka kengligida ostdan ushlang.',
      'Ilgaklardan chiqarib, gavda pol bilan taxminan 45° bo‘lguncha engashing; bel tekis.',
    ],
    steps: [
      'Tirsaklarni tanaga yaqin orqaga olib, shtangani qorin pastiga torting.',
      'Tepada keng mushak va kuraklarni qising.',
      'Nazorat bilan tushiring, pastda tirsakni yumshoq to‘g‘rilang.',
    ],
    cues: ['Bilaklar to‘g‘ri', 'Tirsaklar biqinga yaqin', 'Gavdani ko‘tarib «aldamang»'],
    breathing: BREATH_ROW,
    mistakes: [M_ROW_SWING, M_WRIST_UNDER, M_ROW_ARMS],
    benefits: [ROW_BEN],
    safety: {
      risk: 2,
      why: 'Engashgan holat belga statik yuklama beradi; ostdan ushlashda bitseps payi ham yuklanadi.',
      joints: [BACK_ROW, ELBOW_UNDER],
      check: [SMITH_RACK],
      bail: SMITH_BAIL,
      failure: 'form',
      stop: [S.back, S.biceps],
    },
  },

  'smith-machine-shrug': {
    setup: [
      'Smit shtangasini son o‘rtasi balandligiga qo‘ying.',
      'Shtangani yelkadan biroz kengroq ustdan ushlang va burab ilgaklardan chiqaring.',
    ],
    steps: [
      'Qo‘llar to‘g‘ri, shtanga son oldida osilib tursin.',
      'Yelkalarni quloqqa tomon tik yuqoriga ko‘taring.',
      'Tepada 1 soniya ushlab, sekin tushiring.',
    ],
    cues: ['Smit yo‘nalishi tik — faqat yuqoriga va pastga', 'Qo‘llar ilmoq: tirsak bukilmaydi', 'Iyak biroz ichkariga'],
    breathing: BREATH_SHRUG,
    mistakes: [M_SHRUG_ROLL, M_SHRUG_ELBOW, M_HEAD_FWD],
    benefits: [SHRUG_BEN],
    safety: {
      risk: 1,
      why: 'Shtanga yo‘naltirilgan, amplituda qisqa — xavf past. Asosiy xato — yelkalarni aylantirish va boshni oldinga cho‘zish.',
      joints: [NECK_SHRUG],
      check: ['Setdan keyin shtangani burab ilgaklarga iling — qo‘yib yubormang.'],
      bail: SMITH_BAIL,
      stop: [S.neck],
    },
  },

  'bent-arm-ez-bar-pullover': {
    setup: [
      'Skameykaga yoting, oyoqlar polga mustahkam; EZ-shtangani ichki bukilmalaridan ustdan, tor ushlang.',
      'Shtangani ko‘krak ustiga olib chiqing, tirsaklar taxminan 90° bukilgan.',
    ],
    steps: [
      'Tirsak burchagini qotirib, shtangani yoy bo‘ylab bosh orqasiga tushiring.',
      'Keng mushak va ko‘krakda chuqur cho‘zilish sezilganda to‘xtang.',
      'Tirsakni to‘g‘rilamay, shtangani o‘sha yoy bo‘ylab ko‘krak ustiga qaytaring.',
    ],
    cues: ['Faqat yelka harakatlanadi', 'Ushlash qulay bo‘lsin — bilaklar bukilmaydi', 'Bel ko‘tarilsa, oyoqlarni mahkam tirang va qorinni qotiring'],
    breathing: BREATH_PULLOVER,
    mistakes: [M_ELBOW_ANGLE, M_PULLOVER_ARCH, M_PULLOVER_HEAVY],
    benefits: [PULLOVER_BEN, EZ_BEN],
    safety: {
      risk: 2,
      why: PULL_WHY,
      joints: [SHOULDER_PULLOVER, LOWBACK_PULLOVER],
      check: [C.thumb, PULLOVER_LIGHT],
      bail: PULLOVER_BAIL,
      stop: [S.shoulder, S.back],
    },
  },

  'bent-over-ez-bar-row': {
    setup: [
      'EZ-shtangani tashqi bukilmalaridan ustdan ushlab tik turing.',
      'Tosni orqaga surib engashing: gavda pol bilan taxminan 45°, bel tekis, tizzalar biroz bukik.',
    ],
    steps: [
      'Harakatni tirsakdan boshlab, shtangani qovurg‘alar pastiga torting.',
      'Tepada kuraklarni qising.',
      'Qo‘llar to‘g‘rilanguncha nazorat bilan tushiring.',
    ],
    cues: ['Tortishni tirsak boshlaydi, kaft emas', 'Bel tekis, gavda qimirlamaydi', 'Shtanga tanaga yaqin harakatlanadi'],
    breathing: BREATH_ROW,
    mistakes: [M_ROW_SWING, M_ROW_ARMS, M_ROUND],
    benefits: [ROW_BEN, EZ_BEN],
    safety: {
      risk: 2,
      why: ROW_WHY,
      joints: [BACK_ROW],
      check: [C.collars, ROW_LIFT],
      bail: ROW_BAIL,
      failure: 'form',
      stop: [S.back, S.radiating],
    },
  },

  'ez-bar-pullover': {
    setup: [
      'Skameykaga yoting, bosh skameyka chetida; EZ-shtangani ustdan ushlang.',
      'Shtangani ko‘krak ustiga ko‘taring, tirsaklar biroz bukik.',
    ],
    steps: [
      'Shtangani sekin yoy bo‘ylab bosh ortiga tushiring.',
      'Qo‘ltiq va ko‘krakda cho‘zilish sezilganda to‘xtang.',
      'Keng mushak va ko‘krak kuchi bilan shtangani ko‘krak ustiga qaytaring.',
    ],
    cues: ['Tushirish 2–3 soniya — inersiyasiz', 'Tirsaklar biroz bukik va qotgan', 'Qovurg‘alar pastda, bel ko‘tarilmaydi'],
    breathing: BREATH_PULLOVER,
    mistakes: [M_PULLOVER_ARCH, M_ELBOW_ANGLE, M_PULLOVER_HEAVY],
    benefits: [PULLOVER_BEN, EZ_BEN],
    safety: {
      risk: 2,
      why: PULL_WHY,
      joints: [SHOULDER_PULLOVER, LOWBACK_PULLOVER],
      check: [C.thumb, 'Og‘irroq vaznda sherik shtangani uzatib, yonida tursin.'],
      bail: PULLOVER_BAIL,
      stop: [S.shoulder, S.back],
    },
  },

  'ez-bar-reverse-grip-row': {
    setup: [
      'EZ-shtangani yelka kengligida ostdan ushlab tik turing.',
      'Tosni orqaga surib, gavda polga deyarli parallel bo‘lguncha engashing; tizzalar biroz bukik, bel tekis.',
    ],
    steps: [
      'Qo‘llar to‘g‘ri, shtanga yelkalar ostida osilib tursin.',
      'Tirsaklarni orqaga va yuqoriga olib, shtangani qorin pastiga torting.',
      'Kuraklarni qisib, qo‘llar to‘liq to‘g‘rilanguncha nazorat bilan tushiring.',
    ],
    cues: ['Yelkalar pastda va orqada', 'Tortishni keng mushak boshlaydi, bitseps emas', 'Pastda qo‘llar to‘liq to‘g‘ri'],
    breathing: BREATH_ROW,
    mistakes: [M_ROW_ARMS, M_ROW_SWING, M_SHRUG],
    benefits: [ROW_BEN, EZ_BEN],
    safety: {
      risk: 2,
      why: 'Gavda polga deyarli parallel — belga statik yuklama katta; bel dumaloqlansa zo‘riqadi.',
      joints: [BACK_ROW],
      check: [C.collars, ROW_LIFT],
      bail: ROW_BAIL,
      failure: 'form',
      stop: [S.back, S.radiating, S.biceps],
    },
  },

  'bent-over-db-row': {
    setup: [
      'Gantellarni yonda, kaftlar ichkariga qaragan holda ushlab tik turing; oyoqlar son kengligida.',
      'Tosni orqaga surib engashing: gavda pol bilan 30–45°, gantellar yelka ostida osilgan.',
    ],
    steps: [
      'Qorinni qotirib, ikki gantelni biroz orqaga — qovurg‘alar pastiga torting.',
      'Tepada tirsaklar tanaga yaqin, kuraklarni qising.',
      'Qo‘llar to‘liq to‘g‘rilanguncha nazorat bilan tushiring.',
    ],
    cues: ['Gavda qimirlamaydi', 'Ko‘krakka emas, qorin tomonga torting', 'Bel dumaloqlansa — kamroq engashing'],
    breathing: BREATH_ROW,
    mistakes: [
      M_ROW_SWING,
      M_ROUND,
      { title: 'Ko‘krakka tortish', why: 'Tirsaklar yon tomonga ketib, yuk keng mushakdan yelka orqasiga o‘tadi.', fix: 'Gantellarni qovurg‘alar pastiga, tirsaklarni tanaga yaqin torting.' },
    ],
    benefits: [ROW_BEN, { id: 'joints', text: 'Gantellar qo‘lning tabiiy yo‘lida harakatlanadi — bilak va yelka erkin.' }],
    safety: {
      risk: 2,
      why: ROW_WHY,
      joints: [BACK_ROW],
      check: [C.warm, 'Gantellarni poldan bel tekis holda, o‘tirib oling — bukilgan bel bilan emas.'],
      bail: 'Gantellarni nazorat bilan polga qo‘ying. Charchoqdan gavda silkitila boshlasa — set tugadi.',
      failure: 'form',
      stop: [S.back, S.radiating],
    },
  },
};
