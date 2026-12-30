import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AreaTile, usePlace } from '../components/Areas';
import { BodyGroupMap } from '../components/BodyGroupMap';
import { useBody2D } from '../components/BodyMap2D';
import { ExerciseThumb } from '../components/ExerciseThumb';
import { MuscleAtlas } from '../components/MuscleAtlas';
import { SetsAll, SetsHub, SetsPage } from '../components/SetsHub';
import { ExSafetyTags } from '../components/Safety';
import { OfflineBanner } from '../components/States';
import { Icon } from '../components/ui/Icon';
import { Toggle } from '../components/ui/controls';
import { AREA_TYPES, BODY_CATS, catMuscles } from '../data/bodyCats';
import { groupOfMuscle } from '../data/bodyGroups';
import { MUSCLES, shownMuscles } from '../data/catalog';
import { EXERCISES, LIB_STRETCHES } from '../data/exercises';
import { searchExercises } from '../lib/exSearch';
import { CATALOG_ON, loadCatalogAka } from '../data/katalog';
import { isM3 } from '../data/muscles3d';
import { isHomeExercise } from '../data/routines';
import { areaCounts } from '../engine/bodyGroups';
import { hasEquipment } from '../engine/program';
import { personalSafety } from '../engine/safety';
import { useStore } from '../store/useStore';
import type { MuscleId } from '../types';
import { BackButton } from '../components/ui/BackButton';

/** ro'yxat filtri — birinchi oynadagi 6 ta tana qismi bilan bir xil nom va tarkib */
const AREAS: { k: string; label: string; muscles: MuscleId[] }[] = [{ k: 'all', label: 'Hammasi', muscles: [] }, ...BODY_CATS.map((c) => ({ k: c.id, label: c.title, muscles: catMuscles(c) }))];

/** Mashqlar ro'yxati filtrlari — URL'da shulardan biri bo'lsa, bo'lim ko'rsatilmagan eski havola ham ro'yxatni ochadi */
const EX_PARAMS = ['q', 'cat', 'area', 'mine', 'safe', 'n'];
/** bosh oyna (sets) va ichki oynalar — orqaga tugmasi bilan */
type View = 'sets' | 'all' | 'exercises' | 'atlas' | 'map';
const INNER_TITLE = { exercises: 'Barcha mashqlar', atlas: 'Mushaklar atlasi', map: 'Tana xaritasi' } as const;
const VIEWS: View[] = ['sets', 'all', 'exercises', 'atlas', 'map'];

export default function Library() {
  const [params, setParams] = useSearchParams();
  const nav = useNavigate();
  const loc = useLocation();
  const raw = params.get('tab');
  // eski «Mushakka bosing» havolasi (?view=mushak&mm=pecMid) — endi shu mushak guruhining sahifasi
  if (params.get('view') === 'mushak') {
    const mm = params.get('mm');
    const g = (mm && isM3(mm) && groupOfMuscle(mm)) || undefined;
    return <Navigate to={g ? `/muscles/${g.id}?p=${mm}` : '/library?tab=map'} replace />;
  }
  // eski bo'limlar: «Mushaklar» — endi tana xaritasi, «Darslar» — Natija ichidagi alohida sahifa
  if (raw === 'muscles') return <Navigate to="/library?tab=map" replace />;
  if (raw === 'lessons') return <Navigate to="/lessons" replace />;
  // birinchi oyna — SetsHub; filtrli eski havola — mashqlar ro'yxati
  const view: View = VIEWS.includes(raw as View) ? (raw as View) : EX_PARAMS.some((k) => params.has(k)) && !params.has('set') ? 'exercises' : 'sets';

  // ?set= — to'plamlar guruhi (Kuch, Kardio, Cho'zilish, Sog'liq, Ayollar uchun) yoki «Meniki»: ichki oyna, orqaga tugmasi bilan
  if (view === 'sets' && params.get('set')) return <SetsPage />;
  if (view === 'all') return <SetsAll />;

  if (view === 'exercises' || view === 'atlas' || view === 'map') {
    // ilova ichidan ochilgan — oldingi oynaga; havola bilan to'g'ridan-to'g'ri ochilgan — shu oyna turgan joyga
    const back = () => (loc.key === 'default' ? setParams(view === 'map' ? {} : { tab: 'all' }, { replace: true }) : nav(-1));
    return (
      <div className="page">
        <header className="mg-head">
          <BackButton onClick={back} />
          <div className="mg-title">
            <h1 className="display">{INNER_TITLE[view]}</h1>
          </div>
        </header>
        {view === 'exercises' && <OfflineBanner className="lib-off" text="Mashq videolari va rasmlari uchun internet kerak." />}
        {view === 'exercises' ? <Exercises /> : view === 'map' ? <MuscleMap /> : <MuscleAtlas />}
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-head" style={{ alignItems: 'center' }}>
        <h1 className="display display-root">Mashqlar</h1>
        <button className="icon-btn filled" onClick={() => nav({ search: '?tab=exercises' }, { state: { focus: true } })} aria-label="Mashq qidirish">
          <Icon name="search" />
        </button>
      </div>
      <OfflineBanner className="lib-off" text="Mashq videolari va rasmlari uchun internet kerak." />
      <SetsHub />
    </div>
  );
}

/** Tana xaritasi: mushak guruhini bosing — shu guruh mashqlari; pastda — 6 ta tana qismi va 2 ta tur (Kardio, Cho'zilish) rasmli plitkalarda */
function MuscleMap() {
  const body = useBody2D();
  const [at] = usePlace();
  const n = areaCounts(at);
  const tiles = [...BODY_CATS, ...AREA_TYPES].filter((c) => n[c.id] > 0);
  return (
    <div className="stack gap-20">
      <div className="stack gap-16">
        <p className="small muted">Mushakni bosing — mashqlar chiqadi. Raqam — nechta mashq.</p>
        <BodyGroupMap />
      </div>
      <section>
        <div className="section-head">
          <h2>Tana qismi va turi</h2>
        </div>
        <div className="area-grid">
          {tiles.map((c) => (
            <AreaTile key={c.id} id={c.id} n={n[c.id]} at={at} body={body} />
          ))}
        </div>
      </section>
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
        // bo'lim URL'da qolsin: filtr tozalanganda «To‘plamlar»ga sakrab ketmasin
        n.set('tab', 'exercises');
        return n;
      },
      { replace: true },
    );
  const cat: Cat = CATS.some((c) => c.value === params.get('cat')) ? (params.get('cat') as Cat) : 'all';
  const setCat = (c: Cat) => patch({ cat: c === 'all' ? null : c });
  const q = params.get('q') ?? '';
  const setQ = (v: string) => patch({ q: v || null });
  const area = params.get('area') ?? 'all';
  // tepadagi qidiruv tugmasidan ochilganda — darhol yozish mumkin
  const focus = !!(useLocation().state as { focus?: boolean } | null)?.focus;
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
    const fit = base.filter((e) => {
      if (filterM.length && !e.primary.some((m) => filterM.includes(m))) return false;
      if (mine && profile && cat !== 'stretch' && !hasEquipment(e, profile.equipment)) return false;
      if (safeOnly && personalSafety(e, injuries).avoid.length) return false;
      return true;
    }).sort((a, b) => b.score - a.score);
    // nomi, mushagi, ruscha va so‘zlashuv nomlari bo‘yicha; eng aniq mos kelgani birinchi
    return searchExercises(fit, q, aka);
  }, [q, area, mine, profile, safeOnly, injuries, cat, aka]);
  // nechtasi ko‘rsatilgan — URL’da: mashqdan «orqaga» qaytilganda ro‘yxat va joy saqlanadi
  const shown = Math.max(PAGE, Number(params.get('n')) || PAGE);

  return (
    <div className="stack gap-12">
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

      <div style={{ position: 'relative' }}>
        <Icon name="search" size={18} style={{ position: 'absolute', left: 14, top: 16, color: 'var(--text-3)' }} />
        <input className="input" style={{ paddingLeft: 40 }} placeholder="Mashq qidirish…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Mashq qidirish" autoFocus={focus} enterKeyHint="search" />
      </div>

      <div className="hscroll">
        {AREAS.map((a) => (
          <button
            key={a.k}
            className={`chip ${area === a.k ? 'on' : ''}`}
            aria-pressed={area === a.k}
            onClick={() => {
              patch({ area: a.k === 'all' ? null : a.k });
            }}
          >
            {a.label}
          </button>
        ))}
      </div>

      <div className="hscroll" role="group" aria-label="Mashq turi">
        {CATS.map((c) => (
          <button key={c.value} className={`chip ${cat === c.value ? 'on' : ''}`} aria-pressed={cat === c.value} onClick={() => setCat(c.value)}>
            {c.label}
          </button>
        ))}
      </div>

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
                <ExSafetyTags ex={e} level={personalSafety(e, injuries).level} />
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
