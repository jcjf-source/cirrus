// The stair up to the shrine, and flagstones laid over the courses of the
// gallery. Scenery only: nobody walks behind the rail of the fighting floor.
import { T, box } from './gfx.js';
import { TIER } from './court_edge.js';
import { flags } from './night_path.js';

const { sin, cos } = Math;
const STONE = 0x6a5c51, DARK = 0x4a403b, CAP = 0x7c6c5e, BRASS = [0x4c3622, 0x8d6c45];
// How far the stair reaches to either side, and where its first riser stands.
export const WAY = { half: 2.6, start: 17.72, rise: 0.24, tread: 0.36 };

export function chancel(w, p, S, tile) {
  const { half, start, rise, tread } = WAY, n = Math.round(TIER.top / rise), foot = start + tread * n + 0.7;
  for (let i = 0; i < n; i++) {
    const front = start + tread * i, h = rise * (i + 1);
    S.add(box(half * 2, h, foot - front), i % 2 ? STONE : 0x61544b, { p: [0, h / 2, -(front + foot) / 2], tex: ['ashlar', 0.9] })
      // a worn nosing, so that every tread has an edge in the dark
      .add(box(half * 2 + 0.04, 0.06, 0.12), CAP, { p: [0, h - 0.02, -front + 0.01], tex: ['vein', 0.3] });
  }
  for (const s of [-1, 1]) {
    const x = s * (half + 0.36);
    S.add(box(0.66, TIER.top + 0.16, foot - start - 0.5), DARK, { p: [x, TIER.top / 2, -(start + foot + 0.5) / 2], tex: ['ashlar', 0.6] })
      .add(box(0.78, 0.14, foot - start - 0.4), CAP, { p: [x, TIER.top + 0.13, -(start + foot + 0.5) / 2], tex: ['vein', 0.4] });
    for (const [z, h] of [[start + 0.22, 1.32], [foot - 0.1, TIER.top + 0.86]])
      S.add(box(0.86, h, 0.86), STONE, { p: [x, h / 2, -z], tex: ['ashlar', 0.4] })
        .add(box(0.9, 0.07, 0.9), BRASS, { p: [x, h - 0.2, -z] })
        .add(box(1.04, 0.16, 1.04), CAP, { p: [x, h + 0.06, -z], tex: ['vein', 0.2] });
  }

  // Wax has come down from the shrine on one side of the way. Candles stand on
  // the posts at the foot of it.
  w.night.place('lampSpill', p.x + 1.72, p.z - start, 0, 1, 0);
  for (const s of [-1, 1]) w.night.place('lampVigil', p.x + s * (half + 0.36), p.z - start - 0.22, 0, 0.8, 1.45);

  w.glints.push([p.x, 1.1, p.z - 18.7, 0.3, 0.74, 0xffcf96]);

  // The same flags as the nave, a little above each course.
  const P = [], N = [], U = [], C = [], I = [], { angles, radius } = p.gallery;
  const lay = (r0, r1, y, shade) => {
    const from = P.length / 3;
    for (const o of angles) for (const r of [r0, r1 || radius(o) - 0.05]) {
      const x = -sin(o) * r, z = -cos(o) * r;
      P.push(x, y, z); N.push(0, 1, 0); U.push(x / 14, z / 14); C.push(shade, shade, shade);
    }
    for (let i = 0; i < angles.length - 1; i++) {
      const a = from + 2 * i;
      I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  };
  // The risers are faced with it too, down to the floor of the court.
  const face = (r, y0, y1, shade) => {
    const from = P.length / 3;
    for (const o of angles) for (const y of [y0, y1]) {
      P.push(-sin(o) * r, y, -cos(o) * r); N.push(sin(o), 0, cos(o)); U.push(o * r / 14, y / 14); C.push(shade, shade, shade);
    }
    for (let i = 0; i < angles.length - 1; i++) {
      const a = from + 2 * i;
      I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  };
  lay(18.52, 19.2, 0.486, 1);
  lay(19.22, 19.9, 0.966, 0.92);
  lay(19.92, 0, TIER.top + 0.006, 0.9);
  face(18.485, 0, 0.48, 1.15);
  face(19.185, 0.48, 0.96, 1.1);
  face(19.885, 0.96, TIER.top, 1.1);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
  g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  // Wind every triangle to face the light, whichever way the gallery was measured.
  for (let i = 0; i < I.length; i += 3) {
    const [a, b, c] = I.slice(i, i + 3).map(k => new T.Vector3().fromArray(P, k * 3));
    const n = b.sub(a).cross(c.sub(a));
    if (n.dot(a.fromArray(N, I[i] * 3)) < 0) [I[i], I[i + 1]] = [I[i + 1], I[i]];
  }
  g.setIndex(I);
  const m = new T.Mesh(g, flags('lamps', tile));
  m.position.set(p.x, 0, p.z);
  m.receiveShadow = true;
  w.g.add(m);
}
