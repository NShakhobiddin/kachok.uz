// Mashq qidiruvi: nomi, inglizcha va so‘zlashuv nomlari, mushak nomi («dumba», «biceps»), ruscha so‘zlar («приседания», «grud»).
// Kirill yozuvi lotinga o‘giriladi, apostrof va defis farqi hisobga olinmaydi. Tartib: aniq nom → shu mushakning asosiy
// mashqlari → shu mushak ham ishlaydiganlar → nomida bor mashqlar → boshqa nomlari bo‘yicha; teng bo‘lsa — bahosi yuqorisi.
import { GROUPS, MUSCLES, shownMuscles } from '../data/catalog';
import { normalize } from '../data/foods';
import type { Exercise, MuscleId } from '../types';

const CYR: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', ғ: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', қ: 'q', л: 'l', м: 'm', н: 'n', о: 'o', ў: 'o', п: 'p',
  р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ҳ: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya',
};

/**
 * Solishtirish uchun yagona ko‘rinish: kichik harf, lotin, apostrof va tinish belgilarisiz. Turlicha yoziladigan tovushlar
 * birlashadi: x/h, ye/e («yelka» — «елка»), ts/s/c («bitseps» — «biceps» — «бицепс»), zh/j, qo‘sh undoshlar («press» — «pres»).
 */
export function fold(s: string): string {
  return normalize(s)
    .replace(/[а-яёўқғҳ]/g, (c) => CYR[c] ?? '')
    .replace(/x/g, 'h')
    .replace(/zh/g, 'j')
    .replace(/ts|c(?=[eiy])/g, 's')
    .replace(/ye/g, 'e')
    .replace(/([a-z])\1/g, '$1')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Mushakning boshqa nomlari: o‘zbekcha so‘zlashuv, ruscha (lotinda), inglizcha */
const MUSCLE_AKA: Record<MuscleId, string[]> = {
  chest: ['kukrak', 'grud', 'grudnie', 'grudnaya', 'chest', 'pecs', 'pektoral'],
  frontDelts: ['yelka', 'delta', 'delti', 'plechi', 'plecho', 'shoulders', 'perednyaya delta', 'front delts'],
  sideDelts: ['yelka', 'delta', 'delti', 'plechi', 'plecho', 'shoulders', 'yon delta', 'srednyaya delta', 'side delts'],
  rearDelts: ['yelka', 'delta', 'delti', 'plechi', 'plecho', 'shoulders', 'zadnyaya delta', 'rear delts'],
  biceps: ['bitsuha', 'qol', 'qollar', 'ruki', 'arms'],
  triceps: ['tritseps', 'qol', 'qollar', 'ruki', 'arms'],
  forearms: ['predpleche', 'predplechya', 'forearms', 'qol', 'qollar'],
  traps: ['traps', 'trapezius'],
  lats: ['qanot', 'qanotlar', 'spina', 'shirochayshie', 'krilya', 'lats', 'back'],
  upperBack: ['spina', 'romb', 'upper back', 'back'],
  lowerBack: ['poyasnitsa', 'lower back'],
  abs: ['press', 'qorin', 'abs', 'jivot', 'kubiklar'],
  obliques: ['press', 'qorin', 'kosie', 'obliques', 'yon press'],
  glutes: ['yagoditsi', 'yagoditsa', 'popa', 'glutes', 'booty'],
  quads: ['kvadri', 'oyoq', 'oyoqlar', 'nogi', 'son', 'bedra', 'bedro', 'quads', 'legs'],
  hamstrings: ['oyoq', 'oyoqlar', 'nogi', 'son', 'bedra', 'bedro', 'bitseps bedra', 'hamstrings', 'legs'],
  adductors: ['oyoq', 'oyoqlar', 'nogi', 'son', 'ichki son', 'privodyashie', 'adductors', 'legs'],
  calves: ['ikri', 'ikra', 'golen', 'calves', 'oyoq', 'oyoqlar', 'nogi', 'legs'],
};

/** Harakatning ruscha va so‘zlashuv nomlari: inglizcha nomida shu so‘z bo‘lsa — qo‘shiladi */
const MOVES: [RegExp, string][] = [
  [/\bsquat/, 'prisedaniya prised prisedanie skvot'],
  [/deadlift/, 'stanovaya tyaga stanovoy'],
  [/romanian|stiff.?leg/, 'ruminskaya tyaga rumin mertvaya'],
  [/bench press|chest press|floor press/, 'jim lyoja leja yotib jim'],
  [/overhead press|shoulder press|military|\bohp\b|push press/, 'armeyskiy jim stoya nad golovoy'],
  [/leg press/, 'jim nogami platforma'],
  [/pull.?up|chin.?up/, 'podtyagivaniya podtyagivanie turnik'],
  [/push.?up/, 'otjimaniya otjimanie anjumaniya'],
  [/\bdips?\b/, 'brusya otjimaniya na brusyah'],
  [/lunge|split squat/, 'vipadi vipad'],
  [/step.?up/, 'zashagivaniya'],
  [/plank/, 'planka'],
  [/crunch|sit.?up|twist/, 'skruchivaniya skruchivanie'],
  [/leg raise|knee raise/, 'podyom nog podem nog'],
  [/lateral raise|front raise/, 'mahi mah razvodka'],
  [/\bfl(y|ies|ye)\b|flyes?/, 'razvodka svedenie babochka'],
  [/\brow\b|pulldown|pull.?down|face pull/, 'tyaga'],
  [/pulldown/, 'verhniy blok tyaga verhnego bloka'],
  [/leg curl/, 'sgibanie nog'],
  [/leg extension/, 'razgibanie nog'],
  [/extension|pushdown|push.?down|skull/, 'razgibanie frantsuzskiy'],
  [/bicep|\bcurl/, 'sgibanie podyom na bitseps'],
  [/hammer/, 'molot molotok'],
  [/hip thrust|glute bridge/, 'yagodichniy mostik mostik'],
  [/shrug/, 'shragi'],
  [/calf|calves/, 'podyom na noski'],
  [/hyperextension|back extension/, 'giperekstenziya'],
  [/good morning/, 'gud morning naklon'],
  [/\bswing/, 'mahi girey mah'],
  [/running|treadmill/, 'beg dorojka'],
  [/jump rope|skipping/, 'skakalka'],
  [/rowing/, 'greblya'],
  [/bike|cycl/, 'velosiped velotrenajer'],
  [/barbell/, 'shtanga'],
  [/dumbbell/, 'gantel ganteli'],
  [/kettlebell/, 'girya giri'],
  [/cable/, 'blok krossover'],
  [/machine/, 'trenajer trenajyor'],
  [/band/, 'rezina'],
];

/** so‘rovdagi ma’nosiz so‘zlar: «dumba uchun mashqlar» → «dumba» */
const STOP = new Set(['uchun', 'mashq', 'mashqi', 'mashqlar', 'mashqlari', 'bilan', 'va', 'dlya', 'na', 'uprajneniya', 'uprajnenie', 'for', 'the', 'exercise', 'exercises']);

interface Doc {
  name: string;
  other: string;
  /** birinchi (asosiy) mushagining nomlari — har biri alohida ibora */
  main: string[];
  /** qolgan ishlaydigan mushaklari */
  more: string[];
  all: string[];
}
type Aka = Record<string, string[]> | null | undefined;

const muscleNames = new Map<MuscleId, string[]>();
function namesOf(m: MuscleId): string[] {
  let x = muscleNames.get(m);
  // «Son oldi (kvadritseps)» → «son oldi», «kvadritseps»
  if (!x) muscleNames.set(m, (x = [...new Set([...MUSCLES[m].name.split(/[()]/), GROUPS[MUSCLES[m].group].name, ...MUSCLE_AKA[m]].map(fold).filter(Boolean))]));
  return x;
}

let cacheAka: Aka;
let cache = new Map<string, Doc>();
function docOf(e: Exercise, aka: Aka): Doc {
  // katalog mashqlarining qo‘shimcha nomlari keyinroq yuklanadi — shunda indeks yangilanadi
  if (aka !== cacheAka) {
    cacheAka = aka;
    cache = new Map();
  }
  let d = cache.get(e.id);
  if (!d) {
    const en = e.en.toLowerCase();
    const name = fold(e.name);
    const other = fold([e.en, ...(e.aka ?? aka?.[e.id] ?? []), ...MOVES.filter(([re]) => re.test(en)).map(([, w]) => w)].join(' '));
    const [first, ...rest] = shownMuscles(e);
    const main = first ? namesOf(first) : [];
    const more = rest.flatMap(namesOf);
    d = { name, other, main, more, all: [...new Set([name, other, ...main, ...more].join(' ').split(' ').filter(Boolean))] };
    cache.set(e.id, d);
  }
  return d;
}

const starts = (text: string, q: string) => ` ${text}`.includes(` ${q}`);
/** ruscha va o‘zbekcha qo‘shimchalar: «gantelyami» — «gantel», «prisedaniy» — «prisedaniya» */
const similar = (w: string, t: string) => {
  if (w.length >= 5 && t.startsWith(w)) return true;
  let n = 0;
  while (n < w.length && w[n] === t[n]) n++;
  return n >= 6 && w.length - n <= 3 && t.length - n <= 3;
};

/** mushak nomi to‘liq yozilgan yoki yozilyapti («bits…»); bir so‘zli so‘rov iboraning boshiga tushmaydi («biceps» — «biceps bedra» emas) */
const isMuscle = (names: string[], q: string) => names.some((m) => m === q || (q.length >= 4 && m.startsWith(q) && (q.includes(' ') || !m.includes(' '))));

/** 0 — eng aniq; null — mos kelmadi */
function rank(d: Doc, q: string, tokens: string[], loose: boolean): number | null {
  if (d.name === q) return 0;
  // «ko‘krak»: avval ko‘krak mashqlari, «Ko‘krakka tortish» (orqa mashqi) esa — keyin
  if (isMuscle(d.main, q)) return d.name.startsWith(q) ? 1 : 2;
  if (isMuscle(d.more, q)) return 3;
  if (d.name.startsWith(q)) return 4;
  if (starts(d.name, q)) return 5;
  if (d.name.includes(q)) return 6;
  if (starts(d.other, q)) return 7;
  // «dumba gantel»: har bir so‘z mos kelsa — yetarli, asosiy mushagi aytilgani oldinda
  if (tokens.every((t) => d.all.some((w) => w.startsWith(t)))) return tokens.some((t) => isMuscle(d.main, t)) ? 8 : 9;
  // so‘z o‘rtasida: faqat uzunroq so‘rov («bel» — «dumbbell» emas)
  if (q.length >= 4 && d.other.includes(q)) return 10;
  if (loose && tokens.every((t) => d.all.some((w) => w.startsWith(t) || similar(w, t)))) return 11;
  return null;
}

/** So‘rov bo‘yicha mashqlar, eng mosi birinchi. Bo‘sh so‘rov — ro‘yxat o‘zgarmaydi. */
export function searchExercises<T extends Exercise>(list: T[], query: string, aka?: Aka): T[] {
  const full = fold(query);
  if (!full) return query.trim() ? [] : list;
  const words = full.split(' ');
  const kept = words.filter((w) => !STOP.has(w));
  const tokens = kept.length ? kept : words;
  const q = tokens.join(' ');
  const run = (loose: boolean) =>
    list.flatMap((e) => {
      const d = docOf(e, aka);
      const r = d.name === full ? 0 : rank(d, q, tokens, loose);
      return r === null ? [] : [{ e, r }];
    });
  let found = run(false);
  // aniq topilmasa — qo‘shimchasi farq qiladigan so‘zlar ham («приседаний», «гантелями»)
  if (!found.length) found = run(true);
  return found.sort((a, b) => a.r - b.r || b.e.score - a.e.score).map((x) => x.e);
}
