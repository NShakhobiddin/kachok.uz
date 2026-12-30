// Yozuv farqini yo‘qotib solishtirish (mashq va ovqat qidiruvi): kirill → lotin, apostrof va defis hisobga olinmaydi.
import { normalize } from '../data/foods';

const CYR: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', ғ: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', қ: 'q', л: 'l', м: 'm', н: 'n', о: 'o', ў: 'o', п: 'p',
  р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ҳ: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya',
};

/**
 * Solishtirish uchun yagona ko‘rinish: kichik harf, lotin, apostrof va tinish belgilarisiz. Turlicha yoziladigan tovushlar
 * birlashadi: x/h, ye/e («yelka» — «елка»), ts/s/c («bitseps» — «biceps» — «бицепс»), zh/j, qo‘sh undoshlar («press» — «pres»).
 */
export function fold(s: string): string {
  return normalize(s)
    .replace(/[а-яёўқғҳ]/g, (c) => CYR[c] ?? '')
    .replace(/x/g, 'h')
    .replace(/zh/g, 'j')
    .replace(/ts|c(?=[eiy])/g, 's')
    .replace(/ye/g, 'e')
    .replace(/([a-z])\1/g, '$1')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}
