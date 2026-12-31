// The great seal press, from sheet 04 of The Citadel: two cast iron cheeks, a brass screw that carries the platen, a train of gears that
// drives it through cranks and a rocking shaft, and the one marked sheet of the realm on its bed. The same machine without its cranes is
// the small proof press. Local axes: see rig() in press-parts.js. Across +-12, deep +-7, up to 20.
import { INK } from './materials.js';
import { pick, TAU } from './bench.js';
import { KIT, cluster, inkwell } from './kit.js';
import { rig, plate, bolts, gear, meshing, wheel, thread, link, chain, lattice, moving, arc, mirrored, inward, IRON, STEEL, BRIGHT, RUSTY, BLACK, BRASS, BRONZE, GILT, WET, TALLOW } from './press-parts.js';
import { mine, steam } from './press-stuff.js';

const { sin, cos, atan2, acos, hypot, min, max, abs, PI } = Math;
const S2 = [-1, 1], WOOD = ['walnut', INK.oak], DARKWOOD = ['walnut', INK.umber];

/* ---------- how it works ---------- */
// All of the works stand 1.2 m behind the middle of the plinth. Main gear (40) drives the crank gear (24). Its pin pushes a rod, the rod
// rocks the shaft over the cheeks, and the shaft lowers the screw. The screw turns once for every LEAD metres it sinks.
const B = -1.2, MAIN = { y: 3.75, r: 2.3, n: 40 }, CRANK = { y: 7.43, r: 1.38, n: 24, pin: 0.82 }, ROCK = { y: 11.9, arm: 1.38 }, ROD = 4.67, STROKE = 1.75, LEAD = 0.84, SPEED = 0.46;
const crank = (t) => -t * SPEED * (MAIN.n / CRANK.n) + 0.6; // the angle of the crank pin, from the front towards up
function rocker(t) { const a = crank(t), z = CRANK.pin * cos(a), y = CRANK.y + CRANK.pin * sin(a) - ROCK.y, d = hypot(z, y), base = atan2(y, z), k = acos(max(-1, min(1, (d * d + ROCK.arm ** 2 - ROD ** 2) / (2 * d * ROCK.arm)))); return base + k; }
const period = TAU / (SPEED * (MAIN.n / CRANK.n)), [LOW, HIGH] = Array.from({ length: 240 }, (_, i) => rocker((i / 240) * period)).reduce(([a, b], v) => [min(a, v), max(b, v)], [9, -9]);
const rise = (t) => { const s = (rocker(t) - LOW) / (HIGH - LOW); return STROKE * s; }; // 0 when it prints
const strike = (() => { let b = 0, v = 9; for (let i = 0; i < 400; i++) { const t = (i / 400) * period, r = rise(t); if (r < v) { v = r; b = t; } } return b; })();

/* ---------- castings ---------- */
const CHEEK = mirrored([[4, 0.95], [4, 1.5], [3.35, 1.72], [2.9, 2.5], [2.5, 3.7], [2.12, 5.2], [1.9, 7], [1.86, 8.5], [2.05, 9.1], [2.42, 9.45], [2.5, 9.8], [2.5, 10.5], [2.3, 10.95], [1.75, 11.25], [1.15, 11.4], [1, 11.75], [0.92, 12.25], [0.6, 12.72], [0.2, 12.88]]);
const SUNK = mirrored([[3.0, 1.72], [2.5, 2.6], [2.12, 3.8], [1.76, 5.3], [1.56, 7], [1.52, 8.7], [1.2, 9.2]]); // the panel between its raised edges
const ARCHED = (w, y0, y1) => [[-w, y0], [w, y0], ...arc(0, y1 - w, w, 0, 180, 10)];
function cheeks(R, fine) {
  const { k } = R; for (const s of S2) {
    const F = R.side(4.6 * s, B), low = ARCHED(1.35, 2.15, 5.1), high = ARCHED(0.92, 5.9, 8.7); plate(k, F, CHEEK, [SUNK], 1.0, IRON, { bevel: 0.09 }); plate(k, F, inward(SUNK, -0.02), [low, high], 0.56, RUSTY, { bevel: 0.03 });
    for (const P of [low, high]) plate(k, F, inward(P, -0.17), [P], 0.74, IRON, { bevel: 0.05 }); // lips round the openings
    plate(k, R.side(4.6 * s, B), [[-4.25, 0.95], [4.25, 0.95], [4.25, 1.28], [-4.25, 1.28]], [], 1.5, IRON, { bevel: 0.07 });
    for (const w of S2) { if (!fine && w * s < 0) continue; for (const z of [-3.85, -3.3, 3.3, 3.85]) R.rivet([4.6 * s + w * 0.62, 1.29, B + z], [0, 1, 0], 0.13, STEEL); for (const [z, y] of [[-2.05, 10.1], [2.05, 10.1]]) { R.pin([4.6 * s, y, B + z], [4.6 * s + w * 0.68, y, B + z], [[0, 0], [0.4, 0.6], [0.4, 0.8], [0.34, 0.86], [0.3, 0.86], [0.26, 1], [0, 1]], BRONZE, { n: 16 }); R.rivet([4.6 * s + w * 0.67, y, B + z], [w, 0, 0], 0.13, STEEL); }
      for (const q of S2) for (let i = 0; i < 9; i++) { const y = 2.6 + i * 0.82, e = y < 3.7 ? 2.9 - (y - 2.5) * 0.33 : y < 5.2 ? 2.5 - (y - 3.7) * 0.25 : 2.12 - (y - 5.2) * 0.11; R.rivet([4.6 * s + w * 0.5, y, B + q * (e - 0.17)], [w, 0, 0], 0.062, STEEL); }
      R.pin([4.6 * s + w * 0.45, ROCK.y, B], [4.6 * s + w * 0.8, ROCK.y, B], [[0, 0], [0.72, 0], [0.72, 0.5], [0.62, 0.62], [0.5, 1], [0, 1]], BRASS, { n: 20 }); }
    for (const f of S2) { const E = [[2.62, 3.32], [2.29, 4.5], [2.02, 6.1], [1.88, 7.75], [1.95, 8.95]], G = (i, o) => [4.6 * s, E[i][1], B + f * (E[i][0] + o)]; for (const x of S2) { const P = E.map(([z, y]) => [4.6 * s + x * 0.33, y, B + f * (z + 0.05)]); for (let i = 1; i < P.length; i++) R.bar(P[i - 1], P[i], 0.13, 0.14, IRON); } for (let i = 1; i < E.length; i++) R.bar(G(i - 1, 0), G(i, 0), 0.5, 0.05, RUSTY); if (fine) for (let i = 0; i < E.length; i++) { R.bar([4.6 * s - 0.4, E[i][1], B + f * (E[i][0] + 0.06)], [4.6 * s + 0.4, E[i][1], B + f * (E[i][0] + 0.06)], 0.16, 0.2, i % 2 ? BRONZE : IRON); for (const x of S2) R.rivet([4.6 * s + x * 0.33, E[i][1], B + f * (E[i][0] + 0.13)], [0, 0, f], 0.075); }
      R.box(4.6 * s, B + f * 2.53, 0.66, 0.1, 9.75, 0.8, RUSTY); for (const x of S2) for (const y of [9.72, 10.58]) R.rivet([4.6 * s + x * 0.4, y, B + f * 2.51], [0, 0, f], 0.085); }
    // the guides in which the moving beam slides, rubbed bright
    for (const z of S2) { R.box(4.03 * s, B + z * 0.62, 0.2, 0.3, 3.7, 5.9, BRIGHT); R.box(4.0 * s, B + z * 0.84, 0.3, 0.16, 3.6, 6.1, IRON); }
  }
}
// a beam from cheek to cheek with a belly in its middle. h: at its ends and in the middle
const bellied = (w, y0, y1, lo, hi, m = 1.25) => mirrored([[m * 0.55, lo], [m, lo + 0.06], [m + 0.5, y0 - 0.02], [w - 0.7, y0], [w, y0 - 0.12], [w, y1 + 0.12], [w - 0.7, y1], [m + 0.5, y1 + 0.02], [m, hi - 0.06], [m * 0.55, hi]]);
function beam(R, z, w, y0, y1, lo, hi, d, dress = true) {
  const { k } = R, F = R.front(z), out = bellied(w, y0, y1, lo, hi), my = (y0 + y1) / 2; plate(k, F, out, [], d, IRON, { bevel: 0.07 });
  if (!dress) return; for (const s of S2) { const G = (u, v, q) => F(u, v, q * s); for (const e of S2) { const p = [[1.85, y0 + 0.25], [w - 0.85, y0 + 0.27], [w - 0.85, y1 - 0.27], [1.85, y1 - 0.25]].map(([x, y]) => [x * e, y]); plate(k, (u, v, q) => G(u, v, d / 2 + q), inward(e > 0 ? p : p.slice().reverse(), -0.1), [p], 0.09, IRON, { bevel: 0.03, back: false }); plate(k, (u, v, q) => G(u, v, d / 2 + q), p, [], 0.02, RUSTY, { bevel: 0.004, back: false }); for (const y of [y0 + 0.16, y1 - 0.16]) R.rivet([e * (w - 0.35), y, z + (s * d) / 2], [0, 0, s], 0.1); }
    for (const x of [-0.72, 0.72]) for (const y of [my - 0.36, my + 0.36]) R.rivet([x, y, z + (s * d) / 2], [0, 0, s], 0.12); }
}
function crown(R, cranes) {
  const { k } = R, z0 = B; // the yoke over the cheeks, front and back, then the two square masts
  for (const z of [1.0, -1.0]) { plate(k, R.front(z0 + z), mirrored([[1.3, 12.2], [2.2, 12.05], [3.4, 11.45], [4.0, 10.6], [5.05, 10.6], [5.05, 11.3], [4.6, 11.75], [3.95, 12.2], [3.35, 13.0], [3.0, 13.75], [1.3, 13.75]]), [mirrored([[1.0, 12.55], [2.2, 12.5], [2.75, 12.6], [2.5, 13.35], [1.0, 13.35]])], 0.5, IRON, { bevel: 0.07 }); for (const s of S2) for (const [x, y] of [[4.7, 10.95], [4.3, 11.45], [2.85, 13.5], [2.95, 12.9]]) R.rivet([s * x, y, z0 + z + 0.25 * Math.sign(z)], [0, 0, Math.sign(z)], 0.1); }
  R.box(0, z0, 6.3, 2.6, 13.72, 0.3, IRON); for (const x of S2) for (const z of [-0.95, 0.95]) R.box(2.15 * x, z0 + z, 1.7, 0.3, 14.02, 0.24, BRONZE);
  // the ring gear on the crown that turns the screw, and the pinion that drives it from behind
  const top = cranes ? 19.35 : 14.6; if (!cranes) return;
  for (const s of S2) {
    const x = 2.15 * s; R.box(x, z0, 1.12, 1.3, 14, top - 14, IRON); for (const f of S2) { R.box(x, z0 + f * 0.63, 0.66, 0.1, 14.7, top - 15.4, RUSTY); for (const e of S2) R.box(x + e * 0.45, z0 + f * 0.64, 0.17, 0.14, 14.25, top - 14.55, IRON); for (let i = 0; i < 9; i++) for (const e of S2) R.rivet([x + e * 0.45, 14.5 + i * 0.56, z0 + f * 0.71], [0, 0, f], 0.058); R.box(x + f * 0.555, z0, 0.1, 0.8, 14.6, top - 15.3, RUSTY); }
    KIT.lamp && R.box(x, z0, 1.36, 1.54, 13.98, 0.32, BRONZE); R.box(x, z0, 1.3, 1.48, top - 0.1, 0.22, IRON); R.box(x, z0, 1.52, 1.7, top + 0.12, 0.3, BRONZE); R.box(x, z0, 1.2, 1.36, top + 0.42, 0.12, IRON);
    // the crane arm: a girder that narrows to a sheave, a fire bowl on its chain, a stay to the head of the mast
    const tip = [10.55, 17.75], P = (a, b) => [a * s, b]; for (const z of [-0.34, 0.34]) lattice(R, P(2.7, 14.6), P(2.7, 16.6), P(...tip), P(tip[0], tip[1] + 0.12), 6, z0 + z, 0.24); for (let i = 0; i < 6; i++) { const t = (i + 0.5) / 6; for (const [y0, y1] of [[14.75, tip[1]], [16.5, tip[1] + 0.1]]) R.bar([s * (2.7 + 7.85 * t), y0 + (y1 - y0) * t, z0 - 0.34], [s * (2.7 + 7.85 * t), y0 + (y1 - y0) * t, z0 + 0.34], 0.1, 0.12, IRON); }
    R.box(2.78 * s, z0, 0.14, 1.1, 14.5, 2.3, BRONZE); wheel(k, R.front(z0, tip[0] * s, tip[1]), { r: 0.56, w: 0.26, c: STEEL, spokes: 5 }); R.pin([tip[0] * s, tip[1], z0 - 0.55], [tip[0] * s, tip[1], z0 + 0.55], 0.13, BRASS);
    chain(R, [tip[0] * s, tip[1] + 0.56, z0], [2.75 * s, top - 0.55, z0], { sag: 0.45, s: 0.3 }); chain(R, [(tip[0] + 0.54) * s, tip[1], z0], [(tip[0] + 0.54) * s, 11.95, z0], { s: 0.36 }); chain(R, [2.7 * s, top - 0.7, z0 + 0.5], [6.2 * s, 16.55, z0 + 0.4], { sag: 1.1, s: 0.3 }); bowl(R, (tip[0] + 0.54) * s, z0, 10.55);
  }
  R.pin([-1.62, 16.75, z0], [1.62, 16.75, z0], 0.13, STEEL); R.box(0, z0 - 0.35, 0.34, 0.24, 16.2, 1.1, BRONZE);
}
// a bowl of candles on three chains. y: its rim
export function bowl(R, x, z, y, r = 0.85, weight = 1) { const n = 3; R.lathe(x, z, y, [[0, -0.62], [r * 0.1, -0.6], [r * 0.16, -0.5], [r * 0.12, -0.44], [r * 0.6, -0.36], [r * 0.95, -0.1], [r * 1.06, 0], [r * 1.06, 0.07], [r * 0.93, 0.07], [r * 0.86, -0.06], [0, -0.16]], BRASS, { n: 20 }); for (let i = 0; i < n; i++) { const t = (i / n) * TAU + 0.5; chain(R, [x + r * cos(t), y, z + r * sin(t)], [x + 0.06 * cos(t), y + 1.35, z + 0.06 * sin(t)], { s: 0.22, thick: 0.02 }); } R.lathe(x, z, y + 1.33, [[0.09, 0], [0.13, 0.05], [0.05, 0.14], [0, 0.16]], BRASS, { n: 10 }); cluster(R.k, R.q(x, z), R.a, R.Y(y - 0.1), [[0, 0, 0.55, 0.12], [-0.38, 0.12, 0.36, 0.1], [0.36, -0.14, 0.42, 0.11], [0.05, 0.42, 0.26, 0.1], [-0.12, -0.42, 0.32, 0.09]].map((v) => v.map((q) => q * R.m * r))); void weight; }

/* ---------- the train ---------- */
function train(R, live) {
  const { k } = R, run = (pivot, w, draw) => (live ? moving(R, pivot, [-1, 0, 0], { angle: w }, draw) : draw()), X = 6.1, wheels = (z, y, o, w) => { for (const s of S2) gear(k, R.side(X * s, z, y), { w, ...o }); };
  const a2 = meshing(PI / 2, MAIN.n, 0, CRANK.n), D = [B - 3.88, 2.68], phi = atan2(D[1] - MAIN.y, D[0] - B), back = { r: 1.725, n: 30 };
  run([0, MAIN.y, B], (t) => t * SPEED, () => { wheels(B, MAIN.y, { r: MAIN.r, n: MAIN.n, turn: 0, c: IRON, spokes: 6, hub: 0.2 }, 0.72); R.pin([-7.9, MAIN.y, B], [7.9, MAIN.y, B], 0.27, STEEL, { n: 16 }); for (const s of S2) R.pin([s * 7.86, MAIN.y, B], [s * 8.12, MAIN.y, B], [[0, 0], [0.36, 0], [0.4, 0.4], [0.2, 0.9], [0, 1]], BRASS); });
  run([0, CRANK.y, B], (t) => -(t * SPEED * MAIN.n) / CRANK.n, () => { wheels(B, CRANK.y, { r: CRANK.r, n: CRANK.n, turn: a2, c: RUSTY, spokes: 5, hub: 0.26, rim: 2 }, 0.84); R.pin([-6.95, CRANK.y, B], [6.95, CRANK.y, B], 0.21, STEEL); const a = crank(0); for (const s of S2) { R.pin([s * 6.7, CRANK.y, B], [s * 6.95, CRANK.y, B], [[0, 0], [1.08, 0], [1.12, 0.3], [1.12, 0.7], [1.08, 1], [0, 1]], IRON, { n: 28 }); R.pin([s * 6.9, CRANK.y + CRANK.pin * sin(a), B + CRANK.pin * cos(a)], [s * 7.42, CRANK.y + CRANK.pin * sin(a), B + CRANK.pin * cos(a)], 0.17, BRIGHT); for (let i = 1; i < 6; i++) { const u = a + (i / 6) * TAU; R.rivet([s * 6.96, CRANK.y + 0.82 * sin(u), B + 0.82 * cos(u)], [s, 0, 0], 0.075); } } });
  run([0, D[1], D[0]], (t) => -(t * SPEED * MAIN.n) / back.n, () => { wheels(D[0], D[1], { ...back, turn: meshing(phi, MAIN.n, 0, back.n), c: BRONZE, spokes: 6, hub: 0.22 }, 0.6); R.pin([-7.6, D[1], D[0]], [7.6, D[1], D[0]], 0.2, STEEL); for (const s of S2) wheel(k, R.side(s * 7.2, D[0], D[1]), { r: 0.95, w: 0.34, c: IRON, spokes: 5 }); });
  // the connecting rods and the shaft they rock
  const pinAt = (t) => { const a = crank(t); return [B + CRANK.pin * cos(a), CRANK.y + CRANK.pin * sin(a)]; }, eye = (t) => { const a = rocker(t); return [B + ROCK.arm * cos(a), ROCK.y + ROCK.arm * sin(a)]; }, lean = (t) => { const p = pinAt(t), q = eye(t); return atan2(q[1] - p[1], q[0] - p[0]); }, p0 = pinAt(0), q0 = eye(0);
  const rods = () => { for (const s of S2) link(R, [s * 7.22, p0[1], p0[0]], [s * 7.22, q0[1], q0[0]], 0.3, 0.2, STEEL, BRASS); };
  if (live) { rodsMove(R, [0, p0[1], p0[0]], (t) => lean(t) - lean(0), (t) => { const p = pinAt(t); return [0, p[1] - p0[1], p[0] - p0[0]]; }, rods); } else rods();
  run([0, ROCK.y, B], (t) => rocker(t) - rocker(0), () => { R.pin([-7.75, ROCK.y, B], [7.75, ROCK.y, B], 0.24, BRIGHT, { n: 16 }); for (const s of S2) { link(R, [s * 7.22 - 0, ROCK.y, B], [s * 7.22, q0[1], q0[0]], 0.4, 0.26, IRON, BRASS); R.pin([s * 7.4, ROCK.y, B], [s * 8.0, ROCK.y, B], [[0, 0], [0.42, 0], [0.42, 0.3], [0.3, 0.4], [0.3, 0.7], [0.36, 0.75], [0.3, 1], [0, 1]], BRASS, { n: 16 }); } R.pin([-1.1, ROCK.y, B], [1.1, ROCK.y, B], 0.01, STEEL); });
}
function rodsMove(R, pivot, angle, offset, draw) { const from = R.k.c.motions.length; moving(R, pivot, [-1, 0, 0], { angle }, draw); const m = R.k.c.motions[from]; if (!m) return; const turn = m.animate; m.animate = (q, t) => { turn(q, t); const d = R.D(...offset(t)); q.mesh.position.x += d[0] * R.m; q.mesh.position.y += d[1] * R.m; q.mesh.position.z += d[2] * R.m; }; }
// what carries the ends of the shafts
function bearings(R) {
  const { k } = R; for (const s of S2) {
    const foot = (x, z, y, w, d) => { plate(k, R.side(x, z), mirrored([[w, 0.95], [w, 1.3], [w * 0.62, 1.55], [w * 0.5, y - 0.75], [w * 0.62, y - 0.42], [w * 0.62, y - 0.02]]).concat([]), [], d, IRON, { bevel: 0.06 }); plate(k, R.side(x, z), mirrored([[w * 0.62, y], [w * 0.62, y + 0.12], ...arc(0, y, w * 0.5, 14, 84, 6)]), [], d * 0.92, STEEL, { bevel: 0.05 }); for (const q of S2) { R.rivet([x, y + 0.13, z + q * w * 0.53], [0, 1, 0], 0.11, BRASS); for (const e of S2) R.rivet([x + (e * d) / 2, 1.12, z + q * w * 0.75], [e, 0, 0], 0.09); } R.box(x, z, d * 0.55, w * 0.34, 1.75, y - 2.9, RUSTY); };
    foot(7.45, B, MAIN.y, 1.35, 0.6); foot(5.3, B - 3.88, 2.68, 0.95, 0.44); R.box(5.2 * s * 0, 0, 0.01, 0.01, 0.96, 0.01, IRON);
    foot(-7.45 * 0 + 7.45 * -1, B, MAIN.y, 1.35, 0.6); foot(-5.3, B - 3.88, 2.68, 0.95, 0.44); break;
  }
  for (const s of S2) R.pin([s * 5.0, CRANK.y, B], [s * 5.6, CRANK.y, B], [[0, 0], [0.72, 0], [0.72, 0.4], [0.5, 0.6], [0.44, 1], [0, 1]], BRASS, { n: 18 }), R.pin([s * 5.0, MAIN.y, B], [s * 5.7, MAIN.y, B], [[0, 0], [0.95, 0], [0.95, 0.35], [0.66, 0.6], [0.5, 1], [0, 1]], BRONZE, { n: 20 });
}

/* ---------- the stamp ---------- */
function ram(R, live, drop) {
  const { k } = R, go = (o, draw) => (live ? moving(R, [0, 0, B], [0, -1, 0], o, draw) : draw()), y0 = 3.62; void drop;
  go({ shift: rise }, () => {
    // the platen: a slab with a spider of ribs that spreads the blow
    R.box(0, B, 6.3, 4.3, y0, 0.1, BLACK); plate(k, R.flat(y0 + 0.31, 0, B), [[-3.2, -2.2], [3.2, -2.2], [3.2, 2.2], [-3.2, 2.2]], [], 0.42, IRON, { bevel: 0.08 }); plate(k, R.flat(y0 + 0.58, 0, B), [[-2.95, -1.95], [2.95, -1.95], [2.95, 1.95], [-2.95, 1.95]], [[[-2.6, -1.6], [2.6, -1.6], [2.6, 1.6], [-2.6, 1.6]]], 0.14, RUSTY, { bevel: 0.04 });
    for (let i = 0; i < 8; i++) { const t = (i / 8) * TAU + TAU / 16, c = cos(t), s = sin(t), l = min(2.62 / abs(c), 1.68 / abs(s)), F = (u, v, w) => R.V(c * u - s * w, v, B + s * u + c * w); plate(k, F, [[0.3, y0 + 0.5], [l, y0 + 0.5], [l, y0 + 0.66], [1.1, y0 + 1.05], [0.62, y0 + 1.7], [0.3, y0 + 1.75]], [], 0.22, STEEL, { bevel: 0.035 }); }
    R.lathe(0, B, y0 + 0.5, [[1.15, 0], [1.15, 0.12], [0.8, 0.3], [0.66, 0.8], [0.74, 1.1], [0.74, 1.24], [0.52, 1.36], [0.5, 2.3]], STEEL, { n: 26 }); R.lathe(0, B, y0 + 1.8, [[0.6, 0], [0.66, 0.06], [0.66, 0.2], [0.6, 0.26], [0.5, 0.26]], BRASS, { n: 26 });
    beam(R, B, 3.88, 6.1, 7.0, 5.86, 7.3, 1.1); for (const s of S2) { R.box(3.86 * s, B, 0.16, 1.34, 6.0, 1.1, BRASS); for (const z of [-0.8, 0.8]) R.tube([[2.5 * s, y0 + 0.55, B + z * 1.7], [2.5 * s, 6.1, B + z * 0.25]], 0.13, BRIGHT, { n: 8 }); R.pin([2.5 * s, y0 + 0.5, B + 1.36], [2.5 * s, y0 + 0.82, B + 1.36], [[0, 0], [0.3, 0], [0.3, 0.6], [0.16, 1], [0, 1]], BRASS); R.pin([2.5 * s, y0 + 0.5, B - 1.36], [2.5 * s, y0 + 0.82, B - 1.36], [[0, 0], [0.3, 0], [0.3, 0.6], [0.16, 1], [0, 1]], BRASS); }
    R.lathe(0, B, 7.28, [[0.98, 0], [0.98, 0.16], [0.86, 0.24], [0.86, 0.44], [0.94, 0.5], [0.94, 0.66], [0.6, 0.72]], BRASS, { n: 28 }); for (let i = 0; i < 8; i++) { const t = (i / 8) * TAU; R.rivet([0.9 * cos(t), 7.44, B + 0.9 * sin(t)], [0, 1, 0], 0.075); }
    // threads of ink that have run from the edge of the plate
    for (let i = 0; i < 13; i++) { const u = pick(i, 7), x = -3 + 6 * u, l = 0.12 + 0.34 * pick(i, 2); R.tube([[x, y0 + 0.3, B + 2.225], [x, y0 + 0.3 - l * 0.6, B + 2.235], [x, y0 + 0.3 - l, B + 2.235]], (t) => 0.026 + 0.02 * t, WET, { n: 5 }); }
  });
  go({ shift: rise, angle: (t) => (TAU * rise(t)) / LEAD }, () => { thread(R, 0, B, 7.7, 13.05, 0.56, { lead: LEAD, starts: 2, depth: 0.13 }); R.lathe(0, B, 13.05, [[0.44, 0], [0.6, 0.02], [0.6, 0.3], [0.44, 0.34], [0.44, 0.44]], BRASS, { n: 20 }); R.box(0, B, 0.62, 0.62, 13.48, 0.7, STEEL); R.lathe(0, B, 14.16, [[0.36, 0], [0.42, 0.06], [0.2, 0.2], [0.12, 0.3], [0, 0.34]], BRASS, { n: 14 }); });
  // the nut in the upper beam does not move
  R.lathe(0, B, 9.12, [[0.6, 0], [1.02, 0], [1.08, 0.08], [1.08, 0.34], [0.98, 0.42]], BRASS, { n: 28 }); R.lathe(0, B, 11.3, [[1.05, 0], [1.05, 0.2], [0.92, 0.3], [0.9, 0.42], [0.6, 0.46], [0.58, 0.3]], BRASS, { n: 28 });
}
// the wheel on the crown that turns the screw: it rides on it, keyed, and stays where it is
function headgear(R, live) {
  const { k } = R, a = (t) => (TAU * rise(t)) / LEAD, ring = { r: 1.02, n: 24 }, small = { r: 0.425, n: 10 }, phi = -PI / 2, y = 12.45, go = (o, x, z, w, draw) => (live ? moving(R, [x, 0, z], [0, -1, 0], { angle: w }, draw) : draw()), z2 = B - ring.r - small.r;
  go(0, 0, B, a, () => gear(k, R.flat(y, 0, B), { ...ring, w: 0.34, c: BRONZE, boss: BRASS, spokes: 0, hub: 0.74, rim: 0.6 })); go(0, 0, z2, (t) => (-a(t) * ring.n) / small.n, () => { gear(k, R.flat(y, 0, z2), { ...small, w: 0.5, c: STEEL, boss: STEEL, spokes: 0, hub: 0.5, rim: 0.4, turn: meshing(phi, ring.n, 0, small.n), lip: false }); R.lathe(0, z2, 8.2, [[0.14, 0], [0.14, 4]], STEEL, { n: 10 }); });
  R.box(0, z2 - 0.1, 1.5, 0.9, 7.2, 1.2, IRON); R.box(0, z2 - 0.1, 1.7, 1.06, 7.05, 0.18, BRONZE); R.box(0, z2 - 0.1, 1.62, 1.0, 8.38, 0.14, BRONZE); for (const s of S2) for (const v of [7.45, 8.15]) R.rivet([s * 0.6, v, z2 - 0.56], [0, 0, -1], 0.07); R.box(0, z2 + 0.35, 0.5, 0.5, 9.6, 0.4, IRON); // its box, bolted to the beam behind
}

/* ---------- bed, rollers, paper ---------- */
const BED = 3.5, LIP = 7.45;
function bed(R, proof) {
  const { k } = R; R.box(0, B, 6.7, 5.4, 0.95, 0.5, IRON); plate(k, R.front(B, 0, 0), mirrored([[3.2, 1.45], [3.0, 1.9], [2.6, 2.3], [2.6, 2.6], [3.3, 3.05], [3.3, 3.38]]), [], 4.7, IRON, { bevel: 0.08 }); for (const s of S2) { for (const x of [-1.75, 0, 1.75]) plate(k, R.front(B + s * 2.36, x), [[-0.62, 1.7], [0.62, 1.7], [0.62, 2.3], [-0.62, 2.3]], [[[-0.5, 1.8], [0.5, 1.8], [0.5, 2.2], [-0.5, 2.2]]], 0.1, RUSTY, { bevel: 0.03 }); }
  R.box(0, B + 1.5, 6.1, 11.6, BED - 0.16, 0.12, STEEL); // the table the paper runs on
  for (const s of S2) { plate(k, R.side(3.3 * s, B), [[-4.6, 2.82], [6.2, 2.82], [7.0, 2.95], [7.25, 3.25], [7.1, 3.62], [6.7, 3.78], [-4.6, 3.78]], [], 0.42, WOOD, { bevel: 0.05 }); for (const y of [2.86, 3.66]) R.box(3.52 * s, B + 0.8, 0.05, 10.6, y, 0.12, BRASS); for (let i = 0; i < 11; i++) R.rivet([3.545 * s, 3.3, B - 4.2 + i * 1.05], [s, 0, 0], 0.075, BRASS); R.box(3.3 * s, B + 0.9, 0.3, 10.9, 3.77, 0.06, BRASS);
    R.pin([3.0 * s, 3.18, B + LIP], [3.72 * s, 3.18, B + LIP], [[0, 0], [0.3, 0], [0.3, 0.55], [0.44, 0.6], [0.44, 0.85], [0.24, 1], [0, 1]], BRASS, { n: 18 }); }
  // turned legs under the far end of the table
  for (const s of S2) { R.box(2.5 * s, B + 6.0, 1.15, 1.15, 0.95, 0.26, BRONZE); R.lathe(2.5 * s, B + 6.0, 1.21, [[0.46, 0], [0.5, 0.08], [0.3, 0.2], [0.22, 0.6], [0.3, 0.9], [0.38, 1.0], [0.28, 1.12], [0.46, 1.3], [0.5, 1.42]], WOOD, { n: 18 }); R.box(2.5 * s, B + 6.0, 1.05, 1.3, 2.62, 0.22, BRONZE); } R.box(0, B + 6.0, 6.2, 0.6, 2.68, 0.22, DARKWOOD); R.pin([-2.5, 1.7, B + 6.0], [2.5, 1.7, B + 6.0], 0.09, STEEL);
  void proof;
}
function rollers(R, live) {
  const { k } = R, form = [B + 3.12, 4.4, 0.62], up = [B + 3.98, 5.12, 0.5], top = [B + 3.2, 5.55, 0.4], v = 0.62, cyl = (z, y, r, c, w) => { const d = () => { R.pin([-3.05, y, z], [3.05, y, z], [[0, 0], [r * 0.94, 0], [r, 0.008], [r, 0.992], [r * 0.94, 1], [0, 1]], c, { n: 30 }); R.pin([-3.75, y, z], [3.75, y, z], 0.14, STEEL); for (const s of S2) { R.pin([s * 3.04, y, z], [s * 3.16, y, z], [[0, 0], [r * 0.98, 0], [r * 0.98, 0.6], [r * 0.5, 1], [0, 1]], BRASS, { n: 24 }); for (let i = 0; i < 5; i++) { const t = (i / 5) * TAU; R.rivet([s * 3.17, y + r * 0.7 * sin(t), z + r * 0.7 * cos(t)], [s, 0, 0], 0.05); } } }; if (live) moving(R, [0, y, z], [-1, 0, 0], { angle: w }, d); else d(); };
  // rollers that touch run at one speed over their skins and against each other
  cyl(...form, WET, (t) => (v * t) / form[2]); cyl(...up, ['ink', [0.012, 0.012, 0.017]], (t) => (-v * t) / up[2]); cyl(...top, BRONZE, (t) => (v * t) / top[2]);
  for (const s of S2) { plate(k, R.side(3.5 * s, B), [[2.3, 3.8], [4.6, 3.8], [4.5, 4.4], [4.62, 5.1], [4.42, 5.62], [3.9, 5.75], [3.7, 6.0], [3.2, 6.12], [2.72, 5.9], [2.62, 5.4], [2.36, 4.7]], [], 0.26, IRON, { bevel: 0.05 }); for (const [z, y] of [form, up, top]) R.pin([3.6 * s, y, z], [3.86 * s, y, z], [[0, 0], [0.27, 0], [0.27, 0.5], [0.2, 0.8], [0, 1]], BRASS, { n: 14 }); for (const z of [2.6, 4.3]) R.rivet([3.64 * s, 3.98, B + z], [s, 0, 0], 0.08); }
  R.tube([[-3.4, 6.35, B + 3.5], [3.4, 6.35, B + 3.5]], 0.09, BRASS, { n: 8 }); for (const s of S2) R.bar([3.42 * s, 5.8, B + 3.4], [3.42 * s, 6.4, B + 3.5], 0.12, 0.12, STEEL); R.box(0, B + 4.62, 6.3, 0.2, 4.72, 0.1, STEEL);
  for (let i = 0; i < 9; i++) { const x = -2.8 + 5.6 * pick(i, 3), l = 0.1 + 0.26 * pick(i, 8); R.tube([[x, 3.86, B + 3.2], [x, 3.86 - l * 0.5, B + 3.2], [x, max(3.55, 3.86 - l), B + 3.2]], (t) => 0.03 + 0.02 * t, WET, { n: 5 }); }
}
// The marked sheet lies on the bed from end to end, bends over the last roller and hangs
function paper(R) {
  const { k } = R, W = 2.5, y = BED + 0.02, r = 0.4, z1 = B + LIP, flat = z1 + 4.2 - B, path = []; for (let i = 0; i <= 26; i++) path.push([B - 4.2 + (flat * i) / 26, y + 0.02 * sin(i * 1.7), 0]); for (let i = 1; i <= 7; i++) { const t = (i / 7) * (PI / 2 + 0.12); path.push([z1 + r * sin(t), y - r + r * cos(t), 0]); } const e = path.at(-1); for (let i = 1; i <= 12; i++) { const t = i / 12; path.push([e[0] - 0.24 * t + 0.62 * t ** 5, e[1] - 1.75 * t + 0.34 * t ** 6, t]); }
  let L = 0; const run = path.map((q, i) => (i ? (L += hypot(q[0] - path[i - 1][0], q[1] - path[i - 1][1])) : 0)), n = 14, half = path.length - 1; mine(k);
  k.sheet(path.map(([z, h, t], i) => Array.from({ length: n + 1 }, (_, j) => { const s = j / n, x = (s - 0.5) * 2 * W, c = (s - 0.5) * 2; return R.V(x, h + 0.012 * sin(j * 2.1 + i * 0.6) + (z > B + 2.4 && t === 0 && z < z1 ? 0.03 * c * c : 0), z + t * (0.12 * sin(s * 7 + 1) + 0.1 * c * c)); })), ['marked', INK.paper.map((v) => v * 1.55)], { uv: (i, j) => [0.002 + (j / n) * 0.996, 0.002 + (run[i] / L) * 0.996], flip: false }); void half;
  R.pin([-3.0, 3.1, z1], [3.0, 3.1, z1], [[0, 0], [0.36, 0], [0.38, 0.01], [0.38, 0.99], [0.36, 1], [0, 1]], WOOD, { n: 22 });
}

/* ---------- its plinth and what stands about on it ---------- */
export const barrel = (R, x, z, y, s = 1, ink = false) => { const q = (r, h) => [r * s, h * s]; R.lathe(x, z, y, [q(0, 0), q(0.42, 0), q(0.45, 0.02), q(0.55, 0.42), q(0.57, 0.62), q(0.55, 0.82), q(0.45, 1.2), q(0.45, 1.24), q(0.38, 1.24), q(0.38, 1.16), q(0, 1.16)], WOOD, { n: 20, tone: (t, u) => 0.8 + 0.3 * abs(sin(u * PI * 11)) }); for (const [h, r] of [[0.12, 0.485], [0.38, 0.555], [0.84, 0.56], [1.08, 0.49]]) R.lathe(x, z, y + h * s, [q(r - 0.02, 0), q(r + 0.012, 0), q(r + 0.006, 0.08), q(r - 0.02, 0.08)], IRON, { n: 20 }); if (ink) R.lathe(x, z, y + 1.17 * s, [q(0.38, 0), q(0, 0.004)], WET, { n: 18 }); };
export function pipe(R, P, r = 0.42, c = BRONZE, ends = true) { const Q = [], n = 6; P.forEach((p, i) => { const a = P[i - 1], b = P[i + 1]; if (!a || !b) return Q.push(p); const u = [0, 1, 2].map((e) => a[e] - p[e]), v = [0, 1, 2].map((e) => b[e] - p[e]), lu = hypot(...u), lv = hypot(...v), d = min(r * 2.2, lu * 0.45, lv * 0.45); for (let j = 0; j <= n; j++) { const t = j / n; Q.push([0, 1, 2].map((e) => p[e] + (u[e] / lu) * d * (1 - t) ** 2 + (v[e] / lv) * d * t * t)); } }); R.tube(Q, r, c, { n: 14 }); const flange = (p, d) => { const l = hypot(...d), u = d.map((v) => v / l), at = (t) => p.map((v, e) => v + u[e] * t); R.pin(at(0), at(0.24), [[0, 0], [r * 1.42, 0], [r * 1.45, 0.2], [r * 1.45, 0.42], [r * 1.36, 0.5], [r * 1.45, 0.58], [r * 1.45, 0.8], [r * 1.42, 1], [0, 1]], IRON, { n: 16 }); }; if (ends) for (let i = 1; i < P.length; i++) { const d = [0, 1, 2].map((e) => P[i][e] - P[i - 1][e]), l = hypot(...d); if (l > r * 6) for (const t of [0.5]) flange(P[i - 1].map((v, e) => v + d[e] * t), d); } }
export const railing = (R, A, B2, y, h = 1.05) => { const { k } = R, l = hypot(B2[0] - A[0], B2[1] - A[1]), n = max(2, Math.round(l / 0.42)), P = (t, e) => [A[0] + (B2[0] - A[0]) * t, y + e, A[1] + (B2[1] - A[1]) * t]; R.bar(P(0, h), P(1, h), 0.2, 0.12, WOOD); R.bar(P(0, 0.1), P(1, 0.1), 0.14, 0.1, IRON); R.bar(P(0, h - 0.34), P(1, h - 0.34), 0.08, 0.06, IRON); for (let i = 0; i <= n; i++) { const p = P(i / n, 0); if (i % 5 === 0 || i === n) { R.box(p[0], p[2], 0.2, 0.2, y, h + 0.1, IRON); R.lathe(p[0], p[2], y + h + 0.1, [[0.09, 0], [0.13, 0.08], [0.05, 0.16], [0, 0.2]], BRASS, { n: 10 }); } else R.tube([P(i / n, 0.1), P(i / n, h - 0.32)], 0.034, IRON, { n: 5, cap: false }); if (i < n) { const a = P(i / n, h - 0.36), b = P((i + 1) / n, h - 0.36), m = P((i + 0.5) / n, h - 0.12); R.tube([a, m, b], 0.026, IRON, { n: 4, cap: false }); } } void k; };
function plinth(R) {
  const { k } = R, S = ['stone', INK.stone], tread = ['iron', [0.17, 0.155, 0.14]];
  plate(k, R.flat(0.27), [[-12, -7], [12, -7], [12, 7], [-12, 7]], [], 0.54, S, { bevel: 0.1 }); plate(k, R.flat(0.74), [[-11.7, -6.75], [11.7, -6.75], [11.7, 6.75], [-11.7, 6.75]], [], 0.42, IRON, { bevel: 0.06 }); for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { const x = -10.05 + i * 2.87, z = -4.9 + j * 3.27; if (abs(x) < 5 && z > -4) continue; R.box(x, z, 2.7, 3.1, 0.9, 0.055 + 0.012 * pick(i, j), tread); for (const a of S2) for (const b of S2) R.rivet([x + a * 1.2, 0.96, z + b * 1.4], [0, 1, 0], 0.06); }
  for (const s of S2) for (let i = 0; i < 15; i++) R.rivet([-11.2 + i * 1.6, 0.74, s * 6.75], [0, 0, s], 0.085, STEEL);
}
function fittings(R) {
  const { k } = R, y = 0.955; for (const s of S2) { railing(R, [11.5 * s, -6.5], [11.5 * s, 6.5], y); railing(R, [11.5 * s, 6.5], [4.4 * s, 6.5], y); }
  railing(R, [-11.5, -6.5], [11.5, -6.5], y); // pipes that bring the steam and take the ink away
  for (const s of S2) { pipe(R, [[9.9 * s, y, -5.2], [9.9 * s, 4.4, -5.2], [8.6 * s, 4.4, -5.2], [5.6 * s, 4.4, -6.0]], 0.34); pipe(R, [[10.6 * s, y, -3.4], [10.6 * s, 2.5, -3.4], [12.6 * s, 2.5, -3.4], [12.6 * s, -5.6, -3.4]], 0.44, BRONZE); pipe(R, [[10.6 * s, y, -2.0], [10.6 * s, 2.2, -2.0], [12.6 * s, 2.2, -2.0], [12.6 * s, -5.6, -2.0]], 0.3, BRONZE); R.pin([9.9 * s, 3.1, -4.86], [9.9 * s, 3.1, -4.4], 0.08, STEEL); wheel(k, R.front(-4.35, 9.9 * s, 3.1), { r: 0.42, w: 0.09, c: ['lacquer', INK.red], spokes: 5 }); }
  // counterweights behind, on their chains
  // left: ink. An open tub, its ladle, barrels, brayers in a rack
  R.lathe(-9.5, 3.4, y, [[0, 0], [1.15, 0], [1.2, 0.06], [1.32, 0.5], [1.32, 1.15], [1.42, 1.2], [1.42, 1.32], [1.24, 1.32], [1.18, 1.16], [0, 1.16]], IRON, { n: 28 }); R.lathe(-9.5, 3.4, y + 1.17, [[1.2, 0], [0, 0.004]], WET, { n: 24 }); for (let i = 0; i < 9; i++) { const t = pick(i, 5) * TAU, l = 0.3 + 0.8 * pick(i, 6); R.tube([1.43, 1.45, 1.43, 1.36].map((r, j) => [-9.5 + r * cos(t), y + 1.33 - [0, 0.12, l * 0.6, l][j], 3.4 + r * sin(t)]), (u) => 0.05 - 0.02 * u, WET, { n: 5 }); } R.tube([[-9.9, y + 1.0, 3.2], [-8.9, y + 2.3, 4.2]], 0.045, WOOD, { n: 6 });
  barrel(R, -8.0, 5.3, y, 1.05); barrel(R, -6.8, 5.45, y, 0.92, true); barrel(R, -10.7, 5.6, y, 0.95); barrel(R, -7.6, 5.3, y + 1.3, 0.8);
  for (let i = 0; i < 3; i++) { const x = -10.95, z = 0.9 - i * 0.62; R.pin([x, y + 0.5, z], [x + 1.9, y + 0.62, z], [[0, 0], [0.07, 0], [0.07, 0.2], [0.24, 0.2], [0.24, 0.8], [0.07, 0.8], [0.07, 1], [0, 1]], i === 1 ? WET : BRONZE, { n: 14 }); } for (const x of [-10.8, -9.3]) R.box(x, 0.28, 0.12, 2.0, y, 0.42, WOOD);
  // right: paper. Struck sheets as they came off, bales waiting, a stool with candles
  const q = (x, z) => R.q(x, z); KIT.stack(k, q(9.2, 4.9), R.a + 0.1, 2.1, 1.7, true, R.Y(y)); KIT.stack(k, q(7.0, 5.0), R.a - 0.16, 1.8, 0.95, true, R.Y(y)); KIT.stack(k, q(10.4, 2.6), R.a + 1.5, 1.7, 1.2, true, R.Y(y)); for (let i = 0; i < 9; i++) k.lying(q(5.6 + 5 * pick(i, 1), 2.2 + 3.6 * pick(i, 2)), R.a + pick(i, 3) * 6, R.Y(y + 0.02), 0.95, i % 3 ? 'struck' : 'blank', i * 3.1);
  R.box(8.6, 1.4, 1.0, 1.0, y, 0.82, WOOD); R.box(8.6, 1.4, 1.16, 1.16, y + 0.82, 0.1, DARKWOOD); cluster(k, q(8.6, 1.4), 0.3, R.Y(y + 0.92), [[0, 0, 0.6, 0.12], [-0.3, 0.16, 0.36, 0.1], [0.28, 0.2, 0.44, 0.1], [0.1, -0.3, 0.26, 0.09]]); cluster(k, q(-6.0, 5.9), 0.3, R.Y(y), [[0, 0, 0.7, 0.13], [-0.36, 0.1, 0.4, 0.11], [0.32, 0.12, 0.52, 0.1]]); cluster(k, q(5.3, 5.9), 1.3, R.Y(y), [[0, 0, 0.5, 0.12], [-0.33, -0.1, 0.62, 0.11], [0.3, 0.16, 0.3, 0.1]]); inkwell(k, q(7.5, 1.6), R.Y(y), 0.4, 3); void TALLOW; void GILT;
  R.box(4.3, 5.9, 0.9, 0.55, y, 0.42, RUSTY); R.box(4.3, 5.9, 0.96, 0.6, y + 0.42, 0.07, IRON); R.tube([[4.0, y + 0.49, 5.9], [4.0, y + 0.7, 5.9], [4.6, y + 0.7, 5.9], [4.6, y + 0.49, 5.9]], 0.03, STEEL, { n: 6 });
}
function weights(R, live) { const { k } = R, z = B - 2.95; for (const s of S2) for (const e of S2) R.tube([[2.9 * s + e * 0.28, 1.4, z], [2.9 * s + e * 0.28, 11.2, z]], 0.05, BRIGHT, { n: 6 }); const w = () => { for (const s of S2) { plate(k, R.front(z, 2.9 * s), [[-0.55, 5.2], [0.55, 5.2], [0.62, 5.4], [0.62, 6.7], [0.42, 7.0], [-0.42, 7.0], [-0.62, 6.7], [-0.62, 5.4]], [], 0.6, IRON, { bevel: 0.07 }); for (const y of [5.6, 6.45]) R.box(2.9 * s, z, 1.3, 0.68, y, 0.12, BRONZE); chain(R, [2.9 * s, 7.0, z], [2.9 * s, 10.0, z], { s: 0.3 }); } }; if (live) moving(R, [0, 0, z], [0, 1, 0], { shift: (t) => -0.8 * (rise(t) - STROKE / 2) }, w); else w(); for (const s of S2) { R.box(2.9 * s, z + 0.12, 1.3, 1.0, 11.1, 0.35, IRON); wheel(k, R.side(2.9 * s, z, 10.75), { r: 0.42, w: 0.3, c: STEEL, spokes: 4 }); R.box(2.9 * s, z, 0.9, 0.5, 1.0, 0.5, IRON); } }

// The whole machine at p, its front to a. proof: the small one of The Warrant
export function sealPress(k, p, a, m = 1, proof = false) {
  mine(k); const R = rig(k, p, a, m), live = true;
  KIT.foot(k, p, 24 * m, 14 * m, a); k.hero(proof ? 'proof-press' : 'seal-press', -a, () => {
    plinth(R); cheeks(R, !proof); beam(R, B + 0.0, 4.15, 9.65, 10.75, 9.35, 11.3, 1.7); beam(R, B - 2.1, 4.2, 1.5, 2.6, 1.4, 2.7, 0.7, false); crown(R, !proof); bearings(R); train(R, live); ram(R, live); headgear(R, live); bed(R, proof); rollers(R, live); paper(R); weights(R, live); if (!proof) { fittings(R); const g = { r: 1.02, n: 20 }; moving(R, [0, 16.75, B], [0, 0, 1], { angle: (t) => (rocker(t) - LOW) * 1.6 }, () => gear(k, R.front(B + 0.25, 0, 16.75), { ...g, w: 0.3, c: IRON, spokes: 5, hub: 0.3, boss: BRASS })); }
  });
  if (!proof) for (const [x, y, z, w] of [[-6.4, 4.2, 6.2, 1.25], [6.4, 4.2, 6.2, 1.25], [0, 8.5, 5.4, 1.1], [-9.6, 9.6, 1.5, 0.9], [9.6, 9.6, 1.5, 0.9], [0, 16.6, 3.4, 1.3]]) k.c.w.lamps?.push([...R.V(x, y, z), w, k.y, 0xffb878, 11]);
  const at = (x, y, z) => R.V(x, y, z), beat = period, f = 1 - strike / period; steam(k, [...S2.flatMap((s) => [0, 0.12].map((d, i) => [...at(3.6 * s, 3.9, B + 2.6 - i), 1.05 * m, f - 0.02 - d * 0.4, beat, 0.8])), ...(proof ? [] : S2.flatMap((s) => [0, 0.33, 0.66].map((d) => [...at(9.9 * s, 4.7, -5.2), 1.25 * m, d + 0.1 * s, 0, 1]))), ...(proof ? [] : S2.map((s) => [...at(6.9 * s, 2.0, B + 3.2), 1.3 * m, f - 0.05, beat, 0.6]))]);
}
void bolts;
