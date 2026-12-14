// Ovqat → Taomlar: retseptlar va milliy taomlar — bitta qidiruv, 4 ta bo'lim va rasmli kartalar.
// Kartadagi «+» — bir bosishda kundalikka (navbatdagi mahalga, bekor qilsa bo'ladi). «Bugun siz uchun» tepasida —
// «nima pishiramiz?» kartasi (qolgan kaloriya va oqsilga mos retsept). Mahsulotlar jadvali — alohida havola.
import { useEffect, useMemo, useState } from 'react';
import { DISH_VIEWS, type DishView } from '../data/dishes';
import { CATALOG, CATEGORIES, categoryItems, fittingDishes, recipeItem, searchCatalog, WEIGHT_TEXT, type CatalogItem, type Category, type Weight } from '../data/foodCatalog';
import { foodImg } from '../data/foodImages';
import { FOOD_MAP, portion } from '../data/foods';
import { RECIPE_MAP, type RecipeInfo } from '../data/recipes';
import type { NutritionPlan } from '../engine/nutrition';
import { fmtG, nextMealIndex } from '../engine/plate';
import { isoDate } from '../lib/date';
import { useDateKey } from '../lib/useToday';
import { useStore } from '../store/useStore';
import type { FoodEntry } from '../types';
import { MEALS_TO } from './FoodDiary';
import { DishSheet } from './FoodGuide';
import { RecipeSheet, useMealIdeas } from './Recipes';
import { FoodIcon } from './ui/FoodIcon';
import { Icon, type IconName } from './ui/Icon';
import { Note } from './ui/Fold';
import { fx } from '../lib/fx';

/** bo'lim belgilari — emoji o'rniga ilovaning bir xil ikonkalari */
const CAT_ICON: Record<Category, IconName> = { dish: 'plate', quick: 'clock', protein: 'dumbbell', light: 'moon' };
/** bo'lim tugmasidagi taom surati (rasm bo'lmasa — belgi) */
const CAT_PHOTO: Record<Category, string> = { dish: 'osh', quick: 'rcp-lavash-roll', protein: 'rcp-chicken-buckwheat', light: 'rcp-tuna-salad' };

type Meal = FoodEntry['meal'];
const MEAL_SHORT = ['Nonushta', 'Tushlik', 'Kechki', 'Tamaddi'] as const;
const uid = () => Math.random().toString(36).slice(2, 10);
const DISH_MAP: Record<string, DishView> = Object.fromEntries(DISH_VIEWS.map((d) => [d.id, d]));
const BY_ID: Record<string, CatalogItem> = Object.fromEntries(CATALOG.map((it) => [`${it.kind}:${it.id}`, it]));
const WEIGHTS: (Weight | 'all')[] = ['all', 'light', 'medium', 'heavy'];

function Badge({ it }: { it: CatalogItem }) {
  if (it.weight)
    return (
      <span className={`fc-badge weight-tag ${it.weight}`}>
        <i />
        {WEIGHT_TEXT[it.weight].name}
      </span>
    );
  return (
    <span className="fc-badge">
      <Icon name="clock" size={13} stroke={2.4} />
      {it.min} daq
    </span>
  );
}

function FoodCard({ it, meal, onOpen, onAdd }: { it: CatalogItem; meal: Meal; onOpen: () => void; onAdd: () => void }) {
  const img = foodImg(it.foodId, 'card');
  const sub = it.kind === 'dish' ? `${it.serving} · ${it.kcal} kkal` : `${it.kcal} kkal · oqsil ${fmtG(it.p)} g`;
  return (
    <div className="fc-card">
      <button className="fc-open" onClick={onOpen} aria-label={`${it.name}: ${sub}`}>
        <span className="fc-ph">
          {img ? <img src={img} alt="" loading="lazy" decoding="async" crossOrigin="anonymous" /> : <span className="fc-emo">
              <FoodIcon name={it.icon} size={52} />
            </span>}
          <Badge it={it} />
        </span>
        <span className="fc-tx">
          <b>{it.name}</b>
          <span className="num">{sub}</span>
        </span>
      </button>
      <button className="fc-add" onClick={onAdd} aria-label={`${it.name} — ${MEALS_TO[meal]} qo‘shish`}>
        <Icon name="plus" size={20} stroke={2.6} />
      </button>
    </div>
  );
}

export function FoodCatalog({
  np,
  deepRecipe,
  category,
  setCategory,
  onProducts,
}: {
  np: NutritionPlan;
  deepRecipe?: string | null;
  category: Category | null;
  setCategory: (c: Category | null) => void;
  onProducts: () => void;
}) {
  const food = useStore((s) => s.food);
  const addFood = useStore((s) => s.addFood);
  const removeFood = useStore((s) => s.removeFood);
  const today = useDateKey();
  const [q, setQ] = useState('');
  const [weight, setWeight] = useState<Weight | 'all'>('all');
  const [shuffle, setShuffle] = useState(0);
  const ideas = useMealIdeas(np, shuffle);
  const [recipe, setRecipe] = useState<{ r: RecipeInfo; servings: number } | null>(() => (deepRecipe && RECIPE_MAP[deepRecipe] ? { r: RECIPE_MAP[deepRecipe], servings: 1 } : null));
  const [dish, setDish] = useState<DishView | null>(null);
  const [toast, setToast] = useState<{ text: string; id: string } | null>(null);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(t);
  }, [toast]);

  const eaten = useMemo(() => new Set<number>(food.filter((e) => e.date === today).map((e) => e.meal)), [food, today]);
  // «+» bilan yaqinda qo'shilgan bo'lsa — o'sha ovqatlanish: nonushtaga ikkinchi taom qo'shilganda u tushlikka o'tib ketmasin
  const [lastAdd, setLastAdd] = useState<{ meal: 0 | 1 | 2 | 3; at: number } | null>(null);
  // foydalanuvchi o'zi tanlagan mahal (yuqoridagi tugmalar) — shu oynada o'zgarmaydi
  const [picked, setPicked] = useState<Meal | null>(null);
  const meal = picked ?? (lastAdd && Date.now() - lastAdd.at < 30 * 60_000 ? lastAdd.meal : nextMealIndex(new Date().getHours(), eaten));

  const open = (it: CatalogItem) => (it.kind === 'dish' ? setDish(DISH_MAP[it.id] ?? null) : setRecipe(RECIPE_MAP[it.id] ? { r: RECIPE_MAP[it.id], servings: 1 } : null));
  const quickAdd = (it: CatalogItem) => {
    const id = uid();
    if (it.kind === 'dish') {
      const d = DISH_MAP[it.id];
      if (!d) return;
      addFood({ id, date: isoDate(), meal, foodId: d.id, name: d.food.name, g: d.unit.g, label: it.serving, ...portion(FOOD_MAP[d.id] ?? d.food, d.unit.g) });
    } else {
      const r = RECIPE_MAP[it.id];
      if (!r) return;
      addFood({ id, date: isoDate(), meal, foodId: it.foodId, name: r.name, label: '1 porsiya', kcal: r.kcal, p: r.p, f: r.f, c: r.c });
    }
    fx('add');
    setLastAdd({ meal, at: Date.now() });
    setToast({ id, text: `${MEALS_TO[meal]} qo‘shildi: ${it.name} · ${it.kcal} kkal` });
  };
  const card = (it: CatalogItem) => <FoodCard key={`${it.kind}:${it.id}`} it={it} meal={meal} onOpen={() => open(it)} onAdd={() => quickAdd(it)} />;

  const query = q.trim();
  const found = useMemo(() => (query ? searchCatalog(query) : []), [query]);
  const inCat = useMemo(() => (category ? categoryItems(category) : []), [category]);
  const shownCat = category === 'dish' && weight !== 'all' ? inCat.filter((it) => it.weight === weight) : inCat;

  // «Bugun siz uchun»: birinchi taklif — katta karta, qolganlari va mos milliy taomlar — kartalar
  const pick = ideas.picks[0];
  const forYou = useMemo(() => {
    const more = ideas.picks.slice(1, 3).map((x) => BY_ID[`recipe:${x.recipe.id}`] ?? recipeItem(x.recipe, 0));
    const max = ideas.mode === 'over' ? 250 : Math.max(300, ideas.kcal * 1.15);
    return [...more, ...fittingDishes(max, 4 - more.length)];
  }, [ideas]);

  const pickCategory = (c: Category | null) => {
    setWeight('all');
    window.scrollTo({ top: 0 });
    setCategory(c);
  };

  return (
    <div className="stack gap-14">
      <div className="fc-search">
        <Icon name="search" size={19} />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Taom yoki retsept qidiring…" aria-label="Taom yoki retsept qidirish" />
        {q && (
          <button onClick={() => setQ('')} aria-label="Qidiruvni tozalash">
            <Icon name="x" size={18} />
          </button>
        )}
      </div>

      {/* «+» qaysi mahalga yozishi ko'rinib tursin va o'zgartirsa bo'lsin */}
      <div className="stack gap-6">
        <span className="small muted" id="fc-meal-l">
          «+» qaysi ovqatlanishga qo‘shadi
        </span>
        <div className="fc-seg fc-meal" role="radiogroup" aria-labelledby="fc-meal-l">
          {MEAL_SHORT.map((n, i) => (
            <button key={n} role="radio" aria-checked={meal === i} className={meal === i ? 'on' : ''} onClick={() => setPicked(i as Meal)}>
              {n}
            </button>
          ))}
        </div>
      </div>

      {query ? (
        <>
          <span className="small muted">{found.length ? `${found.length} ta topildi` : 'Topilmadi. Boshqa nom bilan qidiring yoki «Ovqat qo‘shish»da qo‘lda yozing.'}</span>
          <div className="fc-grid">{found.map(card)}</div>
        </>
      ) : (
        <>
          <div className="fc-cats" role="radiogroup" aria-label="Bo‘limlar">
            {CATEGORIES.map((c) => (
              <button key={c.id} role="radio" aria-checked={category === c.id} className={`fc-cat ${category === c.id ? 'on' : ''}`} onClick={() => pickCategory(category === c.id ? null : c.id)}>
                {foodImg(CAT_PHOTO[c.id], 'thumb') ? (
                  <span className="fc-cat-img" aria-hidden="true">
                    <img src={foodImg(CAT_PHOTO[c.id], 'thumb')!} alt="" loading="lazy" decoding="async" crossOrigin="anonymous" />
                  </span>
                ) : (
                  <Icon name={CAT_ICON[c.id]} size={26} />
                )}
                {c.name}
              </button>
            ))}
          </div>

          {category ? (
            <>
              <div className="row between">
                <h2 className="fc-h">{CATEGORIES.find((c) => c.id === category)?.name}</h2>
                <button className="small strong fc-all" onClick={() => pickCategory(null)}>
                  Hammasi
                </button>
              </div>
              {category === 'dish' && (
                <div className="fc-seg" role="radiogroup" aria-label="Qanchalik og‘ir">
                  {WEIGHTS.map((w) => (
                    <button key={w} role="radio" aria-checked={weight === w} className={weight === w ? 'on' : ''} onClick={() => setWeight(w)}>
                      {w === 'all' ? 'Hammasi' : WEIGHT_TEXT[w].name}
                    </button>
                  ))}
                </div>
              )}
              <div className="fc-grid">{shownCat.map(card)}</div>
            </>
          ) : (
            <>
              <h2 className="fc-h">Bugun siz uchun</h2>
              {pick && (
                <div className="cook-card">
                  <button className="cook-ph" onClick={() => setRecipe({ r: pick.recipe, servings: pick.servings })} aria-label={`${pick.recipe.name}: retsept`}>
                    {foodImg(BY_ID[`recipe:${pick.recipe.id}`]?.foodId ?? '', 'big') ? (
                      <img src={foodImg(BY_ID[`recipe:${pick.recipe.id}`]!.foodId, 'big')!} alt="" decoding="async" crossOrigin="anonymous" />
                    ) : (
                      <span className="fc-emo">
                        <FoodIcon name={pick.recipe.icon} size={56} />
                      </span>
                    )}
                  </button>
                  <div className="cook-tx">
                    <span className="eyebrow accent">{ideas.mode === 'over' ? 'Kaloriya tugadi — yengil variant' : `${MEALS_TO[ideas.slot]} nima pishiramiz?`}</span>
                    <h3>{pick.recipe.name}</h3>
                    <div className="cook-facts num">
                      <span>
                        <Icon name="clock" size={14} /> {pick.recipe.min} daq
                      </span>
                      <span>
                        <Icon name="flame" size={14} /> {pick.kcal} kkal
                      </span>
                      <span className="a">
                        <Icon name="dumbbell" size={14} /> {Math.round(pick.p)} g oqsil
                      </span>
                    </div>
                    {pick.why && (
                      <span className="cook-why">
                        <Icon name="check" size={15} /> {pick.why}
                      </span>
                    )}
                    <div className="cook-acts">
                      <button className="btn btn-secondary" onClick={() => setShuffle((n) => n + 1)}>
                        Boshqasi
                      </button>
                      <button className="btn btn-primary" onClick={() => setRecipe({ r: pick.recipe, servings: pick.servings })}>
                        Shuni pishiraman
                      </button>
                    </div>
                  </div>
                </div>
              )}
              <div className="fc-grid">{forYou.map(card)}</div>
            </>
          )}
        </>
      )}

      <button className="fc-link" onClick={onProducts}>
        <Icon name="chart" size={20} />
        <span className="grow">Mahsulotlar tarkibi va glikemik indeks</span>
        <Icon name="right" size={18} />
      </button>
      <Note>Retseptlar kaloriyasi masalliqlardan hisoblangan (USDA); milliy taomlar — an’anaviy retsept bo‘yicha o‘rtacha (oshxonaga qarab ±20%). Taqiq yo‘q — faqat hisob bor.</Note>

      {toast && (
        <div className="undo-bar" role="status">
          <span className="small grow">{toast.text}</span>
          <button
            className="small strong accent-text"
            onClick={() => {
              fx('remove');
              removeFood(toast.id);
              setToast(null);
            }}
          >
            Bekor qilish
          </button>
        </div>
      )}

      <RecipeSheet recipe={recipe?.r ?? null} servings={recipe?.servings} meal={meal} onClose={() => setRecipe(null)} />
      <DishSheet dish={dish} np={np} meal={meal} onClose={() => setDish(null)} />
    </div>
  );
}
