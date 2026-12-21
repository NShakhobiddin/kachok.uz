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
const NEW_REPS: Readonly<Record<string, [number, number]>> = { 'plank-knee-tuck': [8, 12], 'side-plank-leg-lift': [8, 12] };

/** tarkibi o'zgargan tayyor to'plamlarning yangi nomi va tavsifi */
const ROUTINE_TEXT: Readonly<Record<string, Partial<Pick<Routine, 'title' | 'about'>>>> = {
  'stretch-office': { title: 'Kompyuterdan keyin: yelka va umurtqa', about: 'Uzoq o‘tirgandan keyin yelka, ko‘krak va umurtqa tarangligini bo‘shatadi — birinchi ikkitasini ishxonada ham bajarsa bo‘ladi.' },
  'stretch-after-legs': { about: 'Son oldi, son orqasi, dumba va boldir — oyoq kunidan keyin sekin tinchlanish uchun.' },
  'stretch-evening': { about: 'Sokin cho‘zilishlar va sekin nafas — kun tarangligini tushirib, uyquga tayyorlaydi.' },
  'stretch-hips-deep': { about: 'Chuqurroq cho‘zilishlar: 90/90 holati va tos oldi. O‘tirish chuqurligi va tos erkinligi uchun.' },
  'stretch-after-upper': { about: 'Ko‘krak, yelka va orqaning keng mushagi — itarish yoki tortish kunidan keyin sekin tinchlanish uchun.' },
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
};

/**
 * Tayyor to'plamda eski mashqlarni yangisiga almashtiradi: o'xshashi yo'q yoki yangisi to'plamda allaqachon bor bo'lsa — olib tashlanadi.
 * Sog'liq to'plamlari manbadagi mashq bilan qoladi — faqat bir xil harakat (o'tirib → tik turib lenta tortish) almashadi.
 */
export function retireRoutine(r: Routine): Routine {
  if (!CATALOG_ON) return r;
  const health = r.kind === 'health';
  const swap = (id: string) => (health ? id === 'band-row' : isRetired(id));
  if (!r.items.some((i) => swap(i.id))) return r;
  const have = new Set(r.items.filter((i) => !swap(i.id)).map((i) => i.id));
  const items: RoutineItem[] = [];
  for (const item of r.items) {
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
