// AI ishlari botning serverida fonda bajariladi (tgcloud/tasks): natija tayyor bo'lguncha so'rab turiladi.
import { scall } from './serverless';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** natija tayyor bo'lguncha so'rab turish; null — xato, vaqt tugadi yoki kerak bo'lmay qoldi */
export async function jobResult(endpoint: string, job: number, sec: number, alive: () => boolean): Promise<Record<string, unknown> | null> {
  const end = Date.now() + sec * 1000;
  while (alive() && Date.now() < end) {
    await sleep(800);
    if (!alive()) return null;
    try {
      const r = await scall<{ state: string } & Record<string, unknown>>(endpoint, { op: 'get', job });
      if (r.state === 'done') return r;
      if (r.state !== 'wait') return null;
    } catch {
      /* aloqa uzildi: ish serverda davom etadi — yana so'raladi */
    }
  }
  return null;
}
