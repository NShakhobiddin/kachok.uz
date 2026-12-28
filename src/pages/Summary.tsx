// Yakun (GYMbos 12): 1 — tabrik, ko‘tarilgan kg 1 soniyada sanab chiqadi, set va daqiqa, haftaning nuqtalari;
// 2 — asosiy mashqda yangi daraja bo‘lsa: daraja va keyingisigacha aniq maqsad («47,5 kg × 8»).
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { AchBadge } from '../components/AchBadge';
import { BodyMap2D } from '../components/BodyMap2D';
import { ExerciseThumb } from '../components/ExerciseThumb';
import { ShareSheet } from '../components/ShareSheet';
import { autoPostWorkout, serverless } from '../api/social';
import { GoalsAchieved } from '../components/Goals';
import type { FeedCard } from '../lib/shareCard';
import { workoutHeroes } from '../lib/shareHeroes';
import { Fold } from '../components/ui/Fold';
import { Icon } from '../components/ui/Icon';
import { MUSCLES } from '../data/catalog';
import { EXERCISE_MAP } from '../data/exercises';
import { ACHIEVEMENTS } from '../data/motivation';
import { LESSONS } from '../data/lessons';
import { fmtKg } from '../engine/progression';
import { allPRs, detectPRs, logSets, logVolume, totals, volumeComparison, weekStreak } from '../engine/stats';
import { DAYS, DAYS_SHORT, MONTHS, fmtDuration, isoDate } from '../lib/date';
import { usePrefersReducedMotion } from '../lib/hooks';
import { levelUp } from '../lib/levelUp';
import { dayTitle, isNamedDay, quoted } from '../lib/plainTitle';
import { dotState, useToday } from '../lib/useToday';
import { useStore } from '../store/useStore';
import type { MuscleId } from '../types';
import { NetState } from '../components/States';


export default function Summary() {
  const { id } = useParams();
  const loc = useLocation();
  const fresh = !!(loc.state as { fresh?: boolean } | null)?.fresh;
  const logs = useStore((s) => s.logs);
  const profile = useStore((s) => s.profile)!;
  const seen = useStore((s) => s.seenAchievements);
  const markAchievements = useStore((s) => s.markAchievements);
  const lessonsDone = useStore((s) => s.lessonsDone);
  const [shareOpen, setShareOpen] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);
  const nav = useNavigate();
  const t = useToday();
  const log = logs.find((l) => l.id === id);
  // rekordlar tarixdan hisoblanadi (sahifa qayta yuklansa ham yo'qolmaydi): shu mashg'ulotdan oldingilarga nisbatan
  const prs = useMemo(
    () =>
      log
        ? detectPRs(
            log,
            logs.filter((l) => l.id !== log.id && l.startedAt < log.startedAt),
          )
        : [],
    [log, logs],
  );
  const streak = useMemo(() => weekStreak(logs, profile), [logs, profile]);
  // yangi yutuqlar sahifa ochilganda bir marta aniqlanadi va "ko'rilgan" deb belgilanadi — ekranda qoladi
  const [newAch] = useState(() => {
    const t = totals(logs);
    const ctx = {
      logs,
      totalWorkouts: t.workouts,
      totalVolume: t.volume,
      totalMinutes: t.minutes,
      prCount: allPRs(logs).length,
      streak,
      lessonsDone: lessonsDone.length,
      lessonsTotal: LESSONS.length,
    };
    return ACHIEVEMENTS.filter((a) => !seen.includes(a.id) && a.test(ctx));
  });
  useEffect(() => {
    if (newAch.length) markAchievements(newAch.map((a) => a.id));
  }, [newAch, markAchievements]);
  const up = useMemo(() => (log ? levelUp(log, logs, profile.sex, profile.weightKg) : null), [log, logs, profile.sex, profile.weightKg]);

  if (!log)
    return (
      <div className="page no-tab empty stack gap-16" style={{ alignItems: 'center' }}>
        <p>Mashg‘ulot topilmadi.</p>
        <Link to="/" className="btn btn-primary">
          Bosh sahifaga
        </Link>
      </div>
    );
  const vol = logVolume(log);
  const sets = logSets(log);
  const cmp = volumeComparison(vol);
  const prim = Array.from(new Set(log.exercises.flatMap((e) => EXERCISE_MAP[e.exerciseId]?.primary ?? []))) as MuscleId[];
  const sec = Array.from(new Set(log.exercises.flatMap((e) => EXERCISE_MAP[e.exerciseId]?.secondary ?? []))).filter((m) => !prim.includes(m)) as MuscleId[];

  // ulashish kartochkasi: har mashqning eng kuchli seti, rekordlar lime bilan
  const prIds = new Set(prs.map((p) => p.exerciseId));
  const bestRows = [...new Set(log.exercises.map((e) => e.exerciseId))].flatMap((exId) => {
    const ex = EXERCISE_MAP[exId];
    const done = log.exercises.filter((e) => e.exerciseId === exId).flatMap((e) => e.sets.filter((x) => x.done && !x.warmup));
    if (!ex || !done.length) return [];
    const top = done.reduce((a, b) => (b.kg * (1 + b.reps / 30) > a.kg * (1 + a.reps / 30) ? b : a));
    const value = ex.timed ? `${top.reps} s` : top.kg > 0 && !ex.assisted ? `${fmtKg(top.kg)} kg × ${top.reps}` : `${top.reps} marta`;
    return [{ name: ex.name, value, hot: prIds.has(exId) }];
  });
  const started = new Date(log.startedAt);
  const card = {
    kind: 'workout' as const,
    title: log.title,
    date: `${started.getDate()} ${MONTHS[started.getMonth()]} · ${DAYS[(started.getDay() + 6) % 7]}`,
    muscles: [...new Set(prim.map((m) => MUSCLES[m].name))].slice(0, 4).join(' · '),
    stats: [
      ['Vaqt', fmtDuration(log.durationMin)],
      ['Setlar', String(sets)],
      ['Ko‘tarildi', `${Math.round(vol).toLocaleString('ru-RU')} kg`],
      ['Rekordlar', String(prs.length)],
    ] as [string, string][],
    rows: [...bestRows.filter((r) => r.hot), ...bestRows.filter((r) => !r.hot)].slice(0, 6),
    rowsTitle: prs.length ? 'Rekordlar va eng yaxshi setlar' : 'Eng yaxshi setlar',
  };
  // ulashish oynasidagi yutuqlar: rekord, jami kg, ketma-ket haftalar — eng yaxshisi birinchi
  const heroes = workoutHeroes(log, logs, prs, streak, profile, `${started.getDate()}-${MONTHS[started.getMonth()]}`, isoDate(started) === t.dateKey);
  const shareText = `GYMbos: «${log.title}» — ${fmtDuration(log.durationMin)}, ${sets} set, ${Math.round(vol).toLocaleString('ru-RU')} kg${prs.length ? `, ${prs.length} ta yangi rekord` : ''}. Men bilan mashq qil!`;

  // bugungi mashg'ulot bo'lsa — keyingi kun va shu haftaning nuqtalari (tarixdan ochilgan eski mashg'ulotda yo'q)
  const isToday = isoDate(started) === t.dateKey;
  const next = isToday && t.nextDay ? ` Keyingisi ${DAYS[t.nextDay.weekday].toLowerCase()} kuni.` : '';
  const exIds = log.exercises.map((e) => e.exerciseId);
  const ownDay = t.days.find((d) => d.id === log.dayId);

  if (step === 2 && up)
    return (
      <div className="page no-tab yk yk-lv">
        <div className="yk-grow" />
        <svg className="yk-plate" role="img" aria-label={`Yangi daraja: ${up.rank}`} width="176" height="176" viewBox="0 0 176 176">
          <circle cx="88" cy="88" r="84" fill={up.plate} />
          <circle cx="88" cy="88" r="66" fill="none" stroke="rgba(11, 11, 12, 0.2)" strokeWidth="5" />
          <circle cx="88" cy="88" r="36" fill="rgba(11, 11, 12, 0.2)" />
          <circle cx="88" cy="88" r="15" fill="var(--bg)" />
        </svg>
        <div>
          <span className="yk-lv-sub">{up.lift}, yangi daraja</span>
          <h1 className="yk-lv-name">{up.rank}</h1>
        </div>
        {up.next && (
          <section className="yk-card yk-goal">
            <span className="yk-goal-h">
              <b>Keyingisi: {up.next.name}</b>
              <span className="num">{up.next.goal}</span>
            </span>
            <span className="mx-track" role="img" aria-label={`Keyingi darajagacha ${Math.round(up.next.progress * 100)}%`}>
              <i style={{ width: `${Math.max(4, Math.round(up.next.progress * 100))}%` }} />
            </span>
            <span className="yk-goal-t">{up.next.text}</span>
          </section>
        )}
        <div className="yk-grow" />
        <div className="yk-btns">
          <Link to="/" replace className="qk-start">
            Bosh sahifa
          </Link>
          <button className="yk-sec" onClick={() => setStep(1)}>
            Natijaga qaytish
          </button>
        </div>
      </div>
    );

  return (
    <div className="page no-tab yk">
      <span className="yk-ok" aria-hidden="true">
        <Icon name="check" size={34} />
      </span>
      <div className="yk-head">
        <h1>Barakalla{profile.name ? `, ${profile.name}` : ''}!</h1>
        <p>
          {isNamedDay(ownDay) ? quoted(ownDay!.title) : dayTitle(null, exIds)} bajarildi.{next}
        </p>
      </div>

      {/* Internet yo'q yoki bulutga saqlanmadi — setlar telefonda */}
      <NetState className="wo-st" />
      <GoalsAchieved />

      {vol > 0 ? (
        <div className="yk-card yk-big yk-in">
          <p>
            <CountUp value={Math.round(vol)} />
            <span>kg ko‘tardingiz</span>
          </p>
          <small>≈ {cmp.text}</small>
        </div>
      ) : null}
      <div className="yk-two">
        <div className="yk-card yk-in" style={{ animationDelay: '0.2s' }}>
          <b className="num">{sets}</b>
          <span>set bajarildi</span>
        </div>
        <div className="yk-card yk-in" style={{ animationDelay: '0.28s' }}>
          <b className="num">{Math.max(1, Math.round(log.durationMin))}</b>
          <span>daqiqa</span>
        </div>
      </div>

      {isToday && (
        <section className="yk-card yk-week yk-in" style={{ animationDelay: '0.36s' }} aria-label="Bu hafta">
          <b>
            Bu hafta {t.weekLogs.length} / {profile.daysPerWeek}
            {streak > 1 ? ` · ${streak} hafta ketma-ket` : ''}
          </b>
          <div className="yk-dots">
            {DAYS_SHORT.map((d, i) => {
              const planned = t.days.find((x) => x.weekday === i);
              const state = dotState(t, i);
              const done = state === 'done';
              return (
                <span key={d} className={state} aria-label={`${DAYS[i]}: ${done ? 'bajarildi' : state === 'missed' ? 'o‘tkazib yuborilgan' : state === 'planned' ? 'reja' : planned && t.doneAt.has(planned.id) ? 'boshqa kuni bajarildi' : 'dam olish'}`}>
                  {d}
                  <i>{done && <Icon name="check" size={20} />}</i>
                </span>
              );
            })}
          </div>
        </section>
      )}

      {prs.length > 0 && (
        <section className="yk-card yk-list">
          <b className="pr-mark">
            <Icon name="trophy" size={20} />
            {prs.length > 1 ? `${prs.length} ta yangi rekord` : 'Yangi rekord'}
          </b>
          {prs.map((p, i) => (
            <div key={i} className="yk-row yk-pr">
              <span>
                {EXERCISE_MAP[p.exerciseId] && <ExerciseThumb ex={EXERCISE_MAP[p.exerciseId]} size={36} />}
                <span className="ellipsis">{EXERCISE_MAP[p.exerciseId]?.name}</span>
              </span>
              <span className="num">
                {fmtKg(p.kg).replace('.', ',')} kg × {p.reps}
              </span>
            </div>
          ))}
        </section>
      )}

      {newAch.length > 0 && (
        <section className="yk-card yk-list">
          <b>Yangi yutuq</b>
          {newAch.slice(0, 3).map((a) => (
            <div key={a.id} className="row gap-12">
              <AchBadge a={a} size={44} />
              <div style={{ minWidth: 0 }}>
                <div className="strong">{a.title}</div>
                <div className="small muted">{a.desc}</div>
              </div>
            </div>
          ))}
          {newAch.length > 3 && (
            <Link to="/progress" className="small strong yk-more">
              Yana {newAch.length - 3} ta yutuq — barchasini ko‘rish
            </Link>
          )}
        </section>
      )}

      <div className="fold-list">
        <Fold icon={<Icon name="list" size={18} />} title="Mashg‘ulot tafsiloti" hint={`${log.exercises.length} ta mashq · ishlagan mushaklar`}>
          <div className="stack gap-12">
            <BodyMap2D primary={prim} secondary={sec} height={180} />
            {log.exercises.map((e, i) => {
              const ex = EXERCISE_MAP[e.exerciseId];
              return (
                <div key={i} className="row between gap-12 small">
                  <span className="strong ellipsis">{ex?.name}</span>
                  <span className="muted num" style={{ flex: 'none' }}>
                    {e.sets.map((s) => (s.kg ? `${fmtKg(s.kg).replace('.', ',')}×${s.reps}` : `${s.reps}`)).join(' · ')}
                  </span>
                </div>
              );
            })}
          </div>
        </Fold>
      </div>

      <button className="yk-sec" onClick={() => setShareOpen(true)}>
        <Icon name="share" size={18} /> Do‘stlarga ulashish
      </button>
      {/* faqat hozirgina tugatilgan mashg'ulot (eski mashg'ulot ochilganda lentaga chiqib ketmaydi) */}
      {fresh && <AutoPost logId={log.id} card={card} />}

      <div className="qk-go">
        {/* tarixdan ochilgan eski mashg'ulot: kelgan sahifaga qaytadi (daraja oynasi faqat hozirgina tugatilganda) */}
        <button className="qk-start" onClick={() => (!fresh ? (loc.key !== 'default' ? nav(-1) : nav('/', { replace: true })) : up ? setStep(2) : nav('/', { replace: true }))}>
          {fresh ? 'Davom etish' : 'Orqaga'}
        </button>
      </div>
      <ShareSheet open={shareOpen} onClose={() => setShareOpen(false)} card={card} heroes={heroes} text={shareText} filename={`gymbos-${log.startedAt.slice(0, 10)}.png`} feedId={log.id} />
    </div>
  );
}

/** Ko‘tarilgan kg 1 soniyada 0 dan sanab chiqadi (ease-out); reduced-motion da darhol. Ekran o‘quvchiga — yakuniy son */
function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = usePrefersReducedMotion();
  const fmt = (n: number) => Math.round(n).toLocaleString('ru-RU');
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced) {
      el.textContent = fmt(value);
      return;
    }
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / 1000);
      el.textContent = fmt(value * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, reduced]);
  return (
    <>
      <span ref={ref} className="yk-num num" aria-hidden="true">
        {reduced ? fmt(value) : '0'}
      </span>
      <span className="sr-only">{fmt(value)}</span>
    </>
  );
}

/** Kirgan (yoki Telegram Serverless) va sozlamada o'chirilmagan bo'lsa — natija do'stlar lentasiga (bir marta) */
function AutoPost({ logId, card }: { logId: string; card: FeedCard }) {
  const account = useStore((s) => s.account);
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!account && !serverless()) return;
    autoPostWorkout(logId, card)
      .then((ok) => setDone(ok))
      .catch(() => null);
    // kartochka shu mashg'ulot uchun bir marta yuboriladi
  }, [logId, !!account]);
  if (!done) return null;
  return (
    <p className="small mt-8" role="status" style={{ textAlign: 'center' }}>
      <Link to="/friends" className="accent-text strong">
        Do‘stlar lentasiga chiqdi <Icon name="right" size={16} className="ico-inline" />
      </Link>
    </p>
  );
}
