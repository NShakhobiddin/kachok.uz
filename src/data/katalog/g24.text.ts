// Data: RepDB (repdb.co). Katalog 24-guruh matnlari: kardio (docs/mashqlar-katalogi-tz.md, 3.2 va 8-bo‘limlar).
import type { BenefitId, Mistake } from '../../types';
import { S } from '../safetyText';
import type { JointRisk } from '../safety';
import { BREATH_STEADY, M_SAG, S_CARDIO, WRIST_PUSH } from './common';
import type { CatText } from './types';

type Benefit = { id: BenefitId; text: string };

const CARDIO_WARM = 'Avval 3–5 daqiqa sekin sur’atda isining.';
const CARDIO_FLOOR = 'Sirpanmaydigan pol, krossovka bog‘langan.';
const KEY_CLIP = 'Xavfsizlik kalitini kiyimingizga qisib qo‘ying — yiqilsangiz lenta to‘xtaydi.';
const BIKE_SEAT = 'O‘rindiqni moslang: pedal pastda bo‘lganda tizza biroz bukik qoladi.';
const BREATH_RUN = 'Bir maromda nafas oling, masalan 2–3 qadamda nafas olish va 2–3 qadamda chiqarish.';
const HEART_BEN: Benefit = { id: 'heart', text: 'Yurak-qon tomir tizimini mustahkamlaydi, chidamlilikni oshiradi.' };
const RUN_BONE: Benefit = { id: 'bone', text: 'Yugurish zarbasi son va boldir suyaklarini mustahkamlaydi.' };

const KNEE_RUN: JointRisk = {
  at: 'knee',
  how: 'Hajm tez oshirilsa yoki oyoq tananing oldiga qo‘yilsa, tizza oldi va boldir zo‘riqadi.',
  mod: 'Qadamni qisqartiring, masofani asta oshiring; og‘riq bo‘lsa — velotrenajyor, ellips yoki yurish.',
};
const KNEE_BIKE: JointRisk = {
  at: 'knee',
  how: 'O‘rindiq past yoki baland bo‘lsa yoki og‘ir uzatmada sekin aylantirilsa, tizza oldi zo‘riqadi.',
  mod: 'O‘rindiqni to‘g‘ri moslang, yengilroq qarshilikda tezroq aylantiring.',
};
const ROPE_SHOULDER: JointRisk = {
  at: 'shoulder',
  how: 'Qo‘llar tez va ko‘p marta ko‘tarilib-tushadi; yelka og‘rig‘i bo‘lsa takroriy yuklama uni kuchaytiradi.',
  mod: 'Qo‘llarni yelka sathidan baland ko‘tarmang, qisqaroq interval; og‘risa — velotrenajyor yoki eshkak.',
};
const M_OVERSTRIDE: Mistake = {
  title: 'Uzun qadam bilan oldinga cho‘zilish',
  why: 'Oyoq to‘g‘ri tizza bilan tananing oldiga tushadi — har qadam tormoz bo‘lib, tizza va boldirni zo‘riqtiradi.',
  fix: 'Qadamni qisqartiring, qadam sonini oshiring; oyoq tos ostiga tushsin.',
};
const M_RAILS: Mistake = {
  title: 'Tutqichlarga osilish',
  why: 'Oyoqdan yuk olinadi — ishning katta qismi yo‘qoladi, ekrandagi kaloriya noto‘g‘ri bo‘ladi.',
  fix: 'Tik turing, tutqichga faqat muvozanat uchun tegining.',
};

export const TEXT: Record<string, CatText> = {
  burpees: {
    setup: ['Tik turing, oyoqlar yelka kengligida; ostida sirpanmaydigan gilam.'],
    steps: [
      'O‘tirib, kaftlarni oyoqlar oldiga polga qo‘ying.',
      'Oyoqlarni orqaga sakratib (yoki qadam bilan) planka holatiga o‘ting va bitta otjimaniya qiling.',
      'Oyoqlarni qo‘llar yoniga sakratib qaytaring.',
      'Tik turib, qo‘llarni tepaga cho‘zgan holda yuqoriga sakrang.',
      'Yumshoq qo‘nib, darhol keyingi takrorni boshlang.',
    ],
    cues: ['Plankada bel osilmaydi', 'Qo‘nish yumshoq — tizzalar bukik', 'Og‘ir bo‘lsa — sakrash o‘rniga qadam'],
    breathing: 'Pastga tushganda nafas oling, sakrash va turishda chiqaring — bir maromda.',
    mistakes: [
      M_SAG,
      { title: 'Qattiq qo‘nish', why: 'Har takrorda tizza va bel zarba oladi.', fix: 'Oyoq panjasidan qo‘nib, tos va tizzani bukib yumshating.' },
      { title: 'Dumaloq bel bilan pastga', why: 'Tez sur’atda bel disklari zo‘riqadi.', fix: 'O‘tirib tushing — ko‘krak oldinga, bel tekis.' },
    ],
    benefits: [HEART_BEN, { id: 'fatLoss', text: 'Qisqa vaqtda ko‘p energiya sarflanadi — ovqatlanish nazorati bilan yog‘ yo‘qotishga yordam beradi.' }],
    safety: {
      risk: 2,
      why: 'Tez sur’atda o‘tirish, planka va sakrash almashadi: charchaganda bel osiladi, qo‘nish qattiqlashadi — bilak, tizza va bel zo‘riqadi.',
      joints: [
        WRIST_PUSH,
        {
          at: 'knee',
          how: 'Sakrab qo‘nishda tizzalar ichkariga qulasa yoki tik oyoqda qo‘nilsa, tizzaga zarba tushadi.',
          mod: 'Sakrashsiz bajaring: oyoqlarni qadam bilan orqaga-oldinga qo‘ying, oxirida faqat oyoq uchiga ko‘tariling.',
        },
      ],
      check: [CARDIO_WARM, 'Sifat tushsa sakrash va otjimaniyani olib tashlab, qadam bilan davom eting.'],
      failure: 'form',
      stop: [S_CARDIO, S.wrist, S.knee],
    },
  },
  'heel-flicks': {
    setup: ['Tik turing, oyoqlar tos ostida, qo‘llar yugurishdagidek bukilgan.'],
    steps: [
      'Joyida yengil yugurishni boshlang.',
      'Bir tovonni shu tomondagi dumbaga qarab yuqoriga oting — tizza oldinga chiqmaydi.',
      'Oyoqlarni tez almashtirib, bir maromda davom eting.',
      'Oyoq panjalarida yengil turing, gavda tik.',
    ],
    cues: ['Tizzalar pastga qaragan', 'Tovonni dumbaga majburan urmang — tez va bo‘sh', 'Avval sekin, ritm tekislangach tezlashing'],
    breathing: BREATH_STEADY,
    mistakes: [
      { title: 'Tizzani oldinga ko‘tarish', why: 'Mashq tizzani baland ko‘tarib yugurishga aylanadi, son orqasi kam ishlaydi.', fix: 'Tizzalar pastga qaragan, faqat tovon yuqoriga.' },
      { title: 'Oldinga engashish', why: 'Ritm buziladi, bel zo‘riqadi.', fix: 'Gavdani tik tuting, nigoh oldinga.' },
    ],
    benefits: [{ id: 'joints', text: 'Son orqasi va tizzani yugurish yoki oyoq mashg‘ulotiga tayyorlaydi — yaxshi isinish.' }, HEART_BEN],
    safety: {
      risk: 1,
      why: 'Xavf past: yengil, joyida bajariladigan isinish mashqi.',
      joints: [],
      check: [CARDIO_FLOOR],
      stop: [S.ham, S_CARDIO],
    },
  },
  'high-knees': {
    setup: ['Tik turing, oyoqlar tos kengligida, qo‘llar bukilgan.'],
    steps: [
      'Bir tizzani tos sathigacha keskin ko‘taring, qarama-qarshi qo‘lni oldinga silkiting.',
      'Oyoqni tez tushirib, ikkinchi tizzani ko‘taring.',
      'Oyoq panjalarida yengil, tez sur’atda almashtiring.',
      'Belgilangan vaqt davomida davom eting.',
    ],
    cues: ['Tizza kamida tos sathiga', 'Gavda tik — orqaga yotmaydi', 'Oyoq panjasida, tovon polga urilmaydi'],
    breathing: BREATH_STEADY,
    mistakes: [
      { title: 'Orqaga yotish', why: 'Tizza qorin hisobiga emas, belni egish hisobiga ko‘tariladi.', fix: 'Gavdani tik yoki biroz oldinga tuting, qorinni qoting.' },
      { title: 'Tizza past', why: 'Mashq oddiy joyida yugurishga aylanadi.', fix: 'Sur’at pasaysa ham tizzani tos sathiga ko‘taring.' },
    ],
    benefits: [HEART_BEN, { id: 'core', text: 'Tizzani ko‘tarishda qorin va tos mushaklari faol — yugurish texnikasini yaxshilaydi.' }],
    safety: {
      risk: 1,
      why: 'Xavf past: tez, lekin past zarbali joyida yugurish.',
      joints: [],
      check: [CARDIO_FLOOR],
      stop: [S_CARDIO],
    },
  },
  'jumping-jacks': {
    setup: ['Tik turing, oyoqlar birga, qo‘llar yonda.'],
    steps: [
      'Sakrab oyoqlarni kengroq oching va bir vaqtda qo‘llarni yon tomondan tepaga ko‘taring.',
      'Qo‘llar tepada deyarli tegishsin.',
      'Sakrab oyoqlarni birlashtiring, qo‘llarni yonga tushiring.',
      'To‘xtamasdan bir maromda davom eting.',
    ],
    cues: ['Oyoq panjasida yumshoq qo‘nish', 'Qorin qotgan', 'Tezlik oshsa — yurak ko‘proq ishlaydi'],
    breathing: 'Oyoqlar ochilganda nafas oling, yopilganda chiqaring.',
    mistakes: [
      { title: 'Tovonda qo‘nish', why: 'Har sakrash tizza va umurtqaga zarba beradi.', fix: 'Oyoq panjasida, tizzalarni biroz bukib qo‘ning.' },
      { title: 'Qo‘llarni yarim ko‘tarish', why: 'Yelka va yurak kam ishlaydi.', fix: 'Qo‘llarni to‘liq tepaga olib chiqing.' },
    ],
    benefits: [HEART_BEN, { id: 'bone', text: 'Yengil sakrash zarbasi oyoq suyaklarini mustahkamlaydi.' }],
    safety: {
      risk: 1,
      why: 'Xavf past; yagona yuklama — doimiy yengil sakrash zarbasi.',
      joints: [
        {
          at: 'knee',
          how: 'Doimiy sakrash tizzaga ko‘p marta yengil zarba beradi; tovonda qo‘nilsa kuchayadi.',
          mod: 'Sakrashsiz bajaring: oyoqni navbat bilan yonga qadam qo‘yib, qo‘llarni ko‘taring.',
        },
      ],
      check: [CARDIO_FLOOR],
      stop: [S_CARDIO, S.knee],
    },
  },
  running: {
    setup: ['Qulay yugurish poyabzali; birinchi daqiqalarda sekin yugurib isining.'],
    steps: [
      'Yengil yugurishdan boshlab, birinchi daqiqalarda sur’atni asta oshiring.',
      'Oyoqni oldinga uzoq cho‘zmay, tos ostiga qo‘ying; polga tegish qisqa va ovozsiz.',
      'Tik yuguring, biroz oldinga og‘ish to‘piqdan — beldan bukilmang.',
      'Tirsaklar taxminan 90°, qo‘llar oldinga-orqaga silkinadi; yelka, jag‘ va qo‘llar bo‘sh.',
      'Oxirida bir necha daqiqa sekin yugurib, so‘ng yurib tugating.',
    ],
    cues: ['Ko‘p yugurish — gaplasha oladigan sur’atda', 'Qadam qisqa va tez', 'Haftalik masofani asta oshiring'],
    breathing: BREATH_RUN,
    mistakes: [
      M_OVERSTRIDE,
      { title: 'Hajmni tez oshirish', why: 'Pay va suyaklar moslashishga ulgurmaydi — yugurish jarohatlarining asosiy sababi.', fix: 'Haftalik masofani asta-sekin oshiring, og‘riq paydo bo‘lsa kamaytiring.' },
      { title: 'Har safar o‘rtacha qattiq sur’at', why: 'Tiklanish yetmaydi, natija to‘xtab qoladi.', fix: 'Ko‘p mashg‘ulot yengil (gaplasha oladigan), oz qismi tez bo‘lsin.' },
    ],
    benefits: [HEART_BEN, RUN_BONE],
    safety: {
      risk: 1,
      why: 'Bir martalik xavf past; jarohatlar asosan hajmni tez oshirishdan — haddan ortiq yuklamadan kelib chiqadi.',
      joints: [KNEE_RUN],
      check: ['Yangi boshlovchi: yugurish va yurishni almashtiring (masalan 1 daqiqa yugurish, 2 daqiqa yurish).', 'Poyabzal qulay, yo‘l tekis va yorug‘.'],
      stop: [S_CARDIO, S.knee, S.achilles],
    },
  },
  walking: {
    setup: ['Tik turing, og‘irlik oyoq kaftining o‘rtasida, yelkalar bo‘sh.'],
    steps: [
      'Qadam tashlab tovonga tushing, oyoq kafti bo‘ylab dumalab, barmoqlar bilan itarilib chiqing.',
      'Har doim bir oyoq yerda bo‘lsin.',
      'Qo‘llar tirsakda biroz bukik, qarama-qarshi oyoq bilan birga erkin silkinadi.',
      'Nigoh oldinga, nafas bir maromda.',
      'Gaplasha oladigan, lekin tez sur’atni belgilangan vaqt saqlang.',
    ],
    cues: ['Sayr va tez yurish — har xil yuklama: sur’atni oldindan tanlang', 'Qadamni orqadagi itarish bilan uzaytiring, oldinga cho‘zilmang', 'Har kuni yurish mumkin — tiklanish talab qilmaydi'],
    breathing: BREATH_STEADY,
    mistakes: [
      { title: 'Oldinga uzoq qadam', why: 'To‘g‘ri oyoqqa tushasiz — har qadam tormozlanadi, tizza zarba oladi.', fix: 'Oyoqni tos ostiga yaqin qo‘yib, orqaga kuchliroq itariling.' },
      { title: 'Oyoqqa qarab yurish', why: 'Bo‘yin va yelka bukiladi, gavda egiladi.', fix: 'Nigohni 5–10 m oldinga qarating.' },
    ],
    benefits: [
      { id: 'longevity', text: 'Kunlik qadamlar ko‘paysa yurak kasalliklari va erta o‘lim xavfi kamayadi.' },
      { id: 'mood', text: 'Kayfiyatni yaxshilaydi, stressni kamaytiradi — ayniqsa ochiq havoda.' },
    ],
    safety: {
      risk: 1,
      why: 'Eng kam zarbali kardio — deyarli har kim, har kuni bajarishi mumkin.',
      joints: [],
      check: ['Qulay poyabzal; qorong‘ida yorug‘ yo‘ldan yuring.'],
      stop: [S_CARDIO],
    },
  },
  'air-bike': {
    setup: [BIKE_SEAT, 'Harakatlanuvchi tutqichlarni ushlab, oyoqlarni pedalga qo‘ying.'],
    steps: [
      'Qorinni qotirib, pedallarni aylantira boshlang.',
      'Bir vaqtda tutqichlarni itarib-tortib, qo‘l va oyoqni birga ishlating.',
      'Belgilangan vaqt davomida kuchni bir xil saqlang yoki intervalda to‘liq kuch bilan ishlang.',
      'Oxirida sekin pedallab tiklaning.',
    ],
    cues: ['Gavda tik — tutqichlar ustiga yiqilmang', 'Tutqichni orqa mushaklari bilan torting', 'Qanchalik tez aylantirsangiz, shunchalik og‘ir — qarshilik havodan'],
    breathing: 'Bir maromda chuqur nafas oling; intervalda nafasni ushlab turmang.',
    mistakes: [
      { title: 'Tutqichlar ustiga yiqilish', why: 'Bel bukiladi, nafas qisiladi.', fix: 'O‘rindiqda tik o‘tiring, ko‘krak ochiq.' },
      { title: 'Faqat oyoq bilan ishlash', why: 'Qo‘l va orqa kam ishlaydi — umumiy yuklama past.', fix: 'Tutqichlarni faol itarib-torting.' },
    ],
    benefits: [HEART_BEN, { id: 'joints', text: 'Zarbasiz, butun tana ishlaydi — bo‘g‘imlarga yengil, juda samarali kardio.' }],
    safety: {
      risk: 1,
      why: 'Zarbasiz trenajyor; xavf — to‘liq kuchli intervalda haddan ortiq charchash va bosh aylanishi.',
      joints: [],
      check: [CARDIO_WARM],
      stop: [S_CARDIO],
    },
  },
  'battle-rope-double-slam': {
    setup: [
      'Arqon uchlarini har qo‘lda ushlab, tayanchga qarab turing — arqon biroz bo‘sh osilsin.',
      'Oyoqlar tosdan biroz keng, chorak o‘tirish, ko‘krak tik.',
    ],
    steps: [
      'Ikkala qo‘lni birga yelka-bosh sathigacha ko‘tarib, tosni yozing.',
      'Tosdan bukilib, ikkala uchni bir vaqtda polga keskin uring.',
      'Arqon qaytishi bilan darhol keyingi zarbaga o‘ting — qo‘llar birga harakatlanadi.',
      'Belgilangan vaqt davomida davom eting.',
    ],
    cues: ['Qo‘llar birga — navbatma-navbat bo‘lsa, bu boshqa mashq', 'Zarbani tos va keng orqa mushagi beradi', 'Masofa to‘g‘ri: to‘lqin arqon oxirigacha yetsin'],
    breathing: 'Ko‘targanda nafas oling, urayotganda keskin chiqaring.',
    mistakes: [
      { title: 'Faqat qo‘l bilan urish', why: 'Yelka tez charchaydi, yuklama yurakka yetmaydi.', fix: 'Har zarbada tosdan bukilib, butun tana bilan uring.' },
      { title: 'Dumaloq bel', why: 'Keskin bukilishda bel zo‘riqadi.', fix: 'Ko‘krak oldinga, qorin qotgan; bukilish tosdan.' },
    ],
    benefits: [HEART_BEN, { id: 'core', text: 'Keskin zarbalarda qorin va tos mushaklari tanani barqaror ushlaydi.' }],
    safety: {
      risk: 1,
      why: 'Zarbasiz, lekin yelka va belga keskin takroriy yuklama; charchaganda bel dumaloqlanadi.',
      joints: [
        ROPE_SHOULDER,
        {
          at: 'lowerBack',
          how: 'Tosdan emas, beldan bukilib urilsa, bel disklari takroriy egiladi.',
          mod: 'Chorak o‘tirishda qoling, bukilishni kichik qiling; og‘riq bo‘lsa — navbatma-navbat to‘lqin.',
        },
      ],
      check: ['Arqon tayanchga mahkam bog‘langan, atrofda 2 m bo‘sh joy.'],
      stop: [S_CARDIO, S.shoulder, S.back],
    },
  },
  'battle-ropes': {
    setup: [
      'Arqon tayanchga mahkam bog‘langan; uchlarini har qo‘lda ushlab, arqon biroz bo‘sh qolguncha orqaga yuring.',
      'Oyoqlar yelka kengligida, chorak o‘tirish.',
    ],
    steps: [
      'Bir qo‘lni tez ko‘tarib, ikkinchisini tushiring — arqon bo‘ylab to‘lqin yuboring.',
      'Qo‘llarni tez navbatma-navbat almashtirib, to‘lqinlarni bir xil saqlang.',
      'Butun interval davomida chorak o‘tirishda qoling.',
      'Belgilangan vaqt davomida davom eting.',
    ],
    cues: ['Chorak o‘tirish butun interval', 'To‘lqinlar tez va bir xil', 'Kuch oyoq va tosdan — faqat qo‘ldan emas'],
    breathing: BREATH_STEADY,
    mistakes: [
      { title: 'Tik turib qolish', why: 'Yuk bel va yelkaga tushadi, oyoq ishlamaydi.', fix: 'Tizzalarni bukib, chorak o‘tirishni saqlang.' },
      { title: 'Kichik, sust to‘lqinlar', why: 'Yuklama past — yurak urishi ko‘tarilmaydi.', fix: 'Qisqaroq interval, lekin to‘liq kuch bilan.' },
    ],
    benefits: [HEART_BEN, { id: 'grip', text: 'Qo‘l, bilak va yelka chidamliligini oshiradi.' }],
    safety: {
      risk: 1,
      why: 'Zarbasiz; asosiy yuklama — yelkaga tez takroriy harakat.',
      joints: [ROPE_SHOULDER],
      check: ['Arqon tayanchga mahkam bog‘langan, atrofda bo‘sh joy.'],
      stop: [S_CARDIO, S.shoulder],
    },
  },
  cycling: {
    setup: ['O‘rindiq balandligi: pedal pastda bo‘lganda tizza biroz bukik qoladi.', 'Dubulg‘a kiying; tormoz va shinalarni tekshiring.'],
    steps: [
      'O‘rindiqqa o‘tirib, rulni tirsaklar biroz bukik holda ushlang; yelkalar bo‘sh.',
      'Oyoq panjasining old qismini pedal o‘qi ustiga qo‘ying.',
      'Pedalni pastga-oldinga itaring va tekis aylana bo‘ylab yuqoriga o‘tkazing.',
      'O‘rindiqda sakramasdan aylantira oladigan uzatmani tanlab, bir xil sur’atni saqlang.',
      'Oxirgi daqiqalarda sur’atni pasaytirib tiklaning.',
    ],
    cues: ['Tizzalar oyoq yo‘nalishida', 'Yengil uzatma, tez aylantirish — tizzaga yaxshiroq', 'Gavda bo‘sh, bel to‘g‘ri — chayqalmaydi'],
    breathing: BREATH_STEADY,
    mistakes: [
      { title: 'O‘rindiq past', why: 'Tizza haddan ko‘p bukiladi — tizza oldi zo‘riqadi.', fix: 'Pastda tizza biroz bukik qoladigan balandlikka ko‘taring.' },
      { title: 'Og‘ir uzatmada sekin aylantirish', why: 'Tizzaga bosim oshadi, oyoq tez charchaydi.', fix: 'Yengilroq uzatma, tezroq aylantirish.' },
    ],
    benefits: [HEART_BEN, { id: 'joints', text: 'Zarbasiz — tizza va to‘piqqa yengil, uzoq kardio uchun qulay.' }],
    safety: {
      risk: 2,
      why: 'Bo‘g‘imlarga yengil; asosiy xavf — yo‘lda yiqilish va transport bilan to‘qnashuv.',
      joints: [KNEE_BIKE],
      check: ['Dubulg‘a, ishlaydigan tormoz va chiroq; yo‘l qoidalariga rioya qiling.', 'Avval 5 daqiqa sekin sur’atda isining.'],
      stop: [S_CARDIO, S.knee],
    },
  },
  'elliptical-trainer': {
    setup: ['Plastinkalarga bitta-bitta chiqing, muvozanat topguncha qo‘zg‘almas tutqichni ushlang.', 'So‘ng harakatlanuvchi tutqichlarni ushlang.'],
    steps: [
      'Pedallarni oldinga aylantira boshlang — butun oyoq kafti plastinkada, tovon ko‘tarilmaydi.',
      'Bir oyoq oldinga ketganda qarama-qarshi tutqichni itaring, ikkinchisini torting.',
      'Tik turing: tos pedallar ustida, qorin qotgan, tutqichlarga osilmang.',
      'Qarshilik va qiyalikni silliq qadam saqlay oladigan darajada qo‘yib, davom eting.',
    ],
    cues: ['Tutqichlarni faol itaring-torting — qo‘l ishlasin', 'Tovonlar plastinkada', 'Ba’zan orqaga aylantiring — dumba va son orqasi ko‘proq ishlaydi'],
    breathing: BREATH_STEADY,
    mistakes: [
      { title: 'Oyoq uchida turish', why: 'Boldir tez charchaydi, dumba ishdan chiqadi.', fix: 'Butun oyoq kaftini plastinkada saqlang.' },
      M_RAILS,
    ],
    benefits: [HEART_BEN, { id: 'joints', text: 'Zarbasiz — yugurishga o‘xshash yuklama, lekin tizza va to‘piqqa yengil.' }],
    safety: {
      risk: 1,
      why: 'Zarbasiz trenajyor; xavf — chiqish va tushishda muvozanat yo‘qotish.',
      joints: [],
      check: ['Plastinkalar to‘liq to‘xtagandan keyin tushing.'],
      stop: [S_CARDIO],
    },
  },
  'jump-rope': {
    setup: ['Arg‘amchi uzunligi: o‘rtasini bosib turganda dastalar qo‘ltiq sathiga yetadi.', 'Dastalarni ushlang, arg‘amchi orqangizda.'],
    steps: [
      'Arg‘amchini bilaklar bilan orqadan bosh ustidan oldinga aylantiring.',
      'Arg‘amchi o‘tadigan darajada past sakrang.',
      'Oyoq panjasida yumshoq qo‘nib, tizzalarni biroz bukik tuting.',
      'Belgilangan vaqt bir maromda davom eting.',
    ],
    cues: ['Bilak aylantiradi, yelka emas', 'Past sakrash — 2–3 sm', 'Tirsaklar tanaga yaqin'],
    breathing: BREATH_STEADY,
    mistakes: [
      { title: 'Baland sakrash', why: 'Tez charchaysiz, qo‘nish zarbasi oshadi.', fix: 'Arg‘amchi o‘tadigan darajada past sakrang.' },
      { title: 'Qo‘l bilan katta aylantirish', why: 'Yelka charchaydi, ritm buziladi.', fix: 'Tirsaklarni tanaga yaqin tuting, aylantirish bilakdan.' },
    ],
    benefits: [HEART_BEN, { id: 'bone', text: 'Yengil takroriy zarba oyoq suyaklarini mustahkamlaydi, epchillikni oshiradi.' }],
    safety: {
      risk: 1,
      why: 'Xavf past; ko‘p sakrash Axill payi va boldirni yuklaydi — hajmni asta oshiring.',
      joints: [],
      check: ['Tekis, biroz yumshoq pol; shift arg‘amchiga tegmaydi.'],
      stop: [S.achilles, S_CARDIO],
    },
  },
  'rowing-machine': {
    setup: ['O‘tirib, oyoqlarni plastinkaga bog‘lang; tutqichni ustdan ushlang.', 'Old holat: boldirlar tik, gavda biroz oldinda, qo‘llar to‘g‘ri.'],
    steps: [
      'Avval oyoqlar bilan itarib, o‘rindiqni orqaga suring — tizzalar deyarli to‘g‘ri.',
      'So‘ng gavdani biroz orqaga og‘diring.',
      'Oxirida tutqichni pastki qovurg‘alarga torting, tirsaklar tanadan o‘tadi.',
      'Qaytishda tartib teskari: qo‘llar oldinga, gavda oldinga, keyin tizzalar bukiladi.',
      'Qaytishni tortishdan taxminan ikki barobar sekinroq bajaring.',
    ],
    cues: ['Tortish: oyoq, gavda, qo‘l; qaytish: qo‘l, gavda, oyoq', 'Bel tekis, qorin qotgan', 'Tutqich tekis, to‘g‘ri chiziqda'],
    breathing: 'Tortishda nafas chiqaring, qaytishda nafas oling.',
    mistakes: [
      { title: 'Qo‘l bilan erta tortish', why: 'Eng kuchli qism — oyoq itarishi yo‘qoladi, qo‘l tez charchaydi.', fix: 'Avval oyoq to‘liq itarsin, keyin gavda, oxirida qo‘l.' },
      { title: 'Old holatda dumaloq bel', why: 'Har eshkakda bel disklari bukilgan holda yuklanadi.', fix: 'Ko‘krak ochiq, tosdan oldinga eging.' },
      { title: 'Shoshib qaytish', why: 'Ritm buziladi, tiklanish bo‘lmaydi.', fix: 'Qaytishni tortishdan ikki barobar sekin bajaring.' },
    ],
    benefits: [HEART_BEN, { id: 'posture', text: 'Orqa mushaklari ishlaydi — kardio bilan birga qaddni ham qo‘llab-quvvatlaydi.' }],
    safety: {
      risk: 1,
      why: 'Zarbasiz, lekin har eshkakda bel yuklanadi — dumaloq bel bilan ko‘p eshkak eshish bel og‘rig‘iga olib keladi.',
      joints: [
        {
          at: 'lowerBack',
          how: 'Old holatda bel dumaloqlansa, har eshkakda bel disklari bukilgan holda yuklanadi.',
          mod: 'Qisqaroq amplituda, past qarshilik; og‘riq bo‘lsa — velotrenajyor.',
        },
      ],
      check: ['Oyoq tasmalari mahkam; qarshilik (havo to‘sig‘i) o‘rtacha.'],
      stop: [S_CARDIO, S.back],
    },
  },
  'ski-erg': {
    setup: ['Trenajyorga qarab turing, oyoqlar tos kengligida, tutqichlar tepada.'],
    steps: [
      'Qorinni qotirib, keng orqa mushagi bilan tutqichlarni pastga torting, tosdan biroz bukiling.',
      'Qo‘llar son yonida, tizzalar biroz bukik holda tugating.',
      'Tros qaytishi bilan qo‘llarni tepaga olib, tik turing.',
      'Tovonlarni polda ushlab, bir maromda takrorlang.',
    ],
    cues: ['Tortish orqa mushagidan — faqat qo‘ldan emas', 'Bukilish kichik — chuqur o‘tirmaysiz', 'Tutqichlar nazorat bilan qaytadi, tros tarang'],
    breathing: 'Pastga tortishda nafas chiqaring, tepaga qaytishda nafas oling.',
    mistakes: [
      { title: 'Faqat qo‘l bilan tortish', why: 'Qo‘l tez charchaydi, yuklama past.', fix: 'Harakatni orqa mushagi va kichik tos bukilishi bilan boshlang.' },
      { title: 'Chuqur o‘tirib tushish', why: 'Harakat cho‘kkalashga aylanadi, bel bukiladi.', fix: 'Tosdan qisqa bukiling, tizzalar biroz bukik.' },
    ],
    benefits: [HEART_BEN, { id: 'core', text: 'Yuqori tana va qorin bilan ishlaydi — tana barqarorligini oshiradi.' }],
    safety: {
      risk: 1,
      why: 'Zarbasiz; takroriy bukilishda bel va yelka yuklanadi.',
      joints: [
        {
          at: 'lowerBack',
          how: 'Har tortishda beldan bukilsa, bel disklari takroriy yuklanadi.',
          mod: 'Bukilishni kichik qiling, qorinni qoting; og‘riq bo‘lsa — velotrenajyor.',
        },
        {
          at: 'shoulder',
          how: 'Tutqichlar tepadan keskin tushadi; yelka og‘rig‘ida tepadagi holat noqulay.',
          mod: 'Tutqichlarni bosh sathidan boshlang, amplitudani qisqartiring.',
        },
      ],
      check: [CARDIO_WARM],
      stop: [S_CARDIO, S.back, S.shoulder],
    },
  },
  'stair-climber': {
    setup: ['Mashina eng sekin tezlikda; pastki pog‘onaga chiqib, tutqichlarni yengil ushlang.'],
    steps: [
      'Har pog‘onaga butun oyoq kaftini qo‘yib, bitta-bitta chiqing.',
      'Tik turing: ko‘krak ochiq, tos yelka ostida — pultga engashmang.',
      'Old oyoq tovoni bilan pog‘onani bosing — shu oyoq dumbasi ishlaydi.',
      'Qaddni saqlay oladigan tezlikda belgilangan vaqt chiqing.',
    ],
    cues: ['Tutqichlarga suyanmang — faqat muvozanat uchun', 'Butun kaft pog‘onada', 'Avval bitta-bitta pog‘ona — keyin tezlik'],
    breathing: BREATH_STEADY,
    mistakes: [M_RAILS, { title: 'Oyoq uchida chiqish', why: 'Yuk boldirga o‘tib, ular tez charchaydi.', fix: 'Butun kaftni, tovon bilan birga, pog‘onaga qo‘ying.' }],
    benefits: [HEART_BEN, { id: 'joints', text: 'Qo‘nish zarbasi yo‘q — dumba va son yuklanadi, bo‘g‘imlarga yengil.' }],
    safety: {
      risk: 1,
      why: 'Zarbasiz; xavf — charchaganda pog‘onada qoqilish.',
      joints: [
        {
          at: 'knee',
          how: 'Pog‘onaga chiqishda tizza bukilib yuklanadi; tizza ichkariga qulasa zo‘riqadi.',
          mod: 'Sekinroq tezlik, tizza oyoq uchi yo‘nalishida; og‘riq bo‘lsa — qiya yo‘lakchada yurish.',
        },
      ],
      check: ['Boshlashdan oldin to‘xtatish tugmasini toping.'],
      stop: [S_CARDIO, S.knee],
    },
  },
  'stationary-bike': {
    setup: [BIKE_SEAT, 'Oyoq panjasining old qismini pedalga qo‘ying, rulni bo‘sh ushlang.'],
    steps: [
      'Tik o‘tiring, bel to‘g‘ri, yelkalar pastda.',
      'Bir pedalni pastga-oldinga itaring, ikkinchisi ko‘tariladi — kuch oyoqdan, ruldan tortmang.',
      'Tekis aylana bo‘ylab bir xil sur’atda pedallang.',
      'Qarshilikni maqsadli zo‘riqishga moslab, belgilangan vaqt davom eting.',
    ],
    cues: ['O‘rindiq to‘g‘ri — tos chayqalmaydi', 'Yuqori tana bo‘sh', 'Qarshilikni oshiring — bo‘sh pedalni tez aylantirish oyoqqa kam beradi'],
    breathing: BREATH_STEADY,
    mistakes: [
      { title: 'O‘rindiq juda past', why: 'Tizza haddan ko‘p bukiladi — tizza oldi zo‘riqadi.', fix: 'Pastda tizza biroz bukik qoladigan balandlikka ko‘taring.' },
      { title: 'O‘rindiq juda baland', why: 'Har aylanishda tos yonga chayqaladi, bel zo‘riqadi.', fix: 'O‘rindiqni tos chayqalmaydigan darajaga tushiring.' },
    ],
    benefits: [HEART_BEN, { id: 'joints', text: 'Zarbasiz — tizza va bel og‘rig‘ida ham ko‘pincha qulay kardio.' }],
    safety: {
      risk: 1,
      why: 'Eng xavfsiz kardiolardan: zarbasiz va muvozanat talab qilmaydi.',
      joints: [KNEE_BIKE],
      check: [CARDIO_WARM],
      stop: [S_CARDIO, S.knee],
    },
  },
  'incline-treadmill-walk': {
    setup: ['Lentani sekin yurish tezligida yoqib, unga chiqing; so‘ng qiyalikni maqsadga ko‘taring.'],
    steps: [
      'Uzun, aniq qadam bilan yuring: tovondan barmoqqa dumalab, lentani orqaga itaring.',
      'Tik turing, qiyalikka to‘piqdan og‘ing — beldan bukilmang.',
      'Har doim bir oyoq lentada — yugurishga o‘tmang.',
      'Qo‘llar erkin silkinadi yoki tutqichga faqat muvozanat uchun tegadi.',
      'Oxirida qiyalikni tushirib, bir necha daqiqa tekis yuring.',
    ],
    cues: ['Avval qiyalikni, keyin tezlikni oshiring', 'Tutqichga osilmang', 'Yugurish kerak bo‘lsa — tezlik yoki qiyalikni pasaytiring'],
    breathing: BREATH_STEADY,
    mistakes: [M_RAILS, { title: 'Oldinga bukilish', why: 'Bel va bo‘yin zo‘riqadi, dumba kam ishlaydi.', fix: 'Tik turing, og‘ish to‘piqdan.' }],
    benefits: [HEART_BEN, { id: 'joints', text: 'Zarbasiz, lekin dumba va son orqasini kuchli yuklaydi — tizzaga yengil.' }],
    safety: {
      risk: 1,
      why: 'Zarbasiz; xavf — lentadan yiqilish va baland qiyalikda Axill payi va boldirning zo‘riqishi.',
      joints: [],
      check: [KEY_CLIP, 'Qiyalikni asta oshiring — boldir va Axill payi moslashsin.'],
      stop: [S_CARDIO, S.achilles],
    },
  },
  'treadmill-running': {
    setup: ['Oyoqlarni yon tokchalarga qo‘yib, lentani yurish tezligida yoqing va harakatlanayotgan lentaga chiqing.'],
    steps: [
      'Yugurish sur’atigacha asta tezlashing, oyoqni tos ostiga qo‘ying — oldinga cho‘zmang.',
      'Tik yuguring: yelkalar bo‘sh, tirsaklar taxminan 90°, qo‘llar oldinga-orqaga silkinadi.',
      'Nigoh oldinga, lentaning o‘rtasida qoling — orqa valikka siljimang.',
      'Oxirida lentani sekinlashtirib, bir necha daqiqa yurib, keyin tushing.',
    ],
    cues: ['Tutqichni ushlab yugurmang', 'Lenta o‘rtasida qoling', '1–2% qiyalik ochiq havodagi yugurishga yaqinroq'],
    breathing: BREATH_RUN,
    mistakes: [
      { title: 'Tutqichni ushlab yugurish', why: 'Qadam qisqaradi, qadd qiyshayadi, zo‘riqish yashirinadi.', fix: 'Qo‘llarni erkin silkiting; ushlash kerak bo‘lsa — tezlikni pasaytiring.' },
      M_OVERSTRIDE,
    ],
    benefits: [HEART_BEN, RUN_BONE],
    safety: {
      risk: 1,
      why: 'Bir martalik xavf past; asosiy xavf — lentadan yiqilish va hajmni tez oshirish.',
      joints: [KNEE_RUN],
      check: [KEY_CLIP, 'Yon tokchalarda turib lentani yoqing va harakatlanayotgan lentaga chiqing; tushishdan oldin uni to‘xtating.'],
      stop: [S_CARDIO, S.knee, S.achilles],
    },
  },
};
