// Ovqatlanish: Mifflin–St Jeor (1990) + faollik, maqsadga ko‘ra kaloriya,
// oqsil (Morton 2018; ozishda mushakni saqlash — 47 tajriba tahlili, 2024), yog' (Helms 2014), suv (EFSA 2010), tolalar.
import type { ActivityLevel, BodyEntry, Goal, Level, Profile, Sex } from '../types';

export const ACTIVITY: Record<ActivityLevel, { k: number; name: string; desc: string }> = {
  sedentary: { k: 1.2, name: 'Kam harakat', desc: 'Asosan o‘tiraman, kuniga 5 000 qadamdan kam' },
  light: { k: 1.375, name: 'Yengil faol', desc: '5–7 ming qadam, ofis ishi' },
  moderate: { k: 1.55, name: 'O‘rtacha faol', desc: '7–10 ming qadam yoki tik turib ishlash' },
  active: { k: 1.725, name: 'Faol', desc: '10 ming+ qadam yoki jismoniy ish' },
  veryActive: { k: 1.9, name: 'Juda faol', desc: 'Og‘ir jismoniy mehnat yoki ikki mahal mashq' },
};

export function bmr(sex: Sex, kg: number, cm: number, age: number): number {
  return 10 * kg + 6.25 * cm - 5 * age + (sex === 'male' ? 5 : -161);
}

/** Kuch mashqining kunlik o‘rtacha qo‘shimcha sarfi (~4 MET netto) */
export function trainingKcalPerDay(kg: number, sessionMin: number, days: number): number {
  return (4 * 3.5 * kg * sessionMin * days) / 200 / 7;
}

export interface NutritionPlan {
  bmr: number;
  tdee: number;
  kcal: number;
  protein: number;
  fat: number;
  carbs: number;
  fiber: number;
  waterL: number;
  waterTrainingL: number;
  weeklyChangeKg: number;
  ratePct: number;
  meals: number;
  proteinPerMeal: number;
  refWeight: number;
  /** xavfsiz minimal kaloriya (BMR × 1.05, kamida 1500 / 1200 kkal) — qo'lda tuzatish ham bundan pastga tushirmaydi */
  floor: number;
  /** amalda qo'llangan qo'lda tuzatish (±300 kkal bilan cheklangan; moslashuvchan sarfda — 0) */
  kcalAdjust: number;
  notes: string[];
}

/** Haftalik tekshiruv bo'yicha qo'lda tuzatishning chegarasi (kkal/kun) */
export const KCAL_ADJUST_MAX = 300;

/** Qo'lda tuzatishni ±300 kkal oralig'ida, 10 ga yaxlitlab saqlaydi */
export function clampKcalAdjust(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.max(-KCAL_ADJUST_MAX, Math.min(KCAL_ADJUST_MAX, Math.round(n / 10) * 10)) || 0;
}

/** Xavfsiz minimal kaloriya: BMR × 1.05, kamida 1500 (erkak) / 1200 (ayol) kkal */
export function kcalFloor(sex: Sex, bmrKcal: number): number {
  return Math.ceil(Math.max(bmrKcal * 1.05, sex === 'male' ? 1500 : 1200) / 10) * 10;
}

/**
 * Semizlikda oqsil va yog' uchun "moslashtirilgan" vazn: BMI 30 dagi vazn + ortig'ining 25% i —
 * ortiqcha raqamlardan saqlaydi va BMI 30 chegarasida keskin sakramaydi (avval 97.2 → 97.3 kg da oqsil 175 → 145 g edi).
 */
export function referenceWeight(kg: number, cm: number): number {
  const h2 = (cm / 100) ** 2;
  if (kg / h2 <= 30) return kg;
  return 30 * h2 + 0.25 * (kg - 30 * h2);
}

/** Ozishda kunlik kamomad chegarasi (kkal). GYMbos kursi (Telegram bot) ham shu qoida bilan hisoblaydi — ikkalasi bir xil son ko'rsatsin */
export const MAX_DEFICIT = 500;
/** Kunlik oqsil, g/kg: hamma maqsad uchun bitta asos. Undan ko'pi mushakka qo'shimcha foyda bermaydi (Morton 2018) */
export const PROTEIN_PER_KG = 1.6;
/** «Tajribali» darajadagi (2 yildan ortiq), haftasiga 4+ marta mashq qiladigan va yog'i kam odam uchun */
export const PROTEIN_PER_KG_LEAN = 2.0;
/** Yog'ning kaloriyadagi eng katta ulushi */
export const MAX_FAT_SHARE = 0.3;

/**
 * Tananing "yog'i kam"ligi: 1 — kam, 0 — kam emas. Yog' foizi kiritilgan bo'lsa u bo'yicha (body.ts dagi «Fitnes» chegarasi: 18% / 25%),
 * bo'lmasa BMI 25 bo'yicha. Chegarada oqsil birdan sakramasligi uchun asta kamayadi (yog' +5% yoki BMI +2 ichida).
 */
function leanShare(p: Profile): number {
  const over = p.bodyFat ? (p.bodyFat - (p.sex === 'male' ? 18 : 25)) / 5 : (p.weightKg / (p.heightCm / 100) ** 2 - 25) / 2;
  return Math.min(1, Math.max(0, 1 - over));
}

/** Kunlik oqsil me'yori, mo'ljal vaznning har kg iga (g) */
export function proteinPerKg(p: Profile): number {
  const trained = p.level === 'advanced' && p.daysPerWeek >= 4 && p.age >= 18 && p.goal !== 'health';
  return PROTEIN_PER_KG + (trained ? (PROTEIN_PER_KG_LEAN - PROTEIN_PER_KG) * leanShare(p) : 0);
}

function surplusPct(goal: Goal, level: Level): number {
  switch (goal) {
    case 'muscle':
      return level === 'beginner' ? 0.12 : level === 'intermediate' ? 0.08 : 0.05;
    case 'strength':
      return 0.05;
    case 'recomp':
      return -0.05;
    case 'health':
      return 0;
    case 'fatLoss':
      return 0; // alohida hisoblanadi
  }
}

/** Formula bo'yicha kunlik sarf: Mifflin–St Jeor × faollik + mashg'ulotlar */
export function formulaTdee(p: Profile): number {
  return bmr(p.sex, p.weightKg, p.heightCm, p.age) * ACTIVITY[p.activity].k + trainingKcalPerDay(p.weightKg, p.sessionMin, p.daysPerWeek);
}

/**
 * tdeeOverride — moslashuvchan (kundalik va vazn asosidagi) sarf berilsa, formula o'rniga ishlatiladi.
 * Bunda qo'lda tuzatish (kcalAdjust) e'tiborga olinmaydi: moslashuvchan sarf haqiqiy natijani allaqachon hisobga oladi.
 * Yakuniy kaloriya — tuzatishdan keyin ham — xavfsiz minimumdan past bo'lmaydi.
 */
export function nutritionPlan(p: Profile, kcalAdjust = 0, tdeeOverride?: number): NutritionPlan {
  const b = bmr(p.sex, p.weightKg, p.heightCm, p.age);
  const tdee = tdeeOverride ?? formulaTdee(p);
  // juda kichik sarf (keksa, past bo'yli, kam harakat): 1200/1500 minimumi sarfdan ham yuqori bo'lib qolishi mumkin —
  // ozish/saqlash maqsadida bu ortiqcha kaloriya (vazn qo'shish) bo'lardi. Bunday holda pastki chegara — sarfning o'zi
  const nonSurplus = p.goal === 'fatLoss' || p.goal === 'recomp' || p.goal === 'health';
  // o'smir (18 yoshgacha): o'sish uchun energiya kerak — kamomad yumshoq (sarfning ~10%), qo'lda tuzatish ham undan pastga tushirmaydi
  const teen = p.age < 18;
  const teenFloor = Math.round(tdee * 0.9);
  const floor = Math.max(nonSurplus ? Math.min(kcalFloor(p.sex, b), Math.round(tdee)) : kcalFloor(p.sex, b), teen ? teenFloor : 0);
  const adjust = tdeeOverride !== undefined ? 0 : clampKcalAdjust(kcalAdjust);
  const notes: string[] = [];
  let kcal: number;
  let ratePct: number;
  /** ozishda yaxlitlanmagan sur'at: 80 kg da −0,45 kg o'rniga −0,46 chiqmasin */
  let rateRaw: number | null = null;
  let floored = false;
  let capped = false;
  if (p.goal === 'fatLoss') {
    // haftasiga tana vaznining 0.5–0.7% (Garthe 2011, Helms 2014), lekin kuniga 500 kkal dan ko'p emas:
    // og'ir odamda kattaroq kamomad och qoldiradi va reja tashlab ketiladi
    const byRate = (0.006 * p.weightKg * 7700) / 7;
    const deficit = Math.min(byRate, tdee * (teen ? 0.1 : 0.25), MAX_DEFICIT);
    capped = deficit === MAX_DEFICIT && tdee - deficit >= floor;
    floored = !teen && tdee - deficit < floor;
    kcal = Math.max(floor, tdee - deficit);
    // minimum, 25% yoki 500 kkal chegarasi tufayli kamomad kichraygan bo'lsa — kutilayotgan sur'at ham sekinroq
    rateRaw = Math.min(0, Math.max(-0.6, (((kcal - tdee) * 7) / 7700 / p.weightKg) * 100));
    ratePct = Math.round(rateRaw * 100) / 100;
  } else {
    const sp = surplusPct(p.goal, p.level);
    kcal = tdee * (1 + sp);
    ratePct = p.goal === 'muscle' ? (p.level === 'beginner' ? 0.4 : 0.25) : p.goal === 'strength' ? 0.15 : p.goal === 'recomp' ? -0.15 : 0;
    // rekompozitsiyada kamomad pastki chegara tufayli yo'qolgan bo'lsa — vazn o'zgarmaydi deb ko'rsatamiz
    if (p.goal === 'recomp' && Math.max(floor, kcal) >= tdee) ratePct = 0;
  }
  kcal += adjust;
  if (kcal < floor) {
    kcal = floor;
    floored = !teen;
  }
  if (teen && nonSurplus) notes.push('18 yoshgacha organizm o‘sishda — kaloriya kamomadi yumshoq (sarfning ~10%). Ozishni shifokor bilan kelishing; asosiy e’tibor — mashg‘ulot va to‘g‘ri ovqatlanish.');
  if (floored) {
    notes.push(p.goal === 'fatLoss' ? 'Kaloriya xavfsiz minimumdan pastga tushirilmadi — sekinroq, lekin mushakni saqlab ozasiz.' : 'Kaloriya xavfsiz minimumdan pastga tushirilmadi.');
  }
  kcal = Math.max(floor, Math.round(kcal / 10) * 10);

  const refW = referenceWeight(p.weightKg, p.heightCm);
  let protein = Math.round((proteinPerKg(p) * refW) / 5) * 5;

  let fat = Math.round(0.8 * refW);
  const fatPct = (fat * 9) / kcal;
  if (fatPct < 0.2) fat = Math.round((kcal * 0.2) / 9);
  if (fatPct > MAX_FAT_SHARE) fat = Math.floor((kcal * MAX_FAT_SHARE) / 9);
  let carbs = Math.round((kcal - protein * 4 - fat * 9) / 4);
  if (carbs < 80) {
    carbs = 80;
    notes.push('Uglevodlar juda kamaymasligi uchun yog‘ biroz kamaytirildi.');
    fat = Math.max(Math.round((kcal * 0.2) / 9), Math.round((kcal - protein * 4 - carbs * 4) / 9));
  }
  // makrolar yig'indisi kaloriyadan oshmasin: avval uglevod, keyin yog' (≥15%), oxirida oqsil kamayadi
  const over = () => protein * 4 + fat * 9 + carbs * 4 - kcal;
  if (over() > 0) carbs = Math.max(0, Math.floor((kcal - protein * 4 - fat * 9) / 4));
  if (over() > 0) fat = Math.max(Math.floor((kcal * 0.15) / 9), Math.floor((kcal - protein * 4 - carbs * 4) / 9));
  if (over() > 0) protein = Math.max(0, Math.floor((kcal - fat * 9 - carbs * 4) / 4));
  const fiber = Math.max(25, Math.round((14 * kcal) / 1000));
  const waterL = p.sex === 'male' ? 2.0 : 1.6;
  const waterTrainingL = Math.round((p.sessionMin / 60) * 0.6 * 10) / 10;
  const meals = 4;
  const weeklyChangeKg = Math.round(((rateRaw ?? ratePct) / 100) * p.weightKg * 100) / 100;

  if (p.goal === 'muscle') notes.push('Haftasiga vaznning ~0,25–0,5% qo‘shilishi — asosan mushak, kam yog‘.');
  if (p.goal === 'fatLoss')
    notes.push(
      capped && ratePct > -0.5
        ? `Kaloriya farqi kuniga ${MAX_DEFICIT} kkal dan oshirilmaydi: haftasiga ~0,45 kg. Shoshilmasdan, och qolmasdan va mushakni saqlab ozasiz.`
        : ratePct <= -0.4
        ? 'Haftasiga vaznning ~0,5–0,7% kamayishi — mushakni saqlagan holda yog‘ yo‘qotish uchun optimal.'
        : ratePct < 0
          ? 'Ozish sekinroq bo‘ladi: kaloriya xavfsiz minimumdan pastga tushirilmadi.'
          : 'Kunlik sarfingiz past — ovqatni yana kamaytirish xavfli. Ozish uchun harakatni oshiring: ko‘proq yurish va muntazam mashg‘ulot.',
    );
  if (refW < p.weightKg) notes.push(`Oqsil miqdori umumiy vazn emas, mo‘ljal vazn (~${Math.round(refW)} kg) bo‘yicha hisoblandi.`);

  return {
    bmr: Math.round(b),
    tdee: Math.round(tdee),
    kcal,
    protein,
    fat,
    carbs,
    fiber,
    waterL,
    waterTrainingL,
    weeklyChangeKg,
    ratePct,
    meals,
    proteinPerMeal: Math.round(protein / meals),
    refWeight: Math.round(refW),
    floor,
    kcalAdjust: adjust,
    notes,
  };
}

/** Tana vazni trendi: eksponensial silliqlash (kundalik tebranishlarni yashiradi) */
export function weightTrend(entries: BodyEntry[], alpha = 0.25): { date: string; raw: number; trend: number }[] {
  const pts = entries.filter((e) => e.weightKg).sort((a, b) => a.date.localeCompare(b.date));
  let t = pts[0]?.weightKg ?? 0;
  return pts.map((e) => {
    t = t + alpha * (e.weightKg! - t);
    return { date: e.date, raw: e.weightKg!, trend: Math.round(t * 100) / 100 };
  });
}

export interface WeeklyCheckOpts {
  /** hozir qo'llangan qo'lda tuzatish (kkal) */
  kcalAdjust?: number;
  /** tuzatish oxirgi marta qachon o'zgartirilgan (YYYY-MM-DD) — bundan oldingi vazn natijani ko'rsatmaydi */
  adjustedAt?: string;
}

export interface WeeklyCheck {
  /** taklif etilayotgan o'zgarish: joriy tuzatishga qo'shiladi (0 — taklif yo'q) */
  delta: number;
  message: string;
}

const DAY_MS = 86400000;
const STEP = 120;

/**
 * Haftalik tekshiruv (MacroFactor uslubida): trend bo‘yicha haqiqiy o‘zgarish maqsaddan farq qilsa,
 * kaloriyani ~120 kkal ga moslashni taklif qiladi. Taklif joriy tuzatishni hisobga oladi:
 * umumiy tuzatish ±300 kkal dan, yakuniy kaloriya xavfsiz minimumdan oshmaydi; tuzatish qo'llangach
 * natija kamida 7 kun kuzatiladi (sana ma'lum bo'lmasa — shu yo'nalishda qayta taklif qilinmaydi).
 */
export function weeklyCheck(entries: BodyEntry[], plan: NutritionPlan, weightKg: number, opts: WeeklyCheckOpts = {}): WeeklyCheck | null {
  const tr = weightTrend(entries);
  if (tr.length < 6) return null;
  const lastDate = new Date(tr[tr.length - 1].date);
  const cur = clampKcalAdjust(opts.kcalAdjust ?? plan.kcalAdjust ?? 0);
  const since = opts.adjustedAt ? new Date(opts.adjustedAt.slice(0, 10)) : null;
  const from = new Date(Math.max(lastDate.getTime() - 14 * DAY_MS, since && !isNaN(since.getTime()) ? since.getTime() : 0));
  const base = tr.find((x) => new Date(x.date) >= from);
  const days = base ? (lastDate.getTime() - new Date(base.date).getTime()) / DAY_MS : 0;
  if (!base || days < 7) {
    if (!since || since.getTime() < lastDate.getTime() - 14 * DAY_MS) return null;
    const left = Math.max(1, Math.ceil(7 - days));
    return { delta: 0, message: `Kaloriya yaqinda o‘zgartirildi — natijani baholash uchun yana ~${left} kun tortilib turing.` };
  }
  const perWeek = ((tr[tr.length - 1].trend - base.trend) / days) * 7;
  const actualPct = (perWeek / weightKg) * 100;
  const target = plan.ratePct;
  const diff = actualPct - target;
  const per = `${fmtSigned(perWeek)} kg/hafta`;
  if (Math.abs(diff) < 0.2) return { delta: 0, message: `Haftalik o‘zgarish ${fmtSigned(perWeek)} kg — reja bo‘yicha. Shunday davom eting!` };

  const reduce = diff > 0;
  // maqsadga qarab to'g'ri ifoda: ozishda "sekin kamaymoqda", massada "sekin oshmoqda" va h.k.
  let what: string;
  let why: string;
  if (reduce) {
    what =
      target < 0
        ? perWeek < 0
          ? `Vazn rejadagidan sekinroq kamaymoqda (${per})`
          : `Vazn kamaymayapti (${per})`
        : target > 0
          ? `Vazn rejadan tezroq oshmoqda (${per}) — ortiqchasi yog‘ bo‘lib to‘planadi`
          : `Vazn oshmoqda (${per})`;
    why = 'kamaytirishni tavsiya qilamiz';
  } else {
    what =
      target > 0 ? (perWeek > 0 ? `Vazn rejadagidan sekinroq oshmoqda (${per})` : `Vazn oshmayapti (${per})`) : target < 0 ? `Vazn rejadan tezroq kamaymoqda (${per})` : `Vazn kamaymoqda (${per})`;
    why = target > 0 ? 'qo‘shing — mushak o‘sishi uchun energiya kerak' : target < 0 ? 'qo‘shing — mushakni saqlash uchun' : 'qo‘shing — vaznni saqlash uchun';
  }
  const step = reduce ? -STEP : STEP;
  // sana ma'lum bo'lmasa: shu yo'nalishdagi tuzatish allaqachon qo'llangan — qayta taklif qilmaymiz (natijani kutamiz)
  if (!since && cur !== 0 && Math.sign(cur) === Math.sign(step))
    return { delta: 0, message: `${what}. ${cur > 0 ? '+' : ''}${cur} kkal tuzatish allaqachon qo‘llangan — natijani 1–2 hafta kuzating.` };
  let delta = clampKcalAdjust(cur + step) - cur;
  // xavfsiz minimumdan pastga tushirmaymiz
  if (delta < 0) delta = Math.max(delta, -Math.max(0, Math.floor((plan.kcal - plan.floor) / 10) * 10));
  if (delta === 0)
    return {
      delta: 0,
      message: reduce
        ? `${what}. Kaloriya ${cur <= -KCAL_ADJUST_MAX ? 'tuzatish chegarasida (−300 kkal)' : 'xavfsiz minimumda'} — kamaytirish o‘rniga kunlik qadamlarni oshiring.`
        : `${what}. Qo‘lda tuzatish chegarasiga (+300 kkal) yetildi — moslashuvchan sarfni yoqing.`,
    };
  return { delta, message: `${what}. Kuniga ~${Math.abs(delta)} kkal ${why}.` };
}

function fmtSigned(n: number) {
  const r = Math.round(n * 100) / 100;
  return (r > 0 ? '+' : '') + r.toFixed(2).replace('.', ',');
}

/* ---------------- Ovqatlanish rejasi (mahalliy mahsulotlar) ---------------- */

export interface Food {
  id: string;
  name: string;
  unit?: { name: string; g: number };
  kcal: number;
  p: number;
  f: number;
  c: number;
  tags?: ('meat' | 'dairy' | 'egg' | 'fish' | 'veg')[];
}

/** 100 g uchun taxminiy qiymatlar (USDA FoodData Central asosida, tayyor holatda) */
export const FOODS: Record<string, Food> = {
  chicken: { id: 'chicken', name: 'Tovuq ko‘kragi (pishgan)', kcal: 165, p: 31, f: 3.6, c: 0, tags: ['meat'] },
  beef: { id: 'beef', name: 'Mol go‘shti, yog‘siz (qaynatilgan)', kcal: 217, p: 27, f: 12, c: 0, tags: ['meat'] },
  fish: { id: 'fish', name: 'Oq baliq (pishirilgan)', kcal: 105, p: 22, f: 1.5, c: 0, tags: ['fish'] },
  egg: { id: 'egg', name: 'Tuxum', unit: { name: 'dona', g: 55 }, kcal: 143, p: 12.6, f: 9.5, c: 0.7, tags: ['egg'] },
  tvorog: { id: 'tvorog', name: 'Tvorog 5%', kcal: 121, p: 17, f: 5, c: 3, tags: ['dairy'] },
  qatiq: { id: 'qatiq', name: 'Qatiq / kefir 2,5%', kcal: 53, p: 3, f: 2.5, c: 4, tags: ['dairy'] },
  milk: { id: 'milk', name: 'Sut 2,5%', kcal: 52, p: 2.9, f: 2.5, c: 4.7, tags: ['dairy'] },
  chickpea: { id: 'chickpea', name: 'No‘xat (pishgan)', kcal: 164, p: 8.9, f: 2.6, c: 27, tags: ['veg'] },
  mung: { id: 'mung', name: 'Mosh (pishgan)', kcal: 105, p: 7, f: 0.4, c: 19, tags: ['veg'] },
  rice: { id: 'rice', name: 'Guruch (pishgan)', kcal: 130, p: 2.7, f: 0.3, c: 28, tags: ['veg'] },
  buckwheat: { id: 'buckwheat', name: 'Grechka (pishgan)', kcal: 92, p: 3.4, f: 0.6, c: 20, tags: ['veg'] },
  oats: { id: 'oats', name: 'Suli yormasi (quruq)', kcal: 379, p: 13, f: 6.5, c: 68, tags: ['veg'] },
  bread: { id: 'bread', name: 'Non (obi non)', kcal: 265, p: 8.7, f: 1.7, c: 53, tags: ['veg'] },
  potato: { id: 'potato', name: 'Kartoshka (qaynatilgan)', kcal: 87, p: 1.9, f: 0.1, c: 20, tags: ['veg'] },
  pasta: { id: 'pasta', name: 'Makaron (pishgan)', kcal: 158, p: 5.8, f: 0.9, c: 31, tags: ['veg'] },
  banana: { id: 'banana', name: 'Banan', unit: { name: 'dona', g: 120 }, kcal: 89, p: 1.1, f: 0.3, c: 23, tags: ['veg'] },
  apple: { id: 'apple', name: 'Olma', unit: { name: 'dona', g: 160 }, kcal: 52, p: 0.3, f: 0.2, c: 14, tags: ['veg'] },
  walnut: { id: 'walnut', name: 'Yong‘oq', kcal: 654, p: 15, f: 65, c: 14, tags: ['veg'] },
  oil: { id: 'oil', name: 'O‘simlik yog‘i', kcal: 884, p: 0, f: 100, c: 0, tags: ['veg'] },
  salad: { id: 'salad', name: 'Sabzavot salati (pomidor, bodring, ko‘katlar)', kcal: 18, p: 0.9, f: 0.2, c: 3.6, tags: ['veg'] },
};

type Role = 'P' | 'C' | 'F' | 'V';
interface MealItem {
  food: string;
  g: number;
  role: Role;
}

const MEAL_TEMPLATES: { name: string; time: string; items: MealItem[] }[] = [
  {
    name: 'Nonushta',
    time: '08:00',
    items: [
      { food: 'oats', g: 60, role: 'C' },
      { food: 'milk', g: 200, role: 'V' },
      { food: 'egg', g: 110, role: 'P' },
      { food: 'banana', g: 120, role: 'C' },
    ],
  },
  {
    name: 'Tushlik',
    time: '13:00',
    items: [
      { food: 'chicken', g: 150, role: 'P' },
      { food: 'rice', g: 200, role: 'C' },
      { food: 'salad', g: 200, role: 'V' },
      { food: 'oil', g: 10, role: 'F' },
    ],
  },
  {
    name: 'Tamaddi (mashqdan keyin)',
    time: '17:00',
    items: [
      { food: 'tvorog', g: 180, role: 'P' },
      { food: 'apple', g: 160, role: 'C' },
      { food: 'walnut', g: 20, role: 'F' },
    ],
  },
  {
    name: 'Kechki ovqat',
    time: '20:00',
    items: [
      { food: 'beef', g: 150, role: 'P' },
      { food: 'buckwheat', g: 200, role: 'C' },
      { food: 'salad', g: 200, role: 'V' },
      { food: 'oil', g: 5, role: 'F' },
    ],
  },
];

const SWAPS_VEG: Record<string, string> = { chicken: 'chickpea', beef: 'mung', fish: 'chickpea' };
/** laktozasiz: tvorog/qatiq → tuxum; sut olib tashlanadi (suli suvda pishiriladi) — o'rniga qat'iy miqdordagi mahsulot qo'yilmaydi */
const SWAPS_LACTOSE: Record<string, string | null> = { milk: null, tvorog: 'egg', qatiq: 'egg' };

export interface MealPlanItem {
  food: Food;
  g: number;
  label: string;
}
export interface MealPlanMeal {
  name: string;
  time: string;
  items: MealPlanItem[];
  kcal: number;
  p: number;
  f: number;
  c: number;
}

function macro(items: MealItem[], role?: Role) {
  return items
    .filter((i) => !role || i.role === role)
    .reduce(
      (a, i) => {
        const f = FOODS[i.food];
        const k = i.g / 100;
        return { p: a.p + f.p * k, f: a.f + f.f * k, c: a.c + f.c * k };
      },
      { p: 0, f: 0, c: 0 },
    );
}

/** 3×3 chiziqli tenglama: P, F, C guruhlari koeffitsientlari bilan maqsadga erishish */
function solve3(m: number[][], v: number[]): number[] | null {
  const det = (a: number[][]) => a[0][0] * (a[1][1] * a[2][2] - a[1][2] * a[2][1]) - a[0][1] * (a[1][0] * a[2][2] - a[1][2] * a[2][0]) + a[0][2] * (a[1][0] * a[2][1] - a[1][1] * a[2][0]);
  const D = det(m);
  if (Math.abs(D) < 1e-6) return null;
  return [0, 1, 2].map((col) => det(m.map((row, r) => row.map((x, c) => (c === col ? v[r] : x)))) / D);
}

export function mealPlan(plan: NutritionPlan, prefs: Profile['dietPrefs']): MealPlanMeal[] {
  const templates = MEAL_TEMPLATES.map((m) => ({
    ...m,
    items: m.items.flatMap((i): MealItem[] => {
      let food = i.food;
      // vegetarian: go'sht o'rniga dukkakli + tvorog (laktozasizda tuxum) — dukkaklining o'zida oqsil kam, maqsadga yetmaydi
      if (prefs.vegetarian && SWAPS_VEG[food])
        return [
          { ...i, food: SWAPS_VEG[food], g: Math.round(i.g * 0.8) },
          { food: prefs.lactoseFree ? 'egg' : 'tvorog', g: 120, role: 'P' },
        ];
      if (prefs.lactoseFree && food in SWAPS_LACTOSE) {
        const sw = SWAPS_LACTOSE[food];
        if (!sw) return [];
        food = sw;
      }
      return [{ ...i, food }];
    }),
  }));
  const all = templates.flatMap((t) => t.items);
  const fixed = macro(all, 'V');
  const P = macro(all, 'P');
  const Cm = macro(all, 'C');
  const Fm = macro(all, 'F');
  // [sP, sC, sF] koeffitsientlari: oqsil, yog', uglevod tenglamalari
  const m = [
    [P.p, Cm.p, Fm.p],
    [P.f, Cm.f, Fm.f],
    [P.c, Cm.c, Fm.c],
  ];
  const v = [plan.protein - fixed.p, plan.fat - fixed.f, plan.carbs - fixed.c];
  const sol = solve3(m, v) ?? [1, 1, 1];
  const scale = sol.map((x) => Math.min(2.6, Math.max(0.4, x)));
  const k: Record<Role, number> = { P: scale[0], C: scale[1], F: scale[2], V: 1 };
  // Cheklovlar tufayli kaloriya chetga chiqsa — avval uglevod, keyin oqsil manbalari bilan tuzatamiz
  const kcalOf = (kk: Record<Role, number>) => all.reduce((a, i) => a + (FOODS[i.food].kcal * i.g * kk[i.role]) / 100, 0);
  for (let guard = 0; guard < 60; guard++) {
    const kc = kcalOf(k);
    if (Math.abs(kc - plan.kcal) / plan.kcal < 0.04) break;
    const over = kc > plan.kcal;
    if (over && k.C > 0.25) k.C = Math.max(0.25, k.C - 0.05);
    else if (over && k.F > 0.3) k.F = Math.max(0.3, k.F - 0.05);
    else if (over && k.P > 0.5) k.P = Math.max(0.5, k.P - 0.05);
    else if (!over && k.C < 3) k.C += 0.05;
    else break;
  }

  const roundG = (food: Food, role: Role, g: number) =>
    food.unit ? Math.max(1, Math.round(g / food.unit.g)) * food.unit.g : role === 'F' ? Math.max(5, Math.round(g / 5) * 5) : Math.max(10, Math.round(g / 10) * 10);
  const rows = templates.map((t) => t.items.map((i) => ({ food: FOODS[i.food], role: i.role, base: i.g, g: roundG(FOODS[i.food], i.role, i.g * k[i.role]) })));
  const flat = rows.flat();
  const total = () => flat.reduce((a, x) => a + (x.food.kcal * x.g) / 100, 0);
  // Dona/gramm yaxlitlashdan keyin qayta tuzatish: kaloriya maqsaddan ±3% ichida bo'lsin.
  // Avval uglevod, keyin yog' va oqsil manbalari (grammda), oxirida donali mahsulotlar (1 donadan).
  for (let guard = 0; guard < 120; guard++) {
    const diff = plan.kcal - total();
    if (Math.abs(diff) <= plan.kcal * 0.03) break;
    const up = diff > 0;
    const stepOf = (x: (typeof flat)[number]) => (x.food.unit ? x.food.unit.g : x.role === 'F' ? 5 : 10);
    const minOf = (x: (typeof flat)[number]) => (x.food.unit ? x.food.unit.g : x.role === 'F' ? 5 : 20);
    const can = (x: (typeof flat)[number]) => x.role !== 'V' && (up ? x.g + stepOf(x) <= x.base * 3 : x.g - stepOf(x) >= minOf(x));
    // bir qadam maqsaddan uzoqlashtirmasin
    const helps = (x: (typeof flat)[number]) => (x.food.kcal * stepOf(x)) / 100 <= Math.abs(diff) * 2;
    let pickItem: (typeof flat)[number] | undefined;
    for (const pass of [
      (x: (typeof flat)[number]) => !x.food.unit && x.role === 'C',
      (x: (typeof flat)[number]) => !x.food.unit && x.role === 'F',
      (x: (typeof flat)[number]) => !x.food.unit,
      () => true,
    ]) {
      const cands = flat.filter((x) => pass(x) && can(x) && helps(x));
      if (!cands.length) continue;
      // kamaytirishda — eng ko'p kaloriya berayotgani, oshirishda — nisbatan eng kam oshirilgani
      pickItem = cands.sort((a, b) => (up ? a.g / a.base - b.g / b.base : (b.food.kcal * b.g) / b.base - (a.food.kcal * a.g) / a.base))[0];
      break;
    }
    if (!pickItem) break;
    pickItem.g += up ? stepOf(pickItem) : -stepOf(pickItem);
  }

  return templates.map((t, ti) => {
    const items = rows[ti].map(({ food, g }) => ({ food, g, label: food.unit ? `${Math.round(g / food.unit.g)} ${food.unit.name}` : `${g} g` }));
    const tot = items.reduce((a, i) => ({ kcal: a.kcal + (i.food.kcal * i.g) / 100, p: a.p + (i.food.p * i.g) / 100, f: a.f + (i.food.f * i.g) / 100, c: a.c + (i.food.c * i.g) / 100 }), {
      kcal: 0,
      p: 0,
      f: 0,
      c: 0,
    });
    return { name: t.name, time: t.time, items, kcal: Math.round(tot.kcal), p: Math.round(tot.p), f: Math.round(tot.f), c: Math.round(tot.c) };
  });
}

/** Ilmiy asoslangan qo‘shimchalar (dalil darajasi bilan) */
export const SUPPLEMENTS: { name: string; grade: 'A' | 'B' | 'C' | 'X'; dose: string; text: string; source?: string }[] = [
  {
    name: 'Kreatin monogidrat',
    grade: 'A',
    dose: 'Kuniga 3–5 g, har kuni',
    text: 'Kuch va mushak o‘sishini isbotlangan holda oshiradi. Yuklash shart emas. Sog‘lom odamlar uchun xavfsiz.',
    source: 'kreider2017',
  },
  { name: 'Kofein', grade: 'A', dose: '3–6 mg/kg, mashqdan 60 daqiqa oldin', text: 'Kuch va chidamlilikni oshiradi. Kechki mashqdan oldin uyquni buzadi.', source: 'guest2021' },
  {
    name: 'Oqsil kukuni (protein)',
    grade: 'B',
    dose: 'Ovqatdan yetmagan qismi uchun',
    text: 'Oddiy ovqatdan farqi yo‘q — faqat qulaylik. Kunlik oqsil miqdori muhim, kukun emas.',
    source: 'morton2018',
  },
  { name: 'D vitamini', grade: 'C', dose: 'Faqat tahlil asosida', text: 'Yetishmovchilik bo‘lsa foydali (qishda keng tarqalgan). Shifokor bilan.' },
  {
    name: 'BCAA, "yog‘ yoqardilar", testosteron kuchaytirgichlar',
    grade: 'X',
    dose: '—',
    text: "Yetarli oqsil iste’mol qilganda BCAA foyda bermaydi. Yog‘ yoqish va gormon «kuchaytiruvchi» vositalar ishonchli dalilga ega emas, ba’zilari xavfli.",
  },
];

/* ---------------- Moslashuvchan sarf (adaptive TDEE) ---------------- */
// Energiya balansi: sarf = o'rtacha iste'mol − ρ · (vazn o'zgarishi / kun), ρ ≈ 7700 kkal/kg (Hall 2008, aralash to'qima).
// Vazn o'zgarishi — oyna ichidagi o'lchovlar bo'yicha chiziqli regressiya (suv tebranishiga chidamli).
// Har hafta baho formuladan (Mifflin–St Jeor) boshlab, kuzatilganga tomon silliq siljiydi: 50% qadam, haftasiga ±150 kkal dan oshmaydi.

const RHO = 7700;
const DAY = 86400000;
const dayNum = (iso: string) => Math.round(Date.parse(iso.slice(0, 10) + 'T00:00:00Z') / DAY);
const isoOf = (n: number) => new Date(n * DAY).toISOString().slice(0, 10);

export interface TdeeEstimate {
  /** formula bo'yicha (boshlang'ich taxmin) */
  prior: number;
  /** joriy baho */
  tdee: number;
  /** oxirgi oynada kuzatilgan xom qiymat */
  observed: number | null;
  /** 0..1 — necha hafta ma'lumot bilan yangilangan */
  confidence: number;
  updates: number;
  /** oxirgi 21 kunda: to'liq yozilgan kunlar va tortilishlar */
  loggedDays: number;
  weighIns: number;
  avgIntake: number | null;
  /** vazn trendi, kg/hafta */
  trendPerWeek: number | null;
  history: { date: string; tdee: number }[];
}

/** Kunlik iste'mol (kkal), faqat "to'liq" kunlar: formula sarfining 40% idan kam yozilgan kun — chala deb hisoblanadi */
export function dailyIntake(entries: { date: string; kcal: number }[], prior: number): Map<number, number> {
  const sum = new Map<number, number>();
  for (const e of entries) sum.set(dayNum(e.date), (sum.get(dayNum(e.date)) ?? 0) + e.kcal);
  for (const [d, k] of sum) if (k < prior * 0.4) sum.delete(d);
  return sum;
}

function slopePerDay(pts: { x: number; y: number }[]): number | null {
  if (pts.length < 2) return null;
  const mx = pts.reduce((a, p) => a + p.x, 0) / pts.length;
  const my = pts.reduce((a, p) => a + p.y, 0) / pts.length;
  const sxx = pts.reduce((a, p) => a + (p.x - mx) ** 2, 0);
  if (!sxx) return null;
  return pts.reduce((a, p) => a + (p.x - mx) * (p.y - my), 0) / sxx;
}

const WINDOW = 21;

/** Bir oynadagi (end kunigacha 21 kun) kuzatilgan sarf; ma'lumot yetarli bo'lmasa — null */
function windowObs(intake: Map<number, number>, weights: { x: number; y: number }[], end: number, prior: number) {
  const from = end - WINDOW + 1;
  const kcals = [...intake.entries()].filter(([d]) => d >= from && d <= end).map(([, k]) => k);
  const ws = weights.filter((w) => w.x >= from && w.x <= end);
  const span = ws.length ? ws[ws.length - 1].x - ws[0].x : 0;
  const slope = slopePerDay(ws);
  const avg = kcals.length ? kcals.reduce((a, b) => a + b, 0) / kcals.length : null;
  const ok = kcals.length >= 8 && ws.length >= 4 && span >= 10 && slope !== null && avg !== null;
  const obs = ok ? Math.min(prior * 1.6, Math.max(prior * 0.6, avg! - RHO * slope!)) : null;
  return { obs, avg, slope, logged: kcals.length, weighIns: ws.length };
}

export function adaptiveTdee(food: { date: string; kcal: number }[], body: BodyEntry[], prior: number, today: string, weeks = 8): TdeeEstimate {
  // bugungi kun hali tugamagan — yarim yozilgan iste'mol sarfni pasaytirib, maqsad kun davomida "suzib" yurardi
  const intake = dailyIntake(food.filter((e) => e.date < today), prior);
  const weights = body
    .filter((b) => b.weightKg)
    .map((b) => ({ x: dayNum(b.date), y: b.weightKg! }))
    .sort((a, b) => a.x - b.x);
  const t = dayNum(today);
  let est = prior;
  let updates = 0;
  const history: { date: string; tdee: number }[] = [];
  for (let k = weeks - 1; k >= 0; k--) {
    const end = t - 7 * k;
    const w = windowObs(intake, weights, end, prior);
    if (w.obs !== null) {
      est += Math.max(-150, Math.min(150, 0.5 * (w.obs - est)));
      updates++;
      history.push({ date: isoOf(end), tdee: Math.round(est) });
    }
  }
  const last = windowObs(intake, weights, t, prior);
  return {
    prior: Math.round(prior),
    tdee: Math.round(est / 10) * 10,
    observed: last.obs !== null ? Math.round(last.obs) : null,
    confidence: Math.min(1, updates / 3),
    updates,
    loggedDays: last.logged,
    weighIns: last.weighIns,
    avgIntake: last.avg !== null ? Math.round(last.avg) : null,
    trendPerWeek: last.slope !== null && last.weighIns >= 3 ? Math.round(last.slope * 7 * 100) / 100 : null,
    history,
  };
}
