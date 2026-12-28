// Every model of the painted halls: the three common sets, and whatever a stage has of its own in tools/halls/<name>.mjs (export const HALLS = [(make) => {}]).
import fs from 'node:fs';
import { HALLS_A } from './props_halls1.mjs';
import { HALLS_B } from './props_halls2.mjs';
import { HALLS_C } from './props_halls4.mjs';
const own = fs.readdirSync(new URL('./halls/', import.meta.url)).filter((f) => f.endsWith('.mjs')).sort();
const only = process.env.HALLS?.split(','); // some of those files, so that one that is half written does not stop the others
const more = await Promise.all(own.filter((f) => !only || only.includes(f.slice(0, -4))).map((f) => import(`./halls/${f}`)));
export const HALLS = [...HALLS_A, ...HALLS_B, ...HALLS_C, ...more.flatMap((m) => m.HALLS)];
