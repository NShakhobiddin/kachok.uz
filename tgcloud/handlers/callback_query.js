// Xabar ostidagi tugmalar: kun kartasi — suv, kunni ko'chirish, cho'zilish, kunlik savol (lib/dayCard.js).
import { onCardCallback } from '../lib/dayCard.js';

export default async function (query) {
  await onCardCallback(query);
}
