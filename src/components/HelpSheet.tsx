// «Nima bo‘ldi?» — mashg'ulot paytida reja buzilsa: joyi band, vaqt kam, og'riq, juda og'ir yoki o'z so'zi bilan.
// Hech narsa so'ramasdan o'zgarmaydi: odam tanlaydi, vaqt qisqartirilsa — «Qaytarish» bilan avvalgisi qaytadi.
import { useEffect, useMemo, useRef, useState } from 'react';
import { EXERCISE_MAP } from '../data/exercises';
import { GENERAL_WARMUP_MIN } from '../engine/program';
import { fx } from '../lib/fx';
import { busySwaps, fitMinutes, leftMinutes, parseTrouble, toolName, type Fit, type Trouble } from '../lib/trouble';
import type { ActiveWorkout } from '../store/useStore';
import type { Exercise, Profile } from '../types';
import { ExerciseThumb } from './ExerciseThumb';
import { Icon } from './ui/Icon';

const TILES: { k: Exclude<Trouble, 'alarm'>; icon: 'user' | 'clock' | 'alert' | 'dumbbell'; name: string }[] = [
  { k: 'busy', icon: 'user', name: 'Joyi band' },
  { k: 'time', icon: 'clock', name: 'Vaqtim kam' },
  { k: 'pain', icon: 'alert', name: 'Og‘riq bor' },
  { k: 'heavy', icon: 'dumbbell', name: 'Juda og‘ir' },
];
const MINUTES = [5, 10, 15, 20, 30, 45];

export interface HelpActs {
  swap: (id: string) => void;
  /** to'liq almashtirish ro'yxati */
  swapList: () => void;
  /** keyingi bajarilmagan mashq; qolmagan bo'lsa — undefined */
  next?: () => void;
  trim: (f: Fit) => void;
  pain: () => void;
  /** qolgan setlar yengillashadi: «47,5 kg → 42,5 kg»; vaznsiz mashqda yo'q */
  lighter?: { text: string; run: () => void };
  /** «Yengilroq variant» oynasi */
  ease?: () => void;
}

/** warmed — kardio isinish bajarilgan yoki o'tkazib yuborilgan (qolgan vaqtga qo'shilmaydi) */
export function HelpSheet({ ex, active, profile, warmed, acts }: { ex: Exercise; active: ActiveWorkout; profile: Profile; warmed: boolean; acts: HelpActs }) {
  const [step, setStep] = useState<Trouble | 'tell' | null>(null);
  const [minutes, setMinutes] = useState<number>();
  const go = (kind: Trouble, m?: number) => {
    fx('select');
    if (kind === 'pain') return acts.pain();
    setMinutes(m);
    setStep(kind);
  };
  if (step === 'busy') return <Busy ex={ex} active={active} profile={profile} acts={acts} />;
  if (step === 'time') return <Time active={active} warmed={warmed} first={minutes} onTrim={acts.trim} />;
  if (step === 'heavy') return <Heavy acts={acts} />;
  if (step === 'alarm') return <Alarm onBack={() => go('pain')} />;
  if (step === 'tell') return <Tell onKind={go} />;
  return (
    <div className="stack gap-8">
      <h3 className="title ea-title ea-first">Nima bo‘ldi?</h3>
      <div className="hlp-4">
        {TILES.map((t) => (
          <button key={t.k} className={t.k === 'pain' ? 'rd' : ''} onClick={() => go(t.k)}>
            <Icon name={t.icon} size={24} />
            <b>{t.name}</b>
          </button>
        ))}
      </div>
      <button className="hlp-tell" onClick={() => (fx('tap'), setStep('tell'))}>
        <Icon name="edit" size={20} /> Boshqa narsa, yozib beraman
      </button>
    </div>
  );
}

function Busy({ ex, active, profile, acts }: { ex: Exercise; active: ActiveWorkout; profile: Profile; acts: HelpActs }) {
  const list = useMemo(
    () =>
      busySwaps(
        ex.id,
        profile,
        active.log.exercises.map((e) => e.exerciseId),
      ),
    [ex.id, profile, active.log.exercises],
  );
  return (
    <div className="stack gap-12">
      <h3 className="title ea-title ea-first">{list.length ? 'O‘rniga bittasini tanlang' : 'O‘rniga mashq topilmadi'}</h3>
      <p className="small text-2">{list.length ? `${ex.name} joyi band. Set va marta o‘zgarmaydi.` : `${ex.name} o‘rnini bosadigan mashq jihozlaringizda yo‘q.`}</p>
      {list.length > 0 && (
        <ul className="hlp-list">
          {list.map((e) => (
            <li key={e.id}>
              <button onClick={() => (fx('select'), acts.swap(e.id))}>
                <ExerciseThumb ex={e} size={52} />
                <span>
                  <b>{e.name}</b>
                  <small>{toolName(e)}</small>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="hlp-alts">
        {acts.next && (
          <button className="ask-alt" onClick={acts.next}>
            Keyingi mashqqa o‘taman
          </button>
        )}
        {list.length > 0 && (
          <button className="ask-alt" onClick={acts.swapList}>
            Hamma almashtirishlar
          </button>
        )}
      </div>
    </div>
  );
}

/** bajarilmagan ishchi setlar */
const openSets = (a: ActiveWorkout) => a.log.exercises.reduce((n, e) => n + e.sets.filter((s) => !s.done && !s.warmup).length, 0);

function Time({ active, warmed, first, onTrim }: { active: ActiveWorkout; warmed: boolean; first?: number; onTrim: (f: Fit) => void }) {
  const left = leftMinutes(active.log.exercises, active.plan, warmed);
  const opts = MINUTES.filter((m) => m < left);
  if (first && first < left && !opts.includes(first)) opts.push(first);
  opts.sort((a, b) => a - b);
  // boshida — qolgan vaqtning yarmiga eng yaqini
  const [m, setM] = useState(() => (first && first < left ? first : ([...opts].sort((a, b) => Math.abs(a - left / 2) - Math.abs(b - left / 2))[0] ?? 0)));
  const fit = useMemo(() => (m ? fitMinutes(active.log.exercises, active.plan, m, active.index, warmed) : null), [active.log.exercises, active.plan, active.index, m, warmed]);
  if (!fit)
    return (
      <div className="stack gap-12">
        <h3 className="title ea-title ea-first">Oz qoldi</h3>
        <p className="text-2">{left ? `Shundoq ham taxminan ${left} daqiqa qoldi. Setlarni odatdagidek tugating.` : 'Hamma setlar bajarilgan. «Tugatish»ni bosing.'}</p>
      </div>
    );
  const gone = fit.gone.map((id) => EXERCISE_MAP[id]?.name ?? id);
  return (
    <div className="stack gap-12">
      <h3 className="title ea-title ea-first">Qancha vaqt bor?</h3>
      <p className="small text-2">Hozirgi rejada yana {left} daqiqa.</p>
      <div className="ea-hints" role="radiogroup" aria-label="Qancha vaqt bor">
        {opts.map((x) => (
          <button key={x} role="radio" aria-checked={x === m} className={`qk-chip ${x === m ? 'on' : ''}`} onClick={() => (fx('tap'), setM(x))}>
            {x} daqiqa
          </button>
        ))}
      </div>
      <div className="hlp-fit" aria-live="polite">
        <b className="num">
          {fit.open} mashq, {fit.sets} set, {fit.minutes} daqiqa
        </b>
        <span>{gone.length ? `Bugun qoldiriladi: ${gone.join(', ')}.` : openSets(active) > fit.sets ? 'Mashqlar qoladi, set va dam qisqaradi.' : 'Mashq va setlar qoladi, dam qisqaradi.'}</span>
        {!warmed && !active.log.exercises.some((e) => e.sets.some((s) => s.done)) && <span>Shundan {GENERAL_WARMUP_MIN} daqiqa isinish.</span>}
        {fit.minutes > m && <span>Bundan qisqa qilib bo‘lmaydi.</span>}
      </div>
      <button className="btn btn-primary btn-block ask-cta" onClick={() => onTrim(fit)}>
        Qisqartirish
      </button>
    </div>
  );
}

function Heavy({ acts }: { acts: HelpActs }) {
  const rows = [
    acts.lighter && { name: 'Vaznni kamaytirish', text: acts.lighter.text, run: acts.lighter.run },
    acts.ease && { name: 'Yengilroq variant', text: 'Shu mashqning osonroq usuli', run: acts.ease },
    { name: 'Boshqa mashq', text: 'Shu mushakka boshqasini tanlayman', run: acts.swapList },
  ].filter((x) => !!x);
  return (
    <div className="stack gap-8">
      <h3 className="title ea-title ea-first">Yengillashtiramiz</h3>
      {rows.map((r) => (
        <button key={r.name} className="choice" onClick={() => (fx('select'), r.run())}>
          <div className="grow">
            <div className="ch-title">{r.name}</div>
            <div className="ch-desc num">{r.text}</div>
          </div>
        </button>
      ))}
    </div>
  );
}

function Alarm({ onBack }: { onBack: () => void }) {
  return (
    <div className="stack gap-12">
      <h3 className="title ea-title ea-first" style={{ color: 'var(--red)' }}>
        Mashqni to‘xtating
      </h3>
      <p>O‘tiring va dam oling. Ko‘krakda og‘riq, nafas qisishi yoki kuchli bosh aylanishi o‘tmasa, tez yordam chaqiring.</p>
      <a href="tel:103" className="btn btn-danger btn-block ask-cta">
        <Icon name="phone" size={18} /> 103, tez yordam
      </a>
      <button className="ask-alt" onClick={onBack}>
        Bu mushak yoki bo‘g‘im og‘rig‘i
      </button>
    </div>
  );
}

function Tell({ onKind }: { onKind: (k: Trouble, minutes?: number) => void }) {
  const [text, setText] = useState('');
  const [miss, setMiss] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);
  const go = () => {
    if (!text.trim()) return ref.current?.focus();
    const t = parseTrouble(text);
    if (t.kind) return onKind(t.kind, t.minutes);
    fx('warn');
    setMiss(true);
  };
  return (
    <div className="stack gap-12">
      <h3 className="title ea-title ea-first">Nima bo‘ldi?</h3>
      <div className="ea-field ask-field">
        <textarea
          ref={ref}
          rows={2}
          value={text}
          placeholder="10 daqiqam qoldi, yelkam og‘riyapti"
          aria-label="Nima bo‘lganini yozing"
          aria-describedby="hlp-help"
          enterKeyHint="go"
          autoCapitalize="sentences"
          onChange={(e) => (setText(e.target.value.replace(/\n/g, ' ').slice(0, 200)), setMiss(false))}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
              e.preventDefault();
              go();
            }
          }}
        />
        <div className="row between gap-8 ask-tools">
          <span id="hlp-help" className={`small ${miss ? 'ask-miss' : 'muted'}`} role={miss ? 'alert' : undefined}>
            {miss ? 'Tushunmadim. Pastdagidan birini bosing.' : 'Oddiy gap bilan yozing'}
          </span>
        </div>
      </div>
      <div className="ea-hints" role="group" aria-label="Tayyor javoblar">
        {TILES.map((t) => (
          <button key={t.k} onClick={() => onKind(t.k)}>
            {t.name}
          </button>
        ))}
      </div>
      <button className="btn btn-primary btn-block ask-cta" onClick={go}>
        Yordam ber
      </button>
    </div>
  );
}
