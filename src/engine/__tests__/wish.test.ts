import { describe, expect, it } from 'vitest';
import { parseWish, understood, type Wish } from '../wish';

const w = (s: string) => parseWish(s);
/** faqat tushunilgan maydonlar (bo'shlari tashlanadi) */
const got = (s: string): Partial<Wish> => Object.fromEntries(Object.entries(w(s)).filter(([, v]) => v !== undefined && v !== false && !(Array.isArray(v) && !v.length)));

describe('Istak: oddiy gapni tushunish', () => {
  it('prototipdagi gap va namunalar', () => {
    expect(got('Yarim soat vaqtim bor, zaldaman, katta vazn bilan ishlamoqchiman')).toEqual({ minutes: 30, place: 'gym', load: 'heavy' });
    expect(got('15 daqiqam bor')).toEqual({ minutes: 15 });
    expect(w('Uydaman, jihoz yo‘q')).toMatchObject({ forever: false, place: 'home', gear: [], unknown: [] });
    expect(got('Belim og‘riyapti')).toEqual({ pain: ['lowerBack'] });
    expect(got('Haftada 3 kun')).toEqual({ forever: true, days: 3 });
  });
  it('foydalanuvchining o‘z gapi', () => {
    const x = w('bugun hozir mashqqa ketyapman, yarim soat vaqtim bor, kuch mashq, katta vaznlar bilan ishlamoqchiman');
    expect([x.forever, x.minutes, x.load]).toEqual([false, 30, 'heavy']);
  });
  it.each([
    ['30 daqiqa', 30], ['30daqiqa', 30], ['o‘ttiz besh minut', 35], ['bir soat', 60], ['bir yarim soat', 90], ['1,5 soat', 90], ['1 soat 20 daqiqa', 80], ['chorak soat', 15], ['soat yarim', undefined],
    ['20 minutga', 20], ['полчаса', 30], ['20 минут', 20], ['soat 7 da boraman', undefined], ['soat 7 da boraman, 40 daqiqa', 40], ['vaqtim kam', 20], ['yigirma daqiqam bor', 20], ['ikki soat', 120], ['bir soat yarim', 90],
  ])('vaqt: %s', (s, m) => expect(w(s).minutes).toBe(m));
  it.each([
    ['ko‘krak va triseps', ['chest', 'triceps']], ['qo‘l, bitseps', ['biceps']], ['yuqori tana', ['upper']], ['oyoq kuni', ['lower']], ['son orqasi', ['lower']], ['butun tana', ['full']], ['orqa bilan yelka', ['back', 'shoulders']],
    ['qo‘lim uchun mashq', ['arms']], ['press qilmoqchiman', ['core']], ['dumba', ['glutes']], ['оёқ', ['lower']], ['грудь и спина', ['chest', 'back']], ['ko‘krak emas, orqa', ['back']],
  ])('qism: %s', (s, p) => expect(w(s).parts).toEqual(p));
  it.each([
    ['tizzam og‘riyapti', ['knee']], ['yelkam og‘riyapti', ['shoulder']], ['belim va bo‘ynim og‘riyapti', ['lowerBack', 'neck']], ['og‘riq yo‘q', []], ['belim og‘rimayapti', []], ['tirsagimda og‘riq bor', ['elbow']],
    ['belimni ehtiyot qilib', ['lowerBack']], ['og‘riyapti tizzam', ['knee']], ['bilagim zirqirayapti', ['wrist']], ['qo‘lim og‘riyapti', ['wrist', 'elbow']], ['belim juda qattiq og‘riyapti', ['lowerBack']], ['dumbam og‘riyapti', ['hip']],
  ])('og‘riq: %s', (s, p) => {
    expect(w(s).pain).toEqual(p);
    expect(w(s).parts).toEqual([]);
  });
  it('xavfli belgilar — mashq emas, ogohlantirish', () => {
    for (const s of ['ko‘kragim og‘riyapti', 'nafasim qisyapti', 'boshim aylanyapti', 'yuragim sanchyapti', 'qornim og‘riyapti', 'boshim og‘riyapti', 'hushimdan ketdim', 'isitmam bor', 'shamollaganman']) expect([s, w(s).alarm, w(s).parts]).toEqual([s, 'now', []]);
    expect(w('homiladorman').alarm).toBe('mother');
    for (const s of ['yaqinda operatsiya bo‘lganman', 'infarkt bo‘lgan']) expect([s, w(s).alarm]).toEqual([s, 'doctor']);
    for (const s of ['ko‘krak mashqi', 'boshqa mashq', 'bosh barmoq', 'kecha ko‘krak qildim, belim og‘riyapti', 'ko‘kragim og‘rimaydi']) expect([s, !!w(s).alarm]).toEqual([s, false]);
  });
  it('doimiy reja: kunlar, maqsad, hafta kunlari', () => {
    expect(got('Haftada 3 kun, 45 daqiqadan, belimni ehtiyot qilib')).toEqual({ forever: true, days: 3, minutes: 45, pain: ['lowerBack'] });
    expect(got('har kuni 20 daqiqa uyda')).toEqual({ forever: true, days: 6, minutes: 20, place: 'home' });
    expect(got('dushanba, chorshanba va juma kunlari')).toEqual({ forever: true, days: 3, weekdays: [0, 2, 4] });
    expect(got('seshanba payshanba shanba yakshanba')).toMatchObject({ weekdays: [1, 3, 5, 6], days: 4 });
    expect(got('haftasiga to‘rt marta boraman')).toEqual({ forever: true, days: 4 });
    expect(got('kun ora mashq qilaman')).toEqual({ forever: true, days: 3 });
    expect(got('ozmoqchiman')).toEqual({ forever: true, goal: 'fatLoss' });
    expect(got('5 kg vazn tashlamoqchiman')).toMatchObject({ forever: true, goal: 'fatLoss' });
    expect(got('massa yig‘moqchiman, haftada 4 kun')).toMatchObject({ forever: true, goal: 'muscle', days: 4 });
    expect(w('3 marta og‘ir').days).toBeUndefined();
    expect(w('bugun ozgina mashq qilaman').forever).toBe(false);
    expect(w('haftada bir kun').days).toBe(2);
  });
  it('o‘tgan ish, sog‘liq va boshqa nozik joylar', () => {
    expect(w('Kecha oyoq qildim, bugun yuqori tana').parts).toEqual(['upper']);
    expect(w('ikki kundan beri mashq qilmadim').forever).toBe(false);
    expect(got('kechki ovqatdan keyin 20 daqiqa')).toEqual({ minutes: 20 });
    expect(got('qorin yog‘ini yo‘qotmoqchiman')).toEqual({ forever: true, goal: 'fatLoss' });
    expect(got('yelka kerakmas, ko‘krak va orqa')).toEqual({ parts: ['chest', 'back'] });
    expect(w('diabetim bor, 20 daqiqa')).toMatchObject({ care: true, minutes: 20, forever: false });
    expect(w('har juma futbol o‘ynayman, qolgan kunlar mashq').parts).toEqual([]);
    expect(got('zal yo‘q, uyda turnik bor')).toEqual({ place: 'home', gear: ['pullupBar'] });
    expect(got('ishxonadaman, 15 minut')).toEqual({ place: 'home', minutes: 15 });
    expect(w('ishxonadaman').gear).toEqual([]);
    expect(got('jim qilmoqchiman')).toEqual({ parts: ['chest'] });
  });
  it('joy va jihoz', () => {
    expect(got('uyda gantel bor')).toEqual({ place: 'home', gear: ['dumbbells'] });
    expect(got('turnik bilan')).toEqual({ place: 'home', gear: ['pullupBar'] });
    expect(got('safardaman')).toMatchObject({ place: 'home' });
    expect(w('uydaman gantel yo‘q').gear).toEqual([]);
    expect(w('zalda trenajyorsiz').place).toBe('gym');
    expect(w('hovlida').gear).toEqual([]);
  });
  it('yuklama: og‘ir, yengil va inkor', () => {
    expect(w('og‘ir emas').load).toBe('light');
    expect(w('juda charchaganman').load).toBe('light');
    expect(w('kuchim yo‘q').load).toBe('light');
    expect(w('yengilroq bo‘lsin').load).toBe('light');
    expect(w('og‘ir mashq').load).toBe('heavy');
  });
  it('«qattiq og‘riyapti» — og‘ir mashq emas', () => expect(got('belim juda qattiq og‘riyapti')).toEqual({ pain: ['lowerBack'] }));
  it('tushunilmagani — o‘ylab topilmaydi', () => {
    expect(understood(w('salom qalaysan'))).toBe(false);
    expect(w('salom qalaysan').unknown).toEqual(['salom', 'qalaysan']);
    expect(understood(w(''))).toBe(false);
    expect(w('yarim soat, zumba').unknown).toEqual(['zumba']);
    expect(understood(w('mashq qilmoqchiman'))).toBe(false);
  });
});
