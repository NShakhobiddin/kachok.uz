# Kachok — zal uchun aqlli murabbiy

Telefonda ishlaydigan veb-ilova (PWA): sizga moslangan mashq dasturi, har bir mashqning animatsiyali texnikasi, ilmiy asoslangan ovqatlanish va natijalar statistikasi. Internetsiz ham ishlaydi, telefonga ilova kabi o'rnatiladi. Keyinchalik shu kod asosida App Store / Google Play ilovasi chiqariladi.

## Imkoniyatlar

| Bo'lim | Nima qiladi |
|---|---|
| **Dastur tuzish** | Maqsad (massa, ozish, shakl, kuch, sog'liq), tajriba, haftasiga 2–6 kun, mashg'ulot vaqti (30–90 daq), zaldagi jihozlar va jarohatlarga qarab haftalik reja tuzadi. Har mushak haftasiga 2 marta, 10–20 set oralig'ida avtomatik muvozanatlanadi. |
| **Jihozga moslash** | 24 turdagi jihozdan belgilaysiz (yoki "To'liq zal / Oddiy zal / Uy / O'z vaznim") — faqat bor jihozdagi mashqlar tanlanadi. |
| **63 ta mashq, ~40 animatsiya** | Anatomik sportchi figurasi: mushaklar tana shakliga yopishgan, tolalari ko'rinadi va qisqarganda qalinlashadi (bitseps tirsak bukilganda, boldir tovon ko'tarilganda). Kuch fazasi tez, nazorat fazasi bir tekis — haqiqiy tempoda; nafas olish ham ko'rinadi. Har mashqda tempo chizig'i (soniyalari bilan), shtanga yo'li, sekinlashtirish. Asosiy mushak — qizil, yordamchi — sariq. |
| **Mushaklar 3D** | Anatomik 3D model (Z-Anatomy / BodyParts3D, 37 ta mushak guruhi, skelet va paylar): aylantirish, yaqinlashtirish, mushakka bosilsa nomi va foizi. Har mashqda har mushak qancha ishlashi — sirt EMG tadqiqotlaridan **% MVIC** (63 mashq, ~410 qiymat, 100+ manba), rol (asosiy / yordamchi / barqarorlashtiruvchi) va harakat bo'ylab o'zgarishi; model takror fazasiga qarab "yonadi" (ko'tarishda kuchli, tushirishda sustroq). To'g'ridan-to'g'ri o'lchanmagan qiymatlar ≈ bilan belgilangan. |
| **Xatolardan ogohlantirish** | Har bir mashqda keng tarqalgan xatolar: noto'g'ri va to'g'ri bajarilish yonma-yon animatsiyada, nega xavfli va qanday tuzatish. Jarohatingizga zid mashqlar belgilanadi va dasturga kiritilmaydi. |
| **Tibbiy foyda** | Har bir mashq tanaga qayerda foyda berishi (suyak, yurak, qand, bel, kayfiyat...) tana siluetida animatsiyada ko'rsatiladi — manbasi bilan. |
| **4 ta dastur uslubi** | Gipertrofiya (Renaissance Periodization: har hafta zaxira takror 3 → 0, mushak fikriga qarab set qo'shiladi, MEV/MAV/MRV chegaralari), kuch bloki (asosiy shtanga mashqlari 75 → 80 → 85 → 88% 1RM, keyin yengillashtirish), chiziqli progressiya 3×5 (boshlovchi: har mashg'ulot +2.5/+5 kg, ikki marta yetmasa −10%) va powerbuilding (og'ir + hajm kunlari). Avtomatik tanlanadi yoki "Dastur" sahifasida almashtiriladi. |
| **Kunlar taqsimoti** | Foydalanuvchi har mashg'ulot kuniga mushak guruhlarini o'zi tanlaydi (masalan, 1-kun ko'krak + qo'llar, 2-kun yelka + orqa, 3-kun oyoqlar) yoki tayyor variantni oladi. Mashqlarni, setlarni va takrorlarni dastur tanlaydi: jihoz, daraja, jarohat, ustuvor mushak, mashg'ulot vaqti va haftalik hajm chegaralari hisobga olinadi. Ketma-ket kunlarda bir xil katta guruh, umuman ishlamaydigan mushak va vaqtga sig'maydigan kun haqida ogohlantiradi. Ro'yxatdan o'tishda va "Dastur" sahifasida (`src/engine/split.ts`). |
| **Kunlik tavsiya va avtoregulyatsiya** | Har setdan keyin "yana nechta qila olardim?" (RIR/RPE) so'raladi; RPE jadvali (Tuchscherer/Helms) bo'yicha taxminiy 1RM va ertangi vazn hisoblanadi (+5% / −10% chegarasi bilan). Hafta kalendar emas, bajarilgan mashg'ulotlar bo'yicha o'tadi; mashg'ulot oxirida har mushak bo'yicha pump, og'irlik va tiklanish so'raladi va keyingi haftaning set soni shunga moslanadi. |
| **Mashg'ulot jurnali** | Har bir set vazn × takror bilan saqlanadi (darhol, yo'qolmaydi). O'tgan safargi natija bir bosishda nusxalanadi, set turlari (isinish, drop-set, chegaragacha), mashq eslatmalari ("o'rindiq 4-teshik"), mashq tarixi (1RM trendi, takror bo'yicha rekordlar). ✓ bosilganda dam olish taymeri ishga tushadi (ovoz + tebranish), rekord darhol tabriklanadi, isinish zinapoyasi va disk kalkulyatori bor. |
| **Statistika** | Haftalik mashq vaqti grafigi va tahlili (JSST me'yori bilan solishtirish), 20 haftalik mashg'ulot kalendari va rejaga rioya foizi, mushak guruhlari bo'yicha hajm (MEV–MAV–MRV), kuch o'sishi (1RM), kuch darajasi (Strength Level me'yorlari: boshlovchidan elitagacha, persentil bilan), rekordlar, mushak tiklanish xaritasi, tarix. |
| **Tana tarkibi** | Bel, bo'yin, son-dumba, ko'krak, qo'l (bitseps) va son o'lchamlari; bel/bo'y nisbati (Ashwell 2012, xavf zonalari bilan) va US Navy formulasi bo'yicha yog' foizi; 4 haftalik o'zgarish. |
| **Ovqatlanish** | Ovqat kundaligi: 110+ mahalliy taom va mahsulot (osh, somsa, lag'mon, manti, non, qatiq...) odatiy porsiyalari bilan, qidiruv, qo'lda kiritish; kunlik qoldiq va makrolar. **Moslashuvchan sarf (TDEE)**: kundalik va vazn trendidan haqiqiy kaloriya sarfingiz hisoblanadi va reja shunga moslanadi. Mifflin–St Jeor boshlang'ich taxmini, namunaviy kun, milliy taomlar maslahatlari, qo'shimchalar dalil darajasi bilan. |
| **Animatsion darsliklar** | 13 ta dars (ozish, massa olish, progressiya va RIR, RPE va avtoregulyatsiya, dastur uslublari, oqsil, kaloriya, haqiqiy sarf va bel o'lchami, xavfsizlik, kuch mashqi — dori, miflar, uyqu, qo'shimchalar) — har birida animatsiyali sahnalar, manbalar va test. |
| **Motivatsiya** | Haftalik seriya (kunlik emas — dam olish kunlari ham mashqning qismi), 19 ta yutuq (disk shaklida), kunlik maqol va ilmiy fakt, qaytish xabari, mashg'ulotdan keyingi xulosa va ulashish. |
| **PDF** | Haftalik dasturni chop etish uchun PDF: har kun jadvali, vazn/takror yoziladigan bo'sh kataklar, haftalik hajm, ovqatlanish rejasi va qoidalar. |
| **Xavfsizlik** | Boshlashdan oldin xalqaro PAR-Q+ sog'liq so'rovnomasi; og'riq qoidasi; jarohatlarga mos mashq tanlash. |
| **Akkaunt va bulut** | Telefon raqam + SMS kod bilan kirish. Ilova avval telefonda ishlaydi (internetsiz ham), internet bo'lsa o'zgarishlar bulutga yoziladi. Yangi telefonda kirsangiz profil, dastur va butun tarix qaytadi. Ziddiyatda eng so'nggi tahrir yutadi. |
| **Murabbiy rejimi** | Murabbiy taklif kodi yaratadi, mijoz kodni kiritib ulanadi. Murabbiy mijozlarining haftalik faolligi, vazn grafigi, rekordlari, har bir mashg'ulotdagi kg × takrorlarini ko'radi, dasturini tahrirlab yuboradi va xabar yozadi. Mijoz "Bugun" sahifasida yangi dastur va xabarni ko'radi. |
| **Pro va to'lov** | Payme va Click orqali to'lov (oylik/yillik), 7 kunlik bepul sinov. Hozircha pullik: PDF, kunlik ovqat rejasi, murabbiy uchun 2 tadan ko'p mijoz. `VITE_BILLING` yoqilmaguncha hammasi bepul. |

## Ilmiy asos

Har bir raqam xalqaro pozitsiyalar va meta-tahlillardan olingan: ACSM 2026, ISSN (oqsil, parhez, kreatin, kofein), JSST/WHO 2020, EFSA 2010, Schoenfeld, Pelland 2026, Morton 2018, Refalo 2023, Helms 2016/2018, Zourdos 2016 (RIR shkalasi), Williams 2017 va Issurin 2010 (periodizatsiya), Israetel (RP hajm chegaralari), Hall 2008 (energiya balansi), Ashwell 2012 (bel/bo'y), Garthe va boshqalar. To'liq ro'yxat (DOI bilan) ilovada **Profil → Ilmiy manbalar** bo'limida va [`src/data/sources.ts`](src/data/sources.ts) faylida. Raqobatchi ilovalar tahlili: [`docs/RESEARCH.md`](docs/RESEARCH.md).

## Dizayn

Markazda — zal platformasida turgan "bo'r" rangidagi anatomik sportchi: chap-yuqoridan yorug'lik, orqadan sovuq kontur nuri, ishlayotgan mushak ichidan yonadi. Disklar old tomondan yarim shaffof — orqasidagi tana ko'rinib turadi. Vazn va takrorlar musobaqa tablosidagidek katta raqamlarda. Ranglar musobaqa disklari kodidan olingan va ma'no tashiydi: **ko'k** (20 kg) — asosiy harakat, **qizil** (25 kg) — ishlayotgan mushak va ogohlantirish, **sariq** (15 kg) — rekord va yutuq, **yashil** (10 kg) — bajarildi va sog'liq. Imzo elementi — mashg'ulot progressi shtangaga disk taqish ko'rinishida. Shriftlar: Big Shoulders Display (sarlavhalar), Manrope (matn), JetBrains Mono (belgilar). Qorong'i mavzu zal yoritilishi uchun.

## Ishga tushirish

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # dvigatellar testlari (2 700+ profil kombinatsiyasi)
npm run build      # dist/ — istalgan statik hostingga (Vercel, Netlify, Nginx)
```

**GitHub Pages:** `main` ga har push'da ilova avtomatik `https://nshakhobiddin.github.io/kachok.uz/` manziliga joylanadi (`.github/workflows/pages.yml`). Bir martalik sozlash: repo **Settings → Pages → Source: GitHub Actions**.

**Reklama sayti (`site/`):** ilovadan alohida joylanadi. Ishlab chiqish — `npm run dev:site` (localhost:5180), yig'ish — `SITE_URL=https://domen.uz npm run build:site` → `dist-site/` (istalgan statik hostingga yuklanadi).

`vercel.json` va `public/_redirects` SPA marshrutlash uchun tayyor. Ma'lumotlar avvalo foydalanuvchi qurilmasida saqlanadi (localStorage); Profil bo'limida JSON zaxira nusxa olish/tiklash bor.

Akkaunt, murabbiy va to'lov uchun server kerak. `.env.example` dan `.env.local` yarating:

| O'zgaruvchi | Ma'nosi |
|---|---|
| `VITE_API_URL` | API manzili, masalan `https://api.kachok.uz`. Bo'sh bo'lsa akkaunt bo'limlari yashiriladi, ilova faqat telefonda ishlaydi. |
| `VITE_BILLING` | `1` — Pro imkoniyatlari pullik. Bo'sh — hammasi bepul. Qaysi imkoniyat pullik ekani: [`src/lib/features.ts`](src/lib/features.ts). |

## Server (API)

`server/` — Node 22 + Hono + PostgreSQL. Telefon orqali kirish (SMS kod), bulutli sinxronlash, murabbiy rejimi, Payme va Click to'lovlari.

```bash
cd server
npm install
cp .env.example .env   # JWT_SECRET ni almashtiring
npm run dev            # http://localhost:8787 (kompilyatsiya qilib ishga tushiradi)
npm run watch          # ikkinchi oynada: kod o'zgarsa qayta kompilyatsiya
npm test               # API testlari: kirish, sinxronlash, murabbiy, Payme, Click
```

`DATABASE_URL` bo'sh bo'lsa ichki PGlite (fayl yoki xotira) ishlatiladi — PostgreSQL o'rnatmasdan sinash uchun. `SMS_PROVIDER=console` da kod SMS o'rniga ilovada ko'rsatiladi (faqat sinov; production'da ishga tushmaydi).

Production: `docker compose up -d` (PostgreSQL 16 + API) yoki `npm run build && npm start`. Jadvallar ishga tushganda avtomatik yaratiladi (`server/src/db/migrations`).

### Telegram Serverless: bot va do'stlar lentasi (server shart emas)

Bot va do'stlar lentasi [Telegram Serverless](https://core.telegram.org/bots/serverless)da ishlaydi: kod, SQLite baza va Mini App fayllari Telegram'ning o'zida, alohida server yo'q.

- `tgcloud/schema.js` — baza (foydalanuvchilar, do'stliklar, yozuvlar, «💪»).
- `tgcloud/endpoints/*.js` — Mini App chaqiradigan funksiyalar (`Telegram.WebApp.Serverless.call`): taklif kodi, do'st qo'shish, lenta, «💪», ma'lumotlarni o'chirish. Foydalanuvchini Telegram tasdiqlaydi — kirish/SMS kerak emas.
- `tgcloud/handlers/message.js` — `/start` (va `/start f_KOD` — do'st taklifi) ga ilovani ochish tugmasi; ro'yxatdan o'tishda ulashilgan kontakt (faqat foydalanuvchining o'z raqami) saqlanadi.
- **Ro'yxatdan o'tish** — Telegram ichida ilovaga kirishda (ro'yxatdan o'tmagan bo'lsa, ilovadan oldin; akkaunt — *Profil → Akkaunt va sinxronlash*): Telegram akkaunti bilan bir bosishda, raqam — Telegram'ning "raqamni ulashish" oynasi orqali (SMS kerak emas). Shundan keyin profil, dastur, mashg'ulotlar, vazn va ovqat yozuvlari bulutga sinxronlanadi (`endpoints/sync.js`, o'z serverimizdagi `/sync` bilan bir xil protokol) va boshqa qurilmada shu Telegram akkaunti bilan ochilganda o'zi tiklanadi. Akkauntni o'chirish — bulutdagi hamma narsani o'chiradi.
- Mini App shu yerda yig'iladi va `https://app<id>.tgcloud.ai/` da joylanadi (`tgcloud.jsonc`, `VITE_TGCLOUD=1`).

- **Eslatmalar** (*Akkaunt → Telegram’da eslatmalar*, ro'yxatdan o'tishda ham taklif qilinadi): mashg'ulot kuni tanlangan soatda bot bugungi rejani, dushanba — o'tgan hafta natijasini yuboradi (`tgcloud/lib/remind.js`). Serverless'da rejalashtiruvchi yo'q — [`.github/workflows/reminders.yml`](.github/workflows/reminders.yml) har soat `npx tgcloud run` bilan ishga tushiradi (o'sha `TGCLOUD_TOKEN`). Har tur kuniga bir marta; botni bloklagan foydalanuvchiga eslatma o'chadi.
- **Kun kartasi** (`tgcloud/lib/dayCard.js`, ko'rinishi — `cardView.js`, holat — `card.js`): bot chatida bitta biriktirilgan xabar — bugungi mushaklar yongan tana rasmi, mashqlar (set × takror, oxirgi vazn), ovqat · suv · hafta. Ertalabki eslatma, `/bugun` va (ro'yxatdan o'tganlarga) `/start` yangi kartani yuboradi, eskisi chatdan olinadi; kun davomida karta **o'zi tahrirlanadi** — ilovada biror narsa yozilsa (`endpoints/sync` → `tasks/dayCard`, 6 soniyada) va yangi kun boshlansa (har soatlik `reminders.yml`). Tahrir tovush chiqarmaydi.
  - Tugmalar: «Boshlash» (`/?start=1` — mashg'ulot darhol boshlanadi), «30 daqiqam bor» (`/ask?min=30`), «Ertaga» (kunni shu haftaning keyingi bo'sh kuniga ko'chiradi — ilovadagi «Boshqa kunga» bilan bir xil `meta.weekMoves`; qaytarish tugmasi bor), «+1 stakan suv», «Nima yedim» (`/nutrition?eat=1`). Dam kuni: cho'zilish qadamma-qadam (daqiqalar `meta.stretchLog`ga) va «Kunlik savol» (`quiz_answers`). Mashg'ulotdan keyin — natija.
  - Ko'rinish Telegram versiyasiga qarab tanlanadi (`users.tg_ver`, ilova `Telegram.WebApp.version` ni yuboradi): Bot API 10.1+ — rasm va jadval (`sendRichMessage`), eskiroq yoki noma'lum — rasm va izoh (`sendPhoto`), rasm o'tmasa — matn. CI «Karta tekshiruvi» qadami har birini haqiqiy Bot API'da sinaydi.
  - Tana rasmlari — `public/bot/*.jpg`, ilovaning o'z tana xaritasidan: `npx vite-node scripts/tgcloud/genBodyArt.tsx /tmp/tana && node scripts/tgcloud/bodyArtShot.cjs /tmp/tana`; kunga mosini `bodyArt.js` mashqlarning mushaklaridan tanlaydi.
  - Kunlik kaloriya/suv maqsadini ilova bulutga yozadi (`meta.targets`). Mashq nomlari va mushaklari, cho'zilish to'plamlari, kunlik savollar — `exnames.js`, `exmuscles.js`, `stretches.js`, `quiz.js` (`npx vite-node scripts/tgcloud/genExNames.ts`).
  - Chat ichidagi jonli HTML vidjet (Bot API 10.4, `card.js` + `widget.js`, manba `scripts/tgcloud/widget/card.html`) ham tayyor, lekin yuborilmaydi: Telegram uni botlarga hali ochmagan (`INPUT_MEDIA_WIDGET_NOT_ALLOWED`).

Ulash (bir marta):
1. @BotFather → bot → **Serverless** → **CLI Access** → *Access token* ni nusxalang va repo *Settings → Secrets and variables → Actions → New repository secret* ga `TGCLOUD_TOKEN` nomi bilan qo'shing.
2. *Actions → Telegram Serverless → Run workflow* (keyin har `main` push'da o'zi joylanadi, [`.github/workflows/tgcloud.yml`](.github/workflows/tgcloud.yml)): testlar → ilovani yig'ish → `tgcloud push` → `migrate --safe` → haqiqiy platformada tekshiruv → bot sozlamalari (menyu tugmasi «Ochish», tavsif, `/start`). Natija sahifasida Mini App manzili chiqadi.
3. @BotFather → `/mybots` → bot → *Bot Settings* → *Configure Mini App* → *Enable Mini App* → o'sha `https://app<id>.tgcloud.ai/` manzil (do'st taklif havolalari `t.me/<bot>?startapp=f_KOD` shu bilan to'g'ridan-to'g'ri ilovani ochadi).

Repo — yagona manba: BotFather'da qo'lda o'zgartirilgan kod keyingi push'da ustidan yoziladi. Mahalliy tekshiruv: `npm test` (`test/tgcloud/` — endpointlar haqiqiy SQLite bilan), platformada: `npx tgcloud run endpoints/feed '{}' --ctx '{ initData: { user: { id: 1, first_name: "Test" } } }'`.

Telegram ichidagi ilova boshqa manzilda (`app<id>.tgcloud.ai`) bo'lgani uchun, avval GitHub Pages manzilida ishlatilgan bo'lsa, qurilmadagi ma'lumotlar o'zi ko'chmaydi: *Profil → zaxira nusxa* bilan ko'chiring (keyin ro'yxatdan o'tilsa — bulutga ham yoziladi).

### Ovqat AI yordamchisi (kalit qo'shilmaguncha o'chiq)

«Nima yedingiz?» oynasida ilova bazasida yo'q ovqatni (yozilgan nomi yoki rasmidan) AI taxminan hisoblaydi. Model — Claude Haiku 5.5, so'rov
botning serveridan ketadi (`tgcloud/lib/foodAi.js`, `foodAiCore.js`, `tasks/foodAi.js`), ilova natijani so'rab turadi (`src/api/foodAi.ts`).
Faqat Telegram ichida ishlaydi; kalit yo'q, o'chirilgan, internet yo'q yoki limit tugagan bo'lsa — qo'l bilan o'lchash, avvalgidek.

- **Limitlar** (`LIMITS`): odamiga kuniga 5 ta yangi nom va 3 ta rasm (rasm — Pro; to'lov yoqilmaguncha hammaga ochiq), hammaga birga kuniga 500 so'rov.
  Xato, xira va ovqatsiz rasm hisobga kirmaydi. Bir marta hisoblangan nom umumiy bazaga (`ai_foods`) tushadi — keyin hammaga bepul.
- **Rasm saqlanmaydi**: telefonda 768 px JPEG'ga kichraytiriladi (joy va vaqt ma'lumotlari ketmaydi), serverda bir necha soniya keshda turadi.

Yoqish:
1. Anthropic Console'da (console.anthropic.com) kalit oching, oylik xarajat chegarasini qo'ying va kalitni repo *Settings → Secrets and variables → Actions → New repository secret* ga `ANTHROPIC_API_KEY` nomi bilan qo'shing.
2. *Actions → AI tekshiruvi → Run workflow* ([`ai-check.yml`](.github/workflows/ai-check.yml)): 50 ta tanish ovqatda aniqlik va botning serveridan ulanish (≈ 0,02 $).
3. Shu joyning *Variables* bo'limida `AI_FOOD` = `test` (faqat adminlarga) yoki `on` (hammaga); `AI_FOOD_MAX` — umumiy kunlik chegara (bo'sh — 500). Keyin *Telegram Serverless → Run workflow*. O'chirish — `AI_FOOD` ni bo'shatib, yana ishga tushirish.

### «AI bilan tuzish»: gapni tushunish va ovoz (kalit qo'shilmaguncha o'chiq)

«Nima qilib beray?» va mashg'ulotdagi «Nima bo'ldi?» oynalari gapni **qoidalar bilan** tushunadi (`src/engine/wish.ts`, `src/lib/trouble.ts`) — bepul va
internetsiz. Mashqlar, vaqt va kaloriya doim ilovaning o'z qoidalaridan (`src/lib/wishPlan.ts`). Yoqilsa, botning serverida (`tgcloud/lib/wishAi.js`,
`wishAiCore.js`, `tasks/wishAi.js`) ikki narsa qo'shiladi; ular bir-biridan mustaqil:

- **Tushunish** (Claude Haiku 5.5): faqat qoidalar yetmagan gaplarda. Og'riq va xavfli belgilarni qoidalar topgan bo'lsa, AI ularni o'chira olmaydi.
- **Ovoz** (ElevenLabs Scribe, 20 soniyagacha): aytilgani maydonga matn bo'lib tushadi, odam ko'rib yuboradi. Yoqilmasa — mikrofon tugmasi chiqmaydi.
- **Limitlar** (`LIMITS`): odamiga kuniga 15 ta gap va 15 ta ovoz; hammaga birga — ovqat AI'si bilan umumiy `AI_FOOD_MAX`.
- **Maxfiylik**: birinchi marta rozilik so'raladi. Ism, raqam, profil yuborilmaydi; ovoz bazaga yozilmaydi, matn natijasi o'qilishi bilan o'chiriladi.

Yoqish: `ANTHROPIC_API_KEY` (yuqoridagi) va ovoz uchun `ELEVENLABS_API_KEY` — *Secrets*; *Variables* → `AI_WISH` = `test` yoki `on`; keyin *Telegram Serverless → Run workflow*.

### Analitika va mijozlar bilan ishlash (serversiz, /admin)

Bot va Mini App harakatlari Telegram Serverless bazasining o'ziga yoziladi — alohida server kerak emas.
Ko'rish: botga **/admin** yozing (yoki Mini App'da `/admin`) — sahifa faqat adminlarga ochiladi.

Ochilganda — oddiy: 4 ta asosiy raqam (oldingi davrga nisbatan ↑/↓) va 3–5 ta xulosa («13 kishi 10 kundan beri mashg'ulot
qilmadi — ro'yxatni ochish»). Batafsil ko'rsatkichlar yig'ilgan bo'limlarda.

| Bo'lim | Nima ko'rsatadi |
|---|---|
| **Asosiy** | Faol / yangi / mashg'ulotlar / bugun faol (↑/↓ bilan), xulosalar, kunlik faollik, mijozlar holati; batafsil: voronka, manbalar, soatlar, retention, barcha harakatlar |
| **Foydalanuvchilar** | To'xtaganlar, hali mashq qilmaganlar, faollar, ketganlar, ro'yxatdan o'tganlar, bloklaganlar; qidiruv (ism, @username, telefon, ID); tanlab **bot orqali xabar** (`{name}`). Bosilsa — **to'liq profil**: aloqa, manba, qurilma, til; mashg'ulotlar (jami, haftalik grafik, oxirgilari, daqiqa, set, hajm, rekord); dastur va tana (maqsad, daraja, jins, yosh, bo'y, vazn o'zgarishi); ovqat, darslar, do'stlar, eslatmalar; oxirgi harakatlari |
| **Auditoriya** | Nimalardan foydalanadi (%), holati, maqsadi, darajasi, jinsi, yoshi, haftasiga necha kun, qurilmasi, tili, qayerdan kelgani |
| **Tugmalar** | Qaysi tugma (qaysi ekranda) necha marta, nechta odam bosgan, eng faol soati |
| **Jurnal** | Kim, qachon, nima qildi (filtr: harakat turi yoki bitta foydalanuvchi) |
| **Hisobotlar** | Excel'da ochiladigan fayl **bot orqali Telegram'ga keladi**: foydalanuvchilar (39 ustunli to'liq profil), kunlik statistika, harakatlar jurnali, tugmalar; haftalik hisobot xabari. Har **dushanba 9:00** da haftalik hisobot adminlarga avtomatik keladi |

Profil ma'lumotlari: analitika (`ustats`, `uprofile`, `active_days`) + akkaunt (`users`) + bulutga sinxronlangan ma'lumotlar
(`docs`: anketa, mashg'ulotlar, vazn, ovqat, darslar) + do'stlar — analitikadan oldin ro'yxatdan o'tganlar ham tarixi bilan ko'rinadi
(`tgcloud/lib/people.js`). Hisobotlar — `tgcloud/lib/reports.js`.

Nima yoziladi:

| Qayerdan | Harakatlar |
|---|---|
| Mini App (`src/lib/metrics.ts` → `tgcloud/endpoints/track.js`) | `app_open` (`startapp` bilan), `screen_view`, `button_click` (tugma matni yoki `data-track`), `workout_started` / `workout_completed`, `program_created`, `food_logged`, `lesson_completed`, `goal_set`, `stretch_completed`, `account_registered`, `friend_added` |
| Bot (`tgcloud/lib/metrics.js`) | `bot_start` (`/start` parametri), `bot_command`, `bot_message` (faqat turi va uzunligi), `bot_contact_shared` (faqat o'z raqami), `bot_reminder_sent`, `bot_blocked`, `card_error` (karta to'liq ko'rinishda o'tmadi: qaysi tur va nega) |

Yozilmaydi: xabar matnlari, ovqat nomlari, do'stlar/murabbiy/akkaunt sahifalaridagi tugma matnlari (u yerda boshqa odamlarning ismlari bor —
faqat `data-track` belgilangan tugmalar). Tugmaga alohida nom — `data-track="Nom"`, yozmaslik — `data-track-ignore`.
Mini App pul/abonement va bot eventlarini yubora olmaydi (`endpoints/track.js` tozalaydi). Akkaunt o'chirilsa — shaxsga bog'liq
analitika ham o'chadi (anonim kunlik yig'indilar qoladi). Jurnal 90 kun saqlanadi (`lib/analytics.js`).

Jadvallar (`tgcloud/schema.js`): `ev_daily` (kun × harakat × yorliq), `active_days`, `act_hourly`, `ev_log`, `ustats`, `uprofile`.

Yoqish (bir marta):
1. Telegram ID'ingizni bilish: masalan, @userinfobot ga yozing. Yangi admin qo'shishda — uning ID si /admin →
   «Foydalanuvchilar» ro'yxatida ko'rinadi.
2. Repo *Settings → Secrets and variables → Actions → Variables* → `ADMIN_TG_IDS` = ID (bir nechta bo'lsa — vergul bilan).
3. *Actions → Telegram Serverless → Run workflow* (yoki `main` ga push). Keyin botga `/admin` — «📊 Hisobotlarni ochish».

Admin bo'lmaganlar uchun `/admin` hech narsa bildirmaydi: bot odatdagi javobni beradi, Mini App'dagi `/admin` esa bosh sahifaga qaytaradi.

O'chirish: Variables → `ANALYTICS=off`. **Ixtiyoriy** — tashqi [GBMetrics](https://github.com/NShakhobiddin/GBMetrics) serveri
(to'liq CRM, kampaniyalar, CSV, API): Variables → `GBM_URL`, Secrets → `GBM_BOT_KEY`; shunda harakatlar u yerga ham uzatiladi
(`GBM_URL=off` — uzish). Telegram'dan tashqaridagi versiya (GitHub Pages) uchun: `VITE_GBM_URL` va ochiq `VITE_GBM_KEY` — `.env.example`.

### Muqobil: o'z serveri (akkaunt, sinxronlash, murabbiy, to'lov)

`server/` ni [render.com/deploy?repo=https://github.com/NShakhobiddin/kachok.uz](https://render.com/deploy?repo=https://github.com/NShakhobiddin/kachok.uz) orqali joylash mumkin (`render.yaml`: API + PostgreSQL; SMS ulanmagan bo'lsa `SMS_PROVIDER=none` — kirish Telegram orqali). So'ng repo *Variables* ga `API_URL` qo'shing — GitHub Pages versiyasi serverga ulanadi. Bepul tarifda server 15 daqiqa so'rovsiz "uxlaydi", bepul Postgres muddatli.

**Muhim — ma'lumotlarni lokalizatsiya qilish.** "Shaxsga doir ma'lumotlar to'g'risida"gi qonunning 27¹-moddasiga ko'ra O'zbekiston fuqarolarining shaxsiy ma'lumotlari O'zbekiston hududidagi serverlarda saqlanishi kerak. Shuning uchun server va bazani mahalliy data-markazda (masalan, Uztelecom, UZCLOUD yoki boshqa mahalliy provayder) joylashtiring va ishga tushirishdan oldin yurist bilan tekshiring.

### Ulash uchun kerak bo'ladigan akkauntlar

| Xizmat | Nima qilish kerak | Sozlama |
|---|---|---|
| **Eskiz.uz** (SMS) | Akkaunt ochish, jo'natuvchi nomini tasdiqlatish | `SMS_PROVIDER=eskiz`, `ESKIZ_EMAIL`, `ESKIZ_PASSWORD`, `ESKIZ_FROM` |
| **Payme Business** | Merchant ochish, kabinetda "Endpoint URL" ga `https://<api>/billing/payme` yozish | `PAYME_MERCHANT_ID`, `PAYME_KEY`, sinovda `PAYME_TEST=1` |
| **Click** | Merchant ochish, Prepare URL `https://<api>/billing/click/prepare`, Complete URL `https://<api>/billing/click/complete` | `CLICK_SERVICE_ID`, `CLICK_MERCHANT_ID`, `CLICK_SECRET_KEY` |

Narxlar (`server/src/billing/plans.ts`) hozircha taxminiy: Pro — 29 000 so'm/oy yoki 249 000 so'm/yil, Murabbiy — 99 000 so'm/oy. Obuna avtomatik yangilanmaydi; muddat ichida to'lansa kunlar qo'shiladi. Sinov muddati — `TRIAL_DAYS` (standart 7).

## Texnologiyalar

React 19 · TypeScript · Vite 6 · Zustand (offline holat) · Framer Motion · jsPDF · vite-plugin-pwa (Workbox). Animatsiyalar — o'zimizning SVG dvigatelimiz: skelet (`src/lib/figure.ts`: to'g'ridan-to'g'ri va teskari kinematika, langar nuqtalar, tempo egri chiziqlari) va anatomiya (`src/components/figure/`: suyak bo'ylab profillardan quriladigan tana konturi, mushak shakllari, jihozlar). Video yoki GIF yuklanmaydi — hammasi internetsiz ishlaydi, barcha figuralar bitta umumiy kadr siklida ~60 fps.

```
src/
  api/         server bilan ishlash va oflayn-birinchi sinxronlash
  data/        mashqlar, animatsiyalar, darslar, manbalar, katalog
  engine/      dastur generatori, progressiya, ovqatlanish, statistika, PDF (+ testlar)
  lib/         figura geometriyasi, sana, hooklar, pullik imkoniyatlar
  components/  Figure, BodyMap, Barbell, charts, Scenes, DayEditor, ...
  pages/       Bugun, Dastur, Mashqlar, Ovqat, Natija, Mashg'ulot, Darslar, Profil,
               Akkaunt, Murabbiy, Mijoz, Pro
server/
  src/routes/  auth (SMS kod), sync, coach, billing
  src/billing/ Payme Merchant API, Click SHOP API, tariflar va obuna
  test/        API va ilova sinxronlashi testlari
```

## Mobil ilovaga yo'l

1. ~~Akkaunt va bulutli sinxronlash~~, ~~murabbiy rejimi~~, ~~Payme/Click to'lovi~~ — tayyor (yuqoriga qarang).
2. **Capacitor** bilan shu kodni iOS/Android'ga o'rash (kod o'zgarmaydi), push-bildirishnomalar (murabbiy xabari, mashg'ulot eslatmasi) va fon taymeri qo'shish.
3. Rus tili va o'zbek kirill yozuvi.

---

Tavsiyalar ma'lumot uchun, tibbiy maslahat o'rnini bosmaydi.

## Litsenziyalar

Ilova kodi — ushbu repozitoriy egasiga tegishli. 3D anatomik model (`public/models/muscles-v2.glb`) — Z-Anatomy asosidagi moslashtirilgan versiya, **CC BY-SA 4.0** (BodyParts3D, © DBCLS); tafsilotlar [`public/models/LICENSE.md`](public/models/LICENSE.md). EMG tadqiqot jadvallari: [`docs/emg/`](docs/emg/).
