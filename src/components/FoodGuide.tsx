// «Taomlar» bo‘limi qismlari: milliy taom oynasi (kaloriya kunlik me’yorga nisbatan, «Yengil / O‘rtacha / Og‘ir»,
// yengilroq qilish maslahatlari, «Yedim» paneli) va mahsulotlar tarkibi (oqsil/uglevod/yog‘) hamda glikemik indeks — manbalari bilan.
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { type DishView } from '../data/dishes';
import { dishWeight, lighterTips, WEIGHT_TEXT } from '../data/foodCatalog';
import type { FoodIconName } from '../data/foodIcons';
import { foodImg } from '../data/foodImages';
import { qtyLabel } from '../data/quickFoods';
import { FOOD_CATS, FOOD_DB, normalize, portion, type FoodCat, type FoodItem } from '../data/foods';
import { GI_COLOR, GI_LABEL, energySplit, giFor, giLevel, glycemicLoad } from '../data/glycemic';
import { RECIPE_MAP, RECIPE_PREFIX, fmtQty, type MealSlot } from '../data/recipes';
import { whenEaten } from '../engine/foodDay';
import type { NutritionPlan } from '../engine/nutrition';
import { fmtG } from '../engine/plate';
import { isoDate } from '../lib/date';
import { useStore } from '../store/useStore';
import { MACRO_COLORS } from './charts';
import { EatBar } from './EatBar';
import { FoodThumb } from './FoodDiary';
import { RecipeSheet } from './Recipes';
import { FoodIcon } from './ui/FoodIcon';
import { FoodImg, useFoodSrc } from './FoodImg';
import { Icon } from './ui/Icon';
import { Note } from './ui/Fold';
import { Sheet } from './ui/Sheet';
import { fx } from '../lib/fx';

const uid = () => Math.random().toString(36).slice(2, 10);
const PAGE = 15;

/** Tez yurish (~5,5 km/soat, 4,3 MET — Ainsworth 2011) bilan shuncha kaloriya necha daqiqada sarflanadi */
function walkMinutes(kcal: number, kg: number): string {
  const perMin = (4.3 * 3.5 * kg) / 200;
  const m = Math.round(kcal / perMin);
  if (m < 60) return `${m} daqiqa`;
  const h = Math.floor(m / 60);
  const r = Math.round((m % 60) / 5) * 5;
  return r ? `${h} soat ${r} daqiqa` : `${h} soat`;
}

/** Kaloriya ulushi chizig‘i: oqsil · uglevod · yog‘ */
function SplitBar({ f, height = 6 }: { f: Pick<FoodItem, 'p' | 'c' | 'f'>; height?: number }) {
  const s = energySplit(f);
  return (
    <span className="split-bar" style={{ height }} aria-hidden="true">
      <i style={{ width: `${s.p}%`, background: MACRO_COLORS.p }} />
      <i style={{ width: `${s.c}%`, background: MACRO_COLORS.c }} />
      <i style={{ width: `${s.f}%`, background: MACRO_COLORS.f }} />
    </span>
  );
}

function SplitText({ f }: { f: Pick<FoodItem, 'p' | 'c' | 'f'> }) {
  const s = energySplit(f);
  return (
    <span className="tiny num">
      <span style={{ color: MACRO_COLORS.p }}>oqsil {s.p}%</span> · <span style={{ color: MACRO_COLORS.c }}>uglevod {s.c}%</span> · <span style={{ color: MACRO_COLORS.f }}>yog‘ {s.f}%</span>
    </span>
  );
}

function GiBadge({ food }: { food: FoodItem }) {
  const g = giFor(food);
  if (g.kind !== 'gi') return <span className="gi-badge none">{g.kind === 'lowcarb' ? 'GI —' : 'GI ?'}</span>;
  const lv = giLevel(g.info.gi);
  return (
    <span className="gi-badge" style={{ color: GI_COLOR[lv], borderColor: GI_COLOR[lv] }} aria-label={`Glikemik indeks ${g.info.gi}, ${GI_LABEL[lv]}`}>
      GI {g.info.gi}
    </span>
  );
}

function Thumb({ id, icon }: { id: string; icon: FoodIconName }) {
  return (
    <FoodImg
      className="recipe-ico food-img"
      src={foodImg(id)}
      fallback={
        <span className="recipe-ico" aria-hidden="true">
          <FoodIcon name={icon} size={22} />
        </span>
      }
    />
  );
}

/** meal — qaysi mahalga yozilishi (berilmasa yoki null — hozirgi vaqt bilan) */
export function DishSheet({ dish, np, meal, onClose }: { dish: DishView | null; np: NutritionPlan; meal?: MealSlot | null; onClose: () => void }) {
  return (
    <Sheet open={!!dish} onClose={onClose} label={dish?.food.name ?? 'Taom'}>
      {dish && <DishBody key={dish.id} d={dish} np={np} meal0={meal} />}
    </Sheet>
  );
}

const PORTIONS = [0.5, 1, 1.5, 2];

function DishBody({ d, np, meal0 }: { d: DishView; np: NutritionPlan; meal0?: MealSlot | null }) {
  const kg = useStore((s) => s.profile?.weightKg ?? 75);
  const addFood = useStore((s) => s.addFood);
  const [k, setK] = useState(1);
  const [meal, setMeal] = useState<MealSlot | null>(meal0 ?? null);
  const [added, setAdded] = useState(false);
  const [recipe, setRecipe] = useState(false);
  const g = Math.round(d.unit.g * k);
  const v = portion(d.food, g);
  const light = d.light ? RECIPE_MAP[d.light] : null;
  const share = v.kcal / np.kcal;
  const [hero, heroBad] = useFoodSrc(foodImg(d.id, 'big'));
  const weight = dishWeight(d);
  const tips = lighterTips(d);
  // «½ kosa»; sonli o'lchovda («5 dona») son ko'paytiriladi — «7,5 dona»
  const qty = (p: number) => (/^\d/.test(d.unit.name) ? qtyLabel(p, d.unit.name) : `${fmtQty(p)} ${d.unit.name}`);
  return (
    <div className="stack gap-16">
      {hero && <img className="food-hero" src={hero} alt={d.food.name} decoding="async" crossOrigin="anonymous" onError={heroBad} />}
      {/* rasm yo'q bo'lsa nom tepaga chiqadi — yopish tugmasi ostiga kirmasin */}
      <div className="row gap-12" style={hero ? undefined : { paddingRight: 40 }}>
        {!hero && <Thumb id={d.id} icon={d.icon} />}
        <div className="stack" style={{ gap: 4 }}>
          <span className={`weight-tag ${weight}`}>
            <i />
            {WEIGHT_TEXT[weight].name} taom · {WEIGHT_TEXT[weight].hint}
          </span>
          <h3 className="title">{d.food.name}</h3>
          <span className="tiny muted">
            {qty(k)} · {g} g
          </span>
        </div>
      </div>

      <div className="card tight stack gap-10">
        <div className="row between" style={{ alignItems: 'flex-end' }}>
          <span className="num" style={{ fontSize: 'var(--fs-2xl)', fontWeight: 800 }}>
            {v.kcal} <span className="small muted">kkal</span>
          </span>
          <span className="small num" style={{ textAlign: 'right' }}>
            <span style={{ color: MACRO_COLORS.p }}>Oqsil {Math.round(v.p)} g</span>
            <br />
            <span style={{ color: MACRO_COLORS.c }}>Uglevod {Math.round(v.c)} g</span> · <span style={{ color: MACRO_COLORS.f }}>Yog‘ {Math.round(v.f)} g</span>
          </span>
        </div>
        <SplitBar f={d.food} height={8} />
        <span className="tiny muted">
          Kaloriya ulushi: <SplitText f={d.food} />
        </span>
      </div>

      <div className="stack gap-6">
        <div className="row between small">
          <span className="muted">Kunlik me’yoringizdan</span>
          <b className="num">{Math.round(share * 100)}%</b>
        </div>
        <span className="share-bar" style={{ height: 8 }} aria-hidden="true">
          <i style={{ width: `${Math.min(100, share * 100)}%`, background: share > 0.35 ? 'var(--yellow)' : 'var(--accent)' }} />
        </span>
        <span className="tiny muted row gap-6">
          <Icon name="flame" size={14} /> Shuncha energiya — taxminan {walkMinutes(v.kcal, kg)} tez yurish
        </span>
      </div>

      <div className="notice info">
        <Icon name="info" />
        <span>{d.tip}</span>
      </div>

      {tips.length > 0 && (
        <section className="stack gap-8">
          <b>Yengilroq qilish</b>
          <div className="stack gap-6">
            {tips.map((t, i) => (
              <div key={t.text} className="lighter-tip">
                <span className="num">{i + 1}</span>
                <span className="grow">{t.text}</span>
                <em className="num">{t.effect}</em>
              </div>
            ))}
          </div>
        </section>
      )}

      {light && (
        <button className="card tight row gap-12" style={{ textAlign: 'left', width: '100%' }} onClick={() => setRecipe(true)}>
          <Thumb id={RECIPE_PREFIX + light.id} icon={light.icon} />
          <span className="grow stack" style={{ gap: 2, minWidth: 0 }}>
            <span className="tiny" style={{ color: 'var(--accent)' }}>
              Yengil varianti — retsept
            </span>
            <span className="small strong ellipsis">{light.name}</span>
            <span className="tiny muted num">
              {light.kcal} kkal · oqsil {Math.round(light.p)} g
            </span>
          </span>
          <Icon name="right" size={16} style={{ color: 'var(--text-3)', flex: 'none' }} />
        </button>
      )}

      <EatBar
        options={PORTIONS.map((p) => qty(p))}
        index={PORTIONS.indexOf(k)}
        setIndex={(i) => setK(PORTIONS[i])}
        kcal={v.kcal}
        meal={meal}
        setMeal={setMeal}
        added={added}
        onAdd={() => {
          fx('add');
          addFood({ id: uid(), date: isoDate(), ...whenEaten(meal), foodId: d.id, name: d.food.name, g, label: qty(k), ...v });
          setAdded(true);
        }}
      />
      {light && <RecipeSheet recipe={recipe ? light : null} meal={meal} onClose={() => setRecipe(false)} />}
    </div>
  );
}

/* ---------------- Mahsulotlar: tarkib va GI ---------------- */

type ProdSort = 'name' | 'protein' | 'kcal' | 'gi';
const PROD_CATS = (Object.keys(FOOD_CATS) as FoodCat[]).filter((c) => c !== 'recipe' && c !== 'dish');
const PRODUCTS = FOOD_DB.filter((f) => f.cat !== 'dish');

export function ProductList() {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<FoodCat | 'all'>('all');
  const [sort, setSort] = useState<ProdSort>('name');
  const [shown, setShown] = useState(PAGE);
  const [open, setOpen] = useState<FoodItem | null>(null);
  const [gi, setGi] = useState(false);
  const list = useMemo(() => {
    const n = normalize(q);
    const xs = PRODUCTS.filter((f) => (cat === 'all' || f.cat === cat) && (!n || normalize(`${f.name} ${f.alt ?? ''}`).includes(n)));
    if (sort === 'protein') return [...xs].sort((a, b) => b.p / Math.max(1, b.kcal) - a.p / Math.max(1, a.kcal));
    if (sort === 'kcal') return [...xs].sort((a, b) => a.kcal - b.kcal);
    if (sort === 'gi') {
      const v = (f: FoodItem) => {
        const g = giFor(f);
        // avval GI li mahsulotlar (pastdan), keyin uglevodsizlar, oxirida GI noma’lumlar
        return g.kind === 'gi' ? g.info.gi : g.kind === 'lowcarb' ? 500 : 999;
      };
      return [...xs].sort((a, b) => v(a) - v(b));
    }
    return xs;
  }, [q, cat, sort]);
  return (
    <div className="stack gap-12">
      <p className="small muted">100 g dagi tarkib va kaloriyaning qaysi qismi oqsil, uglevod va yog‘dan kelishi. GI — uglevodli mahsulot qondagi qandni qanchalik tez oshirishi.</p>
      <button className="card tight row gap-10" style={{ textAlign: 'left', width: '100%' }} onClick={() => setGi(true)}>
        <span className="row gap-6" style={{ flex: 'none' }}>
          {(['low', 'mid', 'high'] as const).map((l) => (
            <i key={l} className="dot" style={{ background: GI_COLOR[l], width: 10, height: 10 }} />
          ))}
        </span>
        <span className="grow small">
          <b>Glikemik indeks nima?</b> <span className="muted">past ≤ 55 · o‘rta 56–69 · yuqori ≥ 70</span>
        </span>
        <Icon name="right" size={16} style={{ color: 'var(--text-3)', flex: 'none' }} />
      </button>
      <div style={{ position: 'relative' }}>
        <Icon name="search" size={18} style={{ position: 'absolute', left: 14, top: 16, color: 'var(--text-3)' }} />
        <input className="input" style={{ paddingLeft: 40 }} placeholder="Guruch, tovuq, olma…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Mahsulot qidirish" />
      </div>
      <div className="hscroll" role="radiogroup" aria-label="Turkum">
        {(['all', ...PROD_CATS] as (FoodCat | 'all')[]).map((c) => (
          <button key={c} role="radio" aria-checked={cat === c} className={`chip ${cat === c ? 'on' : ''}`} onClick={() => setCat(c)}>
            {c === 'all' ? 'Hammasi' : FOOD_CATS[c]}
          </button>
        ))}
      </div>
      <div className="row wrap gap-6" role="radiogroup" aria-label="Tartib">
        {(
          [
            ['name', 'Turkum bo‘yicha'],
            ['protein', 'Oqsil / kaloriya'],
            ['kcal', 'Kaloriya kam'],
            ['gi', 'GI past'],
          ] as [ProdSort, string][]
        ).map(([k, l]) => (
          <button key={k} role="radio" aria-checked={sort === k} className={`chip sm ${sort === k ? 'on' : ''}`} onClick={() => setSort(k)}>
            {l}
          </button>
        ))}
      </div>
      <span className="tiny muted row wrap gap-8">
        Chiziq — kaloriya qayerdan:
        <span className="row gap-4">
          <i className="dot" style={{ background: MACRO_COLORS.p }} /> oqsil
        </span>
        <span className="row gap-4">
          <i className="dot" style={{ background: MACRO_COLORS.c }} /> uglevod
        </span>
        <span className="row gap-4">
          <i className="dot" style={{ background: MACRO_COLORS.f }} /> yog‘
        </span>
      </span>
      <div className="card flush" style={{ padding: '0 16px' }}>
        {list.slice(0, shown).map((f) => (
          <button key={f.id} className="recipe-row" onClick={() => setOpen(f)}>
            <FoodThumb f={f} />
            <span className="grow stack" style={{ gap: 4, minWidth: 0, textAlign: 'left' }}>
              <span className="small strong ellipsis">{f.name}</span>
              <span className="tiny muted num">
                100 g: <b style={{ color: 'var(--text)' }}>{f.kcal} kkal</b> · <span style={{ color: MACRO_COLORS.p }}>oqsil {fmtG(f.p)} g</span> · uglevod {fmtG(f.c)} g · yog‘ {fmtG(f.f)} g
              </span>
              <SplitBar f={f} />
            </span>
            <GiBadge food={f} />
          </button>
        ))}
        {!list.length && <p className="small muted" style={{ padding: '16px 0' }}>Topilmadi</p>}
      </div>
      {list.length > shown && (
        <button className="btn btn-secondary btn-sm" style={{ alignSelf: 'center' }} onClick={() => setShown(shown + PAGE)}>
          Yana {Math.min(PAGE, list.length - shown)} ta
        </button>
      )}
      <Note label="Manbalar">
        Tarkib (100 g): USDA FoodData Central. GI: Atkinson, Foster-Powell, Brand-Miller — «International tables of glycemic index and glycemic load values», Diabetes Care, 2008 (glyukoza = 100). Toifalar: ISO 26642:2010.{' '}
        <Link to="/sources" className="strong" style={{ color: 'var(--accent)' }}>
          Barcha manbalar
        </Link>
      </Note>
      <ProductSheet food={open} onClose={() => setOpen(null)} />
      <GiSheet open={gi} onClose={() => setGi(false)} />
    </div>
  );
}

function ProductSheet({ food, onClose }: { food: FoodItem | null; onClose: () => void }) {
  return (
    <Sheet open={!!food} onClose={onClose} label={food?.name ?? 'Mahsulot'}>
      {food && <ProductBody key={food.id} f={food} />}
    </Sheet>
  );
}

function ProductBody({ f }: { f: FoodItem }) {
  const unit = f.units?.[0];
  const pv = unit ? portion(f, unit.g) : null;
  const g = giFor(f);
  const r1 = (n: number) => String(Math.round(n * 10) / 10).replace('.', ',');
  return (
    <div className="stack gap-16">
      <div>
        <span className="eyebrow">{FOOD_CATS[f.cat]}</span>
        <h3 className="title mt-4">{f.name}</h3>
      </div>
      <div className="card tight stack gap-10">
        <div className="row between">
          <span className="small muted">100 g da</span>
          <b className="num">{f.kcal} kkal</b>
        </div>
        <div className="grid-3 small num">
          <span style={{ color: MACRO_COLORS.p }}>
            Oqsil
            <br />
            <b>{r1(f.p)} g</b>
          </span>
          <span style={{ color: MACRO_COLORS.c }}>
            Uglevod
            <br />
            <b>{r1(f.c)} g</b>
          </span>
          <span style={{ color: MACRO_COLORS.f }}>
            Yog‘
            <br />
            <b>{r1(f.f)} g</b>
          </span>
        </div>
        <SplitBar f={f} height={8} />
        <span className="tiny muted">
          Kaloriya ulushi: <SplitText f={f} />
        </span>
        {pv && unit && (
          <span className="tiny muted num">
            {qtyLabel(1, unit.name)} ({unit.g} g): {pv.kcal} kkal · oqsil {fmtG(pv.p)} g · uglevod {fmtG(pv.c)} g · yog‘ {fmtG(pv.f)} g
          </span>
        )}
      </div>

      <div className="card tight stack gap-8">
        <b className="small">Glikemik indeks</b>
        {g.kind === 'gi' ? (
          <>
            <div className="row gap-10">
              <span className="num" style={{ fontSize: 'var(--fs-2xl)', fontWeight: 800, color: GI_COLOR[giLevel(g.info.gi)] }}>{g.info.gi}</span>
              <span className="small">
                <b style={{ color: GI_COLOR[giLevel(g.info.gi)] }}>{GI_LABEL[giLevel(g.info.gi)]}</b>
                <span className="muted"> · ±{g.info.sem}{g.info.as ? ` · jadvalda: ${g.info.as}` : ''}</span>
              </span>
            </div>
            {pv && unit && (
              <span className="small muted">
                {(() => {
                  const gl = glycemicLoad(g.info.gi, pv.c);
                  return (
                    <>
                      Glikemik yuk ({qtyLabel(1, unit.name)}): <b style={{ color: GI_COLOR[gl.level] }}>{gl.gl}</b> — {GI_LABEL[gl.level]}. GY porsiya hajmini ham hisobga oladi.
                    </>
                  );
                })()}
              </span>
            )}
          </>
        ) : g.kind === 'lowcarb' ? (
          <span className="small muted">Uglevod juda kam (100 g da {r1(f.c)} g) — qondagi qandni deyarli oshirmaydi, GI qo‘llanilmaydi.</span>
        ) : (
          <span className="small muted">Bu mahsulot xalqaro GI jadvalining umumiy ro‘yxatida yo‘q — taxminiy raqam yozmaymiz.</span>
        )}
      </div>
      <p className="tiny faint">Manba: tarkib — USDA FoodData Central; GI — Atkinson va boshq., Diabetes Care 2008.</p>
    </div>
  );
}

function GiSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} label="Glikemik indeks">
      <div className="stack gap-12">
        <h3 className="title">Glikemik indeks (GI)</h3>
        <p className="small">Uglevodli mahsulot yeyilgandan keyin 2 soat ichida qondagi qand qanchalik ko‘tarilishini sof glyukoza (= 100) bilan solishtiradi.</p>
        <div className="stack gap-6">
          {(
            [
              ['low', 'Past — 55 va kam', 'qand sekin va bir tekis ko‘tariladi: dukkaklilar, olma, sut, makaron'],
              ['mid', 'O‘rta — 56–69', 'asal, shakar, kartoshka fri'],
              ['high', 'Yuqori — 70 va ko‘p', 'qand tez ko‘tariladi: oq non, oq guruch, qaynatilgan kartoshka, tarvuz'],
            ] as const
          ).map(([l, t, d]) => (
            <div key={l} className="row gap-10" style={{ alignItems: 'flex-start' }}>
              <i className="dot" style={{ background: GI_COLOR[l], width: 12, height: 12, marginTop: 4, flex: 'none' }} />
              <span className="small">
                <b>{t}</b> <span className="muted">— {d}</span>
              </span>
            </div>
          ))}
        </div>
        <p className="small">
          <b>Glikemik yuk (GY)</b> porsiyani ham hisobga oladi: GI × uglevod (g) / 100. Masalan, tarvuzning GI si yuqori (76), lekin 150 g bo‘lakda uglevod atigi ~11 g — GY 9, ya’ni past.
        </p>
        <div className="notice good">
          <Icon name="check" />
          <span className="small">
            Qiziq fakt: to‘liq donli (qora) bug‘doy noni GI si oq nondan deyarli farq qilmaydi (74 va 75). Uning foydasi — tola va to‘qlikda, GI da emas.
          </span>
        </div>
        <p className="small muted">
          Amalda: uglevodni oqsil, yog‘ yoki sabzavot bilan birga yeng — qand sekinroq ko‘tariladi. Go‘sht, tuxum, yog‘ va pishloqda uglevod deyarli yo‘q — ularga GI qo‘llanilmaydi. Qandli diabetda ovqatlanishni shifokor bilan rejalang.
        </p>
        <p className="tiny faint">Manba: Atkinson FS, Foster-Powell K, Brand-Miller JC. Diabetes Care 2008;31:2281–3 (doi 10.2337/dc08-1239); ISO 26642:2010.</p>
      </div>
    </Sheet>
  );
}
