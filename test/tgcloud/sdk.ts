// Telegram Serverless `sdk` ning testlar uchun nusxasi: db (SQLite), api (yozib boradi), EndpointError.
import { db } from './sdk-db';

export { db };

export class EndpointError extends Error {
  constructor(
    public description: string,
    public parameters?: Record<string, unknown>,
  ) {
    super(description);
  }
}

export const calls: { method: string; params: unknown }[] = [];
export const replies: Record<string, (p: unknown) => unknown> = {};
export const api: Record<string, (p?: unknown) => Promise<unknown>> = new Proxy(
  {},
  {
    get: (_t, method: string) => async (params?: unknown) => {
      calls.push({ method, params });
      const r = replies[method];
      if (!r) return true;
      return r(params);
    },
  },
);

/** SDK `fetch` nusxasi: so'rovlar yoziladi, javob — fetchReply (standart: 200 OK) */
export const fetched: { url: string; init: { method?: string; headers?: Record<string, string>; body?: string } }[] = [];
export const fetchReply: { fn: (url: string) => { status: number; body?: unknown } | Promise<never> } = { fn: () => ({ status: 200, body: { ok: true } }) };
export async function fetch(url: string, init: { method?: string; headers?: Record<string, string>; body?: string } = {}) {
  fetched.push({ url, init });
  const r = await fetchReply.fn(url);
  return {
    status: r.status,
    ok: r.status >= 200 && r.status < 300,
    json: async () => r.body,
    text: async () => JSON.stringify(r.body ?? null),
  };
}

/** SDK `InputFile` nusxasi: baytlar, fayl nomi va turi */
export class InputFile {
  constructor(
    public bytes: Uint8Array,
    public filename: string,
    public options?: { type?: string },
  ) {}
}
