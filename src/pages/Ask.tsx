// «AI bilan tuzish» natijasi: bir martalik («Tayyor» — bitta karta: daqiqa, tana xaritasi, mashqlar) yoki doimiy («Sizning haftangiz» — kunlar va kunlik ovqat).
// Tushunilgani ostida chiplar bo'lib turadi: xato bo'lsa, bosib o'zgartiriladi — natija darhol qayta tuziladi.
// Hozirgi reja «Qo‘llash» bosilguncha o'zgarmaydi; qo'llangach «Bugun»da «Bekor qilish» chiqadi.
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { BodyMap2D, litFromLoad } from '../components/BodyMap2D';
import { READY } from '../components/DayPlan';
import { ExerciseThumb } from '../components/ExerciseThumb';
import { HandIcon } from '../components/ui/HandIcon';
import { Icon } from '../components/ui/Icon';
import { Ruler } from '../components/ui/Ruler';
import { Sheet } from '../components/ui/Sheet';
import { INJURIES } from '../data/catalog';
import { EXERCISE_MAP } from '../data/exercises';
import { planLoad } from '../engine/bodyLoad';
import { HAND_NAMES, handNorm } from '../engine/hands';
import { fmtKcal } from '../engine/plate';
import { fmtDose } from '../engine/progression';
import { clampNow, EMPTY_WISH, SESSION_STEPS, type Wish, type WishPart } from '../engine/wish';
import { DAYS, DAYS_SHORT } from '../lib/date';
import { fx } from '../lib/fx';
import { leaveWith } from '../lib/pageMotion';
import { DUMBBELL_ONLY, QUICK_MINUTES } from '../lib/quick';
import { hasGym } from '../lib/sets';
import { useBack } from '../lib/useBack';
import { useNutrition } from '../lib/useNutrition';
import { useToday } from '../lib/useToday';
import { applyForever } from '../lib/wishApply';
import { defaultPart, gearOf, GOAL_SHORT, LOAD_NAME, nowMinutes, PART_IDS, PART_NAME, painOf, painText, partsText, placeOf, placeText, planForever, planNow } from '../lib/wishPlan';
import { useStore } from '../store/useStore';
import type { Goal } from '../types';

type Panel = 'minutes' | 'place' | 'part' | 'load' | 'pain' | 'days' | 'goal';
type SetWish = (patch: Partial<Wish>) => void;
const FOCI: WishPart[] = ['full', 'upper', 'lower', 'glutes', 'arms', 'core'];
const HAND_SHORT = ['go‘sht, tuxum', 'non, guruch', 'sabzavot', 'yog‘'];
const HAND_SHORT_VEG = ['tuxum, loviya', ...HAND_SHORT.slice(1)];

/** o'zgartirilgan istak: mashq sahifasidan «orqaga» qaytilganda saqlangan bo'lsin (manzil kaliti bo'yicha; tarixga yozilmaydi — ochiq oyna belgisini buzardi) */
let kept: { key: string; wish: Wish } | null = null;

export default function Ask() {
  const nav = useNavigate();
  const loc = useLocation();
  const back = useBack('/');
  const [params] = useSearchParams();
  // ?min=30 — bot kartasidagi «30 daqiqam bor»: istak shu daqiqadan iborat
  const min = Number(params.get('min'));
  const given = (loc.state as { wish?: Wish } | null)?.wish ?? (min > 0 ? { ...EMPTY_WISH, minutes: clampNow(min) } : undefined);
  const [wish, setAll] = useState<Wish>(() => (kept?.key === loc.key ? kept.wish : (given ?? EMPTY_WISH)));
  const [panel, setPanel] = useState<Panel | null>(null);
  const set: SetWish = (patch) => setAll((w) => ({ ...w, ...patch }));
  // istaksiz ochilgan (havola, qayta yuklash) — so'raladigan joy «Bugun»da
  const empty = !given;
  useEffect(() => {
    if (empty) nav('/', { replace: true });
  }, [empty, nav]);
  useEffect(() => {
    kept = { key: loc.key, wish };
  }, [loc.key, wish]);
  if (!given) return null;
  const props = { wish, set, open: setPanel, back };
  return (
    <div className="page ask">
      {wish.alarm ? <Stop {...props} /> : wish.forever ? <Forever {...props} /> : <Now {...props} />}
      <Sheet open={panel !== null} onClose={() => setPanel(null)} label="O‘zgartirish">
        {panel && <Editor panel={panel} wish={wish} set={set} close={() => setPanel(null)} />}
      </Sheet>
    </div>
  );
}

interface PartProps {
  wish: Wish;
  set: SetWish;
  open: (p: Panel) => void;
  back: () => void;
}

function Top({ title, back, children }: { title: string; back: () => void; children?: ReactNode }) {
  return (
    <header className="ask-top">
      <button onClick={back} aria-label="Yopish">
        <Icon name="x" size={22} />
      </button>
      <h1>{title}</h1>
      {children}
    </header>
  );
}

const Chip = ({ text, onClick }: { text: string; onClick: () => void }) => (
  <button onClick={onClick} aria-haspopup="dialog" aria-label={`${text}: o‘zgartirish`}>
    {text}
    <Icon name="down" size={16} />
  </button>
);

const Lost = ({ words }: { words: string[] }) =>
  words.length ? <p className="ask-note">Bu so‘zlarni tushunmadim: {words.slice(0, 4).map((x) => `«${x}»`).join(', ')}.</p> : null;
const Care = () => (
  <p className="ask-note">
    Mashqlar eng ehtiyotkor qoida bilan tanlandi. Doim shunday bo‘lishi uchun kasallikni <Link to="/profile">profildagi sog‘liq savollarida</Link> belgilang.
  </p>
);

// ─── Hozir uchun ───

function Now({ wish, set, open, back }: PartProps) {
  const nav = useNavigate();
  const profile = useStore((s) => s.profile)!;
  const logs = useStore((s) => s.logs);
  const active = useStore((s) => s.active);
  const startWorkout = useStore((s) => s.startWorkout);
  const t = useToday();
  const [shift, setShift] = useState(0);
  const auto = useMemo(() => defaultPart(t.doneToday ? null : t.todayDay, logs, new Date()), [t.todayDay, t.doneToday, logs]);
  const plan = useMemo(() => planNow(wish, profile, auto, shift), [wish, profile, auto, shift]);
  const lit = useMemo(() => litFromLoad(planLoad(plan.items)), [plan]);
  const parts = wish.parts.length ? wish.parts : [auto];
  const start = () => {
    if (active) return nav('/workout');
    fx('start');
    leaveWith(
      () => startWorkout(null, plan.items, plan.light ? READY[0].v : t.readinessToday, undefined, plan.title, undefined, plan.equipment.includes('cardio')),
      () => nav('/workout', { replace: true }),
    );
  };
  return (
    <>
      <Top title="Tayyor" back={back}>
        {plan.items.length > 0 && (
          <button onClick={() => (fx('tap'), setShift((n) => n + 1))} aria-label="Boshqa mashqlar">
            <Icon name="shuffle" size={22} />
          </button>
        )}
      </Top>
      {plan.items.length ? (
        <section className="ask-card" aria-label="Mashg‘ulot">
          <div className="ask-nums">
            {(
              [
                [plan.minutes, 'daqiqa'],
                [plan.items.length, 'mashq'],
                [plan.sets, 'set'],
              ] as const
            ).map(([n, u]) => (
              <span key={u}>
                <b className="num">{n}</b>
                {u}
              </span>
            ))}
          </div>
          <div className="ask-map">
            <BodyMap2D lit={lit.lit} dim={lit.dim} fluid neon />
          </div>
          <ul>
            {plan.items.map((pe) => {
              const ex = EXERCISE_MAP[pe.exerciseId];
              return (
                <li key={ex.id}>
                  <Link to={`/exercise/${ex.id}`} className="ask-ex">
                    <ExerciseThumb ex={ex} size={44} />
                    <span>{ex.name}</span>
                    <em className="num">
                      {pe.sets} × {fmtDose(ex, pe.repMin, pe.repMax)}
                    </em>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ) : (
        <section className="ask-card ask-empty">
          <Icon name="dumbbell" size={32} />
          <b>Bu jihoz bilan mashq topilmadi</b>
          <span className="muted small">{partsText(parts)} uchun joyni yoki mushakni almashtiring.</span>
        </section>
      )}
      <div className="ask-chips" role="group" aria-label="Shunday tushundim, xato bo‘lsa bosing">
        <Chip text={`${nowMinutes(wish, profile)} daqiqa`} onClick={() => open('minutes')} />
        <Chip text={placeText(wish, profile)} onClick={() => open('place')} />
        <Chip text={partsText(parts)} onClick={() => open('part')} />
        <Chip text={LOAD_NAME[wish.load ?? 'normal']} onClick={() => open('load')} />
        <Chip text={painText(painOf(wish, profile))} onClick={() => open('pain')} />
      </div>
      {plan.notes.map((n) => (
        <p className="ask-note" key={n}>
          {n}
        </p>
      ))}
      {wish.care && <Care />}
      <Lost words={wish.unknown} />
      <div className="ask-end">
        {active ? (
          <>
            <p className="ask-note">Ochiq mashg‘ulot bor: avval uni tugating.</p>
            <button className="btn btn-primary btn-block ask-cta" onClick={() => nav('/workout')}>
              Ochiq mashg‘ulotga qaytish
            </button>
          </>
        ) : (
          plan.items.length > 0 && (
            <button className="btn btn-primary btn-block ask-cta" onClick={start}>
              <Icon name="play" size={18} /> Boshlash
            </button>
          )
        )}
        {plan.items.length > 0 && (
          <button className="ask-alt" onClick={() => (fx('tap'), set({ forever: true }), window.scrollTo(0, 0))}>
            Doim shunday qilamiz
          </button>
        )}
      </div>
    </>
  );
}

// ─── Doim shunday ───

function Forever({ wish, open, back }: PartProps) {
  const nav = useNavigate();
  const profile = useStore((s) => s.profile)!;
  const coach = useStore((s) => !!s.program?.coach);
  const plan = useMemo(() => planForever(wish, profile), [wish, profile]);
  const { np } = useNutrition(plan.next);
  const { next, program, min } = plan;
  const hands = handNorm(np);
  const foods = next.dietPrefs?.vegetarian ? HAND_SHORT_VEG : HAND_SHORT;
  const days = [...program.days].sort((a, b) => a.weekday - b.weekday);
  const apply = () => {
    fx('finish');
    applyForever(next);
    nav('/', { replace: true });
  };
  return (
    <>
      <Top title="Sizning haftangiz" back={back} />
      <p className="ask-lab" id="ask-got">
        Shunday tushundim, xato bo‘lsa bosing
      </p>
      <div className="ask-chips" role="group" aria-labelledby="ask-got">
        <Chip text={`${next.daysPerWeek} kun`} onClick={() => open('days')} />
        <Chip text={`${next.sessionMin} daqiqa`} onClick={() => open('minutes')} />
        <Chip text={placeText({ ...wish, gear: gearOf(wish, profile) }, profile)} onClick={() => open('place')} />
        <Chip text={GOAL_SHORT[next.goal]} onClick={() => open('goal')} />
        {wish.parts.length > 0 && <Chip text={partsText(wish.parts)} onClick={() => open('part')} />}
        <Chip text={painText(next.injuries)} onClick={() => open('pain')} />
      </div>
      <div className="ask-sec">
        <h2>Mashg‘ulot</h2>
        <span className="num">{min[0] === min[1] ? `har safar ${min[0]} daqiqa` : `har safar ${min[0]}–${min[1]} daqiqa`}</span>
      </div>
      <ul className="ask-list">
        {days.map((d) => (
          <li key={d.id}>
            <span>
              <b>{DAYS[d.weekday]}</b>
              <small>{d.exercises.length} mashq</small>
            </span>
            <span className="ask-strip" aria-hidden="true">
              {d.exercises.slice(0, 4).map((e) => (
                <ExerciseThumb key={e.exerciseId} ex={EXERCISE_MAP[e.exerciseId]} size={44} />
              ))}
            </span>
          </li>
        ))}
      </ul>
      <div className="ask-sec">
        <h2>Kunlik ovqat</h2>
        <span className="num">{fmtKcal(np.kcal)} kkal</span>
      </div>
      <div className="ask-hands" role="img" aria-label={`Kuniga ${hands.map((n, i) => `${n} ${HAND_NAMES[i]} ${foods[i]}`).join(', ')}`}>
        {hands.map((n, i) => (
          <div key={HAND_NAMES[i]}>
            <HandIcon i={i} size={30} />
            <b className="num">{n}</b>
            <span>{HAND_NAMES[i]}</span>
            <span>{foods[i]}</span>
          </div>
        ))}
      </div>
      {wish.care && <Care />}
      <Lost words={wish.unknown} />
      <div className="ask-end">
        <p className="ask-note">{coach ? 'Murabbiyingiz tuzgan dastur almashadi. Natijalar va rekordlar qoladi.' : 'Natijalar va rekordlar qoladi. Qo‘lda almashtirgan mashqlaringiz yangilanadi.'}</p>
        <button className="btn btn-primary btn-block ask-cta" onClick={apply}>
          Qo‘llash
        </button>
        <button className="ask-alt" onClick={back}>
          Eskisi qolsin
        </button>
      </div>
    </>
  );
}

// ─── Mashq o'rniga ogohlantirish ───

function Stop({ wish, set, back }: PartProps) {
  const now = wish.alarm === 'now';
  const mom = wish.alarm === 'mother';
  return (
    <>
      <Top title={now ? 'Hozir mashq qilmang' : mom ? 'Homiladorlik uchun' : 'Avval shifokor bilan gaplashing'} back={back} />
      <section className={`ask-card ask-empty ${now ? 'red' : ''}`}>
        <Icon name={now ? 'alert' : 'heart'} size={36} />
        <p>
          {now
            ? 'Ko‘krak, bosh yoki qorin og‘rig‘i, nafas qisishi, bosh aylanishi yoki isitma o‘tguncha dam oling. Kuchli bo‘lsa yoki o‘tmasa, tez yordam chaqiring.'
            : mom
              ? 'Oddiy mashg‘ulot o‘rniga homiladorlik uchun tuzilgan to‘plamlarni oching: ular uch oylikka qarab ajratilgan. Avval shifokoringizdan ruxsat oling.'
              : 'Operatsiya, infarkt yoki insultdan keyin mashqni faqat shifokor ruxsati bilan boshlang.'}
        </p>
      </section>
      <div className="ask-end">
        {now ? (
          <a href="tel:103" className="btn btn-danger btn-block ask-cta">
            <Icon name="phone" size={18} /> 103, tez yordam
          </a>
        ) : mom ? (
          <Link to="/library?set=women&sec=mom" replace className="btn btn-primary btn-block ask-cta">
            To‘plamlarni ochish
          </Link>
        ) : (
          <button className="btn btn-primary btn-block ask-cta" onClick={back}>
            Tushunarli
          </button>
        )}
        {!mom && (
          <button className="ask-alt" onClick={() => set(now ? { alarm: undefined } : { alarm: undefined, care: true })}>
            {now ? 'Bu mushak og‘rig‘i, davom etaman' : 'Shifokor ruxsat bergan'}
          </button>
        )}
      </div>
    </>
  );
}

// ─── Chip bosilganda: tanlash oynasi ───

function Editor({ panel, wish, set, close }: { panel: Panel; wish: Wish; set: SetWish; close: () => void }) {
  const profile = useStore((s) => s.profile)!;
  const pick = (patch: Partial<Wish>) => {
    fx('select');
    set(patch);
    close();
  };
  const opt = (key: string, label: string, on: boolean, run: () => void, o: { role?: 'radio' | 'checkbox'; disabled?: boolean } = {}) => (
    <button key={key} role={o.role ?? 'radio'} aria-checked={on} disabled={o.disabled} className={`qk-chip ${on ? 'on' : ''}`} onClick={run}>
      {label}
    </button>
  );
  const box = (title: string, body: ReactNode, o: { many?: boolean; hint?: string } = {}) => (
    <div className="stack gap-16">
      <h3 className="title ea-first">{title}</h3>
      {body}
      {o.hint && <p className="small muted">{o.hint}</p>}
      {o.many && (
        <button className="btn btn-primary btn-block" onClick={close}>
          Tayyor
        </button>
      )}
    </div>
  );
  const row = (label: string, items: ReactNode, many = false) => (
    <div className="ea-hints" role={many ? 'group' : 'radiogroup'} aria-label={label}>
      {items}
    </div>
  );

  if (panel === 'minutes') {
    if (wish.forever) return box('Bitta mashg‘ulot qancha?', row('Daqiqa', SESSION_STEPS.map((m) => opt(String(m), `${m} daqiqa`, m === (wish.minutes === undefined ? profile.sessionMin : planForever(wish, profile).next.sessionMin), () => pick({ minutes: m })))));
    const m = nowMinutes(wish, profile);
    return box(
      'Qancha vaqt bor?',
      <div>
        <p className="ask-min">
          <b className="num">{m}</b> daqiqa
        </p>
        <Ruler values={QUICK_MINUTES} value={m} onChange={(v) => set({ minutes: v })} label="Qancha vaqt" major={(v) => v % 15 === 0} valueText={(v) => `${v} daqiqa`} />
      </div>,
      { many: true },
    );
  }
  if (panel === 'place') {
    const place = placeOf(wish, profile);
    const gear = gearOf(wish, profile);
    const mine = !hasGym(profile) && profile.equipment.length > 0 && !(profile.equipment.length === 1 && profile.equipment[0] === 'dumbbells');
    const said = wish.gear?.length && !(wish.gear.length === 1 && wish.gear[0] === 'dumbbells') ? wish.gear : null;
    const same = (a: string[]) => place === 'home' && a.length === gear.length && a.every((x) => gear.includes(x as never));
    return box(
      'Qayerda?',
      row('Joy', [
        opt('gym', 'Zalda', place === 'gym', () => pick({ place: 'gym', gear: undefined })),
        opt('none', 'Uyda, jihozsiz', same([]), () => pick({ place: 'home', gear: [] })),
        opt('db', 'Uyda, gantel bor', same(DUMBBELL_ONLY), () => pick({ place: 'home', gear: DUMBBELL_ONLY })),
        ...(mine ? [opt('mine', 'Uyda, o‘z jihozlarim', same(profile.equipment), () => pick({ place: 'home', gear: profile.equipment }))] : []),
        ...(said && !(mine && same(profile.equipment)) ? [opt('said', 'Aytganim', same(said), () => pick({ place: 'home', gear: said }))] : []),
      ]),
    );
  }
  if (panel === 'part') {
    const on = (p: WishPart) => wish.parts.includes(p) || (p === 'full' && !wish.parts.length);
    // umumiy qism bittasi tanlanadi, aniq mushaklar esa bir nechta bo'lishi mumkin
    const tap = (p: WishPart) => {
      fx('select');
      if (FOCI.includes(p)) return set({ parts: [p] });
      const cur = wish.parts.filter((x) => !FOCI.includes(x));
      set({ parts: cur.includes(p) ? (cur.length > 1 ? cur.filter((x) => x !== p) : ['full']) : [...cur, p].slice(-3) });
    };
    return box(
      wish.forever ? 'Nimaga ko‘proq e’tibor?' : 'Qaysi qism?',
      row('Qism', PART_IDS.map((p) => opt(p, PART_NAME[p], on(p), () => tap(p), { role: 'checkbox' })), true),
      { many: true },
    );
  }
  if (panel === 'load')
    return box(
      'Qanday ishlaymiz?',
      <div className="stack gap-8" role="radiogroup" aria-label="Yuklama">
        {(
          [
            [undefined, LOAD_NAME.normal, '8–12 marta, qisqa dam'],
            ['heavy', LOAD_NAME.heavy, 'Kam marta, uzoq dam, mashq kamroq'],
            ['light', LOAD_NAME.light, 'Har mashqdan 2 set, charchagan kunga'],
          ] as const
        ).map(([v, name, text]) => (
          <button key={name} role="radio" aria-checked={wish.load === v} className={`choice ${wish.load === v ? 'on' : ''}`} onClick={() => pick({ load: v })}>
            <div className="grow">
              <div className="ch-title">{name}</div>
              <div className="ch-desc">{text}</div>
            </div>
          </button>
        ))}
      </div>,
    );
  if (panel === 'pain') {
    const list = painOf(wish, profile);
    return box(
      'Nimani ehtiyot qilamiz?',
      row(
        'Og‘riq joyi',
        INJURIES.map((i) =>
          opt(i.id, i.name, list.includes(i.id), () => (fx('select'), set({ pain: wish.pain.includes(i.id) ? wish.pain.filter((x) => x !== i.id) : [...wish.pain, i.id] })), {
            role: 'checkbox',
            disabled: profile.injuries.includes(i.id),
          }),
        ),
        true,
      ),
      { many: true, hint: profile.injuries.length ? 'Profilda belgilanganini profilning o‘zidan olib tashlaysiz.' : undefined },
    );
  }
  if (panel === 'goal') return box('Maqsad', row('Maqsad', (Object.keys(GOAL_SHORT) as Goal[]).map((g) => opt(g, GOAL_SHORT[g], g === planForever(wish, profile).next.goal, () => pick({ goal: g })))));
  // kunlar: dushanbadan yakshanbagacha, 2–6 tasi
  const cur = planForever(wish, profile).next.trainingDays;
  return box(
    'Qaysi kunlari?',
    <div className="ask-days" role="group" aria-label="Hafta kunlari">
      {DAYS_SHORT.map((d, i) => {
        const on = cur.includes(i);
        const stuck = on ? cur.length <= 2 : cur.length >= 6;
        return (
          <button key={d} aria-pressed={on} aria-label={DAYS[i]} className={on ? 'on' : ''} disabled={stuck} onClick={() => (fx('select'), set({ weekdays: on ? cur.filter((x) => x !== i) : [...cur, i].sort((a, b) => a - b), days: undefined }))}>
            {d}
          </button>
        );
      })}
    </div>,
    { many: true, hint: cur.length >= 6 ? 'Bir kun dam olish uchun qoladi.' : cur.length <= 2 ? 'Kamida 2 kun.' : undefined },
  );
}
