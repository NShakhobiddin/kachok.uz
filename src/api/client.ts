// Kachok API bilan ishlash: tokenlarni avtomatik yangilaydi, xatolarni tushunarli matnga aylantiradi.
import { useStore, type Account, type Entitlements } from '../store/useStore';
import { readStored } from '../lib/packStorage';
import { memoryOnly, STATE_KEY } from '../lib/tgStorage';

const BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '');

/** Server manzili sozlanganmi (ko'rgazma va oflayn rejimda — yo'q) */
export const apiEnabled = !!BASE;

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

let refreshing: Promise<boolean> | null = null;

/** Diskdagi (boshqa oyna yozgan bo'lishi mumkin) akkaunt tokenlari; xotira rejimida — yo'q */
function storedTokens(): { access: string; refresh: string } | null {
  if (memoryOnly) return null;
  try {
    const json = readStored(localStorage.getItem(STATE_KEY));
    const a = json ? JSON.parse(json)?.state?.account : null;
    return a && typeof a.access === 'string' && typeof a.refresh === 'string' ? { access: a.access, refresh: a.refresh } : null;
  } catch {
    return null;
  }
}

/**
 * Yangilash tokeni bir marta ishlatiladi (server eski token qayta kelsa barcha sessiyalarni yopadi). Ilova ikki oynada ochiq
 * bo'lsa, ikkalasi bir vaqtda 401 olib, bitta tokenni ikki marta yuborardi — ikkinchisi foydalanuvchini chiqarib yuborardi.
 * Shuning uchun oynalar navbat bilan yangilaydi (Web Locks) va navbat kelganda boshqa oyna allaqachon yangilagan tokenni oladi.
 */
async function refreshTokens(): Promise<boolean> {
  const used = useStore.getState().account?.refresh;
  if (!used) return false;
  const run = async (): Promise<boolean> => {
    const acc = useStore.getState().account;
    if (!acc) return false;
    // shu oyna (store) yoki boshqa oyna (disk) shu orada yangilagan — serverga qayta bormaymiz
    if (acc.refresh !== used) return true;
    const disk = storedTokens();
    if (disk && disk.refresh !== used) {
      useStore.getState().patchAccount(disk);
      return true;
    }
    const r = await fetch(`${BASE}/auth/refresh`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ refresh: used }) });
    if (r.status === 401) {
      // sessiya tugagan — chiqamiz, qurilmadagi ma'lumotlar qoladi
      useStore.getState().setAccount(null);
      return false;
    }
    if (!r.ok) return false;
    const j = (await r.json()) as { access: string; refresh: string; user: Account['user'] };
    useStore.getState().patchAccount({ access: j.access, refresh: j.refresh, user: j.user });
    return true;
  };
  refreshing ??= (async () => {
    try {
      const locks = typeof navigator !== 'undefined' ? navigator.locks : undefined;
      return locks?.request ? await locks.request('kachok-auth-refresh', run) : await run();
    } catch {
      return false;
    } finally {
      // bir vaqtda kutganlar shu va'dani olib bo'ldi; keyingi 401 yangidan tekshiradi (token allaqachon yangi bo'lsa — serverga bormaydi)
      refreshing = null;
    }
  })();
  return refreshing;
}

export async function api<T>(path: string, opts: { method?: string; body?: unknown; auth?: boolean } = {}): Promise<T> {
  if (!BASE) throw new ApiError(0, 'no_api', 'Server ulanmagan');
  const auth = opts.auth ?? true;
  const send = () => {
    const token = useStore.getState().account?.access;
    // osilib qolgan so'rov sinxronni butunlay to'xtatib qo'ymasin — 30 soniyada uziladi
    const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctl ? setTimeout(() => ctl.abort(), 30_000) : null;
    return fetch(`${BASE}${path}`, {
      method: opts.method ?? (opts.body === undefined ? 'GET' : 'POST'),
      headers: { 'content-type': 'application/json', ...(auth && token ? { authorization: `Bearer ${token}` } : {}) },
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
      signal: ctl?.signal,
    }).finally(() => timer && clearTimeout(timer));
  };
  let res: Response;
  try {
    res = await send();
    if (res.status === 401 && auth && (await refreshTokens())) res = await send();
  } catch {
    throw new ApiError(0, 'offline', "Internet yo‘q. Ulanish tiklangach qayta urinib ko‘ring.");
  }
  const data = (await res.json().catch(() => null)) as { error?: string; message?: string } | null;
  if (!res.ok) throw new ApiError(res.status, data?.error ?? 'error', data?.message ?? 'Xatolik yuz berdi');
  // 200 bo'lsa-yu, javob JSON bo'lmasa (masalan, Wi-Fi kirish sahifasi) — bo'sh obyekt bilan davom etib, keyin qulab tushmasin
  if (data === null || typeof data !== 'object') throw new ApiError(0, 'bad_response', 'Server javobi tushunarsiz — internetni tekshirib, qayta urinib ko‘ring.');
  return data as T;
}

export interface MeResponse {
  user: Account['user'];
  entitlements: Entitlements;
  coach: { id: string; name: string } | null;
}

/** Profil, obuna va murabbiy holatini yangilash */
export async function refreshMe() {
  const uid = useStore.getState().account?.user.id;
  if (!uid) return null;
  const me = await api<MeResponse>('/me');
  // so'rov davomida akkaunt almashgan bo'lsa — eski foydalanuvchi ma'lumoti yangisiga yozilmaydi
  if (useStore.getState().account?.user.id !== uid) return null;
  useStore.getState().patchAccount({ user: me.user, entitlements: me.entitlements, coach: me.coach });
  return me;
}
