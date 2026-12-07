# GYMbos dizayn qoidalari

Hamma qiymat `src/styles/tokens.css` dagi tokenlarga tayanadi. Yangi rang yoki o'lcham qo'shilmaydi.

## Ranglar

| Nima | Token | Qiymat |
|---|---|---|
| Fon | `--bg` | #0b0b0c |
| Karta | `--surface` | #151517 |
| Tugma, maydon | `--surface-2` | #1d1d20 |
| Bo'sh chiziq, faol qator | `--surface-3` | #27272b |
| Matn | `--text` | #f3f2ec |
| Ikkinchi darajali matn | `--text-2` | #aeada5 |
| Asosiy rang (lime) | `--accent` | #d4fa50 |
| Lime ustidagi matn | `--accent-ink` | #11150a |
| Xato, ✗ | `--red` | #ff5a4c |
| Ogohlantirish | `--yellow` | #ffb547 |

- Lime faqat bitta narsada: ekrandagi asosiy tugma, bajarilgan set, yonayotgan mushak.
- Tana xaritasi: to'liq yonish — lime 82% shaffoflik, yordamchi — 36%, charchagan — kulrang (rang yo'q).

## Matn

- O'lchamlar faqat: 12 · 14 · 16 · 20 · 28 · 40 · 64 px. 12 px dan kichik matn yo'q.
- Sarlavha va katta raqamlar: Archivo, keng (`font-stretch` ~115%), 800. Oddiy matn: Manrope, 16 px.
- Kichik kulrang matn ham fonda kamida 4,5 : 1 kontrast.

## Shakl va joy

- Burchak radiusi faqat: 12 · 16 · 24 · 32 px. Karta 24, tugma 16, katta asosiy tugma 24.
- Oraliqlar: 4 · 8 · 12 · 16 · 24 px. Ekran chetidan 16 px.
- Asosiy tugma: balandligi 60 px, lime, enga to'liq, ekranda bitta.
- Ikkinchi darajali tugma: 48–52 px, `--surface-2`, ingichka chegara.
- Bosiladigan har narsa kamida 44×44 px; mashg'ulot paytida 56 px.

## So'zlar

| Ishlatilmaydi | Ishlatiladi |
|---|---|
| yondashuv | set |
| 1RM | eng og'ir vazningiz (1 marta) |
| RIR / RPE | yana nechta qila olardingiz? |
| Yuqori xavf | Texnika muhim |
| EMG, % MVIC | mushak qancha ishlaydi (ilmiy nomi «Batafsil» ichida) |

Kg o'nli kasri vergul bilan: 42,5 kg. Takror — «marta».

## Harakat (animatsiya)

| Holat | Davomi |
|---|---|
| Set qatori surilganda lime to'lishi | 120 ms, keyin 160 ms so'nish |
| Faol set foni keyingisiga | 250 ms |
| Dam paneli chiqishi | 280 ms, pastdan, `cubic-bezier(.22,1,.36,1)` |
| Mashq kartasi ochilishi | 420 ms, xuddi shu egri chiziq |
| Mushak yonishi | 220 ms |
| Yakundagi raqamlarning sanab chiqishi | 1 soniya |

Faqat `transform` va `opacity` animatsiya qilinadi. `prefers-reduced-motion` da hammasi bir zumda.

## Har ekranda bitta savol va bitta lime tugma

| Ekran | Foydalanuvchi savoli | Lime tugma |
|---|---|---|
| Bugun | Bugun nima qilaman? | Boshlash |
| Mashg'ulot | Hozir nechta, necha kg? | Setni surish yoki «Bajardim» |
| Dam | Qachon davom etaman? | Tayyor |
| Mashq | Qanday bajariladi? | Dasturga qo'shish |
| Ovqat | Yana qancha yeyishim kerak? | Ovqat qo'shish |
| Natija | O'syapmanmi? | Haftalik hisobot |
