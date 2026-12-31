// The reading table: two sloping desks back to back under one brass rail, on a shoe of flagstones. Sheets as long as a night's reading
// run down over the slopes and roll themselves up in the troughs at the reader's feet. Built from sheet 04 of The Reading Room.
import { at, sides, E } from '../craft.js';
import { cluster, inkwell, moulded, KIT } from './kit.js';
import { pick, TAU } from './bench.js';
import { m, place, boxes, side, strip, curl, pinned, openBook, quill, spill, OAK, DEEP, SHADE, PIT, EDGE, IRON, STEEL, BRASS, OLD, STONE, RED, trifles } from './reading-tools.js';

const { sin, cos, PI, abs, hypot } = Math;
const SHOE = 0.24, TOP = 1.86, RAIL = 4.72; // the floor it stands on, the board, the middle of the rail
const Z0 = 0.3, Z1 = 1.52, Y0 = TOP + 0.76, Y1 = TOP + 0.09; // a slope, from its ridge to its lower edge
const LEGS = [-2.95, 0, 2.95], EDGE_Z = 1.835; // where paper hangs down, outside the moulding and the number plate
const HIDE = [m('leather', [0.06, 0.075, 0.07]), m('leather', 'leather'), m('leather', [0.13, 0.085, 0.05]), m('leather', 'oxblood')];
// No two desks are left alike. sheets: [seed, x, wide, what is on it]; books that lie open and leaves: [x, down the slope, wide, turn, ...];
// quills: [x, dark]; shut: books against the lip [x, wide, thick, hide]. The first is the desk of the sheet
const LAID = [
  { sheets: [[0, -1.98, 1.18, 'blank'], [1, 1.82, 1.16, 'struck']], books: [[-0.16, 0.04, 1.36, 0, HIDE[0]]], leaves: [[0.84, -0.12, 0.42, 0.28, 'struck'], [0.86, 0.2, 0.4, -0.15, 'blank']], quills: [[0.46], [-1.36, true]], shut: [] },
  { sheets: [[2, 0.62, 1.72, 'print']], books: [], leaves: [[-1.2, -0.1, 0.44, 0.2, 'blank'], [-0.72, 0.1, 0.42, -0.12, 'struck'], [2.2, 0.02, 0.46, 0.1, 'print']], quills: [[-1.5]], shut: [[-2.32, 0.78, 0.2, HIDE[1]], [2.55, 0.5, 0.12, HIDE[2]]] },
  { sheets: [[3, -2.32, 0.78, 'struck'], [4, -1.28, 0.86, 'print'], [5, 2.42, 0.72, 'blank']], books: [[0.62, 0.02, 1.56, 0, HIDE[3]]], leaves: [], quills: [[1.5, true]], shut: [] },
  { sheets: [[6, 2.0, 1.3, 'struck']], books: [[-1.82, 0.02, 1.24, 0.02, HIDE[2]], [-0.2, 0.06, 1.02, -0.05, HIDE[1]]], leaves: [[0.86, -0.14, 0.4, 0.35, 'print'], [0.78, 0.16, 0.42, -0.1, 'blank'], [1.02, 0.02, 0.38, 0.08, 'struck']], quills: [[-1.05]], shut: [] },
  { sheets: [[7, -0.4, 1.02, 'print'], [8, 2.3, 0.94, 'struck']], books: [[-2.02, 0.04, 1.18, 0.03, HIDE[0]]], leaves: [[0.62, 0.05, 0.44, -0.16, 'struck'], [1.24, -0.08, 0.42, 0.22, 'blank']], quills: [[0.72], [-1.3, true]], shut: [] },
];

// a flat iron bar along points in the plane across x
const bent = (k, V, x, P, w, c) => k.beam(P.map(([z, y]) => V(x, y, z)), w, 0.035, c, { up: [0, 1, 0.01] });
// a curved wooden knee along x or z. o: where it stands on the other axis
const knee = (k, V, along, o, line, d, c) => k.beam(line.map(([u, y]) => (along === 'x' ? V(u, y, o) : V(o, y, u))), d, 0.17, c, { up: [0, 1, 0.013], taper: (t) => 1.1 - 0.35 * sin(PI * t) });
const bow = (u0, y0, u1, y1, sag = 0.3, n = 7) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1), f = (t * PI) / 2; return [u0 + (u1 - u0) * ((1 - cos(f)) * (1 - sag) + t * sag), y0 + (y1 - y0) * (sin(f) * (1 - sag) + t * sag)]; });

function shoe(k, B, seed) {
  // the lower course sticks out under the upper, each cut into stones of its own
  const row = (x0, x1, z0, z1, y, h, n, across) => { const [s0, s1] = across ? [x0, x1] : [z0, z1]; let u = s0; for (let i = 0; i < n; i++) { const w = i === n - 1 ? s1 - u : ((s1 - s0) / n) * (0.86 + 0.28 * pick(seed, i, y)), g = 0.012, c = ['stone', STONE[1].map((v) => v * (0.84 + 0.3 * pick(i, seed, z0)))], H = h * (0.95 + 0.05 * pick(i, seed)); if (across) B(u + w / 2, (z0 + z1) / 2, w - g, z1 - z0, y, H, c); else B((x0 + x1) / 2, u + w / 2, x1 - x0, w - g, y, H, c); u += w; } };
  for (const s of sides) { row(-4, 4, s > 0 ? 2.31 : -2.5, s > 0 ? 2.5 : -2.31, 0, 0.13, 7, true); row(s > 0 ? 3.3 : -4, s > 0 ? 4 : -3.3, -2.3, 2.3, 0, 0.13, 4, false); }
  // above: a middle field, and round each trough a rim of its own
  const y = 0.13, h = SHOE - 0.13; row(-3.86, 3.86, -0.88, 0.88, y, h, 6, true);
  for (const s of sides) { row(-3.86, 3.86, s > 0 ? 0.89 : -1.76, s > 0 ? 1.76 : -0.89, y, h, 5, true); row(-3.86, 3.86, s > 0 ? 2.3 : -2.4, s > 0 ? 2.4 : -2.3, y, h, 6, true); for (const e of sides) { B(e * 3.55, s * 2.03, 0.62, 0.52, y, h, STONE); B(e * 3.55, s * 2.03, 0.63, 0.13, SHOE - 0.02, 0.026, RED); } }
}
// The trough let into the floor: a hollow of dark boards in a brass frame
function trough(k, s, V, B) {
  const z = s * 2.03, w = 0.26, n = 8; k.sheet(Array.from({ length: n + 1 }, (_, i) => { const f = PI * (i / n); return [-3.2, 3.2].map((x) => V(x, SHOE - 0.02 - 0.17 * sin(f), z - cos(f) * w)); }), PIT, { tone: (t) => 1.1 + 1.6 * sin(PI * t) });
  for (const e of sides) { B(0, z + e * (w + 0.015), 6.56, 0.075, SHOE - 0.03, 0.055, BRASS); B(e * 3.24, z, 0.075, 2 * w + 0.1, SHOE - 0.03, 0.055, BRASS); }
  for (const x of [-3.24, -1.62, 0, 1.62, 3.24]) for (const e of sides) k.rivet(V(x, SHOE + 0.024, z + e * (w + 0.015)), [0, 1, 0], 0.02, OLD);
}
function trestle(k, p, a, x, V, B, Z) {
  const end = abs(x) > 1, out = Math.sign(x), t = 0.36, S0 = SHOE, H = TOP - 0.42;
  // a sledge foot with rounded toes, then the post in its panel
  Z(x, t + 0.12, [[-1.24, S0], [1.24, S0], [1.24, S0 + 0.1], [1.14, S0 + 0.19], [0.86, S0 + 0.24], [-0.86, S0 + 0.24], [-1.14, S0 + 0.19], [-1.24, S0 + 0.1]], SHADE);
  for (const s of sides) B(x, s * 1.12, t + 0.2, 0.3, S0, 0.06, STEEL);
  B(x, 0, t - 0.1, 1.3, S0 + 0.24, H - S0 - 0.24, DEEP); for (const s of sides) B(x, s * 0.61, t, 0.2, S0 + 0.24, H - S0 - 0.24, OAK); B(x, 0, t, 1.06, S0 + 0.24, 0.17, OAK); B(x, 0, t, 1.06, TOP - 0.58, 0.16, OAK);
  if (end) { // an arch is set into the panel of an outer leg
    const f = out > 0 ? a - E : a + E, q = at(p, a, x + out * (t / 2 - 0.045)), W = 0.4, y0 = S0 + 0.46, spring = TOP - 1.02; k.sweep(q, f, spring, W, [[0, -0.03], [0, 0.045], [0.07, 0.045], [0.07, -0.03]], EDGE, { n: 10 }); for (const s of sides) k.box(at(q, f, s * (W - 0.035)), 0.07, 0.075, y0, spring - y0, EDGE, f); k.box(q, 0.8, 0.09, y0 - 0.05, 0.06, EDGE, f); k.box(q, 0.5, 0.03, y0 + 0.08, spring - y0 - 0.02, SHADE, f);
    for (const s of sides) for (const y of [S0 + 0.32, TOP - 0.5]) k.rivet(V(x + out * (t / 2), y, s * 0.61), [cos(a) * out, 0, sin(a) * out], 0.03, EDGE);
  }
  // the head: a beam from side to side, with a scrolled bracket under each of its arms
  Z(x, t + 0.06, [[-1.5, H + 0.14], [-1.42, H], [1.42, H], [1.5, H + 0.14], [1.5, TOP - 0.19], [-1.5, TOP - 0.19]], OAK);
  for (const s of sides) {
    knee(k, V, 'z', x, bow(s * 0.7, TOP - 0.98, s * 1.36, H, 0.25), t - 0.12, OAK);
    k.spindle(V(x - t / 2 - 0.01, TOP - 0.49, s * 1.3), V(x + t / 2 + 0.01, TOP - 0.49, s * 1.3), [[0, 0], [0.085, 0], [0.085, 0.06], [0.06, 0.1], [0.06, 0.9], [0.085, 0.94], [0.085, 1], [0, 1]], EDGE, { n: 12 });
    // an iron strap runs down the post and out along the foot
    bent(k, V, x, [[s * 0.735, S0 + 0.86], [s * 0.735, S0 + 0.5], [s * 0.78, S0 + 0.36], [s * 0.92, S0 + 0.285], [s * 1.2, S0 + 0.215]], 0.16, STEEL); for (const y of [S0 + 0.76, S0 + 0.56]) k.rivet(V(x, y, s * 0.755), [-sin(a) * s, 0, cos(a) * s], 0.032, IRON); k.rivet(V(x, S0 + 0.262, s * 1.06), [0, 1, 0], 0.032, IRON);
  }
}
// One of the two desks: a framed board on struts, its lower edge against a lip, its ridge open to the back
function slope(k, p, f, lift, seed) {
  const W = 5.96, v = place(k, p, f), ry = Y0 + lift, dy = ry - Y1, dz = Z1 - Z0, L = hypot(dy, dz), H = L / 2, nz = dy / L, ny = dz / L;
  const S = (u, t, h) => v(u, Y1 + dy * (0.5 - t / L) + ny * (h + 0.045), Z1 - dz * (0.5 - t / L) + nz * (h + 0.045)); // t: down the slope from its middle, h: over its face
  const board = (u0, u1, t0, t1, h0, h1, c) => { const P = [[u0, t0], [u1, t0], [u1, t1], [u0, t1]]; k.prism(P.map(([u, t]) => S(u, t, h0 - 0.045)), P.map(([u, t]) => S(u, t, h1 - 0.045)), c); }, N = [-sin(f) * nz, ny, cos(f) * nz];
  // three wide boards between breadboard ends, pegged
  const cut = [-H, -H + L * 0.36, -H + L * 0.69, H]; for (let i = 0; i < 3; i++) board(-W / 2 + 0.3, W / 2 - 0.3, cut[i], cut[i + 1] - 0.006, -0.045, 0.042, m(...OAK, 0.88 + 0.24 * pick(seed, i)));
  for (const e of sides) { const [u0, u1] = e > 0 ? [W / 2 - 0.296, W / 2] : [-W / 2, -W / 2 + 0.296]; board(u0, u1, -H - 0.015, H + 0.015, -0.05, 0.05, OAK); for (const t of [-H + 0.13, 0, H - 0.13]) k.rivet(S((u0 + u1) / 2, t, 0.005), N, 0.034, OLD); }
  board(-W / 2, W / 2, H + 0.012, H + 0.075, -0.06, 0.13, EDGE); // the lip that keeps the books from sliding
  board(-W / 2 + 0.02, W / 2 - 0.02, -H - 0.05, -H, -0.06, 0.062, EDGE);
  // struts at the back, a dark shelf behind them
  for (const u of [-2.78, -1.0, 0.86, 2.78]) { k.box(at(p, f, u, Z0 + 0.09), 0.13, 0.13, TOP, ry - TOP - 0.13, DEEP, f); k.box(at(p, f, u, Z0 + 0.09), 0.2, 0.2, TOP, 0.05, SHADE, f); }
  k.box(at(p, f, 0, 0.86), W - 0.3, 0.05, TOP, 0.3, PIT, f);
  if (lift) for (const u of [-2.62, 2.62]) { const M = v(u, TOP + (ry - TOP) * 0.5, Z0 + 0.5); k.bar3(v(u, TOP + 0.05, Z0 + 0.62), M, 0.06, 0.03, STEEL); k.bar3(M, v(u, ry - 0.16, Z0 + 0.22), 0.06, 0.03, STEEL); k.spindle(v(u - 0.05, TOP + (ry - TOP) * 0.5, Z0 + 0.5), v(u + 0.05, TOP + (ry - TOP) * 0.5, Z0 + 0.5), [[0, 0], [0.055, 0], [0.055, 1], [0, 1]], IRON, { n: 10 }); } // the stay that holds it up
  return { S, H, down: (t, h) => { const o = S(0, t, h); return [-(o[0] - p[0]) * sin(f) + (o[2] - p[1]) * cos(f), o[1] - k.y]; } };
}
function rail(k, p, a, V, round) {
  const X = 3.2, r = 0.72, N = 8, bend = (s) => Array.from({ length: N + 1 }, (_, i) => { const f = (i / N) * (PI / 2); return V(s * (X - r + r * cos(f)), RAIL - r + r * sin(f), 0); });
  k.tube([V(-X, TOP, 0), V(-X, RAIL - r - 0.6, 0), ...bend(-1), V(-1.2, RAIL, 0), V(0, RAIL, 0), V(1.2, RAIL, 0), ...bend(1).reverse(), V(X, RAIL - r - 0.6, 0), V(X, TOP, 0)], 0.062, BRASS, { n: 12, cap: false });
  for (const s of sides) {
    const q = at(p, a, s * X); k.lathe(q, TOP, [[0, 0], [0.2, 0], [0.2, 0.035], [0.15, 0.06], [0.11, 0.075], [0.11, 0.17], [0.13, 0.19], [0.09, 0.23], [0.068, 0.23]], BRASS, { n: 16 }); for (let i = 0; i < 5; i++) { const [x, z] = at(q, (i / 5) * TAU, 0.165); k.rivet([x, k.y + TOP + 0.045, z], [0, 1, 0], 0.017, OLD); }
    for (const y of [RAIL - r - 0.62, RAIL - r + 0.02]) k.lathe(q, y, [[0.064, 0], [0.085, 0.012], [0.09, 0.035], [0.085, 0.058], [0.064, 0.07]], OLD, { n: 12 });
  }
  for (const [i, x] of [-1.95, 0, 1.95].entries()) {
    const q = at(p, a, x), y = RAIL - 0.74, R = 0.37; k.spindle(V(x - 0.09, RAIL, 0), V(x + 0.09, RAIL, 0), [[0.064, 0], [0.092, 0.06], [0.092, 0.94], [0.064, 1]], OLD, { n: 12 });
    // the shade: a bell with a rolled rim, a collar and a turned neck
    k.lathe(q, y, [[R, 0], [R * 1.05, 0.018], [R, 0.04], [R * 0.95, 0.12], [R * 0.82, 0.22], [R * 0.6, 0.3], [R * 0.36, 0.345], [R * 0.36, 0.38], [R * 0.24, 0.4], [R * 0.17, 0.46], [R * 0.24, 0.52], [R * 0.24, 0.56], [0.045, 0.59], [0.045, 0.7]], BRASS, { n: round });
    k.lathe(q, y, [[0, 0.3], [R * 0.55, 0.28], [R * 0.79, 0.2], [R * 0.92, 0.11], [R * 0.97, 0.01]], m('glow', [0.95, 0.52, 0.17]), { n: round });
    k.lathe(q, y + 0.03, [[0, 0], [0.05, 0.02], [0.075, 0.09], [0.05, 0.17], [0, 0.2]], m('glow', [4.4, 2.7, 1.1]), { n: 8 }); k.flame(q, y - 0.02, 0.13, i === 1 ? 1.1 : 0.55);
  }
}
export function table(k, p, a, hero = false) {
  const V = place(k, p, a), B = boxes(k, p, a), Z = side(k, p, a), id = Math.round(abs(p[0] * 3 + p[1] * 7)), R = (n) => pick(id, n, 2.7);
  shoe(k, B, id); for (const s of sides) trough(k, s, V, B); for (const x of LEGS) trestle(k, p, a, x, V, B, Z);
  // the stretcher is tenoned through the middle leg and held by plates
  B(0, 0, 6.1, 0.2, SHOE + 0.42, 0.24, DEEP); for (const x of LEGS) for (const e of sides) if (abs(x + e * 0.38) < 3) for (const f of sides) { B(x + e * 0.4, f * 0.11, 0.42, 0.03, SHOE + 0.47, 0.14, STEEL); k.rivet(V(x + e * 0.5, SHOE + 0.54, f * 0.127), [-sin(a) * f, 0, cos(a) * f], 0.026, IRON); }
  for (const s of sides) { B(0, s * 1.2, 6.3, 0.12, TOP - 0.36, 0.2, SHADE); for (const x of LEGS) for (const e of sides) if (abs(x + e) < 3) knee(k, V, 'x', s * 0.62, bow(x + e * 0.17, TOP - 1.02, x + e * 0.86, TOP - 0.3, 0.2), 0.13, OAK); }
  // the board: planks in a frame with a moulded edge
  for (let i = 0; i < 4; i++) B(0, -1.2 + 0.8 * i, 6.4, 0.794, TOP - 0.11, 0.1, m('walnut', 'oak', 0.86 + 0.25 * R(i))); for (const s of sides) { B(0, s * 1.68, 7.06, 0.2, TOP - 0.12, 0.13, OAK); B(s * 3.36, 0, 0.34, 3.17, TOP - 0.12, 0.13, OAK); }
  moulded(k, p, 7.0, 3.5, a, TOP - 0.19, [[0, -0.1], [0.05, -0.03], [0.08, -0.02]], EDGE); for (const x of [-3.36, 3.36]) for (const z of [-1.2, 0.4, 1.2]) k.rivet(V(x, TOP + 0.012, z), [0, 1, 0], 0.03, EDGE);
  rail(k, p, a, V, hero ? 20 : 12);
  trifles(k, () => { for (const s of sides) {
    const f = s > 0 ? a : a + PI, v = place(k, p, f), { S, H, down } = slope(k, p, f, R(s + 5) > 0.55 ? 0.1 : 0, id + s), seed = id * 1.7 + s, set = LAID[hero ? 0 : (1 + Math.floor(R(40) * 40) + (s > 0 ? 2 : 0)) % 5];
    // the long sheets. Each comes off the slope, lies over the edge of the board, hangs clear of its moulding and comes to rest in the trough
    for (const [i, x, w, kind] of set.sheets) {
      const up = 0.16 + 0.14 * R(i + 3 * s), z = EDGE_Z + 0.03 * R(i), bulge = 0.05 + 0.05 * R(i + 6);
      const line = [down(-H + up, 0.012), down(-H + up + 0.4, 0.014), down(0, 0.012), down(H - 0.12, 0.016), down(H, 0.14), down(H + 0.075, 0.15), [1.7, TOP + 0.05], [1.76, TOP + 0.022], [z - 0.035, TOP + 0.022], [z - 0.008, TOP + 0.008], [z, TOP - 0.03], [z + 0.004, TOP - 0.2], [z + bulge, TOP - 0.62], [z + 0.03 + bulge, SHOE + 0.66], [z + 0.01, SHOE + 0.28], [z + 0.05, SHOE + 0.07], [z + 0.12, SHOE - 0.03], ...curl(2.03, SHOE - 0.085, 0.16 + 0.03 * R(i + 9), 1.75)];
      strip(k, p, f, x, w, line, kind, { seed: seed + i, m: hero ? 48 : 30, skew: 0.05 * (R(i + 11) - 0.5), tone: (t) => (t > 0.86 ? 0.8 : 1) });
    }
    // what is being read, and what it is copied on
    for (const [u, v, w, turn, hide] of set.books) openBook(k, S, u + 0.12 * (R(20 + s) - 0.5), v, w, turn + 0.03 * (R(21) - 0.5), { seed: seed + u, hide });
    for (const [i, [u, v, w, turn, kind]] of set.leaves.entries()) pinned(k, S, u, v, w, w * 1.42, turn + 0.2 * (R(22 + i) - 0.5), kind, seed + i);
    for (const [u, dark] of set.quills) quill(k, S(u, H - 0.05, 0.04), S(u + 0.62, H - 0.21, 0.15), dark ? m('linen', [0.2, 0.18, 0.17]) : undefined);
    for (const [u, w, h, hide] of set.shut) { const B0 = (x, t, e) => S(u + x, H - 0.03 - t, e), c = [[-w / 2, 0], [w / 2, 0], [w / 2, w * 0.72], [-w / 2, w * 0.72]], lay = (g, e0, e1, c0) => k.prism(c.map(([x, t]) => B0(x * g, t * g + (1 - g) * w * 0.36, e0)), c.map(([x, t]) => B0(x * g, t * g + (1 - g) * w * 0.36, e1)), c0); lay(1, 0, 0.03, hide); lay(0.95, 0.03, h - 0.03, m('paper', 'cream', 0.9)); lay(1, h - 0.03, h, hide); }
    // at the ends of the board: ink, a stub of candle in its own wax, two books nobody took back
    const e = R(30 + s) > 0.5 ? 1 : -1; inkwell(k, at(p, f, 3.24 * e, 0.62), TOP + 0.012, f + (e > 0 ? 2.4 : 0.6), 1.25); spill(k, at(p, f, 3.2 * e, 0.96), TOP + 0.014, 0.1, seed);
    cluster(k, at(p, f, -3.24 * e, 0.9), f, TOP + 0.01, [[0, 0, 0.3, 0.06], [0.1, 0.17, 0.17, 0.052], [-0.09, 0.12, 0.1, 0.05]]); if (R(31 + s) > 0.35) { KIT.book(k, at(p, f, 3.26 * e, 1.34), f + 1.4, TOP + 0.01, 0.56, 0.13); KIT.book(k, at(p, f, 3.24 * e, 1.36), f + 1.75, TOP + 0.14, 0.48, 0.1); }
    // a brass number let into the edge, wax that ran down from the stub
    k.box(at(p, f, 0, 1.775), 0.34, 0.02, TOP - 0.1, 0.09, BRASS, f); for (const x of [-0.13, 0.13]) k.rivet(v(x, TOP - 0.055, 1.8), [-sin(f), 0, cos(f)], 0.012, OLD);
    const E0 = -3.24 * e; k.tube([[0.02, TOP + 0.012, 1.0], [0.05, TOP + 0.012, 1.4], [0.02, TOP + 0.012, 1.72], [0.02, TOP - 0.02, 1.785], [0.03, TOP - 0.14, 1.785], [0.02, TOP - 0.17, 1.77]].map(([x, y, z]) => v(E0 + x, y, z)), (t) => 0.026 + 0.012 * sin(t * 9), m('wax', 'tallow', 0.9), { n: 6, wide: 1.5 });
  } });
}
