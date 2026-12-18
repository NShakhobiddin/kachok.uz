// Jihozlarni tanlash: har bir trenajyor rasmi bilan, bir bosishda belgilanadi.
import { EQUIPMENT } from '../data/catalog';
import { equipmentImg } from '../data/equipmentImages';
import type { EquipmentId } from '../types';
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
