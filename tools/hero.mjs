// The plain suit he stands in until the painted one he wears has been fetched (js/hero.js), on the bones in js/herorig.js: helm, chest, gloves and
// boots. What he really owns is made by pit.mjs, duskborn.mjs, sovereign.mjs and the four sets' own.
//   node tools/hero.mjs                 everything, on as many threads as the machine can spare
//   node tools/hero.mjs helm0 chest0    only these; the rest stays as it is in js/mesh/hero.js
import { WOOL, metal } from './armour.mjs';
import { closeHelm, gauntlets, greaves, suit } from './knight.mjs';
import { many } from './many.mjs';

// plain, rusty, a thin line of bronze
const PIT = { n: 0, iron: metal([0x1e1c1f, 0x413e41], 0.7), iron2: metal([0x262427, 0x4d4a4c], 0.7), trim: metal([0x57472d, 0x8f7348], 0.3), cloth: WOOL },
  ring = { spire: 0.03844, crest: [[0.5, 0.031], [1.05, 0.02852]], side: [[0.52, 0.0279], [1.0, 0.0279]] };
const helm0 = () => ({ main: closeHelm(PIT, ring) }),
  chest0 = () => ({ main: suit(PIT, { spike: 0.7 }) }),
  gloves0 = () => ({ main: gauntlets(PIT) }),
  boots0 = () => ({ main: greaves(PIT) });

await many(import.meta.url, 'hero', { helm0, chest0, gloves0, boots0 }, { helm: 130, chest: 420, gloves: 130, boots: 230 });
