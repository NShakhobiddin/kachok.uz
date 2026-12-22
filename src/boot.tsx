import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/archivo/wdth.css';
import '@fontsource-variable/manrope';
import './styles/global.css';
// suyuq oyna (Liquid Glass) — global.css'dan keyin, uning ustidan yoziladi
import './styles/glass.css';
// sahifa o'tishlari, sirg'aluvchi tugmalar — hammasidan keyin
import './styles/transitions.css';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import { registerPwa } from './lib/pwa';
import { installAudioUnlock } from './lib/sound';
import { initTelegram } from './lib/telegram';
import { initMetrics } from './lib/metrics';
import { applyPerfMode } from './lib/perfMode';
import { preloadSheet } from './components/ui/Sheet';

// kuchsiz Android'da oyna effekti o'chadi — birinchi chizishdan oldin
applyPerfMode();
initTelegram();
// GBMetrics analitikasi (sozlanmagan bo'lsa hech narsa yubormaydi): src/lib/metrics.ts
initMetrics();
installAudioUnlock();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);

registerPwa();
// birinchi chizishdan keyin: oyna animatsiyasi bo'lagi oldindan yuklanadi (birinchi oyna kechikmasin)
// (sahifa to'liq yuklangandan keyin — birinchi ekran rasmlari va shriftlar bilan tarmoq uchun talashmasin)
const idle = (f: () => void) => ('requestIdleCallback' in window ? window.requestIdleCallback(f, { timeout: 4000 }) : setTimeout(f, 1500));
if (document.readyState === 'complete') idle(preloadSheet);
else window.addEventListener('load', () => idle(preloadSheet), { once: true });
