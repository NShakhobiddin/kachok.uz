// «Likopcha» — Ovqat bo'limining asosiy oynasi: qolgan kaloriya halqasi, bitta xulosa gapi, grammlar o'rniga so'z bilan baho
// (grammlar bir bosishda ochiladi), suv stakanlari, 4 mahal (bo'sh mahalga tayyor taklif) va bitta katta «Ovqat qo'shish».
import { useEffect, useMemo, useState } from 'react';
import type { NutritionPlan } from '../engine/nutrition';
import { fmtKcal, macroWords, nextMealIndex, plateVerdict, type MacroWord } from '../engine/plate';
import type { RecipeInfo } from '../data/recipes';
import { useStore } from '../store/useStore';
import type { FoodEntry } from '../types';
import { MACRO_COLORS } from './charts';
import { AddFoodSheet, entryMeta, MacroLine, MEALS, MEALS_TO, sumEntries } from './FoodDiary';
import { MealIdeasCard, RecipeSheet, useMealIdeas } from './Recipes';
import { Icon } from './ui/Icon';
import { afterSheetClosed, Sheet } from './ui/Sheet';

type Meal = FoodEntry['meal'];
const MEAL_EMOJI = ['🍳', '🍲', '🥘', '🍎'] as const;
/** halqa: r=84 → aylana uzunligi */
const RING = 2 * Math.PI * 84;

function Word({ label, w, open, onClick }: { label: string; w: MacroWord; open: boolean; onClick: () => void }) {
  return (
    <button className="plate-word" onClick={onClick} aria-expanded={open} aria-label={`${label}: ${w.text}. Grammlarni ${open ? 'yashirish' : 'ko‘rish'}`}>
      <b>{label}</b>
      <span className={`plate-tone ${w.tone}`}>{w.text}</span>
    </button>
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
  const glassCount = Math.min(16, Math.max(goalGlasses, glasses));
  const tapGlass = (i: number) => {
    // bo'sh stakan — shu stakangacha to'ldiriladi; oxirgi to'lgani — bo'shatiladi
    const target = i + 1 === glasses ? i : i + 1;
    if (target !== glasses) addWater((target - glasses) * 250);
  };

  return (
    <div className="stack gap-12">
      {/* Halqa: qolgan kaloriya */}
      <div className="plate-ring" role="img" aria-label={`${left >= 0 ? `${left} kkal qoldi` : `${-left} kkal ortiqcha`}. ${eaten} / ${np.kcal} kkal yeyildi`}>
        <svg viewBox="0 0 196 196" aria-hidden="true">
          <circle cx="98" cy="98" r="84" className="plate-ring-track" />
          {frac > 0 && <circle cx="98" cy="98" r="84" className="plate-ring-arc" style={{ strokeDasharray: `${frac * RING} ${RING}`, stroke: over ? 'var(--yellow)' : undefined }} />}
        </svg>
        <div className="plate-ring-c">
          <b className="num">{fmtKcal(Math.abs(left))}</b>
          <span>{left >= 0 ? 'kkal qoldi' : 'kkal ortiqcha'}</span>
          <small className="num">
            {fmtKcal(eaten)} / {fmtKcal(np.kcal)} yeyildi
          </small>
        </div>
      </div>

      {/* Bitta xulosa gapi */}
      <div className={`plate-verdict ${verdict.tone}`} role="status">
        <Icon name={verdict.tone === 'warn' ? 'info' : verdict.tone === 'good' ? 'check' : 'spark'} size={20} />
        <p>
          <b>{verdict.head}</b> {verdict.text}
        </p>
      </div>

      {/* Oqsil · Uglevod · Yog' — so'z bilan; bosilsa grammlar */}
      <div className="plate-words">
        <Word label="Oqsil" w={words.p} open={grams} onClick={() => setGrams((v) => !v)} />
        <Word label="Uglevod" w={words.c} open={grams} onClick={() => setGrams((v) => !v)} />
        <Word label="Yog‘" w={words.f} open={grams} onClick={() => setGrams((v) => !v)} />
      </div>
      {grams && (
        <div className="card tight grid-3">
          <MacroLine label="Oqsil" value={tot.p} target={np.protein} color={MACRO_COLORS.p} />
          <MacroLine label="Uglevod" value={tot.c} target={np.carbs} color={MACRO_COLORS.c} />
          <MacroLine label="Yog‘" value={tot.f} target={np.fat} color={MACRO_COLORS.f} />
        </div>
      )}

      {/* Suv: stakanlar */}
      <div className="plate-water">
        <div className="row between">
          <b className="num">
            Suv: {glasses} / {goalGlasses} stakan
          </b>
          <span className="small muted">{isToday ? 'bosib to‘ldiring' : `${(waterMl / 1000).toFixed(1)} L`}</span>
        </div>
        <div className="plate-glasses" role="group" aria-label="Suv stakanlari" style={{ gridTemplateColumns: `repeat(${Math.min(glassCount, 12)}, 1fr)` }}>
          {Array.from({ length: glassCount }, (_, i) => (
            <button
              key={i}
              className={`plate-glass ${i < glasses ? 'on' : ''} ${i === glasses && isToday ? 'next' : ''}`}
              disabled={!isToday}
              onClick={() => tapGlass(i)}
              aria-label={i < glasses ? `${i + 1}-stakan ichildi${i + 1 === glasses ? ' (bosilsa — olib tashlanadi)' : ''}` : `${i + 1}-stakan: ichdim`}
              aria-pressed={i < glasses}
            />
          ))}
        </div>
      </div>

      {/* 4 mahal: yeyilgani ✓, bo'sh mahalga tayyor taklif */}
      <div className="stack gap-8">
        {MEALS.map((name, mi) => {
          const m = mi as Meal;
          const items = list.filter((e) => e.meal === m);
          const s = sumEntries(items);
          const sug = !items.length && pick && ideas.slot === m ? pick : undefined;
          const open = openMeal === m && items.length > 0;
          const names = [...new Set(items.map((e) => e.name))].join(', ');
          return (
            <div key={name} className={`plate-meal ${items.length ? 'has' : ''} ${sug ? 'sug' : ''}`}>
              <div className="plate-meal-row">
                <button
                  className="plate-meal-main"
                  onClick={() => (items.length ? setOpenMeal(open ? null : m) : sug ? setRecipe({ r: sug.recipe, servings: sug.servings }) : setAdding(m))}
                  aria-expanded={items.length ? open : undefined}
                  aria-label={items.length ? `${name}: ${names}, ${Math.round(s.kcal)} kkal` : sug ? `${name}: taklif — ${sug.recipe.name}` : `${name}: bo‘sh, bosib qo‘shing`}
                >
                  <span className="plate-emo" aria-hidden="true">
                    {MEAL_EMOJI[m]}
                  </span>
                  <span className="grow stack" style={{ gap: 1, minWidth: 0 }}>
                    <b>{name}</b>
                    <span className="small muted ellipsis">
                      {items.length ? (
                        <>
                          {names} · <span className="num">{Math.round(s.kcal)} kkal</span>
                        </>
                      ) : sug ? (
                        <>
                          Taklif: <b className="accent">{sug.recipe.name}</b> · <span className="num">{Math.round(sug.recipe.kcal * sug.servings)} kkal</span>
                        </>
                      ) : isToday && m === nextMeal ? (
                        'Hali yozilmadi'
                      ) : (
                        'Bo‘sh'
                      )}
                    </span>
                  </span>
                  {items.length > 0 && (
                    <span className="plate-ok" aria-hidden="true">
                      <Icon name="check" size={16} stroke={3} />
                    </span>
                  )}
                </button>
                <button className="plate-plus" onClick={() => setAdding(m)} aria-label={`${MEALS_TO[m]} qo‘shish`}>
                  <Icon name="plus" size={20} />
                </button>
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
                          removeFood(e.id);
                          setUndo(e);
                        }}
                        aria-label={`${e.name} — o‘chirish`}
                      >
                        <Icon name="x" size={16} />
                      </button>
                    </div>
                  ))}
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
              addFood(undo);
              setUndo(null);
            }}
          >
            Qaytarish
          </button>
        </div>
      )}

      <button className="btn btn-primary btn-block plate-add" onClick={() => setAdding(isToday ? nextMeal : 1)}>
        <Icon name="plus" size={22} stroke={2.5} /> Ovqat qo‘shish
      </button>
      {isToday && ideas.picks.length > 0 && (
        <button className="small strong row gap-6 plate-more" onClick={() => setIdeasOpen(true)}>
          {ideas.mode === 'over' ? 'Yengil takliflar' : 'Boshqa takliflar'} <Icon name="right" size={14} />
        </button>
      )}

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
