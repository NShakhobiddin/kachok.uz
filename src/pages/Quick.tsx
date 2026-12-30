// Tez mashg'ulot (GYMbos 09, izoh 9): «Bugun qaysi qism?» (6 plitka), vaqt chizg'ichi (15–60) va joy (Zal | Uy) — ro'yxat darhol yangilanadi, «Boshqasi» aralashtiradi,
// pastda bitta lime «Boshlash». Uzoq tanaffusdan keyin (?light=1&min=15) — yengil: har mashqdan 2 set, «charchagan» tayyorlik.
// «O‘zim tanlayman» — erkin mashg‘ulot: mashqlarni ro‘yxatdan o‘zi belgilaydi (avval Bugun → «Hammasi» ichida edi).
// «To‘plam sifatida saqlash» — tanlangan ro'yxat «Mening to‘plamlarim»ga yoziladi (keyin tahrirlab, qayta ishlatish uchun).
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ExercisePicker } from '../components/DayEditor';
import { READY } from '../components/DayPlan';
import { ExerciseThumb } from '../components/ExerciseThumb';
import { Icon } from '../components/ui/Icon';
import { Ruler } from '../components/ui/Ruler';
import { Sheet } from '../components/ui/Sheet';
import { EQUIPMENT } from '../data/catalog';
import { EXERCISE_MAP, EXERCISES } from '../data/exercises';
import { manualPlanned } from '../engine/program';
import { useBack } from '../lib/useBack';
import { DUMBBELL_ONLY, FOCI, FOCUS_HINT, FOCUS_NAME, QUICK_MINUTES, quickPick, type Focus } from '../lib/quick';
import { MAX_MY_ROUTINES, hasGym, newMyRoutine, nextMyTitle } from '../lib/sets';
import { useToday } from '../lib/useToday';
import { useStore } from '../store/useStore';
import { fx } from '../lib/fx';
import { leaveWith } from '../lib/pageMotion';
import { BackButton } from '../components/ui/BackButton';
import type { EquipmentId } from '../types';

/** joy: zal (profildagi zal jihozlari, profil uyniki bo'lsa — to'liq zal) yoki uy */
type Place = 'gym' | 'home';
/** uyda: profildagi uy jihozlari, faqat gantel yoki jihozsiz (o'z vazni) */
type HomeGear = 'mine' | 'db' | 'none';
const FULL_GYM = EQUIPMENT.map((e) => e.id);
const NO_GEAR: EquipmentId[] = [];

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
    return QUICK_MINUTES.includes(q) ? q : 30;
  });
  const gym = hasGym(profile);
  // uyda: zal profilida — gantel yoki jihozsiz; uy jihozlari bor profilda — avval «Jihozlarim» (faqat gantel bo'lsa — «Gantel bor» o'zi)
  const onlyDb = profile.equipment.length === 1 && profile.equipment[0] === 'dumbbells';
  const homeGears: HomeGear[] = !gym && profile.equipment.length && !onlyDb ? ['mine', 'db', 'none'] : ['db', 'none'];
  const [place, setPlace] = useState<Place>(gym ? 'gym' : 'home');
  const [homeGear, setHomeGear] = useState<HomeGear>(gym ? 'db' : homeGears[0] === 'mine' ? 'mine' : profile.equipment.length ? 'db' : 'none');
  const equipment = place === 'gym' ? (gym ? profile.equipment : FULL_GYM) : homeGear === 'mine' ? profile.equipment : homeGear === 'db' ? DUMBBELL_ONLY : NO_GEAR;
  const [shift, setShift] = useState(0);
  const [freeOpen, setFreeOpen] = useState(false);
  const myRoutines = useStore((s) => s.myRoutines);
  const saveMyRoutine = useStore((s) => s.saveMyRoutine);
  const [savedId, setSavedId] = useState<string | null>(null);
  const pick = useMemo(
    () => quickPick({ focus, minutes, equipment, injuries: profile.injuries, healthFlags: profile.healthFlags, level: profile.level, shift, sex: profile.sex }),
    [focus, minutes, equipment, profile.injuries, profile.healthFlags, profile.level, profile.sex, shift],
  );
  // ro'yxat o'zgarsa — «saqlandi» belgisi olinadi (yangi ro'yxat hali saqlanmagan)
  useEffect(() => setSavedId(null), [pick]);
  // yengil rejim — doim 2 set; 15 daqiqada ham 2 set (3 ta mashq sig'sin)
  const sets = light ? 2 : pick.sets;

  const start = () => {
    if (active) return nav('/workout');
    const items = pick.items.map(({ ex }) => ({ ...manualPlanned(ex, profile), sets }));
    fx('start');
    leaveWith(
      () => startWorkout(null, items, light ? READY[0].v : t.readinessToday, undefined, light ? 'Yengil boshlash' : `Tez mashg‘ulot · ${FOCUS_NAME[focus].toLowerCase()}`, undefined, equipment.includes('cardio')),
      () => nav('/workout', { replace: true }),
    );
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
    leaveWith(
      () => startWorkout(null, ids.flatMap((id) => (EXERCISE_MAP[id] ? [manualPlanned(EXERCISE_MAP[id], profile)] : [])), t.readinessToday, undefined, undefined, undefined, equipment.includes('cardio')),
      () => nav('/workout', { replace: true }),
    );
  };
  const seg = <T extends string | number>(value: T, cur: T, set: (v: T) => void, label: string) => (
    <button key={String(value)} className={`qk-chip ${value === cur ? 'on' : ''}`} aria-pressed={value === cur} onClick={() => set(value)}>
      {label}
    </button>
  );

  return (
    <div className="page qk">
      <header className="qk-head">
        <BackButton onClick={back} />
        <h1>{light ? 'Yengil boshlash' : 'Tez mashg‘ulot'}</h1>
      </header>

      <h2 className="qk-q" id="qk-area">
        Bugun qaysi qism?
      </h2>
      <div className="qk-areas" role="group" aria-labelledby="qk-area">
        {FOCI.map((f) => (
          <button key={f} className={`qk-area ${f === focus ? 'on' : ''}`} aria-pressed={f === focus} onClick={() => (setFocus(f), setShift(0))}>
            <b>{FOCUS_NAME[f]}</b>
            <span>{FOCUS_HINT[f]}</span>
          </button>
        ))}
      </div>

      <div className="qk-sec">
        <h3 id="qk-time">Qancha vaqt?</h3>
        <span className="qk-val" aria-hidden="true">
          <b className="num">{minutes}</b>daqiqa
        </span>
      </div>
      <Ruler values={QUICK_MINUTES} value={minutes} onChange={setMinutes} label="Qancha vaqt" major={(m) => m % 15 === 0} valueText={(m) => `${m} daqiqa`} />

      <div className="qk-sec">
        <h3 id="qk-place">Qayerda?</h3>
      </div>
      <div className="qk-place" role="group" aria-labelledby="qk-place">
        {(['gym', 'home'] as const).map((p) => (
          <button key={p} className={p === place ? 'on' : ''} aria-pressed={p === place} onClick={() => (setPlace(p), setShift(0))}>
            <Icon name={p === 'gym' ? 'dumbbell' : 'home'} size={22} /> {p === 'gym' ? 'Zal' : 'Uy'}
          </button>
        ))}
      </div>
      {place === 'home' && (
        <div className="qk-home" role="group" aria-label="Uyda nima bor">
          <span aria-hidden="true">Uyda:</span>
          {homeGears.map((g) => seg<HomeGear>(g, homeGear, (v) => (setHomeGear(v), setShift(0)), g === 'mine' ? 'Jihozlarim' : g === 'db' ? 'Gantel bor' : 'Jihozsiz'))}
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
      {pick.items.length === 0 && <p className="qk-none">Bu jihoz bilan mos mashq topilmadi. Boshqa qismni yoki boshqa jihozni tanlang.</p>}
      {!light && pick.items.length > 0 && (
        <div className="qk-acts">
          {savedId ? (
            <Link className="qk-own qk-saved" to={`/routine/${savedId}`}>
              <Icon name="check" size={18} /> Saqlandi — to‘plamni ochish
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
