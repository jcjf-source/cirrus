// What closes the blocks of seats in the theatre of the Shadow Play: cheek walls that go up with the tiers under a sloping coping, balustrades
// along the stairs, a gatehouse over each narrow way between two blocks, and the block whose vault gave way.
import { T, TAU } from '../../gfx.js';
import { arch, wall, within, rise } from '../gothic.js';
import { cluster, drip, glow, taper } from '../vigil/candles.js';
import { SIDES, line, masonry } from '../vigil/masonry.js';
import { glass } from '../cathedral/ironwork.js';

const { sin, cos, PI, abs, min, hypot, atan, atan2, sign, round } = Math, xy = ([x, y]) => ({ x, y });
const FRONT = 20.42, END = 26.7, UP = 0.72 / 1.26; // the tiers: how far out they begin and end, and how steep they are
const nose = (r) => 1.03 + (r - 20.45) * UP; // the height of the front edges of the seats, r from the middle

// a wall that runs outwards at the angle d, `thick` metres of it to the side of the seats. E.r(r): where on it a radius lies
function side(c, oval, d, m, y) {
  const A = oval(FRONT, d), B = oval(END, d), a = oval(23, d), b = oval(23, m), l = hypot(a[0] - b[0], a[1] - b[1]), e = line(c, xy(A), xy(B), { x: (a[0] - b[0]) / l, y: (a[1] - b[1]) / l }, y), up = sign((B[0] - A[0]) * e.t[0] + (B[1] - A[1]) * e.t[1]), long = e.L / (END - FRONT);
  return { ...e, up, long, r: (r) => up * ((r - FRONT) * long - e.L / 2) };
}
// stone cut to the slope: from the height lo up to `over` above the front edges of the seats. v: where it stands across the wall
function raked(S, E, r0, r1, over, thick, v, tone, lo = 0) { const s = new T.Shape(), a = E.r(r0), b = E.r(r1); s.moveTo(a, lo); s.lineTo(b, lo); s.lineTo(b, nose(r1) + over); s.lineTo(a, nose(r0) + over); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false }).translate(0, 0, -thick / 2), [x, z] = E.at(0, v); S.add(g, [x, E.y, z], { r: [0, E.yaw, 0], tone, size: 3 }); }
// a course that lies on the slope, in n pieces
function sloped(S, E, r0, r1, over, h, d, v, tone, n, b = 0.05) { for (let i = 0; i < n; i++) { const r = r0 + ((r1 - r0) * (i + 0.5)) / n, [x, z] = E.at(E.r(r), v), l = ((r1 - r0) / n) * E.long; S.block(x, E.y + nose(r) + over + h / 2, z, hypot(l, l * UP / E.long) - 0.01, h, d, E.yaw, tone * S.R(0.94, 1.06), { roll: E.up * atan(UP / E.long), b }); } }

// The wall at the end of a block. Its face to the way is cut with pointed panels that grow with it
export function cheek(q, c, oval, d, m, y, { lit = true } = {}) {
  const { S } = q, E = side(c, oval, d, m, y), v = -0.3;
  S.part('step', () => {
    raked(S, E, 20.5, END, 0.3, 0.44, v, 0.4); S.along(E, 0.0, y, 0.3, 0.24, { L: E.L - 0.3, tone: 0.56, piece: 1.5 });
    sloped(S, E, 21.1, END - 0.3, 0.24, 0.12, 0.62, v, 0.52, 4, 0.03); sloped(S, E, 21.1, END - 0.3, 0.36, 0.17, 0.8, v, 0.72, 5, 0.06); sloped(S, E, 21.1, END - 0.3, 0.53, 0.1, 0.44, v, 0.62, 5, 0.04);
  });
  for (const [r, w] of [[22.3, 1.0], [23.75, 1.1], [25.25, 1.2]]) { const top = nose(r - w / 2) + 0.1, spring = top - rise(w - 0.24, 0.9) - 0.36; if (spring < 0.5) continue; const u = E.r(r), [x, z] = E.at(u, -0.07); S.part('niche', () => S.block(x, y + 0.36 + (spring - 0.3) / 2, z, w - 0.24, spring - 0.06, 0.02, E.yaw, 0.2, { b: 0 })); arch(S, E, { u, y, w: w - 0.24, spring, q: 0.9, orders: 1, t: 0.13, deep: 0.2, v: -0.02, tone: 0.66, piece: 0.34, hood: false }); S.part('niche', () => { for (const s of SIDES) { const [a, b] = E.at(u + (s * (w - 0.1)) / 2, 0); S.block(a, y + 0.3 + (spring - 0.3) / 2, b, 0.13, spring - 0.3, 0.16, E.yaw, 0.62, { b: 0.02 }); } }); }
  // a low post where it begins, and a tall one against the wall behind the seats
  const [fx, fz] = E.at(E.r(20.95), v - 0.1), [bx, bz] = E.at(E.r(26.25), v - 0.1); S.post(fx, fz, { y, h: 1.85, w: 0.62, yaw: E.yaw, tone: 0.62 });
  S.part('pier', () => { masonry(q, bx, y, bz, 0.82, 5.1, 0.82, E.yaw, 0.5, { row: 0.62, long: 0.9 }); for (const [Y, h, w, t] of [[3.9, 0.16, 0.98, 0.64], [5.1, 0.16, 0.98, 0.64], [5.26, 0.2, 1.14, 0.74], [5.46, 0.5, 0.7, 0.56]]) S.block(bx, y + Y + h / 2, bz, w, h, w, E.yaw, t, { b: 0.05 }); S.add(new T.CylinderGeometry(0.04, 0.5, 1.15, 4).rotateY(PI / 4), [bx, y + 6.53, bz], { r: [0, E.yaw, 0], tone: 0.66 }); });
  if (lit) { cluster(q, fx, y + 1.87, fz, { r: 0.24, n: 5, k: 0.8, light: 1.1, heap: 0.1 }); const o = [-E.t[0] * E.up, -E.t[1] * E.up]; drip(q, fx + o[0] * 0.4, y + 1.86, fz + o[1] * 0.4, o, 0.62, { drop: 0.9, near: true, deep: 0.3 }); }
  return E;
}
// The balustrade at one side of a stair: a string that goes up with the seats, small turned balusters and a hand rail
export function banister(q, c, oval, d, off, y) {
  const { S } = q, A = oval(FRONT, d), B = oval(END, d), l = hypot(B[0] - A[0], B[1] - A[1]), n = [-(B[1] - A[1]) / l, (B[0] - A[0]) / l], e = line(c, xy(A), xy(B), xy(n), y), up = sign((B[0] - A[0]) * e.t[0] + (B[1] - A[1]) * e.t[1]), long = l / (END - FRONT), E = { ...e, r: (r) => up * ((r - FRONT) * long - l / 2), long, up };
  S.part('step', () => {
    raked(S, E, 20.5, 26.2, 0.16, 0.26, off, 0.44); sloped(S, E, 20.9, 26.0, 0.16, 0.09, 0.4, off, 0.66, 4, 0.03); sloped(S, E, 20.9, 26.0, 0.74, 0.14, 0.36, off, 0.74, 4, 0.05);
    for (let i = 0; i < 13; i++) { const r = 21.15 + i * 0.38, [x, z] = E.at(E.r(r), off); S.add(new T.CylinderGeometry(0.05, 0.08, 0.2, 7), [x, y + nose(r) + 0.33, z], { tone: 0.62 }); S.add(new T.CylinderGeometry(0.075, 0.05, 0.34, 7), [x, y + nose(r) + 0.59, z], { tone: 0.66 }); }
  });
  for (const [r, h] of [[20.78, 1.95], [26.1, 5.2]]) { const [x, z] = E.at(E.r(r), off); S.post(x, z, { y, h, w: 0.44, yaw: E.yaw, tone: 0.62 }); if (r < 21) taper(q, x, y + h, z, 0.09, 0.42, { halo: true }); }
}
// The gatehouse over the way between two blocks, from the angle a to b. It stands on the seats to either side
export function vomitory(q, c, oval, a, b, y) {
  const { S } = q, R0 = 22.9, A = oval(R0, a), B = oval(R0, b), M = oval(0, (a + b) / 2), mid = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], g = [M[0] - mid[0], M[1] - mid[1]], l = hypot(...g), e = line(c, xy(A), xy(B), { x: g[0] / l, y: g[1] / l }, y), w = e.L - 0.1, D = 1.7, spring = 3.1, q0 = 0.86, up = spring + rise(w, q0), W = 0.95, peak = up + 2.1;
  for (const s of SIDES) { const [x, z] = e.at(s * (w / 2 + W / 2 + 0.02)); S.part('pier', () => { masonry(q, x, y, z, W, spring, D, e.yaw, 0.5, { row: 0.6, long: 1 }); for (const [Y, h, k, t] of [[0, 0.5, 0.16, 0.56], [spring - 0.1, 0.26, 0.2, 0.72]]) S.block(x, y + Y + h / 2, z, W + k, h, D + k, e.yaw, t, { b: 0.05 }); }); for (const u of SIDES) { const [p, o] = e.at(s * (w / 2 + 0.1), u * (D / 2 + 0.03)); S.part('pier', () => S.add(new T.CylinderGeometry(0.11, 0.11, spring - 0.6, 9), [p, y + (spring + 0.4) / 2, o], { tone: 0.68 })); } }
  arch(S, e, { y, w, spring, q: q0, orders: 2, t: 0.24, deep: D + 0.1, back: 0.16, tone: 0.68, piece: 0.5 });
  const half = w / 2 + W; S.part('gable', () => { wall(S, e, { from: -half, to: half, y: y + spring + 0.16, top: (u) => y + peak - 0.3 - (abs(u) / half) * 1.45, hole: within(w, y + spring, q0, 0.42), d: D - 0.25, w: 0.85, h: 0.42, tone: 0.48 }); const t = atan2(1.45, half), L = hypot(half, 1.45); for (const s of SIDES) { const [x, z] = e.at((s * half) / 2); S.block(x, y + peak - 0.92, z, L + 0.3, 0.24, D + 0.12, e.yaw, 0.74, { roll: -s * t, b: 0.06 }); for (let i = 0; i < 4; i++) { const f = (i + 0.7) / 4.4, [p, o] = e.at(s * half * (1 - f), D / 2 - 0.1); S.block(p, y + peak - 0.1 - 1.45 * (1 - f), o, 0.22, 0.28, 0.24, e.yaw + 0.5, 0.78, { roll: s * 0.6, b: 0.07 }); } } });
  const [tx, tz] = e.at(0); S.part('gable', () => { S.block(tx, y + peak + 0.05, tz, 0.5, 0.6, 0.5, e.yaw, 0.66, { b: 0.06 }); S.add(new T.CylinderGeometry(0.03, 0.3, 0.9, 4).rotateY(PI / 4), [tx, y + peak + 0.8, tz], { r: [0, e.yaw, 0], tone: 0.7 }); });
  for (const s of SIDES) { const [x, z] = e.at(s * (half - 0.35), D / 2 + 0.06); drip(q, x, y + spring + 0.17, z, e.n, 0.8, { drop: 1.3, near: true, deep: 0.3, crest: true }); }
  const [x, z] = e.at(0, D / 2 - 0.25); q.M.child([x, y + up - 0.35, z], 0).rod([0, 0, 0], [0, 0.5, 0], 0.03, [0.06, 0.055, 0.05], 6); glass(q, [x, y + up - 0.95, z], 0.9); glow(q, ...((v) => [v[0], y + 2.3, v[1]])(e.at(0, D / 2 + 1.2)), 2.4, 9);
}
// Where the vault under a block fell in: a slope of broken stone with whole seats on it, from the wall behind down to the first tier.
// lo, hi: the angles between which it lies, on the tier i
export function fallen(q, c, oval, lo, hi, y) {
  const { S } = q, R = S.R, H = (r, t) => 0.3 + (r - FRONT) * 0.34 * (0.75 + 0.25 * sin(t * 9 + r)) * (1 - 0.35 * sin(PI * t)) + 1.3 * Math.max(0, abs(t - 0.5) * 2 - 0.55) * min(1, (r - FRONT) / 3);
  S.part('fallen', () => {
    for (let i = 0, r = FRONT + 0.7; r < 26.5; r += 0.78, i++) { const a = lo(min(4, (r - 20.45) / 1.26)), b = hi(min(4, (r - 20.45) / 1.26)), P = oval(r, a), Q = oval(r, b), n = round(hypot(P[0] - Q[0], P[1] - Q[1]) / 0.95);
      for (let j = 0; j < n; j++) { const t = (j + 0.5) / n, [x, z] = oval(r + R(-0.1, 0.1), a + (b - a) * t), h = H(r, t) * R(0.86, 1.12), yaw = R(TAU); S.block(x, y + h / 2 - 0.05, z, 0.98, h, 0.92, yaw, 0.3, { b: 0.06 }); if (r < FRONT + 0.8) continue; S.block(x + R(-0.15, 0.15), y + h + R(-0.02, 0.1), z + R(-0.15, 0.15), R(0.55, 1.15), R(0.3, 0.5), R(0.45, 0.8), yaw, R(0.4, 0.62), { roll: R(-0.4, 0.4), pitch: R(-0.35, 0.35), b: 0.07 }); } }
    // seats that came down in one piece, as they slid
    for (const [r, t, l, turn, tip, roll] of [[22.7, 0.28, 2.1, 0.2, 0.42, 0.1], [22.4, 0.66, 2.6, -0.3, 0.5, -0.16], [23.5, 0.4, 2.1, 0.5, 0.36, 0.2], [24.4, 0.74, 2.4, -0.15, 0.6, 0.12], [25.2, 0.34, 2.2, -0.5, 0.44, -0.2]]) { const i = (r - 20.45) / 1.26, [x, z] = oval(r, lo(i) + (hi(i) - lo(i)) * t), P = oval(r + 1, lo(i) + (hi(i) - lo(i)) * t), yaw = atan2(x - P[0], z - P[1]) + turn, h = y + H(r, t) + 0.36; S.block(x, h, z, l, 0.22, 1.3, yaw, 0.7, { pitch: tip, roll, b: 0.06 }); S.block(x, h - 0.2, z, l - 0.1, 0.2, 0.5, yaw, 0.5, { pitch: tip, roll, b: 0.03 }); }
    // and two drums of the pier that stood behind them
    for (const [r, t, a] of [[23.0, 0.52, 0.5], [25.9, 0.6, 1.0]]) { const i = (r - 20.45) / 1.26, [x, z] = oval(r, lo(i) + (hi(i) - lo(i)) * t); S.add(new T.CylinderGeometry(0.56, 0.6, 1.5, 14).rotateZ(PI / 2), [x, y + H(r, t) + 0.62, z], { r: [0.2, a, 0.24], tone: 0.6 }); for (let j = 0; j < 7; j++) S.add(new T.CylinderGeometry(0.13, 0.13, 1.46, 6).rotateZ(PI / 2).translate(0, sin((j / 7) * TAU) * 0.58, cos((j / 7) * TAU) * 0.58), [x, y + H(r, t) + 0.62, z], { r: [0.2, a, 0.24], tone: 0.64 }); }
  });
  for (const [r, t] of [[22.1, 0.14], [24.0, 0.9], [21.6, 0.52]]) { const i = (r - 20.45) / 1.26, [x, z] = oval(r, lo(i) + (hi(i) - lo(i)) * t); cluster(q, x, y + H(r, t) + 0.06, z, { r: 0.4, n: 6, k: 0.9, light: 1.2, heap: 0.3 }); }
}

