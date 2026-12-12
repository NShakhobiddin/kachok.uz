import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  // Telegram Serverless modullari (tgcloud/) testlarda `sdk` o'rniga SQLite ustidagi nusxani oladi
  resolve: {
    alias: [
      { find: /^sdk\/db$/, replacement: here('./test/tgcloud/sdk-db.ts') },
      { find: /^sdk$/, replacement: here('./test/tgcloud/sdk.ts') },
    ],
  },
  test: {
    environment: 'node',
    testTimeout: 60000,
    // Ikki holat: «asosiy» — videolarsiz yig‘ma (katalog o‘chiq), «katalog» — ishlab chiqarishdagidek VITE_MEDIA_URL bilan:
    // 450+ katalog mashqi EXERCISES ga qo‘shiladi va dvigatel (dastur, almashtirish, tez mashg‘ulot) ular bilan ham tekshiriladi.
    projects: [
      { extends: true, test: { name: 'asosiy', include: ['src/**/*.test.ts', 'test/**/*.test.ts'], env: { VITE_MEDIA_URL: '' } } },
      { extends: true, test: { name: 'katalog', include: ['src/**/*.test.ts'], env: { VITE_MEDIA_URL: '/media/' } } },
    ],
  },
});
