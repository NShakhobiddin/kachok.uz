// Data: RepDB (repdb.co). Katalog 3-guruh matnlari: ko‘krak 3/3 (docs/mashqlar-katalogi-tz.md, 3.2 va 8-bo‘limlar).
import { BREATH_PRESS } from '../exerciseText';
import { C, S } from '../safetyText';
import {
  BONE,
  ELBOW_PUSH,
  FLY_BEN,
  M_DIP_DEEP,
  M_DIP_SHRUG,
  M_ELBOWS,
  M_SAG,
  PUSH_BEN,
  PUSH_CHECK,
  SHOULDER_DIP,
  SHOULDER_PUSH,
  STRENGTH,
  WRIST_DIP,
  WRIST_PUSH,
} from './common';
import type { CatText } from './types';

const DIP_BAIL = 'Ko‘tara olmasangiz oyoqlarni polga yoki tayanchga qo‘yib tushing — pastki nuqtada osilib qolmang.';
const RINGS_CHECK = 'Halqalar mahkam osilgan va bir xil balandlikda ekanini tekshiring.';
const M_HURRY = { title: 'Shoshilib bajarish', why: 'Tayanch tebranib, yelka nazoratsiz yuklanadi.', fix: 'Pastga 2–3 soniyada tushing, tepada qisqa to‘xtang.' };

export const TEXT: Record<string, CatText> = {
  'diamond-push-ups': {
    setup: [
      'Otjimaniya holatiga turing: kaftlar ko‘krak ostida, bosh va ko‘rsatkich barmoqlar uchlari tegib «olmos» shaklini hosil qiladi.',
      'Qorin va dumbani qotiring — tana boshdan tovongacha to‘g‘ri chiziq.',
    ],
    steps: [
      'Tirsaklarni tanaga yaqin, orqaga yo‘naltirib pastga tushing.',
      'Ko‘krak kaftlarga yaqinlashguncha nazorat bilan tushing.',
      'Qo‘llar to‘g‘rilanguncha itarib qayting.',
    ],
    cues: ['Tirsaklar yon tomonlar bo‘ylab orqaga yuradi', 'Triseps asosiy ishni bajaradi', 'Qiyin bo‘lsa tizzada yoki skameykaga tayanib bajaring'],
    breathing: BREATH_PRESS,
    mistakes: [
      { title: 'Tirsaklarni yonga yoyish', why: 'Bilak va tirsak buraladi, yelka oldi zo‘riqadi.', fix: 'Tirsaklarni tanaga yaqin, orqaga yo‘naltiring.' },
      M_SAG,
      {
        title: 'Yarim amplituda',
        why: 'Triseps to‘liq ishlamaydi, kuch faqat yuqori qismda o‘sadi.',
        fix: 'Ko‘krak kaftlarga yaqinlashguncha tushing; qiyin bo‘lsa tizzada bajaring.',
      },
    ],
    benefits: [PUSH_BEN],
    safety: {
      risk: 1,
      why: 'O‘z vazni bilan, xavf past; kaftlar yaqin bo‘lgani uchun bilak va tirsakka yuk oddiy otjimaniyadan ko‘proq.',
      joints: [
        {
          at: 'wrist',
          how: 'Kaftlar yaqin va ichkariga burilgan — bilak orqaga bukilib, ichki tomoni zo‘riqadi.',
          mod: 'Kaftlarni biroz kengroq qo‘ying (tor otjimaniya) yoki skameykaga tayanib bajaring.',
        },
        ELBOW_PUSH,
      ],
      check: [PUSH_CHECK],
      stop: [S.wrist, S.elbow],
    },
  },

  'pseudo-planche-push-ups': {
    setup: [
      'Otjimaniya holatiga turing va kaftlarni barmoqlar oyoq tomonga qaraydigan qilib buring.',
      'Yelkalarni bilaklardan oldinga siljiting, kuraklarni bir-biridan uzoqlashtiring — yelka orqasi biroz dumaloq.',
    ],
    steps: [
      'Oldinga qiyalikni saqlab, tirsaklarni tanaga yaqin bukib pastga tushing.',
      'Tana to‘g‘ri chiziqda qolsin, tos osilmasin.',
      'Qiyalikni yo‘qotmasdan qo‘llar to‘g‘rilanguncha itaring.',
    ],
    cues: ['Qanchalik oldinga qiyalsangiz, shunchalik qiyin', 'Kichik qiyalikdan boshlab, haftama-hafta oshiring', 'Tirsaklar tanaga yaqin'],
    breathing: BREATH_PRESS,
    mistakes: [
      {
        title: 'Qiyalikni yo‘qotish',
        why: 'Yelkalar bilak ustiga qaytsa, mashq oddiy otjimaniyaga aylanadi.',
        fix: 'Butun takror davomida yelkalarni bilakdan oldinda ushlang.',
      },
      {
        title: 'Bilaklarni isitmaslik',
        why: 'Bilak va tirsak paylariga birdaniga katta yuk tushib, og‘riq beradi.',
        fix: 'Avval bilak aylanishlari va tayanib tebranish bilan 3–5 daqiqa isiting.',
      },
      M_SAG,
    ],
    benefits: [{ id: 'joints', text: 'Bilak, tirsak va yelka paylarini asta-sekin og‘ir yuklamaga tayyorlaydi.' }],
    safety: {
      risk: 2,
      why: 'Tana vaznining katta qismi oldinga qiyalikda bilak va tirsakka tushadi: tayyorgarliksiz bajarilsa bilak va bitseps payi zo‘riqadi.',
      joints: [
        {
          at: 'wrist',
          how: 'Kaftlar orqaga burilgan, yelkalar oldinda — bilak kuchli orqaga bukilgan holda yuk ko‘taradi.',
          mod: 'Qiyalikni kamaytiring, tutqichlar ushlab yoki mushtda bajaring.',
        },
        {
          at: 'elbow',
          how: 'Kaftlar orqaga burilgan holda tirsak ichki tomoni va bitseps payi cho‘ziladi.',
          mod: 'Qiyalikni kamaytiring, tirsaklarni keskin qulflamang.',
        },
      ],
      check: ['Bilaklarni 3–5 daqiqa isiting: aylanishlar va tayanib oldinga-orqaga tebranish.', PUSH_CHECK],
      stop: [S.wrist, S.elbow],
    },
  },

  'spiderman-push-up': {
    setup: ['Baland planka holatiga turing: kaftlar yelkadan biroz keng, tana boshdan tovongacha to‘g‘ri chiziq.'],
    steps: [
      'Ko‘krakni polga tushira boshlang va bir vaqtda bir oyoqni poldan uzing.',
      'Shu oyoq tizzasini yon tomondan yuqoriga, o‘sha tomondagi tirsakka torting — tos past.',
      'Itarib planka holatiga qayting va oyoqni joyiga qo‘ying.',
      'Keyingi takrorda boshqa oyoq bilan bajaring.',
    ],
    cues: ['Tos bir sathda: ko‘tarilmasin va osilmasin', 'Tortilgan oyoq polga tegmasin', 'Tirsaklar tanaga 45° atrofida'],
    breathing: BREATH_PRESS,
    mistakes: [
      {
        title: 'Tosni yuqoriga ko‘tarish',
        why: 'Qorin ishdan chiqadi: harakat oson ko‘rinadi, lekin samarasiz.',
        fix: 'Dumba va qorinni qotirib, tosni yelka sathida ushlang.',
      },
      M_SAG,
      {
        title: 'Shoshilib bajarish',
        why: 'Tizza tortish va tushish uyg‘unligi buziladi, yelka nazoratsiz yuklanadi.',
        fix: 'Pastga 2 soniyada tushing, tizzani silliq torting.',
      },
    ],
    benefits: [{ id: 'core', text: 'Ko‘krak bilan birga qiyshiq mushaklar va tos atrofi mushaklarini ishlatadi.' }],
    safety: {
      risk: 1,
      why: 'O‘z vazni bilan, xavf past; bir oyoq ko‘tarilganda tana burilishga intiladi — qorin nazorat qilsin.',
      joints: [WRIST_PUSH, SHOULDER_PUSH],
      check: [PUSH_CHECK],
      stop: [S.wrist, S.shoulder],
    },
  },

  'wall-push-ups': {
    setup: [
      'Devorga yuzlanib turing va kaftlarni yelka sathida, yelkadan biroz kengroq devorga qo‘ying.',
      'Oyoqlarni qo‘llar to‘liq to‘g‘rilanguncha orqaga suring.',
    ],
    steps: [
      'Tirsaklarni bukib, ko‘krakni devorga yaqinlashtiring.',
      'Tana boshdan tovongacha to‘g‘ri chiziqda qolsin.',
      'Kaftlar bilan devorni itarib, boshlang‘ich holatga qayting.',
    ],
    cues: ['Oyoqlar devordan qanchalik uzoq bo‘lsa, shunchalik qiyin', 'Tirsaklar yonga to‘g‘ri yoyilmasin', 'Otjimaniyaga tayyorgarlik uchun eng yaxshi boshlanish'],
    breathing: BREATH_PRESS,
    mistakes: [
      { title: 'Tosni orqaga chiqarish', why: 'Tana bukiladi, ko‘krak kam ishlaydi.', fix: 'Dumba va qorinni qotirib, tanani to‘g‘ri tuting.' },
      {
        title: 'Boshni devorga cho‘zish',
        why: 'Bo‘yin zo‘riqadi, amplituda faqat ko‘rinishda katta bo‘ladi.',
        fix: 'Bosh tana bilan bir chiziqda, devorga ko‘krak yaqinlashsin.',
      },
      M_ELBOWS,
    ],
    benefits: [{ id: 'longevity', text: 'Har qanday yoshda boshlash mumkin: qo‘l va ko‘krak kuchini xavfsiz tiklaydi.' }],
    safety: {
      risk: 1,
      why: 'Eng yengil otjimaniya: tana vaznining kichik qismi qo‘llarga tushadi, xavf juda past.',
      joints: [],
      check: ['Poyabzal sirpanmasin, devor oldida bo‘sh joy bo‘lsin.'],
      stop: [S.shoulder],
    },
  },

  'wide-grip-push-ups': {
    setup: [
      'Baland planka holatiga turing: kaftlar yelkadan ancha keng, barmoqlar oldinga yoki biroz tashqariga.',
      'Qorin va dumbani qotiring — tana boshdan tovongacha to‘g‘ri chiziq.',
    ],
    steps: ['Tirsaklarni bukib, ko‘krakni polga yaqin tushiring.', 'Pastda bir lahza nazorat qiling.', 'Qo‘llar to‘g‘rilanguncha itarib qayting.'],
    cues: ['Keng qo‘yish ko‘krakni ko‘proq, trisepsni kamroq ishlatadi', 'Tirsaklar tanaga 45° atrofida', 'Tos osilmasin'],
    breathing: BREATH_PRESS,
    mistakes: [
      {
        title: 'Haddan tashqari keng qo‘yish',
        why: 'Yelka bo‘g‘imi noqulay holatda yuklanadi, amplituda qisqaradi.',
        fix: 'Kaftlarni yelkadan 1,5 barobar kengroq qo‘ying.',
      },
      M_SAG,
      M_ELBOWS,
    ],
    benefits: [PUSH_BEN],
    safety: {
      risk: 1,
      why: 'O‘z vazni bilan, xavf past; keng qo‘yishda yelkaga yuk oddiy otjimaniyadan biroz ko‘proq.',
      joints: [WRIST_PUSH, SHOULDER_PUSH],
      check: [PUSH_CHECK],
      stop: [S.wrist, S.shoulder],
    },
  },

  'balance-dome-push-up': {
    setup: [
      'BOSUni teskari ag‘daring — tekis tomoni yuqorida; kaftlarni platforma chetlariga yelka kengligida qo‘ying.',
      'Oyoqlarni orqaga qo‘yib baland planka holatiga turing — tana to‘g‘ri chiziqda.',
    ],
    steps: [
      'Qorinni qotirib, tirsaklarni bukib ko‘krakni platformaga tushiring.',
      'Ko‘krak platformadan biroz yuqorida to‘xtasin, tirsaklar tanaga 45° atrofida.',
      'Platformani tekis ushlab, qo‘llar to‘g‘rilanguncha itaring.',
    ],
    cues: ['Avval oddiy otjimaniyani o‘zlashtiring', 'Platforma bir tomonga qiyshaymasin', 'Nigoh qo‘llardan biroz oldinga'],
    breathing: BREATH_PRESS,
    mistakes: [
      { title: 'Platformani qiyshaytirish', why: 'Bir qo‘l ko‘proq yuklanadi, bilak buraladi.', fix: 'Sekinroq bajaring, ikki qo‘lga teng bosing.' },
      M_SAG,
      { title: 'Sirpanchiq polda bajarish', why: 'BOSU siljib ketsa, yuz bilan yiqilish mumkin.', fix: 'Sirpanmaydigan pol yoki gilamchada bajaring.' },
    ],
    benefits: [{ id: 'balance', text: 'Beqaror tayanch yelka barqarorlashtiruvchi mushaklari va qorinni ko‘proq ishlatadi.' }],
    safety: {
      risk: 2,
      why: 'Tayanch beqaror: BOSU qiyshaysa yoki siljisa, bilak buraladi yoki yiqilish mumkin.',
      joints: [
        { at: 'wrist', how: 'Platforma qiyshayganda bilak to‘satdan buraladi.', mod: 'Avval polda bajaring; og‘risa tutqichlar bilan oddiy otjimaniyaga qayting.' },
        SHOULDER_PUSH,
      ],
      check: ['BOSU sirpanmaydigan polda, tekis tomoni yuqorida va barqaror ekanini tekshiring.', 'Avval 15 ta oddiy otjimaniyani toza bajara oling.'],
      bail: 'Muvozanat yo‘qolsa tizzalarni polga tushiring — qo‘llarni platformada ushlab qolishga urinmang.',
      stop: [S.wrist, S.shoulder],
    },
  },

  'machine-chest-fly': {
    setup: [
      'O‘rindiqni dastalar ko‘krak o‘rtasi sathida bo‘ladigan qilib sozlang.',
      'Orqani suyanchiqqa bosib o‘tiring, dastalarni tirsaklar biroz bukilgan holda ushlang.',
    ],
    steps: [
      'Dastalarni silliq yoy bo‘ylab ko‘krak oldida birlashtiring.',
      'Birlashgan nuqtada ko‘krakni siqing.',
      'Nazorat bilan boshlang‘ich holatga qayting — og‘irlik bloki urilmasin.',
    ],
    cues: ['Qo‘llar bilan itarmang — ko‘krakni siqing', 'Tirsak burchagi butun harakatda bir xil', 'Orqada qo‘llar yelka chizig‘idan o‘tmasin'],
    breathing: 'Dastalarni birlashtirayotganda nafas chiqaring, ochayotganda nafas oling.',
    mistakes: [
      { title: 'O‘rindiq noto‘g‘ri balandlikda', why: 'Dastalar yelkadan yuqorida bo‘lsa, yelka oldi qisiladi.', fix: 'Dastalar ko‘krak o‘rtasi sathida bo‘lsin.' },
      { title: 'Blokni urib qaytarish', why: 'Yuk mushakdan tushib, yelka zarb bilan cho‘ziladi.', fix: 'Qaytishni 2–3 soniyada nazorat qiling.' },
      { title: 'Yelkalarni oldinga chiqarish', why: 'Ko‘krak o‘rniga yelka oldi ishlaydi.', fix: 'Kuraklarni suyanchiqqa bosib turing.' },
    ],
    benefits: [FLY_BEN],
    safety: {
      risk: 1,
      why: 'Trenajyor, yo‘nalish qotirilgan: xavf past; asosiy xato — o‘rindiq balandligi va orqaga haddan ortiq cho‘zilish.',
      joints: [
        {
          at: 'shoulder',
          how: 'Boshlang‘ich holatda qo‘llar yelka chizig‘idan orqaga o‘tsa, yelka oldi va ko‘krak payi haddan ortiq cho‘ziladi.',
          mod: 'Trenajyor cheklagichi bilan amplitudani kamaytiring, o‘rindiqni to‘g‘ri balandlikka qo‘ying.',
        },
      ],
      check: [C.stack, C.seat('dastalar ko‘krak o‘rtasi sathida')],
      stop: [S.pec, S.shoulder],
    },
  },

  'weighted-dips': {
    setup: [
      'Kamarga diskni zanjir bilan ilib, belga taqing — disk oyoqlar orasida osilib tursin.',
      'Brusya dastalarini ushlab, qo‘llarni to‘g‘rilab ko‘tariling; oyoqlar poldan uzilgan.',
    ],
    steps: [
      'Gavdani biroz oldinga qiyalatib, tirsaklarni bukib pastga tushing.',
      'Yelkalar tirsak sathidan biroz pastga tushganda to‘xtang.',
      'Kaftlar bilan dastalarni bosib, qo‘llar to‘g‘rilanguncha ko‘tariling.',
      'Oyoqlar jips, disk chayqalmasin.',
    ],
    cues: ['Yelkalar quloqlardan pastda', 'Yukni 2,5–5 kg qadam bilan qo‘shing', 'Oldinga qiyalik ko‘krakni, tik gavda trisepsni ko‘proq ishlatadi'],
    breathing: BREATH_PRESS,
    mistakes: [
      M_DIP_DEEP,
      { title: 'Diskning chayqalishi', why: 'Inersiya pastki nuqtada yelkani tortib, nazoratni buzadi.', fix: 'Oyoqlarni jips tuting, qorinni qotiring, sekin tushing.' },
      M_DIP_SHRUG,
    ],
    benefits: [BONE, STRENGTH],
    safety: {
      risk: 3,
      why: 'Tana vazni va qo‘shimcha yuk yelkaga eng noqulay holatda tushadi: pastda yelka chuqur cho‘zilgan, ko‘krak mushagi uzilishi ham uchraydi.',
      joints: [SHOULDER_DIP, WRIST_DIP],
      check: [
        'Avval tana vazni bilan 12–15 ta toza qo‘l bukishni bajara oling.',
        'Kamar, zanjir va karabin mahkamligini tekshiring.',
        'Brusya qimirlamasligini tekshiring.',
      ],
      bail: DIP_BAIL,
      failure: 'form',
      stop: [S.pec, S.shoulder, S.wrist],
    },
  },

  'straight-bar-dips': {
    setup: [
      'Past turnik yoki to‘g‘ri tayoqni yelkadan biroz kengroq ustdan ushlang.',
      'Sakrab qo‘llar to‘g‘ri tayanch holatiga chiqing: tayoq son oldida.',
    ],
    steps: [
      'Ko‘krakni tayoq ustiga oldinga qiyalatib, tirsaklarni orqaga yo‘naltirib buking.',
      'Tayoq yuqori ko‘krakka yaqinlashguncha yoki nazorat qila oladigan chuqurlikkacha tushing.',
      'Tayoqni pastga bosib, qo‘llar to‘g‘rilanguncha ko‘tariling.',
    ],
    cues: [
      'Tayoq oldingizda: tik tursangiz orqaga ag‘darilasiz — ko‘krakni oldinga qiyalating',
      'Qorinni qotiring, oyoqlar silkinmasin',
      'Brusyadan ko‘ra bilak va yelkaga og‘irroq — hajmni asta oshiring',
    ],
    breathing: BREATH_PRESS,
    mistakes: [
      {
        title: 'Gavdani tik ushlash',
        why: 'Og‘irlik markazi orqaga o‘tib, tayoqdan yiqilish mumkin.',
        fix: 'Pastga tushayotib ko‘krakni tayoq ustiga oldinga qiyalating.',
      },
      { title: 'Oyoqlarni silkitish', why: 'Inersiya nazoratni buzadi, yelka zarb bilan yuklanadi.', fix: 'Qorinni qotirib, oyoqlarni jips tuting.' },
      M_DIP_DEEP,
    ],
    benefits: [BONE],
    safety: {
      risk: 2,
      why: 'Tana vazni bilak va yelkaga noqulay burchakda tushadi; muvozanat yo‘qolsa tayoqdan orqaga yiqilish mumkin.',
      joints: [
        {
          at: 'wrist',
          how: 'Tayoq oldingizda — bilak brusyadagidan ko‘proq orqaga bukiladi.',
          mod: 'Avval brusyada bajaring; tayoqni kaft asosiga qo‘ying.',
        },
        SHOULDER_DIP,
      ],
      check: ['Tayoq mahkam va qimirlamasligini tekshiring; ostida yumshoq pol bo‘lsin.', 'Avval brusyada 10 ta toza qo‘l bukishni bajara oling.'],
      bail: 'Ko‘tara olmasangiz tayoqni qo‘yib yuborib, oyoq bilan oldinga tushing.',
      stop: [S.wrist, S.shoulder],
    },
  },

  'banded-push-up': {
    setup: [
      'Lentani ustki orqaga, bo‘yindan pastroq, kuraklar ustidan o‘tkazing; uchlarini har kaft ostida polga bosing.',
      'Baland planka holatiga turing: kaftlar yelkadan biroz keng, tana to‘g‘ri chiziqda.',
    ],
    steps: [
      'Tirsaklarni tanaga 45° burchakda bukib, ko‘krakni polga tushiring.',
      'Lenta qarshiligiga qarshi qo‘llar to‘g‘rilanguncha itaring.',
      'Butun takror davomida qorinni qotirib, tosni bir sathda ushlang.',
    ],
    cues: ['Yengil lentadan boshlang — qarshilik tepada eng katta', 'Lenta kuraklar ustida, bo‘yinda emas', 'Tanani bir butun planka kabi harakatlantiring'],
    breathing: BREATH_PRESS,
    mistakes: [
      {
        title: 'Lentaning bo‘yinga sirg‘alishi',
        why: 'Bo‘yin qisiladi, lenta sakrab yuzga urilishi mumkin.',
        fix: 'Lentani kuraklar ustiga qo‘yib, uchlarini kaftlar bilan mahkam bosing.',
      },
      { title: 'Juda kuchli lenta', why: 'Tepada qo‘llar to‘g‘rilanmaydi, tana bukiladi.', fix: 'Yengilroq lenta oling yoki tizzada bajaring.' },
      M_SAG,
    ],
    benefits: [{ id: 'bone', text: 'Uyda ham ko‘krak va trisepsga og‘irlashtirilgan yuklama beradi.' }],
    safety: {
      risk: 1,
      why: 'O‘z vazni va lenta: xavf past; lenta kaft ostidan chiqib ketsa yuzga urilishi mumkin.',
      joints: [WRIST_PUSH, SHOULDER_PUSH],
      check: [C.band, 'Lenta uchlarini kaft ostida mahkam bosing.'],
      stop: [S.wrist, S.shoulder],
    },
  },

  'ring-dips': {
    setup: [
      'Halqalarni ko‘krak balandligida osing, ushlab qo‘llarni to‘g‘rilagan holda tayanch holatiga chiqing.',
      'Halqalarni tanaga yaqin tuting, yelkalar pastda.',
    ],
    steps: [
      'Tirsaklarni bukib, yelkalar tirsak sathiga tushguncha pastga tushing.',
      'Halqalarni tanaga yaqin ushlab, qo‘llar to‘g‘rilanguncha ko‘tariling.',
      'Tepada halqalarni biroz tashqariga burang.',
    ],
    cues: ['Halqalar tanaga yopishib tursin — tarqalib ketmasin', 'Pastga sekin, nazorat bilan', 'Tepada qo‘llar to‘liq to‘g‘ri, yelkalar pastda'],
    breathing: BREATH_PRESS,
    mistakes: [
      {
        title: 'Halqalarning tarqalib ketishi',
        why: 'Qo‘llar yonga ketsa, yelka bo‘g‘imi to‘satdan zo‘riqadi.',
        fix: 'Halqalarni tanaga bosib turing, amplitudani qisqartiring.',
      },
      M_DIP_DEEP,
      M_DIP_SHRUG,
    ],
    benefits: [{ id: 'joints', text: 'Yelka atrofidagi barqarorlashtiruvchi mushaklarni kuchli ishlatadi.' }],
    safety: {
      risk: 3,
      why: 'Beqaror halqalarda butun tana vazni yelkaga tushadi: halqalar tarqalsa yelka to‘satdan zo‘riqadi, pastki nuqta eng xavfli.',
      joints: [SHOULDER_DIP],
      check: [RINGS_CHECK, 'Avval brusyada 10 ta toza qo‘l bukish va halqalarda 30 soniya tayanib turishni o‘zlashtiring.'],
      bail: DIP_BAIL,
      failure: 'form',
      stop: [S.pec, S.shoulder],
    },
  },

  'ring-push-up': {
    setup: ['Halqalarni poldan biroz yuqoriga tushiring.', 'Halqalarni ushlab, qo‘llar to‘g‘ri holda planka holatiga turing.'],
    steps: [
      'Tirsaklarni tanaga yaqin bukib, ko‘krakni halqalarga tushiring.',
      'Qo‘llar to‘g‘rilanguncha itarib qayting.',
      'Tepada halqalarni biroz tashqariga burang.',
    ],
    cues: ['Qorinni qattiq qotiring — halqa har qanday tebranishni kuchaytiradi', 'Halqalar tanaga yaqin, tarqalmasin', 'Qiyin bo‘lsa tizzada bajaring'],
    breathing: BREATH_PRESS,
    mistakes: [
      {
        title: 'Halqalarning tarqalib ketishi',
        why: 'Qo‘llar yonga ketsa, yelka va ko‘krak payi to‘satdan cho‘ziladi.',
        fix: 'Halqalarni tanaga yaqin ushlang, sekin tushing.',
      },
      M_SAG,
      M_HURRY,
    ],
    benefits: [{ id: 'joints', text: 'Beqaror tayanch yelka barqarorlashtiruvchi mushaklarini kuchaytiradi.' }],
    safety: {
      risk: 2,
      why: 'Halqalar beqaror: qo‘llar tarqalsa yelka to‘satdan zo‘riqadi.',
      joints: [
        {
          at: 'shoulder',
          how: 'Halqalar yonga tarqalganda yelka oldi va ko‘krak payi to‘satdan cho‘ziladi.',
          mod: 'Halqalarni balandroq osing (qiyalik osonlashtiradi) yoki tizzada bajaring.',
        },
      ],
      check: [RINGS_CHECK],
      stop: [S.shoulder, S.pec],
    },
  },

  'stability-ball-push-up': {
    setup: [
      'Fitbol oldida tiz cho‘king, qo‘llarni polga qo‘yib, boldirlarni fitbol ustiga chiqaring.',
      'Kaftlar yelka ostida, tana baland plankada to‘g‘ri chiziqda.',
    ],
    steps: [
      'Qorinni qattiq qotiring — fitbol yonga dumalashga intiladi.',
      'Tirsaklarni bukib, ko‘krakni polga tushiring.',
      'Fitbolni qimirlatmasdan qo‘llar to‘g‘rilanguncha itaring.',
    ],
    cues: ['Boldirlar fitbolda — osonroq, faqat oyoq uchlari — ancha qiyin', 'Fitbol yonga ketsa, sekinlashing', 'Tos osilmasin'],
    breathing: BREATH_PRESS,
    mistakes: [
      M_SAG,
      {
        title: 'Fitbolning yonga dumalashi',
        why: 'Tana buriladi, yelka va bel qiyshiq yuklanadi.',
        fix: 'Qorinni qotirib, sekinroq bajaring; boldirlarni fitbolga qo‘ying.',
      },
      { title: 'Juda tez boshlash', why: 'Muvozanat yo‘qolib, yuz bilan yiqilish mumkin.', fix: 'Avval fitbolda planka ushlashni o‘rganing.' },
    ],
    benefits: [{ id: 'core', text: 'Fitbol qorin va tana barqarorligini oddiy otjimaniyadan ko‘proq ishlatadi.' }],
    safety: {
      risk: 2,
      why: 'Oyoqlar beqaror fitbolda: muvozanat yo‘qolsa yon tomonga yoki yuz bilan yiqilish mumkin.',
      joints: [
        WRIST_PUSH,
        {
          at: 'lowerBack',
          how: 'Qorin charchaganda tos osilib, bel ko‘prikdek egiladi.',
          mod: 'Boldirlarni fitbolga qo‘ying, takrorlarni kamaytiring yoki oddiy otjimaniyaga qayting.',
        },
      ],
      check: ['Fitbol to‘g‘ri damlangan va sirpanmaydigan polda; atrofda bo‘sh joy bo‘lsin.'],
      bail: 'Muvozanat yo‘qolsa oyoqlarni fitboldan polga tushiring.',
      stop: [S.wrist, S.back],
    },
  },

  'stability-ball-push-up-hands-on-ball': {
    setup: [
      'Ikki kaftni fitbol ustiga yelkadan biroz kengroq qo‘ying.',
      'Oyoqlarni orqaga qo‘yib, qo‘llar to‘g‘ri planka holatiga turing — tana to‘g‘ri chiziqda.',
    ],
    steps: [
      'Qorinni qotirib, fitbolni qo‘llar ostida qimirlatmay ushlang.',
      'Tirsaklarni bukib, ko‘krakni fitbolga nazorat bilan tushiring.',
      'Fitbolni dumalatmasdan qo‘llar to‘g‘rilanguncha itaring.',
    ],
    cues: ['Sekin va ongli bajaring — tebranishga qarshi turing', 'Tirsaklar tanaga 45° atrofida', 'Tos osilmasin va ko‘tarilmasin'],
    breathing: BREATH_PRESS,
    mistakes: [
      {
        title: 'Fitbolning dumalab ketishi',
        why: 'Qo‘llar ajralib, yuz bilan yiqilish mumkin.',
        fix: 'Kaftlarni fitbol yonlariga qattiq bosing, sekin bajaring.',
      },
      M_SAG,
      M_HURRY,
    ],
    benefits: [{ id: 'balance', text: 'Beqaror tayanch yelka barqarorlashtiruvchilari va qorinni ko‘proq ishlatadi.' }],
    safety: {
      risk: 2,
      why: 'Qo‘llar beqaror fitbolda: fitbol dumalasa yuz bilan yiqilish mumkin.',
      joints: [
        { at: 'wrist', how: 'Fitbol qiyshayganda bilak to‘satdan buraladi.', mod: 'Avval qiya otjimaniyani (skameykaga tayanib) o‘zlashtiring.' },
        SHOULDER_PUSH,
      ],
      check: ['Fitbolni devorga tirab qo‘ying — u oldinga dumalab ketmasin.', 'Fitbol to‘g‘ri damlangan va sirpanmaydigan polda bo‘lsin.'],
      bail: 'Muvozanat yo‘qolsa qo‘llarni fitboldan olib, polga yoki tizzaga tayaning.',
      stop: [S.wrist, S.shoulder],
    },
  },

  'trx-chest-press': {
    setup: [
      'TRX dastalarini boldir o‘rtasi balandligiga tushiring.',
      'Mahkamlash nuqtasiga orqa qilib turing, dastalarni qo‘llar to‘g‘ri holda ko‘krak oldida ushlang.',
      'Oldinga qiyalab planka holatiga o‘ting — tana boshdan tovongacha to‘g‘ri.',
    ],
    steps: [
      'Tirsaklarni bukib, ko‘krakni qo‘llar orasiga tushiring — lentalar tarang qolsin.',
      'Qo‘llar to‘g‘rilanguncha itarib, ko‘krakni siqing.',
      'Tana butun harakat davomida qotirilgan planka holatida.',
    ],
    cues: [
      'Oyoqlarni mahkamlash nuqtasi tomon sursangiz — tana gorizontalroq va qiyinroq',
      'Pastga sekin tushing',
      'Tirsaklar biroz tashqariga va orqaga, keng yoyilmasin',
    ],
    breathing: BREATH_PRESS,
    mistakes: [
      {
        title: 'Lentalarning bo‘shashi',
        why: 'Pastda lenta bo‘shasa, tana tushib ketadi va yelka zarb bilan cho‘ziladi.',
        fix: 'Butun harakatda lentalarni tarang ushlang.',
      },
      M_SAG,
      {
        title: 'Qo‘llarni juda keng ochish',
        why: 'Yelka oldi va ko‘krak payi haddan ortiq cho‘ziladi.',
        fix: 'Dastalar ko‘krak yonida, tirsaklar tanaga 45° atrofida.',
      },
    ],
    benefits: [{ id: 'core', text: 'Osma lentalarda itarish qorin va yelka barqarorligini birga mashq qildiradi.' }],
    safety: {
      risk: 1,
      why: 'O‘z vazni bilan, qiyalikni o‘zingiz tanlaysiz: xavf past; asosiy xato — lenta bo‘shab tana tushib ketishi.',
      joints: [
        {
          at: 'shoulder',
          how: 'Pastda dastalar ko‘krakdan orqaga o‘tsa, yelka oldi haddan ortiq cho‘ziladi.',
          mod: 'Tikroq turing (osonroq) va amplitudani ko‘krak sathida to‘xtating.',
        },
      ],
      check: ['TRX mahkamlash nuqtasi va karabin mustahkamligini tekshiring.', 'Ikkala dasta bir xil uzunlikda bo‘lsin.'],
      stop: [S.shoulder, S.pec],
    },
  },
};
