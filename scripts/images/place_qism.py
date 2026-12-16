"""«Mashqlar» bo‘limidagi 8 ta plitka muqovasini Flow natijalaridan joylash (GYMbos-Flow-qismlar to‘plami).

Ishlatish: python3 -I scripts/images/place_qism.py <1_erkak papkasi> <2_ayol papkasi> [--root <repo>]
Har papkada 01_chest/natija.png … 08_stretch/natija.png bo‘ladi (16:9, manekin kadr o‘rtasida).
Natija: public/qism/<m|f>-<id>.webp — 960×436 (2,2:1). Ilova bu rasmni ikki joyda object-fit: cover bilan kesadi:
plitka 15:8 (eni ~85 % qoladi) va banner 13:5 (bo‘yi ~85 % qoladi). Shuning uchun figura chegarasi topilib,
u ikkala kesimga ham chetiga tegmay sig‘adigan qilib joylanadi:
- butun gavda kadrda bo‘lsa — figura markazga, bannerda tepa-pastdan kamida 4 % bo‘sh joy qoladi;
- gavda pastki chetdan chiqib ketsa (yelka, qo‘llar) — pastki chet saqlanadi, bosh bannerga sig‘adi;
- buyum ikki yon chetdan chiqib ketsa (orqa: turnik) — eni kengaytirilmaydi, faqat tepa-past suriladi.
Kerak bo‘lsa kadr fonning chekka rangi bilan silliq kengaytiriladi (chok ko‘rinmaydi).
"""
import os
import sys

import numpy as np
from PIL import Image

IDS = ['chest', 'back', 'shoulders', 'arms', 'legs', 'core', 'cardio', 'stretch']
OUT_W, RATIO = 960, 2.2
BANNER, TILE = 13 / 5, 15 / 8
VIS = RATIO / BANNER  # banner ko‘rsatadigan bo‘y ulushi
MARGIN = 0.04
FEATHER = 96


def bbox(a):
    m = a.mean(2) > 70
    rows = np.where(m.sum(1) > 4)[0]
    cols = np.where(m.sum(0) > 4)[0]
    return cols[0], rows[0], cols[-1] + 1, rows[-1] + 1


def frame(a):
    """Kesish oynasi (chap, tepa, en, bo‘y) — manba koordinatalarida, manbadan chiqishi mumkin."""
    H, W = a.shape[:2]
    x0, y0, x1, y1 = bbox(a)
    cut_bottom = y1 >= H * 0.97  # pastda to‘q shortik chegaraga kirmaydi, shuning uchun 3 % zaxira
    cut_sides = x0 <= 4 and x1 >= W - 4
    top_pad = (1 - VIS) / 2 + MARGIN
    if cut_sides:
        hc = W / RATIO
        top = min(max(y0 - top_pad * hc, 0), H - hc)
    elif cut_bottom:
        hc = max((H - y0) / (1 - top_pad), (x1 - x0) / (0.92 * TILE))
        top = H - hc
    else:
        hc = max((y1 - y0) / (VIS - 2 * MARGIN), (x1 - x0) / (0.92 * TILE))
        top = (y0 + y1) / 2 - hc / 2
    wc = hc * RATIO
    left = W / 2 - wc / 2 if cut_sides else (x0 + x1) / 2 - wc / 2
    if wc <= W:
        left = min(max(left, 0), W - wc)
    if hc <= H and not cut_bottom:
        top = min(max(top, 0), H - hc)
    return left, top, wc, hc


def render(src):
    im = Image.open(src).convert('RGB')
    a = np.asarray(im).astype(np.float32)
    H, W = a.shape[:2]
    left, top, wc, hc = frame(a.astype(np.int16))
    edge = np.median(np.concatenate([a[:8].reshape(-1, 3), a[-8:].reshape(-1, 3), a[:, :8].reshape(-1, 3), a[:, -8:].reshape(-1, 3)]), 0)
    L, T, CW, CH = int(round(left)), int(round(top)), int(round(wc)), int(round(hc))
    canvas = np.empty((CH, CW, 3), np.float32)
    canvas[:] = edge
    # manba kanvasdan tashqariga chiqadigan qismi qirqiladi; kanvas manbadan katta bo‘lsa — chetlar silliq qo‘shiladi
    sx0, sy0 = max(L, 0), max(T, 0)
    sx1, sy1 = min(L + CW, W), min(T + CH, H)
    part = a[sy0:sy1, sx0:sx1]
    alpha = np.ones(part.shape[:2], np.float32)
    ramp = lambda n: np.clip(np.arange(n, dtype=np.float32) / FEATHER, 0, 1)
    h, w = alpha.shape
    if L < 0:
        alpha *= ramp(w)[None, :]
    if L + CW > W:
        alpha *= ramp(w)[::-1][None, :]
    if T < 0:
        alpha *= ramp(h)[:, None]
    if T + CH > H:
        alpha *= ramp(h)[::-1][:, None]
    dx, dy = sx0 - L, sy0 - T
    region = canvas[dy:dy + h, dx:dx + w]
    canvas[dy:dy + h, dx:dx + w] = region * (1 - alpha[..., None]) + part * alpha[..., None]
    out = Image.fromarray(np.clip(canvas + 0.5, 0, 255).astype(np.uint8))
    return out.resize((OUT_W, round(OUT_W / RATIO)), Image.LANCZOS), (L, T, CW, CH)


def main():
    args = sys.argv[1:]
    root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
    if '--root' in args:
        i = args.index('--root')
        root = args[i + 1]
        del args[i:i + 2]
    if len(args) != 2:
        sys.exit(__doc__)
    out_dir = os.path.join(root, 'public', 'qism')
    os.makedirs(out_dir, exist_ok=True)
    total = 0
    for sex, folder in zip(['m', 'f'], args):
        for n, aid in enumerate(IDS, 1):
            src = os.path.join(folder, f'{n:02d}_{aid}', 'natija.png')
            if not os.path.exists(src):
                print('yo‘q:', src)
                continue
            img, box = render(src)
            dst = os.path.join(out_dir, f'{sex}-{aid}.webp')
            img.save(dst, 'WEBP', quality=88, method=6)
            size = os.path.getsize(dst)
            total += size
            print(f'{sex}-{aid}.webp  {size // 1024} KB  kesim {box}')
    print(f'jami {total // 1024} KB')


if __name__ == '__main__':
    main()
