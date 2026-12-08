import { beforeAll, describe, expect, it, vi } from 'vitest';

// 200 + HTML (Wi-Fi kirish sahifasi, proksi) — bo'sh obyekt emas, tushunarli xato qaytishi kerak
let body = '';
let status = 200;
let api: typeof import('../client').api;
beforeAll(async () => {
  vi.stubEnv('VITE_API_URL', 'http://api.test');
  vi.stubGlobal('fetch', async () => new Response(body, { status, headers: { 'content-type': 'text/html' } }));
  ({ api } = await import('../client'));
});

describe('api javobi', () => {
  it('200, lekin JSON emas — xato (keyin «r.friends» undefined bo‘lib qulamasin)', async () => {
    body = '<html>Wi-Fi login</html>';
    status = 200;
    await expect(api('/social/friends')).rejects.toMatchObject({ code: 'bad_response' });
  });
  it('JSON — o‘zi qaytadi; server xatosi — server matni', async () => {
    body = '{"friends":[]}';
    status = 200;
    await expect(api('/social/friends')).resolves.toEqual({ friends: [] });
    body = '{"error":"not_found","message":"Bunday kod topilmadi"}';
    status = 404;
    await expect(api('/social/friends')).rejects.toMatchObject({ status: 404, message: 'Bunday kod topilmadi' });
    body = 'Bad gateway';
    status = 502;
    await expect(api('/social/friends')).rejects.toMatchObject({ status: 502, message: 'Xatolik yuz berdi' });
  });
});
