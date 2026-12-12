# Flow natijasini erkak rasmi (tana.webp) joylashuviga keltirish: qora fonni shaffof qilish (chetdan to'ldirib — ichki qora chiziqlar
# qoladi), old va orqa figurani ajratish, har birini erkak figurasining bo'yi (boshdan oyoqqacha) va markaziga moslash.
# Ishlatish: python3 -I align.py <flow.png> <tana.webp> <chiqish.png>
import sys
from collections import deque
import numpy as np
from PIL import Image

src, ref, out = sys.argv[1:4]
BG = 16  # fon: chetga tutashgan shu yorqinlikdan past piksellar

def lum(a):
    return (a[:, :, 0] * 299 + a[:, :, 1] * 587 + a[:, :, 2] * 114) // 1000

def keyed(path):
    im = np.array(Image.open(path).convert('RGBA')).astype(np.int32)
    if (im[:, :, 3] < 250).mean() > 0.05:  # o'zi shaffof
        return im
    L = lum(im); H, W = L.shape
    bg = np.zeros((H, W), bool)
    q = deque()
    for y in range(H):
        for x in (0, W - 1):
            if L[y, x] < BG and not bg[y, x]: bg[y, x] = True; q.append((y, x))
    for x in range(W):
        for y in (0, H - 1):
            if L[y, x] < BG and not bg[y, x]: bg[y, x] = True; q.append((y, x))
    while q:
        y, x = q.popleft()
        for yy, xx in ((y-1, x), (y+1, x), (y, x-1), (y, x+1)):
            if 0 <= yy < H and 0 <= xx < W and not bg[yy, xx] and L[yy, xx] < BG:
                bg[yy, xx] = True; q.append((yy, xx))
    im[:, :, 3] = np.where(bg, 0, 255)
    return im

def figures(im):
    """ikki figuraning chegaralari (x0, x1, y0, y1): o'rtadagi eng keng bo'sh ustun bo'yicha ajratiladi"""
    a = im[:, :, 3] > 128
    cols = a.sum(0); W = a.shape[1]
    mid = W // 4 + int(np.argmin(cols[W // 4: 3 * W // 4]))
    out = []
    for x0, x1 in ((0, mid), (mid, W)):
        sub = a[:, x0:x1]
        ys = np.nonzero(sub.any(1))[0]; xs = np.nonzero(sub.any(0))[0]
        out.append((x0 + xs[0], x0 + xs[-1] + 1, ys[0], ys[-1] + 1))
    return out

im = keyed(src)
r = np.array(Image.open(ref).convert('RGBA'))
RW, RH = r.shape[1], r.shape[0]
canvas = Image.new('RGBA', (RW, RH), (0, 0, 0, 0))
for (sx0, sx1, sy0, sy1), (tx0, tx1, ty0, ty1) in zip(figures(im), figures(r)):
    k = (ty1 - ty0) / (sy1 - sy0)  # bo'yi bo'yicha masshtab: bosh va oyoq chizig'i erkak rasmidagidek
    fig = Image.fromarray(im[sy0:sy1, sx0:sx1].astype(np.uint8)).resize((max(1, round((sx1 - sx0) * k)), ty1 - ty0), Image.LANCZOS)
    cx = (tx0 + tx1) / 2
    canvas.alpha_composite(fig, (round(cx - fig.width / 2), ty0))
    print(f'figura: {sx1-sx0}×{sy1-sy0} → {fig.width}×{fig.height}, markaz x={cx:.0f}, masshtab {k:.3f}')
canvas.save(out)
print('saqlandi:', out)
