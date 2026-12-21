// RepDB katalogi tekshiruvi (docs/mashqlar-katalogi-tz.md, 3, 4, 8, 11-bo‘limlar): har bir yangi mashq shu qoidalardan o‘tishi shart.
import { describe, expect, it, vi } from 'vitest';
import { CATALOG, loadCatalogAka } from '../katalog';
import { AKA } from '../katalog/aka';
import type { CatText } from '../katalog/types';
import { CORE_EXERCISES, STRETCHES } from '../exercises';

const TEXTS = import.meta.glob<{ TEXT: Record<string, CatText> }>('../katalog/*.text.ts', { eager: true });
const TEXT: Record<string, CatText> = Object.assign({}, ...Object.values(TEXTS).map((m) => m.TEXT));
const textLib: Record<string, string> = {};
for (const [p, m] of Object.entries(TEXTS)) for (const id of Object.keys(m.TEXT)) textLib[id] = p.replace(/^.*\/|\.text\.ts$/g, '');

/** o‘zbekcha matn imlosi: o‘/g‘ — U+2018, tutuq — U+2019; ASCII apostrof, emoji, ortiqcha bo‘sh joy, inglizcha qoldiq yo‘q */
/** en — qidiruv sinonimi (aka): inglizcha nomlar ruxsat, faqat belgilar tekshiriladi */
function spell(s: string, en = false): string | null {
  if (/[`ʻʼ]/.test(s)) return 'noto‘g‘ri apostrof belgisi';
  if (/[A-Za-z]'[A-Za-z]/.test(s)) return 'ASCII apostrof (o‘, g‘ yoki tutuq belgisi kerak)';
  if (/[oOgG]’/.test(s)) return 'o’/g’ — U+2018 (‘) bo‘lishi kerak';
  if (/\p{Extended_Pictographic}/u.test(s)) return 'emoji';
  if (/ {2}|^\s|\s$/.test(s)) return 'ortiqcha bo‘sh joy';
  if (!en && /\b(the|and|with|your|keep|until|slowly|weight|knees|back to)\b/i.test(s)) return 'inglizcha qoldiq';
  if (/\d-\d/.test(s.replace(/\b\d-\d-\d\b/g, ''))) return 'oraliq qisqa chiziq (–) bilan yoziladi';
  if (/\d\.\d/.test(s)) return 'o‘nli kasr vergul bilan yoziladi';
  return null;
}

function allStrings(t: CatText): string[] {
  return [
    ...t.setup,
    ...t.steps,
    ...t.cues,
    t.breathing,
    ...t.mistakes.flatMap((m) => [m.title, m.why, m.fix]),
    ...t.benefits.map((b) => b.text),
    t.safety.why,
    ...t.safety.joints.flatMap((j) => [j.how, j.mod]),
    ...t.safety.check,
    ...(t.safety.bail ? [t.safety.bail] : []),
    ...t.safety.stop,
  ];
}

describe('RepDB katalogi', () => {
  const core = [...CORE_EXERCISES, ...STRETCHES];

  it('id va nomlar yagona, asosiy mashqlar bilan to‘qnashmaydi', () => {
    const ids = new Set(core.map((e) => e.id));
    const names = new Map(core.map((e) => [e.name.toLowerCase(), e.id]));
    for (const e of CATALOG) {
      expect(ids.has(e.id), `takror id: ${e.id}`).toBe(false);
      ids.add(e.id);
      expect(names.get(e.name.toLowerCase()), `takror nom: ${e.name} (${e.id})`).toBeUndefined();
      names.set(e.name.toLowerCase(), e.id);
      expect(spell(e.name), `${e.id} nomi`).toBeNull();
    }
  });

  it('har indeksning matni bor va aksincha, bir guruhda', () => {
    for (const e of CATALOG) {
      expect(TEXT[e.id], `matn yo‘q: ${e.id}`).toBeTruthy();
      expect(textLib[e.id], `${e.id}: indeks va matn har xil guruhda`).toBe(e.lib);
    }
    const metaIds = new Set(CATALOG.map((e) => e.id));
    for (const id of Object.keys(TEXT)) expect(metaIds.has(id), `indeksi yo‘q matn: ${id}`).toBe(true);
  });

  it('qidiruv sinonimlari (aka.ts) faqat katalog mashqlariga va kechiktirib yuklanadi', async () => {
    const ids = new Set(CATALOG.map((e) => e.id));
    for (const id of Object.keys(AKA)) expect(ids.has(id), `aka: katalogda yo‘q id ${id}`).toBe(true);
    expect(await loadCatalogAka()).toBe(AKA);
  });

  it('indeks maydonlari qoidaga mos', () => {
    for (const e of CATALOG) {
      const at = e.id;
      if (e.pattern === 'cardio') {
        expect(e.timed, `${at}: kardio — vaqtga asoslangan`).toBe(true);
        expect(e.secondary.length, `${at}: kardioda ishlaydigan mushaklar secondary’da`).toBeGreaterThan(0);
      } else expect(e.primary.length, `${at}: primary bo‘sh`).toBeGreaterThan(0);
      if (e.kind === 'stretch') {
        expect(e.pattern, at).toBe('mobility');
        expect(e.hold, `${at}: cho‘zilishda hold`).toBeGreaterThan(0);
      }
      expect(e.score, at).toBeGreaterThanOrEqual(1);
      expect(e.score, at).toBeLessThanOrEqual(10);
      expect(e.primary.some((m) => e.secondary.includes(m)), `${at}: mushak ham primary, ham secondary`).toBe(false);
      if (e.risk === 3) expect(e.level, `${at}: yuqori xavfli mashq — kamida o‘rta daraja`).toBeGreaterThanOrEqual(2);
      if (e.loadType === 'bodyweight' || e.loadType === 'band') expect(e.increment, at).toBe(0);
      // gravitron: kg — yordam (ko'pi yengilroq) — progressiya teskari yo'nalishda ishlashi uchun belgi kerak
      if (e.equipment.includes('assistedPullup')) expect(e.assisted, `${at}: gravitron mashqi — assisted: true`).toBe(true);
      expect(e.aka, `${at}: aka asosiy to‘plamda emas — katalog/aka.ts da`).toBeUndefined();
      for (const a of AKA[at] ?? []) expect(spell(a, true), `${at} aka`).toBeNull();
    }
  });

  it('matnlar soni, uzunligi va imlosi', () => {
    for (const e of CATALOG) {
      const t = TEXT[e.id];
      if (!t) continue;
      const at = e.id;
      expect(t.setup.length, `${at} setup`).toBeGreaterThanOrEqual(1);
      expect(t.setup.length, `${at} setup`).toBeLessThanOrEqual(3);
      expect(t.steps.length, `${at} steps`).toBeGreaterThanOrEqual(3);
      expect(t.steps.length, `${at} steps`).toBeLessThanOrEqual(5);
      expect(t.cues.length, `${at} cues`).toBeGreaterThanOrEqual(2);
      expect(t.cues.length, `${at} cues`).toBeLessThanOrEqual(3);
      expect(t.mistakes.length, `${at} mistakes`).toBeGreaterThanOrEqual(2);
      expect(t.mistakes.length, `${at} mistakes`).toBeLessThanOrEqual(3);
      expect(t.benefits.length, `${at} benefits`).toBeGreaterThanOrEqual(1);
      expect(t.benefits.length, `${at} benefits`).toBeLessThanOrEqual(2);
      expect(t.breathing.length, `${at} breathing`).toBeGreaterThan(10);
      for (const x of [...t.setup, ...t.steps]) expect(x.length, `${at}: «${x}»`).toBeLessThanOrEqual(170);
      for (const x of t.cues) expect(x.length, `${at}: «${x}»`).toBeLessThanOrEqual(150);
      for (const m of t.mistakes) {
        expect(m.title.length, `${at}: «${m.title}»`).toBeLessThanOrEqual(40);
        expect(m.why.length, `${at}: «${m.why}»`).toBeLessThanOrEqual(170);
        expect(m.fix.length, `${at}: «${m.fix}»`).toBeLessThanOrEqual(170);
      }
      for (const x of allStrings(t)) {
        expect(x.length, `${at}: bo‘sh matn`).toBeGreaterThan(2);
        expect(spell(x), `${at}: «${x}»`).toBeNull();
      }
    }
  });

  it('xavfsizlik profili indeks bilan mos', () => {
    for (const e of CATALOG) {
      const s = TEXT[e.id]?.safety;
      if (!s) continue;
      const at = e.id;
      expect(s.risk, `${at}: risk indeksda va matnda bir xil`).toBe(e.risk);
      expect(s.joints.length, `${at} joints`).toBeLessThanOrEqual(2);
      expect(s.check.length, `${at} check`).toBeGreaterThanOrEqual(s.risk === 3 ? 2 : 1);
      expect(s.check.length, `${at} check`).toBeLessThanOrEqual(3);
      expect(s.stop.length, `${at} stop`).toBeGreaterThanOrEqual(1);
      expect(s.stop.length, `${at} stop`).toBeLessThanOrEqual(3);
      for (const j of s.joints) {
        if (e.avoid?.includes(j.at)) continue;
        expect(e.caution ?? [], `${at}: caution’da ${j.at} bo‘lishi kerak`).toContain(j.at);
      }
    }
  });
});

describe('Katalog dasturni o‘zgartirmaydi', () => {
  it('videolar ulangan yig‘ilishda ham dastur katalogdan mashq tanlamaydi, almashtirishda asosiylari oldinda', async () => {
    vi.stubEnv('VITE_MEDIA_URL', '/media/');
    vi.resetModules();
    const ex = await import('../exercises');
    const { candidates, alternatives } = await import('../../engine/program');
    const { EQUIPMENT } = await import('../catalog');
    const kat = await import('../katalog');
    const { MEDIA_OF } = await import('../repdb');
    expect(kat.CATALOG_ON).toBe(true);
    // asosiy mashqqa video bergan katalog mashqi (pol boldir ko‘tarish) ro‘yxatda takrorlanmaydi
    const twins = new Set(Object.values(MEDIA_OF));
    // eski rasmli asosiy mashqlar (izoh 6) ro‘yxatdan chiqadi — o‘rniga katalogdagi yangisi
    const { isRetired } = await import('../retired');
    expect(ex.EXERCISES.length).toBe(ex.CORE_EXERCISES.filter((e) => !isRetired(e.id)).length + kat.CATALOG.filter((e) => e.kind !== 'stretch' && !twins.has(e.id)).length);
    for (const id of twins) {
      expect(ex.EXERCISES.some((e) => e.id === id), id).toBe(false);
      expect(ex.EXERCISE_MAP[id], id).toBeDefined();
    }
    const p = { equipment: EQUIPMENT.map((e) => e.id), injuries: [], healthFlags: [] } as unknown as Parameters<typeof candidates>[1];
    const patterns = [...new Set(ex.EXERCISES.map((e) => e.pattern))];
    for (const pat of patterns) for (const c of candidates(pat, p)) expect(c.lib, `${pat}: ${c.id}`).toBeUndefined();
    for (const core of ex.CORE_EXERCISES.slice(0, 40)) {
      const alts = alternatives(core.id, p);
      const firstLib = alts.findIndex((a) => a.lib);
      if (firstLib >= 0) expect(alts.slice(firstLib).some((a) => !a.lib), `${core.id}: katalog asosiylardan oldin`).toBe(false);
    }
    // katalog ichida shu harakat turidagi mashqlar boshqa turdagilardan oldin (yonga ko‘tarishga muqobil — jim emas)
    for (const e of kat.CATALOG.filter((c) => c.kind !== 'stretch')) {
      const lib = alternatives(e.id, p).filter((a) => a.lib);
      const firstOther = lib.findIndex((a) => a.pattern !== e.pattern);
      if (firstOther >= 0) expect(lib.slice(firstOther).some((a) => a.pattern === e.pattern), `${e.id}: boshqa turdagi muqobil oldinda`).toBe(false);
      // harakatchanlik mashqiga faqat harakatchanlik mashqi muqobil (o‘lik tortish emas)
      if (e.pattern === 'mobility') expect(alternatives(e.id, p).every((a) => a.pattern === 'mobility'), `${e.id}: og‘ir mashq muqobil`).toBe(true);
    }
    vi.unstubAllEnvs();
    vi.resetModules();
  });
});
