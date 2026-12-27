// Packs what tools/statue_kit.py has finished: node stand.mjs <name> <folder>  -> js/mesh/stand_<name>.js, as js/mesh.js unpacks it
import fs from 'node:fs';
import path from 'node:path';
import { pack, save } from './sculpt.mjs';

const [, , name, dir] = process.argv, out = {};
for (const [part, M] of Object.entries(JSON.parse(fs.readFileSync(path.join(dir, 'parts.json'), 'utf8')))) {
  out[part] = pack(M);
  if (M.at) out[part].at = M.at; // where a part that moves is hung
  console.log(`  ${name}.${part}: ${M.p.length / 3} corners, ${M.i.length / 3} triangles`);
}
save('stand_' + name, out);
