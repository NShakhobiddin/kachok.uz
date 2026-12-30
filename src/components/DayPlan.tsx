// Kun rejasi: Bugun (Home) va Reja (Bugun · Hafta) sahifalari uchun umumiy qismlar —
// mashqlar ro'yxati (bosilsa — set soni, almashtirish, olib tashlash), mashq qo'shish,
// tayyorlik savoli bilan boshlash va mashg'ulotni boshqa kunga ko'chirish.
import { lazy, Suspense, useEffect, useMemo, useState, type ComponentProps } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MUSCLES, shownMuscles } from '../data/catalog';
import { EXERCISE_MAP, EXERCISES } from '../data/exercises';
import type { MesoState } from '../engine/meso';
import { alternatives, hasEquipment, rotationSource } from '../engine/program';
import { fmtDose, fmtKg, inMinutes, type Suggestion } from '../engine/progression';
import { freeDays } from '../engine/today';
import { DAYS, DAYS_SHORT } from '../lib/date';
import { quoted } from '../lib/plainTitle';
import { useDateKey } from '../lib/useToday';
import { useStore } from '../store/useStore';
import type { Exercise, MuscleId, PlannedExercise, Program, WorkoutDay } from '../types';
import { BodyMap2D } from './BodyMap2D';
import { ExerciseThumb } from './ExerciseThumb';
import { Icon } from './ui/Icon';
import { afterSheetClosed, Sheet, useBackClose } from './ui/Sheet';
import { Segmented } from './ui/controls';
import { Wheel } from './ui/Wheel';
import { fx } from '../lib/fx';
import { leaveWith } from '../lib/pageMotion';
import { BackButton } from './ui/BackButton';

// mashq tanlash oynasi (qidiruv, filtrlar) faqat «Mashq qo'shish» yoki «Almashtirish» bosilganda yuklanadi
const PickerLazy = lazy(() => import('./DayEditor').then((m) => ({ default: m.ExercisePicker })));
function ExercisePicker(props: ComponentProps<typeof PickerLazy>) {
  return (
    <Suspense fallback={<p className="small muted">Yuklanmoqda…</p>}>
      <PickerLazy {...props} />
    </Suspense>
  );
}

export type DayPlanItems = { pe: PlannedExercise; sug: Suggestion }[];

export const READY: { v: number; label: string; hint: string; bars: number }[] = [
  { v: 1.8, label: 'Charchagan', hint: 'setlar va vazn biroz kamayadi', bars: 1 },
  { v: 3.2, label: 'Odatdagidek', hint: 'reja bo‘yicha', bars: 2 },
  { v: 4.6, label: 'Zo‘r', hint: 'to‘liq kuch bilan', bars: 3 },
];

/** "3 × 5 · 25 kg" — bugungi tavsiya bo'yicha (tayyorlik va yengil hafta hisobga olingan) */
export function rx(pe: PlannedExercise, sug: Suggestion | undefined, ex?: Pick<Exercise, 'timed' | 'pattern' | 'repRange'>): string {
  const sets = sug?.sets ?? pe.sets;
  const kg = sug?.kg ? ` · ${fmtKg(sug.kg)} kg` : '';
  // yugurish, velosiped: «1 × 600–1800 s» emas — «10–30 daqiqa»
  if (inMinutes(ex)) return `${sets > 1 ? `${sets} × ` : ''}${fmtDose(ex, pe.repMin, pe.repMax)}${kg}`;
  // kuch blokida takror haftaga qarab o'zgaradi (6→5→4→3) — dasturdagi 1-hafta oralig'i emas, tavsiyaniki
  const reps = pe.scheme === 'block' && sug ? `${sug.reps}` : pe.repMin === pe.repMax ? `${pe.repMin}` : `${pe.repMin}–${pe.repMax}`;
  return `${sets} × ${reps}${ex?.timed ? ' s' : ''}${kg}`;
}

/** Chiziqli A/B navbatida ko'rsatilgan mashqlar boshqa kundan — tahrir o'sha kunga yoziladi */
export function srcIdFor(program: Program | null, meso: MesoState | null, rotKeys: Map<string, number>, day: WorkoutDay): string {
  return program && meso ? rotationSource(program, day.id, rotKeys.get(day.id) ?? meso.absWeek) : day.id;
}

/** Tayyorlik: bugun so'ralmagan bo'lsa — boshlashdan oldin bitta savol */
export function ReadySheet({ open, onClose, onPick }: { open: boolean; onClose: () => void; onPick: (v: number) => void }) {
  return (
    <Sheet open={open} onClose={onClose} label="Tayyorlik">
      <h3 className="title">Bugun o‘zingizni qanday his qilyapsiz?</h3>
      <p className="small muted mt-4">Javobingizga qarab setlar soni va vazn moslanadi.</p>
      <div className="stack gap-8 mt-16">
        {READY.map((o) => (
          <button key={o.v} className="choice" onClick={() => onPick(o.v)}>
            <span className="pill-num">
              <Battery bars={o.bars} size={20} />
            </span>
            <div className="grow">
              <div className="ch-title">{o.label}</div>
              <div className="ch-desc">{o.hint}</div>
            </div>
          </button>
        ))}
      </div>
    </Sheet>
  );
}

const FACES: { v: number; bars: number; label: string }[] = [
  { v: 1.8, bars: 1, label: 'Charchagan' },
  { v: 3.2, bars: 2, label: 'Odatdagidek' },
  { v: 4.6, bars: 3, label: 'Zo‘r' },
];

/** saqlangan javobga eng yaqin holat (nomi va batareyasi) */
export const moodOf = (v: number) => FACES.reduce((a, o) => (Math.abs(o.v - v) < Math.abs(a.v - v) ? o : a));

/** batareya: 1–3 ta to'la bo'lak — kuch darajasi (Icon bilan bir xil 24×24 to'r, 1,5 px chiziq) */
export function Battery({ bars, size = 30 }: { bars: number; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: 'none' }}>
      <rect x="2.5" y="7" width="16.5" height="10" rx="2.5" />
      <path d="M21.5 10.5v3" />
      {[0, 1, 2].slice(0, bars).map((i) => (
        <rect key={i} x={5 + i * 4.3} y="9.5" width="3" height="5" rx=".8" fill="currentColor" stroke="none" />
      ))}
    </svg>
  );
}

/** kayfiyat ekranidagi kun: sarlavha, «N mashq · ~M daqiqa» va bugun ishlaydigan asosiy mushaklar (neon yonadi) */
export type ReadyDay = { title: string; meta: string; primary: MuscleId[] };

/** Kayfiyat — butun ekran: tepada bugungi kun va tana xaritasi (ishlaydigan mushaklar neon yonadi), pastda bitta savol va 3 ta batareya */
export function ReadyStep({ open, img, day, starting, current, onClose, onPick }: { open: boolean; img?: string | null; day?: ReadyDay | null; starting?: boolean; current?: number; onClose: () => void; onPick: (v: number) => void }) {
  // pastki oynalar bilan bir xil: Escape, Telegram/telefon «Orqaga»si avval shu ekranni yopadi (ilovadan chiqib ketmasin)
  useBackClose(open, onClose);
  if (!open) return null;
  const chosen = current === undefined ? null : moodOf(current);
  return (
    <div className={`hx-ready${day ? ' has-day' : ''}`} role="dialog" aria-modal="true" aria-label="Bugun o‘zingizni qanday his qilyapsiz?">
      {day ? (
        <>
          <div className="hx-ready-day">
            <span className="hx-ready-eyebrow">Bugun ishlaydi</span>
            <span className="hx-ready-title">{day.title}</span>
            <span className="hx-ready-meta">{day.meta}</span>
          </div>
          <div className="hx-ready-map">
            <BodyMap2D primary={day.primary} neon className="hx-ready-bm" height={360} />
          </div>
        </>
      ) : (
        img && <img key={img} className="hx-ready-bg" src={img} alt="" crossOrigin="anonymous" decoding="async" onError={(e) => (e.currentTarget.style.display = 'none')} />
      )}
      <BackButton close onClick={onClose} className="hx-x" />
      <div className="hx-ready-in">
        <h2>Bugun o‘zingizni qanday his qilyapsiz?</h2>
        <p>Javobga qarab vazn va setlar moslanadi</p>
        <div className="hx-faces" role="radiogroup" aria-label="Kayfiyat">
          {FACES.map((o) => (
            <button key={o.v} role="radio" aria-checked={chosen?.v === o.v} className={chosen?.v === o.v ? 'on' : ''} onClick={() => onPick(o.v)} autoFocus={o.v === 3.2}>
              <span aria-hidden="true">
                <Battery bars={o.bars} size={30} />
              </span>
              {o.label}
            </button>
          ))}
        </div>
        <p className="hx-ready-hint">{starting ? 'Bosing — mashg‘ulot boshlanadi' : 'Bosing — reja shunga moslanadi'}</p>
      </div>
    </div>
  );
}

/**
 * Kunni boshlash: tayyorlik bugun so'ralmagan bo'lsa — avval bitta savol (set/vazn shunga moslanadi),
 * javobdan keyin reja qayta hisoblangach boshlanadi. sheet — sahifada chiziladigan savol oynasi.
 */
export function useStartDay(day: WorkoutDay | null, plan: DayPlanItems, o: { full?: boolean; img?: string | null; ready?: ReadyDay | null } = {}) {
  const nav = useNavigate();
  const startWorkout = useStore((s) => s.startWorkout);
  const setReadiness = useStore((s) => s.setReadiness);
  const dateKey = useDateKey();
  const asked = useStore((s) => s.readiness[dateKey]) !== undefined;
  const [ask, setAsk] = useState(false);
  const [pending, setPending] = useState(false);
  const begin = () => {
    if (!day) return;
    // faqat bugungi set soni saqlanadi; RIR va vazn mashg'ulotda shu kontekst bilan qayta hisoblanadi
    fx('start');
    leaveWith(
      () =>
        startWorkout(
          day,
          plan.map(({ pe, sug }) => ({ ...pe, sets: sug.sets })),
          useStore.getState().readiness[dateKey],
        ),
      () => nav('/workout'),
    );
  };
  // tayyorlik tanlangach reja (set soni) yangilanadi — keyingi chizishda boshlanadi
  useEffect(() => {
    if (!pending) return;
    setPending(false);
    begin();
  }, [pending, plan]); // eslint-disable-line react-hooks/exhaustive-deps
  const start = () => (asked ? begin() : setAsk(true));
  // butun ekran savol: «Orqaga» uni yopadi; javobdan keyin darhol boshlanadi (yangi sahifa savolning tarixdagi belgisi o'rnini oladi)
  if (o.full)
    return {
      start,
      sheet: (
        <ReadyStep
          open={ask}
          img={o.img}
          day={o.ready}
          starting
          onClose={() => setAsk(false)}
          onPick={(v) => {
            setReadiness(v);
            setAsk(false);
            setPending(true);
          }}
        />
      ),
    };
  const sheet = (
    <ReadySheet
      open={ask}
      onClose={() => setAsk(false)}
      onPick={(v) => {
        setReadiness(v);
        setAsk(false);
        // oyna tarixdan chiqib bo‘lgach boshlanadi — aks holda mashg‘ulot sahifasidan orqaga qaytib qolardi
        afterSheetClosed(() => setPending(true));
      }}
    />
  );
  return { start, sheet };
}

/** Kunning to'liq mashqlar ro'yxati: rasm, nom, «3 × 5 · 55 kg»; bosilsa — o'zgartirish oynasi */
export function DayList({ day, plan, srcId, editable = true }: { day: WorkoutDay; plan: DayPlanItems; srcId: string | null; editable?: boolean }) {
  const profile = useStore((s) => s.profile)!;
  const nav = useNavigate();
  const [editIdx, setEditIdx] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  const sugOf = useMemo(() => new Map(plan.map((x) => [x.pe, x.sug])), [plan]);
  const canEdit = editable && !!srcId;
  return (
    <>
      <ol className="pl-list">
        {day.exercises.map((pe, i) => {
          const ex = EXERCISE_MAP[pe.exerciseId];
          if (!ex) return null;
          const noEq = !hasEquipment(ex, profile.equipment);
          return (
            <li key={pe.exerciseId + i}>
              <button className="pl-row" onClick={() => (canEdit ? setEditIdx(i) : nav(`/exercise/${ex.id}`))} aria-label={`${ex.name}: ${rx(pe, sugOf.get(pe), ex)}${canEdit ? '. O‘zgartirish' : ''}`}>
                <ExerciseThumb ex={ex} size={46} />
                <span className="pl-row-t">
                  <b>{ex.name}</b>
                  <span className="num">{rx(pe, sugOf.get(pe), ex)}</span>
                  {noEq && <span className="pl-warn">Jihozingizda yo‘q — almashtiring</span>}
                </span>
                <Icon name="right" size={16} />
              </button>
            </li>
          );
        })}
      </ol>
      {canEdit && day.exercises.length < 12 && (
        <button className="btn btn-ghost btn-block mt-8" onClick={() => setAdding(true)}>
          <Icon name="plus" size={18} /> Mashq qo‘shish
        </button>
      )}

      <Sheet open={editIdx !== null} onClose={() => setEditIdx(null)} label="Mashqni o‘zgartirish">
        {editIdx !== null && srcId && day.exercises[editIdx] && <ExerciseMenu day={day} srcId={srcId} index={editIdx} onClose={() => setEditIdx(null)} />}
      </Sheet>
      <Sheet open={adding} onClose={() => setAdding(false)} label="Mashq qo‘shish">
        {adding && srcId && (
          <ExercisePicker
            title="Mashqlarni tanlang"
            equipment={profile.equipment}
            list={[...EXERCISES]
              .filter((e) => !day.exercises.some((x) => x.exerciseId === e.id))
              .sort((a, b) => Number(hasEquipment(b, profile.equipment)) - Number(hasEquipment(a, profile.equipment)) || b.score - a.score)}
            search
            onPickMany={(ids) => {
              const add = useStore.getState().addPlanned;
              ids.forEach((id) => add(srcId, id));
              setAdding(false);
            }}
          />
        )}
      </Sheet>
    </>
  );
}

/** Mashq menyusi: set soni, takror va dam (yig'iq), boshqasiga almashtirish, olib tashlash */
export function ExerciseMenu({ day, srcId, index, onClose }: { day: WorkoutDay; srcId: string; index: number; onClose: () => void }) {
  const profile = useStore((s) => s.profile)!;
  const updatePlanned = useStore((s) => s.updatePlanned);
  const swapExercise = useStore((s) => s.swapExercise);
  const removePlanned = useStore((s) => s.removePlanned);
  const [swap, setSwap] = useState(false);
  const pe = day.exercises[index];
  const ex = EXERCISE_MAP[pe.exerciseId];
  if (!ex) return null;
  if (swap)
    return (
      <ExercisePicker
        title={`${quoted(ex.name)} o‘rniga`}
        equipment={profile.equipment}
        list={alternatives(ex.id, profile).filter((a) => !day.exercises.some((x, i) => i !== index && x.exerciseId === a.id))}
        onPick={(id) => {
          swapExercise(srcId, index, id);
          onClose();
        }}
      />
    );
  const set = (patch: Partial<PlannedExercise>) => updatePlanned(srcId, index, patch);
  const unit = ex.timed ? 'soniya' : 'marta';
  return (
    <div className="stack gap-12">
      <div className="row gap-12">
        <ExerciseThumb ex={ex} size={56} />
        <div className="grow" style={{ minWidth: 0 }}>
          <h3 className="title">{ex.name}</h3>
          <span className="tiny muted">{shownMuscles(ex).map((m) => MUSCLES[m].name).join(', ')}</span>
        </div>
      </div>
      {/* izoh 8: set, takror va dam — bir qatorda, har biri o'z barabanida (ochiq turadi, ± va yozish yo'q) */}
      <div className="emw" role="group" aria-label="Set, takror va dam">
        <div className="emw-g">
          <div className="emw-hd" aria-hidden="true">
            <b>Set</b>
            <small>&nbsp;</small>
          </div>
          <div className="emw-whs">
            <div className="emw-band" />
            <Wheel values={SETS} value={pe.sets} onChange={(n) => set({ sets: n })} label="Setlar soni" valueText={(n) => `${n} set`} />
          </div>
        </div>
        <div className="emw-g">
          <div className="emw-hd" aria-hidden="true">
            <b>{ex.timed ? 'Soniya' : 'Marta'}</b>
            <small>dan – gacha</small>
          </div>
          <div className="emw-whs">
            <div className="emw-band" />
            <Wheel values={REP_MIN} value={pe.repMin} onChange={(n) => set({ repMin: n, repMax: Math.max(n, pe.repMax) })} label={ex.timed ? 'Kamida necha soniya' : 'Kamida necha marta'} valueText={(n) => `${n} ${unit}dan`} />
            <span className="emw-sep" aria-hidden="true">–</span>
            <Wheel values={REP_MAX} value={pe.repMax} onChange={(n) => set({ repMax: n, repMin: Math.min(n, pe.repMin) })} label={ex.timed ? 'Ko‘pi bilan necha soniya' : 'Ko‘pi bilan necha marta'} valueText={(n) => `${n} ${unit}gacha`} />
          </div>
        </div>
        <div className="emw-g">
          <div className="emw-hd" aria-hidden="true">
            <b>Dam</b>
            <small>daqiqa</small>
          </div>
          <div className="emw-whs">
            <div className="emw-band" />
            <Wheel values={REST} value={pe.restSec} onChange={(n) => set({ restSec: n })} label="Setlar orasida dam" format={mmss} valueText={restText} />
          </div>
        </div>
      </div>
      <div className="mlist">
        <button onClick={() => setSwap(true)}>
          <Icon name="swap" size={20} style={{ color: 'var(--text-2)' }} />
          Boshqa mashqqa almashtirish
          <Icon name="right" size={16} className="mlist-chev" />
        </button>
        <Link to={`/exercise/${ex.id}`}>
          <Icon name="play" size={18} style={{ color: 'var(--accent)' }} />
          Texnikasini ko‘rish
          <Icon name="right" size={16} className="mlist-chev" />
        </Link>
      </div>
      <button
        className="btn btn-ghost btn-block"
        style={{ color: 'var(--red)' }}
        disabled={day.exercises.length <= 1}
        onClick={() => {
          removePlanned(srcId, index);
          onClose();
        }}
      >
        <Icon name="trash" size={18} /> Bu kundan olib tashlash
      </button>
      <p className="tiny faint">O‘zgarish har hafta shu kunga saqlanadi.</p>
    </div>
  );
}

const range = (a: number, b: number, step = 1) => Array.from({ length: Math.floor((b - a) / step) + 1 }, (_, i) => a + i * step);
const SETS = range(1, 8);
const REP_MIN = range(1, 90);
const REP_MAX = range(1, 120);
const REST = range(30, 300, 15);
/** dam: 2:30 */
const mmss = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
/** ekran o'quvchi uchun: «2 daqiqa 30 soniya» */
const restText = (sec: number) => [Math.floor(sec / 60) && `${Math.floor(sec / 60)} daqiqa`, sec % 60 && `${sec % 60} soniya`].filter(Boolean).join(' ');

/** Mashg‘ulotni boshqa kunga ko‘chirish: faqat shu hafta (bo'sh kunlarga) yoki har hafta (jadval o'zgaradi) */
export function MoveSheet({
  open,
  onClose,
  day,
  days,
  today,
  week,
  onMoved,
}: {
  open: boolean;
  onClose: () => void;
  day: WorkoutDay | null;
  days: WorkoutDay[];
  today: number;
  week: string;
  onMoved?: (text: string, revert: () => void) => void;
}) {
  const weekMoves = useStore((s) => s.weekMoves);
  const setWeekMoves = useStore((s) => s.setWeekMoves);
  const moveDay = useStore((s) => s.moveDay);
  const program = useStore((s) => s.program);
  const [scope, setScope] = useState<'week' | 'always'>('week');
  const [pick, setPick] = useState<number | null>(null);
  if (!day) return null;
  const free = freeDays(days, today, day.id);
  // har hafta: istalgan boshqa kun (u kunda mashg'ulot bo'lsa — almashadi)
  const base = program?.days ?? [];
  const always = DAYS.map((_, w) => w)
    .filter((w) => w !== (base.find((d) => d.id === day.id)?.weekday ?? day.weekday))
    .map((w) => {
      const other = base.find((d) => d.weekday === w && d.id !== day.id);
      const rest = base.filter((d) => d.id !== day.id && d.id !== other?.id).map((d) => d.weekday);
      return { weekday: w, other, adjacent: rest.includes(w - 1) || rest.includes(w + 1) };
    });
  const options = scope === 'week' ? free.map((f) => ({ ...f, other: undefined as WorkoutDay | undefined })) : always;
  const chosen = options.find((o) => o.weekday === pick) ?? null;
  const name = (w: number) => DAYS[w].toLowerCase();
  const go = () => {
    if (!chosen) return;
    if (scope === 'week') {
      const prev = weekMoves;
      setWeekMoves({ week, moves: { ...(prev?.week === week ? prev.moves : {}), [day.id]: chosen.weekday } });
      fx('success');
      onMoved?.(`«${day.title}» shu hafta ${name(chosen.weekday)}ga ko‘chirildi`, () => setWeekMoves(prev));
    } else {
      const from = base.find((d) => d.id === day.id)?.weekday ?? day.weekday;
      moveDay(day.id, chosen.weekday);
      fx('success');
      onMoved?.(`«${day.title}» endi har hafta ${name(chosen.weekday)} kuni`, () => moveDay(day.id, from));
    }
    setPick(null);
    onClose();
  };
  return (
    <Sheet
      open={open}
      onClose={() => {
        setPick(null);
        onClose();
      }}
      label="Mashg‘ulotni ko‘chirish"
    >
      <div className="stack gap-12">
        <h3 className="title">«{day.title}» qaysi kunga?</h3>
        <Segmented
          label="Qancha muddatga"
          options={[
            { value: 'week', label: 'Faqat shu hafta' },
            { value: 'always', label: 'Har hafta' },
          ]}
          value={scope}
          onChange={(v) => {
            setScope(v);
            setPick(null);
          }}
        />
        {options.length === 0 ? (
          <p className="small muted">Bu haftada bo‘sh kun qolmadi. «Har hafta» bilan jadvalni o‘zgartirish mumkin.</p>
        ) : (
          <div className="h4-days">
            {options.map((o) => (
              <button key={o.weekday} className={`${pick === o.weekday ? 'on' : ''} ${o.adjacent ? 'warn' : ''}`} onClick={() => setPick(o.weekday)} aria-pressed={pick === o.weekday}>
                <b>{DAYS_SHORT[o.weekday]}</b>
                <span>{o.other ? `«${o.other.title}» bilan almashadi` : o.weekday === today + 1 ? 'ertaga' : 'dam kuni'}</span>
              </button>
            ))}
          </div>
        )}
        {chosen?.adjacent && (
          <div className="notice warn small">
            <Icon name="alert" size={18} />
            <span>Ketma-ket 2 kun mashg‘ulot bo‘ladi. Ikkinchi kuni «Charchagan»ni tanlang — yuk va setlar kamayadi.</span>
          </div>
        )}
        <button className="btn btn-primary btn-block" disabled={!chosen} onClick={go}>
          {chosen ? `${DAYS[chosen.weekday]}ga ko‘chirish` : 'Kunni tanlang'}
        </button>
        <p className="tiny faint">
          {scope === 'week' ? 'Keyingi haftadan odatdagi jadval. Bot eslatmasi odatdagi kunga keladi.' : 'Jadval o‘zgaradi: har hafta shu kuni. Boshqa sozlamalar — «Reja» sahifasidagi «Sozlamalar» tugmasida.'}
        </p>
      </div>
    </Sheet>
  );
}
