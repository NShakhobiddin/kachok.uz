// Mashqlar bo'limining birinchi oynasi — bitta sahifa: «Sizga mos» (Zal / Uy, «Boshlash», «Boshqasi»), 3 ta asosiy yo'nalish (Kuch, Kardio,
// Cho'zilish), «Mushakni tanlang» (tana) va «Hammasi» (?tab=all): jinsga xos «Ayollar uchun» yoki «Polvon», Sog'liq, haftalik dasturlar, tez tuzish,
// o'z to'plamlari, mashqlar ro'yxati. Guruh sahifasi URL'da (?set=strength&at=home&f=lower&q=1): to'plamdan «orqaga» qaytilganda joyida qoladi.
import { lazy, Suspense, useEffect, useMemo, useState, type ComponentProps, type ReactNode } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import type { AreaId } from '../data/bodyCats';
import { groupOfMuscle } from '../data/bodyGroups';
import type { Body2D } from '../data/bodymap2d';
import { EQUIPMENT } from '../data/catalog';
import { EXERCISE_MAP, EXERCISES } from '../data/exercises';
import type { M3 } from '../data/muscles3d';
import { PROGRAM_TEMPLATES } from '../data/programTemplates';
import { repdbMotion } from '../data/repdb';
import { routineExercises, routineMinutes, type Routine } from '../data/routines';
import type { Place } from '../engine/bodyGroups';
import { hasEquipment, manualPlanned } from '../engine/program';
import { isoDate } from '../lib/date';
import { fx } from '../lib/fx';
import { leaveWith, useNavType } from '../lib/pageMotion';
import {
  FOCUS_LABEL,
  GROUP_INFO,
  MAX_MY_ROUTINES,
  MEN_SEC,
  MEN_SECS,
  PLACE_GROUPS,
  SEX_GROUP,
  SHORT_MIN,
  STRENGTH_SEC,
  WOMEN_SEC,
  WOMEN_SECS,
  focusOf,
  gearList,
  gearText,
  groupRoutines,
  groupVisible,
  heroRoutines,
  inGroup,
  isMenSec,
  isSetGroup,
  isShort,
  isStrengthFocus,
  isWomenSec,
  legacySet,
  menSecList,
  menSteps,
  momStages,
  myRoutineExercises,
  myRoutineMinutes,
  newMyRoutine,
  nextMyTitle,
  placeCount,
  placeOf,
  routinePlan,
  splitGear,
  strengthInfo,
  strengthSteps,
  womenSecList,
  womenSteps,
  type GoalInfo,
  type GoalSteps,
  type MenSec,
  type SetGroup,
  type StrengthFocus,
  type WomenSec,
} from '../lib/sets';
import { useStore } from '../store/useStore';
import type { MyRoutine } from '../types';
import { coverSrc, PlacePick, usePlace } from './Areas';
import { BodyMap2D, useBody2D } from './BodyMap2D';
import { ExerciseThumb } from './ExerciseThumb';
import { SetMap } from './SetMap';
import { OfflineBanner } from './States';
import { BackButton } from './ui/BackButton';
import { Icon, type IconName } from './ui/Icon';
import { Sheet } from './ui/Sheet';
import { Unfold } from './ui/Unfold';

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
/** bo'limlarga bo'lingan ko'rinishda (Kuch, Ayollar uchun, Polvon) har bo'limdan nechta qator (qolgani — «Hammasi») */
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

/* ===================== Plitkalar ===================== */

/** Flow muqovalari (public/toplam/{m|f}-{kalit}.webp): tayyorlari shu ro'yxatga qo'shiladi. Yo'g'ida — mashq kadri, qism muqovasi yoki ikonka */
const TILE_COVERS = new Set<string>(['m-men', 'f-women', 'm-health', 'f-health', 'm-programs', 'f-programs', 'm-focus-full', 'f-focus-full', 'm-short', 'f-short', 'm-men-shape', 'm-men-power', 'm-men-bar', 'm-men-belly', 'm-men-health', 'f-women-mom', 'f-women-legs', 'f-women-shape', 'f-women-light', 'f-women-meno']);
const tileCover = (key: string, body: Body2D) => {
  const k = `${body === 'female' ? 'f' : 'm'}-${key}`;
  return TILE_COVERS.has(k) ? `toplam/${k}.webp` : undefined;
};
/** bo'lim plitkasidagi kadr: shu bo'limni yaxshi ko'rsatadigan mashq */
const MEN_REP: Record<MenSec, string> = { shape: 'db-shoulder-press', power: 'back-squat', bar: 'pull-up', belly: 'mountain-climber', health: 'glute-bridge' };
const WOMEN_REP: Record<WomenSec, string> = { mom: 'bird-dog', legs: 'hip-thrust', shape: 'goblet-squat', light: 'cat-cow', meno: 'db-rdl' };
const MEN_ICON: Record<MenSec, IconName> = { shape: 'biceps', power: 'dumbbell', bar: 'hand', belly: 'flame', health: 'heart' };
const WOMEN_ICON: Record<WomenSec, IconName> = { mom: 'heart', legs: 'dumbbell', shape: 'spark', light: 'stretch', meno: 'sun' };
/** Kuch qismlari plitkasi — tana xaritasi muqovalari */
const FOCUS_COVER: Record<StrengthFocus, AreaId> = { full: 'back', upper: 'chest', lower: 'legs', core: 'core' };
const GROUP_ICON: Record<SetGroup, IconName> = { strength: 'dumbbell', cardio: 'pulse', stretch: 'stretch', health: 'heart', women: 'user', men: 'user' };
const sexBody = (g: SetGroup, body: Body2D): Body2D => (g === 'women' ? 'female' : g === 'men' ? 'male' : body);

/** plitka: nomi, soni, o'ngda muqova (yuklanmasa yoki yo'q bo'lsa — ikonka). Toq sonli ro'yxatda oxirgisi — butun qator */
function Tile({ to, title, n, img, icon, label }: { to: string; title: string; n?: string; img?: string; icon: IconName; label?: string }) {
  const [bad, setBad] = useState<string>();
  return (
    <Link to={to} className="set-t" aria-label={label ?? (n ? `${title}: ${n}` : title)}>
      {img && bad !== img ? (
        <img src={img} alt="" crossOrigin="anonymous" decoding="async" onError={() => setBad(img)} />
      ) : (
        <span className="set-t-ic">
          <Icon name={icon} />
        </span>
      )}
      <b>{title}</b>
      {n && <span className="num">{n}</span>}
    </Link>
  );
}

/** «Boshlash uchun oson»: 1-darajali to'plamlar (sog'liq va onalik to'plamlari — o'z bo'limida) */
function Easy({ list, max, where }: { list: Routine[]; max: number; where?: boolean }) {
  const easy = list.filter((r) => r.level === 1 && r.kind !== 'health').slice(0, max);
  if (easy.length === 0) return null;
  return (
    <section className="stack gap-8">
      <h2 className="set-lab">Boshlash uchun oson</h2>
      {easy.map((r) => (
        <SetRow key={r.id} r={r} where={where} />
      ))}
    </section>
  );
}

/* ===================== Bosh oyna ===================== */

/** bosh oynadagi 3 ta asosiy yo'nalish; qolgani — «Hammasi» sahifasida */
const MAIN: SetGroup[] = ['strength', 'cardio', 'stretch'];
const groupHref = (g: SetGroup, at: Place) => `?set=${g}${PLACE_GROUPS.includes(g) ? `&at=${at}` : ''}`;
const groupImg = (g: SetGroup, body: Body2D) => tileCover(g, sexBody(g, body)) ?? coverSrc(GROUP_INFO[g].cover, sexBody(g, body));
/** bo'sh guruh ko'rsatilmaydi (kardio to'plamlari katalog mashqlari bilan — katalogsiz yig'ilishda yo'q) */
const withCount = (list: SetGroup[], at: Place) => list.map((g) => ({ g, n: groupRoutines(g, at).length })).filter((x) => x.n > 0);

/** Bosh oyna — bitta sahifa: «Sizga mos» (darhol boshlash), 3 ta asosiy yo'nalish, tanadan mushak tanlash va «Hammasi» */
export function SetsHub() {
  const profile = useStore((s) => s.profile);
  const body = useBody2D();
  const [at, setAt] = usePlace();
  const sex = profile?.sex;
  const hero = useMemo(() => (profile ? heroRoutines(profile, at) : []), [profile, at]);
  return (
    <div className="stack gap-12">
      {/* profil yo'q (anketadan oldin) — tavsiya yo'q: joy tanlovi alohida */}
      {hero.length > 0 ? <Hero list={hero} at={at} setAt={setAt} /> : <PlacePick value={at} onChange={setAt} counts={{ gym: placeCount('gym', sex), home: placeCount('home', sex) }} compact />}
      <nav className="set-main" aria-label="Yo‘nalishlar">
        {withCount(MAIN, at).map(({ g, n }) => (
          <Tile key={g} to={groupHref(g, at)} title={GROUP_INFO[g].title} label={`${GROUP_INFO[g].title}: ${n} ta to‘plam. ${GROUP_INFO[g].sub}`} img={groupImg(g, body)} icon={GROUP_ICON[g]} />
        ))}
      </nav>
      <MusclePick />
      <Link to={`?tab=all&at=${at}`} className="set-all" aria-label="Hammasi: qolgan to‘plamlar, dasturlar va mashqlar ro‘yxati">
        <Icon name="list" size={20} />
        <b>Hammasi</b>
        <span className="num">{!profile ? 'dasturlar, sog‘liq, darslar' : sex === 'female' ? 'ayollar uchun, dasturlar' : 'dasturlar, sog‘liq, meniki'}</span>
        <Icon name="right" size={20} />
      </Link>
    </div>
  );
}

/** «Mushakni tanlang»: tanada bosilgan mushak — shu guruh mashqlari; matni bosilsa — raqamli katta xarita (?tab=map) */
function MusclePick() {
  const nav = useNavigate();
  const pick = (m: M3) => {
    const g = groupOfMuscle(m);
    fx('select');
    // guruhsiz mayda mushak (masalan, tishsimon) — katta xaritadan tanlanadi
    nav(g ? `/muscles/${g.id}` : { search: '?tab=map' });
  };
  return (
    <section className="set-mus" aria-label="Mushakni tanlang">
      <Link to="?tab=map" className="set-mus-t">
        <b>
          Mushakni{' '}
          <span>
            tanlang <Icon name="right" size={16} />
          </span>
        </b>
        <span>Tanada bosing, mashqlari chiqadi</span>
      </Link>
      <div className="set-mus-map" aria-hidden="true">
        <BodyMap2D fluid quiet onSelectMuscle={pick} />
      </div>
    </section>
  );
}

/** «Hammasi» sahifasidagi qator: kichik muqova (yuklanmasa yoki yo'q bo'lsa — ikonka), nomi, soni */
function AllItem({ to, title, sub, img, icon, label }: { to: string; title: string; sub?: string; img?: string; icon: IconName; label?: string }) {
  const [bad, setBad] = useState<string>();
  return (
    <Link to={to} className={`set-li${img ? ' pic' : ''}`} aria-label={label}>
      {img && bad !== img ? <img src={img} alt="" crossOrigin="anonymous" decoding="async" onError={() => setBad(img)} /> : <Icon name={icon} size={20} />}
      <b>{title}</b>
      {sub && <span className="num">{sub}</span>}
      <Icon name="right" size={16} />
    </Link>
  );
}

/** ?tab=all — «Hammasi»: hamma to'plam guruhlari (jinsga xosi ham), o'zi tuzadiganlari va mashqlar haqidagi sahifalar */
export function SetsAll() {
  const profile = useStore((s) => s.profile);
  const myCount = useStore((s) => Object.keys(s.myRoutines).length);
  const body = useBody2D();
  const [at] = usePlace();
  const back = useInnerBack({ tab: 'sets' });
  useTopOnPush('all');
  const sex = profile?.sex;
  const groups = withCount(['strength', ...(sex ? [SEX_GROUP[sex]] : []), 'cardio', 'stretch', 'health'], at);
  return (
    <div className="page">
      <PageHead title="Hammasi" back={back} />
      <div className="stack gap-16">
        <nav aria-label="To‘plamlar">
          <h2 className="set-li-h">To‘plamlar</h2>
          <div className="set-ls">
            {groups.map(({ g, n }) => (
              <AllItem key={g} to={groupHref(g, at)} title={GROUP_INFO[g].title} sub={`${n} ta`} label={`${GROUP_INFO[g].title}: ${n} ta to‘plam. ${GROUP_INFO[g].sub}`} img={groupImg(g, body)} icon={GROUP_ICON[g]} />
            ))}
            <AllItem to="/routines?tab=programs" title="Haftalik dasturlar" sub={`${PROGRAM_TEMPLATES.length} ta`} img={tileCover('programs', body)} icon="calendar" />
          </div>
        </nav>
        {profile && (
          <nav aria-label="O‘zim">
            <h2 className="set-li-h">O‘zim</h2>
            <div className="set-ls">
              <AllItem to="/quick" title="Tez tuzish" sub="vaqt va joy" icon="bolt" />
              <AllItem to="?set=mine" title="Meniki" sub={`${myCount} ta`} label={`Meniki: ${myCount} ta to‘plam`} icon="user" />
            </div>
          </nav>
        )}
        <nav aria-label="Mashqlar haqida">
          <h2 className="set-li-h">Mashqlar haqida</h2>
          <div className="set-ls">
            <AllItem to="?tab=exercises" title="Barcha mashqlar" sub="ro‘yxat" icon="list" />
            <AllItem to="/safety" title="Xavfsizlik" icon="shield" />
            <AllItem to="?tab=atlas" title="Mushaklar atlasi" icon="book" />
            {/* profil bor bo'lsa darslar «Natija» ichida; anketadan oldin u bo'lim yo'q */}
            {!profile && <AllItem to="/lessons" title="Darslar" icon="book" />}
          </div>
        </nav>
      </div>
    </div>
  );
}

/** Zal / Uy — «Sizga mos» kartasi ichida (Kuch va Kardio plitkalaridagi son ham shunga qarab) */
function PlaceSwitch({ value, onChange }: { value: Place; onChange: (p: Place) => void }) {
  return (
    <div className="set-pl" role="radiogroup" aria-label="Qayerda">
      {(['gym', 'home'] as const).map((p) => (
        <button key={p} type="button" role="radio" aria-checked={value === p} className={value === p ? 'on' : ''} onClick={() => onChange(p)}>
          <Icon name={p === 'gym' ? 'dumbbell' : 'home'} size={16} />
          {p === 'gym' ? 'Zal' : 'Uy'}
        </button>
      ))}
    </div>
  );
}

/** «Sizga mos»: mashq kadri, nomi, «Boshlash» (ekrandagi yagona lime tugma) va «Boshqasi» — navbatdagi mos to'plam (tanlov URL'da: ?h=) */
/** to'plamni darhol boshlash; tugallanmagan mashg'ulot bor — to'plam sahifasiga (u yerda «davom ettirish» havolasi chiqadi) */
function useStartRoutine() {
  const nav = useNavigate();
  const profile = useStore((s) => s.profile);
  const active = useStore((s) => !!s.active);
  const startWorkout = useStore((s) => s.startWorkout);
  const readiness = useStore((s) => s.readiness[isoDate()]);
  const start = (r: Routine) => {
    // sog'liq to'plami — avval sahifasi: ogohlantirishlarni o'qib tasdiqlash
    if (active || r.health) return nav(`/routine/${r.id}`);
    fx('start');
    leaveWith(
      () => startWorkout(null, routinePlan(r, profile), readiness, undefined, r.title, r.id),
      () => nav('/workout'),
    );
  };
  return { active, start };
}

function Hero({ list, at, setAt }: { list: Routine[]; at: Place; setAt: (p: Place) => void }) {
  const [params, setParams] = useSearchParams();
  const sex = useStore((s) => s.profile?.sex);
  const { active: busy, start: run } = useStartRoutine();
  // ?h= — qo'lda o'zgartirilgan havolada ham (manfiy, kasr, matn) birinchisiga qaytadi
  const h = Math.trunc(Number(params.get('h')));
  const i = h > 0 ? h % list.length : 0;
  const r = list[i];
  const active = busy || !!r.health;
  const items = routineExercises(r);
  const ex = items.find((x) => repdbMotion(x.ex.id, sex)?.poster)?.ex ?? items[0]?.ex;
  const start = () => run(r);
  const next = () => {
    fx('select');
    setParams(
      (prev) => {
        const n = new URLSearchParams(prev);
        const k = (i + 1) % list.length;
        if (k) n.set('h', String(k));
        else n.delete('h');
        return n;
      },
      { replace: true },
    );
  };
  return (
    <section className="set-hero" aria-label="Sizga mos">
      <div className="set-hero-top">
        <span className="set-eb">
          <Icon name="star" size={16} /> Sizga mos
        </span>
        <PlaceSwitch value={at} onChange={setAt} />
      </div>
      <div aria-live="polite">
        <Link to={`/routine/${r.id}`} className="set-hero-body">
          {ex ? <ExerciseThumb ex={ex} size={72} /> : <SetMap exercises={items.map((x) => x.ex)} />}
          <span className="set-hero-tx">
            <b>{r.title}</b>
            <span className="num">{setMeta(r, items.length)}</span>
          </span>
        </Link>
      </div>
      <div className={`set-hero-act${list.length > 1 ? '' : ' one'}`}>
        <button className="btn btn-primary" onClick={start} aria-label={active ? `${r.title}: to‘plamni ochish` : `${r.title}: boshlash`}>
          <Icon name={active ? 'right' : 'play'} size={20} /> {active ? 'Ochish' : 'Boshlash'}
        </button>
        {list.length > 1 && (
          <button className="btn btn-secondary" onClick={next} aria-label={`Boshqa to‘plam: ${list.length} tadan ${i + 1}-si ko‘rsatilmoqda`}>
            <Icon name="shuffle" size={20} /> Boshqasi
          </button>
        )}
      </div>
    </section>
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
  const type = useNavType();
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

function PageHead({ title, sub, back }: { title: string; sub?: string; back: () => void }) {
  return (
    <>
      <header className="mg-head">
        <BackButton onClick={back} />
        <div className="mg-title">
          <h1 className="display">{title}</h1>
          {sub && <span className="small muted num">{sub}</span>}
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
  // ?sec=all — guruhning to'liq ro'yxati (bo'limlar yoki qismlar bo'yicha); bo'lim yoki filtr yo'q — plitkalar
  const full = (g === 'strength' || g === 'women' || g === 'men') && rawSec === 'all';
  const sec = g === 'women' && isWomenSec(rawSec) ? rawSec : g === 'men' && isMenSec(rawSec) ? rawSec : null;
  // Kuch filtrlari: qism (f), 15 daqiqagacha (q), o'z jinsi uchun (w — ayol profilida «Ayollar uchun», erkakda «Polvon»)
  const raw = params.get('f');
  const f: StrengthFocus | null = g === 'strength' && isStrengthFocus(raw) ? raw : null;
  const q = g === 'strength' && params.get('q') === '1';
  const own = sex ? SEX_GROUP[sex] : null;
  const w = g === 'strength' && !!own && params.get('w') === '1';
  const inner = !!(sec || full || f || q || w);
  // faqat qism tanlangan (filtr va «Hammasi»siz) — qism sahifasi: 1-qadam va 2-qadam (Polvon kabi)
  const goal = f && !q && !w && !full ? f : null;
  const back = useInnerBack(inner ? { set: g, ...(params.get('at') ? { at: params.get('at')! } : {}) } : { tab: 'sets' });
  useTopOnPush(`${sec}${f}${q}${w}${full}`);
  const info = GROUP_INFO[g];
  const counts = { gym: groupRoutines(g, 'gym').length, home: groupRoutines(g, 'home').length };
  const focusCount = (x: StrengthFocus, p: Place) => groupRoutines(g, p).filter((r) => focusOf(r) === x).length;
  // zal va uy farq qilmasa (cho'zilish, sog'liq, jinsga xos guruhlar) tanlov ko'rsatilmaydi
  const place = PLACE_GROUPS.includes(g) && counts.gym !== counts.home;
  const all = groupRoutines(g, place ? at : undefined);
  const pass = (r: Routine, o: { f: StrengthFocus | null; q: boolean; w: boolean }) => (!o.f || focusOf(r) === o.f) && (!o.q || isShort(r)) && (!o.w || (!!own && inGroup(r, own)));
  const shown = all.filter((r) => pass(r, { f, q, w }));
  // «Uyda»: avval jihozsizlar, jihoz kerak bo'lganlari — oxirida bitta «Jihozim bor» qatorida
  const { free, gear } = splitGear(shown, place ? at : undefined);
  const n = (o: Partial<{ f: StrengthFocus | null; q: boolean; w: boolean }>) => all.filter((r) => pass(r, { f, q, w, ...o })).length;
  // boshqa filtrlar bilan 0 chiqadigan qism chipi ko'rsatilmaydi (tanlangani qoladi)
  const focuses = (Object.keys(FOCUS_LABEL) as StrengthFocus[]).filter((x) => x === f || n({ f: x }) > 0);
  // «Ayollar uchun» belgisi — faqat ayol profilida
  const tag = (r: Routine) => sex === 'female' && !w && !!r.women;
  // yangi qadam (plitka, bo'limdagi «Hammasi»): «orqaga» oldingi ko'rinishga qaytaradi
  const href = (next: Record<string, string | null>) => {
    const n2 = new URLSearchParams(params);
    for (const [k, v] of Object.entries(next)) if (v === null) n2.delete(k);
    else n2.set(k, v);
    return `?${n2}`;
  };
  // ro'yxat ko'rinishidagi chiplar — joyida almashadi; filtr olib tashlansa ham ro'yxatda qoladi (plitkalarga — «orqaga» bilan)
  const chip = (o: Record<string, string | null>) => patch({ ...o, sec: 'all' });
  const sub = goal
    ? `${STRENGTH_SEC[goal].sub} · ${shown.length} ta`
    : g === 'men' && sec
      ? `${MEN_SEC[sec as MenSec].sub} · ${menSecList(all, sec as MenSec).length} ta`
      : g === 'women' && sec
        ? `${WOMEN_SEC[sec as WomenSec].sub} · ${womenSecList(all, sec as WomenSec).length} ta`
        : `${shown.length} ta to‘plam${place ? (at === 'home' ? ' · uyda' : ' · zalda') : ''}`;

  return (
    <div className="page">
      <PageHead title={goal ? STRENGTH_SEC[goal].name : g === 'men' && sec ? MEN_SEC[sec as MenSec].name : g === 'women' && sec ? WOMEN_SEC[sec as WomenSec].name : info.title} sub={sub} back={back} />
      {/* muqova — ro'yxat guruhlarida; plitkali guruhlarda rasm plitkalarning o'zida */}
      {(g === 'cardio' || g === 'stretch' || g === 'health') && (
        <div className="area-banner" aria-hidden="true">
          <img src={coverSrc(info.cover, body)} alt="" decoding="async" />
        </div>
      )}

      <div className="stack gap-12">
        {/* qism sahifasida — shu qismning zal va uydagi soni */}
        {place && <PlacePick value={at} onChange={setAt} counts={goal ? { gym: focusCount(goal, 'gym'), home: focusCount(goal, 'home') } : counts} />}

        {g === 'strength' && !inner && (
          <>
            <nav className="set-tiles" aria-label="Qaysi qism">
              {focuses.map((x) => (
                <Tile key={x} to={href({ f: x })} title={FOCUS_LABEL[x]} n={`${n({ f: x })} ta`} img={tileCover(`focus-${x}`, body) ?? coverSrc(FOCUS_COVER[x], body)} icon="dumbbell" />
              ))}
              {n({ q: true }) > 0 && <Tile to={href({ q: '1' })} title={`${SHORT_MIN} daqiqagacha`} n={`${n({ q: true })} ta`} img={tileCover('short', body)} icon="clock" />}
              {own && n({ w: true }) > 0 && (
                <Tile to={href({ w: '1' })} title={GROUP_INFO[own].title} n={`${n({ w: true })} ta`} img={tileCover(own, sexBody(own, body)) ?? coverSrc(GROUP_INFO[own].cover, sexBody(own, body))} icon="user" />
              )}
              <Tile to={href({ sec: 'all' })} title="Hammasi" n={`${all.length} ta`} label={`Hamma to‘plamlar: ${all.length} ta`} icon="list" />
            </nav>
            <Easy list={free} max={2} />
          </>
        )}

        {g === 'strength' && goal && <FocusGoal all={all} f={goal} at={at} where={!place} tag={tag} />}

        {g === 'strength' && inner && !goal && (
          <>
            <div className="hscroll" role="group" aria-label="Qaysi qism">
              <button className={`chip ${!f ? 'on' : ''}`} aria-pressed={!f} onClick={() => chip({ f: null })}>
                Hammasi <span className="num faint">{n({ f: null })}</span>
              </button>
              {focuses.map((x) => (
                <button key={x} className={`chip ${f === x ? 'on' : ''}`} aria-pressed={f === x} onClick={() => chip({ f: x })}>
                  {FOCUS_LABEL[x]} <span className="num faint">{n({ f: x })}</span>
                </button>
              ))}
            </div>
            {(q || w || n({ q: true }) > 0 || (!!own && n({ w: true }) > 0)) && (
              <div className="hscroll" role="group" aria-label="Qo‘shimcha filtr">
                {(q || n({ q: true }) > 0) && (
                  <button className={`chip set-chip ${q ? 'on' : ''}`} aria-pressed={q} onClick={() => chip({ q: q ? null : '1' })}>
                    <Icon name="clock" size={16} /> {SHORT_MIN} daqiqagacha <span className="num faint">{n({ q: true })}</span>
                  </button>
                )}
                {own && (w || n({ w: true }) > 0) && (
                  <button className={`chip ${w ? 'on' : ''}`} aria-pressed={w} onClick={() => chip({ w: w ? null : '1' })}>
                    {GROUP_INFO[own].title} <span className="num faint">{n({ w: true })}</span>
                  </button>
                )}
              </div>
            )}
            {/* filtrsiz — qismlar bo'yicha bo'limlar (har birida 3 ta + «Hammasi»), filtr bilan — tekis ro'yxat */}
            {!f && !q && !w
              ? focuses.map((x) => {
                  const list = free.filter((r) => focusOf(r) === x);
                  return list.length === 0 ? null : (
                    <Section key={x} title={FOCUS_LABEL[x]} n={list.length} more={href({ f: x })}>
                      {list.slice(0, SEC_SHOWN).map((r) => (
                        <SetRow key={r.id} r={r} women={tag(r)} />
                      ))}
                    </Section>
                  );
                })
              : free.map((r) => <SetRow key={r.id} r={r} women={tag(r)} />)}
            <GearSets list={gear} tag={tag} />
            {shown.length === 0 && (
              <div className="set-none">
                <span className="small muted">Bu filtrlar bo‘yicha to‘plam yo‘q.</span>
                <button className="btn btn-secondary" onClick={() => chip({ f: null, q: null, w: null })}>
                  Filtrlarni tozalash
                </button>
              </div>
            )}
          </>
        )}

        {g === 'women' && <WomenList all={all} sec={full ? 'all' : (sec as WomenSec | null)} at={at} />}
        {g === 'men' && <MenList all={all} sec={full ? 'all' : (sec as MenSec | null)} at={at} />}

        {(g === 'cardio' || g === 'stretch' || g === 'health') && (
          <>
            <p className="small muted">{info.text}</p>
            {g === 'stretch' && <StretchWeek />}
            {free.map((r) => (
              <SetRow key={r.id} r={r} />
            ))}
            <GearSets list={gear} />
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
function Section({ title, sub, n, more, note, children }: { title: string; sub?: string; n: number; more?: string; note?: ReactNode; children: ReactNode }) {
  return (
    <section className="stack gap-8 mt-8">
      <div className="section-head" style={{ marginBottom: 0, alignItems: 'center' }}>
        {sub ? (
          <span className="set-sh">
            <h2>{title}</h2>
            <span className="small muted">{sub}</span>
          </span>
        ) : (
          <h2>{title}</h2>
        )}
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

/** sog'liq bo'limlari (Polvon: tos tubi, 40 yosh; Ayollar uchun: menopauza) — manba va ogohlantirish haqida */
function HealthNote() {
  return (
    <div className="notice">
      <Icon name="heart" />
      <span>Har birida manba, kimga mumkin emasligi va qachon to‘xtash kerakligi yozilgan. Davolash o‘rnini bosmaydi — shifokoringiz bilan kelishing.</span>
    </div>
  );
}

/** «Ayollar uchun»: «Nimani xohlaysiz?» — 5 ta maqsad kartasi va «Hammasi»; maqsad sahifasi — 1-qadam va 2-qadam (Polvon kabi),
 *  Onalik — bosqichlar (homiladorlik, tug'ruqdan keyin), Menopauza — ogohlantirish bilan ro'yxat; «Hammasi» — hamma maqsadlar */
function WomenList({ all, sec, at }: { all: Routine[]; sec: WomenSec | 'all' | null; at: Place }) {
  const by = (s: WomenSec) => womenSecList(all, s);
  const secs = WOMEN_SECS.filter((s) => by(s).length > 0);
  const note = (s: WomenSec) => (s === 'meno' ? <HealthNote /> : WOMEN_SEC[s].note ? <p className="small muted">{WOMEN_SEC[s].note}</p> : null);
  if (!sec)
    return (
      <>
        <h2 className="set-lab">Nimani xohlaysiz?</h2>
        <nav className="set-goals" aria-label="Maqsadlar">
          {secs.map((s) => (
            <GoalCard
              key={s}
              to={`?set=women&sec=${s}`}
              info={WOMEN_SEC[s]}
              list={by(s)}
              img={tileCover(`women-${s}`, 'female') ?? repdbMotion(WOMEN_REP[s], 'female')?.poster}
              icon={WOMEN_ICON[s]}
              meta={s === 'mom' ? { icon: 'heart', text: `Bosqichma-bosqich · ${by(s).length} ta` } : undefined}
            />
          ))}
        </nav>
        <AllRow to="?set=women&sec=all" n={all.length} />
      </>
    );
  if (sec === 'all')
    return (
      <>
        <p className="small muted">{GROUP_INFO.women.text}</p>
        {by('mom').length > 0 && <MomCard list={by('mom')} />}
        {secs
          .filter((s) => s !== 'mom')
          .map((s) => (
            <Section key={s} title={WOMEN_SEC[s].name} n={by(s).length} note={note(s)}>
              {by(s).map((r) => (
                <SetRow key={r.id} r={r} where />
              ))}
            </Section>
          ))}
      </>
    );
  if (sec === 'mom') return <MomTimeline />;
  const steps = womenSteps(all, sec, at);
  return (
    <>
      {note(sec)}
      {steps ? <GoalStepsView steps={steps} info={WOMEN_SEC[sec]} /> : by(sec).map((r) => <SetRow key={r.id} r={r} where />)}
    </>
  );
}

/** «Polvon» (erkaklar): «Nimani xohlaysiz?» — 5 ta maqsad kartasi va «Hammasi»; maqsad sahifasi — 1-qadam (oson, «Boshlash»),
 *  2-qadam (3–4 haftadan keyin), qolgan osonlari va yopiq «Tajribalilar uchun»; «Hammasi» — hamma maqsadlar to'liq ro'yxati */
function MenList({ all, sec, at }: { all: Routine[]; sec: MenSec | 'all' | null; at: Place }) {
  const by = (s: MenSec) => menSecList(all, s);
  const secs = MEN_SECS.filter((s) => by(s).length > 0);
  // bo'lim izohi: qorin yog'i — halol izoh, sog'liq — manba va ogohlantirish haqida
  const note = (s: MenSec) => (s === 'health' ? <HealthNote /> : MEN_SEC[s].note ? <p className="small muted">{MEN_SEC[s].note}</p> : null);
  if (!sec)
    return (
      <>
        <h2 className="set-lab">Nimani xohlaysiz?</h2>
        <nav className="set-goals" aria-label="Maqsadlar">
          {secs.map((s) => (
            <GoalCard key={s} to={`?set=men&sec=${s}`} info={MEN_SEC[s]} list={by(s)} img={tileCover(`men-${s}`, 'male') ?? repdbMotion(MEN_REP[s], 'male')?.poster} icon={MEN_ICON[s]} />
          ))}
        </nav>
        <AllRow to="?set=men&sec=all" n={all.length} />
      </>
    );
  if (sec === 'all')
    return (
      <>
        <p className="small muted">{GROUP_INFO.men.text}</p>
        {secs.map((s) => (
          <Section key={s} title={MEN_SEC[s].name} n={by(s).length} note={note(s)}>
            {by(s).map((r) => (
              <SetRow key={r.id} r={r} where />
            ))}
          </Section>
        ))}
      </>
    );
  const steps = menSteps(all, sec, at);
  return (
    <>
      {note(sec)}
      {steps ? <GoalStepsView steps={steps} info={MEN_SEC[sec]} /> : by(sec).map((r) => <SetRow key={r.id} r={r} where />)}
    </>
  );
}

/** «Hammasi» — maqsad kartalari ostida bir qator */
function AllRow({ to, n }: { to: string; n: number }) {
  return (
    <Link to={to} className="set-all" aria-label={`Hamma to‘plamlar: ${n} ta`}>
      <Icon name="list" size={20} />
      <b>Hammasi</b>
      <span className="num">{n} ta to‘plam</span>
      <Icon name="right" size={20} />
    </Link>
  );
}

/** Kuch qism sahifasi: tanlangan joydagi 1-qadam (izohi joyga qarab), 2-qadam, qolgan osonlari va yopiq «Tajribalilar uchun».
 *  1-qadam to'plami yo'q (katalogsiz yig'ilish) — oddiy ro'yxat */
function FocusGoal({ all, f, at, where, tag }: { all: Routine[]; f: StrengthFocus; at: Place; where: boolean; tag: (r: Routine) => boolean }) {
  const steps = strengthSteps(all, f, at);
  const { gear } = splitGear(all.filter((r) => focusOf(r) === f), at);
  const free = (list: Routine[]) => splitGear(list, at).free;
  const info = strengthInfo(f, at);
  if (!all.some((r) => focusOf(r) === f))
    return (
      <div className="set-none">
        <span className="small muted">{at === 'home' ? 'Uyda' : 'Zalda'} bu qism uchun to‘plam yo‘q.</span>
      </div>
    );
  return (
    <>
      {info.note && <p className="small muted">{info.note}</p>}
      {steps ? (
        <GoalStepsView steps={{ ...steps, next: free(steps.next), easy: free(steps.easy), more: free(steps.more) }} info={info} where={where} tag={tag} />
      ) : (
        free(all.filter((r) => focusOf(r) === f)).map((r) => <SetRow key={r.id} r={r} women={tag(r)} where={where} />)
      )}
      <GearSets list={gear} tag={tag} />
    </>
  );
}

/** maqsad sahifasi: 1-qadam, 2-qadam, «Qo‘shimcha» va yopiq «Tajribalilar uchun» (ochiq-yopiqligi URL'da: to'plamdan «orqaga» qaytilganda ochiq qoladi) */
function GoalStepsView({ steps, info, where = true, tag }: { steps: GoalSteps; info: GoalInfo; where?: boolean; tag?: (r: Routine) => boolean }) {
  const [params] = useSearchParams();
  const patch = usePatch();
  const open = params.get('more') === '1';
  return (
    <>
      <StepCard r={steps.start} why={info.why} />
      {steps.next.length > 0 && (
        <Section title="2-qadam: keyinroq" sub={info.next} n={steps.next.length}>
          {steps.next.map((r) => (
            <SetRow key={r.id} r={r} women={tag?.(r)} where={where} />
          ))}
        </Section>
      )}
      {steps.easy.length > 0 && (
        <Section title="Qo‘shimcha" n={steps.easy.length}>
          {steps.easy.map((r) => (
            <SetRow key={r.id} r={r} women={tag?.(r)} where={where} />
          ))}
        </Section>
      )}
      {steps.more.length > 0 && (
        <>
          <button type="button" className="set-more-btn" aria-expanded={open} onClick={() => patch({ more: open ? null : '1' })}>
            <Icon name="plus" size={20} />
            <b>Tajribalilar uchun</b>
            <span className="num">{open ? `${steps.more.length} ta` : `yana ${steps.more.length} ta`}</span>
            <Icon name={open ? 'up' : 'down'} size={20} />
          </button>
          <Unfold open={open} gap={12} className="stack gap-12">
            {steps.more.map((r) => (
              <SetRow key={r.id} r={r} women={tag?.(r)} where={where} />
            ))}
          </Unfold>
        </>
      )}
    </>
  );
}

/** «Uyda» ro'yxati oxirida: jihoz kerak bo'ladigan to'plamlar — yopiq qator (ochiq-yopiqligi URL'da: to'plamdan qaytilganda ochiq qoladi) */
function GearSets({ list, tag }: { list: Routine[]; tag?: (r: Routine) => boolean }) {
  const [params] = useSearchParams();
  const patch = usePatch();
  const open = params.get('gear') === '1';
  if (list.length === 0) return null;
  return (
    <>
      <button type="button" className="set-gear" aria-expanded={open} onClick={() => patch({ gear: open ? null : '1' })}>
        <span className="set-gear-ic">
          <Icon name="dumbbell" size={24} />
        </span>
        <span className="set-gear-tx">
          <b>Jihozim bor</b>
          <span className="num">
            {list.length} ta to‘plam: {gearList(list)}
          </span>
        </span>
        <Icon name={open ? 'up' : 'down'} size={20} />
      </button>
      <Unfold open={open} gap={12} className="stack gap-12">
        {list.map((r) => (
          <SetRow key={r.id} r={r} women={tag?.(r)} gear />
        ))}
      </Unfold>
    </>
  );
}

const PLACE_TXT: Record<Place, string> = { gym: 'Zal', home: 'Uy' };
/** ro'yxatning joyi: hammasi faqat zal yoki faqat uy uchun — o'sha joy, aralash yoki ikkalasiga ham — null */
const placeOfAll = (list: Routine[]): Place | null => {
  const ps = new Set(list.map(placeOf));
  return ps.size === 1 ? [...ps][0] : null;
};

/** maqsad kartasi: chapda nomi, ostidagi qator va «joy · soni · nechtasi oson» (yoki o'z qatori), o'ngda muqova (yuklanmasa — ikonka) */
function GoalCard({ to, info, list, img, icon, meta }: { to: string; info: GoalInfo; list: Routine[]; img?: string; icon: IconName; meta?: { icon: IconName; text: string } }) {
  const [bad, setBad] = useState(false);
  const wh = placeOfAll(list);
  const easy = list.filter((r) => r.level === 1).length;
  const m = meta ?? { icon: wh === 'gym' ? 'dumbbell' : wh === 'home' ? 'home' : 'swap', text: `${wh ? PLACE_TXT[wh] : 'Zal va uy'} · ${list.length} ta${easy ? ` · ${easy} tasi oson` : ''}` };
  return (
    <Link to={to} className="set-goal" aria-label={`${info.name}: ${info.sub}. ${m.text}`}>
      {img && !bad ? (
        <img src={img} alt="" crossOrigin="anonymous" decoding="async" onError={() => setBad(true)} />
      ) : (
        <span className="set-t-ic">
          <Icon name={icon} />
        </span>
      )}
      <span className="set-goal-tx">
        <b>{info.name}</b>
        <span className="set-goal-sub">{info.sub}</span>
        <span className="set-goal-m num">
          <Icon name={m.icon} size={16} />
          {m.text}
        </span>
      </span>
    </Link>
  );
}

/** maqsad sahifasidagi 1-qadam: kadr, nomi, joy · vaqt · soni, izoh va «Boshlash» (ekrandagi yagona lime tugma) */
function StepCard({ r, why }: { r: Routine; why?: string }) {
  const sex = useStore((s) => s.profile?.sex);
  const { active: busy, start } = useStartRoutine();
  const active = busy || !!r.health;
  const items = routineExercises(r);
  const ex = items.find((x) => repdbMotion(x.ex.id, sex)?.poster)?.ex ?? items[0]?.ex;
  const wh = placeOf(r);
  return (
    <section className="set-hero" aria-label="1-qadam: shundan boshlang">
      <span className="set-eb">
        <Icon name="star" size={16} /> 1-qadam: shundan boshlang
      </span>
      <Link to={`/routine/${r.id}`} className="set-hero-body">
        {ex ? <ExerciseThumb ex={ex} size={72} /> : <SetMap exercises={items.map((x) => x.ex)} />}
        <span className="set-hero-tx">
          <b>{r.title}</b>
          <span className="num">
            {wh && (
              <span className="set-where">
                <Icon name={wh === 'gym' ? 'dumbbell' : 'home'} size={16} />
                {PLACE_TXT[wh]}
              </span>
            )}
            {wh && ' · '}
            {routineMinutes(r)} daq · {items.length} ta {unit(r)}
          </span>
        </span>
      </Link>
      {why && <p className="set-why">{why}</p>}
      <div className="set-hero-act one">
        <button className="btn btn-primary" onClick={() => start(r)} aria-label={active ? `${r.title}: to‘plamni ochish` : `${r.title}: boshlash`}>
          <Icon name={active ? 'right' : 'play'} size={20} /> {active ? 'Ochish' : 'Boshlash'}
        </button>
      </div>
    </section>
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
          <b>{WOMEN_SEC.mom.sub}</b>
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

/** To'plam qatori: birinchi mashq kadri, nomi, vaqt · soni · daraja; where — joy tanlanmagan sahifada faqat zal yoki faqat uy uchun belgisi;
 *  gear — kerakli jihoz nomi birinchi */
function SetRow({ r, women, where, gear }: { r: Routine; women?: boolean; where?: boolean; gear?: boolean }) {
  const sex = useStore((s) => s.profile?.sex);
  const items = routineExercises(r);
  // kadr: videosi bor birinchi mashq (cho'zilish pozalarining ayrimida ayol kadri yo'q)
  const ex = items.find((x) => repdbMotion(x.ex.id, sex)?.poster)?.ex ?? items[0]?.ex;
  const wh = where ? placeOf(r) : null;
  return (
    <Link to={`/routine/${r.id}`} className="rt-row">
      {ex && <ExerciseThumb ex={ex} size={64} />}
      <span className="rt-row-tx">
        <b>{r.title}</b>
        <span className="num">
          {wh && (
            <span className="set-where">
              <Icon name={wh === 'gym' ? 'dumbbell' : 'home'} size={16} />
              {wh === 'gym' ? 'Zal' : 'Uy'}
            </span>
          )}
          {gear && <strong>{gearText(r)}</strong>}
          {(wh || gear) && ' · '}
          {wh ? `${routineMinutes(r)} daq · ${SET_LEVEL[r.level]}` : setMeta(r, items.length)}
        </span>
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
