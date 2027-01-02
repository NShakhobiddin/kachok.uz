// «Nima yedingiz?» — ovqat yozish oynasi: oddiy gap bilan yoziladi («2 ta somsa, yarim non»), istalgan vaqtda.
// Tanish ovqat lug'atdan topiladi (internetsiz), notanishi — rasmga qarab yoki qo'l bilan o'lchanadi, keyingi safar bir bosishda.
// Ro'yxat, qidiruv, gramm va kaloriyani qo'lda yozish ham shu yerda.
// AI yoqilgan bo'lsa (api/foodAi.ts): notanish ovqatni o'zi hisoblaydi va ovqatni rasmdan taniydi; o'chiq bo'lsa — oyna AI'siz ishlaydi.
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { askNames, askPhoto, useFoodAi, type AiLeft } from '../api/foodAi';
import { ANY_FOODS, ANY_MAP, FOOD_NAMES } from '../data/lexicon';
import { FOOD_CATS, portion, type FoodCat, type FoodItem } from '../data/foods';
import { foodHands } from '../data/foodHands';
import { foodImg } from '../data/foodImages';
import { giShort } from '../data/glycemic';
import { DEFAULT_QUICK, foodIcon, qtyLabel, shortName } from '../data/quickFoods';
import { fmtQty } from '../data/recipes';
import { mealAt, NO_NAME, OWN, ownFood, ownFoods, usualFoods, type UsualFood } from '../engine/foodDay';
import { aiItem, photoItem, type AiFood, type AiPhoto, type AiPortion } from '../engine/foodAi';
import { buildFoodIndex, defaultPortion, findFoods, foodKeyOf, foodUnits, itemGrams, itemMacro, parseMeal, suggestFoods, type MealItem } from '../engine/foodText';
import { HAND_NAMES, handsMacro, macroHands, mulHands, type Hands } from '../engine/hands';
import { fmtG, fmtKcal } from '../engine/plate';
import { fx } from '../lib/fx';
import { clock, isClock } from '../lib/date';
import { useIsPro } from '../lib/features';
import { shrinkPhoto } from '../lib/photo';
import { useStore } from '../store/useStore';
import type { FoodEntry } from '../types';
import { MACRO_COLORS } from './charts';
import { FoodImg } from './FoodImg';
import { useOnline } from './States';
import { FoodIcon } from './ui/FoodIcon';
import { HandIcon } from './ui/HandIcon';
import { Icon } from './ui/Icon';
import { Sheet } from './ui/Sheet';
import { Stepper } from './ui/controls';

const uid = () => Math.random().toString(36).slice(2, 10);

/** qo'l o'lchovidagi 4 guruh: nomi va rasmi */
export const HAND_FOODS = ['Go‘sht, tuxum, baliq', 'Non, guruch, kartoshka', 'Sabzavot, meva', 'Yog‘, yong‘oq'] as const;
export const HAND_FOODS_VEG = ['Tuxum, tvorog, loviya', ...HAND_FOODS.slice(1)];
export const HAND_IMG = ['chicken-breast', 'non', 'salad', 'oil'] as const;

/** «Qaysi biriga o'xshaydi?»: o'rtacha porsiyaning qo'l o'lchovi */
const LIKE: { name: string; img: string; h: Hands }[] = [
  { name: 'Guruchli', img: 'osh', h: [0.5, 2, 0.5, 1] },
  { name: 'Sho‘rva', img: 'shorva', h: [0.5, 0.6, 0.8, 0.5] },
  { name: 'Xamirli', img: 'manti', h: [0.6, 1.7, 0.2, 1] },
  { name: 'Go‘shtli', img: 'shashlik', h: [1.5, 0.3, 0.4, 1] },
  { name: 'Salat', img: 'salad', h: [0.2, 0.2, 1.2, 0.8] },
  { name: 'Shirinlik', img: 'cookies', h: [0.1, 1, 0, 0.9] },
];
const SIZES = [
  { name: 'Kichik', k: 0.6, icon: 22 },
  { name: 'O‘rtacha', k: 1, icon: 30 },
  { name: 'Katta', k: 1.5, icon: 38 },
];
const HAND_OPTS = [0, 0.5, 1, 2, 3];
/** eng yaqin tugma; o'rtada bo'lsa go'sht va sabzavot yuqoriga, non va yog' pastga — jami kaloriya deyarli o'zgarmaydi */
const nearest = (n: number, i: number, opts = HAND_OPTS) => opts.reduce((a, b) => (Math.abs(b - n) < Math.abs(a - n) || (i % 2 === 0 && Math.abs(b - n) === Math.abs(a - n)) ? b : a), 0);

const imgOf = (f: Pick<FoodItem, 'id' | 'img'>) => foodImg(f.img ?? f.id);
/** «½ dona», «1½ kosa», «150 g», «7,5 dona» */
export const amountLabel = (qty: number, u: { name: string; g: number }) => (u.g === 1 ? `${Math.round(qty)} ${u.name}` : /^\d/.test(u.name) || (qty * 4) % 1 ? qtyLabel(qty, u.name) : `${fmtQty(qty)} ${u.name}`);
/** −/+ qadami: gramm — 50 tadan (yong'oq va yog' — 10 tadan), mayda donali (manti, chuchvara) — bittadan, qolgani — yarimtadan */
const stepOf = (i: MealItem) => (i.unit.g === 1 ? (i.food?.cat === 'nut' || i.food?.cat === 'fat' ? 10 : 50) : i.unit.name === 'dona' && i.food && (i.unit.g * i.food.kcal) / 100 < 130 ? 1 : 0.5);

type NewEntry = Omit<FoodEntry, 'id' | 'date' | 'at' | 'meal'>;
function toEntry(i: MealItem): NewEntry {
  const f = i.food!;
  const g = Math.round(itemGrams(i));
  return {
    ...(f.id.startsWith(OWN) ? {} : { foodId: f.id }),
    name: i.name,
    ...(f.noGram ? {} : { g }),
    label: amountLabel(i.qty, i.unit),
    ...(f.h ? { h: foodHands(f, g).map((n) => Math.round(n * 100) / 100) as Hands } : {}),
    ...portion(f, g),
  };
}

/** ro'yxatdagi ovqat va uning AI holati */
interface Row extends MealItem {
  /** AI hozir hisoblayapti (so'rov raqami) */
  wait?: number;
  /** bugungi AI limiti tugagan */
  over?: boolean;
  /** soni AI'niki: yozilgan nomdan yoki rasmdan */
  ai?: 'text' | 'photo';
  /** rasmdagi ovqat: hozirgi taxmin, o'xshash boshqa ovqatlar va AI ko'rgan soni */
  seen?: { now: AiFood; other: AiFood[]; qty: number; id: number };
}
/** rasm oynasi: AI qarayapti yoki nega bo'lmagani */
type PhotoState = 'wait' | 'blurry' | 'no_food' | 'fail' | 'bad' | 'limit' | 'pro';

type Step =
  | { t: 'home' | 'list' | 'manual' }
  | { t: 'photo'; s: PhotoState }
  /** i — almashtirilayotgan ovqatning ro'yxatdagi o'rni */
  | { t: 'all'; i?: number }
  /** i — ro'yxatdagi o'rni; null — bitta ovqat, o'lchangach darrov yoziladi. ai — AI taxminini qo'l o'lchovida to'g'rilash */
  | { t: 'like' | 'hands'; i: number | null; name: string; back: 'home' | 'list' | 'all'; ai?: boolean }
  | { t: 'food'; i: number | null; food: FoodItem; back: 'list' | 'all' };

export function EatSheet({
  open,
  date,
  isToday,
  at: startAt,
  items,
  onClose,
  onAdded,
}: {
  open: boolean;
  date: string;
  isToday: boolean;
  at?: string;
  /** tanlab bo'lingan ovqatlar («Yana nima yesam?»): oyna darrov «Shularni yedingiz» ro'yxatidan ochiladi */
  items?: MealItem[];
  onClose: () => void;
  onAdded: (ids: string[], names: string) => void;
}) {
  // oyna ochilishidan oldin so'raladi: «Rasm» tugmasi keyin paydo bo'lib, joyni surib yubormasin
  const ai = useFoodAi(open);
  const online = useOnline();
  return (
    <Sheet open={open} onClose={onClose} label="Nima yedingiz?">
      {open && <EatSteps ai={online ? ai : null} date={date} start={startAt ?? (isToday ? clock() : '13:00')} given={items} onClose={onClose} onDone={onAdded} />}
    </Sheet>
  );
}

function EatSteps({ ai, date, start, given, onClose, onDone }: { ai: AiLeft | null; date: string; start: string; given?: MealItem[]; onClose: () => void; onDone: (ids: string[], names: string) => void }) {
  const food = useStore((s) => s.food);
  const addFood = useStore((s) => s.addFood);
  const [at, setAt] = useState(start);
  const [text, setText] = useState('');
  const [items, setItems] = useState<Row[]>(given ?? []);
  const [step, setStep] = useState<Step>({ t: given?.length ? 'list' : 'home' });
  const [h, setH] = useState<Hands>([0, 0, 0, 0]);
  const pro = useIsPro();
  /** rasm (data-URL) — faqat shu oyna ochiq turganda */
  const [pic, setPic] = useState('');
  const [ask, setAsk] = useState<{ id: number; q: string; options: NonNullable<AiPhoto['ask']>['options']; on: number } | null>(null);
  const seq = useRef(0);
  const shot = useRef(0);
  const rows = useRef(items);
  rows.current = items;
  const live = useRef(true);
  useEffect(() => {
    live.current = true;
    return () => void (live.current = false);
  }, []);
  // oldin o'zi yozgan ovqatlar lug'atdan ustun: o'z «shavla»si o'z o'lchovi bilan topiladi
  const index = useMemo(() => buildFoodIndex([...ownFoods(food).map((f): [string, FoodItem] => [f.name, f]), ...FOOD_NAMES]), [food]);

  const save = (list: NewEntry[]) => {
    fx('add');
    const rows = list.map((e) => ({ ...e, id: uid(), date, at, meal: mealAt(at) }));
    rows.forEach(addFood);
    onDone(
      rows.map((r) => r.id),
      rows.map((r) => shortName(r.name)).join(', '),
    );
  };
  const toLike = (i: number | null, name: string, back: 'home' | 'list' | 'all') => {
    setH([0, 0, 0, 0]);
    setStep({ t: 'like', i, name, back });
  };
  const count = (value: string) => {
    const found = parseMeal(value, index);
    if (!found.length) return;
    const miss = ai ? found.filter((x) => !x.food && x.name.length <= 60) : [];
    // bitta notanish ovqat — darrov o'lchashga
    if (!items.length && found.length === 1 && !found[0].food && !miss.length) return toLike(null, found[0].name, 'home');
    fx('tap');
    const wait = ++seq.current;
    setItems((l) => [...l, ...found.map((x) => (miss.includes(x) ? { ...x, wait } : x))]);
    setStep({ t: 'list' });
    if (miss.length) void estimate(wait, miss.map((x) => x.name));
  };
  /** notanish ovqatlarni AI hisoblaydi; bo'lmasa — «O'lchash» qoladi */
  const estimate = async (wait: number, names: string[]) => {
    const fill = (foods: Map<string, AiPortion>, limit: Set<string>, last = false) =>
      setItems((l) =>
        l.map((x) => {
          if (x.wait !== wait) return x;
          const { wait: _w, ...rest } = x;
          const a = foods.get(foodKeyOf(x.name));
          if (a) return { ...aiItem(rest, a), ai: 'text' };
          return limit.has(foodKeyOf(x.name)) ? { ...rest, over: true } : last ? rest : x;
        }),
      );
    await askNames(names, () => live.current && rows.current.some((x) => x.wait === wait), (foods, limit) => live.current && fill(foods, limit));
    if (live.current) fill(new Map(), new Set(), true);
  };
  const seenRow = (now: AiFood, other: AiFood[], qty: number, id: number): Row => ({ ...photoItem(index, now, qty), ai: 'photo', seen: { now, other, qty, id } });
  const look = async (photo: string, n: number) => {
    const mine = () => live.current && shot.current === n;
    const r = await askPhoto(photo, mine);
    if (!mine()) return;
    if (r.status !== 'ok') return setStep({ t: 'photo', s: r.status });
    fx('tap');
    const list = r.foods.map((f) => seenRow(f, f.other, f.qty, ++seq.current));
    setItems(list);
    setAsk(r.ask ? { id: list[r.ask.food].seen!.id, q: r.ask.q, options: r.ask.options, on: 0 } : null);
    setStep({ t: 'list' });
  };
  /** yangi rasm yoki (rasmsiz) o'shaning o'zi qaytadan */
  const shoot = async (file?: File) => {
    const n = ++shot.current;
    setStep({ t: 'photo', s: 'wait' });
    let photo = pic;
    if (file) {
      setPic('');
      try {
        photo = await shrinkPhoto(file);
      } catch {
        if (live.current && shot.current === n) setStep({ t: 'photo', s: 'bad' });
        return;
      }
      if (!live.current || shot.current !== n) return;
      setPic(photo);
    }
    void look(photo, n);
  };
  const home = () => {
    shot.current += 1;
    setItems([]);
    setPic('');
    setAsk(null);
    setStep({ t: 'home' });
  };
  /** ro'yxatdagi ovqatni aniqroq o'lchash: AI o'zi hisoblagani — qo'l o'lchovida, bazadagisi — o'z o'lchovida */
  const openRow = (i: number, it: Row) => {
    if (it.ai && it.food!.id.startsWith(OWN)) {
      setH(foodHands(it.food!, itemGrams(it)));
      setStep({ t: 'hands', i, name: it.name, back: 'list', ai: true });
    } else setStep({ t: 'food', i, food: it.food!, back: 'list' });
  };
  /** «Manti emasmi?» — rasmdagi ovqatni o'xshashiga almashtirish; avvalgisi ham tanlovda qoladi */
  const other = (i: number | null) => {
    const it = i === null ? undefined : items[i];
    if (!it?.seen) return null;
    const { now, other: list, qty, id } = it.seen;
    return (
      <div className="ea-q" role="group" aria-label={`${shortName(it.name)} emasmi?`}>
        <b>{shortName(it.name)} emasmi?</b>
        <div>
          {list.map((o) => (
            <button
              key={o.name}
              onClick={() => {
                fx('tap');
                const next = seenRow(o, [now, ...list.filter((x) => x !== o)], qty, id);
                setItems((l) => l.map((x, k) => (k === i ? next : x)));
                // «Manti ichida nima bor?» endi bu ovqatga tegishli emas
                if (ask?.id === id) setAsk(null);
                openRow(i!, next);
              }}
            >
              {shortName(o.name)}
            </button>
          ))}
          <button onClick={() => setStep({ t: 'all', i: i! })}>Boshqa</button>
        </div>
      </div>
    );
  };
  const put = (i: number | null, it: Row) => {
    if (i !== null) setItems((l) => l.map((x, k) => (k === i ? it : x)));
    else if (items.length) setItems((l) => [...l, it]);
    else return save([toEntry(it)]);
    setStep({ t: 'list' });
  };
  const measured = (hands: Hands) => {
    if (step.t !== 'like' && step.t !== 'hands') return;
    put(step.i, { name: step.name, food: ownFood(step.name, hands), unit: { name: 'porsiya', g: 100 }, qty: 1 });
  };

  const backFrom = (s: { back: 'home' | 'list' | 'all'; i: number | null }) => setStep(s.back === 'all' && s.i !== null ? { t: 'all', i: s.i } : { t: s.back });

  if (step.t === 'photo') return <PhotoStep s={step.s} pic={pic} onShoot={shoot} onRetry={() => void shoot()} onText={home} />;
  if (step.t === 'like') return <LikeStep name={step.name} onBack={() => backFrom(step)} onAdd={measured} cta={step.i === null && !items.length ? 'Qo‘shish' : 'Tayyor'} onHands={(x) => (setH(x), setStep({ ...step, t: 'hands' }))} />;
  if (step.t === 'hands')
    return (
      <HandsStep
        key={step.name}
        name={step.name}
        start={h}
        top={step.ai ? other(step.i) : null}
        ai={step.ai && step.i !== null ? itemMacro(items[step.i]).kcal : undefined}
        onBack={() => (step.ai ? setStep({ t: 'list' }) : setStep({ ...step, t: 'like' }))}
        onAdd={measured}
        onKeep={() => setStep({ t: 'list' })}
        cta={step.i === null && !items.length ? 'Qo‘shish' : 'Tayyor'}
      />
    );
  if (step.t === 'food') {
    // «Boshqa» orqali tanlangan ovqat ro'yxatdagisining o'rniga tushadi — eski miqdori unga tegishli emas
    const old = step.i !== null && items[step.i].food === step.food ? items[step.i] : undefined;
    return (
      <PortionStep
        key={step.food.id}
        food={step.food}
        init={old}
        top={old ? other(step.i) : null}
        cta={step.i === null && !items.length ? 'Qo‘shish' : 'Tayyor'}
        onBack={() => backFrom(step)}
        onAdd={(unit, qty) => put(step.i, { ...(old?.seen ? { ai: old.ai, seen: old.seen } : {}), name: old ? old.name : step.food.name, food: step.food, unit, qty })}
      />
    );
  }
  if (step.t === 'manual') return <ManualStep onBack={() => setStep({ t: 'all' })} onAdd={(e) => (items.length ? put(null, { name: e.name, food: ownFood(e.name, macroHands(e), e), unit: { name: 'porsiya', g: 100 }, qty: 1 }) : save([e]))} />;
  if (step.t === 'all')
    return (
      <AllStep
        food={food}
        find={(q) => findFoods(index, q)}
        onBack={() => setStep({ t: items.length ? 'list' : 'home' })}
        onPick={(f) => setStep({ t: 'food', i: step.i ?? null, food: f, back: 'all' })}
        onManual={step.i === undefined ? () => setStep({ t: 'manual' }) : undefined}
        onUnknown={(name) => toLike(step.i ?? null, name, 'all')}
      />
    );
  if (step.t === 'list')
    return (
      <ListStep
        items={items}
        setItems={(l) => {
          // tanlab bo'lingan ro'yxatdan hammasi olib tashlansa — oyna yopiladi, tanlov joyida qoladi
          if (!l.length && given) return onClose();
          if (l.length) setItems(l);
          else home();
        }}
        pic={pic}
        ask={ask && items.some((x) => x.seen?.id === ask.id) ? ask : null}
        onAnswer={(on) => {
          const o = ask!.options[on];
          setAsk({ ...ask!, on });
          setItems((l) => l.map((x) => (x.seen?.id === ask!.id ? { ...seenRow(o, x.seen.other, x.seen.qty, ask!.id), ...(x.unit.name === o.unit ? { qty: x.qty } : {}) } : x)));
        }}
        time={<TimeChip at={at} setAt={setAt} />}
        onBack={() => (given ? onClose() : home())}
        onMore={(v) => {
          // «Orqaga» bosilsa ham yo'qolmasin: bosh sahifadagi matnga qo'shiladi
          setText((t) => [t.replace(/[,\s]+$/, ''), v.trim()].filter(Boolean).join(', '));
          count(v);
        }}
        onAll={() => setStep({ t: 'all' })}
        onLike={(i) => toLike(i, items[i].name, 'list')}
        onFood={(i) => openRow(i, items[i])}
        onSave={() => save(items.map(toEntry))}
      />
    );
  return (
    <HomeStep
      text={text}
      setText={setText}
      suggest={(v) => suggestFoods(v, index)}
      time={<TimeChip at={at} setAt={setAt} />}
      food={food}
      photo={ai && <PhotoButton ready={pro && ai.photo > 0} onShoot={shoot} onStop={() => setStep({ t: 'photo', s: pro ? 'limit' : 'pro' })} />}
      onCount={() => count(text)}
      onUsual={(u) => save(u.items.map(({ id: _i, date: _d, at: _a, meal: _m, ...e }) => e))}
      onFood={(f) => {
        setItems([{ name: f.name, food: f, ...defaultPortion(f) }]);
        setStep({ t: 'list' });
      }}
      onAll={() => setStep({ t: 'all' })}
    />
  );
}

/* ---------------- Qismlar ---------------- */

function Back({ onClick }: { onClick: () => void }) {
  return (
    <button className="row gap-6 small muted ea-back" onClick={onClick}>
      <Icon name="left" size={16} /> Orqaga
    </button>
  );
}

/** Yeyilgan vaqti: hozirgi vaqt qo'yilgan, bosilsa — telefonning o'z vaqt tanlagichi */
function TimeChip({ at, setAt }: { at: string; setAt: (v: string) => void }) {
  return (
    <span className="ea-time num">
      <Icon name="clock" size={18} /> {at}
      <input
        type="time"
        value={at}
        aria-label="Qachon yedingiz"
        onChange={(e) => isClock(e.target.value) && setAt(e.target.value)}
        onClick={(e) => {
          // kompyuterda maydonning istalgan joyi bosilsa ham ochilsin
          try {
            e.currentTarget.showPicker?.();
          } catch {
            /* eski brauzer: maydonning o'zi ochiladi */
          }
        }}
      />
    </span>
  );
}

function Thumb({ f, className, size = 26 }: { f?: FoodItem; className: string; size?: number }) {
  return (
    <FoodImg
      className={className}
      src={f && imgOf(f)}
      fallback={
        <span className={`${className} ea-emo`} aria-hidden="true">
          <FoodIcon name={f ? foodIcon(f) : 'pot'} size={size} />
        </span>
      }
    />
  );
}

/** «Rasm»: telefonning o'z kamerasi yoki galereyasi ochiladi. Limit tugagan yoki Pro emas — sababi ko'rsatiladi */
function PhotoButton({ ready, onShoot, onStop }: { ready: boolean; onShoot: (f: File) => void; onStop: () => void }) {
  const inner = (
    <>
      <Icon name="camera" size={22} />
      <span className="ea-cam-t">Rasm</span>
    </>
  );
  if (!ready)
    return (
      <button className="ea-cam" onClick={onStop} aria-label="Ovqatni rasmga olish">
        {inner}
      </button>
    );
  return (
    <label className="ea-cam">
      {inner}
      <PhotoInput onShoot={onShoot} />
    </label>
  );
}

function PhotoInput({ onShoot }: { onShoot: (f: File) => void }) {
  return (
    <input
      type="file"
      accept="image/*"
      aria-label="Ovqatni rasmga olish"
      onChange={(e) => {
        const f = e.target.files?.[0];
        // xuddi shu rasm qayta tanlansa ham ishlasin
        e.target.value = '';
        if (f) onShoot(f);
      }}
    />
  );
}

const PHOTO_TEXT: Record<Exclude<PhotoState, 'wait' | 'pro'>, { title: string; text: string; cta?: string }> = {
  blurry: { title: 'Rasm xira chiqdi', text: 'Yorug‘roq joyda, tepadan qayta oling. Bu rasm hisobga kirmadi.', cta: 'Qayta olish' },
  no_food: { title: 'Ovqat ko‘rinmadi', text: 'Ovqatni yaqinroqdan, tepadan oling. Bu rasm hisobga kirmadi.', cta: 'Qayta olish' },
  bad: { title: 'Rasm ochilmadi', text: 'Boshqa rasm tanlang yoki yozib kiriting.', cta: 'Boshqa rasm' },
  fail: { title: 'AI javob bermadi', text: 'Birozdan keyin qayta urining yoki yozib kiriting. Bu rasm hisobga kirmadi.' },
  limit: { title: 'Bugungi rasmlar tugadi', text: 'Ertaga yana olasiz. Hozir yozib kiriting: u bepul.' },
};

/** Rasmdan hisoblash: kutish va bo'lmagan holatlar (natija — «Shularni yedingiz» ro'yxati) */
function PhotoStep({ s, pic, onShoot, onRetry, onText }: { s: PhotoState; pic: string; onShoot: (f: File) => void; onRetry: () => void; onText: () => void }) {
  if (s === 'wait')
    return (
      <div className="stack gap-12">
        <h3 className="title ea-title ea-first" role="status">
          AI qarayapti
        </h3>
        <div className="ea-photo big">
          {pic && <img src={pic} alt="Siz olgan rasm" />}
          <span className="ea-scan" aria-hidden="true" />
        </div>
        <p className="muted">Rasm AI xizmatiga yuboriladi, ilovada saqlanmaydi.</p>
        <button className="btn btn-secondary btn-block ea-cta" onClick={onText}>
          Bekor qilish
        </button>
      </div>
    );
  if (s === 'pro')
    return (
      <div className="stack gap-12">
        <h3 className="title ea-title ea-first">Rasmdan hisoblash</h3>
        <div className="ea-photo big" aria-hidden="true">
          <img src={foodImg('manti') ?? ''} alt="" style={{ objectPosition: '50% 26%' }} crossOrigin="anonymous" />
          <span className="ea-pt" style={{ left: '33%', top: '48%' }}>
            1
          </span>
          <span className="ea-pt" style={{ left: '75%', top: '10%' }}>
            2
          </span>
        </div>
        <div className="row gap-8">
          <span className="ea-pro">Pro</span>
          <span className="muted">Kuniga 3 ta rasm</span>
        </div>
        <p className="muted">Ovqatni rasmga olasiz, AI nima va qancha ekanini taxmin qiladi. Yozib kiritish bepul.</p>
        <Link className="btn btn-primary btn-block ea-cta" to="/premium?f=photoAi">
          Pro’ni ko‘rish
        </Link>
        <button className="ea-link" onClick={onText}>
          Yozib kiritaman
        </button>
      </div>
    );
  const x = PHOTO_TEXT[s];
  return (
    <div className="stack gap-12">
      <h3 className="title ea-title ea-first" role="status">
        {x.title}
      </h3>
      {pic && s !== 'bad' && s !== 'limit' && (
        <div className="ea-photo big dim">
          <img src={pic} alt="Siz olgan rasm" />
        </div>
      )}
      <p className="muted">{x.text}</p>
      {x.cta ? (
        <label className="btn btn-primary btn-block ea-cta ea-again">
          <Icon name="camera" size={22} /> {x.cta}
          <PhotoInput onShoot={onShoot} />
        </label>
      ) : (
        <button className="btn btn-primary btn-block ea-cta" onClick={s === 'fail' ? onRetry : onText}>
          {s === 'fail' ? 'Qayta urinish' : 'Yozib kiritaman'}
        </button>
      )}
      {s !== 'limit' && (
        <button className="ea-link" onClick={onText}>
          Yozib kiritaman
        </button>
      )}
    </div>
  );
}

function HomeStep({
  text,
  setText,
  suggest,
  time,
  photo,
  food,
  onCount,
  onUsual,
  onFood,
  onAll,
}: {
  text: string;
  setText: (v: string) => void;
  suggest: (v: string) => { name: string; text: string }[];
  time: ReactNode;
  photo: ReactNode;
  food: FoodEntry[];
  onCount: () => void;
  onUsual: (u: UsualFood) => void;
  onFood: (f: FoodItem) => void;
  onAll: () => void;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const mine = useMemo(() => usualFoods(food), [food]);
  const rest = useMemo(() => {
    const had = new Set(mine.flatMap((u) => u.items.map((e) => e.foodId)));
    return mine.length < 3 ? DEFAULT_QUICK.filter((id) => !had.has(id) && ANY_MAP[id]).slice(0, mine.length ? 3 : 6).map((id) => ANY_MAP[id]) : [];
  }, [mine]);
  const hints = useMemo(() => (text.trim().length > 1 ? suggest(text) : []), [text, suggest]);
  // maydon matnga qarab o'sadi (3 qatorgacha)
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 100)}px`;
  }, [text]);
  const go = () => (text.trim() ? onCount() : ref.current?.focus());
  return (
    <div className="stack gap-12">
      <h3 className="title ea-title ea-first">Nima yedingiz?</h3>
      <div className="ea-field">
        <textarea
          ref={ref}
          rows={1}
          value={text}
          placeholder="2 ta somsa, yarim non, ko‘k choy"
          aria-label="Nima yedingiz? Oddiy gap bilan yozing"
          enterKeyHint="go"
          autoCapitalize="sentences"
          onChange={(e) => setText(e.target.value.replace(/\n/g, ', '))}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
              e.preventDefault();
              go();
            }
          }}
        />
        <div className="row between gap-8">
          {time}
          {photo}
          <button className={`btn ea-go ${text.trim() ? 'btn-primary' : 'btn-secondary'}`} onClick={go}>
            Hisoblash
          </button>
        </div>
      </div>
      {hints.length > 0 && (
        <div className="ea-hints" role="group" aria-label="Takliflar">
          {hints.map((x) => (
            <button
              key={x.text}
              onClick={() => {
                setText(`${x.text}, `);
                ref.current?.focus();
              }}
            >
              {x.name}
            </button>
          ))}
        </div>
      )}
      {mine.length > 0 && (
        <section className="stack gap-8">
          <b className="ea-label">O‘zingiz yeydiganlar</b>
          <div className="ea-grid">
            {mine.map((u) => {
              const best = [...u.items].sort((a, b) => b.kcal - a.kcal).map((e) => (e.foodId ? ANY_MAP[e.foodId] : undefined));
              const f = best.find((x) => x && imgOf(x)) ?? best[0];
              const name = u.items.map((e, i) => (i ? shortName(e.name).toLowerCase() : shortName(e.name))).join(', ');
              return (
                <button key={u.key} className="ea-tile" onClick={() => onUsual(u)} aria-label={`${name}, ${u.kcal} kkal: qo‘shish`}>
                  <Thumb f={f} className="ea-pic" size={34} />
                  <b>{name}</b>
                  <span className="num">{fmtKcal(u.kcal)} kkal</span>
                </button>
              );
            })}
          </div>
        </section>
      )}
      {rest.length > 0 && (
        <section className="stack gap-8">
          <b className="ea-label">Ko‘p yeyiladigan</b>
          <div className="ea-grid">
            {rest.map((f) => (
              <button key={f.id} className="ea-tile" onClick={() => onFood(f)}>
                <Thumb f={f} className="ea-pic" size={34} />
                <b>{shortName(f.name)}</b>
                <span className="num">{fmtKcal(itemMacro({ name: '', food: f, ...defaultPortion(f) }).kcal)} kkal</span>
              </button>
            ))}
          </div>
        </section>
      )}
      <button className="ea-row" onClick={onAll}>
        <Icon name="list" size={22} />
        <span className="grow">Tayyor taomlar ro‘yxati</span>
        <Icon name="right" size={18} />
      </button>
    </div>
  );
}

function ListStep({
  items,
  setItems,
  pic,
  ask,
  onAnswer,
  time,
  onBack,
  onMore,
  onAll,
  onLike,
  onFood,
  onSave,
}: {
  items: Row[];
  setItems: (l: Row[]) => void;
  pic: string;
  ask: { q: string; options: { label: string }[]; on: number } | null;
  onAnswer: (i: number) => void;
  time: ReactNode;
  onBack: () => void;
  onMore: (v: string) => void;
  onAll: () => void;
  onLike: (i: number) => void;
  onFood: (i: number) => void;
  onSave: () => void;
}) {
  const [more, setMore] = useState('');
  const kcal = items.reduce((a, i) => a + itemMacro(i).kcal, 0);
  const waiting = items.some((i) => i.wait);
  const unknown = items.findIndex((i) => !i.food && !i.wait);
  const addMore = () => {
    onMore(more);
    setMore('');
  };
  const set = (i: number, qty: number) => {
    fx(qty > 0 ? 'tap' : 'remove');
    setItems(qty > 0 ? items.map((x, k) => (k === i ? { ...x, qty } : x)) : items.filter((_, k) => k !== i));
  };
  return (
    <div className="stack gap-12">
      <Back onClick={onBack} />
      <div className="row between gap-8 wrap">
        <h3 className="title ea-title">Shularni yedingiz</h3>
        {time}
      </div>
      {pic && (
        <div className="ea-photo">
          <img src={pic} alt="Siz olgan rasm" />
        </div>
      )}
      {pic && !ask && items.some((i) => i.seen) && (
        <p className="ea-note">
          <Icon name="spark" size={22} /> AI taxmini. Xato bo‘lsa, to‘g‘rilang.
        </p>
      )}
      {ask && (
        <div className="ea-q" role="radiogroup" aria-label={ask.q}>
          <b>{ask.q}</b>
          <div>
            {ask.options.map((o, i) => (
              <button key={o.label} role="radio" aria-checked={ask.on === i} className={ask.on === i ? 'on' : ''} onClick={() => (fx('tap'), onAnswer(i))}>
                {o.label}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="ea-list">
        {items.map((it, i) => {
          const s = stepOf(it);
          const label = amountLabel(it.qty, it.unit);
          const about = it.ai && it.food?.id.startsWith(OWN) ? '≈ ' : '';
          const why = it.wait ? 'AI hisoblayapti' : it.over ? 'Bugungi AI tugadi' : 'Ro‘yxatda yo‘q';
          return (
            <div key={`${i}-${it.name}`} className="ea-item">
              <button className="ea-item-main" onClick={() => (it.food ? onFood(i) : onLike(i))} aria-label={it.food ? `${it.name}, ${label}, ${about}${itemMacro(it).kcal} kkal: aniqroq o‘lchash` : `${it.name}: ${why.toLowerCase()}, o‘lchash`}>
                <Thumb f={it.food} className="ea-thumb" />
                <span className="stack" style={{ gap: 2, minWidth: 0 }}>
                  <b>{shortName(it.name)}</b>
                  {it.food ? (
                    <span className="num">
                      {label} · {about ? about + fmtKcal(itemMacro(it).kcal) : itemMacro(it).kcal} kkal
                    </span>
                  ) : (
                    !it.wait && <span className="ea-ask">{why}</span>
                  )}
                  {(it.wait || it.ai === 'text') && (
                    <span className="ea-ai" role={it.wait ? 'status' : undefined}>
                      <Icon name="spark" size={18} /> {it.wait ? why : 'AI taxmini'}
                    </span>
                  )}
                </span>
              </button>
              {it.food ? (
                <div className="ea-qty" role="group" aria-label={`${it.name} miqdori`}>
                  <button onClick={() => set(i, it.qty - s)} aria-label={it.qty > s ? 'Kamroq' : `${it.name}: olib tashlash`}>
                    <Icon name={it.qty > s ? 'minus' : 'x'} size={18} />
                  </button>
                  <b className="num">{it.unit.g === 1 ? Math.round(it.qty) : (it.qty * 4) % 1 ? String(Math.round(it.qty * 100) / 100).replace('.', ',') : fmtQty(it.qty)}</b>
                  <button onClick={() => set(i, it.qty + s)} aria-label="Ko‘proq">
                    <Icon name="plus" size={18} />
                  </button>
                </div>
              ) : it.wait ? (
                <span className="ea-load" aria-hidden="true" />
              ) : (
                <span className="row gap-4">
                  <button className="btn btn-secondary ea-measure" onClick={() => onLike(i)}>
                    O‘lchash
                  </button>
                  <button className="icon-btn" onClick={() => set(i, 0)} aria-label={`${it.name}: olib tashlash`}>
                    <Icon name="x" size={18} />
                  </button>
                </span>
              )}
            </div>
          );
        })}
      </div>
      <form
        className="ea-more"
        onSubmit={(e) => {
          e.preventDefault();
          if (more.trim()) addMore();
        }}
      >
        <input className="input" value={more} onChange={(e) => setMore(e.target.value)} placeholder="Yana nima yedingiz?" aria-label="Yana nima yedingiz?" enterKeyHint="done" />
        <button type={more.trim() ? 'submit' : 'button'} className="icon-btn" onClick={more.trim() ? undefined : onAll} aria-label={more.trim() ? 'Ro‘yxatga qo‘shish' : 'Tayyor taomlar ro‘yxati'}>
          <Icon name={more.trim() ? 'plus' : 'list'} size={20} />
        </button>
      </form>
      {/* yozilib, qo'shilmay qolgan ovqat yo'qolmasin; notanish ovqat — avval o'lchanadi */}
      <button className="btn btn-primary btn-block ea-cta" disabled={waiting && !more.trim()} onClick={() => (more.trim() ? addMore() : unknown >= 0 ? onLike(unknown) : onSave())}>
        {waiting && !more.trim() ? (
          <>
            <Icon name="plus" size={20} /> Qo‘shish
          </>
        ) : more.trim() || unknown >= 0 ? (
          <span className="ellipsis">{more.trim() ? 'Hisoblash' : `${items[unknown].name}: o‘lchash`}</span>
        ) : (
          <>
            <Icon name="plus" size={20} /> Qo‘shish · ≈ {fmtKcal(kcal)} kkal
          </>
        )}
      </button>
    </div>
  );
}

function LikeStep({ name, cta, onBack, onAdd, onHands }: { name: string; cta: string; onBack: () => void; onAdd: (h: Hands) => void; onHands: (h: Hands) => void }) {
  const [like, setLike] = useState<number | null>(null);
  const [size, setSize] = useState(1);
  const h: Hands = like === null ? [0, 0, 0, 0] : mulHands(LIKE[like].h, SIZES[size].k);
  return (
    <div className="stack gap-12">
      <Back onClick={onBack} />
      <h3 className="title ea-title">{name}</h3>
      <b className="ea-label">Qaysi biriga o‘xshaydi?</b>
      <div className="ea-grid" role="radiogroup" aria-label="Qaysi biriga o‘xshaydi?">
        {LIKE.map((x, i) => (
          <button key={x.name} className={`ea-tile ${like === i ? 'on' : ''}`} role="radio" aria-checked={like === i} onClick={() => (fx('tap'), setLike(i))}>
            <Thumb f={ANY_MAP[x.img]} className="ea-pic" size={34} />
            <b>{x.name}</b>
          </button>
        ))}
      </div>
      <b className="ea-label">Qancha yedingiz?</b>
      <div className="ea-grid" role="radiogroup" aria-label="Qancha yedingiz?">
        {SIZES.map((x, i) => (
          <button key={x.name} className={`ea-tile ea-size ${size === i ? 'on' : ''}`} role="radio" aria-checked={size === i} onClick={() => (fx('tap'), setSize(i))}>
            <FoodIcon name="bowl" size={x.icon} />
            <b>{x.name}</b>
          </button>
        ))}
      </div>
      <button className="btn btn-primary btn-block ea-cta" disabled={like === null} onClick={() => onAdd(h)}>
        {like === null ? 'O‘xshashini tanlang' : `${cta} · ≈ ${fmtKcal(Math.round(handsMacro(h).kcal / 10) * 10)} kkal`}
      </button>
      <button className="ea-link" onClick={() => onHands(h)}>
        Aniqroq: qo‘l bilan o‘lchash
      </button>
    </div>
  );
}

/** ai — AI hisoblagan kaloriya: odam hech narsani o'zgartirmasa, shu qoladi (onKeep); bittasini o'zgartirsa, qolganlari AI aytganicha turadi */
function HandsStep({ name, start, cta, ai, top, onBack, onAdd, onKeep }: { name: string; start: Hands; cta: string; ai?: number; top?: ReactNode; onBack: () => void; onAdd: (h: Hands) => void; onKeep: () => void }) {
  const veg = useStore((s) => !!s.profile?.dietPrefs.vegetarian);
  const [h, setH] = useState<Hands>(() => (ai === undefined ? (start.map((n, i) => nearest(n, i)) as Hands) : start));
  // «2 kosa» 3 mushtdan ko'p bo'lishi mumkin: oxirgi tugma — AI aytgani
  const [opts] = useState(() => start.map((n) => (ai !== undefined && n > 3.5 ? [...HAND_OPTS.slice(0, -1), Math.round(n)] : HAND_OPTS)));
  const [same, setSame] = useState(ai !== undefined);
  const kcal = same ? ai! : handsMacro(h).kcal;
  return (
    <div className="stack gap-12">
      <Back onClick={onBack} />
      <div className="stack gap-4">
        <h3 className="title ea-title">{name}</h3>
        {ai === undefined ? (
          <p className="muted">Qo‘lingiz bilan o‘lchang, taxminan yetadi.</p>
        ) : (
          <p className="ea-note">
            <Icon name="spark" size={22} /> AI shunday taxmin qildi. Xatosini to‘g‘rilang.
          </p>
        )}
      </div>
      {top}
      <div className="ea-hands">
        {(veg ? HAND_FOODS_VEG : HAND_FOODS).map((label, i) => (
          <div key={label} className="ea-hand">
            <Thumb f={ANY_MAP[veg && !i ? 'tvorog' : HAND_IMG[i]]} className="ea-hand-pic" />
            <div className="stack gap-6" style={{ minWidth: 0 }}>
              <div className="row between gap-8">
                <b>{label}</b>
                <span className="row gap-6 muted">
                  <HandIcon i={i} size={22} /> {HAND_NAMES[i]}
                </span>
              </div>
              <div className="ea-opts" role="radiogroup" aria-label={`${label}, ${HAND_NAMES[i]}`}>
                {opts[i].map((n) => {
                  const on = nearest(h[i], i, opts[i]) === n;
                  return (
                    <button key={n} role="radio" aria-checked={on} className={on ? 'on' : ''} onClick={() => (fx('tap'), !on && (setSame(false), setH(h.map((x, k) => (k === i ? n : x)) as Hands)))}>
                      {n ? fmtQty(n) : 'yo‘q'}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
      </div>
      <button className="btn btn-primary btn-block ea-cta" disabled={!kcal && !same} onClick={() => (same ? onKeep() : onAdd(h))}>
        {kcal || same ? `${cta} · ≈ ${fmtKcal(Math.round(kcal / 10) * 10)} kkal` : 'Qancha yeganingizni tanlang'}
      </button>
    </div>
  );
}

/* ---------------- Tayyor taomlar ro'yxati, gramm va qo'lda kiritish ---------------- */

function AllStep({
  food,
  find,
  onBack,
  onPick,
  onManual,
  onUnknown,
}: {
  food: FoodEntry[];
  find: (q: string) => FoodItem[];
  onBack: () => void;
  onPick: (f: FoodItem) => void;
  /** yo'q — ovqat almashtirilmoqda: kaloriyani qo'lda yozish taklif qilinmaydi */
  onManual?: () => void;
  onUnknown: (name: string) => void;
}) {
  const [q, setQ] = useState('');
  const [cats, setCats] = useState<FoodCat[]>([]);
  // so'nggi ishlatilganlar — eng yangisi birinchi
  const recent = useMemo(() => {
    const ids = new Set<string>();
    for (let i = food.length - 1; i >= 0 && ids.size < 8; i--) if (food[i].foodId && ANY_MAP[food[i].foodId!]) ids.add(food[i].foodId!);
    return [...ids].map((id) => ANY_MAP[id]);
  }, [food]);
  const query = q.trim();
  const results = useMemo(() => (query ? find(query) : []), [query, find]);
  return (
    <div className="stack gap-12">
      <Back onClick={onBack} />
      <h3 className="title ea-title">Tayyor taomlar</h3>
      <div style={{ position: 'relative' }}>
        <Icon name="search" size={18} style={{ position: 'absolute', left: 14, top: 16, color: 'var(--text-3)' }} />
        <input className="input" style={{ paddingLeft: 40 }} placeholder="Qidirish: osh, tovuq, qatiq…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Ovqat qidirish" />
      </div>
      {query ? (
        <>
          <FoodList items={results} onPick={onPick} />
          <button className="ea-row" onClick={() => onUnknown(query[0].toUpperCase() + query.slice(1))}>
            <HandIcon i={0} size={22} />
            <span className="grow">{results.length ? `«${query}» boshqa ovqat: o‘lchash` : `«${query}» ro‘yxatda yo‘q: o‘lchash`}</span>
            <Icon name="right" size={18} />
          </button>
        </>
      ) : (
        <>
          {onManual && (
            <button className="ea-row" onClick={onManual}>
              <Icon name="edit" size={22} />
              <span className="grow">Kaloriyani o‘zim yozaman</span>
              <Icon name="right" size={18} />
            </button>
          )}
          {recent.length > 0 && (
            <div className="stack gap-6">
              <span className="eyebrow">So‘nggi</span>
              <FoodList items={recent} onPick={onPick} />
            </div>
          )}
          {(Object.keys(FOOD_CATS) as FoodCat[]).map((cat) => (
            <details key={cat} className="food-cat" onToggle={(e) => e.currentTarget.open && setCats((l) => (l.includes(cat) ? l : [...l, cat]))}>
              <summary>
                <span>{FOOD_CATS[cat]}</span>
                <Icon name="down" size={16} />
              </summary>
              {cats.includes(cat) && <FoodList items={ANY_FOODS.filter((f) => f.cat === cat)} onPick={onPick} />}
            </details>
          ))}
        </>
      )}
    </div>
  );
}

function FoodList({ items, onPick }: { items: FoodItem[]; onPick: (f: FoodItem) => void }) {
  return (
    <div className="stack" style={{ gap: 0 }}>
      {items.map((f) => {
        const d = defaultPortion(f);
        const g = d.qty * d.unit.g;
        const v = portion(f, g);
        return (
          <button key={f.id} className="row gap-12 food-row" onClick={() => onPick(f)}>
            <Thumb f={f} className="recipe-ico food-img" size={22} />
            <span className="stack grow" style={{ gap: 2, minWidth: 0, textAlign: 'left' }}>
              <span className="small strong">{f.name}</span>
              <span className="tiny faint num">
                {amountLabel(d.qty, d.unit)}
                {f.noGram || d.unit.g === 1 ? '' : ` (${Math.round(g)} g)`} · oqsil {fmtG(v.p)} g
              </span>
            </span>
            <span className="small num" style={{ flex: 'none' }}>
              <b>{v.kcal}</b> <span className="faint">kkal</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

function PortionStep({ food, init, top, cta, onBack, onAdd }: { food: FoodItem; init?: MealItem; top?: ReactNode; cta: string; onBack: () => void; onAdd: (unit: { name: string; g: number }, qty: number) => void }) {
  const first = init ?? { ...defaultPortion(food) };
  const units = foodUnits(food);
  // yozuvdagi o'lchov bazada bo'lmasa («2 kosa osh») — u ham tanlovda turadi
  if (!units.some((u) => u.name === first.unit.name && u.g === first.unit.g)) units.unshift(first.unit);
  const [unit, setUnit] = useState(first.unit);
  const [qty, setQty] = useState(first.qty);
  const isGram = unit.g === 1;
  const v = portion(food, Math.round(qty * unit.g));
  return (
    <div className="stack gap-16">
      <Back onClick={onBack} />
      <div>
        <h3 className="title ea-title">{food.name}</h3>
        {top && <div className="mt-12">{top}</div>}
        <p className="tiny faint num mt-4">
          {food.noGram ? '1 porsiya' : '100 g'}: {Math.round(food.kcal)} kkal · oqsil {fmtG(food.p)} g · uglevod {fmtG(food.c)} g · yog‘ {fmtG(food.f)} g
          {giShort(food)}
        </p>
      </div>
      {/* birlik bitta bo‘lsa (retsept — faqat porsiya) tanlov ko‘rsatilmaydi */}
      {units.length > 1 && (
        <div className="row wrap gap-6" role="radiogroup" aria-label="O‘lchov birligi">
          {units.map((u) => (
            <button
              key={`${u.name}-${u.g}`}
              role="radio"
              aria-checked={unit.name === u.name && unit.g === u.g}
              className={`chip sm ${unit.name === u.name && unit.g === u.g ? 'on' : ''}`}
              onClick={() => {
                setUnit(u);
                setQty(u.g === 1 ? Math.round((qty * unit.g) / 10) * 10 || 100 : 1);
              }}
            >
              {u.g === 1 ? (u.name === 'ml' ? 'ml' : 'gramm') : `${qtyLabel(1, u.name)} · ${Math.round(u.g)} g`}
            </button>
          ))}
        </div>
      )}
      <Stepper value={qty} onChange={setQty} step={isGram ? 10 : 0.5} min={isGram ? 5 : 0.25} max={isGram ? 3000 : 30} unit={/^\d/.test(unit.name) ? `× ${unit.name.replace('.', ',')}` : unit.name} label="Miqdor" />
      <div className="card tight row between">
        <span className="stack" style={{ gap: 2 }}>
          <span className="tiny muted">{amountLabel(qty, unit)}</span>
          <span className="num" style={{ fontSize: 'var(--fs-2xl)', fontWeight: 800 }}>
            {v.kcal} <span className="small muted">kkal</span>
          </span>
        </span>
        <span className="small num" style={{ textAlign: 'right' }}>
          <span style={{ color: MACRO_COLORS.p }}>Oqsil {fmtG(v.p)} g</span>
          <br />
          <span style={{ color: MACRO_COLORS.c }}>Uglevod {fmtG(v.c)} g</span> · <span style={{ color: MACRO_COLORS.f }}>Yog‘ {fmtG(v.f)} g</span>
        </span>
      </div>
      <button className="btn btn-primary btn-block" onClick={() => onAdd(unit, qty)}>
        <Icon name={cta === 'Tayyor' ? 'check' : 'plus'} size={18} /> {cta}
      </button>
    </div>
  );
}

function ManualStep({ onBack, onAdd }: { onBack: () => void; onAdd: (e: NewEntry) => void }) {
  const [name, setName] = useState('');
  const [kcal, setKcal] = useState(300);
  const [p, setP] = useState(0);
  const [c, setC] = useState(0);
  const [f, setF] = useState(0);
  return (
    <div className="stack gap-12">
      <Back onClick={onBack} />
      <h3 className="title ea-title">Qo‘lda kiritish</h3>
      <input className="input" placeholder="Nomi (ixtiyoriy)" value={name} onChange={(e) => setName(e.target.value)} aria-label="Ovqat nomi" />
      <Stepper value={kcal} onChange={setKcal} step={10} min={0} max={5000} unit="kkal" label="Kaloriya" />
      <Stepper value={p} onChange={setP} step={1} min={0} max={300} unit="g oqsil" label="Oqsil" />
      {/* ustma-ust: yonma-yon turganda ikkinchisi («Yog‘») ekrandan chiqib ketardi */}
      <Stepper value={c} onChange={setC} step={5} min={0} max={600} unit="g uglevod" label="Uglevod" />
      <Stepper value={f} onChange={setF} step={1} min={0} max={300} unit="g yog‘" label="Yog‘" />
      <button className="btn btn-primary btn-block" disabled={kcal <= 0} onClick={() => onAdd({ name: name.trim() || NO_NAME, kcal, p, f, c })}>
        <Icon name="plus" size={18} /> Qo‘shish
      </button>
    </div>
  );
}
