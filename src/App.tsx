import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { BrowserRouter, Link, MemoryRouter, Navigate, Route, Routes, useLocation, useNavigationType } from 'react-router-dom';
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
import { useStore } from './store/useStore';
import Home from './pages/Home';

// tanishuv bir marta ochiladi — u bilan birga og'ir mushak-faollik jadvali ham faqat kerak bo'lganda yuklanadi
const Onboarding = lazy(() => import('./pages/Onboarding'));
const ProgramPage = lazy(() => import('./pages/Program'));
const PlanPage = lazy(() => import('./pages/Plan'));
const DayView = lazy(() => import('./pages/DayView'));
const Library = lazy(() => import('./pages/Library'));
const ExerciseDetail = lazy(() => import('./pages/ExerciseDetail'));
const Workout = lazy(() => import('./pages/Workout'));
const Quick = lazy(() => import('./pages/Quick'));
const Summary = lazy(() => import('./pages/Summary'));
const Nutrition = lazy(() => import('./pages/Nutrition'));
const Progress = lazy(() => import('./pages/Progress'));
const Admin = lazy(() => import('./pages/Admin'));
const Profile = lazy(() => import('./pages/Profile'));
const LessonView = lazy(() => import('./pages/LessonView'));
const Sources = lazy(() => import('./pages/Sources'));
const Lab = lazy(() => import('./pages/Lab'));
const Account = lazy(() => import('./pages/Account'));
const Register = lazy(() => import('./pages/CloudAccount').then((m) => ({ default: m.Register })));
const Coach = lazy(() => import('./pages/Coach'));
const CoachClient = lazy(() => import('./pages/CoachClient'));
const Premium = lazy(() => import('./pages/Premium'));
const Safety = lazy(() => import('./pages/Safety'));
const MuscleDetail = lazy(() => import('./pages/MuscleDetail'));
const MuscleGroup = lazy(() => import('./pages/MuscleGroup'));
const AreaPage = lazy(() => import('./pages/AreaPage'));
const MuscleGroupInfo = lazy(() => import('./pages/MuscleGroup').then((m) => ({ default: m.MuscleGroupInfo })));
const Routines = lazy(() => import('./pages/Routines'));
const RoutineView = lazy(() => import('./pages/Routines').then((m) => ({ default: m.RoutineView })));
const StretchPlayer = lazy(() => import('./pages/StretchPlayer'));
const Report = lazy(() => import('./pages/Report'));
const Friends = lazy(() => import('./pages/Friends'));

// Pastki panel (GYMbos): Bugun · Mashqlar · Ovqat · Natija. Do‘stlar va hisobot — Natija ichida, reja va profil — Bugun ichida
const TABS: { to: string; icon: TabIconName; label: string; also: string[] }[] = [
  { to: '/', icon: 'home', label: 'Bugun', also: ['/plan', '/program', '/profile'] },
  { to: '/library', icon: 'dumbbell', label: 'Mashqlar', also: ['/muscle', '/area', '/routine', '/safety'] },
  { to: '/nutrition', icon: 'food', label: 'Ovqat', also: [] },
  { to: '/progress', icon: 'chart', label: 'Natija', also: ['/friends', '/report'] },
];

function TabBar() {
  const active = useStore((s) => s.active);
  const { pathname } = useLocation();
  return (
    <nav className="tabbar" aria-label="Asosiy menyu">
      {TABS.map((t) => {
        const on = (t.to === '/' ? pathname === '/' : pathname.startsWith(t.to)) || t.also.some((p) => pathname.startsWith(p));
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

const NO_TAB = ['/onboarding', '/day/', '/workout', '/quick', '/exercise', '/summary', '/lesson', '/lab', '/account', '/premium', '/stretch', '/report', '/admin'];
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
function useScrollMemory() {
  const loc = useLocation();
  const navType = useNavigationType();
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

function Shell() {
  const profile = useStore((s) => s.profile);
  const loc = useLocation();
  useTelegramBridge();
  useScreenTracking();
  const gate = useCloudGate();
  useScrollMemory();
  const hideTab = NO_TAB.some((p) => loc.pathname.startsWith(p));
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
  if (!profile && !NO_PROFILE_OK.some((p) => loc.pathname.startsWith(p))) return <Navigate to="/onboarding" replace />;
  return (
    <div className="app">
      <StorageWarning />
      <FriendInvitePrompt />
      <RestAlert />
      <RouteNotice />
      {profile && <TargetsSync />}
      {/* asosiy mazmun — ekran o'quvchi «main» belgisiga sakray oladi */}
      <main id="main">
        <Suspense fallback={<PageSkeleton />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/onboarding" element={<Onboarding />} />
            <Route path="/program" element={<ProgramPage />} />
            <Route path="/plan" element={<PlanPage />} />
            <Route path="/day/:w" element={<DayView />} />
            <Route path="/library" element={<Library />} />
            <Route path="/exercise/:id" element={<ExerciseDetail />} />
            <Route path="/workout" element={<Workout />} />
            <Route path="/quick" element={<Quick />} />
            <Route path="/summary/:id" element={<Summary />} />
            <Route path="/nutrition" element={<Nutrition />} />
            <Route path="/progress" element={<Progress />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/lesson/:id" element={<LessonView />} />
            <Route path="/sources" element={<Sources />} />
            <Route path="/safety" element={<Safety />} />
            <Route path="/routines" element={<Routines />} />
            <Route path="/routine/:id" element={<RoutineView />} />
            <Route path="/stretch/:id" element={<StretchPlayer />} />
            <Route path="/report" element={<Report />} />
            <Route path="/friends" element={<Friends />} />
            <Route path="/muscle/:key" element={<MuscleDetail />} />
            <Route path="/muscles" element={<Navigate to="/library?tab=muscles" replace />} />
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
          </Routes>
        </Suspense>
      </main>
      {!hideTab && profile && <TabBar />}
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
