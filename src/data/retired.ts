// Eski uslubdagi rasmli mashqlar (ChatGPT tahlilidan keyingi izoh 6): o'rniga yangi 3D rasmli o'xshashi qo'yiladi.
// Faqat yangi rasmlar ulangan yig'mada (CATALOG_ON): videolarsiz yig'mada boshqa rasm yo'q — hammasi avvalgidek qoladi.
// Ular kutubxona, dastur tuzish va tayyor to'plamlardan olib tashlanadi; tarix va eski havolalar uchun EXERCISE_MAP da qoladi.
// null — yangi o'xshashi yo'q (mashq olib tashlanadi); saqlangan dasturda uning o'rniga PROGRAM_SUB dagisi qo'yiladi.
import { CATALOG_ON } from './katalog';
import type { Routine, RoutineItem } from './routines';

export const RETIRED: Readonly<Record<string, string | null>> = {
  'down-dog': 'downward-dog-pedal',
  'childs-pose': 'pilates-spine-stretch-forward',
  'supine-twist': 'pilates-spine-twist',
  'hamstring-stretch': 'standing-forward-fold-to-half-lift',
  'quad-stretch': 'hip-flexor-stretch',
  'calf-stretch': 'downward-dog-pedal',
  'doorway-chest': 'open-book-stretch',
  pigeon: '90-90-switch',
  'figure-four': '90-90-switch',
  'band-row': 'banded-standing-row',
  'curtsy-lunge': 'db-reverse-lunge',
  plank: 'plank-knee-tuck',
  'side-plank': 'side-plank-leg-lift',
  cobra: null,
  'wall-sit': null,
  butterfly: null,
  'cross-body-shoulder': null,
  'neck-stretch': null,
};

/** o'xshashi yo'q mashq saqlangan dasturda bo'lsa — o'rniga shu mashq (o'sha mushak, jihozsiz) */
const PROGRAM_SUB: Readonly<Record<string, string>> = {
  cobra: 'downward-dog-to-upward-dog',
  'wall-sit': 'bw-squat',
  butterfly: '90-90-switch',
  'cross-body-shoulder': 'open-book-stretch',
  'neck-stretch': 'open-book-stretch',
};

export const isRetired = (id: string) => CATALOG_ON && id in RETIRED;

const SUCCESSORS = new Set(Object.values(RETIRED).filter((v): v is string => !!v));
/** eski mashq o'rnini olgan yangi mashq (dvigatel uni eski mashq o'rnida tanlay oladi) */
export const isSuccessor = (id: string) => CATALOG_ON && SUCCESSORS.has(id);

/** dastur va o'z to'plamlari uchun: eski mashq o'rnidagi mashq id si (eski bo'lmasa — o'zi) */
export function retiredTo(id: string): string {
  if (!isRetired(id)) return id;
  return RETIRED[id] ?? PROGRAM_SUB[id] ?? id;
}

/** vaqtli eski mashq takrorli yangisiga almashsa — yangi mashqning takror oralig'i */
const NEW_REPS: Readonly<Record<string, [number, number]>> = { 'plank-knee-tuck': [10, 15], 'side-plank-leg-lift': [8, 12] };

/** to'plam maqsadiga katalogdagi mashq aniqroq mos: boshlovchiga to'liq emas, sekin tushib tortilish; lenta to'plamida — lentalisi (2026-12-22 tekshiruvi) */
const ROUTINE_SWAP: Readonly<Record<string, Readonly<Record<string, RoutineItem>>>> = {
  'home-pullup-zero': { 'pull-up': { id: 'negative-pull-ups', sets: 4, reps: [3, 5] }, 'chin-up': { id: 'scapular-pull-ups', sets: 3, reps: [6, 10], rest: 60 } },
  'home-band-glutes': {
    'glute-bridge': { id: 'banded-glute-bridge', sets: 3, reps: [15, 20] },
    clamshell: { id: 'banded-clamshell', sets: 3, reps: [15, 20] },
    'fire-hydrant': { id: 'banded-fire-hydrant', sets: 2, reps: [12, 15] },
  },
  'home-core': { 'side-plank': { id: 'heel-touches', sets: 2, reps: [16, 20] } },
  // «15 daqiqa» — nomidagi vaqtdan oshmasin
  'x-full-15': { plank: { id: 'plank-knee-tuck', sets: 2, reps: [10, 12] } },
  'x-core': { 'side-plank': { id: 'heel-touches', sets: 2, reps: [16, 20] } },
};
/** to'plamda yetishmagan harakat: qaysi mashqdan keyin nima qo'shiladi */
const ROUTINE_ADD: Readonly<Record<string, { after: string; item: RoutineItem }>> = {
  'home-dumbbells': { after: 'knee-push-up', item: { id: 'bent-over-db-row', sets: 3, reps: [10, 12] } },
};
const fitItems = (r: Routine): RoutineItem[] => {
  const add = ROUTINE_ADD[r.id];
  return r.items.flatMap((i) => [ROUTINE_SWAP[r.id]?.[i.id] ?? i, ...(add?.after === i.id ? [add.item] : [])]);
};

/** tarkibi o'zgargan tayyor to'plamlarning yangi nomi va tavsifi */
const ROUTINE_TEXT: Readonly<Record<string, Partial<Pick<Routine, 'title' | 'about'>>>> = {
  'stretch-office': { title: 'Kompyuterdan keyin: yelka va umurtqa', about: 'Uzoq o‘tirgandan keyin yelka, ko‘krak va umurtqa tarangligini bo‘shatadi — birinchi ikkitasini ishxonada ham bajarsa bo‘ladi.' },
  'stretch-after-legs': { about: 'Son oldi, son orqasi, dumba va boldir — oyoq kunidan keyin sekin tinchlanish uchun.' },
  'stretch-evening': { about: 'Sokin cho‘zilishlar va sekin nafas — kun tarangligini tushirib, uyquga tayyorlaydi.' },
  'stretch-hips-deep': { about: 'Chuqurroq cho‘zilishlar: 90/90 holati va tos oldi. O‘tirish chuqurligi va tos erkinligi uchun.' },
  'stretch-after-upper': { about: 'Ko‘krak, yelka va orqaning keng mushagi — itarish yoki tortish kunidan keyin sekin tinchlanish uchun.' },
  'home-pullup-zero': { about: 'Hali bir marta ham tortila olmasangiz. Turnikka sakrab chiqing yoki stulga turing, so‘ng 3–5 soniyada sekin tushing. 5 ta sekin tushish oson bo‘lganda bitta to‘liq tortilib ko‘ring. Haftasiga 2–3 marta.' },
  'home-core': { about: 'Qorin pressi, yon mushaklar va bel barqarorligi uchun oltita mashq. Har harakatni sekin bajaring, nafasni ushlamang.' },
  'home-dumbbells': { about: 'Bir juft gantel yetarli: son, dumba, ko‘krak, orqa va yelka — zalga bormagan kunlar uchun to‘liq mashg‘ulot.' },
  'gym-core': { about: 'Qorin pressi ham og‘irlik bilan o‘sadi: blokda bukilish, turnikda tizza ko‘tarish, burilishga qarshi Pallof press va plankada tizza tortish. Asosiy mashg‘ulot oxirida yoki alohida.' },
  'home-full-2': { about: '«Yangi boshlovchilar» to‘plami osonlashganda: bir oyoqli mashqlar, to‘liq otjimaniya va yon plankada oyoq ko‘tarish. Jihoz kerak emas — joy va gilamcha yetarli.' },
  'x-morning': { about: 'Uyqudan keyin tanani uyg‘otish: yengil sakrash, o‘tirish, stolga tayanib otjimaniya, ko‘prikcha va plankada tizza tortish. Terlatmaydi, lekin kun bo‘yi tetik qiladi.' },
};

/** almashtirishdan keyin siyraklashgan cho'zilish to'plamlari — yangi rasmli cho'zilishlar bilan to'ldirilgan tarkib */
const ROUTINE_ITEMS: Readonly<Record<string, RoutineItem[]>> = {
  'stretch-office': [{ id: 'torso-twists' }, { id: 'standing-side-bend-flow' }, { id: 'open-book-stretch' }, { id: 'thread-needle' }, { id: 'cat-cow' }, { id: 'pilates-spine-stretch-forward' }],
  'stretch-after-legs': [{ id: 'standing-forward-fold-to-half-lift' }, { id: 'low-lunge-to-half-split' }, { id: '90-90-switch' }, { id: 'downward-dog-pedal' }, { id: 'hip-flexor-stretch' }],
  'stretch-evening': [{ id: 'pilates-spine-stretch-forward', sec: 45 }, { id: 'pilates-spine-twist' }, { id: '90-90-switch' }, { id: 'standing-forward-fold-to-half-lift' }, { id: 'thread-needle' }],
  'stretch-gentle': [{ id: 'pilates-spine-stretch-forward', sec: 45 }, { id: 'cat-cow' }, { id: 'pilates-spine-twist' }, { id: 'thread-needle' }, { id: '90-90-switch' }],
  'stretch-hips-deep': [{ id: 'cat-cow' }, { id: 'downward-dog-pedal' }, { id: 'hip-flexor-stretch', sec: 40 }, { id: '90-90-switch', sec: 40 }, { id: 'worlds-greatest-stretch' }, { id: 'low-lunge-to-half-split' }],
  'stretch-after-upper': [{ id: 'open-book-stretch' }, { id: 'standing-side-bend-flow' }, { id: 'thread-needle' }, { id: 'cat-cow' }, { id: 'pilates-spine-stretch-forward', sec: 45 }],
  'stretch-thoracic': [{ id: 'cat-cow' }, { id: 'thread-needle' }, { id: 'open-book-stretch' }, { id: 'pilates-saw' }, { id: 'pilates-spine-stretch-forward' }],
  // og'riq uchun: calf-stretch va hamstring-stretch eski rasmli, lekin yangi o'xshashi (kaftga tayanib yoki bosh pastda) tizzasi og'rigan odamga og'ir
  'stretch-knee': [{ id: 'calf-stretch' }, { id: 'pilates-spine-stretch-forward' }, { id: 'pilates-spine-twist' }, { id: 'hamstring-stretch' }],
  'stretch-neck': [{ id: 'torso-twists', sec: 60 }, { id: 'cat-cow' }, { id: 'pilates-spine-twist', sec: 60 }, { id: 'pilates-spine-stretch-forward' }],
  // tug'ruqdan keyin: ko'krak va boldirning yangi rasmli o'xshashlarida burilish yoki kaftga tayanish bor
  'stretch-recovery': [{ id: 'neck-stretch' }, { id: 'cross-body-shoulder' }, { id: 'doorway-chest' }, { id: 'cat-cow' }, { id: 'calf-stretch' }],
};

/**
 * Tayyor to'plamda eski mashqlarni yangisiga almashtiradi: o'xshashi yo'q yoki yangisi to'plamda allaqachon bor bo'lsa — olib tashlanadi.
 * Sog'liq to'plamlari manbadagi mashq bilan qoladi — faqat bir xil harakat (o'tirib → tik turib lenta tortish) almashadi.
 */
export function retireRoutine(r: Routine): Routine {
  if (!CATALOG_ON) return r;
  const health = r.kind === 'health';
  const swap = (id: string) => (health ? id === 'band-row' : isRetired(id));
  const src = fitItems(r);
  if (!ROUTINE_TEXT[r.id] && src.every((i, k) => i === r.items[k] && !swap(i.id))) return r;
  const have = new Set(src.filter((i) => !swap(i.id)).map((i) => i.id));
  const items: RoutineItem[] = [];
  for (const item of src) {
    if (!swap(item.id)) {
      items.push(item);
      continue;
    }
    const to = RETIRED[item.id];
    if (!to || have.has(to)) continue;
    have.add(to);
    items.push({ ...item, id: to, ...(item.reps && NEW_REPS[to] ? { reps: NEW_REPS[to] } : {}) });
  }
  return { ...r, ...ROUTINE_TEXT[r.id], items: ROUTINE_ITEMS[r.id] ?? items };
}
