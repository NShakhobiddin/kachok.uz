// Kun kartasining ko'rinishi (lib/dayCard.js yuboradi va tahrirlaydi): holat (lib/card.js cardState) → sarlavha, qatorlar, tugmalar.
// Uch xil chiqadi, mazmuni bir xil: rich — rasm va jadval (Bot API 10.1+ ilovalar), photo — rasm va izoh (hamma ilovalar), text — oddiy matn (zaxira).
import { STRETCHES } from './stretches.js';

const ROUTINE = { m: 'stretch-morning', e: 'stretch-evening' };
const sp = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** «Dushanba» → «dushanbaga» */
export const toDay = (name) => `${name.toLowerCase()}ga`;

const cb = (text, data, style) => ({ text, callback_data: data, ...(style ? { style } : {}) });
/** ilovani ochadigan tugma; ilova manzili noma'lum bo'lsa — yo'q */
const appBtn = (url) => (text, path, style) => (url ? { text, web_app: { url: url + path }, ...(style ? { style } : {}) } : null);
const grid = (rows) => rows.map((r) => r.filter(Boolean)).filter((r) => r.length);

/**
 * Kun kartasi. extra: note — sarlavha ostidagi gap (salom, hafta natijasi, «ko'chdi»), report — hisobot haftasi (YYYY-MM-DD).
 * Natija: { art, title, paras, rows [[chap, o'ng]], more, stats [[chap, o'ng]], kb }
 */
export function cardView(st, url, extra = {}) {
  const app = appBtn(url);
  const done = !!st.f;
  const rest = !st.t;
  const empty = !st.h[1];
  const stats = [
    ['Ovqat', `${sp(st.k[0])}${st.k[1] ? ` / ${sp(st.k[1])}` : ''} kkal`],
    ['Suv', `${st.s[0]} / ${st.s[1]} stakan`],
    ...(empty ? [] : [['Hafta', `${st.h[0]} / ${st.h[1]} kun`]]),
  ];
  const daily = [cb('+1 stakan suv', `k:w:${st.d}`), app('Nima yedim', 'nutrition?eat=1')];
  const report = extra.report ? [app('O‘tgan hafta hisoboti', `report?w=${extra.report}`)] : [];
  const paras = extra.note ? [extra.note] : [];
  // dam kuni: cho'zilish va kunlik savol shu chatning o'zida
  const calm = (main) => {
    if (!st.rk) return [];
    const q = st.q;
    return [
      cb(`Cho‘zilish, ${st.z[1]} daqiqa`, `k:s:${st.d}:0:0:${st.rk}`, main ? 'success' : undefined),
      ...(q ? [cb(q[2] < 0 ? 'Kunlik savol' : `Kunlik savol ${q[2] === q[3] ? '✓' : '✗'}`, `k:q:${st.d}`)] : []),
    ];
  };

  if (done) {
    const [min, sets, kg, prs] = st.f;
    return {
      art: st.art,
      title: `Bugun: ${st.t || 'mashg‘ulot'} bajarildi`,
      paras,
      rows: [['Vaqt', `${min} daqiqa`], ['Setlar', `${sets} ta`], ...(kg ? [['Ko‘tarilgan yuk', `${sp(kg)} kg`]] : []), ...(prs ? [['Yangi rekord', `${prs} ta`]] : [])],
      more: '',
      stats,
      kb: grid([[app('Natijani ko‘rish', st.lid ? `summary/${encodeURIComponent(st.lid)}` : 'progress', 'success')], calm(false), daily, report]),
    };
  }
  if (rest)
    return {
      art: st.art,
      title: empty ? 'Dastur hali tuzilmagan' : 'Bugun dam olish kuni',
      paras,
      rows: [...(st.z ? [['Cho‘zilish', `${st.z[0]} / ${st.z[1]} daqiqa`]] : []), ...(st.nx ? [[st.nx[0], st.nx[1]]] : [])],
      more: '',
      stats,
      kb: grid([
        empty ? [app('Dastur tuzish', '', 'success')] : [],
        calm(!empty),
        st.bk ? [cb(`«${st.bk[1]}»ni bugun qilaman`, `k:u:${st.d}`)] : [],
        daily,
        [st.z && !empty ? app('Ilovada cho‘zilish', `stretch/${ROUTINE[st.rk]}`) : null],
        report,
      ]),
    };
  // mashg'ulot kuni: reja qisqa bo'lsa (35 daqiqagacha) — «15 daqiqam bor»
  const short = st.m && st.m <= 35 ? 15 : 30;
  return {
    art: st.art,
    title: `Bugun: ${st.t}${st.m ? `, ${st.m} daqiqa` : ''}`,
    paras,
    rows: st.x.map(([n, v]) => [n, v]),
    more: st.e ? `yana ${st.e} ta mashq` : !st.x.length && st.n ? `${st.n} ta mashq` : '',
    stats,
    kb: grid([
      [app('Boshlash', '?start=1', 'success')],
      [app(`${short} daqiqam bor`, `ask?min=${short}`), st.mv ? cb(st.mv[0] === 1 ? 'Ertaga' : cap(toDay(st.mv[1])), `k:e:${st.d}`) : null],
      daily,
      report,
    ]),
  };
}
const cap = (s) => s[0].toUpperCase() + s.slice(1);

/** Cho'zilish qadami: nomi, soniya, keyingisi; «Keyingi» / «To'xtatish» */
export function stretchView(day, rk, i, t0) {
  const r = STRETCHES[ROUTINE[rk]];
  const [name, sec] = r.st[i];
  const last = i + 1 >= r.st.length;
  return {
    title: `${r.t}, ${i + 1} / ${r.st.length}`,
    paras: [name, `${sec} soniya ushlab turing, keyin «${last ? 'Tugatish' : 'Keyingi'}»ni bosing.`, ...(last ? [] : [`Keyingisi: ${r.st[i + 1][0]}`])],
    rows: [],
    more: '',
    stats: [],
    kb: [[cb(last ? 'Tugatish' : 'Keyingi', `k:s:${day}:${i + 1}:${t0}:${rk}`, 'success'), cb('To‘xtatish', `k:r:${day}`)]],
  };
}
export const stretchOf = (rk) => STRETCHES[ROUTINE[rk]];

/** Kunlik savol: javobgacha — variantlar tugma; javobdan keyin — belgilar, izoh va dars */
export function quizView(st) {
  const [q, opts, a, c, e, lesson, streak] = st.q;
  const back = [cb('Kartaga qaytish', `k:r:${st.d}`)];
  const title = `Kunlik savol${streak ? `, ketma-ket ${streak} ta to‘g‘ri` : ''}`;
  if (a < 0) return { title, paras: [q], rows: [], more: '', stats: [], kb: [...opts.map((o, i) => [cb(o, `k:a:${st.d}:${i}`)]), back] };
  const marks = opts.map((o, i) => `${i === c ? '✓' : i === a ? '✗' : '•'} ${o}`).join('\n');
  return { title, paras: [q, marks, `${a === c ? 'To‘g‘ri!' : 'Noto‘g‘ri.'} ${e}${lesson ? `\n«${lesson}» darsidan` : ''}`], rows: [], more: '', stats: [], kb: [back] };
}

/** rich: rasm, sarlavha va jadvallar (nomi chapda, soni o'ngda) */
export function richHtml(v, img) {
  const cell = ([l, r]) => `<tr><td align="left">${esc(l)}</td><td align="right">${esc(r)}</td></tr>`;
  const more = v.more ? `<tr><td colspan="2" align="left">${esc(v.more)}</td></tr>` : '';
  return [
    img ? `<img src="${esc(img)}"/>` : '',
    `<h4>${esc(v.title)}</h4>`,
    ...v.paras.flatMap((p) => p.split('\n')).map((p) => `<p>${esc(p)}</p>`),
    v.rows.length || more ? `<table>${v.rows.map(cell).join('')}${more}</table>` : '',
    v.stats.length ? `<table>${v.stats.map(cell).join('')}</table>` : '',
  ].join('');
}

/** photo izohi va text: oddiy HTML matn. Izoh chegarasi — 1024 belgi: sig'masa, uzun gaplar qisqartiriladi */
export function plainHtml(v, max = 1000) {
  const line = ([l, r]) => `${esc(l)}: <b>${esc(r)}</b>`;
  const build = (paras) =>
    [`<b>${esc(v.title)}</b>`, ...paras.map(esc), [...v.rows.map(line), esc(v.more)].filter(Boolean).join('\n'), v.stats.map(line).join('\n')].filter(Boolean).join('\n\n');
  const full = build(v.paras);
  if (full.length <= max) return full;
  // himoyalangan belgilar («&lt;») uzunroq — sig'guncha qisqartiriladi
  let out = full;
  for (let room = Math.max(...v.paras.map((p) => p.length)); out.length > max && room > 20; room = Math.floor(room * 0.8))
    out = build(v.paras.map((p) => (p.length > room ? `${p.slice(0, room - 1)}…` : p)));
  return out;
}
