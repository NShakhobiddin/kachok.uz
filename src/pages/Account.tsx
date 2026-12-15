// Akkaunt: telefon raqam orqali kirish, bulutga sinxronlash, murabbiyga ulanish.
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Icon } from '../components/ui/Icon';
import { Sheet } from '../components/ui/Sheet';
import { Toggle } from '../components/ui/controls';
import { api, ApiError, apiEnabled, refreshMe } from '../api/client';
import { botLink, canTelegramLogin, loginMethods, telegramLogin } from '../api/social';
import { serverless, TGCLOUD } from '../api/serverless';
import CloudAccount from './CloudAccount';
import { syncNow } from '../api/sync';
import { BILLING } from '../lib/features';
import { fmtDate } from '../lib/date';
import { useBack } from '../lib/useBack';
import { useStore, type Account as Acc } from '../store/useStore';
import { BackButton } from '../components/ui/BackButton';

export default function Account() {
  const account = useStore((s) => s.account);
  // Telegram Serverless versiyasi: akkaunt — Telegram foydalanuvchisi
  if (!apiEnabled && TGCLOUD) return <Shell>{serverless() ? <CloudAccount /> : <OpenInTelegram />}</Shell>;
  if (!apiEnabled)
    return (
      <Shell>
        <OpenInTelegram />
      </Shell>
    );
  return <Shell>{account ? <Signed account={account} /> : <Login />}</Shell>;
}

/** Akkaunt Telegram ichida: botni ochish havolasi */
function OpenInTelegram() {
  const bot = botLink();
  return (
    <div className="stack gap-16">
      <div>
        <span className="eyebrow">Akkaunt</span>
        <h1 className="display mt-4">Telegram’da ro‘yxatdan o‘ting</h1>
        <p className="muted mt-8">Akkaunt va bulutga saqlash GYMbos’ning Telegram ilovasida — bir bosishda, parol va SMS’siz. Bu yerda ma’lumotlar faqat shu qurilmada saqlanadi.</p>
      </div>
      {bot && (
        <a className="btn btn-primary btn-block" href={bot} target="_blank" rel="noopener noreferrer">
          Telegram’da ochish
        </a>
      )}
    </div>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  const back = useBack('/');
  return (
    <div className="page">
      <div className="back-bar">
        <BackButton onClick={back} />
      </div>
      {children}
    </div>
  );
}

const errText = (e: unknown) => (e instanceof ApiError ? e.message : 'Xatolik yuz berdi');

/** 901234567 → "90 123 45 67" */
function fmtLocal(d: string) {
  return [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean).join(' ');
}

function Login() {
  const nav = useNavigate();
  const setAccount = useStore((s) => s.setAccount);
  const [digits, setDigits] = useState('');
  const [stage, setStage] = useState<'phone' | 'code'>('phone');
  const [code, setCode] = useState('');
  const [devCode, setDevCode] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [wait, setWait] = useState(0);
  const codeRef = useRef<HTMLInputElement>(null);
  const [methods, setMethods] = useState<{ sms: boolean; telegram: boolean } | null>(null);
  useEffect(() => {
    loginMethods()
      .then(setMethods)
      .catch(() => setMethods({ sms: true, telegram: false }));
  }, []);
  // Telegram ichida — bir bosishda kirish; SMS o'chiq bo'lsa telefon formasi yo'q
  const tg = canTelegramLogin() && methods?.telegram !== false;
  const sms = methods?.sms !== false;
  const bot = botLink();

  const tgLogin = async () => {
    setBusy(true);
    setErr(null);
    try {
      await telegramLogin();
      nav(useStore.getState().profile ? '/account' : '/onboarding', { replace: true });
    } catch (e) {
      setErr(errText(e));
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const send = async () => {
    setBusy(true);
    setErr(null);
    try {
      const r = await api<{ devCode?: string }>('/auth/otp', { body: { phone: '998' + digits }, auth: false });
      setDevCode(r.devCode ?? null);
      setStage('code');
      setCode('');
      setWait(60);
      setTimeout(() => codeRef.current?.focus(), 50);
    } catch (e) {
      setErr(errText(e));
    } finally {
      setBusy(false);
    }
  };

  const verify = async (c: string) => {
    setBusy(true);
    setErr(null);
    try {
      const r = await api<{ access: string; refresh: string; user: Acc['user']; isNew: boolean }>('/auth/verify', { body: { phone: '998' + digits, code: c }, auth: false });
      setAccount({ access: r.access, refresh: r.refresh, user: r.user });
      // yangi akkauntga qurilmadagi ismni beramiz
      const localName = useStore.getState().profile?.name;
      if (!r.user.name && localName) {
        const p = await api<{ user: Acc['user']; access: string }>('/me', { method: 'PATCH', body: { name: localName } }).catch(() => null);
        if (p) useStore.getState().patchAccount({ user: p.user, access: p.access });
      }
      await syncNow();
      await refreshMe().catch(() => null);
      nav(useStore.getState().profile ? '/account' : '/onboarding', { replace: true });
    } catch (e) {
      setErr(errText(e));
      setCode('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="stack gap-16">
      <div>
        <span className="eyebrow">Akkaunt</span>
        <h1 className="display mt-4">{stage === 'phone' ? 'Kirish' : 'SMS kod'}</h1>
        <p className="muted mt-8">
          {stage === 'phone' ? (
            `${tg || !sms ? 'Kiring' : 'Telefon raqamingiz bilan kiring'}: mashg‘ulotlar bulutda saqlanadi, telefon almashsa ham yo‘qolmaydi, murabbiy va do‘stlaringiz natijalaringizni ko‘ra oladi.`
          ) : (
            <>
              <b>+998 {fmtLocal(digits)}</b> raqamiga 6 xonali kod yuborildi.
            </>
          )}
        </p>
      </div>

      {stage === 'phone' && tg && (
        <button className="btn btn-primary btn-block" disabled={busy} onClick={tgLogin}>
          {busy ? 'Kirilmoqda…' : 'Telegram orqali kirish'}
        </button>
      )}
      {stage === 'phone' && !sms && !tg && (
        <div className="stack gap-12">
          <div className="notice info small">
            <Icon name="info" />
            <span>Hozircha kirish Telegram orqali: ilovani Telegram’da oching — bir bosishda kirasiz, SMS kerak emas.</span>
          </div>
          {bot && (
            <a className="btn btn-primary btn-block" href={bot} target="_blank" rel="noopener noreferrer">
              Telegram’da ochish
            </a>
          )}
        </div>
      )}
      {stage === 'phone' && tg && sms && (
        <p className="tiny muted" style={{ textAlign: 'center' }}>
          yoki telefon raqam bilan
        </p>
      )}

      {stage === 'phone' ? (
        sms && (
        <form
          className="stack gap-12"
          onSubmit={(e) => {
            e.preventDefault();
            if (digits.length === 9 && !busy) void send();
          }}
        >
          <label className="field">
            <span className="small muted">Telefon raqam</span>
            <div className="row gap-8 input" style={{ padding: 0, paddingLeft: 16 }}>
              <span className="strong num">+998</span>
              <input
                className="grow num"
                style={{ background: 'transparent', border: 0, outline: 0, height: 52, fontSize: 'var(--fs-md)', color: 'inherit', minWidth: 0 }}
                inputMode="tel"
                autoComplete="tel-national"
                placeholder="90 123 45 67"
                aria-label="Telefon raqam"
                value={fmtLocal(digits)}
                onChange={(e) => {
                  let d = e.target.value.replace(/\D/g, '');
                  if (d.length > 9 && d.startsWith('998')) d = d.slice(3);
                  setDigits(d.slice(0, 9));
                }}
              />
            </div>
          </label>
          <button className={`btn btn-block ${tg ? 'btn-secondary' : 'btn-primary'}`} disabled={digits.length !== 9 || busy}>
            {busy ? 'Yuborilmoqda...' : 'Kod olish'}
          </button>
        </form>
        )
      ) : (
        <div className="stack gap-12">
          <input
            ref={codeRef}
            className="input mono"
            style={{ fontSize: 'var(--fs-2xl)', letterSpacing: '0.4em', textAlign: 'center', height: 64 }}
            inputMode="numeric"
            autoComplete="one-time-code"
            aria-label="SMS kod"
            placeholder="••••••"
            value={code}
            disabled={busy}
            onChange={(e) => {
              const c = e.target.value.replace(/\D/g, '').slice(0, 6);
              setCode(c);
              if (c.length === 6) void verify(c);
            }}
          />
          {devCode && (
            <div className="notice info">
              <Icon name="info" />
              <span>
                Sinov rejimi (SMS ulanmagan): kod — <b className="mono">{devCode}</b>
              </span>
            </div>
          )}
          <button className="btn btn-primary btn-block" disabled={code.length !== 6 || busy} onClick={() => verify(code)}>
            {busy ? 'Tekshirilmoqda...' : 'Tasdiqlash'}
          </button>
          <div className="row between small">
            <button className="strong" style={{ color: 'var(--text-2)' }} onClick={() => setStage('phone')}>
              Raqamni o‘zgartirish
            </button>
            <button className="strong" style={{ color: wait ? 'var(--text-3)' : 'var(--accent)' }} disabled={wait > 0 || busy} onClick={send}>
              {wait ? `Qayta yuborish · ${wait}s` : 'Qayta yuborish'}
            </button>
          </div>
        </div>
      )}

      {err && (
        <p className="small" role="alert" style={{ color: 'var(--danger)' }}>
          {err}
        </p>
      )}
      <p className="tiny faint">
        Kirish orqali shaxsiy ma’lumotlaringiz (raqam yoki Telegram ismi, mashg‘ulot va tana o‘lchovlari) ilova xizmati uchun saqlanishiga rozilik bildirasiz. Akkauntni istalgan vaqtda o‘chirishingiz mumkin.
      </p>
    </div>
  );
}

function Signed({ account }: { account: Acc }) {
  const nav = useNavigate();
  const sync = useStore((s) => s.sync);
  const patchAccount = useStore((s) => s.patchAccount);
  const setAccount = useStore((s) => s.setAccount);
  const accountDeleted = useStore((s) => s.accountDeleted);
  const reset = useStore((s) => s.reset);
  const [name, setName] = useState(account.user.name);
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [sheet, setSheet] = useState<'logout' | 'delete' | 'unlink' | null>(null);
  const ent = account.entitlements;
  const isCoach = account.user.role === 'coach';

  useEffect(() => {
    refreshMe().catch(() => null);
  }, []);

  const run = async (fn: () => Promise<void>, ok?: string) => {
    setBusy(true);
    setMsg(null);
    try {
      await fn();
      if (ok) setMsg({ ok: true, text: ok });
    } catch (e) {
      setMsg({ ok: false, text: errText(e) });
    } finally {
      setBusy(false);
    }
  };

  const patchMe = (body: { name?: string; role?: 'athlete' | 'coach' }) =>
    run(async () => {
      const r = await api<{ user: Acc['user']; access: string }>('/me', { method: 'PATCH', body });
      patchAccount({ user: r.user, access: r.access });
    });

  const logout = async (wipe: boolean) => {
    if (wipe) {
      await syncNow();
      // syncNow xatoni o'zi ushlaydi — internet yo'q bo'lsa oxirgi mashg'ulotlar bulutga yetmagan, o'chirib bo'lmaydi
      if (useStore.getState().sync.status === 'error') {
        setSheet(null);
        setMsg({ ok: false, text: 'Bulut bilan sinxronlab bo‘lmadi (internet yo‘qmi?). Oxirgi ma’lumotlar yo‘qolmasligi uchun telefondan o‘chirilmadi — internetga ulanib qayta urinib ko‘ring.' });
        return;
      }
    }
    await api('/auth/logout', { body: { refresh: account.refresh }, auth: false }).catch(() => null);
    if (wipe) {
      reset();
      nav('/onboarding', { replace: true });
    } else {
      setAccount(null);
      setSheet(null);
    }
  };

  return (
    <div className="stack gap-16">
      <div className="row gap-16">
        <span style={{ width: 64, height: 64, borderRadius: 'var(--r-lg)', background: 'var(--accent)', display: 'grid', placeItems: 'center', fontSize: 'var(--fs-2xl)', fontWeight: 800, fontFamily: 'var(--font-display)', fontStretch: '125%', color: 'var(--accent-ink)' }}>
          {(account.user.name || 'K')[0].toUpperCase()}
        </span>
        <div style={{ minWidth: 0 }}>
          <h1 className="display ellipsis">{account.user.name || 'Akkaunt'}</h1>
          <p className="small muted num">{account.user.phone ? `+${account.user.phone.replace(/^(998)(\d{2})(\d{3})(\d{2})(\d{2})$/, '$1 $2 $3 $4 $5')}` : 'Telegram orqali'}</p>
        </div>
      </div>

      {/* Sinxronlash */}
      <div className="card stack gap-12">
        <div className="row between">
          <span className="row gap-8 strong">
            <Icon name="refresh" size={18} /> Bulutga saqlash
          </span>
          <span className="small" style={{ color: sync.status === 'error' ? 'var(--danger)' : sync.status === 'syncing' ? 'var(--accent)' : 'var(--accent)' }} role="status">
            {sync.status === 'syncing' ? 'Sinxronlanmoqda...' : sync.status === 'error' ? 'Ulanmadi' : sync.lastSyncAt ? `${timeAgo(sync.lastSyncAt)} saqlandi` : 'Kutilmoqda'}
          </span>
        </div>
        {sync.status === 'error' && <p className="small muted">{sync.error}. Internet tiklanganda o‘zi qayta urinadi.</p>}
        <p className="small muted">Mashg‘ulotlar avval telefonga, internet bo‘lsa bulutga ham yoziladi. Boshqa telefonda shu {account.user.phone ? 'raqam' : 'Telegram akkaunt'} bilan kirsangiz hammasi qaytadi.</p>
        <button className="btn btn-secondary btn-sm" style={{ alignSelf: 'flex-start' }} disabled={sync.status === 'syncing'} onClick={() => syncNow()}>
          Hozir sinxronlash
        </button>
      </div>

      {/* Ism */}
      <div className="card stack gap-12">
        <label className="field">
          <span className="small muted">Ism (murabbiy va mijozlarga ko‘rinadi)</span>
          <div className="row gap-8">
            <input className="input grow" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} placeholder="Ismingiz" />
            <button className="btn btn-secondary" disabled={busy || name.trim() === account.user.name} onClick={() => patchMe({ name: name.trim() })}>
              Saqlash
            </button>
          </div>
        </label>
      </div>

      {/* Pro */}
      {BILLING && (
        <Link to="/premium" className="card row gap-12" style={{ color: 'inherit', borderColor: ent?.pro.active ? 'rgba(255, 200, 61, 0.35)' : undefined }}>
          <Icon name="star" size={22} style={{ color: 'var(--yellow)' }} />
          <div className="grow">
            <div className="strong">{ent?.pro.active ? (ent.pro.trial ? 'Pro — sinov muddati' : 'Pro faol') : 'Pro tarif'}</div>
            <div className="small muted">{ent?.pro.active && ent.pro.until ? `${fmtDate(ent.pro.until, true)} gacha` : 'PDF, ovqat rejasi va boshqalar'}</div>
          </div>
          <Icon name="right" size={16} style={{ color: 'var(--text-3)' }} />
        </Link>
      )}

      {/* Murabbiy */}
      <section className="stack gap-8">
        <div className="eyebrow">Murabbiy</div>
        {account.coach ? (
          <div className="card row gap-12">
            <Icon name="user" size={22} style={{ color: 'var(--accent)' }} />
            <div className="grow">
              <div className="strong">{account.coach.name || 'Murabbiy'}</div>
              <div className="small muted">mashg‘ulot va natijalaringizni ko‘radi, dastur yuborishi mumkin</div>
            </div>
            <button className="btn btn-ghost btn-xs" onClick={() => setSheet('unlink')}>
              Uzish
            </button>
          </div>
        ) : (
          <form
            className="card stack gap-12"
            onSubmit={(e) => {
              e.preventDefault();
              void run(async () => {
                await api('/coach/join', { body: { code: code.trim().toUpperCase() } });
                setCode('');
                await refreshMe();
              }, 'Murabbiyga ulandingiz');
            }}
          >
            <p className="small muted">Murabbiyingiz bergan 8 belgili kodni kiriting. U mashg‘ulotlaringizni ko‘radi va dastur yubora oladi.</p>
            <div className="row gap-8">
              <input
                className="input grow mono"
                style={{ textTransform: 'uppercase', letterSpacing: '0.2em' }}
                maxLength={8}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/[^a-z0-9]/gi, ''))}
                placeholder="KOD"
                aria-label="Murabbiy kodi"
              />
              <button className="btn btn-primary" disabled={code.length < 6 || busy}>
                Ulanish
              </button>
            </div>
          </form>
        )}

        <div className="card stack gap-12">
          <label className="row between">
            <span>
              <span className="strong">Men murabbiyman</span>
              <span className="small muted" style={{ display: 'block' }}>
                Mijozlar qo‘shish, ularga dastur yozish va natijasini kuzatish
              </span>
            </span>
            <Toggle on={isCoach} onChange={(v) => patchMe({ role: v ? 'coach' : 'athlete' })} label="Murabbiy rejimi" />
          </label>
          {isCoach && (
            <Link to="/coach" className="btn btn-secondary btn-block">
              <Icon name="list" size={18} /> Mijozlarim
            </Link>
          )}
        </div>
      </section>

      {msg && (
        <p className="small" role="status" style={{ color: msg.ok ? 'var(--accent)' : 'var(--danger)' }}>
          {msg.text}
        </p>
      )}

      <div className="stack gap-8 mt-8">
        <button className="btn btn-secondary btn-block" onClick={() => setSheet('logout')}>
          Chiqish
        </button>
        <button className="btn btn-ghost btn-block" style={{ color: 'var(--danger)' }} onClick={() => setSheet('delete')}>
          Akkauntni o‘chirish
        </button>
      </div>

      <Sheet open={sheet === 'logout'} onClose={() => setSheet(null)} label="Chiqish">
        <h3 className="title">Akkauntdan chiqasizmi?</h3>
        <p className="muted mt-8">Bulutdagi nusxa saqlanib qoladi. Bu telefonda ma’lumotlar qolsinmi?</p>
        <div className="stack gap-8 mt-16">
          <button className="btn btn-secondary btn-block" onClick={() => logout(false)}>
            Chiqish, telefonda qolsin
          </button>
          <button className="btn btn-danger btn-block" onClick={() => logout(true)}>
            Chiqish va telefondan o‘chirish
          </button>
        </div>
      </Sheet>

      <Sheet open={sheet === 'unlink'} onClose={() => setSheet(null)} label="Murabbiydan uzish">
        <h3 className="title">Murabbiydan uzilasizmi?</h3>
        <p className="muted mt-8">U endi natijalaringizni ko‘rmaydi. Yuborgan dasturi telefoningizda qoladi.</p>
        <div className="row gap-8 mt-16">
          <button className="btn btn-secondary grow" onClick={() => setSheet(null)}>
            Bekor qilish
          </button>
          <button
            className="btn btn-danger grow"
            onClick={() =>
              run(async () => {
                await api('/coach/link', { method: 'DELETE' });
                await refreshMe();
                setSheet(null);
              })
            }
          >
            Uzish
          </button>
        </div>
      </Sheet>

      <Sheet open={sheet === 'delete'} onClose={() => setSheet(null)} label="Akkauntni o‘chirish">
        <h3 className="title">Akkaunt butunlay o‘chirilsinmi?</h3>
        <p className="muted mt-8">Bulutdagi barcha ma’lumotlar, murabbiy bog‘lanishlari va obuna serverdan o‘chiriladi. Telefondagi nusxa qoladi. Buni qaytarib bo‘lmaydi.</p>
        <div className="row gap-8 mt-16">
          <button className="btn btn-secondary grow" onClick={() => setSheet(null)}>
            Bekor qilish
          </button>
          <button
            className="btn btn-danger grow"
            disabled={busy}
            onClick={() =>
              run(async () => {
                await api('/me', { method: 'DELETE' });
                accountDeleted();
                setSheet(null);
              })
            }
          >
            O‘chirish
          </button>
        </div>
      </Sheet>
    </div>
  );
}

export function timeAgo(t: number) {
  const s = Math.round((Date.now() - t) / 1000);
  if (s < 60) return 'hozirgina';
  if (s < 3600) return `${Math.floor(s / 60)} daqiqa oldin`;
  if (s < 86400) return `${Math.floor(s / 3600)} soat oldin`;
  return `${Math.floor(s / 86400)} kun oldin`;
}
