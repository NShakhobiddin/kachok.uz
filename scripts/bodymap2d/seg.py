# Tana rasmidan mushak bo'laklarini ajratish (qora chiziqlar orasidagi yorug' joylar) va ularni mavjud chegaralarga moslash.
# Ishlatish: python3 -I seg.py <rasm.png> <labels.png> <labels.png.names.json> [bo'sag'a=90] [chiqish.png]
# Bo'sag'a 90: mushaklar ~130–200, kaft/bosh/oyoq ~70, chiziqlar ~0–40. Erkak rasmida o'rtacha IoU 0,90 (aylanma tekshiruv).
import sys, json
from collections import deque
import numpy as np
from PIL import Image
art, labels, names_f = sys.argv[1:4]
T = int(sys.argv[4]) if len(sys.argv) > 4 else 90
im = np.array(Image.open(art).convert('RGBA')).astype(np.int32)
lab = np.array(Image.open(labels).convert('RGB'))[:, :, 0].astype(np.int32)
names = json.load(open(names_f))
lum = (im[:, :, 0] * 299 + im[:, :, 1] * 587 + im[:, :, 2] * 114) // 1000
body = im[:, :, 3] > 128 if (im[:, :, 3] < 250).mean() > 0.05 else np.ones(im.shape[:2], bool)
light = body & (lum > T)
H, W = light.shape
comp = np.zeros((H, W), np.int32)
n = 0
sizes = []
for y0 in range(H):
    row = light[y0]
    for x0 in np.nonzero(row & (comp[y0] == 0))[0]:
        if comp[y0, x0]: continue
        n += 1; q = deque([(y0, x0)]); comp[y0, x0] = n; c = 0
        while q:
            y, x = q.popleft(); c += 1
            for yy, xx in ((y-1, x), (y+1, x), (y, x-1), (y, x+1)):
                if 0 <= yy < H and 0 <= xx < W and light[yy, xx] and not comp[yy, xx]:
                    comp[yy, xx] = n; q.append((yy, xx))
        sizes.append(c)
sizes = np.array(sizes)
print('bo\'laklar', n, 'katta (>300px)', int((sizes > 300).sum()))
# har bo'lak ichida chegaradagi bo'linish saqlanadi (ko'krak yuqori/o'rta/pastki), bo'sh piksellar eng yaqin yorliqni oladi;
# yorlig'i kam bo'lak (bosh, kaft, fon) tashlanadi
ok = np.zeros(n + 1, bool)
cnt = np.bincount(comp[lab > 0], minlength=n + 1)
for i in range(1, n + 1):
    ok[i] = sizes[i - 1] >= 60 and cnt[i] >= 0.2 * sizes[i - 1]
keep = ok[comp] & light
pred = np.where(keep & (lab > 0), lab, 0)
q = deque(zip(*np.nonzero(pred)))
while q:
    y, x = q.popleft(); v = pred[y, x]
    for yy, xx in ((y-1, x), (y+1, x), (y, x-1), (y, x+1)):
        if 0 <= yy < H and 0 <= xx < W and keep[yy, xx] and not pred[yy, xx]:
            pred[yy, xx] = v; q.append((yy, xx))
res = []
for half, (x0, x1) in (('old', (0, 552)), ('orqa', (552, 1104))):
    for k in range(1, len(names) + 1):
        t = lab[:, x0:x1] == k; p = pred[:, x0:x1] == k
        if t.sum() < 50: continue
        iou = (t & p).sum() / max(1, (t | p).sum())
        res.append((half, names[k - 1], round(float(iou), 2), int(t.sum())))
res.sort(key=lambda r: r[2])
print('IoU o\'rtacha', round(float(np.mean([r[2] for r in res])), 3))
for r in res[:12]: print(r)
out = sys.argv[5] if len(sys.argv) > 5 else art + '.pred.png'
Image.fromarray(np.stack([pred, np.zeros_like(pred), np.zeros_like(pred)], -1).astype(np.uint8)).save(out)
print('yorliqlar:', out)
