// «To‘plamlar» (Mashqlar bo'limining birinchi oynasi): Zalda / Uyda, guruhlar ro'yxati — jinsga xos «Ayollar uchun» yoki «Erkaklar
// uchun» (faqat o'z jinsida, eng tepada), Kuch, Kardio, Cho'zilish, Sog'liq — hammasi bitta ekranda; «Sizga mos» (darhol boshlash),
// tez tuzish, haftalik dasturlar va o'z to'plamlari. Guruh sahifasi URL'da (?set=strength&at=home&f=lower&q=1): to'plamdan «orqaga» qaytilganda joyida qoladi.
import { lazy, Suspense, useEffect, useMemo, useState, type ComponentProps, type ReactNode } from 'react';
import { Link, Navigate, useLocation, useNavigate, useNavigationType, useSearchParams } from 'react-router-dom';
import type { Body2D } from '../data/bodymap2d';
import { EQUIPMENT } from '../data/catalog';
import { EXERCISE_MAP, EXERCISES } from '../data/exercises';
import { PROGRAM_TEMPLATES } from '../data/programTemplates';
import { repdbMotion } from '../data/repdb';
import { routineExercises, routineMinutes, type Routine } from '../data/routines';
import type { Place } from '../engine/bodyGroups';
import { hasEquipment, manualPlanned } from '../engine/program';
import { isoDate } from '../lib/date';
import { fx } from '../lib/fx';
import {
  FOCUS_LABEL,
  GROUP_INFO,
  MAX_MY_ROUTINES,
  MEN_SEC,
  MEN_SECS,
  PLACE_GROUPS,
  SEX_GROUP,
  SHORT_MIN,
  WOMEN_SEC,
  WOMEN_SECS,
  focusOf,
  groupRoutines,
  groupVisible,
  heroRoutine,
  inGroup,
  isMenSec,
  isSetGroup,
  isShort,
  isStrengthFocus,
  isWomenSec,
  legacySet,
  menSecList,
  momStages,
  myRoutineExercises,
  myRoutineMinutes,
  newMyRoutine,
  nextMyTitle,
  placeCount,
  routinePlan,
  womenSec,
  type MenSec,
  type SetGroup,
  type StrengthFocus,
  type WomenSec,
} from '../lib/sets';
import { useStore } from '../store/useStore';
import type { MyRoutine } from '../types';
import { coverSrc, PlacePick, usePlace } from './Areas';
import { useBody2D } from './BodyMap2D';
import { ExerciseThumb } from './ExerciseThumb';
import { SetMap } from './SetMap';
import { OfflineBanner } from './States';
import { BackButton } from './ui/BackButton';
import { Icon } from './ui/Icon';
import { Sheet } from './ui/Sheet';

const PickerLazy = lazy(() => import('./DayEditor').then((m) => ({ default: m.ExercisePicker })));
function ExercisePicker(props: ComponentProps<typeof PickerLazy>) {
  return (
    <Suspense fallback={<p className="small muted">Yuklanmoqda…</p>}>
      <PickerLazy {...props} />
    </Suspense>
  );
}

export const SET_LEVEL = ['', 'Oson', 'O‘rta', 'Murakkab'];
export const eqName = (id: string) => EQUIPMENT.find((e) => e.id === id)?.name ?? id;
/** bo'limlarga bo'lingan ko'rinishda (Kuch, Ayollar va Erkaklar uchun) har bo'limdan nechta qator (qolgani — «Hammasi») */
const SEC_SHOWN = 3;
const unit = (r: Routine) => (r.kind === 'stretch' ? 'poza' : 'mashq');
const setMeta = (r: Routine, n = routineExercises(r).length) => `${routineMinutes(r)} daq · ${n} ta ${unit(r)} · ${SET_LEVEL[r.level]}`;

/** To'plam jihozi belgilari: zal to'plami — «Zal», jihozsiz — «Jihozsiz», aks holda kerakli jihozlar (yo'g'i sariq) */
export function NeedTags({ r, have }: { r: Routine; have?: string[] }) {
  if (r.kind === 'gym') return <span className="tag">Zal</span>;
  if (r.needs.length === 0) return <span className="tag">Jihozsiz</span>;
  return (
    <>
      {r.needs.map((n) => (
        <span key={n} className="tag" style={have && !have.includes(n) ? { color: 'var(--yellow)', background: 'var(--yellow-soft)', borderColor: 'transparent' } : undefined}>
          {eqName(n)}
        </span>
      ))}
    </>
  );
}

/* ===================== Bosh oyna ===================== */

/** Bosh oyna: Zalda / Uyda, guruhlar ro'yxati (izohli qatorlar — hammasi bitta ekranga sig'adi; jinsga xos guruh eng tepada,
 *  faqat o'z jinsida), «Sizga mos» va tez tuzish / dasturlar / o'z to'plamlari */
export function SetsHub() {
  const profile = useStore((s) => s.profile);
  const myCount = useStore((s) => Object.keys(s.myRoutines).length);
  const body = useBody2D();
  const [at, setAt] = usePlace();
  const sex = profile?.sex;
  const hero = useMemo(() => (profile ? heroRoutine(profile, at) : undefined), [profile, at]);
  // bo'sh guruh ko'rsatilmaydi (kardio to'plamlari katalog mashqlari bilan — katalogsiz yig'ilishda yo'q)
  const order: SetGroup[] = [...(sex ? [SEX_GROUP[sex]] : []), 'strength', 'cardio', 'stretch', 'health'];
  const groups = order.map((g) => ({ g, n: groupRoutines(g, at).length })).filter((x) => x.n > 0);
  const links = [
    profile && { to: '/quick', icon: 'bolt' as const, title: 'Tez tuzish', n: null },
    { to: '/routines?tab=programs', icon: 'calendar' as const, title: 'Dasturlar', n: PROGRAM_TEMPLATES.length },
    profile && { to: '?set=mine', icon: 'user' as const, title: 'Meniki', n: myCount },
  ].filter((x) => !!x);
  return (
    <div className="stack gap-12">
      <PlacePick value={at} onChange={setAt} counts={{ gym: placeCount('gym', sex), home: placeCount('home', sex) }} compact />
      <nav className="set-groups" aria-label="Guruhlar">
        {groups.map(({ g, n }) => (
          <GroupRow key={g} g={g} n={n} at={at} body={g === 'women' ? 'female' : g === 'men' ? 'male' : body} />
        ))}
      </nav>
      {hero && <Hero r={hero} />}
      <nav className="set-qk" aria-label="Yana" style={{ gridTemplateColumns: `repeat(${links.length}, minmax(0, 1fr))` }}>
        {links.map((l) => (
          <Link key={l.to} to={l.to} aria-label={l.n === null ? l.title : `${l.title}: ${l.n} ta`}>
            <Icon name={l.icon} />
            <b>{l.title}</b>
            {l.n !== null && <span className="num">{l.n}</span>}
          </Link>
        ))}
      </nav>
    </div>
  );
}

/** guruh qatori: muqova, nomi, nima borligi, soni */
function GroupRow({ g, n, at, body }: { g: SetGroup; n: number; at: Place; body: Body2D }) {
  const info = GROUP_INFO[g];
  return (
    <Link to={`?set=${g}${PLACE_GROUPS.includes(g) ? `&at=${at}` : ''}`} className="set-g" aria-label={`${info.title}: ${n} ta to‘plam. ${info.sub}`}>
      <img src={coverSrc(info.cover, body)} alt="" decoding="async" />
      <span className="set-g-tx">
        <b>{info.title}</b>
        <span>{info.sub}</span>
      </span>
      <span className="set-g-n num">{n}</span>
      <Icon name="right" size={20} />
    </Link>
  );
}

/** «Sizga mos»: mashq kadri, nomi va darhol boshlash — yumaloq lime tugma (ekrandagi yagona asosiy tugma) */
function Hero({ r }: { r: Routine }) {
  const nav = useNavigate();
  const profile = useStore((s) => s.profile);
  const active = useStore((s) => s.active);
  const startWorkout = useStore((s) => s.startWorkout);
  const readiness = useStore((s) => s.readiness[isoDate()]);
  const items = routineExercises(r);
  const ex = items.find((x) => repdbMotion(x.ex.id, profile?.sex)?.poster)?.ex ?? items[0]?.ex;
  const start = () => {
    // tugallanmagan mashg'ulot bor — to'plam sahifasida «davom ettirish» havolasi chiqadi
    if (active) return nav(`/routine/${r.id}`);
    fx('start');
    startWorkout(null, routinePlan(r, profile), readiness, undefined, r.title);
    nav('/workout');
  };
  return (
    <div className="set-hero">
      <Link to={`/routine/${r.id}`} className="set-hero-main">
        {ex ? <ExerciseThumb ex={ex} size={64} /> : <SetMap exercises={items.map((x) => x.ex)} />}
        <span className="set-hero-tx">
          <span className="set-eb">
            <Icon name="star" size={16} /> Sizga mos
          </span>
          <b>{r.title}</b>
          <span className="num">{setMeta(r, items.length)}</span>
        </span>
      </Link>
      <button className="btn btn-primary set-go" onClick={start} aria-label={active ? `${r.title}: to‘plamni ochish` : `${r.title}: boshlash`}>
        <Icon name={active ? 'right' : 'play'} size={20} />
      </button>
    </div>
  );
}

/* ===================== Ichki sahifalar ===================== */

/** ilova ichidan ochilgan — oldingi oynaga; havola bilan to'g'ridan-to'g'ri ochilgan — berilgan oynaga */
function useInnerBack(fallback: Record<string, string>) {
  const loc = useLocation();
  const nav = useNavigate();
  const [, setParams] = useSearchParams();
  return () => (loc.key === 'default' ? setParams(fallback, { replace: true }) : nav(-1));
}
/** bir sahifa ichida yangi qadam ochilganda (guruh, bo'lim) — tepadan; «orqaga»da joy App'da tiklanadi */
function useTopOnPush(dep: unknown) {
  const type = useNavigationType();
  useEffect(() => {
    if (type === 'PUSH') window.scrollTo(0, 0);
  }, [dep, type]);
}
function usePatch() {
  const [, setParams] = useSearchParams();
  return (next: Record<string, string | null>) =>
    setParams(
      (prev) => {
        const n = new URLSearchParams(prev);
        for (const [k, v] of Object.entries(next)) if (v === null) n.delete(k);
        else n.set(k, v);
        return n;
      },
      { replace: true },
    );
}

/** ?set= — guruh sahifasi, «Meniki» yoki eski manzil (zal, uy, tezkor) */
export function SetsPage() {
  const [params] = useSearchParams();
  const profile = useStore((s) => s.profile);
  const raw = params.get('set');
  const legacy = legacySet(raw);
  if (legacy) return <Navigate to={{ search: `?${new URLSearchParams(legacy)}` }} replace />;
  if (raw === 'mom') return <Navigate to={{ search: '?set=women&sec=mom' }} replace />;
  // profil yo'q (anketadan oldin): o'z to'plami profil bilan ishlaydi
  if (raw === 'mine' && profile) return <MinePage />;
  // jinsga xos guruh faqat o'z jinsida: boshqa profilda (yoki profilsiz) havola bilan ochilsa — bosh oynaga
  if (!isSetGroup(raw) || !groupVisible(raw, profile?.sex)) return <Navigate to={{ search: '?tab=sets' }} replace />;
  return <GroupPage key={raw} g={raw} />;
}

function PageHead({ title, sub, back }: { title: string; sub: string; back: () => void }) {
  return (
    <>
      <header className="mg-head">
        <BackButton onClick={back} />
        <div className="mg-title">
          <h1 className="display">{title}</h1>
          <span className="small muted num">{sub}</span>
        </div>
      </header>
      <OfflineBanner className="lib-off" text="Mashq videolari va rasmlari uchun internet kerak." />
    </>
  );
}

function GroupPage({ g }: { g: SetGroup }) {
  const [params] = useSearchParams();
  const patch = usePatch();
  const body = useBody2D();
  const sex = useStore((s) => s.profile?.sex);
  const [at, setAt] = usePlace();
  const rawSec = params.get('sec');
  const sec = g === 'women' && isWomenSec(rawSec) ? rawSec : g === 'men' && isMenSec(rawSec) ? rawSec : null;
  // Kuch filtrlari: qism (f), 15 daqiqagacha (q), o'z jinsi uchun (w — ayol profilida «Ayollar uchun», erkakda «Erkaklar uchun»)
  const raw = params.get('f');
  const f: StrengthFocus | null = g === 'strength' && isStrengthFocus(raw) ? raw : null;
  const q = g === 'strength' && params.get('q') === '1';
  const own = sex ? SEX_GROUP[sex] : null;
  const w = g === 'strength' && !!own && params.get('w') === '1';
  const back = useInnerBack(sec ? { set: g } : f ? { set: 'strength', ...(params.get('at') ? { at: params.get('at')! } : {}) } : { tab: 'sets' });
  useTopOnPush(`${sec}${f}`);
  const info = GROUP_INFO[g];
  const counts = { gym: groupRoutines(g, 'gym').length, home: groupRoutines(g, 'home').length };
  // zal va uy farq qilmasa (cho'zilish, sog'liq, jinsga xos guruhlar) tanlov ko'rsatilmaydi
  const place = PLACE_GROUPS.includes(g) && counts.gym !== counts.home;
  const all = groupRoutines(g, place ? at : undefined);
  const pass = (r: Routine, o: { f: StrengthFocus | null; q: boolean; w: boolean }) => (!o.f || focusOf(r) === o.f) && (!o.q || isShort(r)) && (!o.w || (!!own && inGroup(r, own)));
  const shown = all.filter((r) => pass(r, { f, q, w }));
  const n = (o: Partial<{ f: StrengthFocus | null; q: boolean; w: boolean }>) => all.filter((r) => pass(r, { f, q, w, ...o })).length;
  // boshqa filtrlar bilan 0 chiqadigan qism chipi ko'rsatilmaydi (tanlangani qoladi)
  const focuses = (Object.keys(FOCUS_LABEL) as StrengthFocus[]).filter((x) => x === f || n({ f: x }) > 0);
  // «Ayollar uchun» belgisi — faqat ayol profilida
  const tag = (r: Routine) => sex === 'female' && !w && !!r.women;
  // qismga o'tish (bo'limdagi «Hammasi») — yangi qadam: «orqaga» bo'limlarga qaytaradi
  const focusHref = (x: StrengthFocus) => {
    const n2 = new URLSearchParams(params);
    n2.set('f', x);
    return `?${n2}`;
  };

  return (
    <div className="page">
      <PageHead title={info.title} sub={`${shown.length} ta to‘plam${place ? (at === 'home' ? ' · uyda' : ' · zalda') : ''}`} back={back} />
      <div className="area-banner" aria-hidden="true">
        <img src={coverSrc(info.cover, g === 'women' ? 'female' : g === 'men' ? 'male' : body)} alt="" decoding="async" />
      </div>

      <div className="stack gap-12">
        {place && <PlacePick value={at} onChange={setAt} counts={counts} />}

        {g === 'strength' && (
          <>
            <div className="hscroll" role="group" aria-label="Qaysi qism">
              <button className={`chip ${!f ? 'on' : ''}`} aria-pressed={!f} onClick={() => patch({ f: null })}>
                Hammasi <span className="num faint">{n({ f: null })}</span>
              </button>
              {focuses.map((x) => (
                <button key={x} className={`chip ${f === x ? 'on' : ''}`} aria-pressed={f === x} onClick={() => patch({ f: x })}>
                  {FOCUS_LABEL[x]} <span className="num faint">{n({ f: x })}</span>
                </button>
              ))}
            </div>
            {(q || w || n({ q: true }) > 0 || (!!own && n({ w: true }) > 0)) && (
              <div className="hscroll" role="group" aria-label="Qo‘shimcha filtr">
                {(q || n({ q: true }) > 0) && (
                  <button className={`chip set-chip ${q ? 'on' : ''}`} aria-pressed={q} onClick={() => patch({ q: q ? null : '1' })}>
                    <Icon name="clock" size={16} /> {SHORT_MIN} daqiqagacha <span className="num faint">{n({ q: true })}</span>
                  </button>
                )}
                {own && (w || n({ w: true }) > 0) && (
                  <button className={`chip ${w ? 'on' : ''}`} aria-pressed={w} onClick={() => patch({ w: w ? null : '1' })}>
                    {GROUP_INFO[own].title} <span className="num faint">{n({ w: true })}</span>
                  </button>
                )}
              </div>
            )}
            {/* filtrsiz — qismlar bo'yicha bo'limlar (har birida 3 ta + «Hammasi»), filtr bilan — tekis ro'yxat */}
            {!f && !q && !w
              ? focuses.map((x) => {
                  const list = shown.filter((r) => focusOf(r) === x);
                  return (
                    <Section key={x} title={FOCUS_LABEL[x]} n={list.length} more={focusHref(x)}>
                      {list.slice(0, SEC_SHOWN).map((r) => (
                        <SetRow key={r.id} r={r} women={tag(r)} />
                      ))}
                    </Section>
                  );
                })
              : shown.map((r) => <SetRow key={r.id} r={r} women={tag(r)} />)}
            {shown.length === 0 && (
              <div className="set-none">
                <span className="small muted">Bu filtrlar bo‘yicha to‘plam yo‘q.</span>
                <button className="btn btn-secondary" onClick={() => patch({ f: null, q: null, w: null })}>
                  Filtrlarni tozalash
                </button>
              </div>
            )}
          </>
        )}

        {g === 'women' && <WomenList all={all} sec={sec as WomenSec | null} />}
        {g === 'men' && <MenList all={all} sec={sec as MenSec | null} />}

        {(g === 'cardio' || g === 'stretch' || g === 'health') && (
          <>
            <p className="small muted">{info.text}</p>
            {g === 'stretch' && <StretchWeek />}
            {all.map((r) => (
              <SetRow key={r.id} r={r} />
            ))}
            {/* jinsga xos sog'liq to'plamlari — o'z bo'limida (faqat shu jinsda) */}
            {g === 'health' && own && groupRoutines(own).some((r) => r.kind === 'health') && (
              <Link to={own === 'women' ? '?set=women&sec=mom' : '?set=men&sec=health'} className="card tight row gap-12" style={{ color: 'inherit' }}>
                <span className="lib-safety-ico" style={{ background: 'var(--surface-2)', color: 'var(--accent)' }}>
                  <Icon name="heart" />
                </span>
                <span className="grow" style={{ minWidth: 0 }}>
                  <b className="small" style={{ display: 'block' }}>
                    {own === 'women' ? 'Homiladorlik, tug‘ruqdan keyin, menopauza' : 'Tos tubi, 40 yoshdan keyin'}
                  </b>
                  <span className="tiny muted">«{GROUP_INFO[own].title}» bo‘limida</span>
                </span>
                <Icon name="right" size={18} style={{ color: 'var(--text-3)' }} />
              </Link>
            )}
          </>
        )}
      </div>
    </div>
  );
}

/** bo'lim: sarlavha, ko'pi bo'lsa — «Hammasi N» (yangi qadam), ichida to'plam qatorlari */
function Section({ title, n, more, note, children }: { title: string; n: number; more?: string; note?: ReactNode; children: ReactNode }) {
  return (
    <section className="stack gap-8 mt-8">
      <div className="section-head" style={{ marginBottom: 0, alignItems: 'center' }}>
        <h2>{title}</h2>
        {more && n > SEC_SHOWN && (
          <Link to={more} className="set-more" aria-label={`${title}: hammasi, ${n} ta`}>
            Hammasi <span className="num">{n}</span>
            <Icon name="right" size={16} />
          </Link>
        )}
      </div>
      {note}
      {children}
    </section>
  );
}

/** Cho'zilish: shu hafta necha daqiqa */
function StretchWeek() {
  const stretchLog = useStore((s) => s.stretchLog);
  const weekMin = useMemo(() => {
    const from = new Date();
    from.setDate(from.getDate() - 6);
    const f = isoDate(from);
    return Math.round(Object.entries(stretchLog).reduce((a, [d, m]) => (d >= f ? a + m : a), 0));
  }, [stretchLog]);
  if (weekMin <= 0) return null;
  return (
    <div className="notice info">
      <Icon name="check" />
      <span>Shu hafta cho‘zilish: {weekMin} daqiqa</span>
    </div>
  );
}

/** «Ayollar uchun»: bo'limlar (Onalik, Dumba va oyoq, Qomat, Yengil kunlar, Menopauza) */
function WomenList({ all, sec }: { all: Routine[]; sec: WomenSec | null }) {
  const patch = usePatch();
  const by = (s: WomenSec) => all.filter((r) => womenSec(r) === s);
  const secs = WOMEN_SECS.filter((s) => by(s).length > 0);
  return (
    <>
      <div className="hscroll" role="group" aria-label="Bo‘lim">
        <button className={`chip ${!sec ? 'on' : ''}`} aria-pressed={!sec} onClick={() => patch({ sec: null })}>
          Hammasi <span className="num faint">{all.length}</span>
        </button>
        {secs.map((s) => (
          <button key={s} className={`chip ${sec === s ? 'on' : ''}`} aria-pressed={sec === s} onClick={() => patch({ sec: s })}>
            {WOMEN_SEC[s].chip} <span className="num faint">{by(s).length}</span>
          </button>
        ))}
      </div>

      {!sec && (
        <>
          <p className="small muted">{GROUP_INFO.women.text}</p>
          {by('mom').length > 0 && <MomCard list={by('mom')} />}
          {secs
            .filter((s) => s !== 'mom')
            .map((s) => {
              const list = by(s);
              return (
                <Section key={s} title={WOMEN_SEC[s].title} n={list.length} more={`?set=women&sec=${s}`}>
                  {list.slice(0, SEC_SHOWN).map((r) => (
                    <SetRow key={r.id} r={r} />
                  ))}
                </Section>
              );
            })}
        </>
      )}

      {sec === 'mom' && <MomTimeline />}
      {sec && sec !== 'mom' && by(sec).map((r) => <SetRow key={r.id} r={r} />)}
    </>
  );
}

/** «Erkaklar uchun»: bo'limlar (Yelka va ko'krak, 5×5, Turnik, Qorin yog'i, Erkak sog'lig'i) */
function MenList({ all, sec }: { all: Routine[]; sec: MenSec | null }) {
  const patch = usePatch();
  const by = (s: MenSec) => menSecList(all, s);
  const secs = MEN_SECS.filter((s) => by(s).length > 0);
  // bo'lim izohi: qorin yog'i — halol izoh, sog'liq — manba va ogohlantirish haqida
  const note = (s: MenSec) =>
    s === 'health' ? (
      <div className="notice">
        <Icon name="heart" />
        <span>Har birida manba, kimga mumkin emasligi va qachon to‘xtash kerakligi yozilgan. Davolash o‘rnini bosmaydi — shifokoringiz bilan kelishing.</span>
      </div>
    ) : MEN_SEC[s].note ? (
      <p className="small muted">{MEN_SEC[s].note}</p>
    ) : null;
  return (
    <>
      <div className="hscroll" role="group" aria-label="Bo‘lim">
        <button className={`chip ${!sec ? 'on' : ''}`} aria-pressed={!sec} onClick={() => patch({ sec: null })}>
          Hammasi <span className="num faint">{all.length}</span>
        </button>
        {secs.map((s) => (
          <button key={s} className={`chip ${sec === s ? 'on' : ''}`} aria-pressed={sec === s} onClick={() => patch({ sec: s })}>
            {MEN_SEC[s].chip} <span className="num faint">{by(s).length}</span>
          </button>
        ))}
      </div>
      {!sec && <p className="small muted">{GROUP_INFO.men.text}</p>}
      {(sec ? [sec] : secs).map((s) => {
        const list = by(s);
        return (
          <Section key={s} title={MEN_SEC[s].title} n={list.length} more={sec ? undefined : `?set=men&sec=${s}`} note={note(s)}>
            {(sec ? list : list.slice(0, SEC_SHOWN)).map((r) => (
              <SetRow key={r.id} r={r} />
            ))}
          </Section>
        );
      })}
    </>
  );
}

/** bosqich nomi: homiladorlikda — trimestr (sarlavhadan), tug'ruqdan keyin — haftalar */
const stageLabel = (r: Routine) => (r.mom?.phase === 'pre' ? r.title.split(':')[0] : r.mom?.weeks);

function MomCard({ list }: { list: Routine[] }) {
  const steps = list.filter((r) => r.mom && r.mom.weeks !== 'istalgan vaqt');
  return (
    <Link to="?set=women&sec=mom" className="set-mom">
      <span className="set-mom-h">
        <Icon name="heart" size={24} />
        <span className="set-mom-tx">
          <b>{WOMEN_SEC.mom.title}</b>
          <span className="num">{list.length} ta to‘plam · bosqichma-bosqich</span>
        </span>
        <Icon name="right" size={20} />
      </span>
      <span className="set-steps" aria-hidden="true">
        {steps.map((r) => (
          <span key={r.id}>{stageLabel(r)}</span>
        ))}
      </span>
    </Link>
  );
}

/** Onalik bosqichlari: tug'ruqdan oldin va keyin, haftalar bo'yicha */
function MomTimeline() {
  const { pre, post } = momStages();
  const parts: [string, Routine[]][] = [
    ['Tug‘ruqdan oldin', pre],
    ['Tug‘ruqdan keyin', post],
  ];
  return (
    <>
      <div className="notice warn">
        <Icon name="alert" />
        <span>Har bosqichni shifokor yoki akusher ruxsati bilan boshlang. Kesar kesishdan keyin ruxsatgacha — faqat yurish, nafas va tos tubi mashqi.</span>
      </div>
      {parts
        .filter(([, list]) => list.length > 0)
        .map(([title, list]) => (
          <section key={title} className="mt-8">
            <div className="section-head">
              <h2>{title}</h2>
            </div>
            <ol className="set-tl">
              {list.map((r) => (
                <li key={r.id} className="set-st">
                  <span className="set-wk num">{r.mom?.weeks}</span>
                  <SetRow r={r} />
                </li>
              ))}
            </ol>
          </section>
        ))}
    </>
  );
}

/** To'plam qatori: birinchi mashq kadri, nomi, vaqt · soni · daraja */
function SetRow({ r, women }: { r: Routine; women?: boolean }) {
  const sex = useStore((s) => s.profile?.sex);
  const items = routineExercises(r);
  // kadr: videosi bor birinchi mashq (cho'zilish pozalarining ayrimida ayol kadri yo'q)
  const ex = items.find((x) => repdbMotion(x.ex.id, sex)?.poster)?.ex ?? items[0]?.ex;
  return (
    <Link to={`/routine/${r.id}`} className="rt-row">
      {ex && <ExerciseThumb ex={ex} size={64} />}
      <span className="rt-row-tx">
        <b>{r.title}</b>
        <span className="num">{setMeta(r, items.length)}</span>
        {women && <span className="set-tag">Ayollar uchun</span>}
      </span>
      <Icon name="right" size={20} />
    </Link>
  );
}

/* ===================== Meniki ===================== */

function MinePage() {
  const nav = useNavigate();
  const profile = useStore((s) => s.profile);
  const myRoutines = useStore((s) => s.myRoutines);
  const saveMyRoutine = useStore((s) => s.saveMyRoutine);
  const [creating, setCreating] = useState(false);
  const back = useInnerBack({ tab: 'sets' });
  useTopOnPush('mine');
  const mine = useMemo(() => Object.values(myRoutines).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)), [myRoutines]);
  const full = mine.length >= MAX_MY_ROUTINES;
  const create = (ids: string[]) => {
    const m = newMyRoutine(nextMyTitle(mine), ids.flatMap((id) => (EXERCISE_MAP[id] ? [manualPlanned(EXERCISE_MAP[id], profile)] : [])));
    if (!saveMyRoutine(m)) return;
    setCreating(false);
    nav(`/routine/${m.id}`);
  };
  return (
    <div className="page">
      <PageHead title="Mening to‘plamlarim" sub={`${mine.length} ta to‘plam`} back={back} />
      <div className="stack gap-12">
        <p className="small muted">Mashqlarni o‘zingiz tanlab to‘plam tuzing yoki tayyor to‘plamdan nusxa olib o‘zgartiring. Akkauntga kirgan bo‘lsangiz, boshqa qurilmangizda ham chiqadi.</p>
        {mine.map((m) => (
          <MyCard key={m.id} m={m} />
        ))}
        {mine.length === 0 && <p className="empty">Hali to‘plam yo‘q.</p>}
        {full ? (
          <p className="small muted">Eng ko‘pi {MAX_MY_ROUTINES} ta to‘plam. Yangisini qo‘shish uchun keraksizini o‘chiring.</p>
        ) : (
          <button className={`btn ${mine.length ? 'btn-secondary' : 'btn-primary'} btn-block`} onClick={() => setCreating(true)}>
            <Icon name="plus" size={18} /> Yangi to‘plam
          </button>
        )}
      </div>
      <Sheet open={creating} onClose={() => setCreating(false)} label="Yangi to‘plam">
        {creating && (
          <ExercisePicker
            title="To‘plamga qaysi mashqlar kiradi?"
            search
            equipment={profile?.equipment}
            list={[...EXERCISES].sort((a, b) => (profile ? Number(hasEquipment(b, profile.equipment)) - Number(hasEquipment(a, profile.equipment)) : 0) || b.score - a.score)}
            cta="To‘plam tuzish"
            onPickMany={create}
          />
        )}
      </Sheet>
    </div>
  );
}

const myMeta = (m: MyRoutine, n: number) => (n ? `~${myRoutineMinutes(m)} daq · ${n} ta mashq` : 'Hali mashq yo‘q');

function MyCard({ m }: { m: MyRoutine }) {
  const items = myRoutineExercises(m);
  return (
    <Link to={`/routine/${m.id}`} className="card stack gap-10" style={{ color: 'inherit' }}>
      {items.length > 0 && <SetMap exercises={items.map((x) => x.ex)} />}
      <b style={{ lineHeight: 1.25 }}>{m.title}</b>
      <span className="small muted num">{myMeta(m, items.length)}</span>
    </Link>
  );
}

/** To'plam kartasi (mushak guruhi sahifasida): tana xaritasi, nomi, vaqti, tavsif va belgilar */
export function RoutineCard({ r, have }: { r: Routine; have?: string[] }) {
  const items = routineExercises(r);
  return (
    <Link to={`/routine/${r.id}`} className="card stack gap-10" style={{ color: 'inherit' }}>
      <SetMap exercises={items.map((x) => x.ex)} />
      <div className="row between gap-8" style={{ alignItems: 'flex-start' }}>
        <b style={{ lineHeight: 1.25 }}>{r.title}</b>
        <span className="tag num" style={{ flex: 'none' }}>
          <Icon name="clock" size={12} /> {routineMinutes(r)} daq
        </span>
      </div>
      {r.health && <span className="small strong" style={{ color: 'var(--accent)' }}>{r.health.condition}</span>}
      <p className="small muted clamp-2">{r.about}</p>
      {r.health && <span className="tiny faint clamp-2">Asos: {r.health.source}</span>}
      <div className="row wrap gap-6">
        <span className="tag">
          {items.length} ta {unit(r)}
        </span>
        <span className="tag">{SET_LEVEL[r.level]}</span>
        <NeedTags r={r} have={have} />
      </div>
    </Link>
  );
}
