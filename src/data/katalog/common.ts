// Katalog matnlarida takrorlanadigan bo‘laklar (docs/mashqlar-katalogi-tz.md, 3.2 va 8-bo‘limlar): bir xil holatga bir xil matn.
// Faqat gNN.text.ts fayllari import qiladi — asosiy to‘plamga kirmaydi.
import type { BenefitId, Mistake } from '../../types';
import type { JointRisk } from '../safety';

type Benefit = { id: BenefitId; text: string };

/* ---------- Foyda ---------- */
export const BONE: Benefit = { id: 'bone', text: 'Qo‘l, yelka va ko‘krak qafasi suyaklariga yuklama beradi.' };
export const STRENGTH: Benefit = { id: 'longevity', text: 'Yuqori tana kuchi kundalik og‘ir ishlarni osonlashtiradi.' };
export const FLY_BEN: Benefit = { id: 'joints', text: 'Ko‘krak va yelka oldi mushaklarini to‘liq amplitudada kuchaytiradi.' };
export const SVEND_BEN: Benefit = { id: 'joints', text: 'Yengil vazn bilan ko‘krakni ishlatadi — bo‘g‘imlarga yuklama kichik.' };
export const PUSH_BEN: Benefit = { id: 'bone', text: 'Qo‘l va yelka suyaklariga o‘z vazni bilan yuklama beradi, jihoz kerak emas.' };

/* ---------- Nafas ---------- */
export const BREATH_FLY = 'Qo‘llarni yon tomonga tushirayotganda nafas oling, birlashtirayotganda chiqaring.';

/* ---------- Setdan oldin, to‘xtash, chiqish ---------- */
export const DIZZY = 'Bosh aylanishi yoki ko‘z oldi qorong‘ilashishi — bosh pastda qon bosimi oshgan: to‘xtang va sekin o‘tiring';
export const LEGS = 'Oyoqlar valiklar ostida mahkam ekanini tekshiring — aks holda og‘ir takrorda tana pastga sirg‘aladi.';
export const SMITH_STOPS = 'Xavfsizlik to‘xtatgichlarini ko‘krakdan 2–3 sm pastga o‘rnating.';
export const SMITH_BAIL = 'Ko‘tara olmasangiz shtangani burab eng yaqin ilgakka qo‘ying yoki to‘xtatgichlarga tushiring.';
export const PUSH_CHECK = 'Kaftlar yelka ostida, pol sirpanmaydi.';
export const KB_TAKE = 'Giryani yonboshlab yotib ikki qo‘l bilan oling va u bilan birga chalqancha ag‘dariling — bir qo‘l bilan yuz ustiga ko‘tarmang.';
export const KB_BAIL = 'Ko‘tara olmasangiz giryani ko‘krakka tushirib, yonboshga ag‘dariling va polga qo‘ying — yuz ustida ushlab turmang.';
export const FLY_BAIL = 'Ko‘tara olmasangiz tirsaklarni bukib gantellarni ko‘krakka olib keling yoki yon tomonga polga qo‘yib yuboring.';

/* ---------- Bo‘g‘imlar ---------- */
export const SHOULDER_BAR: JointRisk = {
  at: 'shoulder',
  how: 'Tirsaklar 90° ga yoyilsa va kuraklar bo‘shasa, yelka old qismi va rotator manjeti qisiladi.',
  mod: 'Tirsaklar 30–45°, ushlash biroz torroq; og‘risa amplitudani ko‘krakdan 3–5 sm yuqorida to‘xtating yoki neytral ushlab gantel jimiga o‘ting.',
};
export const WRIST_BAR: JointRisk = {
  at: 'wrist',
  how: 'Shtanga barmoqlarda tursa, bilak orqaga bukilib zo‘riqadi.',
  mod: 'Shtangani kaftning asosiga, bilak suyaklari ustiga qo‘ying; bilak bog‘ichi yordam beradi.',
};
export const SHOULDER_SMITH: JointRisk = {
  at: 'shoulder',
  how: 'Qotirilgan yo‘l tanangizga moslashmaydi: skameyka noto‘g‘ri joyda bo‘lsa yoki tirsaklar yoyilsa, yelka oldi qisiladi.',
  mod: 'Skameykani shtanga kerakli nuqtaga tushadigan qilib suring, tirsaklar 45° atrofida; og‘risa gantel jimiga o‘ting.',
};
export const SHOULDER_DB: JointRisk = {
  at: 'shoulder',
  how: 'Pastda og‘irlik juda chuqur tushsa yoki tirsaklar yoyilsa, yelka oldi va ko‘krak payi haddan ortiq cho‘ziladi.',
  mod: 'Tirsaklar 30–45°, pastda ko‘krak sathida to‘xtang; og‘risa trenajyorda yoki neytral ushlab bajaring.',
};
export const SHOULDER_FLY: JointRisk = {
  at: 'shoulder',
  how: 'Pastki nuqtada yelka oldi va ko‘krak payi cho‘zilgan holda yuk ostida qoladi.',
  mod: 'Amplitudani kamaytiring, tirsaklarni ko‘proq buking yoki trenajyorda (batterflay) bajaring.',
};
export const ELBOW_FLOOR: JointRisk = {
  at: 'elbow',
  how: 'Tirsak polga qattiq tegsa, tirsak suyagi va triseps payi lat yeydi.',
  mod: 'Tirsak ostiga yupqa gilamcha qo‘ying, oxirgi santimetrlarni sekin tushiring.',
};
export const WRIST_KB: JointRisk = {
  at: 'wrist',
  how: 'Girya bilakning tashqi tomonida yotadi: musht orqaga bukilsa, bilak og‘irlik ostida zo‘riqadi.',
  mod: 'Mushtni to‘g‘ri tuting, dastani kaftning chuqur qismiga qo‘ying; og‘risa gantel bilan bajaring.',
};
export const WRIST_PUSH: JointRisk = {
  at: 'wrist',
  how: 'Kaftlar polda tekis — bilak 90° ga yaqin orqaga bukiladi; harakatchanlik cheklangan bo‘lsa zo‘riqadi.',
  mod: 'Gantel dastalari yoki otjimaniya tutqichlarini ushlang (bilak to‘g‘ri qoladi) yoki mushtda bajaring.',
};
export const SHOULDER_PUSH: JointRisk = {
  at: 'shoulder',
  how: 'Tirsaklar yonga 90° yoyilsa, yelka oldi qisiladi.',
  mod: 'Tirsaklar tanaga 30–45°, pastda ko‘krak poldan bir musht yuqorida to‘xtasin; kerak bo‘lsa skameykaga tayanib bajaring.',
};

/* ---------- Ko‘p uchraydigan xatolar ---------- */
export const M_ELBOWS: Mistake = { title: 'Tirsaklarni 90° ga yoyish', why: 'Yelka bo‘g‘imining old qismi va rotator manjeti qisiladi.', fix: 'Tirsaklarni tanaga 45° atrofida tuting.' };
export const M_BOUNCE: Mistake = { title: 'Shtangani ko‘krakdan sakratish', why: 'To‘sh va qovurg‘a jarohati xavfi, mushak ishi kamayadi.', fix: 'Pastda yarim soniya nazorat qiling.' };
export const M_FEET: Mistake = {
  title: 'Oyoqlarni mahkamlamaslik',
  why: 'Og‘ir takrorda tana skameykaning pastki uchiga sirg‘alib, og‘irlik yuz tomon siljiydi.',
  fix: 'Yotishdan oldin oyoqlarni valiklar ostiga mahkam iling.',
};
export const M_STEEP: Mistake = { title: 'Skameykani juda tik qo‘yish', why: '45° dan yuqorida ish asosan yelkaga o‘tadi, ko‘krak kam ishlaydi.', fix: 'Qiyalikni 30–45° oralig‘ida tanlang.' };
export const M_FLOOR_BANG: Mistake = {
  title: 'Tirsaklarni polga urish',
  why: 'Tirsak suyagi va payi lat yeydi, og‘irlik sakrab nazorat yo‘qoladi.',
  fix: 'Oxirgi 5 sm ni sekin tushiring, tirsakni polga yumshoq qo‘ying.',
};
export const M_FLOOR_BOUNCE: Mistake = {
  title: 'Polda sakratib itarish',
  why: 'Pauzasiz itarish mashqning asosiy foydasini — inersiyasiz kuchni yo‘qotadi.',
  fix: 'Tirsaklar polga tekkach bir soniya to‘xtab, keyin itaring.',
};
export const M_FLY_STRAIGHT: Mistake = {
  title: 'Tirsaklarni to‘liq to‘g‘rilash',
  why: 'Uzun richag ko‘krak payi va tirsakni zo‘riqtiradi.',
  fix: 'Tirsaklarni butun set davomida biroz bukik tuting.',
};
export const M_FLY_DEEP: Mistake = { title: 'Juda chuqur tushirish', why: 'Yelka oldi va ko‘krak payi haddan ortiq cho‘ziladi.', fix: 'Qo‘llar tana sathiga yetganda to‘xtang.' };
export const M_FLY_PRESS: Mistake = {
  title: 'Jimga aylantirish',
  why: 'Tirsaklar bukilib-yozilsa, ko‘krakni alohida ishlatish yo‘qoladi.',
  fix: 'Vaznni kamaytirib, tirsak burchagini qotiring.',
};
export const M_SHRUG: Mistake = { title: 'Yelkalarni ko‘tarish', why: 'Trapetsiya ishlab, bo‘yin zo‘riqadi.', fix: 'Yelkalarni pastga tushirib, quloqlardan uzoq tuting.' };
export const M_ARCH: Mistake = { title: 'Belni orqaga egish', why: 'Bel umurtqalari zo‘riqadi.', fix: 'Qorin va dumbani qotirib, tik turing.' };
export const M_SAG: Mistake = {
  title: 'Belning osilib qolishi',
  why: 'Tos pastga tushsa, bel umurtqalari zo‘riqadi va ko‘krak kam ishlaydi.',
  fix: 'Dumba va qorinni qotirib, tanani boshdan tovongacha to‘g‘ri chiziqda tuting.',
};
export const M_KB_WRIST: Mistake = {
  title: 'Bilakni orqaga bukish',
  why: 'Girya og‘irligi bilakni bukib, bo‘g‘imni zo‘riqtiradi.',
  fix: 'Dastani kaftning chuqur qismiga qo‘ying, mushtni to‘g‘ri tuting.',
};

/* ---------- Brusya va tor otjimaniya ---------- */
export const ELBOW_PUSH: JointRisk = {
  at: 'elbow',
  how: 'Tor holatda tirsak to‘liq bukiladi — triseps payi zo‘riqishi mumkin.',
  mod: 'Amplitudani biroz qisqartiring yoki skameykaga tayanib bajaring.',
};
export const SHOULDER_DIP: JointRisk = {
  at: 'shoulder',
  how: 'Pastki nuqtada yelka chuqur orqaga cho‘zilgan — yelka oldi kapsulasi, bitseps uzun boshi payi va o‘mrov uchi bo‘g‘imi yuklanadi.',
  mod: 'Yelka tirsak sathiga kelganda to‘xtang, yukni kamaytiring yoki tor ushlab yotib jimga o‘ting.',
};
export const WRIST_DIP: JointRisk = {
  at: 'wrist',
  how: 'Butun tana vazni yozilgan bilakka tushadi — bilak orqaga egilsa, bo‘g‘im zo‘riqadi.',
  mod: 'Kaftni dasta ustida bilak bilan bir chiziqda tuting; og‘risa gravitronda bajaring.',
};
export const M_DIP_DEEP: Mistake = {
  title: 'Juda chuqur tushish',
  why: 'Yelka oldi kapsulasi va ko‘krak payi tana vazni ostida haddan ortiq cho‘ziladi.',
  fix: 'Yelka tirsak sathidan biroz pastga tushganda to‘xtang.',
};
export const M_DIP_SHRUG: Mistake = { title: 'Yelkalarni ko‘tarish', why: 'Yelka bo‘g‘imi qisiladi, bo‘yin zo‘riqadi.', fix: 'Yelkalarni pastga, quloqlardan uzoq tuting.' };
