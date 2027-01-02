// genBodyArt.tsx yozgan sahifalarni public/bot/ ga JPG qilib oladi: node scripts/tgcloud/bodyArtShot.cjs <papka>
// JPG — PWA keshiga tushmasligi uchun (vite.config.ts globPatterns da yo'q): bu rasmlar faqat Telegram uchun.
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

(async () => {
  const dir = process.argv[2];
  const to = path.resolve(__dirname, '../../public/bot');
  fs.mkdirSync(to, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 960, height: 450 } });
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.html'))) {
    await p.goto(`file://${path.resolve(dir, f)}`);
    await p.waitForFunction(() => [...document.querySelectorAll('image')].every((i) => i.getBBox().width > 0));
    await p.waitForTimeout(60);
    await p.screenshot({ path: path.join(to, f.replace('.html', '.jpg')), type: 'jpeg', quality: 82 });
  }
  await b.close();
})();
