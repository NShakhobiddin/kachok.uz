// Mashq qidiruvi: mushak nomi, ruscha/kirillcha va so‘zlashuv nomlari; eng aniq mos kelgani birinchi.
import { describe, expect, it } from 'vitest';
import { shownMuscles } from '../../data/catalog';
import { EXERCISES } from '../../data/exercises';
import { AKA } from '../../data/katalog/aka';
import type { MuscleId } from '../../types';
import { fold, searchExercises } from '../exSearch';

const find = (q: string) => searchExercises(EXERCISES, q, AKA);
/** natijaning birinchi n tasi shu mushaklardan biriga */
const firstAre = (q: string, muscles: MuscleId[], n = 5) => {
  const r = find(q);
  expect(r.length, q).toBeGreaterThanOrEqual(n);
  for (const e of r.slice(0, n)) expect(shownMuscles(e).some((m) => muscles.includes(m)), `${q}: ${e.name}`).toBe(true);
};

describe('fold', () => {
  it('turlicha yozuvlar bir xil ko‘rinishga keladi', () => {
    expect(fold('Кўкрак')).toBe(fold('ko‘krak'));
    expect(fold('елка')).toBe(fold('Yelka'));
    expect(new Set(['biceps', 'bitseps', 'Бицепс', 'biseps'].map(fold)).size).toBe(1);
    expect(fold('O‘tirib-turish')).toBe(fold("o'tirib turish"));
    expect(fold('тяга')).toBe(fold('tyaga'));
  });
});

describe('mashq qidiruvi', () => {
  it('mushak nomi bo‘yicha: o‘zbekcha, ruscha, inglizcha, kirillcha', () => {
    for (const q of ['dumba', 'Думба', 'ягодицы', 'glutes', 'dumba uchun mashqlar', 'dumb']) firstAre(q, ['glutes']);
    for (const q of ['biceps', 'bitseps', 'бицепс']) firstAre(q, ['biceps']);
    for (const q of ['triceps', 'трицепс', 'tritseps']) firstAre(q, ['triceps']);
    for (const q of ['ko‘krak', "ko'krak", 'kokrak', 'кўкрак', 'кукрак', 'grud', 'грудь', 'chest']) firstAre(q, ['chest'], 8);
    for (const q of ['yelka', 'плечи']) firstAre(q, ['frontDelts', 'sideDelts', 'rearDelts']);
    for (const q of ['orqa', 'спина', 'qanot']) firstAre(q, ['lats', 'upperBack', 'traps']);
    for (const q of ['press', 'пресс', 'qorin']) firstAre(q, ['abs', 'obliques', 'lowerBack']);
    for (const q of ['oyoq', 'ноги']) firstAre(q, ['quads', 'hamstrings', 'calves', 'adductors']);
    for (const q of ['boldir', 'икры']) firstAre(q, ['calves'], 2);
    firstAre('bel', ['lowerBack'], 2);
  });
  it('harakatning ruscha nomi', () => {
    for (const q of ['приседания', 'приседаний', 'prised']) expect(find(q).slice(0, 5).every((e) => /squat/i.test(e.en)), q).toBe(true);
    for (const [q, re] of [['становая тяга', /deadlift/i], ['подтягивания', /(pull|chin).?up/i], ['отжимания', /push.?up|dip/i], ['выпады', /lunge|split squat/i], ['планка', /plank/i], ['жим лежа', /press/i], ['махи', /raise|swing/i], ['скручивания', /crunch|sit.?up|twist/i]] as const) {
      expect(find(q).length, q).toBeGreaterThan(0);
      expect(`${find(q)[0].name} ${find(q)[0].en}`, q).toMatch(re);
    }
  });
  it('aniq nom har doim birinchi, bir necha so‘z — hammasi mos kelishi kerak', () => {
    for (const e of EXERCISES) expect(find(e.name).some((x, i) => i < 3 && fold(x.name) === fold(e.name)), e.name).toBe(true);
    const r = find('dumba gantel');
    expect(r.length).toBeGreaterThan(0);
    for (const e of r) expect(shownMuscles(e).includes('glutes'), e.name).toBe(true);
  });
  it('nomi bo‘yicha oldin topilganlar yo‘qolmaydi', () => {
    const old = (s: string) => s.toLowerCase().replace(/[‘’ʻʼ`']/g, '');
    for (const q of ['tortish', 'shtanga', 'qiya', 'ko‘tarish', 'smit', 'planka', 'hamla', 'curl', 'press', 'bosh', 'gantel']) {
      const got = new Set(find(q).map((e) => e.id));
      for (const e of EXERCISES) if (old(`${e.name} ${e.en}`).includes(old(q))) expect(got.has(e.id), `${q}: ${e.name}`).toBe(true);
    }
  });
  it('bo‘sh so‘rov ro‘yxatni o‘zgartirmaydi, ma’nosiz so‘rov hech narsa topmaydi', () => {
    expect(find('')).toBe(EXERCISES);
    expect(find('   ')).toBe(EXERCISES);
    expect(find('???')).toEqual([]);
    expect(find('qwrtzp')).toEqual([]);
  });
});
