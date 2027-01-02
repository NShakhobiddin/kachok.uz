// Fon vazifasi: aytilgan gapni matnga, matnni istakka aylantirish (lib/wishAi.js navbatga qo'yadi)
import { runWish } from '../lib/wishAi.js';

export default async function (input) {
  await runWish(input);
}
