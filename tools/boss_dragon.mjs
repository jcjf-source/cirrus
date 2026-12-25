// Haemuri: a serpent seventy-six metres long, modelled straight. The body is a tube made by hand (its scales are painted by the shader),
// the head, antlers and legs are sculpted. js/dragonrig.js bends him along a curve.
import { sculpt, sphere, ell, cap, field, box } from './sculpt.mjs';
import {
  LONG,
  SPINE,
  STEP,
  girth,
  HEAD,
  JAW,
  HORN,
  HAIR,
  LOCKS,
  LEG,
  HORN_AT,
  STRANDS,
  STRAND_UP,
  LEG_S,
  LEG_X,
  LEG_Y,
  THIGH,
  SHIN,
} from '../js/mesh/dragonrig.js';

const { hypot, max, min, abs, sin, cos, atan2, PI, sqrt } = Math,
  TAU = PI * 2,
  mix = (a, b, t) => a + (b - a) * t,
  sat = (v) => max(0, min(1, v)),
  smooth = (a, b, v) => ((v = sat((v - a) / (b - a))), v * v * (3 - 2 * v)),
  lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4),
  rgb = (h) => [(h >> 16) & 255, (h >> 8) & 255, h & 255].map((v) => lin(v / 255)),
  mixc = (a, b, t) => a.map((v, i) => mix(v, b[i], t)),
  add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k),
  sub = (a, b) => a.map((v, i) => v - b[i]),
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  unit = (a) => a.map((v) => v / (hypot(...a) || 1));

const JADE = rgb(0x1f8a76),
  CELADON = rgb(0x8fd0b4),
  MILK = rgb(0xfdf6ea),
  GOLD = rgb(0xf0b03e),
  TEAL = rgb(0x0f5f66),
  CREAM = rgb(0xfff2d2);

/* ---------- surfaces made by hand ---------- */
const sheet = () => ({ p: [], n: [], c: [], j: [], w: [], i: [] });
const put = (M, p, n, c, j, w) => {
  M.p.push(...p);
  M.n.push(...unit(n));
  M.c.push(...c);
  M.j.push(...j, 0, 0);
  M.w.push(...w, 0, 0);
  return M.p.length / 3 - 1;
};
const onSpine = (s) => {
  const f = max(0, min(SPINE - 1.001, s / STEP)),
    i = Math.floor(f);
  return [
    [i, i + 1],
    [1 - (f - i), f - i],
  ];
};
// skin of the back, flank and belly
const hide = (a, s) => {
  const u = abs(a) / PI, // 0 along the spine, 1 under the belly
    back = mixc(JADE, CELADON, smooth(0.05, 0.5, u));
  return mixc(back, MILK, smooth(0.5, 0.66, u)).map((v) => v * (1 - 0.1 * smooth(0.8, 1, u)));
};
function tube(rings = 128, sides = 14) {
  const M = sheet();
  for (let r = 0; r <= rings; r++) {
    const k = r / rings,
      s = LONG * (0.35 * k + 0.65 * k ** 1.15) - 0.5 * (1 - k),
      g = girth(max(0, s)),
      dg = (girth(max(0, s) + 0.1) - g) / 0.1,
      [j, w] = onSpine(s);
    for (let q = 0; q < sides; q++) {
      const a = (q / sides) * TAU,
        // a keel along the back, flat underneath
        R = g * (1 + 0.08 * max(0, cos(a)) ** 6 - 0.1 * smooth(0.55, 1, -cos(a)));
      put(M, [sin(a) * R, cos(a) * R, -s], [sin(a), cos(a), dg], hide(a > PI ? a - TAU : a, s), j, w);
    }
  }
  for (let r = 0; r < rings; r++)
    for (let q = 0; q < sides; q++) {
      const a = r * sides + q,
        b = r * sides + ((q + 1) % sides),
        c = a + sides,
        d = b + sides;
      M.i.push(a, b, c, b, d, c);
    }
  return M;
}
// a curved flame, three sided: spine points with half widths; flat along `side`
function flame(M, pts, wid, thick, side, cols, bones) {
  const n = pts.length,
    base = M.p.length / 3;
  pts.forEach((p, i) => {
    const t = unit(sub(pts[min(n - 1, i + 1)], pts[max(0, i - 1)])),
      x = unit(add(side, t, -(side[0] * t[0] + side[1] * t[1] + side[2] * t[2]))),
      y = cross(t, x),
      c = mixc(cols[0], cols[1], (i / (n - 1)) ** 1.3),
      [j, w] = bones(i / (n - 1), p);
    if (i === n - 1) return put(M, p, t, c, j, w);
    put(M, add(p, x, wid[i]), add(x, y, 0.25), c.map((v) => v * 0.8), j, w); // prettier-ignore
    put(M, add(p, y, thick[i]), y, c, j, w);
    put(M, add(p, x, -wid[i]), add(x.map((v) => -v), y, 0.25), c.map((v) => v * 0.8), j, w); // prettier-ignore
    put(M, add(p, y, -thick[i]), y.map((v) => -v), c.map((v) => v * 0.7), j, w); // prettier-ignore
  });
  for (let i = 0; i < n - 1; i++)
    for (let q = 0; q < 4; q++) {
      const a = base + i * 4 + q,
        b = base + i * 4 + ((q + 1) % 4);
      if (i === n - 2) M.i.push(a, b, base + (n - 1) * 4);
      else M.i.push(a, b, a + 4, b, b + 4, a + 4);
    }
}
// winding is easier to fix than to reason about
function face(M) {
  const P = (i) => M.p.slice(i * 3, i * 3 + 3),
    N = (i) => M.n.slice(i * 3, i * 3 + 3);
  for (let t = 0; t < M.i.length; t += 3) {
    const [a, b, c] = M.i.slice(t, t + 3),
      f = cross(sub(P(b), P(a)), sub(P(c), P(a))),
      n = add(add(N(a), N(b)), N(c));
    if (f[0] * n[0] + f[1] * n[1] + f[2] * n[2] < 0) [M.i[t + 1], M.i[t + 2]] = [c, b];
  }
  return M;
}
let seed = 5;
const R = (a = 0, b = 1) => ((seed = (seed * 16807) % 2147483647), a + ((b - a) * seed) / 2147483647);

function trims() {
  const M = sheet();
  // the crest: a row of flames down the whole of his back
  for (let s = 3.2; s < LONG - 1.5;) {
    const g = girth(s),
      h = (0.42 + 0.5 * smooth(30, 3, s) + 0.22 * smooth(50, 72, s)) * (0.55 + g * 0.6) * R(0.9, 1.1),
      b = (z) => onSpine(-z),
      y = g * 1.0;
    flame(
      M,
      [
        [0, y - 0.12, -s],
        [0, y + h * 0.55, -s - h * 0.45],
        [0, y + h, -s - h * 1.35],
      ],
      [h * 0.5, h * 0.3],
      [0.09, 0.06],
      [0, 0, 1],
      [TEAL, GOLD],
      (t, p) => b(p[2] * 0 - s - t * 0.5),
    );
    s += 0.62 + h * 0.62;
  }
  // the mane: locks in rows round the neck, leaning back, longest on top
  for (let row = 0; row < 4; row++) {
    const s = 0.1 + row * 1.0,
      n = 9 - (row % 2);
    for (let i = 0; i < n; i++) {
      const a = mix(-2.35, 2.35, (i + 0.5) / n) + R(-0.08, 0.08),
        g = girth(s),
        l = (2.5 - abs(a) * 0.3 - row * 0.16) * R(0.85, 1.15),
        o = [sin(a), cos(a), 0],
        at = (r, z) => [o[0] * r, o[1] * r, -s - z];
      flame(
        M,
        [at(g * 0.85, -0.1), at(g + 0.42, l * 0.3), at(g + 0.55, l * 0.65), at(g + 0.78 + R(0, 0.25), l)],
        [0.34, 0.36, 0.22],
        [0.12, 0.12, 0.08],
        [-o[1], o[0], 0],
        [CREAM, row % 2 ? TEAL : JADE],
        (t, p) => onSpine(-p[2] * 0.9),
      );
    }
  }
  // the end of the tail
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU,
      l = i % 2 ? 3.4 : 2.5,
      o = [sin(a), cos(a), 0],
      z = LONG - 0.8;
    flame(
      M,
      [
        [0, 0, -z],
        [o[0] * 0.55, o[1] * 0.55, -z - l * 0.35],
        [o[0] * 0.75, o[1] * 0.75, -z - l * 0.65],
        [o[0] * 0.45, o[1] * 0.45, -z - l],
      ],
      [0.12, 0.42, 0.3],
      [0.08, 0.13, 0.08],
      [-o[1], o[0], 0],
      [TEAL, GOLD],
      () => [
        [SPINE - 1, 0],
        [1, 0],
      ],
    );
  }
  return face(M);
}
// whiskers and the long locks: four links each, hanging from the head along +z here (js/dragonrig.js swings them)
function strands() {
  const M = sheet();
  STRANDS.forEach(([x, y, z, l], k) => {
    for (const s of [1, -1]) {
      const b = HAIR + (k * 2 + (s < 0 ? 1 : 0)) * LOCKS,
        n = k ? 7 : 13,
        w = (t) => (k ? 0.36 * sin(PI * min(1, 0.2 + t * 0.8)) : 0.11 * (1 - t * 0.7)),
        pts = Array.from({ length: n }, (_, i) => [x * s, y + STRAND_UP, z - (i / (n - 1)) * l * LOCKS]);
      flame(
        M,
        pts,
        pts.map((_, i) => w(i / (n - 1))),
        pts.map((_, i) => (k ? 0.1 : 0.11 * (1 - (i / n) * 0.7))),
        [0, 1, 0],
        k ? [CREAM, TEAL] : [GOLD, CREAM],
        (t) => {
          const f = min(LOCKS - 1.001, max(0, t * LOCKS - 0.5)),
            i = Math.floor(f);
          return [
            [b + i, b + i + 1],
            [1 - (f - i), f - i],
          ];
        },
      );
    }
  });
  return face(M);
}

/* ---------- the head ---------- */
const H = (o) => ({ bone: HEAD, ...o }),
  Hm = (o) => ({ bone: HEAD, mirror: true, ...o });
const WHITE = 0xfffaf2,
  LEAF = [0xc8872a, 0xffd982];
// porcelain in front, celadon creeping in from behind
const glaze = (x, y, z) => {
  const t =
    smooth(1.75, 0.5, z + 0.3 * abs(x)) * smooth(-0.35, 0.35, y) + 0.7 * smooth(0.12, 0.0, abs(x)) * smooth(0.25, 0.5, y) * smooth(3.2, 2.2, z);
  return [mix(1, 0.24, sat(t)), mix(1, 0.62, sat(t)), mix(1, 0.52, sat(t))];
};
const skull = [
  ell(0.96, 0.82, 1.25, H({ p: [0, 0.18, 0.72], color: WHITE, tint: glaze })),
  ell(0.66, 0.42, 1.35, H({ p: [0, 0.1, 2.0], color: WHITE, tint: glaze, k: 0.5 })),
  ell(0.6, 0.3, 0.55, H({ p: [0, 0.08, 3.05], color: WHITE, tint: glaze, k: 0.35 })),
  // the bridge of the nose, and the nose like a curled cloud
  cap([0, 0.7, 1.35], [0, 0.42, 2.9], 0.24, 0.2, H({ color: WHITE, tint: glaze, k: 0.3 })),
  ell(0.3, 0.24, 0.3, H({ p: [0, 0.42, 3.36], color: WHITE, k: 0.12 })),
  ell(0.25, 0.22, 0.3, Hm({ p: [0.34, 0.3, 3.26], color: WHITE, k: 0.08 })),
  sphere(0.11, Hm({ p: [0.36, 0.36, 3.54], sub: true, k: 0.05 })),
  // cheekbones, sockets
  ell(0.3, 0.28, 0.62, Hm({ p: [0.78, 0.05, 1.25], color: WHITE, tint: glaze, k: 0.3 })),
  ell(0.26, 0.21, 0.34, Hm({ p: [0.7, 0.47, 1.62], r: [0.1, 0.35, 0], sub: true, k: 0.1 })),
  // the lip lifts at the corner, as if amused
  cap([0.6, -0.16, 2.75], [0.86, 0.02, 1.35], 0.12, 0.1, Hm({ color: 0xf7d9c8, k: 0.12 })),
  ell(0.13, 0.12, 0.3, Hm({ p: [0.5, -0.12, 3.2], color: WHITE, k: 0.1 })),
  // flat palate
  field((x, y, z) => y + 0.24 - 0.0 * z, [0, 1], { sub: true, k: 0.06 }),
];
const fine = [
  // brows of gold flame
  cap([0.4, 0.74, 2.05], [0.82, 0.92, 1.45], 0.13, 0.17, Hm({ color: LEAF })),
  cap([0.82, 0.92, 1.45], [1.12, 1.3, 0.55], 0.17, 0.03, Hm({ color: LEAF, k: 0.08 })),
  cap([0.86, 0.86, 1.3], [1.38, 0.95, 0.5], 0.13, 0.025, Hm({ color: LEAF, k: 0.05 })),
  // a third, shut eye: a jewel setting on the forehead
  ell(0.17, 0.1, 0.24, H({ p: [0, 0.98, 1.2], r: [0.35, 0, 0], color: LEAF })),
  // horns' sockets
  ell(0.2, 0.16, 0.2, Hm({ p: [HORN_AT[0], HORN_AT[1] - 0.04, HORN_AT[2]], color: LEAF })),
];
// fans behind the jaw
const fans = [
  [0.85, 0.25, 0.35, 1.75, 0.75, -0.75, 0.2],
  [0.9, -0.05, 0.4, 1.95, 0.1, -0.7, 0.22],
  [0.84, -0.32, 0.45, 1.62, -0.6, -0.45, 0.18],
].map(([x, y, z, X, Y, Z, r]) => cap([x, y, z], [X, Y, Z], r, 0.025, Hm({ color: [0x3f9f8a, 0xffe2a0] })));
const fang = (x, y, z, l, r, o) => cap([x, y, z], [x + 0.03, y - l, z + 0.08], r, 0.012, Hm({ color: [0xfff8e6, 0xffffff], ...o }));
const teeth = [
  fang(0.4, -0.18, 3.14, 0.55, 0.085),
  fang(0.15, -0.2, 3.36, 0.2, 0.05),
  ...[2.7, 2.35, 2.0, 1.7].map((z, i) => fang(0.52 + i * 0.05, -0.18, z, 0.22 - i * 0.02, 0.055)),
];
const J = (o) => ({ bone: JAW, ...o }),
  jaw = [
    ell(0.62, 0.2, 0.75, J({ p: [0, -0.5, 1.15], color: 0xf3efe2 })),
    ell(0.52, 0.17, 1.05, J({ p: [0, -0.52, 2.1], color: WHITE, k: 0.3 })),
    ell(0.34, 0.2, 0.32, J({ p: [0, -0.52, 2.98], color: WHITE, k: 0.2 })),
    field((x, y, z) => -(y + 0.42 + 0.05 * smooth(2.6, 3.2, z)), [0, 1], { sub: true, k: 0.05 }),
    ...[2.95, 2.62, 2.28, 1.95].map((z, i) =>
      cap([0.26 + i * 0.05, -0.46, z], [0.28 + i * 0.05, -0.2 - (i ? 0 : -0.12), z + 0.04], 0.05, 0.01, { bone: JAW, mirror: true, color: 0xffffff }),
    ),
  ],
  beard = [
    [0, 3.0, 1.15],
    [0.2, 2.8, 0.95],
    [0.3, 2.4, 0.75],
    [0.36, 1.95, 0.6],
  ].flatMap(([x, z, l]) => [
    cap([x, -0.55, z], [x * 1.2, -0.62 - l * 0.55, z - l * 0.35], 0.13, 0.1, { bone: JAW, mirror: x > 0, color: [0xfff2d2, 0x9fd8c0] }),
    cap([x * 1.2, -0.62 - l * 0.55, z - l * 0.35], [x * 1.3, -0.7 - l, z - l * 0.95], 0.1, 0.012, {
      bone: JAW,
      mirror: x > 0,
      color: [0x9fd8c0, 0x137068],
      k: 0.04,
    }),
  ]);
const [hx, hy, hz] = HORN_AT,
  tine = (a, b, ra, rb, c = [0xe8a53c, 0xffe6a8]) =>
    cap([hx + a[0], hy + a[1], hz + a[2]], [hx + b[0], hy + b[1], hz + b[2]], ra, rb, { mirror: true, bone: [HORN, HORN + 1], color: c, k: 0.05 });
const antlers = [
  tine([0, 0, 0], [0.28, 0.75, -0.55], 0.17, 0.14, [0xb8752a, 0xe8a53c]),
  tine([0.28, 0.75, -0.55], [0.5, 1.35, -1.35], 0.14, 0.11, [0xe8a53c, 0xf2c060]),
  tine([0.5, 1.35, -1.35], [0.38, 2.3, -2.05], 0.11, 0.02),
  tine([0.2, 0.55, -0.4], [0.55, 1.2, 0.15], 0.1, 0.02),
  tine([0.45, 1.2, -1.15], [1.05, 1.95, -1.05], 0.09, 0.02),
  tine([0.48, 1.6, -1.55], [0.95, 2.0, -2.2], 0.08, 0.02),
];

/* ---------- the legs he has not earned ---------- */
const leg = (k) => {
  const z0 = -LEG_S[k],
    b = LEG + k * 8,
    B = (i) => [b + i, b + 4 + i], // left, right
    X = (x, y, z) => [LEG_X + x, LEG_Y + y, z0 + z],
    big = k ? 1.1 : 1,
    T = THIGH,
    E = THIGH + SHIN,
    scaly = [0x2f9480, 0x9fd8c0];
  const o = (i, c, q) => ({ mirror: true, bone: B(i), color: c, ...q });
  return [
    cap(X(-0.35, 0, 0), X(T, 0, 0), 0.62 * big, 0.34, o(0, scaly)),
    ell(0.75, 0.55 * big, 0.6 * big, o(0, scaly, { p: X(0.6, 0.05, 0), k: 0.3 })),
    cap(X(T, 0, 0), X(E, 0, 0), 0.34, 0.24, o(1, [0x8fcfb8, 0xfdf0dc], { k: 0.15 })),
    ell(0.7, 0.3, 0.34, o(1, scaly, { p: X(T + 0.7, 0.08, 0), k: 0.2 })),
    // a flame at the elbow, a gold cuff
    cap(X(T + 0.1, 0.2, -0.1), X(T - 1.0, 1.05, -0.75), 0.24, 0.02, o(1, [0xfff2d2, 0x137068])),
    cap(X(T + 0.3, 0.2, -0.1), X(T - 0.4, 1.15, -0.95), 0.18, 0.02, o(1, [0xfff2d2, 0x137068])),
    ell(0.12, 0.34, 0.34, o(1, 0xf0b03e, { p: X(E - 0.3, 0, 0) })),
    ell(0.5, 0.26, 0.46, o(2, 0xfdf6ea, { p: X(E + 0.35, 0, 0), k: 0.12 })),
    ...[-0.75, -0.25, 0.25, 0.75].flatMap((a, i) => {
      const p = (r, y) => X(E + 0.35 + cos(a) * r, y, sin(a) * r * 1.15);
      return [
        cap(p(0.3, 0), p(0.95, 0.16), 0.19, 0.16, o(3, 0xfdf6ea, { k: 0.08 })),
        cap(p(0.95, 0.16), p(1.35, -0.05), 0.16, 0.13, o(3, 0xfbe6cf, { k: 0.05 })),
        cap(p(1.32, 0), p(1.85, -0.5), 0.14, 0.012, o(3, LEAF)),
      ];
    }),
    cap(X(E + 0.1, -0.05, 0.2), X(E - 0.35, -0.5, 0.4), 0.16, 0.012, o(2, LEAF)),
  ];
};

const back = (z) => (p) => p[2] > z; // nothing to see inside the neck
sculpt(
  'boss_dragon',
  {
    body: [
      { mesh: face(tube()) },
      { prims: skull, cell: 0.045, tris: 1900, span: 3.4, center: [0, 0, 1.4], keep: back(-0.35), reach: 0.03 },
      { prims: fine, cell: 0.035, tris: 520, span: 2.4, center: [0, 0.8, 1.2] },
      { prims: fans, cell: 0.035, tris: 260, span: 2.4, center: [0, 0, 0] },
      { prims: teeth, cell: 0.026, tris: 300, span: 2.2, center: [0, -0.3, 2.4], ao: 0.3 },
      { prims: jaw, cell: 0.04, tris: 700, span: 2.6, center: [0, -0.6, 1.8] },
      { prims: beard, cell: 0.034, tris: 300, span: 2.6, center: [0, -0.8, 1.8] },
      { prims: antlers, cell: 0.036, tris: 560, span: 3, center: [0, 2.2, -0.6], ao: 0.3 },
      { prims: leg(0), cell: 0.05, tris: 860, span: 8, center: [0, 0, -LEG_S[0]], ao: 0.4 },
      { prims: leg(1), cell: 0.06, tris: 640, span: 8, center: [0, 0, -LEG_S[1]], ao: 0.4 },
      { mesh: trims() },
      { mesh: strands() },
    ],
  },
  { skinned: true },
);
void [box, atan2, sqrt];
