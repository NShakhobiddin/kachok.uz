// Natija → Tana: vazn grafigi va bashorat, bo'y-vazndan asoslar (BMI, sog'lom vazn, yog' foizi, FFMI, kunlik sarf,
// oqsil va suv), «Vazn rejasi» (sur'at → sana, kaloriya, maqsadda BMI) va lenta bilan yog' foizi hisoblagichi.
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MEASURES, latestBodyFat, measureTrend, navyBodyFat, whtr, whtrZone, type MeasureKey } from '../engine/bodycomp';
import { BMI_ZONES, BF_ZONES, bmi, bmiZone, bodyFatZone, ffmi, ffmiZone, healthyWeight, planRates, weightPlan, type Tone } from '../engine/body';
import { fmtDay, weightCurrent } from '../engine/goals';
import { weightTrend } from '../engine/nutrition';
import { fmtKg } from '../engine/progression';
import { fmtDate, isoDate } from '../lib/date';
import { useNutrition } from '../lib/useNutrition';
import { useStore } from '../store/useStore';
import { ProjectionChart } from './charts';
import { useGoals } from './Goals';
import { Segmented, Stepper } from './ui/controls';
import { Icon } from './ui/Icon';
import { Sheet } from './ui/Sheet';
import { fx } from '../lib/fx';

const DAY = 86_400_000;
export const TONE_COLOR: Record<Tone, string> = { low: 'var(--accent)', good: 'var(--accent)', warn: 'var(--yellow)', bad: 'var(--red)' };
const GOAL_TEXT: Record<string, string> = { fatLoss: 'ozish', muscle: 'mushak massasi', strength: 'kuch', recomp: 'shakl berish', health: 'sog‘liq' };
const num = (x: number) => String(x).replace('.', ',');
const kg1 = (x: number) => num(Math.round(x * 10) / 10);

/** Rangli zonalar shkalasi va marker (BMI, yog' foizi) */
export function ZoneScale({ zones, min, max, value, ticks, label }: { zones: { max: number; tone: Tone }[]; min: number; max: number; value: number; ticks: number[]; label: string }) {
  const pos = (v: number) => Math.min(100, Math.max(0, ((v - min) / (max - min)) * 100));
  return (
    <div className="stack gap-6">
      <div className="whtr-scale" role="img" aria-label={label}>
        {zones.map((z, i) => {
          const lo = i === 0 ? min : Math.max(min, zones[i - 1].max);
          const hi = Math.min(max, z.max);
          return hi > lo ? <i key={i} style={{ flex: Math.round((hi - lo) * 100), background: TONE_COLOR[z.tone], opacity: z.tone === 'good' ? 0.9 : 0.55 }} /> : null;
        })}
        <b style={{ left: `${pos(value)}%` }} />
      </div>
      <div className="whtr-ticks tiny faint num" aria-hidden="true">
        {ticks.map((t) => (
          <span key={t} style={{ left: `${pos(t)}%` }}>
            {num(t)}
          </span>
        ))}
      </div>
    </div>
  );
}

type Info = 'bmi' | 'bf' | 'ffmi' | 'tdee' | 'protein';

/** Natija → Tana bo'limi */
/** part: «weight» — faqat vazn kartasi; «body» — BMI, ko'rsatkichlar va hisoblagichlar; berilmasa — hammasi */
export function BodyTab({ part }: { part?: 'weight' | 'body' } = {}) {
  const profile = useStore((s) => s.profile)!;
  const body = useStore((s) => s.body);
  const { np } = useNutrition();
  const cur = weightCurrent(body, profile) ?? profile.weightKg;
  const b = bmi(cur, profile.heightCm);
  const zone = bmiZone(b);
  const [lo, hi] = healthyWeight(profile.heightCm);
  const bf = useMemo(() => latestBodyFat(body, profile.sex, profile.heightCm), [body, profile.sex, profile.heightCm]);
  const waist = measureTrend(body, 'waistCm');
  const ratio = waist ? whtr(waist.last, profile.heightCm) : null;
  const ff = bf !== null ? ffmi(cur, profile.heightCm, bf) : null;
  const [info, setInfo] = useState<Info | null>(null);
  const [sheet, setSheet] = useState<'weight' | 'plan' | 'fat' | null>(null);

  return (
    <div className="stack gap-12">
      {part !== 'body' && <WeightCard onLog={() => setSheet('weight')} onPlan={() => setSheet('plan')} />}

      {part !== 'weight' && (
        <>
      <div className="card stack gap-12">
        <div className="row between" style={{ alignItems: 'flex-start' }}>
          <div className="stack" style={{ gap: 2 }}>
            <span className="eyebrow">Tana massasi indeksi</span>
            <span className="poster num" style={{ fontSize: 'var(--fs-4xl)' }}>
              {num(b)}
            </span>
          </div>
          <div className="stack tiny" style={{ alignItems: 'flex-end', gap: 2, textAlign: 'right' }}>
            <span className="muted num">
              {profile.heightCm} sm · {kg1(cur)} kg
            </span>
            <b style={{ color: TONE_COLOR[zone.tone] }}>{b >= 25 && b < 27 ? 'me’yordan biroz yuqori' : zone.name}</b>
            <button className="nt-q" onClick={() => setInfo('bmi')} aria-label="BMI nima?">
              ?
            </button>
          </div>
        </div>
        <ZoneScale zones={BMI_ZONES} min={15} max={40} value={b} ticks={[15, 18.5, 25, 30, 40]} label={`BMI ${num(b)}: ${zone.name}`} />
        <p className="small muted">
          Bo‘yingiz uchun sog‘lom vazn: <b className="num" style={{ color: 'var(--text)' }}>{lo}–{hi} kg</b>
          {cur > hi ? ` · ${kg1(cur - hi)} kg yuqori` : cur < lo ? ` · ${kg1(lo - cur)} kg kam` : ' · siz shu oraliqdasiz'}
        </p>
        {profile.age < 18 && <p className="tiny faint">18 yoshgacha BMI yosh jadvali bo‘yicha baholanadi — bu yerda taxminiy.</p>}
        {b >= 25 && b < 30 &&
          (ratio ? (
            <div className={`notice ${whtrZone(ratio).tone === 'good' ? 'good' : 'info'}`}>
              <Icon name={whtrZone(ratio).tone === 'good' ? 'check' : 'info'} size={18} />
              <span>
                Bel {num(waist!.last)} sm — bo‘yingizning {Math.round(ratio * 100)}%i ({whtrZone(ratio).name.toLowerCase()}). Mushakli odamda BMI oshib ko‘rinadi — bel aniqroq ko‘rsatkich.
              </span>
            </div>
          ) : (
            <div className="notice info">
              <Icon name="info" size={18} />
              <span>
                Mushakli odamda BMI oshib ko‘rinadi. Belni o‘lchang — yog‘ yoki mushak ekanini aniqroq ko‘rsatadi.{' '}
                <button className="strong accent-text" onClick={() => setSheet('fat')}>
                  O‘lchash
                </button>
              </span>
            </div>
          ))}
      </div>

      <div className="grid-2">
        <button className="card tight nt-met" onClick={() => (bf === null ? setSheet('fat') : setInfo('bf'))}>
          <span className="tiny muted">Yog‘ foizi</span>
          <b className="num">{bf !== null ? `${num(bf)}%` : '—'}</b>
          <span className="tiny" style={{ color: bf !== null ? TONE_COLOR[bodyFatZone(profile.sex, bf).tone] : 'var(--accent)' }}>
            {bf !== null ? (
              bodyFatZone(profile.sex, bf).name
            ) : (
              <>
                Lenta bilan o‘lchash <Icon name="right" size={16} className="ico-inline" />
              </>
            )}
          </span>
          <i className="nt-q" aria-hidden="true">?</i>
        </button>
        <button className="card tight nt-met" onClick={() => (ff ? setInfo('ffmi') : setSheet('fat'))}>
          <span className="tiny muted">Mushak (FFMI)</span>
          <b className="num">{ff ? num(ff.value) : '—'}</b>
          <span className="tiny" style={{ color: ff ? TONE_COLOR[ffmiZone(profile.sex, ff.value).tone] : 'var(--text-3)' }}>
            {ff ? `${ffmiZone(profile.sex, ff.value).name} · yog‘siz ${kg1(ff.leanKg)} kg` : 'yog‘ foizi kerak'}
          </span>
          <i className="nt-q" aria-hidden="true">?</i>
        </button>
        <button className="card tight nt-met" onClick={() => setInfo('tdee')}>
          <span className="tiny muted">Kunlik sarf</span>
          <b className="num">
            {np.tdee.toLocaleString('ru-RU')}
            <small> kkal</small>
          </b>
          <span className="tiny muted">vaznni ushlab turish</span>
          <i className="nt-q" aria-hidden="true">?</i>
        </button>
        <button className="card tight nt-met" onClick={() => setInfo('protein')}>
          <span className="tiny muted">Oqsil · suv</span>
          <b className="num">
            {np.protein}
            <small> g</small> · {num(np.waterL)}
            <small> L</small>
          </b>
          <span className="tiny muted">kuniga</span>
          <i className="nt-q" aria-hidden="true">?</i>
        </button>
      </div>

      <div className="row gap-8">
        <button className="btn btn-secondary grow" onClick={() => setSheet('plan')}>
          <Icon name="scale" size={18} /> Vazn rejasi
        </button>
        <button className="btn btn-secondary grow" onClick={() => setSheet('fat')}>
          <Icon name="ruler" size={18} /> Yog‘ foizi
        </button>
      </div>
        </>
      )}

      <InfoSheet info={info} onClose={() => setInfo(null)} bf={bf} ff={ff} />
      <WeightLogSheet open={sheet === 'weight'} onClose={() => setSheet(null)} />
      <WeightPlanSheet open={sheet === 'plan'} onClose={() => setSheet(null)} />
      <BodyFatSheet open={sheet === 'fat'} onClose={() => setSheet(null)} />
    </div>
  );
}

/** Vazn: oxirgi qiymat, 8 haftalik o'zgarish, trend grafigi va maqsadgacha bashorat */
function WeightCard({ onLog, onPlan }: { onLog: () => void; onPlan: () => void }) {
  const profile = useStore((s) => s.profile)!;
  const body = useStore((s) => s.body);
  const goals = useGoals();
  const wGoal = goals.find((g) => g.goal.kind === 'weight' && !g.goal.doneAt);
  const trend = useMemo(() => {
    const all = weightTrend(body);
    const from = Date.now() - 56 * DAY;
    return all.filter((p) => new Date(p.date + 'T12:00:00').getTime() >= from);
  }, [body]);
  const cur = weightCurrent(body, profile) ?? profile.weightKg;
  const delta = trend.length >= 2 ? trend[trend.length - 1].trend - trend[0].trend : null;
  const weeks = trend.length >= 2 ? Math.max(1, Math.round((Date.parse(trend[trend.length - 1].date) - Date.parse(trend[0].date)) / (7 * DAY))) : 0;
  const eta = wGoal?.status.eta;
  return (
    <div className="card stack gap-10">
      <div className="row between" style={{ alignItems: 'flex-start' }}>
        <div className="stack" style={{ gap: 2 }}>
          <span className="eyebrow">Vazn</span>
          <span className="poster num" style={{ fontSize: 'var(--fs-3xl)' }}>
            {kg1(cur)}
            <small className="nt-unit"> kg</small>
          </span>
        </div>
        <div className="stack tiny" style={{ alignItems: 'flex-end', gap: 4, textAlign: 'right' }}>
          {delta !== null && Math.abs(delta) >= 0.1 && (
            <span className="muted num">
              <b style={{ color: 'var(--text)' }}>
                {delta > 0 ? '+' : '−'}
                {kg1(Math.abs(delta))} kg
              </b>{' '}
              · {weeks} hafta
            </span>
          )}
          {wGoal && (
            <span className="muted num">
              {fmtKg(wGoal.goal.target)} kg ga: <b className="accent-text">{eta ? `~${fmtDay(eta)}` : wGoal.status.state === 'nodata' ? 'o‘lchov kam' : '—'}</b>
            </span>
          )}
        </div>
      </div>
      {trend.length >= 2 ? (
        <ProjectionChart
          label="Vazn trendi va maqsadgacha bashorat"
          past={trend.map((p) => ({ t: new Date(p.date + 'T12:00:00').getTime(), v: p.trend }))}
          dots={trend.map((p) => ({ t: new Date(p.date + 'T12:00:00').getTime(), v: p.raw }))}
          target={wGoal?.goal.target}
          targetLabel={wGoal ? `maqsad ${fmtKg(wGoal.goal.target)} kg` : undefined}
          proj={eta && wGoal ? { t: new Date(eta + 'T12:00:00').getTime(), v: wGoal.goal.target } : undefined}
          unit="kg"
          fmtX={(t) => fmtDate(new Date(t)).replace(/-\D+$/, (m) => m.slice(0, 4))}
        />
      ) : (
        <p className="small muted">Haftada 2–3 marta ertalab tortilib kiriting — trend va maqsadgacha bashorat shu yerda chiqadi.</p>
      )}
      <div className="row gap-8">
        <button className="btn btn-primary btn-sm grow" onClick={onLog}>
          <Icon name="plus" size={16} /> Vazn kiritish
        </button>
        {!wGoal && (
          <button className="btn btn-secondary btn-sm grow" onClick={onPlan}>
            Maqsad qo‘yish
          </button>
        )}
      </div>
    </div>
  );
}

function InfoSheet({ info, onClose, bf, ff }: { info: Info | null; onClose: () => void; bf: number | null; ff: { value: number; leanKg: number } | null }) {
  const profile = useStore((s) => s.profile)!;
  const { np } = useNutrition();
  const [lo, hi] = healthyWeight(profile.heightCm);
  const z = BF_ZONES[profile.sex];
  const T: Record<Info, { t: string; body: React.ReactNode }> = {
    bmi: {
      t: 'Tana massasi indeksi (BMI)',
      body: (
        <>
          <p>Vazn (kg) ÷ bo‘y² (m). Jahon sog‘liqni saqlash tashkiloti me’yori: <b>18,5–24,9</b>. Bo‘yingiz ({profile.heightCm} sm) uchun bu <b className="num">{lo}–{hi} kg</b>.</p>
          <p>BMI yog‘ va mushakni ajratmaydi: mushakli odamda u oshib ko‘rinadi. Shuning uchun bel/bo‘y nisbati (bel bo‘yning yarmidan kam bo‘lsin) va yog‘ foizi aniqroq.</p>
        </>
      ),
    },
    bf: {
      t: 'Yog‘ foizi',
      body: (
        <>
          <p>AQSH dengiz floti formulasi: bel va bo‘yin{profile.sex === 'female' ? ', son-dumba' : ''} o‘lchami va bo‘y bo‘yicha. Aniqligi ±3–4% — o‘zgarishni kuzatish uchun yetarli.</p>
          <p>
            Zonalar ({profile.sex === 'male' ? 'erkaklar' : 'ayollar'}, ACE): sportchi {z[0].max}–{z[1].max - 1}%, fitnes {z[1].max}–{z[2].max - 1}%, o‘rtacha {z[2].max}–{z[3].max - 1}%.
            {bf !== null && <> Sizda: <b className="num">{num(bf)}%</b> — {bodyFatZone(profile.sex, bf).name.toLowerCase()}.</>}
          </p>
          <p>Har 2 haftada bir xil sharoitda (ertalab, nonushtadan oldin) o‘lchang. Vazn o‘zgarmasa ham bel kichraysa — yog‘ ketib, mushak qo‘shilyapti.</p>
        </>
      ),
    },
    ffmi: {
      t: 'Yog‘siz massa indeksi (FFMI)',
      body: (
        <>
          <p>Yog‘siz massa (mushak, suyak, suv) ÷ bo‘y², 1,8 m bo‘yga moslangan. Mushak ko‘pligini bo‘ydan qat’i nazar solishtiradi.</p>
          <p>
            {profile.sex === 'male' ? 'Erkaklarda' : 'Ayollarda'}: {profile.sex === 'male' ? '18–20 o‘rtacha, 20–22 yaxshi, 22–23,5 a’lo; 25 dan yuqori' : '15–17 o‘rtacha, 17–19 yaxshi, 19–20,5 a’lo; 22 dan yuqori'} — tabiiy yo‘l bilan juda kam uchraydi (Kouri, 1995).
            {ff && <> Sizda: <b className="num">{num(ff.value)}</b>, yog‘siz massa {kg1(ff.leanKg)} kg.</>}
          </p>
        </>
      ),
    },
    tdee: {
      t: 'Kunlik sarf',
      body: (
        <>
          <p>
            Dam olganda sarf (Mifflin–St Jeor formulasi): <b className="num">{np.bmr} kkal</b> — hech narsa qilmasangiz ham tana shuncha yoqadi. Unga kundalik harakat va mashg‘ulotlar qo‘shiladi:{' '}
            <b className="num">{np.tdee} kkal</b>.
          </p>
          <p>Shuncha yesangiz — vazn o‘zgarmaydi. Maqsadingiz ({GOAL_TEXT[profile.goal]}) bo‘yicha kunlik kaloriya — <b className="num">{np.kcal} kkal</b>.</p>
          <p>Kundalik va vazn yetarlicha kiritilsa, sarf haqiqiy natija bo‘yicha qayta hisoblanadi.</p>
        </>
      ),
    },
    protein: {
      t: 'Oqsil va suv',
      body: (
        <>
          <p>
            Oqsil: <b className="num">{np.protein} g</b> kuniga ({num(Math.round((np.protein / np.refWeight) * 10) / 10)} g/kg) — mushak o‘sishi va tiklanish uchun. {np.meals} mahalga bo‘lsa, har birida ~{np.proteinPerMeal} g.
          </p>
          <p>
            Suv: <b className="num">{num(np.waterL)} L</b> kuniga, mashg‘ulot kuni yana <b className="num">+{num(np.waterTrainingL)} L</b>. Choy va ovqatdagi suv ham hisobga kiradi.
          </p>
        </>
      ),
    },
  };
  const cur = info ? T[info] : null;
  return (
    <Sheet open={!!info} onClose={onClose} label={cur?.t}>
      {cur && (
        <div className="stack gap-12 nt-info">
          <h3 className="title">{cur.t}</h3>
          {cur.body}
          <Link to="/nutrition?tab=plan" className="small strong" onClick={onClose}>
            Ovqat rejasi va hisob-kitob <Icon name="right" size={16} className="ico-inline" />
          </Link>
        </div>
      )}
    </Sheet>
  );
}

/** Bugungi vaznni kiritish (Ovqat → Reja va Natija → Tana) */
export function WeightLogSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const profile = useStore((s) => s.profile)!;
  const body = useStore((s) => s.body);
  const addBody = useStore((s) => s.addBody);
  const [w, setW] = useState(profile.weightKg);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setW(weightCurrent(body, profile) ?? profile.weightKg);
  }
  return (
    <Sheet open={open} onClose={onClose} label="Vazn kiritish">
      <h3 className="title">Bugungi vazn</h3>
      <p className="small muted mt-4">Ertalab, hojatxonadan keyin va nonushtadan oldin — har safar bir xil sharoitda.</p>
      <div className="mt-12">
        <Stepper value={w} onChange={setW} step={0.1} min={30} max={300} unit="kg" label="Vazn" />
      </div>
      <button
        className="btn btn-primary btn-block mt-16"
        onClick={() => {
          fx('add');
          addBody({ date: isoDate(), weightKg: Math.round(w * 10) / 10 });
          onClose();
        }}
      >
        Saqlash
      </button>
    </Sheet>
  );
}

/** «Vazn rejasi»: maqsad vazni va sur'at → sana, kunlik kaloriya, maqsadda BMI; maqsad sifatida saqlanadi */
export function WeightPlanSheet({ open, onClose, initialTarget }: { open: boolean; onClose: () => void; initialTarget?: number }) {
  return (
    <Sheet open={open} onClose={onClose} label="Vazn rejasi">
      {open && <WeightPlanForm initialTarget={initialTarget} onDone={onClose} />}
    </Sheet>
  );
}

function WeightPlanForm({ initialTarget, onDone }: { initialTarget?: number; onDone: () => void }) {
  const profile = useStore((s) => s.profile)!;
  const body = useStore((s) => s.body);
  const saveGoal = useStore((s) => s.saveGoal);
  const goals = useGoals();
  const { np } = useNutrition();
  const wGoal = goals.find((g) => g.goal.kind === 'weight' && !g.goal.doneAt)?.goal;
  const cur = weightCurrent(body, profile) ?? profile.weightKg;
  const [lo, hi] = healthyWeight(profile.heightCm);
  const suggested = (() => {
    if (initialTarget ?? wGoal?.target) return initialTarget ?? wGoal!.target;
    if (cur > hi) return Math.max(hi, Math.round((cur - 4) * 2) / 2);
    if (profile.goal === 'muscle') return Math.round((cur + 3) * 2) / 2;
    if (cur < lo) return lo;
    return Math.round((cur - 3) * 2) / 2;
  })();
  const [target, setTarget] = useState(suggested);
  const dir: -1 | 1 = target < cur ? -1 : 1;
  const rates = planRates(dir);
  // boshida: ozishda ovqat rejasidagi sur'at (~0,45 kg), vazn olishda o'rtachasi
  const [picked, setPick] = useState<number | null>(null);
  const pick = picked ?? (dir < 0 ? 2 : 1);
  const same = Math.abs(target - cur) < 0.25;
  const plan = weightPlan({ current: cur, target, rate: rates[pick], tdee: np.tdee, floor: np.floor, heightCm: profile.heightCm });
  const tz = bmiZone(plan.bmiAtTarget);
  const mismatch = !same && (dir < 0 ? !['fatLoss', 'recomp', 'health'].includes(profile.goal) : profile.goal === 'fatLoss');
  const save = () => {
    fx('success');
    saveGoal({
      id: wGoal?.id ?? Math.random().toString(36).slice(2, 10),
      kind: 'weight',
      target,
      start: wGoal && Math.sign(wGoal.target - wGoal.start) === dir ? wGoal.start : cur,
      createdAt: wGoal?.createdAt ?? new Date().toISOString(),
      deadline: plan.eta,
    });
    onDone();
  };
  return (
    <div className="stack gap-12">
      <h3 className="title">
        Vazn rejasi: {kg1(cur)} → {kg1(target)} kg
      </h3>
      <div className="field">
        <label>Maqsad vazni</label>
        <Stepper value={target} onChange={setTarget} step={0.5} min={35} max={250} unit="kg" label="Maqsad vazni" />
        <span className="tiny faint">Bo‘yingiz uchun sog‘lom oraliq: {lo}–{hi} kg</span>
      </div>
      {same ? (
        <p className="small muted">Maqsad hozirgi vazningizga teng — vaznni ushlab turish uchun kuniga ~{np.tdee} kkal.</p>
      ) : (
        <>
          <div className="field">
            <label>Haftasiga qancha {dir < 0 ? 'tashlaysiz' : 'qo‘shasiz'}?</label>
            <Segmented label="Sur’at" options={rates.map((r, i) => ({ value: i, label: `${num(r)} kg` }))} value={pick} onChange={setPick} />
          </div>
          <div className="nt-result">
            <span className="eyebrow accent">Maqsadga yetasiz</span>
            <b className="num">{fmtDay(plan.eta)}</b>
            <span className="small muted num">
              ~{Math.max(1, Math.round(plan.weeks))} hafta{new Date(plan.eta).getFullYear() !== new Date().getFullYear() ? ` · ${new Date(plan.eta).getFullYear()}` : ''}
            </span>
          </div>
          <div className="nt-rows">
            <div>
              Kunlik kaloriya<b className="num">{plan.kcal.toLocaleString('ru-RU')} kkal</b>
            </div>
            <div>
              Oqsil — mushakni saqlash uchun<b className="num">{np.protein} g</b>
            </div>
            <div>
              {kg1(target)} kg da BMI
              <b className="num" style={{ color: TONE_COLOR[tz.tone] }}>
                {num(plan.bmiAtTarget)} · {tz.name.toLowerCase()}
              </b>
            </div>
          </div>
          {plan.belowFloor && (
            <div className="notice warn">
              <Icon name="alert" size={18} />
              <span>Kaloriya xavfsiz minimumdan ({np.floor} kkal) past tushadi — sekinroq sur’at tanlang, aks holda mushak ham ketadi.</span>
            </div>
          )}
          {plan.tooFast && !plan.belowFloor && (
            <div className="notice warn">
              <Icon name="alert" size={18} />
              <span>
                Haftasiga {num(plan.rate)} kg — vazningizning {num(Math.round((plan.rate / cur) * 1000) / 10)}%i. Xavfsiz sur’at: {dir < 0 ? '0,5–1%' : '0,25–0,5%'}.
              </span>
            </div>
          )}
          {mismatch && (
            <p className="tiny muted">
              Ovqat rejangiz hozir «{GOAL_TEXT[profile.goal]}» uchun ({np.kcal.toLocaleString('ru-RU')} kkal). Bu reja uchun kuniga ~{plan.kcal.toLocaleString('ru-RU')} kkal yeng yoki{' '}
              <Link to="/profile" className="strong">
                Profil
              </Link>
              da maqsadni o‘zgartiring.
            </p>
          )}
        </>
      )}
      <button className="btn btn-primary btn-block" onClick={save} disabled={same}>
        {wGoal ? 'Maqsadni yangilash' : 'Maqsad qilib saqlash'}
      </button>
      <p className="tiny faint">1 kg tana to‘qimasi ≈ 7 700 kkal. Sana — taxminiy: vazn kundan-kunga suv hisobiga ±1 kg tebranadi.</p>
    </div>
  );
}

/** Lenta bilan yog' foizi: bel, bo'yin (ayollarda son-dumba) → foiz, yog' va yog'siz massa; saqlansa — o'lchamlarga qo'shiladi */
export function BodyFatSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} label="Yog‘ foizi">
      {open && <BodyFatForm onDone={onClose} />}
    </Sheet>
  );
}

function BodyFatForm({ onDone }: { onDone: () => void }) {
  const profile = useStore((s) => s.profile)!;
  const body = useStore((s) => s.body);
  const addBody = useStore((s) => s.addBody);
  const male = profile.sex === 'male';
  const keys: MeasureKey[] = male ? ['waistCm', 'neckCm'] : ['waistCm', 'neckCm', 'hipCm'];
  const defaults: Partial<Record<MeasureKey, number>> = { waistCm: Math.round(profile.heightCm * 0.47), neckCm: male ? 38 : 32, hipCm: 100 };
  const [v, setV] = useState(() => Object.fromEntries(keys.map((k) => [k, measureTrend(body, k)?.last ?? defaults[k]!])) as Record<MeasureKey, number>);
  const cur = weightCurrent(body, profile) ?? profile.weightKg;
  const bf = navyBodyFat(profile.sex, profile.heightCm, v.waistCm, v.neckCm, v.hipCm);
  const zone = bf !== null ? bodyFatZone(profile.sex, bf) : null;
  const ff = bf !== null ? ffmi(cur, profile.heightCm, bf) : null;
  return (
    <div className="stack gap-12">
      <div>
        <h3 className="title">Yog‘ foizi</h3>
        <p className="small muted mt-4">Santimetr lenta bilan, 1 daqiqada · AQSH dengiz floti usuli</p>
      </div>
      {keys.map((k) => {
        const m = MEASURES.find((x) => x.key === k)!;
        return (
          <div key={k} className="field">
            <label>{m.name}</label>
            <Stepper value={v[k]} onChange={(x) => setV({ ...v, [k]: x })} step={0.5} min={20} max={200} unit="sm" label={m.name} />
            <span className="tiny faint">{m.how}</span>
          </div>
        );
      })}
      <div className="nt-result">
        <span className="eyebrow accent">Yog‘ foizi</span>
        <b className="num">{bf !== null ? `${num(bf)}%` : '—'}</b>
        {bf !== null && ff ? (
          <span className="small muted num">
            Yog‘: {kg1(cur - ff.leanKg)} kg · yog‘siz massa: {kg1(ff.leanKg)} kg
          </span>
        ) : (
          <span className="small muted">O‘lchamlarni tekshiring — bel bo‘yindan katta bo‘lishi kerak</span>
        )}
      </div>
      {bf !== null && zone && (
        <>
          <ZoneScale zones={BF_ZONES[profile.sex]} min={male ? 3 : 10} max={male ? 35 : 45} value={bf} ticks={male ? [3, 6, 14, 18, 25, 35] : [10, 14, 21, 25, 32, 45]} label={`Yog‘ foizi ${num(bf)}%: ${zone.name}`} />
          <p className="small">
            <b style={{ color: TONE_COLOR[zone.tone] }}>{zone.name}</b>
            {ff && <span className="muted"> · FFMI {num(ff.value)} — {ffmiZone(profile.sex, ff.value).name.toLowerCase()}</span>}
          </p>
        </>
      )}
      <button
        className="btn btn-primary btn-block"
        disabled={bf === null}
        onClick={() => {
          fx('add');
          addBody({ date: isoDate(), ...v });
          onDone();
        }}
      >
        Saqlash — grafikka qo‘shiladi
      </button>
      <p className="tiny faint">Har 2 haftada o‘lchang. Vazn o‘zgarmasa ham bel kichraysa — yog‘ ketib, mushak qo‘shilyapti.</p>
    </div>
  );
}
