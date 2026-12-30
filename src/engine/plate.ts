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
/** grammlar: 24.25 → "24,3" (o'nlik — vergul bilan) */
export const fmtG = (n: number) => String(Math.round(n * 10) / 10).replace('.', ',');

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

export interface Verdict {
  tone: 'good' | 'info' | 'warn';
  /** qisqa sarlavha ("Yaxshi ketyapsiz") */
  head: string;
  /** bitta qisqa gap — nima qilish kerak */
  text: string;
}

const round10 = (n: number) => Math.round(n / 10) * 10;

/** Bitta xulosa: qisqa sarlavha va bitta gap. Mahal aytilmaydi: odam istalgan vaqtda yeydi */
export function plateVerdict(input: {
  tot: PlateTotals;
  np: PlateTargets;
  isToday: boolean;
  goal: string;
  vegetarian?: boolean;
}): Verdict {
  const { tot, np, isToday, goal, vegetarian } = input;
  const eaten = Math.round(tot.kcal);
  const left = np.kcal - eaten;
  if (!isToday) {
    if (eaten < 50) return { tone: 'info', head: 'Bu kun yozilmagan', text: 'Esingizda bo‘lsa, yegan ovqatlaringizni qo‘shib qo‘ying.' };
    const near = Math.abs(left) <= 150;
    return { tone: near ? 'good' : 'info', head: near ? 'Me’yorda bo‘lgan' : left > 0 ? 'Me’yordan kam' : 'Me’yordan ko‘p', text: `${fmtKcal(eaten)} / ${fmtKcal(np.kcal)} kkal yeyilgan.` };
  }
  if (eaten < 50) return { tone: 'info', head: 'Hali hech narsa yozilmadi', text: 'Birinchi ovqatni qo‘shing — qolganini ilova hisoblaydi.' };
  const proteinLow = macroWords(tot, np).p.tone === 'low';
  if (left < -150) return { tone: 'warn', head: `Me’yordan ~${fmtKcal(round10(-left))} kkal ko‘p`, text: 'Xavotir olmang — ertaga odatdagidek ovqatlaning.' };
  if (left <= 150) return { tone: 'good', head: 'Me’yor bajarildi — zo‘r!', text: proteinLow ? 'Faqat oqsil biroz kam qoldi.' : 'Oqsil ham yetarli.' };
  if (proteinLow) return { tone: 'good', head: 'Yaxshi ketyapsiz', text: `Oqsil kam: ${vegetarian ? 'tuxum, tvorog yoki loviya' : 'go‘sht, tuxum yoki tvorog'} qo‘shing.` };
  // mushak va kuch uchun kaloriya kerak; ozishda — «mumkin» (ortig'i shart emas)
  return { tone: 'good', head: 'Yaxshi ketyapsiz', text: `Yana ~${fmtKcal(round10(left))} kkal ${goal === 'fatLoss' ? 'yeyishingiz mumkin' : 'yeyishingiz kerak'}.` };
}
