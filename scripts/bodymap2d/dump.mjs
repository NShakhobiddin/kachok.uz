// bodymap2d.ts dagi chegaralarni JSON ga chiqarish: node --experimental-strip-types dump.mjs src/data/bodymap2d.ts > paths.json
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const m = await import(pathToFileURL(resolve(process.argv[2])).href);
const B = m.BODYMAP2D;
process.stdout.write(JSON.stringify({ w: B.w, h: B.h, half: B.half, paths: B.paths }));
