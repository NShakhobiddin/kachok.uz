// Jihozlarni tanlash: har bir trenajyor rasmi bilan, bir bosishda belgilanadi.
import { EQUIPMENT, EQUIPMENT_GROUPS, EQUIPMENT_QUICK } from '../data/catalog';
import { equipmentImg } from '../data/equipmentImages';
import type { EquipmentId } from '../types';
import { Fold } from './ui/Fold';
import { Icon } from './ui/Icon';

/** ids — faqat shu jihozlar, shu tartibda (masalan, «Uyda nima bor?»); berilmasa — hammasi */
export function EquipmentGrid({ value, onChange, ids }: { value: EquipmentId[]; onChange: (v: EquipmentId[]) => void; ids?: EquipmentId[] }) {
  const list = ids ? ids.flatMap((id) => EQUIPMENT.filter((e) => e.id === id)) : EQUIPMENT;
  return (
    <div className="eq-grid">
      {list.map((e) => {
        const on = value.includes(e.id);
        const src = equipmentImg(e.id);
        return (
          <button
            key={e.id}
            type="button"
            className={`eq-card ${on ? 'on' : ''}`}
            aria-pressed={on}
            aria-label={`${e.name}: ${e.hint}`}
            title={e.hint}
            onClick={() => onChange(on ? value.filter((x) => x !== e.id) : [...value, e.id])}
          >
            <span className="eq-img">{src ? <img src={src} alt="" loading="lazy" decoding="async" /> : <Icon name="dumbbell" size={26} />}</span>
            <span className="eq-name">{e.name}</span>
            <span className="eq-check" aria-hidden="true">
              <Icon name="check" size={12} />
            </span>
          </button>
        );
      })}
    </div>
  );
}

const sameSet = (a: EquipmentId[], b: EquipmentId[]) => a.length === b.length && a.every((x) => b.includes(x));

/** Profil → «Jihozlar»: holat qatori, tez tanlash (4 ta tayyor ro'yxat) va guruhlar — «Uy uchun» birinchi, ochiq */
export function EquipmentPicker({ value, onChange }: { value: EquipmentId[]; onChange: (v: EquipmentId[]) => void }) {
  return (
    <div className="stack gap-12 eq-picker">
      <p className="small muted">{value.length ? `${value.length} ta tanlangan` : 'Hech narsa tanlanmagan — dastur o‘z vazningiz bilan tuziladi'}</p>
      <div className="stack gap-8">
        <span className="eyebrow">Tez tanlash</span>
        <div className="segmented" role="radiogroup" aria-label="Tez tanlash">
          {EQUIPMENT_QUICK.map((q) => {
            const on = sameSet(value, q.items);
            return (
              <button key={q.id} type="button" role="radio" aria-checked={on} className={on ? 'on' : ''} onClick={() => onChange([...q.items])}>
                {q.name}
              </button>
            );
          })}
        </div>
      </div>
      <div className="stack gap-8 mt-4">
        <span className="eyebrow">Yoki o‘zingiz belgilang</span>
        <div className="fold-list">
          {EQUIPMENT_GROUPS.map((g, i) => (
            <Fold
              key={g.id}
              className="eq-fold"
              title={g.name}
              hint={g.hint}
              open={i === 0}
              aside={
                <span className="small muted num" style={{ flex: 'none' }}>
                  {g.items.filter((id) => value.includes(id)).length}/{g.items.length}
                </span>
              }
            >
              <EquipmentGrid ids={g.items} value={value} onChange={onChange} />
            </Fold>
          ))}
        </div>
      </div>
    </div>
  );
}
