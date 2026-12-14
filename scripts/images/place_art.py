"""Flow’dan qaytgan bezak rasmlarini ilovaga joylash (art_pack.py to‘plami).

Ishlatish: python3 -I scripts/images/place_art.py <natijalar-papkasi> [--root <repo>]
Har ish papkasida art.json ({"group", "id", "ratio"}) va natija.png (yoki .jpg/.webp) bo‘ladi:
- badge  → public/art/badge/<id>.webp  — 192 px, medal atrofi kesilib, doira tashqarisi shaffof;
- lesson → public/art/lesson/<id>.webp — 192 px kvadrat (markazdan, 82 % — 48 px’da buyum aniq ko‘rinsin);
- onb    → public/art/onb/<id>.webp    — sex-* (3:4) 360×480; goal-* 168×224 — manekin atrofidan tik (3:4) kesiladi,
  chunki tanlov qatorida 54×72 px joy bor va kvadratda manekin juda kichik chiqadi;
- src/data/artImages.ts dagi WITH_ART ro‘yxati public/art dagi fayllar bo‘yicha qayta yoziladi.
"""
import json
import os
import re
import sys

from PIL import Image, ImageDraw, ImageFilter, ImageStat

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


def figure_crop(im, rw=3, rh=4, pad=1.08):
    """qora fondagi manekinni topib (yorug‘ piksellar), uning atrofidan rw:rh kesamiz.
    Kesim rasmdan chiqsa (masalan, keng shtanga), chetlari rasmning yuqori/pastki qator rangi bilan to‘ldiriladi."""
    g = im.convert('L').filter(ImageFilter.MedianFilter(5)).point(lambda v: 255 if v > 60 else 0)
    box = g.getbbox() or (0, 0, im.width, im.height)
    cx, cy = (box[0] + box[2]) / 2, (box[1] + box[3]) / 2
    h = (box[3] - box[1]) * pad
    w = h * rw / rh
    if (box[2] - box[0]) * pad > w:
        w = (box[2] - box[0]) * pad
        h = w * rh / rw
    x0, y0 = int(round(cx - w / 2)), int(round(cy - h / 2))
    x1, y1 = x0 + int(round(w)), y0 + int(round(h))
    if x0 >= 0 and y0 >= 0 and x1 <= im.width and y1 <= im.height:
        return im.crop((x0, y0, x1, y1))
    top = ImageStat.Stat(im.crop((0, 0, im.width, 12))).mean
    bot = ImageStat.Stat(im.crop((0, im.height - 12, im.width, im.height))).mean
    canvas = Image.new('RGB', (x1 - x0, y1 - y0), tuple(int(v) for v in top))
    half = canvas.height // 2
    canvas.paste(tuple(int(v) for v in bot), (0, half, canvas.width, canvas.height))
    canvas.paste(im, (-x0, -y0))
    return canvas


def badge(im):
    """medalni topib (qora bo‘lmagan piksellar), kvadratga olib, doira tashqarisini shaffof qilamiz"""
    # chegara 70: medal atrofidagi xira nur va soya kirmasin — aks holda kartada pastida qora yarim oy qoladi
    g = im.convert('L').filter(ImageFilter.MedianFilter(5)).point(lambda v: 255 if v > 70 else 0)
    box = g.getbbox() or (0, 0, im.width, im.height)
    cx, cy = (box[0] + box[2]) / 2, (box[1] + box[3]) / 2
    side = max(box[2] - box[0], box[3] - box[1]) * 0.985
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
        elif key[0] == 'onb' and key[1].startswith('goal-'):
            res = figure_crop(im).resize((168, 224), Image.LANCZOS)
        elif key[0] == 'lesson':
            sq = crop_ratio(im, 1, 1)
            c = int(sq.width * 0.82)
            o = (sq.width - c) // 2
            res = sq.crop((o, o, o + c, o + c)).resize((192, 192), Image.LANCZOS)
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
