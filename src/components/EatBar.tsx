// Taom va retsept oynasining pastki paneli: doim ko'rinadi (oyna aylantirilganda ham) — miqdor, «Yedim · N kkal»,
// qachonga yozilishi: hozirga (vaqti bilan) yoki bosib tanlangan mahalga.
import { useState } from 'react';
import type { FoodEntry } from '../types';
import { MEALS_TO, MealChips } from './FoodDiary';
import { Icon } from './ui/Icon';

type Meal = FoodEntry['meal'];

export function EatBar({
  options,
  index,
  setIndex,
  kcal,
  meal,
  setMeal,
  added,
  onAdd,
}: {
  /** miqdor yozuvlari: «½ porsiya», «1 likopcha» … */
  options: string[];
  index: number;
  setIndex: (i: number) => void;
  kcal: number;
  /** null — hozir (vaqti yoziladi) */
  meal: Meal | null;
  setMeal: (m: Meal | null) => void;
  added: boolean;
  onAdd: () => void;
}) {
  const [pick, setPick] = useState(false);
  return (
    <div className="eat-bar">
      {pick && !added && (
        <div className="eat-meals">
          <MealChips
            meal={meal}
            setMeal={(m) => {
              setMeal(m);
              setPick(false);
            }}
          />
        </div>
      )}
      <div className="row gap-8">
        <div className="eat-qty" role="group" aria-label="Miqdor">
          <button onClick={() => setIndex(index - 1)} disabled={added || index <= 0} aria-label="Kamroq">
            <Icon name="minus" size={18} />
          </button>
          <span className="num">{options[index]}</span>
          <button onClick={() => setIndex(index + 1)} disabled={added || index >= options.length - 1} aria-label="Ko‘proq">
            <Icon name="plus" size={18} />
          </button>
        </div>
        <button className={`btn grow eat-btn ${added ? 'btn-secondary' : 'btn-primary'}${kcal >= 1000 ? ' long' : ''}`} disabled={added} onClick={onAdd}>
          <Icon name={added ? 'check' : 'plus'} size={20} />
          {added ? (
            'Qo‘shildi'
          ) : (
            <span>
              Yedim<i> · </i>
              <span className="eat-kcal">
                {kcal} <small>kkal</small>
              </span>
            </span>
          )}
        </button>
      </div>
      <button className="eat-meal" onClick={() => setPick((v) => !v)} disabled={added} aria-expanded={pick}>
        {`${meal === null ? 'Hozirga' : MEALS_TO[meal]} ${added ? 'yozildi' : 'yoziladi · boshqa vaqt'}`}
        {!added && <Icon name={pick ? 'up' : 'down'} size={14} />}
      </button>
    </div>
  );
}
