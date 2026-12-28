// Reja: Bugun (to'liq mashqlar ro'yxati + Boshlash) · Hafta (7 kun, bosilsa — mashqlari va ko'chirish) ·
// Oy (kalendar: mashg'ulot kunlari, bajarilganlari, yengil hafta + bitta gap: oy oxirida nima bo'ladi).
// Murakkab sozlamalar (usul, blok, hajm) — «Reja sozlamalari» tugmasi (/program).
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { DayList, MoveSheet, srcIdFor, useStartDay } from '../components/DayPlan';
import { PageBack } from '../components/PageBack';
import { Icon } from '../components/ui/Icon';
import { Unfold } from '../components/ui/Unfold';
import { SegPill } from '../components/ui/controls';
import { moveSeg } from '../lib/pageMotion';
import { deloadLogIds, programLogs } from '../engine/meso';
import { lightWeekAhead, liftForecastTo, monthGrid } from '../engine/plan';
import { EASY_READINESS, fmtKg } from '../engine/progression';
import { weekStreak } from '../engine/stats';
import { coachTip, planTotals } from '../engine/today';
import { DAYS, DAYS_SHORT, MONTHS, addDays, fmtDuration, isoDate, startOfWeek, weekdayIdx } from '../lib/date';
import { useDayPlan, useToday } from '../lib/useToday';
import { useStore } from '../store/useStore';
import type { WorkoutDay } from '../types';

const TABS = [
  { id: 'bugun', name: 'Bugun' },
  { id: 'hafta', name: 'Hafta' },
  { id: 'oy', name: 'Oy' },
] as const;
type Tab = (typeof TABS)[number]['id'];
const isTab = (x: string | null): x is Tab => TABS.some((t) => t.id === x);
const DAY_MS = 86_400_000;
const kg = (x: number) => fmtKg(x).replace('.', ',');

export default function PlanPage() {
  const program = useStore((s) => s.program);
  const [params, setParams] = useSearchParams();
  const raw = params.get('tab');
  const tab: Tab = isTab(raw) ? raw : 'bugun';
  const order = (x: Tab) => TABS.findIndex((t) => t.id === x);
  const setTab = (x: Tab) => {
    if (x === tab) return;
    moveSeg(
      order(x) - order(tab),
      () =>
        setParams(
          (p) => {
            const n = new URLSearchParams(p);
            n.set('tab', x);
            n.delete('day');
            return n;
          },
          { replace: true },
        ),
      true,
    );
  };
  const prevTab = useRef(tab);
  useEffect(() => {
    if (prevTab.current === tab) return;
    prevTab.current = tab;
    window.scrollTo({ top: 0 });
  }, [tab]);
  if (!program) return <Navigate to="/" replace />;
  const dayParam = Number(params.get('day'));
  return (
    <div className="page">
      <PageBack />
      <div className="page-head row between">
        <h1 className="display">Reja</h1>
        <Link to="/program" className="icon-btn pl-gear" aria-label="Reja sozlamalari: usul, kunlar, blok">
          <Icon name="settings" size={20} />
        </Link>
      </div>
      <div className="pl-seg" role="tablist" aria-label="Reja">
        <SegPill at={order(tab)} n={TABS.length} />
        {TABS.map((x) => (
          <button key={x.id} role="tab" aria-selected={tab === x.id} className={tab === x.id ? 'on' : ''} onClick={() => setTab(x.id)}>
            {x.name}
          </button>
        ))}
      </div>
      {tab === 'bugun' && <TodayTab onWeek={() => setTab('hafta')} />}
      {tab === 'hafta' && <WeekTab openDay={params.get('day') !== null && dayParam >= 0 && dayParam < 7 ? dayParam : null} />}
      {tab === 'oy' && <MonthTab />}
    </div>
  );
}

/* ---------------- Bugun: to'liq ro'yxat ---------------- */

function TodayTab({ onWeek }: { onWeek: () => void }) {
  const t = useToday();
  const nav = useNavigate();
  const program = useStore((s) => s.program);
  const active = useStore((s) => s.active);
  const day = t.todayDay;
  const plan = useDayPlan(day);
  const { start, sheet } = useStartDay(day, plan);
  const totals = planTotals(plan);
  const done = !!day && t.doneDayIds.has(day.id);
  const log = day ? t.weekLogs.find((l) => l.dayId === day.id) : undefined;
  // murabbiy gapi (avval Bugun → «Hammasi» ichida edi): rekord imkoniyati yoki charchagan kunda yengilroq
  const logs = useStore((s) => s.logs);
  const barKg = useStore((s) => s.settings.barKg);
  const tired = t.readinessToday !== undefined && t.readinessToday < EASY_READINESS;
  // yengil haftada rekord taklif qilinmaydi — u haqda yuqoridagi «Yengil hafta» qatori aytadi
  const tip = useMemo(() => (day && !done && !t.deload ? coachTip(plan, logs, { tired, barKg }) : null), [day, done, t.deload, plan, logs, tired, barKg]);

  if (active) {
    const d = active.log.exercises.reduce((a, e) => a + e.sets.filter((s) => s.done).length, 0);
    const n = active.log.exercises.reduce((a, e) => a + e.sets.length, 0);
    return (
      <div className="stack gap-12">
        <p className="pl-line">
          <b className="num">
            {d} / {n}
          </b>
          set · {active.log.title}
        </p>
        <button className="btn btn-primary btn-xl btn-block" onClick={() => nav('/workout')}>
          <Icon name="play" size={20} /> Davom ettirish
        </button>
      </div>
    );
  }
  if (!day)
    return (
      <div className="stack gap-12">
        <div className="pl-card">
          <b>Bugun dam olish kuni.</b> Mushaklar dam olganda o‘sadi.
          {t.nextDay && (
            <>
              <br />
              Keyingi mashg‘ulot: <b>{DAYS[t.nextDay.weekday].toLowerCase()} — {t.nextDay.title}</b>
            </>
          )}
        </div>
        <button className="btn btn-secondary btn-block" onClick={onWeek}>
          <Icon name="calendar" size={18} /> Haftani ko‘rish
        </button>
      </div>
    );
  return (
    <div>
      <p className="pl-line">
        <b>{day.title}</b>
        {plan.length} ta mashq · taxminan {fmtDuration(totals.minutes)}
      </p>
      {t.deload && <p className="pl-sub">Yengil hafta — yuk kamroq, texnikaga e’tibor.</p>}
      {tip?.kind === 'pr' && (
        <p className="pl-tip num">
          Rekord imkoniyati:{' '}
          <b>
            {tip.name} — {kg(tip.target.kg)} kg × {tip.target.reps}
          </b>
          . Eng yaxshi natijangiz: {kg(tip.best.kg)} kg × {tip.best.reps}. Texnika buzilsa, to‘xtang.
        </p>
      )}
      {tip?.kind === 'easy' && <p className="pl-tip">Bugun charchagansiz: rekord shart emas. Setlar va vazn biroz kamaytirildi.</p>}
      {done && (
        <p className="pl-done">
          <Icon name="check" size={16} /> Bugun bajarildi
          {log && (
            <Link to={`/summary/${log.id}`} className="pl-done-link">
              Natija
            </Link>
          )}
        </p>
      )}
      <DayList day={day} plan={plan} srcId={srcIdFor(program, t.meso, t.rotKeys, day)} />
      {!done && day.exercises.length > 0 && (
        <button className="btn btn-primary btn-xl btn-block mt-16" onClick={start}>
          <Icon name="play" size={20} /> Boshlash
        </button>
      )}
      {sheet}
    </div>
  );
}

/* ---------------- Hafta: 7 kun ---------------- */

function WeekTab({ openDay }: { openDay: number | null }) {
  const t = useToday();
  const nav = useNavigate();
  const logs = useStore((s) => s.logs);
  const profile = useStore((s) => s.profile)!;
  const active = useStore((s) => s.active);
  const weekMoves = useStore((s) => s.weekMoves);
  const streak = useMemo(() => weekStreak(logs, profile), [logs, profile]);
  const ws = startOfWeek(new Date(t.dateKey + 'T12:00:00'));
  const week = isoDate(ws);
  const [open, setOpen] = useState<number | null>(openDay);
  const [moving, setMoving] = useState<WorkoutDay | null>(null);
  const [moved, setMoved] = useState<string | null>(null);
  useEffect(() => {
    if (!moved) return;
    const id = setTimeout(() => setMoved(null), 4000);
    return () => clearTimeout(id);
  }, [moved]);
  const todayPlan = useDayPlan(t.todayDay);
  const { start, sheet } = useStartDay(t.todayDay, todayPlan);
  const canStartToday = !active && !!t.todayDay && t.todayDay.exercises.length > 0 && !t.doneDayIds.has(t.todayDay.id) && !t.doneToday;

  return (
    <div>
      <p className="pl-line">
        <b className="num">
          {t.weekLogs.length} / {profile.daysPerWeek}
        </b>
        mashg‘ulot bu hafta{streak > 1 ? ` · ${streak} hafta ketma-ket` : ''}
      </p>
      <div className="pl-week">
        {DAYS_SHORT.map((d, i) => {
          const day = t.days.find((x) => x.weekday === i) ?? null;
          const log = day ? t.weekLogs.find((l) => l.dayId === day.id) : t.weekLogs.find((l) => weekdayIdx(new Date(l.startedAt)) === i);
          const done = day ? t.doneDayIds.has(day.id) : !!log;
          const isToday = i === t.today;
          // ro'yxatdan o'tishdan oldingi kun — «o'tkazib yuborildi» emas
          const missed = !!day && !done && i < t.today && !t.beforeStart(i);
          const wasMoved = !!day && weekMoves?.week === week && weekMoves.moves[day.id] !== undefined;
          const n = day?.exercises.length ?? 0;
          // reja kuni boshqa kuni bajarilgan bo'lsa — qaysi kuni ekani aytiladi (ikki qatorda ham «bajarildi» chalkashtirmasin)
          const doneOn = day ? t.doneAt.get(day.id) : undefined;
          const sub = done
            ? doneOn !== undefined && doneOn !== i
              ? `${DAYS[doneOn].toLowerCase()} kuni bajarildi`
              : `bajarildi${log ? ` · ${Math.round(log.durationMin)} daq` : ''}`
            : day
              ? [isToday ? 'bugun' : '', missed ? 'o‘tkazib yuborildi' : `${n} ta mashq`, wasMoved ? 'ko‘chirildi' : ''].filter(Boolean).join(' · ')
              : isToday
                ? 'bugun'
                : '';
          const expanded = open === i && !!day;
          return (
            <div key={d} className={`pl-day ${isToday ? 'today' : ''} ${day ? '' : 'rest'} ${expanded ? 'open' : ''}`}>
              <div className="pl-day-row">
                <button
                  className="pl-day-main"
                  disabled={!day && !log}
                  onClick={() => (day ? setOpen(expanded ? null : i) : log && nav(`/summary/${log.id}`))}
                  aria-expanded={day ? expanded : undefined}
                  aria-label={`${DAYS[i]}: ${day ? day.title : log ? 'erkin mashg‘ulot' : 'dam olish'}${sub ? `, ${sub}` : ''}`}
                >
                  <span className="pl-day-d">
                    {d}
                    <small className="num">{addDays(ws, i).getDate()}</small>
                  </span>
                  <span className="pl-day-t">
                    {day ? day.title : log ? log.title : 'Dam olish'}
                    {sub && <span>{sub}</span>}
                  </span>
                </button>
                {isToday && canStartToday ? (
                  <button className="pl-go" onClick={start}>
                    Boshlash
                  </button>
                ) : done ? (
                  <span className="pl-ok" aria-hidden="true">
                    <Icon name="check" size={14} />
                  </span>
                ) : day && !missed ? (
                  <span className="pl-ring" aria-hidden="true" />
                ) : null}
              </div>
              {day && (
                <Unfold open={expanded}>
                  <DayDetail
                    day={day}
                    done={done}
                    logId={log?.id}
                    canMove={!done && i >= t.today && !(isToday && !!active)}
                    onMove={() => setMoving(day)}
                  />
                </Unfold>
              )}
            </div>
          );
        })}
      </div>
      {moved && (
        <p className="pl-moved" role="status">
          <Icon name="check" size={16} /> {moved}
        </p>
      )}
      <MoveSheet open={!!moving} onClose={() => setMoving(null)} day={moving} days={t.days} today={t.today} week={week} onMoved={(text) => setMoved(text)} />
      {sheet}
    </div>
  );
}

/** Ochilgan kun: to'liq mashqlar ro'yxati (bosilsa — o'zgartirish) va ko'chirish */
function DayDetail({ day, done, logId, canMove, onMove }: { day: WorkoutDay; done: boolean; logId?: string; canMove: boolean; onMove: () => void }) {
  const t = useToday();
  const program = useStore((s) => s.program);
  const plan = useDayPlan(day);
  const totals = planTotals(plan);
  return (
    <div className="pl-detail">
      <p className="tiny muted num">
        {plan.length} ta mashq · taxminan {fmtDuration(totals.minutes)}
      </p>
      <DayList day={day} plan={plan} srcId={srcIdFor(program, t.meso, t.rotKeys, day)} editable={!done} />
      <div className="row gap-8 mt-8">
        {canMove && (
          <button className="btn btn-secondary btn-sm grow" onClick={onMove}>
            <Icon name="calendar" size={16} /> Boshqa kunga ko‘chirish
          </button>
        )}
        {done && logId && (
          <Link to={`/summary/${logId}`} className="btn btn-secondary btn-sm grow">
            Natijani ko‘rish
          </Link>
        )}
      </div>
    </div>
  );
}

/* ---------------- Oy: kalendar ---------------- */

function MonthTab() {
  const t = useToday();
  const program = useStore((s) => s.program)!;
  const logs = useStore((s) => s.logs);
  const barKg = useStore((s) => s.settings.barKg);
  const [off, setOff] = useState(0);
  const today = new Date(t.dateKey + 'T12:00:00');
  const first = new Date(today.getFullYear(), today.getMonth() + off, 1);
  const y = first.getFullYear();
  const m = first.getMonth();
  const grid = useMemo(() => monthGrid(y, m), [y, m]);
  const ws = startOfWeek(today);

  const data = useMemo(() => {
    const done = new Set(logs.filter((l) => l.finishedAt).map((l) => isoDate(new Date(l.startedAt))));
    const deload = deloadLogIds(program, logs, t.meso?.pace);
    // faqat yengil o'tgan mashg'ulotlarning o'zi: blok haftasi kalendar haftasining o'rtasida almashsa, qo'shni kunlar bo'yalmaydi
    const lightDone = new Set(logs.filter((l) => l.finishedAt && deload.has(l.id)).map((l) => isoDate(new Date(l.startedAt))));
    return { done, lightDone };
  }, [logs, program, t.meso?.pace]);
  const baseDays = new Set(program.days.map((d) => d.weekday));
  const thisDays = new Set(t.days.map((d) => d.weekday));
  // blok haftasi faqat dastur mashg'ulotlari bilan sanaladi — tez/erkin mashg'ulot yengil haftani surib yubormasin
  const progThisWeek = programLogs(program, t.weekLogs).length;

  const cell = (date: Date) => {
    const iso = isoDate(date);
    const wk = startOfWeek(date);
    const offW = Math.round((wk.getTime() - ws.getTime()) / (7 * DAY_MS));
    const isDone = data.done.has(iso);
    const future = iso >= t.dateKey && iso >= program.startDate;
    const planned = future && !isDone && (offW === 0 ? thisDays : baseDays).has(weekdayIdx(date));
    const light = isDone ? data.lightDone.has(iso) : planned && !!t.meso && lightWeekAhead(offW, t.meso, program.mesoWeeks, progThisWeek);
    return { iso, isDone, planned, light, today: iso === t.dateKey };
  };
  const cells = grid.flat().filter((c): c is Date => !!c).map(cell);
  const doneN = cells.filter((c) => c.isDone).length;
  const planN = cells.filter((c) => c.planned).length;

  // bitta gap: yengil hafta (kelgusi) va oy oxiriga taxminiy vazn
  const lightWeek = useMemo(() => {
    for (const w of grid) {
      const ds = w.filter((c): c is Date => !!c);
      if (!ds.length || isoDate(ds[ds.length - 1]) < t.dateKey) continue;
      const offW = Math.round((startOfWeek(ds[0]).getTime() - ws.getTime()) / (7 * DAY_MS));
      if (t.meso && lightWeekAhead(offW, t.meso, program.mesoWeeks, progThisWeek)) return { from: ds[0], to: ds[ds.length - 1] };
    }
    return null;
  }, [grid, t.dateKey, t.meso, progThisWeek, program.mesoWeeks, ws.getTime()]); // eslint-disable-line react-hooks/exhaustive-deps
  // oy oxirigacha bir haftadan kam qolgan bo'lsa — «4 haftada»
  const monthEnd = new Date(y, m + 1, 0, 20, 0, 0);
  const soon = off === 0 && monthEnd.getTime() - Date.now() < 7 * DAY_MS;
  const end = soon ? new Date(Date.now() + 28 * DAY_MS) : monthEnd;
  // «hozir» — navbatdagi mashg'ulot rejasidagi vazn (bugungi yoki keyingi kun)
  const nextPlan = useDayPlan(t.todayDay ?? t.nextDay);
  const planned = useMemo(() => new Map(nextPlan.flatMap(({ pe, sug }) => (sug.kg ? [[pe.exerciseId, sug.kg] as [string, number]] : []))), [nextPlan]);
  const forecast = useMemo(() => {
    if (off < 0) return null;
    const ids = [...program.days].sort((a, b) => a.weekday - b.weekday).flatMap((d) => d.exercises.map((pe) => pe.exerciseId));
    return liftForecastTo(ids, logs, end, new Date(), { barKg, planned });
  }, [off, program, logs, end.getTime(), barKg, planned]); // eslint-disable-line react-hooks/exhaustive-deps
  const range = (a: Date, b: Date) => (a.getMonth() === b.getMonth() ? `${a.getDate()}–${b.getDate()} ${MONTHS[b.getMonth()]}` : `${a.getDate()} ${MONTHS[a.getMonth()]} – ${b.getDate()} ${MONTHS[b.getMonth()]}`);
  const title = `${MONTHS[m][0].toUpperCase()}${MONTHS[m].slice(1)}${y !== today.getFullYear() ? ` ${y}` : ''}`;

  return (
    <div>
      <div className="pl-month">
        <button className="icon-btn" onClick={() => setOff((v) => v - 1)} disabled={off <= -12} aria-label="Oldingi oy">
          <Icon name="left" size={20} />
        </button>
        <b>{title}</b>
        <button className="icon-btn" onClick={() => setOff((v) => v + 1)} disabled={off >= 3} aria-label="Keyingi oy">
          <Icon name="right" size={20} />
        </button>
      </div>
      <p className="pl-line" style={{ textAlign: 'center' }}>
        {off < 0 ? (
          <>
            <b className="num">{doneN}</b> ta mashg‘ulot bajarildi
          </>
        ) : off > 0 ? (
          <>
            <b className="num">{planN}</b> ta mashg‘ulot rejada
          </>
        ) : (
          <>
            <b className="num">{doneN}</b> bajarildi · {planN} ta rejada
          </>
        )}
      </p>
      <div className="pl-cal" role="grid" aria-label={`${title} kalendari`}>
        {DAYS_SHORT.map((d) => (
          <span key={d} className="h" role="columnheader">
            {d}
          </span>
        ))}
        {grid.flat().map((date, i) => {
          if (!date) return <span key={`e${i}`} className="c out" aria-hidden="true" />;
          const c = cell(date);
          const cls = [c.isDone ? 'dn' : c.planned ? (c.light ? 'lt' : 'pl') : '', c.isDone && c.light ? 'dlt' : '', c.today ? 'td' : '', c.iso < t.dateKey ? 'past' : ''].filter(Boolean).join(' ');
          const what = c.isDone ? 'bajarildi' : c.planned ? (c.light ? 'yengil mashg‘ulot' : 'mashg‘ulot') : '';
          return (
            <span key={c.iso} className={`c ${cls}`} role="gridcell" aria-label={`${date.getDate()}-${MONTHS[date.getMonth()]}${c.today ? ', bugun' : ''}${what ? `: ${what}` : ''}`}>
              {date.getDate()}
            </span>
          );
        })}
      </div>
      <div className="pl-key" aria-hidden="true">
        <span>
          <i className="pl" />
          mashg‘ulot
        </span>
        <span>
          <i className="dn" />
          bajarildi
        </span>
        <span>
          <i className="lt" />
          yengil hafta
        </span>
      </div>
      <div className="pl-card">
        {off < 0 ? (
          doneN > 0 ? (
            <>
              Bu oyda <b>{doneN} ta mashg‘ulot</b> bajarildi. Har biri hisobga kirdi.
            </>
          ) : (
            'Bu oyda mashg‘ulot yozilmagan.'
          )
        ) : (
          <>
            Har hafta yuk biroz oshadi.
            {lightWeek && (
              <>
                {' '}
                <b>{range(lightWeek.from, lightWeek.to)} — yengil hafta</b>: tana dam oladi.
              </>
            )}
            {forecast && (
              <>
                <br />
                {soon ? '4 haftada' : 'Oy oxirida'}: {forecast.name.toLowerCase()} <b className="num">~{kg(forecast.to)} kg</b> <span className="num">(hozir {kg(forecast.from)} kg)</span>.
              </>
            )}
          </>
        )}
      </div>
      {forecast && off >= 0 && <p className="tiny faint mt-8">Taxmin — so‘nggi haftalardagi o‘sish sur’atidan. Reja bo‘yicha bajarsangiz shunga yaqin bo‘ladi.</p>}
    </div>
  );
}
