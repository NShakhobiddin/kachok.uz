import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { FoodImg } from '../components/FoodImg';
import { LineChart, MacroBar } from '../components/charts';
import { TdeeCard } from '../components/FoodDiary';
import { FoodPlate } from '../components/FoodPlate';
import { HAND_FOODS, HAND_FOODS_VEG, HAND_IMG } from '../components/EatSheet';
import { HandIcon } from '../components/ui/HandIcon';
import { ProGate } from '../components/ProGate';
import { FoodCatalog } from '../components/FoodCatalog';
import { ProductList } from '../components/FoodGuide';
import { BackButton } from '../components/ui/BackButton';
import { Icon } from '../components/ui/Icon';
import { Note } from '../components/ui/Fold';
import { Sheet } from '../components/ui/Sheet';
import { Unfold } from '../components/ui/Unfold';
import { SegPill } from '../components/ui/controls';
import { moveSeg } from '../lib/pageMotion';
import { WeightLogSheet } from '../components/BodyBasics';
import { CATEGORIES, type Category } from '../data/foodCatalog';
import { foodImg } from '../data/foodImages';
import { sourceById } from '../data/sources';
import { ACTIVITY, SUPPLEMENTS, clampKcalAdjust, mealPlan, weeklyCheck, weightTrend } from '../engine/nutrition';
import { fmtKg } from '../engine/progression';
import { HAND_NAMES, handNorm } from '../engine/hands';
import { fmtKcal } from '../engine/plate';
import { fmtDate, isoDate } from '../lib/date';
import { useNutrition } from '../lib/useNutrition';
import { useToday } from '../lib/useToday';
import { useStore } from '../store/useStore';

// 'recipes', 'foods' — bitta «Taomlar» katalogi (eski ?tab=recipes havolalari ishlayveradi); 'products' — mahsulotlar jadvali
/** yuqoridagi yorliqlar tartibi */
/** son va birligi bir qatorda qolsin */
const NB = '\u00a0';
const TOPS = ['diary', 'foods', 'plan'] as const;
type Tab = 'diary' | 'recipes' | 'foods' | 'products' | 'plan';
const addDays = (iso: string, n: number) => isoDate(new Date(new Date(iso + 'T12:00:00').getTime() + n * 86400000));

const GOAL_TEXT: Record<string, string> = {
  fatLoss: 'ozish',
  muscle: 'mushak massasi',
  strength: 'kuch',
  recomp: 'shakl berish',
  health: 'sog‘liq',
};

export default function Nutrition() {
  const profile = useStore((s) => s.profile)!;
  const kcalAdjust = useStore((s) => s.kcalAdjust);
  const kcalAdjustAt = useStore((s) => s.kcalAdjustAt);
  const setKcalAdjust = useStore((s) => s.setKcalAdjust);
  const updateProfile = useStore((s) => s.updateProfile);
  const body = useStore((s) => s.body);
  const setSettings = useStore((s) => s.setSettings);
  const { np, est, adaptiveOn, useAdaptive } = useNutrition();
  const t = useToday();
  const nav = useNavigate();
  const loc = useLocation();
  // kundalik kuni: tanlangan o'tgan kun bo'lmasa — doim bugun ("bugun" yarim tunda yangilanadi)
  const today = t.dateKey;
  const [picked, setPicked] = useState<string | null>(null);
  const date = picked && picked < today ? picked : today;
  const setDate = (d: string) => setPicked(d >= today ? null : d);
  const logs = useStore((s) => s.logs);
  // suv me'yori: mashg'ulot kuni +; o'tgan kun uchun — o'sha kuni mashg'ulot yozilganmi (bugungi reja emas)
  const trainedOn = date === today ? !!t.todayDay || t.trainedToday : logs.some((l) => l.finishedAt && isoDate(new Date(l.startedAt)) === date);
  const waterGoalMl = Math.round((np.waterL + (trainedOn ? np.waterTrainingL : 0)) * 1000);
  // ?r=<retsept> — to‘g‘ridan-to‘g‘ri retseptni ochish (bot xabari, ulashilgan havola)
  const [params, setParams] = useSearchParams();
  const deepRecipe = params.get('r');
  /** «Taomlar» bo'limi (?c=dish …): manzilda — «orqaga» bo'limdan katalogga qaytaradi */
  const catParam = params.get('c');
  const category: Category | null = CATEGORIES.some((c) => c.id === catParam) ? (catParam as Category) : null;
  const setCategory = (c: Category | null, o?: { replace?: boolean; state?: unknown }) =>
    setParams((p) => {
      const n = new URLSearchParams(p);
      n.set('tab', 'foods');
      n.delete('r');
      if (c) n.set('c', c);
      else n.delete('c');
      return n;
    }, o);
  const openCategory = (c: Category) => {
    window.scrollTo({ top: 0 });
    setCategory(c, { state: { inApp: true } });
  };
  /** bo'limdan chiqish: ilova ichidan ochilgan bo'lsa — orqaga, havola bilan ochilgan bo'lsa — to'rtta plitkaga */
  const closeCategory = () => {
    window.scrollTo({ top: 0 });
    if ((loc.state as { inApp?: boolean } | null)?.inApp) nav(-1);
    else setCategory(null, { replace: true });
  };
  // yorliq manzilda (?tab=) — telefon/brauzer "orqaga"si oldingi yorliqqa qaytaradi
  const isTab = (t: string | null): t is Tab => t === 'diary' || t === 'plan' || t === 'recipes' || t === 'foods' || t === 'products';
  const fromUrl = params.get('tab');
  // ?eat=1 — bot kartasidagi «Nima yedim»: kundalik va «Nima yedingiz?» oynasi darhol ochiladi
  const eatLink = params.get('eat') === '1';
  const [eatNow, setEatNow] = useState(false);
  const tab: Tab = eatLink
    ? 'diary'
    : isTab(fromUrl)
      ? fromUrl
      : deepRecipe
        ? 'recipes'
        : (() => {
            try {
              const t = localStorage.getItem('kachok-ntab');
              return isTab(t) ? t : 'diary';
            } catch {
              return 'diary';
            }
          })();
  /** yuqoridagi 3 ta yorliqdan qaysi biri: retseptlar ham «Taomlar» ichida */
  const top: 'diary' | 'foods' | 'plan' = tab === 'recipes' || tab === 'products' ? 'foods' : tab;
  // boshqa yorliq — tepadan (kundalik pastidagi «Barcha retseptlar» ro'yxat o'rtasiga olib bormasin).
  // «Orqaga» (POP) qaytilganda ilova avvalgi joyni o'zi tiklaydi — u bu effektdan keyin ishlaydi.
  // ?tab siz kirilganda (pastki menyu) tanlangan yorliq manzilga yoziladi: «orqaga» qaytilganda shu yorliq ochiladi,
  // eslab qolingan boshqa yorliq emas
  useEffect(() => {
    if (fromUrl && !eatLink) return;
    if (eatLink) setEatNow(true);
    setParams(
      (p) => {
        const n = new URLSearchParams(p);
        n.set('tab', tab);
        n.delete('eat');
        return n;
      },
      { replace: true },
    );
  }, [fromUrl, eatLink]); // eslint-disable-line react-hooks/exhaustive-deps
  const prevTop = useRef(top);
  useEffect(() => {
    if (prevTop.current === top) return;
    prevTop.current = top;
    window.scrollTo({ top: 0 });
    // «Taomlar»/«Reja»dagi «Yedim» doim bugunga yozadi — kundalikka qaytganda o'tgan kun emas, bugun ochilsin
    // (aks holda qo'shilgan taom «yo'qolgandek» ko'rinadi)
    if (top !== 'diary') setPicked(null);
  }, [top]);
  const setTab = (t: Tab, o?: { replace?: boolean; state?: unknown }) => {
    if (t === tab) return;
    setParams((p) => {
      const n = new URLSearchParams(p);
      n.set('tab', t);
      n.delete('r');
      n.delete('c');
      return n;
    }, o);
    try {
      localStorage.setItem('kachok-ntab', t);
    } catch {
      /* saqlash imkoni yo'q */
    }
  };
  /** yuqoridagi yorliq: mazmun shu tomonga suriladi */
  const goTop = (t: (typeof TOPS)[number]) => moveSeg(TOPS.indexOf(t) - TOPS.indexOf(top), () => setTab(t), true);
  const meals = useMemo(() => mealPlan(np, profile.dietPrefs), [np, profile.dietPrefs]);
  const trend = useMemo(() => weightTrend(body), [body]);
  const check = useMemo(() => weeklyCheck(body, np, profile.weightKg, { kcalAdjust, adjustedAt: kcalAdjustAt }), [body, np, profile.weightKg, kcalAdjust, kcalAdjustAt]);
  // yashil belgi faqat "reja bo'yicha" xulosasida; "kuting" turidagi xabarlar — ma'lumot
  const onPlan = !!check && check.delta === 0 && check.message.includes('reja bo‘yicha');
  const [how, setHow] = useState(false);
  const [why, setWhy] = useState(false);
  const norm = handNorm(np);
  const [logW, setLogW] = useState(false);
  const [openMeal, setOpenMeal] = useState<number | null>(0);
  const mealKcal = meals.reduce((a, m) => a + m.kcal, 0);
  const mealProtein = Math.round(meals.reduce((a, m) => a + m.p, 0));

  const weightSection = (
    <section className="section">
      <div className="section-head">
        <h2>Vazn trendi</h2>
        <button className="btn btn-secondary btn-xs" onClick={() => setLogW(true)}>
          <Icon name="plus" size={14} /> Vazn
        </button>
      </div>
      <div className="card stack gap-12">
        {trend.length >= 2 ? (
          <>
            <LineChart
              label="Tana vazni: kunlik o‘lchov va trend"
              series={trend.map((p) => ({ t: new Date(p.date).getTime(), v: p.trend }))}
              dots={trend.map((p) => ({ t: new Date(p.date).getTime(), v: p.raw }))}
              unit="kg"
              fmtX={(t) => fmtDate(new Date(t))}
            />
            <div className="row gap-16 tiny muted">
              <span className="row gap-6">
                <i className="dot" style={{ background: 'var(--text-3)' }} /> Kunlik o‘lchov
              </span>
              <span className="row gap-6">
                <i style={{ width: 14, height: 2, background: 'var(--accent)', display: 'inline-block' }} /> Trend (silliqlangan)
              </span>
            </div>
          </>
        ) : (
          <Note label="Qanday tortilish kerak">Har kuni ertalab (hojatxonadan keyin, nonushtadan oldin) tortilib, vaznni kiriting. Kunlik tebranishlar yashiriladi — haqiqiy trend ko‘rinadi.</Note>
        )}
        {useAdaptive ? (
          <p className="tiny faint">Kaloriya moslashuvchan sarf bo‘yicha avtomatik yangilanadi — qo‘lda tuzatish shart emas.</p>
        ) : check ? (
          <div className={`notice ${onPlan ? 'good' : check.delta === 0 ? 'info' : 'gold'}`}>
            <Icon name={onPlan ? 'check' : 'info'} />
            <div className="stack gap-8">
              <span>{check.message}</span>
              {check.delta !== 0 && (
                <button className="btn btn-secondary btn-xs" style={{ alignSelf: 'flex-start' }} onClick={() => setKcalAdjust(clampKcalAdjust(kcalAdjust + check.delta))}>
                  Qo‘llash ({check.delta > 0 ? '+' : ''}
                  {check.delta} kkal)
                </button>
              )}
            </div>
          </div>
        ) : (
          <p className="tiny faint">2 hafta davomida kamida 6 ta o‘lchov kiritilgach, kaloriyani avtomatik moslash taklifi paydo bo‘ladi.</p>
        )}
      </div>
    </section>
  );

  return (
    <div className="page">
      {/* ixcham sarlavha: Ovqat · kun. Asosiy bo'lim — orqaga tugmasi yo'q (pastki panel bor); «Maqsad» — «Reja»da */}
      <div className="ix-head">
        <h1 className="display display-root grow">Ovqat</h1>
        {top === 'diary' && (
          <div className="day-pill">
            <button className="icon-btn" onClick={() => setDate(addDays(date, -1))} aria-label="Oldingi kun">
              <Icon name="left" size={18} />
            </button>
            <span className="strong">{date === today ? 'Bugun' : date === addDays(today, -1) ? 'Kecha' : fmtDate(date)}</span>
            <button className="icon-btn" onClick={() => setDate(addDays(date, 1))} disabled={date >= today} aria-label="Keyingi kun">
              <Icon name="right" size={18} />
            </button>
          </div>
        )}
      </div>

      <div className="ix-tabs" role="tablist" aria-label="Bo‘lim">
        <SegPill at={TOPS.indexOf(top)} n={TOPS.length} />
        <button role="tab" aria-selected={top === 'diary'} className={top === 'diary' ? 'on' : ''} onClick={() => goTop('diary')}>
          Kundalik
        </button>
        <button role="tab" aria-selected={top === 'foods'} className={top === 'foods' ? 'on' : ''} onClick={() => (category ? (window.scrollTo({ top: 0 }), setCategory(null)) : tab !== 'foods' && goTop('foods'))}>
          Taomlar
        </button>
        <button role="tab" aria-selected={top === 'plan'} className={top === 'plan' ? 'on' : ''} onClick={() => goTop('plan')}>
          Reja
        </button>
      </div>

      {top === 'diary' && <FoodPlate np={np} date={date} isToday={date === today} waterGoalMl={waterGoalMl} eat={eatNow && !eatLink} onEat={() => setEatNow(false)} />}

      {top === 'foods' &&
        (tab === 'products' ? (
          <div className="stack gap-12">
            {/* «Taomlar»dan ochilgan bo'lsa — orqaga; eslab qolingan yorliq sifatida ochilgan bo'lsa (pastki menyudan) — sahifadan chiqib ketmasin */}
            <div className="ft-head">
              <BackButton onClick={() => ((loc.state as { fromFoods?: boolean } | null)?.fromFoods ? nav(-1) : setTab('foods', { replace: true }))} />
              <h2>Mahsulotlar tarkibi</h2>
            </div>
            <ProductList />
          </div>
        ) : (
          <FoodCatalog
            np={np}
            deepRecipe={deepRecipe}
            category={category}
            onCategory={openCategory}
            onBack={closeCategory}
            onProducts={() => {
              window.scrollTo({ top: 0 });
              setTab('products', { state: { fromFoods: true } });
            }}
          />
        ))}

      {tab === 'plan' && (
        <>
          {/* Me'yor qo'l o'lchovida; kaloriya va grammlar — «Nega shuncha?» ichida */}
          <section className="card raised hd-norm">
            <div className="stack gap-4">
              <h2>Kuningiz me’yori</h2>
              <p className="muted num">
                {GOAL_TEXT[profile.goal][0].toUpperCase() + GOAL_TEXT[profile.goal].slice(1)} uchun: ≈{NB}{fmtKcal(np.kcal)}{NB}kkal, oqsil{NB}{np.protein}{NB}g
              </p>
            </div>
            <div className="hd-tiles">
              {(profile.dietPrefs.vegetarian ? HAND_FOODS_VEG : HAND_FOODS).map((label, i) => (
                <div key={label} className="hd-tile">
                  <FoodImg
                    src={foodImg(profile.dietPrefs.vegetarian && !i ? 'tvorog' : HAND_IMG[i])}
                    fallback={
                      <span className="hd-ph" aria-hidden="true">
                        <HandIcon i={i} size={40} />
                      </span>
                    }
                  />
                  <b className="num">
                    <HandIcon i={i} size={24} /> {norm[i]} {HAND_NAMES[i]}
                  </b>
                  <span>{label}</span>
                </div>
              ))}
            </div>
            <button className="hd-why" onClick={() => setWhy((v) => !v)} aria-expanded={why}>
              Nega shuncha? <Icon name={why ? 'up' : 'down'} size={18} />
            </button>
            <Unfold open={why}>
              <div className="stack gap-16 hd-why-in">
                <MacroBar p={np.protein} f={np.fat} c={np.carbs} />
                <div className="row wrap gap-8 small">
                  <span className="tag">Tola {np.fiber}+ g</span>
                  <span className="tag">
                    Suv {fmtKg(np.waterL)} L <span className="faint">+{fmtKg(np.waterTrainingL)} L mashq kuni</span>
                  </span>
                  <span className="tag">Oqsil har mahalda ~{np.proteinPerMeal} g</span>
                </div>
                {np.weeklyChangeKg !== 0 && (
                  <div className="notice info">
                    <Icon name="target" />
                    <span>
                      Kutilayotgan o‘zgarish:{' '}
                      <b>
                        haftasiga {np.weeklyChangeKg > 0 ? '+' : ''}
                        {fmtKg(np.weeklyChangeKg)} kg
                      </b>
                      . {np.notes[0]}
                    </span>
                  </div>
                )}
                {kcalAdjust !== 0 && !useAdaptive && (
                  <div className="row between small">
                    <span className="muted">
                      Haftalik tekshiruv bo‘yicha tuzatish: {kcalAdjust > 0 ? '+' : ''}
                      {kcalAdjust} kkal
                    </span>
                    <button className="strong" style={{ color: 'var(--text-2)' }} onClick={() => setKcalAdjust(0)}>
                      Bekor qilish
                    </button>
                  </div>
                )}
                <button className="btn btn-secondary" onClick={() => setHow(true)}>
                  Qanday hisoblandi?
                </button>
              </div>
            </Unfold>
          </section>

          {/* vazn va moslashuvchan kaloriya — kaloriya rejasi yonida (oldin kundalik ostida edi) */}
          {weightSection}
          <section className="section">
            <div className="section-head">
              <h2>Moslashuvchan kaloriya</h2>
            </div>
            <TdeeCard est={est} on={adaptiveOn} setOn={(v) => setSettings({ adaptiveTdee: v })} />
          </section>

          {/* Ovqat rejasi */}
          <section className="section">
            <div className="section-head">
              <h2>Namunaviy kun</h2>
              <span className="small muted num">≈ {mealKcal} kkal</span>
            </div>
            <div className="row wrap gap-8" style={{ marginBottom: 12 }}>
              <button className={`chip ${profile.dietPrefs.vegetarian ? 'on' : ''}`} onClick={() => updateProfile({ dietPrefs: { ...profile.dietPrefs, vegetarian: !profile.dietPrefs.vegetarian } })}>
                Go‘shtsiz
              </button>
              <button
                className={`chip ${profile.dietPrefs.lactoseFree ? 'on' : ''}`}
                onClick={() => updateProfile({ dietPrefs: { ...profile.dietPrefs, lactoseFree: !profile.dietPrefs.lactoseFree } })}
              >
                Sut mahsulotlarisiz
              </button>
            </div>
            <ProGate feature="meals">
              <div className="stack gap-8">
                {meals.map((m, i) => (
                  <div key={m.name} className="card tight">
                    <button className="row between gap-12" style={{ width: '100%', textAlign: 'left' }} onClick={() => setOpenMeal(openMeal === i ? null : i)} aria-expanded={openMeal === i}>
                      <div className="row gap-12">
                        <span className="mono small faint">{m.time}</span>
                        <span className="strong">{m.name}</span>
                      </div>
                      <span className="row gap-8 small muted num">
                        {m.kcal} kkal · oqsil {m.p} g
                        <Icon name={openMeal === i ? 'up' : 'down'} size={16} />
                      </span>
                    </button>
                    <Unfold open={openMeal === i} className="stack pt-8">
                      {m.items.map((it) => (
                        <div key={it.food.id} className="row between small" style={{ padding: '8px 0', borderTop: '1px solid var(--line)' }}>
                          <span>{it.food.name}</span>
                          <span className="strong num">{it.label}</span>
                        </div>
                      ))}
                    </Unfold>
                  </div>
                ))}
              </div>
            </ProGate>
            {mealProtein < np.protein * 0.9 && (
              <div className="notice warn mt-8">
                <Icon name="info" />
                <span>
                  Bu cheklovlar bilan rejadagi oqsil {mealProtein} g — maqsaddan ({np.protein} g) kam. Tofu, soya yoki o‘simlik oqsili kukuni qo‘shing yoki tuxumni ko‘paytiring.
                </span>
              </div>
            )}
            <Note className="mt-4">
              Miqdorlar maqsadingizga moslab hisoblandi (USDA ma’lumotlari asosida, taxminiy). Mahsulotlarni teng qiymatlilariga almashtirish mumkin: tovuq ↔ baliq ↔ mol go‘shti, guruch ↔ grechka ↔
              kartoshka.
            </Note>
          </section>

          <button className="card row gap-12 mt-16" style={{ textAlign: 'left', width: '100%' }} onClick={() => setTab('foods')}>
            <FoodImg
              wrap="lesson-ico food-photo"
              src={foodImg('osh')}
              fallback={
                <span className="lesson-ico" aria-hidden="true">
                  <Icon name="plate" size={22} />
                </span>
              }
            />
            <span className="grow stack" style={{ gap: 2 }}>
              <span className="strong">Milliy taomlar va mahsulotlar</span>
              <span className="tiny muted">50 dan ortiq taom kaloriyasi, mahsulotlar tarkibi va glikemik indeks</span>
            </span>
            <Icon name="right" style={{ color: 'var(--text-3)' }} />
          </button>

          {/* Qo‘shimchalar */}
          <section className="section">
            <div className="section-head">
              <h2>Qo‘shimchalar</h2>
              <span className="small muted">dalil darajasi</span>
            </div>
            <div className="stack gap-8">
              {SUPPLEMENTS.map((s) => (
                <div key={s.name} className="card tight row gap-12" style={{ alignItems: 'flex-start' }}>
                  <span
                    aria-label={`Daraja ${s.grade}`}
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 'var(--r-sm)',
                      flex: 'none',
                      display: 'grid',
                      placeItems: 'center',
                      fontWeight: 800,
                      color: 'var(--accent-ink)',
                      background: s.grade === 'A' ? 'var(--accent)' : s.grade === 'B' ? 'var(--accent)' : s.grade === 'C' ? 'var(--yellow)' : 'var(--red)',
                    }}
                  >
                    {s.grade}
                  </span>
                  <div className="stack gap-4">
                    <span className="strong">{s.name}</span>
                    <span className="small">{s.dose}</span>
                    <span className="small muted">{s.text}</span>
                    {s.source && <span className="tiny faint">{sourceById(s.source)?.short}</span>}
                  </div>
                </div>
              ))}
            </div>
            <Note className="mt-4" label="A, B, C, X nima">
              A — kuchli dalil, B — o‘rtacha, C — faqat ma’lum holatlarda, X — samarasiz yoki xavfli.
            </Note>
          </section>
        </>
      )}

      <Sheet open={how} onClose={() => setHow(false)} label="Hisob-kitob">
        <h3 className="title">Qanday hisoblandi</h3>
        <div className="stack gap-12 mt-12 small">
          <Line k="1. Tinch holat sarfi (Mifflin–St Jeor)" v={`${np.bmr} kkal`} />
          <Line k={useAdaptive ? '2. Haqiqiy sarf (kundalik + vazn trendi)' : `2. Faollik: ${ACTIVITY[profile.activity].name} + ${profile.daysPerWeek} ta mashg‘ulot`} v={`${np.tdee} kkal`} />
          <Line k={`3. Maqsad: ${GOAL_TEXT[profile.goal]}`} v={`${np.kcal} kkal`} />
          <div className="divider" />
          <Line k={`Oqsil: ${(np.protein / np.refWeight).toFixed(1).replace('.', ',')} g/kg${np.refWeight < profile.weightKg ? ` (sog‘lom vazn ${fmtKg(np.refWeight)} kg)` : ''}`} v={`${np.protein} g`} />
          <Line k="Yog‘: ~0,8 g/kg (kaloriyaning 20–30%)" v={`${np.fat} g`} />
          <Line k="Uglevod: qolgan kaloriya" v={`${np.carbs} g`} />
          <div className="divider" />
          {np.notes.map((n) => (
            <p key={n} className="muted">
              • {n}
            </p>
          ))}
          <p className="faint tiny">Manbalar: Mifflin 1990; ISSN (Jäger 2017, Aragon 2017); Morton 2018; Kokura 2024; Helms 2014; Garthe 2011; Iraki 2019; EFSA 2010.</p>
          <Link to="/sources" className="btn btn-secondary btn-sm">
            Barcha manbalar
          </Link>
        </div>
      </Sheet>

      <WeightLogSheet open={logW} onClose={() => setLogW(false)} />
    </div>
  );
}

function Line({ k, v }: { k: string; v: string }) {
  return (
    <div className="row between gap-12">
      <span className="muted">{k}</span>
      <span className="strong num" style={{ flex: 'none' }}>
        {v}
      </span>
    </div>
  );
}
