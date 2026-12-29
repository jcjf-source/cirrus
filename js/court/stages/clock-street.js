// Clock Street: a causeway of dials between two galleries as tall as a church, weights that swing over it, and the great armillary at its end.
// Its clock faces, weights and beams are used again at High Water and in the court of the Twins.
import { T, rng } from '../../gfx.js';
import { H, SIDES, S as YARD } from '../yard.js';
import { polar, DEEP, BRASS, GILT, INK } from '../floor.js';
import { Kit, place, mat, block, slab, plate, turned, ball, sweep, arc, hoop, torus, rod, tube, bar, circle, cog, strip, scroll, hand, vine, rivets, sides, times, tint, chain, round2 } from '../../hours/carve.js';
import { MOULD, collar, arched, figure, panel, column, finial } from '../../hours/parts.js';

const { PI, sin, cos, sqrt, atan2, hypot, round, max, min } = Math, TAU = PI * 2, { cap, crown, foot } = MOULD;
// the bronze of these three stages is paler, more worn and more golden than that of the yard
export const S = { ...YARD, bronze: mat(0x4c3a22, 0x866a40, 'plain'), brass: mat(0x65492a, 0xa58550, 'plain'), dome: mat(0x3b4850, 0x75878c, 'tile', 5), gilt: mat(0x82643a, 0xc7a565, 'plain'), dark: mat(0x30271a, 0x574429, 'plain') };
const moved = (P, x, y) => P.map(([a, b]) => [a + x, b + y]);

/* ---------- weights, beams and faces of clocks ---------- */
// A face with its hours, painted, to be hung in a frame. look: 0 white with black hands, 1 a white ring round dark works
export function facePaint(c, look = 0) {
  return c.painted(2, (s) => {
    const { c: g } = s; g.fillStyle = '#e6dfcd'; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); s.blot(-0.3, -0.4, 0.9, '255,252,240', 0.5); s.blot(0.4, 0.5, 0.8, '150,126,84', 0.28); s.ring(0.975, 0.02); s.ring(0.93, 0.008, 0, 0, '#3a3128');
    for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU; g.beginPath(); g.moveTo(...polar(0.94, a)); g.lineTo(...polar(i % 5 ? 0.9 : 0.87, a)); g.lineWidth = i % 5 ? 0.008 : 0.02; g.strokeStyle = '#2d2722'; g.stroke(); }
    s.numerals(0.735, look ? 0.205 : 0.19, { ink: '#26211d' }); s.ring(0.58, 0.014);
    if (look) { g.fillStyle = '#23282d'; g.beginPath(); g.arc(0, 0, 0.56, 0, TAU); g.fill(); s.spokes(12, 0.1, 0.55, 0.014); for (const r of [0.55, 0.4, 0.27, 0.12]) s.ring(r, 0.022); for (let i = 0; i < 6; i++) { const [x, z] = polar(0.34, (i / 6) * TAU + 0.3); s.gear(x, z, 0.1, 10, { spokes: 4 }); } }
  }, { px: 512, seed: 9 + look });
}
const disc = new T.CircleGeometry(1, 40); disc.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(disc.attributes.position.count * 3).fill(1), 3));
// one clock: its frame is a model, its face is painted. r: to the outside of the white. teeth: 0 a plain frame
export function clock(c, paper, x, y, z, yaw, r, { teeth = 0, hands = [-1.05, 0.95], frame = true } = {}) {
  const m = new T.Mesh(disc, paper.m); m.position.set(x, y, z); m.rotation.y = yaw; m.scale.setScalar(r); m.receiveShadow = true; c.w.g.add(m);
  c.put(`clockHands:${hands.join(':')}`, x, y, z, yaw, r); if (frame) c.put(teeth ? `clockWheel:${teeth}` : 'clockRing', x, y, z, yaw, r);
}
export const street = (c) => {
  c.def('gear', (n = 18, r = 1, d = 0, spokes = 6) => cog(new Kit(), r, n, d || max(0.12, r * 0.13), S.bronze, { spokes, trim: S.brass, back: true }));
  c.def('post', () => { const K = new Kit(); slab(K, 0, 0, 0, 0.56, 1.14, 0.56, S.stone, { b: 0.03 }); for (const a of [0, H, PI, -H]) { const P = new Kit(); plate(P, [[-0.18, 0.3], [0.18, 0.3], [0.18, 0.88], [-0.18, 0.88]], 0.27, 0.31, S.pale, { holes: [[[-0.13, 0.35], [0.13, 0.35], [0.13, 0.83], [-0.13, 0.83]]], back: false, b: 0 }); K.put(P, place(0, 0, 0, a)); } slab(K, 0, 0, 0, 0.68, 0.18, 0.68, S.pale, { b: 0.04 }); slab(K, 0, 1.0, 0, 0.74, 0.17, 0.74, S.pale, { b: 0.05 }); turned(K, [[0.46, 0], [0, 0.17]], S.pale, { n: 4, from: PI / 4, p: [0, 1.17, 0] }); return K; });
  // for what is far off: a length of balustrade, a post, and one arch of an aqueduct with its foot at y = 0
  c.def('farRail', () => { const K = new Kit(); slab(K, 0, 0, 0, 2, 0.17, 0.34, S.stone, { b: 0 }); for (let i = 0; i < 4; i++) turned(K, [[0.08, 0.17], [0.16, 0.42], [0.08, 0.72], [0.12, 0.85]], S.pale, { n: 4, p: [-0.75 + i * 0.5, 0, 0] }); slab(K, 0, 0.85, 0, 2, 0.17, 0.44, S.pale, { b: 0.03 }); return K; });
  c.def('farPost', () => { const K = new Kit(); slab(K, 0, 0, 0, 0.56, 1.14, 0.56, S.stone, { b: 0.03 }); slab(K, 0, 1.02, 0, 0.72, 0.16, 0.72, S.pale, { b: 0.04 }); turned(K, [[0.44, 0], [0, 0.16]], S.pale, { n: 4, from: PI / 4, p: [0, 1.18, 0] }); return K; });
  c.def('span', (w = 6, h = 12, d = 2.4, deep = 0) => { const K = new Kit(), p = w * 0.2, r = (w - p) / 2, y = h - r - h * 0.16; plate(K, [[-w / 2, -deep], [-r, -deep], ...times(15, (i) => { const a = PI - (PI * i) / 14; return [cos(a) * r, y + sin(a) * r]; }), [r, -deep], [w / 2, -deep], [w / 2, h], [-w / 2, h]], -d / 2, d / 2, S.wall, { b: 0.03, edge: S.wall }); for (const z of [1, -1]) sweep(K, arc(r + 0.2, 0, PI, 14, [0, y, (z * d) / 2]), [[-0.2, -0.02 * z], [0.24, -0.02 * z], [0.24, 0.12 * z], [-0.2, 0.12 * z]], S.stone); for (const s of SIDES) { slab(K, s * w / 2, y - 0.4, 0, p + 0.4, 0.5, d + 0.4, S.pale, { b: 0.04 }); slab(K, s * w / 2, -deep, 0, p * 0.6, h + deep, d + 0.3, S.stone, { b: 0.04 }); } slab(K, 0, h - 0.5, 0, w, 0.45, d + 0.6, S.pale, { b: 0.04 }); slab(K, 0, h - 0.05, 0, w, 0.7, d + 0.2, S.stone, { b: 0.04 }); return K; });
  c.def('clockHands', (a, b) => { const K = new Kit(); for (const [q, l, w, z] of [[a, 0.5, 0.05, 0.04], [b, 0.78, 0.04, 0.07]]) { const P = new Kit(); hand(P, l, w, S.ink, { d: 0.02 }); K.put(P, place(0, 0, z, 0, 1, 0, -q)); } return K; });
  c.def('clockRing', () => { const K = new Kit(); hoop(K, 0.97, 1.16, 0.09, S.brass, { n: 32, b: 0.03 }); torus(K, 1.0, 0.025, S.gilt, { p: [0, 0, 0.09], n: 32, k: 4 }); return K; });
  c.def('clockWheel', (n) => { const K = new Kit(), P = []; for (let i = 0; i < n; i++) for (const [a, q] of [[0, 1.18], [0.16, 1.3], [0.5, 1.3], [0.66, 1.18]]) P.push([cos(((i + a) / n) * TAU) * q, sin(((i + a) / n) * TAU) * q]); plate(K, P, -0.1, 0.05, S.bronze, { holes: [circle(0.96, 36)], b: 0.02 }); for (const [r, t] of [[1.0, 0.035], [1.15, 0.03]]) torus(K, r, t, S.gilt, { p: [0, 0, 0.06], n: 40, k: 5 }); return K; });
  // A weight on three rods, its own origin the pin it turns on. L: from the pin to the middle of the bob. r: how big the bob is
  c.def('weight', (L, r, fat = 1) => {
    const K = new Kit(), q = r * 0.13 * fat, top = L * 0.17, low = L - r * 1.28, w = r * 0.42;
    for (const s of [1, -1]) plate(K, [[-w * 0.42, r * 0.2], [w * 0.42, r * 0.2], [w * 0.55, -r * 0.1], [w * 0.3, -top * 0.55], [w * 0.9, -top + r * 0.16], [-w * 0.9, -top + r * 0.16], [-w * 0.3, -top * 0.55], [-w * 0.55, -r * 0.1]], s * r * 0.17 - r * 0.05, s * r * 0.17 + r * 0.05, S.bronze, { b: r * 0.02, edge: S.brass }); block(K, [0, -top * 0.5, 0], [w * 0.5, top * 0.8, r * 0.26], S.dark, { b: 0.02 });
    turned(K, [[r * 0.2, -r * 0.34], [r * 0.2, r * 0.34], [r * 0.12, r * 0.4], [0, r * 0.42]], S.brass, { axis: 'z', n: 14 });
    for (const [y, k] of [[top, 1.12], [(top + low) / 2, 0.95], [low, 1.12]]) { block(K, [0, -y, 0], [w * 2 * k, r * 0.2, r * 0.42], S.bronze, { b: r * 0.03 }); for (const z of [1, -1]) block(K, [0, -y, z * r * 0.21], [w * 1.8 * k, r * 0.05, r * 0.03], S.gilt, { b: 0.01 }); }
    for (const x of [-w * 0.68, 0, w * 0.68]) rod(K, [x, -top, 0], [x, -low, 0], bar(q * 1.25, q * 1.9, q * 0.2), x ? S.brass : S.bronze);
    for (const s of [1, -1]) tube(K, [[s * w * 0.9, -low, 0], [s * w * 1.0, -low - r * 0.14, 0], [s * w * 1.35, -low - r * 0.32, 0], [s * r * 0.72, -L + r * 0.6, 0]], bar(q * 1.5, q * 1.6), S.bronze, { up: [0, 0, 1] });
    const B = new Kit(); // the bob: a dome of brass on a broad rim with signs round it
    for (const s of [1, -1]) { const P = [[0.98, 0], [1, 0.1], [0.95, 0.2], [0.9, 0.22], [0.68, 0.24], [0.66, 0.3], [0.6, 0.31], [0.56, 0.27, S.gilt], [0.46, 0.36, S.gilt], [0.3, 0.45, S.gilt], [0.12, 0.5, S.gilt], [0, 0.51, S.gilt]].map(([q, z, m]) => [r * q, s * r * z, m]); turned(B, s > 0 ? P : P.reverse().map(([q, z], i, L) => [q, z, i && L[i - 1][2]]), S.bronze, { axis: 'z', n: 28 }); }
    for (const s of [1, -1]) { torus(B, r * 0.95, r * 0.035, S.brass, { p: [0, 0, s * r * 0.2], n: 32, k: 4 }); torus(B, r * 0.66, r * 0.03, S.gilt, { p: [0, 0, s * r * 0.3], n: 28, k: 4 }); for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU, P = new Kit(); if (i % 2) block(P, [0, 0, 0], [r * 0.03, r * 0.13, r * 0.03], S.gilt, { b: 0 }); else { block(P, [0, r * 0.03, 0], [r * 0.1, r * 0.025, r * 0.03], S.gilt, { b: 0 }); block(P, [0, -r * 0.03, 0], [r * 0.07, r * 0.025, r * 0.03], S.gilt, { b: 0 }); } B.put(P, place(sin(a) * r * 0.8, cos(a) * r * 0.8, s * r * 0.235, 0, 1, 0, -a)); } }
    for (const a of [-H, 0, PI]) { const P = new Kit(); turned(P, [[r * 0.1, 0], [r * 0.13, r * 0.05], [r * 0.07, r * 0.1], [r * 0.1, r * 0.13], [0, r * 0.3]], S.brass, { n: 8 }); B.put(P, place(cos(a) * r * 0.97, sin(a) * r * 0.97, 0, 0, 1, 0, a - H)); }
    K.put(B, place(0, -L, 0)); return K;
  });
  // A beam of bronze, latticed: L long, h high, its middle at the origin
  c.def('lattice', (L, h, d = 0.9, n = 0) => {
    const K = new Kit(), t = h * 0.17, k = n || max(2, round(L / (h * 0.62))), s = L / k; for (const y of [1, -1]) { block(K, [0, y * (h / 2 - t / 2), 0], [L, t, d], S.bronze, { b: 0.03 }); for (const z of [1, -1]) block(K, [0, y * (h / 2 - t / 2), z * d * 0.5], [L, t * 0.45, 0.06], S.brass, { b: 0.015 }); }
    for (const z of [1, -1]) for (let i = 0; i < k; i++) for (const q of [1, -1]) { const x = -L / 2 + (i + 0.5) * s; rod(K, [x - s / 2, -q * (h / 2 - t), z * d * 0.36 + q * 0.02], [x + s / 2, q * (h / 2 - t), z * d * 0.36 + q * 0.02], bar(0.07, h * 0.085), S.brass, 4, [0, 0, 1]); }
    return K;
  });
  // What holds a beam up at its end: a quarter arch from the wall at x = 0, r out and r down, with wheels in its corner
  c.def('bracket', (r = 3.6, d = 0.8) => {
    const K = new Kit(); sweep(K, arc(r, PI, H, 14, [r, -r, 0]), [[-0.22, -d / 2], [0.22, -d / 2], [0.22, d / 2], [-0.22, d / 2]], S.bronze); for (const z of [1, -1]) for (const o of [-0.18, 0.18]) sweep(K, arc(r + o, PI, H, 14, [r, -r, (z * d) / 2]), [[-0.05, 0], [0.05, 0], [0.05, z * 0.07], [-0.05, z * 0.07]], S.brass);
    block(K, [0, -r - 0.1, 0], [0.62, 0.55, d + 0.14], S.bronze, { b: 0.05 }); block(K, [r + 0.1, -0.02, 0], [0.6, 0.62, d + 0.14], S.bronze, { b: 0.08 }); turned(K, [[0.16, -d / 2 - 0.12], [0.16, d / 2 + 0.12]], S.gilt, { axis: 'z', n: 10, p: [r + 0.1, -0.02, 0] });
    for (const [x, y, q] of [[0.21, -0.21, 0.19], [0.48, -0.1, 0.09], [0.1, -0.5, 0.09]]) { hoop(K, q * r * 0.78, q * r, 0.09, S.brass, { p: [x * r, y * r, 0], n: 22, b: 0.02 }); if (q > 0.1) cog(K, q * r * 0.6, 10, 0.1, S.bronze, { p: [x * r, y * r, 0], spokes: 4, trim: S.brass, back: true }); }
    slab(K, 0.06, -r, 0, 0.2, r, d * 0.7, S.bronze, { b: 0.02 }); return K;
  });
  // Somebody of bronze, h high, with a hammer: he strikes the hours. His face to +z
  c.def('striker', () => {
    const K = new Kit(), B = S.bronze, G = S.brass, D = S.dark, at = (P, x, y, z, rx = 0, rz = 0, ry = 0, k = 1) => K.put(P, place(x, y, z, ry, k, rx, rz)), made = (f) => { const P = new Kit(); f(P); return P; };
    for (const s of [1, -1]) {
      block(K, [s * 0.4, 0.09, 0.16], [0.3, 0.18, 0.74], B, { b: 0.07 }); block(K, [s * 0.4, 0.17, 0.3], [0.26, 0.12, 0.4], G, { b: 0.05 });
      at(made((P) => turned(P, [[0.12, 0], [0.13, 0.08], [0.19, 0.3], [0.21, 0.55], [0.15, 0.82], [0.12, 0.88]], B, { n: 12 })), s * 0.4, 0.16, 0, 0.02); at(made((P) => turned(P, [[0.17, -0.12], [0.19, 0], [0.13, 0.12]], G, { n: 12, axis: 'z' })), s * 0.4, 1.12, 0.12); ball(K, [s * 0.4, 1.1, 0], 0.17, D, 10);
      at(made((P) => turned(P, [[0.14, 0], [0.19, 0.12], [0.25, 0.45], [0.27, 0.72], [0.2, 0.92]], B, { n: 12 })), s * 0.4, 1.16, 0, 0, -s * 0.06); at(made((P) => turned(P, [[0.3, 0], [0.33, 0.05], [0.31, 0.42], [0.24, 0.6]], G, { n: 14, arc: PI * 1.1, from: s > 0 ? -0.2 : PI - 0.35 })), s * 0.36, 1.6, 0.0, 0, s * 0.1);
    }
    turned(K, [[0.2, 1.95], [0.4, 2.04], [0.44, 2.16], [0.38, 2.26], [0.27, 2.34, D], [0.25, 2.5, D], [0.3, 2.58]], B, { n: 18 }); block(K, [0, 2.0, 0.3], [0.3, 0.42, 0.14], G, { b: 0.05 });
    const C = new Kit(); turned(C, [[0.3, 0], [0.42, 0.16], [0.55, 0.5], [0.57, 0.74], [0.44, 0.98], [0.2, 1.08]], B, { n: 20 }); for (const [y, r] of [[0.02, 0.33], [0.99, 0.4]]) turned(C, [[r, y - 0.03], [r + 0.04, y], [r, y + 0.03]], G, { n: 20 }); K.put(C, place(0, 2.5, 0, 0, [1, 1, 0.74])); hoop(K, 0.13, 0.17, 0.04, G, { p: [0, 3.05, 0.42], n: 16 }); block(K, [0, 2.75, 0.39], [0.05, 0.5, 0.06], G, { b: 0.01 });
    turned(K, [[0.2, 3.5, D], [0.13, 3.6, D], [0.13, 3.72, D], [0.17, 3.78]], B, { n: 12 }); // his head: a smooth skull and a mask
    const Q = new Kit(); turned(Q, [[0.09, 0], [0.17, 0.08], [0.235, 0.3], [0.24, 0.42], [0.19, 0.57], [0.1, 0.65], [0, 0.67]], G, { n: 18 }); K.put(Q, place(0, 3.7, 0.02, 0, [1, 1, 1.12])); block(K, [0, 3.99, 0.265], [0.055, 0.17, 0.09], G, { b: 0.02 }); block(K, [0, 4.1, 0.24], [0.3, 0.05, 0.08], G, { b: 0.02 }); for (const s of [1, -1]) { ball(K, [s * 0.085, 4.05, 0.245], 0.035, S.ink, 6); turned(K, [[0.09, -0.03], [0.09, 0.03]], B, { axis: 'x', n: 10, p: [s * 0.24, 4.0, 0] }); } block(K, [0, 3.85, 0.235], [0.13, 0.025, 0.06], D, { b: 0 });
    // arms: his right hand low on the shaft, his left above it
    const limb = (P, r0, r1, m) => tube(K, P, r0, m, { n: 9, size: (t) => 1 + (r1 / r0 - 1) * t }), hands = [[0.42, 2.12, 0.72], [0.62, 2.72, 0.62]], shoulder = [[-0.66, 3.3, 0], [0.66, 3.3, 0]], elbow = [[-0.74, 2.45, 0.22], [0.98, 2.5, 0.16]];
    for (let i = 0; i < 2; i++) { const [a, b, h] = [shoulder[i], elbow[i], hands[i]], mid = (p, q, t) => p.map((v, j) => v + (q[j] - v) * t); ball(K, a, 0.17, D, 10); const P = new Kit(); turned(P, [[0.33, -0.16], [0.34, -0.05], [0.29, 0.12], [0.16, 0.22], [0, 0.25]], G, { n: 14 }); turned(P, [[0.28, -0.3], [0.31, -0.16]], B, { n: 14 }); K.put(P, place(a[0], a[1] + 0.05, a[2], 0, 1, 0, a[0] > 0 ? -0.35 : 0.35)); limb([a, mid(a, b, 0.5), b], 0.13, 0.12, D); limb([mid(a, b, 0.3), b], 0.17, 0.14, B); ball(K, b, 0.16, G, 10); limb([b, mid(b, h, 0.35), mid(b, h, 0.85)], 0.13, 0.12, B); limb([mid(b, h, 0.15), mid(b, h, 0.4), mid(b, h, 0.7)], 0.16, 0.13, G); block(K, h, [0.21, 0.2, 0.24], B, { b: 0.06 }); for (let j = 0; j < 4; j++) block(K, [h[0] + 0.02, h[1] - 0.08 + j * 0.052, h[2] + 0.12], [0.22, 0.045, 0.08], G, { b: 0.015 }); }
    const lo = [0.17, 0.05, 0.98], hi = [0.86, 3.5, 0.5]; rod(K, lo, hi, 0.05, S.brass, 8); const M = new Kit(); turned(M, [[0, -0.42], [0.17, -0.42], [0.2, -0.38], [0.2, -0.28], [0.16, -0.25], [0.16, 0.25], [0.2, 0.28], [0.2, 0.38], [0.17, 0.42], [0, 0.42]], B, { axis: 'x', n: 16 }); for (const x of [-0.27, 0.27]) turned(M, [[0.21, -0.02], [0.21, 0.02]], G, { axis: 'x', n: 16, p: [x, 0, 0] }); K.put(M, place(...hi, 0.25, 1, 0, -0.16)); return K;
  });
  // the plate on a beam that a weight hangs from
  c.def('hangerPlate', () => { const K = new Kit(); for (const z of [0.85, -0.6]) { plate(K, [...times(9, (i) => { const a = PI + (PI * i) / 8; return [cos(a) * 0.52, -1.0 + sin(a) * 0.52]; }), [0.72, 1.0], [0.4, 1.5], [-0.4, 1.5], [-0.72, 1.0]], z - 0.08, z + 0.08, S.bronze, { b: 0.03, edge: S.brass }); for (const [y, r] of [[-1.0, 0.24], [0.9, 0.17]]) turned(K, [[r, 0], [r, 0.12], [r * 0.6, 0.18], [0, 0.18]], S.gilt, { axis: 'z', n: 14, p: [0, y, z + (z > 0 ? 0.08 : -0.26)] }); scroll(K, [0.1, 0.2, z + 0.1], 0.26, 1.2, 0, S.gilt, { w: 0.07 }); } block(K, [0, 0.2, 0.1], [0.5, 1.6, 1.3], S.dark); return K; });
  // half an arch that props something far off; and spires and a ruined round tower for the haze
  c.def('flyer', (r = 12) => { const K = new Kit(); hoop(K, r * 0.86, r, 1, S.wall, { a0: 0, a1: H, n: 36 }); hoop(K, r, r * 1.06, 1.2, S.stone, { a0: 0.05, a1: H, n: 36 }); for (let i = 0; i < 6; i++) { const a = 0.35 + i * 0.2; block(K, [cos(a) * r * 1.1, sin(a) * r * 1.1, 0], [0.9, 1.1, 1.2], S.stone, { b: 0.1 }); } return K; });
  c.def('spire', (h = 18) => { const K = new Kit(), w = h * 0.12; slab(K, 0, -h * 0.5, 0, w * 1.3, h, w * 1.3, S.wall); collar(K, 0, h * 0.45, 0, w * 1.3, w * 1.3, cap(0.6, 0.4), S.pale); turned(K, [[w * 0.9, 0], [w * 0.05, h * 0.45], [0, h * 0.5]], S.brass, { n: 4, from: PI / 4, p: [0, h * 0.5, 0] }); return K; });
  c.def('roundRuin', (h = 26) => { const K = new Kit(), R = rng(5); let y = -h * 0.4; for (const [r, l] of [[0.24, 0.72], [0.2, 0.26], [0.16, 0.2], [0.1, 0.14]]) { const q = r * h, t = l * h; turned(K, [[q * 0.86, 0], [q * 0.86, t]], S.under, { n: 20, p: [0, y, 0] }); turned(K, [[q * 0.8, t], [q * 1.05, t], [q * 1.05, t + 0.5], [q * 0.8, t + 0.5]], S.stone, { n: 20, p: [0, y, 0] }); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, P = new Kit(); slab(P, 0, y, q * 0.9, q * 0.13, t * R(0.96, 1), q * 0.16, S.stone, { b: 0.05 }); K.put(P, place(0, 0, 0, a)); const D = new Kit(); plate(D, moved(arched(q * 0.24, min(t * 0.8, q * 0.8), 6), 0, y + t * 0.96 - min(t * 0.8, q * 0.8) - 0.4), q * 0.84, q * 0.875, S.ink, { back: false, b: 0 }); K.put(D, place(0, 0, 0, a + PI / 12)); } y += t; } return K; });
  c.def('dais', (w = 1.5, h = 1.7) => { const K = new Kit(); slab(K, 0, 0, 0, w, h, w, S.bronze, { b: 0.04 }); collar(K, 0, 0, 0, w, w, foot(h * 0.2, 0.14), S.brass); collar(K, 0, h - 0.24, 0, w, w, cap(0.24, 0.14), S.brass); for (const a of [0, H, PI, -H]) { const P = new Kit(); panel(P, 0, h * 0.24, w / 2, w * 0.7, h * 0.54, { m: S.brass, ground: S.dark, t: 0.07 }); hoop(P, w * 0.13, w * 0.17, 0.03, S.gilt, { p: [0, h * 0.51, w / 2 + 0.03], n: 16 }); K.put(P, place(0, 0, 0, a)); } return K; });
  c.def('gasLamp', (h = 1.4) => { const K = new Kit(), w = h * 0.3; turned(K, [[w * 0.8, 0], [w * 0.8, h * 0.05], [w * 0.25, h * 0.12], [w * 0.25, h * 0.17], [w * 0.75, h * 0.23], [w * 0.8, h * 0.27]], S.brass, { n: 8 }); turned(K, [[w * 0.45, h * 0.28], [w * 0.62, h * 0.66]], S.sand, { n: 6 }); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; rod(K, [sin(a) * w * 0.68, h * 0.26, cos(a) * w * 0.68], [sin(a) * w * 0.8, h * 0.7, cos(a) * w * 0.8], 0.02 * h, S.bronze, 5); } turned(K, [[w, h * 0.69], [w * 0.98, h * 0.73], [w * 0.5, h * 0.84], [w * 0.2, h * 0.88], [w * 0.22, h * 0.92], [0, h]], S.brass, { n: 6 }); return K; });
};
// A weight that swings from a pin at x, y, z in the plane of its own face. lean: where it rests in the painting, amp: how far it goes, both in radians
export function swinging(c, kind, x, y, z, yaw, { amp = 0.2, lean = 1, k = 1, L = 10 } = {}) { const v = sqrt(9.81 / L) * 0.8; c.moving(kind, x, y, z, yaw, k, (m, t) => { m.rotation.z = -lean * amp * cos((t - 3) * v); }); }

/* ---------- the street ---------- */
const UP = 1.9, STEP = 10.4, LX = -12.6, RX = 12.9, PL = [15.8, 5.4, -5, -15.4], PR = [15.3, 4.9, -5.5, -15.9], FAR = [-41, -51.4, -61.8], UP2 = 2.5;
export function plan(o) {
  const court = o.poly('Clock Street', 0, 0, [[353, 8.1], [49, 11.3], [90, 9.1], [135, 8.75], [180, 6.7], [228, 8.9], [270, 9.2], [310.5, 10.1]], { enter: [1.6, 3.5] });
  const south = o.rect('The south street', 0, 29, 9, 14); o.path(court, south, 4.5);
  const second = o.poly('The second dial', 0, -30, [[0, 7.8], [62, 9.5], [90, 8.4], [150, 8.2], [180, 8], [221, 9.3], [270, 8.3], [312, 9]]); o.path(court, second, 4.5);
  const west = o.rect('Under the west clock', -15.2, 1.1, 6, 13, 0.9, { y: UP }); o.path(court, west, 3.6, { from: { x: 0, z: 0.2 }, to: { x: -15.2, z: 0.2 }, run: 3, lead: 0 });
  const east = o.rect('Under the east clock', 17.4, 0.6, 10, 13.2, 1.5, { y: UP }); o.path(court, east, 3.6, { from: { x: 0, z: 1 }, to: { x: 17, z: 1 }, run: 3.3, lead: 0 });
  const tower = o.rect('The west tower', -16.4, -31.5, 9.6, 13, 0, { y: UP2 }); o.path(second, tower, 2.9, { from: { x: 0, z: -29.3 }, to: { x: -16, z: -29.3 }, run: 3.3, lead: 0 });
  const tower2 = o.rect('The east tower', 16.6, -31.5, 9.6, 13, 0, { y: UP2 }); o.path(second, tower2, 2.9, { from: { x: 0, z: -29.6 }, to: { x: 16, z: -29.6 }, run: 3.3, lead: 0 });
  const gate = o.poly('Before the gate', 0, -70, [[0, 8], [58, 9.5], [90, 8.4], [122, 9.5], [180, 14.5], [238, 9.5], [270, 8.4], [302, 9.5]]); o.path(second, gate, 4.5);
  const beyond = o.round('Past the gate', 0, -106, 8, 9); o.path(gate, beyond, 3.4);
  const dome = o.rect('The domed gate', -44.7, -7.4, 8, 9.4, 1, { y: UP }); o.path(west, dome, 2.8, { from: { x: -15.2, z: 0.2 } });
  o.start = court;
  o.view = { room: court, rise: 0, radius: 24, pitch: 0.3, shot: { yh: 645, f: 1410, h: 7.5, at: [1290, 1011], yaw: -18.4 } };
}

const lines = (s, z0, z1, skip = () => false) => { for (const x of [-3.02, 3.02]) { s.c.fillStyle = '#74736a'; s.c.fillRect(x - 0.2, z0, 0.4, z1 - z0); for (const d of [-0.2, 0.2]) s.line([[x + d, z0], [x + d, z1]], 0.09); } };
const arrow = (s, a, l, w, tail = 0) => { const { c } = s; c.save(); c.rotate(a); for (const [d, col] of [[0.05, 'rgba(36,28,18,.7)'], [0, BRASS]]) { c.fillStyle = col; c.beginPath(); for (const [x, y] of [[w * 0.35, tail], [w * 0.5, 0], [w * 0.3, -l * 0.55], [w * 1.1, -l * 0.66], [w * 0.5, -l * 0.74], [w * 0.3, -l * 0.84], [0, -l], [-w * 0.3, -l * 0.84], [-w * 0.5, -l * 0.74], [-w * 1.1, -l * 0.66], [-w * 0.3, -l * 0.55], [-w * 0.5, 0], [-w * 0.35, tail]]) c.lineTo(x + d, y + d); c.fill(); } c.strokeStyle = GILT; c.lineWidth = 0.03; c.beginPath(); c.moveTo(0, tail * 0.8); c.lineTo(0, -l * 0.9); c.stroke(); c.restore(); };
const shift = (s, x, z, f) => { s.c.save(); s.c.translate(x, z); f(); s.c.restore(); };
const rings = (s, x, z, R) => { for (const [r, w] of R) s.ring(r, w, x, z); };
const bow = (s, x, z, r, a0, a1, w = 0.07) => s.line(times(15, (i) => { const [u, v] = polar(r, a0 + ((a1 - a0) * i) / 14); return [x + u, z + v]; }), w);
// drawn round (0, 4), 56 m from side to side
function street1(s) {
  s.flags([[-28, -28], [28, -28], [28, 28], [-28, 28]], { w: 1.25, long: 1.35, turn: H, broken: 0.4, joint: '#8a8172' }); s.dirt(220, 26, 0.2);
  shift(s, 0, -4, () => {
    lines(s, -26, 34);
    // the great dial
    s.c.fillStyle = '#6d6456'; s.c.beginPath(); s.c.arc(0, 0, 5.65, 0, TAU); s.c.fill(); s.band(4.95, 5.55, '#7a7a72'); s.stones(3.6, 4.92, 24, () => s.pale(1.04)); s.band(2.42, 3.55, '#737574'); s.stones(1.25, 2.38, 24, () => s.pale(0.72)); s.stones(0, 1.25, 12, () => s.pale(0.62)); for (const [r, w] of [[5.6, 0.17], [4.95, 0.12], [3.57, 0.14], [2.4, 0.13], [1.85, 0.06], [1.25, 0.08]]) s.ring(r, w); s.spokes(12, 2.45, 3.5, 0.09); s.spokes(24, 1.3, 2.35, 0.025); s.ticks(60, 5.0, 5.18, 0.03, 5);
    s.numerals(4.27, 0.98, { ink: '#37322c' }); for (let i = 0; i < 12; i++) { const [x, z] = polar(4.3, ((i + 0.5) / 12) * TAU); s.rose(x, z, 0.16, 4, 0.3); } arrow(s, -0.816, 4.6, 0.3, 3.4); arrow(s, 0.77, 4.4, 0.24, 1.2); s.medal(0, 0, 0.42, { hub: 0, marks: 0, face: BRASS });
    // the two before it
    shift(s, 0, 10.8, () => { s.ring(2.15, 0.07); s.band(1.0, 1.6, '#737574'); s.marble(times(24, (i) => polar(0.98, (i / 24) * TAU)), { cracks: 1 }); rings(s, 0, 0, [[1.66, 0.11], [1.0, 0.08], [0.45, 0.06]]); s.numerals(1.31, 0.44, { ink: '#cfc4a4' }); arrow(s, -0.8, 1.25, 0.12, 0.2); arrow(s, 2.36, 1.45, 0.12, 0.2); s.medal(0, 0, 0.2, { hub: 0, marks: 0, face: BRASS }); for (let i = 0; i < 4; i++) { const [x, z] = polar(2.15, (i / 4) * TAU + 0.02); s.rose(x, z, 0.42, 4, 0.34); } });
    shift(s, 0, 14.35, () => { s.ring(1.66, 0.13); s.ring(1.42, 0.06); s.ticks(48, 1.45, 1.6, 0.03, 4); s.gear(0, 0, 1.36, 34, { spokes: 5 }); s.gear(0, 0, 0.66, 18, { spokes: 6, fill: '#a79c86' }); for (const [a, r, q] of [[0.5, 0.98, 0.3], [1.5, 1.0, 0.24], [2.7, 0.98, 0.26], [4.1, 0.98, 0.3], [5.4, 1.0, 0.24]]) s.gear(...polar(r, a), q, 12, { spokes: 4 }); s.rose(0, 0, 0.34, 8); for (let i = 0; i < 4; i++) { const [x, z] = polar(1.78, (i / 4) * TAU + 0.2); s.rose(x, z, 0.26, 4, 0.4); } });
    // and the row of small ones beyond
    for (const [x, z, r] of [[-0.4, -10.2, 1.5], [-0.8, -13.2, 1.5], [-0.1, -17, 1.7]]) { s.c.save(); s.c.translate(x, z); s.band(r * 0.62, r * 0.84, '#8d8472'); s.c.restore(); rings(s, x, z, [[r, 0.07], [r * 0.85, 0.05], [r * 0.6, 0.07], [r * 0.3, 0.05]]); bow(s, x, z, r * 1.45, 0.9, 2.2); bow(s, x, z, r * 1.45, -2.2, -0.9); }
    // small rings in the corners of the court, tied to the dial by bows of brass
    for (const [x, z, r] of [[-6.9, -5.2, 0.95], [6.8, -4.6, 1.0], [6.9, 5.2, 1.0], [-7.2, 5.1, 1.05]]) { rings(s, x, z, [[r, 0.06], [r * 0.8, 0.09], [r * 0.45, 0.05]]); s.gear(x, z, r * 0.74, 16, { spokes: 6 }); const a = atan2(x, -z); bow(s, 0, 0, 5.95, a - 0.36, a + 0.36, 0.06); for (const q of [-1, 1]) s.line([polar(5.95, a + q * 0.36), [x + polar(r, a + q * 1.6)[0], z + polar(r, a + q * 1.6)[1]]], 0.05); }
    for (const x of [-1, 1]) for (const z of [-1, 1]) { s.c.fillStyle = '#5e5136'; s.trace([[x * 0.2, z * 6.9], [x * 1.4, z * 5.6], [x * 0.2, z * 5.75]]); s.c.fill(); bow(s, x * 3.0, z * 8.0, 2.9, z > 0 ? (x > 0 ? -1.4 : 0) : (x > 0 ? 3.2 : 1.75), z > 0 ? (x > 0 ? 0 : 1.4) : (x > 0 ? 4.5 : 3.1), 0.06); }
    // rings under the clocks
    for (const x of [-17, 17.2]) rings(s, x, 0.4, [[2.9, 0.09], [2.4, 0.06], [1.6, 0.08], [0.6, 0.06]]);
    s.faults(22, 24); s.chips(240, 24);
  });
}
// drawn round (0, -56), 66 m from side to side
function street2(s) {
  s.flags([[-33, -33], [33, -33], [33, 33], [-33, 33]], { w: 1.25, long: 1.35, turn: H, broken: 0.2, joint: '#8a8172' }); s.dirt(200, 30, 0.2);
  shift(s, 0, 56, () => {
    lines(s, -92, -20);
    shift(s, 0.2, -30.6, () => { s.stones(0, 5.1, 30, () => s.pale(0.96)); s.band(4.2, 4.9, '#6f6a5e'); s.band(2.2, 2.9, '#7b7567'); for (const [r, w] of [[5.1, 0.16], [4.15, 0.12], [3.2, 0.1], [2.95, 0.08], [2.15, 0.1], [1.1, 0.1]]) s.ring(r, w); s.ticks(48, 4.3, 4.8, 0.05, 4); s.rose(0, 0, 1, 8); });
    for (const [x, z, r] of [[0, -42, 1.6], [0, -47, 1.9], [0, -53, 1.6]]) rings(s, x, z, [[r, 0.09], [r * 0.7, 0.07], [r * 0.4, 0.06]]);
    shift(s, 0, -69, () => { s.band(4, 4.7, '#6f6a5e'); for (const r of [4.8, 3.9, 2.5, 1.2]) s.ring(r, 0.13); s.rose(0, 0, 1, 8); }); s.faults(14, 28); s.chips(120, 28);
  });
}

// One pier of the galleries, its face to the street at z = 0 and its middle at x = 0: two columns on either side, a niche for whoever strikes the hours, and somebody of stone above
function pier(plain = 0) {
  const K = new Kit(), W = 1.7, D = 3.4, y1 = 7.9, y2 = 9.5, m = -D / 2;
  slab(K, 0, 0, m, W, y1, D, S.stone, { b: 0.04 }); collar(K, 0, 0, m, W, D, foot(1.3, 0.2), S.pale);
  for (const s of SIDES) for (const z of [-0.62, -D + 0.62]) { if (plain && z < -1) continue; slab(K, s * 1.16, 0, z, 0.84, 1.45, 0.84, S.stone, { b: 0.03 }); collar(K, s * 1.16, 0, z, 0.84, 0.84, foot(0.3, 0.08), S.pale); collar(K, s * 1.16, 1.27, z, 0.84, 0.84, cap(0.18, 0.09), S.pale); for (const a of s > 0 ? [0, H] : [0, -H]) { const P = new Kit(); panel(P, 0, 0.38, 0.42, 0.56, 0.78, { m: S.pale, ground: S.stone, t: 0.06, out: 0.03 }); K.put(P, place(s * 1.16, 0, z, a)); } if (z > -1 && !plain) column(K, s * 1.16, 1.45, z, y1 - 1.45, 0.3, { m: S.pale, g: S.brass, leaf: S.gilt }); else turned(K, [[0.43, 0], [0.43, 0.14], [0.35, 0.2, S.brass], [0.37, 0.34, S.brass], [0.3, 0.42], [0.31, 2.4], [0.26, y1 - 2.25], [0.31, y1 - 2.2, S.brass], [0.29, y1 - 1.95, S.brass], [0.47, y1 - 1.55, S.gilt], [0.47, y1 - 1.45]], S.pale, { n: 12, p: [s * 1.16, 1.45, z] }); }
  // the niche, with wheels in its head
  panel(K, 0, 1.5, 0, 1.24, 4.7, { m: S.pale, ground: S.shade, t: 0.13, head: true, out: 0.12 }); if (!plain) { cog(K, 0.38, 14, 0.05, S.brass, { p: [0, 5.5, 0.05], spokes: 6, trim: S.gilt }); cog(K, 0.2, 9, 0.05, S.bronze, { p: [-0.14, 4.98, 0.05], spokes: 4, trim: S.gilt }); cog(K, 0.17, 9, 0.05, S.bronze, { p: [0.18, 4.7, 0.05], spokes: 4, trim: S.gilt }); } for (const s of SIDES) { slab(K, s * 0.74, 4.95, 0.02, 0.3, 0.2, 0.3, S.pale, { b: 0.04 }); slab(K, s * 0.72, 0.8, 0.02, 0.24, 4.2, 0.14, S.stone, { b: 0.03 }); } block(K, [0, 6.3, 0.08], [0.26, 0.5, 0.2], S.pale, { b: 0.05 });
  // the band: a moulding, a frieze of bronze, a cornice
  const w = 3.0, d = D + 0.1; slab(K, 0, y1, m, w, y2 - y1, d, S.stone, { b: 0.02 }); collar(K, 0, y1, m, w, d, cap(0.36, 0.14), S.pale); collar(K, 0, y1 + 0.42, m, w, d, [[0, 0], [0.06, 0], [0.06, 0.56], [0, 0.56]], S.bronze); collar(K, 0, y2 - 0.5, m, w, d, crown(0.5, 0.32), S.pale); for (const [a, q, l] of [[0, 0.06, w], [H, w / 2 - D / 2, D], [-H, w / 2 - D / 2, D]]) { const P = new Kit(); vine(P, -l / 2 + 0.1, l / 2 - 0.1, 0, 0, 0.44, S.gilt, 4); const r = a ? w / 2 + 0.07 : 0.12; K.put(P, place(a ? Math.sign(a) * r : 0, y1 + 0.7, a ? m : r, a)); }
  // above it: a pilaster with a niche, and the head that breaks the cornice
  const h = 5.4; plate(K, [[-0.98, y2], [0.98, y2], [0.98, y2 + h], [-0.98, y2 + h]], -0.62, 0.02, S.stone, { holes: [moved(arched(0.86, 2.7, 8), 0, y2 + 0.75)], b: 0.02 }); slab(K, 0, y2, -0.9, 1.9, h, 0.5, S.shade, { b: 0 }); for (const s of SIDES) { slab(K, s * 0.6, y2 + 0.72, 0.06, 0.2, 1.9, 0.18, S.pale, { b: 0.03 }); slab(K, s * 0.6, y2 + 2.6, 0.06, 0.3, 0.14, 0.26, S.pale, { b: 0.03 }); } sweep(K, arc(0.58, 0, PI, 10, [0, y2 + 2.84, 0.02]), [[-0.1, 0], [0.1, 0], [0.1, 0.14], [-0.1, 0.14]], S.pale); slab(K, 0, y2 + 0.4, 0.04, 1.5, 0.35, 0.3, S.pale, { b: 0.05 }); { const F = new Kit(); figure(F, 2.3, S.pale, 0); K.put(F, place(0, y2 + 0.76, -0.12, 0, [1.05, 1, 0.8])); }
  collar(K, 0, y2, m, 1.96, D, foot(0.5, 0.12), S.pale); return K;
}
// the wall over one arch: r of the opening, the piers' middles STEP apart. rest: a clock hangs in it
function vault(r = 3.7, step = STEP, far = 0) {
  const K = new Kit(), y = 9.5, top = 14.9, X = step / 2, n = sides(26, 14), A = times(n + 1, (i) => { const a = (PI * i) / n; return [cos(a) * (r + 0.02), y + sin(a) * (r + 0.02)]; });
  plate(K, [[-X, top], [-X, y], ...[...A].reverse(), [X, y], [X, top]], -3.2, -0.16, S.stone, { b: 0.02 });
  const v = far ? 11 : 17; for (let i = 0; i < v; i++) { const g = 0.003, a0 = (PI * i) / v + g, a1 = (PI * (i + 1)) / v - g; for (const z of far ? [-0.16] : [-0.16, -3.2]) { const s = z > -1 ? 1 : -1; sweep(K, arc(r + 0.37, a0, a1, 2, [0, y, z]), [[-0.37, -0.1 * s], [0.4, -0.1 * s], [0.4, 0.16 * s], [0.3, 0.2 * s], [-0.3, 0.2 * s], [-0.37, 0.15 * s]], tint(S.stone, 0.95 + 0.1 * (((i * 7) % 5) / 4))); } }
  sweep(K, arc(r + 0.86, 0.05, PI - 0.05, n, [0, y, -0.14]), [[-0.08, 0], [0.1, 0], [0.1, 0.14], [0.02, 0.24], [-0.08, 0.26]], S.pale); plate(K, [[-0.34, y + r - 0.14], [0.34, y + r - 0.14], [0.52, top - 0.05], [-0.52, top - 0.05]], -0.5, 0.42, S.pale, { b: 0.05 }); panel(K, 0, y + r + 0.12, 0.42, 0.5, 1.2, { m: S.pale, ground: S.stone, t: 0.08, out: 0.04 });
  // the corners over the arch: slate in a brass frame, and wheels at work in front of it
  for (const s of SIDES) { const X1 = X - 1.12, Y1 = top - 0.3, field = (g) => { const o = r + 1.12 + g, x1 = X1 - g, y1 = Y1 - g, x0 = 1.55 + 2 * g, a0 = Math.acos(min(1, x1 / o)), a1 = Math.acos(x0 / o); return [[s * x1, y1], [s * x0, y1], ...times(9, (i) => { const a = a1 + ((a0 - a1) * i) / 8; return [s * cos(a) * o, y + sin(a) * o]; })]; }, q = [s * (X1 - 0.72), Y1 - 0.72];
    plate(K, field(0), -0.2, -0.04, S.brass, { holes: [field(0.13)], back: false, b: 0.015 }); plate(K, field(0.1), -0.3, -0.12, S.slate, { back: false, b: 0 }); cog(K, 0.5, far ? 10 : 16, 0.07, S.brass, { p: [...q, -0.06], spokes: 6, trim: S.gilt }); if (!far) { cog(K, 0.24, 10, 0.06, S.bronze, { p: [q[0] - s * 0.72, q[1] + 0.32, -0.07], spokes: 4, trim: S.gilt }); cog(K, 0.22, 10, 0.06, S.bronze, { p: [q[0] + s * 0.36, q[1] - 0.72, -0.07], spokes: 4, trim: S.gilt }); } }
  // the cornice on its teeth, and the walk that lies on it
  slab(K, 0, top, -1.7, step, 0.42, 3.6, S.pale, { b: 0.02 }); slab(K, 0, top + 0.42, -1.7, step, 0.62, 3.5, S.stone, { b: 0.01 }); for (let i = 0; i < 18; i++) block(K, [-X + ((i + 0.5) * step) / 18, top + 0.8, 0.2], [0.32, 0.4, 0.42], S.pale, { b: far ? 0 : 0.03 }); const run = [[-X, 0.05], [X, 0.05]]; for (const s of [1, -1]) sweep(K, run.map(([x, z]) => ({ o: [s * x, top + 1.02, s > 0 ? z : -3.45], x: [0, 0, s], y: [0, 1, 0] })), [[-0.3, 0], [0.42, 0], [0.44, 0.2], [0.6, 0.34], [0.66, 0.6], [0.82, 0.72], [0.82, 0.92], [-0.3, 0.92]], S.pale); slab(K, 0, top + 1.02, -1.7, step, 0.94, 3.4, S.stone, { b: 0 }); return K;
}
// what breaks forward over a pier, up to the top of its post
function head() { const K = new Kit(), top = 14.9; slab(K, 0, top, 0.02, 2.0, 0.42, 0.4, S.pale, { b: 0.03 }); slab(K, 0, top + 0.42, 0.04, 1.9, 0.62, 0.42, S.stone, { b: 0.03 }); sweep(K, [[-1.0, -0.4], [-1.0, 0.32], [1.0, 0.32], [1.0, -0.4]].map(([x, z], i, P) => ({ o: [x, top + 1.02, z], x: [[-1, 0, 0], [-1, 0, 1], [1, 0, 1], [1, 0, 0]][i], y: [0, 1, 0] })), [[-0.3, 0], [0.1, 0], [0.14, 0.2], [0.36, 0.34], [0.4, 0.6], [0.56, 0.72], [0.56, 0.94], [-0.3, 0.94]], S.pale, { hard: true }); slab(K, 0, top + 1.0, 0.1, 1.9, 0.94, 0.6, S.pale, { b: 0 }); slab(K, 0, top + 1.96, 0.15, 1.15, 1.5, 0.9, S.stone, { b: 0.04 }); collar(K, 0, top + 3.2, 0.15, 1.15, 0.9, cap(0.26, 0.16), S.pale); collar(K, 0, top + 1.96, 0.15, 1.15, 0.9, foot(0.3, 0.08), S.pale); return K; }
// what a pier stands on: a slab, a frieze, and a wall that goes down into the cloud
function stock(w = 4.4, d = 5.6, deep = 24) { const K = new Kit(); slab(K, 0, -0.45, 0, w, 0.45, d, S.pale, { b: 0.06 }); slab(K, 0, -1.3, 0, w - 0.4, 0.9, d - 0.4, S.stone, { b: 0.02 }); for (const [a, q, l] of [[0, d / 2, w], [H, w / 2, d], [-H, w / 2, d], [PI, d / 2, w]].slice(0, deep > 5 ? 1 : 3)) { const P = new Kit(); slab(P, 0, -1.12, 0, l - 0.7, 0.56, 0.08, S.bronze, { b: 0.01 }); vine(P, -l / 2 + 0.45, l / 2 - 0.45, -0.84, 0.05, 0.46, S.gilt); K.put(P, place(sin(a) * (q - 0.19), 0, cos(a) * (q - 0.19), a)); } collar(K, 0, -1.6, 0, w - 0.4, d - 0.4, cap(0.34, 0.2), S.pale); slab(K, 0, -deep, 0, w - 0.3, deep - 1.55, d - 0.3, S.wall, { b: 0.03 }); return K; }

// A clock tower. Its face to the street is +z, its front with the great clock is `s` * x. All heights from its foot
function clockTower(h = 27.6, w = 5.9, far = 0) {
  const K = new Kit(), y1 = h * 0.295, y2 = h * 0.575, y3 = h * 0.8, d = w * 0.94, W = w * 0.98, four = (f) => { for (const a of [0, H, PI, -H]) { const P = new Kit(); f(P, a, a % PI ? w : d, a % PI ? d : w); K.put(P, place(0, 0, 0, a)); } };
  slab(K, 0, -0.6, 0, w + 0.9, 1.2, d + 0.9, S.stone, { b: 0.06 }); slab(K, 0, -22, 0, w + 0.5, 21.6, d + 0.5, S.wall, { b: 0.03 }); slab(K, 0, 0.6, 0, w, y2, d, S.stone, { b: 0.03 }); for (const x of SIDES) for (const z of SIDES) { slab(K, x * w * 0.46, 0.5, z * d * 0.46, w * 0.2, y1 - 0.5, w * 0.2, S.stone, { b: 0.05 }); collar(K, x * w * 0.46, 0.6, z * d * 0.46, w * 0.2, w * 0.2, foot(0.7, 0.14), S.pale); slab(K, x * w * 0.45, y1, z * d * 0.45, w * 0.17, y2 - y1, w * 0.17, S.stone, { b: 0.05 }); collar(K, x * w * 0.45, y2 - 1.5, z * d * 0.45, w * 0.17, w * 0.17, [[0, 0], [0.1, 0], [0.18, 0.6], [0, 0.6]], S.gilt); }
  const belt = (y, ww, dd) => { collar(K, 0, y, 0, ww, dd, cap(0.4, 0.24), S.pale); collar(K, 0, y + 0.4, 0, ww + 0.1, dd + 0.1, [[0, 0], [0.12, 0], [0.12, 0.6], [0, 0.6]], S.bronze); collar(K, 0, y + 1.0, 0, ww, dd, crown(0.5, 0.36), S.pale); slab(K, 0, y, 0, ww, 1.48, dd, S.stone, { b: 0 }); if (!far) four((P, a, q, l) => { if (a !== PI) vine(P, -l * 0.52, l * 0.52, y + 0.7, q / 2 + 0.24 + (ww - w) / 2, 0.46, S.gilt, 7); }); };
  belt(y1, w * 1.1, d * 1.1); belt(y1 + (y2 - y1) * 0.42, w * 1.0, d * 1.0); belt(y2 - 0.2, w * 1.06, d * 1.06);
  four((P, a, q, l) => { const Z = q / 2; if (a === 0 || a === PI) return; // a wheel at its foot, a window in the middle
    panel(P, 0, 1.4, Z, l * 0.56, y1 - 2.0, { m: S.stone, ground: S.shade, t: 0.16, out: 0.12 }); cog(P, 1.12, 20, 0.2, S.bronze, { p: [0, 4.4, Z + 0.12], spokes: 6, trim: S.brass }); cog(P, 0.52, 12, 0.16, S.brass, { p: [0.3, 2.3, Z + 0.1], spokes: 5, trim: S.gilt }); cog(P, 0.6, 12, 0.16, S.dark, { p: [0.62, 5.75, Z + 0.08], spokes: 5, trim: S.brass });
    const b = y1 + (y2 - y1) * 0.42 + 1.6; plate(P, moved([[-0.85, 0], [0.85, 0], [0.85, 2.3], [0.5, 3.1], [0, 3.6], [-0.5, 3.1], [-0.85, 2.3]], 0, b), Z, Z + 0.2, S.pale, { holes: [moved([[-0.58, 0.2], [0.58, 0.2], [0.58, 2.2], [0.34, 2.8], [0, 3.2], [-0.34, 2.8], [-0.58, 2.2]], 0, b)], back: false }); slab(P, 0, b + 0.15, Z - 0.05, 1.2, 3.1, 0.1, S.ink, { b: 0 }); slab(P, 0, b + 0.2, Z + 0.06, 0.1, 2.9, 0.1, S.stone, { b: 0 }); hoop(P, 0.2, 0.28, 0.05, S.stone, { p: [0, b + 2.45, Z + 0.08], n: 12 }); });
  { const P = new Kit(), Z = d / 2; // the door to the street, its gable, and the tall case of a clock above it
    for (const x of SIDES) column(P, x * 1.05, 0.5, Z + 0.35, 3.7, 0.2, { m: S.pale, g: S.brass, leaf: S.gilt }); plate(P, [[-1.35, 0.4], [1.35, 0.4], [1.35, 4.3], [0, 6.5], [-1.35, 4.3]], Z, Z + 0.4, S.stone, { holes: [[[-0.72, 0.5], [0.72, 0.5], [0.72, 2.9], [0.45, 3.7], [0, 4.2], [-0.45, 3.7], [-0.72, 2.9]]], back: false, b: 0.04 }); slab(P, 0, 0.4, Z - 0.04, 1.6, 3.9, 0.1, S.ink, { b: 0 }); for (const x of SIDES) rod(P, [x * 1.6, 4.2, Z + 0.4], [0, 6.75, Z + 0.4], bar(0.3, 0.6), S.pale, 4, [0, 0, 1]); hoop(P, 0.2, 0.34, 0.06, S.gilt, { p: [0, 4.95, Z + 0.42], n: 14 }); finial(P, 0, 6.8, Z + 0.4, 1, S.gilt);
    slab(P, 0, y1 + 1.6, Z, 1.3, 7, 0.5, S.dark, { b: 0.06 }); panel(P, 0, y1 + 1.9, Z + 0.25, 1.1, 5, { m: S.bronze, ground: S.ink, t: 0.12, head: true }); for (const x of [-0.24, 0, 0.24]) rod(P, [x, y1 + 2.2, Z + 0.34], [x, y1 + 5.4, Z + 0.34], 0.03, S.gilt, 5); turned(P, [[0.28, -0.05], [0.28, 0.05]], S.gilt, { axis: 'z', n: 14, p: [0, y1 + 3.2, Z + 0.4] }); K.put(P, place(0, 0, 0)); }
  // the bell stage: posts with gilt heads round the clock, a pediment on each side, and a dome behind four spikes
  slab(K, 0, y2 + 1.2, 0, W, y3 - y2 - 1.2, d, S.pale, { b: 0.05 }); for (const x of SIDES) for (const z of SIDES) { slab(K, x * W * 0.47, y2 + 1.2, z * d * 0.47, w * 0.17, y3 - y2 - 1.2, w * 0.17, S.stone, { b: 0.05 }); collar(K, x * W * 0.47, y3 - 1.1, z * d * 0.47, w * 0.17, w * 0.17, [[0, 0], [0.08, 0], [0.2, 0.7], [0, 0.7]], S.gilt); slab(K, x * w * 0.5, y3 + 0.7, z * d * 0.5, w * 0.17, 0.9, w * 0.17, S.stone, { b: 0.04 }); turned(K, [[w * 0.11, 0], [w * 0.1, 0.12], [0.06, h * 0.085], [0, h * 0.1]], S.brass, { n: 4, from: PI / 4, p: [x * w * 0.5, y3 + 1.6, z * d * 0.5] }); }
  collar(K, 0, y3 - 0.1, 0, W + 0.3, d + 0.3, crown(0.8, 0.5), S.pale); slab(K, 0, y3 - 0.1, 0, W + 0.4, 0.8, d + 0.4, S.stone, { b: 0 }); four((P, a, q, l) => { plate(P, [[-l * 0.42, y3 + 0.7], [l * 0.42, y3 + 0.7], [0, y3 + 0.7 + l * 0.3]], q / 2 - 0.3, q / 2 + 0.12, S.stone, { b: 0.03 }); for (const x of SIDES) rod(P, [x * l * 0.46, y3 + 0.74, q / 2 + 0.05], [0, y3 + 0.84 + l * 0.32, q / 2 + 0.05], bar(0.24, 0.6), S.pale, 4, [0, 0, 1]); turned(P, [[0.42, 0], [0.42, 0.1], [0.3, 0.16], [0, 0.16]], S.face, { axis: 'z', n: 16, p: [0, y3 + 0.7 + l * 0.11, q / 2 + 0.1] }); });
  const r = w * 0.46, Y = y3 + 1.2; turned(K, [[r * 1.08, 0], [r * 1.08, 0.5], [r, 0.6], [r * 0.97, h * 0.055], [r * 0.84, h * 0.1], [r * 0.6, h * 0.135], [r * 0.3, h * 0.155], [r * 0.2, h * 0.158]], S.dome, { n: 24, p: [0, Y, 0] }); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.39; tube(K, [[1, 0.6], [0.98, h * 0.055], [0.86, h * 0.1], [0.62, h * 0.136], [0.28, h * 0.158]].map(([q, y]) => [sin(a) * r * q, Y + y + 0.02, cos(a) * r * q]), bar(0.14, 0.12), S.brass, { up: [sin(a), 0, cos(a)] }); } turned(K, [[r * 0.3, 0], [r * 0.32, 0.2], [r * 0.16, 0.4], [r * 0.14, 0.8], [r * 0.3, 1.0], [r * 0.24, 1.3], [r * 0.08, 1.6], [0.05, 2.4], [0, 3.4]], S.gilt, { n: 12, p: [0, Y + h * 0.15, 0] });
  return K;
}
// where its clocks hang: out from its middle and up, r
const TOWER = { front: [5.9 * 0.49 + 0.09, 27.6 * 0.692, 1.95], street: [2.77 + 0.34, 27.6 * 0.42, 1.15] };

// The great armillary: rings of the hours round a gilt globe, R in radius
function orrery(R = 16) {
  const K = new Kit(), tilted = (r0, r1, d, m, ry, rx, marks) => { const P = new Kit(); hoop(P, r0, r1, d, m, { n: 72, b: 0.08 }); for (const z of [1, -1]) for (const r of [r0 + 0.12, r1 - 0.12]) torus(P, r, 0.1, S.gilt, { p: [0, 0, z * d], n: 52, k: 3 }); for (let i = 0; i < marks; i++) { const a = (i / marks) * TAU, L = new Kit(); block(L, [0, 0, d], [i % 5 ? 0.1 : 0.28, (r1 - r0) * (i % 5 ? 0.35 : 0.55), 0.12], S.dark, { b: 0 }); P.put(L, place(cos(a) * ((r0 + r1) / 2), sin(a) * ((r0 + r1) / 2), 0, 0, 1, 0, a - H)); } K.put(P, place(0, 0, 0, ry, 1, rx)); };
  tilted(R * 0.865, R, 0.7, S.brass, 0, 0, 60); tilted(R * 0.76, R * 0.82, 0.5, S.bronze, 0, 0, 0); tilted(R * 0.6, R * 0.66, 0.6, S.brass, 0.62, 0.25, 36); tilted(R * 0.62, R * 0.7, 0.35, S.gilt, -0.55, 1.18, 48); tilted(R * 0.52, R * 0.57, 0.4, S.bronze, -0.9, 0.3, 0);
  ball(K, [0, 0, 0], R * 0.25, S.gilt, 20); for (let i = 0; i < 6; i++) { const P = new Kit(); torus(P, R * 0.252, 0.06, S.bronze, { n: 28, k: 3 }); K.put(P, place(0, 0, 0, i < 4 ? (i / 4) * PI : 0, 1, i < 4 ? 0 : H)); }
  for (const a of [0.1, 0.72, 1.35, 2.2, PI, 4.0, 4.7, 5.5]) rod(K, [cos(a) * R * 0.25, sin(a) * R * 0.25, 0], [cos(a) * R * 0.88, sin(a) * R * 0.88, 0], R * 0.011, S.brass, 6);
  const dart = (a, r0, k, bead) => { const P = new Kit(); rod(P, [0, 0, 0], [0, 0.16 * R, 0], R * 0.012, S.brass, 6); turned(P, [[0, 0], [R * 0.05, 0.01], [R * 0.045, R * 0.02], [R * 0.012, R * 0.2], [0, R * 0.21]], S.gilt, { n: 8, p: [0, R * 0.06, 0] }); if (bead) ball(P, [0, 0, 0], R * 0.085, S.gilt, 18); K.put(P, place(cos(a) * r0, sin(a) * r0, 0, 0, k, 0, a - H)); }; dart(PI, R * 1.0, 1.1); dart(PI * 1.29, R * 1.08, 1, true); return K;
}
// a pylon of the far gate: a pier with a lantern on it, and what is left of the arch that joined the two
function pylon(s = 1) { const K = new Kit(); slab(K, 0, 0, 0, 2.6, 1.6, 2.6, S.stone, { b: 0.06 }); slab(K, 0, 1.6, 0, 1.9, 8.6, 1.9, S.stone, { b: 0.04 }); for (const a of [0, H, -H]) { const P = new Kit(); panel(P, 0, 2.2, 0.95, 1.2, 7, { m: S.pale, ground: S.bronze, head: true, t: 0.12 }); vine(P, -3, 3, 0, 0, 0.7, S.gilt, 5); K.put(P, place(0, 0, 0, a)); } collar(K, 0, 10, 0, 1.9, 1.9, crown(0.7, 0.45), S.pale); slab(K, 0, 10.7, 0, 1.6, 1.9, 1.6, S.stone, { b: 0.05 }); collar(K, 0, 12.3, 0, 1.6, 1.6, crown(0.4, 0.25), S.pale); turned(K, [[0.62, 12.7], [0.62, 14.2], [0.82, 14.3], [0.82, 14.5]], S.shade, { n: 10 }); turned(K, [[0.8, 14.5], [0.74, 14.9], [0.4, 15.4], [0.1, 15.6]], S.dome, { n: 14 }); finial(K, 0, 15.5, 0, 1.2, S.gilt);
  sweep(K, arc(3.4, PI, PI * 0.58, 8, [s * 0 + 3.4 + 0.9, 9.8, 0]).map((f) => ({ ...f, o: [f.o[0] * s, f.o[1], f.o[2]], x: [f.x[0] * s, f.x[1], 0] })), [[-0.3, -0.5], [0.3, -0.5], [0.3, 0.5], [-0.3, 0.5]], S.bronze); for (const [x, y, r] of [[1.7, 13.2, 0.55], [2.7, 13.7, 0.42], [3.5, 13.9, 0.3]]) cog(K, r, 10, 0.4, S.brass, { p: [s * x, y, 0], spokes: 4, trim: S.gilt, back: true }); return K; }
// The domed gate in the west: an arch one walks through along z, two spikes, a clock in a scrolled gable and a wheel behind the dome
function domed() {
  const K = new Kit(), y = 8.2; for (const s of SIDES) { slab(K, s * 3.5, 0, 0, 2.3, y, 5, S.stone, { b: 0.05 }); for (const z of [1, -1]) { const P = new Kit(); panel(P, s * z * 3.5, 0.9, 2.5, 1.3, 5.4, { m: S.pale, ground: S.stone, t: 0.14 }); K.put(P, place(0, 0, 0, z > 0 ? 0 : PI)); } collar(K, s * 3.5, 0, 0, 2.3, 5, foot(0.9, 0.2), S.pale); }
  plate(K, [[-4.6, 5], ...times(17, (i) => { const a = PI - (PI * i) / 16; return [cos(a) * 2.35, 5.2 + sin(a) * 2.35]; }), [4.6, 5], [4.6, y + 1], [-4.6, y + 1]], -2.4, 2.4, S.stone, { b: 0.03, edge: S.wall }); for (const z of [1, -1]) sweep(K, arc(2.6, 0, PI, 18, [0, 5.2, z * 2.4]), [[-0.25, -0.05 * z], [0.3, -0.05 * z], [0.3, 0.16 * z], [-0.25, 0.2 * z]], S.pale); collar(K, 0, 5, 0, 9.4, 5.1, [[0, 0], [0.12, 0], [0.12, 0.2], [0, 0.2]], S.pale); collar(K, 0, y + 0.6, 0, 9.3, 5, crown(0.8, 0.5), S.pale); slab(K, 0, y + 1.38, 0, 9.4, 0.3, 5.1, S.stone, { b: 0.02 });
  for (const s of SIDES) for (const z of SIDES) { slab(K, s * 3.7, y + 1.6, z * 1.7, 1.7, 1.7, 1.5, S.stone, { b: 0.05 }); collar(K, s * 3.7, y + 3.0, z * 1.7, 1.7, 1.5, cap(0.3, 0.2), S.pale); turned(K, [[1.05, 0], [0.98, 0.2], [0.1, 3.5], [0, 3.9]], S.brass, { n: 4, from: PI / 4, p: [s * 3.7, y + 3.3, z * 1.7] }); }
  plate(K, [[-2.2, y + 1.6], [2.2, y + 1.6], [2.0, y + 2.4], [1.3, y + 2.9], [1.0, y + 3.6], [0, y + 4], [-1.0, y + 3.6], [-1.3, y + 2.9], [-2.0, y + 2.4]], 1.9, 2.4, S.pale, { b: 0.05 }); for (const s of SIDES) scroll(K, [s * 1.7, y + 2.1, 2.44], 0.4, 1.4, 0, S.gilt, { w: 0.12, s }); finial(K, 0, y + 4, 2.1, 1.3, S.gilt);
  turned(K, [[3.1, 0], [3.1, 0.9], [3.3, 1.0], [3.3, 1.25], [3.05, 1.4], [3.0, 2.4], [2.5, 3.7], [1.6, 4.6], [0.6, 5.0], [0.4, 5.05]], S.dome, { n: 26, p: [0, y + 1.7, 0] }); turned(K, [[0.5, 0], [0.55, 0.3], [0.25, 0.5], [0.25, 1], [0.45, 1.2], [0.1, 1.8], [0, 3.2]], S.gilt, { n: 10, p: [0, y + 6.7, 0] }); cog(K, 5.0, 34, 0.35, S.brass, { p: [0, y + 2.4, -0.8], spokes: 0, rim: 0.12, trim: S.gilt, back: true, hub: 0.05 }); return K;
}

export function build(c) {
  const { put, stand, afar, at, K } = c, one = c.painted(56, street1, { px: c.w.rich ? 3072 : 1400, at: [0, 4] }), two = c.painted(66, street2, { px: c.w.rich ? 2048 : 1024, at: [0, -56], seed: 8 }), white = facePaint(c), dark = facePaint(c, 1);
  street(c); for (const [k, f] of Object.entries({ pier, vault, head, stock, clockTower, orrery, pylon, domed })) c.def(k, f);
  sky(c); for (const b of c.B) b.paper = b.a === 0 && b.b !== 2 ? one : b.a === 0 ? one : b.a > 7 ? undefined : two;
  c.floor([[-4.5, 6.9], [4.5, 6.9], [4.5, 8.8], [-4.5, 8.8]], -0.004, one);
  const low = (e) => { const n = max(1, round(e.L / 4)); for (let i = 0; i < n; i++) { const [x, z] = e.at(((i + 0.5) / n - 0.5) * e.L, -0.32), [u, v] = e.at((i / n - 0.5) * e.L, -0.32), l = e.L / n / 2; for (const q of SIDES) { const [a, b] = e.at(((i + 0.5) / n - 0.5) * e.L + (q * l) / 2, -0.32); put('farRail', a, e.y, b, e.yaw, [l / 2, 1, 1]); } put('farPost', u, e.y, v, e.yaw); void x, z; } };
  c.ground({
    paper: (i) => (i === 0 || i === 1 || i === 3 || i === 4 ? one : i === 8 || i === 9 ? undefined : two),
    rock: (i) => (i === 1 ? 0 : { deep: i < 5 ? 18 : 15, skirt: i ? 2 : 1.3, big: i > 4 ? 4.2 : 3.4 }),
    under: (i) => ({ deep: i < 2 ? 1.4 : 2.2 }),
    bridge: (b) => ([3, 4, 5, 6].includes(b.b) ? false : { span: b.b === 1 ? 9 : 10.5, deep: 30, crown: 1.7 }),
    edge(e, i, b) { if ((i === 3 || i === 5) && e.n[0] > 0.5) return; if ((i === 4 || i === 6) && e.n[0] < -0.5) return; const far = e.z < -37 || e.x < -19; if (far) return low(e); c.rail(e, { every: b || i === 1 ? 3.2 : 3, torn: 0.015 }); },
    steps: { deep: 2.6 },
  });
  c.viaduct([0, 22], [0, 36], 4.5, 0, { span: 9, deep: 30 });

  // the galleries. s: -1 the west side, 1 the east
  for (const s of SIDES) {
    const X = s < 0 ? LX : RX, yaw = -s * H, near = s < 0 ? PL : PR;
    const row = (Z, y, far) => Z.forEach((z) => { const x = X, rock = z > -6; put(far ? 'pier:1' : 'pier', x, y, z, yaw); put('head', x, y, z, yaw); put(`stock:4.4:5.6:${rock ? 2.3 : 24}`, x + s * 1.6, y, z, yaw); if (rock) c.cliff(c.boxOf(x + s * 1.6, z, 5.8, 4.8), y - 2, 15, { big: 3, point: 0.75, out: 0.6 }); c.solid(x + s * 1.0, z, 1.75, 16); c.solid(x + s * 2.6, z, 1.75, 16); c.shadeAt(x + s * 1.6, y, z, 3.4, 0.6); });
    // the sun comes over the west side and through it: what lies over its arches throws no shadow, or the street would lie in the dark
    const walk = (Z, y, far) => Z.slice(1).forEach((z, i) => { const m = (z + Z[i]) / 2, l = Z[i] - z, k = far ? 'vault:3.7:10.4:1' : l > 11 ? 'vault:4.35:12' : 'vault'; if (s < 0 && !far) c.moving(k, X, y, m, yaw, 1, () => {}).children[0].castShadow = false; else put(k, X, y, m, yaw); const n = round((l - 1.3) / 2.28), w = (l - 1.25) / n; for (let j = 0; j < n; j++) put('farRail', X - s * 0.2, y + 16.86, m + (j + 0.5 - n / 2) * w, yaw, [w / 2, 1.12, 1.12]); });
    row(s < 0 ? near : near.slice(1), UP); walk(s < 0 ? [near[0] + STEP, ...near] : [16.9, ...near.slice(1)], UP); row(FAR, UP2, 1); walk([FAR[0] + STEP, ...FAR, FAR[2] - STEP], UP2, 1);
    if (s > 0) { put('pier', 16.3, UP - 0.25, 15.6); put('stock:5:5.6:24', 16.3, UP - 0.25, 13.9); } // the nearest one on the right is seen from its other side
    // the towers, and their four clocks
    for (const [z, y, k] of [[-26.25, UP2, 1], [-75.4, UP2, 0.98]]) { const x = s * 15.1; put(`clockTower:27.6:5.9:${z < -50 ? 1 : 0}`, x, y, z, yaw, k); for (const a of [0, PI]) clock(c, white, x, y + TOWER.front[1] * k, z + (a ? -1 : 1) * TOWER.front[0] * k, a, TOWER.front[2] * k); clock(c, white, x - s * TOWER.street[0] * k, y + TOWER.street[1] * k, z, yaw, TOWER.street[2] * k); c.solid(x, z, 3.6, 24); }
    // the clock that hangs in the second arch, and its train
    { const z = (near[1] + near[2]) / 2, x = X + s * 0.9, y = UP + 9.8; clock(c, dark, x, y, z, yaw + (s < 0 ? -0.24 : 0.05), 2.0, { teeth: 16 }); for (const [u, v, r, n, d, w] of [[-2.7, 0.9, 0.9, 18, 1.1, 1], [2.6, 1.0, 1.15, 22, 1.2, -1], [1.7, 2.3, 0.8, 16, 1.5, 1], [-1.6, 2.35, 0.95, 18, 1.5, -1], [-2.5, -1.9, 1.2, 20, 0.9, -1], [1.9, -2.6, 0.95, 18, 0.9, 1], [2.9, -1.0, 0.6, 12, 1.0, -1]]) c.spin(`gear:${n}:${r}`, X + s * d * 1.4, y + v, z + s * u, yaw, 1, 0.1 * w); put('gear:30:2.9', X + s * 1.9, y + 0.3, z, yaw, 1); for (const q of SIDES) rod(K, [x + s * 0.8, y - 0.2, z + q * 3.9], [x + s * 0.8, y, z], bar(0.3, 0.3), S.dark); }
    // the wheels that climb the pier of the first arch
    const pz = near[1] + 1.55; for (const [y, r, n, w, d, q = 0] of s < 0 ? [[13.1, 1.5, 22, 1, 2.1], [10.1, 1.75, 26, -1, 1.7], [7.1, 1.42, 22, 1, 1.45], [5.0, 0.9, 16, -1, 1.2]] : [[12.4, 1.2, 20, 1, 1.75], [9.9, 1.68, 26, -1, 1.55], [6.9, 1.24, 20, 1, 1.45], [4.85, 0.92, 16, -1, 1.4]]) { c.spin(`gear:${n}:${r}:0.42`, X + s * d, y, pz + 0.55, H, 1, 0.12 * w); rod(K, [X + s * (d - 0.8), y, pz + 0.55], [X + s * (d + 0.8), y, pz + 0.55], 0.17, S.iron, 10); block(K, [X + s * (d + 0.7), y, pz], [0.3, 0.5, 1.4], S.dark); }
    if (s > 0) c.spin('gear:20:1.35:0.3', X + 4.6, 11.6, pz - 1, 0, 1, 0.1);
    // whoever strikes the hours
    for (const [px, z, a] of s < 0 ? [[-12.0, 5.5, 0.95], [-12.1, -5.4, 0.95], [-11.6, -36.2, 0.9]] : [[12.2, 5.0, -0.85], [12.2, -5.8, -0.85], [11.9, -36, -0.9]]) { const y = z < -20 ? UP2 : UP; put('dais', px, y - 0.05, z, yaw); put('striker', px, y + 1.65, z, a); c.solid(px, z, 1.1, 5); }
  }
  // the beams over the street and what swings from them
  const beam = (z, y, L, R, h = 1.25) => { put(`lattice:${(R - L).toFixed(1)}:${h}`, (L + R) / 2, y, z); put('bracket:3.9', L, y - h / 2, z); put('bracket:3.9', R, y - h / 2, z, PI); };
  beam(5.2, 19.2, -12.4, 12.7); c.spin('gear:24:1.35', -3.4, 18.9, 4.1, 0, 1, -0.1); put('hangerPlate', -4.55, 19.0, 5.2); swinging(c, 'weight:10.7:1.36', -4.55, 18.0, 6.0, 0, { amp: 0.215, L: 14 });
  beam(-23, 19.6, -12, 12.2); c.spin('gear:26:1.6', -3.4, 20.1, -24, 0, 1, 0.1); put('hangerPlate', -3.45, 19.8, -23); swinging(c, 'weight:11.2:1.38', -3.45, 18.9, -22.2, 0, { amp: 0.2, L: 14 });
  { put('lattice:9:1.2', -7.6, 21.4, -75); put('bracket:3', -12, 20.8, -75); put('gear:22:3.4', -9, 14, -76, 0.3); }

  // lamps on the posts of the street
  for (const [x, z] of [[-4.3, -6.9], [4.9, -6.4], [4.6, -38]]) { put('gasLamp:1.5', x, 1.3, z); c.halo(x, 2.0, z, 1.5, 0xffc870); }

  // the great armillary, and the weight that hangs from it
  { const [x, z] = at.away(1747, 84), y = at.height(x, z, 165); put('orrery:16.9', x, y, z, c.facing(x, z) + 0.05); const p = at.onZ(1742, -62); swinging(c, 'weight:12:1.7', p[0], at.height(...p, 440), p[1], 0, { amp: 0.17, lean: -1, L: 16 }); put('lattice:5:1.4', p[0] + 1.5, at.height(...p, 440) + 0.6, p[1]); }
  // the gate at the far end, and the bridge behind it
  for (const s of SIDES) { put(`pylon:${-s}`, s * 5.2, 0, -84.4); c.solid(s * 5.2, -84.4, 1.6, 12); for (const i of [0, 1]) put('span:4.6:9.4:1.6', s * (8.9 + i * 4.6), 0, -84.4); c.cliff(c.boxOf(s * 11, -84.4, 12, 5), -0.5, 16, { big: 2 }); }
  { const [x, z] = at.away(1655, 150), yaw = -0.02; for (let i = -4; i <= 4; i++) put('span:9:11', x + i * 9, 0, z, yaw); put('pier:4:13', at.away(1630, 149)[0], 0, z + 1); c.viaduct([x - 42, z], [x + 42, z], 4, 0, { span: 12, deep: 30, ends: [true, true] }); }

  // the domed gate in the west, and the chains that hold its bridge
  const D = [c.P[9].x, c.P[9].z], DY = 1.3, dk = 0.82, on = (x, y, z) => [D[0] + (x * cos(DY) + z * sin(DY)) * dk, UP + y * dk, D[1] + (-x * sin(DY) + z * cos(DY)) * dk]; put('domed', D[0], UP, D[1], DY, dk); clock(c, white, ...on(0, 10.7, 2.46), DY, 0.7); for (const q of SIDES) { const [x, , z] = on(q * 3.5, 0, 0); c.solid(x, z, 1.6, 9); }
  c.hang(on(-3.5, 7, 2.6), [-27, UP + 1.1, 1.8], { r: 0.3, sag: 1.6 }); c.hang(on(3.5, 7, 2.6), [-26, UP + 1.1, -3.6], { r: 0.3, sag: 1.6 });
  // chains in the foreground
  { const F = (u, v, off) => { const [x, z] = at.away(u, off); return [x, at.height(x, z, v), z]; }; c.hang([-14.2, 0.95, PL[1] + 2.4], [-14.2, -0.6, PL[0] - 2.3], { r: 0.24, sag: 1.7 }); c.hang(F(2195, 985, 15.4), F(2400, 1330, 10.4), { r: 0.2, sag: 0.75 }); }

  // far away: aqueducts, a spire, towers and rocks in the cloud
  { const [x, z] = at.away(735, 112), a = c.facing(x, z) + 0.15; for (let i = -2; i <= 2; i++) put('span:6.2:13:2:12', x + cos(a) * i * 6.2, -4.6, z - sin(a) * i * 6.2, a); afar('spire:18', 978, 640, 130, { top: 478 }); }
  { const [x, z] = at.away(2390, 92), a = c.facing(x, z) - 0.2; for (let i = -2; i <= 3; i++) put('span:7.4:17:2.4:14', x + cos(a) * i * 7.4, -8.4, z - sin(a) * i * 7.4, a); } afar('roundRuin:26', 2405, 620, 190, { top: 445 }); afar('spire:18', 2342, 620, 185, { top: 512 }); afar('spire:18', 1522, 640, 230, { top: 478 }); afar('spire:18', 1540, 640, 226, { top: 540 });
  { const [x, z] = at.away(2330, 60), y = at.height(x, z, 660); put('flyer:13', x, y, z, c.facing(x, z)); }
  { const [x, z] = at.away(985, 75), y = at.height(x, z, 640); put('flyer:12', x - 4, y, z, c.facing(x, z) + PI); }
  for (const [u, v, off, px] of [[357, 690, 60, 46], [222, 1200, 34, 72], [1800, 660, 120, 40]]) c.isleAt(u, v, off, px, { grass: false });
  
  for (let i = 0; i < c.rock.col.length; i += 3) { c.rock.col[i] *= 0.98; c.rock.col[i + 1] *= 0.86; c.rock.col[i + 2] *= 0.78; } // the rock here is brown
  // grass, roots and what grows on the rocks
  for (const [x, y, z, n, l, a] of [[7, -2.6, 9.6, 6, 5, 0.4], [-7, -2.6, 8, 4, 4, -0.5], [9.8, -9, 5, 5, 5, 0.5]]) c.roots(x, y, z, n, l, a);
  for (const [x, z, k, n] of [[-3.6, 16.5, 0.35, 2], [-3.3, 13.8, 0.25, 5], [3.4, -13, 0.3, 4]]) put(`rubble:1.2:${n}`, x, 0, z, 0, k);
}
export function sky(c) {
  for (const [u, v, px, off, o] of [[250, 380, 900, 330, { look: 0.05 }], [120, 560, 700, 260, { look: 0.3 }], [470, 640, 700, 230, { look: 0.55 }], [700, 200, 800, 330, { look: 0.42 }], [1330, 260, 340, 330, { look: 0.18 }], [1560, 460, 620, 300, { look: 0.8 }], [2350, 330, 620, 300, { look: 0.2 }], [2420, 620, 500, 220, { look: 0.68 }], [1650, 600, 500, 330, { look: 0.93, solid: 0.7 }],
    [330, 760, 620, 120, { solid: 0.9 }], [720, 800, 520, 110, { solid: 0.85 }], [240, 1010, 520, 60, { solid: 0.7 }], [200, 1300, 520, 40, { solid: 0.7 }], [2380, 860, 460, 90, { solid: 0.8 }], [2360, 1080, 380, 60, { solid: 0.6 }], [1800, 1380, 420, 21, { solid: 0.55 }], [2200, 1420, 520, 17, { solid: 0.5 }], [2060, 1290, 300, 17, { solid: 0.3 }], [180, 1130, 380, 34, { solid: 0.75 }], [1800, 900, 300, 60, { solid: 0.6 }]]) c.cloud(u, v, px, off, o);
}
