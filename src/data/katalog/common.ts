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

/* ---------- Pulover ---------- */
export const BREATH_PULLOVER = 'Og‘irlikni bosh ortiga tushirayotganda chuqur nafas oling, ko‘krak ustiga qaytarayotganda chiqaring.';
export const SHOULDER_PULLOVER: JointRisk = {
  at: 'shoulder',
  how: 'Bosh ortida yelka eng cho‘zilgan holatda: og‘ir vazn yoki chuqur tushirish yelka bo‘g‘imi va payini zo‘riqtiradi.',
  mod: 'Qo‘llar bosh sathiga kelganda to‘xtang, vaznni kamaytiring yoki blokda to‘g‘ri qo‘l bilan tortishga o‘ting.',
};
export const LOWBACK_PULLOVER: JointRisk = {
  at: 'lowerBack',
  how: 'Pastki nuqtada bel ko‘prikdek egilsa, bel umurtqalari zo‘riqadi.',
  mod: 'Qorinni qotiring, amplitudani kamaytiring; kerak bo‘lsa oyoqlarni skameykaga qo‘ying.',
};
export const M_PULLOVER_ARCH: Mistake = {
  title: 'Belni ko‘prikdek egish',
  why: 'Amplituda «aldov» bilan kattalashadi, bel zo‘riqadi.',
  fix: 'Qorinni qotirib, qovurg‘alarni pastga tushiring; amplitudani kamaytiring.',
};
export const M_PULLOVER_HEAVY: Mistake = {
  title: 'Juda og‘ir vazn',
  why: 'Pastki nuqtada yelka haddan ortiq cho‘ziladi, og‘irlik qo‘ldan chiqishi mumkin.',
  fix: 'O‘rtacha vazn bilan 10–15 takror bajaring.',
};
export const PULLOVER_BEN: Benefit = { id: 'posture', text: 'Ko‘krak qafasi va yelka harakatchanligini yaxshilaydi.' };

/* ---------- O‘lik tortish (bel) ---------- */
export const BREATH_DL = 'Har takrordan oldin chuqur nafas olib qorinni qotiring, tepada qulflagach nafas chiqaring.';
export const BACK_DL: JointRisk = {
  at: 'lowerBack',
  how: 'Shtanga tanadan uzoqlashsa yoki bel dumaloqlansa, bel disklari va paylari ortiqcha yuklanadi; tepada orqaga «yotish» ham zararli.',
  mod: 'Tavsiya etilmaydi: tos ko‘tarish, giperekstenziya yoki yengil gantel bilan rumincha tortish. Shifokor ruxsati bilan — balandlikdan tortish, yengil vazn.',
};
export const HIP_DL: JointRisk = {
  at: 'hip',
  how: 'Tosni haddan past tushirish yoki juda keng turish son bo‘g‘imini «qisadi».',
  mod: 'Oyoq kengligini og‘riqsiz holatga moslang; harakat — o‘tirish emas, sondan bukilish.',
};
export const DL_SET = 'Shtanga oyoq kafti o‘rtasi ustida, boldirga yaqin; ko‘tarishdan oldin shtangani tortib, bo‘shliqni yo‘qoting.';
export const DL_BRACE = 'Belbog‘ qorin taranglashuvining o‘rnini bosmaydi: avval chuqur nafas va 360° korset.';
export const DL_BAIL = 'Shtangani shunchaki qo‘yib yuboring va oyoqlarni olib qoching. Dumaloq bel bilan «yulib» ko‘tarishga urinmang.';
export const M_ROUND: Mistake = {
  title: 'Belni dumaloqlash',
  why: 'Bel disklariga bosim keskin oshadi — jarohatning asosiy sababi.',
  fix: 'Ko‘krakni oldinga, kuraklarni orqaga; bel tekis qoladigan vazn oling.',
};
export const M_BAR_AWAY: Mistake = {
  title: 'Shtangani tanadan uzoqlashtirish',
  why: 'Richag uzayib, belga tushadigan yuk bir necha barobar oshadi.',
  fix: 'Shtanga son va boldirga tegib harakatlansin.',
};
export const DL_BEN: Benefit = { id: 'bone', text: 'Son, tos va umurtqa suyaklariga kuchli yuklama — suyak zichligi oshadi.' };
export const BACK_BEN: Benefit = { id: 'backHealth', text: 'Bel va dumba mushaklarini mustahkamlab, kundalik ko‘tarishlarni xavfsizroq qiladi.' };

/* ---------- Engashib tortish ---------- */
export const BREATH_ROW = 'Har takrordan oldin nafas olib qorinni qotiring (bel tekis qolsin), og‘irlik pastga tushgach nafas chiqaring.';
export const SMITH_RACK = 'To‘xtatgichlarni eng past nuqtadan biroz pastga o‘rnating; setdan keyin shtangani burab ilgaklarga iling.';
export const EZ_BEN: Benefit = { id: 'joints', text: 'Egik dastak bilak va tirsakni to‘g‘ri shtangaga qaraganda kamroq zo‘riqtiradi.' };
export const BACK_ROW: JointRisk = {
  at: 'lowerBack',
  how: 'Engashgan holatda bel paylariga statik yuklama tushadi; silkitish va dumaloqlanish disklarga xavfli.',
  mod: 'Tavsiya etilmaydi: ko‘krak tayanchli tortish, o‘tirib blok tortish yoki skameykaga tayanib bir qo‘llab gantel tortish.',
};
export const ELBOW_UNDER: JointRisk = {
  at: 'elbow',
  how: 'Ostdan ushlab og‘ir tortishda bitseps payi zo‘riqadi, ayniqsa pastda tirsak keskin to‘g‘rilansa.',
  mod: 'Vaznni kamaytiring, pastda tirsakni yumshoq to‘g‘rilang yoki ustdan ushlab bajaring.',
};
export const ROW_LIFT = 'Shtangani poldan rumincha tortish texnikasida ko‘taring — bukilgan bel bilan emas.';
export const ROW_BAIL = 'Shtangani nazorat bilan polga qo‘ying. Charchoqdan gavda silkitila boshlasa — set tugadi.';
export const M_ROW_SWING: Mistake = {
  title: 'Gavdani silkitish',
  why: 'Inersiya ishni bajaradi, bel yuk ostida silkinadi.',
  fix: 'Gavda burchagini qotiring, vaznni kamaytiring.',
};
export const M_ROW_ARMS: Mistake = {
  title: 'Qo‘l bilan tortish',
  why: 'Bitseps charchab, orqa mushaklari to‘liq ishlamaydi.',
  fix: 'Harakatni tirsaklardan boshlang: tirsaklarni orqaga va yuqoriga olib boring.',
};
export const ROW_BEN: Benefit = { id: 'posture', text: 'Kuraklarni yig‘uvchi mushaklarni kuchaytirib, qaddi-qomatni tuzatadi.' };

/* ---------- Yelka qisish ---------- */
export const BREATH_SHRUG = 'Yelkalarni ko‘targanda nafas chiqaring, tushirganda nafas oling.';
export const NECK_SHRUG: JointRisk = {
  at: 'neck',
  how: 'Yelkalarni aylantirish va boshni oldinga cho‘zish bo‘yin mushaklari va bo‘g‘imlarini zo‘riqtiradi.',
  mod: 'Tavsiya etilmaydi: bo‘yin og‘rig‘ida yelka qisish bo‘yinni zo‘riqtiradi — o‘rniga arqonni yuzga tortish yoki ko‘krak tayanchli tortish.',
};
export const M_SHRUG_ROLL: Mistake = {
  title: 'Yelkalarni aylantirish',
  why: 'Bo‘yin va yelka bo‘g‘imi zo‘riqadi, trapetsiyaga foyda qo‘shmaydi.',
  fix: 'Faqat tik yuqoriga va pastga harakatlantiring.',
};
export const M_SHRUG_ELBOW: Mistake = { title: 'Tirsaklarni bukish', why: 'Bitseps ishga qo‘shilib, trapetsiya kam ishlaydi.', fix: 'Qo‘llar to‘g‘ri — ilmoq kabi osilib tursin.' };
export const M_HEAD_FWD: Mistake = { title: 'Boshni oldinga cho‘zish', why: 'Bo‘yin mushaklari va bo‘g‘imlari zo‘riqadi.', fix: 'Nigoh oldinga, iyak biroz ichkariga.' };
export const SHRUG_BEN: Benefit = { id: 'grip', text: 'Og‘irlikni ushlab turish ushlash kuchini oshiradi, yelka kamarini mustahkamlaydi.' };

/* ---------- Orqa: tayanchli va bir tomonlama ---------- */
export const ROW_WHY = 'Engashgan holatda bel butun set davomida statik yuklama ostida: gavda silkitilsa yoki bel dumaloqlansa — bel jarohati xavfi.';
export const M_CHEST_OFF: Mistake = {
  title: 'Ko‘krakni tayanchdan uzish',
  why: 'Gavda silkinib, inersiya ishni bajaradi va bel yuklanadi.',
  fix: 'Vaznni kamaytiring, ko‘krak va qorinni tayanchga bosib turing.',
};
export const M_TWIST: Mistake = {
  title: 'Gavdani burish',
  why: 'Gavda buralib, inersiya ishni bajaradi va bel zo‘riqadi.',
  fix: 'Yelkalar polga parallel qolsin, vaznni kamaytiring.',
};
export const M_ELBOW_ANGLE: Mistake = {
  title: 'Tirsak burchagini o‘zgartirish',
  why: 'Tirsak bukilib-yozilsa mashq triseps mashqiga aylanadi, keng mushak kam ishlaydi.',
  fix: 'Tirsak burchagini butun takror davomida bir xil tuting.',
};
export const M_LEAN_BACK: Mistake = {
  title: 'Tepada orqaga «yotish»',
  why: 'Bel umurtqalari ortiqcha bukilib, disklarga bosim oshadi.',
  fix: 'Dumbani qisib, tik holatda to‘xtang.',
};
export const CHEST_SUP_BEN: Benefit = { id: 'backHealth', text: 'Ko‘krak tayanchli: orqa mushaklari belga yuklama tushmasdan ishlaydi.' };
export const UNI_BEN: Benefit = { id: 'balance', text: 'Har tomon alohida ishlaydi — kuch nomutanosibligi yashirinmaydi.' };
export const BACK_HINGE_LIGHT: JointRisk = {
  at: 'lowerBack',
  how: 'Bel dumaloqlansa yoki og‘irlik tanadan uzoqlashsa, bel disklari va paylari zo‘riqadi.',
  mod: 'Yengil vazn, bel tekis qoladigan amplituda; og‘riq bo‘lsa — tos ko‘tarish yoki ko‘prikcha.',
};
export const BACK_UNI: JointRisk = {
  at: 'lowerBack',
  how: 'Muvozanat uchun bel dumaloqlansa yoki tos burilsa, bel bo‘g‘imchalariga notekis yuklama tushadi.',
  mod: 'Bo‘sh qo‘l bilan tayaning, amplitudani kamaytiring; og‘riq bo‘lsa — ko‘prikcha yoki tos ko‘tarish.',
};
export const BACK_BENCH_ROW: JointRisk = {
  at: 'lowerBack',
  how: 'Tayanchsiz engashsangiz yoki gavda buralsa, bel yuklanadi.',
  mod: 'Bir qo‘l va bir tizza bilan skameykaga tayaning, bel tekis, gavda burilmasin.',
};

/* ---------- Yuqori blok va o‘tirib tortish ---------- */
export const PD_SEAT = 'Son yostig‘ini sonlarni mahkam bosib turadigan qilib sozlang.';
export const LAT_BEN: Benefit = { id: 'posture', text: 'Keng mushakni kuchaytirib, yelka kamarini to‘g‘ri holatda ushlashga yordam beradi.' };
export const CABLE_ROW_BACK: JointRisk = {
  at: 'lowerBack',
  how: 'Tana oldinga-orqaga silkitilsa, bel takror-takror bukilib-yoziladi.',
  mod: 'Gavda deyarli qimirlamasin, tizzalar yengil bukilgan, bel tekis.',
};
export const M_PD_LEAN: Mistake = { title: 'Haddan orqaga og‘ish', why: 'Mashq o‘tirib tortishga aylanib, keng mushak kam ishlaydi.', fix: 'Gavdani 10–20° dan ortiq og‘dirmang.' };
export const M_PD_SWING: Mistake = { title: 'Silkitib tortish', why: 'Gavda inersiyasi ishni bajaradi, bel va yelka zo‘riqadi.', fix: 'Vaznni kamaytiring, gavdani qotiring.' };
export const M_PD_ARMS: Mistake = {
  title: 'Qo‘l bilan tortish',
  why: 'Bitseps charchab, keng mushak to‘liq ishlamaydi.',
  fix: 'Harakatni tirsakdan boshlang: tirsakni pastga, biqinga olib boring.',
};
export const M_PD_HALF: Mistake = { title: 'Tepada cho‘zilmaslik', why: 'Keng mushak qisqa amplitudada ishlaydi.', fix: 'Har takrorda qo‘llarni tepada to‘liq cho‘zing.' };
export const M_WRIST_UNDER: Mistake = {
  title: 'Bilakni bukish',
  why: 'Ostdan ushlashda bilak orqaga bukilsa, bilak va tirsak zo‘riqadi.',
  fix: 'Bilaklar to‘g‘ri, og‘irlik kaftning pastki qismida yotsin.',
};

/* ---------- Turnikda tortilish ---------- */
export const PU_WHY = 'Butun tana vazni yelka va tirsakda: silkitib bajarish va turnikdan sakrab tushish — asosiy xavf.';
export const PU_BAR = 'Turnik mahkam, kaftlar quruq.';
export const PU_BOX = 'Balandga sakrab yetmaslik uchun ostiga platforma qo‘ying.';
export const PU_SHOULDER: JointRisk = {
  at: 'shoulder',
  how: 'Pastda yelka to‘liq bo‘shatilgan holda silkitish yelka kapsulasini zo‘riqtiradi; juda keng ushlash — qisilish.',
  mod: 'Yelka kengligida yoki neytral ushlang, pastda yelkalarni biroz «faol» tuting; og‘riq bo‘lsa — yuqori blokni tortish.',
};
export const PU_ELBOW: JointRisk = {
  at: 'elbow',
  how: 'Takror soni keskin oshsa, tirsak ichki qismidagi pay yallig‘lanadi («golfchi tirsagi»).',
  mod: 'Neytral ushlang, haftalik takror sonini asta oshiring, rezina bilan yengillashtiring.',
};
export const M_KIP: Mistake = { title: 'Silkinib tortilish', why: 'Inersiya ishni bajaradi, yelka keskin zo‘riqadi.', fix: 'Oyoqlarni biroz oldinga chiqarib, qorinni qotirib tortiling.' };
export const M_PU_HALF: Mistake = { title: 'Yarim amplituda', why: 'Pastda to‘liq osilmaslik keng mushakni to‘liq ishlatmaydi.', fix: 'Har takrorni to‘liq to‘g‘ri qo‘ldan boshlang.' };
export const M_PU_DROP: Mistake = { title: 'Pastga «tashlanish»', why: 'Tez tushish yelka va tirsakka zarba beradi.', fix: 'Tushishni 2–3 soniyada nazorat bilan bajaring.' };

/* ---------- Halqa va TRX ---------- */
export const RINGS_CHECK = 'Halqalar mahkam osilgan va bir xil balandlikda ekanini tekshiring.';
export const TRX_ANCHOR = 'TRX mahkamlash nuqtasi va karabin mustahkamligini tekshiring.';
export const TRX_EVEN = 'Ikkala dasta bir xil uzunlikda bo‘lsin.';
export const BODY_ROW_BEN: Benefit = { id: 'posture', text: 'O‘z vazni bilan orqa va kuraklarni kuchaytiradi — tortilishga tayyorlaydi, qaddi-qomatni tuzatadi.' };
export const M_HIPS_SAG: Mistake = { title: 'Tos osilib qolishi', why: 'Tana bir chiziqdan chiqib, bel zo‘riqadi va orqa kam ishlaydi.', fix: 'Dumba va qorinni qotirib, boshdan tovongacha bir chiziq tuting.' };

/* ---------- Yelka: boshdan yuqoriga itarish ---------- */
export const OVERHEAD_OK = 'Yelkangiz tepada to‘liq va og‘riqsiz harakatlanishini oldindan tekshiring.';
export const BREATH_OHP = 'Har takrordan oldin nafas olib qorin va dumbani qotiring, eng qiyin nuqtadan o‘tgach nafas chiqaring.';
export const OHP_RACK = 'Ramada boshlang: to‘sinlar yuqori ko‘krak sathida — ko‘tara olmasangiz shtangani ularga tushirasiz.';
export const OHP_CHIN = 'Iyakni biroz orqaga oling — shtanga yuz bo‘ylab tik chiziqda o‘tadi.';
export const OHP_BAIL = 'Shtangani nazorat bilan yuqori ko‘krakka yoki to‘sinlarga tushiring. Tepada muvozanat yo‘qolsa — oldinga itarib, orqaga cheking; orqaga tashlamang.';
export const OHP_WHY = 'Shtanga yuz va bosh ustidan o‘tadi: bel orqaga egilsa umurtqa siqiladi, shtanga iyak yoki burunga urilishi mumkin.';
export const SHOULDER_OHP: JointRisk = {
  at: 'shoulder',
  how: 'Yelka harakatchanligi yetmasa, yuk tepaga emas, oldinga ketadi; tirsaklar yoyilsa yelka tepasi qisiladi.',
  mod: 'Tirsaklar biroz oldinda, amplituda og‘riqsiz; og‘risa landmayn jimi yoki neytral ushlab gantel jimi.',
};
export const LOWBACK_OHP: JointRisk = {
  at: 'lowerBack',
  how: 'Dumba va qorin bo‘sh bo‘lsa, tana orqaga «yotadi» — bel bo‘g‘imchalari siqiladi.',
  mod: 'Dumba va qorinni qattiq qotiring, qovurg‘alar pastda; og‘riq bo‘lsa — suyanchiqli o‘rindiqda bajaring.',
};
export const M_BAR_FWD: Mistake = {
  title: 'Shtanga oldinga ketadi',
  why: 'Yuk muvozanat chizig‘idan chiqib, yelka va bel zo‘riqadi.',
  fix: 'Shtangani yuzga yaqin, tik chiziqda itaring; tepada bosh oldinga chiqsin.',
};
export const M_WRIST_BACK: Mistake = {
  title: 'Bilaklar orqaga qayriladi',
  why: 'Og‘ir yuk bilak bo‘g‘imiga tushadi, shtanga yo‘li oldinga og‘adi.',
  fix: 'Shtangani kaft asosiga qo‘ying: bilak to‘g‘ri, tirsak shtanga ostida.',
};
export const M_PRESS_HALF: Mistake = { title: 'Yarim amplituda', why: 'Yelka to‘liq ishlamaydi, kuch faqat qisqa oraliqda o‘sadi.', fix: 'Pastda iyak sathigacha tushing, tepada qo‘llarni to‘liq yozing.' };
export const OHP_BEN: Benefit = { id: 'core', text: 'Boshdan yuqoriga itarish butun tana barqarorligini oshiradi.' };
export const OHP_BONE: Benefit = { id: 'bone', text: 'Umurtqaga tik yuklama suyaklarni mustahkamlaydi.' };

/* ---------- Yelka: iyakka tortish va oldinga ko‘tarish ---------- */
export const SHOULDER_UPRIGHT: JointRisk = {
  at: 'shoulder',
  how: 'Tirsaklar yelkadan baland ko‘tarilsa, ichkariga burilgan yelkada tepadagi pay qisiladi.',
  mod: 'Tavsiya etilmaydi: gantelni yonga ko‘tarish. Shifokor ruxsati bilan — keng ushlash, ko‘krak sathida to‘xtash.',
};
export const WRIST_UPRIGHT: JointRisk = {
  at: 'wrist',
  how: 'Tor ushlashda tepada bilaklar keskin bukiladi.',
  mod: 'Ushlashni yelka kengligida yoki kengroq qiling; EZ-shtanga bilakka qulayroq.',
};
export const UPRIGHT_WHY = 'Yengil vazn bilan xavf kichik, lekin yelka qisilishiga moyil mashq: tirsaklar yelkadan oshmasin.';
export const M_UPRIGHT_HIGH: Mistake = { title: 'Iyakkacha tortish', why: 'Tirsaklar yelkadan oshib, yelka tepasi qisiladi.', fix: 'Tirsaklar yelka sathiga yetganda to‘xtang.' };
export const M_UPRIGHT_HANDS: Mistake = { title: 'Kaftlar bilan tortish', why: 'Bitseps ishlab, yelkaning yon qismi kam ishlaydi.', fix: 'Tirsaklar harakatni boshlasin va doim kaftdan balandda tursin.' };
export const UPRIGHT_BEN: Benefit = { id: 'posture', text: 'Yelkaning yon qismi va trapetsiyani birga kuchaytiradi.' };
export const SHOULDER_FRONT: JointRisk = {
  at: 'shoulder',
  how: 'Yuk yelka sathidan baland ko‘tarilsa yoki silkitilsa, yelka oldi payi zo‘riqadi.',
  mod: 'Yengil vazn, yelka sathigacha; og‘riqli oraliqni qisqartiring.',
};
export const FRONT_WHY = 'Yengil vazn bilan xavf past. Asosiy xato — gavdani orqaga tashlab silkitish.';
export const BREATH_RAISE = 'Ko‘targanda nafas chiqaring, sekin tushirganda nafas oling.';
export const M_FRONT_SWING: Mistake = { title: 'Gavdani orqaga tashlash', why: 'Yuk inersiya bilan chiqadi, bel zo‘riqadi.', fix: 'Vaznni kamaytiring, tizzalar yumshoq, qorin qotgan.' };
export const M_FRONT_HIGH: Mistake = { title: 'Yelkadan baland ko‘tarish', why: 'Yuk yelka oldidan trapetsiyaga o‘tadi.', fix: 'Qo‘llar yelka sathida to‘xtasin.' };
export const FRONT_BEN: Benefit = { id: 'joints', text: 'Yelka oldi mushagini alohida kuchaytiradi — jim mashqlarida zaif nuqtani to‘ldiradi.' };

/* ---------- Boshdan yuqorida ko‘tarib yurish ---------- */
export const CARRY_PATH = 'Yo‘lak bo‘sh va sirpanchiq emas.';
export const CARRY_BAIL = 'Charchasangiz gantelni nazorat bilan yelkaga tushiring; muvozanat yo‘qolsa uni yon tomonga, tanadan uzoqqa qo‘yib yuborib chetga chiqing.';
export const CARRY_SHOULDER: JointRisk = {
  at: 'shoulder',
  how: 'Tirsak to‘liq qulflanmasa yoki gantel yelka ustidan chiqib ketsa, yuk paylarga tushadi.',
  mod: 'Yengil gantel, qisqa masofa; tepaga qo‘l ko‘tarish og‘riqli bo‘lsa — fermer yurishi.',
};
export const CARRY_BACK: JointRisk = {
  at: 'lowerBack',
  how: 'Qovurg‘alar oldinga chiqib bel egilsa, bel bo‘g‘imchalari siqiladi.',
  mod: 'Qorinni qotiring, qovurg‘alar pastda; bel egilsa — vazn og‘ir.',
};
export const CARRY_BEN: Benefit = { id: 'core', text: 'Yelka barqarorligi va tanani tik ushlab turish kuchini birga oshiradi.' };
export const M_CARRY_ARCH: Mistake = { title: 'Belni egish', why: 'Yuk bel bo‘g‘imchalariga tushadi.', fix: 'Qovurg‘alarni pastga tortib, qorinni qotiring.' };
export const M_CARRY_ELBOW: Mistake = { title: 'Tirsak bukik', why: 'Yuk suyakka emas, mushak va paylarga tushadi — set erta tugaydi.', fix: 'Tirsakni to‘liq qulflang, bitseps quloq yonida.' };
export const LIGHT_CHECK = 'Yengil vazn — silkitmasdan 10–15 takror bajara oladigan.';
export const M_STAND_SWING: Mistake = { title: 'Gavda bilan silkitish', why: 'Inersiya ishni bajaradi, bel zo‘riqadi.', fix: 'Vaznni kamaytiring, tik turib bajaring.' };
export const SHRUG_WHY = 'Qisqa amplituda, yuk qo‘lda — xavf past. Asosiy xato — yelkalarni aylantirish va boshni oldinga cho‘zish.';

/* ---------- Yelka: Smit, gantel, landmayn ---------- */
export const SMITH_OH_STOPS = 'To‘xtatgichlarni iyak sathidan biroz pastga o‘rnating.';
export const SHOULDER_SMITH_OH: JointRisk = {
  at: 'shoulder',
  how: 'Qotirilgan yo‘l tanangizga moslashmaydi: shtanga bosh ortiga yoki juda chuqur tushsa, yelka tepasi qisiladi.',
  mod: 'Shtanga burun oldidan o‘tadigan joyda bo‘ling, pastda iyak sathida to‘xtang; og‘risa — gantel jimi.',
};
export const M_SEAT_ARCH: Mistake = { title: 'Belni suyanchiqdan uzish', why: 'Jim qiya jimga aylanib, bel egiladi.', fix: 'Dumba va kuraklar suyanchiqda, qorin qotgan.' };
export const DB_OH_CHECK = 'Suyanchig‘i tik o‘rindiq; gantellarni sonlarga qo‘yib, tizza turtkisi bilan yelka sathiga uzating.';
export const DB_OH_BAIL = 'Gantellarni yelkaga tushiring va yonga, sonlarga qo‘ying — boshdan yuqorida tashlab yubormang.';
export const LANDMINE_FIX = 'Shtanganing bir uchi landmayn tayanchida yoki burchakda mahkam turibdi — sirg‘alib chiqmaydi.';
export const LANDMINE_WHY = 'Yuk yoy bo‘ylab harakatlanadi, bosh ustidan o‘tmaydi — yelka uchun eng xavfsiz jimlardan.';
export const LANDMINE_BEN: Benefit = { id: 'joints', text: 'Yoy bo‘ylab itarish yelkaga tik jimdan yengilroq — yelka og‘rig‘ida yaxshi muqobil.' };

/* ---------- Yelka: gantel jimlari va turtki ---------- */
export const DB_OH_WHY = 'Gantellar bosh ustida: ushlash yoki muvozanat yo‘qolsa, gantel boshga tushishi mumkin; yelka qisilishiga moyil.';
export const DB_OH_TAKE = 'Gantellarni sonlarga qo‘yib, tizza turtkisi bilan yelka sathiga oling.';
export const SHOULDER_DB_OH: JointRisk = {
  at: 'shoulder',
  how: 'Tirsaklar to‘liq yonga yoyilib, gantellar chuqur tushsa yelka tepasi qisiladi.',
  mod: 'Neytral ushlash, tirsaklar biroz oldinda (kurak tekisligida), pastda gantel quloq sathida to‘xtasin.',
};
export const M_OH_FLARE: Mistake = { title: 'Tirsaklarni yonga yoyish', why: 'Yelka tepasi qisiladi.', fix: 'Tirsaklarni yelkadan biroz oldinda tuting.' };
export const M_SIDE_LEAN: Mistake = { title: 'Yonga qiyshayish', why: 'Bel yon tomonga egilib, yuk yelka ustidan chiqadi.', fix: 'Gavdani tik tuting, yengilroq yuk oling.' };
export const M_PP_DEEP: Mistake = { title: 'Chuqur cho‘kish', why: 'Turtki kuchsizlanib, gavda oldinga egiladi.', fix: 'Qisqa cho‘king — 5–10 sm, gavda tik.' };
export const M_PP_LEAN: Mistake = { title: 'Oldinga egilib cho‘kish', why: 'Yuk oldinga ketadi, bel va yelka zo‘riqadi.', fix: 'Tizzalar oldinga, gavda tik, og‘irlik tovonda.' };
export const M_Z_LEAN: Mistake = { title: 'Orqaga og‘ish', why: 'Muvozanat buziladi, bel egilib zo‘riqadi.', fix: 'Vaznni kamaytiring, gavdani tik tuting.' };
export const M_Z_ROUND: Mistake = { title: 'Bel dumaloqlanishi', why: 'Son orqasi tarang bo‘lsa, tos orqaga ag‘darilib bel bukiladi.', fix: 'Dumba ostiga yupqa mat yoki disk qo‘ying.' };
export const Z_BACK: JointRisk = {
  at: 'lowerBack',
  how: 'Son orqasi tarang bo‘lsa tos orqaga ag‘dariladi va bel bukilgan holda yuk oladi.',
  mod: 'Dumba ostiga yupqa mat qo‘ying, yengil vazn; og‘riq bo‘lsa — suyanchiqli o‘rindiqda jim.',
};
export const Z_BEN: Benefit = { id: 'core', text: 'Suyanchiq va oyoq yordamisiz itarish gavda mushaklarini kuchli ishlatadi.' };
export const UNI_CORE_BEN: Benefit = { id: 'core', text: 'Bir tomonlama yuk gavdani yonga egilishga qarshi ishlatadi.' };
export const BREATH_CARRY = 'Qorinni tarang tutib, qisqa va bir maromda nafas oling — yurish davomida nafasni ushlab turmang.';

/* ---------- Yelka: yonga ko‘tarish va orqa delta ---------- */
export const LATERAL_WHY = 'Yengil vazn, xavf past. Asosiy xato — silkitish va qo‘lni ichkariga burab ko‘tarish.';
export const SHOULDER_LATERAL: JointRisk = {
  at: 'shoulder',
  how: 'Qo‘l yelka sathidan baland ko‘tarilsa va bosh barmoq pastga «ag‘darilsa», yelka tepasidagi pay qisiladi.',
  mod: 'Yelka sathigacha, biroz oldinda (30°) ko‘taring; og‘riqli oraliqni qisqartiring.',
};
export const M_LAT_POUR: Mistake = { title: 'Bosh barmoqni pastga burish', why: 'Yelka ichkariga burilib, tepadagi pay qisiladi.', fix: 'Kaftlar polga, bosh barmoq biroz yuqoriga qaragan.' };
export const LATERAL_BEN: Benefit = { id: 'joints', text: 'Yelkaning yon mushagini alohida kuchaytirib, yelka bo‘g‘imini barqaror qiladi.' };
export const REAR_BEN: Benefit = { id: 'posture', text: 'Yelka orqasi va kuraklarni kuchaytirib, oldinga egilgan yelkalarni to‘g‘rilaydi.' };
export const M_REAR_TUCK: Mistake = { title: 'Tirsaklarni tanaga yaqin tortish', why: 'Yuk yelka orqasidan keng mushakka o‘tadi.', fix: 'Tirsaklarni yelka chizig‘i bo‘ylab yonga oling.' };
export const REAR_HINGE_BACK: JointRisk = {
  at: 'lowerBack',
  how: 'Engashgan holatda yuk silkitilsa yoki bel dumaloqlansa, bel bo‘g‘imchalari va disklar yuklanadi.',
  mod: 'Peshonani qiya skameykaga qo‘yib bajaring yoki trenajyorda orqa delta; vaznni kamaytiring.',
};

/* ---------- Girya: klin, jim, jerk ---------- */
export const KB_SPACE = 'Atrofda 2–3 m bo‘sh joy — hech kim yaqin o‘tmasin.';
export const KB_HANDLE = 'Kaftlar quruq, girya dastasi sirpanchiq emas.';
export const KB_DROP = 'To‘xtatish: giryani oyoqlar orasiga qaytarib, polga qo‘ying. Qo‘ldan chiqib ketayotgan bo‘lsa — qo‘yib yuboring va chetga o‘ting.';
export const KB_OH_BAIL = 'Ko‘tara olmasangiz giryani yelka oldidagi tayanch holatiga tushiring; tepada muvozanat yo‘qolsa — yon tomonga qo‘yib yuborib chetga chiqing, ushlashga urinmang.';
export const KB_BACK: JointRisk = {
  at: 'lowerBack',
  how: 'Girya beldan bukilib tortilsa yoki tepada bel orqaga egilsa, bel disklari va bo‘g‘imchalari zo‘riqadi.',
  mod: 'Yengil girya; avval girya silkitish va rumincha tortishni o‘zlashtiring. Og‘riq bo‘lsa — ko‘prikcha.',
};
export const KB_CLEAN_WRIST: JointRisk = {
  at: 'wrist',
  how: 'Girya qabulda bilak ustiga «ag‘darilib» urilsa yoki musht bukilsa, bilak lat yeydi va zo‘riqadi.',
  mod: 'Qo‘lni dasta atrofidan erta «o‘tkazing», musht to‘g‘ri; og‘risa — gantel bilan bajaring.',
};
export const M_KB_BANG: Mistake = { title: 'Girya bilakka urilishi', why: 'Girya ag‘darilib bilakka lat yetkazadi.', fix: 'Qo‘lni dasta atrofidan erta va tez o‘tkazing.' };
export const M_KB_ARMS: Mistake = { title: 'Qo‘l bilan tortish', why: 'Tos kuchi ishlatilmay, yelka va bel zo‘riqadi.', fix: 'Harakatni oyoq va tosning keskin itarishi bilan boshlang.' };

/* ---------- Qo‘l: bitseps ---------- */
export const CURL_PIN = 'Tirsaklar tana yonida qotirilgan — faqat bilak harakatlanadi.';
export const CURL_CHECK = 'Tirsaklar tana yonida, belni orqaga egmasdan.';
export const CURL_WHY = 'Xavf past. Asosiy xato — og‘ir vaznni tana bilan silkitib «otish».';
export const ELBOW_CURL: JointRisk = {
  at: 'elbow',
  how: 'Pastda tirsak keskin «tashlansa», bitseps payi cho‘zilib zo‘riqadi.',
  mod: 'Pastda nazorat bilan to‘xtang; og‘riq bo‘lsa — «bolg‘a» ushlash.',
};
export const WRIST_STRAIGHT_BAR: JointRisk = {
  at: 'wrist',
  how: 'To‘g‘ri shtanga bilaklarni tashqariga buraydi — bilak va tirsak tashqi qismi zo‘riqadi.',
  mod: 'EZ-shtanga yoki gantel bilan bajaring — bilak tabiiy burchakda qoladi.',
};
export const M_CURL_SWING: Mistake = { title: 'Gavdani silkitish', why: 'Bel ishlaydi, bitseps emas — bel jarohati xavfi.', fix: 'Vaznni kamaytiring, devorga suyanib bajarib ko‘ring.' };
export const M_CURL_ELBOW: Mistake = { title: 'Tirsaklarni oldinga chiqarish', why: 'Yelka oldi ishga qo‘shilib, bitseps yuki kamayadi.', fix: 'Tirsaklarni tana yonida qotiring.' };
export const M_CURL_HALF: Mistake = { title: 'Yarim amplituda', why: 'Bitseps to‘liq cho‘zilmaydi va qisqa oraliqda ishlaydi.', fix: 'Pastda qo‘lni deyarli to‘liq yozing.' };
export const M_CURL_DROP: Mistake = { title: 'Pastga «tashlab» yuborish', why: 'Pastda tirsak keskin to‘g‘rilanib, bitseps payi zo‘riqadi.', fix: '2–3 soniyada nazorat bilan tushiring.' };
export const CURL_BEN: Benefit = { id: 'grip', text: 'Qo‘l va bilak kuchini oshiradi — tortish mashqlarida ushlash mustahkamlanadi.' };
export const CURL_JOINT_BEN: Benefit = { id: 'joints', text: 'Bitseps va tirsak paylarini mustahkamlab, tortish mashqlarida tirsakni himoya qiladi.' };
export const REVERSE_BEN: Benefit = { id: 'grip', text: 'Bilak orqa mushaklarini kuchaytiradi — ushlash va bilak barqarorligi oshadi.' };
export const WRIST_REVERSE: JointRisk = {
  at: 'wrist',
  how: 'Ustdan ushlashda bilak orqaga bukilsa, bilak orqa mushaklari payi zo‘riqadi.',
  mod: 'Yengil vazn, bilak to‘g‘ri; og‘risa EZ-shtanga yoki «bolg‘a» ushlash.',
};
export const M_REVERSE_WRIST: Mistake = { title: 'Bilakni orqaga bukish', why: 'Yuk bilak payiga tushib, bilak og‘riydi.', fix: 'Bilakni qo‘l bilan bir chiziqda tuting, vaznni kamaytiring.' };
export const PREACHER_SEAT = 'qo‘ltiq tayanch tepasida, qo‘lning orqa qismi yostiqqa to‘liq yotadi';
export const PREACHER_ELBOW: JointRisk = {
  at: 'elbow',
  how: 'Skott tayanchida pastda tirsak to‘liq yoziladi — bitseps payi eng zaif holatda yuklanadi.',
  mod: 'Pastda tirsakni oxirigacha yozmang, sekin tushiring; og‘risa — oddiy gantel bilan bitseps.',
};
export const PREACHER_WHY = 'Tayanch silkitishga yo‘l qo‘ymaydi — xavf past. Asosiy xavf — pastda tirsakni keskin yozish.';
export const M_PREACHER_LIFT: Mistake = { title: 'Tirsakni yostiqdan uzish', why: 'Yelka va tana ishga qo‘shiladi — vazn juda og‘ir.', fix: 'Vaznni kamaytiring, qo‘lning orqa qismi yostiqqa yopishgan.' };

/* ---------- Qo‘l: triseps ---------- */
export const ELBOW_EXT: JointRisk = {
  at: 'elbow',
  how: 'Pastda tirsak chuqur bukilgan holda og‘ir vazn — triseps payi va tirsak bo‘g‘imiga katta yuklama.',
  mod: 'Yengil vazn, sekin tushirish, qisqaroq amplituda; og‘risa — arqon bilan blokda triseps.',
};
export const SHOULDER_OH_EXT: JointRisk = {
  at: 'shoulder',
  how: 'Qo‘l bosh ustida — yelka harakatchanligi yetmasa, bel egiladi va yelka qisiladi.',
  mod: 'Tavsiya etilmaydi: o‘rniga blokda triseps (pushdown) — qo‘l bosh ustiga ko‘tarilmaydi.',
};
export const OH_EXT_WHY = 'Yuk bosh ustida va ortida: ushlash bo‘shasa boshga yoki bo‘yinga tushadi; yelka va tirsak chuqur bukilgan holda yuklanadi.';
export const OH_EXT_SEAT = 'Imkon bo‘lsa suyanchiqli o‘rindiqda o‘tiring; tik turganda qorin va dumbani qotiring.';
export const M_EXT_FLARE: Mistake = { title: 'Tirsaklarni yonga yoyish', why: 'Yuk trisepsdan yelka va tirsak bo‘g‘imiga o‘tadi.', fix: 'Tirsaklarni yelka kengligida, oldinga qaratib qotiring.' };
export const M_EXT_ARM: Mistake = { title: 'Qo‘lning yuqori qismini qimirlatish', why: 'Yelka ishga qo‘shilib, triseps yuki kamayadi.', fix: 'Faqat bilak harakatlansin, vaznni kamaytiring.' };
export const M_EXT_FAST: Mistake = { title: 'Tez tushirish', why: 'Pastda tirsak payi keskin cho‘ziladi.', fix: '2–3 soniyada sekin tushiring.' };
export const TRI_BEN: Benefit = { id: 'joints', text: 'Trisepsni kuchaytirib, jim mashqlarida tirsakni qulflashni yaxshilaydi.' };
export const SHOULDER_CG: JointRisk = {
  at: 'shoulder',
  how: 'Pastki nuqtada yelka oldi cho‘ziladi; tirsaklar yonga yoyilsa, yelka bo‘g‘imi qisiladi.',
  mod: 'Tirsaklar tanaga yaqin (30–45°), amplituda og‘riqsiz nuqtagacha; og‘risa — blokda triseps.',
};
export const WRIST_CG: JointRisk = {
  at: 'wrist',
  how: 'Juda tor ushlashda bilak ichkariga va orqaga bukilib zo‘riqadi.',
  mod: 'Ushlash yelka kengligida (juda tor emas), shtanga kaft asosida.',
};
export const M_CG_NARROW: Mistake = { title: 'Juda tor ushlash', why: 'Bilak bo‘g‘imi buraladi.', fix: 'Yelka kengligidagi ushlash yetarli.' };
export const M_CG_FLARE: Mistake = { title: 'Tirsaklar yonga yoyiladi', why: 'Yuk trisepsdan yelka va ko‘krakka o‘tadi, yelka oldi qisiladi.', fix: 'Tirsaklarni tanaga 30–45° burchakda, yaqin tushiring.' };
export const CG_BEN: Benefit = { id: 'bone', text: 'Qo‘l va yelka suyaklariga yuklama beradi.' };
export const HAMMER_BEN: Benefit = { id: 'joints', text: 'Neytral ushlash tirsak va bilakni kamroq zo‘riqtiradi — tirsak og‘rig‘ida qulay variant.' };
export const HAMMER_CUE = 'Kaftlar butun harakat davomida bir-biriga qaragan.';
export const CUP_GRIP = 'Gantelni yuqori diski ostidan ikki kaft bilan mahkam «kosacha» qilib ushlang; disklari qotirilgan bo‘lsin.';
export const DB_OH_EXT_BAIL = 'Gantelni bosh ortidan yelka ustiga olib, oldingizga tushiring; ushlash bo‘shay boshlasa — set tugadi.';
export const M_KICK_DROP: Mistake = { title: 'Tirsakni tushirib yuborish', why: 'Qo‘lning yuqori qismi pastga tushib, yuk trisepsdan ketadi.', fix: 'Qo‘lning yuqori qismini tanaga parallel qotiring.' };
export const HAMMER_WHY = 'Neytral ushlash — tirsak va bilak uchun qulay, xavf past.';
export const SPIDER_CUE = 'Qo‘llar tik osilgan — oldinga yoki orqaga suzmaydi.';
export const SPIDER_WHY = 'Ko‘krak tayanchda, silkitish imkonsiz — xavf past.';
export const SPIDER_SEAT = 'skameyka 30–45°, ko‘krak tayanch tepasida';
export const M_SPIDER_FWD: Mistake = { title: 'Qo‘lni oldinga chiqarish', why: 'Yelka oldi ishga qo‘shilib, bitseps yuki kamayadi.', fix: 'Qo‘llar yelkadan tik pastga osilgan holda qolsin.' };
export const M_CONC_BODY: Mistake = { title: 'Gavda bilan tortish', why: 'Bel va yelka ishga qo‘shilib, bitseps yuki kamayadi.', fix: 'Gavda qimirlamasin, vaznni kamaytiring.' };
export const CONC_WHY = 'Tayanch bilan, yengil vazn — xavf past.';
export const CONC_CHECK = 'Tirsak songa mahkam tiralgan.';
export const PUSHDOWN_WHY = 'Blokda yuklama bir tekis — triseps uchun eng xavfsiz mashq.';
export const PUSHDOWN_ROPE = 'Tros uzilsa yuzga urilmasligi uchun boshni tros yo‘lidan biroz chetroq tuting.';
export const PUSHDOWN_PIN = 'Tirsaklar tana yonida qotirilgan — faqat bilak harakatlanadi.';
export const M_PUSHDOWN_ELBOW: Mistake = { title: 'Tirsaklarni oldinga chiqarish', why: 'Yelka va ko‘krak ishga qo‘shilib, triseps yuki kamayadi.', fix: 'Tirsaklarni tana yonida qotiring, vaznni kamaytiring.' };
export const M_PUSHDOWN_LEAN: Mistake = { title: 'Gavda bilan bosish', why: 'Tana og‘irligi ishni bajaradi, triseps kam ishlaydi.', fix: 'Gavdani biroz oldinga egib qotiring, faqat qo‘l harakatlansin.' };
export const SHOULDER_FLOOR_DIP: JointRisk = {
  at: 'shoulder',
  how: 'Qo‘llar tanadan orqada — chuqur tushilsa yelka oldi cho‘zilib qisiladi.',
  mod: 'Qisqa amplituda: tirsak 90° dan ko‘p bukilmasin; og‘risa — blokda triseps.',
};
export const WRIST_FLOOR_DIP: JointRisk = {
  at: 'wrist',
  how: 'Kaftlar orqada polga tiralgan — bilak keskin orqaga bukilib zo‘riqadi.',
  mod: 'Barmoqlarni biroz yon tomonga buring yoki mushtda bajaring.',
};
export const SHOULDER_DIP_MACH: JointRisk = {
  at: 'shoulder',
  how: 'Tutqichlar yuqorida juda baland bo‘lsa, yelka oldinga «tushib» qisiladi.',
  mod: 'O‘rindiqni moslang, tirsak 90° da to‘xtang; yelkalar pastda, ko‘krak ochiq.',
};
export const MACH_ARM_SEAT = 'qo‘lning orqa qismi yostiqqa to‘liq yotadi, tirsak trenajyor o‘qi bilan bir chiziqda';
export const BREATH_KICK = 'Qo‘lni yozganda nafas chiqaring, qaytarganda nafas oling.';
export const KICK_WHY = 'Yengil vazn — xavf past. Engashgan holatda bel tekis turishi kerak.';
export const KICK_CHECK = 'Bel tekis — tos bilan engashing.';
export const KICK_BACK: JointRisk = {
  at: 'lowerBack',
  how: 'Engashgan holatda bel bukilsa, bel bo‘g‘imlari zo‘riqadi.',
  mod: 'Bo‘sh qo‘l va tizzani skameykaga tirab, bir qo‘lda bajaring.',
};
export const M_DIP_FLARE: Mistake = { title: 'Tirsaklarni yonga yoyish', why: 'Yuk trisepsdan yelka bo‘g‘imiga o‘tadi.', fix: 'Tirsaklarni to‘g‘ri orqaga buking.' };
export const M_BODY_SAG: Mistake = { title: 'Tosning osilib qolishi', why: 'Tana bir chiziqdan chiqib, bel zo‘riqadi.', fix: 'Dumba va qorinni qotirib, tanani bir chiziqda tuting.' };
export const PLANK_CORE_BEN: Benefit = { id: 'core', text: 'Tana butun set davomida planka holatida — qorin va dumba ham ishlaydi.' };

/* ---------- Oyoq: o‘tirib-turish (squat) ---------- */
export const SQUAT_FOOT = 'Butun oyoq kafti bilan polni iting — tovon ko‘tarilmasin.';
export const SQUAT_KNEES = 'Tizzalar oyoq uchlari yo‘nalishida — ichkariga qulamaydi.';
export const SQUAT_BAR = 'Shtanga trapetsiya ustida, bo‘yin suyagida emas; ilgaklar yelka sathidan biroz pastda.';
export const SQUAT_WHY = 'Og‘ir shtanga umurtqa ustida: xato belga katta bosim beradi, ko‘tara olmasangiz shtanga ostida qolish xavfi bor.';
export const SQUAT_BAIL =
  'Ramada: pastga o‘tirib, shtangani to‘sinlarga qo‘ying va ostidan chiqing. Ramasiz: qo‘llarni qo‘yib yuborib, tosni oldinga itaring va oldinga chiqing — shtanga orqaga tushadi.';
export const BACK_SQUAT: JointRisk = {
  at: 'lowerBack',
  how: 'Pastda bel dumaloqlansa yoki tik turishda belni ortiqcha egsangiz, umurtqa disklari va bo‘g‘imchalariga yuklama oshadi.',
  mod: 'Tavsiya etilmaydi: kubok o‘tirish, gakk-mashina yoki oyoq press — umurtqaga o‘q yuklamasi kam.',
};
export const KNEE_SQUAT: JointRisk = {
  at: 'knee',
  how: 'Tizzalar ichkariga qulasa yoki pastda «sakrasangiz» tizzaga yonlama bosim tushadi.',
  mod: 'Og‘riqsiz chuqurlik, qutiga o‘tirish; tovon ostiga yupqa taglik tizza burchagini qulaylashtiradi.',
};
export const HIP_SQUAT: JointRisk = {
  at: 'hip',
  how: 'Chuqur o‘tirishda son tosga ko‘p bukiladi — tos-son bo‘g‘imida qisilish yoki og‘riq bo‘lsa, pastda zo‘riqadi.',
  mod: 'Chuqurlikni og‘riqsiz nuqtagacha cheklang, oyoqlarni biroz kengroq va uchlarini tashqariga qo‘ying.',
};
export const M_SQ_ROUND: Mistake = {
  title: 'Bel pastda dumaloqlanadi',
  why: 'Og‘ir vaznda bel dumaloqlansa, umurtqa disklari va paylariga yuklama oshadi.',
  fix: 'Faqat beli tekis qoladigan chuqurlikkacha tushing, qorinni qotiring, vaznni kamaytiring.',
};
export const M_SQ_KNEES: Mistake = {
  title: 'Tizzalar ichkariga qulaydi',
  why: 'Tizza paylari va meniskka yonlama bosim tushadi.',
  fix: 'Tizzalarni oyoq uchlari yo‘nalishida saqlang; zarur bo‘lsa vaznni kamaytiring.',
};
export const M_SQ_HALF: Mistake = { title: 'Yarim o‘tirish', why: 'Son va dumba to‘liq amplitudada ishlamaydi — kuch va mushak kamroq o‘sadi.', fix: 'Vaznni kamaytiring va son parallelgacha tushing.' };
export const M_SQ_HEELS: Mistake = { title: 'Tovonlar ko‘tariladi', why: 'Og‘irlik oyoq uchiga o‘tib, tizzaga bosim oshadi va muvozanat yo‘qoladi.', fix: 'Butun oyoq kafti bilan iting; chuqurlikni kamaytiring.' };
export const SQUAT_BONE: Benefit = { id: 'bone', text: 'Son suyagi va umurtqaga o‘q bo‘ylab yuklama suyak zichligini oshiradi.' };
export const LEG_MET: Benefit = { id: 'metabolic', text: 'Tanadagi eng katta mushaklar ishlaydi — qanddan foydalanish va energiya sarfi yuqori.' };
export const LEG_JOINTS: Benefit = { id: 'joints', text: 'Tizza va tos atrofidagi mushaklar mustahkamlanadi.' };

/* ---------- Oyoq: hamla va split-o‘tirish ---------- */
export const LUNGE_SPACE = 'Atrofda 2–3 qadam bo‘sh joy, pol sirpanchiq emas.';
export const LUNGE_WHY = 'Bir oyoqda, yuk bilan: muvozanat yo‘qolishi va tizzaning ichkariga qulashi asosiy xavf.';
export const KNEE_LUNGE: JointRisk = {
  at: 'knee',
  how: 'Qisqa qadam yoki tizzaning ichkariga qulashi tizza qopqog‘i va ichki paylarga bosimni oshiradi.',
  mod: 'Qadamni uzaytiring, chuqurlikni og‘riqsiz nuqtagacha cheklang; og‘riq bo‘lsa — orqaga hamla yoki oyoq press.',
};
export const KNEE_BULG: JointRisk = {
  at: 'knee',
  how: 'Qadam qisqa bo‘lsa old tizza haddan oldinga chiqadi, ichkariga qulasa — yonlama bosim.',
  mod: 'Skameyka pastroq, qadam uzunroq; avval o‘z vazni bilan; og‘riqsiz amplituda.',
};
export const HIP_BULG: JointRisk = {
  at: 'hip',
  how: 'Orqa oyoq son bo‘g‘imining oldi kuchli cho‘ziladi.',
  mod: 'Tavsiya etilmaydi: oyoq press yoki tos ko‘tarish — son bo‘g‘imi chuqur bukilmaydi.',
};
export const BULG_CHECK = 'Skameyka tizza balandligida yoki pastroq, sirpanmaydi; holatni avval yuksiz toping.';
export const M_LUNGE_SHORT: Mistake = { title: 'Qadam juda qisqa', why: 'Old tizza haddan oldinga chiqib, tovon ko‘tariladi — tizzaga bosim oshadi.', fix: 'Qadamni uzaytiring: pastda old boldir deyarli tik.' };
export const M_LUNGE_LEAN: Mistake = { title: 'Gavdani oldinga tashlash', why: 'Yuk belga o‘tadi, muvozanat yo‘qoladi.', fix: 'Ko‘krak tik, qorin qotgan; vaznni kamaytiring.' };
export const M_LUNGE_KNEE: Mistake = { title: 'Old tizza ichkariga qulaydi', why: 'Tizza paylari va meniskka yonlama bosim tushadi.', fix: 'Tizzani ikkinchi-uchinchi barmoq yo‘nalishida saqlang.' };
export const BAR_LUNGE_BAIL = 'Muvozanat yo‘qolsa, oyoqlarni yaqinlashtirib ikki oyoqda turing. Yiqilayotgan bo‘lsangiz — shtangani orqaga tashlab, oldinga chiqing.';
export const SPLIT_BAL_BEN: Benefit = { id: 'balance', text: 'Muvozanat va tos barqarorligini yaxshilaydi, oyoqlar teng rivojlanadi.' };

/* ---------- Oyoq: sondan bukilish (hinge) ---------- */
export const HINGE_CUE = 'Harakat «tos bilan eshik yopish»ga o‘xshaydi — tos orqaga.';
export const HINGE_STOP = 'Son orqasi tarang tortilganda to‘xtang — bel dumaloqlanmasin.';
export const M_HINGE_SQUAT: Mistake = { title: 'Tizzalar ortiqcha bukiladi', why: 'Mashq o‘tirishga aylanib, son orqasi kam ishlaydi.', fix: 'Tizza burchagini doimiy saqlang, harakat faqat tosdan.' };
export const HAM_BEN: Benefit = { id: 'joints', text: 'Son orqasi kuchi tizzani barqaror qiladi.' };
export const HINGE_POSTURE: Benefit = { id: 'posture', text: 'Orqa zanjir mushaklari qaddi-qomatni tik ushlaydi.' };

/* ---------- Oyoq: tos ko‘tarish ---------- */
export const THRUST_PAD = 'Shtanga ostida qalin yostiq — tos suyagi ezilmaydi.';
export const THRUST_BENCH = 'Skameykani devorga yoki og‘ir jihozga tirang — orqaga siljimasin.';
export const THRUST_CUE = 'Iyak ko‘krakka yaqin, nigoh oldinga — qovurg‘alar pastda.';
export const THRUST_TOP = 'Tepada tos tana bilan bir chiziqda — 1 soniya qising.';
export const THRUST_BACK: JointRisk = {
  at: 'lowerBack',
  how: 'Tepada harakat tosdan emas, beldan davom etsa (bel ortiqcha egiladi) — bel bo‘g‘imchalari siqiladi.',
  mod: 'Tepada iyak ko‘krakka yaqin, qovurg‘alar pastda; tos tana chizig‘iga yetganda to‘xtang.',
};
export const M_THRUST_ARCH: Mistake = { title: 'Belni egib ko‘tarish', why: 'Harakat dumbadan belga o‘tadi.', fix: 'Iyakni va qovurg‘alarni pastga tushiring — tos orqaga «buralsin».' };
export const M_THRUST_FEET: Mistake = {
  title: 'Oyoqlar noto‘g‘ri joyda',
  why: 'Oyoq uzoq bo‘lsa son orqasi, yaqin bo‘lsa son oldi ishlab, dumba kam yuklanadi.',
  fix: 'Tepada boldirlar tik bo‘ladigan masofaga qo‘ying.',
};
export const M_THRUST_HALF: Mistake = { title: 'Tosni oxirigacha ko‘tarmaslik', why: 'Dumba eng kuchli qisiladigan nuqta yo‘qoladi.', fix: 'Tos tana bilan bir chiziqqa yetguncha ko‘taring.' };
export const GLUTE_BACK_BEN: Benefit = { id: 'backHealth', text: 'Kuchli dumba belni yengillashtiradi.' };
export const GLUTE_POSTURE: Benefit = { id: 'posture', text: 'Tosning to‘g‘ri holatini qo‘llab-quvvatlaydi.' };

/* ---------- Oyoq: Smit mashinasi ---------- */
export const SMITH_FEET = 'Oyoq holatini avval bo‘sh shtanga bilan toping — yo‘l qotirilgan, yuk bilan tuzatib bo‘lmaydi.';
export const SMITH_LEG_WHY = 'Yo‘nalish qotirilgan va to‘xtatgichlar bor — erkin shtangadan xavfsizroq; noto‘g‘ri oyoq holati tizza va belni zo‘riqtiradi.';

/* ---------- Oyoq: bir oyoqda o‘tirish («pistolet») ---------- */
export const PISTOL_WHY = 'Bir oyoqda chuqur o‘tirish: muvozanat yo‘qolishi va tizzaning zo‘riqishi asosiy xavf.';
export const PISTOL_CHECK = 'Avval yuksiz, quti yoki skameykaga o‘tirib bajarib ko‘ring; yonida tayanch bo‘lsin.';
export const KNEE_PISTOL: JointRisk = {
  at: 'knee',
  how: 'Bir oyoqda chuqur o‘tirishda butun og‘irlik bitta tizzaga tushadi; tizza ichkariga qulasa — yonlama bosim.',
  mod: 'Quti yoki skameykaga o‘tirib, amplitudani qisqartiring; avval tayanchni ushlab bajaring.',
};
export const M_PISTOL_DROP: Mistake = { title: 'Pastga «tushib» ketish', why: 'Pastda nazorat yo‘qolib, tizza va bel zarba oladi.', fix: 'Sekin, 3 soniyada tushing; kerak bo‘lsa quti qo‘ying.' };
export const PISTOL_STEPS = [
  'Tosni orqaga olib, tayanch tizzani sekin buking; erkin oyoq oldinga cho‘zilgan, poldan yuqorida.',
  'Dumba tovonga yaqinlashguncha yoki son polga parallel bo‘lguncha tushing.',
  'Tovon bilan itarib, oyoqni to‘liq yozib turing.',
  'Bir tomonni tugatib, oyoqni almashtiring.',
];
export const PISTOL_ANKLE = 'To‘piq qattiq bo‘lsa, tovon ostiga yupqa disk qo‘ying.';
export const PISTOL_BEN: Benefit = { id: 'balance', text: 'Bir oyoqda kuch, muvozanat va to‘piq harakatchanligini oshiradi.' };

/* ---------- Oyoq: platformaga chiqib muvozanat ---------- */
export const STEP_WHY = 'Balandlikka chiqib bir oyoqda muvozanat: platforma qimirlasa yoki oyoq sirpansa — yiqilish.';
export const STEP_FOOT = 'Bir oyoqni to‘liq kaft bilan platforma ustiga qo‘ying.';
export const STEP_STEPS = [
  'Oldingi oyoq kafti bilan itarib, oyoqni yozing va platformaga ko‘tariling.',
  'Ko‘tarilayotganda ikkinchi tizzani son tos sathiga yetguncha oldinga ko‘taring.',
  'Ishlayotgan oyoqda tik turib, bir lahza muvozanatni ushlang.',
  'Erkin oyoqni, so‘ng ishlayotgan oyoqni nazorat bilan polga tushiring; takrorlardan so‘ng almashtiring.',
];
export const BREATH_STEP = 'Ko‘tarilayotganda nafas chiqaring, tushayotganda nafas oling.';
export const STEP_KNEE: JointRisk = {
  at: 'knee',
  how: 'Platforma juda baland bo‘lsa, tizza chuqur bukilgan holda yuklanadi; tushishda «sakrash» tizzaga zarba.',
  mod: 'Pastroq platforma, sekin va nazorat bilan tushing.',
};
export const STEP_CHECK = ['Platforma qimirlamaydi, sirpanmaydi; balandligi tizza sathidan past.', 'Oyoq kafti platformaga to‘liq qo‘yiladi.'];
export const M_STEP_PUSH: Mistake = { title: 'Pastdagi oyoq bilan sakrash', why: 'Ish ishlayotgan oyoqdan pastdagi oyoqqa o‘tadi.', fix: 'Pastdagi oyoq faqat polni tark etadi — itarmaydi.' };
export const M_STEP_LEAN: Mistake = { title: 'Muvozanatda orqaga og‘ish', why: 'Yiqilish xavfi, bel egiladi.', fix: 'Gavdani tik, tosni to‘g‘ri tuting; yuk bo‘lsa — yengilroq oling.' };
export const STEP_BAL_BEN: Benefit = { id: 'balance', text: 'Bir oyoqda muvozanat va tos barqarorligini yaxshilaydi.' };
export const STEP_BAIL = 'Muvozanat yo‘qolsa yukni yonga qo‘yib yuboring va orqaga, polga tushing.';

/* ---------- Oyoq: bir oyoqda rumincha tortish ---------- */
export const SLRDL_WHY = 'Bir oyoqda engashish: muvozanat va bel holatini bir vaqtda nazorat qilish kerak.';
export const SLRDL_CHECK = 'Yonida devor yoki tayanch bo‘lsin; avval yuksiz 5–6 takror bilan muvozanatni sinang.';
export const SLRDL_BACK: JointRisk = {
  at: 'lowerBack',
  how: 'Muvozanat uchun bel dumaloqlansa yoki tos burilsa, bel bo‘g‘imchalariga notekis yuklama tushadi.',
  mod: 'Bo‘sh qo‘l bilan devorga tayaning, amplitudani kamaytiring; og‘riq bo‘lsa — ko‘prikcha yoki tos ko‘tarish.',
};
export const M_SLRDL_HIP: Mistake = {
  title: 'Tosni yonga ochish',
  why: 'Gavda buriladi, bel notekis yuklanadi va son orqasi kam ishlaydi.',
  fix: 'Ikkala son suyagi polga qaragan; burilsangiz — to‘xtab, amplitudani qisqartiring.',
};

/* ---------- Oyoq: son yon va ichki mushaklari ---------- */
export const HIP_ABD: JointRisk = {
  at: 'hip',
  how: 'Son tashqi qismida paylar og‘riyotgan bo‘lsa, og‘ir yuk va keskin harakat ularni ta’sirlantiradi.',
  mod: 'Yengil yuk, sekin sur’at va og‘riqsiz amplituda.',
};
export const HIP_ADD: JointRisk = {
  at: 'hip',
  how: 'Keng nuqtada «sakrash» chov paylari va son ichki mushaklarini tortadi.',
  mod: 'Kenglikni og‘riqsiz oraliqqa cheklang, yengil yuk va sekin harakat.',
};
export const M_ABD_LEAN: Mistake = { title: 'Gavdani yonga egish', why: 'Harakat sondan emas, beldan bo‘ladi — dumba yon mushagi kam ishlaydi.', fix: 'Gavda tik; oyoqni egilmasdan chiqadigan balandlikkacha ko‘taring.' };
export const M_ABD_TOE: Mistake = { title: 'Oyoq uchini tashqariga burish', why: 'Son oldi mushaklari ishga qo‘shilib, dumba yon mushagi kam ishlaydi.', fix: 'Oyoq uchi oldinga qaragan.' };
export const M_ADD_TWIST: Mistake = { title: 'Tosni burish', why: 'Burilish yukni son ichki mushaklaridan oladi.', fix: 'Tos va ko‘krak oldinga qaragan.' };
export const M_SWING: Mistake = { title: 'Oyoqni silkitish', why: 'Inersiya ishlaydi, mushak emas; chov va son paylari keskin tortiladi.', fix: 'Sekin, 1 soniya to‘xtab bajaring; yukni kamaytiring.' };
export const ABD_BEN: Benefit = { id: 'joints', text: 'Dumba yon mushagi tos va tizzani barqaror ushlaydi — tizzaning ichkariga qulashini kamaytiradi.' };
export const ADD_BEN: Benefit = { id: 'joints', text: 'Son ichki mushaklarini kuchaytirib, chov jarohati xavfini kamaytiradi.' };
export const S_GROIN = 'Chovda yoki son ichki tomonida o‘tkir «tortilish» yoki «chirt» etish — mushak cho‘zilishi, davom etmang';
export const S_HIP_OUT = 'Son tashqi tomonida o‘tkir, sanchiqli og‘riq';

/* ---------- Oyoq: oyoq press ---------- */
export const LP_WHY = 'Juda og‘ir vazn ko‘tariladi: pastda tos o‘rindiqdan uzilsa bel bukiladi, tepada tizzani qulflash xavfli.';
export const LP_STOPS = 'Yon to‘xtatgichlarni pastki nuqtangizdan biroz pastroqqa o‘rnating.';
export const LP_SEAT = 'Bel va dumba o‘rindiqqa to‘liq tegib tursin.';
export const LP_BAIL = 'Platformani to‘xtatgichlarga tushiring va ostidan chiqing. To‘xtatgichi yo‘q trenajyorda og‘ir setlarni faqat sug‘urtachi bilan bajaring.';
export const LP_KNEE: JointRisk = {
  at: 'knee',
  how: 'Tepada tizzani to‘liq qulflash og‘ir vaznda tizzani orqaga bukib yuborishi mumkin; chuqur pastda tizzaga bosim ortadi.',
  mod: 'Oyoqlarni platformada balandroq qo‘ying, amplituda og‘riqsiz, tepada tizza yengil bukilgan qolsin.',
};
export const LP_HIP: JointRisk = {
  at: 'hip',
  how: 'Platforma juda past tushsa, son qoringa yaqinlashib tos-son bo‘g‘imining old qismi qisiladi.',
  mod: 'Amplitudani tos o‘rindiqdan uzilmaydigan nuqtagacha cheklang; oyoqlarni kengroq qo‘ying.',
};
export const LP_BACK: JointRisk = {
  at: 'lowerBack',
  how: 'Juda pastga tushganda tos va bel o‘rindiqdan ko‘tarilib dumaloqlanadi — og‘ir vaznda diskka xavfli.',
  mod: 'Amplitudani tos o‘rindiqdan uzilmaydigan nuqtagacha cheklang; bel va dumba tayanchga yopishgan bo‘lsin.',
};
export const M_LP_LOCK: Mistake = { title: 'Tizzani qulflash', why: 'Og‘ir vaznda tizza orqaga bukilib ketishi mumkin.', fix: 'Tepada tizzani yengil bukik qoldiring.' };
export const M_LP_BUTT: Mistake = { title: 'Tosni o‘rindiqdan uzish', why: 'Pastda bel dumaloqlanib, disklarga og‘ir yuk tushadi.', fix: 'Amplitudani tos uzilmaydigan nuqtagacha cheklang.' };
export const LP_JOINT_BEN: Benefit = { id: 'joints', text: 'Bel tayanchda — umurtqaga o‘q yuklamasisiz oyoqlarni og‘ir vazn bilan kuchaytiradi.' };
export const M_KNEE_FLOOR: Mistake = { title: 'Orqa tizzani polga urish', why: 'Tizza qopqog‘i zarba oladi.', fix: 'Tizzani poldan 2–3 sm yuqorida to‘xtating.' };
export const REV_LUNGE_BEN: Benefit = { id: 'joints', text: 'Orqaga qadam old tizzaga oldinga hamladan kamroq yuklama beradi.' };

/* ---------- Oyoq: son orqasini bukish (trenajyor, rezina, TRX) ---------- */
export const M_CURL_HIPS: Mistake = { title: 'Tosni ko‘tarish', why: 'Bel egilib, yuk son orqasidan belga o‘tadi.', fix: 'Tos tayanchga bosilgan bo‘lsin; vaznni kamaytiring.' };
export const M_CURL_JERK: Mistake = { title: 'Silkitib bukish', why: 'Inersiya ishlaydi, son orqasi keskin tortilib cho‘zilishi mumkin.', fix: 'Sekin buking, tepada 1 soniya to‘xtang.' };
export const HAM_CURL_BACK: JointRisk = {
  at: 'lowerBack',
  how: 'Og‘ir vaznda tos tayanchdan ko‘tarilsa, bel egilib zo‘riqadi.',
  mod: 'Yengilroq vazn, tos tayanchga bosilgan; og‘risa — o‘tirib oyoq bukish.',
};
export const UNI_WEAK_FIRST = 'Kuchsizroq oyoqdan boshlang — kuchliroq oyoqda ham shuncha takror.';

/* ---------- Oyoq: BOSU ---------- */
export const BOSU_WHY = 'Beqaror sirt: asosiy xavf — oyoq sirpanib yiqilish va to‘piqning qayrilishi.';
export const BOSU_CHECK = 'BOSU tekis, sirpanchiq bo‘lmagan polda, gumbaz tepaga; atrofda bo‘sh joy.';
export const BOSU_BAIL = 'Muvozanat yo‘qolsa BOSUdan bir oyoq bilan polga tushing — sakramang.';

/* ---------- Oyoq: polda yotib, tizzada turib ---------- */
export const KNEE_PAD = 'Tizza ostiga yumshoq to‘shak qo‘ying.';
export const KNEE_KNEEL: JointRisk = {
  at: 'knee',
  how: 'Qattiq polda tizza qopqog‘i bosiladi va og‘riydi.',
  mod: 'Tizza ostiga yumshoq to‘shak yoki yostiq qo‘ying.',
};
export const M_PELVIS_ROLL: Mistake = { title: 'Tosni orqaga ag‘darish', why: 'Harakat beldan bo‘ladi — dumba yon mushagi kam ishlaydi.', fix: 'Sonlar ustma-ust; amplitudani kichraytiring.' };
export const M_HIP_TWIST: Mistake = { title: 'Tosni bir tomonga og‘dirish', why: 'Bir tomon ko‘proq ishlaydi, bel buraladi.', fix: 'Tos ikki tomonda bir sathda; sekinroq bajaring.' };
export const QUAD_LONG_BEN: Benefit = { id: 'joints', text: 'Son oldi va tizza payini cho‘zilgan holatda kuchaytiradi.' };

/* ---------- Oyoq: rezina, fitbol, umumiy iboralar ---------- */
export const BREATH_LEG_LIFT = 'Oyoqni ko‘tarayotganda nafas chiqaring, qaytarayotganda nafas oling.';
export const M_BOX_DROP: Mistake = { title: 'Qutiga «yiqilib» o‘tirish', why: 'Qorin tarangligi yo‘qoladi, umurtqa zarba oladi.', fix: 'Qutiga faqat yengil teging va darhol turing.' };
export const M_TOP_LEAN: Mistake = { title: 'Tepada orqaga og‘ish', why: 'Dumba qisilishi o‘rniga bel egiladi, bo‘g‘imchalar siqiladi.', fix: 'Tepada tik turing: tos oldinga, qovurg‘alar pastda.' };
export const STACK_BAIL = 'Oyoqni sekin qaytaring — yuk blokka tushadi.';
export const M_BAND_FAST: Mistake = { title: 'Tez va silkitib bajarish', why: 'Rezina keskin qaytadi, dumba yon mushagi kam ishlaydi.', fix: 'Sekin oching, tepada to‘xtang.' };
export const M_ARM_PULL: Mistake = { title: 'Qo‘l bilan tortib turish', why: 'Yuk oyoqlardan qo‘llarga o‘tadi.', fix: 'Tutqichni yengil ushlang, oyoq bilan iting.' };
export const WRIST_PALM: JointRisk = {
  at: 'wrist',
  how: 'Tayanch bilak 90° bukilgan holda gavda og‘irligini ushlaydi.',
  mod: 'Mushtga yoki tirsakka tayaning.',
};
export const BREATH_KNEE_OPEN = 'Tizzani ochayotganda nafas chiqaring, yopayotganda nafas oling.';
export const BREATH_STEADY = 'Bir maromda nafas oling — nafasni ushlab turmang.';
export const UNSTABLE_CORE_BEN: Benefit = { id: 'core', text: 'Beqaror tayanch dumba va qorinni tosni barqaror ushlashga majbur qiladi.' };
export const BAND_FOOT = 'Rezina oyoq ostida mahkam: oyoqlarni uning o‘rtasiga qo‘ying.';
export const MINI_KNEES = 'Mini-rezinani ikkala oyoqqa tizzadan biroz yuqoriroq taqing.';
export const FITBALL_CHECK = 'Fitbol yaxshi damlangan, yoriqsiz; pol sirpanchiq emas.';
export const M_KNEES_IN_BAND: Mistake = { title: 'Tizzalarni ichkariga qulatish', why: 'Dumba yon mushagi ishlamaydi, tizza paylari zo‘riqadi.', fix: 'Tizzalarni rezinaga qarshi tashqariga iting.' };
export const M_HIP_SWING: Mistake = { title: 'Tosni silkitish', why: 'Inersiya ishlaydi, son orqasi kam yuklanadi.', fix: 'Son va tos joyida; sekin buking.' };
export const WALL_SUPPORT = 'Yonida devor yoki stul — muvozanat uchun.';

/* ---------- Qorin va kor: tayanch holatlar (g10, g17, g20–21) ---------- */
export const DOG_START = '«Pastga qaragan it» holatiga keling: tos baland, kaftlar yelka kengligida, barmoqlar keng yoyilgan.';
export const DOG_MAT = 'Gilam yoki sirpanmaydigan yuzada bajaring.';
export const DOG_WHY = 'O‘z vazni, sekin harakat — xavf past. Bilak va yelkaga tayanch yuklama tushadi.';
export const SHOULDER_DOG: JointRisk = {
  at: 'shoulder',
  how: 'Yelkalar quloqqa «cho‘kib» qolsa, tana og‘irligi yelka tepasiga tushadi.',
  mod: 'Polni itarib, yelkalarni quloqdan uzoq tuting; og‘risa tizzalarni bukib, tosni pastroq tuting.',
};
export const TABLE_WRIST: JointRisk = {
  at: 'wrist',
  how: 'Qo‘llar orqada bo‘lganda bilak keskin bukilib, gavda og‘irligini ushlaydi.',
  mod: 'Barmoqlarni oyoq tomonga qarating yoki mushtga tayaning.',
};
export const TABLE_SHOULDER: JointRisk = {
  at: 'shoulder',
  how: 'Qo‘llar orqada bo‘lganda yelka oldi cho‘ziladi; yelkalar quloqqa ko‘tarilsa, bo‘g‘im siqiladi.',
  mod: 'Yelkalarni pastga tushiring; og‘risa — polda ko‘prikcha.',
};

/* ---------- Qorin va kor: umumiy iboralar (g20–21) ---------- */
export const CORE_MAT = 'Ostida yumshoq gilam.';
export const BREATH_CRUNCH = 'Qisqarayotganda nafas chiqaring, qaytayotganda nafas oling.';
export const NECK_CRUNCH: JointRisk = {
  at: 'neck',
  how: 'Boshni qo‘llar bilan oldinga tortish bo‘yin umurtqalarini bukadi.',
  mod: 'Barmoq uchlarini chakkaga qo‘ying yoki qo‘llarni ko‘krakda chalishtiring, nigoh shiftda.',
};
export const BACK_FLEX: JointRisk = {
  at: 'lowerBack',
  how: 'Ko‘p marta takrorlanadigan umurtqa bukilishi disk bilan bog‘liq bel og‘rig‘ini kuchaytirishi mumkin.',
  mod: 'Amplitudani qisqartiring (faqat kuraklar ko‘tariladi); og‘risa — «o‘lik qo‘ng‘iz» yoki planka.',
};
export const BACK_LEGS: JointRisk = {
  at: 'lowerBack',
  how: 'Oyoqlar pastga tushganda bel poldan uzilib egiladi — bel umurtqalari siqiladi.',
  mod: 'Oyoqlarni balandroq ushlang yoki tizzalarni buking; og‘risa — «o‘lik qo‘ng‘iz».',
};
export const M_NECK_PULL: Mistake = { title: 'Boshni qo‘l bilan tortish', why: 'Bo‘yin bukilib zo‘riqadi, qorin kam ishlaydi.', fix: 'Barmoq uchlari chakkada, nigoh shiftga.' };
export const M_BACK_LIFT: Mistake = { title: 'Belning poldan uzilishi', why: 'Yuk qorindan bel umurtqalariga o‘tadi.', fix: 'Belni polga bosing, oyoqlarni balandroq ushlang.' };
export const M_LEG_SWING: Mistake = { title: 'Oyoqlarni silkitish', why: 'Inersiya ishlaydi, qorin kam yuklanadi.', fix: 'Sekin ko‘taring, yanada sekinroq tushiring.' };
export const M_CORE_RUSH: Mistake = { title: 'Shoshilib bajarish', why: 'Harakat inersiya bilan bo‘ladi, nazorat yo‘qoladi.', fix: 'Har takrorni 2–3 soniyada, nazorat bilan bajaring.' };
export const ABS_BEN: Benefit = { id: 'core', text: 'Qorin mushaklarini kuchaytiradi — tana barqarorligi oshadi.' };
export const ABS_POSTURE_BEN: Benefit = { id: 'posture', text: 'Kuchli qorin tosni to‘g‘ri ushlab, qaddi-qomatni yaxshilaydi.' };
export const OBL_BEN: Benefit = { id: 'core', text: 'Qiyshiq mushaklar tanani burilish va yonga egilishda barqaror ushlaydi.' };

/* ---------- Butun tana va kardio (g22–24) ---------- */
export const S_CARDIO = 'Ko‘krakda og‘riq yoki siqilish, kuchli nafas qisishi yoki bosh aylanishi — darhol to‘xtang, o‘tiring';
export const SWING_BREATH = 'Yuk orqaga ketganda nafas oling, tos oldinga otilganda keskin nafas chiqaring.';
