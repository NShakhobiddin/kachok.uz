# Ayol tana xaritasi — Flow topshirig‘i

**Holat: bajarildi.** Ayol tanasi rasmi (`public/bodymap2d/ayol.webp`, kichigi `ayol-s.webp`) GYMbos dizayn paketi v2 dan olindi,
mushak chegaralari esa `gymbos-ayol-mushaklar.svg` dan (`src/data/bodymap2d.ts` → `BODYMAP2D_FEMALE`, butun songa yaxlitlangan;
paketdagi chegaralar bilan 48 tadan 48 tasi bir xil). Profilda jins «ayol» bo‘lsa, barcha tana xaritalari va mushak rasmlari
o‘zi ayol tanasiga o‘tadi (`BodyMap2D`, `MuscleThumb`, `BodyMap2DLazy`; majburan — `body` prop).

Quyidagi Flow yo‘li endi kerak emas — rasmni qayta chizish kerak bo‘lsa, ma’lumot uchun qoldirildi.

Rasm Google Flow’da, Chrome orqali yaratiladi. Natija ham CC BY-SA 4.0 ostida bo‘ladi, chunki u hozirgi rasmdan tahrirlab olinadi (`public/bodymap2d/LICENSE.md`).

## 1. Flow’da

1. Chrome’da Flow’ni oching va yangi loyihada rasm rejimini tanlang.
2. Namuna rasmni yuklang (rasmni tahrirlash yoki «ingredient»): `tana-erkak-qora-fon.png`.
   - Bu hozirgi rasmning o‘zi, faqat qora fonda.
   - Qayta yaratish: `public/bodymap2d/tana.webp` ni qora fon ustiga qo‘yib PNG qilib saqlang.
3. Quyidagi promptni joylang. 4 ta variant yarating.
4. 2-bo‘limdagi shartlarga eng yaxshi mos keladiganini PNG qilib yuklab oling.
5. Uni shu suhbatga yuboring. Repoga o‘zingiz qo‘shmang.

```text
Edit the provided image. It is a muscle-chart illustration: a front view (left) and a back view (right) of a muscular
male figure, stylised gray 3D render, every muscle separated by a dark seam, faceless dark-gray mannequin head,
dark-gray hands and feet, pure black background.

Redraw both figures as an athletic adult woman and keep everything else identical: same canvas, same camera,
same standing pose with arms slightly away from the body and closed fists, same height (top of the head and the
soles of the feet at the same positions), same left/right placement and size, same gray material and lighting,
same muscle-fibre texture and the same dark seams between muscles.

Female anatomy, toned, not a bodybuilder: narrower shoulders, smaller deltoids and arms, slimmer waist, slightly
wider hips, rounder glutes, fuller thighs, softer abdominal definition, the chest as a smooth pectoral layer with a
natural modest female contour. Anatomical chart style: no nipples, no clothing, non-sexual.

Keep every muscle as a separate panel in the same place as in the original: chest, front/side/rear shoulder,
biceps, triceps, forearms, abs, obliques, serratus, lats, trapezius, upper back, lower back, glutes, hip abductors,
quadriceps, adductors, hamstrings, calves, shin.

Head: the same faceless dark-gray mannequin head with a small low hair bun silhouette in the same dark gray.
Pure black background (#000000). No text, no labels, no floor, no shadow, no watermark.
```

Agar natija juda «erkakcha» chiqsa, ikkinchi urinishda shu jumlani qo‘shing: `clearly female proportions, shoulder width smaller than hip width`.

## 2. Qabul shartlari

- **Joylashuv:** old ko‘rinish chapda, orqa ko‘rinish o‘ngda. Ikkala figura to‘liq, boshi va oyog‘i kesilmagan.
- **Holat:** erkak rasmidagidek — qo‘llar tanadan biroz ochiq, mushtlar yopiq.
- **Qora chiziqlar:** har bir mushak orasida aniq qora chiziq bor. Chiziqsiz yaxlit joy bo‘lsa, xarita u yerda mushaklarni ajrata olmaydi.
- **Mushaklar joyi:** ko‘krak, yelka, son va boshqa mushaklar erkak rasmidagi joyida. Ortiqcha yoki yo‘qolgan mushak yo‘q.
- **Fon:** toza qora; yozuv, soya, pol va suv belgisi yo‘q.
- **O‘lcham:** kamida 1024 px.

## 3. Rasm kelgach (men qilaman)

```bash
bash scripts/bodymap2d/ayol.sh <flow-natija.png> <ish-papka>
```

Skript quyidagilarni qiladi:

1. **Moslashtirish** (`align.py`):
   - qora fonni shaffof qiladi (chetdan to‘ldirib, shuning uchun ichki chiziqlar qoladi);
   - old va orqa figurani ajratadi;
   - har birini erkak figurasining bo‘yi, markazi va oyoq chizig‘iga tenglaydi.
2. **Bo‘laklarni ajratish** (`seg.py`):
   - qora chiziqlar orasidagi yorug‘ joylarni topadi;
   - har bir joy ichida erkak xaritasidagi bo‘linishni saqlaydi (masalan, ko‘krakning yuqori/o‘rta/pastki qismi);
   - tashqi chegarani rasmdagi chiziqqa yopishtiradi.
3. **SVG yo‘llar** (`trace.cjs`, potrace) va ko‘z bilan tekshirish uchun rasm (`overlay.cjs`):
   - yashil — yangi chegaralar;
   - qizil — erkak rasminiki.

**Sinov (2026-12-12):** usul erkak rasmining o‘zida tekshirildi. Mavjud chegaralar bilan o‘rtacha moslik (IoU) 0,90 chiqdi. Rasm kichraytirilib, qora fonga va boshqa joyga qo‘yilgan nusxada — 0,91.

Undan keyin ilovaga qo‘shiladi:

1. `public/bodymap2d/tana-f.webp` va kichik nusxasi `tana-f-s.webp` (382×420).
2. Chegaralar: `src/data/bodymap2d.ts` ga `female` to‘plami.
3. `BodyMap2D` profil jinsiga qarab rasm va chegarani tanlaydi.
4. LICENSE yozuvi yangilanadi.
