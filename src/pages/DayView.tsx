// Mashg'ulot sahifasi («Bugun» kartasi bosilganda): tepada tana xaritasi va taxminiy vaqt, nom, uch ko'rsatkich
// (mashqlar soni, daraja va hafta, jihoz), keyin Isinish · Asosiy qism · Cho'zilish, «O'tgan safar» natijasi.
// Pastda: tahrirlash, boshqa kunga ko'chirish va bitta lime tugma (Boshlash / Davom ettirish).
import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { BodyMap2D } from '../components/BodyMap2D';
import { DayList, MoveSheet, rx, srcIdFor, useStartDay } from '../components/DayPlan';
import { ExerciseThumb } from '../components/ExerciseThumb';
import { Icon } from '../components/ui/Icon';
import { EQUIPMENT, shownMuscles } from '../data/catalog';
import { EXERCISE_MAP } from '../data/exercises';
import { ILLUSTRATIONS } from '../data/illustrations';
import { repdbMotion } from '../data/repdb';
import { GENERAL_WARMUP_MIN } from '../engine/program';
import { fmtKg } from '../engine/progression';
import { planTotals } from '../engine/today';
import { logVolume } from '../engine/stats';
import { DAYS, fmtDate, isoDate, startOfWeek } from '../lib/date';
import { plainTitle } from '../lib/plainTitle';
import { useBack } from '../lib/useBack';
import { useDayPlan, useToday } from '../lib/useToday';
import { useStore } from '../store/useStore';
import type { Exercise, MuscleId } from '../types';

const SHORT: Record<MuscleId, string> = {
  chest: 'Ko‘krak',
  frontDelts: 'Yelka',
  sideDelts: 'Yelka',
  rearDelts: 'Yelka',
  biceps: 'Bitseps',
  triceps: 'Triseps',
  forearms: 'Bilak',
  traps: 'Trapetsiya',
  lats: 'Orqa',
  upperBack: 'Orqa',
  lowerBack: 'Bel',
  abs: 'Qorin',
  obliques: 'Qorin',
  glutes: 'Dumba',
  quads: 'Son',
  hamstrings: 'Son orqasi',
  adductors: 'Son ichki qismi',
  calves: 'Boldir',
};
/** «Son, dumba» — asosiy mushaklardan ikkitasi */
const musText = (ex: Exercise) => {
  const xs = [...new Set(shownMuscles(ex).map((m) => SHORT[m]))].slice(0, 2);
  return xs.map((x, i) => (i ? x.toLowerCase() : x)).join(', ');
};
const LEVEL: Record<string, string> = { beginner: 'Boshlovchi', intermediate: 'O‘rta', advanced: 'Tajribali' };
const LEGS: MuscleId[] = ['quads', 'glutes', 'hamstrings', 'adductors', 'calves'];
/** 4 820 — minglar bo'sh joy bilan */
const thousands = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

/** Isinish va cho'zilish: oyoq kuni bo'lsa — tos va son orqasi, aks holda — umurtqa va yelka */
function bookends(exIds: string[]) {
  const legs = exIds.some((id) => EXERCISE_MAP[id]?.primary.some((m) => LEGS.includes(m)));
  const pick = (ids: string[]) => ids.map((id) => EXERCISE_MAP[id]).filter(Boolean) as Exercise[];
  const warm = pick(['cat-cow', legs ? 'down-dog' : 'thread-needle']);
  const cool = pick(legs ? ['hip-flexor-stretch', 'childs-pose'] : ['childs-pose', 'supine-twist']);
  const sec = (ex: Exercise) => (ex.hold ?? 30) * (ex.perSide ? 2 : 1);
  const min = (xs: Exercise[]) => Math.max(2, Math.round((xs.reduce((a, ex) => a + sec(ex), 0) + xs.length * 30) / 60));
  return { warm, cool, warmMin: min(warm), coolMin: min(cool) };
}

/** Qator: rasm, nom, «3 set · 60 kg · Son, dumba»; bosilsa — mashq sahifasi */
function Row({ ex, sub, children }: { ex: Exercise; sub: string; children?: React.ReactNode }) {
  return (
    <li>
      <Link to={`/exercise/${ex.id}`} className="dv-row">
        <ExerciseThumb ex={ex} size={52} />
        <span className="dv-row-t">
          <b>{ex.name}</b>
          <span className="num">{sub}</span>
        </span>
        <Icon name="right" size={18} />
      </Link>
      {children}
    </li>
  );
}

export default function DayView() {
  const { w } = useParams();
  const nav = useNavigate();
  const back = useBack('/');
  const t = useToday();
  const program = useStore((s) => s.program);
  const logs = useStore((s) => s.logs);
  const active = useStore((s) => s.active);
  const profile = useStore((s) => s.profile)!;
  // kun id bo'yicha kuzatiladi: boshqa kunga ko'chirilsa ham sahifa o'sha mashg'ulotda qoladi
  const [dayId] = useState(() => t.days.find((d) => d.weekday === Number(w))?.id ?? null);
  const day = t.days.find((d) => d.id === dayId) ?? null;
  const plan = useDayPlan(day);
  const exIds = useMemo(() => day?.exercises.map((e) => e.exerciseId) ?? [], [day]);
  // tayyorlik oynasi foni: videosi bor birinchi mashq kadri, bo‘lmasa eski rasm
  const img = exIds.map((id) => repdbMotion(id, profile.sex)?.poster ?? ILLUSTRATIONS[id]?.src).find(Boolean) ?? null;
  const { start, sheet } = useStartDay(day, plan, { full: true, img });
  const [editing, setEditing] = useState(false);
  const [showSets, setShowSets] = useState(false);
  const [moving, setMoving] = useState(false);
  const [moved, setMoved] = useState<string | null>(null);
  useEffect(() => {
    if (!moved) return;
    const id = setTimeout(() => setMoved(null), 4000);
    return () => clearTimeout(id);
  }, [moved]);
  // tepadagi panel: rasm o'tib ketgach nom chiqadi
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 280);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  const b = useMemo(() => bookends(exIds), [exIds]);
  const prev = useMemo(() => {
    if (!day) return undefined;
    const list = logs.filter((l) => l.finishedAt && l.dayId === day.id && isoDate(new Date(l.startedAt)) < t.dateKey);
    return list.reduce<(typeof list)[number] | undefined>((a, l) => (!a || l.startedAt > a.startedAt ? l : a), undefined);
  }, [logs, day, t.dateKey]);

  if (!day) return <Navigate to="/" replace state={{ notice: 'Bu kunga mashg‘ulot rejalashtirilmagan — bugungi reja ochildi.' }} />;

  const wd = day.weekday;
  const isToday = wd === t.today;
  const done = t.doneDayIds.has(day.id);
  const dayLog = t.weekLogs.find((l) => l.dayId === day.id);
  const canStart = !active && day.exercises.length > 0 && !done && !(isToday && t.doneToday);
  const canMove = !done && wd >= t.today && !(isToday && !!active);
  const canEdit = !done && !(isToday && !!active);
  const totals = planTotals(plan);
  // umumiy taxmin ichida isinish bor — bu sahifada isinish alohida bo'lim, ikki marta sanalmasin
  const mainMin = plan.length ? Math.max(1, totals.minutes - GENERAL_WARMUP_MIN) : 0;
  const minutes = mainMin + b.warmMin + b.coolMin;
  const title = plainTitle(exIds);
  const eyebrow = isToday ? `Bugun, ${DAYS[wd].toLowerCase()}` : `${DAYS[wd]}${done ? ', bajarildi' : wd === t.today + 1 ? ', ertaga' : ''}`;
  const srcId = srcIdFor(program, t.meso, t.rotKeys, day);

  // jihoz: eng ko'p ishlatilgani katta, keyingi ikkitasi ostida
  const eqCount = new Map<string, number>();
  for (const id of exIds) for (const e of EXERCISE_MAP[id]?.equipment ?? []) eqCount.set(e, (eqCount.get(e) ?? 0) + 1);
  const eq = [...eqCount.entries()].sort((a, c) => c[1] - a[1]).map(([id]) => EQUIPMENT.find((x) => x.id === id)?.name).filter(Boolean) as string[];

  // o'tgan safar: jami ko'tarilgan vazn va bugun vazni oshadigan mashqlar
  const work = (l: NonNullable<typeof prev>, id?: string) => l.exercises.filter((e) => !id || e.exerciseId === id).flatMap((e) => e.sets.filter((s) => s.done && !s.warmup));
  // Natija va hisobot bilan bir xil hisob: yordamchi trenajyor va vaqtli mashqlar (kg × soniya) hajmga kirmaydi
  const volume = prev ? logVolume(prev) : 0;
  // yordamchi trenajyorda kg — yordam (ko'pi yengilroq), «oshdi/kamaydi» deb ko'rsatilmaydi
  const deltas = prev
    ? plan.flatMap(({ pe, sug }) => {
        const ex = EXERCISE_MAP[pe.exerciseId];
        const sets = work(prev, pe.exerciseId).filter((s) => s.kg > 0);
        if (!ex || ex.assisted || !sug.kg || !sets.length) return [];
        const top = Math.max(...sets.map((s) => s.kg));
        return sug.kg === top ? [] : [{ up: sug.kg > top, text: `${ex.name}: ${fmtKg(sug.kg)} kg (${sug.kg > top ? '+' : '−'}${fmtKg(Math.abs(sug.kg - top))})` }];
      })
    : [];
  const ups = deltas.filter((d) => d.up).map((d) => d.text);
  const downs = deltas.filter((d) => !d.up);

  const stretchSub = (ex: Exercise) => `1 set · ${ex.hold ?? 30} soniya${ex.perSide ? ', har tomonga' : ''} · ${musText(ex)}`;

  const cta = active ? (
    <button className="hx-go" onClick={() => nav('/workout')}>
      <Icon name="play" size={22} /> Davom ettirish
    </button>
  ) : canStart ? (
    <button className="hx-go" onClick={start}>
      {isToday ? (
        <>
          <Icon name="play" size={22} /> Boshlash
        </>
      ) : (
        'Bugun shuni bajarish'
      )}
    </button>
  ) : done && dayLog ? (
    <Link to={`/summary/${dayLog.id}`} className="hx-go ghost">
      Natijani ko‘rish
    </Link>
  ) : (
    <button className="hx-go ghost" onClick={back}>
      <Icon name="left" size={20} /> Orqaga
    </button>
  );

  return (
    <div className="page dv">
      <div className={`dv-top ${scrolled ? 'on' : ''}`}>
        <button className="dv-cb" onClick={back} aria-label="Orqaga">
          <Icon name="left" size={22} />
        </button>
        <b aria-hidden={!scrolled}>{title}</b>
      </div>

      <div className="dv-hero" aria-hidden="true">
        <div className="dv-map">
          <BodyMap2D
            primary={[...new Set(exIds.flatMap((id) => EXERCISE_MAP[id]?.primary ?? []))]}
            secondary={[...new Set(exIds.flatMap((id) => EXERCISE_MAP[id]?.secondary ?? []))]}
            views={['front', 'back']}
            fluid
          />
        </div>
        <div className="dv-hero-t">
          <span>{eyebrow}</span>
          <b className="num">
            ~{minutes} <small>daq</small>
          </b>
        </div>
      </div>

      <h1 className="dv-h1">{title}</h1>
      <p className="sr-only">
        {eyebrow}. Taxminan {minutes} daqiqa.
      </p>

      <div className="dv-facts">
        <div>
          <Icon name="list" size={20} />
          <b className="num">{b.warm.length + plan.length + b.cool.length} ta mashq</b>
          <span className="num">
            {b.warm.length} + {plan.length} + {b.cool.length}
          </span>
        </div>
        <div>
          <Icon name="chart" size={20} />
          <b>{LEVEL[profile.level] ?? 'Boshlovchi'}</b>
          <span className="num">
            {t.week}-hafta{t.deload ? ', yengil' : ''}
          </span>
        </div>
        <div>
          <Icon name="dumbbell" size={20} />
          <b>{eq[0] ?? 'O‘z vazni'}</b>
          <span>{eq.length > 1 ? eq.slice(1, 3).map((x) => x.toLowerCase()).join(', ') : 'boshqa jihoz kerak emas'}</span>
        </div>
      </div>

      <div className="dv-sec">
        <h2>
          Mashqlar <span className="num">{b.warm.length + plan.length + b.cool.length}</span>
        </h2>
        {!editing && (
          <button onClick={() => setShowSets((v) => !v)} aria-pressed={showSets}>
            {showSets ? 'Setlarni yashirish' : 'Setlarni ko‘rsatish'}
          </button>
        )}
      </div>

      <h3 className="dv-grp">
        <Icon name="flame" size={18} /> Isinish{' '}
        <span className="num">
          {b.warm.length} · {b.warmMin} daq
        </span>
      </h3>
      <ul className="dv-tl">
        {b.warm.map((ex) => (
          <Row key={ex.id} ex={ex} sub={stretchSub(ex)} />
        ))}
      </ul>

      <h3 className="dv-grp">
        <Icon name="dumbbell" size={18} /> Asosiy qism{' '}
        <span className="num">
          {plan.length} · {mainMin} daq
        </span>
      </h3>
      {editing ? (
        <div className="dv-edit">
          <DayList day={day} plan={plan} srcId={srcId} />
        </div>
      ) : (
        <ul className="dv-tl">
          {plan.map(({ pe, sug }, i) => {
            const ex = EXERCISE_MAP[pe.exerciseId];
            // kuch blokida — shu haftaning takrori (tavsiyadan), dasturdagi oraliq emas
            const reps = pe.scheme === 'block' && sug ? `${sug.reps}` : pe.repMin === pe.repMax ? `${pe.repMin}` : `${pe.repMin}–${pe.repMax}`;
            return (
              <Row key={pe.exerciseId + i} ex={ex} sub={`${rx(pe, sug, ex.timed)} · ${musText(ex)}`}>
                {showSets && (
                  <div className="dv-sets num">
                    {sug.warmups.length > 0 && (
                      <span className="wu">
                        Isitish · {sug.warmups.map((x) => (x.kg ? fmtKg(x.kg) : '0')).join(' · ')} kg
                      </span>
                    )}
                    {Array.from({ length: sug.sets }, (_, j) => (
                      <span key={j}>
                        {j + 1}-set · {sug.kg ? `${fmtKg(sug.kg)} kg × ` : ''}
                        {reps}
                        {ex.timed ? ' s' : ''}
                      </span>
                    ))}
                  </div>
                )}
              </Row>
            );
          })}
        </ul>
      )}

      <h3 className="dv-grp">
        <Icon name="updown" size={18} /> Cho‘zilish{' '}
        <span className="num">
          {b.cool.length} · {b.coolMin} daq
        </span>
      </h3>
      <ul className="dv-tl">
        {b.cool.map((ex) => (
          <Row key={ex.id} ex={ex} sub={stretchSub(ex)} />
        ))}
      </ul>

      {prev && volume > 0 && (
        <section className="dv-vol">
          <div className="dv-vol-h">
            <h2>O‘tgan safar</h2>
            <Link to={`/summary/${prev.id}`}>
              Batafsil <Icon name="right" size={16} />
            </Link>
          </div>
          <div className="dv-vol-n num">
            {thousands(volume)} <small>kg</small>
          </div>
          <p className="num">
            Ko‘tarilgan jami vazn · {fmtDate(prev.startedAt)}, {Math.round(prev.durationMin)} daqiqa
          </p>
          {ups.length > 0 && (
            <div className="dv-vol-up">
              {ups.slice(0, 2).map((u) => (
                <span key={u} className="num">
                  <Icon name="up" size={14} stroke={2.6} /> {u}
                </span>
              ))}
            </div>
          )}
          <p className="dv-vol-note">
            {ups.length
              ? 'Bugun vazn biroz oshdi — o‘tgan safar hammasini bajardingiz.'
              : downs.length
                ? 'Bugun ba’zi mashqlarda vazn yengilroq — kuch tiklanishi uchun. Keyin yana oshadi.'
                : 'Bugun ham shu vazn — hammasi bajarilsa, keyingi safar oshadi.'}
          </p>
        </section>
      )}

      {moved && (
        <p className="pl-moved" role="status">
          <Icon name="check" size={16} stroke={3} /> {moved}
        </p>
      )}

      <div className="dv-bar">
        {canEdit && (
          <button className={`dv-cb ${editing ? 'on' : ''}`} onClick={() => setEditing((v) => !v)} aria-pressed={editing} aria-label={editing ? 'Tahrirlashni tugatish' : 'Mashqlarni tahrirlash'}>
            <Icon name={editing ? 'check' : 'edit'} size={22} />
          </button>
        )}
        {canMove && (
          <button className="dv-cb" onClick={() => setMoving(true)} aria-label="Boshqa kunga ko‘chirish">
            <Icon name="calendar" size={22} />
          </button>
        )}
        {cta}
      </div>

      <MoveSheet open={moving} onClose={() => setMoving(false)} day={day} days={t.days} today={t.today} week={isoDate(startOfWeek(new Date(t.dateKey + 'T12:00:00')))} onMoved={(text) => setMoved(text)} />
      {sheet}
    </div>
  );
}
