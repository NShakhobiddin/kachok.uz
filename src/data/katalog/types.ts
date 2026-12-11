// RepDB katalogi mashqlari turlari (docs/mashqlar-katalogi-tz.md, 3-bo‘lim). Data: RepDB (repdb.co)
import type { BenefitId, Exercise, Mistake } from '../../types';
import type { ExerciseSafety } from '../safety';

/** indeks: har doim yuklanadi (gNN.meta.ts) — ro‘yxat, qidiruv, filtr va dastur uchun yetarli */
export type CatMeta = Omit<Exercise, 'setup' | 'steps' | 'cues' | 'breathing' | 'mistakes' | 'benefits' | 'anim' | 'lib' | 'tempo' | 'risk' | 'increment'> & {
  risk: 1 | 2 | 3;
  /** yozilmasa — jihoz turiga qarab standart qadam (index.ts, INCREMENT); faqat farq qilsa yoziladi */
  increment?: number;
};

/** matnlar: mashq ochilganda yuklanadi (gNN.text.ts) */
export interface CatText {
  setup: string[];
  steps: string[];
  cues: string[];
  breathing: string;
  mistakes: Mistake[];
  benefits: { id: BenefitId; text: string }[];
  tempo?: string;
  safety: ExerciseSafety;
}
