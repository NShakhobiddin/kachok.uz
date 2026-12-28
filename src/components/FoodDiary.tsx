// Ovqat kundaligi qismlari: ovqat qo'shish oynasi (mahalliy taomlar bazasi, so'nggilar, qo'lda kiritish), makro qatorlari
// va kundalik + vazn asosidagi moslashuvchan sarf (adaptive TDEE). Asosiy ko'rinish — FoodPlate («Likopcha»).
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FOOD_CATS, FOOD_DB, FOOD_MAP, portion, searchFoods, type FoodCat, type FoodItem } from '../data/foods';
import { RECIPE_FOODS } from '../data/recipes';
import { giShort } from '../data/glycemic';
import { foodImg } from '../data/foodImages';
import { foodIcon, portionOptions, qtyLabel, quickFoods, shortName } from '../data/quickFoods';
import type { TdeeEstimate } from '../engine/nutrition';
import { fmtG } from '../engine/plate';
import { useStore } from '../store/useStore';
import type { FoodEntry } from '../types';
import { MACRO_COLORS } from './charts';
import { FoodIcon } from './ui/FoodIcon';
import { FoodImg } from './FoodImg';
import { Icon } from './ui/Icon';
import { Note } from './ui/Fold';
import { Sheet } from './ui/Sheet';
import { Stepper, Toggle } from './ui/controls';
import { fx } from '../lib/fx';

export const MEALS = ['Nonushta', 'Tushlik', 'Kechki ovqat', 'Tamaddi'] as const;
/** jo'nalish kelishigi: "tushlik" + ga → "tushlikka" */
export const MEALS_TO = ['Nonushtaga', 'Tushlikka', 'Kechki ovqatga', 'Tamaddiga'] as const;
type Meal = FoodEntry['meal'];

const uid = () => Math.random().toString(36).slice(2, 10);

/** "1 kosa · oqsil 12 g · uglevod 40 g · yog‘ 9 g" — bo'sh qismlarsiz (qo'lda kiritilganda faqat kaloriya bo'lishi mumkin) */
export function entryMeta(e: FoodEntry): string {
  const parts = [e.label ?? (e.g ? `${e.g} g` : '')];
  if (e.p || e.c || e.f) parts.push(`oqsil ${fmtG(e.p)} g`, `uglevod ${fmtG(e.c)} g`, `yog‘ ${fmtG(e.f)} g`);
  return parts.filter(Boolean).join(' · ');
}

export function sumEntries(list: Pick<FoodEntry, 'kcal' | 'p' | 'f' | 'c'>[]) {
  return list.reduce((a, e) => ({ kcal: a.kcal + e.kcal, p: a.p + e.p, f: a.f + e.f, c: a.c + e.c }), { kcal: 0, p: 0, f: 0, c: 0 });
}

/** kundalikdagi qidiruv: mahsulotlar + GYMbos retseptlari (porsiya bilan) */
const ALL_FOODS: FoodItem[] = [...FOOD_DB, ...RECIPE_FOODS];
const ALL_MAP: Record<string, FoodItem> = { ...FOOD_MAP, ...Object.fromEntries(RECIPE_FOODS.map((f) => [f.id, f])) };

function Progress({ value, target, color, label }: { value: number; target: number; color: string; label: string }) {
  const pct = Math.min(1, value / Math.max(1, target));
  const over = value > target * 1.05;
  return (
    <div className="diary-bar" role="progressbar" aria-label={label} aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={Math.round(target)}>
      <i style={{ width: `${pct * 100}%`, background: over ? 'var(--yellow)' : color }} />
    </div>
  );
}

export function MacroLine({ label, value, target, color }: { label: string; value: number; target: number; color: string }) {
  return (
    <div className="stack gap-6">
      <span className="row gap-6 small muted">
        <i className="dot" style={{ background: color }} />
        {label}
      </span>
      <span className="small num">
        <b>{Math.round(value)}</b>
        <span className="faint"> / {target} g</span>
      </span>
      <Progress value={value} target={target} color={color} label={label} />
    </div>
  );
}

/* ---------------- Qo'shish oynasi ---------------- */

export function AddFoodSheet({ open, meal, date, onClose }: { open: boolean; meal: Meal; date: string; onClose: () => void }) {
  const food = useStore((s) => s.food);
  const addFood = useStore((s) => s.addFood);
  const [q, setQ] = useState('');
  const [pick, setPick] = useState<FoodItem | null>(null);
  const [quick, setQuick] = useState(false);
  /** «Barcha taomlar»: so'nggilar va bo'limlar ro'yxati (tez tanlov o'rniga) */
  const [all, setAll] = useState(false);
  /** tez tanlovda bosilgan taom va porsiya (0 — yarim, 1 — bitta, 2 — 1,5, 3 — ikki) */
  const [sel, setSel] = useState<FoodItem | null>(null);
  const [pi, setPi] = useState(1);
  const panelRef = useRef<HTMLDivElement>(null);
  const [m, setM] = useState<Meal>(meal);
  // har ochilganda bosilgan ovqat vaqti tanlanadi (oldingi safar oyna ichida tanlangani qolib ketmasin)
  const [shownFor, setShownFor] = useState<{ open: boolean; meal: Meal }>({ open, meal });
  if (shownFor.open !== open || shownFor.meal !== meal) {
    setShownFor({ open, meal });
    if (open) setM(meal);
  }
  const close = () => {
    setQ('');
    setPick(null);
    setQuick(false);
    setAll(false);
    setSel(null);
    onClose();
  };
  // so'nggi ishlatilganlar — eng yangisi birinchi
  const recent = useMemo(() => {
    const seen = new Set<string>();
    const out: FoodItem[] = [];
    for (let i = food.length - 1; i >= 0 && out.length < 8; i--) {
      const id = food[i].foodId;
      if (id && ALL_MAP[id] && !seen.has(id)) {
        seen.add(id);
        out.push(ALL_MAP[id]);
      }
    }
    return out;
  }, [food]);
  const results = useMemo(() => (q.trim() ? searchFoods(q, 40, ALL_FOODS) : []), [q]);
  // katta plitkalar: o'zi ko'p yeydiganlari, bo'lmasa — ommabop milliy taomlar
  const tiles = useMemo(() => quickFoods(food, ALL_MAP, 6), [food]);
  const opts = sel ? portionOptions(sel) : [];
  const opt = opts[pi] ?? opts[0];
  const v = sel && opt ? portion(sel, opt.g) : null;
  // tanlangan taom porsiyasi ko'rinsin (kichik ekranda plitkalar ostida qolmasin)
  useEffect(() => {
    if (sel) requestAnimationFrame(() => panelRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
  }, [sel]);
  const add = (e: Omit<FoodEntry, 'id' | 'date' | 'meal'>) => {
    fx('add');
    addFood({ ...e, id: uid(), date, meal: m });
    close();
  };

  return (
    <Sheet open={open} onClose={close} label="Ovqat qo‘shish">
      {pick ? (
        <PortionStep food={pick} meal={m} setMeal={setM} onBack={() => setPick(null)} onAdd={add} />
      ) : quick ? (
        <QuickStep meal={m} setMeal={setM} onBack={() => setQuick(false)} onAdd={add} />
      ) : (
        <div className="stack gap-12">
          {all ? (
            <button className="row gap-6 small muted" style={{ alignSelf: 'flex-start', minHeight: 36 }} onClick={() => setAll(false)}>
              <Icon name="left" size={16} /> Orqaga
            </button>
          ) : null}
          <h3 className="title" style={{ paddingRight: 40 }}>{all ? 'Barcha taomlar' : `${MEALS_TO[m]} nima yedingiz?`}</h3>
          <MealChips meal={m} setMeal={setM} />
          <div style={{ position: 'relative' }}>
            <Icon name="search" size={18} style={{ position: 'absolute', left: 14, top: 16, color: 'var(--text-3)' }} />
            <input className="input" style={{ paddingLeft: 40 }} placeholder="Qidirish: osh, tovuq, qatiq…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Ovqat qidirish" />
          </div>
          {q.trim() ? (
            results.length ? (
              <FoodList items={results} onPick={setPick} />
            ) : (
              <p className="small muted">Topilmadi. Kaloriyani o‘zingiz yozing yoki boshqa nom bilan qidiring.</p>
            )
          ) : all ? (
            <>
              {recent.length > 0 && (
                <div className="stack gap-6">
                  <span className="eyebrow">So‘nggi</span>
                  <FoodList items={recent} onPick={setPick} />
                </div>
              )}
              {(Object.keys(FOOD_CATS) as FoodCat[]).map((cat) => (
                <details key={cat} className="food-cat">
                  <summary>
                    <span>{FOOD_CATS[cat]}</span>
                    <Icon name="down" size={16} />
                  </summary>
                  <FoodList items={ALL_FOODS.filter((f) => f.cat === cat)} onPick={setPick} />
                </details>
              ))}
            </>
          ) : (
            <>
              {/* Katta plitkalar: bosing → porsiyani tanlang → qo'shing (ikki bosish) */}
              <span className="eyebrow">{food.some((e) => e.foodId) ? 'Siz ko‘p yeydiganlar' : 'Ko‘p yeyiladigan'}</span>
              <div className="qf-grid">
                {tiles.map((f) => {
                  const u = f.units?.[0];
                  const img = foodImg(f.id);
                  const on = sel?.id === f.id;
                  return (
                    <button
                      key={f.id}
                      className={`qf-tile ${on ? 'on' : ''}`}
                      aria-pressed={on}
                      aria-label={`${f.name}: ${u ? qtyLabel(1, u.name) : '100 g'}, ${portion(f, u?.g ?? 100).kcal} kkal`}
                      onClick={() => {
                        setSel(on ? null : f);
                        setPi(1);
                      }}
                    >
                      <FoodImg
                        src={img}
                        fallback={
                          <span className="qf-emo">
                            <FoodIcon name={foodIcon(f)} size={34} />
                          </span>
                        }
                      />
                      <b>{shortName(f.name)}</b>
                      <span className="num">
                        {u ? qtyLabel(1, u.name) : '100 g'}
                        <br />
                        {portion(f, u?.g ?? 100).kcal} kkal
                      </span>
                    </button>
                  );
                })}
              </div>
              {sel && opt && v && (
                <div className="qf-panel" ref={panelRef}>
                  <b>{shortName(sel.name)} — qancha yedingiz?</b>
                  <div className="qf-chips" role="radiogroup" aria-label="Qancha">
                    {opts.map((o, k) => (
                      <button key={o.chip} role="radio" aria-checked={k === pi} className={k === pi ? 'on' : ''} onClick={() => setPi(k)}>
                        {o.chip}
                      </button>
                    ))}
                  </div>
                  <button className="btn btn-primary btn-block qf-add" onClick={() => add({ foodId: sel.id, name: sel.name, ...(sel.noGram ? {} : { g: opt.g }), label: opt.label, ...v })}>
                    <Icon name="plus" size={20} /> Qo‘shish · {v.kcal} kkal
                  </button>
                  <button className="small strong qf-exact" onClick={() => setPick(sel)}>
                    Aniqroq: gramm yoki boshqa o‘lchov <Icon name="right" size={14} />
                  </button>
                </div>
              )}
              <div className="qf-links">
                <button onClick={() => setAll(true)}>
                  <Icon name="list" size={16} /> Barcha taomlar
                </button>
                <button onClick={() => setQuick(true)}>
                  <Icon name="edit" size={16} /> Kaloriyani o‘zim yozaman
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </Sheet>
  );
}

/** ro'yxatdagi kichik rasm (bo'lsa) yoki belgi */
export function FoodThumb({ f }: { f: Pick<FoodItem, 'id' | 'cat'> }) {
  return (
    <FoodImg
      className="recipe-ico food-img"
      src={foodImg(f.id)}
      fallback={
        <span className="recipe-ico" aria-hidden="true">
          <FoodIcon name={foodIcon(f)} size={22} />
        </span>
      }
    />
  );
}

function FoodList({ items, onPick }: { items: FoodItem[]; onPick: (f: FoodItem) => void }) {
  return (
    <div className="stack" style={{ gap: 0 }}>
      {items.map((f) => {
        const u = f.units?.[0];
        const v = portion(f, u?.g ?? 100);
        return (
          <button key={f.id} className="row gap-12 food-row" onClick={() => onPick(f)}>
            <FoodThumb f={f} />
            <span className="stack grow" style={{ gap: 2, minWidth: 0, textAlign: 'left' }}>
              <span className="small strong">{f.name}</span>
              <span className="tiny faint num">
                {u ? (f.noGram ? qtyLabel(1, u.name) : `${qtyLabel(1, u.name)} (${u.g} g)`) : '100 g'} · oqsil {fmtG(v.p)} g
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

export function MealChips({ meal, setMeal }: { meal: Meal; setMeal: (m: Meal) => void }) {
  return (
    <div className="row wrap gap-6" role="radiogroup" aria-label="Ovqat mahali">
      {MEALS.map((n, i) => (
        <button key={n} role="radio" aria-checked={meal === i} className={`chip sm ${meal === i ? 'on' : ''}`} onClick={() => setMeal(i as Meal)}>
          {n}
        </button>
      ))}
    </div>
  );
}

function PortionStep({
  food,
  meal,
  setMeal,
  onBack,
  onAdd,
}: {
  food: FoodItem;
  meal: Meal;
  setMeal: (m: Meal) => void;
  onBack: () => void;
  onAdd: (e: Omit<FoodEntry, 'id' | 'date' | 'meal'>) => void;
}) {
  const units = [...(food.units ?? []), ...(food.noGram ? [] : [{ name: 'g', g: 1 }])];
  const [ui, setUi] = useState(0);
  const unit = units[ui];
  const isGram = unit.g === 1;
  const [qty, setQty] = useState(isGram ? 100 : 1);
  const g = Math.round(qty * unit.g);
  const v = portion(food, g);
  const label = isGram ? `${g} g` : qtyLabel(qty, unit.name);
  return (
    <div className="stack gap-16">
      <button className="row gap-6 small muted" style={{ alignSelf: 'flex-start', minHeight: 36 }} onClick={onBack}>
        <Icon name="left" size={16} /> Orqaga
      </button>
      <div>
        <h3 className="title">{food.name}</h3>
        <p className="tiny faint num mt-4">
          {food.noGram ? '1 porsiya' : '100 g'}: {food.kcal} kkal · oqsil {fmtG(food.p)} g · uglevod {fmtG(food.c)} g · yog‘ {fmtG(food.f)} g
          {giShort(food)}
        </p>
      </div>
      {/* birlik bitta bo‘lsa (retsept — faqat porsiya) tanlov ko‘rsatilmaydi */}
      {units.length > 1 && (
        <div className="row wrap gap-6" role="radiogroup" aria-label="O‘lchov birligi">
          {units.map((u, i) => (
            <button
              key={u.name}
              role="radio"
              aria-checked={ui === i}
              className={`chip sm ${ui === i ? 'on' : ''}`}
              onClick={() => {
                setUi(i);
                setQty(u.g === 1 ? Math.round((qty * unit.g) / 10) * 10 || 100 : 1);
              }}
            >
              {u.g === 1 ? 'gramm' : food.noGram ? qtyLabel(1, u.name) : `${qtyLabel(1, u.name)} · ${u.g} g`}
            </button>
          ))}
        </div>
      )}
      <Stepper value={qty} onChange={setQty} step={isGram ? 10 : 0.5} min={isGram ? 5 : 0.5} max={isGram ? 3000 : 20} unit={isGram ? 'g' : /^\d/.test(unit.name) ? `× ${unit.name.replace('.', ',')}` : unit.name} label="Miqdor" />
      <div className="card tight row between">
        <span className="stack" style={{ gap: 2 }}>
          <span className="tiny muted">{label}</span>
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
      <MealChips meal={meal} setMeal={setMeal} />
      <button className="btn btn-primary btn-block" onClick={() => onAdd({ foodId: food.id, name: food.name, ...(food.noGram ? {} : { g }), label, ...v })}>
        <Icon name="plus" size={18} /> Qo‘shish
      </button>
    </div>
  );
}

function QuickStep({ meal, setMeal, onBack, onAdd }: { meal: Meal; setMeal: (m: Meal) => void; onBack: () => void; onAdd: (e: Omit<FoodEntry, 'id' | 'date' | 'meal'>) => void }) {
  const [name, setName] = useState('');
  const [kcal, setKcal] = useState(300);
  const [p, setP] = useState(0);
  const [c, setC] = useState(0);
  const [f, setF] = useState(0);
  return (
    <div className="stack gap-12">
      <button className="row gap-6 small muted" style={{ alignSelf: 'flex-start', minHeight: 36 }} onClick={onBack}>
        <Icon name="left" size={16} /> Orqaga
      </button>
      <h3 className="title">Qo‘lda kiritish</h3>
      <input className="input" placeholder="Nomi (ixtiyoriy)" value={name} onChange={(e) => setName(e.target.value)} aria-label="Ovqat nomi" />
      <Stepper value={kcal} onChange={setKcal} step={10} min={0} max={5000} unit="kkal" label="Kaloriya" />
      <Stepper value={p} onChange={setP} step={1} min={0} max={300} unit="g oqsil" label="Oqsil" />
      {/* ustma-ust: yonma-yon turganda ikkinchisi («Yog‘») ekrandan chiqib ketardi */}
      <Stepper value={c} onChange={setC} step={5} min={0} max={600} unit="g uglevod" label="Uglevod" />
      <Stepper value={f} onChange={setF} step={1} min={0} max={300} unit="g yog‘" label="Yog‘" />
      <MealChips meal={meal} setMeal={setMeal} />
      <button className="btn btn-primary btn-block" disabled={kcal <= 0} onClick={() => onAdd({ name: name.trim() || 'Qo‘lda kiritilgan', kcal, p, f, c })}>
        <Icon name="plus" size={18} /> Qo‘shish
      </button>
    </div>
  );
}

/* ---------------- Moslashuvchan sarf kartasi ---------------- */

export function TdeeCard({ est, on, setOn }: { est: TdeeEstimate; on: boolean; setOn: (v: boolean) => void }) {
  const ready = est.updates > 0;
  const diff = est.tdee - est.prior;
  return (
    <div className="card stack gap-12">
      <div className="row between gap-12">
        <div className="stack" style={{ gap: 2 }}>
          <span className="eyebrow">Haqiqiy sarfingiz (TDEE)</span>
          <span className="num" style={{ fontSize: 'var(--fs-2xl)', fontWeight: 800 }}>
            {ready ? est.tdee : '—'} <span className="small muted">kkal/kun</span>
          </span>
        </div>
        <Toggle on={on} onChange={setOn} label="Rejada moslashuvchan sarfni ishlatish" />
      </div>
      {ready ? (
        <p className="small">
          Formula bo‘yicha {est.prior} kkal edi; sizning kundalik va vazningiz{' '}
          {diff === 0 ? 'uni tasdiqladi' : `${Math.abs(diff)} kkal ${diff > 0 ? 'ko‘proq' : 'kamroq'} sarflayotganingizni ko‘rsatdi`}.{' '}
          {on ? 'Kaloriya rejasi shu asosda.' : 'Yoqsangiz, kaloriya rejasi shu raqamdan hisoblanadi.'}
        </p>
      ) : (
        <p className="small muted">
          Kaloriyani formula emas, aynan sizning tanangiz bo‘yicha hisoblash uchun: 3 hafta ichida kamida 8 kun ovqatni to‘liq yozing va 4+ marta (10 kun oralig‘ida) tortiling.
        </p>
      )}
      <div className="conf-bar" role="img" aria-label={`Ishonch: ${Math.round(est.confidence * 100)}%`}>
        {[0, 1, 2].map((i) => (
          <i key={i} className={est.updates > i ? 'on' : ''} />
        ))}
      </div>
      <div className="grid-2 small">
        <Stat k="To‘liq yozilgan kunlar" v={`${est.loggedDays} / 21`} />
        <Stat k="Tortilish" v={`${est.weighIns} marta`} />
        <Stat k="O‘rtacha iste’mol" v={est.avgIntake ? `${est.avgIntake} kkal` : '—'} />
        <Stat k="Vazn trendi" v={est.trendPerWeek !== null ? `${est.trendPerWeek > 0 ? '+' : ''}${String(est.trendPerWeek).replace('.', ',')} kg/hafta` : '—'} />
      </div>
      <Note label="Qanday hisoblanadi">
        Energiya balansi: sarf = iste’mol − 7700 × vazn o‘zgarishi (Hall 2008). Baho har hafta silliq yangilanadi (±150 kkal dan oshmaydi), kun bo‘yi chala yozilgan kunlar hisobga olinmaydi.{' '}
        <Link to="/lesson/tdee-body" className="strong" style={{ color: 'var(--accent)' }}>
          Batafsil
        </Link>
      </Note>
    </div>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div className="stack" style={{ gap: 2 }}>
      <span className="tiny muted">{k}</span>
      <span className="strong num">{v}</span>
    </div>
  );
}
