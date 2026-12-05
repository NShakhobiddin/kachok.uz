// Admin: serversiz analitika (tgcloud/endpoints/admin.js). Faqat ADMIN_TG_IDS dagilar ko'radi; botda /admin buyrug'i ochadi.
// Bo'limlar: Umumiy · Tugmalar · Harakatlar · Jurnal · Foydalanuvchilar (to'xtaganlarga bot orqali xabar).
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ColumnChart } from '../components/charts';
import { Icon } from '../components/ui/Icon';
import { ApiError } from '../api/client';
import { scall, serverless } from '../api/serverless';
import { useBack } from '../lib/useBack';
import './admin.css';

type Tab = 'overview' | 'buttons' | 'events' | 'log' | 'users';
const TABS: [Tab, string][] = [
  ['overview', 'Umumiy'],
  ['buttons', 'Tugmalar'],
  ['events', 'Harakatlar'],
  ['log', 'Jurnal'],
  ['users', 'Foydalanuvchilar'],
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
const SOURCE_LABELS: Record<string, string> = { togridan: 'To‘g‘ridan-to‘g‘ri', dost_taklifi: 'Do‘st taklifi', 'nomaʼlum': 'Noma’lum' };
const srcLabel = (s: string) => SOURCE_LABELS[s] ?? s;

const fmtDay = (d: string) => `${d.slice(8, 10)}.${d.slice(5, 7)}`;
const fmtTime = (ms: number) => {
  const d = new Date(ms);
  return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};
const ago = (ms: number | null) => {
  if (!ms) return '—';
  const d = Math.floor((Date.now() - ms) / 864e5);
  return d <= 0 ? 'bugun' : d === 1 ? 'kecha' : `${d} kun oldin`;
};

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
  const key = JSON.stringify(input);
  const load = useCallback(() => {
    if (!input) return;
    setError(null);
    scall<T>('admin', input)
      .then(setData)
      .catch((e: unknown) => setError(e instanceof ApiError ? e.message : 'Yuklab bo‘lmadi'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  useEffect(load, [load]);
  return { data, error, reload: load };
}

function Kpi({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="adm-kpi">
      <span>{label}</span>
      <b>{value}</b>
      {hint && <span>{hint}</span>}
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

// ---------------------------------------------------------------------------------------------------

type Overview = {
  kpi: { dau: number; wau: number; mau: number; stickiness: number; newUsers: number; workouts: number };
  series: { day: string; active: number; app: number; bot: number; new: number; workouts: number }[];
  sources: { source: string; users: number; app: number; registered: number; trained: number; conversion: number }[];
  funnel: { label: string; count: number; pct: number }[];
  retention: { week: string; size: number; cells: (number | null)[] }[];
  heatmap: { weekdays: string[]; rows: number[][]; peakHour: number | null };
  stages: { total: number; active: number; atRisk: number; churned: number; noWorkout: number; blocked: number };
  topEvents: { name: string; count: number }[];
};

function OverviewTab({ days, openUsers }: { days: number; openUsers: (seg: string) => void }) {
  const { data: o, error } = useAdmin<Overview>({ view: 'overview', days });
  if (!o) return <Loading error={error} />;
  const ds = o.series.map((s) => s.day);
  const heatMax = Math.max(1, ...o.heatmap.rows.flat());
  return (
    <div className="stack gap-16 mt-16">
      <div className="adm-kpis">
        <Kpi label="Bugun faol" value={o.kpi.dau} />
        <Kpi label="Hafta / oy faol" value={`${o.kpi.wau} / ${o.kpi.mau}`} />
        <Kpi label="Qaytib kelish" value={`${o.kpi.stickiness}%`} hint="o‘rtacha kunlik ÷ oylik" />
        <Kpi label={`Yangi (${days} kun)`} value={o.kpi.newUsers} />
        <Kpi label={`Mashg‘ulotlar (${days} kun)`} value={o.kpi.workouts} />
        <Kpi label="Botni bloklagan" value={o.stages.blocked} hint={`${o.stages.total} ta foydalanuvchidan`} />
      </div>

      <div className="card stack gap-8">
        <span className="strong small">Faol foydalanuvchilar</span>
        <ColumnChart data={toColumns(ds, o.series.map((s) => s.active))} label="Kunlik faol foydalanuvchilar" />
      </div>
      <div className="card stack gap-8">
        <span className="strong small">Yangi foydalanuvchilar</span>
        <ColumnChart data={toColumns(ds, o.series.map((s) => s.new))} label="Yangi foydalanuvchilar" />
      </div>
      <div className="card stack gap-8">
        <span className="strong small">Tugatilgan mashg‘ulotlar</span>
        <ColumnChart data={toColumns(ds, o.series.map((s) => s.workouts))} label="Mashg‘ulotlar" />
      </div>

      <div className="card stack gap-8">
        <span className="strong small">Mijozlar holati</span>
        <div className="adm-chips adm-wrap">
          <button className="chip" onClick={() => openUsers('active')}>Mashq qilyapti · {o.stages.active}</button>
          <button className="chip" onClick={() => openUsers('inactive')}>To‘xtagan (10–45 kun) · {o.stages.atRisk}</button>
          <button className="chip" onClick={() => openUsers('all')}>Ketgan · {o.stages.churned}</button>
          <button className="chip" onClick={() => openUsers('new')}>Hali mashq qilmagan · {o.stages.noWorkout}</button>
        </div>
      </div>

      <div className="card stack gap-4">
        <span className="strong small">Voronka (davrda kelganlar)</span>
        {o.funnel.map((f) => (
          <div key={f.label} className="adm-row">
            <span className="small">{f.label}</span>
            <span className="adm-num small">
              {f.count} <span className="faint">· {f.pct}%</span>
            </span>
            <Bar pct={f.pct} />
          </div>
        ))}
      </div>

      <div className="card stack gap-4">
        <span className="strong small">Qayerdan kelishdi</span>
        {o.sources.length === 0 && <span className="small muted">Bu davrda yangi foydalanuvchi yo‘q</span>}
        {o.sources.map((s) => (
          <div key={s.source} className="adm-row">
            <span className="small ellipsis">{srcLabel(s.source)}</span>
            <span className="adm-num small">
              {s.users} <span className="faint">· mashq qildi {s.conversion}%</span>
            </span>
          </div>
        ))}
      </div>

      <div className="card stack gap-8">
        <span className="strong small">Qachon faol (hafta kuni × soat)</span>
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
      </div>

      <div className="card stack gap-8">
        <span className="strong small">Qaytib kelish (haftalik guruhlar)</span>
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
      </div>

      <div className="card stack gap-4">
        <span className="strong small">Eng ko‘p harakatlar</span>
        {o.topEvents.map((e) => (
          <div key={e.name} className="adm-row">
            <span className="small ellipsis">{evLabel(e.name)}</span>
            <span className="adm-num small">{e.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------

type Buttons = {
  total: number;
  days: string[];
  buttons: { channel: 'app' | 'bot'; screen: string; button: string; count: number; users: number; share: number; peakHour: number | null }[];
  series: { name: string; values: number[] }[];
};

function ButtonsTab({ days }: { days: number }) {
  const { data: b, error } = useAdmin<Buttons>({ view: 'buttons', days });
  const [ch, setCh] = useState<'all' | 'app' | 'bot'>('all');
  if (!b) return <Loading error={error} />;
  const list = b.buttons.filter((x) => ch === 'all' || x.channel === ch);
  const max = Math.max(1, ...list.map((x) => x.count));
  return (
    <div className="stack gap-16 mt-16">
      <div className="adm-chips">
        {(['all', 'app', 'bot'] as const).map((c) => (
          <button key={c} className={`chip ${ch === c ? 'on' : ''}`} onClick={() => setCh(c)}>
            {c === 'all' ? 'Hammasi' : c === 'app' ? 'Ilova' : 'Bot'}
          </button>
        ))}
      </div>
      {b.series[0] && (
        <div className="card stack gap-8">
          <span className="strong small">«{b.series[0].name}» kunma-kun</span>
          <ColumnChart data={toColumns(b.days, b.series[0].values)} label="Eng ko‘p bosilgan tugma" />
        </div>
      )}
      <div className="card stack gap-4">
        <span className="strong small">Jami bosishlar: {b.total}</span>
        {list.length === 0 && <span className="small muted">Hali tugma bosilmagan</span>}
        {list.map((x) => (
          <div key={`${x.channel}|${x.screen}|${x.button}`} className="adm-row">
            <span className="small ellipsis">
              <b>{x.button}</b> <span className="faint">· {x.screen}</span>
            </span>
            <span className="adm-num small">
              {x.count} <span className="faint">· {x.users} kishi{x.peakHour !== null ? ` · ${x.peakHour}:00` : ''}</span>
            </span>
            <Bar pct={(x.count / max) * 100} />
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------

type EventsData = { total: number; events: { name: string; channel: string; count: number; users: number; share: number }[] };
type EventDetail = { name: string; days: string[]; values: number[]; hours: number[]; users: number; properties: { key: string; top: [string, number][] }[] };

function EventsTab({ days }: { days: number }) {
  const { data, error } = useAdmin<EventsData>({ view: 'events', days });
  const [sel, setSel] = useState<string | null>(null);
  const detail = useAdmin<EventDetail>(sel ? { view: 'event', name: sel, days } : null);
  if (!data) return <Loading error={error} />;
  const max = Math.max(1, ...data.events.map((e) => e.count));
  return (
    <div className="stack gap-16 mt-16">
      {sel && (
        <div className="card stack gap-8">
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
              <span className="tiny faint">{detail.data.users} kishi (oxirgi 90 kun jurnalidan)</span>
              <ColumnChart data={toColumns(detail.data.days, detail.data.values)} label="Kunma-kun" />
              <span className="strong tiny">Soatlar bo‘yicha</span>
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
      <div className="card stack gap-4">
        <span className="strong small">Jami harakatlar: {data.total}</span>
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
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------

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
    <div className="stack gap-12 mt-16">
      <div className="adm-chips">
        {tgId && (
          <button className="chip on" onClick={clearUser}>
            Faqat #{tgId} ✕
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

// ---------------------------------------------------------------------------------------------------

type UserRow = { tgId: number; name: string; username: string | null; phone: string | null; registered: boolean; source: string; lastSeen: number; lastWorkout: number | null; daysSinceWorkout: number | null; workouts: number; blocked: boolean };
const SEGMENTS: [string, string][] = [
  ['inactive', 'To‘xtaganlar'],
  ['new', 'Hali mashq qilmagan'],
  ['active', 'Mashq qilyapti'],
  ['blocked', 'Botni bloklagan'],
  ['all', 'Hammasi'],
];
const TEMPLATES: Record<string, string> = {
  inactive: 'Salom, {name}! Ancha vaqtdan beri mashg‘ulot yo‘q 💪 Bugungi rejangiz tayyor — ilovani oching va birinchi setni boshlang. Qisqa mashg‘ulot ham hisobga kiradi!',
  new: 'Salom, {name}! Sizga moslangan haftalik reja tayyor 💪 Ilovani oching va birinchi mashg‘ulotni boshlang — har setda vazn bo‘yicha maslahat beramiz.',
};

function UsersTab({ segment, setSegment, showLog }: { segment: string; setSegment: (s: string) => void; showLog: (tg: number) => void }) {
  const [q, setQ] = useState('');
  const [query, setQuery] = useState('');
  const { data, error, reload } = useAdmin<{ total: number; users: UserRow[] }>({ view: 'users', segment, q: query });
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const [text, setText] = useState(TEMPLATES[segment] ?? '');
  const [busy, setBusy] = useState<string | null>(null);
  useEffect(() => {
    setPicked(new Set());
    setText(TEMPLATES[segment] ?? '');
  }, [segment]);
  const users = useMemo(() => data?.users ?? [], [data]);
  const toggle = (id: number) =>
    setPicked((p) => {
      const n = new Set(p);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  async function send() {
    const ids = [...picked];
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
    setPicked(new Set());
    reload();
  }

  return (
    <div className="stack gap-12 mt-16">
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
        <input className="input" style={{ flex: 1, height: 44 }} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ism, @username yoki telefon" data-track-ignore />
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
              <button className="stack gap-2" style={{ textAlign: 'left', minWidth: 0 }} onClick={() => showLog(u.tgId)} data-track="Admin: foydalanuvchi jurnali">
                <span className="small strong ellipsis">
                  {u.name} {u.username && <span className="faint">@{u.username}</span>}
                </span>
                <span className="tiny faint ellipsis">
                  {u.workouts} mashg‘ulot · oxirgisi {ago(u.lastWorkout)} · {srcLabel(u.source || 'nomaʼlum')}
                  {u.phone ? ` · +${u.phone.replace(/^\+/, '')}` : ''}
                </span>
              </button>
              {u.blocked ? (
                <span className="adm-badge bad">blok</span>
              ) : u.daysSinceWorkout !== null && u.daysSinceWorkout >= 10 ? (
                <span className="adm-badge warn">{u.daysSinceWorkout} kun</span>
              ) : u.workouts > 0 ? (
                <span className="adm-badge ok">faol</span>
              ) : (
                <span className="adm-badge">yangi</span>
              )}
            </div>
          ))}
        </div>
      )}
      {picked.size > 0 && (
        <div className="card stack gap-8">
          <span className="strong small">{picked.size} kishiga bot orqali xabar</span>
          <textarea className="adm-textarea" value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} data-track-ignore />
          <span className="tiny faint">{'{name}'} — ism bilan almashtiriladi. Haftasiga 1–2 tadan ko‘p yubormang: bloklash ko‘payadi.</span>
          <button className="btn btn-primary btn-block" disabled={text.trim().length < 2 || !!busy?.startsWith('Yuborilmoqda')} onClick={send}>
            Yuborish
          </button>
        </div>
      )}
      {busy && <p className="small">{busy}</p>}
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------

export default function Admin() {
  const back = useBack();
  const [tab, setTab] = useState<Tab>('overview');
  const [days, setDays] = useState<number>(30);
  const [segment, setSegment] = useState('inactive');
  const [logUser, setLogUser] = useState<number | null>(null);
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
  if (!serverless())
    return (
      <div className="page">
        {head}
        <p className="muted mt-8">Bu sahifa faqat Telegram ichida ishlaydi: botga /admin yozing.</p>
      </div>
    );
  if (!ping.data)
    return (
      <div className="page">
        {head}
        <p className={`mt-8 ${ping.error ? '' : 'muted'}`}>{ping.error ?? 'Tekshirilmoqda…'}</p>
        {ping.error && <p className="small muted mt-8">Admin qilish: GitHub → kachok.uz → Settings → Secrets and variables → Actions → Variables → ADMIN_TG_IDS ga shu ID ni yozing va «Telegram Serverless» workflow’ini qayta ishga tushiring.</p>}
      </div>
    );

  return (
    <div className="page">
      {head}
      <div className="adm-tabs mt-12">
        {TABS.map(([k, l]) => (
          <button key={k} className={`chip ${tab === k ? 'on' : ''}`} onClick={() => setTab(k)}>
            {l}
          </button>
        ))}
      </div>
      {(tab === 'overview' || tab === 'buttons' || tab === 'events') && (
        <div className="adm-chips mt-8">
          {RANGES.map((d) => (
            <button key={d} className={`chip ${days === d ? 'on' : ''}`} onClick={() => setDays(d)}>
              {d} kun
            </button>
          ))}
        </div>
      )}
      {tab === 'overview' && (
        <OverviewTab
          days={days}
          openUsers={(s) => {
            setSegment(s);
            setTab('users');
          }}
        />
      )}
      {tab === 'buttons' && <ButtonsTab days={days} />}
      {tab === 'events' && <EventsTab days={days} />}
      {tab === 'log' && <LogTab tgId={logUser} clearUser={() => setLogUser(null)} />}
      {tab === 'users' && (
        <UsersTab
          segment={segment}
          setSegment={setSegment}
          showLog={(tg) => {
            setLogUser(tg);
            setTab('log');
          }}
        />
      )}
    </div>
  );
}
