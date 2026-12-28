import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { TargetBars } from '../components/charts';
import { PageBack } from '../components/PageBack';
import { SplitBuilder } from '../components/SplitBuilder';
import { Icon } from '../components/ui/Icon';
import { Note } from '../components/ui/Fold';
import { afterSheetClosed, Sheet } from '../components/ui/Sheet';
import { GROUPS, GROUP_ORDER, VOLUME_LANDMARKS, mrvAt } from '../data/catalog';
import { EXERCISE_MAP } from '../data/exercises';
import { blockWeek, canAddLoad, METHOD_INFO, resolveMethod, whyWithoutMethod, type ConcreteMethod } from '../engine/methods';
import { exportProgramPdf } from '../engine/pdf';
import { DEFAULT_DAYS, estimateMinutes, groupFrequency, weeklyVolume } from '../engine/program';
import { customSplitOf, resizeSplit, type DaySplit } from '../engine/split';
import { fmtKg, suggest } from '../engine/progression';
import { mesoPlan, type MesoState } from '../engine/meso';
import { useNutrition } from '../lib/useNutrition';
import { mesoCtx, useMeso, useToday, weekDays } from '../lib/useToday';
import { DAYS, DAYS_SHORT } from '../lib/date';
import { OWN_DAY } from '../lib/plainTitle';
import { useIsPro } from '../lib/features';
import { useStore } from '../store/useStore';
import type { Method, Profile, Program } from '../types';
import { fx } from '../lib/fx';

/** dastur qatori ostida maqsad (qisqa) */
const GOAL_SHORT: Record<Profile['goal'], string> = { fatLoss: 'ozish', muscle: 'mushak o‘stirish', strength: 'kuch', recomp: 'rekompozitsiya', health: 'sog‘liq va tonus' };

export default function ProgramPage() {
  const program = useStore((s) => s.program);
  const profile = useStore((s) => s.profile)!;
  const kcalAdjust = useStore((s) => s.kcalAdjust);
  const regenerate = useStore((s) => s.regenerate);
  const moveDay = useStore((s) => s.moveDay);
  const addDay = useStore((s) => s.addDay);
  const removeDay = useStore((s) => s.removeDay);
  const [newDay, setNewDay] = useState(false);
  const [delDay, setDelDay] = useState(false);
  const days = useMemo(() => [...(program?.days ?? [])].sort((a, b) => a.weekday - b.weekday), [program]);
  // menyusi ochiq kun (id bo'yicha: hafta kuni o'zgarsa ham shu kun)
  const [selId, setSelId] = useState<string | null>(null);
  const [confirmRegen, setConfirmRegen] = useState(false);
  const [methodOpen, setMethodOpen] = useState(false);
  const [styleOpen, setStyleOpen] = useState(false);
  const [volOpen, setVolOpen] = useState(false);
  const [splitOpen, setSplitOpen] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);
  const isPro = useIsPro();
  const nav = useNavigate();
  const vol = useMemo(() => (program ? weeklyVolume(program) : null), [program]);
  const freq = useMemo(() => groupFrequency(program ?? { days: [] }), [program]);
  const meso = useMeso();
  // chiziqli dasturda A/B navbati: shu hafta har kuni aslida qaysi mashg'ulot (id va hafta kuni o'zgarmaydi)
  const today = useToday();
  const rotKeys = today.rotKeys;
  // shu haftaga boshqa kunga ko'chirilgan bo'lsa — havola o'sha kunni ochadi (Haftada asl kun bo'sh turadi)
  const movedTo = new Map(today.days.map((d) => [d.id, d.weekday]));
  const thisWeek = useMemo(() => new Map(weekDays(program, meso, rotKeys).map((d) => [d.id, d])), [program, meso, rotKeys]);
  const nut = useNutrition();
  if (!program) return null;
  const sel = days.find((d) => d.id === selId) ?? null;
  // kunlarning o'rtacha davomiyligi (dastur qatori uchun)
  const avgMin = days.length ? Math.round(days.reduce((n, d) => n + estimateMinutes((thisWeek.get(d.id) ?? d).exercises), 0) / days.length / 5) * 5 : 0;

  const onPdf = async () => {
    if (!isPro) return nav('/premium?f=pdf');
    setPdfBusy(true);
    try {
      await exportProgramPdf(program, profile, kcalAdjust, useStore.getState().logs, nut.useAdaptive ? nut.est.tdee : undefined);
    } catch {
      /* foydalanuvchi bekor qildi yoki saqlash imkoni yo'q */
    } finally {
      setPdfBusy(false);
    }
  };

  return (
    <div className="page">
      <PageBack fallback="/plan" />
      <div className="page-head">
        <h1 className="display">Reja sozlamalari</h1>
      </div>

      {/* izoh 10 (B1): ikki qatorli guruhlar — dastur, uslub, kunlar taqsimoti, haftalik hajm; keyin kunlar va boshqa amallar */}
      <div className="ps-rows">
        <Link to="/routines?tab=programs" className="ps-row big">
          <span className="ps-ib" aria-hidden="true">
            <Icon name="list" size={20} />
          </span>
          <span className="ps-t">
            <b>{program.name}</b>
            <span>
              Dastur · {GOAL_SHORT[profile.goal]} · ~{avgMin} daqiqa
            </span>
          </span>
          <Icon name="right" size={16} className="ps-chev" />
        </Link>
        <button className="ps-row" onClick={() => (meso ? setStyleOpen(true) : setMethodOpen(true))}>
          <span className="ps-ib" aria-hidden="true">
            <Icon name="chart" size={20} />
          </span>
          <span className="ps-t">
            <b>Uslub</b>
            <span>
              {METHOD_INFO[program.method ?? 'hypertrophy'].name}
              {(profile.method ?? 'auto') === 'auto' ? ' · avtomatik' : ''}
            </span>
          </span>
          <Icon name="right" size={16} className="ps-chev" />
        </button>
        <button className="ps-row" onClick={() => setSplitOpen(true)}>
          <span className="ps-ib" aria-hidden="true">
            <Icon name="calendar" size={20} />
          </span>
          <span className="ps-t">
            <b>Kunlar taqsimoti</b>
            <span>
              Haftasiga {days.length} kun · {customSplitOf(profile) ? 'mushaklarni o‘zingiz tanlagansiz' : 'tavsiya etilgan'}
            </span>
          </span>
          <Icon name="right" size={16} className="ps-chev" />
        </button>
        {vol && (
          <button className="ps-row" onClick={() => setVolOpen(true)}>
            <span className="ps-ib" aria-hidden="true">
              <Icon name="bolt" size={20} />
            </span>
            <span className="ps-t">
              <b>Haftalik hajm</b>
              <span>Har mushakka haftasiga necha set</span>
            </span>
            <Icon name="right" size={16} className="ps-chev" />
          </button>
        )}
      </div>

      {/* Kunlar: bosilsa — Reja → Hafta sahifasida o'sha kun ochiladi (mashqlar o'sha yerda tahrirlanadi) */}
      <h2 className="ps-gl">Kunlar</h2>
      <div className="ps-rows">
        {days.map((d) => {
          const shown = thisWeek.get(d.id) ?? d;
          return (
            <div key={d.id} className="ps-day">
              <Link to={`/plan?tab=hafta&day=${movedTo.get(d.id) ?? d.weekday}`} aria-label={`${DAYS[d.weekday]}: ${shown.title}, mashqlarini ochish`}>
                <span className="ps-wd" aria-hidden="true">
                  {DAYS_SHORT[d.weekday]}
                </span>
                <span className="ps-t">
                  <b>{shown.title}</b>
                  <span className="num">
                    {shown.exercises.length} ta mashq · ~{estimateMinutes(shown.exercises)} daq
                  </span>
                </span>
              </Link>
              <button className="icon-btn" onClick={() => setSelId(d.id)} aria-label={`${shown.title}: hafta kuni yoki o‘chirish`}>
                <Icon name="more" size={22} />
              </button>
            </div>
          );
        })}
      </div>
      {days.length < 7 && (
        <button className="btn btn-ghost btn-block" onClick={() => setNewDay(true)}>
          <Icon name="plus" size={18} /> Kun qo‘shish
        </button>
      )}

      <h2 className="ps-gl">Boshqa</h2>
      <div className="ps-rows">
        <button className="ps-row" onClick={onPdf} disabled={pdfBusy}>
          <span className="ps-ib" aria-hidden="true">
            <Icon name={isPro ? 'download' : 'lock'} size={20} />
          </span>
          <span className="ps-t">
            <b>{pdfBusy ? 'PDF tayyorlanmoqda…' : 'PDF qilib yuklash'}</b>
            <span>Haftalik reja, chop etish uchun</span>
          </span>
          <Icon name="right" size={16} className="ps-chev" />
        </button>
        <button className="ps-row" onClick={() => setConfirmRegen(true)}>
          <span className="ps-ib" aria-hidden="true">
            <Icon name="refresh" size={20} />
          </span>
          <span className="ps-t">
            <b>Dasturni qayta tuzish</b>
            <span>Profil, jihoz va maqsad bo‘yicha yangidan</span>
          </span>
          <Icon name="right" size={16} className="ps-chev" />
        </button>
      </div>

      {meso && (
        <Sheet open={styleOpen} onClose={() => setStyleOpen(false)} label="Uslub">
          <MethodCard
            program={program}
            profile={profile}
            meso={meso}
            onChange={() => {
              setStyleOpen(false);
              afterSheetClosed(() => setMethodOpen(true));
            }}
          />
        </Sheet>
      )}
      {vol && (
        <Sheet open={volOpen} onClose={() => setVolOpen(false)} label="Haftalik hajm">
          <h3 className="title">Haftalik hajm</h3>
          <p className="small muted mt-4">Har mushakka haftasiga necha set</p>
          <div className="mt-12">
            <TargetBars
              label="Mushak guruhlari bo‘yicha haftalik setlar"
              rows={GROUP_ORDER.map((g) => ({ label: GROUPS[g].name, value: vol[g], mev: VOLUME_LANDMARKS[g].mev, mav: VOLUME_LANDMARKS[g].mav, mrv: mrvAt(g, freq[g]) }))}
            />
          </div>
          <Note className="mt-8">
            Asosiy mushak uchun set = 1, yordamchi mushak uchun = 0.5 (Pelland va boshq., 2026).{' '}
            <Link to="/lesson/muscle-growth" className="strong">
              Nega 10–20?
            </Link>
          </Note>
        </Sheet>
      )}

      <MethodSheet open={methodOpen} onClose={() => setMethodOpen(false)} profile={profile} current={program.method ?? resolveMethod(profile)} />
      <SplitSheet open={splitOpen} onClose={() => setSplitOpen(false)} profile={profile} />

      <NewDaySheet
        open={newDay}
        onClose={() => setNewDay(false)}
        taken={days.map((d) => d.weekday)}
        onCreate={(weekday, title) => {
          addDay(weekday, title);
          setNewDay(false);
          nav(`/?day=${weekday}`);
        }}
      />

      {/* kun menyusi: hafta kunini o'zgartirish yoki o'chirish */}
      <Sheet
        open={!!sel}
        onClose={() => {
          setSelId(null);
          // tasdiq keyingi ochilgan kunga o'tib qolmasin
          setDelDay(false);
        }}
        label="Kun sozlamasi"
      >
        {sel && (
          <div className="stack gap-12">
            <h3 className="title">{thisWeek.get(sel.id)?.title ?? sel.title}</h3>
            <div className="field">
              <label>Hafta kuni</label>
              <div className="row wrap gap-6">
                {DAYS_SHORT.map((d, i) => {
                  const other = days.find((x) => x.weekday === i && x.id !== sel.id);
                  return (
                    <button key={d} className={`chip ${sel.weekday === i ? 'on' : ''}`} aria-pressed={sel.weekday === i} onClick={() => sel.weekday !== i && (fx('select'), moveDay(sel.id, i))} title={other ? `«${other.title}» bilan almashadi` : undefined}>
                      {d}
                    </button>
                  );
                })}
              </div>
              <span className="tiny faint">Band kun tanlansa, ikki kun o‘rin almashadi.</span>
            </div>
            {days.length > 1 &&
              (delDay ? (
                <div className="row gap-8">
                  <button className="btn btn-secondary grow" onClick={() => setDelDay(false)}>
                    Bekor qilish
                  </button>
                  <button
                    className="btn btn-danger grow"
                    onClick={() => {
                      removeDay(sel.id);
                      setSelId(null);
                      setDelDay(false);
                    }}
                  >
                    Ha, o‘chirish
                  </button>
                </div>
              ) : (
                <button className="btn btn-ghost btn-block" style={{ color: 'var(--red)' }} onClick={() => setDelDay(true)}>
                  <Icon name="trash" size={18} /> Kunni o‘chirish
                </button>
              ))}
            {delDay && <p className="tiny muted">Kun dasturdan olib tashlanadi. Mashg‘ulot tarixi saqlanadi.</p>}
          </div>
        )}
      </Sheet>

      {/* izoh 10 (p3): nima qoladi va nima o'chadi — ikki qatorda; lime «Qayta tuzish» tepada, ostida «Bekor qilish» */}
      <Sheet open={confirmRegen} onClose={() => setConfirmRegen(false)} label="Qayta tuzish">
        <h3 className="title">Dasturni qayta tuzasizmi?</h3>
        <ul className="regen-lines">
          <li>
            <Icon name="check" size={20} style={{ color: 'var(--accent)' }} />
            Mashg‘ulot tarixi va rekordlar qoladi
          </li>
          <li>
            <Icon name="x" size={20} style={{ color: 'var(--red)' }} />
            Qo‘lda almashtirgan mashqlar va setlar o‘chadi
          </li>
        </ul>
        <p className="small muted">Yangi dastur profil, jihoz va maqsadingizdan tuziladi</p>
        <div className="regen-acts">
          <button
            className="btn btn-primary"
            onClick={() => {
              regenerate();
              setConfirmRegen(false);
            }}
          >
            Qayta tuzish
          </button>
          <button className="btn btn-secondary" onClick={() => setConfirmRegen(false)}>
            Bekor qilish
          </button>
        </div>
      </Sheet>
    </div>
  );
}

/** Uslub kartasi: qaysi metodika, blok jadvali (RIR yoki %1RM) va asosiy mashqlarning bu haftalik yuklamasi */
function MethodCard({ program, profile, meso, onChange }: { program: Program; profile: Profile; meso: MesoState; onChange: () => void }) {
  const method: ConcreteMethod = program.method ?? 'hypertrophy';
  const info = METHOD_INFO[method];
  const weeks = program.mesoWeeks;
  const plan = mesoPlan(weeks, profile.level);
  const { week, sessionsInWeek: done, perWeek } = meso;
  const cur = plan[week];
  const bw = method === 'strength' ? blockWeek(week, weeks) : null;
  return (
    <div className="card stack gap-12">
      <div className="row between gap-12">
        <div className="stack" style={{ gap: 2, minWidth: 0 }}>
          <span className="eyebrow">Uslub</span>
          <span className="strong">{info.name}</span>
        </div>
        <button className="chip sm" onClick={onChange}>
          <Icon name="swap" size={15} /> O‘zgartirish
        </button>
      </div>

      {method === 'linear' ? (
        <div className="row between small">
          <span className="strong">{meso.absWeek + 1}-hafta</span>
          <span className="muted num">
            {done}/{perWeek} mashg‘ulot
          </span>
        </div>
      ) : (
        <>
          <div className="row between small">
            <span className="strong">
              {meso.meso + 1}-blok · {week + 1}-hafta / {weeks}
            </span>
            <span className="muted num">
              {done}/{perWeek} mashg‘ulot
            </span>
          </div>
          <div className="meso-grid" role="table" aria-label="Blok haftalari">
            {plan.map((w) => {
              const b = method === 'strength' ? blockWeek(w.week, weeks) : null;
              return (
                <div key={w.week} role="row" className={`meso-col ${w.week === week ? 'cur' : ''} ${w.week < week ? 'past' : ''} ${w.deload ? 'deload' : ''}`}>
                  <span className="tiny">{w.week + 1}-h</span>
                  <b className="num">{w.deload ? 'D' : b ? Math.round(b.pct * 100) : w.rir}</b>
                  <i style={{ height: w.deload ? 8 : 10 + (w.week / Math.max(1, weeks - 2)) * 16 }} />
                </div>
              );
            })}
          </div>
        </>
      )}

      <p className="small">
        {method === 'linear' ? (
          <>
            <b>Har mashg‘ulotda og‘irroq.</b> Asosiy mashqlarda barcha takrorlar bajarilsa — oyoq +5 kg, yuqori tana +2,5 kg. Ikki marta yetmasa, vazn 10% tushadi va yana ko‘tariladi.
          </>
        ) : cur.deload ? (
          <>
            <b>Yengillashtirish haftasi.</b> Setlar kamayadi, vazn yengillashadi — charchoq ketadi, keyingi blok kuchliroq boshlanadi.
          </>
        ) : bw ? (
          <>
            <b>
              Bu hafta asosiy mashqlar: {bw.sets}×{bw.reps}, eng og‘ir vazningizning (1 marta) {Math.round(bw.pct * 100)}%i.
            </b>{' '}
            Yordamchi mashqlar — {cur.rir} zaxira takror bilan.
          </>
        ) : (
          <>
            <b>Bu hafta: har setda {cur.rir} ta zaxira takror.</b>
          </>
        )}
      </p>

      {!canAddLoad(profile.equipment) && (
        <div className="method-note">
          <Icon name="home" size={20} />
          <span className="stack" style={{ gap: 2, minWidth: 0 }}>
            <span className="strong small">{profile.equipment.length ? 'Og‘irlik qo‘shiladigan jihoz yo‘q' : 'Uyda, jihozsiz'}</span>
            <span className="small muted">Og‘irlik qo‘shilmaydi: har safar +1 takror, setning yuqori chegarasiga yetganda — qiyinroq variant.</span>
          </span>
        </div>
      )}

      {(method === 'strength' || method === 'linear') && <KeyLifts program={program} profile={profile} meso={meso} />}

      <Note label="Bu jadval qanday ishlaydi">
        {method !== 'linear' && !cur.deload && !bw ? 'Har hafta zaxira kamayadi va mushak fikringizga qarab setlar qo‘shiladi; oxirgi hafta — yengillashtirish. ' : ''}
        {method === 'linear' ? '' : method === 'strength' ? 'Raqam — eng og‘ir vazningizning (1 marta) necha foizi.' : 'Raqam — maqsadli RIR (zaxiradagi takror).'} Hafta kalendar bo‘yicha emas, bajarilgan mashg‘ulotlar
        bo‘yicha o‘tadi. {whyWithoutMethod(program.splitWhy)}
      </Note>
    </div>
  );
}

/** Kuch sxemasidagi asosiy mashqlar: keyingi mashg'ulotdagi vazn */
function KeyLifts({ program, profile, meso }: { program: Program; profile: Profile; meso: MesoState }) {
  const logs = useStore((s) => s.logs);
  const barKg = useStore((s) => s.settings.barKg);
  const rows = useMemo(() => {
    const seen = new Set<string>();
    const out: { id: string; name: string; text: string; e1rm?: number }[] = [];
    for (const d of program.days)
      for (const pe of d.exercises) {
        const ex = EXERCISE_MAP[pe.exerciseId];
        if (!pe.scheme || !ex || seen.has(ex.id)) continue;
        seen.add(ex.id);
        const sug = suggest(ex, pe, logs, { bodyKg: profile.weightKg, sex: profile.sex, level: profile.level, ...mesoCtx(meso, program), barKg, equipment: profile.equipment });
        out.push({ id: ex.id, name: ex.name, text: `${sug.sets}×${sug.reps}${sug.kg ? ` · ${fmtKg(sug.kg)} kg` : ''}`, e1rm: pe.scheme === 'block' ? sug.e1rm : undefined });
      }
    return out;
  }, [program, profile, meso, logs, barKg]);
  if (!rows.length) return null;
  return (
    <div className="stack" style={{ gap: 0 }}>
      <span className="eyebrow" style={{ marginBottom: 4 }}>
        Keyingi mashg‘ulotda
      </span>
      {rows.map((r) => (
        <Link key={r.id} to={`/exercise/${r.id}`} className="row between gap-12 small" style={{ color: 'inherit', padding: '8px 0', borderTop: '1px solid var(--line)' }}>
          <span className="strong">{r.name}</span>
          <span className="num" style={{ textAlign: 'right' }}>
            <b>{r.text}</b>
            {r.e1rm ? (
              <span className="tiny muted" style={{ display: 'block' }}>
                1 marta ≈ {Math.round(r.e1rm)} kg
              </span>
            ) : null}
          </span>
        </Link>
      ))}
    </div>
  );
}

const METHOD_ORDER: ConcreteMethod[] = ['hypertrophy', 'strength', 'linear', 'powerbuilding'];

/** Kunlar taqsimoti: tavsiya etilgan bo'linma yoki har kunga mushaklarni o'zi tanlash; saqlansa dastur qayta tuziladi */
function SplitSheet({ open, onClose, profile }: { open: boolean; onClose: () => void; profile: Profile }) {
  const updateProfile = useStore((s) => s.updateProfile);
  const regenerate = useStore((s) => s.regenerate);
  const [custom, setCustom] = useState(false);
  const [days, setDays] = useState(profile.daysPerWeek);
  const [tDays, setTDays] = useState(profile.trainingDays);
  const [split, setSplit] = useState<DaySplit>([]);
  // har ochilganda — profildagi holatdan
  useEffect(() => {
    if (!open) return;
    const cur = customSplitOf(profile);
    setCustom(!!cur);
    setDays(profile.daysPerWeek);
    setTDays(profile.trainingDays);
    setSplit(cur ?? resizeSplit(undefined, profile.daysPerWeek));
  }, [open, profile]);
  const setCount = (n: number) => {
    setDays(n);
    setTDays(DEFAULT_DAYS[n]);
    setSplit(resizeSplit(split, n));
  };
  const ok = tDays.length === days && (!custom || split.every((d) => d.length));
  const apply = () => {
    updateProfile({ daysPerWeek: days, trainingDays: tDays, split: custom ? split : undefined });
    regenerate();
    onClose();
  };
  return (
    <Sheet open={open} onClose={onClose} label="Kunlar taqsimoti">
      <h3 className="title">Kunlar taqsimoti</h3>
      <p className="small muted mt-4">Haftasiga necha kun va har kuni qaysi mushaklar ishlashini tanlang. Mashqlar, set va takrorlarni dastur jihozingiz va darajangizga qarab o‘zi tanlaydi.</p>
      <div className="field mt-16">
        <label>Haftasiga kunlar</label>
        <div className="row gap-8">
          {[2, 3, 4, 5, 6].map((n) => (
            <button key={n} className={`chip ${days === n ? 'on' : ''}`} style={{ flex: 1, justifyContent: 'center', height: 44 }} onClick={() => setCount(n)}>
              {n}
            </button>
          ))}
        </div>
        <div className="row gap-6">
          {DAYS_SHORT.map((d, i) => {
            const on = tDays.includes(i);
            return (
              <button
                key={d}
                className={`chip ${on ? 'on' : ''}`}
                style={{ flex: 1, justifyContent: 'center', padding: 0, height: 40 }}
                aria-pressed={on}
                onClick={() => {
                  // onboardingdagidek: belgilangan kunlar sonni o'zi belgilaydi (to'lganda bosish jim e'tiborsiz qolmasin)
                  const next = on ? tDays.filter((x) => x !== i) : [...tDays, i].sort((a, b) => a - b);
                  const n = next.length;
                  setTDays(next);
                  if (n >= 2 && n <= 6 && n !== days) {
                    setDays(n);
                    setSplit(resizeSplit(split, n));
                  }
                }}
              >
                {d}
              </button>
            );
          })}
        </div>
        {tDays.length !== days && (
          <p className="small muted" role="status">
            {tDays.length < 2 ? 'Kamida 2 kun tanlang' : 'Bir kun dam oling — ko‘pi bilan 6 kun'}
          </p>
        )}
      </div>
      <div className="stack gap-8 mt-12" role="radiogroup" aria-label="Taqsimot">
        <button role="radio" aria-checked={!custom} className={`method-opt ${!custom ? 'on' : ''}`} onClick={() => setCustom(false)}>
          <b>Tavsiya etilgan</b>
          <span className="small muted">Kunlar soni, maqsad va uslubga qarab: har mushak haftasiga ~2 marta</span>
        </button>
        <button role="radio" aria-checked={custom} className={`method-opt ${custom ? 'on' : ''}`} onClick={() => setCustom(true)}>
          <b>Mushaklarni o‘zim tanlayman</b>
          <span className="small muted">Masalan: 1-kun ko‘krak va qo‘llar, 2-kun yelka va orqa, 3-kun oyoqlar</span>
        </button>
      </div>
      {custom && (
        <div className="mt-16">
          <SplitBuilder value={split} onChange={setSplit} trainingDays={tDays} sessionMin={profile.sessionMin} />
        </div>
      )}
      <p className="tiny faint mt-12">Dastur qayta tuziladi: qo‘lda qilgan o‘zgarishlaringiz yangisi bilan almashadi, mashg‘ulot tarixi saqlanadi.</p>
      <button className="btn btn-primary btn-block mt-12" disabled={!ok} onClick={apply}>
        Dasturni tuzish
      </button>
    </Sheet>
  );
}

/** Uslub tanlash: 4 metodika + avtomatik; tanlansa dastur shu uslubda qayta tuziladi */
function MethodSheet({ open, onClose, profile, current }: { open: boolean; onClose: () => void; profile: Profile; current: ConcreteMethod }) {
  const updateProfile = useStore((s) => s.updateProfile);
  const regenerate = useStore((s) => s.regenerate);
  const [pick, setPick] = useState<Method>(profile.method ?? 'auto');
  const auto = resolveMethod({ ...profile, method: 'auto' });
  const apply = () => {
    updateProfile({ method: pick });
    regenerate();
    onClose();
  };
  const changed = (pick === 'auto' ? auto : pick) !== current || pick !== (profile.method ?? 'auto');
  return (
    <Sheet open={open} onClose={onClose} label="Dastur uslubi">
      <h3 className="title">Dastur uslubi</h3>
      <p className="small muted mt-4">
        Har biri sport ilmida sinalgan metodika. Tanlasangiz, dastur shu uslubda qayta tuziladi — mashg‘ulot tarixi saqlanadi.{' '}
        <Link to="/lesson/periodization" className="strong" style={{ color: 'var(--accent)' }}>
          Qaysi biri sizga?
        </Link>
      </p>
      <div className="stack gap-8 mt-16" role="radiogroup" aria-label="Uslub">
        <button role="radio" aria-checked={pick === 'auto'} className={`method-opt ${pick === 'auto' ? 'on' : ''}`} onClick={() => setPick('auto')}>
          <span className="row between gap-8">
            <b>Avtomatik</b>
            <span className="tiny muted">tavsiya</span>
          </span>
          <span className="small muted">Maqsad, tajriba va jihozga qarab: hozir — {METHOD_INFO[auto].name}</span>
        </button>
        {METHOD_ORDER.map((m) => {
          const info = METHOD_INFO[m];
          // og'irlik qo'shiladigan jihozsiz faqat «Mushak va shakl» ishlaydi: +kg, %1RM va og'ir 4–6 takrorli kunlar mumkin emas
          const noLoad = m !== 'hypertrophy' && !canAddLoad(profile.equipment);
          const fewDays = m === 'powerbuilding' && profile.daysPerWeek < 4;
          const locked = noLoad || fewDays;
          return (
            <button key={m} role="radio" aria-checked={pick === m} disabled={locked} className={`method-opt ${pick === m ? 'on' : ''}`} onClick={() => setPick(m)}>
              <span className="row between gap-8">
                <b>{info.name}</b>
                {m === current && (
                  <span className="tiny strong" style={{ color: 'var(--accent)' }}>
                    joriy
                  </span>
                )}
              </span>
              <span className="small">{info.short}</span>
              {pick === m && (
                <span className="stack gap-6 mt-4">
                  <span className="small muted">{info.who}</span>
                  <span className="small">{info.how}</span>
                  <span className="tiny faint">Manba: {info.source}</span>
                </span>
              )}
              {locked && (
                <span className="tiny" style={{ color: 'var(--yellow)' }}>
                  {noLoad ? 'Shtanga yoki gantel kerak — Profil → «Jihozlar»' : 'Haftasiga kamida 4 kun kerak'}
                </span>
              )}
            </button>
          );
        })}
      </div>
      <button className="btn btn-primary btn-block mt-16" disabled={!changed} onClick={apply}>
        {changed ? 'Tanlash va dasturni qayta tuzish' : 'Joriy uslub'}
      </button>
    </Sheet>
  );
}

/** Qo'lda yangi kun: hafta kuni va nomi; mashqlar keyin tanlanadi */
function NewDaySheet({ open, onClose, taken, onCreate }: { open: boolean; onClose: () => void; taken: number[]; onCreate: (weekday: number, title: string) => void }) {
  const free = DAYS.map((_, i) => i).filter((i) => !taken.includes(i));
  const [weekday, setWeekday] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const w = weekday !== null && free.includes(weekday) ? weekday : (free[0] ?? 0);
  return (
    <Sheet open={open} onClose={onClose} label="Yangi kun">
      <h3 className="title">Yangi mashg‘ulot kuni</h3>
      <p className="small muted mt-4">Bo‘sh kun qo‘shiladi — mashqlarni o‘zingiz tanlaysiz.</p>
      <div className="field mt-16">
        <label>Hafta kuni</label>
        <div className="row wrap gap-6">
          {free.map((i) => (
            <button key={i} className={`chip ${w === i ? 'on' : ''}`} aria-pressed={w === i} onClick={() => setWeekday(i)}>
              {DAYS_SHORT[i]}
            </button>
          ))}
        </div>
      </div>
      <div className="field mt-12">
        <label htmlFor="new-day-title">Nomi</label>
        <input id="new-day-title" className="input" placeholder="Masalan: Qo‘l va yelka" value={title} maxLength={40} onChange={(e) => setTitle(e.target.value)} />
      </div>
      <button
        className="btn btn-primary btn-block mt-16"
        onClick={() => {
          onCreate(w, title.trim() || OWN_DAY.title);
          setTitle('');
          setWeekday(null);
        }}
      >
        Kun qo‘shish
      </button>
    </Sheet>
  );
}
