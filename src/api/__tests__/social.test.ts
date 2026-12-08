import { beforeEach, describe, expect, it, vi } from 'vitest';

// Do'stlik taklifi: havola → eslab qolish → so'rash → qabul / rad etish
const scall = vi.fn();
vi.mock('../serverless', () => ({ serverless: () => true, scall: (...a: unknown[]) => scall(...a), tgInitData: () => '' }));
vi.mock('../sync', () => ({ syncNow: async () => undefined }));
vi.mock('../../lib/telegram', () => ({ telegram: () => undefined }));

class MemStorage {
  m = new Map<string, string>();
  getItem(k: string) {
    return this.m.has(k) ? this.m.get(k)! : null;
  }
  setItem(k: string, v: string) {
    this.m.set(k, String(v));
  }
  removeItem(k: string) {
    this.m.delete(k);
  }
}

let href = 'https://gymbos.test/app/?friend=ABC123';
const events: string[] = [];
beforeEach(() => {
  vi.resetModules();
  scall.mockReset();
  events.length = 0;
  vi.stubGlobal('localStorage', new MemStorage());
  vi.stubGlobal('sessionStorage', new MemStorage());
  vi.stubGlobal('location', {
    get href() {
      return href;
    },
    get search() {
      return new URL(href).search;
    },
    origin: 'https://gymbos.test',
  });
  vi.stubGlobal('history', { state: null, replaceState: (_s: unknown, _t: string, url: string) => (href = new URL(url, href).href) });
  vi.stubGlobal('window', { dispatchEvent: (e: Event) => events.push(e.type), addEventListener: () => undefined });
});

describe('do‘stlik taklifi', () => {
  it('havoladagi kod eslab qolinadi va manzildan olib tashlanadi', async () => {
    href = 'https://gymbos.test/app/?friend=abc123&x=1';
    const s = await import('../social');
    s.capturePendingFriend();
    expect(s.pendingFriend()).toBe('ABC123');
    expect(href).toBe('https://gymbos.test/app/?x=1');
  });

  it('rad etilgan taklif sahifa qayta ochilganda yana so‘ralmaydi', async () => {
    href = 'https://gymbos.test/app/?friend=ABC123';
    let s = await import('../social');
    s.capturePendingFriend();
    s.declinePendingFriend();
    expect(s.pendingFriend()).toBeNull();
    // qayta yuklash: yangi modul, o'sha havola
    vi.resetModules();
    href = 'https://gymbos.test/app/?friend=ABC123';
    s = await import('../social');
    s.capturePendingFriend();
    expect(s.pendingFriend()).toBeNull();
  });

  it('qabul qilinsa — ism qaytadi va Do‘stlar sahifasiga xabar beriladi', async () => {
    href = 'https://gymbos.test/app/?friend=ABC123';
    scall.mockResolvedValue({ friend: { id: 'f1', name: 'Ali' } });
    const s = await import('../social');
    s.capturePendingFriend();
    expect(await s.acceptPendingFriend()).toEqual({ name: 'Ali' });
    expect(s.pendingFriend()).toBeNull();
    expect(events).toContain('kachok:friend-added');
    expect(s.takeAddedFriend()).toBe('Ali');
  });

  it('o‘z kodi (4xx) — sababi aytiladi, kod unutiladi; tarmoq xatosi — kod qoladi', async () => {
    href = 'https://gymbos.test/app/?friend=ABC123';
    const s = await import('../social');
    s.capturePendingFriend();
    scall.mockRejectedValueOnce(Object.assign(new Error('Tarmoq'), { status: 0 }));
    const net = await s.acceptPendingFriend();
    expect(net && 'error' in net && net.error).toMatch(/internet/);
    expect(s.pendingFriend()).toBe('ABC123');

    scall.mockRejectedValueOnce(Object.assign(new Error('Juda ko‘p so‘rov'), { status: 429 }));
    expect(await s.acceptPendingFriend()).toEqual({ error: 'Juda ko‘p so‘rov' });
    expect(s.pendingFriend()).toBe('ABC123');

    scall.mockRejectedValueOnce(Object.assign(new Error('Bu o‘zingizning kodingiz'), { status: 400 }));
    expect(await s.acceptPendingFriend()).toEqual({ error: 'Bu o‘zingizning kodingiz' });
    expect(s.pendingFriend()).toBeNull();
  });
});
