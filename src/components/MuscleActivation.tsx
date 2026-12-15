// Mashq sahifasidagi "Mushaklar" bo'limi: tana xaritasi, EMG foizlari, rol, manbalar.
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { EMG_SOURCES } from '../data/activation';
import { M3_INFO, type M3 } from '../data/muscles3d';
import { activationFor, heatColor, ROLE_TEXT } from '../engine/activation';
import type { Exercise } from '../types';
import { exById } from '../data/exercises';
import { litFromActivation } from './BodyMap2D';
import { BodyStage, viewOf, type BodyView } from './BodyStage';
import { Icon } from './ui/Icon';
import { Note } from './ui/Fold';

export function MuscleActivation({ ex }: { ex: Exercise }) {
  const act = useMemo(() => activationFor(ex), [ex]);
  const top = act.list[0]?.key;
  const [selected, setSelected] = useState<M3 | null>(null);
  const [view, setView] = useState<BodyView>(top ? viewOf(top) : 'front');
  const [showSrc, setShowSrc] = useState(false);
  const sel = selected ? act.list.find((a) => a.key === selected) : null;
  const srcKeys = useMemo(() => Array.from(new Set(act.list.flatMap((a) => a.src ?? []))).filter((k) => EMG_SOURCES[k]), [act]);
  const similar = act.basis.startsWith('similar:') ? act.basis.slice(8) : null;
  const similarName = similar ? (exById(similar)?.name ?? similar) : null;
  // shkala: 100% yoki eng katta qiymat/oraliq chegarasi — chiziqlar katakdan chiqmasin
  const scaleMax = Math.max(100, ...act.list.map((a) => Math.max(a.mvic, a.range?.[1] ?? 0)));
  const measured = act.list.filter((a) => !a.est).length;

  const map = useMemo(() => litFromActivation(Object.fromEntries(act.list.map((a) => [a.key, a]))), [act]);

  const pick = (k: M3 | null) => {
    setSelected(k);
    if (k) setView(viewOf(k));
  };

  return (
    <div className="stack gap-12">
      <div className="card glow atlas-hero">
        <BodyStage
          lit={selected ? [selected] : map.lit}
          dim={selected ? [...map.lit, ...map.dim].filter((k) => k !== selected) : map.dim}
          view={view}
          onView={setView}
          onSelect={(k) => pick(selected === k ? null : k)}
          label={`${ex.name}: ishlaydigan mushaklar — ${act.list.slice(0, 3).map((a) => M3_INFO[a.key].name).join(', ')}`}
          hint="Yorqin — asosiy, xira — yordamchi mushaklar"
          height={320}
        />
      </div>
      {/* tanlangan mushak: xarita ostida — telefonda xaritani yopib qo'ymasin */}
      {sel && (
        <div className="m3d-card" role="status">
          <div className="row between gap-8">
            <b className="small">{M3_INFO[sel.key].name}</b>
            <button className="icon-btn" style={{ width: 32, height: 32 }} onClick={() => setSelected(null)} aria-label="Yopish">
              <Icon name="x" size={16} />
            </button>
          </div>
          <div className="row gap-8 tiny muted" style={{ marginTop: -4 }}>
            <i>{M3_INFO[sel.key].latin}</i>
          </div>
          <div className="row gap-12 mt-4" style={{ alignItems: 'baseline' }}>
            <span className="num" style={{ fontSize: 'var(--fs-2xl)', fontWeight: 800, color: heatColor(sel.mvic) }}>
              {sel.est ? '≈' : ''}
              {Math.round(sel.mvic)}%
            </span>
            <span className="small">
              {ROLE_TEXT[sel.role]}
              {sel.range && (
                <span className="muted">
                  {' '}
                  · tadqiqotlarda {sel.range[0]}–{sel.range[1]}%
                </span>
              )}
            </span>
          </div>
          <Link to={`/muscle/${sel.key}`} className="small strong row gap-6 mt-4" style={{ minHeight: 32 }}>
            Mushak haqida qo‘llanma <Icon name="right" size={14} />
          </Link>
        </div>
      )}
      {selected && !sel && (
        <div className="m3d-card small" role="status">
          <b>{M3_INFO[selected].name}</b> — bu mashqda sezilarli ishlamaydi (&lt;10% MVIC).
        </div>
      )}

      <div className="card stack gap-12">
        <div className="row between">
          <span className="strong">Mushaklar faolligi</span>
          <span className="tiny muted">EMG, % MVIC{act.metric === 'peak' ? ' (cho‘qqi)' : ''}</span>
        </div>
        <div className="stack" style={{ gap: 2 }}>
          {act.list.map((a) => (
            <button key={a.key} className={`act-row ${selected === a.key ? 'on' : ''}`} onClick={() => pick(selected === a.key ? null : a.key)} aria-pressed={selected === a.key}>
              <span className="act-name">
                <span className="small strong">{M3_INFO[a.key].name}</span>
                <span className="tiny muted">{ROLE_TEXT[a.role]}</span>
              </span>
              <span className="act-bar" aria-hidden="true">
                <i style={{ width: `${(Math.min(a.mvic, scaleMax) / scaleMax) * 100}%`, background: heatColor(a.mvic) }} />
                {a.range && <b style={{ left: `${(a.range[0] / scaleMax) * 100}%`, width: `${((a.range[1] - a.range[0]) / scaleMax) * 100}%` }} />}
              </span>
              <span className="num strong act-val" title={a.est ? 'Baho (to‘g‘ridan-to‘g‘ri o‘lchanmagan)' : 'Tadqiqotda o‘lchangan'}>
                {a.est ? '≈' : ''}
                {Math.round(a.mvic)}%
              </span>
            </button>
          ))}
        </div>
        <div className="act-legend tiny muted" aria-hidden="true">
          <span>0</span>
          <i />
          <span>100%+</span>
        </div>
        {act.rom && <Note label="Harakat davomida qayerda og‘irroq">{act.rom}</Note>}
        {act.fallback ? (
          <p className="small muted">Bu mashq bo‘yicha EMG ma’lumoti hali kiritilmagan — foizlar mashq tavsifidagi asosiy va yordamchi mushaklardan taxmin qilindi.</p>
        ) : similarName ? (
          <p className="small muted">Bu mashqning o‘zi bo‘yicha EMG tadqiqot topilmadi — «{similarName}» natijalari asosida taxmin.</p>
        ) : null}
        <Note label="Foizlar nimani bildiradi">
          <p>
            % MVIC — mushakning shu mashqdagi elektr faolligi uning maksimal ixtiyoriy izometrik qisqarishiga nisbatan (sirt EMG). Og‘ir dinamik harakatlarda 100% dan oshishi mumkin. Bu mushak
            qanchalik "yollanganini" ko‘rsatadi; mushak o‘sishi esa umumiy hajm, cho‘zilish va charchoqqa ham bog‘liq.{act.load ? ` Yuklama: ${act.load}.` : ''}
          </p>
          {!act.fallback && (
            <p className="mt-6">
              {measured ? `${measured} ta qiymat tadqiqotda to‘g‘ridan-to‘g‘ri o‘lchangan, ` : ''}≈ belgili qiymatlar — tadqiqotlardagi oraliq, nisbiy farq yoki o‘xshash mashq asosidagi baho.
            </p>
          )}
          {act.notes && <p className="mt-6">{act.notes}</p>}
        </Note>
        {srcKeys.length > 0 && (
          <div>
            <button className="row gap-6 small strong" style={{ color: 'var(--accent)', minHeight: 36 }} onClick={() => setShowSrc((s) => !s)} aria-expanded={showSrc}>
              Manbalar ({srcKeys.length}) <Icon name={showSrc ? 'up' : 'down'} size={14} />
            </button>
            {showSrc && (
              <ul className="src-list">
                {srcKeys.map((k) => {
                  const s = EMG_SOURCES[k];
                  return (
                    <li key={k} className="tiny muted">
                      {s.cite}
                      {s.doi ? (
                        <>
                          {' '}
                          <a href={`https://doi.org/${s.doi}`} target="_blank" rel="noreferrer">
                            doi:{s.doi}
                          </a>
                        </>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
