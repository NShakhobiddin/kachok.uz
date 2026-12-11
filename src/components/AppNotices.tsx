// Ilova bo‘ylab ikki xabar:
// 1) do‘stlik taklifi havolasi bilan kirilgan — avval so‘raladi (havolani ochgan odam o‘zi bilmay do‘st bo‘lib qolmasin);
// 2) telefon xotirasi to‘lgan — o‘zgarishlar saqlanmayapti, zaxira nusxa olish taklif qilinadi;
// 3) dam vaqti tugadi (mashg‘ulot sahifasidan boshqa joyda turganda).
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { fx } from '../lib/fx';
import { acceptPendingFriend, capturePendingFriend, declinePendingFriend, pendingFriend, socialReady } from '../api/social';
import { useStore } from '../store/useStore';
import { Icon } from './ui/Icon';
import { Sheet } from './ui/Sheet';

export function FriendInvitePrompt() {
  // kirish holati o‘zgarsa (ro‘yxatdan o‘tdi) — qayta tekshiriladi
  const signedIn = useStore((s) => !!s.cloud || !!s.account);
  const [code, setCode] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [added, setAdded] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    // havoladagi kod shu yerda ham olinadi: ichki komponent effekti App effektidan oldin ishlaydi — aks holda birinchi ochilishda
    // (allaqachon kirgan foydalanuvchida) taklif oynasi chiqmay qolardi
    capturePendingFriend();
    setCode(socialReady() ? pendingFriend() : null);
  }, [signedIn]);
  const close = () => {
    setCode(null);
    setAdded(null);
    setErr(null);
  };
  return (
    <Sheet open={!!code || !!added} onClose={() => (added ? close() : (declinePendingFriend(), close()))} label="Do‘stlik taklifi">
      {added ? (
        <div className="stack gap-12">
          <h3 className="title">«{added}» do‘stlaringizga qo‘shildi</h3>
          <p className="small muted">Endi bir-biringizning mashg‘ulot natijalarini «Do‘stlar» bo‘limida ko‘rasiz.</p>
          <Link to="/friends" className="btn btn-primary btn-block" onClick={close}>
            Do‘stlarga o‘tish
          </Link>
        </div>
      ) : (
        <div className="stack gap-12">
          <h3 className="title">Do‘stlik taklifi</h3>
          <p className="small muted">
            Siz do‘stingiz yuborgan havola orqali kirdingiz. Qo‘shsangiz, bir-biringizning mashg‘ulot natijalarini ko‘rasiz. Telefon raqamingiz hech kimga ko‘rinmaydi.
          </p>
          {err && (
            <p className="small" role="alert" style={{ color: 'var(--red)' }}>
              {err}
            </p>
          )}
          <button
            className="btn btn-primary btn-block"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              setErr(null);
              const r = await acceptPendingFriend();
              setBusy(false);
              if (r && 'name' in r) {
                setCode(null);
                setAdded(r.name);
              } else if (r) setErr(r.error);
              else close();
            }}
          >
            <Icon name="users" size={18} /> {busy ? 'Qo‘shilmoqda…' : 'Do‘st qo‘shish'}
          </button>
          <button
            className="btn btn-ghost btn-block"
            onClick={() => {
              declinePendingFriend();
              close();
            }}
          >
            Kerak emas
          </button>
        </div>
      )}
    </Sheet>
  );
}

export function StorageWarning() {
  const [full, setFull] = useState(false);
  useEffect(() => {
    const on = () => setFull(true);
    window.addEventListener('kachok:storage-full', on);
    return () => window.removeEventListener('kachok:storage-full', on);
  }, []);
  if (!full) return null;
  return (
    <div className="notice warn small" role="alert" style={{ position: 'fixed', left: 12, right: 12, top: 'calc(var(--safe-t, 0px) + 10px)', zIndex: 60 }}>
      <Icon name="alert" size={18} />
      <span className="grow">
        <b>Telefon xotirasi to‘ldi</b> — oxirgi o‘zgarishlar saqlanmadi. <Link to="/profile">Profil</Link> → «Zaxira nusxa olish», so‘ng eski yozuvlarni o‘chiring.
      </span>
      <button className="icon-btn" style={{ width: 32, height: 32 }} onClick={() => setFull(false)} aria-label="Yopish">
        <Icon name="x" size={16} />
      </button>
    </div>
  );
}

/** Dam vaqti tugaganda signal berilgani (bitta dam uchun bir marta — mashg'ulot sahifasi ham, boshqa sahifa ham) */
const restAlertedAt = { v: null as number | null };
export function restAlertOnce(endsAt: number): boolean {
  if (restAlertedAt.v === endsAt) return false;
  restAlertedAt.v = endsAt;
  return true;
}
const STALE_REST_MS = 60 * 1000;

/**
 * Dam tugashi boshqa sahifada ham sezilsin: mashq sahifasi yoki ovqat bo'limi ochiq bo'lsa ham signal chaladi
 * va «Mashg‘ulotga qaytish» tugmasi chiqadi. Mashg‘ulot sahifasining o'zida signalni o'sha sahifa beradi.
 */
export function RestAlert() {
  const endsAt = useStore((s) => s.active?.restEndsAt ?? null);
  const loc = useLocation();
  const onWorkout = loc.pathname.startsWith('/workout');
  const [shown, setShown] = useState<number | null>(null);
  useEffect(() => {
    if (endsAt === null || onWorkout) return;
    const fire = () => {
      if (Date.now() - endsAt > STALE_REST_MS) return;
      if (restAlertOnce(endsAt)) fx('rest');
      setShown(endsAt);
    };
    const wait = endsAt - Date.now();
    if (wait <= 0) {
      fire();
      return;
    }
    const t = setTimeout(fire, wait);
    // fonda taymer kechikishi mumkin — ilovaga qaytilganda tekshiriladi
    const vis = () => document.visibilityState === 'visible' && Date.now() >= endsAt && fire();
    document.addEventListener('visibilitychange', vis);
    return () => {
      clearTimeout(t);
      document.removeEventListener('visibilitychange', vis);
    };
  }, [endsAt, onWorkout]);
  useEffect(() => {
    if (shown === null) return;
    const t = setTimeout(() => setShown(null), 8000);
    return () => clearTimeout(t);
  }, [shown]);
  if (shown === null || onWorkout) return null;
  return (
    <div className="notice small rest-alert" role="status">
      <Icon name="timer" size={18} />
      <span className="grow">
        <b>Dam tugadi</b> — keyingi set vaqti
      </span>
      <Link to="/workout" className="btn btn-primary btn-sm" onClick={() => setShown(null)}>
        Qaytish
      </Link>
    </div>
  );
}

/** Sahifa o'rniga boshqasiga yo'naltirilganda qisqa izoh: navigate(to, { state: { notice: '...' } }) */
export function RouteNotice() {
  const loc = useLocation();
  const notice = (loc.state as { notice?: unknown } | null)?.notice;
  const [shown, setShown] = useState<string | null>(null);
  useEffect(() => {
    if (typeof notice !== 'string' || !notice) return;
    setShown(notice);
    const t = setTimeout(() => setShown(null), 4500);
    return () => clearTimeout(t);
  }, [notice, loc.key]);
  if (!shown) return null;
  return (
    // yuqorida: pastdagi asosiy tugmani («Boshlash») to'sib qo'ymasin
    <div className="notice small rest-alert route-notice" role="status">
      <Icon name="info" />
      <span className="grow">{shown}</span>
      <button className="icon-btn" style={{ width: 44, height: 44, margin: -6 }} onClick={() => setShown(null)} aria-label="Yopish">
        <Icon name="x" size={16} />
      </button>
    </div>
  );
}
