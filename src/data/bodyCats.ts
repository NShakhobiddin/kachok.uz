// «Mashqlar» bo'limining birinchi oynasi: tana xaritasidagi 13 mushak guruhi 6 ta umumiy tana qismiga birlashtirilgan,
// yoniga 2 ta tur — Kardio va Cho'zilish (jami 8 ta plitka). Ichkarida guruhlar o'z nomi bilan chip bo'lib qoladi.
// Muqovalar — mashq animatsiyalari uslubidagi 3D manekin (Flow’da yaratilgan, scripts/images/place_qism.py bilan kesilgan), erkak va ayol uchun alohida.
import type { MuscleId } from '../types';
import { BODY_GROUP, type BodyGroupId } from './bodyGroups';
import type { Body2D } from './bodymap2d';

export type BodyCatId = 'chest' | 'back' | 'shoulders' | 'arms' | 'legs' | 'core';
export type AreaId = BodyCatId | 'cardio' | 'stretch';

export interface BodyCat {
  id: BodyCatId;
  title: string;
  /** qaysi mushak guruhlari kiradi (birinchisi — eng katta / asosiy) */
  groups: BodyGroupId[];
}

export const BODY_CATS: BodyCat[] = [
  { id: 'chest', title: 'Ko‘krak', groups: ['chest'] },
  { id: 'back', title: 'Orqa', groups: ['back', 'traps'] },
  { id: 'shoulders', title: 'Yelka', groups: ['shoulders'] },
  { id: 'arms', title: 'Qo‘llar', groups: ['biceps', 'triceps', 'forearms'] },
  { id: 'legs', title: 'Oyoq va dumba', groups: ['glutes', 'quads', 'hamstrings', 'adductors', 'calves'] },
  { id: 'core', title: 'Qorin', groups: ['core'] },
];

export const BODY_CAT: Record<BodyCatId, BodyCat> = Object.fromEntries(BODY_CATS.map((c) => [c.id, c])) as Record<BodyCatId, BodyCat>;

/** mashq turlari: tana qismiga bog'lanmagan */
export const AREA_TYPES: { id: 'cardio' | 'stretch'; title: string }[] = [
  { id: 'cardio', title: 'Kardio' },
  { id: 'stretch', title: 'Cho‘zilish' },
];

export const AREA_TITLE: Record<AreaId, string> = {
  ...(Object.fromEntries(BODY_CATS.map((c) => [c.id, c.title])) as Record<BodyCatId, string>),
  cardio: 'Kardio',
  stretch: 'Cho‘zilish',
};

export const isAreaId = (id: string | undefined | null): id is AreaId => !!id && Object.prototype.hasOwnProperty.call(AREA_TITLE, id);
export const isBodyCat = (id: AreaId): id is BodyCatId => id !== 'cardio' && id !== 'stretch';

/** qismning asosiy mushaklari (Exercise.primary) — guruhlaridan yig'iladi */
export const catMuscles = (c: BodyCat): MuscleId[] => c.groups.flatMap((g) => BODY_GROUP[g].muscles);

/** muqova rasmi (public/ ga nisbatan): 2,2 : 1, markazi har qanday kesimda (plitka ~1,9, sarlavha ~2,6) to'liq ko'rinadi */
export const areaCover = (id: AreaId, body: Body2D) => `qism/${body === 'female' ? 'f' : 'm'}-${id}.webp`;
