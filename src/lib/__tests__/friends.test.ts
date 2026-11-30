// Do'stlar: reaksiyalar, muhim lahza, faollik, haftalik reyting va qo'llab-quvvatlash.
import { describe, expect, it } from 'vitest';
import type { FeedPost, Friend } from '../../api/social';
import { activity, chaseHint, momentOf, parseMinutes, postMeta, reactionsOf, supportSummary, toggleReaction, weeklyBoard } from '../friends';

const NOW = new Date('2026-11-30T20:00:00');
const H = 3600e3;
const ago = (h: number) => new Date(NOW.getTime() - h * H).toISOString();
const workout = (id: string, author: string, h: number, over: Partial<FeedPost> = {}, vaqt = '58 daq', hot = false): FeedPost => ({
  id,
  kind: 'workout',
  created_at: ago(h),
  author_id: author,
  author,
  own: author === 'me',
  kudos: 0,
  kudoed: false,
  data: { title: 'Kuch A', date: '', muscles: '', stats: [['Vaqt', vaqt], ['Setlar', '17'], ['Ko‘tarildi', '5 240 kg'], ['Rekordlar', hot ? '1' : '0']], rows: [{ name: 'O‘tirib-turish', value: '100 kg × 5', hot }], rowsTitle: '' },
  ...over,
});
const week = (streak: number, done = 3, planned = 3): FeedPost => ({
  ...workout('w', 'f2', 20),
  kind: 'week',
  data: { label: '24–30 noyabr', done, planned, streak, stats: [['Mashg‘ulot', `${done}/${planned}`], ['Vaqt', '2 soat 54 daq'], ['Ko‘tarildi', '14,2 t']], rows: [], rowsTitle: '' },
});
const friends: Friend[] = [
  { id: 'f1', name: 'Jasur', since: ago(900), last_post: ago(2) },
  { id: 'f2', name: 'Dilshod', since: ago(700), last_post: ago(20) },
  { id: 'f4', name: 'Bekzod', since: ago(100), last_post: null },
];

describe('Do‘stlar: lenta', () => {
  it('reaksiyalar: eski server (faqat 💪) va yangisi; bosilganda qo‘yiladi, almashadi, olinadi', () => {
    expect(reactionsOf({ kudos: 3, kudoed: true })).toEqual({ counts: { muscle: 3, fire: 0, clap: 0 }, mine: 'muscle' });
    const p = workout('p', 'f1', 2, { kudos: 2, kudoed: false, reactions: { muscle: 1, fire: 1, clap: 0 }, mine: null });
    const a = toggleReaction(p, 'fire');
    expect(a).toMatchObject({ mine: 'fire', kudos: 3, kudoed: true, reactions: { muscle: 1, fire: 2, clap: 0 } });
    const b = toggleReaction(a, 'clap');
    expect(b).toMatchObject({ mine: 'clap', kudos: 3, reactions: { muscle: 1, fire: 1, clap: 1 } });
    const c = toggleReaction(b, 'clap');
    expect(c).toMatchObject({ mine: null, kudos: 2, kudoed: false });
  });

  it('muhim lahza: rekord, 3+ hafta ketma-ket, hafta rejasi; oddiy mashg‘ulot — yo‘q', () => {
    expect(momentOf(workout('p', 'f1', 2, {}, '58 daq', true))).toEqual({ kind: 'pr', value: '100 kg × 5', name: 'O‘tirib-turish' });
    expect(momentOf(workout('p', 'f1', 2))).toBeNull();
    expect(momentOf(week(4))).toEqual({ kind: 'streak', weeks: 4 });
    expect(momentOf(week(1))).toEqual({ kind: 'plan', done: 3 });
    expect(momentOf(week(1, 2, 3))).toBeNull();
  });

  it('bir qatorli raqamlar va daqiqani o‘qish', () => {
    expect(postMeta(workout('p', 'f1', 2))).toBe('58 daq · 17 set · 5 240 kg');
    expect(postMeta(week(4))).toBe('3/3 mashg‘ulot · 2 soat 54 daq · 14,2 t');
    expect(parseMinutes('1 soat 4 daq')).toBe(64);
    expect(parseMinutes('2 soat')).toBe(120);
    expect(parseMinutes('58 daq')).toBe(58);
    expect(parseMinutes(undefined)).toBe(0);
  });

  it('do‘stning faolligi: bugun (halqa), kecha, N kun, hafta, hali yo‘q', () => {
    expect(activity(ago(2), NOW)).toEqual({ label: 'bugun', today: true });
    expect(activity(ago(24), NOW)).toEqual({ label: 'kecha', today: false });
    expect(activity(ago(72), NOW).label).toBe('3 kun');
    expect(activity(ago(24 * 15), NOW).label).toBe('2 hafta');
    expect(activity(null, NOW)).toEqual({ label: 'hali yo‘q', today: false });
  });
});

describe('Do‘stlar: haftalik reyting', () => {
  const posts = [
    workout('a', 'f2', 5, {}, '1 soat 10 daq'),
    workout('b', 'f2', 30, {}, '50 daq'),
    workout('c', 'f2', 60, {}, '1 soat'),
    workout('d', 'f1', 3, {}, '58 daq'),
    workout('e', 'f1', 50, {}, '1 soat 1 daq'),
    workout('old', 'f1', 24 * 9, {}, '1 soat'),
    workout('own', 'me', 4, {}, '52 daq'),
    week(4),
  ];
  const logs = [
    { startedAt: ago(4), finishedAt: ago(3), durationMin: 52 },
    { startedAt: ago(52), finishedAt: ago(51), durationMin: 55 },
    { startedAt: ago(24 * 10), finishedAt: ago(24 * 10), durationMin: 60 },
    { startedAt: ago(1), durationMin: 10 },
  ];
  const board = weeklyBoard(posts, friends, { name: 'Siz', logs }, NOW.getTime());
  it('so‘nggi 7 kun: mashg‘ulot soni, teng bo‘lsa — daqiqa; o‘zingiz — ilovadagi mashg‘ulotlar bo‘yicha', () => {
    expect(board.map((r) => [r.name, r.workouts, r.minutes])).toEqual([
      ['Dilshod', 3, 180],
      ['Jasur', 2, 119],
      ['Siz', 2, 107],
      ['Bekzod', 0, 0],
    ]);
  });
  it('yuqoridagiga yetish: mashg‘ulot yoki daqiqa farqi', () => {
    expect(chaseHint(board)).toEqual({ name: 'Jasur', workouts: 0, minutes: 13 });
    expect(chaseHint([{ id: 'x', name: 'Dilshod', workouts: 3, minutes: 180, me: false }, { id: 'me', name: 'Siz', workouts: 1, minutes: 52, me: true }])).toEqual({ name: 'Dilshod', workouts: 2, minutes: 0 });
    expect(chaseHint([{ id: 'me', name: 'Siz', workouts: 3, minutes: 1, me: true }])).toBeNull();
  });
  it('sizni qo‘llab-quvvatlaganlar: so‘nggi 7 kundagi o‘z yozuvlaringiz', () => {
    const own = [workout('o1', 'me', 5, { kudos: 3, by: ['Jasur', 'Aziza'] }), workout('o2', 'me', 30, { kudos: 2, by: ['Jasur'] }), workout('o3', 'me', 24 * 9, { kudos: 9, by: ['Eski'] })];
    expect(supportSummary(own, NOW.getTime())).toEqual({ count: 5, names: ['Jasur', 'Aziza'] });
  });
});
