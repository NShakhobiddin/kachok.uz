"""Bezak rasmlari uchun Flow topshiriqlari: yutuq nishonlari, dars muqovalari, tanishuv rasmlari.

Ishlatish: python3 -I scripts/images/art_pack.py <chiqish-papkasi>
Har topshiriq papkasida: prompt.txt (Flow'ga qo'yiladigan matn) va art.json ({"group", "id", "ratio"}).
Foydalanuvchi eng yaxshi variantni shu papkaga natija.png deb saqlaydi, keyin place_art.py joylaydi.
Bu ro'yxat place_art.py uchun ham manba (SPECS).
"""
import json
import os
import sys

# ---------- uslublar ----------
BADGE_STYLE = (
    'Premium 3D-rendered achievement medallion shaped like a gym bumper weight plate, perfectly front-facing and centered, '
    'the round plate fills about 85% of the square frame. The outer ring is matte {color} rubber like a bumper plate, with subtle raised grip ridges. '
    'The inner disc (about half the diameter) is brushed steel and carries one bold, simple, raised embossed {symbol} in the center, '
    'its top surfaces tinted {color} so it stays readable even when the medal is shown very small. '
    'A thin lime-green (#D4FA50) rim light along the top edge. Pure solid black background (#000000) with nothing else in the frame: '
    'no floor, no cast shadow, no reflections, no extra objects. Studio product lighting, crisp, high detail, physically based materials. '
    'Absolutely no text, no letters, no numbers, no logos, no watermark.'
)
LESSON_STYLE = (
    'Dark, moody editorial still-life photograph, square 1:1. {subject}. One clear subject in the center, large enough to read at a small '
    'thumbnail size. Near-black (#0B0B0C) seamless studio background. Low-key lighting: soft warm key light and a thin lime-green (#D4FA50) '
    'rim light accent on one edge. Shallow depth of field, premium fitness-magazine look. No people, no hands, no text, no labels, '
    'no numbers, no logos, no watermark.'
)
PEOPLE_STYLE = (
    'Cinematic fitness photograph, dark studio, near-black background (#0B0B0C), dramatic low-key lighting with a thin lime-green (#D4FA50) '
    'rim light outlining the silhouette. Athletic but natural body (not an extreme bodybuilder). Plain dark sportswear without any logos, '
    'brand marks or text. No watermark, no text anywhere.'
)
MAN = 'a fit Central Asian man in his late 20s, short dark hair, plain black fitted t-shirt and dark training pants'
WOMAN = (
    'a fit Central Asian woman in her late 20s, hair tied back, modest sportswear: a loose long-sleeve black top that covers the arms '
    'and full-length dark training pants (nothing tight or revealing)'
)

PLATE = {
    'white': ('off-white (#E9ECEF)', 'oq'),
    'green': ('emerald green (#25A565)', 'yashil'),
    'yellow': ('warm yellow (#F5C033)', 'sariq'),
    'blue': ('royal blue (#2F63E8)', 'ko‘k'),
    'red': ('signal red (#E5392E)', 'qizil'),
}

# (id, nomi ilovada, disk rangi, belgi — prompt uchun, belgi — tekshirish uchun)
BADGES = [
    ('first', 'Birinchi qadam', 'white', 'single bare footprint', 'bitta oyoq izi'),
    ('w5', 'Odat boshlandi', 'green', 'small sprouting seedling with two leaves', 'ikki bargli nihol'),
    ('w10', 'O‘nlik', 'green', 'kettlebell', 'girya'),
    ('w25', 'Doimiy mehmon', 'yellow', 'old-fashioned door key', 'kalit'),
    ('w50', 'Temir intizom', 'blue', "blacksmith's anvil", 'sandon'),
    ('w100', 'Yuzlik klub', 'red', 'laurel wreath surrounding a small barbell', 'dafna gulchambari ichida shtanga'),
    ('pr1', 'Birinchi rekord', 'yellow', 'lightning bolt', 'chaqmoq'),
    ('pr10', 'Rekordchi', 'red', 'royal crown', 'toj'),
    ('t1', 'Damasni ko‘tardingiz', 'white', 'small boxy minivan seen from the side', 'kichik mikroavtobus (yon tomondan)'),
    ('t10', 'Ikki fil', 'green', 'two elephants side by side seen from the side', 'ikki fil'),
    ('t50', 'Yuk mashinasi', 'blue', 'heavy cargo truck seen from the side', 'yuk mashinasi'),
    ('t150', 'Ko‘k kit', 'red', 'blue whale seen from the side', 'kit'),
    ('s2', 'Ikki hafta ketma-ket', 'green', 'two interlocked chain links', 'ikki halqali zanjir'),
    ('s4', 'Bir oy intizom', 'yellow', 'tear-off calendar page with a check mark', 'kalendar varag‘i va galochka belgisi'),
    ('s12', 'Chorak yil', 'red', 'hourglass', 'qum soat'),
    ('h10', '10 soat temirda', 'blue', 'stopwatch', 'sekundomer'),
    ('early', 'Erta qush', 'white', 'sun rising over a horizon line', 'chiqayotgan quyosh'),
    ('learn3', 'Bilimdon', 'blue', 'open book', 'ochiq kitob'),
    ('learnAll', 'Akademik', 'yellow', 'graduation cap', 'bitiruvchi qalpog‘i'),
]

# (id, dars nomi, mavzu — prompt uchun, nimaga qarang)
LESSONS = [
    ('fat-loss', 'Ozishning yagona qonuni', 'A blank cloth measuring tape (no printed numbers) loosely coiled into a spiral on a dark stone surface, a faint warm ember glow beneath it', 'santimetr lenta, raqamlar o‘qilmaydi'),
    ('muscle-growth', 'Mushak qanday o‘sadi', 'A single black hexagonal rubber dumbbell resting on the floor with a light dusting of white gym chalk around it', 'bitta gantel, bo‘r changi'),
    ('overload-rir', 'Progressiya, RIR va yengil hafta', 'Three steel weight plates stacked like a staircase, largest at the bottom and smallest on top, seen from a low three-quarter angle', 'zinapoya kabi disklar, yozuvsiz'),
    ('rpe-autoreg', 'RPE va avtoregulyatsiya', 'A vintage analog pressure gauge with a blank dial face (no numbers) and its needle pointing into the upper-middle zone', 'manometr, strelka yuqori-o‘rtada'),
    ('periodization', 'Dastur uslublari: qaysi biri sizga?', 'A closed black notebook with an elastic band, a pencil and a small kettlebell arranged neatly side by side', 'daftar + qalam + girya, yozuvsiz'),
    ('protein', 'Oqsil: qancha, qachon, qayerdan', 'Protein foods on dark slate: two boiled eggs (one halved), sliced grilled chicken breast, a small bowl of cottage cheese and a handful of chickpeas', 'tuxum, tovuq, tvorog, no‘xat'),
    ('calories-macros', 'Kaloriya, makrolar va milliy taomlar', 'A plate of Uzbek plov (rice with yellow carrots, chickpeas and pieces of lamb) next to a small digital kitchen scale with a dark blank display', 'osh + tarozi, displeyda raqam yo‘q'),
    ('tdee-body', 'Haqiqiy sarf, bel va yog‘ foizi', 'A pair of dark running shoes and a smartwatch with a dark blank screen lying on a dark floor', 'krossovka + soat, ekran bo‘sh'),
    ('safety', 'Jarohatsiz mashq qilish', 'A leather weightlifting belt coiled neatly together with a pair of black knee sleeves and a block of gym chalk', 'kamar, tizza bandaji, bo‘r'),
    ('medicine', 'Kuch mashqi — dori', 'A small dumbbell lying inside a stethoscope that is arranged into a heart shape', 'stetoskop yurak shaklida + gantel'),
    ('myths', 'Miflar va haqiqatlar', 'A magnifying glass resting over a dumbbell, the part of the dumbbell seen through the lens enlarged', 'lupa ostida gantel'),
    ('recovery', 'Uyqu, suv va tiklanish', 'A glass of water, a folded dark sleep mask and a rolled towel on a dark bedside surface, cool moonlight-blue soft light', 'suv, uyqu niqobi, sochiq'),
    ('supplements', 'Qo‘shimchalar: nima ishlaydi?', 'A measuring scoop of white powder spilling slightly onto the surface next to a plain unbranded black shaker bottle', 'qoshiqda oq kukun + shayker, yorliqsiz'),
]

GOALS = [
    ('muscle', 'Mushak massasi', 'performing a standing dumbbell biceps curl, the arm muscles highlighted by the rim light', 'performing a standing dumbbell shoulder press', 'gantel bilan mashq'),
    ('fatLoss', 'Ozish', 'jumping rope, captured mid-jump, the rope slightly blurred in motion', 'jumping rope, captured mid-jump, the rope slightly blurred in motion', 'arg‘amchi bilan sakrash'),
    ('recomp', 'Shakl berish', 'doing a kettlebell swing, the kettlebell at chest height at the top of the swing', 'doing a kettlebell swing, the kettlebell at chest height at the top of the swing', 'girya silkitish'),
    ('strength', 'Kuch', 'standing tall at the top of a barbell deadlift, heavy red and blue bumper plates on the bar', 'standing tall at the top of a barbell deadlift, green and yellow bumper plates on the bar', 'shtanga, disklari rangli'),
    ('health', 'Sog‘liq va tonus', 'doing a calm standing side stretch with both arms reaching overhead, relaxed expression', 'doing a calm standing side stretch with both arms reaching overhead, relaxed expression', 'tik turib cho‘zilish'),
]


def specs():
    """har topshiriq: papka, group, id, nisbat, prompt, nimaga qarang, ilovadagi joyi"""
    out = []
    for i, (gid, title, person, check) in enumerate([('sex-male', 'Erkak', MAN, 'erkak, yuzi ko‘rinadi'), ('sex-female', 'Ayol', WOMAN, 'ayol, yopiq sport kiyimida')], 1):
        prompt = (
            f'Vertical 3:4 portrait of {person}, standing confidently in a three-quarter view, framed from mid-thigh up, arms relaxed, '
            f'calm confident expression, face clearly visible but partly in shadow. Head in the upper third; keep the lower quarter of the frame '
            f'darker and simple (a label will be placed there). {PEOPLE_STYLE}'
        )
        out.append(dict(folder=f'3_tanishuv/{i:02d}_{gid}', group='onb', id=gid, ratio='3:4', prompt=prompt, check=check + '; logotip/yozuv yo‘q; pastki qismi to‘q', where=f'Tanishuv → «Siz kimsiz?» → {title} tugmasi', title=title))
    n = 3
    for gid, title, male, female, check in GOALS:
        for sex, person, act in (('male', MAN, male), ('female', WOMAN, female)):
            prompt = (
                f'Square 1:1 photograph of {person}, {act}. The whole body is in frame and centered with a clear, strong silhouette that still reads '
                f'when the image is shown as a tiny 52-pixel circle. {PEOPLE_STYLE}'
            )
            out.append(dict(folder=f'3_tanishuv/{n:02d}_goal-{gid}-{sex}', group='onb', id=f'goal-{gid}-{sex}', ratio='1:1', prompt=prompt, check=f'{check}; butun tana markazda; {"ayol yopiq kiyimda" if sex == "female" else "erkak"}', where=f'Tanishuv → «Asosiy maqsadingiz?» → {title} ({"ayol" if sex == "female" else "erkak"})', title=f'{title} — {"ayol" if sex == "female" else "erkak"}'))
            n += 1
    for i, (bid, title, plate, symbol, check) in enumerate(BADGES, 1):
        color, color_uz = PLATE[plate]
        out.append(dict(folder=f'1_yutuqlar/{i:02d}_{bid}', group='badge', id=bid, ratio='1:1', prompt=BADGE_STYLE.format(color=color, symbol=symbol), check=f'{color_uz} disk, o‘rtada: {check}; yozuv/raqam yo‘q; fon toza qora', where=f'Natija → Yutuqlar → «{title}»', title=title))
    for i, (lid, title, subject, check) in enumerate(LESSONS, 1):
        out.append(dict(folder=f'2_darslar/{i:02d}_{lid}', group='lesson', id=lid, ratio='1:1', prompt=LESSON_STYLE.format(subject=subject), check=check + '; odam, qo‘l, yozuv yo‘q', where=f'Mashqlar → Darslar → «{title}»', title=title))
    return out


def main():
    if len(sys.argv) < 2:
        sys.exit('chiqish papkasi kerak')
    root = sys.argv[1]
    for s in specs():
        d = os.path.join(root, s['folder'])
        os.makedirs(d, exist_ok=True)
        with open(os.path.join(d, 'prompt.txt'), 'w', encoding='utf-8') as fh:
            fh.write(s['prompt'] + '\n')
        with open(os.path.join(d, 'art.json'), 'w', encoding='utf-8') as fh:
            json.dump({'group': s['group'], 'id': s['id'], 'ratio': s['ratio']}, fh, ensure_ascii=False)
    with open(os.path.join(root, 'specs.json'), 'w', encoding='utf-8') as fh:
        json.dump(specs(), fh, ensure_ascii=False, indent=1)
    print(len(specs()), 'ta topshiriq')


if __name__ == '__main__':
    main()
