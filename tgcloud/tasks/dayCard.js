// Fon vazifasi: kun kartasini yangilash (lib/dayCard.js) — { uid } bitta odamniki, { after } hammaniki sahifalab
import { runDayCard } from '../lib/dayCard.js';

export default async function (input) {
  await runDayCard(input ?? {});
}
