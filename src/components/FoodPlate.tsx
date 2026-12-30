// Ovqat → Kundalik: kun qo'l o'lchovida (4 hisoblagich: kaft, musht, hovuch, qoshiq), pastida suv va yeyilganlar — vaqti bilan,
// istalgan tartibda. Kaloriya, oqsil, uglevod va yog' grammlari kartani ochganda. «Nima yedim?» doim barmoq ostida.
import { useEffect, useMemo, useState } from 'react';
import type { NutritionPlan } from '../engine/nutrition';
import { entryHands } from '../data/foodHands';
import { shortName } from '../data/quickFoods';
import { fmtQty } from '../data/recipes';
import { dayGroups, MEAL_TIME, type FoodGroup } from '../engine/foodDay';
import { addHands, half, HAND_NAMES, handNorm, NO_HANDS } from '../engine/hands';
import { fmtKcal, plateVerdict } from '../engine/plate';
import { useStore } from '../store/useStore';
import type { FoodEntry } from '../types';
import { MACRO_COLORS } from './charts';
import { EatSheet, HAND_FOODS, HAND_FOODS_VEG } from './EatSheet';
import { entryMeta, MacroLine, MEALS, sumEntries } from './FoodDiary';
import { MealIdeasCard, useMealIdeas } from './Recipes';
import { HandIcon } from './ui/HandIcon';
import { Icon, type IconName } from './ui/Icon';
import { afterSheetClosed, Sheet } from './ui/Sheet';
import { Unfold } from './ui/Unfold';
import { fx } from '../lib/fx';

// vaqti yozilmagan (eski) yozuvlarda — mahal belgisi
const MEAL_ICON: IconName[] = ['sun', 'plate', 'moon', 'food'];

const round10 = (n: number) => Math.round(n / 10) * 10;

/** Kun kartasi: 4 hisoblagich; sarlavha qatori bosilsa — kaloriya va grammlar */
function DayCard({ list, np, isToday }: { list: FoodEntry[]; np: NutritionPlan; isToday: boolean }) {
  const profile = useStore((s) => s.profile)!;
  const [open, setOpen] = useState(false);
  const tot = sumEntries(list);
  const eaten = Math.round(tot.kcal);
  const left = np.kcal - eaten;
  const norm = handNorm(np);
  const hands = useMemo(() => list.reduce((a, e) => addHands(a, entryHands(e)), NO_HANDS), [list]);
  const verdict = plateVerdict({ tot, np, isToday, goal: profile.goal, vegetarian: profile.dietPrefs.vegetarian });
  const over = left < -150;
  const rest = !isToday && !list.length ? 'yozilmagan' : over ? `≈ ${fmtKcal(round10(-left))} kkal ortiq` : left <= 150 ? 'me’yor bajarildi' : isToday ? `yana ≈ ${fmtKcal(round10(left))} kkal` : `≈ ${fmtKcal(round10(left))} kkal kam`;
  const labels = profile.dietPrefs.vegetarian ? HAND_FOODS_VEG : HAND_FOODS;
  return (
    <section className="hd-card">
      <button className="hd-top" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label={`${isToday ? 'Bugun' : 'Bu kun'}: ${rest}. Kaloriya va grammlarni ${open ? 'yashirish' : 'ko‘rish'}`}>
        <b>{isToday ? 'Bugun' : 'Bu kun'}</b>
        <span className={`num ${over ? 'over' : ''}`}>
          {rest} <Icon name={open ? 'up' : 'down'} size={16} />
        </span>
      </button>
      <Unfold open={open} className="hd-more">
        <div className="stack gap-10">
          <p>
            <b>{verdict.head}.</b> <span className="muted">{verdict.text}</span>
          </p>
          <span className="small muted num">
            {fmtKcal(eaten)} / {fmtKcal(np.kcal)} kkal yeyildi
          </span>
          <div className="grid-3">
            <MacroLine label="Oqsil" value={tot.p} target={np.protein} color={MACRO_COLORS.p} />
            <MacroLine label="Uglevod" value={tot.c} target={np.carbs} color={MACRO_COLORS.c} />
            <MacroLine label="Yog‘" value={tot.f} target={np.fat} color={MACRO_COLORS.f} />
          </div>
        </div>
      </Unfold>
      {labels.map((label, i) => {
        const n = half(hands[i]);
        const pips = Math.max(norm[i], Math.ceil(n));
        // non va yog'ning ortig'i sariq; go'sht va sabzavotning ko'pi yomon emas
        const warn = (i === 1 || i === 3) && n > norm[i];
        return (
          <div key={label} className="hd-row" role="img" aria-label={`${label}: ${fmtQty(n)} ${HAND_NAMES[i]}, me’yor ${norm[i]}`}>
            <HandIcon i={i} />
            <span className="hd-mid">
              <b>{label}</b>
              <span className="hd-pips">
                {Array.from({ length: pips }, (_, k) => (
                  <i key={k} className={`${n >= k + 1 ? 'on' : n > k ? 'half' : ''}${warn && k >= norm[i] ? ' over' : ''}`} />
                ))}
              </span>
            </span>
            <span className="hd-n num">
              <b>{fmtQty(n)}</b> / {norm[i]}
            </span>
          </div>
        );
      })}
      {over && !open && <p className="hd-note muted">{verdict.text}</p>}
    </section>
  );
}

export function FoodPlate({ np, date, isToday, waterGoalMl, onAllRecipes }: { np: NutritionPlan; date: string; isToday: boolean; waterGoalMl: number; onAllRecipes: () => void }) {
  const food = useStore((s) => s.food);
  const removeFood = useStore((s) => s.removeFood);
  const addFood = useStore((s) => s.addFood);
  const waterMl = useStore((s) => s.water[date] ?? 0);
  const addWater = useStore((s) => s.addWater);
  // oxirgi amalni bir bosishda qaytarish: qo'shilgan yoki o'chirilgan yozuv
  const [undo, setUndo] = useState<{ text: string; label: string; run: () => void } | null>(null);
  useEffect(() => {
    if (!undo) return;
    const t = setTimeout(() => setUndo(null), 6000);
    return () => clearTimeout(t);
  }, [undo]);
  const [adding, setAdding] = useState<{ at?: string } | null>(null);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [ideasOpen, setIdeasOpen] = useState(false);

  const list = useMemo(() => food.filter((e) => e.date === date), [food, date]);
  const groups = useMemo(() => dayGroups(list), [list]);
  const ideas = useMealIdeas(np);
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
  const remove = (e: FoodEntry) => {
    fx('remove');
    removeFood(e.id);
    setUndo({ text: `«${shortName(e.name)}» o‘chirildi`, label: 'Qaytarish', run: () => (fx('add'), addFood(e)) });
  };

  return (
    <div className="stack gap-10">
      <DayCard list={list} np={np} isToday={isToday} />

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

      {/* Yeyilganlar: vaqti bilan, bosilsa — yozuvlar */}
      {groups.length > 0 && (
        <div className="ix-meals">
          {groups.map((g) => (
            <MealRow key={g.key} g={g} open={openKey === g.key} onToggle={() => setOpenKey(openKey === g.key ? null : g.key)} onRemove={remove} onMore={() => setAdding({ at: g.at ?? MEAL_TIME[g.meal] })} />
          ))}
        </div>
      )}
      {isToday && ideas.picks.length > 0 && (
        <button className="ea-row" onClick={() => setIdeasOpen(true)}>
          <Icon name="bulb" size={22} />
          <span className="grow">Yana nima yesam?</span>
          <Icon name="right" size={18} />
        </button>
      )}

      {/* doim barmoq ostida — pastki menyu ustida yopishib turadi */}
      <div className="sticky-cta">
        {undo && (
          <div className="undo-bar" role="status">
            <span className="grow small strong ellipsis">{undo.text}</span>
            <button
              className="small strong accent-text"
              onClick={() => {
                undo.run();
                setUndo(null);
              }}
            >
              {undo.label}
            </button>
          </div>
        )}
        <button className="btn btn-primary btn-block plate-add" onClick={() => setAdding({})}>
          <Icon name="plus" size={22} /> Nima yedim?
        </button>
      </div>

      <EatSheet
        open={adding !== null}
        at={adding?.at}
        date={date}
        isToday={isToday}
        onClose={() => setAdding(null)}
        onAdded={(ids, names) => {
          setAdding(null);
          setUndo({ text: `Qo‘shildi: ${names}`, label: 'Bekor qilish', run: () => (fx('remove'), ids.forEach(removeFood)) });
        }}
      />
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

function MealRow({ g, open, onToggle, onRemove, onMore }: { g: FoodGroup; open: boolean; onToggle: () => void; onRemove: (e: FoodEntry) => void; onMore: () => void }) {
  const kcal = Math.round(sumEntries(g.items).kcal);
  const names = [...new Set(g.items.map((e) => shortName(e.name)))].map((n, i) => (i ? n[0].toLowerCase() + n.slice(1) : n)).join(', ');
  return (
    <div className="ix-meal">
      <button className="hd-meal" onClick={onToggle} aria-expanded={open} aria-label={`${g.at ?? MEALS[g.meal]}: ${names}, ${kcal} kkal`}>
        <span className="hd-time num">{g.at ?? <Icon name={MEAL_ICON[g.meal]} size={20} />}</span>
        <span className="grow stack" style={{ gap: 1, minWidth: 0 }}>
          {!g.at && <span className="tiny muted">{MEALS[g.meal]}</span>}
          <b>{names}</b>
        </span>
        <span className="ix-kcal num">
          {fmtKcal(kcal)} <small>kkal</small>
        </span>
      </button>
      <Unfold open={open} className="plate-items">
        {g.items.map((e) => (
          <div key={e.id} className="row gap-8 small" style={{ padding: '4px 0', borderTop: '1px solid var(--line)' }}>
            <span className="grow" style={{ minWidth: 0 }}>
              <span className="ellipsis" style={{ display: 'block' }}>
                {e.name}
              </span>
              <span className="tiny faint num">{entryMeta(e)}</span>
            </span>
            <b className="num">{Math.round(e.kcal)}</b>
            <button className="icon-btn" onClick={() => onRemove(e)} aria-label={`${e.name} — o‘chirish`}>
              <Icon name="x" size={16} />
            </button>
          </div>
        ))}
        <button className="small strong row gap-6 ix-more-add" onClick={onMore}>
          <Icon name="plus" size={16} /> Yana qo‘shish
        </button>
      </Unfold>
    </div>
  );
}
