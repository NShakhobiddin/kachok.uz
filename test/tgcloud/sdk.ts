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
export const fetched: { url: string; init: { method?: string; headers?: Record<string, string>; body?: string | FormData } }[] = [];
export const fetchReply: { fn: (url: string) => { status: number; body?: unknown } | Promise<never> } = { fn: () => ({ status: 200, body: { ok: true } }) };
export async function fetch(url: string, init: { method?: string; headers?: Record<string, string>; body?: string | FormData } = {}) {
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

/** SDK `FormData` nusxasi: qo'shilgan maydonlar tartibi bilan */
export class FormData {
  items: [string, string | InputFile][] = [];
  append(name: string, value: string | InputFile) {
    this.items.push([name, value]);
  }
}

/** SDK `tasks` nusxasi: navbatga qo'yilganlar yoziladi; taskCtl.fail — platforma rad etgandagi holat */
export const queued: { name: string; input: Record<string, unknown>; delay?: number }[] = [];
export const taskCtl = { fail: false };
export const tasks = {
  async enqueue(name: string, input: Record<string, unknown> = {}, o: { delay?: number } = {}) {
    if (taskCtl.fail) throw new Error('TASK_NOT_FOUND');
    queued.push({ name, input: JSON.parse(JSON.stringify(input)), ...(o.delay ? { delay: o.delay } : {}) });
  },
};

/** SDK `cache` nusxasi: kalit va hajm chegaralari platformadagidek (qiymat — 64 KB gacha) */
export const cached = new Map<string, unknown>();
const okKey = (key: string) => {
  if (!/^[A-Za-z0-9_\-.:/]{1,128}$/.test(key)) throw new Error('INVALID_REQUEST');
  return key;
};
export const cache = {
  async set(key: string, value: unknown, o: { ttl?: number } = {}) {
    if (JSON.stringify(value).length > 64 * 1024) throw new Error('LIMIT_EXCEEDED');
    if (o.ttl !== undefined && (!Number.isInteger(o.ttl) || o.ttl < 1)) throw new TypeError('ttl');
    cached.set(okKey(key), value);
    return true;
  },
  async get(key: string) {
    return cached.get(okKey(key)) ?? null;
  },
  async getMany(keys: string[]) {
    if (keys.length > 100) throw new Error('LIMIT_EXCEEDED');
    return keys.map((k) => cached.get(okKey(k)) ?? null);
  },
  async delete(key: string) {
    return cached.delete(okKey(key));
  },
};
