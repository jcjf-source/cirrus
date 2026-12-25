// Big still things cast their shadows cheaply: an island's furniture is modelled as one fine mesh, and here each is given a coarser
// figure for the sun to see. (Cutting them into pieces that can be left out of view was tried: it saves few triangles and costs draws.)
import { T, CASTER } from './gfx.js';

const COARSE = 0.12; // metres: about as fine as the shadow's own soft edge

// every corner goes to the first one that fell into the same small cube; what has shrunk to nothing is dropped
function coarse(pos, ix, h) {
  const n = pos.length / 3,
    size = 2 ** Math.ceil(Math.log2(n * 2 + 2)),
    mask = size - 1,
    slot = new Int32Array(size).fill(-1),
    to = new Uint32Array(n),
    cell = new Int32Array(n * 3),
    P = [];
  for (let i = 0; i < n; i++) {
    const x = (cell[i * 3] = Math.round(pos[i * 3] / h)),
      y = (cell[i * 3 + 1] = Math.round(pos[i * 3 + 1] / h)),
      z = (cell[i * 3 + 2] = Math.round(pos[i * 3 + 2] / h));
    let k = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) & mask;
    for (;;) {
      const j = slot[k];
      if (j < 0) {
        slot[k] = i;
        to[i] = P.length / 3;
        P.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
        break;
      }
      if (cell[j * 3] === x && cell[j * 3 + 1] === y && cell[j * 3 + 2] === z) {
        to[i] = to[j];
        break;
      }
      k = (k + 1) & mask;
    }
  }
  const I = [];
  for (let i = 0; i < ix.length; i += 3) {
    const a = to[ix[i]],
      b = to[ix[i + 1]],
      c = to[ix[i + 2]];
    if (a !== b && b !== c && c !== a) I.push(a, b, c);
  }
  return { P: new Float32Array(P), I };
}
const still = new T.MeshBasicMaterial();
function figure(m) {
  const g = m.geometry,
    n = g.attributes.position.count,
    { P, I } = coarse(g.attributes.position.array, g.index?.array ?? Uint32Array.from({ length: n }, (_, i) => i), COARSE),
    q = new T.Mesh(new T.BufferGeometry(), still);
  q.geometry.setAttribute('position', new T.BufferAttribute(P, 3));
  q.geometry.setIndex(new T.BufferAttribute(P.length / 3 > 65535 ? new Uint32Array(I) : new Uint16Array(I), 1));
  q.position.copy(m.position);
  q.quaternion.copy(m.quaternion);
  q.scale.copy(m.scale);
  q.castShadow = true;
  q.layers.set(CASTER);
  m.castShadow = false;
  m.parent.add(q);
}
// everything in a group that is big enough to be worth it, one thing at a time
export function* thrift(group, least = 5000) {
  for (const m of [...group.children]) {
    const g = m.geometry;
    // petals and leaves are cut out of their squares by a picture, so they have to cast their own
    if (!m.isMesh || !m.castShadow || m.isInstancedMesh || m.isSkinnedMesh || g.isInstancedBufferGeometry || m.material.transparent || m.material.alphaTest > 0 || m.children.length) continue;
    if (Math.abs(g.drawRange.count) !== Infinity || g.groups.length || (g.index ? g.index.count : g.attributes.position.count) / 3 < least) continue;
    figure(m);
    yield;
  }
}
