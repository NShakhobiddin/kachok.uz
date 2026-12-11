// Data: RepDB (repdb.co). Katalog 23-guruh matnlari: olimpik ko‘tarishlar va sakrash (docs/mashqlar-katalogi-tz.md, 3.2 va 8-bo‘limlar).
import type { BenefitId, Mistake } from '../../types';
import { C, S } from '../safetyText';
import type { JointRisk } from '../safety';
import {
  BACK_HINGE_LIGHT,
  BREATH_STEADY,
  DB_OH_BAIL,
  KB_BACK,
  KB_CLEAN_WRIST,
  KB_DROP,
  KB_HANDLE,
  KB_OH_BAIL,
  KB_SPACE,
  M_ARCH,
  M_KB_ARMS,
  M_KB_BANG,
  M_KB_WRIST,
  M_LUNGE_KNEE,
  M_PP_LEAN,
  M_ROUND,
  M_SAG,
  OHP_BEN,
  OHP_BONE,
  OHP_RACK,
  OVERHEAD_OK,
  PUSH_CHECK,
  SHOULDER_DB_OH,
  SHOULDER_OHP,
  SHOULDER_PUSH,
  SPLIT_BAL_BEN,
  SWING_BREATH,
  UNI_CORE_BEN,
} from './common';
import type { CatText } from './types';

type Benefit = { id: BenefitId; text: string };

/* ---------- Shtanga: klin, yulqish, jerk ---------- */
const OLY_FLOOR = 'Platforma yoki rezina pol va rezina (bamper) disklar; atrofda 2 m bo‘sh joy — shtangani tashlab yuborish mumkin bo‘lsin.';
const OLY_LEARN = 'Texnikani avval tayoq yoki bo‘sh grif bilan, imkon bo‘lsa murabbiy nazoratida o‘rganing.';
const OLY_BREATH = 'Har takrordan oldin nafas olib qorinni qotiring, ko‘tarish davomida ushlab turing; shtangani qabul qilib, tik turgach chiqaring.';
const BREATH_JERK = 'Yelkada nafas olib qorinni qotiring, cho‘kish va turtkida ushlab turing; tepada qotgach nafas chiqaring.';
const CLEAN_BAIL = 'Shtangani ushlay olmasangiz qo‘yib yuboring: u oldinga tushsin, siz orqaga cheking. Qo‘l yoki tizza bilan ushlab qolishga urinmang.';
const OH_BAIL =
  'Tepada muvozanat yo‘qolsa shtangani qo‘yib yuboring: oldinga ketsa — orqaga, orqaga ketsa — oldinga chiqib keting. Bukik qo‘llar bilan ushlab qolmang.';
const HANG_SETUP = [
  'Shtangani ramadan olib, yelka kengligida ustdan ushlab tik turing — shtanga sonlarda.',
  'Oyoqlar tos kengligida, qo‘llar to‘g‘ri, qorin qotgan.',
];
const HANG_DIP = 'Tosni orqaga olib, bel tekis holda shtangani tizzadan biroz yuqorigacha tushiring.';
const SNATCH_SETUP = [
  'Shtanga oyoq panjalari o‘rtasi ustida; keng (yulqish) ushlash: tik turganda shtanga chov sathida bo‘ladi.',
  'Oyoqlar tos kengligida, bel tekis, ko‘krak oldinga, yelkalar shtangadan biroz oldinda.',
];
const JERK_SETUP = [
  'Shtangani ramadan yelka kengligida ushlab, yelka oldiga qo‘ying — tirsaklar shtangadan biroz oldinda.',
  'Oyoqlar tos kengligida, qorin va dumba qotgan.',
];
const OLY_BACK: JointRisk = {
  at: 'lowerBack',
  how: 'Poldan tortishda bel dumaloqlansa yoki shtanga tanadan uzoqlashsa, bel disklari keskin yuklanadi.',
  mod: 'Yengil vazn, tizza ustidan boshlang; og‘riq bo‘lsa — rumincha tortish yoki tos ko‘tarish.',
};
const RACK_WRIST: JointRisk = {
  at: 'wrist',
  how: 'Shtanga yelkada qabul qilinganda bilak orqaga kuchli bukiladi; harakatchanlik yetmasa bilak va tirsak zo‘riqadi.',
  mod: 'Shtangani barmoqlarda ushlang, ushlashni biroz kengaytiring, tirsaklarni baland ko‘taring; og‘risa — gantel bilan klin.',
};
const CATCH_KNEE: JointRisk = {
  at: 'knee',
  how: 'Chuqur o‘tirishda qabul qilinganda tizzalar ichkariga qulasa yoki pastda keskin «sakrasa», tizza paylari zo‘riqadi.',
  mod: 'Yarim o‘tirib qabul qiling, tizzalar oyoq uchi yo‘nalishida; chuqurlik og‘riqsiz bo‘lsin.',
};
const SNATCH_SHOULDER: JointRisk = {
  at: 'shoulder',
  how: 'Keng ushlab tepada qabul qilish yelkadan to‘liq va barqaror harakatchanlik talab qiladi; yetmasa yuk yelka bo‘g‘imiga tushadi.',
  mod: 'Tayoq bilan tepada o‘tirishni og‘riqsiz bajara olguncha shtangaga o‘tmang; og‘risa — klin yoki tos bilan tortish.',
};
const JERK_KNEE: JointRisk = {
  at: 'knee',
  how: 'Qabulda oyoq tez cho‘kib yukni oladi; old tizza ichkariga qulasa yoki oyoq uchidan oshib ketsa zo‘riqadi.',
  mod: 'Yengil yuk, qisqaroq qadam; og‘riq bo‘lsa — turtkili jim.',
};
const M_OLY_ARMS: Mistake = {
  title: 'Qo‘l bilan erta tortish',
  why: 'Oyoq va tos kuchi ishlatilmay qoladi, shtanga sekin ko‘tariladi; tirsak va bilak zo‘riqadi.',
  fix: 'Qo‘llar to‘g‘ri — avval oyoq va tos keskin yozilsin, keyin ostiga tushing.',
};
const M_OLY_AWAY: Mistake = {
  title: 'Shtanga tanadan uzoqlashadi',
  why: 'Yuk oldinga ketib, bel zo‘riqadi va qabul beqaror bo‘ladi.',
  fix: 'Shtangani son va tos bo‘ylab «sirpantirib» olib chiqing.',
};
const M_OLY_EARLY: Mistake = {
  title: 'Ostiga erta tushish',
  why: 'Oyoq va tos to‘liq yozilmaydi — shtanga yetarli balandlikka chiqmaydi.',
  fix: 'Avval to‘liq yoziling (oyoq uchigacha), keyin shtanga ostiga tushing.',
};
const M_RACK_ELBOW: Mistake = {
  title: 'Tirsaklar pastda qabul',
  why: 'Shtanga yelkadan sirg‘alib, og‘irlik bilak va tirsakka tushadi.',
  fix: 'Qabulda tirsaklarni tez oldinga va tepaga chiqaring.',
};
const M_OH_SOFT: Mistake = {
  title: 'Tepada qo‘llar bukik',
  why: 'Yuk mushaklarga tushadi — tepada ushlab bo‘lmay, qulashi mumkin.',
  fix: 'Qabul paytida qo‘llarni to‘liq qulflang, yuk quloq ustida.',
};
const M_JERK_PRESS: Mistake = {
  title: 'Qo‘l bilan jimga aylantirish',
  why: 'Oyoq turtkisi ishlatilmaydi — yelka tez charchaydi, og‘ir yuk chiqmaydi.',
  fix: 'Qisqa cho‘kib, oyoq bilan keskin turtki bering va yuk ostiga tushing.',
};
const M_SPLIT_NARROW: Mistake = {
  title: 'Oyoqlar bir chiziqda',
  why: 'Tayanch tor — yuk yonga og‘ib, muvozanat yo‘qoladi.',
  fix: 'Oyoqlarni ajratganda tos kengligini saqlang — xuddi ikki relsda turgandek.',
};
const OLY_POWER: Benefit = { id: 'longevity', text: 'Butun tananing tezkor kuchini oshiradi — u yosh bilan oddiy kuchdan tezroq kamayadi.' };
const OLY_BONE: Benefit = { id: 'bone', text: 'Og‘ir va tez yuklama son, umurtqa va bilak suyaklarini mustahkamlaydi.' };
const OLY_MET: Benefit = { id: 'metabolic', text: 'Butun tana bitta harakatda — qisqa vaqtda ko‘p mushak va energiya ishlatiladi.' };
const OH_MOB_BEN: Benefit = { id: 'joints', text: 'Yelka, ko‘krak umurtqasi va tos harakatchanligini, tepada barqarorlikni oshiradi.' };

/* ---------- Gantel va girya ---------- */
const BREATH_POP = 'Pastda nafas oling, tos keskin yozilganda nafas chiqaring.';
const BREATH_KB_JERK = 'Har cho‘kish va turtkida nafas chiqaring, tayanch holatida nafas oling — setni nafas ushlab o‘tkazmang.';
const DB_SPACE = 'Atrofda 2 m bo‘sh joy — gantel tushsa hech kimga tegmaydi.';
const KB_RACK = 'Ikki giryani yelka oldidagi tayanch holatida ushlang: girya bilak ustida, tirsaklar pastda va tanaga yaqin.';
const KB_ONE_FIRST = 'Avval bitta girya bilan yulqishni o‘zlashtiring.';
const KB_OH_SHOULDER: JointRisk = {
  at: 'shoulder',
  how: 'Tepada qulflash yelkadan to‘liq harakatchanlik talab qiladi; yetmasa yoki girya yoy chizib tushsa, yelka zo‘riqadi.',
  mod: 'Bitta yengil girya bilan o‘rganing; og‘risa — girya bilan klin.',
};
const M_DB_ARC: Mistake = {
  title: 'Gantel yoy chizadi',
  why: 'Yuk tanadan uzoqlashib, yelka va bel zo‘riqadi.',
  fix: 'Gantelni tana bo‘ylab tik yo‘lda olib chiqing.',
};
const KB_HEART: Benefit = { id: 'heart', text: 'Yurak urishini tez oshiradi — qisqa intervalli mashg‘ulotlar uchun.' };

/* ---------- Sakrash ---------- */
const PLYO_FLOOR = 'Sirpanmaydigan, biroz yumshoq pol (gilam yoki rezina qoplama); krossovka bog‘langan.';
const PLYO_FRESH = 'Sakrashlarni mashg‘ulot boshida, charchamasdan bajaring; sifat tushsa — set tugadi.';
const JUMP_BREATH = 'Cho‘kishda nafas oling, sakrayotganda keskin chiqaring.';
const KNEE_JUMP: JointRisk = {
  at: 'knee',
  how: 'Qo‘nishda tizzalar ichkariga qulasa yoki tik oyoqda qattiq qo‘nilsa, tizza paylari va meniskka zarba tushadi.',
  mod: 'Pastroq va qisqaroq sakrang, har qo‘nishda to‘xtab turing; og‘riq bo‘lsa — sakrashsiz o‘tirib-turish yoki hamla.',
};
const M_LAND_STIFF: Mistake = {
  title: 'Tik oyoqda qattiq qo‘nish',
  why: 'Zarba tizza va umurtqaga o‘tadi.',
  fix: 'Oyoq panjasidan qo‘nib, tos va tizzani bukib yumshating.',
};
const M_LAND_VALGUS: Mistake = {
  title: 'Qo‘nishda tizzalar ichkariga',
  why: 'Tizza paylariga yonlama zarba tushadi.',
  fix: 'Tizzalarni oyoq uchi yo‘nalishida tuting, sakrashni qisqartiring.',
};
const M_POGO_KNEE: Mistake = {
  title: 'Tizzani bukib sakrash',
  why: 'Mashq o‘tirib sakrashga aylanadi — boldir va pay «prujina» bo‘lib ishlamaydi.',
  fix: 'Tizzalar deyarli to‘g‘ri — faqat to‘piqdan sakrang.',
};
const M_POGO_HEEL: Mistake = {
  title: 'Tovonga tushish',
  why: 'Zarba tovon va tizzaga o‘tadi, sakrash sekinlashadi.',
  fix: 'Faqat oyoq panjasining old qismida qo‘nib, darhol qayting.',
};
const JUMP_POWER: Benefit = { id: 'longevity', text: 'Tezkor kuch — sakrash, yugurish va yiqilishni to‘xtatish uchun zarur; yosh bilan oddiy kuchdan tezroq kamayadi.' };
const JUMP_BONE: Benefit = { id: 'bone', text: 'Sakrash zarbasi son, boldir va oyoq kafti suyaklarini mustahkamlaydi.' };
const ACHILLES_BEN: Benefit = { id: 'joints', text: 'Axill payi va to‘piqni mustahkamlaydi — yugurish va sakrashga tayyorlaydi.' };

export const TEXT: Record<string, CatText> = {
  clean: {
    setup: [
      'Oyoqlar tos kengligida, shtanga oyoq panjalari o‘rtasi ustida, boldirga yaqin.',
      'Shtangani tizzalardan biroz kengroq ustdan ushlang; bel tekis, yelkalar shtangadan biroz oldinda.',
    ],
    steps: [
      'Shtangani poldan oyoq kuchi bilan uzing — bel burchagi o‘zgarmaydi, shtanga tanaga yaqin.',
      'Shtanga son o‘rtasiga yetganda tos, tizza va to‘piqni keskin yozib, yelkalarni qising.',
      'Qo‘llar bilan o‘zingizni shtanga ostiga torting va o‘tirgan holatga tushing.',
      'Tirsaklarni tez oldinga chiqarib, shtangani yelka oldida qabul qiling.',
      'Shtangani yelkada ushlab tik turing, so‘ng nazorat bilan songa va polga tushiring.',
    ],
    cues: ['Shtanga tanaga yaqin — son bo‘ylab sirpanadi', 'Avval oyoq va tos to‘liq yoziladi, keyin ostiga tushiladi', 'Qabulda tirsaklar baland'],
    breathing: OLY_BREATH,
    mistakes: [M_OLY_ARMS, M_OLY_AWAY, M_RACK_ELBOW],
    benefits: [OLY_POWER, OLY_BONE],
    safety: {
      risk: 3,
      why: 'Og‘ir shtanga juda tez harakatlanadi va ostiga tushib qabul qilinadi: bel dumaloqlansa yoki qabul xato bo‘lsa — bel, bilak va tizza jarohati.',
      joints: [OLY_BACK, RACK_WRIST],
      check: [OLY_FLOOR, OLY_LEARN, C.collars],
      bail: CLEAN_BAIL,
      failure: 'form',
      stop: [S.back, S.wrist, S.knee],
    },
  },
  'clean-and-jerk': {
    setup: [
      'Oyoqlar tos kengligida, shtanga oyoq panjalari o‘rtasi ustida; ustdan, tizzalardan biroz kengroq ushlang.',
      'Bel tekis, ko‘krak oldinga, yelkalar shtangadan biroz oldinda.',
    ],
    steps: [
      'Klin: shtangani poldan oyoq va tos turtkisi bilan ko‘tarib, ostiga tushing va yelka oldida qabul qiling.',
      'Tik turing, nafasni yangilang va oyoqlarni tos kengligida qayta joylang.',
      'Gavdani tik ushlab, tizzalarni qisqa bukib cho‘king va oyoq bilan keskin itarib, shtangani tepaga uchiring.',
      'Shtanga ostiga yarim cho‘kib kiring — qo‘llar shu zahoti to‘liq qulflansin.',
      'Tik turib, shtangani tepada 1–2 soniya ushlang, so‘ng nazorat bilan tushiring.',
    ],
    cues: ['Ikki alohida qism — klindan keyin to‘xtab, holatni tiklang', 'Jerkni oyoq boshlaydi, qo‘llar tugatadi', 'Tepada shtanga quloq ustida, qo‘llar qulflangan'],
    breathing: 'Klin oldidan nafas olib qorinni qotiring; yelkada nafasni yangilab, jerkdan keyin tik turgach chiqaring.',
    mistakes: [M_OLY_ARMS, M_JERK_PRESS, M_OH_SOFT],
    benefits: [OLY_POWER, OLY_BONE],
    safety: {
      risk: 3,
      why: 'Eng murakkab ko‘tarishlardan: shtanga poldan bosh ustigacha ikki bosqichda tez chiqadi — bel, yelka, bilak va tizza bir mashqda yuklanadi.',
      joints: [OLY_BACK, SHOULDER_OHP],
      check: [OLY_FLOOR, OLY_LEARN, C.collars],
      bail: OH_BAIL,
      failure: 'form',
      stop: [S.back, S.shoulder, S.knee],
    },
  },
  'hang-clean': {
    setup: HANG_SETUP,
    steps: [
      HANG_DIP,
      'Tos, tizza va to‘piqni keskin yozib, yelkalarni qising — shtanga tanaga yaqin ko‘tariladi.',
      'Qo‘llar bilan o‘zingizni shtanga ostiga torting va to‘liq o‘tirgan holatga tushing.',
      'Tirsaklarni tez oldinga chiqarib, shtangani yelka oldida qabul qiling.',
      'O‘tirishdan tik turing, so‘ng shtangani nazorat bilan sonlarga tushiring.',
    ],
    cues: ['Tizza ustigacha — tos orqaga, bel tekis', 'Avval to‘liq yozilish, keyin ostiga tushish', 'Shtanga yelkaga «qo‘nadi» — qo‘lda ushlamaysiz'],
    breathing: OLY_BREATH,
    mistakes: [M_OLY_ARMS, M_OLY_AWAY, M_RACK_ELBOW],
    benefits: [OLY_POWER, OLY_MET],
    safety: {
      risk: 3,
      why: 'Shtanga tez ko‘tarilib, chuqur o‘tirishda yelkada qabul qilinadi: qabul xato bo‘lsa bilak va tizza, tortishda bel dumaloqlansa — bel zo‘riqadi.',
      joints: [RACK_WRIST, CATCH_KNEE],
      check: [OLY_FLOOR, OLY_LEARN, C.collars],
      bail: CLEAN_BAIL,
      failure: 'form',
      stop: [S.back, S.wrist, S.knee],
    },
  },
  'hang-power-clean': {
    setup: HANG_SETUP,
    steps: [
      HANG_DIP,
      'Oyoq va tosni keskin yozing, so‘ng yelkalarni qisib, shtangani tanaga yaqin yuqoriga torting.',
      'Tirsaklarni tez oldinga chiqarib, shtangani yarim o‘tirishda yelka oldida qabul qiling — son polga paralleldan yuqorida.',
      'Tik turing, so‘ng shtangani nazorat bilan sonlarga qaytaring.',
    ],
    cues: ['Qabul baland — son polga parallel bo‘lmaydi', 'Oyoq va tos boshlaydi, qo‘llar faqat yo‘naltiradi', 'Bel tekis — tos bilan bukiling'],
    breathing: OLY_BREATH,
    mistakes: [M_OLY_ARMS, M_RACK_ELBOW, M_ROUND],
    benefits: [OLY_POWER, OLY_MET],
    safety: {
      risk: 3,
      why: 'Shtanga tez sur’atda yelkaga chiqadi: tortishda bel dumaloqlansa — bel, qabulda tirsaklar pastda qolsa — bilak zo‘riqadi.',
      joints: [OLY_BACK, RACK_WRIST],
      check: [OLY_FLOOR, OLY_LEARN, C.collars],
      bail: CLEAN_BAIL,
      failure: 'form',
      stop: [S.back, S.wrist],
    },
  },
  'hang-snatch': {
    setup: [
      'Keng (yulqish) ushlash bilan tik turing: shtanga chov sathida, oyoqlar tos kengligida.',
      'Qo‘llar to‘g‘ri, yelkalar shtanga ustida, qorin qotgan.',
    ],
    steps: [
      HANG_DIP,
      'Tos, tizza va to‘piqni keskin yozib, yelkalarni qising — shtanga tanaga yaqin uchadi.',
      'O‘zingizni shtanga ostiga torting va uni qulflangan qo‘llarda o‘tirib qabul qiling.',
      'Shtangani bosh ustida ushlab, o‘tirishdan tik turing.',
      'Shtangani nazorat bilan sonlarga tushiring va holatni tiklang.',
    ],
    cues: ['Shtanga tanaga yaqin — chovdan yuqoriga «sakraydi»', 'Qabulda qo‘llar darhol qulflanadi', 'Avval tayoq bilan — yelka va tos harakatchanligi yetsin'],
    breathing: OLY_BREATH,
    mistakes: [M_OLY_AWAY, M_OH_SOFT, M_OLY_EARLY],
    benefits: [OLY_POWER, OH_MOB_BEN],
    safety: {
      risk: 3,
      why: 'Shtanga bitta tez harakatda bosh ustiga chiqib, keng ushlashda o‘tirib qabul qilinadi: yelka harakatchanligi yetmasa yoki muvozanat yo‘qolsa — yelka va bel jarohati.',
      joints: [SNATCH_SHOULDER, OLY_BACK],
      check: [OLY_FLOOR, OLY_LEARN, C.collars],
      bail: OH_BAIL,
      failure: 'form',
      stop: [S.shoulder, S.back, S.wrist],
    },
  },
  'muscle-snatch': {
    setup: SNATCH_SETUP,
    steps: [
      'Shtangani poldan oyoq kuchi bilan uzing va tanaga yaqin ko‘taring.',
      'Shtanga son yuqorisiga yetganda tosni keskin yozib, yelkalarni qising.',
      'Tirsaklarni baland va yonga chiqarib, shtangani yuqoriga torting.',
      'Tirsaklarni ostiga aylantirib, shtangani tepada to‘g‘ri qo‘llarda qulflang — oyoqlar bukilmaydi.',
      'Shtangani nazorat bilan sonlarga, so‘ng polga tushiring.',
    ],
    cues: ['Cho‘kmaysiz — butun yo‘l tortish bilan', 'Tirsaklar baland, shtanga tanaga yaqin', 'Yengil vazn — bu texnika va yelka mashqi'],
    breathing: OLY_BREATH,
    mistakes: [
      { title: 'Ostiga cho‘kish', why: 'Mashq oddiy yulqishga aylanadi — tortish kuchi kam ishlaydi.', fix: 'Tizzalarni qotiring, vaznni kamaytiring.' },
      M_OLY_AWAY,
      M_ARCH,
    ],
    benefits: [{ id: 'posture', text: 'Yelka, trapetsiya va orqa mushaklarini tepada qulflash bilan mustahkamlaydi.' }, OLY_POWER],
    safety: {
      risk: 3,
      why: 'Shtanga poldan bosh ustiga faqat tortish kuchi bilan chiqadi: tirsaklar pastda qolsa yoki bel egilsa — yelka va bel zo‘riqadi.',
      joints: [SNATCH_SHOULDER, OLY_BACK],
      check: [OLY_FLOOR, OLY_LEARN],
      bail: OH_BAIL,
      failure: 'form',
      stop: [S.shoulder, S.back],
    },
  },
  'push-jerk': {
    setup: JERK_SETUP,
    steps: [
      'Gavdani tik ushlab, tizzalarni qisqa va tez bukib, 5–10 sm cho‘king.',
      'Oyoqlar bilan keskin itarilib, shtangaga turtki bering.',
      'Shtanga ko‘tarilayotganda yana cho‘kib, uni chorak o‘tirishda qulflangan qo‘llarda qabul qiling.',
      'Shtangani tepada ushlab tik turing, so‘ng nazorat bilan yelkaga tushiring.',
    ],
    cues: ['Ikki cho‘kish — biri turtki, biri qabul', 'Cho‘kish tik — tovonlar polda', 'Tepada shtanga quloq ustida'],
    breathing: BREATH_JERK,
    mistakes: [M_JERK_PRESS, M_PP_LEAN, M_OH_SOFT],
    benefits: [OLY_POWER, OHP_BONE],
    safety: {
      risk: 3,
      why: 'Turtkili jimdan og‘irroq yuk bosh ustiga turtki bilan chiqib, ostiga cho‘kib qabul qilinadi: yelka, bilak va tizza bir vaqtda yuklanadi.',
      joints: [SHOULDER_OHP, JERK_KNEE],
      check: [C.warm, C.collars, OHP_RACK],
      bail: OH_BAIL,
      failure: 'form',
      stop: [S.shoulder, S.knee, S.wrist],
    },
  },
  snatch: {
    setup: SNATCH_SETUP,
    steps: [
      'Shtangani poldan oyoq kuchi bilan uzing — bel burchagi o‘zgarmaydi, shtanga tanaga yaqin.',
      'Shtanga son yuqorisiga yetganda tos, tizza va to‘piqni keskin yozib, yelkalarni qising.',
      'O‘zingizni shtanga ostiga torting va uni qulflangan qo‘llarda chuqur o‘tirib qabul qiling.',
      'Shtangani bosh ustida ushlab tik turing, so‘ng nazorat bilan tushiring.',
    ],
    cues: ['Shtanga tanaga yaqin', 'Avval to‘liq yozilish, keyin ostiga tushish', 'Qabulda qo‘llar darhol qulflanadi'],
    breathing: OLY_BREATH,
    mistakes: [M_OLY_EARLY, M_OLY_AWAY, M_OH_SOFT],
    benefits: [OLY_POWER, OH_MOB_BEN],
    safety: {
      risk: 3,
      why: 'Eng murakkab ko‘tarish: shtanga bitta tez harakatda poldan bosh ustiga chiqib, chuqur o‘tirishda qabul qilinadi — yelka, bel va tizza birga yuklanadi.',
      joints: [SNATCH_SHOULDER, OLY_BACK],
      check: [OLY_FLOOR, OLY_LEARN, C.collars],
      bail: OH_BAIL,
      failure: 'form',
      stop: [S.shoulder, S.back, S.knee],
    },
  },
  'split-jerk': {
    setup: JERK_SETUP,
    steps: [
      'Gavdani tik ushlab, tizzalarni qisqa bukib, to‘g‘ri pastga cho‘king.',
      'Oyoqlar bilan keskin itarilib, shtangani tepaga uchiring.',
      'Shu zahoti oyoqlarni ajrating: biri oldinga, biri orqaga — qo‘llar shu paytda qulflanadi.',
      'Avval old oyoqni yarim qadam orqaga, so‘ng orqa oyoqni oldinga olib, oyoqlarni birlashtiring.',
      'Shtangani nazorat bilan yelkaga tushiring.',
    ],
    cues: ['Cho‘kish tik — gavda oldinga og‘maydi', 'Oyoqlar polga tushgan zahoti qo‘llar qulf', 'Qaytishda avval old oyoq'],
    breathing: BREATH_JERK,
    mistakes: [M_SPLIT_NARROW, M_PP_LEAN, M_OH_SOFT],
    benefits: [OLY_POWER, SPLIT_BAL_BEN],
    safety: {
      risk: 3,
      why: 'Eng og‘ir yuk bosh ustida oyoqlarni ajratib qabul qilinadi: yelka, bilak va old tizza bir vaqtda yuklanadi, muvozanat yo‘qolishi mumkin.',
      joints: [SHOULDER_OHP, JERK_KNEE],
      check: [C.warm, C.collars, OHP_RACK],
      bail: OH_BAIL,
      failure: 'form',
      stop: [S.shoulder, S.knee, S.wrist],
    },
  },
  'dumbbell-clean-and-press': {
    setup: ['Oyoqlar tos kengligida, gantellar yonlarda, kaftlar tanaga qaragan.'],
    steps: [
      'Tosni orqaga olib, tizzalarni biroz bukib, gantellarni tizzadan pastgacha tushiring.',
      'Tos va oyoqni keskin yozib, yelkalarni qising — gantellar tanaga yaqin ko‘tariladi.',
      'Tirsaklarni oldinga chiqarib, gantellarni yelka ustida qabul qiling.',
      'Tizzalarni qisqa bukib, oyoq turtkisi bilan gantellarni tepaga, qo‘llar to‘liq yozilguncha itaring.',
      'Gantellarni nazorat bilan yelkaga, so‘ng yonlarga tushiring.',
    ],
    cues: ['Kuch oyoq va tosdan — qo‘llar faqat yo‘naltiradi', 'Gantellar tanaga yaqin', 'Tepada qovurg‘alar pastda, dumba qotgan'],
    breathing: 'Tortishdan oldin nafas oling, gantellar yelkaga chiqqach chiqaring; itarishdan oldin yana nafas olib, tepada chiqaring.',
    mistakes: [M_KB_ARMS, M_ROUND, M_ARCH],
    benefits: [OLY_MET, OHP_BEN],
    safety: {
      risk: 2,
      why: 'Gantellar poldan bosh ustiga tez chiqadi: beldan tortish belni, charchagan yelka bilan itarish yelkani zo‘riqtiradi.',
      joints: [BACK_HINGE_LIGHT, SHOULDER_DB_OH],
      check: [OVERHEAD_OK, DB_SPACE],
      bail: DB_OH_BAIL,
      failure: 'form',
      stop: [S.back, S.shoulder],
    },
  },
  'dumbbell-snatch': {
    setup: [
      'Oyoqlar yelka kengligida, gantel polda oyoqlar orasida.',
      'Tosni orqaga olib, bel tekis holda gantelni bir qo‘l bilan ustdan ushlang; bo‘sh qo‘l yonda.',
    ],
    steps: [
      'Oyoq va tosni keskin yozib, gantelni tanaga yaqin yuqoriga uchiring.',
      'Gantel ko‘krak sathidan o‘tgach, tirsakni ostiga aylantirib, uni tepaga «mushtlab» chiqaring.',
      'Gantelni qulflangan qo‘lda, tizzalarni biroz bukib qabul qiling va tik turing.',
      'Gantelni nazorat bilan yelkaga, so‘ng tos bilan bukilib polga tushiring.',
      'Bir tomonni tugatib, qo‘lni almashtiring.',
    ],
    cues: ['Avval tos — qo‘l keyin', 'Gantel tanaga yaqin, yoy chizmaydi', 'Tepada qo‘l quloq yonida, qulflangan'],
    breathing: BREATH_POP,
    mistakes: [M_KB_ARMS, M_DB_ARC, M_ROUND],
    benefits: [OLY_POWER, UNI_CORE_BEN],
    safety: {
      risk: 2,
      why: 'Gantel bir qo‘lda poldan bosh ustiga tez chiqadi: beldan tortish yoki tepada qulflamaslik — bel va yelka jarohati.',
      joints: [BACK_HINGE_LIGHT, SHOULDER_DB_OH],
      check: [OVERHEAD_OK, DB_SPACE],
      bail: 'Tepada ushlay olmasangiz gantelni yon tomonga, tanadan uzoqqa qo‘yib yuboring va chetga chiqing — bosh ustida ushlab qolmang.',
      failure: 'form',
      stop: [S.back, S.shoulder],
    },
  },
  'double-kettlebell-dead-clean': {
    setup: ['Ikki giryani oyoqlar orasiga, oyoq panjalari chizig‘iga qo‘ying.', 'Tosdan bukilib, bel tekis holda dastalarni ushlang; yelkalar giryalar ustida.'],
    steps: [
      'Oyoq va tosni keskin yozib, giryalarni poldan tanaga yaqin yuqoriga uzing.',
      'Ko‘krak sathida qo‘llarni dastalar atrofidan «o‘tkazib», giryalarni yelka oldidagi tayanch holatida qabul qiling.',
      'Tik turib, 1 soniya qoting.',
      'Tosdan bukilib, giryalarni nazorat bilan polga qaytaring va har takrorni poldan qayta boshlang.',
    ],
    cues: ['Har takror poldan — tebratmasdan', 'Giryalar tanaga yaqin', 'Qo‘lni o‘tkazing — girya bilakka urilmasin'],
    breathing: BREATH_POP,
    mistakes: [M_KB_BANG, M_KB_ARMS, M_ROUND],
    benefits: [OLY_POWER, OLY_MET],
    safety: {
      risk: 2,
      why: 'Har takror poldan to‘xtab boshlanadi: bel dumaloqlansa bel, noto‘g‘ri qabul qilinsa bilak zo‘riqadi.',
      joints: [KB_BACK, KB_CLEAN_WRIST],
      check: [KB_SPACE, KB_HANDLE],
      bail: KB_DROP,
      failure: 'form',
      stop: [S.back, S.wrist],
    },
  },
  'double-kettlebell-dead-split-snatch': {
    setup: ['Oyoqlar keng, ikki girya oyoqlar orasida polda.', 'Tosdan bukilib, bel tekis holda dastalarni ushlang.'],
    steps: [
      'Oyoq va tosni keskin yozib, giryalarni tanaga yaqin yuqoriga uchiring.',
      'Giryalar ko‘krakdan o‘tganda qo‘llarni dastalar atrofidan o‘tkazib, ularni tepaga «mushtlang».',
      'Shu zahoti oyoqlarni oldinga-orqaga ajratib cho‘king va giryalarni qulflangan qo‘llarda qabul qiling.',
      'Oyoqlarni birlashtirib tik turing.',
      'Giryalarni nazorat bilan tushirib, tosdan bukilib polga qo‘ying.',
    ],
    cues: ['Kuch tosdan — qo‘llar faqat yo‘naltiradi', 'Girya bilak atrofida aylanadi — ag‘darilib urilmaydi', 'Old tizza oyoq uchi yo‘nalishida'],
    breathing: BREATH_POP,
    mistakes: [M_KB_BANG, M_KB_ARMS, M_OH_SOFT],
    benefits: [OLY_POWER, SPLIT_BAL_BEN],
    safety: {
      risk: 3,
      why: 'Ikki girya poldan bosh ustiga bitta tez harakatda chiqib, oyoqlarni ajratib qabul qilinadi: yelka, bilak, bel va tizza birga yuklanadi.',
      joints: [KB_OH_SHOULDER, KB_BACK],
      check: [KB_SPACE, OVERHEAD_OK, KB_ONE_FIRST],
      bail: KB_OH_BAIL,
      failure: 'form',
      stop: [S.shoulder, S.back, S.knee],
    },
  },
  'double-kettlebell-split-jerk': {
    setup: [KB_RACK, 'Oyoqlar tos kengligida, qorin qotgan.'],
    steps: [
      'Tovonlarni polda ushlab, tizzalarni qisqa bukib cho‘king.',
      'Oyoqlar bilan keskin itarilib, giryalarni yuqoriga uchiring.',
      'Shu zahoti oyoqlarni oldinga-orqaga ajratib cho‘king — qo‘llar shu paytda qulflanadi.',
      'Avval old oyoqni, so‘ng orqa oyoqni olib kelib birlashtiring va tik turing.',
      'Giryalarni nazorat bilan tayanch holatiga tushiring.',
    ],
    cues: ['Cho‘kishda tovonlar polda', 'Oyoqlar polga tushgan zahoti qo‘llar qulf', 'Qo‘llar «yengil» — ishni oyoqlar qiladi'],
    breathing: BREATH_KB_JERK,
    mistakes: [M_JERK_PRESS, M_SPLIT_NARROW, M_KB_WRIST],
    benefits: [OLY_POWER, SPLIT_BAL_BEN],
    safety: {
      risk: 3,
      why: 'Ikki girya tez sur’atda bosh ustiga chiqib, oyoqlarni ajratib qabul qilinadi: yelka, bilak va old tizza bir vaqtda yuklanadi.',
      joints: [SHOULDER_OHP, JERK_KNEE],
      check: [KB_SPACE, 'Avval ikki girya bilan oddiy jerkni o‘zlashtiring.'],
      bail: KB_OH_BAIL,
      failure: 'form',
      stop: [S.shoulder, S.knee, S.wrist],
    },
  },
  'double-kettlebell-swing-snatch': {
    setup: ['Oyoqlar yelka kengligida, ikki girya oldingizda polda.', 'Tosdan bukilib, bel tekis holda ikkala dastani ushlang.'],
    steps: [
      'Giryalarni oyoqlar orasidan orqaga silkiting.',
      'Tosni keskin oldinga chiqarib, giryalarni tanaga yaqin yuqoriga uchiring.',
      'Giryalar ko‘krakdan o‘tganda qo‘llarni dastalar atrofidan o‘tkazib, tepaga «mushtlang» va qulflang.',
      'Giryalarni tanaga yaqin tushirib, oyoqlar orasidan orqaga silkiting va takrorlang.',
    ],
    cues: ['Qo‘llar bo‘sh — kuch tosdan', 'Girya bilak atrofida aylanadi, ag‘darilib urilmaydi', 'Har orqaga silkitishda bel tekis'],
    breathing: SWING_BREATH,
    mistakes: [M_KB_BANG, M_KB_ARMS, M_ROUND],
    benefits: [OLY_POWER, KB_HEART],
    safety: {
      risk: 3,
      why: 'Ikki girya ballistik yoyda bosh ustiga chiqadi va qaytib tushadi: tushishda bel, qabulda yelka va bilak katta zarba oladi.',
      joints: [KB_OH_SHOULDER, KB_BACK],
      check: [KB_SPACE, KB_HANDLE, KB_ONE_FIRST],
      bail: KB_OH_BAIL,
      failure: 'form',
      stop: [S.shoulder, S.back, S.wrist],
    },
  },
  'kettlebell-swing-clean': {
    setup: ['Oyoqlar yelka kengligida, girya oldingizda polda.', 'Tosdan bukilib, bel tekis holda dastani bir qo‘l bilan ushlang.'],
    steps: [
      'Giryani oyoqlar orasidan orqaga silkiting.',
      'Tosni keskin oldinga chiqarib, giryani tanaga yaqin yuqoriga yo‘naltiring.',
      'Ko‘krak sathida qo‘lni dasta atrofidan o‘tkazib, giryani yelka oldidagi tayanch holatida yumshoq qabul qiling.',
      'Giryani tushirib, oyoqlar orasidan orqaga silkiting va takrorlang.',
      'Bir tomonni tugatib, qo‘lni almashtiring.',
    ],
    cues: ['Tos ishlaydi — qo‘l faqat yo‘naltiradi', 'Girya tanaga yaqin, tirsak tanaga tegib turadi', 'Tepada ushlashni biroz bo‘shating — girya yumshoq qo‘nadi'],
    breathing: SWING_BREATH,
    mistakes: [M_KB_BANG, M_KB_ARMS, M_ROUND],
    benefits: [OLY_POWER, UNI_CORE_BEN],
    safety: {
      risk: 2,
      why: 'Ballistik harakat: kuch tosdan keladi. Beldan tortish belni zo‘riqtiradi, noto‘g‘ri qabul qilingan girya bilakka uriladi.',
      joints: [KB_BACK, KB_CLEAN_WRIST],
      check: [KB_SPACE, KB_HANDLE],
      bail: KB_DROP,
      failure: 'form',
      stop: [S.back, S.wrist],
    },
  },
  'plyo-lunge': {
    setup: ['Hamla holatida turing: bir oyoq oldinda, orqa oyoq uchida; gavda tik, qo‘llar yonda.'],
    steps: [
      'Orqa tizza poldan biroz yuqorida bo‘lguncha cho‘king.',
      'Ikkala oyoq bilan keskin itarilib, yuqoriga sakrang.',
      'Havoda oyoqlarni almashtiring.',
      'Qarama-qarshi oyoq oldinda yumshoq qo‘nib, darhol keyingi hamlaga cho‘king.',
    ],
    cues: ['Ovozsiz qo‘ning — tizzalar bukik', 'Gavda tik, ko‘krak oldinga yiqilmaydi', 'Sifat tushsa — to‘xtang'],
    breathing: JUMP_BREATH,
    mistakes: [
      M_LAND_STIFF,
      M_LUNGE_KNEE,
      { title: 'Gavdani oldinga tashlash', why: 'Qo‘nishda muvozanat yo‘qoladi, zarba old tizzaga tushadi.', fix: 'Ko‘krak tik, qorin qotgan; sakrashni pastroq qiling.' },
    ],
    benefits: [JUMP_POWER, JUMP_BONE],
    safety: {
      risk: 2,
      why: 'Havoda oyoq almashtirib, bir oyoqqa zarb bilan qo‘nasiz — tizzaga eng ko‘p zarba tushadigan sakrashlardan.',
      joints: [
        {
          at: 'knee',
          how: 'Har qo‘nishda old tizza tana vaznidan bir necha barobar ko‘p zarba oladi; ichkariga qulasa, paylar zo‘riqadi.',
          mod: 'Tavsiya etilmaydi: sakrashsiz hamla yoki platformaga chiqish — tizzaga zarba tushmaydi.',
        },
      ],
      check: [PLYO_FLOOR, PLYO_FRESH],
      failure: 'form',
      stop: [S.knee, S.achilles],
    },
  },
  'plyo-push-up': {
    setup: ['Otjimaniya holati: kaftlar yelka ostida, yelkadan biroz kengroq; tana boshdan tovongacha bir chiziqda.'],
    steps: [
      'Ko‘krak poldan bir musht yuqorida bo‘lguncha nazorat bilan tushing.',
      'Kaftlar bilan polni keskin itarib, qo‘llarni poldan uzing.',
      'Tirsaklarni biroz bukib, kaftlarda yumshoq qo‘ning.',
      'Qo‘nish bilan darhol keyingi tushishga o‘ting.',
    ],
    cues: ['Tana bir chiziqda — tos ko‘tarilmaydi, osilmaydi', 'Qo‘nishda tirsaklar bukik', 'Poldan uzilmasa — tizzada bajaring'],
    breathing: 'Tushayotganda nafas oling, keskin itarishda chiqaring.',
    mistakes: [
      M_SAG,
      { title: 'Qulflangan qo‘llarga qo‘nish', why: 'Zarba tirsak va yelka bo‘g‘imiga to‘g‘ri o‘tadi.', fix: 'Tirsaklarni biroz bukib qo‘ning va darhol pastga yumshating.' },
      { title: 'Tosni ko‘tarib sakrash', why: 'Kuch ko‘krakdan emas, tos silkinishidan keladi.', fix: 'Tana bir chiziqda — portlash ko‘krak va qo‘ldan.' },
    ],
    benefits: [{ id: 'longevity', text: 'Yuqori tananing tezkor kuchini oshiradi — itarish va zarba harakatlari uchun.' }],
    safety: {
      risk: 2,
      why: 'Kaftlarga zarb bilan qaytib qo‘nasiz: qulflangan tirsak yoki bukilgan bilak zarba oladi; charchaganda yuz bilan polga tushish xavfi bor.',
      joints: [
        {
          at: 'wrist',
          how: 'Kaftlar polga zarb bilan qaytadi, bilak orqaga keskin bukiladi — harakatchanlik yetmasa zo‘riqadi.',
          mod: 'Tizzada yoki skameykaga tayanib qiya bajaring; og‘risa — oddiy tez otjimaniya.',
        },
        SHOULDER_PUSH,
      ],
      check: [PUSH_CHECK, 'Oddiy otjimaniyani 15 marta toza bajara olganingizdan keyin boshlang.'],
      bail: 'Kuch tugasa poldan uzilmang — setni oddiy otjimaniya bilan tugating.',
      failure: 'form',
      stop: [S.wrist, S.shoulder],
    },
  },
  'pogo-jump': {
    setup: ['Tik turing, oyoqlar tos kengligida, tizzalar biroz bukik, qo‘llar bo‘sh.'],
    steps: [
      'Oyoq panjasi bilan polni itarib, asosan to‘piq va boldir kuchi bilan sakrang.',
      'Ikkala oyoq panjasining old qismida bir vaqtda qo‘nib, darhol qayta sakrang.',
      'Tizzalar deyarli to‘g‘ri, gavda tik qoladi.',
      'Tez, «prujinali» ritmda belgilangan marta sakrang.',
    ],
    cues: ['Pol «issiq» — tegib darhol qayting', 'Tizzalar deyarli to‘g‘ri — sakrash to‘piqdan', 'Tovon polga tegmaydi'],
    breathing: BREATH_STEADY,
    mistakes: [
      M_POGO_KNEE,
      M_POGO_HEEL,
      { title: 'Polda uzoq turish', why: 'Elastik qaytish yo‘qoladi — mashq foydasi kamayadi.', fix: 'Polga tegib darhol qayting.' },
    ],
    benefits: [ACHILLES_BEN, JUMP_BONE],
    safety: {
      risk: 1,
      why: 'Xavf past, lekin har sakrashda Axill payi katta yuklama oladi — hajmni asta oshiring.',
      joints: [],
      check: [PLYO_FLOOR, 'Birinchi haftalarda 2–3 setdan 15–20 marta bilan boshlang.'],
      stop: [S.achilles],
    },
  },
  'single-leg-pogo-jump': {
    setup: ['Bir oyoqda tik turing, tizza biroz bukik, ikkinchi oyoq poldan uzilgan; qo‘llar yonda yoki belda.'],
    steps: [
      'Oyoq panjasi bilan polni itarib, asosan to‘piq va boldir kuchi bilan sakrang.',
      'Shu oyoq panjasining old qismida qo‘nib, darhol qayta sakrang.',
      'Tizza deyarli to‘g‘ri, gavda tik, tos qiyshaymaydi.',
      'Belgilangan marta sakrab, oyoqni almashtiring.',
    ],
    cues: ['Pol «issiq» — tegib darhol qayting', 'Tizza ichkariga qulamaydi', 'Muvozanat yo‘qolsa — ikkinchi oyoqni qo‘ying'],
    breathing: BREATH_STEADY,
    mistakes: [
      M_POGO_KNEE,
      M_POGO_HEEL,
      { title: 'Tizza ichkariga qulaydi', why: 'Bir oyoqli qo‘nishda tizza paylariga yonlama zarba tushadi.', fix: 'Tizzani oyoq uchi yo‘nalishida tuting, pastroq sakrang.' },
    ],
    benefits: [ACHILLES_BEN, { id: 'balance', text: 'Bir oyoqda muvozanat va to‘piq barqarorligini yaxshilaydi.' }],
    safety: {
      risk: 2,
      why: 'Butun tana vazni bitta Axill payi va to‘piqqa zarb bilan tushadi; muvozanat yo‘qolsa to‘piq qayrilishi mumkin.',
      joints: [KNEE_JUMP],
      check: [PLYO_FLOOR, 'Avval ikki oyoqli pogoni 3 set 20 martadan bemalol bajaring.'],
      failure: 'form',
      stop: [S.achilles, S.knee],
    },
  },
  'skater-jump': {
    setup: ['Bir oyoqda turing, tizza biroz bukik, ikkinchi oyoq orqada poldan uzilgan.'],
    steps: [
      'Turgan oyoq bilan itarilib, yon tomonga keng yoy bo‘ylab sakrang; qo‘llarni tana bo‘ylab silkiting.',
      'Ikkinchi oyoqqa qo‘nib, tizzani bukib, tosni orqaga oling; bo‘sh oyoq orqaga o‘tadi va polga tegmaydi.',
      'Qo‘nishda bir lahza qoting, so‘ng qarama-qarshi tomonga sakrang.',
      'Yonma-yon bir maromda belgilangan marta davom eting.',
    ],
    cues: ['Qo‘nishda tizza oyoq uchi ustida', 'Gavda biroz oldinga, tos orqaga', 'Avval kichik sakrash va to‘xtash — keyin masofa va tezlik'],
    breathing: JUMP_BREATH,
    mistakes: [
      M_LAND_VALGUS,
      M_LAND_STIFF,
      { title: 'Tik gavda bilan qo‘nish', why: 'Zarbani dumba emas, tizza oladi.', fix: 'Tosni orqaga olib, gavdani biroz oldinga eging.' },
    ],
    benefits: [{ id: 'balance', text: 'Yonlama harakatda muvozanat va to‘piq barqarorligi — yo‘nalishni tez o‘zgartirish uchun.' }, JUMP_POWER],
    safety: {
      risk: 2,
      why: 'Bir oyoqqa yonlama qo‘nish: tizzaning ichkariga qulashi va to‘piq qayrilishi asosiy xavf.',
      joints: [KNEE_JUMP],
      check: [PLYO_FLOOR, 'Yonlarda 2–3 m bo‘sh joy.'],
      failure: 'form',
      stop: [S.knee, S.achilles],
    },
  },
  'standing-broad-jump': {
    setup: ['Oyoqlar yelka kengligida, oyoq uchlari chiziq orqasida; oldinda 3 m bo‘sh joy.'],
    steps: [
      'Qo‘llarni orqaga silkitib, tos va tizzani chorak o‘tirishgacha buking; ko‘krak biroz oldinga.',
      'Qo‘llarni oldinga-yuqoriga silkitib, to‘piq, tizza va tosni birga yozib, oldinga-yuqoriga sakrang.',
      'Havoda tizzalarni ko‘tarib, oyoqlarni oldinga uzating.',
      'Ikkala oyoqda bir vaqtda qo‘nib, tosni orqaga oling va tizzalarni bukib zarbani yumshating.',
      'Tik turib, oyoqlarni qayta joylang va keyingi sakrashni boshlang.',
    ],
    cues: ['Qo‘l silkinishi — masofaning bir qismi', 'Qo‘nishda tizzalar oyoq uchi yo‘nalishida', 'Kam marta, to‘liq dam — har sakrash portlovchi'],
    breathing: JUMP_BREATH,
    mistakes: [
      M_LAND_VALGUS,
      M_LAND_STIFF,
      { title: 'Qo‘llarni ishlatmaslik', why: 'Sakrash kuchsiz bo‘ladi, vaqtni topish qiyinlashadi.', fix: 'Qo‘llarni orqaga va keskin oldinga silkiting.' },
    ],
    benefits: [JUMP_POWER, JUMP_BONE],
    safety: {
      risk: 2,
      why: 'Uzoqqa sakrab qo‘nish katta zarba: tik oyoqda yoki tizzalar ichkariga qulab qo‘nish tizza va belni zo‘riqtiradi.',
      joints: [KNEE_JUMP],
      check: [PLYO_FLOOR, PLYO_FRESH],
      failure: 'form',
      stop: [S.knee, S.back],
    },
  },
  'box-jump': {
    setup: ['Mustahkam platformadan bir oyoq kafti masofada turing, oyoqlar yelka kengligida.'],
    steps: [
      'Qo‘llarni orqaga silkitib, chorak o‘tirishgacha cho‘king.',
      'Qo‘llarni yuqoriga silkitib, keskin sakrang va platformaga chiqing.',
      'Ikkala oyoq bilan butun kaftda yumshoq qo‘nib, tizzalarni bukib qabul qiling.',
      'Platformada tik turing.',
      'Bir-bir oyoqlab qadam bilan tushing — sakrab tushmang.',
    ],
    cues: ['Qadam bilan tushing — sakrab emas', 'Ovozsiz, butun kaftda qo‘ning', 'Toza qo‘na oladigan balandlik tanlang'],
    breathing: JUMP_BREATH,
    mistakes: [
      { title: 'Platformadan sakrab tushish', why: 'Har qo‘nish Axill payi va tizzaga zarba beradi.', fix: 'Bir-bir oyoqlab qadam bilan tushing.' },
      { title: 'Juda baland platforma', why: 'Tizzani ko‘krakka tortib zo‘rg‘a chiqasiz — oyoq qirraga ilinib yiqilish xavfi.', fix: 'Tik holatda toza qo‘na oladigan balandlik tanlang.' },
      M_LAND_VALGUS,
    ],
    benefits: [JUMP_POWER, { id: 'joints', text: 'Qo‘nish balandda — oddiy sakrashdan zarbasi kamroq, tizzaga yengilroq.' }],
    safety: {
      risk: 2,
      why: 'Asosiy xavf — oyoqning platforma qirrasiga ilinishi (boldir lat yeydi, yiqilish) va sakrab tushishdagi zarba.',
      joints: [KNEE_JUMP],
      check: ['Platforma mustahkam, sirpanmaydi va ag‘darilmaydi; boshlash uchun tizzadan past balandlik.', PLYO_FRESH],
      bail: 'Sakrash chiqmasligini sezsangiz platformaga oyoq qo‘ymang — joyingizga, polga qo‘ning.',
      failure: 'form',
      stop: [S.achilles, S.knee],
    },
  },
};
