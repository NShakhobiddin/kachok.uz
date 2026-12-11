# Texnik topshiriq: RepDB mashqlar katalogini ilovaga to‘liq joylash

// Data: RepDB (repdb.co), Standard litsenziya v1.2 + media va ayol personaj qo‘shimchalari.

## 1. Maqsad

RepDB’dagi animatsiyasi bor barcha mashqlarni GYMbos ilovasiga qo‘shish. Har bir mashqda quyidagilar bo‘ladi:

- o‘zbekcha nom;
- 3D video (profil jinsiga qarab erkak yoki ayol personaj);
- tayyorgarlik va bajarish bosqichlari, maslahatlar, nafas olish;
- ko‘p uchraydigan xatolar;
- sog‘liq uchun foydasi;
- xavfsizlik profili.

Ish shoshilmasdan, guruhma-guruh, ketma-ket bajariladi. Har bir guruh tekshirilib, saqlanib, keyin navbatdagisiga o‘tiladi.

## 2. Hajm

| | Soni |
|---|---|
| RepDB’dagi barcha mashqlar | 728 |
| Animatsiyasi bor mashqlar | 571 |
| Ilovada allaqachon bor (video ulangan) | 104 |
| **Yangi qo‘shiladigan** | **467** |

Yangi mashqlar tarkibi:
- kuch mashqlari: 411;
- kardio: 18;
- olimpik va sakrash (portlovchi): 23;
- cho‘zilish: 15.

Animatsiyasi yo‘q 157 ta mashq qo‘shilmaydi. Ularning faqat rasmlari bor, rasmlar esa yuklanmagan. Kerak bo‘lsa, keyin alohida bosqich qilib qo‘shiladi.

Id: RepDB id’si o‘zgarishsiz olinadi. Ilovadagi id bilan to‘qnashgan 3 tasi qayta nomlanadi:
- `goblet-squat` → `kb-goblet-squat`;
- `reverse-lunge` → `db-reverse-lunge`;
- `sumo-squat` → `barbell-sumo-squat`.

## 3. Har bir mashq uchun ma’lumot

### 3.1. Indeks (har doim yuklanadi, yengil): `src/data/katalog/gNN.meta.ts`

| Maydon | Qoida |
|---|---|
| `id` | RepDB id (2-bo‘limdagi qayta nomlashlar bilan) |
| `name` | O‘zbekcha nom, tabiiy, zalda tushuniladigan (4-bo‘lim) |
| `en` | RepDB `name_en` |
| `aka` | Qidiruv uchun qo‘shimcha nomlar: RepDB sinonimlari va o‘zbekcha so‘zlashuv nomlari (ixtiyoriy). Indeksda emas, `katalog/aka.ts` faylida: asosiy to‘plamga kirmaydi, kutubxonada birinchi qidiruvda yuklanadi |
| `pattern` | Harakat turi (5-bo‘lim) |
| `mechanics` | `compound` yoki `isolation` |
| `primary`, `secondary` | Ilovadagi 18 mushakdan (6-bo‘lim). Kardioda `primary` bo‘sh, ishlaydigan mushaklar `secondary`da |
| `equipment`, `equipmentAny` | 7-bo‘limdagi jadval bo‘yicha |
| `level` | 1, 2 yoki 3 (`beginner`, `intermediate`, `advanced`); xavfga qarab bir pog‘ona ko‘tarilishi mumkin |
| `score` | 1–10; katalogda odatda 4–7, kuchli asosiy mashqlar 7–8 |
| `loadType`, `increment` | shtanga 2,5; gantel 2; trenajyor 5; blok 2,5; girya 4; lenta va o‘z vazni 0. `increment` shu standartdan farq qilsagina yoziladi |
| `unilateral`, `timed`, `repRange`, `assisted` | kerak bo‘lsa |
| `kind: 'stretch'`, `hold`, `perSide` | cho‘zilish uchun |
| `avoid`, `caution` | jarohatlar (8-bo‘lim bilan mos) |
| `risk` | 1, 2 yoki 3 (8-bo‘lim) |

### 3.2. Matnlar (kerak bo‘lganda yuklanadi): `src/data/katalog/gNN.text.ts`

| Maydon | Soni | Qoida |
|---|---|---|
| `setup` | 1–3 | Boshlang‘ich holat: qayerga turish yoki yotish, qanday ushlash, nimani sozlash |
| `steps` | 3–5 | Bajarish bosqichlari, buyruq mayli, bir bosqichda bitta harakat |
| `cues` | 2–3 | Qisqa maslahat: nimani his qilish, qaysi mushak ishlaydi, nimaga e’tibor berish |
| `breathing` | 1 | `exerciseText.ts` dagi umumiy matnlardan biri yoki mashqqa xos matn |
| `mistakes` | 2–3 | `title` (≤ 40 belgi), `why` (nima uchun yomon), `fix` (qanday tuzatish) |
| `benefits` | 1–2 | `BenefitId` va bitta jumla |
| `tempo` | ixtiyoriy | masalan `3-1-1` |
| `safety` | 1 | 8-bo‘lim |

Manba: RepDB’ning `description_en`, `instructions_en` va `tips_en` matnlari. Ular mazmuni bo‘yicha o‘zbekchaga moslab yoziladi (so‘zma-so‘z tarjima emas). Xatolar, foyda va xavfsizlik murabbiylik bilimi va ilovadagi mavjud mashqlar uslubida yoziladi. Litsenziya JSON ma’lumotni o‘zgartirishga ruxsat beradi. RepDB rasmlari generativ modelga berilmaydi.

## 4. Til va uslub

- Lotin yozuvi:
  - o‘ va g‘ harflarida — ‘ (U+2018);
  - tutuq belgisi — ’ (U+2019), masalan ma’lum, mas’uliyat;
  - oddiy `'`, `` ` ``, `ʻ`, `ʼ` ishlatilmaydi.
- Qo‘shtirnoq «…»; oraliq qisqa chiziq bilan: 8–12; o‘nli kasr vergul bilan: 2,5 kg.
- Emoji yo‘q. Murojaat «siz» shaklida.
- Nomda avval jihoz yoki joy, keyin harakat:
  - «Gantel bilan …», «Shtanga bilan …», «Blokda …», «Trenajyorda …», «Smit mashinasida …»;
  - «Girya bilan …», «Lenta bilan …», «TRX bilan …», «Fitbolda …».
- Atamalar ilovadagi mavjud nomlar bilan bir xil:

| Inglizcha | O‘zbekcha |
|---|---|
| barbell / dumbbell / kettlebell | shtanga / gantel / girya |
| cable | blok (krossover) |
| machine | trenajyor |
| bench / incline / decline | skameyka / qiya skameyka / teskari qiya skameyka |
| press / bench press | jim / yotib jim |
| row | tortish (engashib, o‘tirib) |
| pulldown / pull-up / chin-up | yuqori blokni tortish / tortilish / teskari ushlab tortilish |
| squat / split squat / lunge | o‘tirib-turish (o‘tirish) / split-o‘tirish / hamla |
| deadlift / Romanian deadlift | o‘lik tortish / rumincha o‘lik tortish |
| hip thrust / glute bridge | tos ko‘tarish / ko‘prikcha |
| curl (biceps) / leg curl | bitseps bukish / oyoq bukish |
| extension | yozish (triseps, oyoq) |
| raise (lateral, front) | ko‘tarish (yonga, oldinga) |
| fly / reverse fly | qo‘l yoyish (razvodka) / orqa delta yoyish |
| shrug | yelka qisish |
| crunch / plank | qisqarish / planka |
| push-up / dip | otjimaniya / brusyada qo‘l bukish |
| grip: overhand / underhand / neutral | ustdan / ostdan / parallel ushlash |

- Har bir nom katalog bo‘ylab yagona. Bir xil nomli variantlar jihoz yoki ushlash bilan farqlanadi.
- Uzunlik: `setup`, `steps` jumlasi ≤ 170 belgi, `cues` ≤ 150, `why` va `fix` ≤ 170.

## 5. Harakat turi (`pattern`)

Mavjud turlar:
- `squat`, `hinge`, `lunge`, `quadIso`, `hamIso`, `glute`, `calf`;
- `hPush`, `iPush`, `vPush`, `hPull`, `vPull`;
- `fly`, `lateral`, `rearDelt`, `biceps`, `triceps`, `core`, `traps`, `adduction`, `mobility`.

Yangi turlar: `cardio` va `forearm` (bilak bukish, diskni chimdish, bilak g‘altagi). Ularni dastur hech qachon o‘zi tanlamaydi. Bilak mashqlari `biceps` turiga qo‘shilmaydi, aks holda bitsepsga «muqobil» bo‘lib chiqadi.

Olimpik ko‘tarishlar `hinge` (tortish) yoki `vPush` (silkitib itarish) bo‘ladi. Sakrash mashqlari harakatiga qarab `squat` yoki `lunge` bo‘ladi.

## 6. Mushaklar (RepDB → ilova)

| RepDB mushagi | Ilovadagi mushak |
|---|---|
| pectoralis_major | chest |
| anterior_deltoid | frontDelts |
| lateral_deltoid, supraspinatus | sideDelts |
| posterior_deltoid, infraspinatus_teres_minor | rearDelts |
| biceps_brachii, brachialis | biceps |
| brachioradialis, forearm_* | forearms |
| triceps_brachii | triceps |
| trapezius | traps (o‘rta qismi bo‘lsa upperBack) |
| rhomboids | upperBack |
| latissimus_dorsi | lats |
| erector_spinae, quadratus_lumborum | lowerBack |
| rectus_abdominis, transverse_abdominis | abs |
| obliques | obliques |
| gluteus_maximus, gluteus_medius, abductors | glutes |
| quadriceps | quads |
| hamstrings | hamstrings |
| adductors | adductors |
| gastrocnemius, soleus, tibialis_anterior | calves |
| hip_flexors | cho‘zilishda quads; kuch mashqida qo‘shilmaydi |
| serratus_anterior | qo‘shilmaydi |

## 7. Jihozlar

Mavjud id’lar ishlatiladi:

| RepDB | Ilova |
|---|---|
| dumbbell | dumbbells |
| ez_bar | ezBar |
| smith_machine | smith |
| pull_up_bar | pullupBar |
| loop_band | miniBand (oyoqqa taqiladigan halqa); oyoq ostiga bosiladigan yoki tayanchga bog‘lanadigan uzun halqa rezina — bands |
| resistance_band | bands |
| stability_ball | fitball |
| flat_bench | bench |
| incline_bench | inclineBench |
| plyo_box | box |
| dip_station | dipBars |
| kapitan kursisi (captain's chair; RepDB’da jihozsiz «-») | dipBars (bilak tayanchli tizza ko‘tarish stansiyasi) |
| back_extension_machine | hyperext |
| chest_fly_machine | pecDeck |
| preacher_curl_machine | preacher |
| shoulder_press_machine | shoulderPress |
| leg_extension | legExtension |
| leg_curl, standing_leg_curl_machine | legCurl |
| seated_row_machine | seatedRow |
| lat_pulldown_machine | latPulldown |
| hack_squat | hackSquat |
| standing_calf_raise_machine, donkey_calf_raise_machine | machine |
| ab_crunch_machine | machine |
| bosu_ball | bosu |
| medicine_ball, slam_ball, wall_ball | medBall (loadType kettlebell, qadam 2 kg: to‘plar 4, 6, 8, 10 kg) |
| leg_press | legPress |
| wrist_roller | plates (arqonga disk ilinadi; arqon bog‘langan tayoq ham bo‘ladi) |
| yugurish yo‘lakchasi, velo, eshkak, ellips va shu kabilar | cardio |

Yangi id’lar (katalog va profil sozlamalariga qo‘shiladi):

| Id | Nomi |
|---|---|
| `declineBench` | Teskari qiya skameyka |
| `trapBar` | Olti burchakli shtanga (trap-bar) |
| `landmine` | Landmayn (bir uchi qotirilgan shtanga) |
| `plates` | Disk (blin) |
| `trx` | TRX (osma lentalar) |
| `rings` | Gimnastika halqalari |
| `bosu` | BOSU yarim shar |
| `medBall` | Tibbiy to‘p (slem, uol-bol) |
| `battleRope` | Jang arqoni |
| `sled` | Chana (sled) |
| `sandbag` | Qum qop |
| `jumpRope` | Arg‘amchi |
| `climbRope` | Tirmashish arqoni |
| `machine` | Boshqa trenajyor: belt-squat, GHD, bitseps, triseps, boldir, tos ko‘tarish, yelka qisish, brusya trenajyorlari, reverse-hyper va boshqalar |

`additional_required_equipment` (skameyka va boshqalar) `equipment`ga qo‘shiladi. `equipment_alternatives` hisobga olinmaydi, chunki video aniq bitta jihoz bilan.

## 8. Xavfsizlik profili (`safety`)

Ilovadagi `ExerciseSafety` tuzilmasi:

- `risk`:
  - 1 — trenajyor, izolyatsiya, oddiy o‘z vazni;
  - 2 — erkin og‘irlik bilan murakkab mashq, bir oyoqda muvozanat, sakrash;
  - 3 — og‘ir shtanga tana ustida yoki bosh ustida, olimpik ko‘tarishlar, chuqur sakrashlar, osilib bajariladigan murakkab mashqlar.
- `why`: bir jumla — nima uchun shu daraja va asosiy xato.
- `joints`: 0–2 ta. Har birida:
  - `at`: jarohat turi;
  - `how`: qachon va nima zararlanadi;
  - `mod`: muammo bo‘lsa qanday moslashtirish.
- `check`: setdan oldin tekshiriladigan 1–3 band. Umumiy matnlar `safetyText.ts` dagi `C` dan olinadi.
- `bail`: og‘irlikni ko‘tara olmasangiz xavfsiz chiqish yo‘li (shtanga, gantel, muvozanatli mashqlarda).
- `failure`:
  - `spot` — chegaragacha faqat sug‘urtachi yoki to‘sinlar bilan (yotib jim, o‘tirish);
  - `form` — chegaragacha tavsiya etilmaydi (o‘lik tortish, olimpik).
- `stop`: 1–3 ta darhol to‘xtash belgisi. Umumiy matnlar `S` dan olinadi.
- Muvofiqlik: `caution` ichida `joints.at` bo‘lishi shart (`avoid` dagilar bundan mustasno). `risk` indeksdagi qiymat bilan bir xil.

## 9. Ilovaga ulash (arxitektura)

1. **Ikki qatlam.**
   - Indeks (`gNN.meta.ts`) asosiy to‘plamga kiradi, taxminan 250 bayt × 467 ta.
   - Matnlar (`gNN.text.ts`) alohida bo‘lak bo‘lib, `import.meta.glob` orqali kerak bo‘lganda yuklanadi.
   - Xizmat ishchisi ularni oldindan saqlaydi, shuning uchun internetsiz ham ochiladi.
2. **`Exercise` turi.**
   - `anim` ixtiyoriy bo‘ladi: katalog mashqlarida figura yo‘q.
   - `lib?: string` qo‘shiladi: katalog guruhi, ayni paytda «katalog mashqi» belgisi.
   - `risk?: Risk` qo‘shiladi.
3. **Matnlarni olish.**
   - `useFullExercise(ex)`: katalog mashqi matnlarini yuklab, to‘liq mashqni qaytaradi.
   - `safetyFor(id)` avval asosiy profillarni, keyin yuklangan katalog matnlarini ko‘radi.
   - Mashg‘ulot boshlanganda undagi katalog mashqlarining matnlari oldindan yuklanadi.
4. **Dastur tuzish o‘zgarmaydi.**
   - Avtomatik dastur (`candidates`) va «Tez mashg‘ulot» katalog mashqlarini olmaydi.
   - Buni test tekshiradi: oldingi va keyingi dasturlar bir xil.
5. **Katalog mashqlari quyidagi joylarda bor:**
   - kutubxona va qidiruv;
   - mashq sahifasi;
   - mashqni qo‘lda qo‘shish (mashg‘ulot, kun rejasi, tez mashg‘ulot tanlovi);
   - almashtirish ro‘yxati (asosiy mashqlardan keyin).
6. **Kutubxona.**
   - Qidiruv o‘zbekcha nom, inglizcha nom va `aka` bo‘yicha ishlaydi.
   - «Kardio» bo‘limi qo‘shiladi.
   - Ro‘yxat 40 tadan ko‘rsatiladi va «Yana ko‘rsatish» tugmasi bilan davom etadi.
   - Kichik rasm — videoning birinchi kadri (`p/{m,f}/<id>.webp`, `loading="lazy"`).
7. **Xavfsizlik markazi** faqat asosiy mashqlarni ro‘yxatlaydi. Katalog mashqining xavfsizligi o‘z sahifasida ko‘rinadi.
8. **Video bo‘lmasa.**
   - `VITE_MEDIA_URL` bo‘sh bo‘lsa, katalog ro‘yxatlarda ko‘rinmaydi va ilova hozirgidek qoladi.
   - `EXERCISE_MAP`da baribir turadi, shuning uchun tarix va jurnal nomlari ochiladi.
   - Video ochilmasa, birinchi kadr ko‘rsatiladi. U ham ochilmasa, neytral belgi ko‘rsatiladi (boshqa mashqning figurasi emas).
9. **Kardio:** `timed: true`, `pattern: 'cardio'`, takror o‘rniga soniya.
10. **Cho‘zilish:** `kind: 'stretch'`, `hold`, `perSide`. Kutubxonaning «Cho‘zilish» bo‘limiga qo‘shiladi.

## 10. Videolar

- Har bir mashq uchun erkak va ayol videosi (720×720, H.264, lime rang, sahna foni) va birinchi kadr tayyorlanadi.
- Fayllar yopiq `NShakhobiddin/kachok-media` reposiga qo‘yiladi, `mapping.json` yangilanadi.
- Ochiq `kachok.uz` reposiga media qo‘shilmaydi.
- Hajm taxminan +75 MB, jami taxminan 92 MB. GitHub Pages chegarasi 1 GB.

## 11. Tekshiruv

1. `src/data/__tests__/katalog.test.ts`:
   - id’lar va nomlar yagona;
   - har indeksning matni bor;
   - sonlar va uzunliklar 3-bo‘lim chegarasida;
   - imlo: noto‘g‘ri apostrof, emoji, ikki bo‘sh joy, inglizcha qoldiq so‘zlar yo‘q;
   - xavfsizlik muvofiqligi (`caution` ⊇ `joints.at`, `risk` bir xil, risk 3 da `check` ≥ 2).
2. `npx tsc --noEmit -p .`, barcha testlar, `npm run build`.
3. Asosiy to‘plam hajmi oshishi ≤ 150 KB (siqilmagan).
4. Har guruhdan keyin 2–3 mashq sahifasi mahalliy yig‘ilishda skrinshot qilinadi. Oxirida to‘liq ko‘rib chiqiladi: kutubxona, qidiruv, almashtirish, mashg‘ulot, internetsiz holat.

## 12. Bosqichlar

**0-bosqich.** Ilova asosi:
- turlar, indeks va matn yuklovchi;
- kutubxona, qidiruv va sahifalash;
- almashtirish va qo‘lda qo‘shish;
- media bo‘lmasa yashirish;
- validator test va dastur o‘zgarmasligi testi;
- yangi jihozlar.

Videolar orqa fonda tayyorlanadi.

**1–25-bosqichlar.** Har bir guruh uchun ketma-ket:
1. RepDB ma’lumotini o‘qish.
2. Indeks va matnlarni yozish.
3. Validator, tiplar va testlar.
4. Skrinshot bilan tekshirish.
5. Jadvaldagi holatni yangilash.
6. Commit va push (`akkaunt-murabbiy-tolov` tarmog‘i).

| № | Guruh | Soni | Holat |
|---|---|---|---|
| 0 | Ilova asosi, validator, videolar | — | tayyor (videolar render qilinmoqda) |
| 1 | Ko‘krak 1/3 | 17 | tayyor |
| 2 | Ko‘krak 2/3 | 17 | tayyor |
| 3 | Ko‘krak 3/3 | 15 | tayyor |
| 4 | Orqa 1/4 | 19 | tayyor |
| 5 | Orqa 2/4 | 19 | tayyor |
| 6 | Orqa 3/4 | 19 | tayyor |
| 7 | Orqa 4/4 | 16 | tayyor |
| 8 | Yelka 1/3 | 21 | tayyor |
| 9 | Yelka 2/3 | 21 | tayyor |
| 10 | Yelka 3/3 | 21 | tayyor |
| 11 | Qo‘l (bitseps, triseps) 1/3 | 19 | tayyor |
| 12 | Qo‘l 2/3 | 19 | tayyor |
| 13 | Qo‘l 3/3 | 19 | tayyor |
| 14 | Bilak | 10 | tayyor |
| 15 | Son va dumba 1/4 | 24 | tayyor |
| 16 | Son va dumba 2/4 | 24 | tayyor |
| 17 | Son va dumba 3/4 | 24 | tayyor |
| 18 | Son va dumba 4/4 | 22 | tayyor |
| 19 | Boldir | 11 | tayyor |
| 20 | Qorin va kor 1/2 | 21 | tayyor |
| 21 | Qorin va kor 2/2 | 20 | tayyor |
| 22 | Butun tana | 13 | tayyor |
| 23 | Olimpik va sakrash | 23 | tayyor |
| 24 | Kardio | 18 | tayyor |
| 25 | Cho‘zilish | 15 | tayyor |
| | **Jami** | **467** | |

## 13. Qabul mezonlari

- 467 yangi mashq kutubxonada. Har birida erkak va ayol videosi, nom, tayyorgarlik, bosqichlar, maslahatlar, nafas, xatolar, foyda va xavfsizlik bor.
- Mavjud foydalanuvchilarning dasturi o‘zgarmaydi.
- Barcha testlar o‘tadi, ilova yig‘iladi, asosiy to‘plam hajmi chegarada.
- `VITE_MEDIA_URL` bo‘lmasa, ilova hozirgidek ishlaydi.
- Ishlab chiqarishga chiqarish (main) faqat egasining alohida roziligi bilan.
