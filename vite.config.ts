import { execSync } from 'node:child_process';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// VITE_TARGET=artifact — bitta HTML faylli ko'rgazma (oldindan ko'rish) varianti: PWA'siz, hammasi ichiga joylangan
const artifact = process.env.VITE_TARGET === 'artifact';
// GitHub Pages kabi pastki manzilda joylash uchun, masalan VITE_BASE=/kachok.uz/
const base = process.env.VITE_BASE || '/';
// ilovada ko'rinadigan versiya: qaysi commit va qachon yig'ilgan (eski kesh bilan adashmaslik uchun)
const commit = (() => {
  if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA.slice(0, 7);
  try {
    return execSync('git rev-parse --short HEAD').toString().trim();
  } catch {
    return 'dev';
  }
})();

// asosiy shriftlar (matn — Manrope, sarlavha — Archivo kenglik o'qi bilan) HTML bilan birga yuklana boshlasin:
// nomida hash bor, shuning uchun yig'ilgan fayllardan topib <link rel="preload"> qo'shiladi
const FONT_PRELOAD = [/manrope-latin-wght-normal-[\w-]+\.woff2$/, /archivo-latin-wdth-normal-[\w-]+\.woff2$/];
const preloadFonts = {
  name: 'kachok-preload-fonts',
  transformIndexHtml: {
    order: 'post' as const,
    handler(_html: string, ctx: { bundle?: Record<string, unknown> }) {
      if (!ctx.bundle) return [];
      return Object.keys(ctx.bundle)
        .filter((f) => FONT_PRELOAD.some((re) => re.test(f)))
        .map((f) => ({ tag: 'link', attrs: { rel: 'preload', href: `${base}${f}`, as: 'font', type: 'font/woff2', crossorigin: '' }, injectTo: 'head' as const }));
    },
  },
};

export default defineConfig({
  base,
  define: {
    __APP_VERSION__: JSON.stringify(commit),
    __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
  },
  plugins: [
    react(),
    preloadFonts,
    !artifact &&
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'apple-touch-icon.png', 'fonts/big-shoulders.woff2'],
      manifest: {
        name: 'GYMbos — zal murabbiyi',
        short_name: 'GYMbos',
        description: 'Gapirma — bos. Sizga moslangan mashq dasturi, har bir mashq texnikasi, ovqatlanish va natijalar.',
        lang: 'uz',
        start_url: base,
        scope: base,
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#0B0B0C',
        theme_color: '#0B0B0C',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}', 'bodymap/*.webp', 'bodymap2d/*.webp', 'qism/*.webp', 'toplam/*.webp', 'illustrations/thumb/*.webp'],
        // PDF eksporti kutubxonalari (~770 KB) birinchi yuklanishda kerak emas — faqat PDF so'ralganda yuklanadi va keyin keshda qoladi
        globIgnores: ['**/assets/jspdf*.js', '**/assets/html2canvas*.js', '**/assets/purify*.js', '**/assets/index.es-*.js'],
        navigateFallback: `${base}index.html`,
        // Telegram Serverless endpointlari (POST /api/<nom>) — ilova sahifasi emas
        navigateFallbackDenylist: [/^\/api\//],
        runtimeCaching: [
          // oldindan yuklanmagan JS bo'laklari (PDF eksporti): nomida hash bor — bir marta yuklangani o'zgarmaydi
          {
            urlPattern: /\/assets\/.*\.js$/,
            handler: 'CacheFirst',
            options: { cacheName: 'kachok-chunks', cacheableResponse: { statuses: [200] }, expiration: { maxEntries: 40 } },
          },
          // mashq illyustratsiyalari: ochilganda yuklanadi va keyin internetsiz ham ko'rinadi
          // rasmlar bir xil nom bilan yangilanadi (tuzatilgan rasm) — keshdan darhol ko'rsatiladi va fonda yangilanadi
          {
            urlPattern: /\/illustrations\/.*\.webp$/,
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'kachok-illustrations', expiration: { maxEntries: 300 } },
          },
          // taom rasmlari: o'rnatishda yuklanmaydi — ekran ochilganda faqat ko'ringanlari keladi va internetsiz ham chiqadi.
          // 3 o'lcham × (taom + retsept + mahsulot ≈ 170) ≈ 510 fayl (~10 MB, hammasi ko'rilsa); joy tugasa kesh o'zi tozalanadi.
          // Funksiya — Telegram Serverless ilovasida rasmlar GitHub Pages'dan keladi (VITE_FOOD_URL); faqat to'liq (200) javob keshlanadi
          {
            urlPattern: ({ url }) => /\/food\/.*\.webp$/.test(url.pathname),
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'kachok-food', cacheableResponse: { statuses: [200] }, expiration: { maxEntries: 600, purgeOnQuotaError: true } },
          },
          // bezak rasmlari (yutuq nishonlari, dars muqovalari, tanishuv) — xuddi shunday, ochilganda
          {
            urlPattern: /\/art\/.*\.webp$/,
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'kachok-art', expiration: { maxEntries: 120, purgeOnQuotaError: true } },
          },
          // 3D harakat videolari: to‘liq fayl keshda bo‘lsa — darhol (bo‘lak so‘rovlari ham keshdan), internetsiz ham
          {
            urlPattern: /\/videos\/.*\.(mp4|webm)$/,
            handler: 'CacheFirst',
            options: { cacheName: 'kachok-videos', rangeRequests: true, cacheableResponse: { statuses: [200] }, expiration: { maxEntries: 150 } },
          },
          {
            urlPattern: /\/videos\/.*\.webp$/,
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'kachok-illustrations', expiration: { maxEntries: 300 } },
          },
          // RepDB mashq videolari (media/v/<m|f>/<id>.mp4; Telegram Serverless ilovasida — GitHub Pages'dan): funksiya — boshqa domenda ham ishlaydi
          {
            urlPattern: ({ url }) => /\/media\/v\/[mf]\/[^/]+\.mp4$/.test(url.pathname),
            handler: 'CacheFirst',
            options: { cacheName: 'kachok-videos', rangeRequests: true, cacheableResponse: { statuses: [200] }, expiration: { maxEntries: 150 } },
          },
          // birinchi kadr rasmi: faqat to'liq (200) javob — boshqa domendan kelgan «shaffof» javoblar keshni to'ldirib yubormasin
          // (shuning uchun <img crossOrigin="anonymous">: GitHub Pages CORS javob beradi). O'z keshi: 571 mashq × 2 jins
          {
            urlPattern: ({ url }) => /\/media\/p\/[mf]\/[^/]+\.webp$/.test(url.pathname),
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'kachok-posters', cacheableResponse: { statuses: [200] }, expiration: { maxEntries: 1200 } },
          },
        ],
      },
    }),
  ],
  build: artifact
    ? { assetsInlineLimit: 100_000_000, cssCodeSplit: false, chunkSizeWarningLimit: 5000, rollupOptions: { output: { inlineDynamicImports: true } } }
    : { chunkSizeWarningLimit: 900 },
});
