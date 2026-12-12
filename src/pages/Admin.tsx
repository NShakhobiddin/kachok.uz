// Admin: serversiz analitika (tgcloud/endpoints/admin.js). Faqat ADMIN_TG_IDS dagilar ko'radi; botda /admin buyrug'i ochadi.
// Ochilganda — oddiy: 4 ta asosiy raqam va xulosalar; batafsil ko'rsatkichlar yig'ilgan bo'limlarda.
// Bo'limlar: Asosiy · Foydalanuvchilar (to'liq profil) · Auditoriya · Tugmalar · Jurnal · Hisobotlar (Excel fayllar botga).
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { ColumnChart } from '../components/charts';
import { Icon, type IconName } from '../components/ui/Icon';
import { ApiError } from '../api/client';
import { scall, serverless } from '../api/serverless';
import { useBack } from '../lib/useBack';
import './admin.css';

type Tab = 'home' | 'users' | 'audience' | 'buttons' | 'log' | 'reports';
const TABS: [Tab, string][] = [
  ['home', 'Asosiy'],
  ['users', 'Foydalanuvchilar'],
  ['audience', 'Auditoriya'],
  ['buttons', 'Tugmalar'],
  ['log', 'Jurnal'],
  ['reports', 'Hisobotlar'],
];
const RANGES = [7, 30, 90] as const;

/** Event nomlari o'zbekcha */
export const EVENT_LABELS: Record<string, string> = {
  app_open: 'Ilovani ochdi',
  screen_view: 'Ekranni ko‘rdi',
  button_click: 'Tugmani bosdi (ilova)',
  workout_started: 'Mashg‘ulotni boshladi',
  workout_completed: 'Mashg‘ulotni tugatdi',
  program_created: 'Dastur tuzdi',
  program_regenerated: 'Dasturni qayta tuzdi',
  food_logged: 'Ovqat yozdi',
  lesson_completed: 'Darsni tugatdi',
  goal_set: 'Maqsad qo‘ydi',
  goal_updated: 'Maqsadni o‘zgartirdi',
  set_created: 'O‘z to‘plamini tuzdi',
  stretch_completed: 'Cho‘zilish qildi',
  account_registered: 'Akkaunt ochdi',
  friend_added: 'Do‘st qo‘shdi',
  bot_start: 'Botni boshladi (/start)',
  bot_command: 'Botga buyruq',
  bot_button: 'Tugmani bosdi (bot)',
  bot_message: 'Botga yozdi',
  bot_contact_shared: 'Raqamini berdi',
  bot_blocked: 'Botni blokladi',
  bot_reminder_sent: 'Eslatma yuborildi',
  crm_message_sent: 'Admin xabar yubordi',
};
const evLabel = (n: string) => EVENT_LABELS[n] ?? n;
const SOURCE_LABELS: Record<string, string> = { togridan: 'To‘g‘ridan-to‘g‘ri', dost_taklifi: 'Do‘st taklifi', 'nomaʼlum': 'Noma’lum', '': 'Noma’lum' };
const srcLabel = (s: string) => SOURCE_LABELS[s] ?? s;
const STAGE: Record<string, [string, string]> = {
  active: ['Mashq qilyapti', 'ok'],
  inactive: ['To‘xtagan', 'warn'],
  churned: ['Ketgan', 'bad'],
  new: ['Hali mashq qilmagan', ''],
};

const fmtDay = (d: string) => `${d.slice(8, 10)}.${d.slice(5, 7)}`;
const fmtTime = (ms: number) => {
  const d = new Date(ms);
  return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};
const fmtDate = (ms: number | null) => (ms ? fmtTime(ms).slice(0, 5) + '.' + new Date(ms).getFullYear() : '—');
const ago = (ms: number | null) => {
  if (!ms) return '—';
  const d = Math.floor((Date.now() - ms) / 864e5);
  return d <= 0 ? 'bugun' : d === 1 ? 'kecha' : `${d} kun oldin`;
};
const n0 = (v: number | null | undefined) => (v == null ? '—' : v.toLocaleString('ru-RU'));

/** Kunlik qatorni grafik ustunlariga: 7–30 kun — kunlik (har 5-kun yozuvi), 90 — haftalik yig'indi */
export function toColumns(days: string[], values: number[]) {
  if (days.length <= 31) {
    const step = days.length <= 7 ? 1 : 5;
    return days.map((d, i) => ({ label: i % step === 0 || i === days.length - 1 ? fmtDay(d).slice(0, 2) : '', value: values[i] ?? 0, note: fmtDay(d) }));
  }
  const out: { label: string; value: number; note: string }[] = [];
  for (let i = 0; i < days.length; i += 7) {
    const v = values.slice(i, i + 7).reduce((a, b) => a + b, 0);
    out.push({ label: out.length % 2 === 0 ? fmtDay(days[i]) : '', value: v, note: `${fmtDay(days[i])} haftasi` });
  }
  return out;
}

function useAdmin<T>(input: Record<string, unknown> | null) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [forbidden, setForbidden] = useState(false);
  const key = JSON.stringify(input);
  const load = useCallback(() => {
    if (!input) return;
    setError(null);
    scall<T>('admin', input)
      .then(setData)
      .catch((e: unknown) => {
        if (e instanceof ApiError && e.code === 'FORBIDDEN') setForbidden(true);
        setError(e instanceof ApiError ? e.message : 'Yuklab bo‘lmadi');
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  useEffect(load, [load]);
  return { data, error, forbidden, reload: load };
}

function Delta({ cur, prev, hint }: { cur: number; prev: number; hint: string }) {
  if (!prev) return <span className="tiny faint">{cur ? 'yangi' : hint}</span>;
  const d = Math.round(((cur - prev) / prev) * 100);
  if (d === 0) return <span className="tiny faint">o‘zgarmadi</span>;
  return (
    <span className={`adm-delta ${d > 0 ? 'up' : 'down'}`}>
      {d > 0 ? '↑' : '↓'} {Math.abs(d)}% <span className="faint" style={{ fontWeight: 400 }}>{hint}</span>
    </span>
  );
}

function Kpi({ label, value, children }: { label: string; value: string | number; children?: React.ReactNode }) {
  return (
    <div className="adm-kpi">
      <span>{label}</span>
      <b>{value}</b>
      {children}
    </div>
  );
}

function Bar({ pct }: { pct: number }) {
  return (
    <div className="adm-bar">
      <i style={{ width: `${Math.max(pct > 0 ? 2 : 0, Math.min(100, pct))}%` }} />
    </div>
  );
}

function Loading({ error }: { error: string | null }) {
  return <p className={`small mt-16 ${error ? '' : 'muted'}`}>{error ?? 'Yuklanmoqda…'}</p>;
}

function Fold({ title, children, open }: { title: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details className="adm-details" open={open}>
      <summary>{title}</summary>
      <div className="stack gap-8">{children}</div>
    </details>
  );
}

function RangeChips({ days, setDays }: { days: number; setDays: (d: number) => void }) {
  return (
    <div className="adm-chips">
      {RANGES.map((d) => (
        <button key={d} className={`chip ${days === d ? 'on' : ''}`} onClick={() => setDays(d)}>
          {d} kun
        </button>
      ))}
    </div>
  );
}

function BarList({ rows, empty = 'Ma’lumot yo‘q' }: { rows: { label: string; count: number; pct: number }[]; empty?: string }) {
  if (!rows.length) return <span className="small muted">{empty}</span>;
  return (
    <>
      {rows.map((r) => (
        <div key={r.label} className="adm-row">
          <span className="small ellipsis">{r.label}</span>
          <span className="adm-num small">
            {r.count} <span className="faint">· {r.pct}%</span>
          </span>
          <Bar pct={r.pct} />
        </div>
      ))}
    </>
  );
}

// ---- Asosiy ------------------------------------------------------------------------------------------

type Insight = { tone: 'ok' | 'warn' | 'bad' | 'info'; text: string; action?: string };
type Overview = {
  kpi: { active: number; activePrev: number; dau: number; dauPrev: number; wau: number; mau: number; stickiness: number; newUsers: number; newPrev: number; workouts: number; workoutsPrev: number };
  insights: Insight[];
  series: { day: string; active: number; app: number; bot: number; new: number; workouts: number }[];
  sources: { source: string; users: number; app: number; registered: number; trained: number; conversion: number }[];
  funnel: { label: string; count: number; pct: number }[];
  retention: { week: string; size: number; cells: (number | null)[] }[];
  heatmap: { weekdays: string[]; rows: number[][]; peakHour: number | null };
  stages: { total: number; active: number; atRisk: number; churned: number; noWorkout: number; blocked: number };
  topEvents: { name: string; count: number }[];
};
const TONE_ICON: Record<Insight['tone'], IconName> = { ok: 'check', warn: 'alert', bad: 'trendDown', info: 'bulb' };

function HomeTab({ openUsers }: { openUsers: (seg: string) => void }) {
  const [days, setDays] = useState<number>(7);
  const { data: o, error } = useAdmin<Overview>({ view: 'overview', days });
  if (!o) return <Loading error={error} />;
  const ds = o.series.map((s) => s.day);
  const heatMax = Math.max(1, ...o.heatmap.rows.flat());
  const per = `oldingi ${days} kunga`;
  return (
    <div className="stack gap-12 mt-12">
      <RangeChips days={days} setDays={setDays} />
      <div className="adm-kpis">
        <Kpi label={`Faol foydalanuvchilar (${days} kun)`} value={o.kpi.active}>
          <Delta cur={o.kpi.active} prev={o.kpi.activePrev} hint={per} />
        </Kpi>
        <Kpi label="Yangi" value={o.kpi.newUsers}>
          <Delta cur={o.kpi.newUsers} prev={o.kpi.newPrev} hint={per} />
        </Kpi>
        <Kpi label="Mashg‘ulotlar" value={o.kpi.workouts}>
          <Delta cur={o.kpi.workouts} prev={o.kpi.workoutsPrev} hint={per} />
        </Kpi>
        <Kpi label="Bugun faol" value={o.kpi.dau}>
          <Delta cur={o.kpi.dau} prev={o.kpi.dauPrev} hint="kechaga" />
        </Kpi>
      </div>

      <div className="card">
        <span className="strong small">Xulosalar</span>
        {o.insights.length === 0 && <p className="small muted mt-8">Hozircha xulosa uchun ma’lumot kam — bir necha kundan keyin ko‘rinadi.</p>}
        {o.insights.map((i) => (
          <div key={i.text} className="adm-insight">
            <b className={`t-${i.tone}`} aria-hidden>
              <Icon name={TONE_ICON[i.tone]} size={18} />
            </b>
            <div className="stack">
              <span className="small">{i.text}</span>
              {i.action && (
                <button style={{ textAlign: 'left' }} onClick={() => openUsers(i.action!)} data-track="Admin: xulosadan ro‘yxat">
                  Ro‘yxatni ochish →
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="card stack gap-8">
        <span className="strong small">Har kuni nechta odam faol</span>
        <ColumnChart data={toColumns(ds, o.series.map((s) => s.active))} label="Kunlik faol foydalanuvchilar" />
      </div>

      <div className="card stack gap-8">
        <span className="strong small">Mijozlar holati · {o.stages.total} kishi</span>
        <div className="adm-chips adm-wrap">
          <button className="chip" onClick={() => openUsers('active')}>Mashq qilyapti · {o.stages.active}</button>
          <button className="chip" onClick={() => openUsers('inactive')}>To‘xtagan · {o.stages.atRisk}</button>
          <button className="chip" onClick={() => openUsers('churned')}>Ketgan · {o.stages.churned}</button>
          <button className="chip" onClick={() => openUsers('new')}>Hali mashq qilmagan · {o.stages.noWorkout}</button>
          {o.stages.blocked > 0 && <button className="chip" onClick={() => openUsers('blocked')}>Bloklagan · {o.stages.blocked}</button>}
        </div>
      </div>

      <span className="tiny faint mt-8">Batafsil</span>
      <Fold title="Yangi foydalanuvchilar va mashg‘ulotlar">
        <span className="strong tiny">Yangi foydalanuvchilar</span>
        <ColumnChart data={toColumns(ds, o.series.map((s) => s.new))} label="Yangi foydalanuvchilar" />
        <span className="strong tiny">Tugatilgan mashg‘ulotlar</span>
        <ColumnChart data={toColumns(ds, o.series.map((s) => s.workouts))} label="Mashg‘ulotlar" />
        <span className="tiny faint">Hafta/oy faol: {o.kpi.wau} / {o.kpi.mau} · qaytib kelish (kunlik ÷ oylik): {o.kpi.stickiness}%</span>
      </Fold>
      <Fold title="Voronka: yangidan muntazamgacha">
        {o.funnel.map((f) => (
          <div key={f.label} className="adm-row">
            <span className="small">{f.label}</span>
            <span className="adm-num small">
              {f.count} <span className="faint">· {f.pct}%</span>
            </span>
            <Bar pct={f.pct} />
          </div>
        ))}
        <span className="tiny faint">Davr ichida kelganlar: necha foizi keyingi qadamga o‘tgan.</span>
      </Fold>
      <Fold title="Qayerdan kelishdi">
        {o.sources.length === 0 && <span className="small muted">Bu davrda yangi foydalanuvchi yo‘q</span>}
        {o.sources.map((s) => (
          <div key={s.source} className="adm-row">
            <span className="small ellipsis">{srcLabel(s.source)}</span>
            <span className="adm-num small">
              {s.users} <span className="faint">· {s.conversion}% mashq qildi</span>
            </span>
          </div>
        ))}
      </Fold>
      <Fold title="Qachon faol (hafta kuni × soat)">
        <div className="adm-heat" role="img" aria-label="Soatlar bo‘yicha faollik">
          <span />
          {Array.from({ length: 24 }, (_, h) => (
            <span key={h}>{h % 6 === 0 ? h : ''}</span>
          ))}
          {o.heatmap.rows.map((row, d) => [
            <span key={`d${d}`}>{o.heatmap.weekdays[d]}</span>,
            ...row.map((v, h) => <i key={`${d}-${h}`} title={`${o.heatmap.weekdays[d]} ${h}:00 — ${v}`} style={{ background: v ? `color-mix(in srgb, var(--accent) ${Math.round((v / heatMax) * 100)}%, var(--surface-3))` : undefined }} />),
          ])}
        </div>
        {o.heatmap.peakHour !== null && <span className="tiny faint">Eng faol soat: {o.heatmap.peakHour}:00–{o.heatmap.peakHour + 1}:00</span>}
      </Fold>
      <Fold title="Qaytib kelish (haftalik guruhlar)">
        <div className="adm-scroll">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Hafta</th>
                <th>Kishi</th>
                {Array.from({ length: 8 }, (_, i) => (
                  <th key={i}>{i}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {o.retention.map((r) => (
                <tr key={r.week}>
                  <td>{fmtDay(r.week)}</td>
                  <td>{r.size}</td>
                  {Array.from({ length: 8 }, (_, i) => {
                    const c = r.cells[i];
                    return (
                      <td key={i} style={c != null && r.size ? { background: `color-mix(in srgb, var(--accent) ${Math.round(c * 0.6)}%, transparent)` } : undefined}>
                        {c != null && r.size ? `${c}%` : ''}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <span className="tiny faint">Qator — o‘sha haftada kelganlar; ustun — necha haftadan keyin qaytganlar foizi.</span>
      </Fold>
      <Fold title="Barcha harakatlar">
        <EventsList days={days} />
      </Fold>
    </div>
  );
}

type EventsData = { total: number; events: { name: string; channel: string; count: number; users: number; share: number }[] };
type EventDetail = { name: string; days: string[]; values: number[]; hours: number[]; users: number; properties: { key: string; top: [string, number][] }[] };

function EventsList({ days }: { days: number }) {
  const { data, error } = useAdmin<EventsData>({ view: 'events', days });
  const [sel, setSel] = useState<string | null>(null);
  const detail = useAdmin<EventDetail>(sel ? { view: 'event', name: sel, days } : null);
  if (!data) return <Loading error={error} />;
  const max = Math.max(1, ...data.events.map((e) => e.count));
  return (
    <>
      {sel && (
        <div className="card tight stack gap-8">
          <div className="row between">
            <span className="strong small">{evLabel(sel)}</span>
            <button className="btn btn-ghost btn-xs" onClick={() => setSel(null)}>
              Yopish
            </button>
          </div>
          {!detail.data || detail.data.name !== sel ? (
            <Loading error={detail.error} />
          ) : (
            <>
              <span className="tiny faint">{detail.data.users} kishi</span>
              <ColumnChart data={toColumns(detail.data.days, detail.data.values)} label="Kunma-kun" />
              <ColumnChart data={detail.data.hours.map((v, h) => ({ label: h % 6 === 0 ? String(h) : '', value: v, note: `${h}:00` }))} label="Soatlar" height={110} />
              {detail.data.properties.map((p) => (
                <div key={p.key} className="stack gap-4">
                  <span className="strong tiny">{p.key}</span>
                  {p.top.map(([v, n]) => (
                    <div key={v} className="row between tiny">
                      <span className="ellipsis">{v}</span>
                      <span className="adm-num">{n}</span>
                    </div>
                  ))}
                </div>
              ))}
            </>
          )}
        </div>
      )}
      {data.events.map((e) => (
        <button key={`${e.name}|${e.channel}`} className="adm-row" style={{ textAlign: 'left', width: '100%' }} onClick={() => setSel(e.name)} data-track="Admin: harakat tafsiloti">
          <span className="small ellipsis">
            {evLabel(e.name)} <span className="faint">· {e.channel === 'bot' ? 'bot' : 'ilova'}</span>
          </span>
          <span className="adm-num small">
            {e.count} <span className="faint">· {e.users} kishi</span>
          </span>
          <Bar pct={(e.count / max) * 100} />
        </button>
      ))}
    </>
  );
}

// ---- Foydalanuvchilar ------------------------------------------------------------------------------

type Person = {
  tgId: number; name: string; username: string | null; phone: string | null; registered: boolean; registeredAt: number | null; source: string;
  firstSeen: number | null; lastSeen: number | null; activeDays30: number; workouts: number; firstWorkout: number | null; lastWorkout: number | null;
  daysSinceWorkout: number | null; minutes: number; sets: number; volume: number; prs: number; foods: number; foodDays: number; kcalAvg: number | null;
  lessons: number; friends: number; posts: number; reminders: boolean; remindHour: number | null; blocked: boolean; goal: string | null; level: string | null;
  daysPerWeek: number | null; sessionMin: number | null; sex: string | null; age: number | null; heightCm: number | null; weightStart: number | null;
  weightNow: number | null; platform: string | null; language: string | null; stage: string;
};
const SEGMENTS: [string, string][] = [
  ['inactive', 'To‘xtaganlar'],
  ['new', 'Hali mashq qilmagan'],
  ['active', 'Mashq qilyapti'],
  ['churned', 'Ketganlar'],
  ['registered', 'Ro‘yxatdan o‘tgan'],
  ['blocked', 'Bloklagan'],
  ['all', 'Hammasi'],
];
const TEMPLATES: Record<string, string> = {
  inactive: 'Salom, {name}! Ancha vaqtdan beri mashg‘ulot yo‘q 💪 Bugungi rejangiz tayyor — ilovani oching va birinchi setni boshlang. Qisqa mashg‘ulot ham hisobga kiradi!',
  new: 'Salom, {name}! Sizga moslangan haftalik reja tayyor 💪 Ilovani oching va birinchi mashg‘ulotni boshlang — har setda vazn bo‘yicha maslahat beramiz.',
  churned: 'Salom, {name}! Sizni yana zalda ko‘rishni istaymiz 💪 Yangi haftalik reja tayyor — ilovani ochib, bitta qisqa mashg‘ulotdan boshlang.',
};

function StageBadge({ p }: { p: Person }) {
  if (p.blocked) return <span className="adm-badge bad">blok</span>;
  if (p.stage === 'inactive' || p.stage === 'churned') return <span className={`adm-badge ${STAGE[p.stage][1]}`}>{p.daysSinceWorkout} kun</span>;
  const [label, tone] = STAGE[p.stage] ?? ['', ''];
  return <span className={`adm-badge ${tone}`}>{p.stage === 'active' ? 'faol' : p.stage === 'new' ? 'yangi' : label}</span>;
}

function Compose({ ids, segment, onDone }: { ids: number[]; segment: string; onDone: () => void }) {
  const [text, setText] = useState(TEMPLATES[segment] ?? 'Salom, {name}! ');
  const [busy, setBusy] = useState<string | null>(null);
  async function send() {
    const total = { sent: 0, blocked: 0, failed: 0 };
    for (let i = 0; i < ids.length; i += 30) {
      setBusy(`Yuborilmoqda… ${i}/${ids.length}`);
      try {
        const r = await scall<typeof total>('admin', { view: 'send', ids: ids.slice(i, i + 30), text });
        total.sent += r.sent;
        total.blocked += r.blocked;
        total.failed += r.failed;
      } catch (e) {
        setBusy(e instanceof ApiError ? e.message : 'Xato');
        return;
      }
    }
    setBusy(`Yuborildi: ${total.sent}${total.blocked ? ` · bloklagan: ${total.blocked}` : ''}${total.failed ? ` · xato: ${total.failed}` : ''}`);
    onDone();
  }
  return (
    <div className="card stack gap-8">
      <span className="strong small">{ids.length} kishiga bot orqali xabar</span>
      <textarea className="adm-textarea" value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} data-track-ignore />
      <span className="tiny faint">{'{name}'} — ism bilan almashtiriladi. Haftasiga 1–2 tadan ko‘p yubormang: bloklash ko‘payadi.</span>
      <button className="btn btn-primary btn-block" disabled={text.trim().length < 2 || !!busy?.startsWith('Yuborilmoqda')} onClick={send}>
        Yuborish
      </button>
      {busy && <span className="small">{busy}</span>}
    </div>
  );
}

function UsersTab({ segment, setSegment, openUser }: { segment: string; setSegment: (s: string) => void; openUser: (tg: number) => void }) {
  const [q, setQ] = useState('');
  const [query, setQuery] = useState('');
  const [offset, setOffset] = useState(0);
  const { data, error, reload } = useAdmin<{ total: number; users: Person[] }>({ view: 'users', segment, q: query, offset });
  const [picked, setPicked] = useState<Set<number>>(new Set());
  useEffect(() => {
    setPicked(new Set());
    setOffset(0);
  }, [segment, query]);
  const users = useMemo(() => data?.users ?? [], [data]);
  const toggle = (id: number) =>
    setPicked((p) => {
      const n = new Set(p);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  return (
    <div className="stack gap-12 mt-12">
      <div className="adm-chips">
        {SEGMENTS.map(([k, l]) => (
          <button key={k} className={`chip ${segment === k ? 'on' : ''}`} onClick={() => setSegment(k)}>
            {l}
          </button>
        ))}
      </div>
      <form
        className="row gap-8"
        onSubmit={(e) => {
          e.preventDefault();
          setQuery(q);
        }}
      >
        <input className="input" style={{ flex: 1, height: 44 }} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ism, @username, telefon yoki ID" data-track-ignore />
        <button className="btn btn-secondary btn-sm">Qidirish</button>
      </form>
      {!data ? (
        <Loading error={error} />
      ) : (
        <div className="card">
          <div className="row between small">
            <span className="muted">{data.total} kishi</span>
            {users.some((u) => !u.blocked) && (
              <button className="btn btn-ghost btn-xs" onClick={() => setPicked(new Set(users.filter((u) => !u.blocked).map((u) => u.tgId)))}>
                Hammasini tanlash
              </button>
            )}
          </div>
          {users.length === 0 && <p className="small muted mt-8">Hech kim yo‘q</p>}
          {users.map((u) => (
            <div key={u.tgId} className="adm-user">
              <input type="checkbox" aria-label={`Tanlash: ${u.name}`} disabled={u.blocked} checked={picked.has(u.tgId)} onChange={() => toggle(u.tgId)} data-track-ignore />
              <button className="stack gap-2" style={{ textAlign: 'left', minWidth: 0 }} onClick={() => openUser(u.tgId)} data-track="Admin: foydalanuvchi profili">
                <span className="small strong ellipsis">
                  {u.name || `#${u.tgId}`} {u.username && <span className="faint">@{u.username}</span>}
                </span>
                <span className="tiny faint ellipsis">
                  {u.workouts} mashg‘ulot · oxirgisi {ago(u.lastWorkout)} · {srcLabel(u.source)}
                </span>
              </button>
              <StageBadge p={u} />
            </div>
          ))}
          {data.total > 50 && (
            <div className="row between mt-8">
              <button className="btn btn-ghost btn-xs" disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - 50))}>
                ← Oldingi
              </button>
              <span className="tiny faint">
                {offset + 1}–{Math.min(offset + 50, data.total)} / {data.total}
              </span>
              <button className="btn btn-ghost btn-xs" disabled={offset + 50 >= data.total} onClick={() => setOffset(offset + 50)}>
                Keyingi →
              </button>
            </div>
          )}
        </div>
      )}
      {picked.size > 0 && <Compose ids={[...picked]} segment={segment} onDone={() => (setPicked(new Set()), reload())} />}
    </div>
  );
}

type UserDetail = {
  user: Person;
  labels: { stage: string; goal: string | null; level: string | null; sex: string | null; platform: string | null; source: string };
  history: { workouts: { at: number; title: string; minutes: number; exercises: number; sets: number; volume: number }[]; weeks: number[]; weights: { date: string; kg: number }[] };
  log: LogItem[];
};

function KV({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <dl className="adm-kv">
      {rows
        .filter(([, v]) => v !== null && v !== undefined && v !== '' && v !== '—')
        .map(([k, v]) => [<dt key={`k${k}`}>{k}</dt>, <dd key={`v${k}`}>{v}</dd>])}
    </dl>
  );
}

function UserProfile({ tgId, back, showLog }: { tgId: number; back: () => void; showLog: (tg: number) => void }) {
  const { data, error } = useAdmin<UserDetail>({ view: 'user', tgId });
  const [compose, setCompose] = useState(false);
  if (!data) return <Loading error={error} />;
  const { user: p, labels: l, history: h } = data;
  const wDiff = p.weightStart && p.weightNow ? Math.round((p.weightNow - p.weightStart) * 10) / 10 : null;
  return (
    <div className="stack gap-12 mt-12">
      <button className="btn btn-ghost btn-xs" style={{ alignSelf: 'flex-start' }} onClick={back}>
        ← Ro‘yxatga
      </button>
      <div className="card stack gap-8">
        <div className="row between">
          <span className="title ellipsis">{p.name || `#${p.tgId}`}</span>
          <StageBadge p={p} />
        </div>
        <span className="small muted">
          {l.stage}
          {p.lastWorkout ? ` · oxirgi mashg‘ulot ${ago(p.lastWorkout)}` : ''}
        </span>
        <div className="row gap-8 wrap">
          {!p.blocked && (
            <button className="btn btn-primary btn-sm" onClick={() => setCompose(!compose)}>
              <Icon name="mail" size={16} /> Xabar yozish
            </button>
          )}
          {p.username && (
            <a className="btn btn-secondary btn-sm" href={`https://t.me/${p.username}`} target="_blank" rel="noreferrer noopener">
              Telegram
            </a>
          )}
          <button className="btn btn-ghost btn-sm" onClick={() => showLog(p.tgId)}>
            Harakatlari
          </button>
        </div>
      </div>
      {compose && <Compose ids={[p.tgId]} segment={p.stage} onDone={() => setCompose(false)} />}

      <div className="adm-kpis">
        <Kpi label="Mashg‘ulotlar" value={p.workouts} />
        <Kpi label="Faol kunlar (30 kun)" value={p.activeDays30} />
        <Kpi label="Jami vaqt" value={p.minutes ? `${Math.round(p.minutes / 60)} soat` : '—'} />
        <Kpi label="Vazn o‘zgarishi" value={wDiff == null ? '—' : `${wDiff > 0 ? '+' : ''}${wDiff} kg`} />
      </div>

      {h.weeks.some((x) => x > 0) && (
        <div className="card stack gap-8">
          <span className="strong small">Haftasiga mashg‘ulotlar (8 hafta)</span>
          <ColumnChart data={h.weeks.map((v, i) => ({ label: i === 7 ? 'shu' : i % 2 === 0 ? `−${7 - i}` : '', value: v, note: i === 7 ? 'shu hafta' : `${7 - i} hafta oldin` }))} label="Haftalik mashg‘ulotlar" height={120} />
        </div>
      )}

      <Fold title="Shaxsiy ma’lumotlar" open>
        <KV
          rows={[
            ['Telegram ID', p.tgId],
            ['Username', p.username ? `@${p.username}` : null],
            ['Telefon', p.phone ? `+${String(p.phone).replace(/^\+/, '')}` : null],
            ['Ro‘yxatdan o‘tgan', p.registered ? fmtDate(p.registeredAt) : 'yo‘q'],
            ['Qayerdan kelgan', l.source || null],
            ['Birinchi kelgan', fmtDate(p.firstSeen)],
            ['Oxirgi faollik', p.lastSeen ? fmtTime(p.lastSeen) : null],
            ['Qurilma', l.platform],
            ['Til', p.language],
          ]}
        />
      </Fold>
      <Fold title="Mashg‘ulotlar">
        <KV
          rows={[
            ['Jami', p.workouts],
            ['Birinchisi', p.firstWorkout ? fmtDate(p.firstWorkout) : null],
            ['Oxirgisi', p.lastWorkout ? `${fmtTime(p.lastWorkout)} (${ago(p.lastWorkout)})` : null],
            ['Jami daqiqa', p.minutes ? n0(p.minutes) : null],
            ['Setlar', p.sets ? n0(p.sets) : null],
            ['Ko‘tarilgan hajm', p.volume ? `${n0(p.volume)} kg` : null],
            ['Rekordlar', p.prs || null],
          ]}
        />
        {h.workouts.length > 0 && <span className="strong tiny mt-8">Oxirgi mashg‘ulotlar</span>}
        {h.workouts.map((w) => (
          <div key={w.at} className="row between tiny">
            <span className="ellipsis">
              {fmtTime(w.at).slice(0, 5)} · {w.title}
            </span>
            <span className="adm-num">
              {w.minutes} daq · {w.sets} set · {n0(w.volume)} kg
            </span>
          </div>
        ))}
      </Fold>
      <Fold title="Dastur va tana">
        <KV
          rows={[
            ['Maqsad', l.goal],
            ['Daraja', l.level],
            ['Haftasiga', p.daysPerWeek ? `${p.daysPerWeek} kun` : null],
            ['Mashg‘ulot davomiyligi', p.sessionMin ? `${p.sessionMin} daq` : null],
            ['Jins', l.sex],
            ['Yosh', p.age],
            ['Bo‘y', p.heightCm ? `${p.heightCm} sm` : null],
            ['Vazn (boshida → hozir)', p.weightStart ? `${p.weightStart} → ${p.weightNow ?? p.weightStart} kg` : null],
          ]}
        />
        {h.weights.length > 1 && <ColumnChart data={h.weights.map((w) => ({ label: fmtDay(w.date), value: w.kg, note: `${w.kg} kg` }))} label="Vazn" height={110} unit="kg" />}
      </Fold>
      <Fold title="Ovqat, darslar va do‘stlar">
        <KV
          rows={[
            ['Ovqat yozuvlari', p.foods || null],
            ['Ovqat yozilgan kunlar', p.foodDays || null],
            ['O‘rtacha kkal (yozuv)', p.kcalAvg],
            ['O‘qilgan darslar', p.lessons || null],
            ['Do‘stlar', p.friends || null],
            ['Lentadagi yozuvlar', p.posts || null],
            ['Eslatmalar', p.reminders ? `yoqilgan (${p.remindHour}:00)` : 'o‘chiq'],
            ['Botni bloklagan', p.blocked ? 'ha' : null],
          ]}
        />
      </Fold>
      <Fold title="Oxirgi harakatlari">
        {data.log.length === 0 && <span className="small muted">Yozuv yo‘q</span>}
        {data.log.slice(0, 15).map((it) => (
          <div key={it.id} className="row between tiny">
            <span className="ellipsis">{evLabel(it.name)}</span>
            <span className="faint">{fmtTime(it.ts)}</span>
          </div>
        ))}
      </Fold>
    </div>
  );
}

// ---- Auditoriya ---------------------------------------------------------------------------------

type Dist = { known: number; rows: { key: string; label: string; count: number; pct: number }[] };
type Audience = { total: number; stages: Dist; goals: Dist; levels: Dist; sex: Dist; ages: Dist; days: Dist; platforms: Dist; languages: Dist; sources: Dist; features: { label: string; count: number; pct: number }[] };

function AudienceTab() {
  const { data: a, error } = useAdmin<Audience>({ view: 'audience' });
  if (!a) return <Loading error={error} />;
  const block = (title: string, d: Dist, open?: boolean) => (
    <Fold title={title} open={open}>
      <BarList rows={d.rows} />
      {d.known < a.total && d.known > 0 && <span className="tiny faint">{d.known} kishi bo‘yicha (qolganlarida ma’lumot yo‘q)</span>}
    </Fold>
  );
  return (
    <div className="stack gap-12 mt-12">
      <div className="card stack gap-4">
        <span className="strong small">Nimalardan foydalanadi · {a.total} kishi</span>
        <BarList rows={a.features} />
      </div>
      {block('Holati', a.stages, true)}
      {block('Maqsadi', a.goals)}
      {block('Darajasi', a.levels)}
      {block('Jinsi', a.sex)}
      {block('Yoshi', a.ages)}
      {block('Haftasiga necha kun', a.days)}
      {block('Qurilmasi', a.platforms)}
      {block('Tili', a.languages)}
      {block('Qayerdan kelgan', a.sources)}
    </div>
  );
}

// ---- Tugmalar -----------------------------------------------------------------------------------

type Buttons = {
  total: number;
  days: string[];
  buttons: { channel: 'app' | 'bot'; screen: string; button: string; count: number; users: number; share: number; peakHour: number | null }[];
  series: { name: string; values: number[] }[];
};

function ButtonsTab() {
  const [days, setDays] = useState<number>(30);
  const { data: b, error } = useAdmin<Buttons>({ view: 'buttons', days });
  const [ch, setCh] = useState<'all' | 'app' | 'bot'>('all');
  return (
    <div className="stack gap-12 mt-12">
      <RangeChips days={days} setDays={setDays} />
      {!b ? (
        <Loading error={error} />
      ) : (
        <>
          <div className="adm-chips">
            {(['all', 'app', 'bot'] as const).map((c) => (
              <button key={c} className={`chip ${ch === c ? 'on' : ''}`} onClick={() => setCh(c)}>
                {c === 'all' ? 'Hammasi' : c === 'app' ? 'Ilova' : 'Bot'}
              </button>
            ))}
          </div>
          <div className="card stack gap-4">
            <span className="strong small">Jami bosishlar: {b.total}</span>
            {b.buttons.filter((x) => ch === 'all' || x.channel === ch).length === 0 && <span className="small muted">Hali tugma bosilmagan</span>}
            {(() => {
              const list = b.buttons.filter((x) => ch === 'all' || x.channel === ch);
              const max = Math.max(1, ...list.map((x) => x.count));
              return list.map((x) => (
                <div key={`${x.channel}|${x.screen}|${x.button}`} className="adm-row">
                  <span className="small ellipsis">
                    <b>{x.button}</b> <span className="faint">· {x.screen}</span>
                  </span>
                  <span className="adm-num small">
                    {x.count} <span className="faint">· {x.users} kishi{x.peakHour !== null ? ` · ${x.peakHour}:00` : ''}</span>
                  </span>
                  <Bar pct={(x.count / max) * 100} />
                </div>
              ));
            })()}
          </div>
          {b.series[0] && (
            <Fold title={`«${b.series[0].name}» kunma-kun`}>
              <ColumnChart data={toColumns(b.days, b.series[0].values)} label="Eng ko‘p bosilgan tugma" />
            </Fold>
          )}
        </>
      )}
    </div>
  );
}

// ---- Jurnal -------------------------------------------------------------------------------------

type LogItem = { id: number; tgId: number; ts: number; name: string; channel: string; props: Record<string, unknown>; user: string };

function LogTab({ tgId, clearUser }: { tgId: number | null; clearUser: () => void }) {
  const [name, setName] = useState('');
  const [items, setItems] = useState<LogItem[]>([]);
  const [more, setMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(
    (before?: number) => {
      scall<{ items: LogItem[]; more: boolean }>('admin', { view: 'log', ...(name ? { name } : {}), ...(tgId ? { tgId } : {}), ...(before ? { before } : {}) })
        .then((r) => {
          setItems((prev) => (before ? [...prev, ...r.items] : r.items));
          setMore(r.more);
        })
        .catch((e: unknown) => setError(e instanceof ApiError ? e.message : 'Yuklab bo‘lmadi'));
    },
    [name, tgId],
  );
  useEffect(() => load(), [load]);
  return (
    <div className="stack gap-12 mt-12">
      <div className="adm-chips">
        {tgId && (
          <button className="chip on" onClick={clearUser}>
            Faqat #{tgId} <Icon name="x" size={14} />
          </button>
        )}
        {['', 'workout_completed', 'button_click', 'app_open', 'bot_start', 'food_logged'].map((n) => (
          <button key={n || 'all'} className={`chip ${name === n ? 'on' : ''}`} onClick={() => setName(n)}>
            {n ? evLabel(n) : 'Hammasi'}
          </button>
        ))}
      </div>
      {error && <p className="small">{error}</p>}
      <div className="card">
        {items.length === 0 && <span className="small muted">Yozuv yo‘q</span>}
        {items.map((it) => (
          <div key={it.id} className="adm-log">
            <div className="row between small">
              <span className="ellipsis">
                <b>{it.user}</b> · {evLabel(it.name)}
              </span>
              <span className="tiny faint">{fmtTime(it.ts)}</span>
            </div>
            {Object.keys(it.props).length > 0 && (
              <span className="adm-props">
                {Object.entries(it.props)
                  .map(([k, v]) => `${k}: ${String(v)}`)
                  .join(' · ')}
              </span>
            )}
          </div>
        ))}
      </div>
      {more && (
        <button className="btn btn-secondary btn-block" onClick={() => load(items[items.length - 1]?.id)}>
          Yana yuklash
        </button>
      )}
    </div>
  );
}

// ---- Hisobotlar ---------------------------------------------------------------------------------

const REPORTS: { kind: string; icon: IconName; title: string; desc: string; period: boolean }[] = [
  { kind: 'users', icon: 'users', title: 'Foydalanuvchilar', desc: 'Har bir kishi bo‘yicha to‘liq profil: aloqa, faollik, mashg‘ulotlar, dastur, tana, ovqat (39 ustun)', period: false },
  { kind: 'daily', icon: 'calendar', title: 'Kunlik statistika', desc: 'Har kun: faol, yangi, mashg‘ulotlar, ovqat, darslar, tugmalar', period: true },
  { kind: 'log', icon: 'scroll', title: 'Harakatlar jurnali', desc: 'Kim, qachon, nima qildi — har bir harakat', period: true },
  { kind: 'buttons', icon: 'pointer', title: 'Tugmalar', desc: 'Qaysi tugma necha marta, nechta odam, qaysi soatda', period: true },
];

function ReportsTab() {
  const [days, setDays] = useState<number>(30);
  const [status, setStatus] = useState<Record<string, string>>({});
  const run = async (key: string, input: Record<string, unknown>, done: (r: { rows?: number }) => string) => {
    setStatus((s) => ({ ...s, [key]: 'Tayyorlanmoqda…' }));
    try {
      const r = await scall<{ rows?: number }>('admin', input);
      setStatus((s) => ({ ...s, [key]: done(r) }));
    } catch (e) {
      setStatus((s) => ({ ...s, [key]: e instanceof ApiError ? e.message : 'Xato' }));
    }
  };
  return (
    <div className="stack gap-12 mt-12">
      <p className="small muted">Fayl shu botdan Telegram’ga keladi — Excel yoki Google Sheets’da oching.</p>
      <div className="row gap-8 wrap">
        <span className="tiny faint">Davr:</span>
        <RangeChips days={days} setDays={setDays} />
      </div>
      <div className="card">
        {REPORTS.map((r) => (
          <div key={r.kind} className="adm-report">
            <span aria-hidden>
              <Icon name={r.icon} size={22} />
            </span>
            <div className="stack gap-2" style={{ minWidth: 0 }}>
              <span className="small strong">
                {r.title}
                {r.period ? <span className="faint"> · {days} kun</span> : null}
              </span>
              <span className="tiny faint">{status[r.kind] ?? r.desc}</span>
            </div>
            <button
              className="btn btn-secondary btn-sm"
              disabled={status[r.kind] === 'Tayyorlanmoqda…'}
              onClick={() => run(r.kind, { view: 'export', kind: r.kind, days }, (x) => `Yuborildi: ${x.rows ?? 0} qator — botdagi chatni oching`)}
              data-track={`Admin: hisobot ${r.kind}`}
            >
              Olish
            </button>
          </div>
        ))}
        <div className="adm-report">
          <span aria-hidden>
            <Icon name="chart" size={22} />
          </span>
          <div className="stack gap-2" style={{ minWidth: 0 }}>
            <span className="small strong">Haftalik hisobot</span>
            <span className="tiny faint">{status.digest ?? 'Qisqa xulosa xabar bo‘lib keladi. Har dushanba 9:00 da avtomatik ham yuboriladi.'}</span>
          </div>
          <button className="btn btn-secondary btn-sm" disabled={status.digest === 'Tayyorlanmoqda…'} onClick={() => run('digest', { view: 'digest' }, () => 'Yuborildi — botdagi chatni oching')} data-track="Admin: haftalik hisobot">
            Olish
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------

export default function Admin() {
  const back = useBack();
  const [tab, setTab] = useState<Tab>('home');
  const [segment, setSegment] = useState('inactive');
  const [logUser, setLogUser] = useState<number | null>(null);
  const [profile, setProfile] = useState<number | null>(null);
  const ping = useAdmin<{ ok: boolean; id: number }>(serverless() ? { view: 'ping' } : null);

  const head = (
    <>
      <div className="back-bar">
        <button className="icon-btn" onClick={back} aria-label="Orqaga">
          <Icon name="left" />
        </button>
      </div>
      <h1 className="display display-l">Analitika</h1>
    </>
  );
  // admin bo'lmaganlar va Telegram'dan tashqarida — sahifa yo'qdek: bosh sahifaga
  if (!serverless() || ping.forbidden) return <Navigate to="/" replace />;
  if (!ping.data)
    return (
      <div className="page">
        {head}
        <p className={`mt-8 ${ping.error ? '' : 'muted'}`}>{ping.error ?? 'Tekshirilmoqda…'}</p>
      </div>
    );

  const go = (t: Tab) => {
    setTab(t);
    if (t !== 'users') setProfile(null);
    window.scrollTo(0, 0);
  };
  return (
    <div className="page">
      {head}
      <div className="adm-tabs mt-12">
        {TABS.map(([k, l]) => (
          <button key={k} className={`chip ${tab === k ? 'on' : ''}`} onClick={() => go(k)}>
            {l}
          </button>
        ))}
      </div>
      {tab === 'home' && (
        <HomeTab
          openUsers={(s) => {
            setSegment(s);
            setProfile(null);
            go('users');
          }}
        />
      )}
      {tab === 'users' &&
        (profile ? (
          <UserProfile
            tgId={profile}
            back={() => setProfile(null)}
            showLog={(tg) => {
              setLogUser(tg);
              go('log');
            }}
          />
        ) : (
          <UsersTab
            segment={segment}
            setSegment={setSegment}
            openUser={(tg) => {
              setProfile(tg);
              window.scrollTo(0, 0);
            }}
          />
        ))}
      {tab === 'audience' && <AudienceTab />}
      {tab === 'buttons' && <ButtonsTab />}
      {tab === 'log' && <LogTab tgId={logUser} clearUser={() => setLogUser(null)} />}
      {tab === 'reports' && <ReportsTab />}
    </div>
  );
}
