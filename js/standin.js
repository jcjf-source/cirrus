// The sun looks at a figure once more to throw its shadow, and sees less than anybody: a texel of the shadow map is two centimetres of
// floor, and its edge is blurred besides. So a boss of seventy thousand triangles sends a plain copy of itself, on the same bones.
import { T, CASTER } from './gfx.js';

const made = new WeakMap();
// The same shape with every point moved in with its neighbours, in boxes `cell` wide. What is thinner than a box but longer than one (a spear, a
// halo, the rib of a wing) keeps the points it had, so that nothing falls out of the shadow.
export function plain(g, cell) {
  if (made.has(g)) return made.get(g);
  const P = g.attributes.position,
    p = P.array,
    n = P.count,
    I = g.index.array,
    { min, max } = new T.Box3().setFromBufferAttribute(P),
    X = Math.floor((max.x - min.x) / cell) + 1,
    Y = Math.floor((max.y - min.y) / cell) + 1,
    box = new Map(),
    home = new Uint32Array(n), // the point that stands for each
    kept = [];
  for (let i = 0; i < n; i++) {
    const x = p[i * 3] - min.x, y = p[i * 3 + 1] - min.y, z = p[i * 3 + 2] - min.z,
      k = Math.floor(x / cell) + X * (Math.floor(y / cell) + Y * Math.floor(z / cell)),
      h = box.get(k);
    if (h === undefined) box.set(k, (home[i] = i));
    else home[i] = h;
  }
  const seen = new Set(),
    long = cell * cell * 1.2,
    far = (a, b) => (p[a * 3] - p[b * 3]) ** 2 + (p[a * 3 + 1] - p[b * 3 + 1]) ** 2 + (p[a * 3 + 2] - p[b * 3 + 2]) ** 2 > long;
  for (let t = 0; t < I.length; t += 3) {
    const a = I[t], b = I[t + 1], c = I[t + 2];
    let A = home[a], B = home[b], C = home[c];
    if (A === B || B === C || C === A) {
      if (!far(a, b) && !far(b, c) && !far(c, a)) continue;
      (A = a), (B = b), (C = c);
    }
    // two that have fallen together are one
    const lo = Math.min(A, B, C), hi = Math.max(A, B, C), k = lo * n * 4 + hi + (A + B + C - lo - hi) / n;
    if (seen.has(k)) continue;
    seen.add(k);
    kept.push(A, B, C);
  }
  // only the points still in use, and of those only what the bones need
  const at = new Int32Array(n).fill(-1),
    use = [];
  for (let i = 0; i < kept.length; i++) {
    const v = kept[i];
    if (at[v] < 0) at[v] = use.push(v) - 1;
    kept[i] = at[v];
  }
  const out = new T.BufferGeometry();
  for (const k of ['position', 'skinIndex', 'skinWeight']) {
    const A = g.attributes[k];
    if (!A) continue;
    const w = A.itemSize, to = new A.array.constructor(use.length * w);
    use.forEach((v, i) => {
      for (let j = 0; j < w; j++) to[i * w + j] = A.array[v * w + j];
    });
    out.setAttribute(k, new T.BufferAttribute(to, w, A.normalized));
  }
  out.setIndex(kept);
  out.userData.keep = 1;
  made.set(g, out);
  return out;
}
// Hands the shadow of a skinned figure over to a plain copy, which is seen by the sun alone and comes and goes with the figure itself.
// fine: into how many boxes its height is cut; for those who stand five metres tall that makes eight centimetres each, which is as wide as the blur
export function standIn(mesh, fine = 60) {
  const { min, max } = new T.Box3().setFromBufferAttribute(mesh.geometry.attributes.position),
    low = plain(mesh.geometry, (max.y - min.y) / fine),
    s = new T.SkinnedMesh(low, mesh.material);
  s.bind(mesh.skeleton, mesh.bindMatrix);
  s.boundingSphere = mesh.boundingSphere;
  s.frustumCulled = mesh.frustumCulled;
  s.castShadow = true;
  s.layers.set(CASTER);
  mesh.castShadow = false;
  mesh.add(s);
  return s;
}
