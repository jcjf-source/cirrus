// The machines that wind the great wicks, after the turnaround of the props (painting 4). Every one takes q, one part of the level (S its stone,
// X its wax, M its metal and oak, c the hall). A frame F has the axle or the long side along x and its front along +z, its foot at y = 0.
import { T, TAU } from '../../gfx.js';
import { turned } from '../stone.js';
import { links } from '../wax.js';
import { teeth } from '../last-wick/windlass.js';
import { cord, winding } from '../last-wick/cordage.js';
import { brass, bronze, fibres, iron, steel, tar } from '../waxworks/forge.js';
import { cluster, drip, mound, taper } from '../vigil/candles.js';
import { SIDES, masonry } from '../vigil/masonry.js';
import { oak, old, pine, rubbed } from '../vigil/props.js';

const { sin, cos, PI, abs, max, min, hypot, round } = Math, H = PI / 2;
// Rope that was dyed red, what is left of it where it has burnt, and undyed yarn
export const dyed = [0.31, 0.052, 0.036], charred = [0.11, 0.04, 0.034], yarn = [0.74, 0.62, 0.42], hemp = [0.31, 0.2, 0.105];
for (const rope of [dyed, charred, yarn, hemp]) fibres.add(rope);
const verdigris = [0.17, 0.27, 0.215], cast = [0.44, 0.255, 0.105];
export const HOT = [1.7, 0.3, 0.07], WARM = [0.95, 0.085, 0.03];

/* ---------- the wick ---------- */
// A rope that is burning shines by itself. cord() asks a frame for `put`, so this one lays the rope among the stones that glow
const embers = (q, tone) => ({ put: (g) => { if (!q.S.fit) q.S.add(g, [0, 0, 0], { tone, glow: true, jit: 0.05, size: 1.2 }); } });
export const ember = (q, P, r, tone = HOT, more) => cord(q.S.fit ? q.M : embers(q, tone), P, r, dyed, more);
export const redLight = (q, x, y, z, power = 0.8, reach = 4.5, halo = 1.6) => { const { c } = q, g = c.lay.shapeOf(x, z) ? c.lay.ground(x, z) : q.y; c.w.lamps.push([x, y, z, power, g, 0xff4a20, reach]); if (halo) c.w.halos.push([x, y, z, halo, 0xb8260c]); };
// A great wick that lies along the floor. Fire creeps along it: some lengths of it glow and the rest is dyed or already burnt. a and b are [x, y, z]
export function wick(q, a, b, r = 0.1, { burn = 0.5, light = 0.6 } = {}) {
  const L = hypot(...a.map((v, i) => b[i] - v)), lay = max(1.041, r * 13), n = max(1, round(L / (lay * 2))), at = (t) => a.map((v, i) => v + (b[i] - v) * t), R = q.X.R; if (L < 0.3) return;
  let hot = R() < burn; for (let i = 0; i < n; i++) {
    const P = [at(i / n), at((i + 1) / n)], m = at((i + 0.5) / n); if (hot) { ember(q, P, r, R() < 0.55 ? HOT : WARM); q.c.w.halos.push([m[0], m[1] + 0.12, m[2], 0.8 + r * 3, 0x5a1206]); if (light && i % 2 === 0) redLight(q, m[0], m[1] + 0.5, m[2], light, 4.2, 0); } else cord(q.M, P, r, R() < 0.6 ? dyed : charred);
    hot = R() < burn;
  }
}

// Where a wick is led round a corner: a roller between two cheeks, bolted to the flags. The wick runs along x
export function fairlead(q, x, z, y, yaw) { const F = q.M.child([x, y, z], yaw); F.box([0, 0.04, 0], [0.7, 0.08, 0.95], iron, 0, 0.02); for (const s of SIDES) { F.box([0, 0.24, s * 0.3], [0.34, 0.36, 0.09], iron, 0, 0.03); F.rod([0.22, 0.08, s * 0.38], [0.22, 0.13, s * 0.38], 0.05, steel, 6); F.rod([-0.22, 0.08, s * 0.38], [-0.22, 0.13, s * 0.38], 0.05, steel, 6); } F.rod([0, 0.3, -0.38], [0, 0.3, 0.38], 0.05, bronze, 8); F.rod([0, 0.3, -0.24], [0, 0.3, 0.24], 0.11, steel, 14); }
// Where a wick ends: a ring in a plate, with two turns of the wick made fast in it
export function cleat(q, x, z, y, yaw) { const F = q.M.child([x, y, z], yaw); F.box([0.1, 0.045, 0], [0.86, 0.09, 0.62], iron, 0, 0.025); for (const u of [-0.24, 0.44]) for (const s of SIDES) F.rod([u, 0.09, s * 0.22], [u, 0.14, s * 0.22], 0.055, steel, 6); F.ring([0.12, 0.2, 0], 0.17, 0.045, bronze, [0, H, 0], 18, 6); if (!q.S.fit) for (const u of [-0.02, 0.24]) F.ring([u, 0.16, 0], 0.15, 0.06, dyed, [0, H + u, 0], 16, 6); }

/* ---------- castings ---------- */
const disc = (F, P, colour, x = 0, n = 48) => F.put(turned(P, n), [x, 0, 0], colour, [0, 0, -H]); // turned round the axle
const bolt = (F, p, r, colour = iron, a = 0) => F.put(new T.SphereGeometry(r, 7, 5).scale(1, 0.6, 1), p, colour, a);
// A cast wheel with a heavy rim, eight openings between its spokes and a toothed ring inside them
function flange(F, x, r, t, { col = cast, spokes = 8, inner = true } = {}) {
  const W = F.child([x, 0, 0], 0); disc(W, [[r * 0.8, -t], [r * 0.985, -t], [r, -t * 0.7], [r, t * 0.7], [r * 0.985, t], [r * 0.8, t], [r * 0.79, 0], [r * 0.8, -t]], col, 0, 64);
  for (const s of SIDES) { const lip = [[0.84, 1], [0.86, 1.3], [0.93, 1.3], [0.95, 1]].map(([a, b]) => [r * a, s * t * b]); disc(W, s < 0 ? lip : lip.reverse(), rubbed, 0, 56); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; bolt(W, [s * t * 1.25, sin(a) * r * 0.895, cos(a) * r * 0.895], r * 0.024, brass, [0, 0, -s * H]); } }
  disc(W, [[0, -t * 1.7], [r * 0.24, -t * 1.7], [r * 0.29, -t], [r * 0.29, t], [r * 0.24, t * 1.7], [0, t * 1.7]], col, 0, 28);
  for (let i = 0; i < spokes; i++) { const A = W.child([0, 0, 0], [(i / spokes) * TAU, 0, 0]); A.box([0, r * 0.54, 0], [t * 1.1, r * 0.56, r * 0.13], col, 0, 0.03); for (const s of SIDES) A.beam([0, r * 0.68, s * r * 0.05], [0, r * 0.82, s * r * 0.2], t, r * 0.07, col, 0.02); }
  if (inner) { disc(W, [[r * 0.6, -t * 0.55], [r * 0.68, -t * 0.55], [r * 0.68, t * 0.55], [r * 0.6, t * 0.55], [r * 0.6, -t * 0.55]], old, 0, 44); const n = 32; for (let i = 0; i < n; i++) { const a = (i / n) * TAU; W.box([0, cos(a) * r * 0.575, sin(a) * r * 0.575], [t, r * 0.07, r * 0.055], old, [a, 0, 0], 0); } }
}
// 1. The wick tension drum: two bronze wheels and the rope between them, on pedestals of stone that iron straps hold down on an open base.
// h: to the top of its wheels, len: along the axle
export function tensionDrum(q, x, z, y, yaw, { h = 6.2, len = 6.2, wide = 5.4, gear = true, lit = true } = {}) {
  const { S, M, X } = q, r = h * 0.435, Y = h - r, F = M.child([x, y, z], yaw), A = M.child([x, y + Y, z], yaw), at = (u, v) => [x + cos(yaw) * u + sin(yaw) * v, z - sin(yaw) * u + cos(yaw) * v], ped = len * 0.115, px = len / 2 - ped / 2 - 0.12, R = X.R;
  const slab = 0.62; for (const s of SIDES) { masonry(q, ...((p) => [p[0], y, p[1]])(at(s * (len / 2 - 0.55), 0)), 1.1, slab, wide * 0.78, yaw, 0.5, { row: slab, long: 2 }); const [a, b] = at(0, s * wide * 0.33); masonry(q, a, y, b, len - 2.2, slab * 0.72, 0.62, yaw, 0.46, { row: 1, long: 1.05 }); }
  for (const s of SIDES) {
    // the pedestal gets narrower course by course up to the axle
    const n = 5, H0 = Y - slab - 0.35, dep = (t) => wide * (0.56 - 0.35 * t ** 0.8); for (let i = 0; i < n; i++) { const t0 = i / n, d = dep(t0 + 0.5 / n), [a, b] = at(s * px, 0), w = ped * (1.25 - 0.2 * t0); if (i % 2) S.block(a, y + slab + (i + 0.5) * (H0 / n), b, w, H0 / n - 0.014, d, yaw, 0.4 * S.R(0.85, 1.12), { b: 0.05 }); else for (const v of SIDES) { const [e, g] = at(s * px, (v * d) / 4); S.block(e, y + slab + (i + 0.5) * (H0 / n), g, w, H0 / n - 0.014, d / 2 - 0.012, yaw, 0.4 * S.R(0.82, 1.14), { b: 0.05 }); } }
    // straps: one up the middle over the bearing, one down each slope, and a shoe at every foot
    const out = s * (px + ped * 0.62), top = Y - 0.35; F.box([out, (slab + top) / 2, 0], [0.1, top - slab, 0.5], iron, 0, 0.03); for (let i = 0; i < 6; i++) for (const v of SIDES) bolt(F, [out + s * 0.06, slab + 0.3 + (i * (top - slab - 0.5)) / 5, v * 0.15], 0.055, steel, [0, 0, -s * H]);
    for (const v of SIDES) { for (const g of SIDES) F.beam([s * px + g * ped * 0.42, slab + 0.1, v * wide * 0.285], [s * px + g * ped * 0.42, Y - 0.2, v * 0.52], ped * 0.24, 0.09, iron, 0.02); F.box([s * px, slab + 0.09, v * wide * 0.3], [ped * 1.7, 0.18, 0.5], iron, 0, 0.03); for (const u of SIDES) F.rod([s * px + u * ped * 0.55, slab + 0.16, v * wide * 0.33], [s * px + u * ped * 0.55, slab + 0.3, v * wide * 0.33], 0.075, steel, 6); }
    A.rod([s * (px - ped * 0.68), 0, 0], [s * (px + ped * 0.68), 0, 0], r * 0.265, iron, 24); for (const [e, k] of [[0.78, 0.2], [0.92, 0.145], [1.08, 0.09]]) A.rod([s * (px + ped * 0.5), 0, 0], [s * (px + ped * e), 0, 0], r * k, e < 0.9 ? bronze : e < 1 ? brass : cast, 20);
  }
  A.rod([-px, 0, 0], [px, 0, 0], r * 0.1, steel, 12);
  const u = px - ped * 0.72 - 0.3, w = 2 * (u - 0.14); for (const s of SIDES) flange(A, s * u, r, 0.13);
  // the rope that is wound on, and the lengths of it that lie loose across the others and burn
  const rr = r * 0.8; A.rod([-w / 2, 0, 0], [w / 2, 0, 0], rr * 0.93, charred, 30); { const n = max(8, round(w / 0.32)), k = (w / n) * 0.52; if (!S.fit) cord(M, Array.from({ length: n * 14 + 1 }, (_, i) => { const a = (i / 14) * TAU; return A.world([(i / (n * 14) - 0.5) * (w - 2 * k), -sin(a) * (rr - k), cos(a) * (rr - k)]); }), k, dyed, { density: 0.62 }); }
  const turnOf = (u0, u1, a0, a1, lift, tone, thick) => { const n = 20, P = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = a0 + (a1 - a0) * t, l = (lift + 0.16) * Math.min(1, sin(PI * t) * 3.5) - 0.16; return A.world([u0 + (u1 - u0) * t, sin(a) * (rr + l), cos(a) * (rr + l)]); } /* both ends go in under other turns */); if (S.fit) return; if (tone) ember(q, P, thick, tone, { density: 0.7 }); else cord(M, P, thick, dyed, { density: 0.7 }); };
  const f = w * 0.42; turnOf(-f, f * 0.1, -0.7, 3.0, 0.07, WARM, 0.13); turnOf(f * 0.15, f * 0.75, -0.9, 2.7, 0.08, HOT, 0.13); turnOf(-f * 0.6, f * 0.55, 0.1, 3.4, 0.2, undefined, 0.13); turnOf(f * 0.8, -f * 0.2, -0.5, 2.6, 0.17, undefined, 0.12);
  { const [a, b] = at(0, r); redLight(q, a, y + Y, b, 1.1, 6, 3.4); }
  if (gear) { const G = A.child([-(u + 0.36), 0, 0], [0, H, 0]); teeth(G, r * 0.8, 26, 0.24, verdigris); }
  if (lit) for (const s of SIDES) for (const v of SIDES) { if (R() < 0.35) continue; const [a, b] = at(s * (len / 2 - 0.5), v * wide * 0.34); cluster(q, a, y + slab, b, { r: 0.24, n: 4, k: 0.55, light: v > 0 ? 0.8 : 0, heap: 0.1 }); const o = [sin(yaw) * v, cos(yaw) * v], [e, g] = at(s * (len / 2 - 0.5), v * wide * 0.39); drip(q, e, y + slab + 0.01, g, o, 0.8, { drop: 0.55, out: 0.05, deep: 0.3 }); }
  return { front: at(0, rr + 0.1), y: y + Y - rr * 0.35 };
}

// 2. The anchor that holds the end of a burning wick: a bolted plate, two cheeks cast like bells, a sprocket, and an arm with a counterweight.
// The wick comes in from -x at `pull` above the floor
let cheek;
const cheekOf = () => { if (cheek) return cheek; const s = new T.Shape(); s.moveTo(-0.86, 0); s.quadraticCurveTo(-0.48, 0.3, -0.4, 1.02); s.absarc(0, 1.08, 0.4, PI, 0, true); s.quadraticCurveTo(0.48, 0.3, 0.86, 0); s.closePath(); return (cheek = new T.ExtrudeGeometry(s, { depth: 0.13, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.025, bevelSegments: 1, curveSegments: 7 }).translate(0, 0, -0.065)); };
export function wickAnchor(q, x, z, y, yaw, { hot = true } = {}) {
  const { M, S } = q, F = M.child([x, y, z], yaw), up = 1.22; F.box([0, 0.08, 0], [2.4, 0.16, 1.9], iron, 0, 0.035);
  for (const u of SIDES) for (const v of SIDES) { F.rod([u * 1.0, 0.16, v * 0.76], [u * 1.0, 0.2, v * 0.76], 0.15, steel, 12); F.rod([u * 1.0, 0.2, v * 0.76], [u * 1.0, 0.31, v * 0.76], 0.095, steel, 6); }
  for (const s of SIDES) {
    F.put(cheekOf(), [0, 0.14, s * 0.42], iron); for (const u of [-0.24, 0.24]) F.box([u, 0.42, s * 0.53], [0.07, 0.56, 0.14], old, 0, 0.015); F.box([0, 0.2, s * 0.5], [1.5, 0.1, 0.24], iron, 0, 0.02);
    F.rod([0, up, s * 0.44], [0, up, s * 0.62], 0.2, steel, 18); F.rod([0, up, s * 0.6], [0, up, s * 0.7], 0.11, bronze, 10); for (const a of [0.5, 1.6, 2.6]) bolt(F, [cos(a) * 0.31, up + sin(a) * 0.31, s * 0.5], 0.035, steel, [s * H, 0, 0]);
    F.beam([0, up, s * 0.26], [1.02, 2.12, s * 0.2], 0.16, 0.07, iron, 0.02); F.beam([0.1, 0.92, s * 0.26], [0.98, 0.82, s * 0.2], 0.11, 0.06, iron, 0.015); F.rod([1.02, 2.12, s * 0.16], [1.02, 2.12, s * 0.27], 0.3, iron, 22);
  }
  F.rod([1.02, 2.12, -0.32], [1.02, 2.12, 0.32], 0.09, bronze, 10); F.rod([1.02, 2.12, -0.17], [1.02, 2.12, 0.17], 0.2, steel, 16);
  const W = F.child([1.0, 0.8, 0], 0); W.rod([0, 0, -0.17], [0, 0, 0.17], 0.33, iron, 24); for (const s of SIDES) { W.ring([0, 0, s * 0.17], 0.27, 0.035, steel, 0, 24, 5); W.rod([0, 0, s * 0.17], [0, 0, s * 0.26], 0.09, bronze, 10); } links(S, F.world([1.0, 1.12, 0]), F.world([1.02, 1.93, 0]), 0, 0.1, [0.2, 0.17, 0.15]);
  const D = F.child([0, up, 0], 0); D.rod([0, 0, -0.34], [0, 0, 0.34], 0.3, old, 20); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + 0.2; for (const s of SIDES) D.box([cos(a) * 0.45, sin(a) * 0.45, s * 0.3], [0.22, 0.1, 0.09], iron, [0, 0, a], 0.015); }
  if (!S.fit) for (let i = 0; i < 4; i++) { const g = new T.TorusGeometry(0.34, 0.075, 7, 24), p = F.world([0, up, (i - 1.5) * 0.13]); if (hot && i !== 1) S.add(g, p, { r: [0, yaw, 0], tone: i === 2 ? HOT : WARM, glow: true, jit: 0 }); else D.put(g, [0, 0, (i - 1.5) * 0.13], dyed); }
  if (!hot) return F; const p = F.world([-0.4, up, 0]); redLight(q, p[0], p[1] + 0.3, p[2], 1.2, 5.5, 2.4);
  for (let i = 0; i < 9; i++) { const [a, b, d] = F.world([q.X.R(-1.05, 0.3), 0.165, q.X.R(-0.8, 0.8)]); if (!S.fit) S.add(new T.IcosahedronGeometry(q.X.R(0.02, 0.05), 0), [a, b, d], { tone: i % 3 ? WARM : HOT, glow: true, jit: 0 }); } return F;
}
// from the sprocket of an anchor down to the wick on the floor
export const toFloor = (q, F, r = 0.11, far = -1.7) => { const P = [[-0.1, 1.52, 0.06], [-0.55, 1.42, 0.05], [-1.1, 0.75, 0.02], [-1.4, 0.24, 0], [far, 0.11, 0]].map((p) => F.world(p)); if (!q.S.fit) ember(q, P, r, HOT); };

// 3. The hand-cranked shuttle reel, all of bronze, on a carved plinth
export function shuttleReel(q, x, z, y, yaw, { w = 2.3, d = 1.8 } = {}) {
  const { S, M } = q, at = (u, v) => [x + cos(yaw) * u + sin(yaw) * v, z - sin(yaw) * u + cos(yaw) * v], box = (u, Y, v, a, b, e, t) => S.block(...((p) => [p[0], y + Y + b / 2, p[1]])(at(u, v)), a, b, e, yaw, t, { b: 0.03 });
  box(0, 0, 0, w + 0.2, 0.16, d + 0.2, 0.46); box(0, 0.16, 0, w, 0.1, d, 0.6); box(0, 0.26, 0, w - 0.2, 0.42, d - 0.2, 0.5); box(0, 0.68, 0, w + 0.02, 0.07, d + 0.02, 0.62); box(0, 0.75, 0, w + 0.16, 0.13, d + 0.16, 0.72); for (const u of SIDES) for (const v of SIDES) box(u * (w / 2 - 0.16), 0.26, v * (d / 2 - 0.16), 0.32, 0.42, 0.32, 0.64);
  for (const s of SIDES) { for (let i = 0; i < 5; i++) { const [a, b] = at((i - 2) * (w - 0.7) / 5, s * (d / 2 - 0.09)), g = new T.TorusGeometry(0.1, 0.022, 5, 14, PI * 1.6); S.add(g, [a, y + 0.47, b], { r: [0, yaw, i * 1.2], tone: 0.74 }); } }
  const F = M.child([x, y + 0.88, z], yaw), r = 0.62, Y = 0.92, len = w * 0.4; for (const s of SIDES) {
    const e = s * (len + 0.2); for (const v of SIDES) { F.beam([e, 0.06, v * 0.58], [e, Y, v * 0.08], 0.12, 0.13, cast, 0.025); F.box([e, 0.04, v * 0.6], [0.34, 0.09, 0.3], bronze, 0, 0.02); } F.beam([e, 0.34, -0.42], [e, 0.34, 0.42], 0.08, 0.08, cast, 0.015); F.rod([e - 0.12, Y, 0], [e + 0.12, Y, 0], 0.2, bronze, 18); F.rod([e, Y, 0], [e + s * 0.3, Y, 0], 0.065, brass, 9);
    const A = s * 0.9 + 0.5; F.rod([e + s * 0.24, Y, 0], [e + s * 0.24, Y + cos(A) * 0.55, sin(A) * 0.55], 0.045, cast, 7); F.lathe([e + s * 0.24, Y + cos(A) * 0.55, sin(A) * 0.55], [[0, 0], [0.05, 0], [0.075, 0.1], [0.055, 0.24], [0.07, 0.3], [0, 0.33]], oak, 9, [0, 0, -s * H]);
    flange(F.child([0, Y, 0], 0), s * len * 0.86, r, 0.045, { inner: false }); 
  }
  for (let i = 0; i < 4; i++) { const a = i * H + 0.6; F.rod([-len * 0.86, Y + sin(a) * r * 0.86, cos(a) * r * 0.86], [len * 0.86, Y + sin(a) * r * 0.86, cos(a) * r * 0.86], 0.028, brass, 7); } const B = F.child([0, Y, 0], 0); B.rod([-len * 0.8, 0, 0], [len * 0.8, 0, 0], 0.36, hemp, 18); B.rod([-len - 0.1, 0, 0], [len + 0.1, 0, 0], 0.06, steel, 9); winding(B, len * 1.56, 0.42, 15, hemp); if (!S.fit) for (const u of [-0.35, 0.02, 0.4]) B.ring([u * len, 0, 0], 0.43, 0.035, dyed, [0, H + 0.15 * u, 0], 26, 6);
  for (const v of SIDES) { const [a, b] = at(-w * 0.44, v * d * 0.36); cluster(q, a, y + 0.88, b, { r: 0.13, n: 3, k: 0.4, light: v > 0 ? 0.8 : 0, heap: 0.06 }); } const [a, b] = at(-w * 0.4, d / 2 + 0.06); drip(q, a, y + 0.89, b, [sin(yaw), cos(yaw)], 0.6, { drop: 0.6, out: 0.04, deep: 0.2, near: true });
}

// Bobbins. p is the middle of one, `lie` turns its axis from upright into any direction
const BOB = new Map();
export function bobbin(F, p, r, l, a = 0, thread = yarn) { const key = r.toFixed(2) + l.toFixed(2); if (!BOB.has(key)) BOB.set(key, [turned([[0, 0], [r, 0], [r, l * 0.09], [r * 0.45, l * 0.13]], 11).translate(0, -l / 2, 0), turned([[r * 0.45, l * 0.87], [r, l * 0.91], [r, l], [0, l]], 11).translate(0, -l / 2, 0), turned([[r * 0.7, l * 0.1], [r * 0.82, l * 0.3], [r * 0.84, l * 0.7], [r * 0.7, l * 0.9]], 11).translate(0, -l / 2, 0)]); const [lo, hi, mid] = BOB.get(key); F.put(lo, p, oak, a); F.put(hi, p, oak, a); F.put(mid, p, thread, a); }
// 3b. The oak rack that they are kept on, taller than two men: shelves full of bobbins between two ladders, a head beam with pegs, props behind it
export function bobbinRack(q, F, { w = 2.7, h = 4.5, d = 1.1 } = {}) {
  const R = q.X.R, X0 = w / 2 - 0.1, n = max(4, round((h - 0.5) / 0.66)), step = (h - 0.62) / n, m = max(3, round((w - 0.3) / 0.42)); for (const s of SIDES) {
    for (const v of SIDES) { F.box([s * X0, h / 2, v * (d / 2 - 0.09)], [0.2, h + (v < 0 ? 0.3 : 0.06), 0.19], oak, 0, 0.03); F.box([s * X0, 0.16, v * (d / 2 - 0.09)], [0.26, 0.32, 0.26], iron, 0, 0.02); } F.lathe([s * X0, h + 0.14, -(d / 2 - 0.09)], [[0.1, 0], [0.14, 0.07], [0.05, 0.15], [0.09, 0.24], [0, 0.34]], pine, 8);
    F.box([s * X0, 0.1, 0], [0.26, 0.2, d + 0.5], tar, 0, 0.03); for (let i = 1; i <= n; i++) F.box([s * X0, 0.24 + i * step, 0], [0.1, 0.1, d - 0.2], pine, 0, 0.015); F.beam([s * X0, 0.2, -d / 2 + 0.16], [s * X0, h * 0.52, d / 2 - 0.2], 0.07, 0.1, pine, 0.01);
  }
  for (const v of SIDES) F.beam([v * X0, 0.5, -d / 2 + 0.03], [-v * X0, h - 0.5, -d / 2 + 0.03], 0.1, 0.05, pine, 0.01); F.box([0, h - 0.02, -(d / 2 - 0.09)], [w + 0.36, 0.2, 0.3], oak, 0, 0.03); F.box([0, h - 0.12, d / 2 - 0.09], [w + 0.1, 0.2, 0.24], oak, 0, 0.02);
  for (let i = 0; i < n; i++) { const Y = 0.34 + i * step; for (const v of [-0.25, 0.25]) F.box([0, Y, v * d], [w - 0.06, 0.07, d * 0.42], v > 0 ? oak : pine, 0, 0.014); F.box([0, Y + 0.05, d / 2 - 0.04], [w - 0.02, 0.14, 0.05], oak, 0, 0.012);
    for (let j = 0; j < m; j++) { if (R() < 0.07) continue; const u = ((j + 0.5) / m - 0.5) * (w - 0.36), t = R() < 0.16 ? dyed : yarn, l = min(0.5, step - 0.13); if (i % 3 === 1) bobbin(F, [u, Y + 0.22, 0.05 + R(-0.05, 0.05)], 0.185, 0.56, [H, 0, 0], t); else bobbin(F, [u + R(-0.02, 0.02), Y + 0.04 + l / 2, 0.16 + R(-0.04, 0.04)], 0.18, l, R(3), t); if (R() < 0.3) bobbin(F, [u, Y + 0.04 + l / 2, -0.26], 0.17, l, 0, t); if (R() < 0.28) F.rod([u, Y + 0.14, d / 2 + 0.02], [u + R(-0.05, 0.05), Y - R(0.3, 0.8), d / 2 + 0.03], 0.012, t, 4); } }
  // hanks of yarn over the pegs of the head beam
  for (const u of [-0.3, 0.02, 0.33]) { F.rod([u * w, h - 0.1, d / 2 - 0.06], [u * w, h - 0.06, d / 2 + 0.2], 0.03, iron, 5); F.lathe([u * w, h - 0.82, d / 2 + 0.13], [[0.02, 0], [0.1, 0.05], [0.085, 0.4], [0.04, 0.76], [0, 0.79]], u > 0.1 ? dyed : yarn, 8); }
}

// 4. The scale on which debts are weighed: bronze, on a pedestal of bronze
export function debtScale(q, x, z, y, yaw) {
  const { M, S } = q, F = M.child([x, y, z], yaw), top = 3.05; S.block(x, y + 0.08, z, 1.1, 0.16, 1.1, yaw, 0.5, { b: 0.04 }); for (const [Y, h, w, t] of [[0.16, 0.14, 1.02, bronze], [0.3, 0.6, 0.78, old], [0.9, 0.1, 0.9, cast], [1.0, 0.07, 1.0, rubbed]]) F.box([0, Y + h / 2, 0], [w, h, w], t, 0, 0.03); for (let i = 0; i < 4; i++) F.child([0, 0.6, 0], i * H).box([0, 0, 0.395], [0.5, 0.42, 0.02], cast, 0, 0.008);
  F.lathe([0, 1.07, 0], [[0, 0], [0.36, 0], [0.38, 0.06], [0.16, 0.16], [0.1, 0.28], [0.15, 0.36], [0.085, 0.46], [0.07, 1.6], [0.13, 1.68], [0.06, 1.78], [0.15, 1.92], [0.06, 2.06], [0.09, 2.14], [0, 2.44]], cast, 16);
  const tilt = 0.09, B = F.child([0, top, 0], [0, 0, tilt]); for (const s of SIDES) { const P = [[0, 0.02], [0.35, 0.12], [0.75, 0.05], [1.05, 0.0], [1.14, 0.09], [1.06, 0.15]]; P.forEach((p, i) => { if (i) B.beam([s * P[i - 1][0], P[i - 1][1], 0], [s * p[0], p[1], 0], 0.1 - i * 0.011, 0.09, cast, 0.012); });
    const e = [s * 1.05 * cos(tilt), top + s * 1.05 * sin(tilt), 0], Y = e[1] - 1.42; for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.5; F.rod([e[0] + sin(a) * 0.38, Y, cos(a) * 0.38], [e[0], e[1] - 0.02, 0], 0.014, brass, 4); } F.lathe([e[0], Y - 0.1, 0], [[0, 0], [0.2, 0.01], [0.36, 0.05], [0.42, 0.11], [0.38, 0.1], [0, 0.05]], rubbed, 20); }
  const a = F.world([-0.32, 1.07, 0.32]); taper(q, ...a, 0.07, 0.3, { halo: true }); mound(q, ...a, 0.34, 0.3, 0.05); for (const u of [0.85, 1.1]) { const [b, , d] = F.world([u * 0.7, 0, 0.75]); taper(q, b, y, d, 0.08, 0.3 * u, { halo: u > 1 }); }
}

/* ---------- what stands about in a spinning house. Each against a wall: u along it, v into the room, the middle at (0, 0) ---------- */
const beam = (F, x, y, r, w, t, rim = oak) => { F.rod([-w / 2, y, x], [w / 2, y, x], r * 0.8, tar, 12); for (const s of SIDES) F.rod([s * (w / 2 - 0.05), y, x], [s * (w / 2), y, x], r * 1.35, rim, 16); if (t) { F.rod([-w * 0.42, y, x], [w * 0.42, y, x], r, t, 14); const n = round(w * 3.4); for (let i = 0; i < n; i++) F.ring([((i + 0.5) / n - 0.5) * w * 0.84, y, x], r * 0.98, 0.05, i % 5 === 2 ? charred : t, [0, H, 0], 14, 4); } };
const old_red = [0.23, 0.052, 0.04];
export const SETS = {
  loom(q, F, at) {
    // in the yard only every third place has a loom, and the walls are lined with racks
    if (q.id === 'spinners-yard' && round(abs(at.x * 3 + at.y)) % 3) { for (const s of SIDES) bobbinRack(q, F.child([s * 1.03, 0, -0.35], s * 0.03), { w: 1.96, h: 4.5 + s * 0.1, d: 1.05 }); const B = F.child([0, 0, 0], 0); for (const [u, v, r, l] of [[-1.5, 0.75, 0.3, 0.76], [-0.8, 0.9, 0.26, 0.62], [1.35, 0.8, 0.32, 0.8]]) bobbin(B, [u, l / 2, v], r, l, u, u < 0 ? yarn : old_red); return; }
    const R = q.X.R; for (const s of SIDES) { F.box([s * 1.9, 0.09, -0.05], [0.28, 0.18, 2.2], tar, 0, 0.03); F.box([s * 1.9, 1.56, -1], [0.22, 2.95, 0.24], oak, 0, 0.035); F.box([s * 1.9, 0.76, 0.9], [0.2, 1.36, 0.22], oak, 0, 0.03); F.box([s * 1.9, 0.98, -0.05], [0.16, 0.18, 2.0], pine, 0, 0.025); F.beam([s * 1.9, 1.05, 0.2], [s * 1.9, 2.0, -0.95], 0.13, 0.15, oak); F.lathe([s * 1.9, 3.02, -1], [[0.09, 0], [0.13, 0.08], [0.04, 0.16], [0, 0.26]], pine, 7); for (const [Y, v] of [[1, -1], [1, 0.9], [2.8, -1]]) F.rod([s * 2.02, Y, v], [s * 1.78, Y, v], 0.05, iron, 6); }
    F.box([0, 2.86, -1], [4.05, 0.22, 0.22], oak, 0, 0.03); beam(F, -1, 1.02, 0.18, 3.66, yarn); beam(F, 0.9, 1.02, 0.15, 3.66, old_red); F.beam([-1.95, 1.7, -0.2], [1.95, 1.7, -0.2], 0.1, 0.12, pine);
    for (let i = 0; i < 26; i++) { if (R() < 0.14) continue; const u = (i / 25 - 0.5) * 3.2; F.rod([u, 2.74, -0.98], [u, 1.52, -0.02], 0.013, i % 6 ? yarn : dyed, 3); F.rod([u, 1.52, -0.02], [u, 1.16, 0.86], 0.013, i % 6 ? yarn : dyed, 3); }
    for (const [Y, v] of [[1.52, -0.05], [1.36, 0.14]]) { for (const e of [-0.2, 0.22]) F.box([0, Y + e, v], [3.5, 0.06, 0.07], oak, 0, 0.012); for (let i = 0; i < 22; i++) F.box([(i / 21 - 0.5) * 3.3, Y, v], [0.018, 0.4, 0.02], old, 0, 0); } F.put(new T.PlaneGeometry(3.1, 0.62).rotateX(-H + 0.12), [0, 1.17, 0.56], old_red);
    F.box([0, 0.42, 1.0], [2.0, 0.09, 0.34], pine, 0, 0.02); for (const s of SIDES) F.box([s * 0.85, 0.2, 1.0], [0.1, 0.4, 0.28], oak, 0, 0.02); for (const u of [-0.5, 0, 0.5]) F.beam([u, 0.12, 0.7], [u, 0.24, -0.5], 0.09, 0.05, oak, 0.01); const p = F.world([1.9, 1.45, 0.9]); taper(q, ...p, 0.07, 0.26, { halo: true });
  },
  warp(q, F) { // a warping reel as tall as a man, turned by a wheel
    for (const s of SIDES) { F.box([s * 1.2, 0.1, 0], [0.26, 0.2, 1.7], tar, 0, 0.03); for (const v of SIDES) F.beam([s * 1.2, 0.15, v * 0.66], [s * 1.2, 1.56, v * 0.06], 0.17, 0.17, oak); F.rod([s * 1.04, 1.55, 0], [s * 1.36, 1.55, 0], 0.17, iron, 14); }
    F.rod([-1.4, 1.55, 0], [1.4, 1.55, 0], 0.07, steel, 9); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, p = [sin(a) * 1.0, cos(a) * 1.0]; F.box([0, 1.55 + p[1], p[0]], [2.0, 0.08, 0.1], oak, [a, 0, 0], 0.014); for (const s of SIDES) F.rod([s * 0.9, 1.55, 0], [s * 0.9, 1.55 + p[1], p[0]], 0.04, pine, 5); }
    for (const s of SIDES) { F.ring([s * 0.98, 1.55, 0], 1.03, 0.05, oak, [0, H, 0], 28, 5); F.rod([s * 0.84, 1.55, 0], [s * 0.96, 1.55, 0], 0.2, oak, 12); }
    for (let i = 0; i < 15; i++) { if (i === 6 || i === 11) continue; F.ring([(i / 14 - 0.5) * 1.5, 1.55, 0], 1.03, 0.042, i % 4 === 1 ? yarn : old_red, [0, H, 0], 22, 4); } F.rod([1.4, 1.55, 0], [1.4, 1.55 - 0.42, 0.2], 0.045, iron, 6); F.rod([1.38, 1.13, 0.2], [1.62, 1.13, 0.2], 0.05, oak, 7);
  },
  bobbins(q, F) {
    const R = q.X.R; for (const [i, [u, v]] of [[-1.25, -0.45], [-0.55, -0.4], [-0.95, 0.15], [0.35, 0.35]].entries()) bobbin(F, [u, 0.42, v], 0.34, 0.84, R(3), i === 1 ? yarn : i === 3 ? hemp : old_red); bobbin(F, [-0.35, 0.33, 0.55], 0.33, 0.8, [0, 0.4, H], yarn);
    F.lathe([1.0, 0, -0.3], [[0, 0.04], [0.44, 0.04], [0.5, 0.3], [0.56, 0.62], [0.52, 0.62], [0.42, 0.1], [0, 0.1]], hemp, 16); for (let i = 0; i < 4; i++) F.ring([1.0, 0.12 + i * 0.15, -0.3], 0.47 + i * 0.03, 0.035, i % 2 ? hemp : yarn, [H, 0, 0], 16, 4); for (let i = 0; i < 6; i++) { const a = i * 1.05; bobbin(F, [1.0 + sin(a) * 0.27, 0.56, -0.3 + cos(a) * 0.27], 0.15, 0.4, [R(-0.4, 0.4), a, R(-0.4, 0.4)], i % 2 ? yarn : old_red); }
  },
  reels(q, F) { const R = q.X.R; for (let i = 0; i < 4; i++) F.box([0, 0.07, (i - 1.5) * 0.25], [2.7 * R(0.95, 1), 0.12, 0.23], i % 2 ? oak : pine, 0, 0.02); for (let i = 0; i < 4; i++) { const l = R(0.6, 0.85); bobbin(F, [(i - 1.5) * 0.65, 0.13 + l / 2, R(-0.1, 0.1)], 0.29, l, R(3), i % 3 ? old_red : yarn); } },
  windlass(q, F) {
    for (const s of SIDES) { F.box([s * 1.2, 0.09, 0], [0.24, 0.18, 1.9], tar, 0, 0.03); for (const v of SIDES) { F.beam([s * 1.2, 0.1, v * 0.8], [s * 1.2, 1.5, v * 0.07], 0.2, 0.2, oak); F.box([s * 1.2, 0.24, v * 0.76], [0.27, 0.2, 0.26], iron, 0, 0.02); } F.rod([s * 1.06, 1.42, 0], [s * 1.38, 1.42, 0], 0.22, iron, 16); }
    for (const v of SIDES) F.box([0, 0.12, v * 0.5], [2.3, 0.14, 0.16], oak, 0, 0.02); const A = F.child([-0.1, 1.42, 0], 0); A.rod([-1.3, 0, 0], [1.55, 0, 0], 0.09, steel, 10); for (const s of SIDES) { A.rod([s * 0.72, 0, 0], [s * 0.8, 0, 0], 0.5, oak, 22); A.ring([s * 0.76, 0, 0], 0.5, 0.035, iron, [0, H, 0], 26, 5); } A.rod([-0.7, 0, 0], [0.7, 0, 0], 0.3, tar, 14); winding(A, 1.4, 0.4, 9, old_red);
    teeth(A.child([0.98, 0, 0], [0, H, 0]), 0.42, 16, 0.1, iron); A.rod([1.5, 0, 0], [1.5, 0.5, 0.26], 0.05, iron, 6); A.rod([1.42, 0.5, 0.26], [1.74, 0.5, 0.26], 0.05, oak, 7); cord(F, [[0.2, 1.05, 0.16], [0.24, 0.5, 0.36], [0.3, 0.09, 0.62], [0.75, 0.07, 0.86], [1.2, 0.07, 0.72]], 0.055, old_red, { plain: true });
  },
  dipping(q, F, at, y) { // wicks hang over the wax that they were drawn through
    const R = q.X.R; for (const s of SIDES) { F.box([s * 1.8, 0.1, 0], [0.26, 0.2, 1.4], tar, 0, 0.03); F.box([s * 1.8, 1.36, 0], [0.2, 2.5, 0.2], oak, 0, 0.03); for (const v of SIDES) F.beam([s * 1.8, 0.16, v * 0.55], [s * 1.8, 0.95, v * 0.06], 0.12, 0.12, oak); }
    for (const Y of [2.5, 1.6]) { F.box([0, Y, 0], [3.8, 0.13, 0.17], oak, 0, 0.02); for (let i = 0; i < 12; i++) { if (R() < 0.2) continue; const u = (i / 11 - 0.5) * 3.2, l = R(0.5, 0.78), [a, b, d] = F.world([u, Y - 0.14, R(-0.05, 0.05)]); F.rod([u, Y + 0.08, 0.1], [u, Y - 0.18, 0.02], 0.014, yarn, 4); q.X.strand([0, 0.3, 0.7, 0.95, 1].map((t) => [a, b - l * t, d]), (t) => 0.035 + 0.055 * t ** 0.7 * (t > 0.96 ? 0.4 : 1), 0.12, 7); } }
    for (const v of SIDES) F.box([0, 0.26, v * 0.38], [2.8, 0.46, 0.06], bronze, 0, 0.02); for (const s of SIDES) F.box([s * 1.4, 0.26, 0], [0.06, 0.46, 0.8], bronze, 0, 0.02); F.box([0, 0.05, 0], [2.8, 0.08, 0.76], tar, 0, 0); const [a, , b] = F.world([0, 0, 0]); mound(q, a, y + 0.36, b, 2.7, 0.7, 0.05, { yaw: F.yaw, heat: 0.3 }); const [e, , g] = F.world([0.4, 0, 0.42]); drip(q, e, y + 0.5, g, F.n, 1.4, { drop: 0.42, near: true, out: 0.04, deep: 0.1 });
  },
};
export { verdigris, cast, old_red };
