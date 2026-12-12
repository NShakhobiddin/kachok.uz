// Tez mashg'ulot (GYMbos 09): fokus, vaqt va jihoz tanlanadi — ro'yxat darhol yangilanadi, «Boshqasi» aralashtiradi,
// pastda bitta lime «Boshlash». Uzoq tanaffusdan keyin (?light=1&min=15) — yengil: har mashqdan 2 set, «charchagan» tayyorlik.
// «O‘zim tanlayman» — erkin mashg‘ulot: mashqlarni ro‘yxatdan o‘zi belgilaydi (avval Bugun → «Hammasi» ichida edi).
// «To‘plam sifatida saqlash» — tanlangan ro'yxat «Mening to‘plamlarim»ga yoziladi (keyin tahrirlab, qayta ishlatish uchun).
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ExercisePicker } from '../components/DayEditor';
import { READY } from '../components/DayPlan';
import { ExerciseThumb } from '../components/ExerciseThumb';
import { Icon } from '../components/ui/Icon';
import { Sheet } from '../components/ui/Sheet';
import { EXERCISE_MAP, EXERCISES } from '../data/exercises';
import { manualPlanned } from '../engine/program';
import { useBack } from '../lib/useBack';
import { DUMBBELL_ONLY, FOCI, FOCUS_NAME, QUICK_MINUTES, quickPick, type Focus } from '../lib/quick';
import { MAX_MY_ROUTINES, hasGym, newMyRoutine, nextMyTitle } from '../lib/sets';
import { useToday } from '../lib/useToday';
import { useStore } from '../store/useStore';
import { fx } from '../lib/fx';

/** jihoz: profildagi ro'yxat (zal yoki uydagi jihozlar), faqat gantel yoki jihozsiz (o'z vazni) */
type Gear = 'mine' | 'db' | 'none';

export default function Quick() {
  const nav = useNavigate();
  const back = useBack('/');
  const [params] = useSearchParams();
  const light = params.get('light') === '1';
  const profile = useStore((s) => s.profile)!;
  const active = useStore((s) => s.active);
  const startWorkout = useStore((s) => s.startWorkout);
  const t = useToday();
  const [focus, setFocus] = useState<Focus>('full');
  const [minutes, setMinutes] = useState<number>(() => {
    const q = Number(params.get('min'));
    return (QUICK_MINUTES as readonly number[]).includes(q) ? q : 30;
  });
  // profilda jihoz yo'q bo'lsa — «Jihozlarim» «Jihozsiz» bilan bir xil, ko'rsatilmaydi
  const gears: Gear[] = profile.equipment.length ? ['mine', 'db', 'none'] : ['db', 'none'];
  const [gear, setGear] = useState<Gear>(profile.equipment.length ? 'mine' : 'none');
  const [shift, setShift] = useState(0);
  const [freeOpen, setFreeOpen] = useState(false);
  const myRoutines = useStore((s) => s.myRoutines);
  const saveMyRoutine = useStore((s) => s.saveMyRoutine);
  const [savedId, setSavedId] = useState<string | null>(null);
  const pick = useMemo(
    () => quickPick({ focus, minutes, equipment: gear === 'db' ? DUMBBELL_ONLY : gear === 'none' ? [] : profile.equipment, injuries: profile.injuries, shift, sex: profile.sex }),
    [focus, minutes, gear, profile.equipment, profile.injuries, profile.sex, shift],
  );
  // ro'yxat o'zgarsa — «saqlandi» belgisi olinadi (yangi ro'yxat hali saqlanmagan)
  useEffect(() => setSavedId(null), [pick]);
  // yengil rejim — doim 2 set; 15 daqiqada ham 2 set (3 ta mashq sig'sin)
  const sets = light ? 2 : pick.sets;

  const start = () => {
    if (active) return nav('/workout');
    const items = pick.items.map(({ ex }) => ({ ...manualPlanned(ex, profile), sets }));
    fx('start');
    startWorkout(null, items, light ? READY[0].v : t.readinessToday, undefined, light ? 'Yengil boshlash' : `Tez mashg‘ulot · ${FOCUS_NAME[focus].toLowerCase()}`);
    nav('/workout', { replace: true });
  };
  const save = () => {
    const m = newMyRoutine(
      nextMyTitle(Object.values(myRoutines), `${FOCUS_NAME[focus]} — ${pick.minutes} daq`),
      pick.items.map(({ ex }) => ({ ...manualPlanned(ex, profile), sets })),
    );
    if (saveMyRoutine(m)) setSavedId(m.id);
  };
  const startFree = (ids: string[]) => {
    setFreeOpen(false);
    fx('start');
    startWorkout(null, ids.flatMap((id) => (EXERCISE_MAP[id] ? [manualPlanned(EXERCISE_MAP[id], profile)] : [])), t.readinessToday);
    nav('/workout', { replace: true });
  };
  const seg = <T extends string | number>(value: T, cur: T, set: (v: T) => void, label: string) => (
    <button key={String(value)} className={`qk-opt ${value === cur ? 'on' : ''}`} aria-pressed={value === cur} onClick={() => set(value)}>
      {label}
    </button>
  );

  return (
    <div className="page qk">
      <header className="qk-head">
        <button className="qk-back" onClick={back} aria-label="Orqaga">
          <Icon name="left" size={24} />
        </button>
        <h1>{light ? 'Yengil boshlash' : 'Tez mashg‘ulot'}</h1>
      </header>

      <div className="qk-row c3" role="group" aria-label="Qaysi qism">
        {FOCI.map((f) => seg(f, focus, (v) => (setFocus(v), setShift(0)), FOCUS_NAME[f]))}
      </div>
      <div className="qk-row c4" role="group" aria-label="Qancha vaqt">
        {QUICK_MINUTES.map((m) => seg<number>(m, minutes, setMinutes, `${m} daq`))}
      </div>
      <div className={`qk-row c${gears.length}`} role="group" aria-label="Jihoz">
        {gears.map((g) => seg<Gear>(g, gear, (v) => (setGear(v), setShift(0)), g === 'mine' ? (hasGym(profile) ? 'To‘liq zal' : 'Jihozlarim') : g === 'db' ? 'Gantel' : 'Jihozsiz'))}
      </div>

      <div className="qk-sum" aria-live="polite">
        <div>
          <b className="num">
            {pick.items.length} ta mashq, {pick.minutes} daq
          </b>
          {pick.short && <span>Bu jihozda boshqa mashq yo‘q</span>}
        </div>
        <button className="qk-mix" onClick={() => setShift((k) => k + 1)} disabled={pick.items.length === 0}>
          <Icon name="shuffle" size={20} /> Boshqasi
        </button>
      </div>

      <ul className="qk-list">
        {pick.items.map(({ ex, group }) => (
          <li key={ex.id}>
            <button className="qk-item" onClick={() => nav(`/exercise/${ex.id}`)} aria-label={`${ex.name}: ${group}, ${sets} set. Batafsil`}>
              <ExerciseThumb ex={ex} size={48} />
              <span>
                <b>{ex.name}</b>
                <span>
                  {group}, {sets} set
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {pick.items.length === 0 && <p className="qk-none">Bu jihoz bilan mos mashq topilmadi. Boshqa qismni yoki boshqa jihozni tanlang.</p>}
      {!light && pick.items.length > 0 && (
        <div className="qk-acts">
          {savedId ? (
            <Link className="qk-own qk-saved" to={`/routine/${savedId}`}>
              <Icon name="check" size={18} stroke={2.5} /> Saqlandi — to‘plamni ochish
            </Link>
          ) : (
            Object.keys(myRoutines).length < MAX_MY_ROUTINES && (
              <button className="qk-own" onClick={save}>
                To‘plam sifatida saqlash
              </button>
            )
          )}
        </div>
      )}
      {!active && !light && (
        <button className="qk-own" onClick={() => setFreeOpen(true)}>
          Mashqlarni o‘zim tanlayman
        </button>
      )}

      <Sheet open={freeOpen} onClose={() => setFreeOpen(false)} label="Erkin mashg‘ulot">
        {freeOpen && (
          <ExercisePicker title="Bugun qaysi mashqlar?" search equipment={profile.equipment} list={[...EXERCISES].sort((a, b) => b.score - a.score)} cta="Boshlash" onPickMany={startFree} />
        )}
      </Sheet>

      <div className="qk-go">
        <button className="qk-start" onClick={start} disabled={!active && pick.items.length === 0}>
          <Icon name="play" size={24} /> {active ? 'Davom ettirish' : 'Boshlash'}
        </button>
      </div>
    </div>
  );
}
