// «Yarim soatim bor, zaldaman, katta vazn bilan» — oddiy gapdan istak: vaqt, joy, jihoz, qism, yuklama, og'riq, kunlar, maqsad.
// Internetsiz va bepul: faqat lug'at va qoidalar. Gapdan hech narsa o'ylab topilmaydi — aytilmagani bo'sh qoladi (profildan olinadi),
// tushunilmagan so'zlar `unknown` ga tushadi. Mashqlarni bu fayl tanlamaydi (lib/wishPlan.ts — ilovaning odatdagi qoidalari bilan).
import { foodKeyOf } from './foodText';
import type { EquipmentId, Goal, Injury, MuscleGroup } from '../types';

export type WishPart = 'full' | 'upper' | 'lower' | 'glutes' | 'arms' | 'core' | 'chest' | 'back' | 'shoulders' | 'biceps' | 'triceps';
export type WishLoad = 'heavy' | 'light';
export interface Wish {
  /** «haftada 3 kun», «doim», «dastur» — bir martalik emas, doimiy reja */
  forever: boolean;
  minutes?: number;
  place?: 'gym' | 'home';
  /** bo'sh ro'yxat — jihozsiz; berilmagan bo'lsa — profildagi jihozlar */
  gear?: EquipmentId[];
  /** bo'sh — butun tana */
  parts: WishPart[];
  load?: WishLoad;
  pain: Injury[];
  /** haftasiga kunlar soni (2–6) */
  days?: number;
  /** 0 — dushanba */
  weekdays?: number[];
  goal?: Goal;
  /** mashq taklif qilinmaydi: 'now' — ko'krakda og'riq, nafas qisishi, hushdan ketish, isitma; 'doctor' — operatsiya, infarkt; 'mother' — homiladorlik (alohida to'plamlar bor) */
  alarm?: 'now' | 'doctor' | 'mother';
  /** surunkali kasallik tilga olindi — eng ehtiyotkor mashqlar va sog'liq savollariga havola */
  care?: boolean;
  /** lug'atda topilmagan so'zlar (yozilgani kabi) */
  unknown: string[];
}

export const EMPTY_WISH: Wish = { forever: false, parts: [], pain: [], unknown: [] };
/** gapda biror narsa tushunildimi */
export const understood = (w: Wish) =>
  w.minutes !== undefined || w.place !== undefined || w.gear !== undefined || w.parts.length > 0 || w.load !== undefined || w.pain.length > 0 || w.days !== undefined || !!w.weekdays?.length || w.goal !== undefined || w.forever || !!w.alarm || !!w.care;

/** bir mashg'ulot (hozir) va doimiy reja uchun vaqt chegaralari */
export const NOW_MIN = 15;
export const NOW_MAX = 60;
export const SESSION_STEPS = [20, 30, 45, 60, 75, 90];
export const clampNow = (m: number) => Math.min(NOW_MAX, Math.max(NOW_MIN, Math.round(m / 5) * 5));
export const nearSession = (m: number) => SESSION_STEPS.reduce((a, b) => (Math.abs(b - m) < Math.abs(a - m) ? b : a));

const NUM: Record<string, number> = {
  bir: 1, bita: 1, iki: 2, ikita: 2, uch: 3, uchta: 3, tort: 4, torta: 4, besh: 5, beshta: 5, olti: 6, oltita: 6, eti: 7, etita: 7, sakiz: 8, tokiz: 9,
  on: 10, yigirma: 20, otiz: 30, kirk: 40, elik: 50, oltmish: 60, etmish: 70, sakson: 80, tokson: 90,
  odin: 1, dva: 2, tri: 3, chetire: 4, pyat: 5, shest: 6, desyat: 10, pyatnadsat: 15, dvadsat: 20, tridsat: 30, sorok: 40,
};
const WEEKDAYS: [RegExp, number][] = [
  [/^(yakshanba|voskresen)/, 6],
  [/^(dushanba|ponedelnik)/, 0],
  [/^(seshanba|vtornik)/, 1],
  [/^(chorshanba|sred[auy]$)/, 2],
  [/^(payshanba|paishanba|chetverg)/, 3],
  [/^(juma$|juma(da|dan|ga|si|lar)|pyatnis)/, 4],
  [/^(shanba|subot)/, 5],
];
/** qism nomlari (fold: q→k, w→v, x→h, qo'sh harflar bitta) */
const PARTS: [RegExp, WishPart][] = [
  [/^(kokra|krud|grud)/, 'chest'],
  [/^(orka|kanot|spin[aue])/, 'back'],
  [/^(elka|plech)/, 'shoulders'],
  [/^bi(s|k)eps/, 'biceps'],
  [/^tri(s|k)eps/, 'triceps'],
  [/^(kol$|kol(im|lar|ga|ni|imni|larim|larni|larga|larimni|imga|imiz)$|ruk[iua]$)/, 'arms'],
  [/^(dumba|yagodis|pop[aue]$)/, 'glutes'],
  [/^(oyo[kg]|son$|son(im|lar|ni|ga|imni|larim)$|boldir|nog[iau]$)/, 'lower'],
  [/^(pres$|pres(ga|ni|im|imni|larim)$|korin|kornim|jivot)/, 'core'],
  [/^(yukori|tepa|verh)/, 'upper'],
  [/^(pastki|past$|niz$)/, 'lower'],
];
/** og'riq bo'g'imlari: «belim og'riyapti», «tizzam shikastlangan» */
const JOINTS: [RegExp, Injury[]][] = [
  [/^(tiza|kolen)/, ['knee']],
  [/^(bel$|bel(im|i|da|dan|imda|imni|ni|ga)$|umurtka|poyasnis)/, ['lowerBack']],
  [/^(orka|spin[aue])/, ['lowerBack']],
  [/^(elka|plech)/, ['shoulder']],
  [/^(bilag|bilak|panja|kaft|zapyast)/, ['wrist']],
  [/^(tirsa|lok[ot])/, ['elbow']],
  [/^(boyin|boyn|she[yia])/, ['neck']],
  [/^(chanok|chanog|tos$|tosim|son|bedr|dumba)/, ['hip']],
  [/^(boldir)/, ['knee']],
  [/^(bi|tri)(s|k)eps/, ['elbow']],
  // «qo'lim», «oyog'im» — qaysi bo'g'im ekani aytilmagan: eng ko'p uchraydiganlari ehtiyot qilinadi, odam o'zi to'g'rilaydi
  [/^kol/, ['wrist', 'elbow']],
  [/^oyo[kg]/, ['knee']],
];
/** bu joylardagi og'riq bo'g'im emas: mashq o'rniga ogohlantirish */
const ALARM_AT = /^(kokra|yura[kg]|grud|serds|bosh(im|i)?$|korin|kornim|jivot)/;
const PAIN = /^(ogri[a-z]*|zirk[a-z]*|sanch[a-z]*|shikast[a-z]*|jarohat[a-z]*|travm[a-z]*|latedi|bolit|bolyat)$/;
const NO_PAIN = /^ogri(ma|k?siz)/;
const NEG = /^(yok|yuk|emas|net|bez|siz)$/;
/** jihozlar: nomi va bazadagi belgisi */
const GEAR: [RegExp, EquipmentId][] = [
  [/^gantel/, 'dumbbells'],
  [/^(turnik|turnig)/, 'pullupBar'],
  [/^brus/, 'dipBars'],
  [/^(gir[yia]|girya)/, 'kettlebell'],
  [/^(rezin|lent|espander|tasma)/, 'bands'],
  [/^(skakalk|argamch|arkon)/, 'jumpRope'],
  [/^(fitbol)/, 'fitball'],
];
const NO_GEAR = /^(jihozsiz|trenajyorsiz|trenajorsiz|trenajersiz|snaryadsiz|anjomsiz|inventarsiz)/;
const GEAR_WORD = /^(jihoz|trenaj|snaryad|anjom|inventar|asbob)/;
/** ma'nosiz (yordamchi) so'zlar: tushunilmagan deb hisoblanmaydi */
const STOP = new Set(
  (
    'bor bori men menga meni mening manga mani manda menda biz bizga va ham bilan uchun kerak edi ekan shu bu osha u bugun hozir xozir endi keyin birga bita faqat fakat iltimos ilova tuz tuzib tuzing tuzgin ber bering bergin berchi qil kil kilib kiling kilish kilay kilamiz kilaman kilmokchiman kilmokchi kilsam kilmoqchiman ishla ishlash ishlay ishlamokchiman ishlamokchi ishlayman ishlaymiz hohlayman istayman istar edim boladi bolsin bolsa bolur bolish bolib masalan ozgina biroz sal juda kop koprok kamrok kam mashk mashkga mashkka mashklar mashkni mashk mashgulot mashgulotga trenirovka trenirovkaga boraman borayapman boryapman ketyapman ketayapman ketaman kelaman keldim kun kuni kunlari kunda marta bir vakt vaktim vaktda vaktli chikib daqiqa dakika tana tanam tanani kism kismi kismini guruh mushak mushaklar mushagim mushaklarim har kanday narsa hech nima ehtiyot ehtiyotlab ehtiyotkor kilib asra asrab hafta oz ozi ozim ozimga mos moslab sport zorik yahshi yaxshi tez tezda tezrok bulsa deb degan plus yana boshka vazn vazni vaznlar bilan lekin ammo oson osonrok  kundan beri ovkatdan ovkatga mashki mashklari mashklarni ertalab kechkurun kechki ertaga bordim nimadir kunlar kunlarim kolgan eng kichik etibor ayolman erkakman kizman yigitman bolaman ayol erkak davom biror biron kanaka kanday nimani yeyish eyish eyman tayorla korsat ayt bogim bogimi bogimim bogimlar ustida ustidan asosan asosiy katta kata atrofida taxminan tahminan chamasi yakin gacha dan ga da ni mi mm a i v s na po dlya est u menya nado hochu seychas segodnya'
  ).split(' ').map((w) => foodKeyOf(w)),
);

interface Tok {
  k: string;
  raw: string;
  used?: boolean;
}

/** «1,5», «30», «o'ttiz besh» → son va nechta so'z olgani */
function readNum(t: Tok[], i: number): { n: number; len: number } | null {
  if (i >= t.length) return null;
  const d = /^\d+(?:[.,]\d+)?$/.exec(t[i].raw);
  if (d) return { n: Number(t[i].raw.replace(',', '.')), len: 1 };
  if (!Object.hasOwn(NUM, t[i].k)) return null;
  const a = NUM[t[i].k];
  const b = t[i + 1] && Object.hasOwn(NUM, t[i + 1].k) ? NUM[t[i + 1].k] : undefined;
  return a >= 10 && a % 10 === 0 && b !== undefined && b < 10 ? { n: a + b, len: 2 } : { n: a, len: 1 };
}

const isMin = (k: string) => /^(dakik|dak$|minut|min$|mint$)/.test(k);
const isHour = (k: string) => /^(soat|chas$|chasa$|chasik)/.test(k) && !/^soat(da|lar)$/.test(k);

function readMinutes(t: Tok[]): number | undefined {
  let sum: number | undefined;
  const take = (from: number, len: number, m: number) => {
    sum = (sum ?? 0) + m;
    for (let j = from; j < from + len; j++) t[j].used = true;
  };
  for (let i = 0; i < t.length; i++) {
    if (t[i].used) continue;
    if (/^(polchas|polchasa)/.test(t[i].k)) {
      take(i, 1, 30);
      continue;
    }
    if ((t[i].k === 'yarim' || t[i].k === 'chorak') && t[i + 1] && isHour(t[i + 1].k)) {
      take(i, 2, t[i].k === 'yarim' ? 30 : 15);
      continue;
    }
    const n = readNum(t, i);
    if (!n) continue;
    const at = i + n.len;
    // «bir yarim soat», «2 yarim soat»
    if (t[at]?.k === 'yarim' && t[at + 1] && isHour(t[at + 1].k)) {
      take(i, n.len + 2, n.n * 60 + 30);
      i = at + 1;
      continue;
    }
    if (t[at] && isMin(t[at].k)) {
      take(i, n.len + 1, n.n);
      i = at;
    } else if (t[at] && isHour(t[at].k) && n.n <= 4) {
      // «soat 7 da» — soat vaqti: bu yerda son soatdan OLDIN kelgan, demak davomiylik
      const half = t[at + 1]?.k === 'yarim' && !(t[at + 2] && isHour(t[at + 2].k));
      take(i, n.len + 1 + (half ? 1 : 0), n.n * 60 + (half ? 30 : 0));
      i = at + (half ? 1 : 0);
    }
  }
  // «soat 7 da boraman» — davomiylik emas: soat va undan keyingi son e'tiborga olinmaydi
  for (let i = 0; i < t.length; i++)
    if (!t[i].used && /^soat/.test(t[i].k)) {
      t[i].used = true;
      const n = readNum(t, i + 1);
      if (n) for (let j = i + 1; j <= i + n.len; j++) t[j].used = true;
    }
  return sum && sum > 0 ? sum : undefined;
}

export function parseWish(text: string): Wish {
  const t: Tok[] = text
    // «30daqiqa» → «30 daqiqa»; kasr vergul saqlanadi, qolgan tinish belgilari — bo'shliq
    .replace(/(\d)(?=[a-zа-яёўқғҳ])/gi, '$1 ')
    .replace(/(\d)[.,](?=\d)/g, '$1\u0001')
    .replace(/[,.;:!?«»"()\n/+–—-]+/g, ' ')
    .replace(/\u0001/g, ',')
    .split(/\s+/)
    .filter(Boolean)
    .map((raw) => ({ raw, k: foodKeyOf(raw) }))
    .filter((x) => x.k);
  const w: Wish = { ...EMPTY_WISH, parts: [], pain: [], unknown: [] };
  const mark = (i: number) => (t[i].used = true);
  const negAfter = (i: number, span = 2) => {
    for (let j = i + 1; j <= i + span && j < t.length; j++) if (NEG.test(t[j].k)) return j;
    return -1;
  };

  // 1) og'riq: bo'g'im nomi og'riq so'zidan oldin yoki keyin (4 so'z ichida). Birinchi bo'lib o'qiladi — «yelkam og'riyapti» yelka kuni emas
  t.forEach((x, i) => {
    if (!PAIN.test(x.k) && !NO_PAIN.test(x.k)) return;
    mark(i);
    const no = NO_PAIN.test(x.k) || NEG.test(t[i + 1]?.k ?? '');
    if (NEG.test(t[i + 1]?.k ?? '')) mark(i + 1);
    // orqaga: og'riq so'zigacha 3 ta boshqa so'z bo'lishi mumkin («belim juda qattiq og'riyapti»), topilgach — faqat «va» bilan bog'langanlari
    const spot = (j: number) => !t[j].used && (ALARM_AT.test(t[j].k) || JOINTS.some(([re]) => re.test(t[j].k)));
    const near: number[] = [];
    for (let j = i - 1, skip = 0; j >= 0 && !PAIN.test(t[j].k) && !NO_PAIN.test(t[j].k); j--) {
      if (spot(j)) near.unshift(j);
      else if (near.length ? !/^(va|ham|bilan|hamda|i)$/.test(t[j].k) : ++skip > 3) break;
    }
    const after = [i + 1, i + 2].filter((j) => j < t.length && spot(j));
    const hit = (js: number[]) => {
      for (const j of js) {
        mark(j);
        if (no) continue;
        if (ALARM_AT.test(t[j].k)) w.alarm = 'now';
        else for (const inj of JOINTS.find(([re]) => re.test(t[j].k))![1]) if (!w.pain.includes(inj)) w.pain.push(inj);
      }
      // «juda qattiq og'riyapti» — «qattiq» og'riqqa tegishli, og'ir mashqqa emas
      if (js.length) for (let j = Math.min(...js, i); j < i; j++) mark(j);
      return js.length > 0;
    };
    if (!hit(near)) hit(after);
  });
  // «belimni ehtiyot qilib» — og'riq so'zisiz ham cheklov
  t.forEach((x, i) => {
    if (!/^(ehtiyot|asra|avayla)/.test(x.k)) return;
    mark(i);
    for (let j = i - 1; j >= Math.max(0, i - 3); j--) {
      const g = t[j].used ? undefined : JOINTS.find(([re]) => re.test(t[j].k));
      if (!g) continue;
      mark(j);
      for (const inj of g[1]) if (!w.pain.includes(inj)) w.pain.push(inj);
    }
  });
  // boshqa xavf belgilari: nafas qisishi, bosh aylanishi, hushdan ketish
  t.forEach((x, i) => {
    const two = `${x.k} ${t[i + 1]?.k ?? ''}`;
    if (/^(nafas[a-z]* (kis|etm|siki))|^(bosh[a-z]* ayla)|^hush(im|dan|siz)|^(isitma|shamola|grip)|^kasal(man|ligim|bolib)?( |$)/.test(two)) {
      w.alarm = 'now';
      mark(i);
      if (t[i + 1]) mark(i + 1);
    }
  });

  t.forEach((x, i) => {
    if (x.used) return;
    if (/^(homila|beremen)/.test(x.k)) w.alarm ??= 'mother';
    else if (/^(infarkt|insult|operas|jarohla)/.test(x.k)) w.alarm ??= 'doctor';
    else if (/^(diabet|gipert|astma|epilep|aritm|bosim(im|i)?$)/.test(x.k)) w.care = true;
    else return;
    mark(i);
  });
  // «kecha oyoq qildim» — o'tgan ish, istak emas
  t.forEach((x, i) => {
    if (!/^(kecha$|kechagi|otgan)/.test(x.k)) return;
    for (let j = i; j < t.length && !/^(bugun|hozir|endi|ertaga)/.test(t[j].k); j++) {
      mark(j);
      if (/(dim|dik|ganman)$/.test(t[j].k)) break;
    }
  });

  // 2) vaqt
  w.minutes = readMinutes(t);
  if (w.minutes === undefined) {
    const i = t.findIndex((x, j) => /^vakt/.test(x.k) && /^(kam|oz|yok)$/.test(t[j + 1]?.k ?? ''));
    if (i >= 0) {
      w.minutes = 20;
      mark(i);
      mark(i + 1);
    }
  }

  // 3) hafta kunlari va kunlar soni
  const wd = new Set<number>();
  t.forEach((x, i) => {
    const hit = x.used ? undefined : WEEKDAYS.find(([re]) => re.test(x.k));
    if (!hit) return;
    wd.add(hit[1]);
    mark(i);
  });
  let every = false;
  t.forEach((x, i) => {
    if (x.used) return;
    if (/^(kunora)$/.test(x.k) || (x.k === 'kun' && t[i + 1]?.k === 'ora')) {
      w.days = 3;
      every = true;
      mark(i);
      if (x.k === 'kun') mark(i + 1);
      return;
    }
    if (x.k === 'har' && /^(kun|kuni)$/.test(t[i + 1]?.k ?? '')) {
      w.days = 6;
      every = true;
      mark(i);
      mark(i + 1);
      return;
    }
    if (/^(hafta|nedel)/.test(x.k) || /^kunlik$/.test(x.k)) {
      mark(i);
      every = true;
    }
    const n = readNum(t, i);
    if (!n) return;
    const u = t[i + n.len];
    // «ikki kundan beri mashq qilmadim» — reja emas
    if (t[i + n.len + 1]?.k === 'beri') return;
    if (!u || u.used || n.n < 1 || n.n > 7 || !Number.isInteger(n.n)) return;
    const weekNear = t.some((y, j) => Math.abs(j - i) <= 3 && /^(hafta|nedel)/.test(y.k));
    if (/^(kun|kunlik|kundan|dnya|dney)$/.test(u.k) || (/^(marta|mahal|raz|raza)$/.test(u.k) && weekNear)) {
      w.days = Math.min(6, Math.max(2, n.n));
      every = true;
      for (let j = i; j <= i + n.len; j++) mark(j);
    }
  });
  if (wd.size) {
    w.weekdays = [...wd].sort((a, b) => a - b).slice(0, 6);
    if (wd.size >= 2) {
      w.days = Math.min(6, wd.size);
      every = true;
    }
  }
  t.forEach((x, i) => {
    // «ovqatdan keyin 20 daqiqa» — ovqat rejasi emas
    if (x.used || /^ovkat(dan|ga)/.test(x.k) || !/^(doim|hamisha|har doim|reja|dastur|program|postoyan|kuniga|ovkat|ratsion|dieta|kaloriya)/.test(x.k)) return;
    every = true;
    mark(i);
  });
  // bitta hafta kuni: «juma kuni 30 daqiqa» — doimiy rejami yoki yo'q, noaniq; «har juma» — doimiy
  if (wd.size === 1 && t.some((x, i) => x.k === 'har' && t[i + 1]?.used)) every = true;
  if (wd.size === 1 && (w.days ?? 0) < 2) w.weekdays = undefined;

  // 4) joy va jihoz
  const gear: EquipmentId[] = [];
  t.forEach((x, i) => {
    if (x.used) return;
    if (NO_GEAR.test(x.k)) {
      w.gear = [];
      mark(i);
      return;
    }
    if (GEAR_WORD.test(x.k)) {
      const neg = negAfter(i);
      mark(i);
      if (neg >= 0) {
        w.gear = [];
        mark(neg);
      }
      return;
    }
    const g = GEAR.find(([re]) => re.test(x.k));
    if (g) {
      const neg = negAfter(i, 1);
      mark(i);
      if (neg >= 0) {
        mark(neg);
        w.gear ??= [];
      } else gear.push(g[1]);
      return;
    }
    if (/^(zal$|zal(da|ga|daman|im|imda|dagi|dan|man)$|sportzal|fitnes|gym|trenajorka)/.test(x.k)) {
      const neg = negAfter(i, 1);
      w.place = neg >= 0 ? 'home' : 'gym';
      mark(i);
      if (neg >= 0) mark(neg);
    } else if (/^(uy$|uy(da|daman|ga|dagi|dan|im|imda|damiz)$|dom[a]?$|hovli|kocha|park|safar|otel|mehmonhona|ofis|ishh?ona)/.test(x.k)) {
      w.place = 'home';
      mark(i);
      if (!/^(uy|dom)/.test(x.k)) w.gear ??= [];
    }
  });
  if (gear.length) w.gear = [...new Set(gear)];
  if (w.gear && !w.place) w.place = 'home';

  // 5) yuklama va maqsad
  t.forEach((x, i) => {
    if (x.used) return;
    const nx = t[i + 1]?.k ?? '';
    if (x.k === 'kata' && /^(vazn|ogir|yuk|ves|tosh|kg|kilo|vazir)/.test(nx)) {
      w.load = 'heavy';
      mark(i);
      mark(i + 1);
    } else if (/^ogir(ok|rok|lash|i|lik[a-z]*)?$/.test(x.k) || /^(tyaj|silov|katik)/.test(x.k)) {
      const neg = negAfter(i, 2);
      w.load = neg >= 0 ? 'light' : 'heavy';
      mark(i);
      if (neg >= 0) mark(neg);
    } else if (/^kuch(im|imiz)?$/.test(x.k) && /^(yok|kam|kolm)/.test(nx)) {
      w.load = 'light';
      mark(i);
      mark(i + 1);
    } else if (/^kuch/.test(x.k)) {
      if (/^(kuch|kuchga|kuchni|kuchli|kuchim|kuchimni)$/.test(x.k)) w.load ??= 'heavy';
      mark(i);
    } else if (/^(engil|charcha|holsiz|uhlam|uykusiz|lohas|zorikma|legk|ustal)/.test(x.k)) {
      w.load = 'light';
      mark(i);
    } else if (/^(oz(ish|ay|ib|sam|dir|moq|mok)|pohud|semizl)/.test(x.k) || (/^(yog|vazn|ves|korn|korin)/.test(x.k) && /^(yokot|tashla|tushir|ket|kamayt|erit|sbros)/.test(nx))) {
      w.goal = 'fatLoss';
      mark(i);
      // «qorin yog'i» — ozish, press kuni emas
      if (/^(korin|korn)/.test(t[i - 1]?.k ?? '')) mark(i - 1);
      if (/^(yokot|tashla|tushir|ket|kamayt|erit|sbros)/.test(nx)) mark(i + 1);
    } else if (/^(masa|semir|nabor|katalash)/.test(x.k) || (/^(mushak|vazn)/.test(x.k) && /^(ostir|osish|yig|olish|olmok|kosh|nabr)/.test(nx))) {
      w.goal = 'muscle';
      mark(i);
      if (/^(ostir|osish|yig|olish|olmok|kosh|nabr)/.test(nx)) mark(i + 1);
    } else if (/^(relef|shakl|figur|kadd)/.test(x.k)) {
      w.goal = 'recomp';
      mark(i);
    } else if (/^(soglik|soglig|salomat|soglom)/.test(x.k)) {
      w.goal = 'health';
      mark(i);
    }
  });

  // 6) qismlar («son orqasi» — oyoq, «yotib jim» — ko'krak)
  const parts: WishPart[] = [];
  const addPart = (p: WishPart) => void (parts.includes(p) || parts.push(p));
  t.forEach((x, i) => {
    if (x.used) return;
    const nx = t[i + 1];
    if (x.k === 'son' && nx && /^orka/.test(nx.k)) {
      addPart('lower');
      mark(i);
      mark(i + 1);
      return;
    }
    if ((x.k === 'butun' || x.k === 'tolik' || x.k === 'hama') && /^(tana|kism|mushak|badan)/.test(nx?.k ?? '')) {
      addPart('full');
      mark(i);
      mark(i + 1);
      return;
    }
    if (x.k === 'jim' && (t[i - 1]?.k === 'yotib' || /^kil/.test(nx?.k ?? ''))) {
      addPart('chest');
      mark(i);
      if (t[i - 1]?.k === 'yotib') mark(i - 1);
      return;
    }
    const neg = NEG.test(nx?.k ?? '') || /^(kerakmas|ishlama)/.test(nx?.k ?? '');
    const hit = PARTS.find(([re]) => re.test(x.k));
    if (!hit) return;
    mark(i);
    if (neg) mark(i + 1);
    else addPart(hit[1]);
  });
  // «qo'l, bitseps» — umumiysi aniqrog'iga qo'shilmaydi; «butun tana» — hammasi
  w.parts = parts.includes('full')
    ? ['full']
    : parts.filter((p) => !(p === 'arms' && (parts.includes('biceps') || parts.includes('triceps'))) && !(p === 'upper' && parts.some((q) => q === 'chest' || q === 'back' || q === 'shoulders')));

  // 7) hozirmi yoki doim: «bugun», «hozir» aytilsa va haftalik jadval bo'lmasa — hozir
  const today = t.some((x) => /^(bugun|hozir|segodnya|seychas)/.test(x.k));
  w.forever = every && !(today && w.days === undefined);
  if (!w.forever && !today && w.goal !== undefined && w.minutes === undefined && !w.parts.length) w.forever = true;

  w.unknown = t.filter((x) => !x.used && !STOP.has(x.k) && !/^\d/.test(x.raw) && !Object.hasOwn(NUM, x.k) && x.k.length > 2 && !/^(har|reja|kil|ishla|tuz|bolish|ista)/.test(x.k)).map((x) => x.raw);
  return w;
}

/** qism → profildagi ustuvor mushaklar (doimiy reja, ko'pi bilan uchta) */
export const PART_MUSCLES: Record<WishPart, MuscleGroup[]> = {
  full: [],
  upper: ['chest', 'back', 'shoulders'],
  lower: ['quads', 'hamstrings', 'glutes'],
  glutes: ['glutes'],
  arms: ['biceps', 'triceps'],
  core: ['core'],
  chest: ['chest'],
  back: ['back'],
  shoulders: ['shoulders'],
  biceps: ['biceps'],
  triceps: ['triceps'],
};
