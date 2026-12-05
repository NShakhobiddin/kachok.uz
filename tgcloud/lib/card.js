// «Bugungi karta»: bot xabari ichidagi jonli HTML vidjet (Bot API 10.4: sendWidget, widget_query).
// Ertalabki eslatma (lib/remind.js) shu kartani yuboradi: bugungi mashg'ulot, suv · ovqat · hafta halqalari va «+1 suv».
// Vidjet ko'ringanda botdan yangi holatni so'raydi (r:KUN), «+1 suv» — w:KUN. Holat bulutdagi hujjatlardan (docs) hisoblanadi.
// Cheklovlar: HTML ≤ 32 KB va siqilganda ≤ 4 KB; chat_data / javob ≤ 1024 bayt; vidjetda tarmoq yo'q — hammasi bot orqali.
import { api, db } from 'sdk';
import { sql } from 'sdk/db';
import { appUrl } from './bot.js';
import { EX_NAMES } from './exnames.js';
import { bumpWater } from './sync.js';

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

/** Bajarilgan ishchi setlar (isinish emas) */
const work = (e) => (Array.isArray(e?.sets) ? e.sets : []).filter((s) => s && s.done && !s.warmup);

/**
 * Bugungi karta holati (u — users qatori: id, tz_offset). Qisqa kalitlar — chat_data 1024 baytga sig'sin:
 * d kun, wd hafta kuni, t mashg'ulot nomi ('' — dam), n mashqlar soni, m daqiqa, x [[nomi, tafsilot]] (3 tagacha), e qolgan mashqlar,
 * s [suv stakan, maqsad], k [kkal, maqsad], h [shu hafta, rejada], f bajarilgan bo'lsa [daqiqa, set, kg, rekord] aks holda 0.
 */
export async function cardState(u, nowMs = Date.now()) {
  const tz = num(u.tz_offset ?? 300);
  const local = new Date(nowMs + tz * 60000);
  const today = local.toISOString().slice(0, 10);
  const weekday = (local.getUTCDay() + 6) % 7;
  const weekStart = localDate(nowMs - weekday * DAY_MS, tz);
  const [program, meta, food] = await Promise.all([docOf(u.id, 'program', 'current'), docOf(u.id, 'meta', 'state'), docOf(u.id, 'food', today)]);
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
    const sr = pe.sets ? `${pe.sets}×${pe.repMax ?? pe.repMin ?? ''}` : '';
    return [EX_NAMES[pe.exerciseId], [sr, k ? `${kg1(k)} kg` : ''].filter(Boolean).join(' · ')];
  });

  // halqalar: suv (stakan = 250 ml), ovqat (kkal), hafta (bajarilgan / rejadagi kunlar); maqsadlarni ilova yozadi (meta.targets)
  const t = meta?.targets && typeof meta.targets === 'object' ? meta.targets : {};
  const waterMl = num(meta?.water?.[today]);
  const waterGoal = Math.max(1, Math.round(((num(t.waterMl) || 2000) + (day ? num(t.waterTrainMl) : 0)) / 250));
  const kcal = Array.isArray(food) ? Math.round(food.reduce((a, e) => a + num(e?.kcal), 0)) : 0;
  const weekDone = logs.filter((l) => {
    const d = dateOf(l);
    return d >= weekStart && d <= today;
  }).length;
  const title = !day ? '' : linear ? 'Kuch mashg‘uloti' : String(day.title || 'Mashg‘ulot').slice(0, 40);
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
    h: [weekDone, days.length],
    f,
  };
}

const bytes = (s) => new TextEncoder().encode(s).length;
/** chat_data / javob: 1024 baytdan oshmasin (uzun nomlar qisqartiriladi, kerak bo'lsa ro'yxat tushiriladi) */
export function pack(st) {
  let s = JSON.stringify(st);
  if (bytes(s) <= 1000) return s;
  s = JSON.stringify({ ...st, x: st.x.map(([n, v]) => [n.slice(0, 24), v]) });
  if (bytes(s) <= 1000) return s;
  return JSON.stringify({ ...st, x: [], e: 0, t: st.t.slice(0, 24) });
}

/** Vidjet: bitta HTML hujjat (tarmoqsiz QuickJS). Holat — TelegramWidget.chatData; ko'ringanda va har daqiqada yangilanadi. */
export const WIDGET_HTML = `<style>
body{margin:0;padding:12px 12px max(12px,env(safe-area-inset-bottom));font-family:system-ui,sans-serif}
.k{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--tg-theme-hint-color)}
.t{font-size:19px;font-weight:800;margin-top:3px;line-height:1.2}
.s{font-size:14px;color:var(--tg-theme-hint-color);margin-top:3px}
.a{color:light-dark(#4d7a00,#c6f432);font-weight:700}
ul{list-style:none;margin:10px 0 0;padding:0}
li{display:flex;gap:8px;align-items:center;padding:6px 0;border-top:1px solid rgba(127,127,127,.18);font-size:14.5px}
li:first-child{border-top:0}
li i{width:18px;height:18px;border-radius:50%;border:2px solid rgba(127,127,127,.45);box-sizing:border-box;flex:none;font-style:normal;font-size:11px;font-weight:900;text-align:center;line-height:14px}
li i.o{background:#c6f432;border-color:#c6f432;color:#11150a}
li b{flex:1;min-width:0;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
li em{font-style:normal;color:var(--tg-theme-hint-color);white-space:nowrap}
.r{display:flex;justify-content:space-around;margin-top:12px}
.r div{text-align:center;font-size:13px;color:var(--tg-theme-hint-color)}
.r svg{display:block;width:58px;height:58px;margin:0 auto 4px}
.r text{font-size:14px;font-weight:800;fill:var(--tg-theme-text-color)}
.b{display:flex;margin-top:12px}
.b button{flex:1;height:42px;border-radius:12px;font-weight:700;font-size:15px}
.e{color:var(--tg-theme-destructive-text-color);text-align:center}
</style><div id="w"></div><script>
const W=window.TelegramWidget,box=document.getElementById('w');
let S=null,busy='',err='';
const P=(s)=>{try{return JSON.parse(s)}catch(e){return null}};
const z=(n)=>String(n).padStart(2,'0');
const today=()=>{const d=new Date();return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())};
const esc=(s)=>String(s).replace(/[&<>"]/g,(c)=>'&#'+c.charCodeAt(0)+';');
const sp=(n)=>String(n).replace(/\\B(?=(\\d{3})+(?!\\d))/g,' ');
const C=144.5;
function ring(v,max,txt,lbl){const p=max>0?Math.min(1,v/max):0;return '<div><svg viewBox="0 0 58 58"><circle cx="29" cy="29" r="23" fill="none" stroke="rgba(127,127,127,.22)" stroke-width="6"/>'+(p?'<circle cx="29" cy="29" r="23" fill="none" stroke="#c6f432" stroke-width="6" stroke-linecap="round" stroke-dasharray="'+(p*C).toFixed(1)+' '+C+'" transform="rotate(-90 29 29)"/>':'')+'<text x="29" y="34" text-anchor="middle">'+txt+'</text></svg>'+lbl+'</div>'}
function render(){
if(!S){box.innerHTML='<p class="s">Karta yuklanmoqda…</p>';return}
const old=S.d!==today(),f=S.f;
let h='<div class="k">'+esc(S.wd)+' · '+(old?'o‘tgan kun':f?'bajarildi ✓':'bugun')+'</div>';
if(S.t){
h+=f?'<div class="t">'+esc(S.t)+' — '+f[0]+' daqiqa</div><div class="s">'+f[1]+' set · '+sp(f[2])+' kg'+(f[3]?' · <span class="a">'+f[3]+' ta rekord</span>':'')+'</div>'
:'<div class="t">'+esc(S.t)+' — '+S.n+' mashq</div><div class="s">'+(S.m?'~'+S.m+' daqiqa · ':'')+'vaznlar ilovada tayyor</div>';
const ck='<i class="'+(f?'o':'')+'">'+(f?'✓':'')+'</i>';
if(S.x.length)h+='<ul>'+S.x.map((r)=>'<li>'+ck+'<b>'+esc(r[0])+'</b><em>'+esc(r[1])+'</em></li>').join('')+(S.e?'<li>'+ck+'<b>+'+S.e+' ta mashq</b></li>':'')+'</ul>';
}else h+='<div class="t">Dam olish kuni</div><div class="s">Suv iching va yengil cho‘ziling</div>';
h+='<div class="r">'+ring(S.s[0],S.s[1],S.s[0]+'/'+S.s[1],'Suv')+ring(S.k[0],S.k[1],S.k[0],'Ovqat')+ring(S.h[0],S.h[1],S.h[0]+'/'+S.h[1],'Hafta')+'</div>';
if(!old&&W)h+='<div class="b"><button id="wa"'+(busy?' disabled':'')+'>'+(busy||'+1 stakan suv')+'</button></div>';
if(err)h+='<p class="s e">'+err+'</p>';
box.innerHTML=h}
function hap(k){try{W.HapticFeedback&&W.HapticFeedback[k==='ok'?'notificationOccurred':'impactOccurred'](k==='ok'?'success':'light')}catch(e){}}
box.addEventListener('click',(e)=>{
if(!W||!S||busy||!e.target||e.target.id!=='wa')return;
const q=W.request('w:'+S.d);busy='Yozilmoqda…';err='';hap();render();
q.then((a)=>{const n=P(a&&a.result);if(n)S=n;busy='';hap('ok');render()},(x)=>{busy='';err=x&&x.code==='RATE_LIMITED'?'Biroz kuting va qayta bosing':'Yozilmadi — qayta bosing';render()})});
function refresh(){if(!W||!W.isActive||!S||busy||S.d!==today())return;W.request('r:'+S.d).then((a)=>{const n=P(a&&a.result);if(n){S=n;render()}},()=>{})}
if(W){S=P(W.chatData);W.onEvent('chatDataChanged',()=>{S=P(W.chatData)||S;render()});W.onEvent('activated',refresh);setInterval(refresh,60000)}
render();refresh();
</script>`;

/** Vidjet so'rovi (handlers/widget_query): r:KUN — yangi holat; w:KUN — +1 stakan suv. O'tgan kun kartasi o'zgarmaydi. */
export async function onWidgetQuery(q, nowMs = Date.now()) {
  const answer = (data) => api.answerWidgetQuery({ widget_query_id: q.id, ...(data ? { data } : {}) });
  const tgId = Number(q?.from?.id);
  const m = /^([rw]):(\d{4}-\d{2}-\d{2})$/.exec(String(q?.data ?? ''));
  const u = Number.isSafeInteger(tgId) && tgId > 0 ? await db.get(sql`SELECT id, tg_id, tz_offset, registered_at FROM users WHERE tg_id = ${tgId}`) : null;
  if (!m || !u || u.registered_at == null) return answer();
  if (m[2] !== localDate(nowMs, num(u.tz_offset ?? 300))) return answer();
  if (m[1] === 'w') await bumpWater(u.id, m[2], 250);
  const st = pack(await cardState(u, nowMs));
  if (m[1] === 'w' && q.chat && q.message_id) {
    // xabardagi holat ham yangilanadi (vidjet qayta yaratilganda ham to'g'ri chiqsin); «o'zgarmadi» xatosi — e'tiborsiz
    try {
      await api.editMessageWidgetData({ chat_id: q.chat.id, message_id: q.message_id, chat_data: st });
    } catch {
      /* not modified / eski xabar */
    }
  }
  return answer(st);
}

/**
 * /bugun buyrug'i: istalgan paytda bugungi karta (dam kunida ham — suv va halqalar). Ro'yxatdan o'tmagan — null.
 * { widget: sendWidget parametrlari, text: vidjet yuborilmasa — sendMessage parametrlari }
 */
export async function cardMessage(tgId, nowMs = Date.now(), greet = '') {
  const u = Number.isSafeInteger(Number(tgId)) ? await db.get(sql`SELECT id, tg_id, tz_offset, registered_at FROM users WHERE tg_id = ${Number(tgId)}`) : null;
  if (!u || u.registered_at == null) return null;
  const st = await cardState(u, nowMs);
  const url = await appUrl();
  const line = st.t ? `💪 Bugun — ${st.t}: ${st.n} ta mashq${st.m ? `, ~${st.m} daqiqa` : ''}.` : '🧘 Bugun dam olish kuni — suv iching va yengil cho‘ziling.';
  const caption = greet ? `${greet}\n${line}` : line;
  const markup = url ? { reply_markup: { inline_keyboard: [[{ text: st.t && !st.f ? '💪 Boshlash' : '💪 Ilovani ochish', web_app: { url } }]] } } : {};
  return {
    widget: { chat_id: u.tg_id, html: WIDGET_HTML, chat_data: pack(st), allow_queries: true, show_caption_above_media: true, caption, ...markup },
    text: { chat_id: u.tg_id, text: caption, ...markup },
  };
}
