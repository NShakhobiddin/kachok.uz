// «Likopcha» — ovqat kundaligining oddiy ko'rinishi uchun: grammlar o'rniga so'z bilan baho va bitta xulosa gapi.
// Raqamlar yashirilmaydi (grammlar bir bosishda ochiladi) — bu yerda faqat odam tilidagi talqin.

export type WordTone = 'good' | 'low' | 'high' | 'none';
export interface MacroWord {
  text: string;
  tone: WordTone;
}

export interface PlateTotals {
  kcal: number;
  p: number;
  f: number;
  c: number;
}

export interface PlateTargets {
  kcal: number;
  protein: number;
  fat: number;
  carbs: number;
}

/** 2810 → "2 810" (bo'linmas bo'shliq bilan — satr ko'chganda raqam bo'linmaydi) */
export const fmtKcal = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

/**
 * Oqsil, uglevod, yog' — so'z bilan. Kun davomida baholanadi: yeyilgan kaloriya ulushiga nisbatan
 * (ertalab 300 kkal yeganda «oqsil kam» deyish noto'g'ri bo'lardi).
 */
export function macroWords(tot: PlateTotals, np: PlateTargets): { p: MacroWord; c: MacroWord; f: MacroWord } {
  if (tot.kcal < 50) {
    const none = { text: 'hali yo‘q', tone: 'none' as const };
    return { p: none, c: none, f: none };
  }
  // kunning qancha qismi yeyildi; kunlik me'yorning 20% idan kam yeyilganda «kam» demaymiz (ertalabki bir luqma)
  const e = Math.min(1, tot.kcal / Math.max(1, np.kcal));
  const rp = tot.p / Math.max(1, np.protein);
  const p: MacroWord = rp >= 0.95 ? { text: 'yetarli', tone: 'good' } : rp < e * 0.9 && e >= 0.2 ? { text: 'ko‘proq kerak', tone: 'low' } : { text: 'yaxshi', tone: 'good' };
  const over = (v: number, t: number): MacroWord => (v > t * 1.1 ? { text: 'ko‘p', tone: 'high' } : v >= t * 0.95 ? { text: 'yetarli', tone: 'good' } : { text: 'yaxshi', tone: 'good' });
  return { p, c: over(tot.c, np.carbs), f: over(tot.f, np.fat) };
}

/** keyingi ovqat mahali (o'rin-joy kelishigi): soatga va yeyilgan mahallarga qarab */
const MEAL_AT = ['nonushtada', 'tushlikda', 'kechki ovqatda', 'tamaddida'] as const;
export function nextMealIndex(hour: number, eaten: Set<number>): 0 | 1 | 2 | 3 {
  let s = hour < 11 ? 0 : hour < 16 ? 1 : hour < 22 ? 2 : 3;
  while (s < 2 && eaten.has(s)) s += 1;
  return s as 0 | 1 | 2 | 3;
}

export interface Verdict {
  tone: 'good' | 'info' | 'warn';
  /** qalin boshlanish ("Yaxshi ketyapsiz.") */
  head: string;
  text: string;
}

export function plateVerdict(input: {
  tot: PlateTotals;
  np: PlateTargets;
  isToday: boolean;
  hour: number;
  /** bugun yeyilgan mahallar (0..3) */
  eatenMeals: Set<number>;
  goal: string;
  vegetarian?: boolean;
}): Verdict {
  const { tot, np, isToday, hour, eatenMeals, goal, vegetarian } = input;
  const eaten = Math.round(tot.kcal);
  const left = np.kcal - eaten;
  if (!isToday) {
    if (eaten < 50) return { tone: 'info', head: 'Bu kun yozilmagan.', text: 'Esingizda bo‘lsa, yegan ovqatlaringizni qo‘shib qo‘ying.' };
    const near = Math.abs(left) <= 150;
    return {
      tone: near ? 'good' : 'info',
      head: near ? 'Me’yorda bo‘lgan.' : left > 0 ? 'Me’yordan kam.' : 'Me’yordan ko‘p.',
      text: `Shu kuni ${fmtKcal(eaten)} kkal yeyilgan, me’yor ${fmtKcal(np.kcal)}.`,
    };
  }
  if (eaten < 50) return { tone: 'info', head: 'Bugun hali hech narsa yozilmadi.', text: 'Birinchi ovqatni qo‘shing — qolganini ilova o‘zi hisoblaydi.' };
  const words = macroWords(tot, np);
  const proteinLow = words.p.tone === 'low';
  const where = MEAL_AT[nextMealIndex(hour, eatenMeals)];
  const proteinTip = vegetarian ? `${where} tuxum, tvorog, loviya yoki no‘xat bo‘lsin` : `${where} go‘sht, tovuq, baliq yoki tuxum bo‘lsin`;
  if (left < -150)
    return {
      tone: 'warn',
      head: `Bugun me’yordan ~${fmtKcal(Math.round(-left / 10) * 10)} kkal ko‘p.`,
      text: 'Xavotir olmang — bir kun hech narsani buzmaydi. Ertaga odatdagidek ovqatlaning.',
    };
  if (left <= 150) return { tone: 'good', head: 'Bugungi me’yor bajarildi — zo‘r!', text: proteinLow ? 'Faqat oqsil biroz kam qoldi.' : 'Oqsil ham yetarli.' };
  // mushak va kuch uchun kaloriya kerak; ozishda — «mumkin» (ortig'i shart emas)
  const verb = goal === 'fatLoss' ? 'yeyishingiz mumkin' : 'yeyishingiz kerak';
  const more = `Bugun yana ~${fmtKcal(Math.round(left / 10) * 10)} kkal ${verb}.`;
  return {
    tone: 'good',
    head: proteinLow ? 'Yaxshi ketyapsiz, lekin oqsil kam.' : 'Yaxshi ketyapsiz.',
    text: proteinLow ? `${more} ${proteinTip[0].toUpperCase()}${proteinTip.slice(1)}.` : more,
  };
}
