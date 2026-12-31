// The great seal press, from sheet 04 of The Citadel: two cast iron cheeks, a brass screw that carries the platen, a train of gears that
// drives it through cranks and a rocking shaft, and the one marked sheet of the realm on its bed. The same machine without its cranes is
// the small proof press. Local axes: see rig() in press-parts.js. Across +-12, deep +-7, up to 20.
import { INK } from './materials.js';
import { pick, TAU } from './bench.js';
import { KIT, cluster, inkwell } from './kit.js';
import { rig, plate, bolts, gear, meshing, wheel, thread, link, chain, lattice, moving, arc, mirrored, inward, IRON, STEEL, BRIGHT, RUSTY, BLACK, BRASS, BRONZE, GILT, WET, TALLOW } from './press-parts.js';
import { steam, feeding, fires } from './press-stuff.js';
import { sconce } from './press-court.js';

const { sin, cos, atan2, acos, hypot, min, max, abs, PI } = Math;
const S2 = [-1, 1], WOOD = ['walnut', INK.oak], DARKWOOD = ['walnut', INK.umber];

/* ---------- how it works ---------- */
// No shaft crosses the ram. The main gear (40) stands outside each cheek on a stub of its own. A crank on its outer face lifts the moving
// beam by a rod to a trunnion that comes through the window of the cheek. The screw is steep: the beam spins it through the fixed nut, and
// it spins the flywheel before the masts. The gear over the main one (24) works the balance weights behind. Feet: a shaft at the back (20)
// joins the two sides. Machine units: the plinth is 24 by 14, the machine on it SIZE times as large.
const B = -0.58, MAIN = { y: 3.75, r: 2.3, n: 40, pin: 0.875 }, ROD = 3.675, LOW = MAIN.y - MAIN.pin + ROD, STROKE = 2 * MAIN.pin, LEAD = STROKE, SPEED = 0.62, BACK = 122 * PI / 180;
const NEXT = { r: 1.38, n: 24, pin: 0.6, z: B + 3.68 * cos(BACK), y: MAIN.y + 3.68 * sin(BACK) }, FEET = { r: 1.15, n: 20, z: B + 3.45 * cos(196 * PI / 180), y: MAIN.y + 3.45 * sin(196 * PI / 180) }, ROCK = { z: B - 2.05, y: 10.1, arm: 1.38, rod: 3.55, tip: 1.5 };
const main = (t) => t * SPEED - PI / 2 + 0.5, pinM = (t) => [B + MAIN.pin * cos(main(t)), MAIN.y + MAIN.pin * sin(main(t))], beamY = (t) => pinM(t)[1] + Math.sqrt(ROD ** 2 - (pinM(t)[0] - B) ** 2);
export const rise = (t) => beamY(t) - LOW; // 0 when it prints
export const turned = (t) => t * SPEED;
const period = TAU / SPEED, strike = -0.5 / SPEED;
const next = (t) => 0.6 - (t * SPEED * MAIN.n) / NEXT.n, pinN = (t) => [NEXT.z + NEXT.pin * cos(next(t)), NEXT.y + NEXT.pin * sin(next(t))];
function rocker(t) { const q = pinN(t), z = q[0] - ROCK.z, y = q[1] - ROCK.y, d = hypot(z, y); return atan2(y, z) - acos(max(-1, min(1, (d * d + ROCK.arm ** 2 - ROCK.rod ** 2) / (2 * d * ROCK.arm)))); }
const eyeN = (t) => [ROCK.z + ROCK.arm * cos(rocker(t)), ROCK.y + ROCK.arm * sin(rocker(t))], tipN = (t) => [ROCK.z + ROCK.tip * cos(rocker(t)), ROCK.y + ROCK.tip * sin(rocker(t))];
// The sheet is drawn out over the front roller while the platen is up, and drawn back under it to be struck. All rollers turn with it
const FEED = 1.45, feed = (t) => { const u = min(1, max(0, (rise(t) / STROKE - 0.3) / 0.66)); return FEED * u * u * (3 - 2 * u); };
// whatever hangs between two points that travel
function swing(R, live, A, C, draw) { const a = A(0), lean = (t) => { const p = A(t), q = C(t); return atan2(q[1] - p[1], q[0] - p[0]); }, l0 = lean(0); if (!live) return draw(); follow(R, [0, a[1], a[0]], (t) => lean(t) - l0, (t) => { const p = A(t); return [0, p[1] - a[1], p[0] - a[0]]; }, draw); }
function follow(R, pivot, angle, offset, draw) { const from = R.k.c.motions.length; moving(R, pivot, [-1, 0, 0], { angle }, draw); const m = R.k.c.motions[from]; if (!m) return; const turn = m.animate; m.animate = (q, t) => { turn(q, t); const d = R.D(...offset(t)); q.mesh.position.x += d[0] * R.m; q.mesh.position.y += d[1] * R.m; q.mesh.position.z += d[2] * R.m; }; }

/* ---------- castings ---------- */
const CHEEK = mirrored([[4, 0.95], [4, 1.5], [3.35, 1.72], [2.9, 2.5], [2.5, 3.7], [2.12, 5.2], [1.9, 7], [1.86, 8.5], [2.05, 9.1], [2.42, 9.45], [2.5, 9.8], [2.5, 10.5], [2.3, 10.95], [1.75, 11.25], [1.15, 11.4], [1, 11.75], [0.92, 12.25], [0.6, 12.72], [0.2, 12.88]]);
const SUNK = mirrored([[3.0, 1.72], [2.5, 2.6], [2.12, 3.8], [1.76, 5.3], [1.56, 7], [1.52, 8.7], [1.2, 9.2]]); // the panel between its raised edges
const ARCHED = (w, y0, y1) => [[-w, y0], [w, y0], ...arc(0, y1 - w, w, 0, 180, 10)];
function cheeks(R, fine) {
  const { k } = R; for (const s of S2) {
    const F = R.side(4.6 * s, B), high = ARCHED(0.92, 5.9, 8.7); plate(k, F, CHEEK, [SUNK], 1.0, IRON, { bevel: 0.09 }); plate(k, F, inward(SUNK, -0.02), [high], 0.56, RUSTY, { bevel: 0.03 });
    for (const P of [high]) plate(k, F, inward(P, -0.17), [P], 0.74, IRON, { bevel: 0.05 }); // lips round the openings
    plate(k, R.side(4.6 * s, B), [[-4.25, 0.95], [4.25, 0.95], [4.25, 1.28], [-4.25, 1.28]], [], 1.5, IRON, { bevel: 0.07 });
    for (const w of S2) { if (!fine && w * s < 0) continue; for (const z of [-3.85, -3.3, 3.3, 3.85]) R.rivet([4.6 * s + w * 0.62, 1.29, B + z], [0, 1, 0], 0.13, STEEL); for (const [z, y] of [[2.05, 10.1]]) { R.pin([4.6 * s, y, B + z], [4.6 * s + w * 0.68, y, B + z], [[0, 0], [0.4, 0.6], [0.4, 0.8], [0.34, 0.86], [0.3, 0.86], [0.26, 1], [0, 1]], BRONZE, { n: 16 }); R.rivet([4.6 * s + w * 0.67, y, B + z], [w, 0, 0], 0.13, STEEL); }
      for (const q of S2) for (let i = 0; i < 9; i++) { const y = 2.6 + i * 0.82, e = y < 3.7 ? 2.9 - (y - 2.5) * 0.33 : y < 5.2 ? 2.5 - (y - 3.7) * 0.25 : 2.12 - (y - 5.2) * 0.11; R.rivet([4.6 * s + w * 0.5, y, B + q * (e - 0.17)], [w, 0, 0], 0.062, STEEL); }
      if (w * s > 0 || fine) R.pin([4.6 * s + w * 0.45, 11.9, B], [4.6 * s + w * 0.66, 11.9, B], [[0, 0], [0.6, 0], [0.6, 0.5], [0.52, 0.62], [0.42, 1], [0, 1]], BRASS, { n: 20 }); }
    plate(k, R.side(4.6 * s, NEXT.z, NEXT.y), [...arc(0, 0, 0.74, 90, 270, 12), [0.9, -0.95], [0.9, 0.95]], [], 1.1, IRON, { bevel: 0.08 }); R.pin([4.1 * s, MAIN.y, B], [5.35 * s, MAIN.y, B], [[0, 0], [1.05, 0], [1.05, 0.82], [0.98, 0.88], [0.7, 0.92], [0.62, 1], [0, 1]], IRON, { n: 28 }); for (let i = 0; i < 8; i++) { const u = ((i + 0.5) / 8) * TAU; R.rivet([5.18 * s, MAIN.y + 0.87 * sin(u), B + 0.87 * cos(u)], [s, 0, 0], 0.085); }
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
  R.box(0, z0, 6.3, 2.6, 13.72, 0.3, IRON); R.lathe(0, z0, 14.02, [[0.72, 0], [0.72, 0.1], [0.6, 0.16], [0.42, 0.18]], BRASS, { n: 24 }); for (const x of S2) for (const z of [-0.95, 0.95]) R.box(2.15 * x, z0 + z, 1.7, 0.3, 14.02, 0.24, BRONZE);
  // the ring gear on the crown that turns the screw, and the pinion that drives it from behind
  const top = cranes ? 19.35 : 14.6; if (!cranes) return;
  for (const s of S2) {
    const x = 2.15 * s; R.box(x, z0, 1.12, 1.3, 14, top - 14, IRON); for (const f of S2) { R.box(x, z0 + f * 0.63, 0.66, 0.1, 14.7, top - 15.4, RUSTY); for (const e of S2) R.box(x + e * 0.45, z0 + f * 0.64, 0.17, 0.14, 14.25, top - 14.55, IRON); for (let i = 0; i < 9; i++) for (const e of S2) R.rivet([x + e * 0.45, 14.5 + i * 0.56, z0 + f * 0.71], [0, 0, f], 0.058); R.box(x + f * 0.555, z0, 0.1, 0.8, 14.6, top - 15.3, RUSTY); }
    KIT.lamp && R.box(x, z0, 1.36, 1.54, 13.98, 0.32, BRONZE); R.box(x, z0, 1.3, 1.48, top - 0.1, 0.22, IRON); R.box(x, z0, 1.52, 1.7, top + 0.12, 0.3, BRONZE); R.box(x, z0, 1.2, 1.36, top + 0.42, 0.12, IRON);
    // the crane arm: a girder that narrows to a sheave, a fire bowl on its chain, a stay to the head of the mast
    const tip = [9.3, 17.75], P = (a, b) => [a * s, b]; for (const z of [-0.34, 0.34]) lattice(R, P(2.7, 14.6), P(2.7, 16.6), P(...tip), P(tip[0], tip[1] + 0.12), 6, z0 + z, 0.24); for (let i = 0; i < 6; i++) { const t = (i + 0.5) / 6; for (const [y0, y1] of [[14.75, tip[1]], [16.5, tip[1] + 0.1]]) R.bar([s * (2.7 + 6.6 * t), y0 + (y1 - y0) * t, z0 - 0.34], [s * (2.7 + 6.6 * t), y0 + (y1 - y0) * t, z0 + 0.34], 0.1, 0.12, IRON); }
    R.box(2.78 * s, z0, 0.14, 1.1, 14.5, 2.3, BRONZE); wheel(k, R.front(z0, tip[0] * s, tip[1]), { r: 0.56, w: 0.26, c: STEEL, spokes: 5 }); R.pin([tip[0] * s, tip[1], z0 - 0.55], [tip[0] * s, tip[1], z0 + 0.55], 0.13, BRASS);
    chain(R, [tip[0] * s, tip[1] + 0.56, z0], [2.75 * s, top - 0.55, z0], { sag: 0.45, s: 0.3 }); chain(R, [(tip[0] + 0.54) * s, tip[1], z0], [(tip[0] + 0.54) * s, 11.95, z0], { s: 0.36 }); chain(R, [2.7 * s, top - 0.7, z0 + 0.5], [6.2 * s, 16.55, z0 + 0.4], { sag: 1.1, s: 0.3 }); bowl(R, (tip[0] + 0.54) * s, z0, 10.55);
  }
}
// a bowl of candles on three chains. y: its rim
export function bowl(R, x, z, y, r = 0.85, weight = 1) { const n = 3; R.lathe(x, z, y, [[0, -0.62], [r * 0.1, -0.6], [r * 0.16, -0.5], [r * 0.12, -0.44], [r * 0.6, -0.36], [r * 0.95, -0.1], [r * 1.06, 0], [r * 1.06, 0.07], [r * 0.93, 0.07], [r * 0.86, -0.06], [0, -0.16]], BRASS, { n: 20 }); for (let i = 0; i < n; i++) { const t = (i / n) * TAU + 0.5; chain(R, [x + r * cos(t), y, z + r * sin(t)], [x + 0.06 * cos(t), y + 1.35, z + 0.06 * sin(t)], { s: 0.22, thick: 0.02 }); } R.lathe(x, z, y + 1.33, [[0.09, 0], [0.13, 0.05], [0.05, 0.14], [0, 0.16]], BRASS, { n: 10 }); cluster(R.k, R.q(x, z), R.a, R.Y(y - 0.1), [[0, 0, 0.55, 0.12], [-0.38, 0.12, 0.36, 0.1], [0.36, -0.14, 0.42, 0.11], [0.05, 0.42, 0.26, 0.1], [-0.12, -0.42, 0.32, 0.09]].map((v) => v.map((q) => q * R.m * r))); void weight; }

/* ---------- the train ---------- */
function train(R, live) {
  const { k } = R, run = (pivot, w, draw) => (live ? moving(R, pivot, [-1, 0, 0], { angle: w }, draw) : draw()), X = 6.1, wheels = (z, y, o, w) => { for (const s of S2) gear(k, R.side(X * s, z, y), { w, ...o }); };
  const web = (s, z, y, r, x0, x1) => { R.pin([s * x0, y, z], [s * x1, y, z], [[0, 0], [r, 0], [r * 1.03, 0.3], [r * 1.03, 0.75], [r, 1], [0, 1]], IRON, { n: 28 }); for (let i = 1; i < 8; i++) { const u = main(0) + (i / 8) * TAU; R.rivet([s * x1, y + r * 0.78 * sin(u), z + r * 0.78 * cos(u)], [s, 0, 0], 0.07); } }; // the disc that carries a crank pin
  const crankPin = (s, q, x0, x1) => { R.pin([s * x0, q[1], q[0]], [s * x1, q[1], q[0]], 0.17, BRIGHT); R.pin([s * x1, q[1], q[0]], [s * (x1 + 0.1), q[1], q[0]], [[0, 0], [0.24, 0], [0.24, 0.6], [0.12, 1], [0, 1]], BRASS, { n: 12 }); };
  run([0, MAIN.y, B], (t) => t * SPEED, () => { wheels(B, MAIN.y, { r: MAIN.r, n: MAIN.n, turn: 0, c: IRON, spokes: 6, hub: 0.2 }, 0.72); for (const s of S2) { R.pin([s * 5.2, MAIN.y, B], [s * 6.6, MAIN.y, B], 0.3, STEEL, { n: 16 }); web(s, B, MAIN.y, 1.16, 6.5, 6.68); crankPin(s, pinM(0), 6.6, 7.06); } });
  swing(R, live, pinM, (t) => [B, beamY(t)], () => { for (const s of S2) link(R, [s * 6.88, pinM(0)[1], pinM(0)[0]], [s * 6.88, beamY(0), B], 0.36, 0.24, STEEL, BRASS); });
  run([0, NEXT.y, NEXT.z], (t) => -(t * SPEED * MAIN.n) / NEXT.n, () => { wheels(NEXT.z, NEXT.y, { r: NEXT.r, n: NEXT.n, turn: meshing(BACK, MAIN.n, 0, NEXT.n), c: RUSTY, spokes: 5, hub: 0.26, rim: 2 }, 0.6); for (const s of S2) { R.pin([s * 5.0, NEXT.y, NEXT.z], [s * 7.0, NEXT.y, NEXT.z], 0.21, STEEL); web(s, NEXT.z, NEXT.y, 0.82, 6.94, 7.08); crankPin(s, pinN(0), 7.05, 7.42); } });
  swing(R, live, pinN, eyeN, () => { for (const s of S2) link(R, [s * 7.24, pinN(0)[1], pinN(0)[0]], [s * 7.24, eyeN(0)[1], eyeN(0)[0]], 0.26, 0.18, STEEL, BRASS); });
  run([0, ROCK.y, ROCK.z], (t) => rocker(t) - rocker(0), () => { R.pin([-7.5, ROCK.y, ROCK.z], [7.5, ROCK.y, ROCK.z], 0.24, BRIGHT, { n: 16 }); for (const s of S2) { link(R, [s * 7.02, ROCK.y, ROCK.z], [s * 7.02, eyeN(0)[1], eyeN(0)[0]], 0.34, 0.2, IRON, BRASS); R.pin([s * 6.9, eyeN(0)[1], eyeN(0)[0]], [s * 7.4, eyeN(0)[1], eyeN(0)[0]], 0.13, BRIGHT); link(R, [s * 2.9, ROCK.y, ROCK.z], [s * 2.9, tipN(0)[1], tipN(0)[0]], 0.36, 0.24, IRON, BRASS); R.pin([s * 7.3, ROCK.y, ROCK.z], [s * 7.62, ROCK.y, ROCK.z], [[0, 0], [0.36, 0], [0.36, 0.4], [0.26, 0.55], [0.26, 0.8], [0.2, 1], [0, 1]], BRASS, { n: 16 }); } });
  run([0, FEET.y, FEET.z], (t) => -(t * SPEED * MAIN.n) / FEET.n, () => { wheels(FEET.z, FEET.y, { r: FEET.r, n: FEET.n, turn: meshing((196 * PI) / 180, MAIN.n, 0, FEET.n), c: BRONZE, spokes: 5, hub: 0.24, rim: 2 }, 0.6); R.pin([-6.7, FEET.y, FEET.z], [6.7, FEET.y, FEET.z], 0.18, STEEL); wheel(k, R.side(0, FEET.z, FEET.y), { r: 0.76, w: 0.5, c: IRON, spokes: 5 }); });
}
// what carries the ends of the shafts
function bearings(R) {
  const { k } = R, foot = (x, z, y, w, d) => { plate(k, R.side(x, z), mirrored([[w, 0.95], [w, 1.25], [w * 0.62, 1.45], [w * 0.5, y - 0.6], [w * 0.62, y - 0.36], [w * 0.62, y - 0.02]]), [], d, IRON, { bevel: 0.05 }); plate(k, R.side(x, z), mirrored([[w * 0.62, y], [w * 0.62, y + 0.12], ...arc(0, y, w * 0.44, 14, 84, 6)]), [], d * 0.92, STEEL, { bevel: 0.04 }); for (const q of S2) R.rivet([x, y + 0.13, z + q * w * 0.53], [0, 1, 0], 0.09, BRASS); };
  for (const s of S2) { foot(5.3 * s, FEET.z, FEET.y, 0.84, 0.42); R.pin([s * 5.0, NEXT.y, NEXT.z], [s * 5.55, NEXT.y, NEXT.z], [[0, 0], [0.62, 0], [0.62, 0.4], [0.44, 0.6], [0.38, 1], [0, 1]], BRASS, { n: 18 }); for (const w of S2) R.pin([4.6 * s + w * 0.45, ROCK.y, ROCK.z], [4.6 * s + w * 0.78, ROCK.y, ROCK.z], [[0, 0], [0.62, 0], [0.62, 0.45], [0.5, 0.6], [0.4, 1], [0, 1]], BRASS, { n: 20 }); }
}

/* ---------- the stamp ---------- */
function ram(R, live, drop) {
  const { k } = R, go = (o, draw) => (live ? moving(R, [0, 0, B], [0, -1, 0], o, draw) : draw()), y0 = 3.62; void drop;
  go({ shift: rise }, () => {
    // the platen: a slab with a spider of ribs that spreads the blow
    R.box(0, B, 6.3, 4.3, y0, 0.1, BLACK); plate(k, R.flat(y0 + 0.31, 0, B), [[-3.2, -2.2], [3.2, -2.2], [3.2, 2.2], [-3.2, 2.2]], [], 0.42, IRON, { bevel: 0.08 }); plate(k, R.flat(y0 + 0.58, 0, B), [[-2.95, -1.95], [2.95, -1.95], [2.95, 1.95], [-2.95, 1.95]], [[[-2.6, -1.6], [2.6, -1.6], [2.6, 1.6], [-2.6, 1.6]]], 0.14, RUSTY, { bevel: 0.04 });
    for (let i = 0; i < 8; i++) { const t = (i / 8) * TAU + TAU / 16, c = cos(t), s = sin(t), l = min(2.62 / abs(c), 1.68 / abs(s)), F = (u, v, w) => R.V(c * u - s * w, v, B + s * u + c * w); plate(k, F, [[0.3, y0 + 0.5], [l, y0 + 0.5], [l, y0 + 0.66], [1.1, y0 + 1.05], [0.62, y0 + 1.7], [0.3, y0 + 1.75]], [], 0.22, STEEL, { bevel: 0.035 }); }
    R.lathe(0, B, y0 + 0.5, [[1.15, 0], [1.15, 0.12], [0.8, 0.3], [0.66, 0.8], [0.74, 1.1], [0.74, 1.24], [0.52, 1.36], [0.5, 2.3]], STEEL, { n: 26 }); R.lathe(0, B, y0 + 1.8, [[0.6, 0], [0.66, 0.06], [0.66, 0.2], [0.6, 0.26], [0.5, 0.26]], BRASS, { n: 26 });
    beam(R, B, 3.88, 6.1, 7.0, 5.86, 7.3, 1.1); for (const s of S2) { R.pin([3.7 * s, LOW, B], [7.04 * s, LOW, B], 0.23, BRIGHT, { n: 16 }); R.pin([7.0 * s, LOW, B], [7.16 * s, LOW, B], [[0, 0], [0.33, 0], [0.33, 0.6], [0.18, 1], [0, 1]], BRASS, { n: 14 }); R.box(4.6 * s, B, 0.9, 0.86, LOW - 0.42, 0.84, BRONZE); R.box(3.86 * s, B, 0.16, 1.34, 6.0, 1.1, BRASS); for (const z of [-0.8, 0.8]) R.tube([[2.5 * s, y0 + 0.55, B + z * 1.7], [2.5 * s, 6.1, B + z * 0.25]], 0.13, BRIGHT, { n: 8 }); R.pin([2.5 * s, y0 + 0.5, B + 1.36], [2.5 * s, y0 + 0.82, B + 1.36], [[0, 0], [0.3, 0], [0.3, 0.6], [0.16, 1], [0, 1]], BRASS); R.pin([2.5 * s, y0 + 0.5, B - 1.36], [2.5 * s, y0 + 0.82, B - 1.36], [[0, 0], [0.3, 0], [0.3, 0.6], [0.16, 1], [0, 1]], BRASS); }
    R.lathe(0, B, 7.28, [[0.98, 0], [0.98, 0.16], [0.86, 0.24], [0.86, 0.44], [0.94, 0.5], [0.94, 0.66], [0.6, 0.72]], BRASS, { n: 28 }); for (let i = 0; i < 8; i++) { const t = (i / 8) * TAU; R.rivet([0.9 * cos(t), 7.44, B + 0.9 * sin(t)], [0, 1, 0], 0.075); }
    // threads of ink that have run from the edge of the plate
    for (let i = 0; i < 13; i++) { const u = pick(i, 7), x = -3 + 6 * u, l = 0.12 + 0.34 * pick(i, 2); R.tube([[x, y0 + 0.3, B + 2.225], [x, y0 + 0.3 - l * 0.6, B + 2.235], [x, y0 + 0.3 - l, B + 2.235]], (t) => 0.026 + 0.02 * t, WET, { n: 5 }); }
  });
  go({ shift: rise, angle: (t) => (TAU * rise(t)) / LEAD }, () => { thread(R, 0, B, 7.7, 11.86, 0.56, { lead: LEAD, starts: 4, depth: 0.13 }); R.lathe(0, B, 11.84, [[0.43, 0], [0.4, 0.06], [0.3, 0.1], [0, 0.1]], BRASS, { n: 20 }); R.box(0, B, 0.42, 0.42, 11.9, 2.86, BRIGHT); R.lathe(0, B, 14.74, [[0.3, 0], [0.36, 0.05], [0.2, 0.18], [0.12, 0.28], [0, 0.32]], BRASS, { n: 14 }); });
  // the nut in the upper beam does not move
  R.lathe(0, B, 9.12, [[0.6, 0], [1.02, 0], [1.08, 0.08], [1.08, 0.34], [0.98, 0.42]], BRASS, { n: 28 }); R.lathe(0, B, 11.3, [[1.05, 0], [1.05, 0.2], [0.92, 0.3], [0.9, 0.42], [0.6, 0.46], [0.58, 0.3]], BRASS, { n: 28 });
}
// The square shank slides through a wheel on the crown and turns it. Pegs on that wheel drive a pinion, and the pinion the flywheel that
// stands before the masts. The small wheel over it counts the strikes
function headgear(R, live, full) {
  const { k } = R, a = (t) => (TAU * rise(t)) / LEAD, r1 = 0.8, n1 = 24, r2 = 0.5, n2 = 15, y = 14.28, yc = y + 0.2 + r2, z = B + 2.0, w = (t) => (-a(t) * n1) / n2; R.lathe(0, B, 14.18, [[0.56, 0], [0.56, 0.08], [0.42, 0.1]], BRASS, { n: 20 });
  const ring = () => { R.lathe(0, B, y, [[0.3, 0], [1.0, 0], [1.0, 0.1], [0.62, 0.12], [0.56, 0.3], [0.34, 0.3]], BRONZE, { n: 30 }); for (let i = 0; i < n1; i++) { const t = (i / n1) * TAU; R.pin([r1 * cos(t), y + 0.08, B + r1 * sin(t)], [r1 * cos(t), y + 0.29, B + r1 * sin(t)], 0.042, BRIGHT, { n: 7 }); } }; if (live) moving(R, [0, 0, B], [0, -1, 0], { angle: a }, ring); else ring();
  const big = { r: 1.3, n: 26 }, small = { r: 0.65, n: 13 }, y2 = yc + big.r + small.r, turn = -PI / 2 + PI / n2, spin = (yy, o, d) => (live ? moving(R, [0, yy, z], [0, 0, 1], { angle: o }, d) : d());
  spin(yc, w, () => { gear(k, R.front(B + r1, 0, yc), { r: r2, n: n2, w: 0.22, c: STEEL, boss: STEEL, spokes: 0, hub: 0.62, rim: 0.4, turn, lip: false }); R.pin([0, yc, B + 0.62], [0, yc, z + 0.4], 0.11, STEEL); if (full) gear(k, R.front(z, 0, yc), { ...big, w: 0.3, c: IRON, spokes: 5, hub: 0.24, boss: BRASS, turn: 0 }); else wheel(k, R.front(z, 0, yc), { r: 0.95, w: 0.26, c: IRON, spokes: 5 }); });
  R.box(0, B + 1.42, 0.62, 0.3, 14.02, 0.5, IRON); R.box(0, B + 1.42, 0.4, 0.26, 14.5, yc - 14.24, IRON); R.pin([0, yc, B + 1.24], [0, yc, B + 1.6], [[0, 0], [0.3, 0], [0.3, 1], [0, 1]], BRASS, { n: 16 });
  if (!full) return; spin(y2, (t) => -w(t) * 2, () => { gear(k, R.front(z, 0, y2), { ...small, w: 0.26, c: BRONZE, spokes: 4, hub: 0.3, boss: BRASS, turn: meshing(PI / 2, big.n, 0, small.n) }); R.pin([0, y2, B + 0.7], [0, y2, z + 0.34], 0.09, STEEL); }); R.box(0, B + 0.86, 4.6, 0.26, y2 - 0.16, 0.32, IRON); for (const s of S2) R.rivet([s * 2.15, y2, B + 0.99], [0, 0, 1], 0.1, BRASS);
}

/* ---------- bed, rollers, paper ---------- */
const BED = 3.5, LIP = 4.7, ROLL = 0.62;
function bed(R) {
  const { k } = R, zl = B + LIP; R.box(0, B, 6.7, 5.4, 0.95, 0.5, IRON); plate(k, R.front(B, 0, 0), mirrored([[3.2, 1.45], [3.0, 1.9], [2.6, 2.3], [2.6, 2.6], [3.3, 3.05], [3.3, 3.38]]), [], 4.5, IRON, { bevel: 0.08 }); for (const s of S2) for (const x of [-1.75, 0, 1.75]) plate(k, R.front(B + s * 2.26, x), [[-0.62, 1.7], [0.62, 1.7], [0.62, 2.3], [-0.62, 2.3]], [[[-0.5, 1.8], [0.5, 1.8], [0.5, 2.2], [-0.5, 2.2]]], 0.1, RUSTY, { bevel: 0.03 });
  R.box(0, B + 0.8, 6.1, 6.6, BED - 0.16, 0.12, STEEL); // the table the paper runs on
  for (const s of S2) { plate(k, R.side(3.3 * s, B), [[-2.7, 2.82], [3.7, 2.82], [4.2, 2.3], [5.0, 2.3], [5.2, 2.7], [5.0, 3.36], [4.5, 3.6], [-2.7, 3.6]], [], 0.42, WOOD, { bevel: 0.05 }); for (const y of [2.86, 3.46]) R.box(3.52 * s, B + 0.5, 0.05, 6.2, y, 0.12, BRASS); for (let i = 0; i < 7; i++) R.rivet([3.545 * s, 3.2, B - 2.4 + i * 1.0], [s, 0, 0], 0.075, BRASS);
    R.pin([3.0 * s, BED - ROLL, zl], [3.78 * s, BED - ROLL, zl], [[0, 0], [0.3, 0], [0.3, 0.55], [0.44, 0.6], [0.44, 0.85], [0.24, 1], [0, 1]], BRASS, { n: 18 });
    R.box(2.7 * s, B + 3.1, 0.9, 0.9, 0.95, 0.24, BRONZE); R.lathe(2.7 * s, B + 3.1, 1.19, [[0.4, 0], [0.44, 0.08], [0.26, 0.2], [0.2, 0.6], [0.28, 0.9], [0.34, 1.0], [0.25, 1.12], [0.4, 1.3], [0.44, 1.46]], WOOD, { n: 18 }); }
  R.box(0, B + 3.1, 6.0, 0.4, 2.7, 0.2, DARKWOOD); // the ink stands in a trough under the rollers
  R.box(0, zl - 0.72, 5.9, 1.2, 0.95, 0.42, IRON); R.box(0, zl - 0.72, 5.7, 1.0, 1.3, 0.09, WET); for (const s of S2) plate(k, R.side(2.98 * s, zl - 0.72), mirrored([[0.72, 0.95], [0.72, 1.3], [0.42, 1.6], [0.34, 2.5]]), [], 0.2, IRON, { bevel: 0.04 });
}
// The sheet runs over one roller, a smaller one inks that from below and goes round against it
function rollers(R, live) {
  const cyl = (z, y, r, c, w) => { const d = () => { R.pin([-2.85, y, z], [2.85, y, z], [[0, 0], [r * 0.94, 0], [r, 0.008], [r, 0.992], [r * 0.94, 1], [0, 1]], c, { n: 32 }); R.pin([-3.3, y, z], [3.3, y, z], 0.13, STEEL); for (const s of S2) { R.pin([s * 2.84, y, z], [s * 2.95, y, z], [[0, 0], [r * 0.98, 0], [r * 0.98, 0.6], [r * 0.5, 1], [0, 1]], BRASS, { n: 24 }); for (let i = 0; i < 5; i++) { const t = (i / 5) * TAU; R.rivet([s * 2.96, y + r * 0.7 * sin(t), z + r * 0.7 * cos(t)], [s, 0, 0], 0.045); } } }; if (live) moving(R, [0, y, z], [-1, 0, 0], { angle: w }, d); else d(); }, z = B + LIP, y = BED - ROLL, r = 0.36, g = (ROLL + r) * Math.SQRT1_2;
  cyl(z, y, ROLL, ['ink', [0.012, 0.012, 0.017]], (t) => -feed(t) / ROLL); cyl(z - g, y - g, r, WET, (t) => feed(t) / r);
  for (let i = 0; i < 7; i++) { const x = -2.6 + 5.2 * pick(i, 3), l = 0.14 + 0.3 * pick(i, 8); R.tube([[x, y - g - r + 0.03, z - g], [x, y - g - r - l * 0.6, z - g], [x, y - g - r - l, z - g]], (t) => 0.018 + 0.016 * t, WET, { n: 5 }); }
}
// The marked sheet lies under the platen, bends over the roller and hangs. What is drawn here is its road: the picture slides along it
function paper(R, live) {
  const { k } = R, W = 2.5, y = BED + 0.02, r = ROLL + 0.02, z1 = B + LIP, long = LIP + 2.2 + (r * PI) / 2 + 0.35, path = []; for (let i = 0; i <= 22; i++) path.push([B - 2.2 + ((LIP + 2.2) * i) / 22, y + 0.012 * sin(i * 1.7) * (i < 21), 0]); for (let i = 1; i <= 9; i++) { const t = (i / 9) * (PI / 2); path.push([z1 + r * sin(t), y - r + r * cos(t), 0]); } const e = path.at(-1); for (let i = 1; i <= 12; i++) { const t = i / 12; path.push([e[0] + 0.1 * t * t, e[1] - (0.35 + FEED + 0.02) * t, t]); }
  let L = 0; const run = path.map((q, i) => (i ? (L += hypot(q[0] - path[i - 1][0], q[1] - path[i - 1][1])) : 0)), n = 14;   k.sheet(path.map(([z, h, t], i) => Array.from({ length: n + 1 }, (_, j) => { const s = j / n, x = (s - 0.5) * 2 * W, c = (s - 0.5) * 2; return R.V(x, h + (z < z1 ? 0.008 * sin(j * 2.1 + i * 0.6) : 0), z + t * (0.07 * sin(s * 7 + 1) + 0.08 * c * c)); })), ['press-marked', INK.paper.map((v) => v * 1.5)], { uv: (i, j) => [0.002 + (j / n) * 0.996, run[i] / long], flip: false }); if (live) k.c.watching?.push(() => { feeding.value = feed(k.c.w.time?.value ?? 0) / long; });
}

/* ---------- its plinth and what stands about on it ---------- */
export const barrel = (R, x, z, y, s = 1, ink = false) => { const n = 15; const q = (r, h) => [r * s, h * s]; R.lathe(x, z, y, [q(0, 0), q(0.42, 0), q(0.45, 0.02), q(0.55, 0.42), q(0.57, 0.62), q(0.55, 0.82), q(0.45, 1.2), q(0.45, 1.24), q(0.38, 1.24), q(0.38, 1.16), q(0, 1.16)], WOOD, { n, tone: (t, u) => 0.8 + 0.3 * abs(sin(u * PI * 11)) }); for (const [h, r] of [[0.12, 0.485], [0.38, 0.555], [0.84, 0.56], [1.08, 0.49]]) R.lathe(x, z, y + h * s, [q(r - 0.02, 0), q(r + 0.012, 0), q(r + 0.006, 0.08), q(r - 0.02, 0.08)], IRON, { n }); if (ink) R.lathe(x, z, y + 1.17 * s, [q(0.38, 0), q(0, 0.004)], WET, { n: 18 }); };
export function pipe(R, P, r = 0.42, c = BRONZE, ends = true) { const Q = [], n = 6; P.forEach((p, i) => { const a = P[i - 1], b = P[i + 1]; if (!a || !b) return Q.push(p); const u = [0, 1, 2].map((e) => a[e] - p[e]), v = [0, 1, 2].map((e) => b[e] - p[e]), lu = hypot(...u), lv = hypot(...v), d = min(r * 2.2, lu * 0.45, lv * 0.45); for (let j = 0; j <= n; j++) { const t = j / n; Q.push([0, 1, 2].map((e) => p[e] + (u[e] / lu) * d * (1 - t) ** 2 + (v[e] / lv) * d * t * t)); } }); R.tube(Q, r, c, { n: 14 }); const flange = (p, d) => { const l = hypot(...d), u = d.map((v) => v / l), at = (t) => p.map((v, e) => v + u[e] * t); R.pin(at(0), at(0.24), [[0, 0], [r * 1.42, 0], [r * 1.45, 0.2], [r * 1.45, 0.42], [r * 1.36, 0.5], [r * 1.45, 0.58], [r * 1.45, 0.8], [r * 1.42, 1], [0, 1]], IRON, { n: 16 }); }; if (ends) for (let i = 1; i < P.length; i++) { const d = [0, 1, 2].map((e) => P[i][e] - P[i - 1][e]), l = hypot(...d); if (l > r * 6) for (const t of [0.5]) flange(P[i - 1].map((v, e) => v + d[e] * t), d); } }
export const railing = (R, A, B2, y, h = 1.05) => { const { k } = R, l = hypot(B2[0] - A[0], B2[1] - A[1]), n = max(2, Math.round(l / 0.5)), P = (t, e) => [A[0] + (B2[0] - A[0]) * t, y + e, A[1] + (B2[1] - A[1]) * t]; R.bar(P(0, h), P(1, h), 0.2, 0.12, WOOD); R.bar(P(0, 0.1), P(1, 0.1), 0.14, 0.1, IRON); R.bar(P(0, h - 0.34), P(1, h - 0.34), 0.08, 0.06, IRON); for (let i = 0; i <= n; i++) { const p = P(i / n, 0); if (i % 5 === 0 || i === n) { R.box(p[0], p[2], 0.2, 0.2, y, h + 0.1, IRON); R.lathe(p[0], p[2], y + h + 0.1, [[0.09, 0], [0.13, 0.08], [0.05, 0.16], [0, 0.2]], BRASS, { n: 7 }); } else R.tube([P(i / n, 0.1), P(i / n, h - 0.32)], 0.034, IRON, { n: 4, cap: false }); if (i < n) { const a = P(i / n, h - 0.36), b = P((i + 1) / n, h - 0.36), m = P((i + 0.5) / n, h - 0.12); R.tube([a, m, b], 0.026, IRON, { n: 3, cap: false }); } } void k; };
function plinth(R) {
  const { k } = R, S = ['stone', INK.stone], tread = ['iron', [0.17, 0.155, 0.14]];
  plate(k, R.flat(0.27), [[-12, -7], [12, -7], [12, 7], [-12, 7]], [], 0.54, S, { bevel: 0.1 }); plate(k, R.flat(0.74), [[-11.7, -6.75], [11.7, -6.75], [11.7, 6.75], [-11.7, 6.75]], [], 0.42, IRON, { bevel: 0.06 }); for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { const x = -10.05 + i * 2.87, z = -4.9 + j * 3.27; if (abs(x) < 5 && z > -4) continue; R.box(x, z, 2.7, 3.1, 0.9, 0.055 + 0.012 * pick(i, j), tread); for (const a of S2) for (const b of S2) R.rivet([x + a * 1.2, 0.96, z + b * 1.4], [0, 1, 0], 0.06); }
  for (const s of S2) for (let i = 0; i < 15; i++) R.rivet([-11.2 + i * 1.6, 0.74, s * 6.75], [0, 0, s], 0.085, STEEL);
}
function fittings(R) {
  const { k } = R, y = 0.955; for (const s of S2) { railing(R, [11.5 * s, -6.5], [11.5 * s, 6.5], y); railing(R, [11.5 * s, 6.5], [4.4 * s, 6.5], y); }
  // pipes that bring the steam and take the ink away
  for (const s of S2) { pipe(R, [[10.9 * s, y, -6.35], [10.9 * s, 12.4, -6.35], [6.2 * s, 12.4, -6.35], [6.2 * s, 12.4, -4.1]], 0.32); pipe(R, [[10.6 * s, y, -3.4], [10.6 * s, 2.5, -3.4], [12.6 * s, 2.5, -3.4], [12.6 * s, -5.6, -3.4]], 0.44, BRONZE); pipe(R, [[10.6 * s, y, -2.0], [10.6 * s, 2.2, -2.0], [12.6 * s, 2.2, -2.0], [12.6 * s, -5.6, -2.0]], 0.3, BRONZE); R.pin([10.9 * s, 3.6, -6.1], [10.9 * s, 3.6, -5.6], 0.08, STEEL); wheel(k, R.front(-5.55, 10.9 * s, 3.6), { r: 0.42, w: 0.09, c: ['lacquer', INK.red], spokes: 5 }); }
  // counterweights behind, on their chains
  // left: ink. An open tub, its ladle, barrels, brayers in a rack
  R.lathe(-9.5, 3.4, y, [[0, 0], [1.15, 0], [1.2, 0.06], [1.32, 0.5], [1.32, 1.15], [1.42, 1.2], [1.42, 1.32], [1.24, 1.32], [1.18, 1.16], [0, 1.16]], IRON, { n: 28 }); R.lathe(-9.5, 3.4, y + 1.17, [[1.2, 0], [0, 0.004]], WET, { n: 24 }); for (let i = 0; i < 9; i++) { const t = pick(i, 5) * TAU, l = 0.3 + 0.8 * pick(i, 6); R.tube([1.43, 1.45, 1.43, 1.36].map((r, j) => [-9.5 + r * cos(t), y + 1.33 - [0, 0.12, l * 0.6, l][j], 3.4 + r * sin(t)]), (u) => 0.05 - 0.02 * u, WET, { n: 5 }); } R.tube([[-9.9, y + 1.0, 3.2], [-8.9, y + 2.3, 4.2]], 0.045, WOOD, { n: 6 });
  barrel(R, -8.0, 5.3, y, 1.05); barrel(R, -6.8, 5.45, y, 0.92, true); barrel(R, -10.7, 5.6, y, 0.95); barrel(R, -7.6, 5.3, y + 1.3, 0.8);
  for (let i = 0; i < 3; i++) { const x = -10.95, z = 0.9 - i * 0.62; R.pin([x, y + 0.5, z], [x + 1.9, y + 0.62, z], [[0, 0], [0.07, 0], [0.07, 0.2], [0.24, 0.2], [0.24, 0.8], [0.07, 0.8], [0.07, 1], [0, 1]], i === 1 ? WET : BRONZE, { n: 14 }); } for (const x of [-10.8, -9.3]) R.box(x, 0.28, 0.12, 2.0, y, 0.42, WOOD);
  // right: paper. Struck sheets as they came off, bales waiting, a stool with candles
  const q = (x, z) => R.q(x, z); KIT.stack(k, q(9.2, 4.9), R.a + 0.1, 2.1, 1.7, true, R.Y(y)); KIT.stack(k, q(7.0, 5.0), R.a - 0.16, 1.8, 0.95, true, R.Y(y)); KIT.stack(k, q(10.4, 2.6), R.a + 1.5, 1.7, 1.2, true, R.Y(y)); for (let i = 0; i < 9; i++) k.lying(q(5.6 + 5 * pick(i, 1), 2.2 + 3.6 * pick(i, 2)), R.a + pick(i, 3) * 6, R.Y(y + 0.02), 0.95, i % 3 ? 'struck' : 'blank', i * 3.1);
  R.box(10.55, 0.7, 1.0, 1.0, y, 0.82, WOOD); R.box(10.55, 0.7, 1.16, 1.16, y + 0.82, 0.1, DARKWOOD); cluster(k, q(10.55, 0.7), 0.3, R.Y(y + 0.92), [[0, 0, 0.6, 0.12], [-0.3, 0.16, 0.36, 0.1], [0.28, 0.2, 0.44, 0.1], [0.1, -0.3, 0.26, 0.09]]); cluster(k, q(-6.0, 5.9), 0.3, R.Y(y), [[0, 0, 0.7, 0.13], [-0.36, 0.1, 0.4, 0.11], [0.32, 0.12, 0.52, 0.1]]); cluster(k, q(5.3, 5.9), 1.3, R.Y(y), [[0, 0, 0.5, 0.12], [-0.33, -0.1, 0.62, 0.11], [0.3, 0.16, 0.3, 0.1]]); inkwell(k, q(7.5, 1.6), R.Y(y), 0.4, 3); void TALLOW; void GILT;
  R.box(4.3, 5.9, 0.9, 0.55, y, 0.42, RUSTY); R.box(4.3, 5.9, 0.96, 0.6, y + 0.42, 0.07, IRON); R.tube([[4.0, y + 0.49, 5.9], [4.0, y + 0.7, 5.9], [4.6, y + 0.7, 5.9], [4.6, y + 0.49, 5.9]], 0.03, STEEL, { n: 6 });
}
function weights(R, live) { const { k } = R, z = tipN(0)[0], y = tipN(0)[1]; for (const s of S2) for (const e of S2) R.tube([[2.9 * s + e * 0.42, 3.3, z], [2.9 * s + e * 0.42, 8.2, z]], 0.05, BRIGHT, { n: 6 }); const w = () => { for (const s of S2) { plate(k, R.front(z, 2.9 * s), [[-0.55, 5.0], [0.55, 5.0], [0.62, 5.2], [0.62, 6.5], [0.42, 6.8], [-0.42, 6.8], [-0.62, 6.5], [-0.62, 5.2]], [], 0.56, IRON, { bevel: 0.07 }); for (const h of [5.4, 6.25]) R.box(2.9 * s, z, 1.3, 0.64, h, 0.12, BRONZE); chain(R, [2.9 * s, 6.8, z], [2.9 * s, y - 0.1, z], { s: 0.3 }); } }; if (live) follow(R, [0, y, z], () => 0, (t) => [0, tipN(t)[1] - y, tipN(t)[0] - z], w); else w(); for (const s of S2) for (const h of [3.2, 8.2]) R.box(2.9 * s, z, 1.3, 0.3, h, 0.16, IRON); for (const h of [3.2, 8.2]) for (const s of S2) R.bar([3.5 * s, h + 0.08, z], [4.4 * s, h + 0.08, B - (h > 5 ? 1.7 : 2.4)], 0.2, 0.16, IRON); }

// The whole machine at p, its front to a. proof: the small one of The Warrant
export const SIZE = 1.35;
export function sealPress(k, p, a, m = 1, proof = false) {
  fires.on.value = proof ? 0 : 1; const G = proof ? 1.2 : SIZE, P = rig(k, p, a, m), R = rig(k, p, a, m * G, 0.95 * m * (1 - G)), live = true;
  KIT.foot(k, p, 24 * m, 14 * m, a); k.whole(() => k.hero(proof ? 'proof-press' : 'seal-press', -a, () => {
    plinth(P); cheeks(R, !proof); beam(R, B + 0.0, 4.15, 9.65, 10.75, 9.35, 11.3, 1.7); beam(R, B - 2.1, 4.2, 1.5, 2.6, 1.4, 2.7, 0.7, false); crown(R, !proof); bearings(R); train(R, live); ram(R, live); headgear(R, live, !proof); bed(R); rollers(R, live); paper(R, live); weights(R, live); if (!proof) { fittings(P); const lit = k.flame; k.flame = (q, y, z) => lit.call(k, q, y, z, 0); for (const s of S2) { sconce(R, 4.6 * s, 9.6, B + 2.75); sconce(R, 2.15 * s, 15.6, B + 0.75); } if (lit === Object.getPrototypeOf(k).flame) delete k.flame; else k.flame = lit; }
  }));
  const at = (x, y, z) => R.V(x, y, z), beat = period, f = 1 - (((strike / period) % 1) + 1) % 1; if (!proof) for (const [x, y, z, w] of [[0, 8.6, 4.4, 0.45], [-6.6, 10.4, 4.2, 1.35], [6.6, 10.4, 4.2, 1.35], [0, 14.6, 5.4, 1.6], [0, 19, 4, 1.1]]) k.c.w.lamps?.push([...at(x, y, z), w, k.y, 0xffb878, 14]);
  steam(k, [...S2.flatMap((s) => [0, 0.12].map((d, i) => [...at(3.7 * s, 3.9, B + 2.4 - i), 1.2 * m, f - 0.02 - d * 0.4, beat, 0.8])), ...(proof ? [] : S2.flatMap((s) => [0, 0.33, 0.66].map((d) => [...P.V(10.9 * s, 12.8, -6.3), 1.35 * m, d + 0.1 * s, 0, 1]))), ...(proof ? [] : S2.map((s) => [...at(5.4 * s, 1.6, B + 3.4), 1.4 * m, f - 0.05, beat, 0.6]))]);
}
void bolts; void abs;
