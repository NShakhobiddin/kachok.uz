// Data: RepDB (repdb.co). Katalog 7-guruh matnlari: orqa 4/4 (docs/mashqlar-katalogi-tz.md, 3.2 va 8-bo‘limlar).
import { BREATH_PULL } from '../exerciseText';
import { BAR_DOWN, C, S } from '../safetyText';
import {
  BODY_ROW_BEN,
  BREATH_DL,
  BREATH_SHRUG,
  CHEST_SUP_BEN,
  DL_BEN,
  M_CHEST_OFF,
  M_HEAD_FWD,
  M_HIPS_SAG,
  M_KIP,
  M_LEAN_BACK,
  M_PU_DROP,
  M_PU_HALF,
  M_ROUND,
  M_ROW_ARMS,
  M_SHRUG,
  M_SHRUG_ELBOW,
  M_SHRUG_ROLL,
  NECK_SHRUG,
  PU_BAR,
  PU_BOX,
  PU_ELBOW,
  PU_SHOULDER,
  PU_WHY,
  RINGS_CHECK,
  ROW_BEN,
  SHRUG_BEN,
  TRX_ANCHOR,
  TRX_EVEN,
} from './common';
import type { CatText } from './types';

const PU_STOP = [S.shoulder, S.elbow, S.biceps];
const BODY_ROW_WHY = 'O‘z vazni bilan, qiyalikni o‘zingiz tanlaysiz — xavf past. Asosiy xato — tosning osilib qolishi.';
const ANGLE_CUE = 'Qanchalik yotiqroq tursangiz — shunchalik qiyin';

export const TEXT: Record<string, CatText> = {
  'pause-pull-up': {
    setup: ['Turnikni ustdan, yelkadan biroz kengroq ushlab, qo‘llar to‘liq to‘g‘ri holda osiling.'],
    steps: [
      'Kuraklarni pastga tushirib, iyak turnikdan oshguncha tortiling.',
      'Tepada 1–2 soniya ushlab turing — yelkalar faol, quloqdan uzoq.',
      'Sekin, nazorat bilan to‘liq osilishga tushing.',
    ],
    cues: ['Pauza inersiyani yo‘qotadi — takrorlar kamroq bo‘ladi', 'Tepada turnikka «osilib» bo‘shashmang', 'Keyingi takrorga sakramang'],
    breathing: 'Tortayotganda nafas chiqaring, pauzada qisqa ushlang, tushayotganda nafas oling.',
    mistakes: [M_KIP, { title: 'Pauzani qisqartirish', why: 'Mashq oddiy tortilishga aylanadi.', fix: 'Pauzani ichingizda «bir, ikki» deb sanang.' }, M_PU_DROP],
    benefits: [{ id: 'longevity', text: 'Tortilishning eng qiyin nuqtasida kuch va nazoratni oshiradi.' }],
    safety: { risk: 2, why: PU_WHY, joints: [PU_SHOULDER, PU_ELBOW], check: [PU_BAR, PU_BOX], bail: BAR_DOWN, stop: PU_STOP },
  },

  'scapular-pull-ups': {
    setup: ['Turnikni yelka kengligida ushlab, qo‘llar to‘liq to‘g‘ri holda osiling.'],
    steps: [
      'Qo‘llarni bukmasdan kuraklarni pastga va orqaga torting — ko‘krak biroz ko‘tariladi.',
      'Tepada qisqa pauza qiling.',
      'Kuraklarni sekin bo‘shatib, to‘liq osilishga qayting.',
    ],
    cues: ['Kuraklarni orqa cho‘ntaklarga solayotgandek', 'Tirsaklar bukilmaydi', 'Harakat kichik, lekin aniq'],
    breathing: 'Kuraklarni tortayotganda nafas chiqaring, bo‘shatayotganda nafas oling.',
    mistakes: [
      { title: 'Tirsaklarni bukish', why: 'Mashq yarim tortilishga aylanib, kurak mushaklari alohida ishlamaydi.', fix: 'Qo‘llarni to‘g‘ri tuting, harakat faqat yelkada.' },
      M_KIP,
      { title: 'Yelkalarni quloqqa ko‘tarish', why: 'Yuqori trapetsiya ishlab, bo‘yin zo‘riqadi.', fix: 'Yelkalarni pastga — quloqdan uzoqqa torting.' },
    ],
    benefits: [{ id: 'joints', text: 'Kurak mushaklarini faollashtirib, yelkani tortilishga tayyorlaydi.' }],
    safety: {
      risk: 1,
      why: 'Harakat kichik, tana vazni bilan — xavf past. Yelka og‘rig‘ida osilish ham noqulay bo‘lishi mumkin.',
      joints: [
        {
          at: 'shoulder',
          how: 'Passiv osilishda yelka kapsulasi tortiladi; og‘riqli yelkada noqulaylik beradi.',
          mod: 'Oyoq uchlari polga tegadigan past turnikda yoki gravitronda bajaring.',
        },
      ],
      check: [PU_BAR],
      bail: BAR_DOWN,
      stop: [S.shoulder],
    },
  },

  'weighted-pull-up': {
    setup: [
      'Diskni belbog‘ zanjiriga ilib, oyoqlar orasida osiltiring yoki gantelni oyoq kaftlari orasida qising.',
      'Turnikni yelkadan biroz kengroq ustdan ushlang, oyoqlar birga, qo‘llar to‘liq to‘g‘ri.',
    ],
    steps: [
      'Tirsaklarni pastga va orqaga tortib, ko‘krakni turnikka olib boring — iyak turnikdan oshguncha.',
      'Nazorat bilan to‘liq osilishga tushing.',
      'Yuk tebranishdan to‘xtagach, keyingi takrorni boshlang.',
    ],
    cues: ['Avval 8–10 ta toza tortilish — keyin yuk', 'Qadam 2,5–5 kg yetarli', 'Iyak turnikdan oshmasa — set tugadi'],
    breathing: BREATH_PULL,
    mistakes: [
      { title: 'Yuk tebranishi', why: 'Tebranayotgan disk takrorni silkinishga aylantiradi, yelka zo‘riqadi.', fix: 'Oyoqlarni birga tuting, qorinni qotiring.' },
      M_PU_HALF,
      { title: 'Juda katta qadam', why: 'Yuk tana vazniga qo‘shiladi — kichik qo‘shimcha ham sezilarli.', fix: 'Har safar 2,5–5 kg dan oshirmang.' },
    ],
    benefits: [{ id: 'longevity', text: 'Tana vazni bilan tortilish oson bo‘lganda kuchni oshirishda davom etish imkonini beradi.' }],
    safety: {
      risk: 2,
      why: 'Tana vazniga qo‘shimcha yuk: yelka va tirsakka tushadigan bosim oddiy tortilishdan katta, tushishda yuk oyoqqa urilishi mumkin.',
      joints: [PU_SHOULDER, PU_ELBOW],
      check: ['Belbog‘ zanjiri va karabin mustahkam, disk mahkam ilingan.', PU_BAR, PU_BOX],
      bail: 'Ko‘tara olmasangiz to‘liq osilishga tushing va oyoqlarni platformaga qo‘ying — yuk bilan balanddan sakramang.',
      failure: 'form',
      stop: PU_STOP,
    },
  },

  'wide-grip-pull-ups': {
    setup: ['Turnikni yelkadan keng, ustdan ushlab, qo‘llar to‘liq to‘g‘ri holda osiling; qorin qotgan.'],
    steps: [
      'Avval kuraklarni pastga tushiring, so‘ng qo‘llarni buking.',
      'Tirsaklarni pastga tortib, ko‘krakni turnikka olib boring.',
      'Nazorat bilan to‘liq osilishga tushing.',
    ],
    cues: ['Yelkalar orqada va pastda', 'Turnikni mahkam siqing, bilaklar to‘g‘ri', 'Juda keng emas — yelkadan 1,5 baravar keng yetarli'],
    breathing: BREATH_PULL,
    mistakes: [M_KIP, M_PU_HALF, M_PU_DROP],
    benefits: [{ id: 'posture', text: 'Keng mushakni kenglik bo‘yicha rivojlantirib, yelka kamarini mustahkamlaydi.' }],
    safety: { risk: 2, why: PU_WHY, joints: [PU_SHOULDER, PU_ELBOW], check: [PU_BAR, PU_BOX], bail: BAR_DOWN, stop: PU_STOP },
  },

  'band-assisted-pull-ups': {
    setup: [
      'Rezina lentani turnikka ilib, bir oyoqni (yoki tizzani) lenta halqasiga qo‘ying.',
      'Turnikni yelka kengligida ustdan ushlang.',
    ],
    steps: [
      'Tirsaklarni pastga tortib, ko‘krakni turnikka olib boring.',
      'Iyak turnikdan oshganda qisqa to‘xtang.',
      'Nazorat bilan to‘liq osilishga tushing — lenta sizni pastdan «otib» yubormasin.',
    ],
    cues: ['Kuchayganingiz sari ingichkaroq lenta', 'Lentadagi oyoq qimirlamaydi', 'Pastda to‘liq osilish'],
    breathing: BREATH_PULL,
    mistakes: [
      { title: 'Lentadan sakrash', why: 'Lenta pastdan otib yuborsa, mushak emas — rezina ishlaydi.', fix: 'Pastda 1 soniya to‘xtab, keyin torting.' },
      M_PU_HALF,
      { title: 'Juda qalin lenta', why: 'Yordam haddan ortiq bo‘lib, kuch o‘smaydi.', fix: '6–10 takrorni zo‘rg‘a bajaradigan lentani tanlang.' },
    ],
    benefits: [{ id: 'longevity', text: 'To‘liq tortilishgacha bosqichma-bosqich kuch to‘playdi.' }],
    safety: {
      risk: 1,
      why: 'Lenta yuklamani kamaytiradi — xavf past. Asosiy xavf — lentadan oyoq sirg‘alib chiqishi.',
      joints: [PU_ELBOW],
      check: [C.band, 'Oyoqni lenta halqasiga mahkam qo‘ying, platformadan chiqing.'],
      bail: 'Lentadan oyoqni ehtiyotkorlik bilan chiqarib, platformaga tushing — lentani to‘satdan qo‘yib yubormang.',
      stop: [S.shoulder, S.elbow],
    },
  },

  'banded-standing-row': {
    setup: [
      'Lentani ko‘krak balandligida mahkam tayanchga iling, uchlarini ikki qo‘lda ushlang.',
      'Lenta yengil taranglashguncha orqaga chiqing: oyoqlar son kengligida, tizzalar biroz bukik.',
    ],
    steps: [
      'Tirsaklarni biqin bo‘ylab orqaga olib, qo‘llarni pastki qovurg‘alarga torting.',
      'Oxirida kuraklarni qising, yelkalarni ko‘tarmang.',
      'Lentaga qarshilik qilib, qo‘llarni sekin oldinga cho‘zing.',
    ],
    cues: ['Tirsak boshlaydi, yelkalar pastda', 'Gavda qimirlamaydi — og‘sangiz, yaqinroq turing', 'Qaytish — mashqning yarmi'],
    breathing: BREATH_PULL,
    mistakes: [{ title: 'Orqaga og‘ish', why: 'Gavda vazni ishni bajarib, orqa mushaklari kam ishlaydi.', fix: 'Yengilroq lenta oling yoki tayanchga yaqinroq turing.' }, M_SHRUG, M_ROW_ARMS],
    benefits: [ROW_BEN, { id: 'longevity', text: 'Jihozsiz, uyda yoki safarda orqa mushaklarini ishlatish imkonini beradi.' }],
    safety: { risk: 1, why: 'Rezina lenta bilan yengil yuklama — xavf past.', joints: [], check: [C.band], stop: [S.shoulder] },
  },

  'reverse-hyperextension': {
    setup: [
      'Trenajyor platformasiga yuztuban yoting: tos platforma chetidan biroz o‘tgan, oldingi dastalarni ushlang.',
      'Boldirlarni yostiqchalar orasiga qo‘ying, oyoqlar platforma ostida osilib tursin.',
    ],
    steps: [
      'Qorinni qotiring, bosh umurtqa bilan bir chiziqda.',
      'Dumbani qisib, oyoqlarni bir tekis yoy bo‘ylab gavda chizig‘igacha ko‘taring.',
      'Tepada qisqa to‘xtang — belni egmang.',
      'Oyoqlarni sekin tushiring, richag tebranib ketmasin.',
    ],
    cues: ['Dumba bilan ko‘taring, oyoqni otmang', 'Oyoqlar gavda bilan bir chiziqda to‘xtaydi', 'Avval yuksiz yoki kam yuk bilan'],
    breathing: 'Oyoqlarni ko‘tarayotganda nafas chiqaring, tushirayotganda nafas oling.',
    mistakes: [
      { title: 'Oyoqlarni haddan yuqori ko‘tarish', why: 'Gavda chizig‘idan o‘tsa, bel bukilib zo‘riqadi.', fix: 'Oyoqlar tana bilan bir chiziqqa kelganda to‘xtang.' },
      { title: 'Richagni tebratish', why: 'Inersiya ishni bajaradi, pastda bel tortiladi.', fix: 'Tushishni sekin qiling, har takrordan oldin to‘xtang.' },
      { title: 'Tosni platformadan ko‘tarish', why: 'Tana chayqalib, yuk dumbadan belga o‘tadi.', fix: 'Dastalarni mahkam ushlang, tos platformada qolsin.' },
    ],
    benefits: [{ id: 'backHealth', text: 'Umurtqani siqmasdan dumba va bel mushaklarini kuchaytiradi.' }],
    safety: {
      risk: 1,
      why: 'Trenajyor, umurtqaga o‘q bo‘ylab yuk tushmaydi — xavf past. Asosiy xato — oyoqni haddan yuqori otish.',
      joints: [
        {
          at: 'lowerBack',
          how: 'Oyoqlar gavda chizig‘idan o‘tsa yoki richag tebransa, bel bo‘g‘imchalari siqiladi.',
          mod: 'Yuksiz, qisqa amplitudada bajaring; og‘riq bo‘lsa — ko‘prikcha.',
        },
      ],
      check: ['Richagdagi disklar mahkam, yostiqchalar to‘piq ustida.'],
      stop: [S.back, S.radiating],
    },
  },

  'ring-face-pull': {
    setup: ['Halqalarni ko‘krak balandligiga osing, ularni ushlab orqaga qiya turing — qo‘llar to‘g‘ri.', 'Tana boshdan tovongacha bir chiziqda.'],
    steps: [
      'Tirsaklarni yon tomonga, yelka sathiga ko‘tarib, halqalarni yuzga torting.',
      'Tepada qo‘llarni tashqariga burib, kuraklarni qisqa qising.',
      'Nazorat bilan qo‘llarni to‘g‘rilab, qiya holatga qayting.',
    ],
    cues: [ANGLE_CUE, 'Tirsaklar yelka balandligida', 'Tepada qo‘llar «ikki bitseps» holatida'],
    breathing: BREATH_PULL,
    mistakes: [M_HIPS_SAG, { title: 'Tirsaklarni tushirish', why: 'Mashq oddiy tortilishga aylanib, yelka orqasi kam ishlaydi.', fix: 'Tirsaklarni yelka sathida ushlang.' }, M_SHRUG],
    benefits: [{ id: 'joints', text: 'Yelkani tashqariga buruvchi va kurak mushaklarini kuchaytirib, yelka bo‘g‘imini barqaror qiladi.' }],
    safety: {
      risk: 1,
      why: 'O‘z vazni bilan, qiyalikni o‘zingiz tanlaysiz — xavf past.',
      joints: [],
      check: [RINGS_CHECK],
      bail: 'Ushlay olmasangiz bir qadam oldinga yurib, tik holatga keling.',
      stop: [S.shoulder],
    },
  },

  'ring-muscle-up': {
    setup: ['Halqalarni «soxta ushlash» bilan oling: bilak halqa ustida, kaftlar bir-biriga qaragan.', 'Qo‘llar to‘g‘ri holda osiling, qorin qotgan.'],
    steps: [
      'Portlovchi harakat bilan ko‘krakni halqalarga torting.',
      'Ko‘krak ko‘tarilganda tirsaklarni tez halqalar ustiga o‘tkazing.',
      'Bruslardagi kabi itarib, qo‘llar to‘liq to‘g‘rilanguncha chiqing.',
      'O‘tish orqali nazorat bilan osilishga tushing.',
    ],
    cues: ['Soxta ushlash — o‘tishning kaliti', 'O‘tishda tirsaklarni kuch bilan pastga bosing', 'Avval negativ va rezina bilan o‘rganing'],
    breathing: 'Tortishdan oldin nafas oling, halqalar ustiga itarayotganda chiqaring.',
    mistakes: [
      { title: 'Soxta ushlashsiz', why: 'O‘tish nuqtasida bilak halqa ostida qolib, chiqib bo‘lmaydi yoki bilak qayriladi.', fix: 'Soxta ushlashni avval osilib alohida mashq qiling.' },
      { title: 'Halqalarni yoyib yuborish', why: 'Halqalar tarqalsa, yelka oldi to‘satdan cho‘ziladi.', fix: 'Halqalarni tanaga yaqin tuting.' },
      { title: 'Pastga «tushib ketish»', why: 'Tez tushish yelka va tirsakka zarba beradi.', fix: 'Tushishni ham nazorat bilan bajaring.' },
    ],
    benefits: [{ id: 'longevity', text: 'Tortish va itarishni beqaror tayanchda birlashtiradi — gimnastik kuch cho‘qqisi.' }],
    safety: {
      risk: 3,
      why: 'Beqaror halqalarda portlovchi o‘tish: yelka, tirsak va bilak bir vaqtda keskin yuklanadi.',
      joints: [
        {
          at: 'shoulder',
          how: 'O‘tishda yelka chuqur bukilgan, halqalar tarqalsa oldi to‘satdan cho‘ziladi.',
          mod: 'Yelka og‘rig‘ida tavsiya etilmaydi; avval halqada tortilish va bruslarni kuchaytiring.',
        },
        {
          at: 'wrist',
          how: 'Soxta ushlashda bilak keskin bukilgan holda tana vaznini ushlaydi.',
          mod: 'Soxta ushlashni asta o‘rganing; og‘risa — rezina bilan yengillating.',
        },
      ],
      check: [RINGS_CHECK, 'Kamida 10 ta toza tortilish va 15 ta bruslarda itarilish bajara olasiz.', 'Ostida mat bor, bilak va yelka qizdirilgan.'],
      bail: 'O‘tish chiqmasa — to‘liq osilishga qayting va oyoqlarni polga tushiring.',
      failure: 'form',
      stop: [S.shoulder, S.elbow, S.wrist],
    },
  },

  'ring-row': {
    setup: ['Halqalarni son yoki ko‘krak balandligiga osing.', 'Halqalarni kaftlar bir-biriga qaragan holda ushlab, qo‘llar to‘g‘ri holda orqaga qiya turing.'],
    steps: [
      'Qorinni qotirib, ko‘krakni halqalarga torting.',
      'Tepada kuraklarni qising.',
      'Nazorat bilan qo‘llar to‘liq to‘g‘rilanguncha tushing.',
    ],
    cues: [ANGLE_CUE, 'Tana bir chiziqda — tos osilmaydi', 'Tirsaklar orqaga, yon tomonga emas'],
    breathing: BREATH_PULL,
    mistakes: [M_HIPS_SAG, M_ROW_ARMS, { title: 'Tirsaklarni yoyish', why: 'Yuk keng mushakdan yelka orqasiga o‘tadi.', fix: 'Tirsaklarni tanaga yaqin olib boring.' }],
    benefits: [BODY_ROW_BEN],
    safety: {
      risk: 1,
      why: BODY_ROW_WHY,
      joints: [],
      check: [RINGS_CHECK],
      bail: 'Ushlay olmasangiz bir qadam oldinga yurib, tik holatga keling.',
      stop: [S.shoulder, S.elbow],
    },
  },

  'rings-inverted-row': {
    setup: ['Halqalarni tos balandligidan biroz yuqoriga osing.', 'Halqalar ostiga yotib, ularni kaftlar bir-biriga qaragan holda ushlang; oyoqlarni oldinga surib, tanani tekislang.'],
    steps: [
      'Dumba va qorinni qotiring — tovondan boshgacha bir chiziq.',
      'Ko‘krakni halqalarga torting, kuraklarni qising.',
      'Nazorat bilan qo‘llar to‘liq to‘g‘rilanguncha tushing.',
    ],
    cues: ['Tana taxtadek tekis', 'Qiyinroq kerak bo‘lsa — oyoqlarni platformaga qo‘ying', 'Halqalar ko‘krak yoniga keladi'],
    breathing: BREATH_PULL,
    mistakes: [M_HIPS_SAG, M_ROW_ARMS, M_PU_HALF],
    benefits: [BODY_ROW_BEN, { id: 'core', text: 'Tanani tekis ushlash dumba va qorinni ham ishlatadi.' }],
    safety: {
      risk: 1,
      why: BODY_ROW_WHY,
      joints: [],
      check: [RINGS_CHECK, 'Halqalar ostida bosh tegadigan qattiq narsa yo‘q.'],
      bail: 'Ushlay olmasangiz tizzalarni bukib, dumbani polga qo‘ying.',
      stop: [S.shoulder, S.elbow],
    },
  },

  'chest-supported-machine-row': {
    setup: [
      'O‘rindiqni dastalar pastki ko‘krak sathida bo‘ladigan qilib sozlang, ko‘krakni yostiqqa tirab o‘tiring.',
      'Qo‘llarni cho‘zib dastalarni ushlang, yelkalar bo‘sh.',
    ],
    steps: [
      'Qorinni qotirib, tirsaklarni orqaga olib dastalarni torting.',
      'Oxirida kuraklarni qising — ko‘krak yostiqdan uzilmaydi.',
      'Qisqa pauza qilib, nazorat bilan qo‘llarni oldinga cho‘zing.',
    ],
    cues: ['Tirsak bilan torting, kaft bilan emas', 'Ko‘krak yostiqda, yelkalar pastda', 'Boshida kuraklar oldinga cho‘zilsin'],
    breathing: BREATH_PULL,
    mistakes: [M_CHEST_OFF, M_SHRUG, M_ROW_ARMS],
    benefits: [ROW_BEN, CHEST_SUP_BEN],
    safety: {
      risk: 1,
      why: 'Ko‘krak tayanchli trenajyor — bel yuklanmaydi, xavf past.',
      joints: [],
      check: [C.seat('dastalar pastki ko‘krak sathida, ko‘krak yostiqqa tegib tursin'), C.stack],
      stop: [S.shoulder, S.biceps],
    },
  },

  'plate-loaded-shrug': {
    setup: [
      'Disklarni ikki tomonga teng yuklang va platformaga ramaga orqa o‘girib turing.',
      'Yon dastalarni ushlang: qo‘llar to‘g‘ri osilgan, yelkalar bo‘sh, tizzalar yumshoq.',
    ],
    steps: [
      'Ko‘krak ko‘tarilgan, iyak tekis holda tik turing.',
      'Yelkalarni quloqqa tomon iloji boricha tik yuqoriga ko‘taring va qisqa ushlang.',
      'Yelkalar to‘liq tushguncha nazorat bilan pastga qayting.',
    ],
    cues: ['Faqat tik yuqoriga — aylantirmang', 'Qo‘llar to‘g‘ri va bo‘sh', 'Dastalar yonda — tik turib to‘liq amplituda'],
    breathing: BREATH_SHRUG,
    mistakes: [M_SHRUG_ROLL, M_SHRUG_ELBOW, M_HEAD_FWD],
    benefits: [SHRUG_BEN],
    safety: {
      risk: 1,
      why: 'Trenajyor, qisqa amplituda — xavf past. Asosiy xato — yelkalarni aylantirish va boshni oldinga cho‘zish.',
      joints: [NECK_SHRUG],
      check: ['Disklar ikki tomonda teng va mahkam.'],
      stop: [S.neck],
    },
  },

  'sled-row': {
    setup: [
      'Chanaga ikki tasma ulang va har bir qo‘lda bittadan dastani ushlang.',
      'Chanaga qarab turing: qo‘llar cho‘zilgan, gavda yukka qarshi biroz orqaga og‘gan.',
    ],
    steps: [
      'Tirsaklarni orqaga olib, chanani o‘zingizga torting va bir qisqa qadam orqaga tashlang.',
      'Qo‘llarni yana cho‘zing va yana bir qadam orqaga yuring.',
      'Masofa yoki vaqt tugaguncha bir maromda «tortish — qadam»ni takrorlang.',
    ],
    cues: ['Ko‘krak ko‘tarilgan, bel tekis', 'Orqaga oyoqlar olib yuradi', 'Yuk to‘xtovsiz harakatlanadigan bo‘lsin'],
    breathing: 'Har tortishda nafas chiqaring, qo‘llarni cho‘zganda nafas oling — maromni saqlang.',
    mistakes: [
      M_ROUND,
      { title: 'Juda og‘ir chana', why: 'Harakat to‘xtab-to‘xtab, belni yulib tortishga aylanadi.', fix: 'To‘xtamasdan tortadigan yuk tanlang.' },
      M_ROW_ARMS,
    ],
    benefits: [{ id: 'heart', text: 'Kuch va chidamlilikni birga oshiradi — yurak-qon tomir tizimini ham ishlatadi.' }, ROW_BEN],
    safety: {
      risk: 1,
      why: 'Yuk polda, tushib ketmaydi — xavf past. Asosiy xavf — orqaga yurayotganda qoqilish.',
      joints: [
        {
          at: 'lowerBack',
          how: 'Chana ustiga engashib, dumaloq bel bilan tortish bel disklarini zo‘riqtiradi.',
          mod: 'Yengilroq yuk, ko‘krak ko‘tarilgan; og‘riq bo‘lsa — tik turib rezina lentani tortish.',
        },
      ],
      check: ['Orqangizda 15–20 m bo‘sh va tekis yo‘lak bo‘lsin.', 'Tasmalar chanaga mahkam ulangan.'],
      bail: 'Dastalarni qo‘yib yuboring — chana o‘z joyida to‘xtaydi.',
      stop: [S.back, S.shoulder],
    },
  },

  'trx-row': {
    setup: ['TRX dastalarini kaftlar bir-biriga qaragan holda ushlang.', 'Orqaga yotib qo‘llarni to‘liq cho‘zing — tana boshdan tovongacha bir chiziqda.'],
    steps: [
      'Qorinni qotirib, ko‘krakni qo‘llarga torting, kuraklarni qising.',
      'Tepada qisqa to‘xtang.',
      'Sekin, nazorat bilan qo‘llar to‘liq cho‘zilguncha tushing.',
    ],
    cues: ['Oyoqlar mahkamlash nuqtasiga yaqinlashsa — qiyinroq', 'Tirsaklar tanaga yaqin — keng mushak, biroz yoyiq — orqa o‘rtasi', 'Tushish sekin'],
    breathing: BREATH_PULL,
    mistakes: [M_HIPS_SAG, M_ROW_ARMS, { title: 'Pastga tashlanish', why: 'Lenta keskin tortilib, yelka zarba oladi.', fix: 'Tushishni 2–3 soniyada bajaring.' }],
    benefits: [BODY_ROW_BEN],
    safety: { risk: 1, why: BODY_ROW_WHY, joints: [], check: [TRX_ANCHOR, TRX_EVEN], stop: [S.shoulder, S.elbow] },
  },

  'hex-bar-deadlift': {
    setup: [
      'Yuklangan trap-bar ichida turing, oyoqlar yelka kengligida.',
      'Tos va tizzalarni bukib, yon dastalarni ushlang: bel tekis, ko‘krak ko‘tarilgan.',
    ],
    steps: [
      'Qorinni qotirib, tovonlar bilan polni itaring.',
      'Tos va tizzalarni birga to‘g‘rilab, tik turing.',
      'Tepada yelkalar orqada — orqaga egilmang.',
      'Shtangani nazorat bilan polga qaytaring.',
    ],
    cues: ['Polni itaring — bel bilan yulmang', 'Yuk markazda, tana tikroq', 'Tepada to‘liq tik'],
    breathing: BREATH_DL,
    mistakes: [M_ROUND, M_LEAN_BACK, { title: 'Tizzalarni ichkariga burish', why: 'Tizza bo‘g‘imi zo‘riqadi.', fix: 'Tizzalar oyoq uchlari yo‘nalishida.' }],
    benefits: [{ id: 'backHealth', text: 'Yuk tana markazida — belga oddiy o‘lik tortishdan kamroq yuklama tushadi.' }, DL_BEN],
    safety: {
      risk: 2,
      why: 'Yuk tana markazida, gavda tikroq — oddiy o‘lik tortishdan belga yengilroq. Asosiy xato — dumaloq bel bilan yulish.',
      joints: [
        {
          at: 'lowerBack',
          how: 'Bel dumaloqlansa yoki tepada orqaga egilsa, disklar va bel paylari zo‘riqadi.',
          mod: 'Yengil vazn, baland dastalar bilan; og‘riq bo‘lsa — tos ko‘tarish.',
        },
      ],
      check: [C.warm, C.collars],
      bail: 'Shtangani polga qo‘yib yuboring va ramkadan chiqing.',
      failure: 'form',
      stop: [S.back, S.radiating, S.knee],
    },
  },
};
