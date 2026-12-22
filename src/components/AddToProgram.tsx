// Mashq sahifasidan: mashqni dasturning tanlangan kuniga yoki joriy mashg'ulotga qo'lda qo'shish.
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { DAYS_SHORT } from '../lib/date';
import { useStore } from '../store/useStore';
import type { Exercise } from '../types';
import { Icon } from './ui/Icon';
import { Sheet } from './ui/Sheet';

export function AddToProgram({ ex }: { ex: Exercise }) {
  const program = useStore((s) => s.program);
  const active = useStore((s) => s.active);
  const addPlanned = useStore((s) => s.addPlanned);
  const addActiveExercise = useStore((s) => s.addActiveExercise);
  const setActiveIndex = useStore((s) => s.setActiveIndex);
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const [added, setAdded] = useState<string | null>(null);
  if (!program) return null;
  const days = [...program.days].sort((a, b) => a.weekday - b.weekday);
  // joriy mashg'ulotda allaqachon bor — ikkinchi marta qo'shilmaydi, o'shanga o'tiladi
  const inActive = active ? active.log.exercises.findIndex((e) => e.exerciseId === ex.id) : -1;
  return (
    <>
      {/* mashq sahifasining yagona lime tugmasi — pastda qotgan */}
      <div className="qk-go" data-keep="">
        <button className="qk-start" onClick={() => setOpen(true)}>
          Dasturga qo‘shish
        </button>
      </div>
      <Sheet
        open={open}
        onClose={() => {
          setOpen(false);
          setAdded(null);
        }}
        label="Dasturga qo‘shish"
      >
        <h3 className="title" style={{ marginBottom: 12 }}>
          «{ex.name}» qaysi kunga?
        </h3>
        <div className="stack gap-8">
          {active && (
            <button
              className="choice"
              onClick={() => {
                if (inActive >= 0) setActiveIndex(inActive);
                else addActiveExercise(ex.id);
                nav('/workout');
              }}
            >
              <span className="pill-num">
                <Icon name="play" size={13} />
              </span>
              <div className="grow">
                <div className="ch-title">Joriy mashg‘ulotga</div>
                <div className="ch-desc">{inActive >= 0 ? 'Mashg‘ulotda bor — o‘shanga o‘tish' : `${active.log.title} — hozir bajarish`}</div>
              </div>
            </button>
          )}
          {days.map((d) => {
            const has = d.exercises.some((pe) => pe.exerciseId === ex.id);
            // kunda ko'pi bilan 12 ta mashq (store shu chegarada qo'shmaydi) — «Qo‘shildi» deb aldamaslik uchun oldindan aytiladi
            const full = !has && d.exercises.length >= 12;
            const off = (has || full) && added !== d.id;
            return (
              <button
                key={d.id}
                className={`choice ${added === d.id ? 'on' : ''}`}
                disabled={off}
                style={off ? { opacity: 0.5 } : undefined}
                onClick={() => {
                  if (has || full) return;
                  addPlanned(d.id, ex.id);
                  setAdded(d.id);
                }}
              >
                <span className="pill-num">{DAYS_SHORT[d.weekday]}</span>
                <div className="grow">
                  <div className="ch-title">{d.title}</div>
                  <div className="ch-desc">
                    {added === d.id ? (
                      <span className="accent-text">
                        <Icon name="check" size={14} className="ico-inline" /> Qo‘shildi
                      </span>
                    ) : has ? (
                      'Bu kunda bor'
                    ) : full ? (
                      'Kun to‘la: 12 ta mashq'
                    ) : (
                      `${d.exercises.length} ta mashq`
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
        {added && (
          <Link to={`/?day=${days.find((d) => d.id === added)?.weekday ?? ''}`} className="btn btn-primary btn-block mt-16">
            Shu kunni ko‘rish <Icon name="right" size={18} />
          </Link>
        )}
      </Sheet>
    </>
  );
}
