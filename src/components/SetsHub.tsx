// «To‘plamlar» (Mashqlar bo'limining birinchi oynasi): tez tuzish, foydalanuvchining o'z to'plamlari, «Sizga mos» va
// toifalar bo'yicha tayyor to'plamlar. «Hammasi» ko'rinishida — har toifadan gorizontal javon, toifa tanlansa — to'liq ro'yxat.
// Tanlangan toifa URL'da (?set=gym): to'plamdan «orqaga» qaytilganda joyida qoladi.
import { lazy, Suspense, useMemo, useState, type ComponentProps, type ReactNode } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { EQUIPMENT } from '../data/catalog';
import { EXERCISE_MAP, EXERCISES } from '../data/exercises';
import { routineExercises, routineMinutes, type Routine } from '../data/routines';
import { hasEquipment, manualPlanned } from '../engine/program';
import { isoDate } from '../lib/date';
import { CAT_INFO, MAX_MY_ROUTINES, catOrder, isSetCat, myRoutineExercises, myRoutineMinutes, newMyRoutine, nextMyTitle, recommendRoutines, routinesIn, type SetCat } from '../lib/sets';
import { useStore } from '../store/useStore';
import type { Exercise, MyRoutine } from '../types';
import { BodyMap2D } from './BodyMap2D';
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
/** javonda nechta to'plam ko'rinadi (qolgani — «Hammasi») */
const SHELF = 6;
type View = 'all' | 'mine' | SetCat;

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

export function SetsHub() {
  const [params, setParams] = useSearchParams();
  const nav = useNavigate();
  const profile = useStore((s) => s.profile);
  const myRoutines = useStore((s) => s.myRoutines);
  const saveMyRoutine = useStore((s) => s.saveMyRoutine);
  const [creating, setCreating] = useState(false);
  const raw = params.get('set');
  // profil yo'q (anketadan oldin): faqat tayyor to'plamlar — o'z to'plami va tez tuzish profil bilan ishlaydi
  // bo'sh toifa ko'rsatilmaydi (kardio to'plamlari katalog mashqlari bilan — katalogsiz yig'ilishda yo'q)
  const cats = catOrder(profile?.sex).filter((c) => routinesIn(c).length > 0);
  const view: View = (raw === 'mine' && profile) || (isSetCat(raw) && cats.includes(raw)) ? (raw as View) : 'all';
  const mine = useMemo(() => Object.values(myRoutines).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)), [myRoutines]);
  const full = mine.length >= MAX_MY_ROUTINES;
  const forYou = useMemo(() => (profile ? recommendRoutines(profile) : []), [profile]);
  // chip — filtr (tarixda yangi qadam ochilmaydi); javondagi «Hammasi» — yangi qadam: «orqaga» umumiy ko'rinishga qaytaradi
  const go = (v: View, push = false) => {
    setParams(v === 'all' ? {} : { set: v }, { replace: !push });
    if (push) window.scrollTo({ top: 0 });
  };
  const create = (ids: string[]) => {
    const m = newMyRoutine(nextMyTitle(mine), ids.flatMap((id) => (EXERCISE_MAP[id] ? [manualPlanned(EXERCISE_MAP[id], profile)] : [])));
    if (!saveMyRoutine(m)) return;
    setCreating(false);
    nav(`/routine/${m.id}`);
  };
  const newBtn = (cls: string) =>
    full ? (
      <p className="small muted">Eng ko‘pi {MAX_MY_ROUTINES} ta to‘plam. Yangisini qo‘shish uchun keraksizini o‘chiring.</p>
    ) : (
      <button className={cls} onClick={() => setCreating(true)}>
        <Icon name="plus" size={18} /> Yangi to‘plam
      </button>
    );

  return (
    <div className="stack gap-16">
      <div className="hscroll" role="group" aria-label="To‘plam turi">
        {(['all', ...(profile ? ['mine'] : []), ...cats] as View[]).map((v) => (
          <button key={v} className={`chip ${view === v ? 'on' : ''}`} aria-pressed={view === v} onClick={() => go(v)}>
            {v === 'all' ? 'Hammasi' : v === 'mine' ? 'Meniki' : CAT_INFO[v].label}
          </button>
        ))}
      </div>

      {view === 'all' && (
        <>
          {profile && (
            <Link to="/quick" className="card tight row gap-12" style={{ color: 'inherit' }}>
              <span className="lib-safety-ico" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
                <Icon name="bolt" />
              </span>
              <span className="grow" style={{ minWidth: 0 }}>
                <b className="small" style={{ display: 'block' }}>
                  Tez tuzish
                </b>
                <span className="tiny muted">Qism, vaqt va jihozni tanlang — mashqlar darhol tayyor</span>
              </span>
              <Icon name="right" size={18} style={{ color: 'var(--text-3)' }} />
            </Link>
          )}

          {profile && (
          <section>
            <ShelfHead title="Mening to‘plamlarim" more={mine.length > 2 ? () => go('mine', true) : undefined} count={mine.length} />
            {mine.length === 0 ? (
              <div className="set-empty">
                <span className="small muted">Mashqlarni o‘zingiz tanlab to‘plam tuzing yoki tayyor to‘plamdan nusxa olib o‘zgartiring.</span>
                {newBtn('btn btn-secondary')}
              </div>
            ) : (
              <div className="hscroll">
                {mine.slice(0, SHELF).map((m) => (
                  <MyTile key={m.id} m={m} />
                ))}
                {!full && (
                  <button className="set-tile set-new" onClick={() => setCreating(true)}>
                    <Icon name="plus" size={24} />
                    <span>Yangi to‘plam</span>
                  </button>
                )}
              </div>
            )}
          </section>
          )}

          {forYou.length > 0 && (
            <section>
              <ShelfHead title="Sizga mos" sub="Darajangiz, jihozingiz va maqsadingizga qarab" />
              <div className="hscroll">
                {forYou.map((r) => (
                  <SetTile key={r.id} r={r} />
                ))}
              </div>
            </section>
          )}

          {cats.map((c) => {
            const list = routinesIn(c);
            if (!list.length) return null;
            return (
              <section key={c}>
                <ShelfHead title={CAT_INFO[c].title} sub={CAT_INFO[c].sub} more={() => go(c, true)} count={list.length} />
                <div className="hscroll">
                  {list.slice(0, SHELF).map((r) => (
                    <SetTile key={r.id} r={r} />
                  ))}
                  {list.length > SHELF && (
                    <button className="set-tile set-new" onClick={() => go(c, true)}>
                      <Icon name="right" size={24} />
                      <span>Yana {list.length - SHELF} ta</span>
                    </button>
                  )}
                </div>
              </section>
            );
          })}

          <Link to="/routines?tab=programs" className="card tight row gap-12" style={{ color: 'inherit' }}>
            <span className="lib-safety-ico" style={{ background: 'var(--surface-2)', color: 'var(--text)' }}>
              <Icon name="calendar" />
            </span>
            <span className="grow" style={{ minWidth: 0 }}>
              <b className="small" style={{ display: 'block' }}>
                Haftalik tayyor dasturlar
              </b>
              <span className="tiny muted">Bir kunlik to‘plam emas — butun hafta rejasi: 5×5, yuqori va pastki, itarish, tortish, oyoq</span>
            </span>
            <Icon name="right" size={18} style={{ color: 'var(--text-3)' }} />
          </Link>
        </>
      )}

      {view === 'mine' && (
        <div className="stack gap-12">
          <p className="small muted">O‘zingiz tuzgan to‘plamlar. Akkauntga kirgan bo‘lsangiz, boshqa qurilmangizda ham chiqadi.</p>
          {mine.map((m) => (
            <MyCard key={m.id} m={m} />
          ))}
          {mine.length === 0 && <p className="empty">Hali to‘plam yo‘q.</p>}
          {newBtn(`btn ${mine.length ? 'btn-secondary' : 'btn-primary'} btn-block`)}
        </div>
      )}

      {view !== 'all' && view !== 'mine' && <CatList cat={view} have={profile?.equipment} />}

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

function ShelfHead({ title, sub, more, count }: { title: string; sub?: string; more?: () => void; count?: number }) {
  return (
    <div className="shelf-head">
      <div>
        <h2>{title}</h2>
        {sub && <span className="tiny muted">{sub}</span>}
      </div>
      {more && (
        <button className="set-more" onClick={more} aria-label={`${title}: hammasi${count ? `, ${count} ta` : ''}`}>
          Hammasi{count ? <span className="num"> {count}</span> : null}
          <Icon name="right" size={14} stroke={2.5} />
        </button>
      )}
    </div>
  );
}

/** To'plam qaysi mushaklarni ishlatadi — tana xaritasida (old va orqa): asosiy mushaklar to'liq, yordamchilari xira yonadi */
export function SetMap({ exercises, height = 128, className = 'set-map' }: { exercises: Exercise[]; height?: number; className?: string }) {
  const { primary, secondary } = useMemo(() => {
    const p = new Set(exercises.flatMap((ex) => ex.primary));
    return { primary: [...p], secondary: [...new Set(exercises.flatMap((ex) => ex.secondary))].filter((m) => !p.has(m)) };
  }, [exercises]);
  return (
    <span className={className} aria-hidden="true">
      <BodyMap2D primary={primary} secondary={secondary} views={['front', 'back']} height={height} />
    </span>
  );
}

function Tile({ to, title, exercises, meta, tags }: { to: string; title: string; exercises: Exercise[]; meta: string; tags?: ReactNode }) {
  return (
    <Link to={to} className="set-tile">
      <SetMap exercises={exercises} />
      <b className="clamp-2">{title}</b>
      <span className="set-meta num">{meta}</span>
      {tags && <span className="row wrap gap-6">{tags}</span>}
    </Link>
  );
}

const unit = (r: Routine) => (r.kind === 'stretch' ? 'poza' : 'mashq');

function SetTile({ r }: { r: Routine }) {
  const items = routineExercises(r);
  return (
    <Tile
      to={`/routine/${r.id}`}
      title={r.title}
      exercises={items.map((x) => x.ex)}
      meta={`${routineMinutes(r)} daq · ${items.length} ta ${unit(r)}`}
      tags={
        <>
          <span className="tag">{SET_LEVEL[r.level]}</span>
          <NeedTags r={r} />
        </>
      }
    />
  );
}

const myMeta = (m: MyRoutine, n: number) => (n ? `~${myRoutineMinutes(m)} daq · ${n} ta mashq` : 'Hali mashq yo‘q');

function MyTile({ m }: { m: MyRoutine }) {
  const items = myRoutineExercises(m);
  return <Tile to={`/routine/${m.id}`} title={m.title} exercises={items.map((x) => x.ex)} meta={myMeta(m, items.length)} />;
}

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

/** Bitta toifaning to'liq ro'yxati */
function CatList({ cat, have }: { cat: SetCat; have?: string[] }) {
  const stretchLog = useStore((s) => s.stretchLog);
  const weekMin = useMemo(() => {
    const from = new Date();
    from.setDate(from.getDate() - 6);
    const f = isoDate(from);
    return Math.round(Object.entries(stretchLog).reduce((a, [d, m]) => (d >= f ? a + m : a), 0));
  }, [stretchLog]);
  const list = routinesIn(cat);
  return (
    <div className="stack gap-12">
      <p className="small muted">{CAT_INFO[cat].text}</p>
      {cat === 'stretch' && weekMin > 0 && (
        <div className="notice info">
          <Icon name="check" />
          <span>Shu hafta cho‘zilish: {weekMin} daqiqa</span>
        </div>
      )}
      {list.map((r) => (
        <RoutineCard key={r.id} r={r} have={have} />
      ))}
    </div>
  );
}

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
