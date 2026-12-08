// Haftalik dasturni PDF ga eksport qilish (zalga chop etib olib borish uchun).
import { EXERCISE_MAP } from '../data/exercises';
import { GROUPS, GROUP_ORDER, WEEKLY_TARGET } from '../data/catalog';
import { DAYS, fmtDate } from '../lib/date';
import { saveFile } from '../lib/download';
import type { Profile, Program, WorkoutLog } from '../types';
import { mealPlan, nutritionPlan } from './nutrition';
import { rotateLinear, weeklyVolume } from './program';
import { mesoPerWeek, mesoState } from './meso';
import { blockWeek, METHOD_INFO } from './methods';

/**
 * Standart PDF shriftlari (WinAnsi) bilan ishlaydi — maxsus belgilarni almashtiramiz.
 * O‘ va g‘ dagi tutuq (‘) va ’ WinAnsi'da bor, helvetica ularni to'g'ri chizadi — ilovadagidek qoldiriladi.
 */
export function pdfText(s: string): string {
  return s
    .replace(/[ʻ`]/g, '‘')
    .replace(/ʼ/g, '’')
    .replace(/[«»“”]/g, '"')
    .replace(/[–—]/g, '-')
    .replace(/×/g, 'x')
    .replace(/≈/g, '~')
    .replace(/…/g, '...')
    .replace(/•/g, '-')
    .replace(/[^\x20-\x7E\xA0-\xFF\n\u2018\u2019]/g, '');
}

const GOALS: Record<Profile['goal'], string> = {
  fatLoss: 'Ozish (yog‘ yoqish)',
  muscle: 'Mushak massasi',
  strength: 'Kuch',
  recomp: 'Rekompozitsiya',
  health: 'Sog‘liq va tonus',
};

type RGB = [number, number, number];
const INK: RGB = [11, 14, 18];
const BLUE: RGB = [58, 116, 255];
const GREEN: RGB = [37, 165, 101];
const MUTED: RGB = [110, 120, 135];

export async function exportProgramPdf(program: Program, profile: Profile, kcalAdjust = 0, logs: WorkoutLog[] = [], tdee?: number): Promise<void> {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')]);
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 14;
  const T = (s: string) => pdfText(s);
  const ms = mesoState(program, logs, profile.level, mesoPerWeek(program, profile));
  const week = ms.absWeek + 1;
  const meso = ms.week + 1;
  const bw = blockWeek(ms.week, program.mesoWeeks);

  // Sarlavha
  doc.setFillColor(...INK);
  doc.rect(0, 0, W, 46, 'F');
  // GYMbos logotipi: lime tugma ichida GYM (shtanga disklari bilan) + bos
  doc.setFillColor(157, 185, 59);
  doc.roundedRect(M, 7.9, 34, 11, 5.5, 5.5, 'F');
  doc.setFillColor(212, 250, 80);
  doc.roundedRect(M, 7.2, 34, 11, 5.5, 5.5, 'F');
  doc.setFillColor(11, 11, 12);
  for (const [x, h] of [
    [M + 3.6, 3.6],
    [M + 5, 6],
    [M + 28.4, 6],
    [M + 29.8, 3.6],
  ] as const)
    doc.roundedRect(x, 12.7 - h / 2, 0.75, h, 0.35, 0.35, 'F');
  doc.setTextColor(11, 11, 12);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(19);
  doc.text('GYM', M + 17, 15.6, { align: 'center' });
  doc.setTextColor(242, 242, 238);
  doc.text('bos', M + 36.2, 15.6);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.text(T('Haftalik mashq dasturi'), M, 28);
  doc.setFontSize(9);
  doc.setTextColor(190, 198, 208);
  doc.text(T(`${profile.name || 'Sportchi'} · ${GOALS[profile.goal]} · ${METHOD_INFO[program.method ?? 'hypertrophy'].name} · ${week}-hafta (blok: ${meso}/${program.mesoWeeks})`), M, 35);
  doc.text(T(`Tuzilgan: ${fmtDate(new Date(), true)} · GYMbos`), M, 40.5);

  let y = 54;
  doc.setTextColor(...INK);
  doc.setFontSize(9);
  doc.setTextColor(...MUTED);
  const intro = doc.splitTextToSize(
    T(
      'Har bir setdan keyin vazn va takrorni katakka yozing (masalan 60x10). RIR — setdan keyin yana necha marta qila olishingiz. Barcha setlarda yuqori takrorga yetsangiz, keyingi safar vaznni oshiring.' +
        (program.method === 'strength' ? ' @% — bir martalik maksimumingiz (1RM) dan foiz; har hafta oshadi.' : '') +
        (program.method === 'linear' ? ' "+kg" — barcha takrorlar bajarilsa, keyingi safar: oyoq +5 kg, yuqori tana +2.5 kg.' : ''),
    ),
    W - 2 * M,
  );
  doc.text(intro, M, y);
  y += intro.length * 4 + 3;

  // chiziqli A/B: shu haftaning navbati (A-B-A yoki B-A-B)
  const days = program.days.map((d) => rotateLinear(program, d, ms.absWeek)).sort((a, b) => a.weekday - b.weekday);
  for (const d of days) {
    // kuch blokidagi set soni — ilova bilan bir xil: blok rejasi, lekin dasturdagi (vaqtga moslangan) sondan oshmaydi
    const setsOf = (pe: (typeof d.exercises)[number]) => (pe.scheme === 'block' ? Math.min(bw.sets, Math.max(2, pe.sets)) : pe.sets);
    const maxSets = Math.max(3, ...d.exercises.map(setsOf));
    const setCols = Array.from({ length: Math.min(5, maxSets) }, (_, i) => String(i + 1));
    if (y > H - 60) {
      doc.addPage();
      y = M;
    }
    doc.setFillColor(...BLUE);
    doc.rect(M, y, 2.2, 9, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(...INK);
    doc.text(T(`${DAYS[d.weekday]} — ${d.title}`), M + 5, y + 4.2);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...MUTED);
    doc.text(T(`${d.focus} · ~${d.estMin} daqiqa · razminka 5–8 daqiqa`), M + 5, y + 8.6);
    y += 11;
    autoTable(doc, {
      startY: y,
      margin: { left: M, right: M },
      head: [['#', 'Mashq', 'Set x takror', 'RIR', 'Dam', ...setCols]],
      body: d.exercises.map((pe, i) => {
        const ex = EXERCISE_MAP[pe.exerciseId];
        return [
          String(i + 1),
          T(`${ex?.name ?? pe.exerciseId}\n${ex?.en ?? ''}`),
          T(
            pe.scheme === 'block'
              ? `${setsOf(pe)} x ${bw.reps} @${Math.round(bw.pct * 100)}%`
              : pe.scheme === 'linear'
                ? `${pe.sets} x ${pe.repMin} +kg`
                : `${pe.sets} x ${pe.repMin === pe.repMax ? pe.repMin : `${pe.repMin}-${pe.repMax}`}${ex?.timed ? ' s' : ''}`,
          ),
          pe.scheme === 'block' ? '—' : String(pe.rir),
          `${String(Math.round((pe.restSec / 60) * 10) / 10).replace('.', ',')}'`,
          ...setCols.map((_, k) => (k < setsOf(pe) ? '' : '—')),
        ];
      }),
      theme: 'grid',
      styles: { font: 'helvetica', fontSize: 8.5, cellPadding: 1.8, lineColor: [220, 224, 230], lineWidth: 0.2, textColor: INK, valign: 'middle' },
      headStyles: { fillColor: INK, textColor: [255, 255, 255], fontStyle: 'bold' },
      columnStyles: {
        0: { cellWidth: 7, halign: 'center' },
        1: { cellWidth: 62 },
        2: { cellWidth: 22, halign: 'center' },
        3: { cellWidth: 10, halign: 'center' },
        4: { cellWidth: 11, halign: 'center' },
      },
      didParseCell: (data) => {
        if (data.section === 'body' && data.column.index === 1) data.cell.styles.fontStyle = 'bold';
      },
    });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    y = (doc as any).lastAutoTable.finalY + 8;
  }

  // Haftalik hajm
  doc.addPage();
  y = M;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(...INK);
  doc.text(T('Haftalik hajm (mushak guruhlari bo‘yicha)'), M, y + 4);
  y += 8;
  const vol = weeklyVolume(program);
  autoTable(doc, {
    startY: y,
    margin: { left: M, right: M },
    head: [['Mushak guruhi', 'Setlar / hafta', 'Tavsiya', 'Holat']],
    body: GROUP_ORDER.map((g) => {
      const v = Math.round(vol[g] * 10) / 10;
      const [lo, hi] = WEEKLY_TARGET[g];
      const st = v < lo * 0.7 ? 'Kam' : v > hi ? 'Ko‘p' : 'Me’yorda';
      return [T(GROUPS[g].name), String(v), `${lo}-${hi}`, T(st)];
    }),
    theme: 'striped',
    styles: { fontSize: 9, textColor: INK },
    headStyles: { fillColor: BLUE },
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  y = (doc as any).lastAutoTable.finalY + 10;

  // Ovqatlanish
  const np = nutritionPlan(profile, kcalAdjust, tdee);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(T('Kunlik ovqatlanish'), M, y);
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(T(`${np.kcal} kkal · oqsil ${np.protein} g · yog‘ ${np.fat} g · uglevod ${np.carbs} g · tola ${np.fiber}+ g · suv ${np.waterL} L (+${np.waterTrainingL} L mashq kuni)`), M, y);
  y += 4;
  const meals = mealPlan(np, profile.dietPrefs);
  autoTable(doc, {
    startY: y + 2,
    margin: { left: M, right: M },
    head: [['Mahal', 'Mahsulotlar', 'kkal', 'O / Y / U']],
    body: meals.map((m) => [T(`${m.name}\n${m.time}`), T(m.items.map((i) => `${i.food.name} — ${i.label}`).join('\n')), String(m.kcal), `${m.p} / ${m.f} / ${m.c}`]),
    theme: 'grid',
    styles: { fontSize: 8.5, textColor: INK, lineColor: [220, 224, 230], lineWidth: 0.2 },
    headStyles: { fillColor: GREEN },
    columnStyles: { 0: { cellWidth: 32, fontStyle: 'bold' }, 2: { cellWidth: 14, halign: 'center' }, 3: { cellWidth: 24, halign: 'center' } },
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  y = (doc as any).lastAutoTable.finalY + 10;

  // Qoidalar
  if (y > H - 70) {
    doc.addPage();
    y = M;
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(T('Asosiy qoidalar'), M, y);
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  const rules = [
    'Razminka: 5 daqiqa yengil kardio + birinchi mashqda 2–3 ta yengil isinish seti (40%, 60%, 80%).',
    'Progressiya: barcha setlarda yuqori takrorga yetsangiz — keyingi safar vaznni 2.5–5% oshiring.',
    'RIR 2 — setni yana 2 marta qila oladigan holatda tugatish. Har setni "muvaffaqiyatsizlik"gacha olib borish shart emas.',
    program.method === 'strength'
      ? `Har ${program.mesoWeeks}-haftada yengillashtirish (deload): asosiy mashqlar 3×5, eng og‘ir vazningizning (1 marta) 65%i, qolganlarida setlar ~2 baravar kam, vazn ~15% yengil, 4+ takror zaxira bilan.`
      : `Har ${program.mesoWeeks}-haftada yengillashtirish (deload): setlar ~2 baravar kam, vazn ~15% yengil, 4+ takror zaxira bilan.`,
    'O‘tkir og‘riq — darhol to‘xtang. Mushak charchog‘i normal, bo‘g‘imdagi og‘riq normal emas.',
    'Uyqu 7–9 soat, oqsil har mahalda ~0.4 g/kg — mushak dam olishda o‘sadi.',
  ];
  for (const r of rules) {
    const lines = doc.splitTextToSize(T('• ' + r), W - 2 * M);
    doc.text(lines, M, y);
    y += lines.length * 4.6 + 1;
  }

  // Altbilgi
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFontSize(7.5);
    doc.setTextColor(...MUTED);
    doc.text(T(`GYMbos · ${i}/${pages} · Tavsiyalar ACSM 2026, ISSN, WHO 2020 manbalariga asoslangan. Tibbiy maslahat o‘rnini bosmaydi.`), M, H - 7);
  }

  const name = `kachok-dastur-${new Date().toISOString().slice(0, 10)}.pdf`;
  await saveFile(name, doc.output('blob'));
}
