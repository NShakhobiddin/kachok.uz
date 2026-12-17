// Mashqlar → plitka: bitta tana qismi (yoki Kardio, Cho'zilish) mashqlari — /area/:id.
// Joy (?at=gym|home), ichidagi mushak guruhi (?g=glutes), filtrlar (?mine=1, ?safe=1) va nechtasi ko'rsatilgani (?n=) URL'da:
// mashqqa kirib «orqaga» qaytilganda tanlov saqlanadi. Mushak qismlari va EMG faolligi — guruh sahifasida (/muscles/:group).
import { useMemo, useState } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { coverSrc, PlacePick, usePlace } from '../components/Areas';
import { useBody2D } from '../components/BodyMap2D';
import { ExerciseThumb } from '../components/ExerciseThumb';
import { ExSafetyTags } from '../components/Safety';
import { OfflineBanner } from '../components/States';
import { BackButton } from '../components/ui/BackButton';
import { Toggle } from '../components/ui/controls';
import { Icon } from '../components/ui/Icon';
import { AREA_TITLE, BODY_CAT, isAreaId, isBodyCat, type AreaId } from '../data/bodyCats';
import { BODY_GROUP, isBodyGroup, type BodyGroupId } from '../data/bodyGroups';
import { isHomeExercise } from '../data/routines';
import { areaCounts, areaExercises, catGroupExercises, inPlace } from '../engine/bodyGroups';
import { hasEquipment } from '../engine/program';
import { personalSafety } from '../engine/safety';
import { useBack } from '../lib/useBack';
import { useStore } from '../store/useStore';
import '../styles/body-groups.css';

const PAGE = 30;
const LEVEL = ['', 'Oson', 'O‘rta', 'Murakkab'];

export default function AreaPage() {
  const { id } = useParams();
  if (!isAreaId(id)) return <Navigate to="/library?tab=muscles" replace />;
  return <Area key={id} id={id} />;
}

function Area({ id }: { id: AreaId }) {
  const back = useBack('/library?tab=muscles');
  const body = useBody2D();
  const profile = useStore((s) => s.profile);
  const injuries = profile?.injuries ?? [];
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
  const [at, setAt] = usePlace();
  const cat = isBodyCat(id) ? BODY_CAT[id] : null;
  const rawG = params.get('g');
  const g: BodyGroupId | null = cat && isBodyGroup(rawG) && cat.groups.includes(rawG) ? rawG : null;
  const stretch = id === 'stretch';
  const mine = !!profile && !stretch && params.get('mine') === '1';
  const safe = injuries.length > 0 && params.get('safe') === '1';
  const [open, setOpen] = useState(mine || safe);

  const all = useMemo(() => areaExercises(id), [id]);
  const groups = useMemo(
    () => cat?.groups.map((gid) => ({ id: gid, title: BODY_GROUP[gid].title, list: catGroupExercises(BODY_GROUP[gid]) })) ?? [],
    [cat],
  );
  const base = g ? groups.find((x) => x.id === g)!.list : all;
  const list = useMemo(
    () => base.filter((e) => inPlace(e, at) && (!mine || hasEquipment(e, profile!.equipment)) && (!safe || !personalSafety(e, injuries).avoid.length)),
    [base, at, mine, safe, profile, injuries],
  );
  const shown = Math.max(PAGE, Number(params.get('n')) || PAGE);
  // zal va uy farq qilmasa (cho'zilish — hammasi uyda ham bo'ladi) tanlov ko'rsatilmaydi
  const placeMatters = areaCounts('gym')[id] !== areaCounts('home')[id];
  // mushak qismlari va faolligi: tanlangan guruh yoki bitta guruhli qism (Ko'krak, Yelka, Qorin)
  const more = g ?? (cat?.groups.length === 1 ? cat.groups[0] : null);
  const unit = stretch ? 'cho‘zilish' : 'mashq';
  const canFilter = (!!profile && !stretch) || injuries.length > 0;
  const filtered = mine || safe;

  return (
    <div className="page">
      <header className="mg-head">
        <BackButton onClick={back} />
        <div className="mg-title">
          <h1 className="display">{AREA_TITLE[id]}</h1>
          <span className="small muted num">
            {list.length} ta {unit}
            {placeMatters ? (at === 'home' ? ' · uyda' : ' · zalda') : ''}
          </span>
        </div>
        {canFilter && (
          <button className={`icon-btn filled${filtered ? ' area-flt-on' : ''}`} aria-label="Filtrlar" aria-expanded={open} onClick={() => setOpen(!open)}>
            <Icon name="sliders" />
          </button>
        )}
      </header>
      <OfflineBanner className="lib-off" text="Mashq videolari va rasmlari uchun internet kerak." />

      <div className="area-banner" aria-hidden="true">
        <img src={coverSrc(id, body)} alt="" decoding="async" />
      </div>

      <div className="stack gap-12">
        {placeMatters && (
          <PlacePick
            value={at}
            onChange={setAt}
            counts={{ gym: (g ? base : all).length, home: (g ? base : all).filter(isHomeExercise).length }}
          />
        )}

        {groups.length > 1 && (
          <div className="hscroll" role="group" aria-label={`${AREA_TITLE[id]}: qaysi mushak`}>
            <button className={`chip ${!g ? 'on' : ''}`} aria-pressed={!g} onClick={() => patch({ g: null, n: null })}>
              Hammasi <span className="num faint">{all.filter((e) => inPlace(e, at)).length}</span>
            </button>
            {groups.map((x) => (
              <button key={x.id} className={`chip ${g === x.id ? 'on' : ''}`} aria-pressed={g === x.id} onClick={() => patch({ g: x.id, n: null })}>
                {x.title} <span className="num faint">{x.list.filter((e) => inPlace(e, at)).length}</span>
              </button>
            ))}
          </div>
        )}

        {open && canFilter && (
          <div className="area-flt">
            {profile && !stretch && (
              <label className="row between small gap-12">
                <span className="muted">Faqat mening jihozlarim bilan</span>
                <Toggle on={mine} onChange={(v) => patch({ mine: v ? '1' : null, n: null })} label="Faqat mening jihozlarim bilan" />
              </label>
            )}
            {injuries.length > 0 && (
              <label className="row between small gap-12">
                <span className="muted">Cheklovlarimga mos kelmaydiganlarini yashirish</span>
                <Toggle on={safe} onChange={(v) => patch({ safe: v ? '1' : null, n: null })} label="Cheklovlarga mos kelmaydigan mashqlarni yashirish" />
              </label>
            )}
          </div>
        )}

        {more && (
          <Link to={`/muscles/${more}`} className="area-more">
            <Icon name="pulse" size={20} />
            <span className="grow">{BODY_GROUP[more].title}: qismlari va faolligi</span>
            <Icon name="right" size={16} />
          </Link>
        )}

        <div className="stack gap-8">
          {list.slice(0, shown).map((ex) => (
            <Link key={ex.id} to={`/exercise/${ex.id}`} className="ex-row">
              <ExerciseThumb ex={ex} size={56} />
              <span className="grow" style={{ minWidth: 0 }}>
                <span className="ex-name">{ex.name}</span>
                <span className="tiny muted" style={{ display: 'block', marginTop: 2 }}>
                  {ex.kind === 'stretch' ? `${ex.hold ?? 30} s${ex.perSide ? ' · har tomonga' : ''}` : `${isHomeExercise(ex) ? 'Uyda ham' : 'Zal'} · ${LEVEL[ex.level]}`}
                </span>
                <span className="row wrap gap-4 mg-tags">
                  <ExSafetyTags ex={ex} level={personalSafety(ex, injuries).level} />
                </span>
              </span>
              <Icon name="right" size={18} style={{ color: 'var(--text-3)', flex: 'none' }} />
            </Link>
          ))}
          {list.length > shown && (
            <button className="btn btn-secondary btn-block" onClick={() => patch({ n: String(shown + PAGE) })}>
              Yana ko‘rsatish ({list.length - shown})
            </button>
          )}
          {list.length === 0 && (
            <div className="empty stack gap-12" style={{ alignItems: 'center' }}>
              <span>{at === 'home' && !filtered ? `Uyda bajariladigan ${unit} topilmadi.` : 'Bu tanlovga mos mashq yo‘q.'}</span>
              <button className="btn btn-secondary" onClick={() => patch({ g: null, mine: null, safe: null, n: null, at: at === 'home' && !filtered ? 'gym' : at })}>
                {at === 'home' && !filtered ? 'Zaldagilarini ko‘rsatish' : 'Filtrlarni tozalash'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
