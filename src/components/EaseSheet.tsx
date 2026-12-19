// «Yengilroq variant» oynasi (mashg'ulot): «Hozircha qila olmayman» havolasi, «Hali yo‘q» javobi va «⋯» menyusidan ochiladi.
// O'sha harakat va mushaklar, pastroq daraja; jihozi yo'q (lenta) varianti qulflangan holda ko'rinadi — nima yetishmasligi yoziladi.
import { useMemo, useState } from 'react';
import { EQUIPMENT, MUSCLES, shownMuscles } from '../data/catalog';
import { easeProgram, swapPlanned, type EasierVariants } from '../engine/program';
import { fx } from '../lib/fx';
import { DAYS } from '../lib/date';
import type { Exercise, PlannedExercise, Profile, Program } from '../types';
import { ExerciseThumb } from './ExerciseThumb';
import { Icon } from './ui/Icon';

/** variantning bir jumlali izohi — nima qilinadi (katalog matnida bunday qisqasi yo'q); qolganlariga — ishlaydigan mushaklar */
const DESC: Record<string, string> = {
  'negative-pull-ups': 'Stul bilan yoki sakrab tepaga chiqing, 3–5 soniyada sekin tushing',
  'scapular-pull-ups': 'Qo‘llar to‘g‘ri, faqat kuraklar bilan ko‘tariling',
  'band-assisted-pull-ups': 'Lenta oyoq ostida — tepaga chiqish osonlashadi',
  'assisted-pull-up': 'Trenajyor yordam beradi — yordam vaznini asta kamaytirasiz',
  'hanging-knee-raise': 'Osilib turib tizzalarni ko‘krakka torting',
  'knee-push-up': 'Tizzalar polda — yuk kamroq',
  'incline-push-up': 'Qo‘llar skameyka yoki stolda — yuk kamroq',
};
const descOf = (e: Exercise) => DESC[e.id] ?? `Ishlaydi: ${shownMuscles(e).map((m) => MUSCLES[m].name.toLowerCase()).join(', ')}`;

/** [0, 2, 4] → «Dushanba, chorshanba va juma» */
export function daysText(weekdays: number[]): string {
  const names = [...new Set(weekdays)].sort((a, b) => a - b).map((w, i) => (i ? DAYS[w].toLowerCase() : DAYS[w]));
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} va ${names[names.length - 1]}` : (names[0] ?? '');
}

export function EaseSheet({
  ex,
  pe,
  setsLeft,
  variants,
  profile,
  program,
  onPick,
  onMore,
}: {
  ex: Exercise;
  pe: PlannedExercise;
  /** almashtirilganda yangi mashqqa qoladigan setlar */
  setsLeft: number;
  variants: EasierVariants;
  profile: Profile;
  program: Program | null;
  onPick: (id: string, everywhere: boolean) => void;
  onMore: () => void;
}) {
  const ready = variants.ready.slice(0, 3);
  const locked = variants.locked.slice(0, 1);
  const [pick, setPick] = useState(ready[0]?.id);
  const [all, setAll] = useState(true);
  const origin = pe.easedFrom ?? ex.id;
  // dasturda qaysi kunlar o'zgaradi (do'konning o'zi bilan bir xil hisob)
  const days = useMemo(() => {
    if (!program || !pick) return [];
    const next = easeProgram(program, origin, pick, profile);
    return program.days.filter((d, i) => next.days[i] !== d).map((d) => d.weekday);
  }, [program, origin, pick, profile]);
  const meta = (v: Exercise) => {
    const np = swapPlanned(pe, v, profile);
    const unit = v.timed ? 'soniya' : 'marta';
    return `${setsLeft} set · ${np.repMin === np.repMax ? np.repMin : `${np.repMin}–${np.repMax}`} ${unit}`;
  };
  return (
    <div className="stack gap-12">
      <div>
        <h3 className="title">Yengilroq variant</h3>
        <p className="small muted ease-lead">O‘sha mushaklar ishlaydi, faqat osonroq. Kuch yetganda ilova «{ex.name}»ga qaytishni taklif qiladi.</p>
      </div>
      <div className="stack gap-8" role="radiogroup" aria-label="Yengilroq variant">
        {ready.map((v, i) => (
          <button
            key={v.id}
            type="button"
            className={`choice ease-opt ${pick === v.id ? 'on' : ''}`}
            role="radio"
            aria-checked={pick === v.id}
            onClick={() => (fx('select'), setPick(v.id))}
          >
            <ExerciseThumb ex={v} size={56} />
            <div className="grow" style={{ minWidth: 0 }}>
              <div className="ch-title">{v.name}</div>
              <div className="ch-desc">{descOf(v)}</div>
              <div className="ease-meta num">
                {i === 0 && <span className="ease-tag">Tavsiya</span>}
                <span>{meta(v)}</span>
              </div>
            </div>
            <span className="check-mark" style={{ borderRadius: 'var(--r-pill)' }}>
              <Icon name="check" size={14} />
            </span>
          </button>
        ))}
        {locked.map(({ ex: v, need }) => (
          <button key={v.id} type="button" className="choice ease-opt" role="radio" aria-checked={false} disabled>
            <ExerciseThumb ex={v} size={56} />
            <div className="grow" style={{ minWidth: 0 }}>
              <div className="ch-title">{v.name}</div>
              <div className="ch-desc ease-need">
                <Icon name="lock" size={16} />
                {need.map((q) => EQUIPMENT.find((e) => e.id === q)?.name ?? q).join(', ')} kerak — Profil → «Jihozlar»
              </div>
            </div>
          </button>
        ))}
      </div>
      {days.length > 0 && (
        // butun qator bosiladi (kalit o'zi 30 px — barmoq uchun kichik)
        <button type="button" className="ease-row" role="switch" aria-checked={all} onClick={() => (fx('toggle'), setAll(!all))}>
          <span className="grow">
            <span className="strong">Keyingi mashg‘ulotlarda ham</span>
            <span className="small muted">Dasturda: {daysText(days)}</span>
          </span>
          <span className={`toggle ${all ? 'on' : ''}`} aria-hidden />
        </button>
      )}
      <button type="button" className="btn btn-primary btn-block" disabled={!pick} onClick={() => pick && onPick(pick, all && days.length > 0)}>
        Almashtirish
      </button>
      <button type="button" className="btn btn-ghost btn-block ease-more" onClick={onMore}>
        Boshqa variantlar
      </button>
    </div>
  );
}
