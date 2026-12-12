// Tez mashg'ulot (GYMbos 09): fokus, vaqt va jihoz tanlanadi — ro'yxat darhol yangilanadi, «Boshqasi» aralashtiradi,
// pastda bitta lime «Boshlash». Uzoq tanaffusdan keyin (?light=1&min=15) — yengil: har mashqdan 2 set, «charchagan» tayyorlik.
// «O‘zim tanlayman» — erkin mashg‘ulot: mashqlarni ro‘yxatdan o‘zi belgilaydi (avval Bugun → «Hammasi» ichida edi).
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ExercisePicker } from '../components/DayEditor';
import { READY } from '../components/DayPlan';
import { ExerciseThumb } from '../components/ExerciseThumb';
import { Icon } from '../components/ui/Icon';
import { Sheet } from '../components/ui/Sheet';
import { EXERCISE_MAP, EXERCISES } from '../data/exercises';
import { manualPlanned } from '../engine/program';
import { useBack } from '../lib/useBack';
import { DUMBBELL_ONLY, FOCUS_NAME, QUICK_MINUTES, quickPick, type Focus } from '../lib/quick';
import { useToday } from '../lib/useToday';
import { useStore } from '../store/useStore';
import { fx } from '../lib/fx';

const FOCI: Focus[] = ['full', 'upper', 'lower'];
type Gear = 'gym' | 'db';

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
  // zalda gantel bo'lmasa — faqat zal jihozlari
  const hasDb = profile.equipment.includes('dumbbells');
  const [gear, setGear] = useState<Gear>('gym');
  const [shift, setShift] = useState(0);
  const [freeOpen, setFreeOpen] = useState(false);
  const pick = useMemo(
    () => quickPick({ focus, minutes, equipment: gear === 'db' ? DUMBBELL_ONLY : profile.equipment, injuries: profile.injuries, shift }),
    [focus, minutes, gear, profile.equipment, profile.injuries, shift],
  );
  // yengil rejim — doim 2 set; 15 daqiqada ham 2 set (3 ta mashq sig'sin)
  const sets = light ? 2 : pick.sets;

  const start = () => {
    if (active) return nav('/workout');
    const items = pick.items.map(({ ex }) => ({ ...manualPlanned(ex, profile), sets }));
    fx('start');
    startWorkout(null, items, light ? READY[0].v : t.readinessToday, undefined, light ? 'Yengil boshlash' : `Tez mashg‘ulot · ${FOCUS_NAME[focus].toLowerCase()}`);
    nav('/workout', { replace: true });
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
      {hasDb && (
        <div className="qk-row c2" role="group" aria-label="Jihoz">
          {seg<Gear>('gym', gear, (v) => (setGear(v), setShift(0)), 'To‘liq zal')}
          {seg<Gear>('db', gear, (v) => (setGear(v), setShift(0)), 'Faqat gantel')}
        </div>
      )}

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
      {pick.items.length === 0 && <p className="qk-none">Bu jihoz bilan mos mashq topilmadi. Boshqa qismni yoki «To‘liq zal»ni tanlang.</p>}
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
