// Bugungi kun holati (cardState) — bulutdagi hujjatlardan (docs) hisoblanadi; chatdagi kun kartasini lib/dayCard.js shu holatdan chizadi.
// Shu yerda vidjet varianti ham bor (Bot API 10.4: sendWidget, widget_query): Telegram uni botga hali ochmagan (INPUT_MEDIA_WIDGET_NOT_ALLOWED),
// shuning uchun yuborilmaydi; ochilgan-ochilmaganini CI «Karta tekshiruvi» ko'rsatadi. Vidjet so'rovlari: r:KUN — holat, w:KUN — +1 suv.
// Cheklovlar: HTML ≤ 32 KB va siqilganda ≤ 4 KB; chat_data / javob ≤ 1024 bayt; vidjetda tarmoq yo'q — hammasi bot orqali.
import { api, db } from 'sdk';
import { sql } from 'sdk/db';
import { artOf, REST_ART } from './bodyArt.js';
import { EX_NAMES } from './exnames.js';
import { QUIZ } from './quiz.js';
import { STRETCHES } from './stretches.js';
import { WIDGET_HTML } from './widget.js';
import { bumpStretch, bumpWater } from './sync.js';

const DAY_MS = 24 * 3600 * 1000;
const WEEKDAYS = ['Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba', 'Yakshanba'];
const localDate = (ms, tz) => new Date(ms + tz * 60000).toISOString().slice(0, 10);
const json = (s) => {
  try {
    return JSON.parse(s);
  } catch {
    return null;
  }
};
const kg1 = (n) => String(Math.round(n * 10) / 10).replace('.', ',');
const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);

async function docOf(uid, kind, id) {
  const r = await db.get(sql`SELECT data FROM docs WHERE user_id = ${uid} AND kind = ${kind} AND doc_id = ${id} AND deleted = 0`);
  return r ? json(r.data) : null;
}

/** «Kunlik savol»: har kuni boshqa savol (foydalanuvchilar bo'yicha surilgan — do'stlarda har xil) */
const quizIndex = (uid, day) => (((Math.floor(Date.parse(day) / DAY_MS) + num(uid) * 7) % QUIZ.length) + QUIZ.length) % QUIZ.length;

/** q: [savol, [javoblar], tanlangan (-1 — hali yo'q), to'g'risi (javobdan keyin), izoh, dars, ketma-ket to'g'ri javoblar] */
export async function quizState(uid, day) {
  const ans = await db.get(sql`SELECT q, a FROM quiz_answers WHERE user_id = ${uid} AND day = ${day}`);
  const hist = await db.all(sql`SELECT ok FROM quiz_answers WHERE user_id = ${uid} ORDER BY day DESC LIMIT 100`);
  let streak = 0;
  while (streak < hist.length && hist[streak].ok) streak++;
  const [q, opts, c, e, lesson] = QUIZ[ans ? num(ans.q) % QUIZ.length : quizIndex(uid, day)];
  return ans ? [q, opts, num(ans.a), c, e, lesson, streak] : [q, opts, -1, -1, '', '', streak];
}

/** Javob: kuniga bittasi hisoblanadi (keyingilari e'tiborsiz) */
export async function answerQuiz(uid, day, a) {
  const qi = quizIndex(uid, day);
  if (!(a >= 0 && a < QUIZ[qi][1].length)) return;
  await db.run(sql`INSERT INTO quiz_answers (user_id, day, q, a, ok) VALUES (${uid}, ${day}, ${qi}, ${a}, ${a === QUIZ[qi][2] ? 1 : 0}) ON CONFLICT DO NOTHING`);
}

/** Bajarilgan ishchi setlar (isinish emas) */
const work = (e) => (Array.isArray(e?.sets) ? e.sets : []).filter((s) => s && s.done && !s.warmup);

/**
 * Bugungi karta holati (u — users qatori: id, tz_offset). Qisqa kalitlar — chat_data 1024 baytga sig'sin:
 * d kun, wd hafta kuni, t mashg'ulot nomi ('' — dam), n mashqlar soni, m daqiqa, x [[nomi, tafsilot]] (3 tagacha), e qolgan mashqlar,
 * s [suv stakan, maqsad], k [kkal, maqsad], h [shu hafta, rejada], f bajarilgan bo'lsa [daqiqa, set, kg, rekord] aks holda 0.
 * Dam kuni: z [cho'zilish daqiqasi, to'plam daqiqasi], rt [[qadam, soniya]], nx keyingi mashg'ulot [qachon, nima] yoki 0, q kunlik savol (quizState).
 * Faqat chatdagi karta uchun: rk — cho'zilish to'plami (m ertalabki | e kechki), sex m | f va art — tana rasmi (lib/bodyArt.js), lid — bugungi mashg'ulot yozuvi, mv — bugungini ko'chirish mumkin
 * bo'lgan eng yaqin kun [necha kundan keyin, kun nomi, dastur kuni], bk — shu hafta oldinga surilgan mashg'ulot [dastur kuni, nomi].
 */
export async function cardState(u, nowMs = Date.now()) {
  const tz = num(u.tz_offset ?? 300);
  const local = new Date(nowMs + tz * 60000);
  const today = local.toISOString().slice(0, 10);
  const weekday = (local.getUTCDay() + 6) % 7;
  const weekStart = localDate(nowMs - weekday * DAY_MS, tz);
  const [program, meta, food, profile] = await Promise.all([docOf(u.id, 'program', 'current'), docOf(u.id, 'meta', 'state'), docOf(u.id, 'food', today), docOf(u.id, 'profile', 'me')]);
  const days = Array.isArray(program?.days) ? program.days.filter(Boolean) : [];
  // shu haftaga ko'chirilgan kunlar (ilovadagi «Boshqa kunga»)
  const wm = meta?.weekMoves && meta.weekMoves.week === weekStart && meta.weekMoves.moves && typeof meta.weekMoves.moves === 'object' ? meta.weekMoves.moves : null;
  const dayOf = (d) => (wm && Number.isInteger(wm[d.id]) ? wm[d.id] : d.weekday);
  const day = days.find((d) => dayOf(d) === weekday) ?? null;
  const logs = (await db.all(sql`SELECT data FROM docs WHERE user_id = ${u.id} AND kind = 'log' AND deleted = 0 AND updated_at >= ${nowMs - 180 * DAY_MS}`))
    .map((r) => json(r.data))
    .filter((l) => l && l.finishedAt && typeof l.startedAt === 'string' && !Number.isNaN(Date.parse(l.startedAt)))
    .sort((a, b) => a.startedAt.localeCompare(b.startedAt));
  const dateOf = (l) => localDate(Date.parse(l.startedAt), tz);

  // bugun bajarilgan bo'lsa — natija va rekordlar (shu mashqdagi avvalgi eng og'ir setdan og'irroq)
  let f = 0;
  let lid = '';
  let art = day ? artOf(day.exercises) : REST_ART;
  const todays = logs.filter((l) => dateOf(l) === today);
  if (todays.length) {
    const l = todays[todays.length - 1];
    let sets = 0;
    let vol = 0;
    let prs = 0;
    for (const e of Array.isArray(l.exercises) ? l.exercises : []) {
      const ws = work(e);
      sets += ws.length;
      vol += ws.reduce((a, s) => a + num(s.kg) * num(s.reps), 0);
      const top = Math.max(0, ...ws.map((s) => num(s.kg)));
      if (!top) continue;
      const prev = Math.max(0, ...logs.filter((x) => x.startedAt < l.startedAt).flatMap((x) => (x.exercises ?? []).filter((y) => y && y.exerciseId === e.exerciseId).flatMap(work).map((s) => num(s.kg))));
      if (prev > 0 && top > prev) prs++;
    }
    f = [Math.round(num(l.durationMin)), sets, Math.round(vol), prs];
    lid = typeof l.id === 'string' ? l.id.slice(0, 64) : '';
    art = artOf((Array.isArray(l.exercises) ? l.exercises : []).filter((e) => e && work(e).length).map((e) => ({ exerciseId: e.exerciseId, sets: work(e).length })));
  }

  // bugungi mashqlar: nomi, set × takror va oxirgi ishchi vazn (chiziqli A/B dasturida navbatni ilova hisoblaydi — ro'yxat yo'q)
  const linear = program?.method === 'linear';
  const planned = day && Array.isArray(day.exercises) ? day.exercises.filter((pe) => pe && EX_NAMES[pe.exerciseId]) : [];
  const shown = linear ? [] : planned;
  const lastKg = (id) => {
    for (let i = logs.length - 1; i >= 0; i--) {
      const e = (logs[i].exercises ?? []).find((y) => y && y.exerciseId === id);
      const top = e ? Math.max(0, ...work(e).map((s) => num(s.kg))) : 0;
      if (top > 0) return top;
    }
    return 0;
  };
  const x = shown.slice(0, 3).map((pe) => {
    const k = lastKg(pe.exerciseId);
    const [lo, hi] = [pe.repMin ?? pe.repMax, pe.repMax ?? pe.repMin];
    const sr = pe.sets ? `${pe.sets} × ${lo !== hi ? `${lo}–${hi}` : (hi ?? '')}` : '';
    return [EX_NAMES[pe.exerciseId], [sr, k ? `${kg1(k)} kg` : ''].filter(Boolean).join(', ')];
  });

  // halqalar: suv (stakan = 250 ml), ovqat (kkal), hafta (bajarilgan / rejadagi kunlar); maqsadlarni ilova yozadi (meta.targets)
  const t = meta?.targets && typeof meta.targets === 'object' ? meta.targets : {};
  const waterMl = num(meta?.water?.[today]);
  const waterGoal = Math.max(1, Math.round(((num(t.waterMl) || 2000) + (day ? num(t.waterTrainMl) : 0)) / 250));
  const kcal = Array.isArray(food) ? Math.round(food.reduce((a, e) => a + num(e?.kcal), 0)) : 0;
  const weekLogs = logs.filter((l) => {
    const d = dateOf(l);
    return d >= weekStart && d <= today;
  });
  const title = !day ? '' : linear ? 'Kuch mashg‘uloti' : String(day.title || 'Mashg‘ulot').slice(0, 40);
  // bugungini ko'chirish: shu haftada bugundan keyingi birinchi bo'sh kun (ilovadagi freeDays bilan bir xil qoida)
  let mv = null;
  if (day && !f) {
    const taken = new Set(days.filter((d) => d !== day).map(dayOf));
    for (let w = weekday + 1; w < 7 && !mv; w++) if (!taken.has(w)) mv = [w - weekday, WEEKDAYS[w], day.id];
  }
  // bugun bo'sh, lekin shu hafta keyinroqqa surilgan (hali qilinmagan) mashg'ulot bor — bugunga qaytarsa bo'ladi
  const later = !day && !f && wm ? days.find((d) => Number.isInteger(wm[d.id]) && wm[d.id] > weekday && d.weekday <= weekday && !weekLogs.some((l) => l.dayId === d.id)) : null;
  // dam kuni: chatdagi cho'zilish (kunduzi — «Ertalabki uyg'onish», 15:00 dan — «Uyqudan oldin»), cho'zilish halqasi, keyingi mashg'ulot
  let rest = null;
  if (!day) {
    const rk = local.getUTCHours() < 15 ? 'm' : 'e';
    const r = STRETCHES[rk === 'm' ? 'stretch-morning' : 'stretch-evening'];
    let nx = 0;
    for (let k = 1; k <= 7 && days.length; k++) {
      const wd = (weekday + k) % 7;
      // shu haftaning ko'chirishlari faqat shu hafta ichida amal qiladi
      const nd = days.find((d) => (weekday + k <= 6 ? dayOf(d) : d.weekday) === wd);
      if (!nd) continue;
      const nt = linear ? 'kuch mashg‘uloti' : String(nd.title || 'mashg‘ulot').slice(0, 30);
      nx = [k === 1 ? 'Ertaga' : WEEKDAYS[wd], `${nt}, ${(nd.exercises ?? []).length} ta mashq`];
      break;
    }
    rest = { rk, z: [Math.round(num(meta?.stretchLog?.[today])), r.m], rt: r.st, nx, q: await quizState(u.id, today) };
  }
  return {
    d: today,
    wd: WEEKDAYS[weekday],
    t: title,
    n: day ? (Array.isArray(day.exercises) ? day.exercises.length : 0) : 0,
    m: day ? Math.round(num(day.estMin)) : 0,
    x,
    e: Math.max(0, shown.length - x.length),
    s: [Math.round(waterMl / 250), waterGoal],
    k: [kcal, Math.round(num(t.kcal))],
    h: [weekLogs.length, days.length],
    f,
    ...(rest ?? {}),
    sex: profile?.sex === 'female' ? 'f' : 'm',
    art,
    lid,
    mv,
    bk: later ? [later.id, String(later.title || 'Mashg‘ulot').slice(0, 30)] : null,
  };
}

/** Vidjet: bitta HTML hujjat (tarmoqsiz QuickJS). Holat — TelegramWidget.chatData; ko'ringanda va har daqiqada yangilanadi.
 * Manba — scripts/tgcloud/widget/card.html; bu yerga siqilgan nusxasi keladi (lib/widget.js, genExNames.ts yaratadi). */
export { WIDGET_HTML };

/** sendWidget xatosi — qisqa tavsif (analitika va adminga): { code, description } */
export const widgetError = (e) => ({ code: Number(e && e.code) || 0, description: String((e && (e.description || e.message)) || e || '').slice(0, 200) });

const bytes = (s) => new TextEncoder().encode(s).length;
/** chat_data / javob: 1024 baytdan oshmasin (uzun nomlar qisqartiriladi, kerak bo'lsa ro'yxat tushiriladi) */
export function pack({ sex, art, lid, mv, bk, rk, ...full }) {
  const st = full.nx === undefined ? full : { ...full, nx: full.nx ? full.nx.join(': ') : '' };
  let s = JSON.stringify(st);
  if (bytes(s) <= 1000) return s;
  const cut = (n, k) => (n.length > k ? n.slice(0, k - 1) + '…' : n);
  const short = {
    ...st,
    x: st.x.map(([n, v]) => [cut(n, 24), v]),
    ...(st.rt ? { rt: st.rt.map(([n, sec]) => [cut(n, 26), sec]) } : {}),
    ...(st.q ? { q: [...st.q.slice(0, 4), cut(st.q[4], 90), '', st.q[6]] } : {}),
  };
  s = JSON.stringify(short);
  if (bytes(s) <= 1000) return s;
  return JSON.stringify({ ...short, x: [], e: 0, t: cut(st.t, 24), ...(st.rt ? { rt: st.rt.slice(0, 6) } : {}) });
}

/** Vidjet so'rovi (handlers/widget_query): r:KUN — yangi holat; w:KUN — +1 stakan suv; s:KUN:DAQIQA — cho'zilish. O'tgan kun kartasi o'zgarmaydi. */
export async function onWidgetQuery(q, nowMs = Date.now()) {
  const answer = (data) => api.answerWidgetQuery({ widget_query_id: q.id, ...(data ? { data } : {}) });
  const tgId = Number(q?.from?.id);
  const m = /^([rwsa]):(\d{4}-\d{2}-\d{2})(?::(\d{1,2}))?$/.exec(String(q?.data ?? ''));
  const u = Number.isSafeInteger(tgId) && tgId > 0 ? await db.get(sql`SELECT id, tg_id, tz_offset, registered_at FROM users WHERE tg_id = ${tgId}`) : null;
  if (!m || !u || u.registered_at == null) return answer();
  if (m[2] !== localDate(nowMs, num(u.tz_offset ?? 300))) return answer();
  if (m[1] === 'w') await bumpWater(u.id, m[2], 250);
  // chatda tugatilgan cho'zilish — daqiqalar ilovadagi «Cho'zilish» halqasiga ham qo'shiladi
  if (m[1] === 's') await bumpStretch(u.id, m[2], Math.min(30, Math.max(1, Number(m[3]) || 1)));
  // «Kunlik savol» javobi (a:KUN:javob)
  if (m[1] === 'a' && m[3] !== undefined) await answerQuiz(u.id, m[2], Number(m[3]));
  const st = pack(await cardState(u, nowMs));
  if (m[1] !== 'r' && q.chat && q.message_id) {
    // xabardagi holat ham yangilanadi (vidjet qayta yaratilganda ham to'g'ri chiqsin); «o'zgarmadi» xatosi — e'tiborsiz
    try {
      await api.editMessageWidgetData({ chat_id: q.chat.id, message_id: q.message_id, chat_data: st });
    } catch {
      /* not modified / eski xabar */
    }
  }
  return answer(st);
}
