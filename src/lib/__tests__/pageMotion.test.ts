import { describe, expect, it } from 'vitest';
import { flip, planMove, type Step } from '../pageMotion';

const at = (url: string) => {
  const [pathname, q] = url.split('?');
  return { pathname, search: q ? `?${q}` : '' };
};
const plan = (from: string, to: string, type: Step['type'] = 'PUSH', seg?: 1 | -1) => planMove({ from: at(from), to: at(to), type, seg });

describe('sahifa o‘tishining turi', () => {
  it('pastki menyu — yumshoq almashish', () => {
    expect(plan('/', '/library')).toMatchObject({ kind: 'tab', dir: 1 });
    expect(plan('/progress', '/nutrition?tab=foods')).toMatchObject({ kind: 'tab', dir: -1 });
  });
  it('karta — sahifa ochiladi, orqaga — yig‘iladi', () => {
    for (const [a, b] of [['/library', '/routine/x'], ['/', '/exercise/bench'], ['/progress', '/friends'], ['/routine/x', '/exercise/bench'], ['/exercise/a', '/exercise/b']]) {
      expect(plan(a, b), `${a} → ${b}`).toEqual({ kind: 'page', rev: false, dir: 1 });
      expect(flip(plan(a, b)!)).toEqual({ kind: 'page', rev: true, dir: -1 });
    }
  });
  it('Mashqlar ichidagi oynalar ham karta kabi ochiladi, filtri esa yo‘q', () => {
    expect(plan('/library', '/library?tab=sets&set=strength')).toMatchObject({ kind: 'page' });
    expect(plan('/library', '/library?tab=map')).toMatchObject({ kind: 'page' });
    expect(plan('/library', '/library?tab=all')).toMatchObject({ kind: 'page' });
    expect(plan('/library?tab=all', '/library?set=strength')).toMatchObject({ kind: 'page' });
    expect(plan('/progress', '/lessons')).toMatchObject({ kind: 'page' });
    expect(plan('/library?set=strength', '/library?set=strength&more=1', 'REPLACE')).toBeNull();
    expect(plan('/muscles/chest', '/muscles/chest?at=gym', 'PUSH')).toBeNull();
  });
  it('ichki bo‘lim — tugma tomoniga', () => {
    expect(plan('/nutrition?tab=diary', '/nutrition?tab=plan', 'PUSH', 1)).toEqual({ kind: 'seg', rev: false, dir: 1 });
    expect(plan('/plan?tab=oy', '/plan?tab=bugun', 'REPLACE', -1)).toEqual({ kind: 'seg', rev: false, dir: -1 });
    // manzil boshqa sahifaga o'zgarsa, tugma ishorasi hisobga olinmaydi
    expect(plan('/nutrition', '/library', 'PUSH', 1)).toMatchObject({ kind: 'tab' });
    expect(plan('/nutrition', '/nutrition?tab=diary', 'REPLACE')).toBeNull();
  });
  it('mashg‘ulot pastdan ko‘tariladi, kichraysa tushadi, yakun — almashadi', () => {
    expect(plan('/', '/workout')).toMatchObject({ kind: 'start', rev: false });
    expect(plan('/routine/x', '/workout')).toMatchObject({ kind: 'start', rev: false });
    expect(plan('/quick', '/workout', 'REPLACE')).toMatchObject({ kind: 'start', rev: false });
    expect(plan('/', '/stretch/neck')).toMatchObject({ kind: 'start', rev: false });
    expect(plan('/workout', '/')).toMatchObject({ kind: 'start', rev: true });
    expect(plan('/workout', '/summary/1', 'REPLACE')).toMatchObject({ kind: 'swap' });
    expect(plan('/workout', '/exercise/bench')).toMatchObject({ kind: 'page' });
  });
  it('qayta yo‘naltirish va anketa — oddiy almashish yoki jim', () => {
    expect(plan('/onboarding', '/', 'REPLACE')).toMatchObject({ kind: 'swap' });
    expect(plan('/lesson/a', '/lesson/b', 'REPLACE')).toBeNull();
    expect(plan('/muscles', '/library?tab=map', 'REPLACE')).toMatchObject({ kind: 'swap' });
  });
});
