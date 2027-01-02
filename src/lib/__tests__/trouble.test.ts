import { describe, expect, it } from 'vitest';
import { EQUIPMENT_PRESETS } from '../../data/catalog';
import { EXERCISE_MAP, EXERCISES } from '../../data/exercises';
import { generateProgram, hasEquipment } from '../../engine/program';
import { allowed } from '../../engine/rules';
import type { ExerciseLog, Profile } from '../../types';
import { busySwaps, fitMinutes, leftMinutes, nextOpen, parseTrouble, toolName } from '../trouble';

const p = { name: 'A', sex: 'male', age: 27, heightCm: 178, weightKg: 80, goal: 'muscle', level: 'intermediate', daysPerWeek: 3, sessionMin: 60, trainingDays: [0, 2, 4], equipment: EQUIPMENT_PRESETS[0].items, injuries: [], focus: [], activity: 'light', healthFlags: [] } as unknown as Profile;
const day = generateProgram(p).days[0];
const logs = (done: number[] = []): ExerciseLog[] => day.exercises.map((e, i) => ({ exerciseId: e.exerciseId, sets: Array.from({ length: e.sets }, (_, j) => ({ kg: 20, reps: 8, done: j < (done[i] ?? 0) })) }));
const openSets = (l: ExerciseLog[]) => l.reduce((a, e) => a + e.sets.filter((s) => !s.done).length, 0);

describe('«Nima bo‘ldi?»: gapni tushunish', () => {
  it.each([
    ['joyi band', 'busy'],
    ['skameyka band ekan', 'busy'],
    ['navbat ko‘p', 'busy'],
    ['trenajyor buzilgan', 'busy'],
    ['bu yerda shtanga yo‘q', 'busy'],
    ['10 daqiqadan beri kutyapman', 'busy'],
    ['vaqtim kam', 'time'],
    ['shoshilyapman', 'time'],
    ['tezroq ketishim kerak', 'time'],
    ['yelkam og‘riyapti', 'pain'],
    ['belimda og‘riq bor', 'pain'],
    ['og‘riyapti', 'pain'],
    ['juda og‘ir', 'heavy'],
    ['ko‘tarolmayapman', 'heavy'],
    ['charchadim', 'heavy'],
    ['qila olmayapman', 'heavy'],
    ['ko‘kragim og‘riyapti', 'alarm'],
    ['boshim aylanyapti', 'alarm'],
    ['ob-havo yaxshi', null],
  ] as const)('%s → %s', (text, kind) => expect(parseTrouble(text).kind).toBe(kind));
  it('daqiqa aytilsa — shu daqiqa; og‘riq vaqtdan ustun', () => {
    expect(parseTrouble('15 daqiqam qoldi')).toEqual({ kind: 'time', minutes: 15 });
    expect(parseTrouble('yarim soatim bor')).toEqual({ kind: 'time', minutes: 30 });
    expect(parseTrouble('10 daqiqam qoldi, yelkam og‘riyapti').kind).toBe('pain');
  });
});

describe('Joyi band: o‘rniga uchta mashq', () => {
  it('hamma mashqda: jihozi bor, shu odamga mos, bugungi ro‘yxatda yo‘q, asosiy mushagi bir xil', () => {
    for (const ex of EXERCISES.filter((e) => !e.lib && !e.kind && e.pattern !== 'mobility' && e.pattern !== 'cardio' && hasEquipment(e, p.equipment))) {
      const list = busySwaps(ex.id, p, [ex.id, 'db-row']);
      expect(list.length, ex.id).toBeLessThanOrEqual(3);
      expect(new Set(list).size).toBe(list.length);
      for (const e of list) expect([ex.id, e.id, hasEquipment(e, p.equipment), allowed(e, p), e.id === 'db-row']).toEqual([ex.id, e.id, true, true, false]);
    }
  });
  it('shtanga band — shtangasiz va har xil jihozda', () => {
    const list = busySwaps('bench-press', p, ['bench-press']);
    expect(list).toHaveLength(3);
    for (const e of list) expect(e.equipment).not.toContain('barbell');
    expect(new Set(list.map(toolName)).size).toBe(3);
  });
});

describe('Vaqtim kam: qolganini sig‘dirish', () => {
  it('bajarilgan setlar qoladi, vaqt sig‘adi, ko‘p bo‘g‘imli mashqlar oxirigacha turadi', () => {
    for (const done of [[], [1], [3, 1], [3, 4, 3]])
      for (const m of [10, 15, 20, 30, 45]) {
        const before = logs(done);
        const f = fitMinutes(before, day.exercises, m);
        const n = (l: ExerciseLog[]) => l.flatMap((e) => e.sets).filter((s) => s.done).length;
        expect(n(f.exercises)).toBe(n(before));
        expect(f.open).toBeGreaterThanOrEqual(1);
        expect(f.minutes).toBe(
          leftMinutes(f.exercises, f.plan),
        );
        if (leftMinutes(before, day.exercises) > m) for (const x of f.plan) expect(x.restSec).toBeLessThanOrEqual(x.repMax <= 6 ? 120 : 90);
        if (m >= 15) expect(f.minutes, `${done} ${m}`).toBeLessThanOrEqual(m);
        expect(f.sets).toBe(openSets(f.exercises));
        expect(f.exercises.map((e) => e.exerciseId)).toEqual(f.keep.map((i) => before[i].exerciseId));
        // tushib qolgani bo'lsa — qolgan yakkalovchi mashq yo'q yoki tushganlarning hammasi yakkalovchi
        const iso = (id: string) => EXERCISE_MAP[id].mechanics !== 'compound';
        if (f.gone.some((id) => !iso(id))) expect(f.exercises.filter((e) => iso(e.exerciseId) && !e.sets.some((s) => s.done))).toEqual([]);
      }
  });
  it('isinish o‘tkazib yuborilgan bo‘lsa — 15 daqiqaga kamida 2 ta mashq sig‘adi', () => {
    expect(leftMinutes(logs(), day.exercises) - leftMinutes(logs(), day.exercises, true)).toBe(8);
    const f = fitMinutes(logs(), day.exercises, 15, 0, true);
    expect(f.open).toBeGreaterThanOrEqual(2);
    // vaqt bekor ketmaydi: yana bitta set sig'maydi
    expect(f.minutes).toBeGreaterThanOrEqual(13);
  });
  it('hozir turgan mashq tushib qolmaydi', () => {
    for (let i = 0; i < day.exercises.length; i++) for (const m of [5, 10, 15, 20]) expect(fitMinutes(logs(), day.exercises, m, i).keep, `${i} ${m}`).toContain(i);
  });
  it('asl ro‘yxat o‘zgarmaydi; vaqt yetsa — hech narsa kamaymaydi', () => {
    const before = logs();
    const copy = structuredClone(before);
    fitMinutes(before, day.exercises, 10);
    expect(before).toEqual(copy);
    const all = fitMinutes(before, day.exercises, 200);
    expect([openSets(all.exercises), all.plan]).toEqual([openSets(before), day.exercises]);
  });
  it('keyingi bajarilmagan mashq', () => {
    expect(nextOpen(logs(), 0)).toBe(1);
    expect(nextOpen(logs(), day.exercises.length - 1)).toBe(0);
    expect(nextOpen(logs(day.exercises.map((e, i) => (i === 2 ? 0 : e.sets))), 2)).toBeNull();
  });
});
