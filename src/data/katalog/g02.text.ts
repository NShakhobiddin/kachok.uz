// Data: RepDB (repdb.co). Katalog 2-guruh matnlari: ko‘krak 2/3 (docs/mashqlar-katalogi-tz.md, 3.2 va 8-bo‘limlar).
import { BREATH_PRESS } from '../exerciseText';
import { C, S } from '../safetyText';
import {
  BREATH_FLY,
  ELBOW_FLOOR,
  FLY_BAIL,
  FLY_BEN,
  KB_BAIL,
  KB_TAKE,
  M_ARCH,
  M_ELBOWS,
  M_FLOOR_BANG,
  M_FLOOR_BOUNCE,
  M_FLY_DEEP,
  M_FLY_PRESS,
  M_FLY_STRAIGHT,
  M_KB_WRIST,
  M_SAG,
  M_SHRUG,
  PUSH_BEN,
  PUSH_CHECK,
  SHOULDER_DB,
  SHOULDER_FLY,
  SHOULDER_PUSH,
  SVEND_BEN,
  WRIST_KB,
  WRIST_PUSH,
} from './common';
import type { CatText } from './types';

const SHOULDER_CABLE = {
  at: 'shoulder',
  how: 'Pastki nuqtada qo‘llar tanadan orqaga o‘tsa, yelka oldi zo‘riqadi.',
  mod: 'Amplitudani ko‘krak sathida to‘xtating, tirsaklar 45° atrofida.',
} as const;

export const TEXT: Record<string, CatText> = {
  'dumbbell-floor-press': {
    setup: [
      'Polda o‘tirib gantellarni sonlarga qo‘ying, so‘ng ularni ko‘krakka bosib orqaga yoting.',
      'Tizzalarni bukib tovonlarni polga qo‘ying; gantellar ko‘krak yonida, bilaklar tirsaklar ustida.',
    ],
    steps: [
      'Gantellarni ko‘krak ustiga, qo‘llar to‘g‘rilanguncha itaring.',
      'Tirsaklar polga yumshoq tekkuncha nazorat bilan tushiring.',
      'Bir lahza to‘xtab, yana yuqoriga itaring.',
    ],
    cues: ['Pol yelkani pastki nuqtadagi ortiqcha cho‘zilishdan saqlaydi', 'Bilaklar tirsaklar ustida tik', 'Tirsaklar tanaga 45° atrofida'],
    breathing: BREATH_PRESS,
    mistakes: [
      M_FLOOR_BANG,
      M_FLOOR_BOUNCE,
      { title: 'Bilaklarni orqaga bukish', why: 'Gantel og‘irligi bilakka tushib, og‘riq beradi.', fix: 'Gantel dastasini kaft asosida ushlang, bilak to‘g‘ri.' },
    ],
    benefits: [{ id: 'joints', text: 'Yelkani ortiqcha cho‘zmasdan ko‘krak va trisepsni kuchaytiradi — uyda ham bajariladi.' }],
    safety: {
      risk: 1,
      why: 'Polda, amplituda cheklangan, gantelni yonga qo‘yish oson: xavf past, asosiy xato — tirsakni polga urish.',
      joints: [ELBOW_FLOOR],
      check: ['Gantellarni sonlarga qo‘yib, ko‘krakka bosgan holda yoting — ularni poldan bukilgan bel bilan ko‘tarmang.'],
      bail: 'Ko‘tara olmasangiz gantellarni ko‘krak yoniga tushirib, polga yon tomonga qo‘ying.',
      stop: [S.elbow, S.shoulder],
    },
  },

  'incline-dumbbell-fly': {
    setup: [
      'Skameykani 30–45° qiyalikka qo‘ying.',
      'Gantellarni sonlarga qo‘yib o‘tiring, orqaga yotayotib ularni ko‘krak ustiga ko‘taring — kaftlar bir-biriga qaragan.',
    ],
    steps: [
      'Tirsaklarni biroz bukib qotiring.',
      'Gantellarni keng yoy bo‘ylab yon tomonlarga, ko‘krakda cho‘zilish sezilguncha tushiring.',
      'Ko‘krakni qisqartirib, gantellarni o‘sha yoy bo‘ylab yuqorida birlashtiring.',
    ],
    cues: ['Quchoqlayotgandek harakat — tirsak burchagi o‘zgarmaydi', 'Yuqori ko‘krak ko‘proq ishlaydi', 'Qulay cho‘zilishgacha tushiring, og‘riqgacha emas'],
    breathing: BREATH_FLY,
    mistakes: [M_FLY_STRAIGHT, M_FLY_DEEP, M_FLY_PRESS],
    benefits: [FLY_BEN],
    safety: {
      risk: 2,
      why: 'Uzun richag: tirsaklar to‘g‘rilansa, kichik vazn ham ko‘krak va yelka paylarini kuchli cho‘zadi; qiyalikda yelka oldi ko‘proq yuklanadi.',
      joints: [SHOULDER_FLY],
      check: [C.dbStart],
      bail: FLY_BAIL,
      stop: [S.pec, S.shoulder],
    },
  },

  'single-arm-dumbbell-bench-press': {
    setup: [
      'Skameykaga yoting, oyoqlar polga mustahkam; bitta gantelni ko‘krak sathida ushlang.',
      'Bo‘sh qo‘lni qoringa qo‘ying yoki muvozanat uchun yonga uzating.',
    ],
    steps: [
      'Gantelni ko‘krak ustiga, qo‘l to‘g‘rilanguncha itaring.',
      'Tepada qisqa to‘xtang — tana itarayotgan qo‘l tomonga ag‘darilmasin.',
      'Gantelni sekin ko‘krak yoniga tushiring, tirsak tanaga 45° atrofida.',
      'Bir tomondagi takrorlarni tugatib, qo‘lni almashtiring.',
    ],
    cues: [
      'Dumbani qisib, kuraklarni skameykaga bosing — burilishga qarshi turing',
      'Qorin va qiyshiq mushaklar ham ishlaydi',
      'Ikki tomon tenglashgandagina vaznni oshiring',
    ],
    breathing: BREATH_PRESS,
    mistakes: [
      {
        title: 'Tananing burilib ketishi',
        why: 'Bel va yelka noto‘g‘ri yuklanadi, skameykadan sirg‘alish mumkin.',
        fix: 'Vaznni kamaytiring, dumba va kuraklarni skameykaga bosing.',
      },
      { title: 'Gantelni tez tushirish', why: 'Yelka oldi zarb bilan cho‘ziladi, nazorat yo‘qoladi.', fix: 'Pastga 2–3 soniyada tushiring.' },
      M_ELBOWS,
    ],
    benefits: [{ id: 'core', text: 'Bir tomonlama yuklama qorin va qiyshiq mushaklarni burilishga qarshi ishlatadi.' }],
    safety: {
      risk: 2,
      why: 'Bir tomonlama yuk tanani burishga intiladi: muvozanat yo‘qolsa gantel va tana skameykadan chiqib ketishi mumkin.',
      joints: [SHOULDER_DB],
      check: ['Gantelni songa qo‘yib, orqaga yotayotganda tizza bilan ko‘krakka uzating — poldan bukilgan bel bilan ko‘tarmang.'],
      bail: 'Ko‘tara olmasangiz gantelni ko‘krak yoniga tushirib, yon tomonga polga qo‘yib yuboring.',
      stop: [S.pec, S.shoulder],
    },
  },

  'single-db-svend-press': {
    setup: [
      'Tik turing, oyoqlar yelka kengligida.',
      'Bitta gantelni tik holda to‘sh oldida, ikki tekis kaft orasida qisib ushlang.',
    ],
    steps: [
      'Kaftlarni gantelga kuch bilan bosing — ko‘krak taranglashsin.',
      'Gantelni ko‘krak sathida to‘g‘ri oldinga, qo‘llar deyarli to‘g‘rilanguncha itaring.',
      'Siqishni bo‘shatmay qisqa to‘xtang, so‘ng nazorat bilan ko‘krakka qaytaring.',
    ],
    cues: [
      'Dastani ushlamang — gantelni tekis kaftlar orasida ezing',
      'Yengil gantel oling: uni faqat siqish ushlab turadi',
      'Gantel to‘sh sathida qolsin, pastga tushmasin',
    ],
    breathing: BREATH_PRESS,
    mistakes: [
      { title: 'Dastadan ushlash', why: 'Barmoqlar ishlaydi, ko‘krak deyarli taranglashmaydi.', fix: 'Gantelni tekis kaftlar orasida qisib ushlang.' },
      { title: 'Gantelni pastga tushirish', why: 'Qo‘llar pastga tushsa, ko‘krak yuklamadan chiqadi.', fix: 'Butun harakat davomida gantel to‘sh sathida qolsin.' },
      M_SHRUG,
    ],
    benefits: [SVEND_BEN],
    safety: {
      risk: 1,
      why: 'Yengil vazn, tik turib: xavf kichik, faqat gantel kaftlardan sirg‘alib oyoqqa tushmasin.',
      joints: [],
      check: ['Yengil gantel oling va kaftlarni quruq tuting — sirg‘alib oyoqqa tushmasin.'],
      stop: [S.shoulder],
    },
  },

  'kettlebell-floor-press': {
    setup: [
      'Giryalarni birin-ketin oling: yonboshlab yotib dastani ikki qo‘l bilan ushlang va girya bilan birga chalqancha ag‘dariling.',
      'Tizzalarni bukib tovonlarni polga qo‘ying; girya tanasi bilakning tashqi tomonida yotsin.',
    ],
    steps: [
      'Ikki giryani to‘g‘ri yuqoriga, qo‘llar to‘liq to‘g‘rilanguncha itaring.',
      'Triseps polga tekkuncha nazorat bilan tushiring — sakratmang.',
      'Bir lahza to‘xtab, yana yuqoriga itaring.',
    ],
    cues: [
      'Tirsaklar tanaga 45° atrofida, yonga yoyilmasin',
      'Musht to‘g‘ri: girya bilakning tashqi tomonida tursin',
      'Pol amplitudani cheklaydi — yelka uchun qulay, uyda bajarish oson',
    ],
    breathing: BREATH_PRESS,
    mistakes: [
      M_KB_WRIST,
      M_FLOOR_BANG,
      {
        title: 'Giryani bir qo‘lda ko‘tarib olish',
        why: 'Yotgan holda og‘ir giryani bir qo‘l bilan yuz ustiga ko‘tarish yelka va bilakni zo‘riqtiradi.',
        fix: 'Yonboshlab yotib ikki qo‘l bilan oling va girya bilan birga ag‘dariling.',
      },
    ],
    benefits: [{ id: 'grip', text: 'Giryani tik ushlab turish bilak va ushlash kuchini ham rivojlantiradi.' }],
    safety: {
      risk: 2,
      why: 'Giryalar yuz va ko‘krak ustida, og‘irlik markazi qo‘ldan tashqarida: musht bukilsa yoki ushlash bo‘shasa, girya ag‘dariladi.',
      joints: [WRIST_KB, ELBOW_FLOOR],
      check: [KB_TAKE, 'Atrofingizda bo‘sh joy bo‘lsin: girya yon tomonga qo‘yilganda hech kimga tegmasin.'],
      bail: KB_BAIL,
      stop: [S.wrist, S.elbow],
    },
  },

  'kettlebell-svend-press': {
    setup: [
      'Tik turing va bitta giryani dastasidan ikki qo‘l bilan ko‘krak sathida ushlang — girya tanasi pastda.',
      'Kaftlarni dastaga bir-biriga qarab bosing.',
    ],
    steps: [
      'Kaftlarni bir-biriga siqib, ko‘krakni taranglashtiring.',
      'Siqishni bo‘shatmay, giryani qo‘llar deyarli to‘g‘rilanguncha oldinga itaring.',
      'Nazorat bilan ko‘krakka qaytaring.',
    ],
    cues: [
      'Kaftlar doim bir-biriga itariladi — siqishsiz bu yelka mashqiga aylanadi',
      'Yengil girya yetarli: to‘g‘ri qo‘lda richag uzun',
      'Oldinda tirsaklarni to‘liq qulflamang',
    ],
    breathing: BREATH_PRESS,
    mistakes: [
      {
        title: 'Siqishni bo‘shatish',
        why: 'Mashq oldinga ko‘tarishga aylanadi, ko‘krak o‘rniga yelka oldi ishlaydi.',
        fix: 'Butun set davomida kaftlarni dastaga bir-biriga bosib turing.',
      },
      { title: 'Juda og‘ir girya', why: 'Uzun richag bel va yelkani zo‘riqtiradi, tana orqaga egiladi.', fix: 'Eng yengil giryadan boshlang.' },
      M_ARCH,
    ],
    benefits: [SVEND_BEN],
    safety: {
      risk: 1,
      why: 'Yengil vazn, tik turib: xavf kichik; asosiy xato — og‘ir giryani belni egib ushlash.',
      joints: [],
      check: ['Eng yengil giryadan boshlang va dastani quruq kaftlar bilan mahkam bosing.'],
      stop: [S.shoulder, S.back],
    },
  },

  'one-arm-kettlebell-floor-glute-bridge-press': {
    setup: [
      'Chalqancha yoting, tizzalar bukilgan, tovonlar polda.',
      'Giryani yonboshlab ikki qo‘l bilan oling va u bilan birga chalqancha ag‘dariling: girya bir qo‘lda yelka yonida.',
      'Bo‘sh qo‘lni muvozanat uchun polga yonga cho‘zing.',
    ],
    steps: [
      'Tovonlar bilan polni itarib, tosni ko‘prikcha holatiga ko‘taring.',
      'Tosni yuqorida ushlab turib, giryani to‘g‘ri shiftga itaring.',
      'Giryani nazorat bilan yelka yoniga tushiring, so‘ng tosni polga tushiring.',
      'Bir tomondagi takrorlarni tugatib, qo‘lni almashtiring.',
    ],
    cues: ['Jim paytida ko‘prikcha qimirlamasin — dumba qisilgan', 'Musht to‘g‘ri, girya bilak ustida', 'Tizzalar yonga yoki ichkariga ketmasin'],
    breathing: 'Tos va giryani ko‘targanda nafas chiqaring, pastga tushirganda nafas oling.',
    mistakes: [
      {
        title: 'Ko‘prikchaning tushib ketishi',
        why: 'Dumba bo‘shasa, bel yuk ostida qoladi va harakat tartibsizlanadi.',
        fix: 'Itarish davomida dumbani qisib, tosni bir sathda ushlang.',
      },
      {
        title: 'Belni haddan ortiq egish',
        why: 'Tos dumba emas, bel hisobiga ko‘tarilsa, bel umurtqalari zo‘riqadi.',
        fix: 'Qovurg‘alarni pastga tushiring; tos tizza va yelka bilan bir chiziqda.',
      },
      M_KB_WRIST,
    ],
    benefits: [{ id: 'core', text: 'Dumba, qorin va ko‘krakni bitta harakatda birga ishlatadi.' }],
    safety: {
      risk: 2,
      why: 'Girya yuz ustida, tana ko‘prikchada beqaror: muvozanat yo‘qolsa girya ag‘dariladi.',
      joints: [WRIST_KB],
      check: [KB_TAKE, 'Yengil giryadan boshlang: avval ko‘prikchani barqaror ushlashni o‘rganing.'],
      bail: 'Muvozanat yo‘qolsa tosni polga tushiring, giryani ko‘krakka olib yonboshga ag‘dariling.',
      stop: [S.wrist, S.back],
    },
  },

  'one-arm-kettlebell-floor-press': {
    setup: [
      'Giryani yonboshlab yotib ikki qo‘l bilan oling va u bilan birga chalqancha ag‘dariling.',
      'Tizzalarni bukib tovonlarni polga qo‘ying; girya bir qo‘lda yelka yonida, bilak tik.',
    ],
    steps: [
      'Qorinni qotirib, giryani qo‘l to‘liq to‘g‘rilanguncha yuqoriga itaring.',
      'Yelka qismi polga yumshoq tekkuncha nazorat bilan tushiring.',
      'Bir tomondagi takrorlarni tugatib, qo‘lni almashtiring.',
    ],
    cues: ['Bilak butun harakat davomida tik', 'Tirsak tanaga 45° atrofida', 'Qo‘lni polga sakratmang, yumshoq qo‘ying'],
    breathing: BREATH_PRESS,
    mistakes: [
      M_KB_WRIST,
      {
        title: 'Tananing burilib ketishi',
        why: 'Bir tomonlama yuk tanani buradi, yelka noto‘g‘ri yuklanadi.',
        fix: 'Qorinni qotiring, bo‘sh qo‘lni polga yonga cho‘zing.',
      },
      M_FLOOR_BANG,
    ],
    benefits: [{ id: 'core', text: 'Bir tomonlama yuklama qorinni burilishga qarshi ishlatadi.' }],
    safety: {
      risk: 2,
      why: 'Girya yuz ustida, og‘irlik markazi qo‘ldan tashqarida: musht bukilsa yoki ushlash bo‘shasa, girya ag‘dariladi.',
      joints: [WRIST_KB, ELBOW_FLOOR],
      check: [KB_TAKE],
      bail: KB_BAIL,
      stop: [S.wrist, S.elbow],
    },
  },

  'cable-chest-press': {
    setup: [
      'Bloklarni ko‘krak sathiga qo‘ying va trenajyorga orqa qilib turing.',
      'Har qo‘lda bittadan dastani olib, bir qadam oldinga chiqing — bir oyoq oldinda, ikkinchisi orqada.',
    ],
    steps: [
      'Qorinni qotirib, dastalarni oldinga, qo‘llar to‘g‘rilanguncha itaring.',
      'Oldinda ko‘krakni qisqa siqing.',
      'Nazorat bilan qaytaring — qo‘llar ko‘krak yonigacha.',
    ],
    cues: ['Ikki qo‘l teng itaradi — tana burilmasin', 'Tros doim tarang tursin: yetarlicha oldinga chiqing', 'Yuk orqaga tortadi — qorin bilan qarshilik qiling'],
    breathing: BREATH_PRESS,
    mistakes: [
      {
        title: 'Tana bilan oldinga engashish',
        why: 'Ish ko‘krakdan tana vazniga o‘tadi, bel zo‘riqadi.',
        fix: 'Gavdani biroz oldinga qiya, lekin qotirilgan holda tuting; vaznni kamaytiring.',
      },
      { title: 'Qo‘llarni juda orqaga olish', why: 'Yelka oldi haddan ortiq cho‘ziladi.', fix: 'Dastalar ko‘krak sathiga kelganda to‘xtang.' },
      M_SHRUG,
    ],
    benefits: [{ id: 'core', text: 'Tik turib itarish qorin va tana barqarorligini ham mashq qildiradi.' }],
    safety: {
      risk: 1,
      why: 'Blokda, yuk tana ustida emas: xavf past, asosiy xato — muvozanatni yo‘qotib orqaga tortilish.',
      joints: [SHOULDER_CABLE],
      check: [C.stack],
      stop: [S.shoulder, S.pec],
    },
  },

  'incline-low-to-high-cable-fly': {
    setup: [
      'Qiya skameykani ikki blok o‘rtasiga qo‘ying, bloklar eng pastda.',
      'Dastalarni olib skameykaga o‘tiring va yoting: oyoqlar polda, qo‘llar yonlarda, tirsaklar biroz bukilgan.',
    ],
    steps: [
      'Qo‘llarni keng yoy bo‘ylab yuqoriga ko‘tarib, yuqori ko‘krak yoki yuz oldida birlashtiring.',
      'Tepada ko‘krakni bir lahza siqing.',
      'O‘sha yoy bo‘ylab ko‘krakda cho‘zilish sezilguncha tushiring.',
    ],
    cues: ['Orqa va yelkalar skameykaga bosilgan — ish ko‘krakda', 'Tirsak burchagi o‘zgarmaydi: bu yoyish, jim emas', 'Tepada yelkalar oldinga «qulamasin»'],
    breathing: BREATH_FLY,
    mistakes: [
      M_FLY_PRESS,
      {
        title: 'Yelkalarni oldinga chiqarish',
        why: 'Tepada yelka oldi ishlab, ko‘krak yuklamadan chiqadi.',
        fix: 'Vaznni kamaytiring, kuraklarni skameykaga bosib turing.',
      },
      M_FLY_DEEP,
    ],
    benefits: [FLY_BEN],
    safety: {
      risk: 1,
      why: 'Blokda, yuk tana ustida emas: xavf past; asosiy xato — pastki nuqtada yelkani haddan ortiq cho‘zish.',
      joints: [SHOULDER_FLY],
      check: [C.stack],
      stop: [S.pec, S.shoulder],
    },
  },

  'low-to-high-cable-fly': {
    setup: [
      'Ikkala blokni eng pastga qo‘ying va dastalarni ulang.',
      'O‘rtada turib har qo‘lda dastani oling, bir oyoqni oldinga qo‘yib gavdani biroz oldinga qiyalating.',
      'Qo‘llar pastda, son yonida va biroz orqada, tirsaklar biroz bukilgan.',
    ],
    steps: [
      'Qo‘llarni keng yoy bo‘ylab yuqoriga ko‘tarib, yuqori ko‘krak oldida birlashtiring.',
      'Tepada ko‘krakni bir lahza siqing.',
      'O‘sha yoy bo‘ylab ko‘krakda cho‘zilish sezilguncha pastga tushiring.',
    ],
    cues: [
      'Quchoqlash harakati — tirsak burchagi o‘zgarmaydi',
      'Qo‘llar uchrashgan joyda to‘xtang: kesishtirish ko‘krakdan yukni oladi',
      'Gavdani silkitmang — kerak bo‘lsa vaznni kamaytiring',
    ],
    breathing: BREATH_FLY,
    mistakes: [
      { title: 'Gavda bilan silkitish', why: 'Inersiya ishni bajaradi, ko‘krak kam yuklanadi, bel zo‘riqadi.', fix: 'Gavdani qotiring, vaznni kamaytiring.' },
      M_SHRUG,
      M_FLY_PRESS,
    ],
    benefits: [FLY_BEN],
    safety: {
      risk: 1,
      why: 'Blokda, yengil vazn bilan: xavf past; asosiy xato — gavdani silkitish va pastda yelkani haddan ortiq cho‘zish.',
      joints: [SHOULDER_FLY],
      check: [C.stack],
      stop: [S.pec, S.shoulder],
    },
  },

  'svend-press': {
    setup: ['Tik turing va bitta diskni (yoki bir-biriga bosilgan ikkita diskni) to‘sh oldida kaftlar orasida qisib ushlang.'],
    steps: [
      'Disklarni kaftlar bilan kuch bilan siqing — ko‘krak taranglashsin.',
      'Siqishni bo‘shatmay, disklarni to‘g‘ri oldinga, qo‘llar to‘g‘rilanguncha itaring.',
      'Qisqa to‘xtab, nazorat bilan ko‘krakka qaytaring.',
    ],
    cues: ['Qanchalik qattiq siqsangiz, ko‘krak shunchalik ko‘p ishlaydi', 'Disklar to‘sh sathida qolsin, pastga tushmasin', 'Oldinda tirsaklarni keskin qulflamang'],
    breathing: BREATH_PRESS,
    mistakes: [
      { title: 'Disklarni bo‘sh ushlash', why: 'Siqish bo‘lmasa ko‘krak deyarli ishlamaydi.', fix: 'Butun set davomida disklarni kaftlar bilan qattiq siqib turing.' },
      { title: 'Disklarni pastga tushirish', why: 'Qo‘llar pastga tushsa, ko‘krak yuklamadan chiqadi.', fix: 'Disklar butun harakat davomida to‘sh sathida qolsin.' },
      M_SHRUG,
    ],
    benefits: [SVEND_BEN],
    safety: {
      risk: 1,
      why: 'Yengil disk, tik turib: xavf kichik; disklar kaftlardan sirg‘alib oyoqqa tushmasin.',
      joints: [],
      check: ['Yengil diskdan boshlang, kaftlar quruq bo‘lsin — disk sirg‘alib oyoqqa tushmasin.'],
      stop: [S.shoulder],
    },
  },

  'archer-push-ups': {
    setup: [
      'Keng otjimaniya holatiga turing: kaftlar yelkadan ancha keng, qo‘llar to‘g‘ri, barmoqlar biroz tashqariga.',
      'Qorin va dumbani qotiring — tana boshdan tovongacha to‘g‘ri chiziq.',
    ],
    steps: [
      'Tana og‘irligini bir qo‘lga o‘tkazib, shu qo‘l tomonga pastga tushing; ikkinchi qo‘l to‘g‘ri qoladi.',
      'Ko‘krak ishlayotgan kaft yoniga yaqinlashguncha tushing.',
      'Ishlayotgan qo‘l bilan itarib, boshlang‘ich holatga qayting.',
      'Har takrorda tomonni almashtiring.',
    ],
    cues: [
      'To‘g‘ri qo‘l faqat ozgina yordam beradi',
      'Tos polga parallel, yonga burilmasin',
      'Keng otjimaniyadan boshlab, har mashg‘ulotda biroz ko‘proq siljing',
    ],
    breathing: BREATH_PRESS,
    mistakes: [
      {
        title: 'Tosning burilishi',
        why: 'Bel va yelka qiyshiq yuklanadi, ishlayotgan qo‘l yengillashadi.',
        fix: 'Qorinni qotiring, tosni pol bilan parallel tuting.',
      },
      {
        title: 'To‘g‘ri qo‘lga ko‘p tayanish',
        why: 'Mashq oddiy keng otjimaniyaga aylanadi.',
        fix: 'Og‘irlikni ishlayotgan qo‘lga o‘tkazing, to‘g‘ri qo‘l faqat muvozanat uchun.',
      },
      M_SAG,
    ],
    benefits: [{ id: 'core', text: 'Bir qo‘lga ko‘proq yuk tushishi qorin va tana barqarorligini kuchaytiradi.' }],
    safety: {
      risk: 2,
      why: 'Tana og‘irligining katta qismi bitta yelka va bilakka tushadi: tayyorgarliksiz bajarilsa yelka zo‘riqadi.',
      joints: [
        WRIST_PUSH,
        {
          at: 'shoulder',
          how: 'Ishlayotgan yelkaga tana vaznining ko‘p qismi tushadi; tirsak yonga yoyilsa, yelka oldi qisiladi.',
          mod: 'Amplitudani qisqartiring yoki skameykaga tayanib (qiya holatda) bajaring.',
        },
      ],
      check: [PUSH_CHECK, 'Avval 15–20 ta oddiy otjimaniyani to‘g‘ri bajara olishingizga ishonch hosil qiling.'],
      stop: [S.shoulder, S.wrist],
    },
  },

  'clap-push-ups': {
    setup: [
      'Oddiy otjimaniya holatiga turing: kaftlar yelka ostida, tana to‘g‘ri chiziqda.',
      'Polda yumshoq gilamcha bo‘lsin, oldingizda bo‘sh joy qoldiring.',
    ],
    steps: [
      'Ko‘krakni polga yaqin tushiring.',
      'Portlovchi kuch bilan itaring — kaftlar poldan uzilsin.',
      'Havoda qarsak chalib, qo‘llarni tezda yelka ostiga qaytaring.',
      'Tirsaklarni biroz bukib yumshoq qo‘ning va keyingi takrorga o‘ting.',
    ],
    cues: [
      'Qo‘nishda tirsaklar yumshoq — zarbani mushaklar yutadi',
      'Tezlik pasaysa, setni to‘xtating',
      'Avval qarsaksiz, kaftlarni poldan uzib otjimaniya qilishni o‘rganing',
    ],
    breathing: 'Pastga tushganda nafas oling, portlovchi itarishda keskin chiqaring.',
    mistakes: [
      { title: 'To‘g‘ri qo‘lga qattiq qo‘nish', why: 'Zarba bilak va tirsak bo‘g‘imiga tushadi.', fix: 'Tirsaklarni biroz bukib, yumshoq qo‘ning.' },
      M_SAG,
      {
        title: 'Charchaganda davom etish',
        why: 'Qo‘llar o‘z vaqtida qaytmasa, yuz bilan polga urilish xavfi bor.',
        fix: '5–8 ta sifatli takrorda to‘xtang.',
      },
    ],
    benefits: [{ id: 'bone', text: 'Zarbali yuklama qo‘l suyaklarini mustahkamlaydi va itarish tezligini oshiradi.' }],
    safety: {
      risk: 2,
      why: 'Portlovchi harakat: qo‘llar o‘z vaqtida qaytmasa yuz bilan polga urilish mumkin, qo‘nishda bilak va tirsakka zarba tushadi.',
      joints: [
        {
          at: 'wrist',
          how: 'Qo‘nishda zarba to‘g‘ri bilakka tushadi.',
          mod: 'Tirsaklarni bukib qo‘ning; og‘risa skameykaga tayanib (qiya holatda) yoki tizzada bajaring.',
        },
        SHOULDER_PUSH,
      ],
      check: [PUSH_CHECK, 'Avval 20 ta toza otjimaniya bajara olishingizga ishonch hosil qiling; dam olgan holatda bajaring.'],
      stop: [S.wrist, S.shoulder],
    },
  },

  'close-grip-push-ups': {
    setup: [
      'Otjimaniya holatiga turing: kaftlar to‘g‘ri yelka ostida, barmoqlar oldinga.',
      'Qorin va dumbani qotiring — tana boshdan tovongacha to‘g‘ri chiziq.',
    ],
    steps: [
      'Tirsaklarni qovurg‘alarga yaqin, orqaga yo‘naltirib pastga tushing.',
      'Ko‘krak kaftlarga yaqinlashguncha tushing.',
      'Qo‘llar to‘g‘rilanguncha itarib qayting.',
    ],
    cues: ['Tirsaklar orqaga yuradi, yonga emas', 'Triseps ko‘proq ishlaydi', 'Sekin tushish trisepsni yanada ko‘proq yuklaydi'],
    breathing: BREATH_PRESS,
    mistakes: [
      {
        title: 'Tirsaklarni yonga yoyish',
        why: 'Ish trisepsdan yelkaga o‘tadi, yelka oldi zo‘riqadi.',
        fix: 'Tirsaklarni qovurg‘alarga tegib o‘tadigan qilib orqaga yo‘naltiring.',
      },
      {
        title: 'Kaftlarni juda yaqin qo‘yish',
        why: 'Kaftlar bir-biriga tegib tursa, bilak va tirsak noqulay buriladi.',
        fix: 'Kaftlarni yelka kengligida, to‘g‘ri yelka ostida qo‘ying.',
      },
      M_SAG,
    ],
    benefits: [PUSH_BEN],
    safety: {
      risk: 1,
      why: 'O‘z vazni bilan, xavf past; asosiy xato — tirsaklarni yoyish va kaftlarni juda yaqin qo‘yish.',
      joints: [
        WRIST_PUSH,
        {
          at: 'elbow',
          how: 'Tor holatda tirsak to‘liq bukiladi — triseps payi zo‘riqishi mumkin.',
          mod: 'Amplitudani biroz qisqartiring yoki skameykaga tayanib bajaring.',
        },
      ],
      check: [PUSH_CHECK],
      stop: [S.wrist, S.elbow],
    },
  },

  'decline-push-up': {
    setup: [
      'Oyoqlarni skameyka, stul yoki divan ustiga qo‘ying, kaftlar polda yelka ostida.',
      'Qorin va dumbani qotiring — tana boshdan tovongacha to‘g‘ri chiziq.',
    ],
    steps: [
      'Nazorat bilan ko‘krakni polga yaqin tushiring — tirsaklar tanaga 30–45° burchakda.',
      'Pastda bir lahza to‘xtang, tos osilib qolmasin.',
      'Qo‘llar to‘g‘rilanguncha itarib qayting.',
    ],
    cues: [
      'Tayanch qanchalik baland bo‘lsa, yuqori ko‘krak va yelka shunchalik ko‘p ishlaydi',
      'Nigoh polga, bosh tana bilan bir chiziqda',
      'Avval past tayanchdan boshlang',
    ],
    breathing: BREATH_PRESS,
    mistakes: [
      {
        title: 'Belning osilib qolishi',
        why: 'Oyoqlar balandda bo‘lgani uchun bel tezroq osiladi va zo‘riqadi.',
        fix: 'Dumbani qisib, qorinni qotiring.',
      },
      { title: 'Boshni oldinga cho‘zish', why: 'Bo‘yin zo‘riqadi, amplituda qisqaradi.', fix: 'Nigoh polga, bosh tana bilan bir chiziqda.' },
      { title: 'Juda baland tayanch', why: 'Yuk yelkaga o‘tib, yelka oldi zo‘riqadi.', fix: 'Tizza balandligidagi tayanchdan boshlang.' },
    ],
    benefits: [PUSH_BEN],
    safety: {
      risk: 1,
      why: 'O‘z vazni bilan, xavf past; oyoqlar balandda bo‘lgani uchun yelka va bilakka yuk oddiy otjimaniyadan ko‘proq.',
      joints: [WRIST_PUSH, SHOULDER_PUSH],
      check: ['Tayanch mustahkam va sirpanmaydigan bo‘lsin; kaftlar yelka ostida.'],
      stop: [S.wrist, S.shoulder],
    },
  },

  'deficit-push-ups': {
    setup: [
      'Ikki mustahkam tayanch qo‘ying: otjimaniya tutqichlari, bloklar yoki olti qirrali gantellar — yelka kengligida.',
      'Kaftlar tayanchlarda, yelka ostida; tana boshdan tovongacha to‘g‘ri chiziq.',
    ],
    steps: [
      'Ko‘krakni qo‘llar sathidan pastga, qulay cho‘zilishgacha tushiring.',
      'Pastda bir lahza nazorat qiling.',
      'Qo‘llar to‘g‘rilanguncha itarib qayting.',
    ],
    cues: [
      'Chuqurlikni og‘riqsiz oraliqda tanlang va asta oshiring',
      'Tirsaklar orqaga yo‘nalgan, yonga yoyilmagan',
      'Pastki cho‘zilishda tos osilib qolmasin',
    ],
    breathing: BREATH_PRESS,
    mistakes: [
      {
        title: 'Haddan tashqari chuqur tushish',
        why: 'Yelka oldi va ko‘krak payi og‘riq chegarasidan o‘tib cho‘ziladi.',
        fix: 'Ko‘krak qo‘l sathidan 5–10 sm pastda to‘xtasin, chuqurlikni asta oshiring.',
      },
      M_SAG,
      {
        title: 'Beqaror tayanch',
        why: 'Tayanch siljisa yoki dumalasa, bilak buriladi va yiqilish mumkin.',
        fix: 'Faqat mustahkam, sirpanmaydigan tayanchlardan foydalaning.',
      },
    ],
    benefits: [{ id: 'joints', text: 'To‘liq amplituda ko‘krak va yelka mushaklarini cho‘zilgan holatda kuchaytiradi.' }],
    safety: {
      risk: 2,
      why: 'Pastki nuqtada yelka va ko‘krak payi oddiy otjimaniyadan ancha ko‘p cho‘ziladi; tayanch siljisa yiqilish mumkin.',
      joints: [
        {
          at: 'shoulder',
          how: 'Ko‘krak qo‘l sathidan pastga tushganda yelka oldi va ko‘krak payi kuchli cho‘ziladi.',
          mod: 'Chuqurlikni kamaytiring yoki oddiy otjimaniyaga qayting.',
        },
      ],
      check: [
        'Tayanchlar mustahkam va sirpanmaydigan bo‘lsin: otjimaniya tutqichi yoki olti qirrali gantel.',
        'Avval 15–20 ta oddiy otjimaniyani to‘g‘ri bajaring.',
      ],
      stop: [S.pec, S.shoulder],
    },
  },
};
