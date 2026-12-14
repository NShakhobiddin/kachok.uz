// Tana xaritasidagi mushak guruhlari (Mashqlar → Mushaklar): xaritada bosiladigan 13 guruh, har birining qismlari (M3 mushaklar),
// mashqlar qaysi asosiy mushak (MuscleId) bo'yicha guruhga kiradi va haftalik hajm qaysi guruhda sanaladi.
// Og'ir importlarsiz: xarita va sahifalar uchun faqat ma'lumot. Hisob-kitob — src/engine/bodyGroups.ts.
import type { MuscleGroup, MuscleId } from '../types';
import type { M3 } from './muscles3d';

export type BodyGroupId = 'chest' | 'shoulders' | 'traps' | 'back' | 'core' | 'biceps' | 'triceps' | 'forearms' | 'glutes' | 'quads' | 'hamstrings' | 'adductors' | 'calves';
export type BodyView = 'front' | 'back';

export interface BodyGroup {
  id: BodyGroupId;
  /** qisqa nom: xarita, chip, sarlavha */
  title: string;
  /** «Mushak haqida» sahifasi sarlavhasi */
  full: string;
  /** guruh asosan ko'rinadigan tomon */
  view: BodyView;
  /** qismlari: xaritadagi mushaklar va ularning qisqa nomi */
  parts: [M3, string][];
  /** asosiy mushagi (Exercise.primary) shulardan biri bo'lgan mashq — shu guruh mashqi */
  muscles: MuscleId[];
  /** haftalik hajm (set) qaysi guruhda sanaladi — src/data/catalog.ts GROUPS */
  vol: MuscleGroup;
  /** nima qiladi — oddiy so'z bilan, 1–2 gap */
  about: string;
  /** xaritadagi raqam: qaysi yarmidagi mushak ustida (rasmda chap/o'ng yoki o'rtada) */
  pill: { view: BodyView; side: 'l' | 'r' | 'c' };
}

export const BODY_GROUPS: BodyGroup[] = [
  {
    id: 'chest',
    title: 'Ko‘krak',
    full: 'Ko‘krak mushagi',
    view: 'front',
    parts: [['pecUpper', 'Yuqori'], ['pecMid', 'O‘rta'], ['pecLower', 'Pastki']],
    muscles: ['chest'],
    vol: 'chest',
    about: 'Qo‘lni oldinga itaradi va ko‘krak oldiga yig‘adi. Yotib jim, otjimaniya va brusda asosiy ishchi mushak.',
    pill: { view: 'front', side: 'l' },
  },
  {
    id: 'shoulders',
    title: 'Yelka',
    full: 'Yelka (delta) mushagi',
    view: 'front',
    parts: [['deltAnt', 'Old'], ['deltLat', 'Yon'], ['deltPost', 'Orqa']],
    muscles: ['frontDelts', 'sideDelts', 'rearDelts'],
    vol: 'shoulders',
    about: 'Qo‘lni oldinga, yonga va orqaga ko‘taradi. Old qismi jimlarda, yon qismi yonga ko‘tarishda, orqa qismi tortishlarda ishlaydi.',
    pill: { view: 'front', side: 'r' },
  },
  {
    id: 'traps',
    title: 'Trapetsiya',
    full: 'Trapetsiya mushagi',
    view: 'back',
    parts: [['trapUpper', 'Yuqori'], ['trapMid', 'O‘rta'], ['trapLower', 'Pastki']],
    muscles: ['traps', 'upperBack'],
    vol: 'back',
    about: 'Kuraklarni ko‘taradi, bir-biriga yaqinlashtiradi va pastga tushiradi. Yelkani barqaror ushlaydi, qaddi-qomatni tutib turadi.',
    pill: { view: 'back', side: 'c' },
  },
  {
    id: 'back',
    title: 'Orqa',
    full: 'Orqa mushaklari',
    view: 'back',
    parts: [['lats', 'Keng'], ['teresMajor', 'Yumaloq'], ['infraspinatus', 'Kurak'], ['erectors', 'Bel']],
    muscles: ['lats', 'lowerBack'],
    vol: 'back',
    about: 'Keng mushak qo‘lni tepadan pastga va orqaga tortadi, bel mushaklari umurtqani tik ushlaydi. Tortilish, tortish va o‘lik tortishda ishlaydi.',
    pill: { view: 'back', side: 'l' },
  },
  {
    id: 'core',
    title: 'Qorin',
    full: 'Qorin mushaklari',
    view: 'front',
    parts: [['rectusAbdominis', 'Old'], ['externalOblique', 'Yon'], ['serratus', 'Tishsimon']],
    muscles: ['abs', 'obliques'],
    vol: 'core',
    about: 'Gavdani oldinga bukadi, buradi va tana markazini qotiradi. Og‘ir ko‘tarishda belni himoya qiladi.',
    pill: { view: 'front', side: 'c' },
  },
  {
    id: 'biceps',
    title: 'Bitseps',
    full: 'Bitseps (ikki boshli mushak)',
    view: 'front',
    parts: [['biceps', 'Asosiy'], ['brachialis', 'Ostki']],
    muscles: ['biceps'],
    vol: 'biceps',
    about: 'Tirsakni bukadi va kaftni yuqoriga buradi. Barcha tortish mashqlarida yordam beradi.',
    pill: { view: 'front', side: 'r' },
  },
  {
    id: 'triceps',
    title: 'Triseps',
    full: 'Triseps (uch boshli mushak)',
    view: 'back',
    parts: [['tricepsLong', 'Uzun'], ['tricepsLateral', 'Tashqi'], ['tricepsMedial', 'Ichki']],
    muscles: ['triceps'],
    vol: 'triceps',
    about: 'Tirsakni yozadi. Yelkaning orqa tomonidagi eng katta mushak, barcha jim mashqlarida yordam beradi.',
    pill: { view: 'back', side: 'r' },
  },
  {
    id: 'forearms',
    title: 'Bilak',
    full: 'Bilak mushaklari',
    view: 'front',
    parts: [['forearmFlexors', 'Ichki'], ['brachioradialis', 'Tashqi'], ['forearmExtensors', 'Orqa']],
    muscles: ['forearms'],
    vol: 'biceps',
    about: 'Panjani siqadi, bilakni bukadi va yozadi. Og‘ir tortishlarda ko‘pincha birinchi bo‘lib ushlash kuchi tugaydi.',
    pill: { view: 'front', side: 'l' },
  },
  {
    id: 'glutes',
    title: 'Dumba',
    full: 'Dumba mushaklari',
    view: 'back',
    parts: [['gluteMax', 'Katta'], ['gluteMed', 'Yon']],
    muscles: ['glutes'],
    vol: 'glutes',
    about: 'Tosni yozadi va sonni yonga ochadi. Gavdaning eng katta mushagi: o‘tirish, tos ko‘tarish va o‘lik tortishda asosiy ishchi.',
    pill: { view: 'back', side: 'r' },
  },
  {
    id: 'quads',
    title: 'Son oldi',
    full: 'Son oldi (kvadritseps)',
    view: 'front',
    parts: [['rectusFemoris', 'O‘rta'], ['vastusLateralis', 'Tashqi'], ['vastusMedialis', 'Ichki'], ['iliopsoas', 'Yonbosh']],
    muscles: ['quads'],
    vol: 'quads',
    about: 'Tizzani yozadi. O‘tirib-turish, oyoq press va hamlelarda asosiy ishchi mushak.',
    pill: { view: 'front', side: 'r' },
  },
  {
    id: 'hamstrings',
    title: 'Son orqasi',
    full: 'Son orqasi mushaklari',
    view: 'back',
    parts: [['bicepsFemoris', 'Tashqi'], ['medialHamstrings', 'Ichki']],
    muscles: ['hamstrings'],
    vol: 'hamstrings',
    about: 'Tizzani bukadi va tosni yozadi. Rumincha tortish va oyoq bukishda ishlaydi; kuchli bo‘lsa tizza jarohati xavfi kamayadi.',
    pill: { view: 'back', side: 'l' },
  },
  {
    id: 'adductors',
    title: 'Son ichi',
    full: 'Son ichki mushaklari',
    view: 'front',
    parts: [['adductors', 'Yaqinlashtiruvchi']],
    muscles: ['adductors'],
    vol: 'quads',
    about: 'Sonni ichkariga — tana o‘rtasiga tortadi. Keng qadamli o‘tirishda va tosni barqaror ushlashda ishlaydi.',
    pill: { view: 'front', side: 'l' },
  },
  {
    id: 'calves',
    title: 'Boldir',
    full: 'Boldir mushaklari',
    view: 'back',
    parts: [['gastrocnemius', 'Yuqori'], ['soleus', 'Pastki'], ['tibialisAnterior', 'Old']],
    muscles: ['calves'],
    vol: 'calves',
    about: 'Tovonni ko‘tarib, oyoq uchida turishga yordam beradi. Yurish, yugurish va sakrashda ishlaydi.',
    pill: { view: 'back', side: 'r' },
  },
];

export const BODY_GROUP: Record<BodyGroupId, BodyGroup> = Object.fromEntries(BODY_GROUPS.map((g) => [g.id, g])) as Record<BodyGroupId, BodyGroup>;

export const isBodyGroup = (id: string | undefined | null): id is BodyGroupId => !!id && Object.prototype.hasOwnProperty.call(BODY_GROUP, id);

/** xaritada bosilgan mushak qaysi guruhda (rombsimon xaritada yo'q — trapetsiya o'rta qismi ostida) */
export function groupOfMuscle(m: M3): BodyGroup | undefined {
  const k = m === 'rhomboids' ? 'trapMid' : m;
  return BODY_GROUPS.find((g) => g.parts.some(([p]) => p === k));
}
