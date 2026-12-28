import { T, box, cyl } from './gfx.js';
import { Kit, place } from './props.js';
import { rim } from './footprint.js';
import { bendAt } from './promenade.js';
import { put } from './terrace_parts.js';
import { panel } from './realm_stone.js';

const { hypot, atan2, sin, cos, ceil, PI } = Math;

// Use exactly the same arc for both edges, including the short straight
// sections between a tangent point and the stone lip of each terrace.
export function sweep(w, b, mat, skin, railing) {
  const radius = b.w + .19, arc = b.bend, { P } = w.lay;
  const count = ceil(2 * arc.alpha * (arc.radius + radius) / 1.033);
  const end = count + 2;
  function point(j, x) {
    if (j > 0 && j < end) return bendAt(arc, (j - 1) / count, x);
    const p = P[j ? b.b : b.a], q = bendAt(arc, j ? 1 : 0, x);
    const length = (arc.run - rim(p) + .077) * (j ? 1 : -1);
    return { x: q.x + sin(q.a) * length, z: q.z + cos(q.a) * length, a: q.a };
  }
  const K = new Kit(), g = new T.PlaneGeometry(radius * 2, 1, 1, end);
  const { position: pos, uv } = g.attributes;
  g.setAttribute('color', new T.BufferAttribute(new Float32Array(pos.count * 3).fill(1), 3));
  for (let i = 0; i <= end; i++) {
    for (let j = 0; j < 2; j++) {
      const s = j ? 1 : -1;
      const { x, z } = point(i, s * radius);
      const k = i * 2 + j;
      pos.setXYZ(k, x, .012, z);
      uv.setXY(k, x / skin.tile, -z / skin.tile);
      if (!i) continue;
      const q = point(i - 1, s * radius);
      const length = hypot(x - q.x, z - q.z), yaw = atan2(x - q.x, z - q.z) + s * PI / 2;
      const bay = new Kit();
      bay.add(box(length + .071, 1.68, .763), skin.wall, { p: [0, -.858, -.226], tex: ['ashlar'] });
      bay.add(box(length + .095, .192, .858), skin.cap, { p: [0, -.13, -.179] });
      bay.add(box(length + .088, .131, .852), skin.trim, { p: [0, -.239, -.119] });
      bay.add(box(length + .079, .113, .797), skin.trim, { p: [0, -1.448, -.153] });
      if (i % 4 === 0) bay.add(cyl(.299, .169, .657, 7), skin.trim, { p: [0, -1.936, -.133] });
      railing(bay, length, i % 5 === 0);
      K.put(bay, place((q.x + x) / 2, 0, (q.z + z) / 2, yaw));
    }
  }
  g.computeVertexNormals();
  panel(w, mat, g, 0, 0, 0, 0);
  put(w, K);
}
