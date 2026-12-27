// An island is built as a few very large meshes, and the camera sees a small corner of them. Here such a mesh is laid out in
// parcels that lie together, each of which can be left out of the picture. The corners themselves are not touched and every parcel
// draws from the same buffers, so nothing shows where one ends and the next begins. Parcels are also drawn from near to far.
import { T } from './gfx.js';

const MOST = 9000, // triangles in one parcel, and no more cuts below this
  LEAST = 1500, // a parcel smaller than this costs more than it can save
  WIDE = 7; // metres: nor is one this small cut again

// divides a list of things at x, z into groups that lie together, no group heavier than most
export function lots(n, x, z, most, least = 1, wide = WIDE) {
  const out = [],
    cut = (ids) => {
      let x0 = Infinity,
        x1 = -Infinity,
        z0 = Infinity,
        z1 = -Infinity;
      if (ids.length > most) {
        for (const i of ids) {
          x0 = Math.min(x0, x[i]);
          x1 = Math.max(x1, x[i]);
          z0 = Math.min(z0, z[i]);
          z1 = Math.max(z1, z[i]);
        }
        const across = [
          [x, x0, x1],
          [z, z0, z1],
        ].sort((a, b) => b[2] - b[1] - (a[2] - a[1]));
        for (const [v, a, b] of across) {
          if (b - a < wide) break;
          const mid = (a + b) / 2;
          let k = 0;
          for (const i of ids) if (v[i] < mid) k++;
          if (k < least || ids.length - k < least) continue;
          const A = new Uint32Array(k),
            B = new Uint32Array(ids.length - k);
          let p = 0,
            q = 0;
          for (const i of ids) v[i] < mid ? (A[p++] = i) : (B[q++] = i); // in the order they were built
          cut(A);
          cut(B);
          return;
        }
      }
      out.push(ids);
    };
  cut(Uint32Array.from({ length: n }, (_, i) => i));
  return out;
}

// what never moves need not be asked every frame where it is
export const fix = (o) => {
  o.updateMatrix();
  o.matrixAutoUpdate = false;
  o.matrixWorldNeedsUpdate = true;
};
const box = new T.Box3(),
  v = new T.Vector3();
export function parcel(m) {
  const g = m.geometry,
    P = g.attributes.position.array,
    I = g.index.array,
    n = I.length / 3,
    x = new Float32Array(n),
    z = new Float32Array(n);
  for (let t = 0; t < n; t++) {
    const a = I[t * 3] * 3,
      b = I[t * 3 + 1] * 3,
      c = I[t * 3 + 2] * 3;
    x[t] = (P[a] + P[b] + P[c]) / 3;
    z[t] = (P[a + 2] + P[b + 2] + P[c + 2]) / 3;
  }
  const parts = lots(n, x, z, MOST, LEAST);
  if (parts.length < 2) return;
  const J = new I.constructor(I.length),
    index = new T.BufferAttribute(J, 1);
  let at = 0;
  parts.forEach((ids, k) => {
    const from = at,
      q = new T.BufferGeometry();
    box.makeEmpty();
    for (const t of ids)
      for (let e = 0; e < 3; e++) {
        const i = (J[at++] = I[t * 3 + e]) * 3;
        box.expandByPoint(v.set(P[i], P[i + 1], P[i + 2]));
      }
    for (const name in g.attributes) q.setAttribute(name, g.attributes[name]);
    q.setIndex(index);
    q.setDrawRange(from, at - from);
    q.boundingSphere = new T.Sphere();
    box.getCenter(q.boundingSphere.center);
    let r = 0;
    for (let i = from; i < at; i++) r = Math.max(r, v.fromArray(P, J[i] * 3).distanceToSquared(q.boundingSphere.center));
    q.boundingSphere.radius = Math.sqrt(r);
    if (!k) return void (m.geometry = q); // whoever kept the mesh still has a piece of it
    const o = new T.Mesh(q, m.material);
    o.position.copy(m.position);
    o.quaternion.copy(m.quaternion);
    o.scale.copy(m.scale);
    o.castShadow = m.castShadow;
    o.receiveShadow = m.receiveShadow;
    o.renderOrder = m.renderOrder;
    o.name = m.name;
    m.parent.add(o);
    fix(o);
  });
}
// everything in a group that is built of one of these materials and big enough, one thing at a time
export function* parcels(group, mats) {
  for (const m of [...group.children]) {
    if (!m.isMesh || m.isInstancedMesh || m.children.length || !mats.includes(m.material) || !m.geometry.index) continue;
    if (m.geometry.index.count / 3 < MOST * 1.5 || Math.abs(m.geometry.drawRange.count) !== Infinity) continue;
    parcel(m);
    yield;
  }
}
