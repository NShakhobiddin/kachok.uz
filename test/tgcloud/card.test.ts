// «Bugungi karta» vidjeti: holat, «+1 suv» (bulutga), o'tgan kun kartasi, hajm chegaralari (haqiqiy SQLite bilan).
import { deflateSync } from 'node:zlib';
import { beforeEach, describe, expect, it } from 'vitest';
import { calls, replies } from './sdk';
import { db, resetDb, sql } from './sdk-db';
import * as schema from '../../tgcloud/schema.js';
import register from '../../tgcloud/endpoints/register.js';
import sync from '../../tgcloud/endpoints/sync.js';
import widgetQuery from '../../tgcloud/handlers/widget_query.js';
import onMessage from '../../tgcloud/handlers/message.js';
import { resetBotCache } from '../../tgcloud/lib/bot.js';
import { cardState, onWidgetQuery, pack, WIDGET_HTML } from '../../tgcloud/lib/card.js';
import { EX_NAMES } from '../../tgcloud/lib/exnames.js';
import { STRETCHES } from '../../tgcloud/lib/stretches.js';
import { QUIZ } from '../../tgcloud/lib/quiz.js';
import { buildWidget } from '../../scripts/tgcloud/widget';
import { quizItems } from '../../scripts/tgcloud/quizItems';
import { EXERCISE_MAP } from '../../src/data/exercises';
import { ROUTINE_MAP, routineMinutes, stretchSteps } from '../../src/data/routines';
import { LESSONS } from '../../src/data/lessons';

const A = { initData: { user: { id: 4001, first_name: 'Sardor' } } };
// 2026-11-25 — chorshanba, Toshkent (UTC+5) 08:30
const NOW = Date.parse('2026-11-25T03:30:00Z');
const THU = Date.parse('2026-11-26T03:30:00Z'); // payshanba 08:30 — dam olish kuni
const user = { id: 1, tz_offset: 300 };

const program = {
  method: 'hypertrophy',
  days: [
    { id: 'd1', title: 'Yuqori tana', weekday: 0, estMin: 50, exercises: [{ exerciseId: 'bench-press', sets: 3, repMin: 6, repMax: 10 }] },
    {
      id: 'd2',
      title: 'Pastki tana',
      weekday: 2,
      estMin: 55,
      exercises: [
        { exerciseId: 'back-squat', sets: 3, repMin: 6, repMax: 8 },
        { exerciseId: 'rdl', sets: 3, repMin: 8, repMax: 10 },
        { exerciseId: 'deadlift', sets: 2, repMin: 5, repMax: 5 },
        { exerciseId: 'bench-press', sets: 3, repMin: 6, repMax: 10 },
      ],
    },
  ],
};
const log = (id: string, startedAt: string, exerciseId: string, sets: [number, number][], durationMin = 50) => ({
  kind: 'log',
  id,
  updatedAt: Date.parse(startedAt),
  data: { id, title: 't', startedAt, finishedAt: startedAt, durationMin, exercises: [{ exerciseId, sets: sets.map(([kg, reps]) => ({ kg, reps, done: true })) }] },
});
const meta = (data: object) => ({ kind: 'meta', id: 'state', updatedAt: NOW - 1000, data });

async function setup(extra: unknown[] = []) {
  await register({}, A);
  await sync({ since: 0, changes: [{ kind: 'program', id: 'current', data: program, updatedAt: NOW - 5000 }, ...extra] }, A);
}
const answers = () => calls.filter((c) => c.method === 'answerWidgetQuery').map((c) => c.params as { widget_query_id: string; data?: string });
const q = (data: string, extra: object = {}) => ({ id: 'q1', from: { id: 4001 }, chat: { id: 4001, type: 'private' }, message_id: 77, chat_instance: 'x', data, ...extra });

beforeEach(() => {
  resetDb(schema);
  resetBotCache();
  calls.length = 0;
  for (const k of Object.keys(replies)) delete replies[k];
  replies.getChatMenuButton = () => ({ type: 'web_app', text: 'Ochish', web_app: { url: 'https://app1.tgcloud.ai/' } });
});

describe('Bugungi karta: holat', () => {
  it('mashg‘ulot kuni: nom, daqiqa, 3 ta mashq oxirgi vazni bilan, suv · ovqat · hafta (maqsadlar ilovadan)', async () => {
    await setup([
      log('L0', '2026-11-18T13:00:00Z', 'back-squat', [[50, 8], [52.5, 8]]),
      log('L1', '2026-11-23T13:00:00Z', 'bench-press', [[45, 8]]),
      meta({ water: { '2026-11-25': 750 }, targets: { kcal: 2400, waterMl: 2000, waterTrainMl: 500 } }),
      { kind: 'food', id: '2026-11-25', updatedAt: NOW - 1000, data: [{ id: 'f1', kcal: 500 }, { id: 'f2', kcal: 320 }] },
    ]);
    const st = await cardState(user, NOW);
    expect(st).toMatchObject({ d: '2026-11-25', wd: 'Chorshanba', t: 'Pastki tana', n: 4, m: 55, e: 1, s: [3, 10], k: [820, 2400], h: [1, 2], f: 0 });
    expect(st.x).toEqual([
      ['Shtanga bilan o‘tirib-turish', '3×8 · 52,5 kg'],
      ['Rumincha o‘lik tortish', '3×10'],
      ['O‘lik tortish', '2×5'],
    ]);
  });

  it('bugun bajarilgan: daqiqa, set, kg va rekord (avvalgi eng og‘ir setdan og‘irroq)', async () => {
    await setup([log('L0', '2026-11-18T13:00:00Z', 'back-squat', [[50, 8]]), log('L1', '2026-11-25T02:00:00Z', 'back-squat', [[52.5, 8], [52.5, 7]], 52)]);
    const st = await cardState(user, NOW);
    expect(st.f).toEqual([52, 2, 788, 1]); // 52,5×8 + 52,5×7 = 787,5
  });

  it('maqsadlar yo‘q (eski ilova) va dam kuni — taxminiy suv maqsadi, ovqat maqsadsiz', async () => {
    await setup();
    const st = await cardState(user, Date.parse('2026-11-26T03:30:00Z')); // payshanba — dam
    expect(st).toMatchObject({ t: '', n: 0, x: [], s: [0, 8], k: [0, 0] });
  });

  it('dam kuni: ertalab / kechqurun cho‘zilish to‘plami, bugungi daqiqalar va keyingi mashg‘ulot', async () => {
    await setup([meta({ stretchLog: { '2026-11-26': 2 } })]);
    const am = await cardState(user, THU);
    expect(am).toMatchObject({ t: '', f: 0, z: [2, STRETCHES['stretch-morning'].m], nx: 'Keyingi — dushanba: Yuqori tana · 1 mashq' });
    expect(am.rt).toEqual(STRETCHES['stretch-morning'].st);
    const pm = await cardState(user, Date.parse('2026-11-26T14:00:00Z')); // 19:00
    expect(pm.rt).toEqual(STRETCHES['stretch-evening'].st);
    expect(pm.z[1]).toBe(STRETCHES['stretch-evening'].m);
    // seshanba: ertaga chorshanba — «Pastki tana»
    expect((await cardState(user, Date.parse('2026-11-24T03:30:00Z'))).nx).toBe('Ertaga: Pastki tana · 4 mashq');
    // haqiqiy holat qisqartirilmaydi
    expect(JSON.parse(pack(am)).rt).toEqual(am.rt);
    // mashg'ulot kunida dam kuni maydonlari yo'q
    expect(await cardState(user, NOW)).not.toHaveProperty('rt');
    expect(await cardState(user, NOW)).not.toHaveProperty('q');
  });

  it('chat_data 1024 baytdan oshmaydi (dam kuni ham — uzun qadam nomlari qisqaradi)', () => {
    const long = 'Juda uzun cho‘zilish nomi — o‘zbekcha harflar bilan '.repeat(3);
    const rest = { d: '2026-11-26', wd: 'Payshanba', t: '', n: 0, m: 0, x: [], e: 0, s: [3, 10], k: [820, 2400], h: [1, 3], f: 0, z: [0, 6], nx: 'Ertaga: kuch mashg‘uloti · 6 mashq', rt: Array.from({ length: 16 }, (_, i) => [long + i, 30]) };
    const out = pack(rest);
    expect(new TextEncoder().encode(out).length).toBeLessThanOrEqual(1024);
    expect(JSON.parse(out).rt.length).toBeGreaterThanOrEqual(6);
  });

  it('chat_data 1024 baytdan oshmaydi', () => {
    const long = 'Juda uzun mashq nomi — o‘zbekcha harflar bilan '.repeat(4);
    const st = { d: '2026-11-25', wd: 'Chorshanba', t: long, n: 9, m: 90, x: [[long, '3×8 · 100 kg'], [long, '3×8'], [long, '3×8']], e: 6, s: [3, 10], k: [820, 2400], h: [1, 3], f: 0 };
    expect(new TextEncoder().encode(pack(st)).length).toBeLessThanOrEqual(1024);
  });
});

describe('Bugungi karta: vidjet so‘rovlari', () => {
  it('+1 suv: bulutga yoziladi (ilova sinxronda oladi), xabar holati yangilanadi, javobda yangi holat', async () => {
    await setup([meta({ water: { '2026-11-25': 500 }, settings: { sound: true } })]);
    await onWidgetQuery(q('w:2026-11-25'), NOW);
    const ans = answers();
    expect(JSON.parse(ans[0].data!).s[0]).toBe(3);
    const edit = calls.find((c) => c.method === 'editMessageWidgetData')!.params as { chat_id: number; message_id: number; chat_data: string };
    expect(edit).toMatchObject({ chat_id: 4001, message_id: 77 });
    expect(JSON.parse(edit.chat_data).s[0]).toBe(3);
    // ilova keyingi sinxronda suvni oladi; boshqa sozlamalar saqlanadi
    const docs = (await sync({ since: 0, changes: [] }, A)).docs as { kind: string; data: { water: Record<string, number>; settings: object } }[];
    const m = docs.find((d) => d.kind === 'meta')!;
    expect(m.data.water['2026-11-25']).toBe(750);
    expect(m.data.settings).toEqual({ sound: true });
  });

  it('yangilash (r:) — holat qaytadi, xabar tahrirlanmaydi; handler ham shunday', async () => {
    await setup();
    await widgetQuery(q('r:2026-11-25'));
    expect(calls.some((c) => c.method === 'editMessageWidgetData')).toBe(false);
    expect(answers()).toHaveLength(1);
  });

  it('o‘tgan kun kartasi, noto‘g‘ri so‘rov yoki ro‘yxatdan o‘tmagan — holat o‘zgarmaydi, bo‘sh javob', async () => {
    await setup([meta({ water: { '2026-11-25': 500 } })]);
    await onWidgetQuery(q('w:2026-11-24'), NOW);
    await onWidgetQuery(q('w:yo‘q'), NOW);
    await onWidgetQuery(q('w:2026-11-25', { from: { id: 999 } }), NOW);
    expect(answers().every((a) => a.data === undefined)).toBe(true);
    expect(answers()).toHaveLength(3);
    const st = await cardState(user, NOW);
    expect(st.s[0]).toBe(2);
  });

  it('cho‘zilish (s:KUN:DAQ): daqiqalar bulutga — ilovadagi «Cho‘zilish» halqasiga; 1–30 oralig‘ida', async () => {
    await setup([meta({ stretchLog: { '2026-11-26': 1 }, water: { '2026-11-26': 250 } })]);
    await onWidgetQuery(q('s:2026-11-26:6'), THU);
    expect(JSON.parse(answers()[0].data!).z).toEqual([7, 6]);
    expect(calls.some((c) => c.method === 'editMessageWidgetData')).toBe(true);
    await onWidgetQuery(q('s:2026-11-26:99'), THU); // ko'pi bilan 30
    await onWidgetQuery(q('s:2026-11-26'), THU); // daqiqasiz — 1
    await onWidgetQuery(q('s:2026-11-25:5'), THU); // o'tgan kun — yozilmaydi
    const docs = (await sync({ since: 0, changes: [] }, A)).docs as { kind: string; data: { stretchLog: Record<string, number>; water: Record<string, number> } }[];
    const m = docs.find((d) => d.kind === 'meta')!;
    expect(m.data.stretchLog).toEqual({ '2026-11-26': 38 });
    expect(m.data.water).toEqual({ '2026-11-26': 250 });
  });

  it('kunlik savol: javobgacha to‘g‘risi yashirin; javobdan keyin — to‘g‘ri/xato, izoh, dars; kuniga bitta javob', async () => {
    await setup();
    const st = await cardState(user, THU);
    const [text, opts, a, c, e, lesson, streak] = st.q;
    const item = QUIZ.find((x) => x[0] === text)!;
    expect([opts, a, c, e, lesson, streak]).toEqual([item[1], -1, -1, '', '', 0]);
    const right = item[2];
    const wrong = (right + 1) % item[1].length;
    await onWidgetQuery(q(`a:2026-11-26:${wrong}`), THU);
    const after = JSON.parse(answers()[0].data!).q;
    expect(after.slice(2)).toEqual([wrong, right, item[3], item[4], 0]);
    expect(calls.some((x) => x.method === 'editMessageWidgetData')).toBe(true);
    // ikkinchi javob hisoblanmaydi; noto'g'ri raqam — e'tiborsiz
    await onWidgetQuery(q(`a:2026-11-26:${right}`), THU);
    await onWidgetQuery(q('a:2026-11-26:9'), THU);
    expect((await cardState(user, THU)).q[2]).toBe(wrong);
  });

  it('kunlik savol: ketma-ket to‘g‘ri javoblar seriyasi; har kuni boshqa savol', async () => {
    await setup();
    const days = ['2026-11-26', '2026-11-27', '2026-11-28'];
    const texts = new Set<string>();
    for (const [i, d] of days.entries()) {
      const at = Date.parse(`${d}T03:30:00Z`);
      const st = await cardState(user, at);
      texts.add(st.q[0]);
      const item = QUIZ.find((x) => x[0] === st.q[0])!;
      await onWidgetQuery(q(`a:${d}:${i === 0 ? (item[2] + 1) % item[1].length : item[2]}`), at); // birinchisi — xato
    }
    expect(texts.size).toBe(3);
    expect((await cardState(user, Date.parse('2026-11-28T05:00:00Z'))).q[6]).toBe(2);
    // o'tgan kunga javob — yozilmaydi
    await onWidgetQuery(q('a:2026-11-27:0'), Date.parse('2026-11-29T03:30:00Z'));
    expect(JSON.parse(answers()[answers().length - 1].data ?? 'null')).toBeNull();
  });

  it('suv hech qachon yozilmagan foydalanuvchida meta hujjati yaratiladi', async () => {
    await setup();
    await onWidgetQuery(q('w:2026-11-25'), NOW);
    const st = await cardState(user, NOW);
    expect(st.s[0]).toBe(1);
  });
});

describe('/bugun buyrug‘i', () => {
  const msg = (from = 4001) => ({ message_id: 5, chat: { id: from, type: 'private' }, from: { id: from, first_name: 'Sardor' }, text: '/bugun', date: 0 });
  type W = { chat_id: number; caption: string; chat_data: string; allow_queries: boolean; reply_markup: { inline_keyboard: { text: string; web_app: { url: string } }[][] } };

  it('ro‘yxatdan o‘tgan — karta vidjeti, izohi va «Boshlash» tugmasi', async () => {
    await setup();
    await onMessage(msg());
    const w = calls.find((c) => c.method === 'sendWidget')!.params as W;
    expect(w.chat_id).toBe(4001);
    expect(w.allow_queries).toBe(true);
    expect(JSON.parse(w.chat_data)).toHaveProperty('s');
    expect(w.reply_markup.inline_keyboard[0][0].web_app.url).toBe('https://app1.tgcloud.ai/');
  });

  it('vidjet yuborilmasa — oddiy matn; ro‘yxatdan o‘tmagan — /start javobi', async () => {
    await setup();
    replies.sendWidget = () => {
      throw Object.assign(new Error('x'), { code: 400, description: 'Bad Request: method not found' });
    };
    await onMessage(msg());
    const t = calls.find((c) => c.method === 'sendMessage')!.params as { text: string };
    expect(t.text).toMatch(/Bugun/);
    expect(t.text).not.toMatch(/Vidjet yuborilmadi/);
    // admin — sababni xabar tagida ko'radi
    await db.run(sql`INSERT INTO settings (key, value) VALUES ('admin_ids', '4001')`);
    calls.length = 0;
    await onMessage(msg());
    expect((calls.find((c) => c.method === 'sendMessage')!.params as { text: string }).text).toMatch(/Vidjet yuborilmadi \(faqat adminga ko‘rinadi\): 400 Bad Request: method not found$/);
    calls.length = 0;
    await onMessage(msg(5555));
    expect(calls.some((c) => c.method === 'sendWidget')).toBe(false);
    expect((calls.find((c) => c.method === 'sendMessage')!.params as { text: string }).text).toMatch(/Ilovani ochish|GYMbos/);
  });
});

describe('/start — ro‘yxatdan o‘tgan foydalanuvchiga karta', () => {
  const msg = (text: string, from = 4001) => ({ message_id: 5, chat: { id: from, type: 'private' }, from: { id: from, first_name: 'Sardor' }, text, date: 0 });

  it('/start — salom va bugungi karta; /start f_KOD — do‘st taklifi salomi', async () => {
    await setup();
    await onMessage(msg('/start'));
    const w = calls.find((c) => c.method === 'sendWidget')!.params as { caption: string };
    expect(w.caption.startsWith('Salom, Sardor! 👋\n')).toBe(true);
    calls.length = 0;
    await onMessage(msg('/start f_ab12cd34'));
    expect(calls.some((c) => c.method === 'sendWidget')).toBe(false);
    expect((calls.find((c) => c.method === 'sendMessage')!.params as { text: string }).text).toContain('taklif qildi');
  });

  it('ro‘yxatdan o‘tmagan: /start — odatiy salom, /bugun — nima qilish kerakligi va «Ochish» tugmasi', async () => {
    await onMessage(msg('/start', 6006));
    await onMessage(msg('/bugun', 6006));
    const [a, b] = calls.filter((c) => c.method === 'sendMessage').map((c) => c.params as { text: string; reply_markup: { inline_keyboard: { web_app?: { url: string } }[][] } });
    expect(a.text).toContain('Salom, Sardor!');
    expect(b.text).toContain('ro‘yxatdan o‘tgandan keyin');
    expect(b.reply_markup.inline_keyboard[0][0].web_app?.url).toBe('https://app1.tgcloud.ai/');
    expect(calls.some((c) => c.method === 'sendWidget')).toBe(false);
  });
});

describe('Bugungi karta: vidjet kodi', () => {
  it('HTML chegaralarda: ≤ 32 KB va siqilganda ≤ 4 KB (zaxira bilan)', () => {
    const raw = new TextEncoder().encode(WIDGET_HTML);
    expect(raw.length).toBeLessThan(32768);
    expect(deflateSync(raw, { level: 9 }).length).toBeLessThan(3800);
    expect(WIDGET_HTML).not.toContain('\u0000');
    // tarmoq yo'q: tashqi manbalar ishlatilmaydi
    expect(WIDGET_HTML).not.toMatch(/src=|fetch\(|https?:/);
  });

  it('mashq nomlari ilova katalogi bilan bir xil (npx vite-node scripts/tgcloud/genExNames.ts)', () => {
    expect(EX_NAMES).toEqual(Object.fromEntries(Object.values(EXERCISE_MAP).map((e) => [e.id, e.name])));
  });

  it('cho‘zilish to‘plamlari ilovadagi bilan bir xil (npx vite-node scripts/tgcloud/genExNames.ts)', () => {
    for (const id of ['stretch-morning', 'stretch-evening']) {
      const r = ROUTINE_MAP[id];
      expect(STRETCHES[id as keyof typeof STRETCHES]).toEqual({ t: r.title, m: routineMinutes(r), st: stretchSteps(r).map((x) => [x.side ? `${x.ex.name} — ${x.side}` : x.ex.name, x.sec]) });
    }
  });

  it('vidjet manbadan yaratilgan (scripts/tgcloud/widget/card.html → npx vite-node scripts/tgcloud/genExNames.ts)', () => {
    expect(WIDGET_HTML).toBe(buildWidget());
  });

  it('dam kuni: cho‘zilish va nafas pleyeri (pauza / keyingi / to‘xtatish), kunlik savol, tugagach daqiqalar yoziladi', () => {
    for (const id of ['gs', 'gb', 'pp', 'nx', 'xx', 'sv', 'wa', 'gq', 'qb']) expect(WIDGET_HTML).toContain(`id="${id}"`);
    expect(WIDGET_HTML).toMatch(/request\("s:"\+\w+\.d\+":"\+\w+\.min\)/);
    expect(WIDGET_HTML).toMatch(/request\("a:"\+\w+\.d\+":"\+\w+\[1\]\)/);
    expect(WIDGET_HTML).toMatch(/Nafas oling.*Ushlang.*Chiqaring/);
  });

  it('kunlik savollar ilovadagi darslar testlaridan (javob joyi aralashtirilgan, to‘g‘risi o‘zgarmagan)', () => {
    expect(QUIZ).toEqual(quizItems());
    expect(QUIZ.length).toBeGreaterThanOrEqual(20);
    for (const [, opts, c] of QUIZ) expect(c).toBeLessThan(opts.length);
    // to'g'ri javob doim bir joyda emas, lekin matni darsdagi bilan bir xil
    expect(new Set(QUIZ.map((x) => x[2])).size).toBeGreaterThan(1);
    const orig = LESSONS.flatMap((l) => l.quiz);
    QUIZ.forEach(([q, opts, c], i) => {
      expect(q).toBe(orig[i].q);
      expect(opts[c]).toBe(orig[i].options[orig[i].correct]);
      expect([...opts].sort()).toEqual([...orig[i].options].sort());
    });
  });
});
