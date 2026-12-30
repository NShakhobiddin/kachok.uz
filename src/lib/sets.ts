// Tayyor to'plamlar mantiqi: guruhlar (Kuch, Kardio, Cho'zilish, Sog'liq va jinsga xos «Ayollar uchun» / «Polvon»), joy va filtrlar, foydalanuvchi jihozi va cheklovlariga moslash (mashqni eng yaqin muqobiliga almashtirish),
// mashg'ulot rejasi, «Sizga mos» tavsiyasi va foydalanuvchining o'z to'plamlari.
import { HOME_EQUIPMENT, ROUTINES, itemRest, routineExercises, routineMinutes, type Routine, type RoutineFocus, type RoutineItem, type RoutineKind } from '../data/routines';
import type { AreaId } from '../data/bodyCats';
import type { Place } from '../engine/bodyGroups';
import { alternatives, exerciseMinutes, hasEquipment, swapPlanned } from '../engine/program';
import { allowed, carefulDose, cautionCount, cautious, whyNot } from '../engine/rules';
import { EXERCISE_MAP } from '../data/exercises';
import { MAX_MY_EXERCISES, MAX_MY_ROUTINES, MY_TITLE_MAX } from '../store/sanitize';
import type { EquipmentId, Exercise, Injury, MyRoutine, PlannedExercise, Profile, Sex } from '../types';

/* ---------- guruhlar ---------- */

/** Guruh: Kuch (zal, uy va tezkor bitta joyda), Kardio, Cho'zilish, Sog'liq va jinsga xos ikkitasi: «Ayollar uchun» (dumba va oyoq,
 *  qomat, onalik, menopauza) va erkaklarniki — «Polvon» (mushak, og'ir kuch, turnik, ozish, erkak sog'lig'i). Ulardagi kuch to'plamlari
 *  o'z guruhida ham chiqadi (masalan, zaldagi dumba — Kuch'da ham); jinsga xos sog'liq to'plamlari — faqat o'z bo'limida */
export type SetGroup = 'strength' | 'cardio' | 'stretch' | 'health' | 'women' | 'men';
export const SET_GROUPS: SetGroup[] = ['strength', 'cardio', 'stretch', 'health', 'women', 'men'];
export const GROUP_INFO: Record<SetGroup, { title: string; cover: AreaId; sub: string; text: string }> = {
  strength: { title: 'Kuch', cover: 'back', sub: 'Butun tana, yuqori tana, oyoq', text: 'Zal, uy va tezkor to‘plamlar bitta joyda. Zal to‘plamida zalingizda yo‘q jihozli mashq eng yaqin muqobiliga almashadi.' },
  cardio: { title: 'Kardio', cover: 'cardio', sub: 'Yurak va chidamlilik: yurish, interval', text: 'Intervallar, arg‘amchi va yurish. Kuch mashg‘ulotidan keyin yoki alohida kuni.' },
  stretch: { title: 'Cho‘zilish', cover: 'stretch', sub: 'Egiluvchanlik, 5–10 daqiqa', text: 'Taymer bilan, gilamcha ustida. Har pozada sekin nafas oling: og‘riq emas, yoqimli tortilish (10 balldan 4–6).' },
  health: {
    title: 'Sog‘liq',
    cover: 'core',
    sub: 'Bel, tizza, qon bosimi, bo‘yin',
    text: 'Shifokor va fizioterapevtlar tavsiyasiga asoslangan to‘plamlar. Har birida manba, kimga mumkin emasligi va qachon to‘xtash kerakligi yozilgan. Ular davolash o‘rnini bosmaydi — shifokoringiz bilan kelishing.',
  },
  women: {
    title: 'Ayollar uchun',
    cover: 'legs',
    sub: 'Dumba, qomat, ozish, onalik',
    text: 'Dumba va oyoq, qomat, ozish, onalik va menopauza — har maqsadda oson boshlanish bor. Mushak ayollarda ham xuddi shu tamoyil bilan o‘sadi — «yengil vazn bilan tonus» degan alohida usul yo‘q.',
  },
  // «Erkaklar uchun» emas: o'zbekchada bu ibora ko'pincha dori reklamasini eslatadi; «Polvon» — bitta so'z, boshqa guruhlar kabi
  men: {
    title: 'Polvon',
    cover: 'arms',
    sub: 'Mushak, og‘ir kuch, turnik, ozish',
    text: 'Mushak o‘stirish, og‘ir kuch, turnik, ozish va erkak sog‘lig‘i — har maqsadda oson boshlanish bor.',
  },
};
/** Jinsga xos guruh: «Ayollar uchun» — faqat ayol profilida, «Polvon» — faqat erkak profilida (profil yo'q — hech biri) */
export const SEX_GROUP: Record<Sex, 'women' | 'men'> = { female: 'women', male: 'men' };
export const groupVisible = (g: SetGroup, sex?: Sex | null) => (g === 'women' ? sex === 'female' : g === 'men' ? sex === 'male' : true);
export const isSetGroup = (v: unknown): v is SetGroup => typeof v === 'string' && (SET_GROUPS as string[]).includes(v);
const STRENGTH_KINDS: RoutineKind[] = ['gym', 'home', 'express'];
export const isStrength = (r: Routine) => STRENGTH_KINDS.includes(r.kind);

export function inGroup(r: Routine, g: SetGroup): boolean {
  if (g === 'women') return !!r.women || WOMEN_OF.has(r.id);
  if (g === 'men') return !!r.men || MEN_OF.has(r.id);
  if (g === 'strength') return isStrength(r);
  // jinsga xos sog'liq to'plamlari (homiladorlik, menopauza; tos tubi, 40 yoshdan keyin) — faqat o'z bo'limida
  if (g === 'health') return r.kind === 'health' && !r.women && !r.men;
  return r.kind === g;
}

/** Zal va uy farq qiladigan guruhlar. Jinsga xos guruhlar, cho'zilish va sog'liq — joydan qat'i nazar */
export const PLACE_GROUPS: SetGroup[] = ['strength', 'cardio'];
/** Zalda: zal to'plamlari, tezkor (jihozsiz) va hamma kardio; uyda: uy, tezkor va trenajyorsiz kardio */
export function inPlace(r: Routine, at: Place): boolean {
  if (r.kind === 'gym') return at === 'gym';
  if (r.kind === 'home') return at === 'home';
  if (r.kind === 'cardio') return at === 'gym' || !r.needs.includes('cardio');
  return true;
}
/** «Uyda» ro'yxati: avval faqat jihozsiz to'plamlar (free); jihoz kerak bo'lgani (gantel, girya, lenta, turnik…) — alohida «Jihozim bor» qatorida (gear) */
export function splitGear(list: Routine[], at?: Place): { free: Routine[]; gear: Routine[] } {
  if (at !== 'home') return { free: list, gear: [] };
  const no = (r: Routine) => GEAR_ORDER.indexOf(r.needs[0]);
  return { free: list.filter((r) => r.needs.length === 0), gear: list.filter((r) => r.needs.length > 0).sort((a, b) => no(a) - no(b)) };
}
/** uy jihozlari qisqa nomi (qatorda va «Jihozim bor» ostida), shu tartibda chiqadi */
export const GEAR_NAME: Partial<Record<EquipmentId, string>> = { dumbbells: 'Gantel', kettlebell: 'Girya', bands: 'Rezina lenta', miniBand: 'Mini-lenta', pullupBar: 'Turnik', dipBars: 'Brusya', jumpRope: 'Arg‘amchi' };
const GEAR_ORDER = Object.keys(GEAR_NAME) as EquipmentId[];
/** «Turnik va brusya» — to'plamga kerak jihozlar */
export const gearText = (r: Routine) => r.needs.map((n, i) => (i ? GEAR_NAME[n]?.toLowerCase() : GEAR_NAME[n]) ?? n).join(' va ');
/** «gantel, girya, lenta, turnik» — ro'yxatdagi hamma jihoz, takrorsiz */
export const gearList = (list: Routine[]) => GEAR_ORDER.filter((n) => list.some((r) => r.needs.includes(n))).map((n) => (n === 'bands' ? 'lenta' : GEAR_NAME[n]!.toLowerCase())).join(', ');
/** faqat bitta joyga mos to'plam — o'sha joy (qator belgisi uchun); ikkalasiga ham mos (tezkor, cho'zilish, sog'liq) — null */
export function placeOf(r: Routine): Place | null {
  const gym = inPlace(r, 'gym');
  const home = inPlace(r, 'home');
  return gym === home ? null : gym ? 'gym' : 'home';
}
export const groupRoutines = (g: SetGroup, at?: Place, list: Routine[] = ROUTINES) =>
  list.filter((r) => inGroup(r, g) && (!at || !PLACE_GROUPS.includes(g) || inPlace(r, at)));
/** Shu joyda va shu jinsda bosh oynadagi guruhlarda ko'rinadigan to'plamlar soni (Zalda / Uyda tanlovidagi raqam) */
export const placeCount = (at: Place, sex?: Sex | null, list: Routine[] = ROUTINES) =>
  list.filter((r) => SET_GROUPS.some((g) => groupVisible(g, sex) && inGroup(r, g) && (!PLACE_GROUPS.includes(g) || inPlace(r, at)))).length;

/** To'plam qaysi guruh sahifasidan ochiladi (sarlavha va «orqaga» uchun) */
export function groupOf(r: Routine): SetGroup {
  if (r.kind === 'health') return r.women ? 'women' : r.men ? 'men' : 'health';
  if (r.kind === 'cardio' || r.kind === 'stretch') return r.kind;
  return 'strength';
}
/** To'plam sahifasidan «orqaga» (to'g'ridan-to'g'ri havola bilan ochilganda) */
export function setHref(r: Routine): string {
  if (r.mom) return '/library?set=women&sec=mom';
  const g = groupOf(r);
  if (g === 'strength') return r.kind === 'express' ? '/library?set=strength&q=1' : `/library?set=strength&at=${r.kind}`;
  return `/library?set=${g}`;
}

/** Eski manzillar (?set=gym, home, express — avvalgi toifalar) — yangi guruh sahifasiga */
export function legacySet(v: string | null): Record<string, string> | null {
  if (v === 'gym' || v === 'home') return { set: 'strength', at: v };
  if (v === 'express') return { set: 'strength', q: '1' };
  return null;
}

/* ---------- Kuch: qism, vaqt va «Ayollar uchun» filtrlari ---------- */

export type StrengthFocus = 'full' | 'upper' | 'lower' | 'core';
export const FOCUS_LABEL: Record<StrengthFocus, string> = { full: 'Butun tana', upper: 'Yuqori tana', lower: 'Oyoq va dumba', core: 'Qorin' };
export const isStrengthFocus = (v: unknown): v is StrengthFocus => typeof v === 'string' && v in FOCUS_LABEL;
const FOCUS_OF: Partial<Record<RoutineFocus, StrengthFocus>> = { full: 'full', upper: 'upper', push: 'upper', pull: 'upper', arms: 'upper', lower: 'lower', glutes: 'lower', core: 'core' };
export const focusOf = (r: Routine): StrengthFocus | undefined => (r.focus ? FOCUS_OF[r.focus] : undefined);
/** «15 daqiqagacha» — avvalgi «Tezkor» toifasi o'rnida */
export const SHORT_MIN = 15;
export const isShort = (r: Routine) => routineMinutes(r) <= SHORT_MIN;

/* ---------- Maqsad sahifasi (Polvon, Ayollar uchun): nomi, 1-qadam va 2-qadam ---------- */

/** Maqsad: oddiy so'z bilan nomi (karta, sahifa sarlavhasi), ostidagi qator, 1-qadam izohi (why), 2-qadam izohi (next) va bo'lim izohi */
export interface GoalInfo {
  name: string;
  sub: string;
  why?: string;
  next?: string;
  note?: string;
}
/** 1-qadam — oson to'plam (bir nechtasi bo'lsa, tanlangan joyga mosi), 2-qadam — 3–4 haftadan keyingilari */
export interface GoalPlan {
  first: string[];
  next: string[];
}
/** maqsad sahifasi: start (1-qadam), next (2-qadam), qolganlari — easy (yana oson) va more (tajribalilar uchun, yopiq).
 *  Qadamsiz bo'lim yoki 1-qadam to'plami yo'q (katalogsiz yig'ilish) — null: oddiy ro'yxat */
function goalSteps(list: Routine[], st: GoalPlan | undefined, at: Place) {
  const pick = (ids: string[]) => ids.flatMap((id) => list.filter((r) => r.id === id));
  const first = st ? pick(st.first) : [];
  const start = first.find((r) => inPlace(r, at)) ?? first[0];
  if (!st || !start) return null;
  const next = pick(st.next);
  const rest = list.filter((r) => r !== start && !next.includes(r));
  return { start, next, easy: rest.filter((r) => r.level === 1), more: rest.filter((r) => r.level > 1) };
}
export type GoalSteps = NonNullable<ReturnType<typeof goalSteps>>;

/* ---------- Ayollar uchun: bo'limlar va onalik bosqichlari ---------- */

export type WomenSec = 'mom' | 'legs' | 'shape' | 'light' | 'meno';
export const WOMEN_SECS: WomenSec[] = ['mom', 'legs', 'shape', 'light', 'meno'];
export const WOMEN_SEC: Record<WomenSec, GoalInfo> = {
  mom: { name: 'Onalik', sub: 'Homiladorlik va tug‘ruqdan keyin' },
  legs: {
    name: 'Dumba va oyoq',
    sub: 'Zalda, uyda, mini-lenta bilan',
    why: 'O‘tirish, ko‘prikcha va dumbaning yon mushagi. Avval texnika, og‘irlikni keyin qo‘shasiz.',
    next: '3–4 haftadan keyin, haftasiga 2 marta navbatlab',
  },
  shape: { name: 'Qomat', sub: 'Butun tana: yelka, orqa, qorin, oyoq', why: 'Butun tana bir mashg‘ulotda — haftasiga 2–3 marta yetarli. Yengil vazndan boshlang.', next: '3–4 haftadan keyin, haftasiga 2–3 marta' },
  light: {
    name: 'Ozish',
    sub: 'Yurish, kardio, cho‘zilish',
    why: 'Yurishdan boshlang: bo‘g‘imlarga og‘ir emas. Haftasiga jami 150 daqiqa harakat — JSST tavsiyasi.',
    next: '2–3 haftadan keyin, haftasiga 2–3 marta',
    note: 'Yog‘ bir joydan emas, butun tanadan kamayadi: kardio, kuch mashqi va ovqat birga. Og‘ir kunlarda — yengil cho‘zilish.',
  },
  meno: { name: 'Menopauza', sub: 'Suyak va mushakni saqlash' },
};
export const isWomenSec = (v: unknown): v is WomenSec => typeof v === 'string' && v in WOMEN_SEC;
/** «Ayollar uchun»dagi umumiy to'plamlar (Kuch va Kardio guruhida ham chiqadi): uyda boshlash va yurish uchun */
export const WOMEN_PICKS: Partial<Record<WomenSec, string[]>> = {
  shape: ['home-beginner', 'home-bands'],
  light: ['cardio-walk', 'cardio-low-impact'],
};
const WOMEN_OF = new Map<string, WomenSec>(Object.entries(WOMEN_PICKS).flatMap(([s, ids]) => ids.map((id) => [id, s as WomenSec] as const)));
/** Ayollar maqsad sahifasidagi qadamlar. Onalik — bosqichlar bo'yicha (homiladorlik, tug'ruqdan keyin), menopauza — bitta to'plam */
export const WOMEN_STEPS: Partial<Record<WomenSec, GoalPlan>> = {
  legs: { first: ['w-glutes-hams', 'home-glutes'], next: ['home-band-glutes', 'w-glutes'] },
  shape: { first: ['w-full', 'home-beginner'], next: ['w-upper', 'home-bands', 'w-shape'] },
  light: { first: ['cardio-12-3-30', 'cardio-walk'], next: ['cardio-low-impact'] },
};
/** onalik bosqichlari — homiladorlik va tug'ruqdan keyin; qolgan sog'liq to'plami (hozir — menopauza) alohida bo'lim */
export function womenSec(r: Routine): WomenSec {
  const pick = WOMEN_OF.get(r.id);
  if (pick) return pick;
  if (r.mom) return 'mom';
  if (r.kind === 'health') return 'meno';
  if (r.kind === 'stretch' || r.kind === 'cardio') return 'light';
  return r.focus === 'glutes' || r.focus === 'lower' ? 'legs' : 'shape';
}
/** Onalik bosqichlari: tug'ruqdan oldin va keyin, ma'lumotda yozilgan tartibda */
export const momStages = (list: Routine[] = ROUTINES) => ({ pre: list.filter((r) => r.mom?.phase === 'pre'), post: list.filter((r) => r.mom?.phase === 'post') });
export const womenSecList = (all: Routine[], s: WomenSec) => all.filter((r) => womenSec(r) === s);
export const womenSteps = (all: Routine[], s: WomenSec, at: Place) => goalSteps(womenSecList(all, s), WOMEN_STEPS[s], at);

/* ---------- Polvon (erkaklar): bo'limlar ---------- */

export type MenSec = 'shape' | 'power' | 'bar' | 'belly' | 'health';
export const MEN_SECS: MenSec[] = ['shape', 'power', 'bar', 'belly', 'health'];
export const MEN_SEC: Record<MenSec, GoalInfo> = {
  shape: { name: 'Mushak o‘stirish', sub: 'Ko‘krak, yelka, orqa, qo‘l', why: 'Birinchi haftalarda butun tana: trenajyor harakat yo‘lini ushlab turadi, texnikani o‘rganish oson.', next: '3–4 haftadan keyin, haftasiga 2–3 marta navbatlab' },
  power: { name: 'Og‘ir ko‘tarish', sub: 'Har safar biroz og‘irroq', why: 'Shtangadan oldin o‘tirish, jim va tortishni gantel bilan o‘rganing.', next: '3–4 haftadan keyin: 1- va 2-kunni navbatlab, haftasiga 3 marta' },
  bar: { name: 'Turnik va jihozsiz', sub: 'O‘z vazningiz bilan, uyda ham', why: 'Jihoz kerak emas: gilamcha yetarli. Keyin turnikka o‘tasiz.', next: '3–4 haftadan keyin, haftasiga 2–3 marta' },
  belly: {
    name: 'Qorin va ozish',
    sub: 'Yog‘ butun tanadan ketadi',
    why: 'Yengil kardiodan boshlang: tizza va bo‘g‘imlarga og‘ir emas.',
    next: '3–4 haftadan keyin, haftasiga 2–3 marta',
    note: 'Press mashqining o‘zi qorindagi yog‘ni yoqmaydi. Yog‘ butun tanadan kamayadi: kuch, kardio va ovqat birga.',
  },
  health: { name: 'Sog‘liq', sub: 'Tos tubi, 40 yoshdan keyin' },
};
export const isMenSec = (v: unknown): v is MenSec => typeof v === 'string' && v in MEN_SEC;
/** «Polvon»dagi umumiy to'plamlar (Kuch va Kardio guruhida ham chiqadi), bo'lim ichida shu tartibda.
 *  Erkak sog'lig'i to'plamlari — `men` belgisi bilan (routines.ts) */
export const MEN_PICKS: Record<Exclude<MenSec, 'health'>, string[]> = {
  shape: ['gym-full-start', 'gym-push', 'gym-pull', 'gym-shoulders-arms', 'gym-arms', 'gym-vshape', 'gym-chest-triceps', 'gym-back-biceps'],
  power: ['gym-dumbbells', 'gym-5x5-a', 'gym-5x5-b'],
  bar: ['home-beginner', 'home-pullup-zero', 'home-upper', 'home-turnik'],
  belly: ['cardio-12-3-30', 'cardio-low-impact', 'cardio-hiit', 'home-belly'],
};
const MEN_OF = new Map<string, MenSec>(Object.entries(MEN_PICKS).flatMap(([s, ids]) => ids.map((id) => [id, s as MenSec] as const)));
const menRank = (r: Routine) => (r.men ? 0 : MEN_PICKS[MEN_OF.get(r.id) as Exclude<MenSec, 'health'>]?.indexOf(r.id) ?? 0);
/** to'plam qaysi bo'limda (erkak sog'lig'i yoki MEN_PICKS bo'yicha) */
export const menSec = (r: Routine): MenSec | undefined => (r.men ? 'health' : MEN_OF.get(r.id));
/** bo'lim to'plamlari — MEN_PICKS tartibida */
export const menSecList = (all: Routine[], s: MenSec) => all.filter((r) => menSec(r) === s).sort((a, b) => menRank(a) - menRank(b));
/** Polvon maqsad sahifasidagi qadamlar. Sog'liq — qadamsiz (tos tubi va 40 yoshdan keyin — bir-birining davomi emas) */
export const MEN_STEPS: Partial<Record<MenSec, GoalPlan>> = {
  shape: { first: ['gym-full-start'], next: ['gym-push', 'gym-pull', 'gym-shoulders-arms'] },
  power: { first: ['gym-dumbbells'], next: ['gym-5x5-a', 'gym-5x5-b'] },
  bar: { first: ['home-beginner'], next: ['home-pullup-zero', 'home-upper'] },
  belly: { first: ['cardio-12-3-30', 'cardio-low-impact'], next: ['cardio-hiit', 'home-belly'] },
};
export const menSteps = (all: Routine[], s: MenSec, at: Place) => goalSteps(menSecList(all, s), MEN_STEPS[s], at);

/* ---------- Kuch: qism sahifasi (Polvon kabi 1-qadam va 2-qadam, joyga qarab) ---------- */

/** Kuch qismlari: kartadagi nomi va ostidagi qator, 2-qadam izohi va bo'lim izohi */
export const STRENGTH_SEC: Record<StrengthFocus, GoalInfo> = {
  full: { name: FOCUS_LABEL.full, sub: 'Hamma mushak bir mashg‘ulotda', next: '3–4 haftadan keyin, haftasiga 2–3 marta' },
  upper: { name: FOCUS_LABEL.upper, sub: 'Ko‘krak, orqa, yelka, qo‘l', next: '3–4 haftadan keyin, haftasiga 2 marta' },
  lower: { name: FOCUS_LABEL.lower, sub: 'Son, dumba, boldir', next: '3–4 haftadan keyin, haftasiga 2 marta' },
  core: { name: FOCUS_LABEL.core, sub: 'Press va bel', next: '3–4 haftadan keyin', note: 'Press mushakni kuchaytiradi, lekin qorindagi yog‘ni o‘zi yoqmaydi: yog‘ butun tanadan kamayadi.' },
};
/** qism sahifasidagi qadamlar — zal va uy uchun alohida (1-qadam — oson to'plam, izohi — shu to'plam haqida) */
export const STRENGTH_STEPS: Record<StrengthFocus, Record<Place, GoalPlan & { why: string }>> = {
  full: {
    gym: { first: ['gym-full-start'], next: ['gym-dumbbells', 'gym-full-barbell'], why: 'Trenajyor harakat yo‘lini ushlab turadi: texnikani o‘rganish oson. Hamma katta mushak bir mashg‘ulotda — haftasiga 2–3 marta yetarli.' },
    home: { first: ['home-beginner'], next: ['home-full-2', 'home-dumbbells'], why: 'Jihozsiz, gilamchada: o‘tirish, tizzada otjimaniya, ko‘prikcha va planka. Haftasiga 2–3 marta yetarli.' },
  },
  upper: {
    gym: { first: ['w-upper'], next: ['gym-upper', 'gym-push', 'gym-pull'], why: 'Blokda tortish, gantel jimi va yelka mashqlari: ko‘krak, orqa va yelka birga. Yengil vazndan boshlang.' },
    home: { first: ['home-upper'], next: ['home-pullup-zero', 'home-turnik'], why: 'Jihozsiz: otjimaniya uch xil burchakda, «supermen» — orqa uchun. Qiyin bo‘lsa, otjimaniyani tizzada yoki qo‘lni stulga qo‘yib bajaring.' },
  },
  lower: {
    gym: { first: ['gym-lower-machines'], next: ['gym-legs', 'w-glutes'], why: 'Trenajyorlarda: harakat yo‘li tayin, texnikani o‘rganish oson. Shtanga bilan o‘tirishga keyin o‘tasiz.' },
    home: { first: ['home-glutes'], next: ['home-band-glutes', 'w-home-legs'], why: 'Jihozsiz: o‘tirish, hamla va ko‘prikcha. Oson bo‘lib qolsa — mini-lenta yoki gantel qo‘shasiz.' },
  },
  core: {
    gym: { first: ['x-core'], next: ['gym-core'], why: 'Gilamchada 12 daqiqa: planka, «o‘lik qo‘ng‘iz», «velosiped». Asosiy mashg‘ulotdan keyin qo‘shsa ham bo‘ladi.' },
    home: { first: ['home-core'], next: [], why: 'Gilamchada, jihozsiz: planka, «o‘lik qo‘ng‘iz», «qush-it». Haftasiga 2–3 marta yetarli.' },
  },
};
/** qism sahifasi: shu joydagi (all — joy bo'yicha saralangan) qism to'plamlari, qadamlar va izoh (1-qadam izohi — joyga qarab) */
export const strengthSteps = (all: Routine[], f: StrengthFocus, at: Place) =>
  goalSteps(
    all.filter((r) => focusOf(r) === f),
    STRENGTH_STEPS[f][at],
    at,
  );
export const strengthInfo = (f: StrengthFocus, at: Place): GoalInfo => ({ ...STRENGTH_SEC[f], why: STRENGTH_STEPS[f][at].why });

export interface RoutineRow {
  item: RoutineItem;
  /** bajariladigan mashq (almashtirilgan bo'lsa — muqobili) */
  ex: Exercise;
  /** almashtirilgan asl mashq */
  from?: Exercise;
  /** almashtirib bo'lmadi: jihoz yo'q, cheklovga (og'riq) yoki sog'liq so'rovnomasiga to'g'ri kelmaydi */
  blocked?: 'equipment' | 'injury' | 'health';
  pe: PlannedExercise;
}

const notePe = (ex: Exercise) => (ex.timed ? 'Takror o‘rniga soniya' : ex.unilateral ? 'Har tomonga alohida' : undefined);

/** uzoq bir maromdagi kardio (yurish, velosiped — 5 daqiqadan) */
const steady = (ex: Exercise) => (ex.repRange?.[0] ?? 0) >= 300;

/** Eng yaqin muqobil: avval shu harakat turidan (asosiy mashqlar, keyin katalog), bo'lmasa — shu mushakning o'xshash mashqi */
function pickAlt(ex: Exercise, p: Profile, eq: Profile['equipment'], used: Set<string>): Exercise | null {
  const ok = (c: Exercise) => !used.has(c.id) && !c.kind && hasEquipment(c, eq) && allowed(c, p) && c.level <= Math.max(ex.level, 2) && (steady(ex) || !steady(c)); // 30 soniyalik interval o'rniga yarim soatlik yurish chiqmasin
  const cands = alternatives(ex.id, p).filter(ok);
  const same = cands.filter((c) => c.pattern === ex.pattern);
  // tajribalilar mashqi yuk bilan bajarilsa (yuk bilan brusya, Pendley tortish) — muqobili ham yuk bilan: o'z vazni juda yengil bo'lardi.
  // Og'riqda ehtiyot talab qiladigani olinmaydi, agar ehtiyotsizi bo'lsa
  if (ex.level >= 3 && ex.loadType !== 'bodyweight' && same.length) {
    const calm = Math.min(...same.map((c) => cautionCount(c, p)));
    const loaded = same.filter((c) => c.loadType !== 'bodyweight' && !c.timed && cautionCount(c, p) === calm);
    const pick = loaded.find((c) => !c.lib) ?? loaded[0];
    if (pick) return pick;
  }
  return (
    same.find((c) => !c.lib && !!c.timed === !!ex.timed) ??
    same.find((c) => !!c.timed === !!ex.timed) ??
    same[0] ??
    cands.find((c) => !c.lib && c.mechanics === ex.mechanics && c.primary[0] === ex.primary[0]) ??
    cands.find((c) => !c.lib && c.primary[0] === ex.primary[0]) ??
    null
  );
}

/**
 * To'plam mashqlari foydalanuvchiga moslab: zal to'plamida zalda yo'q jihozli mashq, har qanday kuch to'plamida esa
 * cheklovga (og'riq, jarohat) yoki sog'liq so'rovnomasiga to'g'ri kelmaydigan mashq eng yaqin muqobiliga almashadi (qoida —
 * engine/rules.ts). Uy to'plamiga zal trenajyori qo'yilmaydi — muqobil faqat to'plamning o'z jihozi bilan. Sog'liq to'plamlari
 * (shifokor tavsiyasi) va cho'zilishda mashq almashmaydi: mos kelmaydigani belgilanadi va o'tkazib yuboriladi.
 */
export function routineRows(r: Routine, p?: Profile | null): RoutineRow[] {
  const base = routineExercises(r);
  const plan = (item: RoutineItem, ex: Exercise): PlannedExercise => {
    const pe: PlannedExercise = {
      exerciseId: ex.id,
      sets: item.sets ?? 3,
      repMin: item.reps?.[0] ?? 10,
      repMax: item.reps?.[1] ?? 12,
      rir: 2,
      restSec: itemRest(r, item),
      ...(notePe(ex) ? { note: notePe(ex) } : {}),
      ...(item.scheme ? { scheme: item.scheme } : {}),
    };
    return p ? carefulDose(pe, ex, p) : pe;
  };
  if (!p) return base.map(({ item, ex }) => ({ item, ex, pe: plan(item, ex) }));
  if (r.kind === 'stretch' || r.kind === 'health')
    return base.map(({ item, ex }) => {
      const no = whyNot(ex, p);
      return { item, ex, pe: plan(item, ex), ...(no ? { blocked: no } : {}) };
    });
  const gym = r.kind === 'gym';
  const eq = gym ? p.equipment : r.needs;
  const can = (ex: Exercise) => allowed(ex, p) && (!gym || hasEquipment(ex, eq));
  const used = new Set(base.filter(({ ex }) => can(ex)).map(({ ex }) => ex.id));
  return base.map(({ item, ex }) => {
    const pe = plan(item, ex);
    if (can(ex)) return { item, ex, pe };
    const alt = pickAlt(ex, p, eq, used);
    if (!alt) return { item, ex, pe, blocked: whyNot(ex, p) ?? 'equipment' };
    used.add(alt.id);
    return { item, ex: alt, from: ex, pe: carefulDose(swapPlanned(pe, alt, p), alt, p) };
  });
}

/** tavsiya hisobida bir to'plam bir necha marta baholanadi — shu profil uchun qatorlar bir marta hisoblanadi (profil o'zgarsa — yangi obyekt) */
const ROWS = new WeakMap<Profile, Map<Routine, RoutineRow[]>>();
function rowsFor(r: Routine, p: Profile): RoutineRow[] {
  let m = ROWS.get(p);
  if (!m) ROWS.set(p, (m = new Map()));
  let rows = m.get(r);
  if (!rows) m.set(r, (rows = routineRows(r, p)));
  return rows;
}

/** cheklov yoki sog'liq bo'yicha o'tkazib yuboriladigan qator (jihozi yo'qligi — emas: uni foydalanuvchi zalda bajarishi mumkin) */
export const skipped = (x: Pick<RoutineRow, 'blocked'>) => x.blocked === 'injury' || x.blocked === 'health';

/** Mashg'ulot rejasi (startWorkout uchun): cheklov yoki sog'liqqa to'g'ri kelmaydigan va almashtirib bo'lmagan mashqlar kirmaydi */
export const routinePlan = (r: Routine, p?: Profile | null): PlannedExercise[] =>
  routineRows(r, p)
    .filter((x) => !skipped(x))
    .map((x) => x.pe);

/** To'plam bu odam uchun og'ir: mashqlarining kamida yarmi sog'liq so'rovnomasiga to'g'ri kelmaydi (interval, sakrash, og'ir shtanga) */
export const notForHealth = (r: Routine, p?: Profile | null): boolean => {
  if (!p || !cautious(p)) return false;
  const all = routineExercises(r);
  return all.length > 0 && all.filter(({ ex }) => whyNot(ex, p) === 'health').length * 2 >= all.length;
};

/** cheklov → shu holat uchun tuzilgan sog'liq to'plami */
const CARE_SET: Partial<Record<Injury, string>> = { lowerBack: 'health-back', knee: 'health-knee', neck: 'health-neck', shoulder: 'health-neck' };

/**
 * Sog'liq holatiga mos to'plamlar: qon bosimi yoki yurak («0») — izometrik mashq, ko'krak og'rig'i, bosh aylanishi, shifokor nazorati,
 * surunkali kasallik — oddiy yurish (eng yengil boshlanish), og'riqlar — bel, tizza, bo'yin-yelka to'plami. Hammasi mos bo'lsagina.
 */
export function careRoutines(p: Profile, list: Routine[] = ROUTINES): Routine[] {
  const flags = p.healthFlags ?? [];
  const ids: (string | undefined)[] = [];
  const pain = p.injuries.map((i) => CARE_SET[i]);
  // ko'krak og'rig'i, bosh aylanishi yoki shifokor nazorati bor — avval faqat yurish (izometrik uzoq ushlash bosimni ko'taradi)
  if (flags.some((f) => f === '1' || f === '2' || f === '6')) ids.push('cardio-walk', ...pain);
  else if (flags.includes('0')) ids.push('health-bp', 'cardio-walk', ...pain);
  else ids.push(...pain, ...(flags.length ? ['cardio-walk'] : []));
  return [...new Set(ids)].flatMap((id) => {
    const r = id ? list.find((x) => x.id === id) : undefined;
    return r && routineExercises(r).every(({ ex }) => allowed(ex, p)) ? [r] : [];
  });
}

/** cheklov → shu bo'g'imga tegmaydigan yengil cho'zilish */
const CARE_STRETCH: Partial<Record<Injury, string>> = { knee: 'stretch-knee', neck: 'stretch-neck', shoulder: 'stretch-neck' };
/** og'riqda taklif qilsa bo'ladigan umumiy to'plamlar: chuqur cho'zilish, shpagat va dinamik isinish kirmaydi */
const STRETCH_ORDER = ['stretch-full', 'stretch-morning', 'stretch-evening', 'stretch-office', 'stretch-thoracic', 'stretch-after-upper', 'stretch-back-hips'];

/**
 * Cho'zilish tavsiyasi: odatdagisi (first — ertalabki, kechki yoki butun tana) shu odamga mos bo'lsa — o'zi; og'riq yoki kasallik sabab
 * ehtiyotkorlik kerak bo'lgan yoki tushib qoladigan pozasi bo'lsa — shunday pozasi eng kam to'plam (avval og'riq uchun tuzilgani).
 */
export function stretchFor(p: Profile, first = 'stretch-full', list: Routine[] = ROUTINES): Routine | undefined {
  const own = list.find((r) => r.id === first) ?? list.find((r) => r.kind === 'stretch');
  const cost = (r: Routine) => rowsFor(r, p).reduce((a, x) => a + (skipped(x) ? 2 : cautionCount(x.ex, p)), 0);
  if (!own || cost(own) === 0) return own;
  const ids = [...p.injuries.map((i) => CARE_STRETCH[i]), own.id, ...STRETCH_ORDER];
  const pool = [...new Set(ids)].flatMap((id) => list.filter((r) => r.id === id));
  return pool.reduce((a, b) => (cost(b) < cost(a) ? b : a));
}

/** uyda ham bo'ladigan jihozlar: uy to'plamlari jihozi, skameyka, brus, arg'amchi */
const HOME_LIKE: EquipmentId[] = [...HOME_EQUIPMENT, 'bench', 'inclineBench', 'declineBench', 'dipBars', 'jumpRope', 'plates', 'trx', 'rings', 'medBall'];
/** Foydalanuvchida zal jihozi bormi (shtanga, blok, trenajyor…) — yo'q bo'lsa tavsiyalar uy to'plamlaridan */
export const hasGym = (p: Pick<Profile, 'equipment'>) => p.equipment.some((e) => !HOME_LIKE.includes(e));

/** To'plam bu odamga qanchalik og'ir: ehtiyotkorlik talab qiladigan mashqlar (0,75 dan), og'riq yoki kasallikda og'ir chiziqli sxema (5×5)
 *  va sog'lig'iga umuman mos emasligi */
const strain = (r: Routine, p: Profile) => rowsFor(r, p).reduce((a, x) => a + (skipped(x) ? 0 : cautionCount(x.ex, p) * 0.75), 0) + ((p.injuries.length > 0 || cautious(p)) && r.items.some((i) => i.scheme) ? 4 : 0) + (notForHealth(r, p) ? 12 : 0);

/** 3-darajali to'plam o'zi faqat tajribaliga, og'riq va sog'liq belgisi bo'lmasa taklif qilinadi (ro'yxatda hammaga ochiq); press uchligi — qo'shimcha, asosiy mashg'ulot emas */
const offerable = (r: Routine, p: Profile) => r.level < 3 || (p.level === 'advanced' && !p.injuries.length && !cautious(p) && r.focus !== 'core');

/** ikkinchi tavsiya — birinchisini to'ldiradigan qism: yuqori ↔ pastki, itarish ↔ tortish, butun tanaga — yana bir butun tana */
const PAIR: Partial<Record<RoutineFocus, RoutineFocus[]>> = { full: ['full'], upper: ['lower', 'glutes'], lower: ['upper'], glutes: ['upper'], push: ['pull'], pull: ['push'], arms: ['lower'], core: ['full'] };

/**
 * «Sizga mos»: 4 tagacha to'plam — asosiy kuch mashg'uloti (zal yoki uy), uni to'ldiradigan ikkinchisi (ayol profilida — ayollar
 * to'plami ustun), qisqa mashg'ulot (ozish maqsadida — kardio) va cho'zilish. Daraja, jihoz, cheklovlar va sog'liq so'rovnomasi
 * hisobga olinadi: sog'lig'iga og'ir to'plam (interval, og'ir shtanga) tavsiya qilinmaydi.
 */
export function recommendRoutines(p: Profile, list: Routine[] = ROUTINES): Routine[] {
  const lvl = p.level === 'beginner' ? 1 : p.level === 'intermediate' ? 2 : 3;
  const female = p.sex === 'female';
  const gym = hasGym(p);
  const rowsOf = (r: Routine) => rowsFor(r, p);
  const careful = cautious(p);
  const fit = (r: Routine) => {
    let s = r.level === lvl || r.level === Math.min(lvl, 2) ? 3 : r.level < lvl ? 1 : r.level - lvl >= 2 ? -8 : -3;
    const rows = rowsOf(r);
    s -= rows.filter((x) => x.blocked).length * 3 + rows.filter((x) => x.from).length + strain(r, p);
    if (r.kind !== 'gym' && r.needs.some((n) => !p.equipment.includes(n))) s -= 6;
    return s;
  };
  const goal = (r: Routine) => {
    if (p.goal === 'strength' && !careful) return r.id.startsWith('gym-5x5') || r.id === 'gym-full-barbell' ? 2 : 0;
    if (lvl === 1 || p.goal === 'health' || careful) return r.focus === 'full' ? 2 : 0;
    return r.focus === 'full' ? 0 : 1;
  };
  // ayollar to'plami: ayol profilida ustun, erkak profilida — oxirgi navbatda
  const sex = (r: Routine, bonus: number) => (r.women ? (female ? bonus : -4) : 0);
  const best = (pool: Routine[], score: (r: Routine) => number, skip: Routine[] = []) =>
    pool
      .filter((r) => !skip.includes(r))
      .map((r, i) => ({ r, s: score(r), i }))
      .sort((a, b) => b.s - a.s || a.i - b.i)[0]?.r;
  // zal yo'q: uy to'plamlari va o'zgarishsiz bajarsa bo'ladigan zal to'plamlari (masalan, gantel va skameyka bilan)
  const strength = list.filter((r) => offerable(r, p) && (gym ? r.kind === 'gym' : r.kind === 'home' || (r.kind === 'gym' && rowsOf(r).every((x) => !x.from && !x.blocked))));
  const out: Routine[] = [];
  const add = (r?: Routine) => {
    if (r && !out.includes(r)) out.push(r);
  };
  // 1) asosiy: daraja va maqsad hal qiladi
  add(best(strength, (r) => fit(r) + goal(r) + sex(r, 1)));
  // 2) ikkinchisi: birinchisini to'ldiradigan qism
  const first = out[0]?.focus;
  const pair = (r: Routine) => (first && r.focus && PAIR[first]?.includes(r.focus) ? 3 : r.focus !== first ? 1 : 0);
  add(best(strength, (r) => fit(r) + pair(r) + sex(r, 3), out));
  // 3) qisqa: ozish maqsadida kardio, boshqalarga — tezkor butun tana
  const short = (kind: RoutineKind) => best(list.filter((r) => r.kind === kind && !r.women), (r) => fit(r) + (r.focus === 'full' ? 1 : 0));
  // (kardio to'plamlari katalog mashqlari bilan — katalogsiz yig'ilishda yo'q; u holda tezkor to'plam)
  add((p.goal === 'fatLoss' && short('cardio')) || short('express'));
  // 4) cho'zilish
  add(stretchFor(p, 'stretch-full', list));
  return out;
}

/**
 * «Sizga mos» (To‘plamlar bosh oynasi): tanlangan joyga mos kuch to'plamlari, 5 tagacha — avval tavsiyadagilar, keyin daraja, jihoz va
 * jins bo'yicha. Birinchisi — asosiy taklif, qolganlari — «Boshqasi» tugmasi uchun.
 */
export function heroRoutines(p: Profile, at: Place, list: Routine[] = ROUTINES, max = 5): Routine[] {
  // uyda tanlansa — zal profilidagi jihozlar hisobga olinmaydi (uyda nima borligi noma'lum): faqat jihozsiz to'plamlar.
  // Uy profilida esa jihozini o'zi aytgan — shu jihozlar bilan bajariladigani ham chiqadi
  const prof = at === 'home' && hasGym(p) ? { ...p, equipment: [] } : p;
  const geared = (r: Routine) => at !== 'home' || r.needs.every((n) => prof.equipment.includes(n));
  // to'liq mashg'ulot: zalda — zal, uyda — uy to'plami (tezkor emas); erkak profilida ayollar to'plami taklif qilinmaydi
  const fits = (r: Routine) => r.kind === at && geared(r) && offerable(r, p) && !(r.women && p.sex === 'male') && !notForHealth(r, p) && rowsFor(r, prof).some((x) => !skipped(x));
  const own = recommendRoutines(prof, list).filter(fits);
  // sog'liq holatiga mos to'plam: so'rovnomada «ha» bo'lsa — birinchi, faqat og'riq bo'lsa — asosiy tavsiyadan keyin
  const care = careRoutines(p, list).slice(0, 2);
  const out = cautious(p) ? [...care, ...own] : [...own.slice(0, 1), ...care, ...own.slice(1)];
  const lvl = p.level === 'beginner' ? 1 : p.level === 'intermediate' ? 2 : 3;
  // cheklov yoki sog'liq sabab almashtirilgan mashqlar soni: kamrog'i oldinda
  const changed = (r: Routine) => rowsFor(r, prof).filter((x) => x.from && !allowed(x.from, p)).length;
  // uy to'plamida yo'q jihoz kerak bo'lsa — oxiriga
  const lacks = (r: Routine) => r.kind !== 'gym' && r.needs.some((n) => !prof.equipment.includes(n));
  const score = (r: Routine) => (r.level === lvl ? 2 : r.level < lvl ? 1 : 0) + (r.focus === 'full' ? 1 : 0) + (r.women && p.sex === 'female' ? 1 : 0) - (lacks(r) ? 3 : 0) - strain(r, prof) - changed(r) - rowsFor(r, prof).filter(skipped).length * 2;
  const rest = list
    .filter((r) => fits(r) && !out.includes(r))
    .map((r, i) => ({ r, s: score(r), i }))
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .map((x) => x.r);
  return [...out, ...rest].slice(0, max);
}
export const heroRoutine = (p: Profile, at: Place, list: Routine[] = ROUTINES): Routine | undefined => heroRoutines(p, at, list, 1)[0];

/* ---------- foydalanuvchining o'z to'plamlari ---------- */

export { MAX_MY_EXERCISES, MAX_MY_ROUTINES, MY_TITLE_MAX };

/** O'z to'plamining taxminiy vaqti (daqiqa) — isinishsiz, mashqlar yig'indisi */
export function myRoutineMinutes(m: Pick<MyRoutine, 'exercises'>): number {
  const min = m.exercises.reduce((a, pe) => a + exerciseMinutes(pe, EXERCISE_MAP[pe.exerciseId]), 0);
  return min < 20 ? Math.max(1, Math.round(min)) : Math.round(min / 5) * 5;
}

/** Mavjud mashqlar (katalogdan olib tashlangan mashq ko'rsatilmaydi) */
export const myRoutineExercises = (m: Pick<MyRoutine, 'exercises'>) =>
  m.exercises.flatMap((pe) => (EXERCISE_MAP[pe.exerciseId] ? [{ pe, ex: EXERCISE_MAP[pe.exerciseId] }] : []));

/** Yangi to'plam nomi: «Mening to‘plamim», «Mening to‘plamim 2»… — band bo'lmagan birinchisi */
export function nextMyTitle(existing: Pick<MyRoutine, 'title'>[], base = 'Mening to‘plamim'): string {
  const taken = new Set(existing.map((m) => m.title.trim().toLowerCase()));
  if (!taken.has(base.toLowerCase())) return base;
  for (let n = 2; ; n++) if (!taken.has(`${base} ${n}`.toLowerCase())) return `${base} ${n}`;
}

const newId = () => `m${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export function newMyRoutine(title: string, exercises: PlannedExercise[], from?: string): MyRoutine {
  const now = new Date().toISOString();
  return { id: newId(), title: title.trim().slice(0, MY_TITLE_MAX) || 'Mening to‘plamim', exercises: exercises.slice(0, MAX_MY_EXERCISES), createdAt: now, updatedAt: now, ...(from ? { from } : {}) };
}

/** Tayyor to'plamdan nusxa: foydalanuvchiga moslangan mashqlar bilan (cho'zilish va sog'liq to'plamlaridan nusxa olinmaydi) */
export function copyOfRoutine(r: Routine, p: Profile | null | undefined, existing: Pick<MyRoutine, 'title'>[]): MyRoutine {
  return newMyRoutine(nextMyTitle(existing, r.title.slice(0, MY_TITLE_MAX - 4)), routinePlan(r, p), r.id);
}
