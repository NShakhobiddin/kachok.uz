// Fon vazifasi: ovqat nomi yoki rasmini AI'ga yuborib, natijasini yozadi (lib/foodAi.js navbatga qo'yadi)
import { runJob } from '../lib/foodAi.js';

export default async function (input) {
  await runJob(input);
}
