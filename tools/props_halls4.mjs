// What the eleven paintings of the Thousand Lamps have in them besides walls and machines (concept-art/realms/03_thousand_lamps/stages):
// vaults, tracery, doors, great columns, altars, and what floats or stands far off in the cloud.
import { PI, TAU, abs, cos, curve, hypot, max, min, mix, sin } from './propkit.mjs';
import { Lump, SQUARE, both, candle, chain, clamp, hoop, plate, pointed, ring, rivet, round, socket, sweep, times, voussoirs } from './propkit2.mjs';
import { bond, grime, ivory, mould, saint, slab, stack, tongue, warm } from './props_lamps9.mjs';
import { BZ, D, IR, WD, baluster, lite, shaft, spill, storeys } from './props_halls1.mjs';

const o = { reach: 0.6, deep: 0.45, rays: 14, origin: 'base' }, far = { reach: 1.2, deep: 0.3, rays: 8, origin: 'base' };
const iron = { ...IR, c: 0.62 }, bz = { ...BZ, c: 0.62 }, wood = { ...WD, c: 0.62 };
const wax = (g, L, tris = 1400, cell = 0.055) => L.cast(g, { cell, tris, T: 1.4, look: ivory });
const rod = (g, P, r, n = 5, m = iron) => g.tube(P, r, { n, ...m });
const seat = { part: 'wax', deep: 0, origin: 'base' };
const crumble = (g, list) => { for (const [x, y, z, w, h, d] of list) g.at({ p: [x, y, z], r: [g.R(-0.14, 0.14), g.R(-0.5, 0.5), g.R(-0.14, 0.14)] }, () => slab(g, [0, 0, 0], [w, h, d], { bevel: 0.08, c: g.R(0.8, 1) })); };
const parapet = (g, y, W, z) => { slab(g, [0, y + 0.12, z], [W, 0.24, 0.5], { cuts: 2 }); times(11, (k) => baluster(g, ((k + 0.5) / 11 - 0.5) * (W - 0.1), y + 0.24, z, 0.66, 6, 1.05)); slab(g, [0, y + 1.0, z], [W, 0.2, 0.44], { cuts: 3 }); };

function walls(make) {
  // one storey of arches with a walk along the top of it
  make('halls', 'hallWalk', (g) => { storeys(g, { L: [{ y: 0, half: 2.05, spring: 3.7 }], top: 6.7 }); parapet(g, 7.13, 6, 0.3); grime(g, ([, y]) => (y < 1 ? 0.2 : 0)); }, o);
  make('halls', 'hallWalk', (g) => { const L = new Lump(701); spill(L, g, [-0.7, 7.16, 0.78], 2.5, { n: 6, drop: 2.3, deep: 0.5, fat: 1.9 }); spill(L, g, [1.7, 8.24, 0.3], 1.3, { n: 4, drop: 1.6, deep: 0.42, fat: 1.6 }); wax(g, L, 1700); }, seat);
  // two small arches side by side on a column
  make('halls', 'hallTwin', (g) => {
    both((s) => g.at({ p: [s * 1.5, 0, 0] }, () => storeys(g, { W: 3, Z: 0.5, L: [{ y: 0, half: 1.12, spring: 3.9 }], top: 6.7, ring: 0.3, cornice: false })));
    mould(g, [0, 6.7, 0], [6, 1], [[0.12, 0.16], [0.24, 0.12]]); parapet(g, 6.98, 6, 0.2); shaft(g, [0, 0, 0.42], 0.24, 3.9, { n: 10 }); grime(g, ([, y]) => (y < 1 ? 0.2 : 0));
  }, o);
  make('halls', 'hallTwin', (g) => { const L = new Lump(702); spill(L, g, [0.6, 7.0, 0.64], 2.3, { n: 6, drop: 2.0, deep: 0.46, fat: 1.8 }); wax(g, L, 1300); }, seat);
  // a wall with a deep pointed door in it, one leaf of which stands open
  make('halls', 'hallDoor', (g) => {
    const half = 1.35, sp = 4.0, A = pointed(half, sp, 0.35), W = [[-3, 0], [-half, 0], ...times(13, (i) => A(i / 12).slice(0, 2)), [half, 0], [3, 0], [3, 8.4], [-3, 8.4]];
    for (const f of [1, -1]) bond(g, { y0: 0, y1: 8.4, h: 0.62, len: 1.08, wild: 0.03, at: (x, y) => [[x, y, f * 0.62], [0, 0, f]], spans: (y) => { const w = y < sp ? half + 0.9 : y < sp + 3.1 ? (half + 0.9) * Math.sqrt(max(0, 1 - ((y - sp) / 3.1) ** 2)) : 0; return w > 0.1 ? [[-3, -w], [w, 3]] : [[-3, 3]]; } });
    plate(g, W, -0.55, 0.55, { ...D, T: 5, bevel: 0, c: 0.5 }); times(3, (k) => { const B = pointed(half + 0.16 + k * 0.3, sp, 0.35); voussoirs(g, (t) => B(t), 11, 0.3, 0.2 + k * 0.17, 0.52 + k * 0.17, { ...D, bevel: 0.05, T: 2.2, gap: 0.01 }); both((s) => shaft(g, [s * (half + 0.3 + k * 0.3), 0, 0.42 + k * 0.17], 0.13, sp, { n: 8 })); });
    plate(g, [[-half, sp - 0.02], ...times(13, (i) => A(i / 12).slice(0, 2)), [half, sp - 0.02]], -0.1, 0.06, { tile: 'wood', T: 1.6, bevel: 0, c: 0.5 }); slab(g, [0, sp - 0.08, 0], [2 * half, 0.2, 0.5]);
    g.at({ p: [-half + 0.06, 0, -0.1], r: [0, -1.05, 0] }, () => { times(4, (i) => g.box([0.33 + i * 0.63, 1.95, 0], [0.6, 3.8, 0.13], { ...wood, bevel: 0.02 })); for (const y of [0.6, 2, 3.4]) g.box([1.27, y, 0.08], [2.5, 0.16, 0.05], { ...iron, bevel: 0.01 }); });
    mould(g, [0, 8.4, 0], [6, 1.24], [[0.16, 0.18], [0.32, 0.14]]); grime(g, ([, y]) => (y < 1 ? 0.2 : 0)); warm(g, (x, y, z) => clamp(1 - hypot(abs(x) - 2, y - 1.5) / 3) * (z > 0.5 ? 0.6 : 0));
  }, o);
  // a square turret, broken off above its windows
  make('halls', 'hallTurret', (g) => {
    const r = 2; for (let i = 0; i < 4; i++) g.at({ r: [0, (i * PI) / 2, 0] }, () => bond(g, { y0: 0, y1: 16.6, h: 0.66, len: 1.05, wild: 0.03, at: (x, y) => [[x, y, r], [0, 0, 1]], spans: (y) => (y > 12 && y < 15.4 ? [[-r, -0.62], [0.62, r]] : y > 15.9 ? [[-r, i % 2 ? 0.7 : -0.6]] : [[-r, r]]) }));
    g.box([0, 5.8, 0], [3.8, 11.6, 3.8], { ...D, T: 5, bevel: 0, c: 0.4 }); for (const y of [7.6, 11.1]) mould(g, [0, y, 0], [4, 4], [[0.14, 0.18], [0.3, 0.2], [0.1, 0.14]]);
    for (let i = 0; i < 4; i++) g.at({ r: [0, (i * PI) / 2, 0] }, () => { voussoirs(g, pointed(0.62, 14.3, 0.6), 7, 0.3, r - 0.5, r + 0.07, { ...D, bevel: 0.03, T: 2.2 }); });
    crumble(g, times(12, (i) => { const a = (i / 12) * TAU, k = 1.8 / max(abs(sin(a)), abs(cos(a))); return [sin(a) * k, 16.6 + 0.5 * sin(i * 2.3), cos(a) * k, 0.9, 0.6, 0.9]; })); grime(g, ([, y]) => 0.25 * clamp((y - 9) / 8));
  }, far);
  // from the head of a wall down to a lower one: half an arch with a sloping back
  make('halls', 'hallFly', (g) => {
    const A = (t) => { const a = mix(PI / 2, PI, t); return [5.4 + cos(a) * 5.4, 3.4 + sin(a) * 5.2, cos(a), sin(a)]; }; voussoirs(g, A, 11, 0.55, -0.45, 0.45, { ...D, bevel: 0.05, T: 2.4 });
    plate(g, [...times(13, (i) => { const [x, y, u, v] = A(i / 12); return [x + u * 0.5, y + v * 0.5]; }), [-0.7, 3.4], [-0.7, 6.1], [5.4, 10.6]], -0.38, 0.38, { ...D, T: 3, bevel: 0.05, c: 0.85 }); sweep(g, [[-0.9, 6.25, 0], [5.4, 10.9, 0]], SQUARE(1.2, 0.36), { ...D, up: [0, 1, 0], T: 2.4 });
  }, { ...far, ground: false });
  // A piece of a ribbed vault. It springs from a wall 11 m up, comes in over the floor and has broken off there
  make('halls', 'hallVault', (g) => {
    const W = 6.7, arc = (x) => (t) => { const a = mix(PI, PI * 0.56, t), R = 11, s = abs(x) / (W / 2), lift = (1 - s * s) * 1.5; return [11.2 + cos(a) * R, 11 + sin(a) * R * 0.86 + lift * (0.35 + t), x]; }, at = (x, t) => { const [u, y] = arc(x)(t); return [x, y, u]; };
    const N = 11, X = 9, edge = (i) => 0.94 - 0.2 * abs(sin(i * 2.1)) - (i % 3 === 1 ? 0.13 : 0); // where the web is gone
    for (const k of [0, 0.34]) for (let i = 0; i < X - 1; i++) for (let j = 0; j < N; j++) { const t0 = j / N, t1 = (j + 1) / N; if (t1 > edge(i)) continue; const q = [at((i / (X - 1) - 0.5) * W, t0), at(((i + 1) / (X - 1) - 0.5) * W, t0), at(((i + 1) / (X - 1) - 0.5) * W, t1), at((i / (X - 1) - 0.5) * W, t1)].map(([x, y, z]) => [x, y + k * (0.4 + t0), z - k * 0.8 * (1 - t0)]); if (k) q.reverse(); const uv = g.patch('dressed', 0.84, 1.1, 2.4); g.quad(q, uv, { c: (k ? 0.8 : 0.72) * g.R(0.86, 1.06), n: null }); }
    const rib = (P, w, h) => sweep(g, P, SQUARE(w, h), { ...D, up: [1, 0, 0], T: 2.2, cap: true }); both((s) => rib(times(15, (i) => { const [x, y, z] = at((s * W) / 2, (i / 14) * 0.96); return [x, y - 0.14, z + 0.1]; }), 0.62, 0.62));
    both((s) => rib(times(13, (i) => { const t = (i / 12) * 0.9, [x, y, z] = at(((s * W) / 2) * (1 - t * 1.05), t); return [x, y - 0.12, z + 0.06]; }), 0.4, 0.4)); crumble(g, times(9, (i) => { const x = ((i + 0.5) / 9 - 0.5) * W, [a, y, z] = at(x, edge(min(7, Math.floor((i / 9) * 8))) - 0.05); return [a, y + 0.15, z, 0.7, 0.4, 0.6]; }));
    grime(g, ([, y]) => 0.3 * clamp((y - 13) / 6));
  }, { ...far, ground: false });
}
function pillars(make) {
  make('halls', 'hallColumn', (g) => { mould(g, [0, 0, 0], [1.9, 1.9], [[0.34, 0.3], [0.2, 0.2]]); shaft(g, [0, 0.4, 0], 0.72, 11.6, { n: 18, head: 1.6 }); slab(g, [0, 12.1, 0], [2.7, 0.34, 2.7]); slab(g, [0, 12.4, 0], [2.3, 0.3, 2.3]); grime(g, ([, y]) => (y < 1 ? 0.2 : 0)); }, o);
  // what a hundred candles on a ledge do to a column in a hundred years
  make('halls', 'hallWaxfall', (g) => {
    const L = new Lump(711); times(9, (i) => { const a = (i / 9 - 0.5) * 3.4, h = [2.2, 4.6, 3.1, 5.6, 4.2, 3.4, 5.0, 2.6, 1.8][i]; L.run([[sin(a) * 0.8, h, cos(a) * 0.8], [sin(a) * 0.95, h * 0.55, cos(a) * 0.95], [sin(a) * 1.25, 0.3, cos(a) * 1.25], [sin(a) * 1.7, 0.05, cos(a) * 1.7]], (t) => 0.13 + 0.17 * t, 0.2); });
    times(14, (i) => { const a = L.R(TAU), r = L.R(1.1, 1.9); L.slab([sin(a) * r, 0.03, cos(a) * r], [L.R(0.7, 1.3), 0.1, L.R(0.6, 1.1)], 0.04, 0.16); }); wax(g, L, 2600, 0.07);
    for (const [a, r, h] of [[-1.3, 1.6, 0.5], [-0.8, 1.9, 0.8], [-0.2, 1.75, 0.42], [0.4, 1.95, 0.7], [1, 1.7, 0.95], [1.5, 1.8, 0.5]]) candle(g, [sin(a) * r, 0.06, cos(a) * r], { r: 0.06 + h * 0.06, h, n: 8, runs: 2, lit: lite });
  }, o);
  make('halls', 'hallSconce', (g) => { rod(g, curve([[0, -0.5, 0], [0, -0.3, 0.22], [0, -0.22, 0.5], [0, 0, 0.6]], 3), 0.04); g.box([0, -0.4, 0.02], [0.16, 0.6, 0.05], { ...iron, bevel: 0.02 }); g.at({ p: [0, 0, 0.6] }, () => { rod(g, [...hoop(0.34, 0, 14), [0.34, 0, 0]], 0.035); g.lathe([[0, -0.14], [0.22, -0.06], [0.4, 0], [0.4, 0.05], [0, 0.03]], { n: 12, ...iron, T: 0.8 }); for (const [x, z, h] of [[-0.2, 0, 0.42], [0.06, 0.12, 0.62], [0.22, -0.06, 0.34]]) candle(g, [x, 0.04, z], { r: 0.075, h, n: 8, runs: 2, lit: lite }); }); }, { ...o, ground: false });
  make('halls', 'hallCrown', (g) => { g.lathe([[0.16, 0], [0.2, 0.05], [0.12, 0.14], [0.34, 0.24], [0.46, 0.42], [0.42, 0.42], [0.1, 0.22]], { n: 14, ...iron, T: 0.8 }); rod(g, [...hoop(0.47, 0.44, 16), [0.47, 0.44, 0]], 0.04); times(8, (i) => { const a = (i / 8) * TAU; g.at({ p: [sin(a) * 0.47, 0.42, cos(a) * 0.47] }, () => g.lathe([[0.045, 0], [0.04, 0.2], [0, 0.34]], { n: 4, ...iron })); }); }, o);
  make('halls', 'hallAltar', (g) => {
    slab(g, [0, 0.1, 0], [3.6, 0.2, 1.7], { cuts: 2 }); stack(g, [0, 0], [3, 1.15], 0.2, 1.15, { h: 0.48, len: 0.9 }); slab(g, [0, 1.25, 0], [3.3, 0.22, 1.4], { cuts: 2 }); for (const x of [-0.95, 0, 0.95]) { rod(g, times(17, (i) => [x + cos((i / 16) * TAU) * 0.3, 0.68 + sin((i / 16) * TAU) * 0.3, 0.6]), 0.045, 5, { ...D }); g.box([x, 0.68, 0.6], [0.09, 0.5, 0.06], { ...D }); g.box([x, 0.68, 0.6], [0.5, 0.09, 0.06], { ...D }); }
    const L = new Lump(715); L.slab([0, 1.39, 0], [3.1, 0.1, 1.25], 0.05, 0.1); times(17, (i) => tongue(L, [(i / 16 - 0.5) * 3.1, 1.38, 0.68], [0.5, 0.9, 0.35, 1.0, 0.6, 0.3, 0.8][i % 7], L.R(0.06, 0.1), { out: [0, 0.03], tip: 0.045 })); L.stump([0.1, 1.4, -0.05], 0.3, 0.5); wax(g, L, 1900, 0.05);
    for (const [x, z, h] of [[-1.3, 0.1, 0.4], [-1.0, -0.2, 0.62], [-0.7, 0.2, 0.34], [-0.3, 0.1, 0.5], [0.1, -0.05, 1.1], [0.45, 0.2, 0.5], [0.8, -0.1, 0.66], [1.1, 0.16, 0.4], [1.35, -0.14, 0.5]]) candle(g, [x, 1.42, z], { r: 0.06 + h * 0.05, h, n: 8, runs: 2, lit: lite });
  }, o);
  make('halls', 'hallBlocks', (g) => { for (const [x, y, z, w, h, d, a, b] of [[0, 0.5, 0, 2.6, 0.95, 1.1, 0.4, 0.16], [1.5, 0.35, 0.9, 1.1, 0.7, 0.9, -0.5, 0], [-1.6, 0.3, 0.7, 0.9, 0.6, 0.8, 0.9, 0], [0.5, 1.25, -0.2, 1.7, 0.6, 0.9, -0.2, 0.22], [-0.6, 0.2, 1.5, 0.6, 0.4, 0.5, 0.3, 0], [2.3, 0.18, 0, 0.5, 0.36, 0.5, 1.2, 0]]) g.at({ p: [x, y, z], r: [0.05, a, b] }, () => { slab(g, [0, 0, 0], [w, h, d], { bevel: 0.09, c: 0.9 }); if (w > 1.5) slab(g, [0, h * 0.44, 0], [w * 1.04, h * 0.22, d * 1.12], { bevel: 0.05, c: 1 }); }); }, o);
  // a small winged figure, sitting
  make('halls', 'hallCherub', (g) => { const L = new Lump(716); L.slab([0, 0.12, 0], [0.7, 0.24, 0.6], 0.04, 0.04); L.blob([0, 0.62, 0], [0.24, 0.34, 0.22], 0.1); L.blob([0, 1.12, 0.04], 0.19, 0.06); both((s) => { L.run([[s * 0.14, 0.42, 0.06], [s * 0.2, 0.46, 0.34], [s * 0.17, 0.24, 0.42]], 0.1, 0.06); L.run([[s * 0.2, 0.84, 0.04], [s * 0.27, 0.66, 0.2], [s * 0.05, 0.7, 0.32]], 0.065, 0.05); L.run([[s * 0.08, 0.82, -0.16], [s * 0.42, 1.12, -0.26], [s * 0.5, 0.66, -0.24]], (t) => 0.13 - 0.07 * t, 0.07); }); L.cast(g, { cell: 0.04, tris: 1500, tile: 'dressed', T: 3, look: () => [1.02, 1.01, 0.98] }); }, o);
}
function tracery(make) {
  const bar = (g, P, r, n = 5) => g.tube(P, r, { n, ...bz }), arch = (g, x, y0, sp, half, r) => { const A = pointed(half, sp, 0.7, x); bar(g, [[x - half, y0, 0], ...times(9, (i) => [...A(i / 8).slice(0, 2), 0]), [x + half, y0, 0]], r); };
  const foil = (g, x, y, R, r) => { bar(g, times(17, (i) => [x + cos((i / 16) * TAU) * R, y + sin((i / 16) * TAU) * R, 0]), r); times(4, (k) => { const a = PI / 4 + (k * PI) / 2; bar(g, times(8, (i) => { const b = a - 1.9 + (i / 7) * 3.8; return [x + cos(a) * R * 0.5 + cos(b) * R * 0.42, y + sin(a) * R * 0.5 + sin(b) * R * 0.42, 0]; }), r * 0.75, 4); }); };
  // two lights to a bay and one storey on the other, thirteen metres to the cresting
  make('halls', 'hallTracery', (g) => {
    slab(g, [0, 0.4, 0], [6, 0.8, 0.9], { cuts: 4 }); slab(g, [0, 0.86, 0], [6, 0.14, 1.1], { cuts: 3 });
    for (const [y0, sp] of [[0.92, 4.3], [6.7, 9.3]]) for (const s of [-1, 1]) { const x = s * 1.46; arch(g, x, y0, sp, 1.3, 0.085); both((q) => { arch(g, x + q * 0.64, y0, sp - 0.5, 0.57, 0.055); bar(g, [[x + q * 0.64, y0, 0], [x + q * 0.64, sp + 0.1, 0]], 0.04, 4); foil(g, x + q * 0.64, sp - 0.36, 0.26, 0.035); }); foil(g, x, sp + 0.95, 0.58, 0.06); both((q) => foil(g, x + q * 1.0, sp + 1.72, 0.27, 0.035)); times(5, (i) => bar(g, [[x - 0.96 + i * 0.48, y0, 0], [x - 0.96 + i * 0.48, sp - 0.6, 0]], 0.026, 4)); }
    for (const y of [6.35, 11.7]) { g.box([0, y, 0], [6, 0.52, 0.5], { ...bz, faces: { '+z': 'frieze' }, bevel: 0.03 }); both((s) => g.box([0, y + s * 0.3, 0], [6, 0.12, 0.64], { ...bz, bevel: 0.03 })); } for (const x of [-2.92, 0, 2.92]) { g.box([x, 6.3, 0], [0.26, 11, 0.42], { ...bz, bevel: 0.05 }); }
    times(9, (i) => { const x = (i - 4) * 0.68; g.at({ p: [x, 12, 0] }, () => { g.lathe([[0.06, 0], [0.05, 0.35], [0.13, 0.42], [0.05, 0.5], [0.05, i % 4 ? 0.7 : 1.3], [0.14, i % 4 ? 0.78 : 1.4], [0, i % 4 ? 1.0 : 1.9]], { n: 5, ...bz }); both((s) => bar(g, curve([[0, 0.1, 0], [s * 0.18, 0.34, 0], [s * 0.32, 0.12, 0]], 3), 0.035, 4)); }); });
    warm(g, (x, y) => clamp(1 - y / 5) * 0.6);
  }, o);
  // the porch of that screen, its door open
  make('halls', 'hallScreenDoor', (g) => {
    both((s) => { g.box([s * 2.7, 7, 0], [0.62, 14, 0.8], { ...bz, bevel: 0.09 }); times(5, (i) => g.box([s * 2.7, 1 + i * 2.9, 0], [0.8, 0.26, 0.96], { ...bz, bevel: 0.05 })); g.at({ p: [s * 2.7, 14, 0] }, () => { g.lathe([[0.42, 0], [0.42, 0.9], [0.56, 1.0], [0.5, 1.2], [0.1, 3.6], [0.18, 3.75], [0, 4.1]], { n: 4, turn: PI / 4, ...bz }); times(4, (k) => both((q) => g.lathe([[0.05, 1.4 + k * 0.5], [0.4 - k * 0.09, 1.5 + k * 0.5], [0.05, 1.6 + k * 0.5]], { n: 4, ...bz }))); }); });
    arch(g, 0, 0, 4.2, 1.35, 0.14); arch(g, 0, 0, 4.2, 1.6, 0.09); for (const s of [-1, 1]) { sweep(g, [[s * 1.9, 5.4, 0], [0, 8.3, 0]], SQUARE(0.2, 0.3), { ...bz, up: [0, 0, 1] }); arch(g, s * 2.0, 0, 3.4, 0.36, 0.05); } foil(g, 0, 6.6, 0.42, 0.05);
    arch(g, 0, 7.4, 10, 2.2, 0.1); foil(g, 0, 10.9, 1.1, 0.085); both((s) => { arch(g, s * 1.1, 7.4, 9.2, 0.95, 0.06); foil(g, s * 1.4, 9.95, 0.42, 0.045); times(3, (i) => bar(g, [[s * (0.6 + i * 0.5), 7.4, 0], [s * (0.6 + i * 0.5), 9.2, 0]], 0.03, 4)); }); both((s) => sweep(g, [[s * 2.6, 12, 0], [0, 15.6, 0]], SQUARE(0.34, 0.46), { ...bz, up: [0, 0, 1] })); g.box([0, 7.1, 0], [5.2, 0.42, 0.5], { ...bz, bevel: 0.04 });
    g.box([0, 17, 0], [0.2, 2.6, 0.2], { ...bz, bevel: 0.03 }); g.box([0, 17.4, 0], [1.3, 0.2, 0.2], { ...bz, bevel: 0.03 }); g.at({ p: [1.3, 0, 0], r: [0, 1.25, 0] }, () => { g.box([-0.6, 2.3, 0], [1.2, 0.1, 0.1], { ...bz }); arch(g, -0.62, 0.06, 4, 0.6, 0.06); times(5, (i) => bar(g, [[-0.2 - i * 0.21, 0.1, 0], [-0.2 - i * 0.21, 4.2, 0]], 0.025, 4)); g.box([-0.62, 0.7, 0], [1.2, 1.3, 0.06], { ...bz, bevel: 0.02 }); });
  }, o);
}
function beyond(make) {
  // a pinnacle in the cloud with a flying arch to whatever stood beside it
  make('halls', 'hallSpire', (g) => {
    stack(g, [0, 0], [2.4, 2.4], -14, 9, { h: 0.9, len: 1.4 }); for (const y of [1, 9]) mould(g, [0, y, 0], [2.4, 2.4], [[0.16, 0.26], [0.36, 0.24]]); for (let i = 0; i < 4; i++) g.at({ r: [0, (i * PI) / 2, 0] }, () => { plate(g, [[-1.1, 9.4], [1.1, 9.4], [0, 11.8]], 1.1, 1.36, { ...D, T: 2.4 }); });
    g.lathe([[1.5, 9.4], [1.05, 11], [0.14, 18.4], [0.3, 18.7], [0.1, 19], [0, 19.9]], { n: 4, turn: PI / 4, ...D, T: 2 }); times(6, (k) => both((s) => both((q) => g.at({ p: [s * (0.86 - k * 0.13), 11.4 + k * 1.1, q * (0.86 - k * 0.13)] }, () => g.lathe([[0.02, 0], [0.17, 0.12], [0, 0.4]], { n: 4, ...D })))));
  }, { ...far, ground: false });
  const rock = (L, r, h, seed) => { times(5, (i) => { const t = i / 5, k = r * (1 - t * t * 0.9); L.rock?.([L.R(-0.2, 0.2) * r, -h * t * 0.9 - 0.5, L.R(-0.2, 0.2) * r], [k, h * 0.24, k * 0.86], 12, 0.1); }); };
  const stony = { cell: 0.5, tris: 1500, tile: 'stone', T: 5, sharp: true, look: (p, n) => { const k = 0.5 + 0.28 * n[1]; return [k, k, k * 1.04]; } };
  make('halls', 'hallRock', (g) => { const L = new Lump(731); L.rock([0, 0, 0], [2.4, 2.0, 2], 13, 0.06); L.cast(g, { ...stony, cell: 0.24, tris: 420 }); }, { ...far, ground: false });
  make('halls', 'hallIsle', (g) => {
    const L = new Lump(732); rock(L, 8, 15); L.cast(g, stony); both((s) => { stack(g, [s * 3.6, 0], [1.6, 1.6], -1, s > 0 ? 6 : 13, { h: 0.9, len: 1.4 }); }); stack(g, [0.4, 0], [1.4, 1.4], -1, 10, { h: 0.9, len: 1.4 }); voussoirs(g, round(1.45, 7.2, 0, PI, -1.6), 9, 0.6, -0.6, 0.6, { ...D, T: 2.4 }); plate(g, [[-3.4, 9.2], [0.4, 9.2], [0.4, 10.6], [-1, 10.9], [-3.4, 12]], -0.5, 0.5, { ...D, T: 3 }); stack(g, [-5.6, 1], [1.2, 1.2], -1, 5, { h: 0.9 }); stack(g, [5.4, -1], [1, 1], -1, 3.4, { h: 0.9 }); g.at({ p: [-3.6, 13, 0] }, () => g.lathe([[1.3, 0], [0, 3.4]], { n: 4, turn: PI / 4, ...D }));
  }, { ...far, ground: false });
  // a church nobody has reached, seen from far away
  make('halls', 'hallKeep', (g) => {
    const L = new Lump(733); rock(L, 17, 22); L.cast(g, { ...stony, cell: 1, tris: 1200 }); const T3 = { ...D, T: 8, bevel: 0.1, c: 0.7 }; g.box([0, 7, 0], [13, 15, 8], T3); g.box([0, 14, 0], [7, 14, 6], T3);
    const spire = (x, z, w, h) => { g.box([x, h / 2, z], [w, h, w], T3); g.at({ p: [x, h, z] }, () => g.lathe([[w * 0.84, 0], [w * 0.7, 0.8], [0, w * 4.4]], { n: 4, turn: PI / 4, ...D, T: 5, c: 0.75 })); }; spire(0, 0, 3.4, 27); both((s) => { spire(s * 6.6, 3.6, 2, 16); spire(s * 6.6, -3.6, 2, 14); spire(s * 3.4, 3, 1.4, 21); spire(s * 11, 1, 1.5, 9); g.at({ p: [s * 7.2, 7, 0], s: [s, 1, 1] }, () => { voussoirs(g, (t) => { const a = mix(PI / 2, 0, t); return [cos(a) * 4, sin(a) * 4, cos(a), sin(a)]; }, 6, 0.7, -0.5, 0.5, { ...D, T: 4 }); }); });
  }, { ...far, ground: false });
}
export const HALLS_C = [walls, pillars, tracery, beyond];
