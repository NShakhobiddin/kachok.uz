// Do'stlar: lenta yozuvidan asosiy gap, «muhim lahza» (rekord, ketma-ketlik), do'stning faolligi,
// haftalik reyting (kg emas — muntazamlik) va sizni qo'llab-quvvatlaganlar soni.
import type { FeedPost, Friend } from '../api/social';
import type { IconName } from '../components/ui/Icon';

export type Reaction = 'muscle' | 'fire' | 'clap';
export const REACTIONS: { id: Reaction; icon: IconName; label: string }[] = [
  { id: 'muscle', icon: 'biceps', label: 'Barakalla' },
  { id: 'fire', icon: 'flame', label: 'Zo‘r' },
  { id: 'clap', icon: 'thumbsUp', label: 'Qoyil' },
];

const DAY = 86_400_000;

/** Reaksiyalar soni: eski server (faqat «Barakalla») javobida ham ishlaydi */
export function reactionsOf(p: Pick<FeedPost, 'kudos' | 'kudoed' | 'reactions' | 'mine'>): { counts: Record<Reaction, number>; mine: Reaction | null } {
  if (p.reactions) return { counts: { muscle: p.reactions.muscle ?? 0, fire: p.reactions.fire ?? 0, clap: p.reactions.clap ?? 0 }, mine: p.mine ?? null };
  return { counts: { muscle: p.kudos, fire: 0, clap: 0 }, mine: p.kudoed ? 'muscle' : null };
}

/** Bosilgan reaksiyadan keyingi holat (optimistik yangilash): o'sha — olib tashlanadi, boshqasi — almashadi */
export function toggleReaction(p: FeedPost, r: Reaction): FeedPost {
  const { counts, mine } = reactionsOf(p);
  const next = { ...counts };
  if (mine) next[mine] = Math.max(0, next[mine] - 1);
  const on = mine !== r;
  if (on) next[r] += 1;
  const total = next.muscle + next.fire + next.clap;
  return { ...p, reactions: next, mine: on ? r : null, kudoed: on, kudos: total };
}

/** "1 soat 4 daq" / "58 daq" / "2 soat" → daqiqa */
export function parseMinutes(s: string | undefined): number {
  if (!s) return 0;
  const h = /(\d+)\s*soat/.exec(s);
  const m = /(\d+)\s*daq/.exec(s);
  return (h ? Number(h[1]) * 60 : 0) + (m ? Number(m[1]) : 0);
}

const stat = (p: FeedPost, key: string) => p.data.stats.find(([k]) => k === key)?.[1];

export type Moment = { kind: 'pr'; value: string; name: string } | { kind: 'streak'; weeks: number } | { kind: 'plan'; done: number };

/** «Muhim lahza»: rekord (lime qator), 3+ hafta ketma-ket yoki hafta rejasi to'liq bajarilgan */
export function momentOf(p: FeedPost): Moment | null {
  const d = p.data;
  if ('label' in d) {
    if (d.streak >= 3) return { kind: 'streak', weeks: d.streak };
    if (d.planned > 0 && d.done >= d.planned) return { kind: 'plan', done: d.done };
    return null;
  }
  const hot = d.rows.find((r) => r.hot);
  return hot ? { kind: 'pr', value: hot.value, name: hot.name } : null;
}

/** Oddiy yozuv uchun bir qator: "58 daq · 17 set · 5 240 kg" yoki "2/3 mashg‘ulot · 14,2 t" */
export function postMeta(p: FeedPost): string {
  const d = p.data;
  if ('label' in d) return [`${d.done}/${d.planned} mashg‘ulot`, ...d.stats.filter(([k]) => !/mashg/i.test(k)).map(([, v]) => v)].slice(0, 3).join(' · ');
  return [stat(p, 'Vaqt'), stat(p, 'Setlar') && `${stat(p, 'Setlar')} set`, stat(p, 'Ko‘tarildi')].filter(Boolean).join(' · ');
}

/** Do'stning oxirgi faolligi: bugun (halqa yonadi), kecha, N kun, hali yo'q */
export function activity(last: string | null, now = new Date()): { label: string; today: boolean } {
  if (!last) return { label: 'hali yo‘q', today: false };
  const d = new Date(last);
  const day = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const days = Math.round((day(now) - day(d)) / DAY);
  if (days <= 0) return { label: 'bugun', today: true };
  if (days === 1) return { label: 'kecha', today: false };
  if (days < 7) return { label: `${days} kun`, today: false };
  return { label: `${Math.floor(days / 7)} hafta`, today: false };
}

export interface BoardRow {
  id: string;
  name: string;
  workouts: number;
  minutes: number;
  me: boolean;
}

/**
 * Haftalik reyting (so'nggi 7 kun): mashg'ulotlar soni, teng bo'lsa — daqiqa.
 * Do'stlar — lentaga chiqqan mashg'ulotlari bo'yicha; siz — ilovadagi tugagan mashg'ulotlaringiz bo'yicha.
 */
export function weeklyBoard(posts: FeedPost[], friends: Friend[], me: { name: string; logs: { startedAt: string; finishedAt?: string; durationMin: number }[] }, now = Date.now()): BoardRow[] {
  const from = now - 7 * DAY;
  const rows = new Map<string, BoardRow>(friends.map((f) => [f.id, { id: f.id, name: f.name || 'Sportchi', workouts: 0, minutes: 0, me: false }]));
  for (const p of posts) {
    if (p.own || p.kind !== 'workout' || Date.parse(p.created_at) < from) continue;
    const r = rows.get(p.author_id);
    if (!r) continue;
    r.workouts += 1;
    r.minutes += parseMinutes(stat(p, 'Vaqt'));
  }
  const mine = me.logs.filter((l) => l.finishedAt && Date.parse(l.startedAt) >= from);
  rows.set('me', { id: 'me', name: me.name, workouts: mine.length, minutes: Math.round(mine.reduce((a, l) => a + l.durationMin, 0)), me: true });
  return [...rows.values()].sort((a, b) => b.workouts - a.workouts || b.minutes - a.minutes || Number(b.me) - Number(a.me));
}

/** Yuqoridagi odamga yetish uchun nima kerak: mashg'ulotlar farqi yoki (soni teng bo'lsa) daqiqalar farqi */
export function chaseHint(board: BoardRow[]): { name: string; workouts: number; minutes: number } | null {
  const i = board.findIndex((r) => r.me);
  if (i <= 0) return null;
  const up = board[i - 1];
  const me = board[i];
  if (up.workouts > me.workouts) return { name: up.name, workouts: up.workouts - me.workouts, minutes: 0 };
  return { name: up.name, workouts: 0, minutes: Math.max(1, up.minutes - me.minutes + 1) };
}

/** So'nggi 7 kundagi yozuvlaringizga reaksiyalar va kim qo'ygani */
export function supportSummary(posts: FeedPost[], now = Date.now()): { count: number; names: string[] } {
  const mine = posts.filter((p) => p.own && Date.parse(p.created_at) >= now - 7 * DAY);
  const names = [...new Set(mine.flatMap((p) => p.by ?? []))];
  return { count: mine.reduce((a, p) => a + p.kudos, 0), names };
}

/** Avatar rangi — id bo'yicha barqaror (5 xil) */
export function avatarTone(id: string): number {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) | 0;
  return Math.abs(h) % 5;
}
