// Token yangilash: ikki oyna bir vaqtda 401 olganda bitta yangilash tokeni ikki marta yuborilmasin (server buni o'g'irlik deb
// barcha sessiyalarni yopadi). Navbat — Web Locks; navbat kelganda boshqa oyna yangilagan token diskdan olinadi.
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

const disk = new Map<string, string>();
const calls: { url: string; auth?: string; body?: string }[] = [];
let lockNames: string[] = [];
let tokens = { access: 'a1', refresh: 'r1' };
let api: typeof import('../client').api;
let useStore: typeof import('../../store/useStore').useStore;
const user = { id: 'u1', phone: null, name: 'Test', role: 'athlete' as const };

beforeAll(async () => {
  vi.stubEnv('VITE_API_URL', 'http://api.test');
  vi.stubGlobal('localStorage', { getItem: (k: string) => disk.get(k) ?? null, setItem: (k: string, v: string) => void disk.set(k, v), removeItem: (k: string) => void disk.delete(k) });
  vi.stubGlobal('navigator', {
    locks: {
      // bitta navbat: oldingisi tugaguncha keyingisi kutadi
      tail: Promise.resolve() as Promise<unknown>,
      request(name: string, fn: () => Promise<unknown>) {
        lockNames.push(name);
        const p = this.tail.then(fn);
        this.tail = p.catch(() => {});
        return p;
      },
    },
  });
  vi.stubGlobal('fetch', async (url: string, init: RequestInit = {}) => {
    const auth = (init.headers as Record<string, string> | undefined)?.authorization;
    calls.push({ url, auth, body: init.body as string | undefined });
    if (url.endsWith('/auth/refresh')) {
      const sent = JSON.parse(String(init.body)).refresh;
      if (sent !== tokens.refresh) return new Response('{"error":"unauthorized"}', { status: 401 });
      tokens = { access: tokens.access.replace(/\d+$/, (n) => String(Number(n) + 1)), refresh: tokens.refresh.replace(/\d+$/, (n) => String(Number(n) + 1)) };
      return new Response(JSON.stringify({ ...tokens, user }), { status: 200 });
    }
    return auth === `Bearer ${tokens.access}` ? new Response('{"ok":true}', { status: 200 }) : new Response('{"error":"unauthorized"}', { status: 401 });
  });
  ({ api } = await import('../client'));
  ({ useStore } = await import('../../store/useStore'));
});

beforeEach(() => {
  calls.length = 0;
  lockNames = [];
});

describe('token yangilash', () => {
  it('bir oynada bir vaqtda bir nechta 401 — bitta yangilash, navbat orqali', async () => {
    tokens = { access: 'a2', refresh: 'r1' };
    useStore.getState().setAccount({ user, access: 'a1', refresh: 'r1' });
    await Promise.all([api('/x'), api('/y'), api('/z')]);
    expect(calls.filter((c) => c.url.endsWith('/auth/refresh'))).toHaveLength(1);
    expect(lockNames).toEqual(['kachok-auth-refresh']);
    expect(useStore.getState().account?.refresh).toBe('r2');
  });
  it('boshqa oyna allaqachon yangilagan — diskdagi token olinadi, serverga eski token yuborilmaydi', async () => {
    tokens = { access: 'a7', refresh: 'r7' };
    useStore.getState().setAccount({ user, access: 'a6', refresh: 'r6' });
    // boshqa oyna r6 → r7 qilib diskka yozdi (bu oynaning xotirasi hali eski)
    const raw = disk.get('kachok-v1');
    const st = raw ? JSON.parse(raw) : { state: {}, version: 3 };
    st.state.account = { user, access: 'a7', refresh: 'r7' };
    disk.set('kachok-v1', JSON.stringify(st));
    await expect(api('/x')).resolves.toEqual({ ok: true });
    expect(calls.filter((c) => c.url.endsWith('/auth/refresh'))).toHaveLength(0);
    expect(useStore.getState().account).toMatchObject({ access: 'a7', refresh: 'r7' });
  });
});
