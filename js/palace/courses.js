// The treads, crossings and flagstones use one world-space UV grid.
// Send the small patches in a single draw. Keep the rug as a separate
// draw with its own fine and distant stitch pattern on each length.
import { T } from '../gfx.js';

function sheets(w, material, label) {
  const source = w.g.children.filter(m => m.isMesh && m.material === material);
  if (!source.length) return;
  const g = new T.BufferGeometry();
  const vertices = source.reduce((n, m) => n + m.geometry.attributes.position.count, 0);
  const Indices = vertices > 65535 ? Uint32Array : Uint16Array;
  const patches = [];
  for (const [key, attr] of Object.entries(source[0].geometry.attributes))
    g.setAttribute(key, new T.BufferAttribute(new Float32Array(vertices * attr.itemSize), attr.itemSize));
  let base = 0,
    count = 0;
  for (const mesh of source) {
    mesh.updateMatrix();
    const part = mesh.geometry;
    part.applyMatrix4(mesh.matrix);
    for (const [key, attr] of Object.entries(part.attributes))
      g.attributes[key].array.set(attr.array, base * attr.itemSize);
    const n = part.attributes.position.count;
    const ix = part.index.array;
    const split = Math.min(ix.length, part.drawRange.count);
    const indices = new Indices(ix.length);
    for (let i = 0; i < ix.length; i++) indices[i] = base + ix[i];
    if (!part.boundingSphere) part.computeBoundingSphere();
    patches.push({
      name: mesh.name,
      first: base,
      vertices: n,
      // Keep a margin at the edge of the picture as the camera moves.
      sphere: new T.Sphere(part.boundingSphere.center, part.boundingSphere.radius + 1.5),
      fine: indices.subarray(0, split),
      coarse: indices.subarray(split),
      use: null,
    });
    count += split;
    base += n;
    w.g.remove(mesh);
    part.dispose();
  }
  const index = new T.BufferAttribute(new Indices(count), 1);
  g.setIndex(index);
  g.userData.patches = patches.map(({ name, first, vertices }) => ({ name, first, vertices }));
  const m = new T.Mesh(g, material);
  m.name = label;
  m.receiveShadow = true;
  w.g.add(m);
  // A far-away flight can still need many risers, but always fewer
  // indices than the fine pattern. Upload only on a change of detail.
  function layout() {
    let offset = 0;
    for (const { use } of patches) {
      if (!use) continue;
      index.array.set(use, offset);
      offset += use.length;
    }
    g.setDrawRange(0, offset);
    m.visible = offset > 0;
    if (!offset) return;
    index.clearUpdateRanges();
    index.addUpdateRange(0, offset);
    index.needsUpdate = true;
  }
  for (const q of patches) q.use = q.fine;
  layout();
  if (patches.every(q => !q.coarse.length)) return;
  index.setUsage(T.DynamicDrawUsage);
  return (frustum, eye, range) => {
    const limit = Math.max(41, range * 1.68);
    let changed = false;
    for (const q of patches) {
      const { sphere } = q;
      const dx = eye.x - sphere.center.x,
        dz = eye.z - sphere.center.z;
      const far = dx * dx + dz * dz > (limit + sphere.radius) ** 2;
      const use = !frustum.intersectsSphere(sphere) ? null : far && q.coarse.length ? q.coarse : q.fine;
      if (use === q.use) continue;
      changed = true;
      q.use = use;
    }
    if (changed) layout();
  };
}

export function courses(s, cloth) {
  sheets(s.w, s.paving, 'Palace · paving');
  const update = sheets(s.w, cloth, 'Palace · runner');
  if (update) s.detail.push(update);
}
