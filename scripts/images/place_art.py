"""Flow’dan qaytgan bezak rasmlarini ilovaga joylash (art_pack.py to‘plami).

Ishlatish: python3 -I scripts/images/place_art.py <natijalar-papkasi> [--root <repo>]
Har ish papkasida art.json ({"group", "id", "ratio"}) va natija.png (yoki .jpg/.webp) bo‘ladi:
- badge  → public/art/badge/<id>.webp  — 192 px, medal atrofi kesilib, doira tashqarisi shaffof;
- lesson → public/art/lesson/<id>.webp — 192 px kvadrat (markazdan);
- onb    → public/art/onb/<id>.webp    — 3:4 bo‘lsa 360×480, 1:1 bo‘lsa 168 px;
- src/data/artImages.ts dagi WITH_ART ro‘yxati public/art dagi fayllar bo‘yicha qayta yoziladi.
"""
import json
import os
import re
import sys

from PIL import Image, ImageDraw, ImageStat

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from art_pack import specs  # noqa: E402

KNOWN = {(s['group'], s['id']): s for s in specs()}
EXTS = ('natija.png', 'natija.jpg', 'natija.jpeg', 'natija.webp')


# hajm chegarasi (KB) — src/engine/__tests__/imageBudget.test.ts bilan bir xil
BUDGET_KB = {'badge': 30, 'lesson': 30, 'onb': 30, 'onb-tall': 60}


def save_webp(im, path, quality, max_kb):
    """chegaradan oshsa — sifatni pasaytirib qayta saqlaymiz"""
    q = quality
    while True:
        im.save(path, 'WEBP', quality=q, method=6)
        if os.path.getsize(path) <= max_kb * 1024 or q <= 40:
            return
        q -= 6


def crop_ratio(im, rw, rh, top_bias=0.5):
    w, h = im.size
    if w * rh > h * rw:  # keng — yonlarini kesamiz
        nw = h * rw // rh
        x = (w - nw) // 2
        return im.crop((x, 0, x + nw, h))
    nh = w * rh // rw
    y = int((h - nh) * top_bias)
    return im.crop((0, y, w, y + nh))


def badge(im):
    """medalni topib (qora bo‘lmagan piksellar), kvadratga olib, doira tashqarisini shaffof qilamiz"""
    g = im.convert('L').point(lambda v: 255 if v > 24 else 0)
    box = g.getbbox() or (0, 0, im.width, im.height)
    cx, cy = (box[0] + box[2]) / 2, (box[1] + box[3]) / 2
    side = max(box[2] - box[0], box[3] - box[1]) * 1.02
    sq = Image.new('RGB', (int(side), int(side)), (0, 0, 0))
    sq.paste(im, (int(side / 2 - cx), int(side / 2 - cy)))
    big = 768
    sq = sq.resize((big, big), Image.LANCZOS)
    mask = Image.new('L', (big * 4, big * 4), 0)
    ImageDraw.Draw(mask).ellipse((6, 6, big * 4 - 6, big * 4 - 6), fill=255)
    mask = mask.resize((big, big), Image.LANCZOS)
    out = sq.convert('RGBA')
    out.putalpha(mask)
    corner = ImageStat.Stat(im.convert('L').crop((0, 0, max(1, im.width // 12), max(1, im.height // 12)))).mean[0]
    return out.resize((192, 192), Image.LANCZOS), corner


def main():
    args = sys.argv[1:]
    root = '.'
    if '--root' in args:
        i = args.index('--root')
        root = args[i + 1]
        del args[i:i + 2]
    if not args:
        sys.exit('natijalar papkasi kerak')
    out_root = os.path.join(root, 'public', 'art')
    placed, warn = [], []
    for dirpath, _dirs, files in os.walk(args[0]):
        if 'art.json' not in files:
            continue
        src = next((f for f in EXTS if f in files), None)
        if not src:
            continue
        with open(os.path.join(dirpath, 'art.json'), encoding='utf-8') as fh:
            job = json.load(fh)
        key = (job.get('group'), job.get('id'))
        if key not in KNOWN or not re.fullmatch(r'[A-Za-z0-9-]+', key[1]):
            warn.append(f'noma’lum topshiriq: {dirpath}')
            continue
        spec = KNOWN[key]
        im = Image.open(os.path.join(dirpath, src)).convert('RGB')
        if min(im.size) < 512:
            warn.append(f'{key[0]}/{key[1]}: rasm kichik ({im.width}×{im.height})')
        if key[0] == 'badge':
            res, corner = badge(im)
            if corner > 30:
                warn.append(f'badge/{key[1]}: fon qora emas (burchak yorug‘ligi {corner:.0f})')
        elif spec['ratio'] == '3:4':
            res = crop_ratio(im, 3, 4, top_bias=0.35).resize((360, 480), Image.LANCZOS)
        else:
            res = crop_ratio(im, 1, 1).resize((192 if key[0] == 'lesson' else 168,) * 2, Image.LANCZOS)
        d = os.path.join(out_root, key[0])
        os.makedirs(d, exist_ok=True)
        save_webp(res, os.path.join(d, f'{key[1]}.webp'), 86, BUDGET_KB['onb-tall' if spec['ratio'] == '3:4' else key[0]])
        placed.append(f'{key[0]}/{key[1]}')

    have = sorted(
        f'{g}/{f[:-5]}' for g in sorted(os.listdir(out_root)) if os.path.isdir(os.path.join(out_root, g)) for f in os.listdir(os.path.join(out_root, g)) if f.endswith('.webp')
    ) if os.path.isdir(out_root) else []
    reg = os.path.join(root, 'src', 'data', 'artImages.ts')
    with open(reg, encoding='utf-8') as fh:
        text = fh.read()
    line = 'export const WITH_ART = new Set<string>([' + ', '.join(f"'{h}'" for h in have) + ']);'
    text, n = re.subn(r'^export const WITH_ART = new Set<string>\(\[.*\]\);$', line, text, flags=re.M)
    if n != 1:
        sys.exit('artImages.ts: WITH_ART qatori topilmadi')
    with open(reg, 'w', encoding='utf-8') as fh:
        fh.write(text)
    print(f'joylandi: {len(placed)} ta; ro‘yxatda jami: {len(have)} / {len(KNOWN)}')
    for p in placed:
        print('  +', p)
    for w in warn:
        print('  ! ', w)


if __name__ == '__main__':
    main()
