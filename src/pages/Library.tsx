import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ExerciseThumb } from '../components/ExerciseThumb';
import { MuscleAtlas } from '../components/MuscleAtlas';
import { MusclePicker, PICKER_START } from '../components/MusclePicker';
import { RiskTag } from '../components/Safety';
import { OfflineBanner } from '../components/States';
import { Icon } from '../components/ui/Icon';
import { Segmented, Toggle } from '../components/ui/controls';
import { MUSCLES, shownMuscles } from '../data/catalog';
import { EXERCISES, LIB_STRETCHES } from '../data/exercises';
import { normalize } from '../data/foods';
import { CATALOG_ON, loadCatalogAka } from '../data/katalog';
import { LESSONS } from '../data/lessons';
import type { M3 } from '../data/muscles3d';
import { isHomeExercise } from '../data/routines';
import { riskOf } from '../data/safety';
import { hasEquipment } from '../engine/program';
import { personalSafety } from '../engine/safety';
import { useStore } from '../store/useStore';
import type { Exercise, MuscleId } from '../types';

const AREAS: { k: string; label: string; muscles: MuscleId[] }[] = [
  { k: 'all', label: 'Hammasi', muscles: [] },
  { k: 'chest', label: 'Ko‘krak', muscles: ['chest'] },
  { k: 'back', label: 'Orqa', muscles: ['lats', 'upperBack', 'traps', 'lowerBack'] },
  { k: 'shoulders', label: 'Yelka', muscles: ['frontDelts', 'sideDelts', 'rearDelts'] },
  { k: 'arms', label: 'Qo‘llar', muscles: ['biceps', 'triceps', 'forearms'] },
  { k: 'legs', label: 'Oyoqlar', muscles: ['quads', 'hamstrings', 'glutes', 'adductors', 'calves'] },
  { k: 'core', label: 'Press', muscles: ['abs', 'obliques'] },
];

export default function Library() {
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'lessons' ? 'lessons' : params.get('tab') === 'muscles' ? 'muscles' : 'exercises';
  // «Mushakka bosing» o'z sarlavhasi bilan (guruh nomi) — ekranga sig'ishi uchun sahifa sarlavhasi va bo'limlar yashiriladi
  const picker = tab === 'exercises' && params.get('view') === 'mushak';
  return (
    <div className="page">
      {picker ? (
        <h1 className="sr-only">Mashqlar</h1>
      ) : (
        <>
          <div className="page-head">
            <h1 className="display">{tab === 'lessons' ? 'Darslar' : tab === 'muscles' ? 'Mushaklar' : 'Mashqlar'}</h1>
          </div>
          {tab === 'exercises' && <OfflineBanner className="lib-off" text="Mashq videolari va rasmlari uchun internet kerak." />}
          <Segmented
            label="Bo‘lim"
            value={tab}
            onChange={(v) => setParams(v === 'exercises' ? {} : { tab: v })}
            options={[
              { value: 'exercises', label: 'Mashqlar' },
              { value: 'muscles', label: 'Mushaklar' },
              { value: 'lessons', label: 'Darsliklar' },
            ]}
          />
        </>
      )}
      <div className={picker ? undefined : 'mt-16'}>{tab === 'lessons' ? <Lessons /> : tab === 'muscles' ? <MuscleAtlas /> : <Exercises />}</div>
    </div>
  );
}

const CATS = [
  { value: 'all', label: 'Hammasi' },
  { value: 'gym', label: 'Zal' },
  { value: 'home', label: 'Uyda' },
  { value: 'stretch', label: 'Cho‘zilish' },
  { value: 'cardio', label: 'Kardio' },
] as const;
/** ro‘yxat bo‘lib ko‘rsatiladi: 570+ mashq birdaniga chizilmasin */
const PAGE = 40;
type Cat = (typeof CATS)[number]['value'];

function Exercises() {
  const profile = useStore((s) => s.profile);
  // qidiruv va filtrlar URL'da: mashqqa kirib "orqaga" qaytilganda joyida qoladi
  const [params, setParams] = useSearchParams();
  const patch = (next: Record<string, string | null>) =>
    setParams(
      (prev) => {
        const n = new URLSearchParams(prev);
        for (const [k, v] of Object.entries(next)) if (v === null) n.delete(k);
        else n.set(k, v);
        return n;
      },
      { replace: true },
    );
  const cat: Cat = CATS.some((c) => c.value === params.get('cat')) ? (params.get('cat') as Cat) : 'all';
  const setCat = (c: Cat) => patch({ cat: c === 'all' ? null : c });
  const q = params.get('q') ?? '';
  const setQ = (v: string) => patch({ q: v || null });
  const area = params.get('area') ?? 'all';
  // «Mushakka bosing» ko'rinishi va tanlangan mushak ham URL'da (mashqdan qaytganda joyida qoladi)
  const byMuscle = params.get('view') === 'mushak';
  const muscle = (params.get('mm') ?? PICKER_START) as M3;
  const mine = params.has('mine') ? params.get('mine') === '1' : !!profile;
  const setMine = (v: boolean) => patch({ mine: v === !!profile ? null : v ? '1' : '0' });
  const injuries = profile?.injuries ?? [];
  const safeOnly = params.get('safe') === '1';
  const setSafeOnly = (v: boolean) => patch({ safe: v ? '1' : null });
  // katalog mashqlarining qo‘shimcha nomlari asosiy to‘plamda emas: birinchi qidiruvda yuklanadi
  const [aka, setAka] = useState<Record<string, string[]> | null>(null);
  useEffect(() => {
    if (q && !aka && CATALOG_ON) void loadCatalogAka().then(setAka);
  }, [q, aka]);
  const list = useMemo(() => {
    const filterM = AREAS.find((a) => a.k === area)?.muscles ?? [];
    const base =
      cat === 'stretch'
        ? LIB_STRETCHES
        : EXERCISES.filter((e) => (cat === 'cardio' ? e.pattern === 'cardio' : cat === 'home' ? isHomeExercise(e) : cat === 'gym' ? !isHomeExercise(e) : true));
    const nq = normalize(q);
    return base.filter((e) => {
      // telefon klaviaturasidagi har xil apostrof (o', oʻ, o`) ham topilsin; inglizcha va boshqa nomlari bo‘yicha ham
      if (q && !normalize(e.name + ' ' + e.en + ' ' + (e.aka ?? aka?.[e.id] ?? []).join(' ')).includes(nq)) return false;
      if (filterM.length && !e.primary.some((m) => filterM.includes(m))) return false;
      if (mine && profile && cat !== 'stretch' && !hasEquipment(e, profile.equipment)) return false;
      if (safeOnly && personalSafety(e, injuries).avoid.length) return false;
      return true;
    }).sort((a, b) => b.score - a.score);
  }, [q, area, mine, profile, safeOnly, injuries, cat, aka]);
  // nechtasi ko‘rsatilgan — URL’da: mashqdan «orqaga» qaytilganda ro‘yxat va joy saqlanadi
  const shown = Math.max(PAGE, Number(params.get('n')) || PAGE);

  if (byMuscle) return <MusclePicker m={muscle} onPick={(m) => patch({ mm: m === PICKER_START ? null : m })} onList={() => patch({ view: null, mm: null })} />;

  return (
    <div className="stack gap-12">
      <Link to="/routines" className="card tight row gap-12" style={{ color: 'inherit' }}>
        <span className="lib-safety-ico" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
          <Icon name="home" />
        </span>
        <span className="grow" style={{ minWidth: 0 }}>
          <b className="small" style={{ display: 'block' }}>
            Uyda mashq va cho‘zilish
          </b>
          <span className="tiny muted">Tayyor mashg‘ulotlar: dumba, qorin, qomat · taymerli cho‘zilish</span>
        </span>
        <Icon name="right" size={18} style={{ color: 'var(--text-3)' }} />
      </Link>
      <Link to="/safety" className="card tight row gap-12" style={{ color: 'inherit' }}>
        <span className="lib-safety-ico">
          <Icon name="shield" />
        </span>
        <span className="grow" style={{ minWidth: 0 }}>
          <b className="small" style={{ display: 'block' }}>
            Xavfsizlik markazi
          </b>
          <span className="tiny muted">Xavfli mashqlar, og‘riq shkalasi, darhol to‘xtash belgilari</span>
        </span>
        <Icon name="right" size={18} style={{ color: 'var(--text-3)' }} />
      </Link>

      <div className="row gap-8">
        <div className="grow" style={{ position: 'relative' }}>
          <Icon name="search" size={18} style={{ position: 'absolute', left: 14, top: 16, color: 'var(--text-3)' }} />
          <input className="input" style={{ paddingLeft: 40 }} placeholder="Mashq qidirish…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Mashq qidirish" />
        </div>
        <button className="icon-btn" style={{ width: 50, height: 50, border: '1px solid var(--line)' }} onClick={() => patch({ view: 'mushak' })} aria-label="Mushakka bosing — tana xaritasi">
          <Icon name="user" />
        </button>
      </div>

      <div className="hscroll">
        {AREAS.map((a) => (
          <button
            key={a.k}
            className={`chip ${area === a.k ? 'on' : ''}`}
            onClick={() => {
              patch({ area: a.k === 'all' ? null : a.k });
            }}
          >
            {a.label}
          </button>
        ))}
      </div>

      <Segmented label="Mashq turi" value={cat} onChange={setCat} options={[...CATS]} />

      {profile && cat !== 'stretch' && (
        <label className="row between small" style={{ padding: '4px 2px' }}>
          <span className="muted">Faqat zalimdagi jihozlar bilan</span>
          <Toggle on={mine} onChange={setMine} label="Faqat zalimdagi jihozlar" />
        </label>
      )}
      {injuries.length > 0 && (
        <label className="row between small" style={{ padding: '4px 2px' }}>
          <span className="muted">Cheklovlarimga mos kelmaydiganlarini yashirish</span>
          <Toggle on={safeOnly} onChange={setSafeOnly} label="Cheklovlarga mos kelmaydigan mashqlarni yashirish" />
        </label>
      )}

      <div className="tiny faint">
        {list.length} ta {cat === 'stretch' ? 'cho‘zilish' : 'mashq'}
      </div>
      <div className="stack gap-8">
        {list.slice(0, shown).map((e) => (
          <Link key={e.id} to={`/exercise/${e.id}`} className="card tight row gap-12" style={{ color: 'inherit' }}>
            <ExerciseThumb ex={e} size={72} />
            <div className="grow" style={{ minWidth: 0 }}>
              <div className="strong" style={{ lineHeight: 1.25 }}>
                {e.name}
              </div>
              <div className="tiny faint">{e.en}</div>
              <div className="row wrap gap-4 mt-8">
                {shownMuscles(e).slice(0, 2).map((m) => (
                  <span key={m} className="tag">
                    <i className="dot" style={{ background: e.primary.length ? 'var(--muscle-primary)' : 'var(--muscle-secondary)', width: 6, height: 6 }} />
                    {MUSCLES[m].name}
                  </span>
                ))}
                {e.kind === 'stretch' ? (
                  <span className="tag">
                    {e.hold ?? 30} s{e.perSide ? ' · har tomonga' : ''}
                  </span>
                ) : (
                  <span className="tag">{['', 'Oson', 'O‘rta', 'Murakkab'][e.level]}</span>
                )}
                <SafetyTag ex={e} level={personalSafety(e, injuries).level} />
              </div>
            </div>
            <Icon name="right" size={18} style={{ color: 'var(--text-3)' }} />
          </Link>
        ))}
        {list.length > shown && (
          <button className="btn btn-secondary btn-block" onClick={() => patch({ n: String(shown + PAGE) })}>
            Yana ko‘rsatish ({list.length - shown})
          </button>
        )}
        {list.length === 0 && (
          <div className="empty stack gap-12" style={{ alignItems: 'center' }}>
            <span>Bu filtrga mos mashq yo‘q.</span>
            <button className="btn btn-secondary" onClick={() => patch({ q: null, area: null, cat: null, mine: null, safe: null, n: null })}>
              Filtrlarni tozalash
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/** xavf darajasi (o'rta/yuqori) va foydalanuvchi cheklovi bo'yicha belgi */
function SafetyTag({ ex, level }: { ex: Exercise; level: 'avoid' | 'caution' | null }) {
  const risk = riskOf(ex);
  return (
    <>
      {risk && risk >= 2 && <RiskTag risk={risk} />}
      {level === 'avoid' && (
        <span className="tag" style={{ color: 'var(--red)', background: 'var(--red-soft)', borderColor: 'transparent' }}>
          Sizga mos emas
        </span>
      )}
      {level === 'caution' && (
        <span className="tag" style={{ color: 'var(--yellow)', background: 'var(--yellow-soft)', borderColor: 'transparent' }}>
          Ehtiyotkorlik bilan
        </span>
      )}
    </>
  );
}

function Lessons() {
  const done = useStore((s) => s.lessonsDone);
  const cats = Array.from(new Set(LESSONS.map((l) => l.category)));
  return (
    <div className="stack gap-20">
      <div className="card row gap-12">
        <div className="grow">
          <div className="strong">Bilim — natijaning yarmi</div>
          <div className="small muted mt-4">
            {done.length} / {LESSONS.length} dars tugatildi
          </div>
        </div>
        <div style={{ width: 90 }} className="progress">
          <i style={{ width: `${(done.length / LESSONS.length) * 100}%`, background: 'var(--green)' }} />
        </div>
      </div>
      {cats.map((c) => (
        <div key={c} className="stack gap-8">
          <div className="eyebrow">{c}</div>
          {LESSONS.filter((l) => l.category === c).map((l) => {
            const isDone = done.includes(l.id);
            return (
              <Link key={l.id} to={`/lesson/${l.id}`} className="card tight row gap-12" style={{ color: 'inherit' }}>
                <span
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 14,
                    background: 'var(--surface-2)',
                    display: 'grid',
                    placeItems: 'center',
                    flex: 'none',
                    color: 'var(--accent)',
                  }}
                >
                  <Icon name={l.icon} />
                </span>
                <div className="grow" style={{ minWidth: 0 }}>
                  <div className="strong">{l.title}</div>
                  <div className="tiny faint mt-4">
                    {l.slides.length} slayd · {l.minutes} daq · {l.summary}
                  </div>
                </div>
                {isDone ? <Icon name="check" size={20} style={{ color: 'var(--green)' }} /> : <Icon name="play" size={16} style={{ color: 'var(--text-3)' }} />}
              </Link>
            );
          })}
        </div>
      ))}
    </div>
  );
}
