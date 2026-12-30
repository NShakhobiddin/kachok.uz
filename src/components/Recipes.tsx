// Retseptlar: kunlik tavsiyalar, retsept qatori va retsept oynasi
// (masalliqlar necha kishiga, tayyorlash bosqichlari, kundalikka bir bosishda qo‘shish).
import { useMemo, useState } from 'react';
import { foodImg } from '../data/foodImages';
import { RECIPE_PREFIX, fmtQty, ingredientLine, type MealSlot, type RecipeInfo } from '../data/recipes';
import { whenEaten } from '../engine/foodDay';
import { mealIdeas } from '../engine/mealIdeas';
import type { NutritionPlan } from '../engine/nutrition';
import { isoDate } from '../lib/date';
import { useDateKey } from '../lib/useToday';
import { useStore } from '../store/useStore';
import { MACRO_COLORS } from './charts';
import { EatBar } from './EatBar';
import { FoodIcon } from './ui/FoodIcon';
import { FoodImg, useFoodSrc } from './FoodImg';
import { Icon } from './ui/Icon';
import { Sheet } from './ui/Sheet';
import { fx } from '../lib/fx';

const SLOT_TO = ['Nonushtaga', 'Tushlikka', 'Kechki ovqatga', 'Tamaddiga'] as const;
const PORTIONS = [0.5, 0.75, 1, 1.25, 1.5, 2];
const PEOPLE = [1, 2, 3, 4, 6];
const uid = () => Math.random().toString(36).slice(2, 10);
const addDays = (iso: string, n: number) => isoDate(new Date(new Date(iso + 'T12:00:00').getTime() + n * 86400000));

/** Retsept rasmi (Flow’da yaratilgan bo‘lsa) yoki belgisi */
function RecipeIco({ r, lg }: { r: RecipeInfo; lg?: boolean }) {
  return (
    <FoodImg
      className={`recipe-ico food-img${lg ? ' lg' : ''}`}
      src={foodImg(RECIPE_PREFIX + r.id)}
      fallback={
        <span className={`recipe-ico${lg ? ' lg' : ''}`} aria-hidden="true">
          <FoodIcon name={r.icon} size={lg ? 30 : 22} />
        </span>
      }
    />
  );
}

export function RecipeRow({ r, servings = 1, meta, onClick }: { r: RecipeInfo; servings?: number; meta?: string; onClick: () => void }) {
  return (
    <button className="recipe-row" onClick={onClick}>
      <RecipeIco r={r} />
      <span className="grow stack" style={{ gap: 2, minWidth: 0, textAlign: 'left' }}>
        <span className="small strong ellipsis">{r.name}</span>
        <span className="tiny muted num ellipsis">
          {Math.round(r.kcal * servings)} kkal · oqsil {Math.round(r.p * servings)} g · {servings !== 1 ? `${fmtQty(servings)} porsiya` : `${r.min} daq`}
        </span>
        {meta && (
          <span className="tiny ellipsis" style={{ color: 'var(--accent)' }}>
            {meta}
          </span>
        )}
      </span>
      <Icon name="right" size={16} style={{ color: 'var(--text-3)', flex: 'none' }} />
    </button>
  );
}

/** navbatdagi ovqat mahali uchun tavsiyalar (qolgan kaloriya va oqsilga qarab); shuffle — boshqa variantlar */
export function useMealIdeas(np: NutritionPlan, shuffle = 0) {
  const food = useStore((s) => s.food);
  const logs = useStore((s) => s.logs);
  const prefs = useStore((s) => s.profile!.dietPrefs);
  const today = useDateKey();
  return useMemo(
    () =>
      mealIdeas({
        np,
        today: food.filter((e) => e.date === today),
        recent: food.filter((e) => e.date >= addDays(today, -3) && e.date < today).map((e) => e.foodId),
        hour: new Date().getHours(),
        prefs,
        seed: `${today}:${shuffle}`,
        trained: logs.some((l) => l.finishedAt && isoDate(new Date(l.startedAt)) === today),
      }),
    [np, food, logs, prefs, today, shuffle],
  );
}

/** Kundalikda: navbatdagi ovqat mahali uchun 3 ta tavsiya (qolgan kaloriya va oqsilga qarab) */
export function MealIdeasCard({ np, onAll }: { np: NutritionPlan; onAll?: () => void }) {
  const [shuffle, setShuffle] = useState(0);
  const [open, setOpen] = useState<{ r: RecipeInfo; servings: number } | null>(null);
  const ideas = useMealIdeas(np, shuffle);
  if (!ideas.picks.length) return null;
  const title = ideas.mode === 'over' ? 'Kaloriya tugadi' : `${SLOT_TO[ideas.slot]} nima yeysiz?`;
  const sub =
    ideas.mode === 'over'
      ? `Bugun maqsaddan ${ideas.kcalLeft < 0 ? `${-ideas.kcalLeft} kkal oshdi` : 'deyarli hammasi yeyildi'}. Juda och bo‘lsangiz — ~150 kkal, oqsilli:`
      : ideas.mode === 'light'
        ? `Bugun ${ideas.kcalLeft} kkal qoldi — yengil variantlar:`
        : `~${ideas.kcal} kkal${ideas.protein >= 10 ? ` va ${ideas.protein} g oqsil` : ''} — kunlik maqsadingizga moslab`;
  return (
    <div className="card stack gap-8" aria-labelledby="ideas-title">
      <div className="row between gap-8" style={{ alignItems: 'flex-start' }}>
        <div className="stack" style={{ gap: 2 }}>
          <span className="eyebrow accent">Tavsiya</span>
          <b id="ideas-title">{title}</b>
          <span className="tiny muted">{sub}</span>
        </div>
        <button className="icon-btn" style={{ width: 36, height: 36, flex: 'none' }} onClick={() => setShuffle((n) => n + 1)} aria-label="Boshqa variantlar">
          <Icon name="refresh" size={18} />
        </button>
      </div>
      <div className="stack" style={{ gap: 0 }}>
        {ideas.picks.map((x) => (
          <RecipeRow key={x.recipe.id} r={x.recipe} servings={x.servings} meta={x.why} onClick={() => setOpen({ r: x.recipe, servings: x.servings })} />
        ))}
      </div>
      {onAll && (
        <button className="small strong row gap-6" style={{ color: 'var(--accent)', alignSelf: 'flex-start', minHeight: 36 }} onClick={onAll}>
          Barcha retseptlar <Icon name="right" size={14} />
        </button>
      )}
      <RecipeSheet recipe={open?.r ?? null} servings={open?.servings} onClose={() => setOpen(null)} />
    </div>
  );
}

/** Retsept oynasi */
export function RecipeSheet({ recipe, servings = 1, meal, onClose }: { recipe: RecipeInfo | null; servings?: number; /** tanlangan mahal; null — hozir */ meal?: MealSlot | null; onClose: () => void }) {
  return (
    <Sheet open={!!recipe} onClose={onClose} label={recipe?.name ?? 'Retsept'}>
      {/* key — boshqa retsept ochilganda holat (porsiya, kishi soni) yangidan */}
      {recipe && <RecipeBody key={recipe.id + servings} r={recipe} servings={servings} meal={meal ?? null} />}
    </Sheet>
  );
}

function RecipeBody({ r, servings, meal: meal0 }: { r: RecipeInfo; servings: number; meal: MealSlot | null }) {
  const addFood = useStore((s) => s.addFood);
  const [people, setPeople] = useState(r.people ?? 1);
  const [portion, setPortion] = useState(servings);
  const [meal, setMeal] = useState<MealSlot | null>(meal0);
  const [added, setAdded] = useState(false);
  const v = { kcal: Math.round(r.kcal * portion), p: Math.round(r.p * portion), c: Math.round(r.c * portion), f: Math.round(r.f * portion) };
  // tavsiya qilingan porsiya ro'yxatda bo'lmasa (masalan, 1¾) — eng yaqini ko'rsatilmaydi, aniq qiymat qo'shiladi
  const steps = PORTIONS.includes(portion) ? PORTIONS : [...PORTIONS, portion].sort((a, b) => a - b);
  const pi = steps.indexOf(portion);
  const tags = [r.protein && 'oqsilga boy', r.meatFree && 'go‘shtsiz', r.dairyFree && 'sutsiz'].filter(Boolean).join(' · ');
  const [hero, heroBad] = useFoodSrc(foodImg(RECIPE_PREFIX + r.id, 'big'));
  return (
    <div className="stack gap-16">
      {hero && <img className="food-hero" src={hero} alt={r.name} decoding="async" crossOrigin="anonymous" onError={heroBad} />}
      {/* rasm yo'q bo'lsa nom tepaga chiqadi — yopish tugmasi ostiga kirmasin */}
      <div className="row gap-12" style={hero ? undefined : { paddingRight: 40 }}>
        {!hero && <RecipeIco r={r} lg />}
        <div className="stack" style={{ gap: 2 }}>
          <h3 className="title">{r.name}</h3>
          <span className="tiny muted">
            {r.min} daqiqa{tags ? ` · ${tags}` : ''}
          </span>
        </div>
      </div>

      <div className="card tight row between">
        <span className="stack" style={{ gap: 2 }}>
          <span className="tiny muted">{fmtQty(portion)} porsiya</span>
          <span className="num" style={{ fontSize: 'var(--fs-2xl)', fontWeight: 800 }}>
            {v.kcal} <span className="small muted">kkal</span>
          </span>
        </span>
        <span className="small num" style={{ textAlign: 'right' }}>
          <span style={{ color: MACRO_COLORS.p }}>Oqsil {v.p} g</span>
          <br />
          <span style={{ color: MACRO_COLORS.c }}>Uglevod {v.c} g</span> · <span style={{ color: MACRO_COLORS.f }}>Yog‘ {v.f} g</span>
        </span>
      </div>
      {r.tip && <p className="small muted">{r.tip}</p>}

      <section className="stack gap-8">
        <div className="row between gap-8" style={{ flexWrap: 'wrap' }}>
          <b>Masalliqlar</b>
          <div className="row" style={{ gap: 8 }} role="radiogroup" aria-label="Necha kishiga">
            {PEOPLE.map((n) => (
              <button key={n} role="radio" aria-checked={people === n} className={`chip sm ${people === n ? 'on' : ''}`} style={{ minWidth: 36, justifyContent: 'center', padding: '0 8px' }} onClick={() => setPeople(n)}>
                {n}
              </button>
            ))}
          </div>
        </div>
        <span className="tiny faint">{people === 1 ? (portion === 1 ? '1 kishiga' : `1 kishiga — ${fmtQty(portion)} porsiya`) : `${people} kishiga`}</span>
        <div className="stack" style={{ gap: 0 }}>
          {r.ing.map((i, k) => {
            // bir kishiga — tanlangan porsiya miqdorida (1¼ porsiya — masalliq ham 1¼ barobar)
            const l = ingredientLine(i, people === 1 ? portion : people);
            return (
              <div key={k} className="row between gap-12 small" style={{ padding: '8px 0', borderTop: '1px solid var(--line)' }}>
                <span className={l.amount ? '' : 'muted'}>{l.name}</span>
                <span className="strong num" style={{ flex: 'none' }}>
                  {l.amount}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="stack gap-8">
        <b>Tayyorlash</b>
        <ol className="recipe-steps">
          {r.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </section>

      <EatBar
        options={steps.map((p) => `${fmtQty(p)} porsiya`)}
        index={pi}
        setIndex={(k) => setPortion(steps[k])}
        kcal={v.kcal}
        meal={meal}
        setMeal={setMeal}
        added={added}
        onAdd={() => {
          fx('add');
          addFood({ id: uid(), date: isoDate(), ...whenEaten(meal), foodId: RECIPE_PREFIX + r.id, name: r.name, label: `${fmtQty(portion)} porsiya`, kcal: v.kcal, p: r.p * portion, f: r.f * portion, c: r.c * portion });
          setAdded(true);
        }}
      />
    </div>
  );
}
