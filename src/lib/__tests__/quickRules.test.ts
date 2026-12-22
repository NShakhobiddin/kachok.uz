import { describe, expect, it } from 'vitest';
import { EQUIPMENT } from '../../data/catalog';
import { CATALOG_ON } from '../../data/katalog';
import { riskOf } from '../../data/safety';
import { HEAD_DOWN, IMPACT, INTENSE, SPINE_BEND, allowed, riskyForPain, tooHard } from '../../engine/rules';
import type { EquipmentId, Injury, Level } from '../../types';
import { FOCI, quickPick, type QuickOpts } from '../quick';

const ALL = EQUIPMENT.map((e) => e.id);
const KITS: Record<string, EquipmentId[]> = { zal: ALL, gantel: ['dumbbells'], jihozsiz: [], turnik: ['pullupBar'], lenta: ['bands', 'miniBand'] };
const INJ: Injury[][] = [[], ['lowerBack'], ['knee'], ['shoulder'], ['wrist'], ['elbow'], ['neck'], ['hip'], ['knee', 'lowerBack'], ['shoulder', 'wrist']];
const FLAGS: string[][] = [[], ['0'], ['1', '2'], ['3', '4'], ['5'], ['6']];
/** har og'riq alohida, har sog'liq javobi alohida va ikkalasi birga (hamma juftlik emas — test tez tugasin) */
const WHO: { injuries: Injury[]; healthFlags: string[] }[] = [
  ...INJ.map((injuries) => ({ injuries, healthFlags: [] })),
  ...FLAGS.slice(1).map((healthFlags) => ({ injuries: [], healthFlags })),
  { injuries: ['knee'], healthFlags: ['0'] },
  { injuries: ['lowerBack', 'shoulder'], healthFlags: ['5', '0'] },
];
const LEVELS: Level[] = ['beginner', 'intermediate', 'advanced'];
const ids = (o: QuickOpts) => quickPick(o).items.map((x) => x.ex.id);

describe('«Tez mashg‘ulot» — umumiy qoidalar (engine/rules.ts)', () => {
  it('hamma qism × vaqt × jihoz × og‘riq × sog‘liq × daraja: mos kelmaydigan mashq chiqmaydi, takror yo‘q, og‘ir shtanga chegarada', () => {
    const bad: string[] = [];
    for (const focus of FOCI)
      for (const minutes of [15, 60])
        for (const [kit, equipment] of Object.entries(KITS))
          for (const { injuries, healthFlags } of WHO)
            for (const level of LEVELS)
              for (const shift of [0, 2]) {
                const p = quickPick({ focus, minutes, equipment, injuries, healthFlags, level, shift });
                const at = `${focus} ${minutes} ${kit} [${injuries}] [${healthFlags}] ${level} ${shift}`;
                const list = p.items.map((x) => x.ex);
                if (new Set(list).size !== list.length) bad.push(`${at}: takror`);
                for (const ex of list) {
                  if (!allowed(ex, { injuries, healthFlags })) bad.push(`${at}: ${ex.id} mos emas`);
                  if (tooHard(ex, level)) bad.push(`${at}: ${ex.id} darajadan qiyin`);
                  if (riskyForPain(ex, { injuries })) bad.push(`${at}: ${ex.id} og‘riqqa xavfli`);
                  if (ex.pattern === 'cardio' || ex.pattern === 'mobility' || ex.kind === 'stretch') bad.push(`${at}: ${ex.id} kuch mashqi emas`);
                }
                if (list.filter((ex) => (riskOf(ex) ?? 1) >= 3).length > (minutes <= 30 ? 1 : 2)) bad.push(`${at}: og‘ir shtanga ko‘p`);
              }
    expect(bad.slice(0, 20)).toEqual([]);
  });
  it('har qanday og‘riq va sog‘liq holatida ham butun tana mashg‘uloti chiqadi', () => {
    for (const [kit, equipment] of Object.entries(KITS))
      for (const { injuries, healthFlags } of WHO)
        for (const level of LEVELS) expect(ids({ focus: 'full', minutes: 30, equipment, injuries, healthFlags, level }).length, `${kit} [${injuries}] [${healthFlags}] ${level}`).toBeGreaterThanOrEqual(3);
  });
  it('«Orqa»da tortish: zal, gantel, turnik va lentada — yelka ko‘tarish yoki yuk ko‘tarib yurish emas', () => {
    for (const kit of CATALOG_ON ? ['zal', 'gantel', 'turnik', 'lenta'] : ['zal', 'turnik'])
      for (const level of LEVELS)
        for (const shift of [0, 1, 2]) {
          const back = quickPick({ focus: 'full', minutes: 30, equipment: KITS[kit], level, shift }).items.find((x) => x.group === 'Orqa');
          expect(['hPull', 'vPull'], `${kit} ${level} ${shift}: ${back?.ex.id}`).toContain(back?.ex.pattern);
        }
  });
  it('«Qo‘l» jihozsiz va turnikda ham to‘liq: tor otjimaniya va teskari tortilish kiradi; zalda — avvalgidek yakkalovchi mashqlar', () => {
    if (!CATALOG_ON) return;
    for (const level of LEVELS) {
      for (const kit of ['jihozsiz', 'turnik', 'lenta']) expect(ids({ focus: 'arms', minutes: 30, equipment: KITS[kit], level }).length, `${kit} ${level}`).toBeGreaterThanOrEqual(4);
      expect(quickPick({ focus: 'arms', minutes: 60, equipment: ALL, level }).items.every((x) => x.ex.pattern === 'biceps' || x.ex.pattern === 'triceps'), level).toBe(true);
    }
    expect(ids({ focus: 'arms', minutes: 30, equipment: ['pullupBar'], level: 'intermediate' })).toContain('chin-up');
  });
  it('gantel bor bo‘lsa yelkaga gantel jimi chiqadi, pike otjimaniya emas', () => {
    if (!CATALOG_ON) return;
    for (const level of LEVELS) {
      const sh = quickPick({ focus: 'upper', minutes: 30, equipment: KITS.gantel, level }).items.find((x) => x.group === 'Yelka');
      expect(sh?.ex.equipment, `${level}: ${sh?.ex.id}`).toContain('dumbbells');
    }
  });
  it('30 daqiqalik butun tana: bir xil harakat ikki marta kelmaydi', () => {
    for (const [kit, equipment] of Object.entries(KITS))
      for (const level of LEVELS)
        for (const shift of [0, 1, 2, 3]) {
          const pats = quickPick({ focus: 'full', minutes: 30, equipment, level, shift }).items.map((x) => x.ex.pattern);
          expect(new Set(pats).size, `${kit} ${level} ${shift}: ${pats}`).toBe(pats.length);
        }
  });
  it('boshlovchi: zalda shtanga bilan boshlamaydi; jihozsiz — oddiy o‘tirishdan', () => {
    const gym = quickPick({ focus: 'full', minutes: 60, equipment: ALL, level: 'beginner' }).items.map((x) => x.ex);
    expect(gym.every((ex) => (riskOf(ex) ?? 1) < 3 && ex.level < 3)).toBe(true);
    expect(ids({ focus: 'full', minutes: 30, equipment: [], level: 'beginner' })[0]).toBe('bw-squat');
    // turnikda avval sekin tushib tortilish: to'liq tortilish — keyingi bosqich
    if (CATALOG_ON) expect(ids({ focus: 'full', minutes: 30, equipment: ['pullupBar'], level: 'beginner' })).toContain('negative-pull-ups');
  });
  it('bel og‘risa: umurtqani bukish-burash mashqlari va shtangali egilish yo‘q; yurak yoki bosimda sakrash va bosh pastga yo‘q', () => {
    for (const equipment of Object.values(KITS))
      for (const focus of FOCI)
        for (const shift of [0, 1, 2, 3]) {
          for (const id of ids({ focus, minutes: 60, equipment, injuries: ['lowerBack'], level: 'advanced', shift })) expect(SPINE_BEND.has(id) || ['deadlift', 'rdl', 'back-squat', 'barbell-row'].includes(id), id).toBe(false);
          for (const id of ids({ focus, minutes: 60, equipment, healthFlags: ['0'], level: 'advanced', shift })) expect(IMPACT.has(id) || INTENSE.has(id) || HEAD_DOWN.has(id), id).toBe(false);
        }
  });
});
