import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { apiEnabled } from '../api/client';
import { BodyHero } from '../components/BodyHero';
import { EquipmentGrid } from '../components/EquipmentGrid';
import { Logo } from '../components/Logo';
import { artImg } from '../data/artImages';
import { Icon, type IconName } from '../components/ui/Icon';
import { canAddLoad, METHOD_INFO, whyWithoutMethod } from '../engine/methods';
import { EQUIPMENT, EQUIPMENT_PRESETS, INJURIES } from '../data/catalog';
import { nutritionPlan } from '../engine/nutrition';
import { planLoad } from '../engine/bodyLoad';
import { DEFAULT_DAYS } from '../engine/program';
import { DAYS, DAYS_SHORT } from '../lib/date';
import { telegramFirstName } from '../lib/telegram';
import { useStore } from '../store/useStore';
import type { EquipmentId, Goal, Injury, Level, Profile, Sex } from '../types';
import { BackButton } from '../components/ui/BackButton';

export const GOALS: { id: Goal; title: string; desc: string; icon: string }[] = [
  { id: 'muscle', title: 'Mushak massasi (kachok bo‘lish)', desc: 'Mushakni o‘stirish, kuchli va katta ko‘rinish', icon: 'dumbbell' },
  { id: 'fatLoss', title: 'Ozish', desc: 'Yog‘ni yo‘qotib, mushakni saqlash', icon: 'flame' },
  { id: 'recomp', title: 'Shakl berish', desc: 'Bir vaqtda yog‘ni kamaytirib, mushakni oshirish', icon: 'target' },
  { id: 'strength', title: 'Kuch', desc: 'Og‘irroq ko‘tarish — shtanga raqamlari', icon: 'bolt' },
  { id: 'health', title: 'Sog‘liq va tonus', desc: 'Faol, baquvvat, og‘riqsiz hayot', icon: 'heart' },
];

export const LEVELS: { id: Level; title: string; desc: string }[] = [
  { id: 'beginner', title: 'Yangi boshlovchi', desc: 'Zalga endi kelyapman yoki 6 oydan kam muntazam shug‘ullanganman' },
  { id: 'intermediate', title: 'O‘rta daraja', desc: '6 oydan 2 yilgacha muntazam, asosiy mashqlarni bilaman' },
  { id: 'advanced', title: 'Tajribali', desc: '2 yildan ortiq, progressiyani o‘zim boshqaraman' },
];

/** kirish ekranidagi tana xaritasida yonadigan mushaklar (yirik guruhlar) */
const WELCOME_LOAD = planLoad([
  { exerciseId: 'back-squat', sets: 3 },
  { exerciseId: 'bench-press', sets: 3 },
  { exerciseId: 'pull-up', sets: 3 },
]);

// Tanishuv: har ekranda bitta savol. Bitta javobli savollarda tanlash bilanoq keyingisiga o'tiladi;
// oxirida «Dastur tuzilmoqda». Faollik va ustuvor mushaklar — standart, keyin Profil'da.
// «Uyda» tanlansa — keyingi savol «Uyda nima bor?» (jihozsiz ham); zal tanlansa bu qadam o'tkazib yuboriladi.
const STEPS = ['welcome', 'name', 'sex', 'goal', 'level', 'days', 'duration', 'gym', 'home', 'body', 'limits', 'health', 'building', 'done'] as const;
type Step = (typeof STEPS)[number];
/** nuqtalar bilan ko'rsatiladigan savollar: name … health («home» — faqat uyda shug'ullanadiganga) */
const Q_FIRST = STEPS.indexOf('name');
const Q_COUNT = STEPS.indexOf('health') - Q_FIRST + 1;

// emoji emas — ilovaning o'z ikonkalari (dizayn qoidasi)
const GOAL_ICON: Record<Goal, IconName> = { muscle: 'dumbbell', fatLoss: 'flame', recomp: 'target', strength: 'bolt', health: 'heart' };
const LEVEL_ICON: Record<Level, IconName> = { beginner: 'spark', intermediate: 'chart', advanced: 'trophy' };
/** «Qayerda?»: ikki zal (tayyor ro'yxat) yoki uy — uyda nima borligi alohida belgilanadi */
type Place = 'full' | 'basic' | 'home';
const GYM_PLACES: { id: Exclude<Place, 'home'>; icon: IconName }[] = [
  { id: 'full', icon: 'grid' },
  { id: 'basic', icon: 'dumbbell' },
];
/** «Uyda nima bor?» plitkalari: uyda ko'p uchraydigan jihozlar (qolganlari — Profil → «Jihozlar») */
const HOME_EQUIPMENT: EquipmentId[] = ['pullupBar', 'dumbbells', 'bands', 'miniBand', 'bench', 'inclineBench', 'kettlebell', 'dipBars', 'fitball'];
const presetItems = (id: string) => EQUIPMENT_PRESETS.find((pr) => pr.id === id)?.items ?? [];
const sameSet = (a: EquipmentId[], b: EquipmentId[]) => a.length === b.length && a.every((x) => b.includes(x));
const DURATIONS = [30, 45, 60, 75, 90];
const DURATION_TEXT: Record<number, string> = { 30: 'Qisqa — 3–4 ta mashq', 45: 'Ixcham — 4–5 ta mashq', 60: 'O‘rtacha — 5–6 ta mashq', 75: 'To‘liq — 6–7 ta mashq', 90: 'Uzun — 7–8 ta mashq' };
/** PAR-Q+ ning 7 ta savoli — 5 ta qisqa bandda (bo'g'im muammosi ham alohida); javob — savollar raqamlari */
export const HEALTH: { ids: string[]; icon: IconName; title: string }[] = [
  { ids: ['0'], icon: 'heart', title: 'Yurak kasalligi yoki yuqori qon bosimi' },
  { ids: ['1', '2'], icon: 'alert', title: 'Ko‘krak og‘rig‘i, bosh aylanishi yoki hushdan ketish' },
  { ids: ['3', '4'], icon: 'pulse', title: 'Surunkali kasallik (diabet, astma) yoki doimiy dori' },
  { ids: ['5'], icon: 'bone', title: 'Suyak yoki bo‘g‘im muammosi (so‘nggi 12 oyda)' },
  { ids: ['6'], icon: 'shield', title: 'Shifokor faqat nazorat ostida shug‘ullanishni aytgan' },
];

export default function Onboarding() {
  const nav = useNavigate();
  const setProfile = useStore((s) => s.setProfile);
  const importData = useStore((s) => s.importData);
  const fileRef = useRef<HTMLInputElement>(null);
  // qadam URL'da (?s=3): telefonning "orqaga" tugmasi oldingi qadamga qaytaradi, ilovadan chiqib ketmaydi
  const [sp, setSp] = useSearchParams();
  const loc = useLocation();
  const step: Step = STEPS[Number(sp.get('s'))] ?? 'welcome';
  const setStep = (s: Step, replace = false) => setSp({ s: String(STEPS.indexOf(s)) }, { replace });
  const [importErr, setImportErr] = useState(false);
  const [dir, setDir] = useState(1);
  // shu sahifada tugatildi — profil endi bor, lekin «Dastur tuzilmoqda» va «Tayyor» ekranlari ko'rsatiladi
  const [finished, setFinished] = useState(false);
  const tgName = useMemo(() => telegramFirstName(), []);
  const [p, setP] = useState<Omit<Profile, 'createdAt'>>(() => {
    // javoblar sahifa yangilanganda ham saqlanadi (sessiya davomida)
    try {
      const saved = sessionStorage.getItem('kachok-onboarding');
      if (saved) return JSON.parse(saved);
    } catch {
      /* saqlash imkoni yo'q */
    }
    return {
      name: tgName,
      sex: 'male',
      age: 25,
      heightCm: 175,
      weightKg: 75,
      goal: 'muscle',
      level: 'beginner',
      daysPerWeek: 3,
      sessionMin: 60,
      trainingDays: DEFAULT_DAYS[3],
      equipment: EQUIPMENT_PRESETS[0].items,
      injuries: [],
      focus: [],
      activity: 'light',
      healthFlags: [],
      dietPrefs: { noPork: true, lactoseFree: false, vegetarian: false },
    };
  });
  useEffect(() => {
    try {
      sessionStorage.setItem('kachok-onboarding', JSON.stringify(p));
    } catch {
      /* saqlash imkoni yo'q */
    }
  }, [p]);
  const up = (patch: Partial<Profile>) => setP((x) => ({ ...x, ...patch }));
  const idx = STEPS.indexOf(step);
  const place: Place = sameSet(p.equipment, presetItems('full')) ? 'full' : sameSet(p.equipment, presetItems('basic')) ? 'basic' : 'home';
  const go = (d: 1 | -1) => {
    setDir(d);
    // orqaga — tarix bo'yicha (ilova ichida kelingan bo'lsa), aks holda oldingi qadamni almashtirib
    if (d === -1 && loc.key !== 'default') nav(-1);
    else {
      // zalda shug'ullanadiganga «Uyda nima bor?» savoli yo'q
      const i = STEPS[idx + d] === 'home' && place !== 'home' ? idx + 2 * d : idx + d;
      setSp({ s: String(Math.max(0, Math.min(STEPS.length - 1, i))) }, { replace: d === -1 });
    }
  };
  // bitta javobli savol: tanlov ko'rinib turishi uchun qisqa pauza, keyin o'zi keyingi savolga (ikki marta bosilsa — bir marta)
  const advancing = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => clearTimeout(advancing.current ?? undefined), []);
  // pauza ichida «orqaga» bosilsa (ilova tugmasi, telefon yoki Telegram), eski qadamdan oldinga sakrab savol tushib qolmasin
  const stepNow = useRef(step);
  stepNow.current = step;
  // to — keyingi qadam aniq bo'lsa (javobga qarab qadam o'tkazib yuboriladi; go(1) eski javobni ko'radi)
  const choose = (patch: Partial<Profile>, delay = 260, to?: Step) => {
    up(patch);
    if (advancing.current) return;
    const at = step;
    advancing.current = setTimeout(() => {
      advancing.current = null;
      if (stepNow.current !== at) return;
      if (to) {
        setDir(1);
        setStep(to);
      } else go(1);
    }, delay);
  };
  const finish = () => {
    setFinished(true);
    // faqat bo'shliqdan iborat ism — avatar harfi va sarlavha bo'sh qolardi
    setProfile({ ...p, name: p.name.trim() || 'Sportchi', createdAt: new Date().toISOString() });
    try {
      sessionStorage.removeItem('kachok-onboarding');
    } catch {
      /* saqlash imkoni yo'q */
    }
    setDir(1);
    // so'nggi savol o'rniga: tayyor bo'lgach «orqaga» bosilsa so'rovnomaga emas, bosh sahifaga qaytadi
    setStep('building', true);
  };

  // yakuniy qadam: saqlangan profildan (sahifa qayta yuklansa qoralama tozalangan bo'ladi — standart raqamlar chiqmasin)
  const saved = useStore((s) => s.profile);
  const np = useMemo(() => (step === 'done' || step === 'building' ? nutritionPlan(saved ?? { ...p, createdAt: '' }) : null), [step, p, saved]);
  // tayyor ekran: og'irlik qo'shib bo'lmaydigan jihoz (uyda, jihozsiz, faqat turnik) — jihoz qatori va o'sish yo'li ko'rsatiladi
  const eqNow = saved?.equipment ?? p.equipment;
  const noLoad = !canAddLoad(eqNow);
  const program = useStore((s) => s.program);
  const hasProfile = useStore((s) => !!s.profile);

  // «Dastur tuzilmoqda»: halqa 0 → 100%, bandlar ketma-ket belgilanadi, so'ng «Tayyor» (orqaga bosilsa bu ekranga qaytmaydi)
  const [built, setBuilt] = useState(0);
  useEffect(() => {
    if (step !== 'building') return;
    setBuilt(0);
    const t0 = Date.now();
    const iv = setInterval(() => {
      const v = Math.min(100, Math.round(((Date.now() - t0) / 2400) * 100));
      setBuilt(v);
      if (v >= 100) clearInterval(iv);
    }, 50);
    const done = setTimeout(() => setStep('done', true), 2900);
    return () => {
      clearInterval(iv);
      clearTimeout(done);
    };
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  // profil allaqachon bor (masalan, tugatgandan keyin telefonning "orqaga" tugmasi) — so'rovnoma qayta ochilmaydi,
  // aks holda standart javoblar bilan "Dasturni tuzish" profilni ustidan yozib yuborardi
  // (tugatish bosilgan zahoti — URL hali «Sog'liq» qadamida bo'lishi mumkin)
  if (hasProfile && step !== 'done' && step !== 'building' && !(finished && step === 'health')) return <Navigate to="/" replace />;

  if (step === 'welcome') {
    return (
      <div className="page no-tab" style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
        <Logo size={30} intro className="welcome-logo" />
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="card glow welcome-hero mt-12">
          <BodyHero load={WELCOME_LOAD} height={300} label="Tana xaritasi: mashqda ishlaydigan mushaklar lime rangda yonadi" />
          <span className="eyebrow accent welcome-tag">Har bir mushak — xaritada</span>
        </motion.div>
        <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.6 }} className="poster mt-24" style={{ fontSize: 'var(--fs-5xl)' }}>
          Gapirma — bos.
        </motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mt-12" style={{ fontSize: 'var(--fs-md)', lineHeight: 1.45, color: 'var(--text-2)' }}>
          Zalda yoningizdagi murabbiy: <span style={{ color: 'var(--text)' }}>sizga moslangan dastur</span>, har bir mashqda qaysi mushak qancha ishlashi va ilmiy asoslangan ovqatlanish.
        </motion.p>
        <div style={{ flex: 1, minHeight: 24 }} />
        <button className="btn btn-primary btn-xl btn-block" onClick={() => go(1)}>
          Dasturimni tuzish <Icon name="right" size={20} />
        </button>
        {apiEnabled ? (
          <div className="grid-2 mt-8">
            <button className="btn btn-ghost" onClick={() => nav('/account')}>
              Akkauntim bor
            </button>
            <button className="btn btn-ghost" onClick={() => fileRef.current?.click()}>
              Zaxiradan tiklash
            </button>
          </div>
        ) : (
          <button className="btn btn-ghost btn-block mt-8" onClick={() => fileRef.current?.click()}>
            Zaxira nusxadan tiklash
          </button>
        )}
        {importErr && (
          <p className="small mt-8" role="alert" style={{ textAlign: 'center', color: 'var(--danger)' }}>
            Fayl o‘qilmadi. GYMbos’dan eksport qilingan .json faylni tanlang.
          </p>
        )}
        <input
          ref={fileRef}
          type="file"
          accept="application/json"
          hidden
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            if (importData(await f.text())) nav('/');
            else setImportErr(true);
          }}
        />
      </div>
    );
  }

  const isQ = idx >= Q_FIRST && idx < Q_FIRST + Q_COUNT;
  const qSteps = STEPS.slice(Q_FIRST, Q_FIRST + Q_COUNT).filter((s) => s !== 'home' || place === 'home' || step === 'home');
  const qi = qSteps.indexOf(step);
  const nDays = p.trainingDays.length;
  const daysOk = nDays >= 2 && nDays <= 6;
  const auto = step === 'sex' || step === 'goal' || step === 'level' || step === 'duration' || step === 'gym';
  const exCount = program ? new Set(program.days.flatMap((d) => d.exercises.map((e) => e.exerciseId))).size : 0;
  const buildItems = [
    `Maqsad: ${GOALS.find((g) => g.id === p.goal)?.title ?? ''}`,
    `${nDays} kun · ${p.sessionMin} daqiqa · ${place === 'home' ? (p.equipment.length ? 'uyda' : 'uyda, jihozsiz') : (EQUIPMENT_PRESETS.find((pr) => pr.id === place)?.name.toLowerCase() ?? 'zal')}`,
    `Mashqlar tanlandi: ${exCount} ta`,
    np ? `Kunlik ovqat: ${np.kcal} kkal · oqsil ${np.protein} g` : 'Kaloriya va oqsil hisoblanmoqda',
  ];

  return (
    <div className="page no-tab onb" style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <div className="onb-glow" aria-hidden="true" />
      {isQ && (
        <>
          <div className="onb-top">
            <BackButton onClick={() => go(-1)} />
            <Logo size={22} />
            <span className="onb-sp" />
          </div>
          <div className="onb-dots" role="progressbar" aria-label="Savollar" aria-valuemin={1} aria-valuemax={qSteps.length} aria-valuenow={qi + 1}>
            {Array.from({ length: qSteps.length }, (_, k) => (
              <i key={k} className={k === qi ? 'on' : k < qi ? 'd' : undefined} />
            ))}
          </div>
        </>
      )}
      <AnimatePresence mode="wait" custom={dir}>
        <motion.div
          key={step}
          custom={dir}
          initial={{ opacity: 0, x: 24 * dir }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 * dir }}
          transition={{ duration: 0.2 }}
          className="stack"
          style={{ flex: 1 }}
        >
          {step === 'name' && (
            <>
              <Q title={<>Ismingiz <em>nima?</em></>} sub="Murabbiy sizga shunday murojaat qiladi. Ixtiyoriy." />
              <input className="onb-input" placeholder="Masalan, Aziz" maxLength={40} value={p.name} onChange={(e) => up({ name: e.target.value })} autoComplete="given-name" aria-label="Ismingiz" />
              {tgName && p.name === tgName && (
                <span className="onb-note">
                  <Icon name="check" size={16} /> Telegram’dan olindi — o‘zgartirsa bo‘ladi
                </span>
              )}
            </>
          )}

          {step === 'sex' && (
            <>
              <Q title={<>Siz <em>kimsiz?</em></>} sub="Kaloriya va boshlang‘ich vaznlar shunga qarab hisoblanadi." />
              <div className="onb-sexes">
                {(['male', 'female'] as Sex[]).map((s) => (
                  <button key={s} className={`onb-sex ${p.sex === s ? 'on' : ''} ${artImg('onb', `sex-${s}`) ? 'has-art' : ''}`} aria-pressed={p.sex === s} onClick={() => choose({ sex: s })}>
                    {artImg('onb', `sex-${s}`) ? (
                      <img className="onb-sex-art" src={artImg('onb', `sex-${s}`)!} alt="" decoding="async" />
                    ) : (
                      <span aria-hidden="true">
                        <Icon name="user" size={44} />
                      </span>
                    )}
                    <b>{s === 'male' ? 'Erkak' : 'Ayol'}</b>
                  </button>
                ))}
              </div>
            </>
          )}

          {step === 'goal' && (
            <>
              <Q title={<>Asosiy <em>maqsadingiz?</em></>} sub="Dastur va ovqat shunga moslanadi. Keyin o‘zgartirish mumkin." />
              <div className="onb-col">
                {GOALS.map((g) => (
                  <Opt key={g.id} icon={GOAL_ICON[g.id]} img={artImg('onb', `goal-${g.id}-${p.sex === 'female' ? 'female' : 'male'}`)} title={g.title} desc={g.desc} on={p.goal === g.id} onClick={() => choose({ goal: g.id })} />
                ))}
              </div>
            </>
          )}

          {step === 'level' && (
            <>
              <Q title={<>Zalda qancha <em>tajribangiz bor?</em></>} sub="Boshlang‘ich vaznlar va mashqlar soni shunga qarab." />
              <div className="onb-col">
                {LEVELS.map((l) => (
                  <Opt key={l.id} icon={LEVEL_ICON[l.id]} title={l.title} desc={l.desc} on={p.level === l.id} onClick={() => choose({ level: l.id })} />
                ))}
              </div>
            </>
          )}

          {step === 'days' && (
            <>
              <Q title={<>Qaysi kunlar <em>sizga qulay?</em></>} sub="2 tadan 6 tagacha kunni tanlang." />
              <div className="onb-days" role="group" aria-label="Mashg‘ulot kunlari">
                {DAYS.map((d, k) => {
                  const on = p.trainingDays.includes(k);
                  return (
                    <button
                      key={d}
                      className={on ? 'on' : ''}
                      aria-pressed={on}
                      onClick={() => {
                        const days = on ? p.trainingDays.filter((x) => x !== k) : [...p.trainingDays, k].sort((a, b) => a - b);
                        up({ trainingDays: days, daysPerWeek: Math.max(2, Math.min(6, days.length)), split: undefined });
                      }}
                    >
                      {d}
                    </button>
                  );
                })}
              </div>
              <p className="onb-count">
                Haftasiga {nDays} kun <span>· {nDays < 2 ? 'kamida 2 kun tanlang' : nDays > 6 ? 'bir kun dam oling — 6 tagacha' : 'tavsiya: 3–4'}</span>
              </p>
            </>
          )}

          {step === 'duration' && (
            <>
              <Q title={<>Bitta mashg‘ulot <em>qancha davom etsin?</em></>} />
              <div className="onb-big num" aria-live="polite">
                {p.sessionMin}
                <small>daqiqa</small>
              </div>
              <p className="onb-sub">{DURATION_TEXT[p.sessionMin] ?? ''}</p>
              <div className="onb-seg" role="radiogroup" aria-label="Davomiylik, daqiqa">
                {DURATIONS.map((m) => (
                  <button key={m} role="radio" aria-checked={p.sessionMin === m} className={p.sessionMin === m ? 'on' : ''} onClick={() => choose({ sessionMin: m }, 450)}>
                    {m}
                  </button>
                ))}
              </div>
            </>
          )}

          {step === 'gym' && (
            <>
              <Q title={<>Qayerda <em>shug‘ullanasiz?</em></>} sub="Mashqlar shu jihozlarga moslab tanlanadi." />
              <div className="onb-col">
                {GYM_PLACES.map((g) => {
                  const pr = EQUIPMENT_PRESETS.find((x) => x.id === g.id);
                  return pr && <Opt key={g.id} icon={g.icon} title={pr.name} desc={pr.desc} on={place === g.id} onClick={() => choose({ equipment: pr.items }, 260, 'body')} />;
                })}
                <Opt icon="home" title="Uyda" desc="Jihozsiz ham bo‘ladi — nima borini keyingi savolda belgilaysiz" on={place === 'home'} onClick={() => choose({ equipment: place === 'home' ? p.equipment : [] }, 260, 'home')} />
              </div>
            </>
          )}

          {step === 'home' && (
            <>
              <Q title={<>Uyda nima <em>bor?</em></>} sub="Borini belgilang. Hech narsa bo‘lmasa ham dastur tuziladi." />
              <div className="onb-col">
                <Opt icon="user" title="Hech narsa yo‘q" desc="Faqat o‘z vaznim: pol, devor va stul" check on={p.equipment.length === 0} onClick={() => up({ equipment: [] })} />
                <EquipmentGrid ids={HOME_EQUIPMENT} value={p.equipment} onChange={(equipment) => up({ equipment })} />
              </div>
            </>
          )}

          {step === 'body' && (
            <>
              <Q title={<>Boshlang‘ich <em>nuqtangiz</em></>} sub="Faqat kaloriya va vaznlarni hisoblash uchun." />
              <div className="onb-col">
                <Slider label="Yosh" unit="yosh" value={p.age} min={14} max={90} step={1} onChange={(v) => up({ age: v })} />
                <Slider label="Bo‘y" unit="sm" value={p.heightCm} min={130} max={225} step={1} onChange={(v) => up({ heightCm: v })} />
                <Slider label="Vazn" unit="kg" value={p.weightKg} min={35} max={250} step={0.5} onChange={(v) => up({ weightKg: v })} />
              </div>
              {p.age < 18 && (
                <div className="notice info mt-12">
                  <Icon name="info" />
                  <span>18 yoshgacha kuch mashqlari xavfsiz va foydali, lekin texnikaga murabbiy nazorati tavsiya etiladi.</span>
                </div>
              )}
            </>
          )}

          {step === 'limits' && (
            <>
              <Q title={<>Nimani <em>hisobga olaylik?</em></>} sub="Ixtiyoriy · og‘riydigan joylarni belgilang — xavfli mashqlar almashtiriladi." />
              <div className="onb-col">
                <Opt icon="shield" title="Cheklov yo‘q" check on={p.injuries.length === 0} onClick={() => up({ injuries: [] })} />
                {INJURIES.map((inj) => {
                  const on = p.injuries.includes(inj.id);
                  return <Opt key={inj.id} icon="joint" title={`${inj.name} og‘riydi`} desc={inj.note} check on={on} onClick={() => up({ injuries: on ? p.injuries.filter((x) => x !== inj.id) : [...p.injuries, inj.id as Injury] })} />;
                })}
              </div>
            </>
          )}

          {step === 'health' && (
            <>
              <Q title={<>Tez <em>sog‘liq tekshiruvi</em></>} sub="Ixtiyoriy · bo‘lsa belgilang (PAR-Q+). Dastur ehtiyotkor tuziladi." />
              <div className="onb-col">
                {HEALTH.map((h) => {
                  const on = h.ids.some((i) => p.healthFlags.includes(i));
                  return (
                    <Opt
                      key={h.title}
                      icon={h.icon}
                      title={h.title}
                      check
                      on={on}
                      onClick={() => up({ healthFlags: on ? p.healthFlags.filter((x) => !h.ids.includes(x)) : [...new Set([...p.healthFlags, ...h.ids])] })}
                    />
                  );
                })}
              </div>
              {(p.healthFlags.length > 0 || p.injuries.length > 0) && (
                <div className="notice warn mt-12">
                  <Icon name="alert" />
                  <span>
                    Mashqlarni boshlashdan oldin <b>shifokor bilan maslahatlashing</b>. Dastur ehtiyotkor rejimda tuziladi, lekin tibbiy ko‘rik o‘rnini bosmaydi.
                  </span>
                </div>
              )}
            </>
          )}

          {step === 'building' && (
            <div className="onb-build" role="status" aria-live="polite">
              <h1 className="onb-q">
                Dasturingiz <em>tuzilmoqda…</em>
              </h1>
              <div className="onb-ring">
                <svg viewBox="0 0 170 170" aria-hidden="true">
                  <circle cx="85" cy="85" r="72" className="onb-ring-track" />
                  <circle cx="85" cy="85" r="72" className="onb-ring-arc" style={{ strokeDasharray: `${(built / 100) * 452.4} 452.4` }} />
                </svg>
                <b className="num">{built}%</b>
              </div>
              <div className="onb-steps">
                {buildItems.map((t, k) => {
                  const ok = built >= (k + 1) * 25;
                  return (
                    <div key={k} className={ok ? '' : 'wait'}>
                      <i>{ok && <Icon name="check" size={16} />}</i>
                      {t}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {step === 'done' && program && np && (
            <div className="stack gap-16" style={{ flex: 1 }}>
              <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', damping: 18 }} className="stack gap-8" style={{ marginTop: 24 }}>
                <span className="eyebrow">Dastur tayyor</span>
                <h1 className="display display-xl" style={{ fontSize: 'clamp(var(--fs-2xl), 9vw, var(--fs-3xl))', overflowWrap: 'anywhere' }}>{(saved?.name ?? p.name) ? `${saved?.name ?? p.name}, boshladik` : 'Boshladik'}</h1>
              </motion.div>
              <div className="card stack gap-12">
                <Row k="Uslub" v={METHOD_INFO[program.method ?? 'hypertrophy'].name} />
                <Row k="Tizim" v={program.split} />
                {noLoad && <Row k="Jihoz" v={eqNow.length ? eqNow.map((id) => EQUIPMENT.find((e) => e.id === id)?.name ?? id).join(', ') : 'Kerak emas'} />}
                <Row k="Haftasiga" v={`${program.days.length} kun · ~${Math.round(program.days.reduce((a, d) => a + d.estMin, 0) / program.days.length)} daqiqa`} />
                <Row k="Kunlar" v={program.days.map((d) => DAYS_SHORT[d.weekday]).join(' · ')} />
                <Row k="Kunlik kaloriya" v={`${np.kcal} kkal`} />
                <Row k="Oqsil" v={`${np.protein} g / kun`} />
              </div>
              {noLoad && (
                // og'irlik qo'shilmaydi — o'sish takror va qiyinroq variant orqali (progression: yuqori chegarada eslatma chiqadi)
                <div className="card stack gap-12">
                  <span className="eyebrow">Og‘irliksiz qanday o‘sasiz</span>
                  <GrowStep icon="plus" title="Har safar +1 takror" sub="Masalan, otjimaniya: 8 → 9 → 10 marta" />
                  <GrowStep icon="stairs" title="Keyin — qiyinroq variant" sub="15 martaga yetganda ilova o‘zi eslatadi" />
                </div>
              )}
              <p className="muted small">{whyWithoutMethod(program.splitWhy)}</p>
              <p className="small muted">
                {noLoad
                  ? 'Kunlar, vaqt va jihozni istalgan vaqtda Profil’da o‘zgartirasiz — dastur shunga moslanadi.'
                  : 'Kunlar, mashg‘ulot davomiyligi, kundalik faollik va ustuvor mushaklarni istalgan vaqtda Profil’da aniqlashtirasiz — dastur shunga moslanadi.'}
              </p>
              <div style={{ flex: 1 }} />
              {/* boshqa qadamlardagidek pastga yopishgan: kichik ekranda ham yagona tugma ko'rinib turadi */}
              <div className="onb-foot">
                <button className="btn btn-primary btn-block" onClick={() => nav('/', { replace: true })}>
                  Bosh sahifaga <Icon name="right" size={20} />
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {isQ && (
        <div className="onb-foot">
          {auto ? (
            <p className="onb-hint">
              <Icon name="bolt" size={16} /> Tanlang — o‘zi keyingi savolga o‘tadi
            </p>
          ) : (
            <>
              <button className="btn btn-primary btn-block onb-next" disabled={step === 'days' && !daysOk} onClick={() => (step === 'health' ? finish() : go(1))}>
                {step === 'health' ? 'Dasturni tuzish' : 'Davom etish'}
              </button>
              {(step === 'limits' || step === 'health') && <p className="onb-hint">Hech biri bo‘lmasa — shunchaki davom eting</p>}
              {step === 'home' && <p className="onb-hint">Keyin Profil → «Jihozlar»da o‘zgartirasiz</p>}
            </>
          )}
        </div>
      )}
    </div>
  );
}

function Q({ title, sub }: { title: React.ReactNode; sub?: string }) {
  return (
    <div className="onb-head">
      <h1 className="onb-q">{title}</h1>
      {sub && <p className="onb-sub">{sub}</p>}
    </div>
  );
}

/** javob qatori: belgi, nom, izoh; check — ko'p tanlovli (katakcha), aks holda bitta tanlovli */
function Opt({ icon, img, title, desc, on, onClick, check }: { icon: IconName; img?: string | null; title: string; desc?: string; on: boolean; onClick: () => void; check?: boolean }) {
  return (
    <button className={`onb-opt ${on ? 'on' : ''}`} onClick={onClick} aria-pressed={on}>
      <span className={`onb-ic ${img ? 'onb-ic-art' : ''}`} aria-hidden="true">
        {img ? <img src={img} alt="" decoding="async" /> : <Icon name={icon} size={22} />}
      </span>
      <span className="grow stack" style={{ gap: 2, minWidth: 0 }}>
        <b>{title}</b>
        {desc && <span>{desc}</span>}
      </span>
      {check ? <span className="onb-ck">{on && <Icon name="check" size={16} />}</span> : <Icon name="right" size={18} className="onb-ar" />}
    </button>
  );
}

/** slayder: katta qiymat, surish va aniq sozlash uchun − / + */
function Slider({ label, unit, value, min, max, step, onChange }: { label: string; unit: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void }) {
  const set = (v: number) => onChange(Math.min(max, Math.max(min, Math.round(v / step) * step)));
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="onb-slider">
      <div className="row between">
        <span>{label}</span>
        <span className="row gap-6">
          <button onClick={() => set(value - step)} aria-label={`${label}: kamaytirish`} disabled={value <= min}>
            <Icon name="minus" size={16} />
          </button>
          <b className="num">
            {String(value).replace('.', ',')} {unit}
          </b>
          <button onClick={() => set(value + step)} aria-label={`${label}: oshirish`} disabled={value >= max}>
            <Icon name="plus" size={16} />
          </button>
        </span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(Number(e.target.value))} aria-label={label} style={{ ['--pct' as string]: `${pct}%` }} />
    </div>
  );
}

function GrowStep({ icon, title, sub }: { icon: IconName; title: string; sub: string }) {
  return (
    <div className="row gap-12" style={{ alignItems: 'center' }}>
      <span className="grow-ico" aria-hidden="true">
        <Icon name={icon} size={20} />
      </span>
      <span className="stack" style={{ gap: 2, minWidth: 0 }}>
        <span className="strong">{title}</span>
        <span className="small muted">{sub}</span>
      </span>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="row between gap-12">
      <span className="muted small">{k}</span>
      <span className="strong" style={{ textAlign: 'right' }}>
        {v}
      </span>
    </div>
  );
}

