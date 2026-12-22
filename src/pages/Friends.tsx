// Do'stlar: tepada do'stlar qatori (bugun mashq qilgani — lime halqa), «Lenta · Reyting»;
// lentada rekord va ketma-ketlik — katta kartada, qolgani ixcham; «Barakalla / Zo‘r / Qoyil» reaksiyalari; do'st oynasi;
// haftalik reyting (kg emas — muntazamlik) va QR bilan taklif.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { encode } from 'uqr';
import { ApiError, apiEnabled } from '../api/client';
import {
  addFriend,
  botLink,
  canTelegramLogin,
  deletePost,
  deleteSocialData,
  getFeed,
  getFriendCode,
  inviteLink,
  listFriends,
  pendingFriend,
  removeFriend,
  serverless,
  setKudos,
  takeAddedFriend,
  telegramLogin,
  type FeedPost,
  type Friend,
} from '../api/social';
import { PageBack } from '../components/PageBack';
import { Fold } from '../components/ui/Fold';
import { Icon } from '../components/ui/Icon';
import { SegPill, Segmented, Toggle } from '../components/ui/controls';
import { Sheet } from '../components/ui/Sheet';
import { MONTHS, fmtDuration } from '../lib/date';
import { REACTIONS, activity, avatarTone, chaseHint, momentOf, parseMinutes, postMeta, reactionsOf, supportSummary, toggleReaction, weeklyBoard, type Reaction } from '../lib/friends';
import { useArmed } from '../lib/hooks';
import { telegramShare } from '../lib/share';
import { useStore } from '../store/useStore';
import { SkeletonRows } from '../components/States';
import { fx } from '../lib/fx';
import { moveSeg } from '../lib/pageMotion';

const errText = (e: unknown) => (e instanceof ApiError ? e.message : 'Xatolik yuz berdi');
const DAY = 86_400_000;

/** "hozirgina", "5 daq oldin", "kecha", "3 kun oldin", "12 noyabr" */
export function ago(iso: string, now = Date.now()): string {
  const d = new Date(iso);
  const min = Math.round((now - d.getTime()) / 60000);
  if (min < 2) return 'hozirgina';
  if (min < 60) return `${min} daq oldin`;
  const h = Math.round(min / 60);
  if (h < 24) return `${h} soat oldin`;
  const days = Math.round(h / 24);
  if (days === 1) return 'kecha';
  if (days < 7) return `${days} kun oldin`;
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

export default function Friends() {
  const account = useStore((s) => s.account);
  const sls = serverless();
  if (!apiEnabled && !sls) {
    const bot = botLink();
    return (
      <Shell intro>
        <div className="card stack gap-12">
          <b>Do‘stlar lentasi Telegram ilovasida ishlaydi</b>
          <p className="small muted">Brauzerda do‘stlarni ulab bo‘lmaydi — akkaunt Telegram orqali (parol va SMS kerak emas).</p>
          <ol className="recipe-steps">
            <li>Telegram’da GYMbos botini oching.</li>
            <li>«Ochish» tugmasini bosing — ilova ochiladi, ma’lumotlaringiz bulutda saqlanadi.</li>
            <li>«Do‘stlar» bo‘limida taklif yuboring — do‘stingiz havolani ochsa, avtomatik qo‘shiladi.</li>
          </ol>
          {bot && (
            <a className="btn btn-primary btn-block" href={bot} target="_blank" rel="noopener noreferrer">
              Telegram’da ochish
            </a>
          )}
        </div>
      </Shell>
    );
  }
  return account || sls ? (
    <Feed />
  ) : (
    <Shell intro>
      <SignIn />
    </Shell>
  );
}

/** Do'stlar — Natija ichidagi bo'lim (pastki panelda Natija yonadi) */
function Shell({ children, action, intro }: { children: React.ReactNode; action?: React.ReactNode; intro?: boolean }) {
  return (
    <div className="page">
      <PageBack fallback="/progress" />
      <div className="page-head row between">
        <h1 className="display">Do‘stlar</h1>
        {action}
      </div>
      {intro && <p className="small muted">Do‘stlaringiz mashg‘ulotlarini ko‘ring, qo‘llab-quvvatlang — birga shug‘ullanish ko‘proq ilhom beradi.</p>}
      <div className="mt-12 stack gap-12">{children}</div>
    </div>
  );
}

function SignIn() {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const pending = pendingFriend();
  const tg = canTelegramLogin();
  return (
    <>
      {pending && (
        <div className="notice good small">
          <Icon name="users" size={18} />
          <span>Sizni do‘stingiz taklif qildi — kirganingizdan keyin tasdiqlab qo‘shasiz.</span>
        </div>
      )}
      <div className="card stack gap-12">
        <b>Kirish kerak</b>
        <p className="small muted">Natijalaringiz faqat siz qo‘shgan do‘stlarga ko‘rinadi. Telefon raqamingiz hech kimga ko‘rsatilmaydi.</p>
        {tg ? (
          <button
            className="btn btn-primary btn-block"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              setErr(null);
              try {
                await telegramLogin();
              } catch (e) {
                setErr(errText(e));
              } finally {
                setBusy(false);
              }
            }}
          >
            {busy ? 'Kirilmoqda…' : 'Telegram orqali kirish'}
          </button>
        ) : (
          <Link to="/account" className="btn btn-primary btn-block">
            Akkauntga kirish
          </Link>
        )}
        {err && (
          <p className="small" role="alert" style={{ color: 'var(--red)' }}>
            {err}
          </p>
        )}
      </div>
    </>
  );
}

function Avatar({ id, name, size = 'm', ring }: { id: string; name: string; size?: 's' | 'm' | 'l'; ring?: 'on' | 'off' }) {
  return (
    <span className={`fr-av ${size} t${avatarTone(id)} ${ring ? `ring ${ring}` : ''}`} aria-hidden="true">
      {(name || '?')[0].toUpperCase()}
    </span>
  );
}

const nudgeText = (name: string) => `${name}, bugun mashg‘ulot bormi? GYMbos’da birga shug‘ullanaylik — men sizni kutyapman!`;

function Feed() {
  const settings = useStore((s) => s.settings);
  const setSettings = useStore((s) => s.setSettings);
  const logs = useStore((s) => s.logs);
  const myName = useStore((s) => s.profile?.name) || 'Siz';
  const [params, setParams] = useSearchParams();
  const tab: 'lenta' | 'reyting' = params.get('tab') === 'reyting' ? 'reyting' : 'lenta';
  const setTab = (t: 'lenta' | 'reyting') =>
    t !== tab &&
    moveSeg(
      t === 'reyting' ? 1 : -1,
      () =>
        setParams((p) => {
          const n = new URLSearchParams(p);
          n.set('tab', t);
          return n;
        }),
      true,
    );
  const [posts, setPosts] = useState<FeedPost[] | null>(null);
  const [more, setMore] = useState(false);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [code, setCode] = useState<{ code: string; invite: string } | null>(null);
  // kod olinmasa taklif oynasi «yuklanmoqda» bo'lib qotib qolmasin — sababi va «Qayta urinish» chiqadi
  const [codeFailed, setCodeFailed] = useState(false);
  const wipe = useArmed();
  const [wiping, setWiping] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  // yuklashdagi xato — «Qayta urinish» bilan; kod xatosi — oddiy matn
  const [loadErr, setLoadErr] = useState(false);
  const [added, setAdded] = useState<string | null>(null);
  const [invite, setInvite] = useState(false);
  const [sel, setSel] = useState<Friend | null>(null);

  const load = useCallback(async () => {
    setErr(null);
    try {
      // taklif avtomatik qabul qilinmaydi — ilova so'raydi (AppNotices); qo'shilgan bo'lsa ismi shu yerda ko'rsatiladi
      const name = takeAddedFriend();
      if (name) setAdded(name);
      // bittasi ishlamasa ham qolganlari ko'rinsin (masalan, lenta yuklanmasa ham kod va do'stlar)
      const [f, fr, c] = await Promise.allSettled([getFeed(), listFriends(), getFriendCode()]);
      if (f.status === 'fulfilled') {
        setPosts(f.value.posts);
        setMore(f.value.more);
      } else setPosts((p) => p ?? []);
      if (fr.status === 'fulfilled') setFriends(fr.value);
      if (c.status === 'fulfilled') setCode(c.value);
      setCodeFailed(c.status === 'rejected');
      const failed = [f, fr, c].find((x) => x.status === 'rejected') as PromiseRejectedResult | undefined;
      if (failed) {
        setErr(errText(failed.reason));
        setLoadErr(true);
      } else setLoadErr(false);
    } catch (e) {
      setErr(errText(e));
      setPosts((p) => p ?? []);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  // taklif ilova oynasida (AppNotices) qabul qilinsa — shu sahifa ochiq turgan bo'lsa ham ro'yxat va lenta yangilansin
  useEffect(() => {
    const h = () => void load();
    window.addEventListener('kachok:friend-added', h);
    return () => window.removeEventListener('kachok:friend-added', h);
  }, [load]);
  const retryCode = () => {
    setCodeFailed(false);
    getFriendCode().then(setCode, () => setCodeFailed(true));
  };

  // «Yana» ikki marta bosilsa (yoki reyting effekti bilan birga) bir sahifa ikki marta qo'shilmasin
  const loadingMore = useRef(false);
  const loadMore = useCallback(async () => {
    if (!posts?.length || loadingMore.current) return false;
    loadingMore.current = true;
    try {
      const f = await getFeed(posts[posts.length - 1].created_at).catch(() => null);
      if (!f) return false;
      setPosts((cur) => {
        const seen = new Set((cur ?? []).map((x) => x.id));
        return [...(cur ?? []), ...f.posts.filter((x) => !seen.has(x.id))];
      });
      setMore(f.more);
      return f.more;
    } finally {
      loadingMore.current = false;
    }
  }, [posts]);
  // reyting uchun so'nggi 7 kun to'liq bo'lsin: eng eski yuklangan yozuv 7 kundan yangi bo'lsa — yana bir sahifa
  useEffect(() => {
    if (tab !== 'reyting' || !more || !posts?.length) return;
    if (Date.parse(posts[posts.length - 1].created_at) > Date.now() - 7 * DAY) void loadMore();
  }, [tab, more, posts, loadMore]);

  const react = async (p: FeedPost, r: Reaction) => {
    const next = toggleReaction(p, r);
    fx(next.mine ? 'like' : 'tap');
    setPosts((list) => list?.map((x) => (x.id === p.id ? next : x)) ?? null);
    await setKudos(p.id, !!next.mine, next.mine ?? r).catch(() => setPosts((list) => list?.map((x) => (x.id === p.id ? p : x)) ?? null));
  };
  const shareInvite = () => code && telegramShare(`Men GYMbos’da mashq qilyapman — do‘st bo‘lib, bir-birimizni qo‘llab-quvvatlaylik! Mening kodim: ${code.code}\n${code.invite || inviteLink(code.code)}`);

  const sorted = useMemo(
    () =>
      [...friends].sort((a, b) => {
        const ta = a.last_post ? Date.parse(a.last_post) : 0;
        const tb = b.last_post ? Date.parse(b.last_post) : 0;
        return tb - ta;
      }),
    [friends],
  );
  const support = useMemo(() => supportSummary(posts ?? []), [posts]);

  return (
    <Shell
      intro={friends.length === 0}
      action={
        <button className="icon-btn fr-add" onClick={() => setInvite(true)} aria-label="Do‘st qo‘shish">
          <Icon name="plus" size={22} />
        </button>
      }
    >
      {added && (
        <div className="notice good small" role="status">
          <Icon name="check" size={18} />
          <span>
            <b>{added}</b> do‘stlaringizga qo‘shildi.
          </span>
        </div>
      )}

      {friends.length > 0 ? (
        <div className="fr-stories" role="group" aria-label="Do‘stlar">
          {sorted.map((f) => {
            const a = activity(f.last_post);
            return (
              <button key={f.id} className="fr-story" onClick={() => setSel(f)} aria-label={`${f.name || 'Sportchi'}: ${a.label}`}>
                <Avatar id={f.id} name={f.name} ring={a.today ? 'on' : 'off'} />
                <b className="ellipsis">{f.name || 'Sportchi'}</b>
                <span className={`lbl ${a.today ? 'on' : ''}`}>{a.label}</span>
              </button>
            );
          })}
          <button className="fr-story" onClick={() => setInvite(true)}>
            <span className="fr-plus">
              <Icon name="plus" size={22} />
            </span>
            <b>Taklif</b>
            <span className="lbl">&nbsp;</span>
          </button>
        </div>
      ) : (
        <div className="card stack gap-12">
          <b>Do‘st qo‘shing — birga osonroq</b>
          <ol className="recipe-steps">
            <li>Havola yoki QR kod yuboring.</li>
            <li>Do‘stingiz ochsa — ikkalangiz avtomatik do‘st bo‘lasiz.</li>
            <li>Mashg‘ulotlaringiz bir-biringizga ko‘rinadi — «Barakalla», «Zo‘r», «Qoyil» bilan qo‘llab-quvvatlaysiz.</li>
          </ol>
          <button className="btn btn-primary btn-block" onClick={() => setInvite(true)}>
            <Icon name="users" size={18} /> Do‘st taklif qilish
          </button>
        </div>
      )}

      {err && (
        <div className="notice warn small row between gap-8" role="alert">
          <span className="grow">{err}</span>
          {loadErr && (
            <button className="btn btn-secondary btn-xs" onClick={() => void load()}>
              Qayta urinish
            </button>
          )}
        </div>
      )}

      {friends.length > 0 && (
        <div className="ix-tabs" role="tablist" aria-label="Bo‘lim" style={{ marginBottom: 0 }}>
          <SegPill at={tab === 'lenta' ? 0 : 1} n={2} />
          <button role="tab" aria-selected={tab === 'lenta'} className={tab === 'lenta' ? 'on' : ''} onClick={() => setTab('lenta')}>
            Lenta
          </button>
          <button role="tab" aria-selected={tab === 'reyting'} className={tab === 'reyting' ? 'on' : ''} onClick={() => setTab('reyting')}>
            Reyting
          </button>
        </div>
      )}

      {tab === 'reyting' && friends.length > 0 ? (
        <Board posts={posts ?? []} friends={friends} me={{ name: myName, logs }} loading={posts === null} />
      ) : (
        <>
          {support.count > 0 && (
            <div className="fr-support">
              <span className="fr-avs" aria-hidden="true">
                {support.names.slice(0, 3).map((n) => (
                  <Avatar key={n} id={friends.find((f) => f.name === n)?.id ?? n} name={n} size="s" />
                ))}
              </span>
              <span className="small">
                Bu hafta sizni <b>{support.count} marta</b> qo‘llab-quvvatlashdi
              </span>
            </div>
          )}
          {posts === null ? (
            <SkeletonRows n={3} label="Lenta yuklanmoqda" />
          ) : posts.length === 0 ? (
            friends.length > 0 && (
              <div className="card small muted" style={{ textAlign: 'center' }}>
                Hali yozuv yo‘q. Mashg‘ulotni tugatsangiz, natijangiz shu yerda chiqadi.
              </div>
            )
          ) : (
            posts.map((p) => (
              <PostCard
                key={p.id}
                p={p}
                onReact={(r) => react(p, r)}
                onDelete={async () => {
                  // faqat serverda o'chgandan keyin ro'yxatdan olinadi — aks holda qayta ochilganda yozuv «qaytib kelardi»
                  try {
                    await deletePost(p.id);
                    setPosts((l) => l?.filter((x) => x.id !== p.id) ?? null);
                    return true;
                  } catch {
                    return false;
                  }
                }}
              />
            ))
          )}
          {more && posts && (
            <button className="btn btn-ghost btn-block" onClick={() => void loadMore()}>
              Yana
            </button>
          )}
        </>
      )}

      <Fold title="Sozlamalar" hint="Lentaga chiqarish va ma’lumotlarni o‘chirish">
        <div className="stack gap-8">
          <label className="row between gap-12 mt-8">
            <span className="small">Tugagan mashg‘ulotlarim do‘stlarga avtomatik ko‘rinsin</span>
            <Toggle on={settings.feedShare !== false} onChange={(v) => setSettings({ feedShare: v })} label="Lentaga avtomatik" />
          </label>
          {serverless() && (
            <button
              className="small muted mt-8"
              style={{ textAlign: 'left', color: wipe.armed ? 'var(--red)' : undefined }}
              disabled={wiping}
              onClick={async () => {
                if (!wipe.armed) return wipe.arm();
                if (!wipe.ready()) return;
                setWiping(true);
                try {
                  await deleteSocialData();
                  await load();
                } catch (e) {
                  setErr(errText(e));
                } finally {
                  wipe.disarm();
                  setWiping(false);
                }
              }}
            >
              {wipe.armed ? 'Rostdan o‘chirilsinmi? Yozuvlar, reaksiyalar va do‘stlar ro‘yxati o‘chadi — bosing' : 'Lentadagi ma’lumotlarimni o‘chirish'}
            </button>
          )}
        </div>
      </Fold>

      <InviteSheet
        open={invite}
        onClose={() => setInvite(false)}
        code={code}
        codeFailed={codeFailed}
        onRetryCode={retryCode}
        onShare={shareInvite}
        onAdded={async (name) => {
          setAdded(name);
          setInvite(false);
          await load();
        }}
      />
      <FriendSheet
        friend={sel}
        posts={posts ?? []}
        onClose={() => setSel(null)}
        onReact={react}
        onRemove={async (f) => {
          try {
            await removeFriend(f.id);
          } catch {
            return false;
          }
          setSel(null);
          await load();
          return true;
        }}
      />
    </Shell>
  );
}

function Reactions({ p, onReact }: { p: FeedPost; onReact: (r: Reaction) => void }) {
  const { counts, mine } = reactionsOf(p);
  return (
    <div className="fr-react">
      {REACTIONS.map((r) => (
        <button
          key={r.id}
          className={mine === r.id ? 'on' : ''}
          onClick={() => onReact(r.id)}
          disabled={p.own}
          aria-pressed={mine === r.id}
          aria-label={p.own ? `${r.label}: ${counts[r.id]}` : `${r.label}${counts[r.id] ? `: ${counts[r.id]}` : ''}`}
        >
          <Icon name={r.icon} size={19} />
          {counts[r.id] > 0 && <span className="num">{counts[r.id]}</span>}
        </button>
      ))}
      {p.own && !!p.by?.length && <small className="ellipsis">{p.by.join(', ')}</small>}
    </div>
  );
}

function PostHead({ p, sub, onDelete }: { p: FeedPost; sub: string; onDelete: () => Promise<boolean> }) {
  const del = useArmed();
  const [state, setState] = useState<'idle' | 'busy' | 'fail'>('idle');
  return (
    <div className="row gap-10">
      <Avatar id={p.own ? 'me' : p.author_id} name={p.own ? 'Siz' : p.author} size="s" />
      <div className="grow" style={{ minWidth: 0 }}>
        <b className="small">{p.own ? 'Siz' : p.author || 'Sportchi'}</b>
        <div className="tiny muted ellipsis">{sub}</div>
      </div>
      {p.own && (
        <button
          className="tiny"
          style={{ color: del.armed || state === 'fail' ? 'var(--red)' : 'var(--text-3)', flex: 'none', minHeight: 44, padding: '0 4px' }}
          disabled={state === 'busy'}
          onClick={async () => {
            if (!del.armed) return del.arm();
            if (!del.ready()) return;
            del.disarm();
            setState('busy');
            setState((await onDelete()) ? 'idle' : 'fail');
          }}
          aria-label="Yozuvni o‘chirish"
        >
          {state === 'busy' ? 'O‘chirilmoqda…' : del.armed ? 'Rostdanmi?' : state === 'fail' ? 'O‘chmadi — qayta bosing' : 'O‘chirish'}
        </button>
      )}
    </div>
  );
}

function PostCard({ p, onReact, onDelete }: { p: FeedPost; onReact: (r: Reaction) => void; onDelete: () => Promise<boolean> }) {
  const d = p.data;
  const m = momentOf(p);
  const title = 'label' in d ? `Hafta · ${d.label}` : d.title;
  const sub = `${ago(p.created_at)} · ${title}`;
  if (m) {
    const pr = m.kind === 'pr' ? /^(.+?)\s*×\s*(\d+)$/.exec(m.value) : null;
    return (
      <article className={`fr-moment ${m.kind}`}>
        <span className="fr-m-emo" aria-hidden="true">
          <Icon name={m.kind === 'pr' ? 'trophy' : m.kind === 'streak' ? 'flame' : 'check'} size={30} />
        </span>
        <span className="eyebrow">{m.kind === 'pr' ? 'Yangi rekord' : m.kind === 'streak' ? 'Ketma-ketlik' : 'Hafta rejasi'}</span>
        <PostHead p={p} sub={sub} onDelete={onDelete} />
        <div className="fr-m-num num">
          {m.kind === 'pr' ? (pr ? pr[1] : m.value) : m.kind === 'streak' ? `${m.weeks} hafta` : `${'done' in d ? d.done : m.done}/${'planned' in d ? d.planned : m.done}`}
          <small>{m.kind === 'pr' ? `${pr ? `× ${pr[2]} · ` : ''}${m.name}` : m.kind === 'streak' ? 'ketma-ket' : 'mashg‘ulot — bajarildi'}</small>
        </div>
        <span className="small muted num">{postMeta(p)}</span>
        <Reactions p={p} onReact={onReact} />
      </article>
    );
  }
  const best = 'title' in d ? d.rows[0] : undefined;
  return (
    <article className="fr-post">
      <PostHead p={p} sub={ago(p.created_at)} onDelete={onDelete} />
      <b className="fr-head">{title}</b>
      <span className="small muted num">{postMeta(p)}</span>
      {best && (
        <span className="small num">
          {best.name} · <b>{best.value}</b>
        </span>
      )}
      <Reactions p={p} onReact={onReact} />
    </article>
  );
}

/** Haftalik reyting: so'nggi 7 kun, mashg'ulot soni yoki daqiqa bo'yicha */
function Board({ posts, friends, me, loading }: { posts: FeedPost[]; friends: Friend[]; me: { name: string; logs: { startedAt: string; finishedAt?: string; durationMin: number }[] }; loading: boolean }) {
  const [by, setBy] = useState<'workouts' | 'minutes'>('workouts');
  const base = useMemo(() => weeklyBoard(posts, friends, { name: 'Siz', logs: me.logs }), [posts, friends, me.logs]);
  const board = by === 'workouts' ? base : [...base].sort((a, b) => b.minutes - a.minutes || b.workouts - a.workouts);
  const top = Math.max(1, ...board.map((r) => (by === 'workouts' ? r.workouts : r.minutes)));
  const hint = by === 'workouts' ? chaseHint(base) : null;
  if (loading) return <SkeletonRows n={3} label="Reyting yuklanmoqda" />;
  return (
    <div className="stack gap-10">
      <Segmented
        label="Reyting mezoni"
        options={[
          { value: 'workouts', label: 'Mashg‘ulot' },
          { value: 'minutes', label: 'Daqiqa' },
        ]}
        value={by}
        onChange={setBy}
      />
      <div className="row between">
        <b>So‘nggi 7 kun</b>
        <span className="small accent-text">kg emas — muntazamlik</span>
      </div>
      <div className="card flush fr-board">
        {board.map((r, i) => {
          const v = by === 'workouts' ? r.workouts : r.minutes;
          return (
            <div key={r.id} className={`fr-lr ${r.me ? 'me' : ''}`}>
              <span className={`fr-n ${i === 0 && v > 0 ? 'gold' : ''}`}>{i + 1}</span>
              <Avatar id={r.me ? 'me' : r.id} name={r.me ? me.name : r.name} size="s" />
              <div className="grow" style={{ minWidth: 0 }}>
                <b className="small ellipsis">{r.me ? 'Siz' : r.name}</b>
                <span className="tiny muted num">{r.workouts ? `${r.workouts} ta · ${fmtDuration(r.minutes)}` : 'bu hafta hali yo‘q'}</span>
                <span className="fr-bar" aria-hidden="true">
                  <i style={{ width: `${Math.max(3, (v / top) * 100)}%` }} />
                </span>
              </div>
              {!r.me && r.workouts === 0 ? (
                <button className="chip sm" onClick={() => telegramShare(nudgeText(r.name))}>
                  <Icon name="hand" size={14} /> Turtki
                </button>
              ) : (
                <b className="fr-v num">{by === 'workouts' ? v : fmtDuration(v)}</b>
              )}
            </div>
          );
        })}
      </div>
      {hint && (
        <div className="notice good small">
          <Icon name="up" size={18} />
          <span>
            {hint.workouts ? (
              <>
                {hint.name}ga yetish uchun: <b>{hint.workouts} ta mashg‘ulot</b>.
              </>
            ) : (
              <>
                {hint.name}ni quvib o‘tish uchun: <b>{fmtDuration(hint.minutes)}</b> ko‘proq mashq.
              </>
            )}
          </span>
        </div>
      )}
      <p className="tiny faint">Do‘stlar — lentaga chiqqan mashg‘ulotlari bo‘yicha, siz — ilovadagi mashg‘ulotlaringiz bo‘yicha. Yangi boshlagan ham birinchi bo‘la oladi.</p>
      <Link to="/report" className="btn btn-secondary btn-block">
        <Icon name="share" size={18} /> Hafta natijasini ulashish
      </Link>
    </div>
  );
}

/** Do'st oynasi: faolligi, so'nggi 7 kun, rekordlari; qo'llab-quvvatlash, turtki, do'stlikdan chiqarish */
function FriendSheet({ friend, posts, onClose, onReact, onRemove }: { friend: Friend | null; posts: FeedPost[]; onClose: () => void; onReact: (p: FeedPost, r: Reaction) => void; onRemove: (f: Friend) => Promise<boolean> }) {
  const del = useArmed();
  const [removing, setRemoving] = useState<'idle' | 'busy' | 'fail'>('idle');
  const mine = friend ? posts.filter((p) => p.author_id === friend.id) : [];
  const week = mine.filter((p) => p.kind === 'workout' && Date.parse(p.created_at) >= Date.now() - 7 * DAY);
  const prs = mine.map((p) => ({ p, m: momentOf(p) })).filter((x) => x.m?.kind === 'pr').slice(0, 3);
  const latest = mine.find((p) => p.kind === 'workout');
  const a = friend ? activity(friend.last_post) : null;
  const days = friend ? Math.max(1, Math.round((Date.now() - Date.parse(friend.since)) / DAY)) : 0;
  return (
    <Sheet
      open={!!friend}
      onClose={() => {
        del.disarm();
        setRemoving('idle');
        onClose();
      }}
      label={friend?.name || 'Do‘st'}
    >
      {friend && a && (
        <div className="stack gap-12">
          <div className="row gap-12">
            <Avatar id={friend.id} name={friend.name} size="l" ring={a.today ? 'on' : 'off'} />
            <div className="stack" style={{ gap: 2, minWidth: 0 }}>
              <h3 className="title ellipsis">{friend.name || 'Sportchi'}</h3>
              <span className="small muted">
                {days} kundan beri do‘st · oxirgi mashg‘ulot: {friend.last_post ? ago(friend.last_post) : 'hali yo‘q'}
              </span>
            </div>
          </div>
          <div className="fr-stats">
            <div>
              <span>7 kunda</span>
              <b className="num">{week.length} ta</b>
            </div>
            <div>
              <span>Vaqt</span>
              <b className="num">{fmtDuration(week.reduce((s, p) => s + parseMinutes(p.data.stats.find(([k]) => k === 'Vaqt')?.[1]), 0))}</b>
            </div>
            <div>
              <span className="pr-mark">
                <Icon name="trophy" size={16} /> Rekordlar
              </span>
              <b className="num" style={{ color: 'var(--record)' }}>{prs.length}</b>
            </div>
          </div>
          {prs.length > 0 && (
            <div className="card flush" style={{ padding: '0 16px' }}>
              {prs.map(({ p, m }) => (
                <div key={p.id} className="row between gap-8 small" style={{ padding: '12px 0', borderTop: '1px solid var(--line)' }}>
                  <span className="stack" style={{ gap: 0, minWidth: 0 }}>
                    <b className="ellipsis">{m!.kind === 'pr' ? m!.name : ''}</b>
                    <span className="tiny muted">{ago(p.created_at)}</span>
                  </span>
                  <b className="num">{m!.kind === 'pr' ? m!.value : ''}</b>
                </div>
              ))}
            </div>
          )}
          <div className="row gap-8">
            <button className="btn btn-secondary grow" onClick={() => telegramShare(nudgeText(friend.name || 'Do‘stim'))}>
              <Icon name="hand" size={18} /> Turtki
            </button>
            <button className="btn btn-primary grow" disabled={!latest || reactionsOf(latest).mine === 'muscle'} onClick={() => latest && onReact(latest, 'muscle')}>
              <Icon name="biceps" size={18} /> {latest && reactionsOf(latest).mine === 'muscle' ? 'Qo‘llandi' : 'Barakalla!'}
            </button>
          </div>
          <p className="tiny faint">«Turtki» — Telegram’da tayyor xabar ochiladi, {friend.name || 'do‘stingiz'}ni tanlab yuborasiz.</p>
          <button
            className="small"
            style={{ color: del.armed ? 'var(--red)' : 'var(--text-3)', alignSelf: 'center', minHeight: 44 }}
            disabled={removing === 'busy'}
            onClick={async () => {
              if (!del.armed) return del.arm();
              if (!del.ready()) return;
              del.disarm();
              setRemoving('busy');
              setRemoving((await onRemove(friend)) ? 'idle' : 'fail');
            }}
          >
            {removing === 'busy' ? 'Chiqarilmoqda…' : del.armed ? 'Rostdanmi? — bosing' : 'Do‘stlikdan chiqarish'}
          </button>
          {removing === 'fail' && (
            <p className="small" role="alert" style={{ color: 'var(--red)', textAlign: 'center' }}>
              Hozir chiqarib bo‘lmadi — internetni tekshirib, qayta urinib ko‘ring.
            </p>
          )}
        </div>
      )}
    </Sheet>
  );
}

/** QR kod (taklif havolasi): zalda telefondan skanerlansa — Telegram’da ilova ochiladi va do'st qo'shiladi */
function Qr({ text }: { text: string }) {
  const qr = useMemo(() => encode(text, { ecc: 'M', border: 2 }), [text]);
  const n = qr.size;
  let d = '';
  qr.data.forEach((row, y) => row.forEach((on, x) => on && (d += `M${x} ${y}h1v1h-1z`)));
  return (
    <svg className="fr-qr" viewBox={`0 0 ${n} ${n}`} shapeRendering="crispEdges" role="img" aria-label="Taklif havolasining QR kodi">
      <rect width={n} height={n} fill="#f3f2ec" />
      <path d={d} fill="#0b0b0c" />
    </svg>
  );
}

function InviteSheet({
  open,
  onClose,
  code,
  codeFailed,
  onRetryCode,
  onShare,
  onAdded,
}: {
  open: boolean;
  onClose: () => void;
  code: { code: string; invite: string } | null;
  codeFailed: boolean;
  onRetryCode: () => void;
  onShare: () => void;
  onAdded: (name: string) => void;
}) {
  const [copied, setCopied] = useState(false);
  // nusxa olib bo'lmasa (ba'zi Telegram oynalarida) — havola ko'rsatiladi, qo'lda belgilab olinadi
  const [copyFail, setCopyFail] = useState(false);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const link = code ? code.invite || inviteLink(code.code) : '';
  const copy = async () => {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setCopyFail(false);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopyFail(true);
    }
  };
  const add = async () => {
    setBusy(true);
    setErr(null);
    try {
      const f = await addFriend(input.trim());
      setInput('');
      onAdded(f.name || 'Do‘st');
    } catch (e) {
      setErr(errText(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Sheet open={open} onClose={onClose} label="Do‘st taklif qilish">
      <div className="stack gap-12">
        <h3 className="title">
          Do‘stingizni chaqiring — <span className="accent-text">birga osonroq</span>
        </h3>
        {code ? (
          <>
            <Qr text={link} />
            <div className="fr-code num" aria-label="Mening kodim">
              {code.code}
            </div>
            <p className="tiny muted" style={{ textAlign: 'center' }}>
              Zalda telefoni bilan skanerlasin — darhol do‘st bo‘lasiz
            </p>
          </>
        ) : codeFailed ? (
          <div className="notice warn small row between gap-8" role="alert">
            <span className="grow">Kodingizni olib bo‘lmadi — internetni tekshiring.</span>
            <button className="btn btn-secondary btn-xs" onClick={onRetryCode}>
              Qayta urinish
            </button>
          </div>
        ) : (
          <p className="small muted">Kod yuklanmoqda…</p>
        )}
        <button className="btn btn-primary btn-block" onClick={onShare} disabled={!code}>
          <Icon name="share" size={18} /> Telegram’da yuborish
        </button>
        <button className="btn btn-secondary btn-block" onClick={copy} disabled={!code}>
          <Icon name={copied ? 'check' : 'download'} size={18} /> {copied ? 'Nusxalandi' : 'Havolani nusxalash'}
        </button>
        {copyFail && link && (
          <p className="tiny muted" style={{ userSelect: 'all', wordBreak: 'break-all', textAlign: 'center' }}>
            Nusxa olinmadi — havolani bosib turib belgilang: {link}
          </p>
        )}
        <div className="fr-steps">
          <div>
            <b>1</b>Havola yoki QR yuborasiz
          </div>
          <div>
            <b>2</b>Do‘stingiz ochadi — do‘st bo‘lasiz
          </div>
          <div>
            <b>3</b>Bir-biringizni qo‘llab-quvvatlaysiz
          </div>
        </div>
        <div className="field">
          <label>Do‘stingiz kodi bormi?</label>
          <div className="row gap-8">
            <input className="input grow" placeholder="Masalan, K7M2Q9XA" value={input} maxLength={12} onChange={(e) => setInput(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))} aria-label="Do‘st kodi" />
            <button className="btn btn-secondary" disabled={input.trim().length < 6 || busy} onClick={add}>
              {busy ? '…' : 'Qo‘shish'}
            </button>
          </div>
          {err && (
            <span className="small" role="alert" style={{ color: 'var(--red)' }}>
              {err}
            </span>
          )}
        </div>
      </div>
    </Sheet>
  );
}
