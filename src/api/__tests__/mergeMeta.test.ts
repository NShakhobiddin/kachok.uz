import { describe, expect, it } from 'vitest';
import { mergeMeta } from '../sync';

// Suv/cho'zilish — hisoblagich: ikki qurilmadagi (yoki bot + ilova) qo'shilgan miqdorlar yo'qolmasligi kerak
describe('mergeMeta: hisoblagichlar', () => {
  const d = '2026-12-10';
  it('ikkala tomonda bir xil +250 — jamlanadi (1000, 750 emas)', () => {
    const out = mergeMeta({ water: { [d]: 750 } }, { water: { [d]: 750 } }, { water: { [d]: 500 } }, false);
    expect(out.water).toEqual({ [d]: 1000 });
  });
  it('ikkala qurilma kunning birinchi stakanini qo‘shdi — 500', () => {
    const out = mergeMeta({ water: { [d]: 250 } }, { water: { [d]: 250 } }, { water: {} }, false);
    expect(out.water).toEqual({ [d]: 500 });
  });
  it('faqat bir tomonda o‘zgargan — o‘sha qoladi', () => {
    expect(mergeMeta({ water: { [d]: 500 } }, { water: { [d]: 750 } }, { water: { [d]: 500 } }, false).water).toEqual({ [d]: 750 });
    expect(mergeMeta({ water: { [d]: 750 } }, { water: { [d]: 500 } }, { water: { [d]: 500 } }, false).water).toEqual({ [d]: 750 });
  });
  it('olib tashlash ham hisobga olinadi', () => {
    // qurilmada bitta stakan olib tashlandi, serverda o'zgarmagan
    expect(mergeMeta({ water: { [d]: 750 } }, { water: { [d]: 500 } }, { water: { [d]: 750 } }, false).water).toEqual({ [d]: 500 });
  });
  it('takror birlashtirish (asos yangilangach) ikki marta qo‘shmaydi', () => {
    const first = mergeMeta({ water: { [d]: 750 } }, { water: { [d]: 750 } }, { water: { [d]: 500 } }, false);
    // asos endi serverdagi 750; qurilmada 1000 — qayta birlashtirish 1000 ni o'zgartirmaydi
    expect(mergeMeta({ water: { [d]: 750 } }, first as Record<string, unknown>, { water: { [d]: 750 } }, false).water).toEqual({ [d]: 1000 });
  });
  it('asos yo‘q — kattasi (jamlanmaydi)', () => {
    expect(mergeMeta({ water: { [d]: 500 } }, { water: { [d]: 250 } }, undefined, false).water).toEqual({ [d]: 500 });
  });
});

// O'z to'plamlari — har to'plam alohida kalit: ikki qurilmadagi yangilari qo'shiladi, o'chirilgani qaytib kelmaydi
describe('mergeMeta: o‘z to‘plamlari', () => {
  const set = (title: string, n = 1) => ({ id: title, title, exercises: Array.from({ length: n }, () => ({ exerciseId: 'bw-squat', sets: 3, repMin: 10, repMax: 12, rir: 2, restSec: 60 })), createdAt: 'x', updatedAt: 'x' });
  it('ikki qurilmada tuzilgan har xil to‘plamlar — ikkalasi ham qoladi', () => {
    const out = mergeMeta({ myRoutines: { a: set('a'), b: set('b') } }, { myRoutines: { a: set('a'), c: set('c') } }, { myRoutines: { a: set('a') } }, false);
    expect(Object.keys(out.myRoutines as object).sort()).toEqual(['a', 'b', 'c']);
  });
  it('bir qurilmada o‘chirilgan to‘plam boshqasidan qaytib kelmaydi', () => {
    const base = { myRoutines: { a: set('a'), b: set('b') } };
    // qurilmada «a» o'chirildi, serverda «c» qo'shildi
    const out = mergeMeta({ myRoutines: { a: set('a'), b: set('b'), c: set('c') } }, { myRoutines: { b: set('b') } }, base, false);
    expect(Object.keys(out.myRoutines as object).sort()).toEqual(['b', 'c']);
  });
  it('bir to‘plam bir tomonda tahrirlangan — tahrir qoladi; ikkala tomonda — tanlangan tomon', () => {
    const base = { myRoutines: { a: set('a') } };
    expect((mergeMeta(base, { myRoutines: { a: set('a', 3) } }, base, false).myRoutines as Record<string, { exercises: unknown[] }>).a.exercises).toHaveLength(3);
    expect((mergeMeta({ myRoutines: { a: set('a', 2) } }, base, base, true).myRoutines as Record<string, { exercises: unknown[] }>).a.exercises).toHaveLength(2);
    const both = (localWins: boolean) => (mergeMeta({ myRoutines: { a: set('a', 2) } }, { myRoutines: { a: set('a', 3) } }, base, localWins).myRoutines as Record<string, { exercises: unknown[] }>).a.exercises.length;
    expect(both(true)).toBe(3);
    expect(both(false)).toBe(2);
  });
  it('eski mijoz (serverda kalit yo‘q) — qurilmadagi to‘plamlar yo‘qolmaydi', () => {
    expect(mergeMeta({ water: {} }, { myRoutines: { a: set('a') } }, { water: {} }, false).myRoutines).toEqual({ a: set('a') });
  });
});

// Bozorlik: er-xotin yoki ikki qurilma bir ro'yxatdan belgilaydi — belgilar qo'shiladi
describe('mergeMeta: bozorlik', () => {
  const shop = (o: object) => ({ shopping: { days: 7, people: 1, pick: {}, got: [], own: {}, ...o } });
  type Out = { people: number; got: string[]; own: Record<string, string> };
  it('ikki qurilmadagi belgilar va o‘z yozuvlari yo‘qolmaydi', () => {
    const s = mergeMeta(shop({ got: ['egg'], people: 2, own: { x2: 'Tuz' } }), shop({ got: ['non'], own: { x1: 'Choy' } }), shop({}), false).shopping as Out;
    expect([...s.got].sort()).toEqual(['egg', 'non']);
    expect(s.people).toBe(2);
    expect(s.own).toEqual({ x1: 'Choy', x2: 'Tuz' });
  });
  it('bir tomonda olib tashlangan belgi va yozuv qaytib kelmaydi', () => {
    const base = shop({ got: ['egg', 'rice'], own: { x1: 'Choy', x2: 'Tuz' } });
    const s = mergeMeta(shop({ got: ['egg', 'rice', 'non'], own: { x1: 'Choy', x2: 'Tuz', x3: 'Un' } }), shop({ got: ['rice'], own: { x2: 'Tuz' } }), base, true).shopping as Out;
    expect([...s.got].sort()).toEqual(['non', 'rice']);
    expect(s.own).toEqual({ x2: 'Tuz', x3: 'Un' });
  });
});
