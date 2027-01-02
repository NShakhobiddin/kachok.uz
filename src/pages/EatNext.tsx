// Ovqat → «Yana nima yesam?»: har guruhdan kun oxirigacha qancha qolgani va rasmli plitkalar. Plitka bosilsa — qolgani darrov kamayadi,
// «Shularni yedim» — ular «Shularni yedingiz» ro'yxatida ochiladi (miqdorni aniqlashtirsa bo'ladi). Retseptlar va milliy taomlar — pastki qatorda.
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { amountLabel, EatSheet, HAND_FOODS, HAND_FOODS_VEG } from '../components/EatSheet';
import { sumEntries } from '../components/FoodDiary';
import { DishSheet } from '../components/FoodGuide';
import { FoodImg } from '../components/FoodImg';
import { MealIdeasCard, useMealIdeas } from '../components/Recipes';
import { BackButton } from '../components/ui/BackButton';
import { FoodIcon } from '../components/ui/FoodIcon';
import { HandIcon } from '../components/ui/HandIcon';
import { Icon } from '../components/ui/Icon';
import { afterSheetClosed, Sheet } from '../components/ui/Sheet';
import { DISH_VIEWS, type DishView } from '../data/dishes';
import { EAT_TILES, eatTiles, tileItem, type EatTile } from '../data/eatTiles';
import { fittingDishes } from '../data/foodCatalog';
import { entryHands, foodHands } from '../data/foodHands';
import { foodImg } from '../data/foodImages';
import { foodIcon } from '../data/quickFoods';
import { fmtQty, RECIPE_PREFIX } from '../data/recipes';
import { groupOrder, handsLeft } from '../engine/eatNext';
import { itemGrams, itemMacro } from '../engine/foodText';
import { addHands, HAND_NAMES, handNorm, NO_HANDS } from '../engine/hands';
import type { NutritionPlan } from '../engine/nutrition';
import { fmtKcal } from '../engine/plate';
import { fx } from '../lib/fx';
import { useBack } from '../lib/useBack';
import { useNutrition } from '../lib/useNutrition';
import { useDateKey } from '../lib/useToday';
import { useStore } from '../store/useStore';
import '../styles/food-pages.css';

const round10 = (n: number) => Math.round(n / 10) * 10;
const TILE: Record<string, EatTile> = Object.fromEntries(EAT_TILES.flat().map((x) => [x.id, x]));

export default function EatNext() {
  const back = useBack('/nutrition?tab=diary');
  const nav = useNavigate();
  const { np } = useNutrition();
  const today = useDateKey();
  const prefs = useStore((s) => s.profile!.dietPrefs);
  const food = useStore((s) => s.food);
  const removeFood = useStore((s) => s.removeFood);
  const [sel, setSel] = useState<string[]>([]);
  const [eating, setEating] = useState(false);
  const [recipes, setRecipes] = useState(false);
  const [undo, setUndo] = useState<{ text: string; ids: string[] } | null>(null);
  useEffect(() => {
    if (!undo) return;
    const t = setTimeout(() => setUndo(null), 6000);
    return () => clearTimeout(t);
  }, [undo]);

  const list = useMemo(() => food.filter((e) => e.date === today), [food, today]);
  const eaten = useMemo(() => list.reduce((a, e) => addHands(a, entryHands(e)), NO_HANDS), [list]);
  const norm = handNorm(np);
  // tartib faqat yeyilganiga qarab: plitka bosilganda guruhlar sakramaydi
  const order = useMemo(() => groupOrder(norm, eaten), [norm, eaten]);
  const items = useMemo(() => sel.map((id) => tileItem(TILE[id])), [sel]);
  const picked = items.reduce((a, i) => a + itemMacro(i).kcal, 0);
  const left = handsLeft(norm, items.reduce((a, i) => addHands(a, foodHands(i.food!, itemGrams(i))), eaten));
  const kcal = np.kcal - sumEntries(list).kcal - picked;
  const status =
    kcal > 150
      ? `Kun oxirigacha yana ≈ ${fmtKcal(round10(kcal))} kkal`
      : kcal >= -150
        ? items.length
          ? 'Shular bilan bugungi me’yor to‘ladi'
          : 'Bugungi me’yor to‘ldi'
        : items.length
          ? `Shular bilan ≈ ${fmtKcal(round10(-kcal))} kkal ortiq bo‘ladi`
          : `Bugun ≈ ${fmtKcal(round10(-kcal))} kkal ortiq yeyildi`;
  const labels = prefs.vegetarian ? HAND_FOODS_VEG : HAND_FOODS;
  const ideas = useMealIdeas(np);
  const toFoods = () => nav('/nutrition?tab=foods');

  return (
    <div className="page no-tab fp">
      <header className="fp-head">
        <BackButton onClick={back} />
        <h1>Yana nima yesam?</h1>
      </header>
      <p className="fp-sub num" aria-live="polite">
        {status}
      </p>

      <div className="stack gap-10">
        {order.map((g) => (
          <section key={g} className="nx-group" aria-label={`${labels[g]}: ${left[g] > 0 ? `yana ${fmtQty(left[g])} ${HAND_NAMES[g]}` : 'yetadi'}`}>
            <div className="nx-top">
              <HandIcon i={g} size={24} />
              <b>{labels[g]}</b>
              {left[g] > 0 ? (
                <span className="num">
                  yana {fmtQty(left[g])} {HAND_NAMES[g]}
                </span>
              ) : (
                <span className="ok">
                  <Icon name="check" size={18} /> yetadi
                </span>
              )}
            </div>
            <div className="nx-tiles">
              {eatTiles(g, prefs).map((x) => {
                const on = sel.includes(x.id);
                const it = tileItem(x);
                const amount = amountLabel(x.qty, x.unit);
                return (
                  <button
                    key={x.id}
                    aria-pressed={on}
                    aria-label={`${amount} ${x.name}, ${itemMacro(it).kcal} kkal`}
                    onClick={() => {
                      fx('tap');
                      setSel(on ? sel.filter((id) => id !== x.id) : [...sel, x.id]);
                    }}
                  >
                    <FoodImg
                      src={foodImg(x.id, 'card')}
                      fallback={
                        <span className="nx-ph">
                          <FoodIcon name={foodIcon(it.food!)} size={34} />
                        </span>
                      }
                    />
                    <b className="num">{amount}</b>
                    {x.name}
                  </button>
                );
              })}
            </div>
          </section>
        ))}

        <div className="fp-rows">
          <button onClick={() => (ideas.picks.length ? setRecipes(true) : toFoods())}>
            <Icon name="book" size={22} />
            <span className="grow">Retseptlar</span>
            <span className="fp-thumbs">
              {ideas.picks.map((x) => (
                <FoodImg key={x.recipe.id} src={foodImg(RECIPE_PREFIX + x.recipe.id)} fallback={null} />
              ))}
            </span>
            <Icon name="right" size={20} />
          </button>
        </div>
      </div>

      {(undo || items.length > 0) && (
        <div className="fp-dock">
          {undo && (
            <div className="undo-bar" role="status">
              <span className="grow small strong ellipsis">{undo.text}</span>
              <button
                className="small strong accent-text"
                onClick={() => {
                  fx('remove');
                  undo.ids.forEach(removeFood);
                  setUndo(null);
                }}
              >
                Bekor qilish
              </button>
            </div>
          )}
          {items.length > 0 && (
            <button className="btn btn-primary" onClick={() => setEating(true)}>
              Shularni yedim · ≈ {fmtKcal(round10(picked))} kkal
            </button>
          )}
        </div>
      )}

      <EatSheet
        open={eating}
        items={items}
        date={today}
        isToday
        onClose={() => setEating(false)}
        onAdded={(ids, names) => {
          setEating(false);
          setSel([]);
          setUndo({ text: `Qo‘shildi: ${names}`, ids });
          window.scrollTo({ top: 0 });
        }}
      />
      <Sheet open={recipes} onClose={() => setRecipes(false)} label="Retseptlar">
        {recipes && (
          <div className="stack gap-12">
            <MealIdeasCard
              np={np}
              onAll={() => {
                setRecipes(false);
                // oyna yopilishi (history.back) yangi sahifani bekor qilmasin
                afterSheetClosed(toFoods);
              }}
            />
            <DishIdeas np={np} maxKcal={ideas.mode === 'over' ? 250 : Math.max(300, ideas.kcal * 1.15)} />
          </div>
        )}
      </Sheet>
    </div>
  );
}

const DISH: Record<string, DishView> = Object.fromEntries(DISH_VIEWS.map((d) => [d.id, d]));

/** Shu mahalga sig'adigan milliy taomlar (retseptlar yonida) */
function DishIdeas({ np, maxKcal }: { np: NutritionPlan; maxKcal: number }) {
  const [dish, setDish] = useState<DishView | null>(null);
  const list = useMemo(() => fittingDishes(maxKcal, 3), [maxKcal]);
  if (!list.length) return null;
  return (
    <div className="card stack gap-4">
      <b>Milliy taomlardan</b>
      <div className="stack">
        {list.map((it) => (
          <button key={it.id} className="recipe-row" onClick={() => setDish(DISH[it.id])}>
            <FoodImg
              className="recipe-ico food-img"
              src={foodImg(it.foodId)}
              fallback={
                <span className="recipe-ico" aria-hidden="true">
                  <FoodIcon name={it.icon} size={22} />
                </span>
              }
            />
            <span className="grow stack" style={{ gap: 2, minWidth: 0, textAlign: 'left' }}>
              <span className="small strong ellipsis">{it.name}</span>
              <span className="tiny muted num ellipsis">
                {it.serving} · {it.kcal} kkal · oqsil {Math.round(it.p)} g
              </span>
            </span>
            <Icon name="right" size={16} style={{ color: 'var(--text-3)', flex: 'none' }} />
          </button>
        ))}
      </div>
      <DishSheet dish={dish} np={np} onClose={() => setDish(null)} />
    </div>
  );
}
