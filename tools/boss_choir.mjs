// Evensong: three porcelain masks with hinged jaws, the choirling her flock is made of, and the one voice left at the end.
// The masks are modelled side by side (centre at 0, laughing at +5, weeping at -5); js/boss_choir.js brings them together.
import { sculpt, sphere, ell, cap, tor, cyl, field } from './sculpt.mjs';

const { hypot, max, min, abs, sin, cos, atan2, PI } = Math;
const mix = (a, b, t) => a + (b - a) * t,
  sat = (v) => max(0, min(1, v)),
  smooth = (a, b, v) => ((v = sat((v - a) / (b - a))), v * v * (3 - 2 * v));

// bones, in the order js/boss_choir.js builds them. The centre mask is broken into five shards that fit until they do not
const B = { root: 0, face: 1, jaw: 2, shard: [1, 3, 4, 5, 6], lids: 7, laugh: 8, laughJaw: 9, weep: 10, weepJaw: 11 };

const WHITE = 0xfdf6f4,
  RED = 0xd8344a,
  INK = 0x3a1a2c,
  GILT = [0xc9862a, 0xffdf8c],
  JADE = [0x2f8a7c, 0xa9e3cc],
  CORAL = [0xb8404c, 0xffa58f],
  AMBER = [0xb9762a, 0xffd98e];

/* ---------- one face ---------- */
// o: cx where it stands, w width, h height, d depth, chin how narrow, plus the features to carve
function mask(o) {
  const { cx, w, h, d, chin } = o;
  const skin0 = (x, y, z) => {
    const X = (x - cx) / (w - chin * smooth(0.15, -h, y) - 0.1 * smooth(0.5, h, y)),
      q = hypot(X, y / h, z / d);
    return (q - 1) * 0.72;
  };
  const relief = o.relief.map(([f, k]) => [f, k]);
  // features push the surface out along z, so everything drawn on the face can find it again
  const face = (x, y, z) => skin0(x, y, z - relief.reduce((a, [f]) => a + f(x - cx, y), 0));
  const at = (x, y) => {
    let z = 2;
    for (let i = 0; i < 60; i++) z -= face(cx + x, y, z) * 0.7;
    return z;
  };
  const shell =
    (th = 0.13) =>
    (x, y, z) => {
      const f = face(x, y, z);
      return max(f, -(f + th), 0.02 - z);
    };
  // something painted: a thin skin over the face inside an outline g(x, y) < 0
  const paint = (g, color, bone, lift = 0.02) =>
    field((x, y, z) => max(abs(face(x, y, z)) - lift, g(x - cx, y) * 0.8, 0.05 - z), [-h, h], { color, bone });
  const stroke = (pts, r, color, bone, taper = 0.3) =>
    pts.slice(1).map((q, i) => {
      const n = pts.length - 1,
        R = (t) => r * mix(taper, 1, sin(PI * mix(0.12, 0.88, t))),
        P = ([x, y]) => [cx + x, y, at(x, y) + 0.005];
      return cap(P(pts[i]), P(q), R(i / n), R((i + 1) / n), { color, bone, k: 0.01 });
    });
  return { face, at, shell, paint, stroke, cx };
}
const bump = (x0, y0, rx, ry, a) => (x, y) => a * Math.exp(-(((x - x0) / rx) ** 2) - ((y - y0) / ry) ** 2);
const twin = (x0, y0, rx, ry, a) => (x, y) => bump(x0, y0, rx, ry, a)(abs(x), y);
const nose = (y0, y1, wide, a) => (x, y) => {
  const t = sat((y0 - y) / (y0 - y1));
  return y > y0 + 0.15 || y < y1 - 0.12
    ? 0
    : a * t ** 0.8 * smooth(y1 - 0.1, y1 + 0.05, y) * Math.exp(-((x / mix(wide * 0.55, wide, t)) ** 2) * 1.4) +
        0.06 * smooth(y0 + 0.15, y0, y) * Math.exp(-((x / wide) ** 2) * 2) * (1 - t);
};

/* ---------- the middle voice: serene ---------- */
const C = mask({
  cx: 0, w: 1.14, h: 1.46, d: 0.74, chin: 0.32,
  relief: [
    [twin(0.46, 0.13, 0.27, 0.15, -0.13)], // sockets
    [twin(0.46, 0.08, 0.2, 0.12, 0.12)], // lids
    [twin(0.42, 0.42, 0.34, 0.12, 0.05)], // brow
    [nose(0.32, -0.36, 0.17, 0.33)],
    [twin(0.6, -0.4, 0.28, 0.26, 0.1)], // cheeks
    [bump(0, -0.74, 0.3, 0.2, 0.1)], // the lips' mound
    [bump(0, -1.22, 0.24, 0.16, 0.09)],
  ],
}); // prettier-ignore
const almond = (x, y) => {
  const X = (abs(x) - 0.47) / 0.27,
    Y = (y - 0.06 - 0.05 * (1 - X * X)) / (0.125 * max(0.02, 1 - X * X * 0.96));
  return (hypot(X * 0.98, Y) - 1) * 0.1;
};
const mouthC = (x, y) => (hypot(x / 0.21, (y + 0.745) / 0.065) - 1) * 0.07;
// the jaw is everything under a line through the mouth that climbs towards the ears
const jawC = (x, y) => y + 0.745 - 0.16 * smooth(0.18, 0.9, abs(x));
const SEED = [[0.02, -0.05], [0.72, 0.92], [-0.5, 1.12], [0.98, -0.32], [-0.98, -0.2]]; // prettier-ignore
const cell = (i) => (x, y) => {
  let d = -9;
  const [ax, ay] = SEED[i],
    jx = x + 0.05 * sin(y * 9) + 0.03 * sin(y * 23 + 1),
    jy = y + 0.05 * sin(x * 8 + 2);
  SEED.forEach(([bx, by], j) => {
    if (j === i) return;
    const l = hypot(bx - ax, by - ay);
    d = max(d, ((jx - (ax + bx) / 2) * (bx - ax) + (jy - (ay + by) / 2) * (by - ay)) / l);
  });
  return d + 0.007;
};
const inner = (f) => (x, y, z) => (f(x, y, z) < -0.09 ? [0.75, 0.22, 0.16] : 1);
const shardC = (i) =>
  field((x, y, z) => max(C.shell()(x, y, z), cell(i)(x, y), -almond(x, y), -mouthC(x, y), 0.012 - jawC(x, y)), [-1.4, 1.5], {
    color: [0xfbe9e6, 0xffffff],
    bone: B.shard[i],
    tint: inner(C.face),
  });
const chinC = field((x, y, z) => max(C.shell()(x, y, z), jawC(x, y) + 0.012, -mouthC(x, y)), [-1.5, -0.6], {
  color: [0xf7dcd8, WHITE],
  bone: B.jaw,
  tint: inner(C.face),
});
const lidsC = field((x, y, z) => max(C.shell(0.07)(x, y, z), almond(x, y) + 0.012), [0, 0.2], { color: [0xf3d3d0, 0xfff5f2], bone: B.lids });

// lips: the upper goes with the face, the lower with the jaw
const lip = (lo) => (x, y) => {
  const Y = y + 0.745,
    ax = abs(x),
    up = 0.165 - 0.14 * (ax / 0.32) ** 2 - 0.05 * Math.exp(-((x / 0.05) ** 2)),
    dn = -0.175 + 0.16 * (ax / 0.32) ** 2;
  return max(lo ? max(Y + 0.012, dn - Y) : max(0.012 - Y, Y - up), ax - 0.32, -mouthC(x, y));
};
const dot = (x0, y0, r) => (x, y) => hypot(abs(x) - x0, y - y0) - r;
const arc = (x0, y0, w, h, n = 6) => (s) => Array.from({ length: n + 1 }, (_, i) => { const u = (i / n) * 2 - 1; return [s * (x0 + u * w), y0 + h * (1 - u * u)]; }); // prettier-ignore
const both = (f, make) => [1, -1].flatMap((s) => make(f(s)));

/* hair: a great coiled braid of glaze, worn like a crown */
const braid = (o) => {
  // follows an ellipse arc round (x0, y0) from angle a0 to a1, measured from straight up
  const { x0 = 0, y0, rx, ry, z, r, n, a0, a1, lean = 0 } = o;
  return (x, y, z1) => {
    const a = max(a0, min(a1, atan2((x - x0) / rx, (y - y0) / ry))),
      px = x0 + sin(a) * rx,
      py = y0 + cos(a) * ry,
      pz = z + lean * cos(a),
      dx = x - px,
      dy = y - py,
      dz = z1 - pz,
      out = dx * sin(a) + dy * cos(a),
      ph = atan2(dz, out),
      R = r * (0.62 + 0.38 * cos(a * (o.end ?? 0.5))) * (0.84 + 0.2 * abs(sin(a * n + ph * 1.5)) + 0.08 * abs(cos(a * n - ph * 1.5)));
    return (hypot(dx, dy, dz) - R) * 0.6;
  };
};
const groove = (f, r) => (x, y, z) => mix(0.55, 1.12, smooth(-0.1 * r, 0.14 * r, -f(x, y, z) + 0.02));
const coil1 = braid({ y0: 0.32, rx: 1.24, ry: 1.36, z: -0.02, r: 0.4, n: 7, a0: -2.0, a1: 2.0, lean: 0.06, end: 0.42 }),
  coil2 = braid({ y0: 0.85, rx: 0.78, ry: 1.36, z: -0.18, r: 0.34, n: 6, a0: -1.4, a1: 1.4, end: 0.5 });
const capC = field((x, y, z) => {
  const X = x / 1.24, Y = (y - 0.3) / 1.4, Z = (z + 0.05) / 0.78,
    q = hypot(X, Y, Z) - 1,
    part = 0.86 - 0.62 * smooth(0, 1.05, abs(x)) - 0.12 * Math.exp(-((x / 0.1) ** 2) ); // the hairline, parted in the middle
  return max(q * 0.75, -(q * 0.75 + 0.22), part + 0.62 - y - 0.55 * smooth(0.15, 0.7, z) * 0 - 0.62 * smooth(0.1, -0.4, z), -0.55 - z);
}, [0, 1.8], { color: JADE, bone: B.face, disp: (x, y, z) => 0.03 * sin(abs(x) * 26 + y * 6) }); // prettier-ignore

const flower = (x, y, z, r, bone, tiltY = 0, n = 6) => [
  ...Array.from({ length: n }, (_, i) => {
    const a = (i / n) * PI * 2,
      q = [sin(a) * cos(tiltY), cos(a), -sin(a) * sin(tiltY)];
    return ell(r * 0.42, r * 0.42, r * 0.2, {
      p: [x + q[0] * r * 0.62, y + q[1] * r * 0.62, z + q[2] * r * 0.62],
      r: [0, tiltY, 0],
      color: GILT,
      bone,
      k: 0.02,
    });
  }),
  sphere(r * 0.34, { p: [x + sin(tiltY) * r * 0.2, y, z + cos(tiltY) * r * 0.2], color: RED, bone }),
];
const pin = (s, bone) => [
  // a long pin through the coil, with a bead and a tassel hanging from its end
  cap([s * 1.0, 0.98, 0.2], [s * 1.98, 1.32, 0.2], 0.045, 0.06, { color: GILT, bone }),
  sphere(0.13, { p: [s * 2.02, 1.34, 0.2], color: GILT, bone, k: 0.03 }),
  cap([s * 1.92, 1.3, 0.2], [s * 1.95, 0.72, 0.22], 0.018, 0.018, { color: GILT, bone }),
  sphere(0.075, { p: [s * 1.95, 0.95, 0.22], color: RED, bone }),
  cap([s * 1.95, 0.76, 0.22], [s * 1.97, 0.3, 0.23], 0.085, 0.03, { color: [0xffd98a, 0xd8344a], bone }),
];

const centre = [
  ...[0, 1, 2, 3, 4].map((i) => ({ cell: 0.036, tris: [560, 230, 230, 170, 170][i], span: 1.8, ao: 0.45, reach: 0.012, seam: 0.02, prims: [shardC(i)] })),
  { cell: 0.036, tris: 330, span: 1.8, ao: 0.4, prims: [chinC] },
  { cell: 0.024, tris: 160, span: 1, ao: 0.2, prims: [lidsC] },
  { cell: 0.05, tris: 380, span: 2.2, ao: 0.6, prims: [capC] },
  { cell: 0.05, tris: 1050, span: 2.6, ao: 0.5, reach: 0.014, prims: [field(coil1, [-0.6, 2], { color: JADE, bone: B.face, tint: groove(coil1, 0.4) }), field(coil2, [0.9, 2.5], { color: JADE, bone: B.face, tint: groove(coil2, 0.34) })] },
  { cell: 0.03, tris: 520, span: 2.6, ao: 0.2, prims: [...flower(0, 1.52, 0.52, 0.3, B.face), ...flower(0.86, 1.42, 0.36, 0.2, B.face, 0.5, 5), ...flower(-0.86, 1.42, 0.36, 0.2, B.face, -0.5, 5), ...pin(1, B.face), ...pin(-1, B.face)] },
]; // prettier-ignore
const trimC = [
  { cell: 0.022, tris: 90, span: 1.6, ao: 0, prims: [C.paint(dot(0.66, -0.42, 0.135), RED, B.face)] },
  { cell: 0.022, tris: 45, span: 1.6, ao: 0, prims: [C.paint(dot(0, 0.74, 0.115), RED, B.face)] },
  { cell: 0.018, tris: 90, span: 1.2, ao: 0, prims: [C.paint(lip(0), RED, B.face, 0.045)] },
  { cell: 0.018, tris: 90, span: 1.2, ao: 0, prims: [C.paint(lip(1), 0xe4505f, B.jaw, 0.05)] },
  { cell: 0.02, tris: 200, span: 1.4, ao: 0, prims: [...both(arc(0.47, 0.055, 0.27, -0.085), (p) => C.stroke(p, 0.034, INK, B.lids, 0.5)), ...both(arc(0.47, 0.47, 0.27, 0.1), (p) => C.stroke(p, 0.03, INK, B.face, 0.2))] },
  { cell: 0.024, tris: 120, span: 1.8, ao: 0, prims: C.stroke([[-0.32, -1.12], [0, -1.2], [0.32, -1.12]], 0.02, 0xd99a3a, B.jaw) },
]; // prettier-ignore

/* ---------- the one that laughs ---------- */
const smileEye = (x, y) => {
  const X = (abs(x) - 0.45) / 0.3;
  return max(abs(y - 0.24 + 0.2 * X * X) - 0.055 * (1.05 - X * X * 0.8), (abs(X) - 1) * 0.3);
};
const grin = (x, y) => {
  const X = x / 0.56;
  return max(y + 0.5 - 0.22 * X * X, -(y + 0.93 - 0.62 * X * X), abs(x) - 0.55);
};
const L = mask({
  cx: 5, w: 1.16, h: 1.34, d: 0.74, chin: 0.3,
  relief: [
    [twin(0.45, 0.2, 0.3, 0.16, -0.1)],
    [twin(0.42, 0.5, 0.32, 0.12, 0.12)],
    [nose(0.32, -0.28, 0.24, 0.36)],
    [twin(0.66, -0.2, 0.26, 0.22, 0.2)],
    [bump(0, -1.12, 0.26, 0.14, 0.14)],
    [(x, y) => -0.035 * max(0, sin(hypot(abs(x) - 0.62, y + 0.2) * 34)) * smooth(0.2, 0.3, hypot(abs(x) - 0.62, y + 0.2)) * smooth(0.62, 0.45, hypot(abs(x) - 0.62, y + 0.2)) * smooth(-0.1, 0.25, abs(x) - 0.55)], // laughter lines
    [(x, y) => -0.03 * max(0, sin(y * 42 - x * x * 8)) * smooth(0.62, 0.72, y) * smooth(1.08, 0.95, y) * smooth(0.6, 0.35, abs(x))],
  ],
}); // prettier-ignore
const jawL = (x, y) => y + 0.72 - 0.42 * smooth(0.1, 0.62, abs(x)) + 0.2 * smooth(0.75, 1.1, abs(x));
const bun = (x, y, z) => { const d = hypot(x, y, z), a = atan2(y, x); return (d - 0.4 - 0.035 * sin(a * 3 + d * 16 + z * 7)) * 0.7; }; // prettier-ignore
const capL = field((x, y, z) => {
  const X = x - 5, q = hypot(X / 1.24, (y - 0.25) / 1.27, (z + 0.03) / 0.8) - 1;
  return max(q * 0.75, -(q * 0.75 + 0.22), 0.98 - 0.42 * smooth(0.2, 1.1, abs(X)) - y - 0.7 * smooth(0.1, -0.4, z), -0.5 - z);
}, [0.1, 1.6], { color: CORAL, bone: B.laugh, disp: (x, y, z) => 0.03 * sin(abs(x - 5) * 22 + y * 9) }); // prettier-ignore
const laugh = [
  { cell: 0.036, tris: 760, span: 1.8, center: [5, 0, 0], ao: 0.55, reach: 0.012, prims: [field((x, y, z) => max(L.shell()(x, y, z), -smileEye(x - 5, y), -grin(x - 5, y), 0.012 - jawL(x - 5, y)), [-1.2, 1.3], { color: [0xffdfd6, 0xfff8f4], bone: B.laugh, tint: inner(L.face) })] },
  { cell: 0.036, tris: 300, span: 1.8, center: [5, 0, 0], ao: 0.45, prims: [field((x, y, z) => max(L.shell()(x, y, z), jawL(x - 5, y) + 0.012, -grin(x - 5, y)), [-1.4, -0.4], { color: [0xffcfc4, 0xfff0ea], bone: B.laughJaw, tint: inner(L.face) })] },
  { cell: 0.045, tris: 700, span: 2.2, center: [5, 0.4, 0], ao: 0.6, prims: [capL, ...[1, -1].map((s) => field((x, y, z) => bun((x - 5) * s - 1.12, y - 1.12, z + 0.05), [0.7, 1.5], { color: CORAL, bone: B.laugh, k: 0.03 })), field((x, y, z) => bun(x - 5, y - 1.62, z + 0.1), [1.2, 2], { color: CORAL, bone: B.laugh, k: 0.03 })] },
  { cell: 0.03, tris: 230, span: 2.2, center: [5, 0.4, 0], ao: 0.2, prims: [...[1, -1].map((s) => tor(0.29, 0.06, { p: [5 + s * 0.93, 0.93, 0.02], r: [0, 0, s * 0.8], color: GILT, bone: B.laugh })), ...flower(5, 1.26, 0.6, 0.22, B.laugh, 0, 5)] },
]; // prettier-ignore
const trimL = [
  { cell: 0.024, tris: 90, span: 1.6, center: [5, 0, 0], ao: 0, prims: [L.paint(dot(0.7, -0.22, 0.15), RED, B.laugh)] },
  { cell: 0.02, tris: 200, span: 1.4, center: [5, 0, 0], ao: 0, prims: [...both(arc(0.43, 0.56, 0.3, 0.16), (p) => L.stroke(p, 0.045, INK, B.laugh, 0.25)), ...both((s) => [-1, -0.6, -0.2, 0.2, 0.6, 1].map((u) => [s * (0.45 + u * 0.32), 0.31 - 0.2 * u * u]), (p) => L.stroke(p, 0.03, INK, B.laugh, 0.4))] },
  { cell: 0.022, tris: 160, span: 1.4, center: [5, 0, 0], ao: 0, prims: L.stroke([[-0.6, -0.27], [-0.42, -0.36], [-0.2, -0.445], [0, -0.465], [0.2, -0.445], [0.42, -0.36], [0.6, -0.27]], 0.045, RED, B.laugh, 0.5) },
  { cell: 0.022, tris: 120, span: 1.4, center: [5, 0, 0], ao: 0, prims: L.stroke([[-0.42, -0.62], [-0.24, -0.86], [0, -0.965], [0.24, -0.86], [0.42, -0.62]], 0.05, RED, B.laughJaw, 0.5) },
]; // prettier-ignore

/* ---------- the one that weeps ---------- */
const sadEye = (x, y) => {
  const X = (abs(x) - 0.44) / 0.27;
  return max(abs(y - 0.1 - 0.07 * X * -1 * 1 - 0.0 + 0.1 * (abs(x) - 0.44)) - 0.062 * (1.05 - X * X * 0.85), (abs(X) - 1) * 0.27);
};
const wail = (x, y) => (hypot(x / 0.23, (y + 0.86) / 0.2) - 1) * 0.18;
const R = mask({
  cx: -5, w: 1.0, h: 1.62, d: 0.7, chin: 0.4,
  relief: [
    [twin(0.44, 0.12, 0.28, 0.17, -0.13)],
    [(x, y) => 0.1 * Math.exp(-(((abs(x) - 0.38) / 0.36) ** 2) - ((y - 0.52 + 0.45 * (abs(x) - 0.3)) / 0.1) ** 2)], // brows pinched up in the middle
    [nose(0.34, -0.42, 0.16, 0.34)],
    [twin(0.52, -0.5, 0.2, 0.26, -0.08)], // hollow cheeks
    [bump(0, -0.86, 0.34, 0.3, 0.1)],
    [bump(0, -1.38, 0.22, 0.14, 0.1)],
    [(x, y) => -0.035 * max(0, sin(y * 36 + abs(x) * 9)) * smooth(0.72, 0.82, y) * smooth(1.18, 1.05, y) * smooth(0.5, 0.25, abs(x))],
  ],
}); // prettier-ignore
const jawR = (x, y) => y + 0.86 - 0.12 * smooth(0.2, 0.8, abs(x));
// a long hood that has started to run, like wax
const hoodD = (x, y, z) => {
  const X = x + 5,
    Y = y - 0.1,
    a = atan2(X, z + 0.35),
    low = smooth(0.4, -1.9, Y),
    q = hypot(X / (1.2 + 0.06 * sin(Y * 3) - 0.16 * low), Y / 1.95, (z + 0.12) / 0.86) - 1,
    d = q * 0.72 - 0.03 * cos(a * 14) * smooth(1.6, 0, Y),
    open = max(abs(X) - 0.86 - 0.1 * cos(Y * 1.4), abs(Y + 0.05) - 1.32) * 0.8;
  return max(d, -(d + 0.16), -max(open, -(z - 0.02) - 0.1), -1.5 - 0.34 * abs(sin(a * 5)) - Y, -0.5 - z);
};
const weep = [
  { cell: 0.036, tris: 680, span: 1.9, center: [-5, 0, 0], ao: 0.55, reach: 0.012, prims: [field((x, y, z) => max(R.shell()(x, y, z), -sadEye(x + 5, y), -wail(x + 5, y), 0.012 - jawR(x + 5, y)), [-1.4, 1.5], { color: [0xf0dce8, 0xfffaf8], bone: B.weep, tint: inner(R.face) })] },
  { cell: 0.036, tris: 260, span: 1.9, center: [-5, 0, 0], ao: 0.45, prims: [field((x, y, z) => max(R.shell()(x, y, z), jawR(x + 5, y) + 0.012, -wail(x + 5, y)), [-1.6, -0.7], { color: [0xe6cfe0, 0xfaeef0], bone: B.weepJaw, tint: inner(R.face) })] },
  { cell: 0.045, tris: 800, span: 2.3, center: [-5, 0, 0], ao: 0.55, prims: [field(hoodD, [-1.8, 1.9], { color: [0xd98f35, 0xffe6ae], bone: B.weep })] },
  { cell: 0.03, tris: 220, span: 2.4, center: [-5, 0.3, 0], ao: 0.2, prims: [...flower(-5, 1.62, 0.6, 0.24, B.weep, 0, 6), ...[1, -1].flatMap((s) => [cap([-5 + s * 1.05, 0.7, 0.35], [-5 + s * 1.14, -0.1, 0.4], 0.02, 0.02, { color: GILT, bone: B.weep }), sphere(0.1, { p: [-5 + s * 1.14, -0.15, 0.4], color: RED, bone: B.weep })])] },
]; // prettier-ignore
const trimR = [
  { cell: 0.02, tris: 200, span: 1.4, center: [-5, 0, 0], ao: 0, prims: [...both((s) => [[0.13, 0.7], [0.3, 0.66], [0.5, 0.54], [0.68, 0.36]].map(([x, y]) => [x * s, y]), (p) => R.stroke(p, 0.036, INK, B.weep, 0.3)), ...both((s) => [[0.17, 0.2], [0.32, 0.19], [0.48, 0.14], [0.62, 0.05], [0.72, -0.03]].map(([x, y]) => [x * s, y]), (p) => R.stroke(p, 0.03, INK, B.weep, 0.4))] },
  { cell: 0.022, tris: 260, span: 1.6, center: [-5, 0, 0], ao: 0, prims: both((s) => [[0.42, 0.0], [0.45, -0.25], [0.41, -0.5], [0.44, -0.74]].map(([x, y]) => [x * s, y]), (p) => [...R.stroke(p, 0.036, 0xeeb04a, B.weep, 0.8), sphere(0.066, { p: [-5 + p[3][0], p[3][1] - 0.03, R.at(p[3][0], p[3][1]) + 0.02], color: 0xffcf6a, bone: B.weep })]) },
  { cell: 0.02, tris: 120, span: 1.4, center: [-5, 0, 0], ao: 0, prims: [R.paint((x, y) => max(abs(hypot(x / 0.27, (y + 0.86) / 0.245) - 1) * 0.2 - 0.025, -0.86 - y + 0.012), 0xb93a55, B.weep, 0.04)] },
  { cell: 0.02, tris: 120, span: 1.4, center: [-5, 0, 0], ao: 0, prims: [R.paint((x, y) => max(abs(hypot(x / 0.27, (y + 0.86) / 0.245) - 1) * 0.2 - 0.025, y + 0.86 + 0.012), 0xb93a55, B.weepJaw, 0.04)] },
]; // prettier-ignore

/* ---------- a choirling, small enough to have five hundred of. Its wings are made in the game ---------- */
const mote = [
  { cell: 0.03, tris: 62, span: 0.7, ao: 0.3, prims: [
    field((x, y, z) => { const t = sat((0.12 - y) / 0.52), a = atan2(x, z); return max((hypot(x, z) - mix(0.055, 0.2, t) - 0.012 * cos(a * 5) * t) * 0.8, -0.4 - y, y - 0.14); }, [-0.4, 0.14], { color: [0xffb3a4, 0xffffff] }),
  ] },
  { cell: 0.03, tris: 44, span: 0.5, center: [0, 0.2, 0], ao: 0, prims: [sphere(0.145, { p: [0, 0.22, 0.01], color: 0xffffff, tint: (x, y, z) => (z > 0.06 && hypot(x / 0.7, y - 0.18) < 0.07 ? [0.25, 0.03, 0.06] : y > 0.29 - z * 0.3 ? [0.95, 0.72, 0.4] : 1) })] },
]; // prettier-ignore

/* ---------- the one voice left: what all of it had been copying ---------- */
const kid = [
  { cell: 0.02, tris: 520, span: 1, center: [0, 0.4, 0], ao: 0.5, prims: [
    field((x, y, z) => { const t = sat((0.78 - y) / 0.76), a = atan2(x, z), r = mix(0.1, 0.36, t ** 0.85); return max((hypot(x, z) - r - 0.03 * t * cos(a * 9)) * 0.75, 0.02 + 0.03 * abs(sin(a * 4.5)) - y, y - 0.8); }, [0, 0.8], { color: [0xe9a79a, 0xfffaf6] }),
    ...[1, -1].map((s) => cap([s * 0.12, 0.68, 0.02], [s * 0.1, 0.5, 0.22], 0.075, 0.085, { color: [0xffffff, 0xffd9cc], k: 0.03 })), // sleeves meeting in front
    sphere(0.05, { p: [0, 0.5, 0.27], color: WHITE, k: 0.02 }),
  ] },
  { cell: 0.018, tris: 150, span: 0.6, center: [0, 0.7, 0], ao: 0.2, prims: [tor(0.12, 0.05, { p: [0, 0.79, 0], color: 0x7fcdb4 }), cap([0.02, 0.76, 0.13], [0.07, 0.56, 0.18], 0.035, 0.02, { color: 0x7fcdb4 }), cap([-0.02, 0.76, 0.13], [-0.06, 0.6, 0.18], 0.035, 0.02, { color: 0x7fcdb4 })] },
  ...[1, -1].map((s) => ({ cell: 0.018, tris: 110, span: 0.8, center: [s * 0.3, 0.7, -0.15], ao: 0.2, prims: [0, 1, 2].map((i) => ell(0.2 - i * 0.03, 0.055, 0.025, { p: [s * (0.28 - i * 0.03), 0.76 - i * 0.085, -0.13 - i * 0.012], r: [0, s * 0.35, s * (0.55 - i * 0.42)], color: [0xffe0c8, 0xffffff], k: 0.012 })) })),
]; // prettier-ignore
const K = 0.335; // its head, seen from its own middle
const kidZ = (x, y) => Math.sqrt(max(0, K * K - x * x - y * y));
const mark = (x, y, r, c, sy = 1) => ell(r, r * sy, 0.02, { p: [x, y, kidZ(x, y) - 0.002], r: [-y / K, x / K, 0], color: c });
const head = [
  { cell: 0.022, tris: 420, span: 0.6, ao: 0.2, prims: [sphere(K, { color: [0xffe9e2, 0xffffff] }), ell(0.08, 0.1, 0.12, { p: [0, -0.115, K - 0.02], sub: true, k: 0.02 })] },
  { cell: 0.022, tris: 380, span: 0.8, ao: 0.4, prims: [field((x, y, z) => { const q = hypot(x, y, z + 0.02) - K - 0.045; return max(q, -(q + 0.09), 0.16 + 0.1 * cos(atan2(x, z) * 2) - 0.02 * abs(sin(atan2(x, z) * 7)) - y - 0.45 * smooth(0.12, -0.2, z)) * 0.8; }, [-0.2, 0.36], { color: [0x3f9c8b, 0xaee6d0] }), sphere(0.13, { p: [0, 0.42, -0.06], color: JADE, k: 0.03 })] },
  { cell: 0.012, tris: 130, span: 0.5, ao: 0, prims: [mark(0, -0.115, 0.06, 0x5a1020, 1.25), mark(0.2, -0.09, 0.045, 0xf08a86), mark(-0.2, -0.09, 0.045, 0xf08a86)] },
  { cell: 0.011, tris: 120, span: 0.5, ao: 0, prims: [1, -1].flatMap((s) => [-1, 0, 1].map((u) => { const f = (v) => [s * (0.125 + v * 0.05), 0.03 - 0.024 * (1 - v * v), kidZ(0.125 + v * 0.05, 0.02) + 0.004]; return cap(f(u - 0.5 < -1 ? -1 : u - 0.5), f(u + 0.5 > 1 ? 1 : u + 0.5), 0.011, 0.011, { color: INK }); })) },
]; // prettier-ignore

sculpt('boss_choir', { masks: [...centre, ...laugh, ...weep], trim: [...trimC, ...trimL, ...trimR] }, { skinned: true });
sculpt('boss_choir_s', { mote, kid, head });
