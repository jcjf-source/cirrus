// The fallen weeping head: js/mesh/weeper.js. tools/skin_weeper.py sculpts and paints her and calls this twice:
//   node weeper.mjs thin <folder> <triangles>   fewer triangles, spent where she bends most
//   node weeper.mjs pack <folder>               the finished mesh, as js/mesh.js unpacks it
import fs from 'node:fs';
import path from 'node:path';
import { MeshoptSimplifier } from 'meshoptimizer';
import { pack, save } from './sculpt.mjs';

const [, , job, dir, tris] = process.argv,
  read = (name, A) => { const b = fs.readFileSync(path.join(dir, name)); return new A(b.buffer, b.byteOffset, b.byteLength / A.BYTES_PER_ELEMENT); };
if (job === 'thin') {
  await MeshoptSimplifier.ready;
  const P = read('p.f32', Float32Array), N = read('n.f32', Float32Array), I = read('i.u32', Uint32Array);
  const [J, err] = MeshoptSimplifier.simplifyWithAttributes(I, P, 3, N, 3, [0.4, 0.4, 0.4], null, tris * 3, 0.2, []);
  fs.writeFileSync(path.join(dir, 'j.u32'), Buffer.from(J.buffer, J.byteOffset, J.byteLength));
  console.log(`thinned ${I.length / 3} -> ${J.length / 3} triangles, off by ${err.toFixed(5)}`);
} else {
  const M = JSON.parse(fs.readFileSync(path.join(dir, 'parts.json'), 'utf8'));
  console.log(M.p.length / 3, 'corners', M.i.length / 3, 'triangles');
  save('weeper', { head: pack(M) });
}
