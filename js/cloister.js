// The Cloister of Candles, after concept-art/zones/zone_02_cloister_of_candles.png: cracked marble nobody has mended, arcades on
// twisted columns, roofless chapels, and wax over everything. The islands are raised by js/halcyon.js, which asks here what differs.
import { T, TAU, lerp, cyl, box, tor } from './gfx.js';
import { Kit, place, lathe, model } from './props.js';
import { H, IRON, GW, balustrade, bent, pier, chain, frieze } from './halcyon.js';
import { altar, bearer, candelabrum, coffer, crook, curve, drip, hanging, pierced, pinnacle, spill, tapers, twisted } from './gothic.js';

const flat = (dx, dz) => Math.atan2(-dz, dx),
  DARKDOOR = [0x34170a, 0x040202], // the way on into the house
  DARKGLOW = [0x5e3212, 0x060403]; // the back of a room with candles on its floor

/* ---------- the floor ---------- */
// some flags have gone to pieces where they lie
function slab(x, R, X, Y, W, Q) {
  if (R() > 0.24) return false;
  let P = [[[X, Y], [X + W, Y], [X + W, Y + Q], [X, Y + Q]]];
  for (let k = 0; k < 2; k++) {
    const a = R(0.5, 1.1) + k * R(1.2, 1.9),
      nx = Math.cos(a),
      ny = Math.sin(a),
      next = [];
    for (const poly of P) {
      // each piece breaks along a line of its own, or not at all
      const mx = poly.reduce((t, q) => t + q[0], 0) / poly.length + R(-14, 14),
        my = poly.reduce((t, q) => t + q[1], 0) / poly.length + R(-14, 14);
      if (k && R() < 0.5) {
        next.push(poly);
        continue;
      }
      const side = (q) => (q[0] - mx) * nx + (q[1] - my) * ny,
        u = [],
        v = [];
      poly.forEach((q, i) => {
        const o = poly[(i + 1) % poly.length],
          d = side(q),
          e = side(o);
        (d >= 0 ? u : v).push(q);
        if (d >= 0 !== e >= 0) {
          const t = d / (d - e),
            c = [lerp(q[0], o[0], t), lerp(q[1], o[1], t)];
          u.push(c);
          v.push(c);
        }
      });
      next.push(...[u, v].filter((q) => q.length > 2));
    }
    P = next;
  }
  for (const poly of P) {
    const v = R(-30, 8),
      way = () => {
        x.beginPath();
        poly.forEach((q, i) => (i ? x.lineTo(...q) : x.moveTo(...q)));
        x.closePath();
      };
    x.fillStyle = `rgb(${212 + v},${205 + v},${192 + v})`;
    way();
    x.fill();
    for (const [w, col] of [[8, 'rgba(66,52,40,.14)'], [2.4, 'rgba(58,48,40,.62)']]) {
      x.strokeStyle = col;
      x.lineWidth = w;
      way();
      x.stroke();
    }
  }
  return true;
}

/* ---------- the rim ---------- */
// wax along the foot of a rail, on top of it, and down its outer side
function waxed(w, p, { S, G, R }, A, B, ry) {
  const k = 0.42 / Math.hypot(A.x, A.z),
    on = (t, q = 0) => [lerp(A.x, B.x, t) * (1 - q), lerp(A.z, B.z, t) * (1 - q)],
    L = Math.hypot(B.x - A.x, B.z - A.z);
  if (R() < 0.9) {
    const [x, z] = on(R(0.3, 0.7), k);
    tapers(w, p, S, G, R, x, z, 6 + R(7), { along: ry, wide: L * R(0.2, 0.36), tall: R(0.8, 1.25), pool: 0.5 });
  }
  if (R() < 0.6) {
    const t = R(0.25, 0.75),
      [x, z] = on(t);
    drip(S, R, x, 0.92, z, ry + Math.PI, R(0.5, 1.1));
    if (R() < 0.75) drip(S, R, x, 0.93, z, ry, R(0.3, 0.7));
    tapers(w, p, S, G, R, x, z, 2 + R(2), { y: 0.93, along: ry, wide: 0.26, tall: 0.55, pool: 0 });
  }
}
// one bay of the great front: an arcade on twisted columns, dark rooms with candles behind it, windows above.
// ends: whether the building stops at its left and right, or meets the great doorway there ('door')
function bay(w, p, { S, G, R }, e, ends) {
  const { A, B } = e,
    L = Math.hypot(B.x - A.x, B.z - A.z) + 0.06,
    ry = flat(B.x - A.x, B.z - A.z) + Math.PI,
    cx = (A.x + B.x) / 2,
    cz = (A.z + B.z) / 2,
    m = place(cx, 0, cz, ry),
    at = (x, z) => [cx + Math.cos(ry) * x + Math.sin(ry) * z, cz - Math.sin(ry) * x + Math.cos(ry) * z],
    K = new Kit(),
    g = new Kit(),
    back = -2.7,
    top = 9.8,
    f = -0.55; // the plane of the front
  K.add(box(L + 0.5, -p.foot, 2.9), H.wall, { p: [0, p.foot / 2 - 0.02, back / 2 - 0.1], tex: ['ashlar', L / 7] }).add(box(L + 0.3, 0.12, 2.6), H.pale, { p: [0, 0, back / 2], tex: ['vein', 0.5] });
  // the back wall goes on round a corner, where the next bay takes it up, but never past the end of the building
  const [xa, xb] = [ends[0] ? -L / 2 - 0.1 : -L / 2 - 1.15, ends[1] ? L / 2 + 0.1 : L / 2 + 1.15],
    bw = xb - xa,
    bx = (xa + xb) / 2;
  K.add(new T.PlaneGeometry(bw, 6.6), H.hollow, { p: [bx, 3.3, back], tex: ['ashlar', 0.4] });
  pierced(K, L, 5.7, { w: L * 0.35, spring: 3.35, rise: 1.5, d: 0.6, gilt: false });
  for (const q of [ends[0] !== 'door' && -0.5, ends[1] === true && 0.5]) if (q) twisted(K, q * L, 0.44, 4.1, 0.25, 0.04);
  frieze(K, L, 5.45, 0.36);
  // rooms above, their sills running with wax
  const U = new Kit();
  pierced(U, L, top - 5.8, { w: L * 0.15, y0: 0.7, spring: 2.05, rise: 0.95, d: 0.5, open: false });
  U.add(box(L * 0.42, 0.13, 0.5), H.pale, { p: [0, 0.64, 0.3] });
  for (const q of [-1, 1]) U.add(cyl(0.14, 0.15, top - 6.1, 8, true), H.pale, { p: [(q * L) / 2, (top - 5.8) / 2, 0.3], tex: ['vein', 0.2] }).add(cyl(0.22, 0.13, 0.26, 8), H.gold, { p: [(q * L) / 2, top - 6.0, 0.3] });
  K.put(U, place(0, 5.78, 0));
  g.add(new T.PlaneGeometry(bw, 3.4), DARKGLOW, { p: [bx, 1.7, back + 0.05] });
  // a chair-height rail between the columns
  const a = at(-L / 2 + 0.2, f + 0.12),
    b = at(L / 2 - 0.2, f + 0.12);
  balustrade(S, ...a, ...b, 0.03);
  K.add(box(L + 0.2, 0.22, 1.3), H.pale, { p: [0, top, 0], tex: ['vein', 0.5] }).add(box(L + 0.1, 0.08, 1.12), H.gold, { p: [0, top - 0.17, 0] });
  K.add(box(L + 0.4, 0.2, 2.6), H.roof, { p: [0, top - 0.1, back / 2 - 0.1] }).add(box(L + 0.5, top, 0.3), H.wall, { p: [0, top / 2, back - 0.3], tex: ['ashlar', 0.5] });
  // something pointed wherever two bays meet
  for (const [q, o] of [[-1, ends[0]], [1, ends[1]]]) if (!o) K.add(box(0.62, 9.6 - 5.75, 0.62), H.marble, { p: [(q * L) / 2, 5.75 + (9.6 - 5.75) / 2, -0.06], tex: ['ashlar', 0.1] });
  if (ends[0] !== 'door') pinnacle(K, -L / 2, top, 0.1, 0.42, 1.8);
  if (ends[1] === true) pinnacle(K, L / 2, top, 0.1, 0.42, 1.8);
  // side walls, seen where the front comes to an end
  for (const [q, open] of [[-1, ends[0]], [1, ends[1]]]) if (open === true) K.add(box(0.36, top, -back), H.wall, { p: [q * (L / 2 - 0.1), top / 2, back / 2], tex: ['ashlar', 0.4] });
  S.put(K, new T.Matrix4().multiplyMatrices(m, place(0, 0, f)));
  G.put(g, new T.Matrix4().multiplyMatrices(m, place(0, 0, f)));
  // candles on the floor of the room, on the sill, and a lamp in the arch
  const inside = at(0, f - 1.0);
  tapers(w, p, S, G, R, ...inside, 7, { along: ry, wide: L * 0.32, tall: 1.4, y: 0.06, lamp: 0.55 });
  const sill = at(0, f + 0.36);
  tapers(w, p, S, G, R, ...sill, 4, { y: 6.48, along: ry, wide: 0.42, tall: 0.6, pool: 0 });
  drip(S, R, ...[sill[0], 6.48, sill[1]], ry, 0.95);
  drip(S, R, ...[at(R(-0.7, 0.7), 0)[0], 0.95, at(0, f + 0.14)[1]], ry, 0.8);
  const arch = at(0, f + 0.1);
  hanging(w, p, S, G, arch[0], 4.7, arch[1], { drop: 0.8, s: 1.05 });
}
// the great doorway: an arch two storeys high, steps going up into a vaulted porch, and at the back of it a small dark door
function porch(w, p, { S, G, R }, e) {
  const { A, B } = e,
    W = Math.hypot(B.x - A.x, B.z - A.z) + 0.06,
    ry = flat(B.x - A.x, B.z - A.z) + Math.PI,
    cx = (A.x + B.x) / 2,
    cz = (A.z + B.z) / 2,
    at = (x, z) => [cx + Math.cos(ry) * x + Math.sin(ry) * (z - 0.55), cz - Math.sin(ry) * x + Math.cos(ry) * (z - 0.55)],
    K = new Kit(),
    g = new Kit(),
    D = 5.2,
    top = 11.3,
    half = W / 2 - 0.72, // of the opening
    spring = 5.7,
    rise = Math.min(4.3, half * 1.5),
    N = 6,
    up = 0.17,
    y0 = N * up;
  K.add(box(W + 0.3, -p.foot, D + 0.7), H.wall, { p: [0, p.foot / 2 - 0.02, -D / 2], tex: ['ashlar', W / 7] });
  // the front
  pierced(K, W, top, { w: half, spring, rise, d: 0.9 });
  for (const q of [-1, 1]) {
    const x = q * (half + 0.42);
    K.add(box(1.0, 0.9, 1.0), H.marble, { p: [x, 0.45, 0.42], tex: ['vein', 0.3] }).add(box(1.1, 0.12, 1.1), H.pale, { p: [x, 0.92, 0.42] });
    twisted(K, x, 0.42, 4.4, 0.33, 0.96);
    K.add(box(1.0, 0.5, 0.9), H.marble, { p: [x, 5.6, 0.42], tex: ['vein', 0.2] }).add(box(1.2, 0.16, 1.1), H.pale, { p: [x, 5.92, 0.42] });
    K.add(cyl(0.27, 0.29, top - 6.5, 10, true), H.pale, { p: [x, 6 + (top - 6.5) / 2, 0.42], tex: ['vein', 0.3] }).add(cyl(0.42, 0.26, 0.4, 8), H.gold, { p: [x, top - 0.45, 0.42] });
    // gilt roundels beside the point of the arch
    const o = [q * half * 0.72, spring + rise * 0.86, 0.47];
    K.add(tor(0.46, 0.06, 16), H.gold, { p: o }).add(tor(0.22, 0.05, 10), H.gold, { p: o });
    for (let i = 0; i < 4; i++) K.add(tor(0.11, 0.03, 7), H.gold, { p: [o[0] + Math.cos((i * TAU) / 4) * 0.33, o[1] + Math.sin((i * TAU) / 4) * 0.33, o[2]] });
    pinnacle(K, x, top, 0.1, 0.62, 2.9);
  }
  K.add(box(W + 0.2, 0.22, 1.3), H.pale, { p: [0, top, 0], tex: ['vein', 0.5] }).add(box(W + 0.1, 0.08, 1.12), H.gold, { p: [0, top - 0.17, 0] });
  const lean = 0.48,
    slope = W / 2 / Math.cos(lean),
    peak = (W / 2) * Math.tan(lean),
    face = new T.Shape([[-W / 2, 0], [W / 2, 0], [0, peak]].map((q) => new T.Vector2(...q)));
  K.add(new T.ExtrudeGeometry(face, { depth: 0.6, bevelEnabled: false }).translate(0, 0, -0.3), H.marble, { p: [0, top + 0.1, 0] });
  for (const q of [-1, 1])
    K.add(box(slope + 0.2, 0.26, 1.0), H.pale, { p: [(q * W) / 4, top + 0.2 + peak / 2, 0], r: [0, 0, -q * lean] }).add(box(slope + 0.2, 0.07, 1.1), H.gold, { p: [(q * W) / 4, top + 0.37 + peak / 2, 0], r: [0, 0, -q * lean] });
  K.add(tor(0.4, 0.07, 16), H.gold, { p: [0, top + 0.1 + peak * 0.42, 0.34] }).add(cyl(0.36, 0.36, 0.1, 14), H.hollow, { p: [0, top + 0.1 + peak * 0.42, 0.28], r: [Math.PI / 2, 0, 0] });
  // the steps, and the floor they lead to
  for (let i = 0; i < N; i++) {
    const z = 0.5 - i * 0.34;
    K.add(box(half * 2, up, z + D), i % 2 ? H.pale : H.marble, { p: [0, (i + 0.5) * up, (z - D) / 2], tex: ['vein', 0.9] });
  }
  const z1 = 0.5 - N * 0.34;
  for (const q of [-1, 1]) {
    const x = q * (half - 0.17),
      l = 0.5 - z1;
    K.add(box(0.3, 0.2, Math.hypot(l, y0)), H.pale, { p: [x, y0 / 2 + 0.72, (0.5 + z1) / 2], r: [Math.atan2(y0, l), 0, 0] });
    for (let i = 0; i < 5; i++) K.add(cyl(0.07, 0.1, 0.62, 6, true), H.pale, { p: [x, ((i + 0.5) / 5) * y0 + 0.34, lerp(0.5, z1, (i + 0.5) / 5)] });
    K.add(box(0.42, 1.1, 0.42), H.marble, { p: [x, y0 + 0.5, z1 - 0.1], tex: ['vein', 0.1] }).add(box(0.52, 0.1, 0.52), H.pale, { p: [x, y0 + 1.08, z1 - 0.1] });
  }
  // the vault, with ribs under it
  const arc = curve(half + 0.06, spring, rise, 6);
  arc.slice(1).forEach(([x, y], i) => {
    const [u, v] = arc[i];
    K.add(box(Math.hypot(x - u, y - v) + 0.05, 0.14, D), H.stone, { p: [(x + u) / 2, (y + v) / 2 + 0.07, -D / 2], r: [0, 0, Math.atan2(y - v, x - u)] });
  });
  for (const z of [-D * 0.36, -D * 0.68]) bent(K, curve(half, spring, rise, 6).map(([x, y]) => [x, y, z]), 0.13, H.pale, 14);
  // its walls: a blind arch on either hand, and a door in three orders at the back
  for (const q of [-1, 1]) {
    const V = new Kit();
    pierced(V, D, spring + 0.6, { w: 1.25, y0: y0 + 0.05, spring: 3.7, rise: 1.25, d: 0.4, gilt: false, col: H.pale, open: false });
    frieze(V, D, spring - 0.1, 0.24);
    K.put(V, place(q * (half + 0.2), 0, -D / 2, (-q * Math.PI) / 2));
    K.add(box(0.2, top, D), H.wall, { p: [q * (half + 0.5), top / 2, -D / 2], tex: ['ashlar', 0.6] });
    twisted(K, q * (half - 0.5), -D + 0.95, spring - y0 - 0.4, 0.27, y0);
  }
  const V = new Kit();
  pierced(V, half * 2 + 0.6, top - 0.2, { w: 1.45, y0, spring: 3.5, rise: 1.7, d: 0.4, col: H.pale });
  K.put(V, place(0, 0, -D + 0.4));
  [1.2, 0.95].forEach((o, i) => {
    const O = new Kit();
    pierced(O, 3.2, 5.6, { w: o, y0, spring: 3.4, rise: 1.6 - i * 0.2, d: 0.3, gilt: false });
    K.put(O, place(0, 0, -D + 0.12 - i * 0.24));
  });
  frieze(K, half * 2, spring - 0.1 + 0.35, -D + 0.68);
  g.add(new T.PlaneGeometry(2.4, 5), DARKDOOR, { p: [0, 2.5 + y0, -D - 0.3] });
  K.add(box(W, 0.2, D), H.roof, { p: [0, top - 0.1, -D / 2] }).add(box(W, top, 0.3), H.wall, { p: [0, top / 2, -D - 0.5], tex: ['ashlar', 0.8] });
  const m = new T.Matrix4().multiplyMatrices(place(cx, 0, cz, ry), place(0, 0, -0.55));
  S.put(K, m);
  G.put(g, m);
  // candles along the walls, up the steps and before the door
  for (const q of [-1, 1]) {
    tapers(w, p, S, G, R, ...at(q * 1.75, -D + 1.35), 8, { y: y0, along: ry, wide: 0.5, tall: 1.5, lamp: 1.1 });
    tapers(w, p, S, G, R, ...at(q * (half - 0.45), -D * 0.55), 6, { y: y0, along: ry + Math.PI / 2, wide: 0.8, tall: 1.1, pool: 0 });
    tapers(w, p, S, G, R, ...at(q * (half - 0.62), -0.1), 4, { y: up, wide: 0.16, tall: 0.9, pool: 0 });
    tapers(w, p, S, G, R, ...at(q * (half - 0.17), z1 - 0.1), 3, { y: y0 + 1.13, wide: 0.15, tall: 0.6, pool: 0 });
    drip(S, R, ...[at(q * (half - 0.17), 0)[0], y0 + 1.1, at(q * (half - 0.17), z1 + 0.17)[1]], ry, 0.6);
    const l = at(q * half * 0.55, -1.6);
    hanging(w, p, S, G, l[0], spring + rise * 0.6, l[1], { drop: 3.4, s: 1.5 });
  }
}
// a whole straight wall of that front; the doorway goes in the middle of the longest one
function front(w, p, kit, run, ends, door) {
  const { A } = run[0],
    { B } = run.at(-1),
    L = Math.hypot(B.x - A.x, B.z - A.z),
    part = (t0, t1) => ({ A: { x: lerp(A.x, B.x, t0), z: lerp(A.z, B.z, t0) }, B: { x: lerp(A.x, B.x, t1), z: lerp(A.z, B.z, t1) } }),
    // bays from t0 to t1. A bay's own left is towards B
    bays = (t0, t1, b, a) => {
      const n = Math.max(1, Math.round((L * (t1 - t0)) / 3.2));
      for (let i = 0; i < n; i++) bay(w, p, kit, part(lerp(t0, t1, i / n), lerp(t0, t1, (i + 1) / n)), [i === n - 1 && b, !i && a]);
    };
  if (!door) return bays(0, 1, ...ends);
  // what is left beside the doorway is enough for a bay on either hand, or it takes the whole wall
  const W = L > 9.6 ? Math.min(7.6, L - 5) : Math.min(L, 7.6),
    t = (1 - W / L) / 2;
  if (t > 0.01) {
    bays(0, t, 'door', ends[1]);
    bays(1 - t, 1, ends[0], 'door');
  }
  const d = part(t, 1 - t);
  porch(w, p, kit, d);
  p.door = { x: (d.A.x + d.B.x) / 2, z: (d.A.z + d.B.z) / 2, w: W / 2 };
}

// at the corners of a court, what is left of the walls that joined it to the next: a great pier, a column, half an arch
function remnant(S, R, A) {
  const K = new Kit(),
    h = R(4.6, 6.2),
    q = R() < 0.5 ? 1 : -1;
  K.add(box(1.5, 0.5, 1.5), H.stone, { p: [0, 0.25, 0] })
    .add(box(1.15, h, 1.15), H.marble, { p: [0, h / 2, 0], tex: ['ashlar', 0.3] })
    .add(box(1.4, 0.16, 1.4), H.gold, { p: [0, h * 0.7, 0] })
    .add(box(1.5, 0.2, 1.5), H.pale, { p: [0, h * 0.7 + 0.17, 0] });
  frieze(K, 1.2, h * 0.7 - 0.36, 0.6);
  for (const s of [-1, 1]) twisted(K, s * 0.46, 0.82, h * 0.7 - 0.6, 0.18);
  // the spring of an arch, broken off
  for (let i = 0; i < 4; i++) {
    const a = 0.12 + i * 0.27;
    K.add(box(0.62, 0.55, 0.8), i % 2 ? H.pale : H.marble, { p: [q * (0.55 + (1 - Math.cos(a)) * 2.3), h * 0.72 + Math.sin(a) * 2.1, 0], r: [0, 0, -q * a], tex: ['vein', 0.1] });
  }
  K.add(box(0.9, 0.5, 0.95), H.marble, { p: [-q * 0.1, h + 0.18, 0], r: [0.05, 0.3, 0.12 * q], tex: ['ashlar', 0.1] });
  S.put(K, place(A.x * 1.03, 0, A.z * 1.03, A.a + Math.PI));
}

/* ---------- the zone ---------- */
export const cloister = {
  id: 'cloister',
  look: {
    marble: [0x979085, 0xece6da],
    pale: [0x9f978a, 0xece6da],
    stone: [0x5a544c, 0xb4ada0],
    gold: [0x74500f, 0xdba43c],
    wall: [0x8a847b, 0xeae5db],
    hollow: [0x17120f, 0x3d3228],
    niche: [0x7a5634, 0x100c0a],
    roof: [0x3a221a, 0x6a4030],
    vein: 'aged',
  },
  flags: {
    ground: '#6b5f51',
    tint: (v, warm) => [218 + v + warm * 0.4, 211 + v, 199 + v - warm * 0.7],
    crack: '#4a3f35',
    breaks: [3, 12, 0.5],
    slab,
  },
  wear: { dirt: '84,62,42', bed: '122,102,80', chip: [204, 195, 178] },
  foot: -6.4,
  tops: ['ball', 'urn', 'ball'],
  chapel: { meadow: 3.7, grove: 3.7 },
  rim(w, p, e, i, { S, G, R, north, first, top }) {
    const { A, B } = e,
      kit = { S, G, R };
    if (p.kind === 'ruins' && north) {
      const E = p.out.E,
        there = (q) => q && !q.way && Math.cos(q.n) < -0.5,
        of = (k) => {
          const L = [E[k]];
          while (there(E[k + L.length]) && E[k + L.length].n === E[k].n) L.push(E[k + L.length]);
          return L;
        },
        starts = (k) => there(E[k]) && !(there(E[k - 1]) && E[k - 1].n === E[k].n);
      if (!starts(i)) return;
      const long = (L) => Math.hypot(L.at(-1).B.x - L[0].A.x, L.at(-1).B.z - L[0].A.z) + Math.min(0, -Math.cos(L[0].n) - 0.8) * 9,
        runs = E.map((_, k) => starts(k) && of(k)).filter(Boolean),
        mine = runs.find((L) => L[0] === e);
      front(w, p, kit, mine, [!there(E[(i + mine.length) % E.length]), !there(E[(i + E.length - 1) % E.length])], runs.every((L) => long(L) <= long(mine)));
      return;
    }
    const ry = flat(B.x - A.x, B.z - A.z),
      part = (t0, t1) => balustrade(S, lerp(A.x, B.x, t0), lerp(A.z, B.z, t0), lerp(A.x, B.x, t1), lerp(A.z, B.z, t1)),
      gone = R() < 0.16;
    if (gone) {
      const t = R(0.25, 0.45);
      part(0, t);
      spill(S, R, lerp(A.x, B.x, 0.7) * 0.985, lerp(A.z, B.z, 0.7) * 0.985, 5, 0.6);
    } else part(0, 1);
    if (e.turns && Math.cos(e.mid) < 0.62 && [-2, -1, 0, 1].every((k) => !p.out.E.at((i + k) % p.out.E.length).way)) remnant(S, R, A); // never where it would hide a way out
    else if (!first) pier(S, A.x, A.z, 0, A.a, top);
    if (!gone) waxed(w, p, kit, A, B, ry);
    // now and then a lamp held out over the drop
    if (i % 5 === 2 && Math.cos(e.mid) < 0.4) {
      const h = crook(S, A.x * 1.015, A.z * 1.015, A.a, 3.3, 1.5);
      hanging(w, p, S, G, ...h, { drop: 0.55, s: 1.1 });
      w.lamps.push([p.x + h[0], h[1] - 1, p.z + h[2], 0.5, -40]);
    }
  },
  // a roofless apse with an altar in it
  raise(w, p, { S, G, R, F }) {
    const { a, h } = p.chapel,
      ry = a + Math.PI,
      ox = Math.sin(a) * p.r,
      oz = Math.cos(a) * p.r,
      at = (x, z) => [ox + Math.cos(ry) * x + Math.sin(ry) * z, oz - Math.sin(ry) * x + Math.cos(ry) * z],
      put = (K, x, y, z, r = 0, s = 1) => {
        const q = at(x, z);
        S.put(K, place(q[0], y, q[1], ry + r, s));
      },
      r = h - 0.35;
    F.fan(Array.from({ length: 20 }, (_, i) => at(Math.sin((i / 20) * TAU) * h, Math.cos((i / 20) * TAU) * h)), 0.028, 0.97);
    const base = new Kit();
    base
      .add(cyl(h + 0.05, h + 0.05, -p.foot, 20, true), H.wall, { p: [0, p.foot / 2, 0], tex: ['ashlar', 3] })
      .add(cyl(h + 0.2, h + 0.12, 0.2, 20, true), H.pale, { p: [0, -0.08, 0] })
      .add(cyl(h + 0.14, h + 0.14, 0.07, 20, true), H.gold, { p: [0, -0.5, 0] })
      .add(cyl(h + 0.1, h + 0.1, 0.34, 20, true), H.stone, { p: [0, -0.32, 0] })
      .add(cyl(h + 0.14, h + 0.14, 0.07, 20, true), H.gold, { p: [0, -0.16, 0] });
    put(base, 0, 0, 0);
    // five faces of wall; what is left of them is highest behind the altar
    const step = 0.6,
      wide = 2 * r * Math.tan(step / 2) + 0.1,
      UP = [
        [3.3, [[-1, 0.8], [-0.4, 1], [0.1, 0.92], [0.4, 0.98], [1, 1]]],
        [4.7, [[-1, 0.84], [-0.7, 0.97], [0.2, 1], [1, 1]]],
        [6.3, [[-1, 0.8], [-0.66, 0.9], [-0.3, 0.97], [0.3, 1], [0.7, 0.9], [1, 0.84]]],
        [4.9, [[-1, 1], [-0.2, 1], [0.5, 0.93], [1, 0.8]]],
        [3.6, [[-1, 1], [-0.3, 0.95], [0, 0.99], [0.6, 0.8], [1, 0.72]]],
      ];
    UP.forEach(([H0, top], i) => {
      const o = (i - 2) * step,
        K = new Kit(),
        mid = i === 2,
        side = i % 2 === 1;
      pierced(K, wide, H0, { w: mid ? 0.72 : 0.62, y0: mid ? 1.5 : 0.5, spring: mid ? 3.5 : Math.min(2.5, H0 - 1.4), rise: mid ? 1.3 : 0.8, d: 0.62, top, open: !side });
      frieze(K, wide * 0.94, H0 * 0.78 > 4 ? 0.95 : 0.3, 0.3);
      if (side) K.add(box(1.0, 0.34, 0.5), H.pale, { p: [0, 0.34, 0.24] }).put(model('saint'), place(0, 0.5, 0.05, 0, 0.92));
      for (const q of [-1, 1]) {
        const c = Math.min(H0 * 0.72, 4.2);
        K.add(cyl(0.12, 0.14, c, 8, true), H.pale, { p: [q * (wide / 2 - 0.04), c / 2, 0.36], tex: ['vein', 0.2] }).add(cyl(0.24, 0.13, 0.3, 8), H.gold, { p: [q * (wide / 2 - 0.04), c, 0.36] });
      }
      if (mid) K.add(cyl(0.16, 0.1, 0.5, 6), H.pale, { p: [-0.85, H0 * 0.9 + 0.3, 0] });
      put(K, Math.sin(o) * r, 0, -Math.cos(o) * r, -o);
      if (i !== 2) {
        const q = at(Math.sin(o) * (r - 0.75), -Math.cos(o) * (r - 0.75));
        tapers(w, p, S, G, R, ...q, 5 + R(4), { along: ry - o, wide: 0.7, tall: 0.95, pool: 0.45 });
      }
    });
    spill(S, R, ...at(-h + 0.9, 0.7), 5, 0.6);
    // the altar, on two round steps
    const K = new Kit();
    for (let i = 0; i < 2; i++) K.add(cyl(2.15 - i * 0.34, 2.15 - i * 0.34, 0.16, 22), i ? H.pale : H.marble, { p: [0, 0.08 + i * 0.16, 0], tex: ['vein', 1.2] });
    const T0 = new Kit();
    altar(T0, 2.2);
    K.put(T0, place(0, 0.32, -0.45));
    put(K, 0, 0, -0.95);
    const q = at(0, -1.4);
    tapers(w, p, S, G, R, ...q, 13, { y: 1.34, along: ry, wide: 0.98, tall: 1, lamp: 0.95 });
    for (const s of [-0.7, 0.05, 0.65]) {
      const d = at(s, -1.02);
      drip(S, R, d[0], 1.33, d[1], ry, 0.55);
    }
    for (const s of [-1, 1]) tapers(w, p, S, G, R, ...at(s * 1.55, -0.1), 6, { wide: 0.4, tall: 0.8, y: 0.0 });
    // a rail from the walls back to the rim
    for (const s of [-1, 1]) {
      const u = at(s * Math.sin(1.55) * (h - 0.2), -Math.cos(1.55) * (h - 0.2)),
        v = at(s * (h - 0.06), 0.65);
      balustrade(S, ...u, ...v);
      pier(S, ...v, 0, ry, 'urn');
    }
    w.solids.push({ x: p.x + at(0, -1.2)[0], z: p.z + at(0, -1.2)[1], r: 2.1 });
  },
  gate(S, G) {
    const K = new Kit();
    pierced(K, 6.1, 5.1, { w: 1.86, spring: 2.6, rise: 1.75, d: 0.62, top: [[-1, 0.9], [-0.86, 1], [0.5, 1], [0.62, 0.93], [0.84, 0.95], [1, 0.8]] });
    for (const f of [0, Math.PI]) {
      const B = new Kit();
      frieze(B, 5.3, 4.72, 0.3);
      K.put(B, place(-0.2, 0, 0, f));
    }
    for (const q of [-1, 1]) for (const z of [-0.5, 0.5]) twisted(K, q * GW, z, 3.1, 0.16);
    K.add(cyl(0.34, 0.34, 0.1, 8), H.pale, { p: [-2.5, 5.15, 0] }).add(lathe([[0.12, 0], [0.07, 0.1], [0.24, 0.3], [0.2, 0.5], [0.05, 0.62], [0, 0.85]], 8), H.gold, { p: [-2.5, 5.2, 0] });
    S.put(K, new T.Matrix4());
    chain(S, [0, 4.2, 0], [0, 3.62, 0], 0, 0.05);
    S.add(cyl(0.05, 0.25, 0.22, 6), IRON, { p: [0, 3.52, 0] }).add(cyl(0.2, 0.1, 0.1, 6), IRON, { p: [0, 2.94, 0] });
    G.add(cyl(0.2, 0.15, 0.44, 6), [0xd07820, 0xffd488], { p: [0, 3.2, 0] });
  },
  // on the round towers: one great candelabrum in a ring of candles
  beacon(w, p, { S, G, R }, x, y, z) {
    candelabrum(w, p, S, G, x, z, { y, s: 1.35, lamp: 1 });
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU + 0.4;
      tapers(w, p, S, G, R, x + Math.sin(a) * 0.95, z + Math.cos(a) * 0.95, 4, { y: y + 0.005, wide: 0.3, tall: 0.7, pool: 0 });
    }
  },
  // candles on every bridge
  span(w, { S, G, R, w: half, s0, s1, at }) {
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const z = lerp(s0 + 1.2, s1 - 0.9, (i + 0.5) / 3) + R(-0.4, 0.4),
          c = at(s * (half - 0.4), z);
        // the bridge is turned, so the light is put where it will be seen
        tapers(w, { x: c[0] - s * (half - 0.4), z: c[1] - z }, S, G, R, s * (half - 0.4), z, 5, { along: Math.PI / 2, wide: 0.6, tall: 0.8, pool: 0.4 });
        if (i !== 1) drip(S, R, s * half, 0.92, z, (s * Math.PI) / 2, 0.8);
      }
    chain(S, [half + 0.3, -0.7, s0 + 0.4], [half + 0.3, -0.7, s1 - 0.4], 1.6, 0.13);
  },
  furnish(w, p, o) {
    const { S, G, R, solid } = o,
      // nothing tall in front of the great doorway
      free = (...a) => {
        for (let i = 0; i < 6; i++) {
          const q = o.free(...a);
          if (!q || !p.door || Math.hypot(q[0] - p.door.x, q[1] - p.door.z) > p.door.w + 1.6) return q;
        }
      },
      stand = (n, r = p.r - 1.35) => {
        for (let i = 0; i < n; i++) {
          const q = free(r, p.r - 1.0, 4.4, 2.9);
          if (!q) continue;
          candelabrum(w, p, S, G, q[0], q[1], { s: 1.15, ry: R(TAU) });
          tapers(w, p, S, G, R, q[0], q[1], 7, { wide: 0.75, tall: 0.9, pool: 0 });
          solid(q[0], q[1], 0.42, 1.5);
        }
      },
      saints = (n) => {
        for (let i = 0; i < n; i++) {
          const q = free(p.r - 1.5, p.r - 1.15, 4.6, 3.1);
          if (!q) continue;
          const s = R(1.1, 1.25);
          bearer(w, p, S, G, R, q[0], 0, q[1], Math.atan2(-q[0], -q[1]) * (q[1] > 0 ? 1 : 0.7), s, 0.85);
          tapers(w, p, S, G, R, q[0] - (q[0] / p.r) * 1.25, q[1] - (q[1] / p.r) * 1.25, 6, { wide: 0.6, tall: 0.75, pool: 0.4 });
          solid(q[0], q[1], 0.95 * s, 1.9);
        }
      },
      chests = (n) => {
        for (let i = 0; i < n; i++) {
          const q = free(p.r - 1.6, p.r - 1.2, 3.4);
          if (!q) continue;
          coffer(S, q[0], q[1], Math.atan2(-q[0], -q[1]) + R(-0.4, 0.4), 1.05);
          solid(q[0], q[1], 0.75);
        }
      };
    if (p.kind === 'dock') {
      w.terrace_dock(p, o);
      stand(1);
      saints(1);
    } else if (p.kind === 'vault') {
      w.terrace_vault(p, o);
    } else {
      saints({ meadow: 2, ruins: 2, grove: 5 }[p.kind]);
      stand({ meadow: 3, ruins: 4, grove: 2 }[p.kind]);
      chests(p.kind === 'ruins' ? 2 : 1);
      // fallen pieces, out of the way
      const q = free(p.r - 1.9, p.r - 1.4, 3.6);
      if (q) {
        spill(S, R, q[0], q[1], 9, 0.8);
        solid(q[0], q[1], 0.7);
      }
    }
    },
};
