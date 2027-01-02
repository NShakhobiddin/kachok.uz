import { memo, startTransition, Suspense, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { flushSync } from 'react-dom';
import { BrowserRouter, createRoutesFromElements, Link, matchRoutes, MemoryRouter, Navigate, Route, useLocation, useNavigationType, useRoutes, type Location } from 'react-router-dom';
import { bootCloud } from './api/cloud';
import { serverless, tgUserId } from './api/serverless';
import { capturePendingFriend } from './api/social';
import { FriendInvitePrompt, RestAlert, RouteNotice, StorageWarning } from './components/AppNotices';
import { startAutoSync } from './api/sync';
import { useNutrition } from './lib/useNutrition';
import { TabIcon, type TabIconName } from './components/ui/TabIcon';
import { PageSkeleton } from './components/States';
import { useTelegramBridge } from './lib/telegram';
import { useScreenTracking } from './lib/metrics';
import { lazyPage, type LazyPage } from './lib/lazyPage';
import { canMove, flip, moving, NavTypeCtx, planMove, runMove, settle, takeSeg, takeTapped, takeUaMoved, trackTaps, type Card, type Move } from './lib/pageMotion';
import { useStore } from './store/useStore';
import Home from './pages/Home';

// tanishuv bir marta ochiladi — u bilan birga og'ir mushak-faollik jadvali ham faqat kerak bo'lganda yuklanadi
const Onboarding = lazyPage(() => import('./pages/Onboarding'));
const ProgramPage = lazyPage(() => import('./pages/Program'));
const PlanPage = lazyPage(() => import('./pages/Plan'));
const DayView = lazyPage(() => import('./pages/DayView'));
const Library = lazyPage(() => import('./pages/Library'));
const ExerciseDetail = lazyPage(() => import('./pages/ExerciseDetail'));
const Workout = lazyPage(() => import('./pages/Workout'));
const Quick = lazyPage(() => import('./pages/Quick'));
const Ask = lazyPage(() => import('./pages/Ask'));
const Summary = lazyPage(() => import('./pages/Summary'));
const Nutrition = lazyPage(() => import('./pages/Nutrition'));
const EatNext = lazyPage(() => import('./pages/EatNext'));
const Market = lazyPage(() => import('./pages/Market'));
const Progress = lazyPage(() => import('./pages/Progress'));
const Admin = lazyPage(() => import('./pages/Admin'));
const Profile = lazyPage(() => import('./pages/Profile'));
const LessonView = lazyPage(() => import('./pages/LessonView'));
const Lessons = lazyPage(() => import('./pages/Lessons'));
const Sources = lazyPage(() => import('./pages/Sources'));
const Lab = lazyPage(() => import('./pages/Lab'));
const Account = lazyPage(() => import('./pages/Account'));
const Register = lazyPage(() => import('./pages/CloudAccount').then((m) => ({ default: m.Register })));
const Coach = lazyPage(() => import('./pages/Coach'));
const CoachClient = lazyPage(() => import('./pages/CoachClient'));
const Premium = lazyPage(() => import('./pages/Premium'));
const Safety = lazyPage(() => import('./pages/Safety'));
const MuscleDetail = lazyPage(() => import('./pages/MuscleDetail'));
const MuscleGroup = lazyPage(() => import('./pages/MuscleGroup'));
const AreaPage = lazyPage(() => import('./pages/AreaPage'));
const MuscleGroupInfo = lazyPage(() => import('./pages/MuscleGroup').then((m) => ({ default: m.MuscleGroupInfo })));
const Routines = lazyPage(() => import('./pages/Routines'));
const RoutineView = lazyPage(() => import('./pages/Routines').then((m) => ({ default: m.RoutineView })));
const StretchPlayer = lazyPage(() => import('./pages/StretchPlayer'));
const Report = lazyPage(() => import('./pages/Report'));
const Friends = lazyPage(() => import('./pages/Friends'));

// Pastki panel (GYMbos): Bugun · Mashqlar · Ovqat · Natija. Do‘stlar, hisobot va darslar — Natija ichida, reja va profil — Bugun ichida
const TABS: { to: string; icon: TabIconName; label: string; also: string[] }[] = [
  { to: '/', icon: 'home', label: 'Bugun', also: ['/plan', '/program', '/profile'] },
  { to: '/library', icon: 'dumbbell', label: 'Mashqlar', also: ['/muscle', '/area', '/routine', '/safety'] },
  { to: '/nutrition', icon: 'food', label: 'Ovqat', also: [] },
  { to: '/progress', icon: 'chart', label: 'Natija', also: ['/friends', '/report', '/lessons'] },
];

const tabOf = (path: string) => TABS.findIndex((t) => (t.to === '/' ? path === '/' : path.startsWith(t.to)) || t.also.some((p) => path.startsWith(p)));

function TabBar({ path }: { path: string }) {
  const active = useStore((s) => s.active);
  const at = tabOf(path);
  return (
    <nav className="tabbar" aria-label="Asosiy menyu">
      {/* tanlangan bo'lim tomchisi: bo'limdan bo'limga sirg'aladi */}
      <i className="tab-drop" aria-hidden="true" style={{ '--i': Math.max(at, 0), opacity: at < 0 ? 0 : 1 } as CSSProperties} />
      {TABS.map((t, i) => {
        const on = i === at;
        return (
          <Link key={t.to} to={t.to} className={on ? 'active' : ''} aria-current={on ? 'page' : undefined} aria-label={t.to === '/' && active ? `${t.label}, faol mashg‘ulot bor` : t.label}>
            <TabIcon name={t.icon} on={on} />
            {t.to === '/' && active && <span className="tab-live" />}
          </Link>
        );
      })}
    </nav>
  );
}

const NO_TAB = ['/onboarding', '/day/', '/workout', '/quick', '/ask', '/exercise', '/summary', '/lesson/', '/lab', '/account', '/premium', '/stretch', '/report', '/admin', '/nutrition/'];
// profil to'ldirilmasdan ham ochiladigan sahifalar
const NO_PROFILE_OK = ['/onboarding', '/lab', '/exercise', '/library', '/lesson', '/sources', '/account', '/premium', '/coach', '/muscle', '/area', '/routine', '/stretch', '/admin'];

type Gate = 'ok' | 'checking' | 'restoring' | 'register';
/**
 * Telegram ichida ilovaga kirish: avval akkaunt tekshiriladi.
 * - ro'yxatdan o'tmagan → ro'yxatdan o'tish oynasi (ilovadan oldin);
 * - ro'yxatdan o'tgan, lekin qurilmada profil yo'q (yangi telefon) → bulutdagi ma'lumotlar tiklanguncha kutiladi;
 * - qurilmada shu Telegram akkaunti saqlangan → kutilmaydi (tekshiruv fonda).
 * Tarmoq xatosida ilova bloklanmaydi.
 */
function useCloudGate(): Gate {
  const profile = useStore((s) => s.profile);
  const cloud = useStore((s) => s.cloud);
  const sls = serverless();
  const mine = !!cloud && cloud.tgId === tgUserId();
  const [state, setState] = useState<'checking' | 'done' | 'failed'>(sls ? 'checking' : 'done');
  useEffect(() => {
    if (!sls) return;
    const t = setTimeout(() => setState((s) => (s === 'checking' ? 'failed' : s)), 10_000);
    void bootCloud().then((info) => {
      clearTimeout(t);
      // ilova allaqachon ochilgan (kutish muddati o'tgan) — kech kelgan javob uni ro'yxat oynasiga almashtirmaydi
      setState((s) => (s === 'failed' ? 'failed' : info ? 'done' : 'failed'));
    });
    return () => clearTimeout(t);
  }, [sls]);
  if (!sls) return 'ok';
  if (mine) return state === 'checking' && !profile ? 'restoring' : 'ok';
  if (state === 'checking') return 'checking';
  return state === 'failed' ? 'ok' : 'register';
}

/**
 * Sahifadagi joy: "orqaga" qaytilganda (POP) — avvalgi joyiga, yangi sahifaga o'tilganda — yuqoridan.
 * Faqat URL parametri o'zgarsa (filtr, qidiruv) — joy o'zgarmaydi.
 */
const scrollMemory = new Map<string, number>();
function useScrollMemory(loc: Location, navType: NavType) {
  const prevPath = useRef(loc.pathname);
  useEffect(() => {
    const key = loc.key;
    const save = () => scrollMemory.set(key, window.scrollY);
    window.addEventListener('scroll', save, { passive: true });
    return () => window.removeEventListener('scroll', save);
  }, [loc.key]);
  useEffect(() => {
    const samePage = prevPath.current === loc.pathname;
    prevPath.current = loc.pathname;
    const y = scrollMemory.get(loc.key);
    if (navType === 'POP' && y !== undefined) {
      // kech yuklanadigan sahifa balandligi tayyor bo'lguncha bir necha marta urinamiz;
      // shu orada boshqa joyga o'tilsa — to'xtaydi (aks holda yangi sahifani eski joyga surib yuborardi)
      let tries = 0;
      let cancelled = false;
      let timer: ReturnType<typeof setTimeout> | undefined;
      const restore = () => {
        if (cancelled) return;
        window.scrollTo(0, y);
        if (Math.abs(window.scrollY - y) > 2 && ++tries < 12) timer = setTimeout(restore, 60);
      };
      // birinchisi — darhol: silliq o'tish sahifani shu joyida suratga oladi
      window.scrollTo(0, y);
      const raf = requestAnimationFrame(restore);
      return () => {
        cancelled = true;
        cancelAnimationFrame(raf);
        clearTimeout(timer);
      };
    }
    if (!samePage) window.scrollTo(0, 0);
  }, [loc.key]);
}

type NavType = 'POP' | 'PUSH' | 'REPLACE';
/** Ekrandagi sahifa. Manzil o'zgarishi bilan emas, o'tish boshlanganda almashadi: eski sahifa shungacha joyida turadi */
interface Shown {
  loc: Location;
  nav: NavType;
  /** sahifa silliq o'tish bilan keldi — ustiga oddiy paydo bo'lish qo'shilmaydi */
  vt: boolean;
}
// Router'dan oldin eshitsin: telefon chetidan surib qaytishni shu biladi
trackTaps();
/** har sahifa qaysi o'tish bilan ochilgani: «orqaga»da o'shaning teskarisi ko'rsatiladi */
const trail = new Map<string, { move: Move | null; card: Card | null }>();
const histIdx = () => (window.history.state as { idx?: number } | null)?.idx;

/** Router manzilini sahifaga ulaydi: o'tish turini tanlaydi, sahifa kodi yuklanishini kutadi va animatsiya bilan almashtiradi */
function useShown(loc: Location, type: NavType, plain: (from: Location) => boolean): Shown {
  const [shown, setShown] = useState<Shown>({ loc, nav: type, vt: false });
  const idx = useRef(histIdx());
  useLayoutEffect(() => {
    const from = shown.loc;
    if (loc === from) return settle();
    scrollMemory.set(from.key, window.scrollY);
    const same = from.pathname === loc.pathname;
    const now = histIdx();
    const step = now !== undefined && idx.current !== undefined ? now - idx.current : -1;
    idx.current = now;
    const seg = takeSeg();
    const tap = takeTapped();
    const ua = takeUaMoved();

    let move: Move | null;
    let card: Card | null = tap;
    if (type === 'POP') {
      const hit = Math.abs(step) === 1 ? trail.get(step < 0 ? from.key : loc.key) : undefined;
      card = hit?.card ?? null;
      if (step > 0) move = hit ? hit.move : planMove({ from, to: loc, type: 'PUSH' });
      else {
        const came = hit ? hit.move : planMove({ from: loc, to: from, type: 'PUSH' });
        move = came && flip(came);
      }
    } else {
      move = planMove({ from, to: loc, type, seg });
      // shu sahifadagi filtr yozuvni almashtiradi — «orqaga» baribir o'zi ochilgan kartaga yig'iladi
      const kept = type === 'REPLACE' && same ? trail.get(from.key) : undefined;
      trail.set(loc.key, kept ?? { move, card: tap && { ...tap, el: null } });
    }
    // brauzerning o'zi surib bo'lgan (iPhone) yoki o'tish ichidagi qayta yo'naltirish — animatsiyasiz almashadi
    const bare = plain(from);
    const quiet = !bare && (ua || (type === 'REPLACE' && moving()));
    if (bare || quiet) move = null;

    let gone = false;
    const go = () => {
      if (gone) return;
      const next = (vt: boolean): Shown => ({ loc, nav: type, vt });
      const swap = () => {
        settle();
        setShown(next(true));
      };
      if (move && canMove()) return runMove(move, () => !gone && flushSync(swap), card);
      settle();
      const as = next(quiet || (same && shown.vt));
      if (page && !page.ready()) startTransition(() => setShown(as));
      else setShown(as);
    };
    const page = pageAt(loc.pathname);
    // sahifa kodi hali yuklanmagan: kelguncha eski sahifa turadi (avval ham shunday edi). Yuklanmasa — xatoni sahifaning o'zi ko'rsatadi
    if (page && !page.ready() && move && canMove()) void page.preload().then(go, go);
    else go();
    return () => {
      gone = true;
    };
  }, [loc]); // eslint-disable-line react-hooks/exhaustive-deps
  return shown;
}

/** Kunlik maqsadlar (kaloriya, suv) bulutga yoziladi — bot «Bugungi karta»da halqalarni ilova bilan bir xil ko'rsatadi */
function TargetsSync() {
  const { np } = useNutrition();
  const targets = useStore((s) => s.targets);
  const setTargets = useStore((s) => s.setTargets);
  useEffect(() => {
    const next = { kcal: Math.round(np.kcal), waterMl: Math.round(np.waterL * 1000), waterTrainMl: Math.round(np.waterTrainingL * 1000) };
    if (!targets || targets.kcal !== next.kcal || targets.waterMl !== next.waterMl || targets.waterTrainMl !== next.waterTrainMl) setTargets(next);
  }, [np.kcal, np.waterL, np.waterTrainingL, targets, setTargets]);
  return null;
}

const ROUTES = createRoutesFromElements(
  <>
    <Route path="/" element={<Home />} />
    <Route path="/onboarding" element={<Onboarding />} />
    <Route path="/program" element={<ProgramPage />} />
    <Route path="/plan" element={<PlanPage />} />
    <Route path="/day/:w" element={<DayView />} />
    <Route path="/library" element={<Library />} />
    <Route path="/exercise/:id" element={<ExerciseDetail />} />
    <Route path="/workout" element={<Workout />} />
    <Route path="/quick" element={<Quick />} />
    <Route path="/ask" element={<Ask />} />
    <Route path="/summary/:id" element={<Summary />} />
    <Route path="/nutrition" element={<Nutrition />} />
    <Route path="/nutrition/next" element={<EatNext />} />
    <Route path="/nutrition/market" element={<Market />} />
    <Route path="/progress" element={<Progress />} />
    <Route path="/profile" element={<Profile />} />
    <Route path="/lessons" element={<Lessons />} />
    <Route path="/lesson/:id" element={<LessonView />} />
    <Route path="/sources" element={<Sources />} />
    <Route path="/safety" element={<Safety />} />
    <Route path="/routines" element={<Routines />} />
    <Route path="/routine/:id" element={<RoutineView />} />
    <Route path="/stretch/:id" element={<StretchPlayer />} />
    <Route path="/report" element={<Report />} />
    <Route path="/friends" element={<Friends />} />
    <Route path="/muscle/:key" element={<MuscleDetail />} />
    <Route path="/muscles" element={<Navigate to="/library?tab=map" replace />} />
    <Route path="/muscles/:group" element={<MuscleGroup />} />
    <Route path="/muscles/:group/info" element={<MuscleGroupInfo />} />
    <Route path="/area/:id" element={<AreaPage />} />
    <Route path="/account" element={<Account />} />
    <Route path="/premium" element={<Premium />} />
    <Route path="/coach" element={<Coach />} />
    <Route path="/coach/:id" element={<CoachClient />} />
    <Route path="/admin" element={<Admin />} />
    {import.meta.env.DEV && <Route path="/lab" element={<Lab />} />}
    <Route path="*" element={<Navigate to="/" replace />} />
  </>,
);
/** manzildagi sahifa — kodi yuklanganmi va oldindan yuklash */
const pageAt = (pathname: string) => {
  const t = (matchRoutes(ROUTES, pathname)?.at(-1)?.route.element as { type?: unknown } | undefined)?.type;
  return typeof t === 'function' && 'preload' in t ? (t as LazyPage) : null;
};
const Pages = memo(function Pages({ loc }: { loc: Location }) {
  return useRoutes(ROUTES, loc);
});

function Shell() {
  const profile = useStore((s) => s.profile);
  const loc = useLocation();
  const type = useNavigationType();
  useTelegramBridge();
  useScreenTracking();
  const gate = useCloudGate();
  // profilsiz ochilmaydigan sahifa — anketaga
  const locked = (l: Location) => !profile && !NO_PROFILE_OK.some((p) => l.pathname.startsWith(p));
  const shown = useShown(loc, type, (from) => gate !== 'ok' || locked(from) || locked(loc));
  useScrollMemory(shown.loc, shown.nav);
  // «Boshlash» bosilganda kutish bo'lmasin: mashg'ulot oynasi kodi bo'sh vaqtda oldindan olinadi
  useEffect(() => {
    if (!profile) return;
    const t = setTimeout(() => void Workout.preload().catch(() => {}), 2500);
    return () => clearTimeout(t);
  }, [!!profile]); // eslint-disable-line react-hooks/exhaustive-deps
  const noTab = (l: Location) => NO_TAB.some((p) => l.pathname.startsWith(p));
  const hideTab = noTab(shown.loc);
  if (gate === 'checking' || gate === 'restoring')
    return (
      <div className="app">
        {gate === 'restoring' ? <PageSkeleton label="Ma’lumotlaringiz tiklanmoqda" note="Ma’lumotlaringiz tiklanmoqda…" /> : <PageSkeleton />}
      </div>
    );
  if (gate === 'register')
    return (
      <div className="app">
        <div className="page">
          <Suspense fallback={null}>
            <Register entry />
          </Suspense>
        </div>
      </div>
    );
  if (locked(loc)) return <Navigate to="/onboarding" replace />;
  if (locked(shown.loc)) return null;
  return (
    <div className="app">
      <StorageWarning />
      <FriendInvitePrompt />
      <RestAlert />
      <RouteNotice />
      {profile && <TargetsSync />}
      {/* asosiy mazmun — ekran o'quvchi «main» belgisiga sakray oladi */}
      <main id="main" data-in={shown.vt ? 'vt' : undefined}>
        <NavTypeCtx value={shown.nav}>
          <Suspense fallback={<PageSkeleton />}>
            <Pages loc={shown.loc} />
          </Suspense>
        </NavTypeCtx>
      </main>
      {/* tomchi bosilgan zahoti yuradi: sahifa almashishini kutmaydi */}
      {!hideTab && profile && <TabBar path={(noTab(loc) ? shown.loc : loc).pathname} />}
    </div>
  );
}

// Ko'rgazma (artifact) variantida manzil satri yo'q — marshrutlar xotirada
const Router = import.meta.env.VITE_TARGET === 'artifact' ? MemoryRouter : BrowserRouter;

export default function App() {
  useEffect(() => startAutoSync(), []);
  // do'st taklif havolasi bilan ochilgan bo'lsa — kod eslab qolinadi; qo'shishdan oldin so'raladi (FriendInvitePrompt)
  useEffect(() => {
    capturePendingFriend();
  }, []);
  return (
    <Router basename={import.meta.env.BASE_URL}>
      <Shell />
    </Router>
  );
}
