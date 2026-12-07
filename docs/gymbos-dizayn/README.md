# GYMbos dizayn paketi

YouCan tahlili va prototiplardan chiqqan hamma narsa bitta joyda: tayyor kod, rasmlar, ekranlar va Claude Code uchun vazifa.

## Qanday yuklanadi

1. Zipni **kachok.uz loyihasining ildiziga** oching (papkalar o'z joyiga tushadi, mavjud fayllar ustiga yozilmaydi).
2. Claude Code'da shuni yozing:

   > `docs/gymbos-dizayn/CLAUDE-CODE-VAZIFA.md` ni o'qi va 0-bosqichdan boshlab bajar. Har bosqichdan keyin to'xtab, natijani ko'rsat.

3. Har bosqich alohida commit bo'ladi. Push qilishni o'zingiz aytmaguningizcha qilmaydi.

## Ichida nima bor

| Fayl | Nima |
|---|---|
| `public/bodymap2d/tana.webp` | Kachok tana rasmi (old va orqa), shaffof fon |
| `public/bodymap2d/LICENSE.md` | Manba va litsenziya (CC BY-SA 4.0) |
| `src/data/bodymap2d.ts` | 36 ta mushak chegarasi, rasmga aniq mos |
| `src/components/BodyMap2D.tsx` | Tana xaritasi komponenti: mushak yonadi va bosiladi. Eski `BodyMap` o'rniga qo'yiladi |
| `src/components/SwipeSet.tsx` | Set qatorini o'ngga surib bajarish (YouCan uslubi) |
| `src/lib/swipe.ts`, `src/styles/swipe.css` | Surish qoidasi va uslubi |
| `src/**/__tests__/*.test.ts` | Yangi testlar (7 ta) |
| `docs/gymbos-dizayn/CLAUDE-CODE-VAZIFA.md` | Claude Code uchun bosqichma-bosqich vazifa |
| `docs/gymbos-dizayn/DIZAYN-QOIDALARI.md` | Ranglar, o'lchamlar, matn, animatsiya qoidalari |
| `docs/gymbos-dizayn/namuna-ulash.patch` | 1 va 3-bosqichning sinalgan namunasi (46620e4 versiyasiga) |
| `docs/gymbos-dizayn/ekranlar/` | 21 ta ekran rasmi: nimaga o'xshashi kerak |
| `docs/gymbos-dizayn/prototip-manba/` | Prototiplarning manba kodi — faqat qarash uchun, ilovaga ko'chirilmaydi |

## Nima sinab ko'rilgan

- Yangi fayllar 46620e4 versiyasiga qo'shilib sinaldi: `typecheck` toza, 419 ta test o'tdi, `build` ishladi.
- Ilova brauzerda ochilib ko'rildi: mashq sahifasida tana xaritasi chiqdi, kutubxonada mushakka bosish ishladi.
- Mashg'ulotning jadval ko'rinishida surish ishladi: yarmidan o'tsa set bajariladi, qisqa surish qaytadi, tez siltash ham ishlaydi, tepaga-pastga surish esa skroll bo'lib qoladi.
- Telefonda sinalmagan. Telegram ichida iPhone va Android'da surib ko'ring.

## Prototip va hujjat

- Prototiplar (bosib ko'rsa bo'ladi): https://claude.ai/artifact/WNCyaZSRYNbqGKLKTJJDaT
- YouCan tahlili: https://claude.ai/artifact/QUJbu6SaAadDqpff94NQQJ

## Ekranlar va prototip fayllari

| Rasm | Prototip fayli |
|---|---|
| 01 Bugun A — katta rasm | `Main.dc.html` |
| 02 Bugun B — ro'yxat | `BugunB.dc.html` |
| 03 Bugun C — tana holati | `BugunC.dc.html` |
| 04 Yana — 6 ta tugma | `Hammasi.dc.html` |
| 05 Mashqlar A — rasmli | `MashqlarA.dc.html` |
| 06 Mashqlar B — tanadan | `MashqlarB.dc.html` |
| 07 Mashqlar C — mushakka bosing | `MashqlarC.dc.html` |
| 08 Mashq sahifasi | `Mashq.dc.html` |
| 09 Tez mashg'ulot | `Tez.dc.html` |
| 10 Mashg'ulot A — ro'yxat, surish | `Mashgulot.dc.html` |
| 11 Mashg'ulot B — bitta set | `MashgulotB.dc.html` |
| 12 Yakun | `Yakun.dc.html` |
| 13 Ovqat | `Ovqat.dc.html` |
| 14 Natija | `Natija.dc.html` |
| 15 Maxsus holatlar | `Holatlar.dc.html` |

Prototiplardagi raqamlar (kg, kkal, vaqt) namuna. Prototipda pastki panel «Bugun · Mashqlar · Ovqat · Natija», ilovada esa hozir «Bugun · Ovqat · Natija · Do'stlar». Buni 6-bosqichda o'zingiz hal qilasiz.
