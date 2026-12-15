// Ovqat → Bugun («Ixcham»): bitta ekranga sig'adi. Halqa va qisqa xulosa bitta kartada (bosilsa — grammlar),
// suv bitta qatorda, mahallar ixcham qatorlarda (yeyilgani — kaloriya, bo'shi — «+»), «Ovqat qo'shish» doim barmoq ostida.
import { useEffect, useMemo, useState } from 'react';
import type { NutritionPlan } from '../engine/nutrition';
import { fmtKcal, macroWords, nextMealIndex, plateVerdict, type MacroWord } from '../engine/plate';
import { foodImg } from '../data/foodImages';
import { RECIPE_PREFIX, type RecipeInfo } from '../data/recipes';
import { useStore } from '../store/useStore';
import type { FoodEntry } from '../types';
import { MACRO_COLORS } from './charts';
import { AddFoodSheet, entryMeta, MacroLine, MEALS, MEALS_TO, sumEntries } from './FoodDiary';
import { MealIdeasCard, RecipeSheet, useMealIdeas } from './Recipes';
import { Icon, type IconName } from './ui/Icon';
import { afterSheetClosed, Sheet } from './ui/Sheet';
import { fx } from '../lib/fx';

type Meal = FoodEntry['meal'];
// ovqat mahali ikonkasi (emoji emas): nonushta, tushlik, kechki, gazak
const MEAL_ICON: IconName[] = ['sun', 'plate', 'moon', 'food'];
/** mahal qatorining surati: yeyilgan (yoki taklif qilingan) taom rasmi, bo'lmasa — shu mahalga xos taom (xira) */
const MEAL_PHOTO = ['rcp-omelet-tomato', 'osh', 'rcp-baked-fish', 'rcp-greek-bowl'];
function MealPhoto({ meal, foodId }: { meal: Meal; foodId?: string }) {
  const src = (foodId && foodImg(foodId)) || foodImg(MEAL_PHOTO[meal]);
  return src ? (
    <span className="ix-emo food-photo" aria-hidden="true">
      <img src={src} alt="" loading="lazy" decoding="async" crossOrigin="anonymous" />
    </span>
  ) : (
    <span className="ix-emo" aria-hidden="true">
      <Icon name={MEAL_ICON[meal]} size={20} />
    </span>
  );
}
/** halqa: r=42 (viewBox 100) → aylana uzunligi */
const RING = 2 * Math.PI * 42;

function Dot({ label, w }: { label: string; w: MacroWord }) {
  return (
    <span className="ix-dot">
      <i className={w.tone} />
      {/* rang bilan birga so'z ham: «Oqsil kam», «Uglevod ko‘p» (faqat rangga tayanmaymiz) */}
      {label}
      {w.tone === 'low' ? ' kam' : w.tone === 'high' ? ' ko‘p' : ''}
    </span>
  );
}

export function FoodPlate({ np, date, isToday, waterGoalMl, onAllRecipes }: { np: NutritionPlan; date: string; isToday: boolean; waterGoalMl: number; onAllRecipes: () => void }) {
  const food = useStore((s) => s.food);
  const removeFood = useStore((s) => s.removeFood);
  const addFood = useStore((s) => s.addFood);
  const profile = useStore((s) => s.profile)!;
  const waterMl = useStore((s) => s.water[date] ?? 0);
  const addWater = useStore((s) => s.addWater);
  // oxirgi o'chirilgan yozuv — bir bosishda qaytarish uchun
  const [undo, setUndo] = useState<FoodEntry | null>(null);
  useEffect(() => {
    if (!undo) return;
    const t = setTimeout(() => setUndo(null), 6000);
    return () => clearTimeout(t);
  }, [undo]);
  const [adding, setAdding] = useState<Meal | null>(null);
  const [openMeal, setOpenMeal] = useState<number | null>(null);
  const [grams, setGrams] = useState(false);
  const [ideasOpen, setIdeasOpen] = useState(false);
  const [recipe, setRecipe] = useState<{ r: RecipeInfo; servings: number } | null>(null);

  const list = useMemo(() => food.filter((e) => e.date === date), [food, date]);
  const tot = sumEntries(list);
  const eaten = Math.round(tot.kcal);
  const left = np.kcal - eaten;
  const eatenMeals = new Set<number>(list.map((e) => e.meal));
  const hour = new Date().getHours();
  const verdict = plateVerdict({ tot, np, isToday, hour, eatenMeals, goal: profile.goal, vegetarian: profile.dietPrefs.vegetarian });
  const words = macroWords(tot, np);
  const ideas = useMealIdeas(np);
  const pick = isToday && ideas.mode !== 'over' ? ideas.picks[0] : undefined;
  const nextMeal = nextMealIndex(hour, eatenMeals);
  const frac = Math.min(1, eaten / Math.max(1, np.kcal));
  const over = left < -150;
  const glasses = Math.round(waterMl / 250);
  const goalGlasses = Math.max(1, Math.round(waterGoalMl / 250));
  const glassCount = Math.min(14, Math.max(goalGlasses, glasses));
  const tapGlass = (i: number) => {
    // bo'sh stakan — shu stakangacha to'ldiriladi; oxirgi to'lgani — bo'shatiladi
    const target = i + 1 === glasses ? i : i + 1;
    if (target === glasses) return;
    // stakan to'ldi — «blup» (me'yorga yetdi — muvaffaqiyat); bo'shatildi — yengil tebranish
    fx(target < glasses ? 'remove' : target === goalGlasses ? 'success' : 'water');
    addWater((target - glasses) * 250);
  };
  const ringText = `${left >= 0 ? `${fmtKcal(left)} kkal qoldi` : `${fmtKcal(-left)} kkal ortiqcha`}, ${fmtKcal(eaten)} / ${fmtKcal(np.kcal)} yeyildi`;

  return (
    <div className="stack gap-10">
      {/* Halqa + bitta xulosa + oqsil/uglevod/yog' nuqtalari — bitta kartada; bosilsa grammlar */}
      <button
        className={`ix-hero ${verdict.tone}`}
        onClick={() => setGrams((v) => !v)}
        aria-expanded={grams}
        aria-label={`${ringText}. ${verdict.head}. ${verdict.text} Oqsil — ${words.p.text}, uglevod — ${words.c.text}, yog‘ — ${words.f.text}. Grammlarni ${grams ? 'yashirish' : 'ko‘rish'}`}
      >
        <span className="ix-ring" aria-hidden="true">
          <svg viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="42" className="ix-ring-track" />
            {frac > 0 && <circle cx="50" cy="50" r="42" className="ix-ring-arc" style={{ strokeDasharray: `${frac * RING} ${RING}`, stroke: over ? 'var(--yellow)' : undefined }} />}
          </svg>
          <span className="ix-ring-c">
            <b className="num">{fmtKcal(Math.abs(left))}</b>
            <small>{left >= 0 ? 'kkal qoldi' : 'ortiqcha'}</small>
          </span>
        </span>
        <span className="ix-hero-t" aria-hidden="true">
          <b>{verdict.head}</b>
          <span>{verdict.text}</span>
          <span className="ix-dots">
            <Dot label="Oqsil" w={words.p} />
            <Dot label="Uglevod" w={words.c} />
            <Dot label="Yog‘" w={words.f} />
          </span>
        </span>
      </button>
      {grams && (
        <div className="card tight stack gap-10">
          <span className="small muted num">
            {fmtKcal(eaten)} / {fmtKcal(np.kcal)} kkal yeyildi
          </span>
          <div className="grid-3">
            <MacroLine label="Oqsil" value={tot.p} target={np.protein} color={MACRO_COLORS.p} />
            <MacroLine label="Uglevod" value={tot.c} target={np.carbs} color={MACRO_COLORS.c} />
            <MacroLine label="Yog‘" value={tot.f} target={np.fat} color={MACRO_COLORS.f} />
          </div>
        </div>
      )}

      {/* Suv — bitta qator */}
      <div className="ix-water">
        <b className="num" aria-label={`Suv: ${glasses} / ${goalGlasses} stakan`}>
          <Icon name="drop" size={16} /> {glasses}/{goalGlasses}
        </b>
        <div className="ix-glasses" role="group" aria-label="Suv stakanlari" style={{ gridTemplateColumns: `repeat(${glassCount}, 1fr)` }}>
          {Array.from({ length: glassCount }, (_, i) => (
            <button
              key={i}
              className={`ix-glass ${i < glasses ? 'on' : ''}`}
              disabled={!isToday}
              onClick={() => tapGlass(i)}
              aria-label={i < glasses ? `${i + 1}-stakan ichildi${i + 1 === glasses ? ' (bosilsa — olib tashlanadi)' : ''}` : `${i + 1}-stakan: ichdim`}
              aria-pressed={i < glasses}
            />
          ))}
        </div>
        {isToday ? (
          <button className="ix-plus1" onClick={() => (fx(glasses + 1 === goalGlasses ? 'success' : 'water'), addWater(250))} aria-label="Bir stakan suv qo‘shish">
            +1
          </button>
        ) : (
          <span className="small muted num">{(waterMl / 1000).toFixed(1).replace('.', ',')} L</span>
        )}
      </div>

      {/* 4 mahal: yeyilgani — kaloriya (bosilsa yozuvlar), bo'shi — «+» (navbatdagisiga taklif) */}
      <div className="ix-meals">
        {MEALS.map((name, mi) => {
          const m = mi as Meal;
          const items = list.filter((e) => e.meal === m);
          const s = sumEntries(items);
          const sug = !items.length && pick && ideas.slot === m ? pick : undefined;
          const open = openMeal === m && items.length > 0;
          const names = [...new Set(items.map((e) => e.name))].join(', ');
          return (
            <div key={name} className={`ix-meal ${items.length ? 'has' : 'is-empty'}`}>
              <div className="ix-meal-row">
                <button
                  className="ix-meal-main"
                  onClick={() => (items.length ? setOpenMeal(open ? null : m) : sug ? setRecipe({ r: sug.recipe, servings: sug.servings }) : setAdding(m))}
                  aria-expanded={items.length ? open : undefined}
                  aria-label={items.length ? `${name}: ${names}, ${Math.round(s.kcal)} kkal` : sug ? `${name}: taklif — ${sug.recipe.name}` : `${name}: bo‘sh, bosib qo‘shing`}
                >
                  <MealPhoto meal={m} foodId={items.find((e) => e.foodId && foodImg(e.foodId))?.foodId ?? (sug ? RECIPE_PREFIX + sug.recipe.id : undefined)} />
                  <span className="grow stack" style={{ gap: 1, minWidth: 0 }}>
                    <b>{name}</b>
                    <span className={`small ellipsis ${items.length || !sug ? 'muted' : 'accent'}`}>{items.length ? names : sug ? `Taklif: ${sug.recipe.name}` : 'qo‘shish'}</span>
                  </span>
                  {items.length > 0 && (
                    <span className="ix-kcal num">
                      {Math.round(s.kcal)} <small>kkal</small>
                    </span>
                  )}
                </button>
                {!items.length && (
                  <button className="ix-plus" onClick={() => setAdding(m)} aria-label={`${MEALS_TO[m]} qo‘shish`}>
                    <Icon name="plus" size={18} />
                  </button>
                )}
              </div>
              {open && (
                <div className="plate-items">
                  {items.map((e) => (
                    <div key={e.id} className="row gap-8 small" style={{ padding: '8px 0', borderTop: '1px solid var(--line)' }}>
                      <span className="grow" style={{ minWidth: 0 }}>
                        <span className="ellipsis" style={{ display: 'block' }}>
                          {e.name}
                        </span>
                        <span className="tiny faint num">{entryMeta(e)}</span>
                      </span>
                      <b className="num">{Math.round(e.kcal)}</b>
                      <button
                        className="icon-btn"
                        style={{ width: 34, height: 34 }}
                        onClick={() => {
                          fx('remove');
                          removeFood(e.id);
                          setUndo(e);
                        }}
                        aria-label={`${e.name} — o‘chirish`}
                      >
                        <Icon name="x" size={16} />
                      </button>
                    </div>
                  ))}
                  <button className="small strong row gap-6 ix-more-add" onClick={() => setAdding(m)}>
                    <Icon name="plus" size={16} /> {MEALS_TO[m]} yana qo‘shish
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {undo && (
        <div className="notice info row between gap-8" role="status">
          <span className="grow" style={{ minWidth: 0 }}>
            «{undo.name}» o‘chirildi
          </span>
          <button
            className="btn btn-secondary btn-xs"
            onClick={() => {
              fx('add');
              addFood(undo);
              setUndo(null);
            }}
          >
            Qaytarish
          </button>
        </div>
      )}
      {isToday && ideas.picks.length > 0 && (
        <button className="small strong row gap-6 plate-more" onClick={() => setIdeasOpen(true)}>
          {ideas.mode === 'over' ? 'Yengil takliflar' : 'Boshqa takliflar'} <Icon name="right" size={14} />
        </button>
      )}

      {/* doim barmoq ostida — pastki menyu ustida yopishib turadi */}
      <button className="btn btn-primary btn-block plate-add sticky-cta" onClick={() => setAdding(isToday ? nextMeal : 1)}>
        <Icon name="plus" size={22} stroke={2.5} /> Ovqat qo‘shish
      </button>

      <AddFoodSheet open={adding !== null} meal={adding ?? 0} date={date} onClose={() => setAdding(null)} />
      <RecipeSheet recipe={recipe?.r ?? null} servings={recipe?.servings} meal={ideas.slot} onClose={() => setRecipe(null)} />
      <Sheet open={ideasOpen} onClose={() => setIdeasOpen(false)} label="Takliflar">
        {ideasOpen && (
          <MealIdeasCard
            np={np}
            onAll={() => {
              setIdeasOpen(false);
              // oyna yopilishi (history.back) yangi yorliqni bekor qilmasin
              afterSheetClosed(onAllRecipes);
            }}
          />
        )}
      </Sheet>
    </div>
  );
}
