// Ovqat → Taomlar: qidiruv, to'rtta rasmli bo'lim va ikkita qator (bozorlik, mahsulotlar tarkibi). Bo'lim ichida — rasmli kartalar.
// Kartadagi «+» — bir bosishda hozirgi vaqtga yozadi (bekor qilsa bo'ladi); boshqa mahal — taomning o'z oynasida.
// «Bugun nima pishiramiz?» takliflari — Kundalikdagi «Yana nima yesam?» ichida (pages/EatNext.tsx).
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { DISH_VIEWS, type DishView } from '../data/dishes';
import { CATEGORIES, categoryItems, searchCatalog, WEIGHT_TEXT, type CatalogItem, type Category, type Weight } from '../data/foodCatalog';
import { foodImg } from '../data/foodImages';
import { FOOD_MAP, portion } from '../data/foods';
import { RECIPE_MAP, type RecipeInfo } from '../data/recipes';
import { whenEaten } from '../engine/foodDay';
import type { NutritionPlan } from '../engine/nutrition';
import { fmtG } from '../engine/plate';
import { isoDate } from '../lib/date';
import { useStore } from '../store/useStore';
import { DishSheet } from './FoodGuide';
import { RecipeSheet } from './Recipes';
import { BackButton } from './ui/BackButton';
import { FoodIcon } from './ui/FoodIcon';
import { FoodImg } from './FoodImg';
import { Icon, type IconName } from './ui/Icon';
import { Note } from './ui/Fold';
import { fx } from '../lib/fx';
import '../styles/food-pages.css';

/** bo'lim belgilari — emoji o'rniga ilovaning bir xil ikonkalari */
const CAT_ICON: Record<Category, IconName> = { dish: 'plate', quick: 'clock', protein: 'dumbbell', light: 'moon' };
/** bo'lim plitkasidagi taom surati (rasm bo'lmasa — belgi) */
const CAT_PHOTO: Record<Category, string> = { dish: 'osh', quick: 'rcp-lavash-roll', protein: 'rcp-chicken-buckwheat', light: 'rcp-tuna-salad' };

const uid = () => Math.random().toString(36).slice(2, 10);
const DISH_MAP: Record<string, DishView> = Object.fromEntries(DISH_VIEWS.map((d) => [d.id, d]));
const COUNT = Object.fromEntries(CATEGORIES.map((c) => [c.id, categoryItems(c.id).length])) as Record<Category, number>;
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
      <Icon name="clock" size={13} />
      {it.min} daq
    </span>
  );
}

function FoodCard({ it, onOpen, onAdd }: { it: CatalogItem; onOpen: () => void; onAdd: () => void }) {
  const img = foodImg(it.foodId, 'card');
  const sub = it.kind === 'dish' ? `${it.serving} · ${it.kcal} kkal` : `${it.kcal} kkal · oqsil ${fmtG(it.p)} g`;
  return (
    <div className="fc-card">
      <button className="fc-open" onClick={onOpen} aria-label={`${it.name}: ${sub}`}>
        <span className="fc-ph">
          <FoodImg
            src={img}
            fallback={
              <span className="fc-emo">
                <FoodIcon name={it.icon} size={52} />
              </span>
            }
          />
          <Badge it={it} />
        </span>
        <span className="fc-tx">
          <b>{it.name}</b>
          <span className="num">{sub}</span>
        </span>
      </button>
      <button className="fc-add" onClick={onAdd} aria-label={`${it.name}: hozir yedim`}>
        <Icon name="plus" size={20} />
      </button>
    </div>
  );
}

export function FoodCatalog({
  np,
  deepRecipe,
  category,
  onCategory,
  onBack,
  onProducts,
}: {
  np: NutritionPlan;
  deepRecipe?: string | null;
  category: Category | null;
  onCategory: (c: Category) => void;
  /** bo'limdan to'rtta plitkaga */
  onBack: () => void;
  onProducts: () => void;
}) {
  const addFood = useStore((s) => s.addFood);
  const removeFood = useStore((s) => s.removeFood);
  const days = useStore((s) => s.shopping?.days ?? 7);
  const [q, setQ] = useState('');
  const [weight, setWeight] = useState<Weight | 'all'>('all');
  useEffect(() => setWeight('all'), [category]);
  const [recipe, setRecipe] = useState<{ r: RecipeInfo; servings: number } | null>(() => (deepRecipe && RECIPE_MAP[deepRecipe] ? { r: RECIPE_MAP[deepRecipe], servings: 1 } : null));
  const [dish, setDish] = useState<DishView | null>(null);
  const [toast, setToast] = useState<{ text: string; id: string } | null>(null);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(t);
  }, [toast]);

  const open = (it: CatalogItem) => (it.kind === 'dish' ? setDish(DISH_MAP[it.id] ?? null) : setRecipe(RECIPE_MAP[it.id] ? { r: RECIPE_MAP[it.id], servings: 1 } : null));
  const quickAdd = (it: CatalogItem) => {
    const id = uid();
    if (it.kind === 'dish') {
      const d = DISH_MAP[it.id];
      if (!d) return;
      addFood({ id, date: isoDate(), ...whenEaten(null), foodId: d.id, name: d.food.name, g: d.unit.g, label: it.serving, ...portion(FOOD_MAP[d.id] ?? d.food, d.unit.g) });
    } else {
      const r = RECIPE_MAP[it.id];
      if (!r) return;
      addFood({ id, date: isoDate(), ...whenEaten(null), foodId: it.foodId, name: r.name, label: '1 porsiya', kcal: r.kcal, p: r.p, f: r.f, c: r.c });
    }
    fx('add');
    setToast({ id, text: `Qo‘shildi: ${it.name} · ${it.kcal} kkal` });
  };
  const card = (it: CatalogItem) => <FoodCard key={`${it.kind}:${it.id}`} it={it} onOpen={() => open(it)} onAdd={() => quickAdd(it)} />;

  const query = q.trim();
  const found = useMemo(() => (query ? searchCatalog(query) : []), [query]);
  const inCat = useMemo(() => (category ? categoryItems(category) : []), [category]);
  const shownCat = category === 'dish' && weight !== 'all' ? inCat.filter((it) => it.weight === weight) : inCat;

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

      {query ? (
        <>
          <span className="small muted">{found.length ? `${found.length} ta topildi` : 'Topilmadi. «Kundalik»dagi «Nima yedim?»da istalgan ovqatni yozsa bo‘ladi.'}</span>
          <div className="fc-grid">{found.map(card)}</div>
        </>
      ) : category ? (
        <>
          <div className="ft-head">
            <BackButton onClick={onBack} />
            <h2>{CATEGORIES.find((c) => c.id === category)?.name}</h2>
            <span className="num">{shownCat.length} ta</span>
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
          <div className="ft-cats">
            {CATEGORIES.map((c) => (
              <button key={c.id} onClick={() => onCategory(c.id)}>
                <FoodImg
                  src={foodImg(CAT_PHOTO[c.id], 'big')}
                  fallback={
                    <span className="ft-ph">
                      <Icon name={CAT_ICON[c.id]} size={48} />
                    </span>
                  }
                />
                <span className="ft-name">
                  {c.name}
                  <small className="num">{COUNT[c.id]} ta</small>
                </span>
              </button>
            ))}
          </div>
          <div className="fp-rows">
            <Link to="/nutrition/market">
              <Icon name="cart" size={22} />
              <span className="grow">Bozorlik ro‘yxati</span>
              <small>{days === 3 ? '3 kunga' : 'haftaga'}</small>
              <Icon name="right" size={20} />
            </Link>
            <button onClick={onProducts}>
              <Icon name="chart" size={22} />
              <span className="grow">Mahsulotlar tarkibi</span>
              <Icon name="right" size={20} />
            </button>
          </div>
        </>
      )}
      {/* katalog va bo'lim ostida: kaloriya qayerdan olingani */}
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

      <RecipeSheet recipe={recipe?.r ?? null} servings={recipe?.servings} onClose={() => setRecipe(null)} />
      <DishSheet dish={dish} np={np} onClose={() => setDish(null)} />
    </div>
  );
}
