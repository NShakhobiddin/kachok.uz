// «2 ta somsa, yarim non, ko'k choy» — oddiy gapdan ovqatlar ro'yxati. Internetsiz: faqat lug'at va baza bilan.
// Tartib: aniq nom → bir nechta aniq nom ketma-ket («somsa choy») → nomning bir qismi → bitta-ikkita harf xatosi →
// asosiy so'zi tanish («baliqli sho'rva» — sho'rva). Topilmasa — nomi qoladi, odam rasmga qarab yoki qo'li bilan o'lchaydi.
import { portion, type FoodItem } from '../data/foods';
import { fold } from '../lib/fold';

/** solishtirish kaliti: q/k va w/v ham birlashadi («qatiq» — «katik») */
export const foodKeyOf = (s: string) => fold(s).replace(/q/g, 'k').replace(/w/g, 'v');

export interface FoodIndex {
  exact: Map<string, FoodItem>;
  /** main — bazadagi o'z nomi (boshqa nomi emas) */
  names: { key: string; words: string[]; food: FoodItem; main: boolean }[];
}

/** names — [nom, ovqat]; birinchi kelgani ustun */
export function buildFoodIndex(names: [string, FoodItem][]): FoodIndex {
  const exact = new Map<string, FoodItem>();
  const list: FoodIndex['names'] = [];
  for (const [name, food] of names) {
    const key = foodKeyOf(name);
    if (!key || exact.has(key)) continue;
    exact.set(key, food);
    list.push({ key, words: key.split(' '), food, main: foodKeyOf(food.name).startsWith(key) });
  }
  return { exact, names: list };
}

export interface MealItem {
  /** ko'rsatiladigan nom */
  name: string;
  /** topilmagan bo'lsa — yo'q */
  food?: FoodItem;
  unit: { name: string; g: number };
  qty: number;
  /** nomi to'liq emas, faqat asosiy so'zi tanildi («Baliqli sho'rva») */
  near?: boolean;
  /** topilmagan ovqat uchun yozilgan miqdor («2 kosa bibimbap») — o'lchovi ma'lum bo'lganda ishlatiladi */
  said?: Amount;
}

export const itemGrams = (i: MealItem) => i.qty * i.unit.g;
export const itemMacro = (i: MealItem) => (i.food ? portion(i.food, itemGrams(i)) : { kcal: 0, p: 0, f: 0, c: 0 });

const NUM: Record<string, number> = {
  bir: 1, bita: 1, iki: 2, ikita: 2, uch: 3, uchta: 3, torta: 4, besh: 5, beshta: 5, olti: 6, oltita: 6, eti: 7, etita: 7, sakiz: 8, sakizta: 8, tokiz: 9, tokizta: 9, on: 10, onta: 10,
  yarim: 0.5, yarimta: 0.5, yarmi: 0.5,
};
/** o'lchov so'zlari → bazadagi o'lchov nomi va (bazada bunday o'lchovi bo'lmasa) grammi */
const UNIT: Record<string, [string, number?]> = {
  ta: ['dona'], dona: ['dona'], donasi: ['dona'], sht: ['dona'], shtuk: ['dona'],
  kosa: ['kosa', 400], kosacha: ['kosa', 250], likopcha: ['likopcha', 350], likop: ['likopcha', 350], tarelka: ['likopcha', 350], lagan: ['likopcha', 500], porsiya: ['porsiya'], porsa: ['porsiya'],
  stakan: ['stakan', 250], bokal: ['stakan', 250], bakal: ['stakan', 250], piyola: ['piyola', 200], chashka: ['chashka', 250], krujka: ['chashka', 300], finjon: ['chashka', 150],
  bolak: ['bo‘lak'], tilim: ['bo‘lak'], burda: ['bo‘lak'], kusok: ['bo‘lak'], parcha: ['bo‘lak'], six: ['six', 80], sih: ['six', 80], shish: ['six', 80], shampur: ['six', 80], chorak: ['chorak'],
  banka: ['banka'], shisha: ['shisha', 500], butilka: ['shisha', 500], paket: ['paket'], pachka: ['paket'], shingil: ['shingil', 150], hovuch: ['hovuch'], sikim: ['hovuch'], kaft: ['kaft', 100], musht: ['musht', 150],
};
const GRAM: Record<string, [string, number]> = { g: ['g', 1], gr: ['g', 1], gram: ['g', 1], gramm: ['g', 1], kg: ['g', 1000], kilo: ['g', 1000], ml: ['ml', 1], l: ['ml', 1000], litr: ['ml', 1000] };
const STOP = new Set('ovkat taom edim edik ichdim ichdik eganman men biz bugun kecha ertalab kechkurun kechasi tushda tushlikda tushlikka tushlik nonushtada nonushtaga nonushta kechki tamadi keyin yana ham biroz ozgina va bilan ovkatga ovkatda uchun faqat fakat jami taxminan tahminan'.split(' '));
/** taomning asosiy so'zi: oldidagi so'z — masallig'i («baliq sho'rva»), alohida ovqat emas. Pyure va ichimlikda — faqat sabzavot va meva */
const HEADS = new Set('shorva sup salat osh palov kabob shashlik kotlet lagmon manti somsa omlet pirog pitsa burger sous kovurma dimlama chuchvara dolma'.split(' '));
const SOFT_HEADS = new Set('pyure kasha botka sharbat sok kompot kokteyl tort'.split(' '));
/** nomni o'zgartirmaydigan so'zlar: topilmasa — bularsiz qaraladi («uyda tayyorlangan mastava») */
const EXTRA = new Set('uyda uy tayorlangan pishirilgan pishgan kaynatilgan kovurilgan dimlangan isik sovuk yangi grilda duhovkada pechda bugda yogsiz yogli goshtli mazali tuzli shirin achik domashniy'.split(' '));
const INGREDIENT = new Set(['meat', 'dairy', 'veg', 'fruit', 'nut']);
const isHead = (word: string, before: FoodItem) => (HEADS.has(word) && INGREDIENT.has(before.cat)) || (SOFT_HEADS.has(word) && (before.cat === 'veg' || before.cat === 'fruit'));

/** bir-ikki harf xatosi (o'rin almashishi ham bitta xato) */
function dist(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let p2: number[] = [];
  let p1 = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    let low = i;
    for (let j = 1; j <= b.length; j++) {
      const eq = a[i - 1] === b[j - 1];
      let v = Math.min(p1[j] + 1, row[j - 1] + 1, p1[j - 1] + (eq ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, p2[j - 2] + 1);
      row.push(v);
      low = Math.min(low, v);
    }
    if (low > max) return max + 1;
    p2 = p1;
    p1 = row;
  }
  return p1[b.length];
}

/** kelishik va ko'plik qo'shimchalarisiz: «somsani» → «somsa», «mantilar» → «manti» */
const stems = (key: string) => {
  const out: string[] = [];
  let k = key;
  for (let i = 0; i < 2; i++) {
    const m = /^(.{3,}?)(larini|lardan|larni|lar|ni|dan|ga|cha)$/.exec(k);
    if (!m) break;
    k = m[1];
    out.push(k);
  }
  return out;
};

const exactOf = (ix: FoodIndex, key: string): FoodItem | undefined => ix.exact.get(key) ?? stems(key).map((s) => ix.exact.get(s)).find(Boolean);

/** ko'p yeyiladiganlar takliflarda oldinroq turadi */
const COMMON = new Set('osh somsa non tea lagmon manti shorva shashlik mastava chicken-breast egg rice potato salad shawarma burger pizza milk qatiq banana apple cola tomato cucumber beef buckwheat pasta coffee-milk lx-kok-choy lx-qora-qahva lx-kotlet lx-suli-botqasi lx-qovurilgan-tuhum lx-pelmen lx-borsh lx-olivye'.split(' '));

/** Qidiruv: aniq nom → o'z nomi shunday boshlanadigan → boshqa nomi yoki o'rtasidagi so'zi; ko'p yeyiladigani oldin; oxirida — harf xatosi */
export function findFoods(ix: FoodIndex, text: string, n = 40): FoodItem[] {
  const key = foodKeyOf(text);
  if (!key) return [];
  const q = key.split(' ');
  const best = new Map<FoodItem, number>();
  for (const { key: k, words, food, main } of ix.names) {
    if (!q.every((w) => words.some((x) => x.startsWith(w)))) continue;
    const score = k === key ? -50 : (words[0].startsWith(q[0]) ? 0 : 20) + (main ? 0 : 8) + (COMMON.has(food.id) ? 0 : 6) + (k.length - key.length) * 0.3;
    if (score < (best.get(food) ?? Infinity)) best.set(food, score);
  }
  const out = [...best].sort((a, b) => a[1] - b[1]).map(([f]) => f);
  if (!out.length) {
    const typo = fuzzy(ix, key);
    if (typo) out.push(typo);
  }
  return out.slice(0, n);
}

/** nomining oxiri yozilmagan («shashl», «tovuq qanot»): oxirgisidan boshqa so'zlari to'liq va kamida yarmi yozilgan bo'lsa */
const near = (ix: FoodIndex, key: string): FoodItem | undefined => {
  if (key.length < 4) return undefined;
  let best: FoodIndex['names'][number] | undefined;
  for (const x of ix.names) if (x.key.startsWith(key) && x.key.length <= key.length * 2 && (!best || x.key.length < best.key.length)) best = x;
  return best?.food;
};

function fuzzy(ix: FoodIndex, key: string): FoodItem | undefined {
  const max = key.length >= 8 ? 2 : key.length >= 4 ? 1 : 0;
  if (!max) return undefined;
  let best: { d: number; food: FoodItem } | undefined;
  for (const x of ix.names) {
    if (x.key[0] !== key[0]) continue;
    const d = dist(key, x.key, max);
    if (d <= max && (!best || d < best.d)) best = { d, food: x.food };
  }
  return best?.food;
}

/** «somsa choy» → [somsa, choy]: hamma so'z aniq nomlarga bo'linsa */
function chain(ix: FoodIndex, words: string[]): { from: number; to: number; food: FoodItem }[] | null {
  const out: { from: number; to: number; food: FoodItem }[] = [];
  for (let i = 0; i < words.length; ) {
    let hit = 0;
    for (let n = Math.min(4, words.length - i); n > 0 && !hit; n--) {
      const food = exactOf(ix, words.slice(i, i + n).join(' '));
      if (food) {
        out.push({ from: i, to: i + n, food });
        hit = n;
      }
    }
    if (!hit) return null;
    i += hit;
  }
  return out;
}

/** sonli o'lchov: «5 dona» 250 g → bittasi 50 g, soni 5 */
const single = (u: { name: string; g: number }) => {
  const m = /^(\d+(?:[.,]\d+)?)\s+(\D.*)$/.exec(u.name);
  if (!m) return { unit: u, qty: 1 };
  const n = Number(m[1].replace(',', '.'));
  // «0,5 L» — idishning o'zi, bo'linmaydi
  if (n < 1 || m[2] === 'ml') return { unit: { name: u.name, g: u.g }, qty: 1 };
  return { unit: { name: m[2], g: u.g / n }, qty: n };
};

/** taomning o'lchovlari: «5 dona» — «dona»ning o'zi, oxirida — gramm (ichimlikda ml) */
export function foodUnits(f: FoodItem): { name: string; g: number }[] {
  const seen = new Set<string>();
  const own = (f.units ?? []).map((u) => single(u).unit).filter((u) => !seen.has(u.name) && !!seen.add(u.name));
  return f.noGram ? own : [...own, { name: f.cat === 'drink' ? 'ml' : 'g', g: 1 }];
}

/** Odatiy porsiya: birinchi o'lchov; mayda donalilarda (manti) — bazadagi «5 dona» */
export function defaultPortion(f: FoodItem): { unit: { name: string; g: number }; qty: number } {
  const us = f.units ?? [];
  if (!us.length) return { unit: { name: f.cat === 'drink' ? 'ml' : 'g', g: 1 }, qty: 100 };
  if (us[0].name === 'dona' && (us[0].g * f.kcal) / 100 < 130) {
    const many = us.find((u) => /^\d+ dona$/.test(u.name));
    if (many) return single(many);
  }
  return single(us[0]);
}

export interface Amount {
  qty: number | null;
  unit: string | null;
  gram: [string, number] | null;
  /** o'lchovning zaxira grammi */
  g?: number;
  size: number;
  /** o'nli kasr bilan yozilgan: ichimlikda bu — litr («kola 0,5») */
  dec?: boolean;
}

/** yozilgan miqdor → ovqatning o'z o'lchovida */
function amount(f: FoodItem, a: Amount): { unit: { name: string; g: number }; qty: number } {
  const def = defaultPortion(f);
  const us = f.units ?? [];
  if (a.gram && !f.noGram) return { unit: { name: a.gram[0], g: 1 }, qty: Math.round((a.qty ?? 1) * a.gram[1]) };
  if (f.cat === 'drink' && a.dec && !a.unit && a.qty !== null && a.qty <= 2) return { unit: { name: 'ml', g: 1 }, qty: Math.round(a.qty * 1000) };
  let unit = def.unit;
  let qty = a.qty;
  if (a.unit === 'porsiya' && !us.some((u) => u.name === 'porsiya')) return { unit, qty: def.qty * (qty ?? 1) * a.size };
  if (a.unit) {
    const name = a.unit;
    const big = a.size > 1 ? us.find((u) => u.name === `katta ${name}`) : undefined;
    if (big) return { unit: big, qty: qty ?? 1 };
    const own = us.map(single).find((u) => u.unit.name === name || (name === 'dona' && u.unit.name.endsWith(' dona')));
    if (own) unit = own.unit;
    else if (name === 'chorak') {
      const whole = us.find((u) => u.name === 'dona') ?? def.unit;
      return { unit: whole, qty: (qty ?? 1) * 0.25 * a.size };
    } else if (a.g && !f.noGram) unit = { name, g: a.g };
  } else if (qty !== null) unit = us.find((u) => u.name === 'dona') ?? def.unit;
  // son aytilmagan: o'lchov ham yo'q bo'lsa — odatiy porsiya («manti» — 5 dona)
  if (qty === null) qty = a.unit ? 1 : unit === def.unit ? def.qty : 1;
  return { unit, qty: Math.max(0.25, qty * a.size) };
}

/** topilmagan ovqatga o'lchovi aniqlangach: yozilgan miqdor («2 kosa») saqlanadi, yozilmagan bo'lsa — odatiy porsiya */
export function withFood(i: MealItem, food: FoodItem): MealItem {
  const { said, ...rest } = i;
  return { ...rest, food, ...(said ? amount(food, said) : defaultPortion(food)) };
}

const pretty = (s: string) => {
  const t = s.replace(/\s+/g, ' ').trim();
  return t ? t[0].toUpperCase() + t.slice(1) : t;
};

interface Seg extends Amount {
  words: string[];
  raw: string[];
}
const seg = (): Seg => ({ qty: null, unit: null, gram: null, size: 1, words: [], raw: [] });

const FRAC: Record<string, number> = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3 };
/** "2", "1,5", "½", "1½", "1/2" */
export function readNumber(s: string): number | null {
  const m = /^(\d+(?:[.,]\d+)?)?([½¼¾⅓])?$/.exec(s);
  if (m && (m[1] || m[2])) return (m[1] ? Number(m[1].replace(',', '.')) : 0) + (m[2] ? FRAC[m[2]] : 0);
  const f = /^(\d)\/(\d)$/.exec(s);
  return f && Number(f[2]) ? Number(f[1]) / Number(f[2]) : null;
}

/** bir bo'lak matn → miqdori bilan bo'laklar («2 ta somsa 1 choy» — ikkita) */
function segments(text: string): Seg[] {
  // «2ta», «200g», «x2» — son va so'z ajratiladi
  const raw = text
    .replace(/(\d|[½¼¾⅓])(?=[a-zа-яёўқғҳ])/gi, '$1 ')
    .replace(/(^|\s)[xх×*]\s*(?=\d)/gi, '$1')
    .split(/\s+/)
    .filter(Boolean);
  const keys = raw.map((w) => foodKeyOf(w));
  const isNum = (i: number) => {
    if (i >= raw.length) return null;
    const n = readNumber(raw[i]);
    if (n !== null) return n;
    // «tort» — shirinlik ham, son ham (to'rt): keyingi so'z bo'lsa — son
    if (keys[i] === 'tort') return i + 1 < raw.length && !/^bola/.test(keys[i + 1]) ? 4 : null;
    return Object.hasOwn(NUM, keys[i]) ? NUM[keys[i]] : null;
  };
  const isUnit = (i: number) => i < raw.length && (Object.hasOwn(UNIT, keys[i]) || Object.hasOwn(GRAM, keys[i]) || ((keys[i] === 'osh' || keys[i] === 'choy') && keys[i + 1] === 'koshik') || keys[i] === 'koshik');
  const out: Seg[] = [];
  let cur = seg();
  const has = (s: Seg) => s.qty !== null || s.unit !== null || s.gram !== null;
  // «guruch 150 g tovuq 200 g»: nomdan boshlanib miqdor bilan tugasa — miqdor o'zidan oldingi ovqatniki
  const amt = (i: number) => isNum(i) !== null || isUnit(i);
  const from = raw.findIndex((_, i) => !STOP.has(keys[i]));
  let to = raw.length - 1;
  while (to > from && STOP.has(keys[to])) to -= 1;
  const after = from >= 0 && to > from && !amt(from) && amt(to);
  const flush = () => {
    if (cur.words.length) out.push(cur);
    cur = seg();
  };
  for (let i = 0; i < raw.length; i++) {
    const n = isNum(i);
    if (after) {
      if (cur.words.length && has(cur) && !amt(i) && !STOP.has(keys[i])) flush();
    } else if (n !== null || isUnit(i)) {
      // miqdordan keyin yana nom bormi? bo'lsa — miqdor keyingi ovqatniki, bo'lmasa — oldingisiniki («somsa 2 ta»)
      let j = i;
      while (j < raw.length && (isNum(j) !== null || isUnit(j) || STOP.has(keys[j]))) j += 1;
      if (cur.words.length && (has(cur) || j < raw.length)) flush();
    }
    if (n !== null) {
      cur.qty = cur.qty !== null && n === 0.5 ? cur.qty + 0.5 : n;
      cur.dec = /\d[.,]\d/.test(raw[i]);
      continue;
    }
    if (isUnit(i)) {
      if (keys[i] === 'osh' || keys[i] === 'choy' || keys[i] === 'koshik') {
        const tea = keys[i] === 'choy';
        cur.unit = tea ? 'choy qoshiq' : 'osh qoshiq';
        cur.g = tea ? 5 : 15;
        if (keys[i] !== 'koshik') i += 1;
      } else if (Object.hasOwn(GRAM, keys[i])) cur.gram = GRAM[keys[i]];
      else [cur.unit, cur.g] = UNIT[keys[i]];
      continue;
    }
    if (keys[i] === 'kata' || keys[i] === 'kichik' || keys[i] === 'kichkina') {
      cur.size = keys[i] === 'kata' ? 1.5 : 0.5;
      cur.raw.push(raw[i]);
      continue;
    }
    if (!keys[i] || STOP.has(keys[i])) continue;
    cur.words.push(keys[i]);
    cur.raw.push(raw[i]);
  }
  flush();
  return out;
}

/** bitta nom (miqdorsiz) → ovqat(lar) */
function resolve(ix: FoodIndex, s: Seg): MealItem[] {
  const key = s.words.join(' ');
  const make = (food: FoodItem, name = food.name, near = false): MealItem => ({ name, food, ...amount(food, s), ...(near ? { near } : {}) });
  const whole = exactOf(ix, key);
  if (whole) return [make(whole)];
  const typed = pretty(s.raw.join(' '));
  const last = s.words[s.words.length - 1];
  const part = near(ix, key);
  if (part) return [make(part)];
  if (s.words.length > 1) {
    const parts = chain(ix, s.words);
    if (parts) {
      const tail = parts[parts.length - 1];
      // «kotlet pyure» — ikki ovqat, «baliq sho'rva» — bitta
      if (parts.length === 2 && tail.to - tail.from === 1 && !HEADS.has(s.words[tail.from - 1]) && isHead(last, parts[0].food)) return [make(tail.food, typed, true)];
      // miqdor birinchisiniki, qolganlari — odatiy porsiyada
      return parts.map((p, i) => (i ? { name: p.food.name, food: p.food, ...defaultPortion(p.food) } : make(p.food)));
    }
  }
  const typo = fuzzy(ix, key);
  if (typo) return [make(typo)];
  // asosiy so'zi tanish: «baliqli sho'rva», «uyda tayyorlangan mastava»
  const core = s.words.filter((w) => !EXTRA.has(w));
  const base = core.length && core.length < s.words.length ? exactOf(ix, core.join(' ')) : undefined;
  const head = s.words.length > 1 && (HEADS.has(last) || SOFT_HEADS.has(last) || s.words.slice(0, -1).some((w) => w.endsWith('li'))) ? exactOf(ix, last) : undefined;
  const like = base ?? head;
  if (like) return [make(like, typed, true)];
  const { qty, unit, gram, g, size, dec } = s;
  const said = qty !== null || unit || gram || size !== 1 ? { said: { qty, unit, gram, g, size, dec } } : {};
  return [{ name: typed, unit: { name: 'porsiya', g: 100 }, qty: 1, ...said }];
}

/** Matn → ovqatlar. Bir xil ovqat ikki marta yozilsa — qo'shiladi. */
export function parseMeal(text: string, ix: FoodIndex): MealItem[] {
  const out: MealItem[] = [];
  const push = (items: MealItem[]) => {
    for (const it of items) {
      const same = it.food && out.find((o) => o.food?.id === it.food!.id && o.name === it.name && o.unit.name === it.unit.name);
      if (same) same.qty += it.qty;
      else out.push(it);
    }
  };
  const parts = text
    .replace(/(\d)[.,](?=\d)/g, '$1.')
    .split(/[,;\n+&•]|\.(?!\d)|\s-\s/)
    .map((x) => x.trim())
    .filter(Boolean);
  for (const p of parts) {
    // «qahva sut bilan», «3 tasi birda qahva» — bitta ovqat; «non bilan choy» — ikkita
    const whole = exactOf(ix, foodKeyOf(p));
    if (whole) push([{ name: whole.name, food: whole, ...defaultPortion(whole) }]);
    else for (const b of p.split(/\s+(?:va|bilan|hamda|ва|билан|и|с|со)(?:\s+|$)/i)) for (const s of segments(b)) push(resolve(ix, s));
  }
  return out;
}

const PLAIN: Record<string, string> = { dates: 'Finik', cola: 'Kola', 'shashlik-tovuq': 'Tovuq shashlik', 'ugra-oshi': 'Ugra oshi', beef: 'Mol go‘shti' };
/** Yozish va takliflar uchun qisqa nom: «Somsa (qovoqli)» → «Qovoqli somsa», «Osh (palov)» → «Osh» */
export function plainName(f: FoodItem): string {
  if (Object.hasOwn(PLAIN, f.id)) return PLAIN[f.id];
  const m = /^([^(/]+?)\s*\(([^)]*)\)/.exec(f.name);
  if (!m) return f.name.split(' / ')[0];
  return /^\S+(li|lgan)$/.test(m[2]) ? `${m[2][0].toUpperCase()}${m[2].slice(1)} ${m[1].toLowerCase()}` : m[1];
}

/** Yozayotganda takliflar: oxirgi bo'lakdagi nom bo'yicha */
export function suggestFoods(text: string, ix: FoodIndex, n = 4): { name: string; text: string }[] {
  const at = Math.max(text.lastIndexOf(','), text.lastIndexOf('\n'), text.lastIndexOf(';')) + 1;
  const tail = text.slice(at);
  const s = segments(tail).pop();
  if (!s) return [];
  const key = s.words.join(' ');
  if (key.length < 2) return [];
  // miqdor o'z joyida qoladi: «2 ta som» → «2 ta Somsa»
  const word = s.raw.find((w) => !/^(katta|kichik|kichkina)$/i.test(w)) ?? '';
  const first = tail.lastIndexOf(word);
  const head = text.slice(0, at) + (first > 0 ? tail.slice(0, first) : at ? ' ' : '');
  const full = ix.exact.get(key);
  const seen = new Set<string>();
  return findFoods(ix, key, n * 4)
    .map((food) => ({ food, name: plainName(food) }))
    // vergulli nom (retsept) yozuvda ikkiga bo'linib ketadi
    .filter(({ food, name }) => food !== full && !name.includes(',') && !seen.has(name) && !!seen.add(name))
    .slice(0, n)
    .map(({ name }) => ({ name, text: head + name }));
}
