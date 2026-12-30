// What the Cloister of Candles and the Rose Window Reliquary have in common: pointed arches, wax and flame, robed saints that hold
// a bowl, lamps on chains, and the soft light round all of it. Colours come from H, so everything here is made inside a zone.
import { T, TAU, sph, cyl, cone, box, tor } from './gfx.js';
import { Kit, place, lathe, hero, hole, thin, OPENING } from './props.js';
import { standHere } from './stands.js';
import { CANDLE } from './firelight.js';
import { H, IRON, FLAME, once, bent, chain } from './halcyon.js';

const WAX = [0xb9a888, 0xf6ead0],
  POOLED = 0xd9ccb0;

/* ---------- wax ---------- */
// where wax has run together: a flat blot with a ragged edge
function blot(S, R, x, y, z, r) {
  const n = 11,
    s = new T.Shape();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU,
      d = r * R(0.6, 1.25);
    i ? s.lineTo(Math.cos(a) * d, Math.sin(a) * d) : s.moveTo(Math.cos(a) * d, Math.sin(a) * d);
  }
  S.add(new T.ShapeGeometry(s, 1).rotateX(-Math.PI / 2), POOLED, { p: [x, y, z] });
}
// a flame on a wick; js/firelight.js draws every one of them together
const light = (w, p, x, y, z, s = 0.2) => (w.wicks ||= []).push([p.x + x, y, p.z + z, s]);
// one fat candle and its flame
function taper(w, p, S, G, x, y, z, r, h) {
  S.add(cyl(r * 0.94, r * 1.08, h, 7), WAX, { p: [x, y + h / 2, z] });
  // the wax glows for a little way under the flame
  G.add(cyl(r * 0.97, r * 0.98, Math.min(h * 0.4, 0.13), 7, true), [0x8a5a28, 0xe8b878], { p: [x, y + h - Math.min(h * 0.4, 0.13) / 2 + 0.002, z] });
  light(w, p, x, y + h, z, 0.17 + r * 0.55);
}
// n of them in a drift, tallest in the middle, standing in what they have shed. along: spread out on a line that way
export function tapers(w, p, S, G, R, x, z, n, { y = 0, along = null, wide = 0.55, tall = 1, lamp = 0, pool = 0.42 } = {}) {
  const put = [];
  for (let i = 0; i < n; i++) {
    let X, Z, m;
    for (let k = 0; k < 9; k++) {
      if (along === null) {
        const a = R(TAU),
          d = Math.sqrt(R()) * wide;
        [X, Z, m] = [x + Math.sin(a) * d, z + Math.cos(a) * d, 1 - (d / wide) * 0.6];
      } else {
        const t = R(-1, 1) * wide,
          o = R(-0.13, 0.13);
        [X, Z, m] = [x + Math.cos(along) * t + Math.sin(along) * o, z - Math.sin(along) * t + Math.cos(along) * o, 1 - Math.abs(t / wide) * 0.5];
      }
      if (put.every((q) => Math.hypot(q[0] - X, q[1] - Z) > 0.21)) break;
    }
    put.push([X, Z]);
    taper(w, p, S, G, X, y, Z, R(0.07, 0.125), tall * (0.16 + m * R(0.16, 0.72)));
  }
  if (y < 0.2) for (let i = 0; i < Math.ceil(n / 3); i++) blot(S, R, put[i][0] + R(-0.1, 0.1), y + 0.034 + i * 0.002, put[i][1] + R(-0.1, 0.1), R(0.2, 0.46));
  w.halos.push([p.x + x, y + 0.5 * tall, p.z + z, 0.9 + n * 0.09]);
  if (lamp) w.lamps.push([p.x + x, y + 0.75, p.z + z, lamp, 0, CANDLE]);
  else if (pool) w.glints.push([p.x + x, 0, p.z + z, pool, 0, CANDLE]);
}
// a cap of wax on a ledge, and what hangs from it, down the side that faces ry
export function drip(S, R, x, y, z, ry, w = 0.7) {
  const n = 4 + ((w * 6) | 0),
    K = new Kit();
  K.add(box(w, 0.05, 0.34), POOLED, { p: [0, 0.01, 0] });
  for (let i = 0; i < n; i++) {
    const h = R(0.12, 0.62) * (1 - Math.abs((i + 0.5) / n - 0.5) * 0.9);
    K.add(new T.ConeGeometry(R(0.035, 0.065), h, 5, 1, true), WAX, { p: [((i + 0.5) / n - 0.5) * w, 0.03 - h / 2, 0.23 + R(-0.02, 0.02)], r: [Math.PI, 0, 0] });
  }
  S.put(K, place(x, y, z, ry));
}
// a black iron tree of candles, two tiers of arms and one on top
export function candelabrum(w, p, S, G, x, z, { y = 0, s = 1, lamp = 0.75, ry = 0 } = {}) {
  // the Thousand Lamps has one of its own, in bronze
  if (w.night?.realm === 'lamps') return void w.night.place('lampCandelabra', p.x + x, p.z + z, ry, s, y);
  const arms = [
    [7, 0.62, 1.72],
    [5, 0.36, 2.2],
  ];
  S.put(
    once('candelabrum', (K) => {
      K.add(
        lathe(
          [
            [0.09, 0],
            [0.05, 0.16],
            [0.1, 0.3],
            [0.04, 0.42],
            [0.035, 1.1],
            [0.085, 1.2],
            [0.035, 1.32],
            [0.03, 2.3],
            [0.1, 2.36],
          ],
          7,
        ),
        IRON,
        { p: [0, 0.2, 0] },
      );
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * TAU,
          f = (d, Y) => [Math.sin(a) * d, Y, Math.cos(a) * d];
        bent(K, [f(0.04, 0.5), f(0.2, 0.36), f(0.3, 0.12), f(0.46, 0.05), f(0.5, 0.14)], 0.032, IRON, 6);
      }
      for (const [n, r, h] of arms) {
        K.add(tor(r, 0.018, 16), IRON, { p: [0, h - 0.06, 0], r: [Math.PI / 2, 0, 0] });
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU,
            f = (d, Y) => [Math.sin(a) * d, Y, Math.cos(a) * d];
          bent(K, [f(0.03, h - 0.12), f(r * 0.5, h - 0.3), f(r * 0.95, h - 0.2), f(r, h)], 0.017, IRON, 5);
          K.add(cyl(0.075, 0.035, 0.05, 6), IRON, { p: f(r, h) }).add(cyl(0.036, 0.042, 0.2, 6), WAX, { p: f(r, h + 0.12) });
        }
      }
      K.add(cyl(0.05, 0.06, 0.26, 6), WAX, { p: [0, 2.68, 0] });
    }),
    place(x, y, z, ry, s),
  );
  const lit = (X, Y, Z, k) => light(w, p, x + (X * Math.cos(ry) + Z * Math.sin(ry)) * s, y + Y * s, z + (Z * Math.cos(ry) - X * Math.sin(ry)) * s, k * s);
  for (const [n, r, h] of arms) for (let i = 0; i < n; i++) lit(Math.sin((i / n) * TAU) * r, h + 0.215, Math.cos((i / n) * TAU) * r, 0.19);
  lit(0, 2.81, 0, 0.23);
  w.halos.push([p.x + x, y + 2.15 * s, p.z + z, 2.7 * s]);
  w.lamps.push([p.x + x, y + 2.0 * s, p.z + z, lamp, 0, CANDLE]);
}

/* ---------- lamps on chains ---------- */
// a six-sided lantern of iron and amber glass. y is the ring it hangs by
export function hanging(w, p, S, G, x, y, z, { drop = 1, s = 1 } = {}) {
  chain(S, [x, y, z], [x, y - drop, z], 0, 0.05);
  const Y = y - drop;
  S.put(
    once('hanging', (K) => {
      K.add(cone(0.24, 0.24, 6), IRON, { p: [0, -0.12, 0] })
        .add(cyl(0.27, 0.25, 0.05, 6), H.gold, { p: [0, -0.26, 0] })
        .add(cyl(0.2, 0.12, 0.08, 6), IRON, { p: [0, -0.76, 0] })
        .add(cone(0.08, 0.2, 5), H.gold, { p: [0, -0.88, 0], r: [Math.PI, 0, 0] });
      for (let i = 0; i < 6; i++) {
        const a = ((i + 0.5) / 6) * TAU;
        K.add(box(0.024, 0.5, 0.024), IRON, { p: [Math.sin(a) * 0.21, -0.51, Math.cos(a) * 0.21], r: [Math.cos(a) * -0.08, 0, Math.sin(a) * 0.08] });
      }
    }),
    place(x, Y, z, 0, s),
  );
  G.put(
    once('hangingLight', (K) => K.add(cyl(0.19, 0.14, 0.42, 6, true), [0x7a3a10, 0xd8842c], { p: [0, -0.51, 0] }).add(cone(0.07, 0.26, 5), FLAME, { p: [0, -0.5, 0] })),
    place(x, Y, z, 0, s),
  );
  w.halos.push([p.x + x, Y - 0.5 * s, p.z + z, 1.7 * s]);
}
// a golden censer on three chains, smoking
export function censer(w, p, S, G, x, y, z, { drop = 1.1, s = 1 } = {}) {
  S.add(tor(0.09 * s, 0.025 * s, 8), H.gold, { p: [x, y, z] });
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU + 0.5;
    chain(S, [x, y - 0.06, z], [x + Math.sin(a) * 0.3 * s, y - drop, z + Math.cos(a) * 0.3 * s], 0, 0.035);
  }
  S.put(
    once('censer', (K) =>
      K.add(
        lathe(
          [
            [0, -0.62],
            [0.06, -0.56],
            [0.04, -0.48],
            [0.2, -0.36],
            [0.36, -0.14],
            [0.36, -0.04],
            [0.3, 0],
            [0.32, 0.05],
            [0.22, 0.26],
            [0.1, 0.36],
            [0.12, 0.42],
            [0, 0.6],
          ],
          12,
        ),
        H.gold,
      ).add(tor(0.36, 0.035, 14), H.gold, { p: [0, -0.02, 0], r: [Math.PI / 2, 0, 0] }),
    ),
    place(x, y - drop - 0.05, z, 0, s),
  );
  G.put(
    once('censerLight', (K) => {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU;
        K.add(sph(0.05, 5), [0xff8a30, 0xffd890], { p: [Math.sin(a) * 0.28, 0.13, Math.cos(a) * 0.28], s: [0.8, 1.7, 0.8] });
      }
    }),
    place(x, y - drop - 0.05, z, 0, s),
  );
  w.halos.push([p.x + x, y - drop, p.z + z, 2.1 * s]);
  w.smokes.push([p.x + x, y - drop + 0.45 * s, p.z + z, 1.5 * s]);
}
// an iron arm that reaches out over the drop. Gives back where its hook is
export function crook(S, x, z, ry, h = 3.2, out = 1.5) {
  const K = new Kit();
  K.add(cyl(0.055, 0.075, h, 7), IRON, { p: [0, h / 2, 0] }).add(sph(0.1, 7), H.gold, { p: [0, h + 0.05, 0] });
  bent(K, [[0, h - 0.75, 0], [0, h - 0.2, out * 0.25], [0, h - 0.02, out * 0.6], [0, h - 0.12, out]], 0.042, IRON, 9);
  bent(K, [[0, h - 1.25, 0], [0, h - 1.05, out * 0.34], [0, h - 0.6, out * 0.42], [0, h - 0.42, out * 0.24], [0, h - 0.62, out * 0.16]], 0.028, IRON, 10);
  S.put(K, place(x, 0, z, ry));
  return [x + Math.sin(ry) * out, h - 0.14, z + Math.cos(ry) * out];
}

/* ---------- pointed arches ---------- */
// from the left foot of the curve over the point to the right one; w: half the opening
export const curve = (w, spring, rise, n = 8) => {
  const L = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n,
      u = 1 - t;
    return [-(u * u * w + 2 * u * t * w * 0.94), spring + 2 * u * t * rise * 0.66 + t * t * rise];
  });
  return [...L, ...L.slice(0, -1).reverse().map(([x, y]) => [-x, y])];
};
export function lancet(Path, w, y0, spring, rise) {
  const s = new Path();
  s.moveTo(-w, y0);
  for (const q of curve(w, spring, rise)) s.lineTo(...q);
  s.lineTo(w, y0);
  s.lineTo(-w, y0);
  return s;
}
// a wall W wide with a pointed opening in it. top: its upper edge from left to right, for one that is no longer whole
export function pierced(K, W, h, { w, y0 = 0.02, spring, rise, d = 0.7, top, col = H.marble, gilt = true, open = true, mould = true }) {
  const s = new T.Shape(),
    X = W / 2;
  s.moveTo(-X, 0);
  s.lineTo(X, 0);
  for (const [x, y] of [...(top || [[-1, 1], [1, 1]])].reverse()) s.lineTo(x * X, y * h);
  s.lineTo(-X, 0);
  s.holes.push(lancet(T.Path, w, y0, spring, rise));
  const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, -d / 2),
    P = g.attributes.position,
    U = g.attributes.uv;
  for (let i = 0; i < P.count; i++) U.setXY(i, (P.getX(i) + P.getZ(i)) / 7, P.getY(i) / h);
  K.add(g, col, { tex: ['ashlar', 1] });
  if (!open) K.add(new T.ShapeGeometry(lancet(T.Shape, w, y0, spring, rise)), H.hollow, { p: [0, 0, -d / 2 + 0.03] });
  if (mould) {
    const pts = (k, z) => curve(w + k, spring, rise + k * 1.3, 5).map(([x, y]) => [x, y, z]);
    bent(K, pts(0.07, d / 2), 0.1, H.pale, 14);
    if (gilt) {
      bent(K, pts(0.22, d / 2 + 0.02), 0.045, H.gold, 14);
      // gilded leaves along a great arch, and cusps inside it
      if (w > 1.05)
        curve(w - 0.05, spring, rise - 0.05, 6).forEach(([x, y], i) => {
          if (i % 2) K.add(tor(0.17, 0.035, 8, Math.PI), H.gold, { p: [x * 0.95, y - 0.06, d / 2 - 0.05], r: [0, 0, Math.PI - Math.atan2(x, y - spring + 0.6)] });
          else K.add(new T.OctahedronGeometry(0.09), H.gold, { p: [x * 1.16, y + 0.24, d / 2 + 0.06] });
        });
    }
    for (const q of [-1, 1]) {
      K.add(cyl(0.085, 0.085, spring - y0 - 0.1, 7, true), H.pale, { p: [q * (w + 0.07), y0 + (spring - y0) / 2, d / 2] });
      K.add(cyl(0.15, 0.1, 0.18, 7), gilt ? H.gold : H.pale, { p: [q * (w + 0.09), spring - 0.04, d / 2] });
    }
  }
}
// a shaft wound like rope, gilded at both ends
export function twisted(K, x, z, h, r = 0.26, y = 0) {
  K.put(
    once(`twisted${h.toFixed(2)},${r}`, (L) => {
      const H0 = h - 1.0,
        turns = H0 / (r * 9);
      L.add(box(r * 3.1, 0.24, r * 3.1), H.stone, { p: [0, 0.12, 0] })
        .add(cyl(r * 1.2, r * 1.5, 0.18, 10), H.gold, { p: [0, 0.33, 0] })
        .add(cyl(r * 0.6, r * 0.6, H0, 7, true), H.stone, { p: [0, 0.4 + H0 / 2, 0] })
        .add(tor(r * 1.05, 0.045, 12), H.gold, { p: [0, h - 0.6, 0], r: [Math.PI / 2, 0, 0] })
        .add(cyl(r * 1.65, r * 0.95, 0.44, 8), H.gold, { p: [0, h - 0.36, 0] })
        .add(box(r * 3.4, 0.15, r * 3.4), H.pale, { p: [0, h - 0.07, 0] });
      // three strands round a dark core
      for (let i = 0; i < 3; i++)
        bent(
          L,
          Array.from({ length: 15 }, (_, k) => {
            const t = k / 14,
              a = (i / 3 + t * turns) * TAU;
            return [Math.sin(a) * r * 0.55, 0.38 + t * (H0 + 0.05), Math.cos(a) * r * 0.55];
          }),
          r * 0.5,
          H.pale,
          Math.max(18, Math.round(turns * 14)),
        );
    }),
    place(x, y, z),
  );
}
// a thin spire with a gilded tip; base is where it starts, w its thickness
export function pinnacle(K, x, y, z, w, h) {
  K.add(box(w * 1.35, 0.14, w * 1.35), H.pale, { p: [x, y + 0.07, z] })
    .add(box(w, h * 0.3, w), H.marble, { p: [x, y + 0.14 + h * 0.15, z], tex: ['vein', 0.1] })
    .add(cone(w * 0.92, h * 0.62, 4), H.stone, { p: [x, y + 0.14 + h * 0.61, z], r: [0, Math.PI / 4, 0] })
    .add(sph(w * 0.17, 6), H.gold, { p: [x, y + 0.16 + h * 0.93, z] })
    .add(cone(w * 0.1, h * 0.14, 5), H.gold, { p: [x, y + 0.2 + h, z] });
  // little leaves climbing its edges
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 4; i++) {
      const t = 0.18 + j * 0.24,
        a = (i / 4) * TAU + Math.PI / 4,
        d = w * 0.9 * (1 - t);
      K.add(box(w * 0.16, w * 0.16, w * 0.16), H.pale, { p: [x + Math.sin(a) * d, y + 0.14 + h * (0.3 + 0.62 * t), z + Math.cos(a) * d], r: [0.6, a, 0] });
    }
}
// blocks that were a wall
export function spill(S, R, x, z, n, wide, y = 0) {
  for (let i = 0; i < n; i++) {
    const s = R(0.12, 0.42);
    S.add(box(s * R(0.9, 1.8), s * 0.75, s), i % 3 ? H.marble : H.stone, {
      p: [x + R(-wide, wide), y + s * 0.3, z + R(-wide, wide) * 0.6],
      r: [R(-0.35, 0.35), R(3), R(-0.35, 0.35)],
      tex: ['ashlar', 0.1],
    });
  }
}

/* ---------- those who hold the light ---------- */
// a hooded saint with a bowl of candles, on a plinth or on the floor
export function bearer(w, p, S, G, R, x, y, z, ry, s = 1, foot = 1.0) {
  const m = place(x, y, z, ry, s),
    praying = standHere('saint'), // her hands are together, so the bowl stands at her feet: half as large, by its own middle
    by = praying ? 0.02 : 1.36,
    bz = praying ? 0.62 : 0.8,
    bk = praying ? 0.52 : 1,
    up = (h) => foot + by + (h - 1.36) * bk; // a height above her feet, as it was when she held it
  S.put(
    once('bearer' + foot + praying, (K) => {
      if (foot)
        K.add(box(1.36, 0.22, 1.36), H.stone, { p: [0, 0.11, 0] })
          .add(box(1.06, foot - 0.36, 1.06), H.marble, { p: [0, foot / 2 + 0.04, 0], tex: ['vein', 0.2] })
          .add(box(0.72, foot * 0.44, 1.1), H.gold, { p: [0, foot / 2 + 0.03, 0] })
          .add(box(0.62, foot * 0.36, 1.13), H.pale, { p: [0, foot / 2 + 0.03, 0] })
          .add(box(1.28, 0.16, 1.28), H.pale, { p: [0, foot - 0.08, 0] });
      K.stand('saint', place(0, foot, 0));
      K.add(
        lathe(
          [
            [0.16, 0],
            [0.38, 0.06],
            [0.5, 0.18],
            [0.46, 0.2],
            [0.36, 0.11],
            [0, 0.1],
          ],
          14,
        ),
        H.gold,
        { p: [0, up(1.36), bz], s: bk },
      );
      K.add(cyl(0.4, 0.36, 0.08, 10), POOLED, { p: [0, up(1.5), bz], s: bk });
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * TAU;
        K.add(new T.ConeGeometry(0.04, 0.2 + (i % 3) * 0.14, 4, 1, true), WAX, { p: [Math.sin(a) * 0.49 * bk, up(1.44 - (i % 3) * 0.07), bz + Math.cos(a) * 0.49 * bk], r: [Math.PI, 0, 0], s: bk });
      }
    }),
    m,
  );
  for (let i = 0; i < 6; i++) {
    const a = i * 2.4 + ry,
      d = (i ? 0.13 + i * 0.026 : 0) * bk;
    light(w, p, x + (Math.sin(a) * d + Math.sin(ry) * bz) * s, y + up(1.835 - (i % 3) * 0.09) * s, z + (Math.cos(a) * d + Math.cos(ry) * bz) * s, 0.19 * s * (praying ? 0.7 : 1));
  }
  const wax = once('bearerWax' + foot + praying, (K) => {
    for (let i = 0; i < 6; i++) {
      const a = i * 2.4,
        d = i ? 0.13 + i * 0.026 : 0,
        h = 0.32 - (i % 3) * 0.09;
      K.add(cyl(0.05, 0.058, h, 6), WAX, { p: [Math.sin(a) * d * bk, up(1.52 + h / 2), bz + Math.cos(a) * d * bk], s: bk });
    }
  });
  S.put(wax, m);
  w.halos.push([p.x + x + Math.sin(ry) * bz * s, y + up(1.85) * s, p.z + z + Math.cos(ry) * bz * s, 1.7 * s]);
  w.lamps.push([p.x + x + Math.sin(ry) * 1.1 * s, y + up(2) * s, p.z + z + Math.cos(ry) * 1.1 * s, 0.5, 0, CANDLE]);
  void R;
}
// a chest of dark wood and gilt that nobody will open
export function coffer(S, x, z, ry, s = 1) {
  S.put(
    once('coffer', (K) => {
      K.add(box(1.3, 0.56, 0.78), H.wood, { p: [0, 0.32, 0], tex: ['plank', 0.4] })
        .add(new T.CylinderGeometry(0.4, 0.4, 1.3, 9, 1, false, 0, Math.PI), H.wood, { p: [0, 0.6, 0], r: [0, Math.PI / 2, Math.PI / 2], s: [0.8, 1, 0.98], tex: ['plank', 0.4] })
        .add(box(1.36, 0.08, 0.84), H.gold, { p: [0, 0.6, 0] })
        .add(box(1.38, 0.08, 0.86), H.gold, { p: [0, 0.06, 0] })
        .add(box(0.22, 0.26, 0.06), H.gold, { p: [0, 0.54, 0.42] });
      for (const q of [-0.6, 0.6]) K.add(box(0.1, 0.6, 0.84), H.gold, { p: [q, 0.32, 0] });
    }),
    place(x, 0, z, ry, s),
  );
}
// an altar on its steps, w wide; its long side faces +z
export function altar(K, w = 2.4, { gilt = true } = {}) {
  K.add(box(w, 0.86, 0.95), H.marble, { p: [0, 0.45, 0], tex: ['vein', 0.4] })
    .add(box(w + 0.2, 0.14, 1.12), H.pale, { p: [0, 0.07, 0] })
    .add(box(w + 0.28, 0.15, 1.2), H.pale, { p: [0, 0.94, 0], tex: ['vein', 0.4] });
  if (gilt) K.add(box(w + 0.1, 0.06, 1.04), H.gold, { p: [0, 0.83, 0] });
  const n = Math.round(w / 0.5);
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) / n - 0.5) * w * 0.94;
    K.add(new T.ShapeGeometry(lancet(T.Shape, 0.16, 0.2, 0.5, 0.22), 4), H.hollow, { p: [x, 0, 0.485] });
    bent(K, curve(0.17, 0.5, 0.24, 3).map(([a, b]) => [x + a, b, 0.49]), 0.022, gilt ? H.gold : H.pale, 6);
  }
}

/* ---------- soft light and smoke, for the whole world at once ---------- */
const boards = (list, m, order) => {
  const g = new T.InstancedBufferGeometry(),
    q = new T.PlaneGeometry(1, 1);
  g.index = q.index;
  g.setAttribute('position', q.attributes.position);
  g.setAttribute('uv', q.attributes.uv);
  g.setAttribute('at', new T.InstancedBufferAttribute(new Float32Array(list.flatMap((l) => l.slice(0, 4))), 4));
  const c = new T.Color();
  g.setAttribute('hue', new T.InstancedBufferAttribute(new Float32Array(list.flatMap((l) => c.set(l[4] ?? 0xff9a40).toArray())), 3));
  g.instanceCount = list.length;
  const o = new T.Mesh(g, m);
  o.frustumCulled = false;
  o.renderOrder = order;
  return o;
};
// keep: a glow keeps to its flame wherever it stands in the picture
export const halos = (list, time, keep = false) =>
  boards(
    list,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      fog: false,
      blending: T.AdditiveBlending,
      uniforms: keep ? { t: time, hp: hero, hole, thin } : { t: time },
      vertexShader: `${keep ? OPENING : ''}attribute vec4 at; attribute vec3 hue; uniform float t; varying vec2 u; varying vec3 c; void main(){ u=position.xy*2.; c=hue*(.9+.07*sin(t*6.3+at.x*5.)+.05*sin(t*11.+at.z*7.)); vec4 v=viewMatrix*vec4(at.xyz,1.); ${keep ? 'c*=opening(at.xyz); v.xyz*=1.+.5/min(v.z,-1.); v.xy+=position.xy*at.w*2.;' : 'v.xy+=position.xy*at.w*2.; v.z+=.5;'} gl_Position=projectionMatrix*v; }`,
      fragmentShader: `varying vec2 u; varying vec3 c; void main(){ float d=dot(u,u); if(d>1.) discard; float f=1.-sqrt(d); gl_FragColor=vec4(c*(f*f*.2+f*f*f*f*.16),1.); }`,
    }),
    7.5,
  );
const VIOLET = new T.Color(0.72, 0.6, 0.86).getHex(); // smoke against an ordinary night sky
export const smokes = (list, time) =>
  boards(
    list.map((l) => (l[4] === undefined ? [l[0], l[1], l[2], l[3], VIOLET] : l)),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      fog: false,
      uniforms: { t: time },
      vertexShader: `attribute vec4 at; attribute vec3 hue; varying vec2 u; varying float s; varying vec3 c; void main(){ u=uv; c=hue; s=at.x*1.7+at.z; vec4 v=viewMatrix*vec4(at.xyz+vec3(.35*at.w,0.,0.),1.); v.xy+=vec2(position.x*1.25,position.y+.5)*at.w*1.7; gl_Position=projectionMatrix*v; }`,
      fragmentShader: `varying vec2 u; varying float s; varying vec3 c; uniform float t; void main(){
        // The top row may interpolate just beyond the sprite. Keep the
        // fractional power defined even on a distant, subpixel plume.
        float y=clamp(u.y,0.,1.), a=0.;
        for(int i=0;i<3;i++){
          float k=float(i);
          float x=.22+y*.34+sin(y*5.2-t*.8+s+k*1.9)*.13*y+sin(y*11.-t*1.3+k*2.6+s)*.045*y;
          float d=(u.x-x)/(.022+y*.085);
          a+=exp(-d*d)*(.5-.1*k);
        }
        a*=smoothstep(0.,.07,y)*pow(1.-y,1.3)*(1.-smoothstep(.8,1.,u.x));
        gl_FragColor=vec4(mix(vec3(1.,.62,.3),c,smoothstep(0.,.55,y)),a*.55);
        #include <colorspace_fragment>
      }`,
    }),
    7.6,
  );
