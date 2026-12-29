// The props that belong to one realm, built to concept-art/props: node tools/props.mjs [shelf orchards lamps halls stair sea hours archive ivory foundry winter garden unsetting]  -> js/mesh/props_<realm>.js, for js/realmprops.js
// Run tools/skin_props.py first (tools/skin_realms.py from sea on). Metres, from the middle of whatever each stands on; +z faces the middle of the court.
import fs from 'fs';
import { Prop, TAU, abs, add, curve, max, min, mix, rng, sin, cos, PI, spiral } from './propkit.mjs';
import { guestBasin, masonPanel } from './props_shelf2.mjs';
import { floor as biteFloor, petals as bitePetals, teeth as biteTeeth } from './props_orchards2.mjs';
import { brazier, standard } from './props_shelf3.mjs';
import { antlers, seedPod } from './props_orchards3.mjs';
import { LAMPS } from './props_lamps4.mjs';
import { STAIR } from './props_stair4.mjs';
import { HALLS } from './props_halls3.mjs';
import { SEA } from './props_sea.mjs';
import { HOURS } from './props_hours.mjs';
import { ARCHIVE } from './props_archive.mjs';
import { IVORY } from './props_ivory.mjs';
import { FOUNDRY } from './props_foundry.mjs';
import { WINTER } from './props_winter.mjs';
import { GARDEN } from './props_garden.mjs';
import { UNSETTING } from './props_unsetting.mjs';
import { note } from './propkit2.mjs';
import { share, whole } from './halls_parts.mjs';

const SET = { shelf: {}, orchards: {}, lamps: {}, halls: {}, stair: {}, sea: {}, hours: {}, archive: {}, ivory: {}, foundry: {}, winter: {}, garden: {}, unsetting: {} };
// a prop, or a part of one: its own pivot, if it is to move by itself, is where its parent's middle is told to be
const ONLY = process.env.ONLY?.split(','); // some names, to try those again and leave the others as they were built last
const make = (realm, name, work, { part = 'main', at, seed = 7, axis, range, slide, origin, ...dusk } = {}) => {
  if (ONLY && !ONLY.includes(name)) return;
  const g = new Prop(realm === 'halls' ? 'lamps' : realm, seed + name.length * 31 + part.length);
  work(g);
  ((SET[realm][name] ??= {})[part] = { g, at, dusk, axis, range, slide, origin });
  return g;
};
const both = (f) => { f(-1); f(1); };

/* ---------- the Halcyon Shelf ---------- */
const MOULD = (r, y, k = 1) => [[r, y], [r + 0.03 * k, y + 0.014 * k], [r + 0.036 * k, y + 0.03 * k], [r + 0.03 * k, y + 0.046 * k], [r, y + 0.06 * k]];
// a square pier's gold band, as two bevelled slabs
const band = (g, x, y, z, w, h = 0.05) => g.box([x, y, z], [w, h, w], { tile: 'gold', bevel: h * 0.4, skip: '-y', T: 0.6 });
const BALUSTER = [[0.062, 0], [0.062, 0.05], [0.036, 0.07], [0.036, 0.09], [0.066, 0.2], [0.064, 0.25], [0.034, 0.4], [0.03, 0.44], [0.044, 0.455], [0.044, 0.47], [0.056, 0.48], [0.056, 0.52]];
const baluster = (g, x, y, z, h = 0.52, n = 6, k = 1) => g.at({ p: [x, y, z], s: [k, h / 0.52, k] }, () => { g.lathe(BALUSTER.slice(1), { n, T: 0.9, turn: PI / n }); });
const urn = (g, x, y, z, s = 1) => g.at({ p: [x, y, z], s }, () => {
  g.lathe([[0.15, 0], [0.15, 0.04], [0.07, 0.09], [0.06, 0.13], [0.1, 0.16], [0.19, 0.27], [0.2, 0.34], [0.17, 0.39], [0.19, 0.41], [0.19, 0.44], [0.1, 0.5], [0.05, 0.54], [0.075, 0.57], [0.05, 0.62], [0, 0.74]], { n: 9, tile: 'bronze', T: 0.7 });
  both((d) => g.tube([[0.17 * d, 0.41, 0], [0.25 * d, 0.44, 0], [0.285 * d, 0.37, 0], [0.25 * d, 0.29, 0], [0.18 * d, 0.27, 0]], 0.018, { n: 4, tile: 'bronze' }));
});
const finial = (g, x, y, z, s = 1) => g.at({ p: [x, y, z], s }, () => g.lathe([[0.1, 0], [0.105, 0.03], [0.06, 0.055], [0.05, 0.08], [0.085, 0.11], [0.12, 0.17], [0.12, 0.185], [0.075, 0.23], [0.035, 0.255], [0.045, 0.28], [0.038, 0.31], [0, 0.39]], { n: 9, tile: 'gold', T: 0.7 }));
const lion = (g, p, yaw, s) => g.at({ p, r: [0, yaw, 0], s }, () => {
  // a mask: his brow and muzzle stand out of it
  const n = 6, H = (u, v) => 0.42 * max(0, 1 - (u * u + v * v)) ** 0.7 + 0.2 * Math.exp(-((u / 0.24) ** 2 + ((v + 0.18) / 0.36) ** 2)) - 0.06, id = [];
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const u = (i / n) * 2 - 1, v = (j / n) * 2 - 1, e = 0.05, z = H(u, v); id.push(g.v([u * 0.5, v * 0.5, z * 0.5], [(H(u - e, v) - H(u + e, v)) / 2 / e, (H(u, v - e) - H(u, v + e)) / 2 / e, 1], g.uv('lion', i / n, 1 - j / n), { thin: 1, c: 1.12 })); }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; g.tri(id[a], id[a + 1], id[a + n + 2]); g.tri(id[a], id[a + n + 2], id[a + n + 1]); }
});

const FALLS = 8;
const pool = (g, r, y, key, R, n) => { const o = g.v([0, y, 0], [0, 1, 0], g.uv(key, 0.5, 0.5)), q = Array.from({ length: n + 1 }, (_, k) => { const a = (k / n) * TAU; return g.v([sin(a) * r, y, cos(a) * r], [0, 1, 0], g.uv(key, 0.5 + (sin(a) * r) / R / 2, 0.5 + (cos(a) * r) / R / 2)); }); for (let k = 0; k < n; k++) g.tri(o, q[k], q[k + 1]); };
function fountain() {
  make('shelf', 'fountain', (g) => { [[2.96, 3.28, 0, 0.18, 14], [2.7, 3.0, 0.18, 0.36, 12], [1.95, 2.73, 0.36, 0.54, 11]].forEach(([a, b, y0, y1, n], i) => g.course(a - 0.05, b, y0, y1, n, { off: i * 0.13, segs: 3 })); }, { part: 'steps' });
  make('shelf', 'fountain', (g) => {
    g.lathe([[2.17, 0.54], [2.17, 0.64], [2.12, 0.67], [2.12, 0.67]], { n: 48 }).lathe([[2.09, 0.665], [2.12, 0.68], [2.125, 0.7], [2.1, 0.725], [2.05, 0.73]], { n: 48, tile: 'gold', T: 0.7 });
    g.lathe([[2.06, 0.73], [2.0, 0.78], [2.0, 0.9], [2.08, 0.96], [2.08, 0.96], [2.17, 0.98], [2.21, 1.0], [2.21, 1.05], [2.19, 1.07], [2.19, 1.07], [1.88, 1.07], [1.86, 1.05], [1.86, 1.05], [1.86, 0.78]], { n: 48, tile: 'marble' });
    for (let i = 0; i < 8; i++) g.at({ r: [0, (i * TAU) / 8, 0] }, () => {
      g.box([0, 1.09, 2.09], [0.4, 0.14, 0.52], { bevel: 0.025 }).box([0, 0.83, 2.15], [0.29, 0.4, 0.22], { skip: '+y-y-z' }).box([0, 0.6, 2.25], [0.4, 0.13, 0.42], { skip: '-y-z', bevel: 0.025 });
      // the console under the lion curls out at its foot
      g.tube(curve([[0, 0.98, 2.24], [0, 0.88, 2.29], [0, 0.76, 2.3], [0, 0.69, 2.36], [0, 0.665, 2.41]], 2), 0.11, { n: 4, tile: 'marble', up: [1, 0, 0] });
      lion(g, [0, 0.87, 2.33], 0, 0.34);
    });
    // six scrolled buttresses round a waisted foot
    g.lathe([[0.74, 0.8], [0.72, 1.04], [0.72, 1.04], [0.64, 1.08], [0.56, 1.24], [0.49, 1.5], [0.47, 1.78], [0.57, 1.98], [0.63, 2.03], [0.63, 2.03], [0.4, 2.06]], { n: 24 });
    for (let i = 0; i < 6; i++) g.at({ r: [0, ((i + 0.5) * TAU) / 6, 0] }, () => {
      g.box([0, 0.93, 0.72], [0.37, 0.3, 0.42], { skip: '-y-z', bevel: 0.025 });
      const P = curve([[0.82, 1.1], [0.87, 1.2], [0.81, 1.33], [0.68, 1.48], [0.58, 1.68], [0.56, 1.86], [0.66, 1.98]], 2), w = 0.15;
      for (const s of [-1, 1]) for (let k = 1; k < P.length; k++) { const a = P[k - 1], b = P[k], d = 0.17; g.quad([[s * w, a[1], a[0]], [s * w, a[1], max(0.36, a[0] - d - 0.1)], [s * w, b[1], max(0.36, b[0] - d - 0.1)], [s * w, b[1], b[0]]], g.patch('marble', 0.3, 0.12), { n: [s, 0, 0], c: 0.95 }); }
      for (let k = 1; k < P.length; k++) { const a = P[k - 1], b = P[k], N = [0, a[0] - b[0], b[1] - a[1]]; g.quad([[-w, a[1], a[0]], [w, a[1], a[0]], [w, b[1], b[0]], [-w, b[1], b[0]]], g.patch('marble', 0.24, 0.14), { n: N }); }
      for (const [y, z, r] of [[1.19, 0.8, 0.135], [1.94, 0.63, 0.09]]) g.at({ p: [0, y, z], r: [0, 0, PI / 2] }, () => g.lathe([[0, -0.18], [r * 0.55, -0.18], [r * 0.55, -0.18], [r * 0.6, -0.165], [r, -0.165], [r, -0.165], [r, 0.165], [r, 0.165], [r * 0.6, 0.165], [r * 0.55, 0.18], [r * 0.55, 0.18], [0, 0.18]], { n: 9 }));
    });
    // the middle bowl and its lions
    g.lathe([[0.5, 2.0, 0, 1, 1], [0.7, 2.045, 0, 1, 1], [0.87, 2.14, 0, 1, 1], [0.91, 2.24, 0, 1, 1], [0.91, 2.24], [0.97, 2.27], [1.02, 2.33], [1.02, 2.38], [0.99, 2.4], [0.99, 2.4], [0.9, 2.4], [0.88, 2.38], [0.88, 2.38], [0.86, 2.28]], { n: 40, ripple: 0.022 });
    for (let i = 0; i < 8; i++) lion(g, [sin((i * TAU) / 8) * 0.96, 2.24, cos((i * TAU) / 8) * 0.96], (i * TAU) / 8, 0.42);
    g.lathe([[0.31, 2.3], [0.31, 2.42], [0.31, 2.42]], { n: 14, tile: 'gold' }).lathe([[0.3, 2.42], [0.21, 2.48], [0.24, 2.58], [0.24, 2.66], [0.17, 2.8], [0.13, 2.92], [0.16, 3.0], [0.16, 3.0], [0.3, 3.06], [0.44, 3.13], [0.47, 3.17], [0.47, 3.17], [0.54, 3.21], [0.56, 3.26], [0.545, 3.29], [0.545, 3.29], [0.48, 3.29], [0.46, 3.27], [0.46, 3.22]], { n: 20 });
    g.lathe([[0.15, 3.22], [0.15, 3.29], [0.08, 3.34], [0.07, 3.44], [0.095, 3.5], [0.095, 3.5], [0.16, 3.56], [0.2, 3.62], [0.21, 3.67], [0.2, 3.69], [0.2, 3.69], [0.165, 3.69], [0.15, 3.65]], { n: 12 });
  }, { seed: 3, reach: 0.9 });
  make('shelf', 'fountain', (g) => {
    pool(g, 1.875, 0.93, 'pool', 2.22, 32); pool(g, 0.885, 2.345, 'basin', 0.93, 20); pool(g, 0.47, 3.255, 'basin', 0.62, 14); pool(g, 0.165, 3.67, 'basin', 0.4, 8);
    const fall = (a, r0, y0, r1, y1, w, out, n = 6) => {
      // it leaves the lip going outwards
      const id = []; for (let k = 0; k <= n; k++) { const t = k / n, r = mix(r0, r1, 1 - (1 - t) ** 1.7) + out * 0, y = y0 - (y0 - y1) * t ** 1.6, W = w * (0.75 + 0.5 * t); for (const s of [-1, 1]) id.push(g.v([sin(a) * r + cos(a) * W * s, y, cos(a) * r - sin(a) * W * s], [sin(a), 0.5, cos(a)], g.uv('fall', (s + 1) / 2, t * 0.96), { thin: 1, c: 1.15 })); }
      for (let k = 0; k < n; k++) { const i = k * 2; g.tri(id[i], id[i + 1], id[i + 3]); g.tri(id[i], id[i + 3], id[i + 2]); }
    };
    for (let i = 0; i < FALLS; i++) fall((i * TAU) / 8, 1.15, 2.12, 1.376, 0.94, 0.11, 1);
    for (let i = 0; i < 6; i++) fall((i * TAU) / 6, 0.55, 3.27, 0.67, 2.35, 0.075, 1, 4);
    for (let i = 0; i < 6; i++) fall((i * TAU) / 6 + 0.3, 0.19, 3.67, 0.27, 3.26, 0.045, 1, 3);
    for (let i = 0; i < 2; i++) g.card([0, 3.79, 0], [cos(i * 1.57) * 0.06, 0, sin(i * 1.57) * 0.06], [0, -0.15, 0], 'fall', { n: [0, 1, 0], c: 1.2 });
  }, { part: 'water' });
}

// balusters under a rail between two places; the ground under it may slope
function parapet(g, a, b, count, { h = 0.85, curb = 0.12, d = 0.26 } = {}) {
  const yaw = Math.atan2(b[0] - a[0], b[2] - a[2]) - PI / 2, L = Math.hypot(b[0] - a[0], b[2] - a[2]), rise = (b[1] - a[1]) / L, slab = (y, t, w, tile = 'marble', o = {}) => {
    // sheared, so that what stands on a slope stands straight
    const n = [-rise, 1, 0], c = o.c ?? 1, B = 0.02, P = (x, up, z) => [x, up + rise * x, z];
    for (const s of [-1, 1]) { g.quad(s > 0 ? [P(0, y, w / 2), P(L, y, w / 2), P(L, y + t - B, w / 2), P(0, y + t - B, w / 2)] : [P(L, y, -w / 2), P(0, y, -w / 2), P(0, y + t - B, -w / 2), P(L, y + t - B, -w / 2)], g.patch(tile, L, t), { n: [0, 0, s], c }); g.quad([P(0, y + t - B, s * (w / 2)), P(L, y + t - B, s * (w / 2)), P(L, y + t, s * (w / 2 - B)), P(0, y + t, s * (w / 2 - B))], g.patch(tile, L, 0.05), { n: [0, 0.7, s * 0.7], c: c * 1.05 }); }
    g.quad([P(0, y + t, w / 2 - B), P(L, y + t, w / 2 - B), P(L, y + t, -w / 2 + B), P(0, y + t, -w / 2 + B)], g.patch(tile, L, w), { n, c });
    if (o.under) g.quad([P(0, y, -w / 2), P(L, y, -w / 2), P(L, y, w / 2), P(0, y, w / 2)], g.patch(tile, L, w), { n: [0, -1, 0], c });
  };
  g.at({ p: a, r: [0, yaw, 0] }, () => {
    slab(0, curb, d + 0.04); slab(h - 0.17, 0.06, d - 0.06, 'marble', { under: 1 }); slab(h - 0.11, 0.11, d + 0.04, 'marble', { under: 1 });
    for (let i = 0; i < count; i++) { const x = ((i + 0.5) / count) * L; baluster(g, x, curb + rise * x - 0.02, 0, h - 0.17 - curb + 0.04, 6, 1.42); }
  });
}
function newel(g, x, y, z, { foot = 0.24, h = 0.95, w = 0.52, carved, top } = {}) {
  g.box([x, y + foot / 2, z], [w + 0.14, foot, w + 0.14], { skip: '-y', bevel: 0.03, tile: carved ? 'mended' : 'marble' });
  if (carved) band(g, x, y + foot + 0.035, z, w + 0.08, 0.07);
  const m = y + foot + (h - foot - 0.24) / 2, face = carved || 'pier2';
  g.box([x, m + 0.02, z], [w, h - foot - 0.2, w], { skip: '+y-y', faces: { '+x': face, '-x': face, '+z': face, '-z': face } });
  if (carved || top) band(g, x, y + h - 0.2, z, w + 0.05, 0.06);
  g.box([x, y + h - 0.12, z], [w + 0.12, 0.12, w + 0.12], { skip: '-y', bevel: 0.03 }).box([x, y + h - 0.02, z], [w - 0.06, 0.08, w - 0.06], { skip: '-y', bevel: 0.03 });
  if (top) urn(g, x, y + h + 0.01, z, 0.86);
}
function stairs() {
  make('shelf', 'stairs', (g) => {
    const N = 9, R = 0.139, D = 0.38, top = N * R, back = -N * D - 2.7, X = 2.28;
    for (let i = 0; i < N; i++) g.box([0, R * (i + 0.5), -D * (i + 0.5) - 0.02], [4.14, R, D + 0.08], { cuts: 4 + (i % 2), skip: '-y-z-x+x', bevel: 0.02, tile: 'marble' });
    // the landing: flags with dark joints
    g.quad([[-2.1, top - 0.012, -N * D], [2.1, top - 0.012, -N * D], [2.1, top - 0.012, back], [-2.1, top - 0.012, back]], g.patch('marble', 0.02, 0.02), { n: [0, 1, 0], c: 0.4 });
    for (let j = 0; j < 4; j++) { let x = -2.07; const cuts = j % 2 ? [1.1, 1.0, 1.15, 0.89] : [0.7, 1.15, 1.0, 1.29], d = 2.62 / 4; for (const w of cuts) { const z = -N * D - 0.04 - j * d; g.quad([[x + 0.012, top, z - 0.012], [x + w - 0.012, top, z - 0.012], [x + w - 0.012, top, z - d + 0.012], [x + 0.012, top, z - d + 0.012]], g.patch(g.R() < 0.3 ? 'mended' : 'paving', w, d), { n: [0, 1, 0], c: g.R(0.95, 1.03) }); x += w; } }
    both((s) => {
      const z0 = -0.32, z1 = -N * D + 0.1, o = s * (X + 0.17), i = s * (X - 0.2), H = (z) => 0.12 + ((z0 - z) / (z0 - z1)) * (top - 0.1);
      // the wall under the flight, in courses, with its sloping edge
      for (let k = 0; k < 5; k++) { const a = mix(z0, z1, k / 5), b = mix(z0, z1, (k + 1) / 5); g.quad([[o, 0, a], [o, 0, b], [o, H(b), b], [o, H(a), a]], g.patch(k === 3 ? 'mended' : 'marble', 0.6, H(b)), { n: [s, 0, 0], c: g.R(0.9, 0.97) }); g.quad([[i, H(a) - 0.35, a], [i, H(b) - 0.35, b], [i, H(b), b], [i, H(a), a]], g.patch('marble', 0.6, 0.4), { n: [-s, 0, 0], c: 0.95 }); }
      g.box([s * (X + 0.02), 0.08, (z0 + z1) / 2], [0.44, 0.16, z0 - z1], { skip: '-y+z-z' });
      parapet(g, [s * X, 0.1, z0], [s * X, top + 0.0, z1], 8, { h: 0.86, curb: 0.14 });
      newel(g, s * X, 0, -0.1, { h: 1.16, w: 0.54, carved: 'leaf', top: 1 });
      // the landing's own wall, carved
      const zb = back + 0.1, zm = (z1 + zb) / 2 - 0.1, len = z1 - zb - 0.3;
      g.box([s * X, 0.15, zm], [0.6, 0.3, len + 0.3], { skip: '-y' }).box([s * X, 0.72, zm], [0.44, 0.86, len + 0.3], { skip: '-y+y', faces: { [s > 0 ? '+x' : '-x']: 'acanthus' } }).box([s * X, top - 0.02, zm], [0.58, 0.16, len + 0.3], { skip: '-y' });
      parapet(g, [s * X, top + 0.02, z1 - 0.1], [s * X, top + 0.02, zb + 0.1], 7, { h: 0.86 });
      for (const [z, u] of [[-N * D - 0.02, 1], [back, 0]]) { g.box([s * X, 0.15, z], [0.78, 0.3, 0.78], { skip: '-y', bevel: 0.03 }).box([s * X, 0.7, z], [0.62, 0.84, 0.62], { skip: '-y+y', tile: 'mended' }).box([s * X, 1.18, z], [0.74, 0.16, 0.74], { skip: '-y', bevel: 0.03 }); newel(g, s * X, top, z, { h: 1.05, w: 0.5, foot: 0.16, top: u }); }
    });
    g.box([0, top / 2, back - 0.05], [4.3, top, 0.3], { skip: '-y', cuts: 4 });
    parapet(g, [-X + 0.25, top + 0.02, back], [X - 0.25, top + 0.02, back], 12, { h: 0.86 });
  }, { seed: 12, reach: 0.9, rays: 32 });
  // the low one, four steps, for the edge of a court
  make('shelf', 'landing', (g) => {
    for (let i = 0; i < 4; i++) { const h = 0.14 + i * 0.19, y0 = i ? h - 0.19 : 0; g.box([0, (h + y0) / 2, -0.6 * i], [4.06, h - y0, 0.62], { cuts: 3 + (i % 2), skip: '-y-x+x' }); }
    both((s) => {
      for (let k = 0; k < 3; k++) { const a = 0.2 - k * 0.62, b = a - 0.62, H = (z) => 0.26 + (0.2 - z) * 0.3; for (const [x, n] of [[2.22, 1], [2.02, -1]]) g.quad([[s * x, 0, a], [s * x, 0, b], [s * x, H(b), b], [s * x, H(a), a]], g.patch('marble', 0.62, 0.8), { n: [s * n, 0, 0], c: 0.96 }); g.quad([[s * 2.0, H(a), a], [s * 2.24, H(a), a], [s * 2.24, H(b), b], [s * 2.0, H(b), b]], g.patch('marble', 0.24, 0.65), { n: [0, 1, 0.3] }); }
      g.box([s * 2.12, 0.13, 0.22], [0.36, 0.34, 0.3], { skip: '-y' });
      newel(g, s * 2.26, 0, -1.72, { h: 1.16, w: 0.5, carved: 'leaf', top: 1 });
    });
  }, { seed: 5 });
}

const PIER = 0.325, BAY = 1.8;
function pier(g, x, top) {
  const f = (k) => ({ '+x': k, '-x': k, '+z': k, '-z': k });
  g.box([x, 0.08, 0], [0.45, 0.16, 0.45], { skip: '-y', bevel: 0.02 }).box([x, 0.26, 0], [0.38, 0.22, 0.38], { skip: '-y+y', faces: f('block') });
  g.box([x, 0.385, 0], [0.42, 0.05, 0.42], { skip: '-y' }); band(g, x, 0.43, 0, 0.385, 0.05);
  g.box([x, 0.68, 0], [PIER, 0.46, PIER], { skip: '-y+y', faces: f(top ? 'pier' : 'pier2'), bevel: 0.012 });
  band(g, x, 0.925, 0, 0.36, 0.035);
  g.box([x, 0.975, 0], [0.385, 0.07, 0.385], { skip: '-y' }).box([x, 1.035, 0], [0.46, 0.07, 0.46], { bevel: 0.02 });
  if (top) { g.box([x, 1.085, 0], [0.34, 0.04, 0.34], { skip: '-y' }); finial(g, x, 1.1, 0); }
}
function bay(g, x0, L) {
  const c = x0 + L / 2, n = Math.round(L / 0.257);
  g.box([c, 0.075, 0], [L, 0.15, 0.32], { skip: '-y+x-x', cuts: 3 }).box([c, 0.235, 0], [L, 0.17, 0.26], { skip: '-y+y+x-x', faces: { '+z': 'scroll', '-z': 'scroll' }, bevel: 0.006 });
  g.box([c, 0.33, 0], [L, 0.025, 0.29], { tile: 'gold', skip: '-y+x-x', bevel: 0.01 }).box([c, 0.36, 0], [L, 0.045, 0.32], { skip: '-y+x-x' });
  // foot, belly, neck, gold ring and cap
  for (let i = 0; i < n; i++) g.at({ p: [x0 + ((i + 0.5) * L) / n, 0.382, 0] }, () => {
    g.box([0, 0.018, 0], [0.116, 0.036, 0.116], { bevel: 0, skip: '-y' });
    g.lathe([[0.046, 0.036], [0.046, 0.052], [0.028, 0.066], [0.056, 0.114], [0.054, 0.142], [0.026, 0.205], [0.023, 0.232]], { n: 8, T: 0.9 }).lathe([[0.024, 0.226], [0.034, 0.236], [0.024, 0.247]], { n: 8, tile: 'gold', T: 0.5 }).lathe([[0.023, 0.246], [0.026, 0.26], [0.046, 0.278]], { n: 8, T: 0.9 });
    g.box([0, 0.289, 0], [0.112, 0.024, 0.112], { bevel: 0 });
  });
  // a pointed arch from each to the next, over the top third of the gap
  const w = L / n, half = 0.019, K = 4, E = 1.05, rib = (x, s) => {
    const at = (t, o) => { const a = t * E, X = ((1 - cos(a)) / (1 - cos(E))) * (w / 2), Y = (sin(a) / sin(E)) * 0.142, dx = sin(a) / (1 - cos(E)) * (w / 2), dy = (cos(a) / sin(E)) * 0.142, l = Math.hypot(dx, dy); return [x + s * (X - (dy / l) * o), 0.683 + Y + (dx / l) * o]; };
    for (let j = 0; j < K; j++) { const [a, b, A, B] = [at(j / K, -half), at((j + 1) / K, -half), at(j / K, half), at((j + 1) / K, half)]; for (const q of [-1, 1]) g.quad([[...a, q * 0.042], [...b, q * 0.042], [...B, q * 0.042], [...A, q * 0.042]], g.patch('marble', 0.06, 0.04), { n: [0, 0, q], c: 1.12 }); g.quad([[...a, -0.042], [...b, -0.042], [...b, 0.042], [...a, 0.042]], g.patch('marble', 0.06, 0.08), { n: [s * (a[1] - b[1]) * s, 0, 0].map((v, k) => (k === 0 ? s * 0.8 : k === 1 ? -0.6 : 0)), c: 0.86 }); }
  };
  for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * w; if (i < n - 1) rib(x, 1); if (i) rib(x, -1); }
  g.box([c, 0.845, 0], [L, 0.03, 0.2], { tile: 'gold', skip: '+x-x+y', bevel: 0.008 }).box([c, 0.905, 0], [L, 0.1, 0.29], { skip: '+x-x', cuts: 2, bevel: 0.022 });
}
function rail() {
  make('shelf', 'balustrade', (g) => { bay(g, -BAY, BAY); bay(g, 0, BAY); pier(g, -BAY, 1); pier(g, 0, 0); pier(g, BAY, 1); }, { seed: 4, reach: 0.5, deep: 0.3 });
  // the same in pieces: a bay to be stretched along x between two piers, and the piers
  make('shelf', 'railBay', (g) => bay(g, -BAY / 2, BAY), { seed: 9, reach: 0.5, deep: 0.3 });
  make('shelf', 'railPier', (g) => pier(g, 0, 0), { reach: 0.6 });
  make('shelf', 'railFinial', (g) => pier(g, 0, 1), { reach: 0.6 });
}

const spear = (g, x, y, s = 1, z = 0, tile = 'gold') => g.at({ p: [x, y, z], s }, () => g.lathe([[0.026, 0], [0.026, 0.02], [0.012, 0.035], [0.012, 0.07], [0.04, 0.1], [0, 0.27]], { n: 4, tile, T: 0.5 }));
function gate() {
  const X = 2.35, IN = 1.4;
  make('shelf', 'gate', (g) => {
    both((s) => g.at({ p: [s * X, 0, 0] }, () => {
      const f = Object.fromEntries(['+x', '-x', '+z', '-z'].map((k) => [k, 'plinth']));
      g.box([0, 0.12, 0], [0.98, 0.24, 0.98], { skip: '-y', bevel: 0.05 }).box([0, 0.5, 0], [0.8, 0.54, 0.8], { skip: '-y+y', faces: f }).box([0, 0.82, 0], [0.96, 0.11, 0.96], { bevel: 0.035 });
      g.lathe([[0.42, 0.875], [0.45, 0.92], [0.43, 0.965], [0.38, 0.98], [0.4, 1.01], [0.38, 1.05], [0.35, 1.07]], { n: 16, tile: 'gold' });
      g.lathe([[0.345, 1.06], [0.345, 2.4], [0.315, 3.74]], { n: 16, see: { key: 'flutes', R: 0.345, lo: 1.06, hi: 3.74, k: 1 } });
      g.lathe([[0.32, 3.72], [0.37, 3.75], [0.375, 3.78], [0.33, 3.82]], { n: 16, tile: 'gold' });
      // its capital: two rows of acanthus that curl over at the tip, a volute under each corner of the slab and a flower between them
      const warm = (k) => [1.2 * k, 1.03 * k, 0.76 * k];
      g.lathe([[0.31, 3.81], [0.31, 4.0], [0.35, 4.16], [0.47, 4.34]], { n: 12, c: [0.74, 0.58, 0.36] });
      const leaf = (a, h, r0) => g.at({ r: [0, a, 0] }, () => {
        const row = [[0, 0, 0.085, 0.62], [0.012, 0.42, 0.115, 0.82], [0.045, 0.78, 0.105, 0.98], [0.1, 0.98, 0.095, 1.08], [0.155, 0.96, 0.07, 1.08], [0.165, 0.84, 0.025, 1.0]].map(([o, y, w, k], i) => { const N = [[0.1, 1], [0.0, 1], [-0.25, 1], [0.8, 0.8], [1, 0.4], [0.2, 1]][i]; return [-1, 0, 1].map((q) => g.v([q * w, 3.81 + y * h, r0 + o - Math.abs(q) * 0.035], [q * 0.55, N[0], N[1]], g.uv('marble', 0.4 + q * 0.12, 0.7 - y * 0.3), { c: warm(k * (q ? 0.86 : 1.06)) })); });
        for (let j = 1; j < row.length; j++) for (const i of [0, 1]) { g.tri(row[j - 1][i], row[j - 1][i + 1], row[j][i + 1]); g.tri(row[j - 1][i], row[j][i + 1], row[j][i]); }
      });
      for (let k = 0; k < 8; k++) { leaf((k * PI) / 4 + PI / 8, 0.36, 0.335); leaf((k * PI) / 4, 0.21, 0.335); }
      for (let k = 0; k < 4; k++) g.at({ r: [0, (k * PI) / 2 + PI / 4, 0] }, () => {
        // seen from the side it is a scroll, as wide as the corner
        g.tube(curve([[0, 3.98, 0.4], [0, 4.14, 0.43], [0, 4.27, 0.5], [0, 4.325, 0.585]], 2), 0.05, { n: 4, tile: 'marble', c: warm(1) });
        g.at({ p: [0, 4.235, 0.6], r: [0, 0, PI / 2] }, () => g.lathe([[0, -0.062], [0.1, -0.062], [0.1, -0.062], [0.1, 0.062], [0.1, 0.062], [0, 0.062]], { n: 10, c: warm(0.72) }));
        both((s) => g.tube(Array.from({ length: 9 }, (_, i) => { const t = i / 8, a = PI / 2 - t * TAU * 1.3, r = 0.096 * (1 - 0.82 * t); return [s * 0.066, 4.235 + sin(a) * r, 0.6 + cos(a) * r]; }), 0.017, { n: 3, tile: 'marble', c: warm(1.05) }));
      });
      for (let k = 0; k < 4; k++) g.at({ r: [0, (k * PI) / 2, 0] }, () => { g.at({ p: [0, 4.27, 0.46], r: [PI / 2, 0, 0] }, () => g.lathe([[0.075, -0.05], [0.085, 0.01], [0.04, 0.04], [0, 0.05]], { n: 6, tile: 'gold' })); both((s) => g.tube([[s * 0.06, 4.05, 0.38], [s * 0.1, 4.2, 0.43], [s * 0.2, 4.29, 0.47], [s * 0.26, 4.24, 0.48], [s * 0.21, 4.2, 0.47]], 0.02, { n: 3, tile: 'marble', c: warm(1) })); });
      g.box([0, 4.4, 0], [1.0, 0.13, 1.0], { bevel: 0.05 }).box([0, 4.53, 0], [1.14, 0.14, 1.14], { bevel: 0.04 });
      // the pole its banner hangs from
      g.box([s * 0.35, 3.06, 0], [0.05, 0.5, 0.15], { tile: 'bronze', bevel: 0.015 });
      g.tube([[s * 0.34, 3.14, 0], [s * 1.32, 3.14, 0]], 0.026, { n: 6, tile: 'bronze' }).at({ p: [s * 1.3, 3.14, 0], r: [0, 0, -s * PI / 2] }, () => g.lathe([[0.03, 0], [0.045, 0.02], [0.02, 0.05], [0.05, 0.09], [0, 0.24]], { n: 6, tile: 'bronze' }));
      g.tube(curve([[s * 0.36, 2.86, 0], [s * 0.5, 2.9, 0], [s * 0.6, 3.12, 0]], 3), 0.018, { n: 4, tile: 'bronze' });
    }));
    // the iron frame: a post with a plait in it on either side, and the arch
    both((s) => {
      const a = s * IN, b = s * 1.82;
      for (const x of [a, a + s * 0.09, b - s * 0.06, b]) g.bar([x, 0.02, 0], [x, 2.55, 0], 0.045);
      g.card([(a + b) / 2 + s * 0.012, 1.3, 0], [0.1, 0, 0], [0, 1.16, 0], 'plait', { n: [0, 0.2, 1], c: 1.2 });
      for (const y of [0.12, 2.48]) g.bar([a, y, 0], [b, y, 0], 0.045);
      g.box([(a + b) / 2, 2.62, 0], [0.62, 0.08, 0.17], { tile: 'iron' }).box([(a + b) / 2, 2.69, 0], [0.56, 0.06, 0.13], { tile: 'iron', skip: '-y' });
      for (const y of [0.55, 1.55, 2.4, 3.3]) g.bar([b - (y > 3 ? s * 0.2 : 0), y, 0], [s * 2.04, y, 0], 0.05);
    });
    const arc = (r, k, n) => Array.from({ length: n + 1 }, (_, i) => { const a = PI - (i / n) * PI; return [cos(a) * r, 2.7 + sin(a) * k, 0]; });
    g.tube(arc(1.86, 1.62, 20), 0.045, { n: 4, tile: 'iron' }).tube(arc(1.76, 1.52, 20), 0.022, { n: 4, tile: 'iron' }).tube(arc(1.4, 1.17, 18), 0.04, { n: 4, tile: 'iron' });
    // the scrollwork between, and spears along the top
    both((s) => {
      // drawn on the flat, u along the band and v across it, and bent round
      const on = ([u, v]) => { const a = u / 1.55, r = 1.58 + v; return [s * cos(a) * r, 2.7 + sin(a) * (r - 0.235), 0]; };
      const p = 0.372;
      for (let i = 0; i < 6; i++) {
        // one wave from the foot of the arch to its crown, a scroll curling into each bend and a gold leaf in it
        const u0 = 0.06 + i * p, d = i % 2 ? -1 : 1, Q = Array.from({ length: 12 }, (_, k) => { const t = k / 11, a = PI - t * TAU * 1.45, r = (p / 2) * (t < 0.33 ? 1 : 1 - 0.86 * ((t - 0.33) / 0.67)); return [u0 + p / 2 + cos(a) * r, d * sin(a) * min(r, 0.165)]; });
        g.tube(Q.map(on), (t) => 0.026 - 0.008 * t, { n: 3, tile: 'iron' });
        for (const [a, l] of [[-0.5, 0.11], [0.25, 0.13], [1.0, 0.1]]) { const o = [u0 + p * 0.94, d * 0.05], x = [cos(a), -d * sin(a)], q = [-x[1], x[0]], P = (f, h, z) => { const v = on([o[0] - x[0] * 0.02 + x[0] * f * l + q[0] * h, o[1] + x[1] * f * l + q[1] * h]); return [v[0], v[1], z]; }, uv = g.patch('gold', 0.08, 0.08); for (const z of [-1, 1]) for (const h of [-1, 1]) g.quad([P(0, 0, z * 0.02), P(0.5, 0, z * 0.05), P(1, 0, z * 0.02), P(0.45, h * 0.036, z * 0.015)], uv, { n: [h * 0.4, 0.3, z] }); }
      }
      for (const a of [0.42, 0.68, 0.94]) spear(g, s * cos(a) * 1.87, 2.7 + sin(a) * 1.63, 1.35);
      // the pair on top: up from the band, over and outwards, and a smaller one from each in to the spear
      g.at({ s: [s, 1, 1] }, () => {
        g.tube([[1.0, 4.09, 0], [0.7, 4.24, 0], [0.46, 4.4, 0], [0.33, 4.55, 0], ...Array.from({ length: 13 }, (_, k) => { const t = k / 12, a = PI * 0.96 - t * TAU * 1.2, r = 0.14 * (1 - 0.72 * t); return [0.44 + cos(a) * r, 4.68 + sin(a) * r, 0]; })], (t) => 0.03 - 0.01 * t, { n: 4, tile: 'iron' });
        g.tube([[0.4, 4.46, 0], [0.24, 4.4, 0], [0.12, 4.46, 0], [0.05, 4.6, 0], [0.09, 4.75, 0], [0.18, 4.77, 0], [0.2, 4.68, 0], [0.14, 4.65, 0]], 0.02, { n: 3, tile: 'iron' });
        g.tube([[0.52, 4.35, 0], [0.38, 4.36, 0], [0.24, 4.34, 0]], 0.02, { n: 3, tile: 'iron' });
      });
    });
    g.at({ p: [0, 4.16, 0], s: [1.2, 1, 0.55] }, () => g.lathe([[0, -0.44], [0.05, -0.36], [0.03, -0.3], [0.12, -0.2], [0.15, 0.02], [0.13, 0.16], [0.05, 0.24], [0.035, 0.3], [0.035, 0.52], [0.06, 0.55], [0.035, 0.58], [0.045, 0.64], [0.11, 0.7], [0, 1.02]], { n: 8, tile: 'gold' }));
    g.at({ p: [0, 4.62, 0], s: [1, 1, 0.6] }, () => g.lathe([[0.04, -0.05], [0.075, 0], [0.04, 0.05]], { n: 8, tile: 'gold' }));
  }, { seed: 21, reach: 0.7, rays: 32 });
  // The two leaves, each from its hinge
  for (const s of [-1, 1]) make('shelf', 'gate', (g) => {
    const W = IN - 0.09, y = (t) => 2.02 + 0.5 * (t * t * (3 - 2 * t)), at = (t) => -s * (0.04 + t * (W - 0.05)); // t: 0 at the hinge, 1 where they meet
    g.bar([at(0), 0.06, 0], [at(0), 2.12, 0], 0.055); g.bar([at(1), 0.02, 0], [at(1), 2.74, 0], 0.07); spear(g, at(1), 2.74, 1.1); spear(g, at(0), 2.12, 0.6);
    for (const [d, r] of [[0, 0.022], [-0.24, 0.022]]) g.tube(Array.from({ length: 11 }, (_, i) => [at(i / 10), y(i / 10) + d, 0]), r, { n: 4, tile: 'iron' });
    // rings between the two curves, then along the middle and the foot
    const strip = (f, h, n) => { const id = []; for (let i = 0; i <= n; i++) for (const q of [0, 1]) id.push(g.v([at(i / n), f(i / n) + q * h, 0], [0, 0.2, 1], g.uv('rings', (i / n) * 0.998, 1 - q), { thin: 1, c: 1.15 })); for (let i = 0; i < n; i++) { const a = i * 2; g.tri(id[a], id[a + 2], id[a + 3]); g.tri(id[a], id[a + 3], id[a + 1]); } };
    strip((t) => y(t) - 0.235, 0.23, 10); strip(() => 1.12, 0.21, 1); strip(() => 0.16, 0.23, 1);
    for (const q of [1.11, 1.34, 0.15, 0.4]) g.bar([at(0), q, 0], [at(1), q, 0], 0.045);
    for (let i = 1; i < 6; i++) { const t = i / 6; g.bar([at(t), 0.02, 0], [at(t), y(t) + 0.02, 0], 0.028); spear(g, at(t), y(t), 1.15); }
    for (let i = 0; i < 5; i++) spear(g, at((i + 0.5) / 5 + 0.0), 0.41, 0.62);
    g.at({ p: [at(0.9), 1.26, 0], s: [0.12, 0.25, 0.07] }, () => g.lathe([[0, -1], [0.5, -0.8], [0.7, -0.4], [1, -0.1], [0.95, 0.25], [0.6, 0.5], [0.65, 0.75], [0, 1]], { n: 6, tile: 'gold' }));
    g.tube([[at(0.9), 1.3, 0.05], [at(0.9), 1.27, 0.13], [at(0.8), 1.25, 0.13]], 0.018, { n: 4 });
  }, { part: s < 0 ? 'leafL' : 'leafR', at: [s * IN, 0, 0], reach: 0.3, rays: 24 });
  make('shelf', 'gate', (g) => both((s) => g.at({ p: [s * (X + 0.86), 3.14, 0] }, () => g.card([0, -0.86, 0.0], [0.33, 0, 0], [0, 0.9, 0], 'banner', { crop: [0, 0.045, 1, 1], ny: 5, nx: 2, bend: 0.03, s: 0.34, sTop: 0, n: [0, 0.4, 1], c: 1.2 }))), { part: 'banners' });
}

// Eight flat sides, turned like a lathe's: rows [half its width, height, piece?]; a piece fills the side below its row, sharp fills it with plain stone
const OCT = Math.tan(PI / 8);
const octagon = (g, rows, { tile = 'marble', T = 1.6, c = 1 } = {}) => {
  for (let k = 0; k < 8; k++) {
    const a = (k * TAU) / 8, at = (r, y, q) => [sin(a) * r + cos(a) * r * OCT * q, y, cos(a) * r - sin(a) * r * OCT * q];
    for (let i = 1; i < rows.length; i++) {
      const [r0, y0] = rows[i - 1], [r1, y1, key] = rows[i], n = [sin(a) * (y1 - y0), r0 - r1, cos(a) * (y1 - y0)], l = Math.hypot(...n);
      if (l < 1e-6) continue;
      g.quad([at(r0, y0, -1), at(r0, y0, 1), at(r1, y1, 1), at(r1, y1, -1)], key ? g.whole(key) : g.patch(tile, max(r0, r1) * 2 * OCT, l, T), { n: n.map((v) => v / l), c });
    }
  }
};
// a flat gold hoop about y, half as wide as w and as thick as d
const shelfHoop = (g, r, w, d, { n = 40, tile = 'gold', arc = TAU, turn = 0 } = {}) =>
  g.lathe([[r - d, -w], [r + d, -w], [r + d, -w], [r + d, w], [r + d, w], [r - d, w], [r - d, w], [r - d, -w]], { n, tile, T: 0.8, arc, turn });
const ball = (g, [x, y, z], r, tile, n = 10) => g.at({ p: [x, y, z], s: r }, () => g.lathe([[0, -1], [0.38, -0.92], [0.71, -0.71], [0.92, -0.38], [1, 0], [0.92, 0.38], [0.71, 0.71], [0.38, 0.92], [0, 1]], { n, tile, T: 3 }));

// The blue urns that call a hidden pack, to be broken; and the three pools whose reflections move by themselves
function secrets() {
  make('shelf', 'blueUrn', (g) => {
    g.lathe([[0.62, 0], [0.62, 0.07], [0.62, 0.07], [0.56, 0.1], [0.5, 0.17], [0.5, 0.17], [0.4, 0.19]], { n: 16 });
    g.lathe([[0.42, 0.17], [0.44, 0.2], [0.4, 0.23], [0.25, 0.27], [0.21, 0.33], [0.27, 0.37], [0.27, 0.4], [0.2, 0.41]], { n: 16, tile: 'gold', T: 0.7 });
    const body = [[0.2, 0.4], [0.38, 0.47], [0.56, 0.63], [0.69, 0.85], [0.74, 1.08], [0.72, 1.28], [0.63, 1.47], [0.49, 1.6], [0.38, 1.66]];
    g.lathe(body, { n: 24, see: { key: 'glaze', R: 0.74, lo: 0.4, hi: 1.66, k: 1.75 } }); // a star before and behind, and plain blue under the handles
    g.lathe([[0.38, 1.64], [0.41, 1.665], [0.41, 1.69], [0.35, 1.71]], { n: 18, tile: 'gold', T: 0.7 });
    g.lathe([[0.345, 1.7], [0.29, 1.8], [0.285, 1.9], [0.33, 1.99], [0.4, 2.05]], { n: 18, tile: 'marble' });
    g.lathe([[0.4, 2.04], [0.46, 2.06], [0.475, 2.1], [0.44, 2.135], [0.38, 2.12], [0.31, 2.04], [0.31, 2.04]], { n: 18, tile: 'gold', T: 0.7 }).lathe([[0.31, 2.04], [0.26, 1.92], [0, 1.9]], { n: 12, tile: 'blue', c: 0.35 });
    both((d) => {
      g.tube(curve([[0.34 * d, 1.99, 0], [0.56 * d, 2.03, 0], [0.8 * d, 1.92, 0], [0.86 * d, 1.68, 0], [0.76 * d, 1.45, 0], [0.665 * d, 1.36, 0], [0.7 * d, 1.27, 0], [0.76 * d, 1.27, 0]], 2), (t) => 0.052 - 0.022 * t, { n: 5, tile: 'gold', cap: true });
      ball(g, [0.8 * d, 1.94, 0], 0.075, 'gold', 6);
    });
  }, { seed: 21, reach: 0.7 });
  make('shelf', 'mirrorPool', (g) => {
    g.course(1.99, 2.24, 0, 0.3, 16, { segs: 3 });
    g.lathe([[2.33, 0], [2.33, 0.07], [2.33, 0.07], [2.24, 0.1]], { n: 40 });
    g.lathe([[2.02, 0.29], [2.02, 0.33], [1.99, 0.345], [1.94, 0.345], [1.92, 0.33], [1.92, 0.29]], { n: 40, tile: 'gold', T: 0.7 });
    // its wall goes down under the water in blue
    for (let i = 0; i < 32; i++) { const at = (k, r, y) => [sin((k * TAU) / 32) * r, y, cos((k * TAU) / 32) * r], a = ((i + 0.5) * TAU) / 32, u = (i % 4) / 4; g.quad([at(i, 1.79, 0.2), at(i + 1, 1.79, 0.2), at(i + 1, 1.935, 0.335), at(i, 1.935, 0.335)], g.whole('mosaic', [u, 0, u + 0.25, 1]), { n: [[i, 0], [i + 1, 0], [i + 1, 0], [i, 0]].map(([k]) => [-sin((k * TAU) / 32) * 0.55, 0.83, -cos((k * TAU) / 32) * 0.55]) }); }
    for (let i = 0; i < 8; i++) g.at({ r: [0, ((i + 0.5) * TAU) / 8, 0], p: [sin(((i + 0.5) * TAU) / 8) * 2.12, 0.295, cos(((i + 0.5) * TAU) / 8) * 2.12] }, () => {
      g.box([0, 0.02, 0], [0.34, 0.07, 0.3], { bevel: 0.02, skip: '-y' }).lathe([[0.105, 0.055], [0.105, 0.08], [0.08, 0.09]], { n: 10, tile: 'gold', T: 0.5 }).lathe([[0.08, 0.085], [0.055, 0.115], [0, 0.125]], { n: 8, tile: 'blue', c: 1.15 });
    });
  }, { seed: 22, reach: 0.5, deep: 0.35 });
  make('shelf', 'mirrorPool', (g) => pool(g, 1.84, 0.255, 'still', 2.0, 32), { part: 'water' });
}

// A pigeon tower and the gilded cage on top of it. Lower than it was painted, three holes for five, or the camera would never see the cage
function perch() {
  const H = 2.69, D = 0.86;
  make('shelf', 'perch', (g) => {
    octagon(g, [[0.98, 0], [0.98, 0.26], [0.92, 0.31], [0.84, 0.31], [0.84, 0.46], [0.78, 0.52], [0.7, 0.54]]);
    for (let k = 0; k < 8; k++) { const a = (k * TAU) / 8, x = 0.7 * OCT; g.at({ r: [0, a, 0] }, () => g.quad([[-x, 0.54, 0.7], [x, 0.54, 0.7], [x, 2.92 - D, 0.7], [-x, 2.92 - D, 0.7]], g.whole('cote', [0, 0, 1, 1 - D / 2.38]), { n: [0, 0, 1] })); }
    octagon(g, [[0.7, 2.92 - D], [0.76, 2.97 - D], [0.76, 3.02 - D]], { c: 1.03 });
    octagon(g, [[0.755, 3.02 - D], [0.755, 3.2 - D, 'acanthus']]);
    octagon(g, [[0.755, 3.2 - D], [0.79, 3.22 - D], [0.79, 3.27 - D]], { tile: 'gold', T: 0.7 });
    octagon(g, [[0.79, 3.27 - D], [0.93, 3.36 - D], [0.93, H - 0.03], [0.9, H], [0, H]]);
    for (let k = 0; k < 8; k++) {
      const a = ((k + 0.5) * TAU) / 8, R = 0.7 / cos(PI / 8), at = (r, y) => [sin(a) * r, y, cos(a) * r];
      g.at({ p: at(R - 0.02, 0.54) }, () => g.lathe([[0.085, 0], [0.085, 0.08], [0.055, 0.12], [0.055, 2.28 - D], [0.085, 2.33 - D], [0.085, 2.4 - D]], { n: 6, turn: a })); // a shaft up each corner
      g.at({ p: at(0.88, H) }, () => g.lathe([[0.07, 0], [0.07, 0.05], [0.04, 0.07], [0.06, 0.12], [0, 0.36]], { n: 5 }));
      // what they land on, under every hole
      const b = (k * TAU) / 8; g.at({ r: [0, b, 0] }, () => { for (const y of [1.499 - D, 1.923 - D, 2.351 - D]) g.box([0, y, 0.75], [0.31, 0.05, 0.12], { bevel: 0, skip: '-z' }); });
    }
  }, { seed: 24, reach: 0.7 });
  make('shelf', 'perch', (g) => {
    const R = 0.66, bar = 14, gold = { tile: 'gold', T: 0.8 };
    g.lathe([[0.74, H], [0.75, H + 0.06], [0.7, H + 0.11], [0.62, H + 0.12], [0.62, H + 0.12]], { n: 28, ...gold }).lathe([[0.62, H + 0.115], [0, H + 0.115]], { n: 14, tile: 'bronze', T: 1.1 });
    for (let k = 0; k < bar; k++) { const a = (k * TAU) / bar, at = ([r, y]) => [sin(a) * r, H + y, cos(a) * r]; g.tube([[R, 0.1], [R, 0.85], [R * 0.98, 1.08], [R * 0.86, 1.34], [R * 0.6, 1.56], [0.13, 1.72]].map(at), 0.021, { n: 4, ...gold, up: [cos(a), 0, -sin(a)] }); }
    for (const [y, r, d] of [[0.9, R + 0.005, 0.036], [0.48, R + 0.005, 0.02]]) g.at({ p: [0, H + y, 0] }, () => shelfHoop(g, r, d, d * 0.8, { n: 28 }));
    g.lathe([[0.24, H + 1.66], [0.22, H + 1.72], [0.12, H + 1.8], [0.06, H + 1.86], [0.1, H + 1.93], [0.1, H + 1.98], [0.045, H + 2.03], [0.07, H + 2.1], [0.03, H + 2.17], [0.016, H + 2.3], [0.016, H + 2.86], [0.04, H + 2.9], [0, H + 3.02]], { n: 8, ...gold });
    // the swing its dove has left
    g.tube([[-0.24, H + 0.62, 0], [0.24, H + 0.62, 0]], 0.022, { n: 4, ...gold }); both((s) => g.bar([s * 0.22, H + 0.62, 0], [s * 0.05, H + 1.68, 0], 0.012, { tile: 'gold' }));
  }, { part: 'cage', seed: 25, reach: 0.4, deep: 0.3 });
  make('shelf', 'perch', (g) => {
    // its pennant streams off to one side, and one hangs down its front
    const n = 9, id = []; for (let k = 0; k <= n; k++) { const t = k / n, x = 0.02 + t * 1.25, y = H + 2.72 - 0.34 * t - 0.09 * sin(t * 7), z = 0.13 * sin(t * 6.2) * t ** 0.5, w = 0.17 - 0.03 * t; for (const s of [-1, 1]) id.push(g.v([x, y + s * w, z], [0.2 * cos(t * 6.2), 0.25, 1], g.uv('silk', s < 0 ? 1 : 0, t), { s: 0.7 * t })); }
    for (let k = 0; k < n; k++) { const i = k * 2; g.tri(id[i], id[i + 2], id[i + 3]); g.tri(id[i], id[i + 3], id[i + 1]); }
  }, { part: 'pennant', deep: 0 });
}

// Dame Parasol's: three leaves of wrought iron, the eclipse on the middle one
function screen() {
  const W = 1.24, leaf = (g, h, rise, art) => {
    const top = (x) => h + rise * (1 - abs(x / (W / 2 - 0.03)) ** 1.7), X = W / 2 - 0.03, iron = { tile: 'iron' }, foot = 0.3, mid = 0.84;
    both((s) => { g.bar([s * X, 0.16, 0], [s * X, h + 0.1, 0], 0.075, iron); g.box([s * X, 0.09, 0], [0.2, 0.18, 0.34], { bevel: 0.025, skip: '-y' }); g.at({ p: [s * X, h + 0.08, 0] }, () => g.lathe([[0.06, 0], [0.065, 0.03], [0.035, 0.06], [0.06, 0.12], [0.05, 0.17], [0.018, 0.22], [0, 0.42]], { n: 6, tile: 'gold', T: 0.6 })); });
    for (const [y, tile] of [[foot, 'iron'], [mid, 'gold'], [mid + 0.07, 'iron']]) g.bar([-X, y, 0], [X, y, 0], tile === 'gold' ? 0.035 : 0.055, { tile });
    for (let i = 0; i < 2; i++) g.card([(i - 0.5) * X, (foot + mid) / 2, 0], [X / 2, 0, 0], [0, (mid - foot) / 2, 0], 'scrolls', { n: [0, 0.2, 1] });
    // its pointed top, with a second line of iron over it and spikes along that
    const P = Array.from({ length: 9 }, (_, i) => { const x = -X + (i / 4) * X; return [x, top(x), 0]; });
    g.tube(P, 0.036, { n: 4, ...iron, up: [0, 0, 1] });
    g.tube(P.map(([x, y]) => [x * 0.97, y + 0.11 + 0.05 * (1 - abs(x / X)), 0]), 0.02, { n: 4, tile: 'gold', up: [0, 0, 1] });
    for (let i = 1; i < 8; i++) spear(g, P[i][0], P[i][1] + 0.06, i === 4 ? 1.7 : 0.8);
    // night, drawn tight in the frame
    const N = 8, id = []; for (let i = 0; i <= N; i++) { const x = -X + (2 * X * i) / N; for (const v of [0, 0.5, 1]) { const lo = mid + 0.09, y = mix(lo, top(x) - 0.02, v), u = i / N; id.push(g.v([x, y, -0.012 - 0.03 * sin(u * PI) * sin(v * PI)], [0.15 * cos(u * PI), 0.05, 1], g.uv(art, u, 1 - (y - lo) / (top(0) - lo)), { c: 1.12 })); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < 2; j++) { const a = i * 3 + j; g.tri(id[a], id[a + 3], id[a + 4]); g.tri(id[a], id[a + 4], id[a + 1]); }
    both((s) => { for (let k = 0; k < 4; k++) { const y = mix(mid + 0.3, h - 0.25, k / 3); g.at({ p: [s * (X - 0.045), y, 0.01], r: [PI / 2, 0, 0] }, () => shelfHoop(g, 0.045, 0.012, 0.012, { n: 8 })); } });
  };
  make('shelf', 'screen', (g) => {
    leaf(g, 2.6, 0.8, 'eclipse');
    both((s) => g.at({ p: [s * (W / 2 + (W / 2) * cos(0.42)), 0, (W / 2) * sin(0.42)], r: [0, -s * 0.42, 0] }, () => leaf(g, 2.15, 0.58, 'night')));
  }, { seed: 27, reach: 0.6 });
}

// The eclipse in the middle of its hoops. Each hoop is a part, about the middle of the sun
function orrery() {
  const Y = 2.8, at = [0, Y, 0];
  make('shelf', 'orrery', (g) => {
    octagon(g, [[1.2, 0], [1.2, 0.2], [1.16, 0.24], [0.98, 0.24], [0.98, 0.42], [0.94, 0.46], [0.74, 0.46]]);
    octagon(g, [[0.74, 0.46], [0.66, 0.56], [0.62, 0.56]], { tile: 'gold', T: 0.7 });
    octagon(g, [[0.6, 0.56], [0.6, 0.92, 'plinth'], [0.72, 1.0], [0.72, 1.08], [0, 1.08]]);
    g.lathe([[0.46, 1.08], [0.46, 1.14], [0.3, 1.2], [0.17, 1.3], [0.14, 1.42], [0.24, 1.5], [0.25, 1.58], [0.14, 1.65], [0.1, 1.73], [0.1, 2.0]], { n: 14, tile: 'gold', T: 0.9 });
    for (let k = 0; k < 4; k++) { const a = ((k + 0.5) * TAU) / 4; g.tube(curve([[0.13, 1.4], [0.36, 1.38], [0.45, 1.26], [0.36, 1.14], [0.47, 1.1]], 2).map(([r, y]) => [sin(a) * r, y, cos(a) * r]), 0.036, { n: 4, tile: 'bronze', up: [cos(a), 0, -sin(a)] }); }
    // the fork that carries it all, open at the top
    g.at({ p: at, r: [PI / 2, 0, 0] }, () => shelfHoop(g, 2.42, 0.075, 0.05, { n: 36, arc: PI * 1.24, turn: -PI * 0.62 }));
    both((s) => g.at({ p: [s * sin(PI * 0.62) * 2.42, Y - cos(PI * 0.62) * 2.42, 0] }, () => { g.lathe([[0.1, -0.05], [0.12, 0.02], [0.06, 0.1], [0.09, 0.18], [0, 0.55]], { n: 7, tile: 'gold', T: 0.6 }); }));
    // the sun, put out; its fire stands round it and does not turn
    ball(g, at, 0.86, 'umbra', 20);
    g.at({ p: at, r: [PI / 2, 0, 0] }, () => shelfHoop(g, 0.93, 0.06, 0.045, { n: 32 }));
    for (let k = 0; k < 24; k++) { const a = (k * TAU) / 24, L = k % 2 ? 0.26 : k % 4 ? 0.42 : 0.62, w = 0.075, p = (r, d, z) => [sin(a) * r + cos(a) * d, Y + cos(a) * r - sin(a) * d, z], tip = p(0.96 + L, 0, 0), uv = g.patch('gold', 0.2, 0.3, 0.8);
      for (const z of [1, -1]) for (const s of [1, -1]) { const A = p(0.95, s * w, 0), B = p(0.95, 0, z * 0.05), n = [cos(a) * s * 0.5, -sin(a) * s * 0.5, z * 0.85], I = [A, B, tip].map((q, i) => g.v(q, n, uv[i], { c: 1.12 })); g.tri(I[0], I[1], I[2]); } }
  }, { seed: 28, reach: 0.9, deep: 0.4 });
  for (const [part, r, tilt, worlds] of [['hoop1', 2.24, [0.5, 0, 0.32], [[0.4, 0.2, 'blue'], [3.3, 0.11, 'gold']]], ['hoop2', 1.94, [-0.62, 0, 0.5], [[2.1, 0.16, 'marble'], [5.1, 0.1, 'bronze']]], ['hoop3', 1.66, [0.2, 0, -0.8], [[4.2, 0.13, 'bronze'], [1.1, 0.08, 'blue']]]])
    make('shelf', 'orrery', (g) => g.at({ r: tilt }, () => {
      shelfHoop(g, r, 0.055, 0.022, { n: 44 });
      for (const [a, s, tile] of worlds) { ball(g, [sin(a) * r, 0, cos(a) * r], s, tile, 12); if (s > 0.15) g.at({ p: [sin(a) * r, 0, cos(a) * r], r: [0.4, 0, 0.3] }, () => shelfHoop(g, s * 1.5, 0.008, s * 0.16, { n: 16, tile: 'gold' })); }
      for (let k = 0; k < 12; k++) { const a = (k * TAU) / 12; g.at({ r: [0, a, 0] }, () => g.box([0, 0, r + 0.03], [0.022, 0.15, 0.03], { tile: 'bronze', bevel: 0 })); }
    }), { part, at, deep: 0 });
}

/* ---------- the Painted Orchards ---------- */
const fruit = (g, key, rows, R, lo, hi, { n = 9, k = 0.94 } = {}) => g.lathe(rows, { n, see: { key, R, lo, hi, k } });
const stalk = (g, y, h, lean = 0.1) => g.tube([[0, y - 0.04, 0], [lean * 0.4, y + h * 0.5, 0], [lean, y + h, 0]], (t) => 0.028 + 0.012 * t, { n: 4, tile: 'bark', c: [0.62, 0.5, 0.36], cap: true });
const leafAt = (g, o, a, len = 0.4, droop = 0.35, c = 1) => { const X = [cos(a) * len * 0.5, -droop * len * 0.5, sin(a) * len * 0.5], w = len * 0.2, Y = [-sin(a) * w * 0.7, w * 0.85, cos(a) * w * 0.7]; g.card(add(o, X), X, Y, 'leaf', { n: [0, 1, 0], bend: 0.03, nx: 2, c, s: 0.1 }); };
// as wide as the stand-in: half a metre round, its foot at nought
const PEARS = {
  pearGold: (g, n = 12) => { fruit(g, 'pearGold', [[0, 0.02], [0.2, 0], [0.4, 0.08], [0.5, 0.27], [0.505, 0.42], [0.45, 0.62], [0.34, 0.8], [0.255, 0.96], [0.235, 1.08], [0.2, 1.19], [0.1, 1.26], [0, 1.27]], 0.51, 0, 1.28, { n }); stalk(g, 1.25, 0.28); leafAt(g, [0.03, 1.38, 0.02], PI - 0.5, 0.56, 0.5); },
  pearIvory: (g, n = 12) => { fruit(g, 'pearIvory', [[0, 0.02], [0.24, 0], [0.42, 0.08], [0.505, 0.26], [0.5, 0.42], [0.41, 0.62], [0.31, 0.79], [0.255, 0.92], [0.22, 1.02], [0.12, 1.1], [0, 1.11]], 0.51, 0, 1.12, { n }); stalk(g, 1.09, 0.28); leafAt(g, [0.03, 1.2, 0.02], 0.4, 0.56, 0.5); leafAt(g, [0.03, 1.22, 0.02], PI + 0.6, 0.42, 0.4); },
  pearGourd: (g, n = 12) => { fruit(g, 'gourd', [[0, 0.02], [0.24, 0], [0.42, 0.09], [0.505, 0.27], [0.5, 0.42], [0.42, 0.6], [0.335, 0.74], [0.315, 0.86], [0.34, 0.99], [0.34, 1.1], [0.27, 1.26], [0.13, 1.37], [0, 1.4]], 0.51, 0, 1.52, { n }); g.lathe([[0.15, 1.36], [0.1, 1.41], [0.055, 1.48], [0.04, 1.6], [0, 1.62]], { n: 7, tile: 'gold', T: 0.5 }); },
};
const apple = (g, key, x, y, z, s, { yaw = 0, tip = 0, stem = 1 } = {}) => g.at({ p: [x, y, z], r: [tip, yaw, 0], s }, () => { fruit(g, key, [[0, -0.84], [0.55, -0.86], [0.93, -0.4], [1, 0.08], [0.82, 0.58], [0.45, 0.82], [0.12, 0.72], [0, 0.66]], 1, -0.95, 0.9, { n: 8, k: 0.86 }); if (stem) g.tube([[0, 0.66, 0], [0.12, 1.15, 0]], 0.07, { n: 3, tile: 'bark', c: [0.55, 0.42, 0.3] }); });
const small = (g, key, x, y, z, s, o) => g.at({ p: [x, y, z], r: [o?.tip ?? 0, o?.yaw ?? 0, o?.roll ?? 0], s }, () => { fruit(g, key, [[0, 0.02], [0.36, 0.05], [0.505, 0.3], [0.45, 0.6], [0.28, 0.9], [0.2, 1.1], [0, 1.2]], 0.51, 0, 1.28, { n: 8 }); g.tube([[0, 1.18, 0], [0.08, 1.45, 0]], 0.035, { n: 3, tile: 'bark', c: [0.55, 0.42, 0.3] }); if (o?.leaf) { leafAt(g, [0.05, 1.35, 0], 0.4, 0.62, 0.3); leafAt(g, [0.05, 1.35, 0], PI - 0.3, 0.62, 0.3); } });
const flower = (g, o, n, s, seed = 0, sway = 0.1) => { const a = seed * 2.4, l = Math.hypot(...n), N = n.map((v) => v / l), U = Math.abs(N[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], X0 = [U[1] * N[2] - U[2] * N[1], U[2] * N[0] - U[0] * N[2], U[0] * N[1] - U[1] * N[0]], k = Math.hypot(...X0), X = X0.map((v) => v / k), Y = [N[1] * X[2] - N[2] * X[1], N[2] * X[0] - N[0] * X[2], N[0] * X[1] - N[1] * X[0]]; g.card(o, X.map((v, i) => (v * cos(a) + Y[i] * sin(a)) * s), Y.map((v, i) => (v * cos(a) - X[i] * sin(a)) * s), 'flower' + (1 + (seed % 3)), { n: add(N, [0, 1, 0], 0.5), s: sway }); };
// a cloud of blossom: three crossed cards, lit as if it were round
const puff = (g, o, s, seed, c = 1, sway = 0.12) => {
  const R = rng(seed * 77 + 5);
  // they look the way the camera comes from: forwards, to either side, and up
  for (let k = 0; k < 3; k++) { const a = [-1.05, 0, 1.05][k] + R(-0.25, 0.25), t = 0.55 + R(-0.2, 0.25), w = R(-0.5, 0.5), X0 = [cos(a), 0, -sin(a)], Y0 = [-sin(a) * sin(t), cos(t), -cos(a) * sin(t)], X = X0.map((v, i) => v * cos(w) + Y0[i] * sin(w)), Y = Y0.map((v, i) => (v * cos(w) - X0[i] * sin(w)) * s); g.card(add(o, [sin(a) * cos(t), sin(t), cos(a) * cos(t)], s * 0.16), X.map((v) => v * s), Y, 'mass' + (1 + ((seed + k) % 2)), { n: (u, v) => { const p = add(X.map((q) => q * u), Y, v / s); return add([p[0], p[1] * 0.8, p[2]], [0, 0.75, 0]); }, c, s: sway, nx: 2, ny: 2 }); }
};
// `up` is how the sprig was painted: growing upwards, or out to the right
const sprig = (g, o, dir, s, key, sway = 0.16, looks = [-0.6, 0.6]) => { const up = key === 'sprig1', L = Math.hypot(...dir), D = dir.map((v) => v / L); for (const a of looks) { const F = [sin(a) * 0.85, 0.5, cos(a) * 0.85], S2 = [D[1] * F[2] - D[2] * F[1], D[2] * F[0] - D[0] * F[2], D[0] * F[1] - D[1] * F[0]], l = Math.hypot(...S2) || 1, W = S2.map((v) => (v / l) * s); up ? g.card(add(o, D, s * 0.7), W, D.map((v) => v * s), key, { n: [0, 1, 0.5], s: sway }) : g.card(add(o, D, s * 0.7), D.map((v) => v * s), W.map((v) => -v), key, { n: [0, 1, 0.5], s: sway }); } };

function tree() {
  make('orchards', 'tree', (g) => {
    g.lathe([[0.82, 0.1], [0.95, 0.16], [0.95, 0.16]], { n: 24, tile: 'marble' }).lathe([[0.95, 0.16], [1.0, 0.185], [0.985, 0.215]], { n: 24, tile: 'gold' });
    g.lathe([[0.985, 0.21], [1.06, 0.34], [1.065, 0.46], [1.02, 0.58]], { n: 24, tile: 'mended', T: 1.3 }).lathe([[1.02, 0.575], [1.05, 0.6], [1.03, 0.63]], { n: 24, tile: 'gold' });
    g.lathe([[1.03, 0.63], [1.12, 0.67], [1.13, 0.75], [1.1, 0.78], [1.1, 0.78], [0.95, 0.78], [0.93, 0.76], [0.93, 0.76], [0.92, 0.66]], { n: 24, tile: 'marble' });
    { const q = Array.from({ length: 13 }, (_, k) => { const a = (k / 12) * TAU; return g.v([sin(a) * 0.93, 0.69, cos(a) * 0.93], [0, 1, 0], g.uv('soil', 0.5 + sin(a) * 0.48, 0.5 + cos(a) * 0.48), { c: 0.9 }); }), o = g.v([0, 0.76, 0], [0, 1, 0], g.uv('soil', 0.5, 0.5)); for (let k = 0; k < 12; k++) g.tri(o, q[k], q[k + 1]); }
    for (let i = 0; i < 5; i++) g.at({ r: [0, (i * TAU) / 5, 0] }, () => { g.at({ p: [0, 0.08, 0.95], s: [0.19, 0.095, 0.16] }, () => g.lathe([[0.7, -0.85], [1, -0.3], [0.8, 0.5], [0.3, 1]], { n: 7, tile: 'gold' })); for (const d of [-0.9, -0.45, 0, 0.45, 0.9]) g.at({ p: [d * 0.1, 0.14, 0.97], r: [-0.05, 0, -d * 0.85], s: [0.045, 0.22, 0.06] }, () => g.lathe([[0.6, 0], [1, 0.6], [0.7, 1.05], [0, 1.25]], { n: 5, tile: 'gold' })); });
    const T = curve([[0.02, 0.7, 0], [0.05, 1.05, 0.02], [0.12, 1.5, 0.06], [-0.05, 1.95, 0.08], [-0.24, 2.35, 0.02], [-0.2, 2.8, -0.04], [-0.06, 3.2, 0], [-0.12, 3.7, 0.08], [-0.24, 4.2, 0.05]], 2);
    g.tube(T, (t) => 0.44 * (1 - t) ** 0.62 + 0.1 * Math.exp(-((t / 0.08) ** 2)) + 0.05, { n: 9, tile: 'bark', T: 2.4, laps: 4 });
    const limb = (P, r, o) => g.tube(curve(P, 2), (t) => r * (1 - 0.78 * t) + 0.012, { n: 5, tile: 'bark', T: 0.9, ...o });
    const B = [
      [[-0.18, 2.5, 0.05], [-0.55, 2.86, 0.18], [-0.95, 2.95, 0.3], [-1.3, 2.7, 0.42], [-1.62, 2.6, 0.5]],
      [[-0.55, 2.86, 0.18], [-0.95, 3.2, 0.1], [-1.4, 3.42, 0.0], [-1.9, 3.5, -0.1], [-2.35, 3.65, -0.1]],
      [[-0.18, 2.75, 0], [0.35, 2.95, 0.12], [0.8, 3.05, 0.2], [1.2, 3.42, 0.24], [1.8, 3.4, 0.2], [2.45, 3.55, 0.1]],
      [[0.0, 2.0, 0.1], [0.32, 2.35, 0.3], [0.75, 2.42, 0.5], [1.1, 2.62, 0.62], [1.62, 2.45, 0.7]],
      [[-0.1, 3.45, 0], [-0.5, 3.85, 0.1], [-0.9, 4.15, 0.2], [-1.35, 4.45, 0.25], [-1.7, 4.75, 0.2]],
      [[-0.1, 3.3, 0], [0.25, 3.75, -0.1], [0.7, 4.3, -0.1], [1.2, 4.6, 0], [1.6, 4.95, 0]],
      [[-0.2, 4.1, 0.05], [-0.55, 4.7, 0.05], [-0.85, 5.35, 0.0]],
      [[-0.18, 4.0, 0.05], [0.2, 4.75, 0.1], [0.5, 5.5, 0.05]],
      [[-0.1, 3.1, -0.05], [-0.2, 3.5, -0.6], [-0.4, 3.75, -1.1], [-0.5, 3.8, -1.5]],
      [[-0.1, 3.5, 0.05], [0.1, 3.9, 0.55], [0.15, 4.1, 1.0], [0.1, 4.1, 1.35]],
      [[-0.9, 4.15, 0.2], [-0.95, 4.5, 0.15], [-0.85, 4.8, 0.05]],
      [[0.7, 4.3, -0.1], [0.72, 4.6, 0.05], [0.8, 4.95, 0.1]],
      [[0.8, 3.05, 0.2], [1.2, 3.1, 0.3], [1.6, 3.35, 0.3], [1.85, 3.7, 0.25]],
    ];
    B.forEach((P, i) => limb(P, [0.17, 0.12, 0.21, 0.14, 0.15, 0.15, 0.1, 0.1, 0.12, 0.11, 0.06, 0.06, 0.08][i]));
    // two old knots
    for (const [p, r, s] of [[[-0.02, 1.86, 0.3], [PI / 2 - 0.1, 0, 0.15], 0.8], [[0.36, 1.45, 0.26], [PI / 2, 0, -0.8], 0.7]]) g.at({ p, r, s: [0.11 * s, 0.1, 0.19 * s] }, () => { g.lathe([[1.25, -0.6], [1.15, 0.2], [0.85, 0.42], [0.62, 0.1]], { n: 9, tile: 'bark', T: 1 }); g.lathe([[0.7, 0.12], [0, -0.1]], { n: 9, tile: 'bark', c: [0.32, 0.25, 0.2] }); });
    // its roots climb over the rim and hang there
    for (let i = 0; i < 9; i++) { const a = i * 0.698 + 0.25, q = g.R(-0.14, 0.14), d = (r, y, w = 0) => [sin(a + w) * r, y, cos(a + w) * r], hang = g.R(0.18, 0.46); limb([d(0.25, 1.12), d(0.5, 0.88, q), d(0.84, 0.8, -q * 0.5), d(1.08, 0.83, q * 0.3), d(1.2, 0.7, q * 0.4), d(1.18, 0.72 - hang * 0.7, q * 0.7), d(1.21, 0.68 - hang, q)], g.R(0.075, 0.115), { n: 5 }); }
    // blossom: clouds behind, then flowers, then sprigs at the ends
    const C = [
      [-1.8, 3.5, 0.0, 0.5], [-1.38, 3.42, 0.22, 0.44], [-1.6, 3.32, -0.35, 0.44], // to the left
      [-1.3, 4.45, 0.15, 0.5], [-0.9, 4.72, -0.12, 0.48], [-0.95, 4.3, -0.4, 0.42], // above it
      [-0.25, 5.15, 0.0, 0.46], [0.3, 5.2, -0.1, 0.46], // the top
      [1.05, 4.6, -0.1, 0.5], [1.42, 4.72, 0.1, 0.44], [0.75, 4.75, -0.35, 0.42], // and down the other side
      [1.72, 3.62, 0.05, 0.5], [2.12, 3.5, 0.05, 0.38], [1.4, 3.6, -0.35, 0.42],
      [1.4, 2.66, 0.66, 0.36], [0.12, 4.12, 1.15, 0.38], [-0.45, 3.95, -1.35, 0.5], [0.2, 4.35, -0.9, 0.46],
    ];
    C.forEach(([x, y, z, s], i) => puff(g, [x, y, z], s, i + 1, y < 3.6 ? 0.98 : 1.04));
    const R = rng(41);
    for (let i = 0; i < 58; i++) { const [x, y, z, s] = C[i % C.length], a = R(-1.5, 1.5) * (z < -0.5 ? 2 : 1), e = R(-0.1, 1.0), n = [sin(a) * cos(e), sin(e), cos(a) * cos(e)]; flower(g, add([x, y, z], n, s * R(0.5, 0.85)), n, R(0.19, 0.27), i); }
    const S = [[B[4].at(-1), [-0.6, 0.75, 0.2], 0.42, 'sprig1'], [B[5].at(-1), [0.7, 0.7, 0.1], 0.42, 'sprig1'], [B[6].at(-1), [-0.35, 0.93, 0], 0.42, 'sprig1'], [B[7].at(-1), [0.4, 0.9, 0], 0.42, 'sprig1'], [B[2].at(-1), [0.95, 0.25, 0.1], 0.4, 'sprig2'], [B[1].at(-1), [-0.95, 0.3, 0], 0.42, 'sprig2'], [B[0].at(-1), [-0.85, -0.45, 0.3], 0.4, 'sprig4'], [B[3].at(-1), [0.85, -0.4, 0.4], 0.4, 'sprig4'], [B[8].at(-1), [-0.2, 0.3, -0.9], 0.42, 'sprig2'], [B[9].at(-1), [0.1, 0.1, 1], 0.4, 'sprig2']];
    for (const [o, d, s, k] of S) sprig(g, o, d, s, k);
  }, { seed: 6, reach: 0.8 });
  make('orchards', 'tree', (g) => {
    for (const [x, y, z] of [[-1.5, 2.55, 0.48], [1.35, 2.5, 0.68], [1.95, 3.35, 0.16], [0.95, 3.8, 0.9], [-1.35, 3.95, 0.55], [-0.62, 4.75, 0.5], [0.3, 4.05, 1.4], [1.15, 4.75, 0.45], [-1.75, 3.45, 0.5], [-0.15, 5.1, 0.5], [0.5, 3.0, -0.75], [-0.9, 3.35, -1.0]]) {
      g.tube([[x, y, z], [x + 0.02, y - 0.24, z]], 0.012, { n: 3, tile: 'bark', c: 0.7 }); g.at({ p: [x + 0.02, y - 0.72, z], r: [0, x * 3, 0], s: 0.42 }, () => fruit(g, 'pearGold', [[0, 0.02], [0.36, 0.05], [0.505, 0.3], [0.45, 0.62], [0.28, 0.9], [0.22, 1.1], [0, 1.25]], 0.51, 0, 1.28, { n: 8 })); leafAt(g, [x, y - 0.2, z], x * 2, 0.34, 0.6); leafAt(g, [x, y - 0.2, z], x * 2 + 2.6, 0.34, 0.6);
    }
  }, { part: 'pears', ground: false });
}

const loop = (g, o, dir, r, k, n = 9) => { const [x, y, z] = dir, l = Math.hypot(x, z) || 1, A = [z / l, 0, -x / l], B = [A[1] * z - A[2] * y, A[2] * x - A[0] * z, A[0] * y - A[1] * x]; g.tube(Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * TAU; return add(add(o, A, cos(a) * r), B, sin(a) * r); }), k, { n: 4, tile: k > 0.02 ? 'rope' : 'gold', T: 0.35 }); };
function bough() {
  // out from a wall along +z, its plate against the wall
  const P = curve([[0, 0, 0.04], [0, 0.06, 0.42], [0, 0.1, 0.85], [0.02, 0.3, 1.25], [0, 0.56, 1.55], [-0.02, 0.6, 1.95], [0, 0.5, 2.3], [0.03, 0.55, 2.7]], 3), at = (z) => P.reduce((b, p) => (Math.abs(p[2] - z) < Math.abs(b[2] - z) ? p : b));
  const HANG = [['a', 0.72, 0.62, 'pearGold', 0.5], ['b', 1.35, 0.72, 'pearGourd', 0.66], ['c', 1.82, 0.42, 'pearIvory', 0.48], ['d', 2.25, 0.42, 'pearIvory', 0.56], ['e', 1.02, 0.5, 'pearIvory', 0.42, [0.27, 0.18, 1.02]], ['f', 1.8, 0.98, 'pearIvory', 0.4, [0.56, 0.3, 1.8]]];
  make('orchards', 'bough', (g) => {
    // its plate: wide in the middle, two scrolls and a leaf at either end
    g.box([0, -0.05, 0.045], [0.38, 0.72, 0.09], { tile: 'gold', bevel: 0.03 }).box([0, -0.05, 0.1], [0.24, 0.62, 0.06], { tile: 'gold', bevel: 0.025, skip: '-z' }).box([0, -0.05, 0.045], [0.2, 1.04, 0.09], { tile: 'gold', bevel: 0.03 });
    both((s) => g.at({ p: [0, s * 0.5 - 0.05, 0.05], s: [1, s, 1] }, () => {
      both((q) => { g.at({ p: [q * 0.13, 0, 0], r: [PI / 2, 0, 0] }, () => g.lathe([[0.08, -0.05], [0.08, 0.05], [0.08, 0.05], [0, 0.05]], { n: 9, tile: 'gold' })); g.tube(Array.from({ length: 9 }, (_, i) => { const t = i / 8, a = -PI / 2 + t * TAU * 1.1; return [q * (0.13 + cos(a) * 0.075 * (1 - 0.7 * t)), sin(a) * 0.075 * (1 - 0.7 * t), 0.055]; }), 0.016, { n: 3 }); });
      for (const [a, l, w] of [[0, 0.27, 0.075], [0.62, 0.17, 0.045], [-0.62, 0.17, 0.045]]) g.at({ p: [0, 0.04, 0], r: [0, 0, a], s: [w, l, 0.06] }, () => g.lathe([[0.7, -0.1], [1, 0.3], [0.7, 0.65], [0, 1.02]], { n: 6, tile: 'gold' }));
    }));
    // and the bracket: one long S from the scroll at its foot to the curl under the bough, with two little ones off it
    const yz = (Q) => Q.map(([a, b]) => [0, b, a]), curl = (x, y, r, a0, turns, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = a0 + t * TAU * turns, q = r * (1 - 0.7 * t); return [x + cos(a) * q, y + sin(a) * q]; });
    g.tube(yz([...curl(0.27, -0.56, 0.1, PI * 0.9, 1.1).reverse(), [0.2, -0.42], [0.3, -0.33], [0.42, -0.27], [0.54, -0.22], ...curl(0.5, -0.11, 0.16, -0.9, 1.15, 12)]), 0.034, { n: 5, T: 0.5 });
    g.tube(yz([[0.24, -0.38], ...curl(0.25, -0.24, 0.065, -1.4, 0.95, 8)]), 0.022, { n: 4 }).tube(yz([[0.36, -0.3], ...curl(0.42, -0.41, 0.06, 2.4, -0.95, 8)]), 0.022, { n: 4 }).tube(yz([[0.6, -0.18], [0.68, -0.08], [0.76, -0.04]]), 0.026, { n: 4 });
    g.tube(P, (t) => 0.2 * (1 - t) ** 0.85 + 0.028, { n: 8, tile: 'bark', T: 0.9, cap: true });
    // a lesser limb behind it, for the two that hang further back
    g.tube(curve([[0.02, 0.1, 0.72], [0.2, 0.17, 0.92], [0.34, 0.2, 1.12], [0.46, 0.2, 1.42], [0.56, 0.3, 1.8], [0.62, 0.42, 2.05]], 2), (t) => 0.07 * (1 - 0.7 * t), { n: 5, tile: 'bark', T: 0.8 });
    const twig = (Q, r = 0.04) => g.tube(curve(Q, 2), (t) => r * (1 - 0.7 * t) + 0.006, { n: 4, tile: 'bark', T: 0.7 });
    const T = [[[0, 0.16, 0.8], [0.06, 0.42, 0.98], [0.1, 0.62, 1.12], [0.12, 0.85, 1.22]], [[0, 0.05, 0.78], [-0.14, -0.06, 1.0], [-0.24, -0.12, 1.2]], [[0, 0.5, 1.42], [-0.05, 0.78, 1.6], [-0.08, 0.86, 1.85], [-0.12, 1.05, 2.1]], [[0, 0.52, 2.25], [0.08, 0.36, 2.45], [0.14, 0.1, 2.6]], [[0.03, 0.55, 2.68], [-0.02, 0.68, 2.9]]];
    T.forEach((q) => twig(q));
    T.forEach((q, i) => sprig(g, q.at(-1), [[0.2, 0.7, 0.5], [0.4, -0.3, 0.8], [-0.2, 0.7, 0.7], [0.2, -0.75, 0.5], [0, 0.3, 0.95]][i], 0.26, ['sprig1', 'sprig1', 'sprig1', 'sprig4', 'sprig2'][i], 0.08, i === 1 ? [1.1] : [1.1, 2.3]));
    for (const [x, y, z, a, l] of [[0.1, 0.72, 1.18, 1.2, 0.2], [0.05, 0.5, 1.04, -1.9, 0.17], [-0.1, 0.95, 1.95, 1.9, 0.2], [0.17, 0.24, 2.52, 1.4, 0.18], [-0.24, -0.1, 1.2, 1.9, 0.22], [-0.16, -0.06, 1.0, -2.2, 0.17], [0, 0.66, 2.85, 1.6, 0.2]]) leafAt(g, [x, y, z], a, l * 1.25, 0.2);
    for (const [i, [x, y, z]] of [[0.23, 0.18, 0.5], [-0.25, 0.22, 0.42], [-0.27, 0.06, 0.58], [-0.24, 0.25, 0.7], [-0.02, 0.58, 1.02], [0.12, 0.66, 1.16], [-0.27, -0.05, 1.12], [-0.12, 0.9, 1.92], [-0.18, 0.86, 1.78], [0.24, 0.24, 0.66], [-0.05, 0.3, 2.5]].entries()) flower(g, [x, y, z], [x < 0 ? -1 : 1, 0.35, (z - 0.8) * 0.3], z < 0.8 ? 0.2 : 0.155, i, 0.04);
    for (const [, z, , , , o] of HANG) { const c = o ?? at(z); for (const d of o ? [0] : [-0.035, 0, 0.035]) loop(g, [c[0], c[1], z + d], [0, 0.25, 1], o ? 0.06 : z < 1 ? 0.17 : z < 1.6 ? 0.155 : 0.12, 0.021, 8); }
    g.tube(curve([[0, 0.28, 1.35], [0.06, 0.08, 1.6], [0.05, 0.1, 1.95], [0, 0.4, 2.25]], 4), 0.017, { n: 4, tile: 'rope', T: 0.4 });
  }, { ground: false, reach: 0.5 });
  // each pear swings from its own loop of rope
  for (const [k, z, len, kind, s, o] of HANG) make('orchards', 'bough', (g) => {
    const top = kind === 'pearGold' ? 1.5 : kind === 'pearIvory' ? 1.35 : 1.6, foot = -len - top * s;
    g.tube([[0, -0.1, 0], [0.004, -len / 2, 0], [0, -len, 0]], 0.017, { n: 4, tile: 'rope', T: 0.35 }); loop(g, [0, -len + 0.0, 0], [1, 0, 0], 0.045, 0.012, 7); g.at({ p: [0, -0.24, 0] }, () => g.lathe([[0, -0.035], [0.034, 0], [0, 0.035]], { n: 5, tile: 'rope', T: 0.3 })); g.at({ p: [0, foot, 0], s, r: [0, PI / 2 + (z - 1.5) * 0.35, 0] }, () => PEARS[kind](g, o ? 8 : 10));
  }, { part: 'pear_' + k, at: o ?? at(z), ground: false, reach: 0.4 });
  // the same, cut and set in a marble foot: what site_pieces.js calls a bough, as wide and as high as that was
  make('orchards', 'boughFoot', (g) => {
    g.lathe([[0.62, 0], [0.66, 0.03], [0.66, 0.1], [0.6, 0.13]], { n: 18, tile: 'marble' }).lathe([[0.6, 0.13], [0.625, 0.15], [0.59, 0.175]], { n: 18, tile: 'gold' }).lathe([[0.57, 0.17], [0.5, 0.3], [0.5, 0.44]], { n: 18, tile: 'mended', T: 1 }).lathe([[0.5, 0.43], [0.535, 0.455], [0.5, 0.48]], { n: 18, tile: 'gold' }).lathe([[0.5, 0.48], [0.55, 0.52], [0.55, 0.58], [0.52, 0.6], [0.52, 0.6], [0, 0.6]], { n: 18, tile: 'marble' });
    const T = curve([[0.02, 0.55, -0.24], [0.06, 0.95, -0.34], [-0.04, 1.4, -0.38], [0.04, 1.85, -0.26], [0.02, 2.2, 0.0], [-0.02, 2.28, 0.27], [0.04, 2.22, 0.5]], 2);
    g.tube(T, (t) => 0.17 * (1 - t) ** 0.8 + 0.035 + 0.08 * Math.exp(-((t / 0.08) ** 2)), { n: 8, tile: 'bark', T: 0.9, cap: true });
    const twig = (Q, r) => g.tube(curve(Q, 2), (t) => r * (1 - 0.75 * t) + 0.008, { n: 5, tile: 'bark', T: 0.8 });
    twig([[-0.03, 1.4, -0.38], [-0.3, 1.66, -0.3], [-0.52, 1.95, -0.22], [-0.6, 2.2, -0.2]], 0.075); twig([[0.02, 1.62, -0.35], [0.32, 1.82, -0.28], [0.54, 2.1, -0.18], [0.66, 2.3, -0.1]], 0.075); twig([[0.03, 2.05, -0.12], [0.1, 2.35, -0.2], [0.05, 2.55, -0.25]], 0.05);
    [[-0.52, 2.1, -0.18, 0.3], [0.52, 2.15, -0.12, 0.3], [0.05, 2.5, -0.25, 0.28]].forEach(([x, y, z, s], i) => { puff(g, [x - 0.12, y - 0.06, z], s * 0.76, i + 30, 1.03, 0.08); puff(g, [x + 0.13, y + 0.1, z - 0.04], s * 0.68, i + 41, 1.03, 0.08); for (let k = 0; k < 6; k++) { const a = k * 1.05 - 2.4 + i, n = [sin(a) * 0.9, k % 2 ? 0.75 : 0.1, cos(a) * 0.8]; flower(g, add([x, y, z], n, s * 0.85), n, 0.15, i * 4 + k, 0.08); } });
    sprig(g, [-0.6, 2.2, -0.2], [-0.4, 0.9, 0.2], 0.2, 'sprig1', 0.08); sprig(g, [0.64, 2.3, -0.1], [0.3, 0.9, 0.2], 0.2, 'sprig1', 0.08); leafAt(g, [0.02, 2.25, 0.5], 1.2, 0.3, 0.4); leafAt(g, [0.0, 2.25, 0.5], 2.4, 0.26, 0.3);
    for (const d of [-0.035, 0, 0.035]) loop(g, [-0.02, 2.28, 0.27 + d], [0, 0.1, 1], 0.085, 0.02, 8);
  }, { reach: 0.6 });
  make('orchards', 'boughFoot', (g) => { g.tube([[0, -0.06, 0], [0, -0.3, 0]], 0.018, { n: 4, tile: 'rope', T: 0.35 }); loop(g, [0, -0.32, 0], [1, 0, 0], 0.045, 0.012, 7); g.at({ p: [0, -1.38, 0], s: 0.7 }, () => PEARS.pearGold(g, 12)); }, { part: 'pear', at: [-0.02, 2.28, 0.27], ground: false, reach: 0.4 });
  for (const k in PEARS) make('orchards', k, (g) => PEARS[k](g, 14), { reach: 0.5, deep: 0.45 });
  // the two that the fights tell apart by colour, glazed for it: frost blue and thorn red
  for (const [k, from, glaze] of [['pearFrost', 'pearIvory', [0.5, 0.88, 1.22]], ['pearThorn', 'pearGourd', [1.22, 0.36, 0.5]]]) make('orchards', k, (g) => { PEARS[from](g, 14); for (let i = 0; i < g.c.length; i++) g.c[i] *= glaze[i % 3]; }, { reach: 0.5, deep: 0.45 });
}

function post(g, x, h = 2.1) {
  g.at({ p: [x, 0, 0], s: h / 2.1 }, () => {
    const sq = { square: 1, turn: PI / 4, n: 4 };
    g.box([0, 0.075, 0], [0.32, 0.15, 0.32], { tile: 'gold', skip: '-y', bevel: 0.03 });
    const cage = (y0, r0, y1, r1) => { for (let k = 0; k < 4; k++) g.at({ r: [0, (k * PI) / 2, 0] }, () => g.quad([[-r0, y0, r0], [r0, y0, r0], [r1, y1, r1], [-r1, y1, r1]], g.whole('lantern', k % 2 ? [0.5, 0.05, 0.96, 0.95] : [0.04, 0.05, 0.5, 0.95]), { n: [0, 0, 1], c: 1.05 })); };
    cage(0.15, 0.13, 0.35, 0.085); g.box([0, 0.365, 0], [0.22, 0.04, 0.22], { tile: 'gold', bevel: 0.012 });
    g.lathe([[0.078, 0.38], [0.078, 0.9], [0.078, 1.28]], { n: 8, tile: 'mended', T: 1.1 });
    g.box([0, 1.29, 0], [0.22, 0.04, 0.22], { tile: 'gold', bevel: 0.012 }); cage(1.31, 0.085, 1.49, 0.13); g.box([0, 1.52, 0], [0.33, 0.07, 0.33], { tile: 'gold', bevel: 0.03 });
    g.lathe([[0.09, 1.55], [0.09, 1.58], [0.055, 1.62], [0.05, 1.67], [0.1, 1.72], [0.1, 1.72], [0, 2.1]], { ...sq, tile: 'gold', T: 0.7 });
  });
}
// briars woven along x, from a to b; h: how high it reaches
function weave(g, a, b, lo, hi, { waves, thorns = 0.3, flowers = 10, r = 0.055, seed = 1, n = 6, over = 0.12, strands = 7 } = {}) {
  const L = b - a, R = rng(seed), mid = (lo + hi) / 2, A = (hi - lo) / 2, S = [[0, 1, 0.9], [2.1, 1, 0.92], [4.2, 1, 0.88], [1.0, -1, 0.8], [3.4, -1.35, 0.95], [5.2, -1.2, 0.9], [0.6, 1.7, 0.7]].slice(0, strands);
  S.forEach(([ph, dir, k], j) => {
    const N = Math.round(waves * (strands > 5 ? 24 : 15)), path = Array.from({ length: N + 1 }, (_, i) => { const t = i / N, w = t * waves * TAU * dir * (0.92 + 0.05 * j) + ph; return [a + t * L, mid + sin(w) * A * k + 0.03 * sin(t * 31 + j), over * cos(w * 0.5 + j * 2.2) * 0.9]; }), P = curve(path, 1), rad = (t) => r * (j < 3 ? 1 : 0.66) * (1 - 0.25 * Math.abs(t - 0.5));
    g.tube(P, rad, { n, tile: 'briar', T: 0.8, c: [1.12, 1, 0.92][j % 3], laps: 1 });
    for (let d = R(thorns); d < L - 0.05; d += thorns * R(0.7, 1.3)) { const f = (d / L) * (P.length - 1), i = Math.min(P.length - 2, f | 0), o = P[i].map((v, q) => mix(v, P[i + 1][q], f - i)), D = add(P[i + 1], P[i], -1), up = R() < 0.5 ? -1 : 1, l = Math.hypot(...D), e = R(-0.5, 0.5), nrm = [(-D[1] / l) * up, (D[0] / l) * up, e], q = add(o, nrm, rad(0.5) * 0.7); g.tube([q, add(add(q, nrm, 0.08), D.map((v) => (v / l) * 0.02)), add(add(q, nrm, 0.21), D.map((v) => (v / l) * 0.08))], (t) => 0.042 * (1 - t) ** 0.8, { n: 3, tile: 'thorn', T: 0.2, laps: 1 }); }
  });
  for (let i = 0; i < flowers; i++) { const x = a + L * ((i + R(0.2, 0.8)) / flowers), s = i % 2 ? 1 : -1, w = R(0.1, 0.9); flower(g, [x, mix(lo, hi, w), s * (over + 0.07)], [R(-0.4, 0.4), 0.35, s], R(0.15, 0.21), i, 0.02); if (i % 3 === 0) leafAt(g, [x + 0.1, mix(lo, hi, w) + 0.05, s * over], s * PI / 2 + 0.6, 0.26, 0.2); }
}
function thorns() {
  make('orchards', 'trellis', (g) => { weave(g, -2.2, 2.2, 0.36, 2.06, { waves: 1.02, n: 4, strands: 6, thorns: 0.36, flowers: 16, r: 0.064, seed: 3, over: 0.1 }); both((s) => post(g, s * 2.2, 3.1)); both((s) => g.tube(curve([[s * 2.05, 0.55, 0.12], [s * 2.3, 0.75, 0.16], [s * 2.42, 1.15, 0.05], [s * 2.3, 1.55, -0.13], [s * 2.05, 1.8, -0.08]], 3), 0.045, { n: 5, tile: 'briar', T: 0.8 })); }, { reach: 0.6 });
  // One unit along +z, to be stretched to the length of a warning: the thorns are drawn for eight metres
  make('orchards', 'hedge', (g) => g.at({ s: [1, 1, 1 / 8.2], p: [0, 0, 0] }, () => g.at({ r: [0, -PI / 2, 0] }, () => weave(g, 0, 8.2, 0.12, 1.12, { waves: 2.6, thorns: 0.34, flowers: 24, r: 0.065, seed: 8, n: 5, over: 0.2, strands: 5 }))), { ground: false, deep: 0 });
  make('orchards', 'stake', (g) => post(g, 0, 2.1), { reach: 0.4 });
}

const plate = (g, x, y, z, r, yaw = 0) => g.at({ p: [x, y, z], r: [0, yaw, 0], s: r }, () => { const rows = [[0, 0.03], [0.62, 0.03], [0.7, 0.1], [0.97, 0.15], [1, 0.12], [0.95, 0.04]], n = 16, Q = rows.map(([q, h], i) => Array.from({ length: n + 1 }, (_, k) => { const a = (k / n) * TAU; return g.v([sin(a) * q, h, cos(a) * q], i > 3 ? [sin(a), 0.1, cos(a)] : [sin(a) * (i === 2 ? -0.6 : -0.1), 1, cos(a) * (i === 2 ? -0.6 : -0.1)], g.uv('dish', 0.5 + sin(a) * q * 0.46, 0.5 + cos(a) * q * 0.46), { c: 1.05 }); })); for (let i = 1; i < rows.length; i++) for (let k = 0; k < n; k++) { if (rows[i - 1][0]) g.tri(Q[i - 1][k], Q[i][k + 1], Q[i - 1][k + 1]); g.tri(Q[i - 1][k], Q[i][k], Q[i][k + 1]); } });
const china = (g, x, y, z, r) => g.at({ p: [x, y, z], s: r }, () => { g.lathe([[0.55, 0], [0.85, 0.06], [0.99, 0.13], [0.99, 0.13]], { n: 20 }).lathe([[0.98, 0.13], [1.0, 0.15], [0.96, 0.17], [0.94, 0.16]], { n: 20, tile: 'gold' }).lathe([[0.94, 0.16], [0.7, 0.1], [0, 0.1]], { n: 20, T: 3 }); });
const goblet = (g, x, y, z, s = 1, yaw = 0) => g.at({ p: [x, y, z], r: [0, yaw, 0], s }, () => { const o = { n: 10, see: { key: 'goblet', R: 0.115, lo: 0, hi: 0.4, k: 0.92 } }; g.lathe([[0.1, 0], [0.095, 0.02], [0.03, 0.05], [0.022, 0.1], [0.035, 0.13], [0.022, 0.16], [0.06, 0.19], [0.1, 0.25], [0.112, 0.38], [0.115, 0.42]], o); g.lathe([[0.115, 0.42], [0.103, 0.42], [0.103, 0.42], [0.095, 0.3], [0, 0.24]], { n: 10, tile: 'marble', c: 0.8 }); });
const vase = (g, x, y, z, s = 1, yaw = 0) => g.at({ p: [x, y, z], r: [0, yaw, 0], s }, () => { g.lathe([[0.11, 0], [0.115, 0.02], [0.08, 0.05], [0.1, 0.1], [0.155, 0.24], [0.16, 0.32], [0.12, 0.42], [0.085, 0.48], [0.085, 0.5], [0.105, 0.55]], { n: 12, see: { key: 'vase', R: 0.165, lo: 0, hi: 0.54, k: 0.95 } }); g.lathe([[0.105, 0.545], [0.112, 0.56], [0.1, 0.565], [0.07, 0.5]], { n: 12, tile: 'gold' }); for (const [a, k, x] of [[-0.45, 1, 0], [0.6, 0.86, 0.04], [1.5, 0.62, -0.02]]) g.card([x, 0.52 + 0.27 * k, -x], [cos(a) * 0.33 * k, 0, sin(a) * 0.33 * k], [0, 0.28 * k, 0], 'posy', { crop: [0, 0, 1, 0.84], n: [0, 1, 0.35], s: 0.03, bend: 0.09, nx: 2 }); for (const [i, [X, Y, Z]] of [[-0.13, 0.75, 0.12], [0.1, 0.68, 0.16], [0.17, 0.83, 0.04], [-0.04, 0.9, 0.05], [0.02, 0.76, -0.17]].entries()) flower(g, [X, Y, Z], [X, 0.25, Z], 0.075, i, 0.03); });
const heap = (g, x, y, z, s, list) => g.at({ p: [x, y, z], s }, () => { const R = rng(list.length * 7); for (const [k, X, Y, Z, q, o] of list) (k.startsWith('pear') ? small : apple)(g, k, X, Y, Z, q, { yaw: R(-0.5, 0.5), tip: R(-0.25, 0.25), ...o }); });
function bowlOf(g, x, y, z, s) { g.at({ p: [x, y, z], s }, () => {
  g.lathe([[0.42, 0], [0.43, 0.03], [0.4, 0.05]], { n: 18, tile: 'gold' }).lathe([[0.4, 0.05], [0.25, 0.14], [0.24, 0.2], [0.3, 0.23]], { n: 18 });
  g.lathe([[0.3, 0.23], [0.52, 0.31], [0.66, 0.44], [0.72, 0.6]], { n: 24, see: { key: 'bowl', R: 0.72, lo: 0.2, hi: 0.6, k: 0.96 } }).lathe([[0.72, 0.6], [0.77, 0.63], [0.77, 0.68], [0.72, 0.7], [0.72, 0.7], [0.66, 0.66], [0.5, 0.45], [0, 0.4]], { n: 24 });
  heap(g, 0, 0.62, 0, 1, [['appleRed', -0.4, 0.12, 0.05, 0.235], ['appleIvory', -0.12, 0.34, -0.12, 0.25], ['apple', -0.13, 0.1, 0.36, 0.25], ['appleIvory', 0.24, 0.09, 0.36, 0.215], ['pearGold', 0.3, -0.02, -0.06, 0.42, { leaf: 1 }], ['apple', 0.53, 0.06, 0.1, 0.1, { stem: 0 }], ['apple', 0.05, 0.1, -0.42, 0.23], ['appleRed', 0.42, 0.08, -0.36, 0.2], ['pearIvory', -0.38, -0.02, -0.36, 0.36]]);
  for (const [i, [X, Y, Z]] of [[-0.42, 0.72, 0.42], [0.06, 0.98, 0.2], [0.5, 0.74, 0.42], [0.15, 0.98, -0.2]].entries()) flower(g, [X, Y, Z], [X, 0.8, Z + 0.3], 0.12, i, 0);
}); }
function altar() {
  const L = 3.85, W = 1.65, top = 1.4;
  make('orchards', 'altar', (g) => {
    g.box([0, 0.13, 0], [L, 0.26, W], { skip: '-y', bevel: 0.04, cuts: 3 }).box([0, 0.28, 0], [L - 0.14, 0.05, W - 0.14], { tile: 'gold', skip: '-y', bevel: 0.015 });
    g.box([0, 0.69, 0], [L - 0.3, 0.8, W - 0.3], { skip: '-y+y', faces: { '+z': 'altarFront', '-z': 'altarFront', '+x': 'altarSide', '-x': 'altarSide' }, bevel: 0.01 });
    g.box([0, 1.13, 0], [L - 0.18, 0.13, W - 0.18], { skip: '-y+y', faces: { '+z': 'frieze', '-z': 'frieze', '+x': 'frieze', '-x': 'frieze' }, bevel: 0.01 }).box([0, 1.21, 0], [L - 0.1, 0.045, W - 0.1], { tile: 'gold', skip: '-y+y', bevel: 0.012 });
    g.box([0, 1.315, 0], [L, 0.17, W], { bevel: 0.04, tile: 'marble', cuts: 3 });
  }, { seed: 2 });
  make('orchards', 'altar', (g) => {
    bowlOf(g, 0.12, 0, -0.12, 0.8);
    china(g, -1.12, 0, 0.12, 0.52); heap(g, -1.12, 0.1, 0.12, 1, [['apple', -0.2, 0.15, -0.05, 0.155], ['appleRed', 0.05, 0.16, -0.2, 0.16], ['apple', 0.03, 0.14, 0.14, 0.16], ['appleIvory', 0.27, 0.12, 0.02, 0.13], ['apple', -0.22, 0.06, 0.22, 0.07, { stem: 0 }], ['apple', -0.1, 0.06, 0.32, 0.075, { stem: 0 }]]);
    china(g, 1.3, 0, -0.08, 0.42); heap(g, 1.3, 0.08, -0.08, 1, [['pearIvory', -0.14, -0.01, 0.04, 0.3], ['pearIvory', 0.04, -0.01, -0.16, 0.28], ['apple', 0.16, 0.12, 0.09, 0.14]]);
    for (const [i, [x, y, z]] of [[-1.38, 0.2, 0.36], [-0.86, 0.2, 0.42], [1.26, 0.16, 0.26], [0.62, 0.025, 0.42], [-0.3, 0.02, 0.6], [-1.62, 0.02, -0.4], [0.7, 0.02, 0.1]].entries()) flower(g, [x, y, z], [0, 1, i < 3 ? 0.8 : 0.02], i < 3 ? 0.11 : i < 4 ? 0.12 : 0.07, i, 0);
  }, { part: 'offering', at: [0, top, 0], reach: 0.5 });
}
function table() {
  const L = 5.54, W = 1.9, top = 1.4;
  make('orchards', 'table', (g) => {
    g.box([0, top - 0.06, 0], [L, 0.12, W], { bevel: 0.03, tile: 'mended', cuts: 4, T: 1.3 });
    for (const s of [-1, 1]) { for (let k = -2; k < 2; k++) { const x = (k + 0.5) * 1.18; g.quad([[x - s * 0.58, top - 0.32, s * (W / 2 - 0.13)], [x + s * 0.58, top - 0.32, s * (W / 2 - 0.13)], [x + s * 0.58, top - 0.12, s * (W / 2 - 0.13)], [x - s * 0.58, top - 0.12, s * (W / 2 - 0.13)]], g.whole('apron'), { n: [0, 0, s] }); } g.quad([[s * (L / 2 - 0.13), top - 0.32, s * 0.7], [s * (L / 2 - 0.13), top - 0.32, -s * 0.7], [s * (L / 2 - 0.13), top - 0.12, -s * 0.7], [s * (L / 2 - 0.13), top - 0.12, s * 0.7]], g.whole('apron'), { n: [s, 0, 0] }); }
    g.quad([[-L / 2 + 0.14, top - 0.31, W / 2 - 0.14], [L / 2 - 0.14, top - 0.31, W / 2 - 0.14], [L / 2 - 0.14, top - 0.31, -W / 2 + 0.14], [-L / 2 + 0.14, top - 0.31, -W / 2 + 0.14]], g.patch('marble', 1, 1), { n: [0, -1, 0], c: 0.6 });
    // cabriole legs, out at the knee and in at the ankle; the painter saw one corner on
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.at({ p: [sx * (L / 2 - 0.22), 0, sz * (W / 2 - 0.22)] }, () => {
      const f = Object.fromEntries(['+x', '-x', '+z', '-z'].map((k) => [k, 'rosette']));
      g.box([0, top - 0.22, 0], [0.32, 0.21, 0.32], { faces: f, skip: '+y', bevel: 0.012 }).box([0, top - 0.345, 0], [0.33, 0.045, 0.33], { tile: 'gold', bevel: 0.015 });
      const row = [[1.04, 0.13, 0.0], [0.92, 0.165, 0.03], [0.76, 0.15, 0.03], [0.5, 0.1, 0.0], [0.28, 0.08, -0.02], [0.14, 0.11, 0.02], [0.07, 0.135, 0.04], [0, 0.12, 0.04]];
      for (let k = 0; k < 4; k++) { const a = (k * PI) / 2, c = cos(a), s = sin(a), Q = row.map(([y, r, o]) => [-1, 1].map((q) => { const x = q * r, z = r; return g.v([x * c + z * s + sx * o, y, -x * s + z * c + sz * o], [s + c * q * 0.45, 0, c - s * q * 0.45], g.uv('leg', k % 2 ? 0.5 + (q + 1) * 0.22 : 0.06 + (q + 1) * 0.22, 1 - y / 1.04), {}); })); for (let j = 1; j < Q.length; j++) { g.tri(Q[j - 1][0], Q[j][0], Q[j][1]); g.tri(Q[j - 1][0], Q[j][1], Q[j - 1][1]); } }
    });
    // the runner along it, and the cloth across: each lies on the stone and falls over the edge
    const cloth = (P, key, o) => { const N = 10, id = []; for (let j = 0; j <= 4; j++) for (let i = 0; i <= N; i++) { const u = i / N, v = j / 4, f = v ** 1.3 * (0.035 * sin(u * 19) + 0.02 * sin(u * 33 + 1)); id.push(g.v(P(u, v, f), o, g.uv(key, 0.01 + u * 0.98, 0.02 + v * 0.95), { c: 1 + 0.9 * v * 0.1 * cos(u * 19), thin: 1, s: 0.05 * v })); } for (let j = 0; j < 4; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i; g.tri(id[a], id[a + 1], id[a + N + 2]); g.tri(id[a], id[a + N + 2], id[a + N + 1]); } };
    const X = 1.82, Z = 0.56, y1 = top + 0.012, y2 = top + 0.024, E = W / 2 + 0.025, F = L / 2 + 0.025;
    const flat = (x0, x1, z0, z1, y, tile, c = 1) => { const nx = Math.ceil((x1 - x0) / 1.5), nz = Math.ceil((z1 - z0) / 1.5); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = mix(x0, x1, i / nx), b = mix(x0, x1, (i + 1) / nx), p = mix(z0, z1, j / nz), q = mix(z0, z1, (j + 1) / nz); g.quad([[a, y, q], [b, y, q], [b, y, p], [a, y, p]], g.patch(tile, min(1.5, b - a), min(1.5, q - p)), { n: [0, 1, 0], c }); } };
    flat(-X, X, -E, E, y1, 'linen'); flat(-F, F, -Z, Z, y2, 'linen', 1.02);
    both((s) => { flat(-F, F, s * (Z - 0.09) - 0.014, s * (Z - 0.09) + 0.014, y2 + 0.003, 'gold'); for (const z of [-1, 1]) flat(s * (X - 0.09) - 0.014, s * (X - 0.09) + 0.014, min(z * E, z * Z), max(z * E, z * Z), y1 + 0.003, 'gold'); });
    both((s) => { cloth((u, v, f) => [s * mix(-X, X, u), y1 - v * 0.78, s * (E + 0.012 + f + v * 0.03)], 'drop', [0, 0.12, s]); cloth((u, v, f) => [s * (F + 0.012 + f * 0.6 + v * 0.03), y2 - v * 0.74, -s * mix(-Z, Z, u)], 'dropEnd', [s, 0.12, 0]); });
  }, { seed: 14, reach: 0.9 });
  make('orchards', 'table', (g) => {
    const y = 0.03;
    g.at({ p: [0, y, 0], s: 0.78 }, () => { g.lathe([[0.36, 0], [0.37, 0.03], [0.2, 0.1], [0.19, 0.15], [0.3, 0.19]], { n: 16, see: { key: 'fruitBowl', R: 0.62, lo: 0, hi: 0.52, k: 0.96 } }).lathe([[0.3, 0.19], [0.48, 0.28], [0.62, 0.48], [0.64, 0.52]], { n: 16, see: { key: 'fruitBowl', R: 0.64, lo: 0, hi: 0.56, k: 0.96 } }).lathe([[0.635, 0.51], [0.66, 0.53], [0.63, 0.545], [0.55, 0.42], [0, 0.36]], { n: 16, tile: 'gold' }); heap(g, 0, 0.5, 0, 1, [['apple', -0.36, 0.08, 0.2, 0.17], ['appleIvory', -0.05, 0.08, 0.42, 0.17], ['appleRed', 0.27, 0.08, 0.32, 0.17], ['apple', 0.43, 0.08, 0, 0.17], ['apple', -0.3, 0.08, -0.26, 0.17], ['appleRed', 0.1, 0.08, -0.4, 0.17], ['pearGold', -0.18, 0.18, 0.02, 0.3], ['appleRed', 0.06, 0.32, 0.18, 0.16], ['pearGold', 0.22, 0.16, -0.05, 0.3], ['pearGold', 0.02, 0.36, -0.04, 0.32, { leaf: 1 }]]); });
    both((s) => { vase(g, s * 1.95, y, -s * 0.12, 1.05, s); for (const [x, z] of [[s * 1.05, 0.62], [s * 1.05, -0.62]]) { plate(g, x, 0.012, z, 0.3, x); for (const [d, k] of [[-0.42, 0], [0.4, 1], [0.48, 1]]) g.box([x + d, 0.025, z], [0.022, 0.012, k ? 0.4 : 0.36], { tile: 'gold', bevel: 0, skip: '-y' }).box([x + d, 0.026, z - Math.sign(z) * 0.17], [k ? 0.035 : 0.055, 0.012, 0.12], { tile: 'gold', bevel: 0, skip: '-y' }); goblet(g, x + 0.12, y, z - Math.sign(z) * 0.4, 1, x); } });
    flower(g, [0.62, y + 0.02, 0.38], [0, 1, 0.05], 0.12, 2, 0);
  }, { part: 'setting', at: [0, top, 0], reach: 0.4 });
  make('orchards', 'plate', (g) => plate(g, 0, 0, 0, 0.3), { deep: 0.3 });
  make('orchards', 'goblet', (g) => goblet(g, 0, 0, 0), { deep: 0.4, reach: 0.3 });
  make('orchards', 'vase', (g) => vase(g, 0, 0, 0), { deep: 0.4, reach: 0.3 });
  make('orchards', 'fruitBowl', (g) => bowlOf(g, 0, 0, 0, 0.8), { reach: 0.4 });
}

/* the feast: what the Guest Beneath the Table lays, and the dish that wants a pear */
// a strip laid round it from the row below to the row above: `laps` copies of its piece, every other one mirrored
const feastBand = (g, [r0, y0], [r1, y1], key, laps, { n = 48, c = 1, crop = [0, 1] } = {}) => {
  const per = n / laps, l = Math.hypot(r1 - r0, y1 - y0), N = [(y1 - y0) / l, (r0 - r1) / l];
  for (let j = 0; j < laps; j++) {
    const Q = Array.from({ length: per + 1 }, (_, i) => { const a = ((j + i / per) / laps) * TAU, u = mix(crop[0], crop[1], j % 2 ? 1 - i / per : i / per); return [[r0, y0, 1], [r1, y1, 0]].map(([r, y, v]) => g.v([sin(a) * r, y, cos(a) * r], [sin(a) * N[0], N[1], cos(a) * N[0]], g.uv(key, u, v), { c })); });
    for (let i = 0; i < per; i++) { g.tri(Q[i][0], Q[i + 1][0], Q[i + 1][1]); g.tri(Q[i][0], Q[i + 1][1], Q[i][1]); }
  }
};
// a bell of beaten gold, in lobes: rows [radius, height, how deep the grooves are]
const lobes = (g, rows, count, { n = 6, tile = 'bell' } = {}) => {
  const N = count * n, R = (i, k) => { const u = (k % n) / n; return rows[i][0] * (1 - rows[i][2] * (1 - sin(u * PI) ** 0.6)); },
    P = (i, k) => { const a = (k / N) * TAU, r = R(i, ((k % N) + N) % N); return [sin(a) * r, rows[i][1], cos(a) * r]; },
    Q = rows.map((row, i) => Array.from({ length: N + 1 }, (_, k) => {
      const a = P(i, k - 1), b = P(i, k + 1), c = P(max(0, i - 1), k), d = P(min(rows.length - 1, i + 1), k), x = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], y = [d[0] - c[0], d[1] - c[1], d[2] - c[2]],
        f = (k / count / n) * 4 % 2, groove = k % n === 0 ? 1 - min(0.5, row[2] * 7) : 1;
      return g.v(P(i, k), [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], g.uv(tile, f > 1 ? 2 - f : f, 1 - i / (rows.length - 1)), { c: 1.08 * groove });
    }));
  for (let i = 1; i < rows.length; i++) for (let k = 0; k < N; k++) { g.tri(Q[i - 1][k], Q[i - 1][k + 1], Q[i][k + 1]); g.tri(Q[i - 1][k], Q[i][k + 1], Q[i][k]); }
};
// One place of the mouth in the floor, 1 long: whatever it is made of comes round again after a metre, light and all
const GUM = [[3.0, 0.1], [2.93, 0.36], [2.78, 0.46], [2.6, 0.4], [2.46, 0.2], [2.36, -0.03]];
function seat(g) {
  const TEETH = [[0.15, 1.42, 0.17], [0.41, 0.84, 0.12], [0.655, 1.14, 0.15], [0.89, 0.7, 0.115]], n = 8;
  both((s) => {
    // a rail of chased gold, outside
    for (const [k, crop] of [[0, [0.02, 0.98]], [1, [0.98, 0.02]]]) g.quad([[s * 3.08, -0.05, k / 2], [s * 3.08, -0.05, (k + 1) / 2], [s * 3.08, 0.36, (k + 1) / 2], [s * 3.08, 0.36, k / 2]], g.whole('scrolls', [crop[0], 0, crop[1], 1]), { n: [s, 0, 0], c: 1.1 });
    const lip = [[3.08, 0.36], [3.095, 0.4], [3.05, 0.45], [2.99, 0.42], [2.95, 0.3]];
    for (let i = 1; i < lip.length; i++) { const [a, b] = [lip[i - 1], lip[i]], N = [s * (b[1] - a[1]), a[0] - b[0], 0]; g.quad([[s * a[0], a[1], 0], [s * a[0], a[1], 1], [s * b[0], b[1], 1], [s * b[0], b[1], 0]], g.whole('gold', [0.1, 1 - i / 5, 0.9, 0.8 - i / 5]), { n: N, c: 1.12 }); }
    // the gum swells round the foot of each tooth
    const at = (i, z) => { let q = 0; for (const [Z, , r] of TEETH) for (const o of [-1, 0, 1]) q = max(q, Math.exp(-(((z - Z - o) / r) ** 2))); const [x, y] = GUM[i], k = i > 0 && i < 5 ? q - 0.45 : 0; return [s * (x - (i > 2 ? 0.1 * k : 0)), y + 0.13 * k, z]; },
      Q = GUM.map((_, i) => Array.from({ length: n * 2 + 1 }, (_, j) => {
        const z = j / n / 2, a = at(i, z - 0.03), b = at(i, z + 0.03), c = at(max(0, i - 1), z), d = at(min(5, i + 1), z), x = b.map((v, k) => v - a[k]), y = d.map((v, k) => v - c[k]), N = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
        return g.v(at(i, z), N.map((v) => v * -s), g.uv('gum', j <= n ? j / n : 2 - j / n, i / 5), { c: [1.15, 1.1, 1.05, 0.95, 0.75, 0.5][i] });
      }));
    for (let i = 1; i < 6; i++) for (let j = 0; j < n * 2; j++) { g.tri(Q[i - 1][j], Q[i - 1][j + 1], Q[i][j + 1]); g.tri(Q[i - 1][j], Q[i][j + 1], Q[i][j]); }
    // teeth: each leans in over the mouth, and hooks at its tip
    TEETH.forEach(([z, h, r], t) => {
      const m = 6, rows = [[0, 1], [0.3, 0.97], [0.6, 0.72], [0.84, 0.36]].map(([v, k], i) => Array.from({ length: m + 1 }, (_, j) => {
        const a = (j / m) * TAU, o = [s * (2.76 - (0.06 * v + 0.27 * v * v) * h), 0.3 + v * (h - 0.0), z], N = [cos(a), 0.25, sin(a)];
        return g.v([o[0] + cos(a) * r * 0.85 * k, o[1], o[2] + sin(a) * r * k], N, g.uv('fang', j < m / 2 ? (j / m) * 2 : 2 - (j / m) * 2, 1 - v), { c: [0.78, 1.04, 1.1, 1.12][i] });
      })), tip = g.v([s * (2.76 - 0.33 * h), 0.3 + h, z + 0.02 * (t % 2 ? 1 : -1)], [-s * 0.4, 1, 0], g.uv('fang', 0.5, 0), { c: 1.15 });
      for (let i = 1; i < 4; i++) for (let j = 0; j < m; j++) { g.tri(rows[i - 1][j], rows[i - 1][j + 1], rows[i][j + 1]); g.tri(rows[i - 1][j], rows[i][j + 1], rows[i][j]); }
      for (let j = 0; j < m; j++) g.tri(rows[3][j], rows[3][j + 1], tip);
    });
    // the way down, as red as the warning it rises over, and what is left of the marble that was there
    const F = [[2.42, 0.7], [1.6, 1.12], [0, 0.92]].map(([x, c], i) => [0, 0.5, 1].map((z) => g.v([s * x, -0.03, z], [0, 1, 0], g.uv('gullet', z === 0.5 ? 1 : 0, i / 2), { c })));
    for (let i = 1; i < 3; i++) for (let j = 0; j < 2; j++) { g.tri(F[i - 1][j], F[i - 1][j + 1], F[i][j + 1]); g.tri(F[i - 1][j], F[i][j + 1], F[i][j]); }
  });
  const slab = (pts, key = 'marble', c = [0.95, 0.9, 0.82]) => {
    const [cx, cz] = [0, 1].map((k) => pts.reduce((o, p) => o + p[k], 0) / pts.length), u0 = g.R(0.35), v0 = g.R(0.35), top = pts.map(([x, z]) => g.v([x, 0.012, z], [0, 1, 0], g.uv(key, u0 + (x - cx) / 1.6 + 0.3, v0 + (z - cz) / 1.6 + 0.3), { c }));
    for (let i = 2; i < pts.length; i++) g.tri(top[0], top[i - 1], top[i]);
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; g.quad([[p[0], -0.03, p[1]], [q[0], -0.03, q[1]], [q[0], 0.012, q[1]], [p[0], 0.012, p[1]]], g.patch('marble', 0.1, 0.04), { n: [(p[0] + q[0]) / 2 - cx, 0, (p[1] + q[1]) / 2 - cz], c: 0.5 }); });
  };
  slab([[2.42, 0.015], [2.42, 0.53], [2.14, 0.5], [1.86, 0.58], [1.74, 0.31], [1.96, 0.03]]); slab([[2.42, 0.55], [2.42, 0.985], [2.06, 0.99], [1.9, 0.8], [2.1, 0.55]], 'mended'); slab([[1.5, 0.66], [1.68, 0.7], [1.62, 0.84], [1.42, 0.8]]);
  slab([[-2.42, 0.015], [-2.42, 0.36], [-2.1, 0.38], [-1.94, 0.2], [-2.02, 0.02]]); slab([[-2.42, 0.38], [-2.42, 0.985], [-2.1, 0.97], [-1.84, 0.88], [-1.68, 0.64], [-1.9, 0.46], [-2.1, 0.41]], 'mended'); slab([[-1.72, 0.14], [-1.54, 0.1], [-1.46, 0.25], [-1.64, 0.31]]);
}
function feast() {
  make('orchards', 'cloche', (g) => {
    // a china stand with a gold lip, and a bell over it that rings when it is struck
    g.lathe([[0.62, 0], [0.64, 0.03], [0.6, 0.05]], { n: 32, tile: 'gold' }).lathe([[0.6, 0.05], [0.74, 0.09], [0.88, 0.15], [0.95, 0.21]], { n: 32 }).lathe([[0.95, 0.205], [0.985, 0.215], [0.99, 0.24], [0.96, 0.262], [0.92, 0.25]], { n: 32, tile: 'gold', T: 0.8 }).lathe([[0.92, 0.25], [0.78, 0.225], [0.7, 0.225]], { n: 32, c: 0.96 });
    g.lathe([[0.76, 0.22], [0.8, 0.235], [0.805, 0.265], [0.76, 0.285]], { n: 32, tile: 'gold', T: 0.8, c: 1.1 });
    feastBand(g, [0.75, 0.28], [0.735, 0.45], 'scrolls', 8, { n: 32, c: 1.15, crop: [0.02, 0.98] });
    g.lathe([[0.735, 0.445], [0.765, 0.46], [0.765, 0.48], [0.725, 0.495]], { n: 32, tile: 'gold', T: 0.8, c: 1.1 });
    lobes(g, [[0.72, 0.495, 0], [0.74, 0.54, 0.06], [0.735, 0.65, 0.09], [0.69, 0.78, 0.09], [0.59, 0.92, 0.09], [0.44, 1.035, 0.08], [0.29, 1.1, 0.04], [0.24, 1.115, 0]], 12);
    g.lathe([[0.25, 1.105], [0.255, 1.13], [0.2, 1.145], [0.09, 1.155], [0.065, 1.18], [0.09, 1.2], [0.05, 1.22]], { n: 14, tile: 'gold', T: 0.5, c: 1.1 });
    g.tube(Array.from({ length: 17 }, (_, i) => [sin((i / 16) * TAU) * 0.125, 1.325 - cos((i / 16) * TAU) * 0.11, 0]), 0.032, { n: 6, tile: 'gold', c: 1.12 });
  }, { reach: 0.4, deep: 0.45 });
  make('orchards', 'offering', (g) => {
    g.lathe([[1.17, 0], [1.19, 0.03], [1.16, 0.055]], { n: 48, tile: 'gold' });
    feastBand(g, [1.16, 0.055], [1.385, 0.225], 'frieze', 6, { n: 48 });
    g.lathe([[1.385, 0.22], [1.43, 0.245], [1.44, 0.275], [1.42, 0.3], [1.38, 0.305], [1.345, 0.285]], { n: 48, tile: 'gold', T: 0.9, c: 1.1 });
    // the dish itself: a quarter of its painting, four times
    const rows = [[0, 0.195], [0.42, 0.195], [0.9, 0.195], [1.24, 0.197], [1.3, 0.22], [1.35, 0.288]], n = 48, Q = rows.map(([r, y], i) => Array.from({ length: n + 1 }, (_, k) => { const a = (k / n) * TAU, t = i === 5 ? 0.9 : i === 4 ? 0.6 : i === 3 ? 0.15 : 0; return g.v([sin(a) * r, y, cos(a) * r], [-sin(a) * t, 1, -cos(a) * t], g.uv('offering', (Math.abs(sin(a)) * r) / 1.352, (Math.abs(cos(a)) * r) / 1.352), { c: 1.02 }); }));
    for (let i = 1; i < rows.length; i++) for (let k = 0; k < n; k++) { if (i > 1) g.tri(Q[i - 1][k], Q[i - 1][k + 1], Q[i][k + 1]); g.tri(Q[i - 1][k], Q[i][k + 1], Q[i][k]); }
    for (let i = 0; i < 12; i++) { const a = ((i + 0.5) / 12) * TAU; g.at({ p: [sin(a) * 1.39, 0.285, cos(a) * 1.39] }, () => g.lathe([[0.05, 0], [0.045, 0.025], [0, 0.045]], { n: 6, tile: 'gold', T: 0.4, c: 1.15 })); }
  }, { reach: 0.3, deep: 0.35 });
  make('orchards', 'biteRow', (g) => {
    seat(g);
    // its neighbours stand in its light as it does in theirs
    const next = [-2, -1, 1, 2].map((d) => Object.assign(Object.create(Prop.prototype), { p: g.p.map((v, i) => (i % 3 === 2 ? v + d : v)), i: g.i, thin: g.thin }));
    g.dusk({ reach: 0.7, deep: 0.55, ground: false, others: next });
  }, { deep: 0 });
  make('orchards', 'biteFloor', biteFloor, { deep: 0 });
  make('orchards', 'biteTeeth', biteTeeth, { reach: 0.5, deep: 0.5, ground: false });
  make('orchards', 'bitePetals', bitePetals, { deep: 0 });
}

const BUILD = { shelf: [fountain, stairs, rail, gate, secrets, perch, screen, orrery, () => guestBasin(make), () => masonPanel(make), () => standard(make), () => brazier(make)], orchards: [tree, bough, thorns, altar, table, feast, () => seedPod(make), () => antlers(make)], halls: HALLS.map((f) => () => f(make)), lamps: LAMPS.map((f) => () => f(make)), stair: STAIR.map((f) => () => f(make)), ...Object.fromEntries(Object.entries({ sea: SEA, hours: HOURS, archive: ARCHIVE, ivory: IVORY, foundry: FOUNDRY, winter: WINTER, garden: GARDEN, unsetting: UNSETTING }).map(([k, F]) => [k, F.map((f) => () => f(make))])) };
for (const realm of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(BUILD)) {
  const t0 = Date.now(), out = !ONLY ? {} : realm === 'halls' ? await whole() : (await import(`../js/mesh/props_${realm}.js`)).default;
  for (const f of BUILD[realm]) f();
  for (const [name, parts] of Object.entries(SET[realm])) {
    const said = [];
    if (out[name]) out[name] = {};
    for (const [part, { g, at, dusk }] of Object.entries(parts)) {
      const near = Object.entries(parts).filter(([k, q]) => k !== part && !q.at && !at && k !== 'water').map(([, q]) => q.g);
      if (part !== 'water' && dusk.deep !== 0) g.dusk({ ...dusk, ground: dusk.ground ?? true, others: near });
      const { out: o, tris, verts } = g.pack();
      if (at) o.at = at.map((v) => +v.toFixed(4));
      (out[name] ??= {})[part] = o;
      said.push(`${part} ${tris}/${verts}`);
    }
    console.log(name.padEnd(12), said.join('  '));
  }
  if (realm !== 'shelf' && realm !== 'orchards') note(realm, SET[realm], out, !!ONLY);
  if (realm === 'halls') { share(out); continue; }
  const file = `js/mesh/props_${realm}.js`, text = `// Made by tools/props.mjs. Do not edit.\nexport default ${JSON.stringify(out)};\n`;
  fs.writeFileSync(new URL('../' + file, import.meta.url), text);
  console.log(file, Math.round(text.length / 1024), 'KB in', ((Date.now() - t0) / 1000).toFixed(1) + 's');
}
