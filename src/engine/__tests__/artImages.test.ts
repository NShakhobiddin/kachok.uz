import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { WITH_ART, artImg } from '../../data/artImages';
import { ACHIEVEMENTS } from '../../data/motivation';
import { LESSONS } from '../../data/lessons';
import { INJURIES } from '../../data/catalog';
import { HEALTH } from '../../pages/Onboarding';

/** tanishuvdagi og'riq va sog'liq rasmlari: har biri erkak va ayol uchun */
const ONB_BODY = ['limit-none', ...INJURIES.map((i) => `limit-${i.id}`), ...HEALTH.map((h) => `health-${h.art}`)].flatMap((k) => [`${k}-male`, `${k}-female`]);

const IDS: Record<string, Set<string>> = {
  badge: new Set(ACHIEVEMENTS.map((a) => a.id)),
  lesson: new Set(LESSONS.map((l) => l.id)),
  onb: new Set(['sex-male', 'sex-female', ...['muscle', 'fatLoss', 'recomp', 'strength', 'health'].flatMap((g) => [`goal-${g}-male`, `goal-${g}-female`]), ...ONB_BODY]),
};

describe('bezak rasmlari (public/art)', () => {
  it('ro‘yxatdagi har rasm fayli bor va ilovadagi id ga mos', () => {
    for (const key of WITH_ART) {
      const [group, id] = key.split('/');
      expect(IDS[group]?.has(id), key).toBe(true);
      expect(existsSync(resolve(__dirname, '../../../public/art', `${key}.webp`)), key).toBe(true);
    }
  });
  it('tanishuvda har og‘riq va har sog‘liq savolining o‘z rasmi bor', () => {
    expect(ONB_BODY.length).toBe(26);
    for (const id of ONB_BODY) expect(WITH_ART.has(`onb/${id}`), id).toBe(true);
  });
  it('rasm yo‘q bo‘lsa null (belgi ko‘rsatiladi)', () => {
    expect(artImg('badge', 'yoq-narsa')).toBeNull();
  });
});
