// Ilova bo'yicha xatolik ushlagichi: buzilgan holat (masalan, noto'g'ri zaxira fayli) ilovani "oq ekran"ga aylantirmasin.
// Foydalanuvchi qayta yuklashi, ma'lumotni tuzatishi, zaxira olishi yoki tozalab boshidan boshlashi mumkin.
import { Component, useEffect, useState, type ErrorInfo, type ReactNode } from 'react';
import { saveFile } from '../lib/download';
import { memoryOnly, memoryStorage } from '../lib/tgStorage';
import { readStored as unpackStored } from '../lib/packStorage';
import { repairState } from '../store/sanitize';

const KEY = 'kachok-v1';
/** umumiy telefonda (tgStorage: joy yetmagan) diskdagi nusxa oldingi egasiniki — bu foydalanuvchiniki xotirada */
const storage = () => (memoryOnly ? memoryStorage : localStorage);

function readStored(): { state: unknown; version?: number } | null {
  try {
    const raw = unpackStored(storage().getItem(KEY));
    return raw ? (JSON.parse(raw) as { state: unknown; version?: number }) : null;
  } catch {
    return null;
  }
}

/** sahifa fayli yuklanmadi: internet yo'q (fayl hali telefonga tushmagan) yoki yangi versiya chiqib, eski fayl serverda qolmagan */
export const isChunkError = (e: unknown) => /dynamically imported module|Importing a module script failed|error loading dynamically|Loading (CSS )?chunk/i.test(String((e as Error)?.message ?? e));
const RELOAD_KEY = 'kachok-chunk-reload';

/** Bo'lim fayli yuklanmadi — ma'lumot buzilmagan: internet bo'lsa bir marta o'zi qayta yuklanadi, bo'lmasa internet kutiladi */
function ChunkFallback() {
  const [online, setOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const reload = () => window.location.reload();
    if (navigator.onLine) {
      // yangi versiya: bir marta qayta yuklash yetadi (takroran aylanib qolmasin — 30 soniyada bir marta)
      let last = 0;
      try {
        last = Number(sessionStorage.getItem(RELOAD_KEY) ?? 0);
        if (Date.now() - last > 30_000) {
          sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
          reload();
        }
      } catch {
        /* saqlash yopiq */
      }
    }
    const on = () => {
      setOnline(true);
      reload();
    };
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);
  return (
    <div className="page no-tab" role="alert" style={{ paddingTop: 'calc(var(--safe-t, 0px) + 48px)', maxWidth: 480, margin: '0 auto' }}>
      <h1 className="display display-m">{online ? 'Bo‘lim ochilmadi' : 'Internet kerak'}</h1>
      <p className="muted mt-8">
        {online
          ? 'Ilovaning yangi versiyasi chiqqan bo‘lishi mumkin. Qayta yuklang — ma’lumotlaringiz joyida.'
          : 'Bu bo‘lim hali telefonga yuklanmagan. Internetga ulaning — sahifa o‘zi ochiladi. Ma’lumotlaringiz joyida.'}
      </p>
      <div className="stack gap-8 mt-24">
        <button className="btn btn-primary btn-block" onClick={() => window.location.reload()}>
          Qayta yuklash
        </button>
        <button className="btn btn-secondary btn-block" onClick={() => (window.location.href = import.meta.env.BASE_URL || '/')}>
          Bosh sahifaga qaytish
        </button>
      </div>
    </div>
  );
}

function Fallback({ error }: { error: Error }) {
  const [msg, setMsg] = useState<string | null>(null);
  const [confirmWipe, setConfirmWipe] = useState(false);
  const reload = () => window.location.reload();
  const base = import.meta.env.BASE_URL || '/';
  const atHome = window.location.pathname === base || window.location.pathname === base.replace(/\/$/, '');
  const goHome = () => {
    window.location.href = base;
  };
  const repair = () => {
    const stored = readStored();
    if (!stored) return setMsg('Saqlangan ma’lumot o‘qilmadi. Zaxira nusxa oling yoki tozalang.');
    try {
      storage().setItem(KEY, JSON.stringify({ state: repairState(stored.state), version: stored.version ?? 1 }));
      reload();
    } catch {
      setMsg('Tiklab bo‘lmadi. Zaxira nusxa oling, so‘ng tozalang.');
    }
  };
  const backup = () => {
    let raw: string | null = null;
    try {
      raw = unpackStored(storage().getItem(KEY));
    } catch {
      /* xotiraga kirish yo'q */
    }
    if (!raw) return setMsg('Qurilmada saqlangan ma’lumot yo‘q.');
    let body = raw;
    try {
      const st = (JSON.parse(raw) as { state?: Record<string, unknown> }).state ?? {};
      body = JSON.stringify({ app: 'kachok', version: 1, exportedAt: new Date().toISOString(), ...st, account: undefined, sync: undefined }, null, 1);
    } catch {
      /* JSON buzilgan — xom holicha saqlanadi */
    }
    saveFile(`gymbos-zaxira-${new Date().toISOString().slice(0, 10)}.json`, new Blob([body], { type: 'application/json' }))
      .then(() => setMsg('Zaxira fayli saqlandi.'))
      .catch(() => setMsg('Fayl saqlanmadi.'));
  };
  const wipe = () => {
    try {
      storage().removeItem(KEY);
    } catch {
      /* xotiraga kirish yo'q */
    }
    window.location.href = import.meta.env.BASE_URL || '/';
  };
  return (
    <div className="page no-tab" role="alert" style={{ paddingTop: 'calc(var(--safe-t, 0px) + 48px)', maxWidth: 480, margin: '0 auto' }}>
      <h1 className="display display-m">Nimadir noto‘g‘ri ketdi</h1>
      <p className="muted mt-8">Ilovada xatolik yuz berdi. Ma’lumotlaringiz qurilmada saqlangan — avval qayta yuklab ko‘ring.</p>
      <div className="stack gap-8 mt-24">
        <button className="btn btn-primary btn-block" onClick={reload}>
          Qayta yuklash
        </button>
        {!atHome && (
          // buzuq havola (masalan, eski yoki noto'g'ri manzil) qayta yuklansa yana yiqiladi — bosh sahifaga chiqish yo'li
          <button className="btn btn-secondary btn-block" onClick={goHome}>
            Bosh sahifaga qaytish
          </button>
        )}
        <button className="btn btn-secondary btn-block" onClick={repair}>
          Ma’lumotlarni tiklash
        </button>
        <p className="tiny muted" style={{ padding: '0 4px' }}>
          Buzilgan yozuvlar olib tashlanadi, qolgan barcha ma’lumot saqlanadi.
        </p>
        <button className="btn btn-ghost btn-block" onClick={backup}>
          Zaxira nusxa olish (.json)
        </button>
        {confirmWipe ? (
          <div className="card stack gap-8">
            <span className="small">Barcha ma’lumotlar shu qurilmadan o‘chiriladi. Avval zaxira nusxa oling.</span>
            <div className="row gap-8">
              <button className="btn btn-secondary grow" onClick={() => setConfirmWipe(false)}>
                Bekor qilish
              </button>
              <button className="btn btn-danger grow" onClick={wipe}>
                Tozalash
              </button>
            </div>
          </div>
        ) : (
          <button className="btn btn-ghost btn-block" style={{ color: 'var(--danger)' }} onClick={() => setConfirmWipe(true)}>
            Tozalash va boshidan boshlash
          </button>
        )}
      </div>
      {msg && (
        <p className="small mt-12" role="status">
          {msg}
        </p>
      )}
      <details className="mt-24 tiny faint">
        <summary>Texnik ma’lumot</summary>
        <pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{String(error?.message ?? error)}</pre>
      </details>
    </div>
  );
}

export class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state: { error: Error | null } = { error: null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('GYMbos xatosi:', error, info.componentStack);
  }
  render() {
    const e = this.state.error;
    return e ? isChunkError(e) ? <ChunkFallback /> : <Fallback error={e} /> : this.props.children;
  }
}
