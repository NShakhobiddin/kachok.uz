import { motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useLocation } from 'react-router-dom';
import { Barbell, PlateBadge } from '../components/Barbell';
import { BodyMap2D } from '../components/BodyMap2D';
import { ShareSheet } from '../components/ShareSheet';
import { autoPostWorkout, serverless } from '../api/social';
import { GoalsAchieved } from '../components/Goals';
import type { CardData } from '../lib/shareCard';
import { Icon } from '../components/ui/Icon';
import { MUSCLES } from '../data/catalog';
import { EXERCISE_MAP } from '../data/exercises';
import { ACHIEVEMENTS, finishMessage } from '../data/motivation';
import { LESSONS } from '../data/lessons';
import { fmtKg } from '../engine/progression';
import { allPRs, detectPRs, logSets, logVolume, totals, volumeComparison, weekStreak } from '../engine/stats';
import { DAYS, MONTHS, fmtDuration } from '../lib/date';
import { useStore } from '../store/useStore';
import type { MuscleId } from '../types';
import { NetState } from '../components/States';

const PLATE_VAR: Record<string, string> = { red: 'var(--plate-red)', blue: 'var(--plate-blue)', yellow: 'var(--plate-yellow)', green: 'var(--plate-green)', white: 'var(--plate-white)' };

export default function Summary() {
  const { id } = useParams();
  const fresh = !!(useLocation().state as { fresh?: boolean } | null)?.fresh;
  const logs = useStore((s) => s.logs);
  const profile = useStore((s) => s.profile)!;
  const seen = useStore((s) => s.seenAchievements);
  const markAchievements = useStore((s) => s.markAchievements);
  const lessonsDone = useStore((s) => s.lessonsDone);
  const [shareOpen, setShareOpen] = useState(false);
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
  const finishedCount = logs.filter((l) => l.finishedAt).length;
  const streak = useMemo(() => weekStreak(logs, profile.daysPerWeek), [logs, profile.daysPerWeek]);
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
  const msg = finishMessage(prs.length, finishedCount, streak);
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
  const shareText = `GYMbos: «${log.title}» — ${fmtDuration(log.durationMin)}, ${sets} set, ${Math.round(vol).toLocaleString('ru-RU')} kg${prs.length ? `, ${prs.length} ta yangi rekord` : ''}. Men bilan mashq qil!`;

  return (
    <div className="page no-tab">
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', damping: 20 }} className="stack gap-8" style={{ marginTop: 18 }}>
        <span className="eyebrow">{log.title}</span>
        <h1 className="display" style={{ fontSize: 50 }}>
          {msg.title}
        </h1>
        <p className="muted" style={{ fontSize: 16 }}>
          {msg.text}
        </p>
      </motion.div>

      {/* Internet yo'q yoki bulutga saqlanmadi — setlar telefonda */}
      <NetState className="wo-st" />

      <GoalsAchieved />

      <div className="mt-16">
        <Barbell plates={log.exercises.map(() => ({ progress: 1 }))} />
      </div>

      <div className="grid-2 mt-16">
        <Stat label="Vaqt" value={fmtDuration(log.durationMin)} />
        <Stat label="Setlar" value={String(sets)} />
        <Stat label="Ko‘tarilgan og‘irlik" value={`${Math.round(vol).toLocaleString('ru-RU')} kg`} sub={vol > 0 ? `≈ ${cmp.text}` : undefined} />
        <Stat label="Rekordlar" value={String(prs.length)} accent={prs.length > 0} />
      </div>

      {prs.length > 0 && (
        <section className="section">
          <div className="section-head">
            <h2>Yangi rekordlar</h2>
          </div>
          <div className="stack gap-8">
            {prs.map((p, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.15 }} className="card tight row gap-12">
                <PlateBadge color="var(--plate-yellow)" size={44}>
                  <Icon name="trophy" size={16} style={{ color: '#0b0e12' }} />
                </PlateBadge>
                <div className="grow">
                  <div className="strong">{EXERCISE_MAP[p.exerciseId]?.name}</div>
                  <div className="small muted num">
                    {fmtKg(p.kg)} kg × {p.reps} · {p.kind === 'weight' ? 'eng og‘ir vazn' : `1 martalik maksimum ≈ ${fmtKg(p.value)} kg`}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {newAch.length > 0 && (
        <section className="section">
          <div className="section-head">
            <h2>Yangi yutuq</h2>
          </div>
          <div className="stack gap-8">
            {newAch.slice(0, 3).map((a) => (
              <motion.div key={a.id} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', delay: 0.4 }} className="card tight row gap-12">
                <PlateBadge color={PLATE_VAR[a.plate]} size={48} />
                <div>
                  <div className="strong">{a.title}</div>
                  <div className="small muted">{a.desc}</div>
                </div>
              </motion.div>
            ))}
            {newAch.length > 3 && (
              <Link to="/progress" className="small strong" style={{ textAlign: 'center', padding: 6 }}>
                Yana {newAch.length - 3} ta yutuq — barchasini ko‘rish
              </Link>
            )}
          </div>
        </section>
      )}

      <section className="section">
        <div className="section-head">
          <h2>Ishlagan mushaklar</h2>
        </div>
        <div className="card">
          <BodyMap2D primary={prim} secondary={sec} height={200} />
        </div>
      </section>

      <section className="section">
        <div className="card stack gap-8">
          {log.exercises.map((e, i) => {
            const ex = EXERCISE_MAP[e.exerciseId];
            return (
              <div key={i} className="row between gap-12 small">
                <span className="strong ellipsis">{ex?.name}</span>
                <span className="muted num" style={{ flex: 'none' }}>
                  {e.sets.map((s) => (s.kg ? `${fmtKg(s.kg)}×${s.reps}` : `${s.reps}`)).join(' · ')}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <div className="row gap-8 mt-24">
        <button className="btn btn-secondary grow" onClick={() => setShareOpen(true)}>
          <Icon name="share" size={18} /> Do‘stlarga
        </button>
        <Link to="/" className="btn btn-primary grow">
          Bosh sahifa
        </Link>
      </div>
      <ShareSheet open={shareOpen} onClose={() => setShareOpen(false)} card={card} text={shareText} filename={`gymbos-${log.startedAt.slice(0, 10)}.png`} feedId={log.id} />
      {/* faqat hozirgina tugatilgan mashg'ulot (eski mashg'ulot ochilganda lentaga chiqib ketmaydi) */}
      {fresh && <AutoPost logId={log.id} card={card} />}
      <p className="small faint mt-16" style={{ textAlign: 'center' }}>
        Endi: oqsilli ovqat, suv va 7–9 soat uyqu.
      </p>
    </div>
  );
}

function Stat({ label, value, sub, accent }: { label: string; value: string; sub?: string; accent?: boolean }) {
  return (
    <div className="card tight stack gap-4" style={accent ? { borderColor: 'var(--yellow)', background: 'var(--yellow-soft)' } : undefined}>
      <span className="small muted">{label}</span>
      <span style={{ fontSize: 24, fontWeight: 800 }}>{value}</span>
      {sub && <span className="tiny faint">{sub}</span>}
    </div>
  );
}

/** Kirgan (yoki Telegram Serverless) va sozlamada o'chirilmagan bo'lsa — natija do'stlar lentasiga (bir marta) */
function AutoPost({ logId, card }: { logId: string; card: CardData }) {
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
        Do‘stlar lentasiga chiqdi ›
      </Link>
    </p>
  );
}
