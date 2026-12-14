"""Flow’dan qaytgan taom rasmlarini ilovaga joylash (food-pack.ts to‘plami).

Ishlatish: python3 -I scripts/images/place_food.py <natijalar-papkasi> [--root <repo>]
Har ish papkasida job.json ({"id": ...}) va natija.png bo‘ladi:
- public/food/<id>.webp — 512 px kvadrat (markazdan kesiladi) — taom oynasining katta rasmi;
- public/food/thumb/<id>.webp — 160 px — ro‘yxat, plitka va belgilar uchun (sahifa tez ochilsin);
- public/food/card/<id>.webp — 320 px — Taomlar bo‘limidagi rasmli kartalar uchun;
- src/data/foodImages.ts dagi WITH_IMG ro‘yxatiga id qo‘shiladi.
"""
import json
import os
import re
import sys

from PIL import Image


# hajm chegarasi (KB): ro'yxatlarda o'nlab rasm birdan ochiladi — ilova sekin internetda ham qotmasin.
# src/engine/__tests__/imageBudget.test.ts shu chegaralarni tekshiradi.
BUDGET_KB = {'thumb': 12, 'card': 32, 'big': 90}


def save_webp(im, path, quality, max_kb):
    """chegaradan oshsa — sifatni pasaytirib qayta saqlaymiz"""
    q = quality
    while True:
        im.save(path, 'WEBP', quality=q, method=6)
        if os.path.getsize(path) <= max_kb * 1024 or q <= 40:
            return
        q -= 6


def main():
    args = sys.argv[1:]
    root = '.'
    if '--root' in args:
        i = args.index('--root')
        root = args[i + 1]
        del args[i:i + 2]
    if not args:
        sys.exit('natijalar papkasi kerak')
    src_dir = args[0]
    out_dir = os.path.join(root, 'public', 'food')
    for sub in ('thumb', 'card'):
        os.makedirs(os.path.join(out_dir, sub), exist_ok=True)
    placed = []
    for dirpath, _dirs, files in os.walk(src_dir):
        if 'job.json' not in files or 'natija.png' not in files:
            continue
        with open(os.path.join(dirpath, 'job.json'), encoding='utf-8') as fh:
            fid = json.load(fh)['id']
        if not re.fullmatch(r'[a-z0-9-]+', fid):
            print('noto‘g‘ri id:', fid)
            continue
        im = Image.open(os.path.join(dirpath, 'natija.png')).convert('RGB')
        w, h = im.size
        side = min(w, h)
        im = im.crop(((w - side) // 2, (h - side) // 2, (w + side) // 2, (h + side) // 2)).resize((512, 512), Image.LANCZOS)
        save_webp(im, os.path.join(out_dir, f'{fid}.webp'), 82, BUDGET_KB['big'])
        save_webp(im.resize((160, 160), Image.LANCZOS), os.path.join(out_dir, 'thumb', f'{fid}.webp'), 80, BUDGET_KB['thumb'])
        save_webp(im.resize((320, 320), Image.LANCZOS), os.path.join(out_dir, 'card', f'{fid}.webp'), 78, BUDGET_KB['card'])
        placed.append(fid)
    ts = os.path.join(root, 'src', 'data', 'foodImages.ts')
    with open(ts, encoding='utf-8') as fh:
        src = fh.read()
    m = re.search(r'new Set<string>\(\[(.*?)\]\)', src, re.S)
    have = set(re.findall(r"'([a-z0-9-]+)'", m.group(1)))
    have.update(placed)
    body = ', '.join(f"'{x}'" for x in sorted(have))
    src = src[: m.start(1)] + body + src[m.end(1):]
    with open(ts, 'w', encoding='utf-8') as fh:
        fh.write(src)
    print(f'joylandi: {len(placed)} ta; jami rasmli: {len(have)}')


if __name__ == '__main__':
    main()
