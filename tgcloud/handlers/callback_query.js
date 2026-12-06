// Xabar ostidagi tugmalar: «Bugungi karta»ning matnli varianti (vidjet yuborilmaganda) — suv, cho'zilish, kunlik savol (lib/cardText.js).
import { onCardCallback } from "../lib/cardText.js";

export default async function (query) {
  await onCardCallback(query);
}
