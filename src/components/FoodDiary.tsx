// Ovqat kundaligi qismlari: yozuv matni, makro qatorlari, mahal tugmalari va kundalik + vazn asosidagi moslashuvchan sarf
// (adaptive TDEE). Asosiy ko'rinish — FoodPlate, ovqat yozish oynasi — EatSheet.
import { Link } from 'react-router-dom';
import type { FoodItem } from '../data/foods';
import { foodImg } from '../data/foodImages';
import { foodIcon } from '../data/quickFoods';
import type { TdeeEstimate } from '../engine/nutrition';
import { fmtG } from '../engine/plate';
import type { FoodEntry } from '../types';
import { FoodIcon } from './ui/FoodIcon';
import { FoodImg } from './FoodImg';
import { Note } from './ui/Fold';
import { Toggle } from './ui/controls';

export const MEALS = ['Nonushta', 'Tushlik', 'Kechki ovqat', 'Tamaddi'] as const;
/** jo'nalish kelishigi: "tushlik" + ga → "tushlikka" */
export const MEALS_TO = ['Nonushtaga', 'Tushlikka', 'Kechki ovqatga', 'Tamaddiga'] as const;
type Meal = FoodEntry['meal'];

/** "1 kosa · oqsil 12 g · uglevod 40 g · yog‘ 9 g" — bo'sh qismlarsiz (qo'lda kiritilganda faqat kaloriya bo'lishi mumkin) */
export function entryMeta(e: FoodEntry): string {
  const parts = [e.label ?? (e.g ? `${e.g} g` : '')];
  if (e.p || e.c || e.f) parts.push(`oqsil ${fmtG(e.p)} g`, `uglevod ${fmtG(e.c)} g`, `yog‘ ${fmtG(e.f)} g`);
  return parts.filter(Boolean).join(' · ');
}

export function sumEntries(list: Pick<FoodEntry, 'kcal' | 'p' | 'f' | 'c'>[]) {
  return list.reduce((a, e) => ({ kcal: a.kcal + e.kcal, p: a.p + e.p, f: a.f + e.f, c: a.c + e.c }), { kcal: 0, p: 0, f: 0, c: 0 });
}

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

/** null — «Hozir»: yeyilgan vaqti yoziladi */
export function MealChips({ meal, setMeal }: { meal: Meal | null; setMeal: (m: Meal | null) => void }) {
  return (
    <div className="row wrap gap-6" role="radiogroup" aria-label="Qachon yedingiz">
      <button role="radio" aria-checked={meal === null} className={`chip sm ${meal === null ? 'on' : ''}`} onClick={() => setMeal(null)}>
        Hozir
      </button>
      {MEALS.map((n, i) => (
        <button key={n} role="radio" aria-checked={meal === i} className={`chip sm ${meal === i ? 'on' : ''}`} onClick={() => setMeal(i as Meal)}>
          {n}
        </button>
      ))}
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
