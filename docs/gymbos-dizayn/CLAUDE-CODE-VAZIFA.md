# GYMbos: dizaynni ilovaga ulash — Claude Code uchun vazifa

Bu paket YouCan tahlili va GYMbos prototiplaridan chiqdi. Yangi fayllar tayyor va 46620e4 versiyasida sinalgan.
Sening ishing: ularni ilovaga ulash va qolgan ekranlarni prototipga moslash.

## Umumiy qoidalar

- Har bosqich alohida commit. Bosqich oxirida `npm run typecheck && npm test && npm run build` toza o'tsin, keyin to'xta va foydalanuvchiga nima o'zgarganini ko'rsat.
- Push qilma, foydalanuvchi o'zi aytadi.
- Hisob-kitob mantig'iga (`src/engine/*`) tegma. Faqat ko'rinish va ulash.
- Yangi rang, shrift yoki o'lcham kiritma: `docs/gymbos-dizayn/DIZAYN-QOIDALARI.md` va `src/styles/tokens.css` dagilar bilan ishlang.
- Matnda «yondashuv» emas, «set». Emoji yo'q.
- Bosiladigan har narsa kamida 44×44 px. Mashg'ulot ekranida asosiy tugmalar 56 px.
- `prefers-reduced-motion` yoqilgan bo'lsa, animatsiya bir zumda bo'lsin.
- Ekran rasmlari: `docs/gymbos-dizayn/ekranlar/`. Prototip manbasi (aniq o'lcham va mantiq uchun): `docs/gymbos-dizayn/prototip-manba/`. Prototip kodini ilovaga ko'chirma, undagi `support.js`, `/_blob/...` va `{{...}}` faqat prototip uchun.
- Kod `46620e4` dan o'zgargan bo'lsa, `namuna-ulash.patch` ni to'g'ridan-to'g'ri qo'llama: unga qarab, hozirgi kodga moslab yoz.

## Tanlangan variantlar

Foydalanuvchi boshqasini aytmagan bo'lsa, shular:

- Bosh sahifa: **A** (katta rasm, bitta «Boshlash»).
- Mashqlar: **A** (rasmli ro'yxat) va ichida **C** («Mushakka bosing»). B kerak emas, C uning o'rnini bosadi.
- Mashg'ulot: jadval ko'rinishida **surib bajarish**. «Bitta set» ko'rinishi ilovada allaqachon bor, qoladi.

---

## 0. Tayyorlash

1. Zip loyiha ildiziga ochilganini tekshir: `public/bodymap2d/tana.webp`, `src/data/bodymap2d.ts`, `src/components/BodyMap2D.tsx`, `src/components/SwipeSet.tsx`, `src/lib/swipe.ts`, `src/styles/swipe.css` va ikkita test.
2. `npm run typecheck && npm test` — yangi testlar ham o'tishi kerak (`bodymap2d.test.ts`: 4 ta, `swipe.test.ts`: 3 ta).
3. Commit: `GYMbos: 2D tana xaritasi va surib bajarish fayllari`.

## 1. Tana xaritasi: `BodyMap` → `BodyMap2D`

`BodyMap2D` eski `BodyMap` bilan bir xil proplarni oladi (`primary`, `secondary`, `selected`, `recovery`, `onSelect`, `views`, `height`, `showLabels`). Qo'shimcha: `lit` / `dim` (aniq mushaklar, `M3`), `onSelectMuscle`, `fluid`.

7 joyda almashtir:

| Fayl | Nima qilinadi |
|---|---|
| `src/pages/ExerciseDetail.tsx` | Agar `ACTIVATION[ex.id]` bo'lsa: `<BodyMap2D {...litFromActivation(ACTIVATION[ex.id].muscles)} />` (60% dan yuqori to'liq, 30–60% xira). Bo'lmasa `primary`/`secondary` |
| `src/pages/Library.tsx` | Xarita — 2-bosqichda to'liq qayta qilinadi; hozircha shunchaki almashtir |
| `src/pages/Progress.tsx` | «Bu hafta mushaklar» kartasi. `load` allaqachon M3 darajasida: guruhga aylantirmasdan `lit` (mvic ≥ 50) va `dim` ber |
| `src/components/BodyHero.tsx` | Xuddi shunday: `load` dan `lit` / `dim` |
| `src/pages/Summary.tsx` | `primary` / `secondary` qoladi |
| `src/pages/MuscleDetail.tsx`, `src/components/MuscleAtlas.tsx` | 3D yuklanmaganda chiqadigan zaxira xarita: `lit={[tanlangan M3]}` |

- `BodyMap.tsx` faylini o'chirma: undagi `BodySilhouette` ni `BenefitMap.tsx` va `Scenes.tsx` ishlatadi. Faqat `BodyMap` komponentiga havola qolmasin.
- `public/bodymap/*.webp` ni hozircha qoldir.
- «Manbalar» sahifasida tana rasmi uchun muallif yozuvi bo'lsin: `public/bodymap2d/LICENSE.md` ga qarang (Z-Anatomy, CC BY-SA 4.0).
- Tekshiruv: 390×844 da mashq sahifasi, Natija va yakun ekranining skrinshoti. Mushaklar to'g'ri joyda yonadi, rasm cho'zilmagan.
- Namuna: `namuna-ulash.patch` (bu bosqichdagi almashtirishlar sinalgan).

## 2. «Mushakka bosing» (Mashqlar C)

Kutubxonadagi tana xaritasini mushak darajasiga o'tkaz. Rasm: `ekranlar/07-mashqlar-C-mushakka-bosing.png`, `07-mashqlar-C-2-triseps.png`. Manba: `prototip-manba/MashqlarC.dc.html`.

- Xarita: `<BodyMap2D fluid onSelectMuscle={setM} lit={[m]} dim={pickerGroup(m)?.rest ?? []} />`, ekran eni bo'yicha (chetdan 12 px joy qolsin, mushtlar chetga tegmasin).
- Tepada guruh nomi (`pickerGroup(m).title`, 28 px), ostida kichik «Mushakka bosing».
- Xarita ostida guruh qismlari tugma bo'lib: `pickerGroup(m).parts` → «Yuqori · O'rta · Pastki». Tanlangani oq fonda.
- Ostida shu mushakni eng kuchli ishlatadigan **2 ta mashq**: `ACTIVATION` dan `muscles[m].mvic` bo'yicha kamayish tartibida, faqat `EXERCISE_MAP` da bor va rasmi bor mashqlar. Qator: rasm 44 px, nom 16 px (bir qatorda, sig'masa «…»), o'ngda «›». Bosilsa `/exercise/:id`.
- Bo'sh joyga bosilsa ham 20 px atrofidagi eng yaqin mushak tanlanadi (komponentda bor).
- Boshlang'ich tanlov: `pecMid`.
- Rombsimon mushak xaritada yo'q (trapetsiya ostida) — tugmalarda ham chiqmaydi.
- Tekshiruv: har guruhdan bitta mushakni bosib skrinshot; hammasi to'g'ri yonadi.

## 3. Set qatorini surib bajarish

`src/pages/Workout.tsx` dagi jadval ko'rinishi (`woTable`). Rasm: `ekranlar/10-mashgulot-A-royxat-surish.png`, `10-mashgulot-A-2-surildi-dam.png`. Namuna: `namuna-ulash.patch` dagi Workout qismi (sinalgan).

1. Shartli `return` dan **oldin**: `const swipeAct = useRef<(j: number) => void>(() => {}); const swipe = useSwipeSets((j) => swipeAct.current(j)); const swipeHint = useSwipeHint();`
2. `completeSet` dan keyin: `swipeAct.current = (j) => { swipeHint.seen(); if (!exLog.sets[j]?.done) void completeSet(j); };`
3. Set qatoriga `swipe-row` klassi va `{...swipe.bind(j, s.done)}`; qator ichiga, ✓ tugmasidan keyin `<SwipeFill />`.
4. Jadval ostida: `{swipeHint.show && firstOpen >= 0 && <SwipeHint />}` — birinchi surishdan keyin hech qachon chiqmaydi.

Qoidalar (komponentda bor, buzma):
- Yarmidan o'tsa yoki tez siltansa — bajarildi. Qisqa va sekin surish — qaytadi.
- Tepaga-pastga surish — oddiy skroll.
- ✓ tugmasi va kg / takror maydonlari ishlayveradi.
- `completeSet` o'zi tebranish beradi; surish faqat yarmida bir marta yengil tebranadi.

Keyingi kichik qadamlar (alohida commit, ixtiyoriy):
- Faol set foni keyingi setga 250 ms da sirg'alsin (framer-motion `layoutId`).
- Bajarilgandan keyin 5 soniya «Bekor qilish» tugmasi.
- Mashq tugasa: kartadagi rasm ustida lime ✓, keyingi mashq ochilib tepaga kelsin (~420 ms, `cubic-bezier(.22,1,.36,1)`).

Tekshiruv: telefon o'lchamida (390×844, sensor) to'liq mashg'ulotni surib o'tish. Qisqa surish, tez siltash va tepaga skroll alohida sinalsin.

## 4. Tiklanish xaritasi

`muscleRecovery()` (`src/engine/stats.ts`) bor, lekin hech qayerda ko'rsatilmaydi. Rasm: `ekranlar/14-natija.png`, `03-bugun-C-tana-holati.png`.

- Natija sahifasiga karta: `<BodyMap2D recovery={muscleRecovery(logs)} />` va yonida bitta jumla («Yuqori tana tayyor. Oyoqlarga yana 1 kun dam bering.»). Matnni `recovery` dan hisobla: eng past guruhlar «dam bering», qolgani «tayyor».
- Ostida izoh: lime «Tayyor» (≥ 0,8), xira lime «Tiklanmoqda» (0,45–0,8), kulrang «Charchagan».
- Hali mashg'ulot bo'lmasa, karta o'rniga bo'sh holat (5-bosqich).

## 5. Maxsus holatlar

Rasm: `ekranlar/15-holatlar.png`. Hammasi mavjud tokenlar bilan:
- **Internet yo'q:** sariq chegarali banner, «Mashq qilavering, hammasi telefonda saqlanadi.»
- **Bo'sh:** kulrang tana va «Birinchi mashg'ulotdan keyin ishlagan mushaklar shu yerda yonadi.»
- **Yuklanish:** skelet bloklar (pulsatsiya, reduced-motion da to'xtaydi).
- **Saqlanmadi:** «Setlar telefonda turibdi, yo'qolmaydi.» va «Hozir urinib ko'rish».
- **Uzoq tanaffus (5+ kun):** «15 daqiqadan boshlaymizmi?» va lime «Yengil boshlash» → tez mashg'ulot.

## 6. Ekranlar (har biri alohida commit, foydalanuvchi bilan kelishib)

| Ekran | Rasm | Asosiy talab |
|---|---|---|
| Bugun | `01-bugun-A-katta-rasm.png` | Bitta katta rasm, mashg'ulot nomi, «5 ta mashq, taxminan 1 soat», bitta lime «Boshlash», ostida «Yana» |
| Yana | `04-yana-tugmalar.png` | 6 ta: suv (+1 stakan), tez mashg'ulot, reja, cho'zilish, kayfiyat, bugungi dars. Qolganlari o'z bo'limiga |
| Tez mashg'ulot | `09-tez-mashgulot.png` | Fokus (Butun tana / Yuqori / Pastki), vaqt 15–60, jihoz. Har mashqqa ~7,5 daqiqa. Mashq yetmasa: «Bu jihozda boshqa mashq yo'q», haqiqiy daqiqa ko'rsatiladi. «Boshqasi» aralashtiradi |
| Mashq sahifasi | `08-mashq-*.png` | Uch bo'lim: Qanday / Xatolar (✓ va ✗ juftlari) / Mushak (2D xarita + foiz chiziqlari). «Yuqori xavf» o'rniga «Texnika muhim» |
| Yakun | `12-yakun-1.png`, `12-yakun-2-daraja.png` | 1: kg soni 1 soniyada sanab chiqadi, set va daqiqa, hafta nuqtalari (haftalik seriya). 2: yangi daraja va keyingisigacha aniq maqsad («47,5 kg × 8») |
| Pastki panel | — | Taklif: Bugun · Mashqlar · Ovqat · Natija, Do'stlar Natija ichida. Foydalanuvchi bilan kelishmasdan o'zgartirma |

## Oxirida

`npm run typecheck && npm test && npm run build`, keyin o'zgargan har ekranni 390×844 da skrinshot qilib, `ekranlar/` dagi rasmlar bilan yonma-yon ko'rsat.
