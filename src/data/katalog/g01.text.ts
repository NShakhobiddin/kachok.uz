// Data: RepDB (repdb.co). Katalog 1-guruh matnlari: ko‘krak 1/3 (docs/mashqlar-katalogi-tz.md, 3.2 va 8-bo‘limlar).
import { BREATH_PRESS } from '../exerciseText';
import { BENCH_BAIL, C, S } from '../safetyText';
import type { CatText } from './types';

const DIZZY = 'Bosh aylanishi yoki ko‘z oldi qorong‘ilashishi — bosh pastda qon bosimi oshgan: to‘xtang va sekin o‘tiring';
const LEGS = 'Oyoqlar valiklar ostida mahkam ekanini tekshiring — aks holda og‘ir takrorda tana pastga sirg‘aladi.';
const SMITH_STOPS = 'Xavfsizlik to‘xtatgichlarini ko‘krakdan 2–3 sm pastga o‘rnating.';
const SMITH_BAIL = 'Ko‘tara olmasangiz shtangani burab eng yaqin ilgakka qo‘ying yoki to‘xtatgichlarga tushiring.';
const EZ_START = 'Ramada yoki sherik bilan bajaring: shtangani poldan ko‘tarib, keyin yotmang.';
const ROLL_BAIL = 'Ko‘tara olmasangiz shtangani ko‘krakka tushirib, qorin va son tomon dumalating, so‘ng o‘tirib chiqing — shuning uchun yengil vazn oling.';

const BONE = { id: 'bone', text: 'Qo‘l, yelka va ko‘krak qafasi suyaklariga yuklama beradi.' } as const;
const STRENGTH = { id: 'longevity', text: 'Yuqori tana kuchi kundalik og‘ir ishlarni osonlashtiradi.' } as const;

const SHOULDER_BAR = {
  at: 'shoulder',
  how: 'Tirsaklar 90° ga yoyilsa va kuraklar bo‘shasa, yelka old qismi va rotator manjeti qisiladi.',
  mod: 'Tirsaklar 30–45°, ushlash biroz torroq; og‘risa amplitudani ko‘krakdan 3–5 sm yuqorida to‘xtating yoki neytral ushlab gantel jimiga o‘ting.',
} as const;
const WRIST_BAR = {
  at: 'wrist',
  how: 'Shtanga barmoqlarda tursa, bilak orqaga bukilib zo‘riqadi.',
  mod: 'Shtangani kaftning asosiga, bilak suyaklari ustiga qo‘ying; bilak bog‘ichi yordam beradi.',
} as const;
const SHOULDER_SMITH = {
  at: 'shoulder',
  how: 'Qotirilgan yo‘l tanangizga moslashmaydi: skameyka noto‘g‘ri joyda bo‘lsa yoki tirsaklar yoyilsa, yelka oldi qisiladi.',
  mod: 'Skameykani shtanga kerakli nuqtaga tushadigan qilib suring, tirsaklar 45° atrofida; og‘risa gantel jimiga o‘ting.',
} as const;
const SHOULDER_DECLINE = {
  at: 'shoulder',
  how: 'Pastda og‘irlik juda chuqur tushsa yoki tirsaklar yoyilsa, yelka oldi va ko‘krak payi haddan ortiq cho‘ziladi.',
  mod: 'Tirsaklar 30–45°, pastda ko‘krak sathida to‘xtang; og‘risa trenajyorda yoki neytral ushlab bajaring.',
} as const;
const ELBOW_FLOOR = {
  at: 'elbow',
  how: 'Tirsak polga qattiq tegsa, tirsak suyagi va triseps payi lat yeydi.',
  mod: 'Tirsak ostiga yupqa gilamcha qo‘ying, oxirgi santimetrlarni sekin tushiring.',
} as const;

const M_ELBOWS = { title: 'Tirsaklarni 90° ga yoyish', why: 'Yelka bo‘g‘imining old qismi va rotator manjeti qisiladi.', fix: 'Tirsaklarni tanaga 45° atrofida tuting.' };
const M_BOUNCE = { title: 'Shtangani ko‘krakdan sakratish', why: 'To‘sh va qovurg‘a jarohati xavfi, mushak ishi kamayadi.', fix: 'Pastda yarim soniya nazorat qiling.' };
const M_FEET = {
  title: 'Oyoqlarni mahkamlamaslik',
  why: 'Og‘ir takrorda tana skameykaning pastki uchiga sirg‘alib, og‘irlik yuz tomon siljiydi.',
  fix: 'Yotishdan oldin oyoqlarni valiklar ostiga mahkam iling.',
};
const M_STEEP = { title: 'Skameykani juda tik qo‘yish', why: '45° dan yuqorida ish asosan yelkaga o‘tadi, ko‘krak kam ishlaydi.', fix: 'Qiyalikni 30–45° oralig‘ida tanlang.' };
const M_FLOOR_BANG = {
  title: 'Tirsaklarni polga urish',
  why: 'Tirsak suyagi va payi lat yeydi, shtanga sakrab nazorat yo‘qoladi.',
  fix: 'Oxirgi 5 sm ni sekin tushiring, tirsakni polga yumshoq qo‘ying.',
};

export const TEXT: Record<string, CatText> = {
  'decline-bench-press-barbell': {
    setup: [
      'Skameykani 15–30° teskari qiyalikka qo‘ying, oyoqlarni valiklar ostiga mahkam ilib yoting: ko‘zlar shtanga ostida.',
      'Shtangani yelkadan biroz kengroq ushlang, kuraklarni yig‘ib skameykaga bosing.',
    ],
    steps: [
      'Shtangani ramadan olib, qo‘llar to‘g‘ri holda ko‘krak ustiga keltiring.',
      'Nazorat bilan ko‘krakning pastki qismiga tushiring — tirsaklar tanaga 45° atrofida.',
      'Ko‘krakka yengil tegizib, shtangani to‘g‘ri yuqoriga itaring.',
      'Set tugagach shtangani ramaga qo‘ying, keyin oyoqlarni bo‘shatib sekin o‘tiring.',
    ],
    cues: [
      'Pastki ko‘krak ko‘proq ishlaydi, yelkaga yuklama tekis yotib jimdan kamroq',
      'Pastga 2–3 soniyada tushiring, shtangani sakratmang',
      'Og‘ir vaznda sherik sug‘urta qilsin: bosh pastda shtangani ramaga qaytarish qiyin',
    ],
    breathing: BREATH_PRESS,
    mistakes: [
      {
        title: 'Shtangani bo‘yin tomon tushirish',
        why: 'Teskari qiyalikda shtanga yo‘li qisqa: u bo‘yin yoki iyakka yaqin tushsa, yelka qisiladi va xavfli.',
        fix: 'Shtangani ko‘krakning pastki qismiga, to‘sh suyagi uchi sathiga tushiring.',
      },
      M_FEET,
      M_ELBOWS,
    ],
    benefits: [BONE],
    safety: {
      risk: 3,
      why: 'Og‘ir shtanga ko‘krak va bo‘yin ustida, bosh pastda: ko‘tara olmasangiz ostida qolish xavfi bor, shtangani o‘zingiz ramaga qaytarish qiyin.',
      joints: [SHOULDER_BAR, WRIST_BAR],
      check: [C.warm, C.thumb, 'Teskari qiyalikda yolg‘iz og‘ir ishlamang: sherik shtangani ramadan uzatsin va sug‘urta qilsin.'],
      bail: 'Ko‘tara olmasangiz sherik shtangani olsin. Yolg‘iz bo‘lsangiz og‘ir vazn olmang: teskari qiyalikda shtanga ostidan chiqish juda qiyin.',
      failure: 'spot',
      stop: [S.pec, S.shoulder, DIZZY],
    },
  },

  'floor-press': {
    setup: [
      'Rama ilgaklarini past o‘rnating: polda yotganingizda qo‘llar biroz bukilgan holda shtangaga yetsin.',
      'Polga yoting, ko‘zlar shtanga ostida; tizzalarni bukib tovonlarni polga qo‘ying.',
      'Shtangani yelkadan biroz kengroq, bosh barmoq bilan o‘rab ushlang.',
    ],
    steps: [
      'Shtangani ilgaklardan olib, qo‘llar to‘g‘ri holda ko‘krak ustiga keltiring.',
      'Tirsaklar polga yumshoq tekkuncha nazorat bilan tushiring — tirsaklar tanaga 45° atrofida.',
      'Polda bir lahza to‘xtang, mushaklarni bo‘shatmang.',
      'Shtangani to‘g‘ri yuqoriga, qo‘llar to‘liq to‘g‘rilanguncha itaring.',
    ],
    cues: [
      'Pol amplitudani o‘zi cheklaydi — yelka uchun yotib jimdan yengilroq',
      'Jim oxiridagi kuchni va trisepsni yaxshi rivojlantiradi',
      'Tirsakni polga urmang, yumshoq qo‘ying',
    ],
    breathing: BREATH_PRESS,
    mistakes: [
      M_FLOOR_BANG,
      {
        title: 'Polda sakratib itarish',
        why: 'Pauzasiz itarish mashqning asosiy foydasini — inersiyasiz kuchni yo‘qotadi.',
        fix: 'Tirsaklar polga tekkach bir soniya to‘xtab, keyin itaring.',
      },
      { title: 'Tirsaklarni keng yoyish', why: 'Yelka oldi zo‘riqadi va tirsaklar polga qattiq tegadi.', fix: 'Tirsaklarni tanaga 45° atrofida yaqin tuting.' },
    ],
    benefits: [{ id: 'joints', text: 'Cheklangan amplituda yelka bo‘g‘imini asrab, ko‘krak va trisepsni kuchaytiradi.' }],
    safety: {
      risk: 2,
      why: 'Shtanga ko‘krak ustida, lekin pol uni ko‘krakkacha tushirmaydi: asosiy xavf — ko‘tara olmaslik va tirsakni polga urish.',
      joints: [ELBOW_FLOOR],
      check: [C.warm, C.thumb, 'Rama to‘sinlarini shtanganing eng past nuqtasidan 2–3 sm pastga qo‘ying — ko‘tara olmasangiz shtanga ularga tushadi.'],
      bail: 'Shtangani to‘sinlarga tushiring. To‘sin bo‘lmasa, shtangani ko‘krakdan qorin va son tomon dumalatib, o‘tirib chiqing.',
      failure: 'spot',
      stop: [S.pec, S.elbow],
    },
  },

  'paused-bench-press': {
    setup: [
      'Skameykaga yoting: ko‘zlar shtanga ostida, oyoqlar polga mustahkam.',
      'Shtangani yelkadan biroz kengroq ushlang, kuraklarni yig‘ib pastga tushiring.',
    ],
    steps: [
      'Shtangani ramadan olib, yelkalar ustiga keltiring.',
      'Nazorat bilan ko‘krakning pastki qismiga tushiring.',
      'Shtangani ko‘krakda 1–2 soniya qimirlatmay ushlab turing.',
      'Butun tanani qotirgan holda shtangani qo‘llar to‘g‘rilanguncha yuqoriga itaring.',
    ],
    cues: [
      'Pauzada bo‘shashmang: shtanga ko‘krakka «cho‘kmasin»',
      'Har takrorda shtanga ko‘krakning bir nuqtasiga tegsin',
      'Vaznni oddiy jimdagidan 10–15% kamroq oling',
    ],
    breathing: BREATH_PRESS,
    tempo: '2-2-1',
    mistakes: [
      {
        title: 'Pauzada shtangani ko‘krakka tashlash',
        why: 'Mushaklar bo‘shasa, shtanga ko‘krakni bosadi va yelka holati buziladi.',
        fix: 'Pauza davomida kuraklar yig‘ilgan, ko‘krak ko‘tarilgan, shtanga yengil tegib tursin.',
      },
      { title: 'Pauzani qisqartirish', why: 'Inersiya qaytadi — mashqning asosiy foydasi yo‘qoladi.', fix: 'Ichingizda «bir, ikki» deb sanang, keyin itaring.' },
      { title: 'Dumbani skameykadan ko‘tarish', why: 'Bel haddan ortiq egiladi va zo‘riqadi.', fix: 'Oyoq bilan polni itaring, lekin dumba skameykada qolsin.' },
    ],
    benefits: [BONE, STRENGTH],
    safety: {
      risk: 3,
      why: 'Og‘ir shtanga yuz va ko‘krak ustida: pauzadan keyin itarish eng qiyin nuqta, ko‘tara olmaslik ehtimoli oddiy jimdan yuqori.',
      joints: [SHOULDER_BAR, WRIST_BAR],
      check: [C.warm, C.thumb, C.pinsBench],
      bail: BENCH_BAIL,
      failure: 'spot',
      stop: [S.pec, S.shoulder, S.wrist],
    },
  },

  'paused-incline-bench-press': {
    setup: [
      'Skameykani 30–45° qiyalikka qo‘ying va yoting: shtanga ko‘z ustida.',
      'Shtangani yelkadan biroz kengroq ushlang, kuraklarni yig‘ib skameykaga bosing.',
    ],
    steps: [
      'Shtangani ramadan olib, yelkalar ustiga keltiring.',
      'Nazorat bilan ko‘krakning yuqori qismiga, o‘mrov ostiga tushiring.',
      'Shtangani ko‘krakda 1–2 soniya qimirlatmay ushlab turing.',
      'Qo‘llar to‘g‘rilanguncha shtangani yuqoriga itaring.',
    ],
    cues: [
      'Pauzada bilaklar tirsaklar ustida tik tursin',
      'Pauzadan keyin sakratmang — faqat mushak kuchi bilan itaring',
      'Yuqori ko‘krak va yelka oldi ishlaydi',
    ],
    breathing: BREATH_PRESS,
    tempo: '2-2-1',
    mistakes: [
      M_STEEP,
      {
        title: 'Pauzada bo‘shashish',
        why: 'Shtanga ko‘krakka cho‘kib, yelka holati buziladi va itarish qiyinlashadi.',
        fix: 'Pauza davomida butun tanani qotirib turing.',
      },
      { title: 'Boshni skameykadan ko‘tarish', why: 'Bo‘yin zo‘riqadi va tana holati o‘zgaradi.', fix: 'Ensa skameykaga tegib tursin, nigoh shiftga.' },
    ],
    benefits: [BONE],
    safety: {
      risk: 3,
      why: 'Og‘ir shtanga yuz va ko‘krak ustida, qiyalikda yelka oldiga yuklama yuqori; pauzadan keyin ko‘tara olmaslik ehtimoli oshadi.',
      joints: [
        {
          at: 'shoulder',
          how: 'Qiyalikda yelka oldi ko‘p ishlaydi: tirsaklar yoyilsa yoki pastda yelka oldinga «qulasa», yelka oldi qisiladi.',
          mod: 'Qiyalikni 30° ga tushiring, tirsaklar tanaga yaqinroq; og‘risa gantel bilan neytral ushlab bajaring.',
        },
        WRIST_BAR,
      ],
      check: [C.warm, C.thumb, C.pinsBench],
      bail: BENCH_BAIL,
      failure: 'spot',
      stop: [S.pec, S.shoulder, S.wrist],
    },
  },

  'spoto-press': {
    setup: [
      'Skameykaga yoting: ko‘zlar shtanga ostida, oyoqlar polga mustahkam.',
      'Shtangani yelkadan biroz kengroq ushlang, kuraklarni yig‘ib pastga tushiring.',
    ],
    steps: [
      'Shtangani ramadan olib, qo‘llar to‘g‘ri holda ko‘krak ustiga keltiring.',
      'Nazorat bilan tushiring va ko‘krakdan 2–3 sm yuqorida to‘xtating.',
      'Shtangani shu nuqtada 1 soniya qimirlatmay ushlang — ko‘krakka tegmasin.',
      'Qo‘llar to‘g‘rilanguncha shtangani yuqoriga itaring.',
    ],
    cues: [
      'Pauzada shtanga suzib ketmasin — bir nuqtada qotib tursin',
      'Vaznni oddiy jimdagidan yengilroq oling',
      'Kuraklar butun set davomida skameykaga bosilgan',
    ],
    breathing: BREATH_PRESS,
    tempo: '2-1-1',
    mistakes: [
      {
        title: 'Shtangani ko‘krakka tegizish',
        why: 'Mashq oddiy pauzali jimga aylanadi — pastki nuqtadagi nazorat mashqi yo‘qoladi.',
        fix: 'Ko‘krak ustida kaft qalinligicha bo‘shliq qoldiring.',
      },
      { title: 'Pauzada shtanga siljishi', why: 'Shtanga yo‘li o‘zgaradi, yelka va bilak zo‘riqadi.', fix: 'Pauzani faqat mushak tarangligi bilan ushlang, vaznni kamaytiring.' },
      { title: 'Juda og‘ir vazn olish', why: 'Pauzani ushlab turolmaysiz, texnika buziladi.', fix: 'Oddiy jimdagi ishchi vazndan 10–20% kamroq oling.' },
    ],
    benefits: [BONE, STRENGTH],
    safety: {
      risk: 3,
      why: 'Og‘ir shtanga ko‘krak ustida, pauza eng qiyin nuqtada: charchaganda shtanga ko‘krakka tushib qolishi mumkin.',
      joints: [SHOULDER_BAR, WRIST_BAR],
      check: [C.warm, C.thumb, C.pinsBench],
      bail: BENCH_BAIL,
      failure: 'spot',
      stop: [S.pec, S.shoulder, S.wrist],
    },
  },

  'wide-grip-bench-press': {
    setup: [
      'Skameykaga yoting: ko‘zlar shtanga ostida, oyoqlar polga mustahkam.',
      'Shtangani yelkadan ancha keng ushlang: ko‘rsatkich barmoqlar shtangadagi halqa belgilaridan tashqariga chiqmasin.',
      'Kuraklarni yig‘ib pastga tushiring, belda kichik tabiiy egilish qoldiring.',
    ],
    steps: [
      'Shtangani ramadan olib, yelkalar ustiga keltiring.',
      'Nazorat bilan ko‘krakning o‘rtasiga tushiring.',
      'Ko‘krakka yengil tegizib, qo‘llar to‘g‘rilanguncha itaring.',
    ],
    cues: [
      'Keng ushlash ko‘krakni ko‘proq, trisepsni kamroq ishlatadi',
      'Bilaklar orqaga qayrilmasin — shtanga kaft asosida',
      'Yelkada noqulaylik bo‘lsa ushlashni biroz toraytiring',
    ],
    breathing: BREATH_PRESS,
    mistakes: [
      {
        title: 'Haddan tashqari keng ushlash',
        why: 'Pastki nuqtada yelka bo‘g‘imi va ko‘krak payi haddan ortiq cho‘ziladi.',
        fix: 'Ko‘rsatkich barmoqlar shtangadagi halqa belgilaridan tashqariga chiqmasin.',
      },
      { title: 'Bilaklarni orqaga bukish', why: 'Keng ushlashda yuklama bilakka tushib, og‘riq beradi.', fix: 'Shtangani kaft asosida, bilak suyaklari ustida ushlang.' },
      M_BOUNCE,
    ],
    benefits: [BONE],
    safety: {
      risk: 3,
      why: 'Og‘ir shtanga yuz va ko‘krak ustida; keng ushlash pastki nuqtada yelka bo‘g‘imi va ko‘krak payini ko‘proq cho‘zadi.',
      joints: [
        {
          at: 'shoulder',
          how: 'Keng ushlashda pastki nuqtada yelka oldi va ko‘krak payi kuchli cho‘ziladi — ko‘krak mushagi uzilishi ko‘pincha aynan shu holatda bo‘ladi.',
          mod: 'Ushlashni yelkadan 1,5 barobar kengga toraytiring yoki amplitudani ko‘krakdan 3–5 sm yuqorida to‘xtating.',
        },
        {
          at: 'wrist',
          how: 'Keng ushlashda shtanga barmoqlarga siljib, bilak orqaga bukiladi.',
          mod: 'Shtangani kaft asosiga qo‘ying, kerak bo‘lsa bilak bog‘ichi taqing.',
        },
      ],
      check: [C.warm, C.thumb, C.pinsBench],
      bail: BENCH_BAIL,
      failure: 'spot',
      stop: [S.pec, S.shoulder, S.wrist],
    },
  },

  'smith-machine-bench-press': {
    setup: [
      'Skameykani Smit mashinasi ichiga qo‘ying: tushirilgan shtanga bo‘yinga emas, ko‘krak o‘rtasiga tushsin.',
      SMITH_STOPS,
      'Shtangani yelkadan biroz kengroq ushlang, kuraklarni yig‘ib skameykaga bosing.',
    ],
    steps: [
      'Shtangani burab ilgaklardan chiqaring.',
      'Nazorat bilan ko‘krak o‘rtasiga tushiring va sakratmasdan qisqa to‘xtang.',
      'Qo‘llar to‘g‘rilanguncha yuqoriga itaring.',
      'Set tugagach shtangani burab ilgaklarga qo‘ying.',
    ],
    cues: [
      'Yo‘l qotirilgan — muvozanat emas, ko‘krak kuchi ishlaydi',
      'Oyoqlar polda, dumba skameykada',
      'Yolg‘iz shug‘ullanganda og‘ir jim uchun xavfsizroq tanlov',
    ],
    breathing: BREATH_PRESS,
    mistakes: [
      {
        title: 'Skameykani noto‘g‘ri joylash',
        why: 'Shtanga bo‘yin yoki qoringa tushib, yelka zo‘riqadi.',
        fix: 'Vazn qo‘yishdan oldin bo‘sh shtangani tushirib, tegish nuqtasini tekshiring.',
      },
      { title: 'To‘xtatgichlarni sozlamaslik', why: 'Ko‘tara olmasangiz shtanga ko‘krakka tushib qoladi.', fix: 'To‘xtatgichlarni ko‘krakdan biroz pastga qo‘ying.' },
      { title: 'Tirsaklarni keng yoyish', why: 'Qotirilgan yo‘lda yelka moslasha olmaydi — yelka oldi qisiladi.', fix: 'Tirsaklarni tanaga 45° atrofida tuting.' },
    ],
    benefits: [BONE],
    safety: {
      risk: 2,
      why: 'Yo‘l qotirilgan va to‘xtatgichlar bor, lekin shtanga ko‘krak ustida: skameyka noto‘g‘ri qo‘yilsa yoki to‘xtatgich sozlanmasa, xavf oshadi.',
      joints: [SHOULDER_SMITH],
      check: [C.warm, SMITH_STOPS, 'Bo‘sh shtangani tushirib ko‘ring: u bo‘yinga emas, ko‘krak o‘rtasiga tegsin.'],
      bail: SMITH_BAIL,
      stop: [S.pec, S.shoulder],
    },
  },

  'smith-machine-decline-bench-press': {
    setup: [
      'Teskari qiya skameykani Smit ichiga qo‘ying: shtanga ko‘krakning pastki qismiga tushsin, oyoqlarni valiklarga iling.',
      SMITH_STOPS,
      'Bosh pastki uchda, shtangani yelkadan biroz kengroq ustdan ushlang.',
    ],
    steps: [
      'Shtangani burab ilgaklardan chiqaring.',
      'Nazorat bilan ko‘krakning pastki qismiga tushiring — tirsaklar tanaga 45° atrofida.',
      'Qo‘llar to‘g‘rilanguncha itaring, tirsakni keskin qulflamang.',
      'Set tugagach shtangani ilgakka qo‘ying, keyin oyoqlarni bo‘shatib sekin o‘tiring.',
    ],
    cues: [
      'Skameykani vazn qo‘yishdan oldin moslang: bir necha santimetr xato shtangani bo‘yin yoki qoringa olib boradi',
      'Setlar orasida sekin o‘tiring — bosh pastda uzoq yotish bosh aylantiradi',
    ],
    breathing: BREATH_PRESS,
    mistakes: [
      M_FEET,
      {
        title: 'Skameykani noto‘g‘ri joylash',
        why: 'Qotirilgan yo‘lda shtanga ko‘krak o‘rniga bo‘yin yoki qoringa tushadi.',
        fix: 'Bo‘sh shtangani tushirib, tegish nuqtasini oldindan tekshiring.',
      },
      {
        title: 'Keskin turib ketish',
        why: 'Bosh pastdan tez ko‘tarilsa bosh aylanadi, yiqilish mumkin.',
        fix: 'Shtangani qo‘ygach bir necha soniya yotib, keyin sekin o‘tiring.',
      },
    ],
    benefits: [BONE],
    safety: {
      risk: 2,
      why: 'Yo‘l qotirilgan va to‘xtatgichlar bor, lekin bosh pastda: skameyka noto‘g‘ri qo‘yilsa shtanga bo‘yinga tushadi, uzoq setda bosh aylanadi.',
      joints: [SHOULDER_SMITH],
      check: [SMITH_STOPS, 'Bo‘sh shtangani tushirib ko‘ring: u ko‘krakning pastki qismiga tegsin.', LEGS],
      bail: SMITH_BAIL,
      stop: [S.pec, S.shoulder, DIZZY],
    },
  },

  'smith-machine-incline-bench-press': {
    setup: [
      'Qiya skameykani 30–45° ga qo‘yib Smit ichiga joylang: shtanga ko‘krakning yuqori qismiga tushsin.',
      SMITH_STOPS,
      'Shtangani yelkadan biroz kengroq ushlang, kuraklarni skameykaga bosing.',
    ],
    steps: [
      'Shtangani burab ilgaklardan chiqaring.',
      'Nazorat bilan o‘mrov ostiga, ko‘krakning yuqori qismiga tushiring.',
      'Pastda qisqa to‘xtab, qo‘llar to‘g‘rilanguncha itaring.',
      'Set tugagach shtangani burab ilgaklarga qo‘ying.',
    ],
    cues: ['Bilaklar tirsaklar ustida tik', 'Itarganda boshni skameykadan oldinga chiqarmang', 'Yuqori ko‘krak va yelka oldi ishlaydi'],
    breathing: BREATH_PRESS,
    mistakes: [
      {
        title: 'Shtanga tomoqqa tushishi',
        why: 'Skameyka juda oldinda bo‘lsa, shtanga bo‘yinga yaqinlashadi — bu xavfli.',
        fix: 'Skameykani shtanga o‘mrov ostiga tushadigan qilib suring.',
      },
      M_STEEP,
      { title: 'Boshni oldinga chiqarish', why: 'Bo‘yin zo‘riqadi.', fix: 'Ensa skameykaga tegib tursin.' },
    ],
    benefits: [BONE],
    safety: {
      risk: 2,
      why: 'Yo‘l qotirilgan va to‘xtatgichlar bor; asosiy xavf — skameyka noto‘g‘ri joylashib, shtanga bo‘yinga yaqin tushishi.',
      joints: [
        {
          at: 'shoulder',
          how: 'Qiyalikda yelka oldi ko‘p ishlaydi; qotirilgan yo‘l yelkaga moslashmasa, yelka oldi qisiladi.',
          mod: 'Qiyalikni 30° ga tushiring, tirsaklar tanaga yaqinroq; og‘risa gantel bilan qiya jimga o‘ting.',
        },
      ],
      check: [C.warm, SMITH_STOPS, 'Bo‘sh shtangani tushirib ko‘ring: u o‘mrov ostiga tegsin, tomoqqa emas.'],
      bail: SMITH_BAIL,
      stop: [S.pec, S.shoulder],
    },
  },

  'decline-bench-press-ez-bar': {
    setup: [
      'Skameykani teskari qiyalikka qo‘ying va oyoqlarni valiklar ostiga mahkam iling.',
      'EZ-shtangani qiya bukilgan joylaridan ushlang: uni sherik uzatsin.',
    ],
    steps: [
      'Shtangani qo‘llar to‘g‘ri holda ko‘krak ustida ushlang.',
      'Nazorat bilan ko‘krakning pastki qismiga tushiring.',
      'Ko‘krakka yengil tegizib, kuch bilan yuqoriga itaring.',
      'Set tugagach shtangani sherikka uzating, keyin oyoqlarni bo‘shatib sekin o‘tiring.',
    ],
    cues: ['Qiya tutqichlar bilakni yengillashtiradi', 'Qorinni qotiring, dumba skameykada', 'Pastga sekin, yuqoriga tez'],
    breathing: BREATH_PRESS,
    mistakes: [
      M_FEET,
      {
        title: 'Shtangani bo‘yin tomon tushirish',
        why: 'Teskari qiyalikda shtanga bo‘yin yoki iyakka yaqin tushsa, yelka qisiladi va xavfli.',
        fix: 'Shtangani ko‘krakning pastki qismiga tushiring.',
      },
      M_ELBOWS,
    ],
    benefits: [BONE],
    safety: {
      risk: 2,
      why: 'EZ-shtanga yengilroq va qisqaroq, lekin bosh pastda va shtanga ko‘krak ustida: uni olish va qaytarish eng noqulay qism.',
      joints: [SHOULDER_DECLINE],
      check: [C.warm, 'Shtangani sherik uzatsin va olib qo‘ysin — teskari qiyalikda o‘zingiz olish noqulay.', LEGS],
      bail: 'Ko‘tara olmasangiz sherik shtangani olsin. Yolg‘iz bo‘lsangiz shtangani ko‘krakka tushirib, qorin tomon dumalating va oyoqlarni bo‘shatib o‘tiring.',
      failure: 'spot',
      stop: [S.pec, S.shoulder, DIZZY],
    },
  },

  'ez-bar-bench-press': {
    setup: [
      'Skameykaga yoting, oyoqlar polga mustahkam, belda kichik tabiiy egilish.',
      'EZ-shtangani qiya bukilgan joylaridan ushlang: ramadan oling yoki sherik uzatsin.',
    ],
    steps: [
      'Shtangani qo‘llar to‘g‘ri holda ko‘krakning pastki qismi ustida ushlang.',
      'Nazorat bilan ko‘krakning pastki qismiga tushiring — tirsaklar tanaga 45° atrofida.',
      'Qo‘llar to‘liq to‘g‘rilanguncha yuqoriga itaring.',
    ],
    cues: [
      'Qiya tutqichlar bilak uchun to‘g‘ri shtangadan qulayroq',
      'Kuraklar yig‘ilgan, ko‘krak ko‘tarilgan',
      'Tirsaklar yoyilmasin — yelka himoyada',
    ],
    breathing: BREATH_PRESS,
    mistakes: [
      M_ELBOWS,
      M_BOUNCE,
      { title: 'Oyoqlarni poldan uzish', why: 'Tayanch yo‘qoladi, shtanga chayqaladi.', fix: 'Tovonlarni polga bosib turing.' },
    ],
    benefits: [{ id: 'joints', text: 'Bilak va tirsak uchun qulay ushlash bilan ko‘krakni kuchaytiradi.' }],
    safety: {
      risk: 2,
      why: 'Shtanga ko‘krak ustida, lekin EZ-shtanga odatda yengil: asosiy xavf — ramasiz olish va qaytarishda yelka zo‘riqishi.',
      joints: [SHOULDER_BAR],
      check: [C.warm, EZ_START],
      bail: ROLL_BAIL,
      failure: 'spot',
      stop: [S.pec, S.shoulder],
    },
  },

  'floor-ez-bar-press': {
    setup: [
      'O‘tirgan holda EZ-shtangani son ustiga qo‘ying, orqaga yoting va uni ko‘krakka dumalatib olib keling.',
      'Tizzalarni bukib tovonlarni polga qo‘ying, shtangani qiya bukilgan joylaridan ushlang.',
    ],
    steps: [
      'Shtangani ko‘krak ustiga, qo‘llar to‘g‘rilanguncha itaring.',
      'Tirsaklar polga yumshoq tekkuncha nazorat bilan tushiring.',
      'Bir lahza to‘xtab, yana yuqoriga itaring.',
    ],
    cues: [
      'Tirsakning polga tegishi — tabiiy to‘xtash nuqtasi',
      'Uyda ham bajarsa bo‘ladi: faqat EZ-shtanga kerak',
      'Tirsaklar tanaga 45° atrofida',
    ],
    breathing: BREATH_PRESS,
    mistakes: [
      M_FLOOR_BANG,
      {
        title: 'Polda sakratib itarish',
        why: 'Pauzasiz itarish mashqning asosiy foydasini — inersiyasiz kuchni yo‘qotadi.',
        fix: 'Tirsaklar polga tekkach bir soniya to‘xtab, keyin itaring.',
      },
    ],
    benefits: [{ id: 'joints', text: 'Yelkani ortiqcha cho‘zmasdan ko‘krak va trisepsni kuchaytiradi.' }],
    safety: {
      risk: 2,
      why: 'Shtanga ko‘krak ustida, amplituda cheklangan: asosiy xavf — tirsakni polga urish va ko‘tara olmaslik.',
      joints: [ELBOW_FLOOR],
      check: [C.warm, 'Tirsak ostiga yupqa gilamcha qo‘ying.'],
      bail: 'Ko‘tara olmasangiz shtangani ko‘krakdan qorin va son tomon dumalatib, o‘tirib chiqing.',
      stop: [S.pec, S.elbow],
    },
  },

  'incline-bench-ez-bar-press': {
    setup: [
      'Skameykani 30–45° qiyalikka qo‘ying.',
      'EZ-shtangani qiya bukilgan joylaridan ushlang: ramadan oling yoki sherik uzatsin.',
      'Kuraklarni yig‘ib skameykaga bosing, oyoqlar polda.',
    ],
    steps: [
      'Shtangani qo‘llar to‘g‘ri holda yuqori ko‘krak ustida ushlang.',
      'Nazorat bilan o‘mrov ostiga tushiring.',
      'Qo‘llar to‘liq to‘g‘rilanguncha yuqoriga itaring.',
    ],
    cues: ['Qiyalik yuqori ko‘krakni ko‘proq ishlatadi', 'Pastga sekin tushiring — yelka nazoratda', 'Bilaklar tirsaklar ustida'],
    breathing: BREATH_PRESS,
    mistakes: [
      M_STEEP,
      { title: 'Pastga tez tushirish', why: 'Yelka oldi va ko‘krak payi zarb bilan cho‘ziladi.', fix: 'Pastga 2–3 soniyada tushiring.' },
      { title: 'Belni haddan ortiq egish', why: 'Qiyalik «yo‘qoladi», bel zo‘riqadi.', fix: 'Dumba va kuraklar skameykada, qorin qotirilgan.' },
    ],
    benefits: [BONE],
    safety: {
      risk: 2,
      why: 'Shtanga yuz va ko‘krak ustida, qiyalikda yelka oldiga yuklama yuqori; EZ-shtanga yengilroq bo‘lgani uchun xavf o‘rtacha.',
      joints: [
        {
          at: 'shoulder',
          how: 'Qiyalikda yelka oldi ko‘p ishlaydi: tirsaklar yoyilsa yoki tez tushirilsa, yelka oldi qisiladi.',
          mod: 'Qiyalikni 30° ga tushiring, tirsaklar tanaga yaqinroq, pastga sekin tushiring.',
        },
      ],
      check: [C.warm, EZ_START],
      bail: 'Ko‘tara olmasangiz shtangani ko‘krakka tushiring va sherik olsin. Yolg‘iz bo‘lsangiz shtangani ko‘krakdan son tomon dumalatib o‘tiring.',
      failure: 'spot',
      stop: [S.pec, S.shoulder],
    },
  },

  'db-pullover': {
    setup: [
      'Skameykaga yoting, oyoqlar polga mustahkam, bosh skameyka chetida.',
      'Gantelning bir uchini ikki kaft bilan «kosacha» qilib ushlang va ko‘krak ustiga qo‘llar to‘g‘ri holda ko‘taring.',
    ],
    steps: [
      'Tirsaklarni biroz bukilgan holda qotirib, gantelni yoy bo‘ylab bosh ortiga tushiring.',
      'Qo‘ltiq va ko‘krakda cho‘zilish sezilguncha tushiring — qo‘llar taxminan tana chizig‘ida.',
      'Keng mushak va ko‘krak kuchi bilan gantelni o‘sha yoy bo‘ylab ko‘krak ustiga qaytaring.',
    ],
    cues: [
      'Tirsak burchagi o‘zgarmaydi — harakat faqat yelkada',
      'Qovurg‘alarni pastga tushirib, belni ko‘tarmang',
      'Yelka harakatchanligingiz yetganicha tushiring',
    ],
    breathing: 'Gantelni bosh ortiga tushirayotganda chuqur nafas oling, ko‘krak ustiga qaytarayotganda chiqaring.',
    mistakes: [
      {
        title: 'Belni ko‘prikdek egish',
        why: 'Amplituda «aldov» bilan kattalashadi, bel zo‘riqadi.',
        fix: 'Qorinni qotirib, qovurg‘alarni pastga tushiring; amplitudani kamaytiring.',
      },
      {
        title: 'Tirsaklarni bukib-yozish',
        why: 'Mashq triseps mashqiga aylanadi, keng mushak va ko‘krak kam ishlaydi.',
        fix: 'Tirsaklarni biroz bukilgan holda qotiring.',
      },
      {
        title: 'Juda og‘ir gantel',
        why: 'Pastki nuqtada yelka haddan ortiq cho‘ziladi, gantel qo‘ldan chiqishi mumkin.',
        fix: 'O‘rtacha vazn bilan 10–15 takror bajaring.',
      },
    ],
    benefits: [{ id: 'posture', text: 'Ko‘krak qafasi va yelka harakatchanligini yaxshilaydi.' }],
    safety: {
      risk: 2,
      why: 'Gantel yuz ustida yoy bo‘ylab harakatlanadi: ushlash bo‘shasa yuzga tushadi; pastki nuqtada yelka kuchli cho‘ziladi.',
      joints: [
        {
          at: 'shoulder',
          how: 'Bosh ortida yelka eng cho‘zilgan holatda: og‘ir vazn yoki chuqur tushirish yelka bo‘g‘imi va payini zo‘riqtiradi.',
          mod: 'Qo‘llar bosh sathiga kelganda to‘xtang, vaznni kamaytiring yoki blokda to‘g‘ri qo‘l bilan tortishga o‘ting.',
        },
        {
          at: 'lowerBack',
          how: 'Pastki nuqtada bel ko‘prikdek egilsa, bel umurtqalari zo‘riqadi.',
          mod: 'Qorinni qotiring, amplitudani kamaytiring; kerak bo‘lsa oyoqlarni skameykaga qo‘ying.',
        },
      ],
      check: [
        'Gantel disklari mahkamligini tekshiring: bir uchidan ushlanganda disk sirg‘alib yuzga tushmasin.',
        'Gantelni kaftlar bilan butun aylanasi bo‘yicha mahkam o‘rab ushlang.',
      ],
      bail: 'Ushlay olmasangiz gantelni ko‘krak ustiga qaytarib, ko‘krakka qo‘ying — bosh ortida qo‘yib yubormang.',
      stop: [S.shoulder, S.back],
    },
  },

  'db-svend-press': {
    setup: [
      'Tik turing, oyoqlar yelka kengligida, tizzalar biroz bukilgan.',
      'Ikki gantelni ko‘krak sathida kaftlar orasida bir-biriga bosib ushlang.',
    ],
    steps: [
      'Gantellarni bir-biriga kuch bilan siqing.',
      'Siqishni bo‘shatmay, qo‘llar deyarli to‘g‘rilanguncha gantellarni oldinga itaring.',
      'Nazorat bilan ko‘krakka qaytaring.',
    ],
    cues: [
      'Asosiy ish — siqish: gantellar bir-biridan ajralmasin',
      'Yengil vazn yetarli — maqsad ko‘krak qisqarishi',
      'Oldinda tirsaklarni to‘liq qulflamang',
    ],
    breathing: BREATH_PRESS,
    mistakes: [
      {
        title: 'Gantellarni bo‘sh ushlash',
        why: 'Siqish bo‘lmasa ko‘krak deyarli ishlamaydi — mashq ma’nosini yo‘qotadi.',
        fix: 'Butun set davomida kaftlar bilan gantellarni bir-biriga bosib turing.',
      },
      { title: 'Yelkalarni ko‘tarish', why: 'Trapetsiya ishlab, bo‘yin zo‘riqadi.', fix: 'Yelkalarni pastga tushirib, quloqlardan uzoq tuting.' },
      { title: 'Belni orqaga egish', why: 'Bel zo‘riqadi.', fix: 'Qorin va dumbani qotirib, tik turing.' },
    ],
    benefits: [{ id: 'joints', text: 'Yengil vazn bilan ko‘krakni ishlatadi — bo‘g‘imlarga yuklama kichik.' }],
    safety: {
      risk: 1,
      why: 'Yengil vazn, tik turib bajariladi: xavf kichik, asosiy xato — yelkalarni ko‘tarish va belni egish.',
      joints: [],
      check: ['Yengil vazndan boshlang va gantellarni mahkam bosib turing — ajralib oyoqqa tushmasin.'],
      stop: [S.shoulder],
    },
  },

  'decline-bench-press': {
    setup: [
      'Skameykani teskari qiyalikka qo‘ying, oyoqlarni valiklar ostiga mahkam iling.',
      'O‘tirgan holda gantellarni ko‘krakka bosib, sekin orqaga yoting.',
    ],
    steps: [
      'Gantellarni ko‘krak ustiga, qo‘llar to‘g‘rilanguncha ko‘taring.',
      'Nazorat bilan ko‘krakning pastki qismi yonlariga tushiring.',
      'Gantellarni yana yuqoriga itaring, tepada urishtirmang.',
      'Set tugagach gantellarni ko‘krakka olib, oyoqlarni bo‘shatib sekin o‘tiring.',
    ],
    cues: ['Orqa skameykaga tekis yotadi', 'Pastki ko‘krak ko‘proq ishlaydi', 'Og‘ir vaznda gantellarni sherik uzatsin'],
    breathing: BREATH_PRESS,
    mistakes: [
      M_FEET,
      {
        title: 'Juda chuqur tushirish',
        why: 'Yelka oldi va ko‘krak payi haddan ortiq cho‘ziladi.',
        fix: 'Tirsaklar skameyka sathidan biroz pastda to‘xtasin.',
      },
      {
        title: 'Gantellarni bosh yoniga tashlash',
        why: 'Teskari qiyalikda tashlangan gantel bosh va qo‘lga urilishi mumkin.',
        fix: 'Set oxirida gantellarni ko‘krakka olib, oyoqlarni bo‘shatib o‘tiring.',
      },
    ],
    benefits: [BONE],
    safety: {
      risk: 2,
      why: 'Har qo‘l alohida, bosh pastda: asosiy xavf — gantellarni olish va qaytarish hamda uzoq setda bosh aylanishi.',
      joints: [SHOULDER_DECLINE],
      check: ['O‘tirgan holda gantellarni ko‘krakka bosib, sekin orqaga yoting; og‘ir vaznda sherik uzatsin.', LEGS],
      bail: 'Ko‘tara olmasangiz gantellarni ko‘krak yoniga tushirib, yon tomonga polga qo‘yib yuboring; yuz ustida ushlab turmang.',
      stop: [S.pec, S.shoulder, DIZZY],
    },
  },

  'decline-db-fly': {
    setup: [
      'Skameykani teskari qiyalikka qo‘ying, oyoqlarni valiklar ostiga mahkam iling.',
      'O‘tirgan holda gantellarni ko‘krakka bosib, sekin orqaga yoting.',
      'Gantellarni ko‘krak ustida, kaftlar bir-biriga qaragan holda ko‘taring.',
    ],
    steps: [
      'Tirsaklarni biroz bukib qotiring.',
      'Gantellarni yoy bo‘ylab yon tomonlarga, ko‘krakda cho‘zilish sezilguncha tushiring.',
      'Ko‘krakni qisqartirib, gantellarni o‘sha yoy bo‘ylab yuqoriga qaytaring.',
    ],
    cues: [
      'Quchoqlayotgandek harakat — tirsak burchagi o‘zgarmaydi',
      'Pastda cho‘zilishni his qiling, lekin og‘riqgacha emas',
      'Vazn gantel jimidagidan ancha yengil',
    ],
    breathing: 'Gantellarni yon tomonga tushirayotganda nafas oling, yuqoriga qaytarayotganda chiqaring.',
    mistakes: [
      {
        title: 'Tirsaklarni to‘liq to‘g‘rilash',
        why: 'Uzun richag ko‘krak payi va tirsakni zo‘riqtiradi.',
        fix: 'Tirsaklarni butun set davomida biroz bukik tuting.',
      },
      { title: 'Juda chuqur tushirish', why: 'Yelka oldi va ko‘krak payi haddan ortiq cho‘ziladi.', fix: 'Tirsaklar skameyka sathiga yetganda to‘xtang.' },
      {
        title: 'Jimga aylantirish',
        why: 'Tirsaklar bukilib-yozilsa, ko‘krakni alohida ishlatish yo‘qoladi.',
        fix: 'Vaznni kamaytirib, tirsak burchagini qotiring.',
      },
    ],
    benefits: [{ id: 'joints', text: 'Ko‘krak va yelka oldi mushaklarini to‘liq amplitudada kuchaytiradi.' }],
    safety: {
      risk: 2,
      why: 'Uzun richag: tirsaklar to‘g‘rilansa kichik vazn ham ko‘krak va yelka paylarini kuchli cho‘zadi; bosh pastda.',
      joints: [
        {
          at: 'shoulder',
          how: 'Pastki nuqtada yelka oldi va ko‘krak payi cho‘zilgan holda yuk ostida qoladi.',
          mod: 'Amplitudani kamaytiring, tirsaklarni ko‘proq buking yoki krossoverda bajaring.',
        },
      ],
      check: ['O‘tirgan holda gantellarni ko‘krakka bosib, sekin orqaga yoting.', LEGS],
      bail: 'Ko‘tara olmasangiz tirsaklarni bukib gantellarni ko‘krakka olib keling yoki yon tomonga polga qo‘yib yuboring.',
      stop: [S.pec, S.shoulder, DIZZY],
    },
  },
};
