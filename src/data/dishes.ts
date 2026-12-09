// Milliy taomlar ma’lumotnomasi: tartib (ommabopligi bo‘yicha), belgi, foydali maslahat va yengil retsept (bo‘lsa).
// Kaloriya va makrolar — foods.ts dagi 100 g qiymatlardan, porsiya — odatiy idish (birinchi o‘lchov).
import type { FoodIconName } from './foodIcons';
import { FOOD_MAP, type FoodItem } from './foods';

export interface DishInfo {
  id: string;
  /** rasm bo‘lmaganda ko‘rinadigan belgi */
  icon: FoodIconName;
  tip: string;
  /** yengilroq, oqsilga boy varianti — retsept id */
  light?: string;
}

const D = (id: string, icon: FoodIconName, tip: string, light?: string): DishInfo => ({ id, icon, tip, light });

export const DISHES: DishInfo[] = [
  D('osh', 'rice', 'Guruchni kamroq, go‘sht va achchiq-chuchukni ko‘proq oling. Haftada 1–2 marta — mutlaqo mumkin.', 'light-plov'),
  D('somsa', 'somsa', 'Tandir somsa yog‘li: bitta somsa — bir mahal ovqatning yarmi. Ko‘katli yoki qovoqli varianti yengilroq.'),
  D('lagmon', 'noodles', 'Go‘shtli qismini ko‘paytirib, xamirini kamaytiring.', 'chicken-lagman'),
  D('manti', 'dumpling', 'Qatiq bilan yeng — oqsil qo‘shiladi. 5 dona — to‘yimli bir mahal.'),
  D('shashlik', 'skewer', 'Oqsilga boy, uglevod yo‘q. Non va yog‘li qismini kamroq, achchiq-chuchukni ko‘proq.', 'oven-kebab'),
  D('shorva', 'soup', 'Go‘shtli sho‘rva oqsilga boy; ustidagi yog‘ini olib tashlang.'),
  D('mastava', 'soup', 'Yengil va to‘yimli — kechki ovqatga mos.', 'mastava-light'),
  D('chuchvara', 'dumpling', 'Sho‘rvali chuchvara qovurilganidan ancha yengil.'),
  D('dimlama', 'pot', 'Sabzavotga boy, yog‘ kam — eng foydali milliy taomlardan.', 'dimlama'),
  D('moshxorda', 'soup', 'Mosh — o‘simlik oqsili va tolaga boy.', 'moshxorda-light'),
  D('qozon-kabob', 'pot', 'Kartoshkasi yog‘da qovurilgan — salat bilan muvozanatlang.'),
  D('norin', 'noodles', 'Go‘sht va xamir teng — porsiyani kichikroq oling.'),
  D('qovurma-lagmon', 'noodles', 'Qovurilgani uchun sho‘rvali lag‘mondan deyarli 1,5 barobar og‘ir.', 'chicken-lagman'),
  D('osh-tovuq', 'rice', 'Tovuqli osh mol yoki qo‘y go‘shtlisidan biroz yengil.', 'light-plov'),
  D('tandir-gosht', 'beef', 'Oqsil ko‘p, uglevod yo‘q; yog‘li qismini kesib tashlasangiz — ancha yengil.'),
  D('qovurma', 'pan', 'Yog‘da qovurilgan — kichik porsiya va ko‘p sabzavot bilan.'),
  D('jigar-kabob', 'skewer', 'Jigar temir va B12 vitaminiga boy; charvisi yog‘ qo‘shadi.'),
  D('lula', 'skewer', 'Qiymaga dumba qo‘shiladi — oddiy shashlikdan yog‘liroq.'),
  D('shashlik-tovuq', 'skewer', 'Eng yengil kaboblardan — oqsil ko‘p, yog‘ kam.', 'oven-kebab'),
  D('tovuq-qovurma', 'chicken', 'Kartoshkani kamaytirib, sabzavot qo‘shing.'),
  D('baliq-qovurma', 'fish', 'Baliq — sifatli oqsil va omega-3; pechda pishirilsa yanada yengil.', 'baked-fish'),
  D('xonim', 'dumpling', 'Kartoshkalisi yengilroq, go‘shtlisi to‘yimliroq; qatiq bilan yeng.'),
  D('beshbarmoq', 'noodles', 'Go‘sht va xamir — porsiyada xamirni kamroq oling.'),
  D('shivit-oshi', 'noodles', 'Ko‘katli xamir — ustidagi qayla yog‘ini kamaytirsangiz yengil.'),
  D('mampar', 'soup', 'Sho‘rvali lag‘mon — qovurilgan lag‘mondan yengil.'),
  D('ugra-oshi', 'soup', 'Yengil sho‘rva: go‘shtini ko‘paytirsangiz oqsil yetadi.'),
  D('kuza-shorva', 'soup', 'Sopol ko‘zada sekin pishadi — yog‘i kam, mazasi to‘yimli.'),
  D('halim', 'bowl', 'Bug‘doy va go‘sht — uzoq to‘q tutadi, oqsil yetarli.'),
  D('moshkichiri-dish', 'rice', 'Mosh va guruch — ustiga tuxum qo‘ysangiz oqsil oshadi.', 'moshkichiri'),
  D('shirguruch', 'bowl', 'Sutli guruch — shakarni kamroq soling.'),
  D('manti-qovoq', 'dumpling', 'Go‘shtli mantidan ancha yengil — kechki ovqatga mos.'),
  D('chuchvara-qovurma', 'dumpling', 'Qovurilgan — sho‘rvalisidan deyarli ikki barobar og‘ir.'),
  D('somsa-kok', 'somsa', 'Go‘shtli somsadan yengil, lekin xamiri baribir yog‘li.'),
  D('somsa-qovoq', 'somsa', 'Qovoqli somsa — eng yengil somsalardan.'),
  D('dolma', 'greens', 'Tok bargidagi qiyma va guruch — qatiq bilan yaxshi.'),
  D('hasip', 'sausage', 'Juda yog‘li — kichik bo‘lak yetarli.'),
  D('gumma', 'croissant', 'Yog‘da qovurilgan — yo‘l-yo‘lakay emas, ba’zida.'),
  D('tuxum-barak', 'dumpling', 'Tuxumli barak — oqsil ko‘p emas, xamir asosiy qismi.'),
  D('qatlama', 'croissant', 'Yog‘da qatlanib pishadi — bitta qatlama ~400 kkal.'),
  D('bogirsoq', 'donut', 'Qovurilgan xamir — bayram dasturxonida bir-ikki dona.'),
  D('jiz', 'beef', 'Eng yog‘li go‘sht taomlaridan — kichik porsiya va ko‘p ko‘kat.'),
  D('qazi', 'sausage', 'Juda yog‘li: bir bo‘lak — 100 kkal dan ortiq.'),
  D('achchiq-chuchuk', 'salad', 'Deyarli kaloriyasiz — har qanday og‘ir taomga eng yaxshi hamroh.'),
  D('chalop', 'cucumber', 'Yozda chanqoq bosadi, kaloriyasi juda kam.'),
  D('sumalak', 'jar', 'Navro‘z taomi — tabiiy shirin, shakar qo‘shilmaydi.'),
  D('nisholda', 'dessert', 'Asosan shakar — bir porsiya 200 kkal.'),
  D('chak-chak', 'cake', 'Yog‘da qovurilgan xamir va asal — bir bo‘lak ~230 kkal.'),
  D('parvarda', 'candy', 'Deyarli toza shakar — choy bilan 1–2 dona.'),
  D('non', 'non', 'Bir mahalda chorak non (~60 g) — 160 kkal. Butun nonni «bilmasdan» yeb qo‘yish oson.'),
  D('patir', 'non', 'Patir oddiy nondan yog‘liroq — chorakda ~230 kkal.'),
  D('shirmoy-non', 'non', 'Sut va shakar qo‘shilgan non — oddiy nondan biroz og‘ir.'),
];

/** Turkumlar (ro‘yxatda shu tartibda) */
export const DISH_GROUPS: { id: string; name: string; short: string; ids: string[] }[] = [
  { id: 'rice', name: 'Osh va guruchli taomlar', short: 'Osh', ids: ['osh', 'osh-tovuq', 'moshkichiri-dish', 'shirguruch', 'dolma'] },
  { id: 'soup', name: 'Sho‘rvalar', short: 'Sho‘rvalar', ids: ['shorva', 'mastava', 'moshxorda', 'chuchvara', 'ugra-oshi', 'kuza-shorva', 'mampar', 'halim'] },
  {
    id: 'dough',
    name: 'Xamirli taomlar',
    short: 'Xamirli',
    ids: ['lagmon', 'qovurma-lagmon', 'manti', 'manti-qovoq', 'chuchvara-qovurma', 'somsa', 'somsa-kok', 'somsa-qovoq', 'norin', 'beshbarmoq', 'shivit-oshi', 'xonim', 'tuxum-barak', 'gumma', 'qatlama', 'bogirsoq'],
  },
  {
    id: 'meat',
    name: 'Go‘sht taomlari va kabob',
    short: 'Go‘sht',
    ids: ['shashlik', 'shashlik-tovuq', 'lula', 'jigar-kabob', 'tandir-gosht', 'qozon-kabob', 'dimlama', 'qovurma', 'jiz', 'tovuq-qovurma', 'baliq-qovurma', 'qazi', 'hasip'],
  },
  { id: 'light', name: 'Salat va yengil', short: 'Yengil', ids: ['achchiq-chuchuk', 'chalop'] },
  { id: 'bread', name: 'Non', short: 'Non', ids: ['non', 'patir', 'shirmoy-non'] },
  { id: 'sweet', name: 'Shirinliklar', short: 'Shirin', ids: ['sumalak', 'nisholda', 'chak-chak', 'parvarda'] },
];

export interface DishView extends DishInfo {
  food: FoodItem;
  unit: { name: string; g: number };
  kcal: number;
  p: number;
  f: number;
  c: number;
}

/** odatiy porsiya birinchi o‘lchov bo‘lmagan taomlar (manti — 5 dona, qazi — porsiya) */
const SERVE: Record<string, string> = { manti: '5 dona', 'manti-qovoq': '5 dona', qazi: 'porsiya' };

/** Porsiya bo‘yicha qiymatlar (odatiy porsiya) */
export const DISH_VIEWS: DishView[] = DISHES.map((d) => {
  const food = FOOD_MAP[d.id];
  if (!food) throw new Error(`dishes.ts: foods.ts da yo‘q: ${d.id}`);
  const unit = food.units?.find((u) => u.name === SERVE[d.id]) ?? food.units?.[0] ?? { name: '100 g', g: 100 };
  const k = unit.g / 100;
  return { ...d, food, unit, kcal: Math.round(food.kcal * k), p: Math.round(food.p * k), f: Math.round(food.f * k), c: Math.round(food.c * k) };
});
