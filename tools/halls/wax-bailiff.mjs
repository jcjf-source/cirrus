// The court of the Wax-Bailiff, after concept-art/realms/03_thousand_lamps/stages/07_wax_bailiff_court.jpg: the press that takes what is owed, the bell
// that calls the debt, and the broken arcades round them.
import { PI, TAU, abs, cos, curve, hypot, max, min, mix, sin } from '../propkit.mjs';
import { Lump, SQUARE, both, candle, chain, clamp, hoop, plate, pointed, rivet, round, sag, socket, sweep, times, voussoirs } from '../propkit2.mjs';
import { bond, grime, ivory, mould, slab, stack, tongue } from '../props_lamps9.mjs';
import { BZ, D } from '../props_halls1.mjs';

const { sqrt } = Math;
const o = { reach: 0.9, deep: 0.45, rays: 10, origin: 'base' }, seat = { part: 'wax', deep: 0, origin: 'base' };
// Old iron and bronze. The court lays its own picture on these two models, rust and scratches and all; here is only how dark each piece is
const IR = { tile: 'iron' }, iron = { ...IR, c: [0.58, 0.6, 0.65], T: 9 }, dark = { ...IR, c: [0.34, 0.34, 0.37], T: 9 }, rust = { ...IR, c: [0.68, 0.63, 0.57], T: 9 }, bz = { tile: 'iron', c: [0.72, 0.66, 0.56], T: 11 };
// a long piece, its edges taken off and rubbed bright
const cast = (g, p, e, m) => { const n = g.c.length; g.box(p, e, { bevel: 0.07, ...m }); const f = 6 - (m.skip ? m.skip.split('-').length + m.skip.split('+').length - 2 : 0); for (let i = n + f * 12; i < g.c.length; i++) g.c[i] *= 1.5; };
const castX = (g, p, e, n, m) => cast(g, p, e, m);
const rod = (g, P, r, n = 6, m = iron) => g.tube(P, r, { n, ...m });
const lie = (g, p, work) => g.at({ p, r: [0, 0, -PI / 2] }, work);
const wax = (g, L, tris, cell) => L.cast(g, { cell, tris, T: 1.8, look: ivory });
// a toothed wheel lying flat
const gear = (g, R, w, n, spokes = 6) => {
  g.lathe([[R * 0.8, -w / 2], [R - 0.1, -w / 2], [R - 0.1, w / 2], [R * 0.8, w / 2], [R * 0.8, -w / 2]], { n: 32, ...rust }); g.lathe([[R * 0.84, -w * 0.3], [R * 0.76, -w * 0.3], [R * 0.76, w * 0.3], [R * 0.84, w * 0.3]], { n: 24, ...dark });
  g.lathe([[0, -w * 0.75], [R * 0.2, -w * 0.75], [R * 0.2, w * 0.75], [0, w * 0.75]], { n: 12, ...iron });
  times(n, (i) => g.at({ r: [0, (i / n) * TAU, 0] }, () => cast(g, [0, 0, R], [(R * TAU) / n * 0.52, w, 0.36], { ...iron, bevel: 0.035, skip: '-z' }))); times(spokes, (i) => g.at({ r: [0, (i / spokes) * TAU, 0] }, () => g.box([0, 0, R * 0.48], [0.42, w * 0.42, R * 0.62], { ...rust, bevel: 0 })));
};
const screw = (g, y0, y1, r = 0.78, pitch = 0.42) => { const n = Math.round((y1 - y0) / pitch), N = 14; g.lathe([[r - 0.12, y0], [r - 0.12, y1]], { n: 18, ...dark }); sweep(g, times(n * N + 1, (i) => { const a = (i / N) * TAU, y = mix(y0, y1, i / (n * N)); return [sin(a) * r, y, cos(a) * r]; }), SQUARE(0.26, 0.2), { ...iron, up: [0, 1, 0] }); g.lathe([[r, y1], [r * 0.7, y1 + 0.12], [0, y1 + 0.14]], { n: 16, ...iron }); };

function press(make) {
  make('halls', 'hallBailiffPress', (g) => {
    // four steps, their corners taken off
    times(4, (i) => {
      const z = 7.8 - i * 1.05, y = -1.6 + i * 0.4, w = 5.35 - i * 0.44, c = 2.5, W = w + c * 0.72, row = (a, b, n) => { n = min(n, 3); const L = hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], yaw = Math.atan2(-t[1], t[0]); g.at({ p: [(a[0] + b[0]) / 2, y + 0.2, (a[1] + b[1]) / 2], r: [0, yaw, 0] }, () => slab(g, [0, 0, -0.75], [L + 0.05, 0.4, 1.5], { cuts: n, T: 3, bevel: 0.06, c: g.R(0.6, 0.7) })); };
      row([-w, z], [w, z], 3); row([-W, z - c], [-w, z], 2); row([w, z], [W, z - c], 2); row([-W, z - c - 2.4], [-W, z - c], 2); row([W, z - c], [W, z - c - 2.4], 2);
      g.box([0, y + 0.18, z - 2.4], [2 * w, 0.4, 3.6], { ...D, T: 4, bevel: 0, c: 0.46 });
    });
    // four posts with a flange down either side, and the beams they carry
    both((s) => both((q) => {
      const x = s * 4.88, z = q * 1.75;
      cast(g, [x, 5.5, z], [1.0, 11, 0.95], { ...rust, bevel: 0.06 }); both((k) => { cast(g, [x + k * 0.62, 5.5, z], [0.3, 11, 1.3], { ...rust, bevel: 0.07 }); cast(g, [x + k * 0.62, 5.5, z + q * 0.7], [0.12, 10.6, 0.08], { ...iron, bevel: 0.03 }); });
      cast(g, [x, 0.35, z], [2.0, 0.7, 1.7], { ...rust, bevel: 0.08 }); cast(g, [x, 10.75, z], [1.75, 0.4, 1.5], { ...iron, bevel: 0.05 });
      times(3, (i) => rod(g, [[x - 0.3 + i * 0.3, 10.7, z + q * 0.72], [x - 0.3 + i * 0.3, 10.0 - 0.2 * (i % 2), z + q * 0.6]], 0.07, 5));
      cast(g, [s * 4.95, 11.95, z], [1.95, 2.1, 1.7], { ...rust, bevel: 0.08 }); for (const y of [10.95, 13.0]) cast(g, [s * 4.95, y, z], [2.25, 0.28, 2.0], { ...iron, bevel: 0.06 });
      g.at({ p: [s * 4.95, 12.0, z + q * 0.84], r: [q * PI / 2, 0, 0] }, () => g.lathe([[0.42, 0], [0.42, 0.1], [0.3, 0.12], [0.26, 0.2], [0, 0.24]], { n: 14, ...iron }));
      g.at({ p: [s * 4.95, 13.1, z] }, () => g.lathe([[0.86, 0], [0.86, 0.42], [0.58, 0.46], [0.55, 1.32], [0.62, 1.36], [0.5, 1.6], [0.2, 1.72], [0, 1.74]], { n: 12, ...iron }));
    }));
    both((q) => {
      const top = (x) => 12.95 + 0.95 * clamp((3.3 - abs(x)) / 1.5) ** 1.3, z = q * 1.75, P = [[-4.2, 11.05], [4.2, 11.05], ...times(17, (i) => { const x = 4.1 - (i / 16) * 8.2; return [x, top(x) - 0.25]; })];
      plate(g, P, z - 0.6, z + 0.6, { ...rust, bevel: 0.05 }); sweep(g, times(19, (i) => { const x = -4.2 + (i / 18) * 8.4; return [x, top(x) - 0.12, z]; }), SQUARE(1.7, 0.28), { ...iron, up: [0, 1, 0] }); castX(g, [0, 10.98, z], [8.4, 0.28, 1.7], 3, { ...iron, bevel: 0.05 });

    });
    g.lathe([[1.55, 10.1], [1.7, 10.15], [1.7, 10.95], [1.95, 11.1], [1.95, 13.5], [1.7, 13.7], [1.7, 13.85], [1.45, 13.9], [1.45, 14.6], [1.2, 14.7], [0.7, 14.72]], { n: 22, ...rust }); times(8, (i) => { const a = ((i + 0.5) / 8) * TAU; rivet(g, [sin(a) * 1.72, 10.5, cos(a) * 1.72], [sin(a), 0, cos(a)], 0.09, 'iron'); });
    both((s) => both((q) => { for (const k of [-1, 1]) times(6, (i) => rivet(g, [s * 4.88 + k * 0.62, 1.3 + i * 1.7, q * 1.75 + q * 0.735], [0, 0, q], 0.065, 'iron')); times(3, (i) => both((k) => rivet(g, [s * 4.95 + k * 0.78, 11.25 + i * 0.7, q * 2.6], [0, 0, q], 0.085, 'iron'))); }));
    both((q) => { times(5, (i) => { const x = (i - 2) * 1.75; rivet(g, [x, 11.32, q * 2.36], [0, 0, q], 0.07, 'iron'); rivet(g, [x, 12.55 + 0.95 * clamp((3.3 - abs(x)) / 1.5) ** 1.3, q * 2.36], [0, 0, q], 0.07, 'iron'); }); for (const x of [-2.1, 2.1]) cast(g, [x, 12.1, q * 2.4], [0.3, 2.3, 0.12], { ...iron, bevel: 0.03 }); });
    times(4, (i) => rivet(g, [(i - 1.5) * 2.3, 5.72, 2.31], [0, 0, 1], 0.07, 'iron')); for (const x of [-3.9, -2.9, 2.9, 3.9]) for (const y of [1.35, 2.7]) rivet(g, [x, y, 3.01], [0, 0, 1], 0.09, 'iron');
    screw(g, 14.6, 20.1); screw(g, 7.9, 10.2);
    // the wheel that turns it
    g.at({ p: [0, 17.35, 0], r: [-0.13, 0, 0.066] }, () => { // it has been bent towards whoever comes in
      g.lathe([[4.62, -0.27], [5.14, -0.29], [5.18, -0.23], [5.18, 0.23], [5.14, 0.29], [4.62, 0.27], [4.56, 0.2], [4.56, -0.2], [4.62, -0.27]], { n: 48, ...iron }); g.lathe([[0.7, -0.75], [1.15, -0.7], [1.2, -0.4], [1.0, -0.3], [0.98, 0.6], [1.08, 0.66], [1.0, 0.85], [0.7, 0.9]], { n: 18, ...iron });
      times(10, (i) => g.at({ r: [0, ((i + 0.5) / 10) * TAU, 0] }, () => { rod(g, [[0, 0, 0.9], [0, 0, 4.7]], (t) => 0.2 - 0.03 * t, 7); g.at({ p: [0, 0, 5.2], r: [PI / 2, 0, 0] }, () => g.lathe([[0.36, 0], [0.36, 0.14], [0.2, 0.2], [0.19, 0.5], [0.26, 0.62], [0.25, 1.75], [0.29, 1.85], [0.26, 2.0], [0, 2.06]], { n: 9, ...iron })); }));
    });
    // what it drives down, and the bed under it
    g.lathe([[1.3, 7.5], [1.3, 8.05], [1.05, 8.1], [0.7, 8.12]], { n: 20, ...iron }); cast(g, [0, 7.3, 0], [3.5, 0.55, 2.6], { ...iron, bevel: 0.08 }); both((q) => rod(g, [[-4.4, 7.35, q * 1.2], [4.4, 7.35, q * 1.2]], 0.19, 8)); both((s) => both((q) => g.at({ p: [s * 4.1, 7.35, q * 1.2], r: [0, 0, PI / 2] }, () => g.lathe([[0.36, -0.12], [0.36, 0.12]], { n: 10, ...iron }))));
    both((q) => { for (const x of [-3.4, -1.1, 1.1, 3.4]) sweep(g, [[x * 0.42, 7.2, q * 1.0], [x, 6.2, q * 2.05]], SQUARE(0.34, 0.34), { ...iron, up: [0, 0, 1] }); }); g.lathe([[2.4, 6.15], [1.2, 7.1]], { n: 4, turn: PI / 4, square: 1, ...dark });
    castX(g, [0, 5.72, 0], [8.1, 0.95, 4.6], 3, { ...rust, bevel: 0.05 }); castX(g, [0, 5.14, 0], [8.35, 0.34, 4.9], 3, { ...iron, bevel: 0.05 });
    castX(g, [0, 0.45, 0.35], [8.0, 0.9, 5.0], 3, { ...rust, c: [0.5, 0.44, 0.4] }); cast(g, [0, 0.98, 0.35], [7.6, 0.2, 4.6], { ...dark, bevel: 0.02 }); castX(g, [0, 2.02, 0.35], [8.35, 1.9, 5.3], 3, { ...rust, c: [0.56, 0.5, 0.45] }); both((s) => cast(g, [s * 1.4, 1.95, 3.02], [2.5, 1.2, 0.08], { ...iron, bevel: 0.03 }));
    // its gears
    both((s) => lie(g, [s * 6.95, 3.95, 0.3], () => { gear(g, s < 0 ? 3.45 : 3.85, 0.95, s < 0 ? 52 : 58); g.lathe([[0.42, -1.4], [0.42, 1.6], [0, 1.6]], { n: 12, ...iron }); })); lie(g, [6.2, 7.9, -0.2], () => { gear(g, 2.1, 0.8, 34, 5); g.lathe([[0.3, -1.6], [0.3, 0.7], [0, 0.7]], { n: 10, ...iron }); });
    // the bearing on the right: a drum in a housing that narrows upwards. What stands behind the bed: a winch
    plate(g, [[7.9, 0], [9.6, 0], [9.35, 3.0], [9.2, 4.6], [8.3, 4.6], [8.15, 3.0]], -0.7, 1.3, { ...rust, T: 4, bevel: 0.1 }); g.at({ p: [8.75, 3.9, 0.3], r: [0, 0.35, -PI / 2] }, () => g.lathe([[0, -1.1], [0.8, -1.1], [0.86, -1.0], [0.86, 1.05], [0.95, 1.1], [0.95, 1.4], [0.86, 1.46], [0.62, 1.48], [0.58, 1.6], [0.3, 1.66], [0, 1.68]], { n: 28, ...rust, c: [0.5, 0.44, 0.38] })); cast(g, [8.75, 0.25, 0.3], [2.1, 0.5, 2.5], { ...iron, bevel: 0.08 });
    both((s) => plate(g, [[1.0 + s * 1.5 - 0.5, 0], [1.0 + s * 1.5 + 0.5, 0], [1.0 + s * 1.5 + 0.2, 4.9], [1.0 + s * 1.5 - 0.2, 4.9]], -4.0, -3.6, { ...dark, T: 3, bevel: 0.05 })); g.at({ p: [1, 4.2, -3.8], r: [0, 0, PI / 2] }, () => g.lathe([[0.9, -1.2], [0.9, -1.0], [0.55, -0.95], [0.55, 0.95], [0.9, 1.0], [0.9, 1.2]], { n: 20, ...dark })); cast(g, [1, 5.0, -3.8], [3.6, 0.3, 0.5], { ...dark });
    for (const q of [-1, 1]) g.at({ p: [-7.95, 0, 0.3], r: [0, -PI / 2, 0] }, () => plate(g, [[q * 2.5, 0], [q * 1.6, 0], [q * 0.1, 4.0], [q * 0.1, 4.7], [q * 0.62, 4.5]], -0.2, 0.2, { ...rust, T: 2, bevel: 0.05 }));
    g.at({ p: [2.3, 13.2, -2.0], r: [PI / 2, 0, 0] }, () => gear(g, 1.5, 0.4, 24, 5)); chain(g, [[2.55, 12.0, -2.4], [2.55, 6.4, -2.4]], { L: 0.62, r: 0.065 }); 
    grime(g, ([x, y, z]) => (y < 0.5 && y > -0.05 ? 0.12 : 0) + (y > 5 && y < 7 ? 0.16 : 0));
  }, { ...o, reach: 1.3, ground: false });
  make('halls', 'hallBailiffPress', (g) => {
    const L = new Lump(911); L.slab([0, 3.0, 0.35], [8.45, 0.12, 5.35], 0.06, 0.2); for (let i = 0; i < 26; i++) { const t = i / 26, k = Math.floor(t * 4), f = (t * 4) % 1, P = [[-3.7, -1.9], [3.7, -1.9], [3.7, 2.6], [-3.7, 2.6]], a = P[k], b = P[(k + 1) % 4]; L.blob([mix(a[0], b[0], f), 3.12 + 0.05 * sin(i * 2.1), mix(a[1], b[1], f)], [0.6, 0.16, 0.42], 0.2); } for (const [x, z, r] of [[-1.4, 1.2, 1.0], [1.6, 0.6, 0.9], [0, -0.6, 1.1]]) L.blob([x, 3.14, z], [r, 0.2, r * 0.8], 0.3);
    // [where along the front, how long]
    for (const [x, l, r] of [[-3.9, 1.0, 0.2], [-3.45, 2.0, 0.3], [-3.05, 3.1, 0.5], [-2.6, 3.05, 0.42], [-2.2, 2.2, 0.26], [-1.5, 0.7, 0.18], [-0.6, 1.5, 0.17], [0.5, 0.6, 0.18], [1.2, 1.7, 0.2], [2.0, 2.0, 0.26], [2.5, 3.1, 0.48], [3.0, 3.05, 0.46], [3.45, 1.7, 0.26], [4.05, 0.7, 0.2]]) tongue(L, [x, 3.0, 3.06], l, r, { out: [0, 0.12], tip: 0.05, k: 0.3 });
    both((s) => times(5, (i) => tongue(L, [s * 4.24, 3.0, 2.2 - i * 0.95], L.R(0.5, 1.9), 0.18, { out: [s * 0.1, 0], tip: 0.1, k: 0.2 })));
    for (const [x, z, a, b] of [[-2.7, 3.75, 1.3, 0.75], [-1.4, 3.9, 1.3, 0.5], [2.9, 3.8, 1.5, 0.8], [1.7, 4.0, 1.1, 0.5]]) L.blob([x, 0.03, z], [a, 0.14, b], 0.25);
    L.cast(g, { cell: 0.12, tris: 4600, T: 1.8, look: (p, n) => ivory(p, n).map((v, i) => v * [0.62, 0.6, 0.55][i] * (0.78 + 0.3 * max(0, n[1]) + 0.12 * n[2])) });
    const M = new Lump(913); for (const [x, l] of [[-3.9, 0.5], [-3.3, 1.1], [-2.7, 0.4], [-2.1, 0.8]]) tongue(M, [x, 5.05, 2.42], l, 0.16, { out: [0, 0.04], tip: 0.08, k: 0.2 }); M.slab([-3.0, 5.3, 2.4], [2.3, 0.18, 0.2], 0.08, 0.15); M.slab([-1.7, 6.2, 2.1], [1.9, 0.14, 0.7], 0.06, 0.1); M.blob([-2.9, 5.6, 2.36], [0.6, 0.3, 0.12], 0.2); for (const [x, l] of [[-2.2, 0.9], [-1.7, 0.7], [-1.2, 0.5]]) tongue(M, [x, 6.2, 2.36], l, 0.13, { tip: 0.07 }); wax(g, M, 1300, 0.08);
  }, seat);
  make('halls', 'hallBailiffBell', (g) => {
    g.lathe([[3.3, 0], [3.5, 0.02], [3.56, 0.14], [3.5, 0.32], [3.32, 0.72], [3.02, 1.12], [2.74, 1.52], [2.46, 2.1], [2.3, 2.7], [2.17, 3.4], [2.06, 4.2], [2.0, 4.9], [1.98, 5.3], [1.88, 5.6], [1.55, 5.86], [1.0, 6.0], [0.7, 6.04], [0, 6.06]], { n: 48, ...bz }); g.lathe([[3.32, 0], [2.95, 0.7], [2.4, 1.5], [1.9, 3.4], [1.6, 5.2], [0, 5.6]], { n: 32, ...bz, c: 0.2 });
    for (const [y, r, k] of [[0.42, 3.46, 1], [0.6, 3.36, 0.7], [1.42, 2.84, 0.8], [1.6, 2.74, 1.1], [1.78, 2.64, 0.8], [4.5, 2.05, 1], [5.28, 2.0, 1.1], [5.5, 1.94, 0.7]]) g.lathe([[r - 0.06, y - 0.06 * k], [r + 0.07 * k, y - 0.03 * k], [r + 0.07 * k, y + 0.04 * k], [r - 0.06, y + 0.08 * k]], { n: 48, ...bz });
    // two stems that wind round one another between the hoops, a bud in every loop, and lettering lower down
    { const W = 18, vine = (y, h, r, q, m) => rod(g, times(W * 6 + 1, (i) => { const a = (i / (W * 6)) * TAU, z = r + 0.035 * (i % 6 < 3 ? q : -q); return [sin(a) * z, y + q * h * sin((i / 6) * PI), cos(a) * z]; }), 0.028, 4, m); for (const q of [-1, 1]) vine(4.9, 0.25, 2.045, q, { ...bz, c: [1.15, 1.0, 0.74] }); times(W, (i) => { const a = ((i + 0.5) / W) * TAU; rivet(g, [sin(a) * 2.03, 4.9, cos(a) * 2.03], [sin(a), 0, cos(a)], 0.085, 'iron'); }); }
    times(6, (i) => g.at({ r: [0, (i / 6) * TAU, 0] }, () => sweep(g, curve([[0, 5.95, 0.72], [0, 6.25, 0.86], [0, 6.6, 0.82], [0, 6.9, 0.52], [0, 6.98, 0.2]], 3), SQUARE(0.27, 0.24), { ...bz, up: [1, 0, 0] })));
    g.lathe([[0.36, 6.0], [0.3, 6.9], [0.36, 7.05], [0, 7.2]], { n: 10, ...bz }); both((s) => rod(g, times(13, (i) => { const a = (i / 12) * TAU; return [s * 0.45 + sin(a) * 0.22, 7.1 + cos(a) * 0.42, 0]; }), 0.1, 6, iron));
    rod(g, [[0, 5.4, 0], [0, -0.5, 0]], 0.16, 6); g.at({ p: [0, -1.75, 0] }, () => g.lathe([[0, 0], [0.24, 0.02], [0.2, 0.3], [0.18, 0.5], [0.46, 0.72], [0.55, 1.05], [0.42, 1.4], [0.2, 1.6]], { n: 24, ...bz, c: [0.4, 0.34, 0.3] }));
    // what light there is lies down its front, and on the lip
    for (let i = 0; i < g.c.length; i += 3) { const [x, y, z] = [g.p[i], g.p[i + 1], g.p[i + 2]]; if (y > 6.1 || hypot(x, z) < 1.85) { for (let q = 0; q < 3; q++) g.c[i + q] *= 0.85; continue; } const a = Math.atan2(x, z), k = 0.8 + 0.9 * Math.exp(-(((a + 0.1) / 0.26) ** 2)) * clamp((y - 0.4) / 1.4) + 0.5 * Math.exp(-(((a + 1.25) / 0.3) ** 2)) + 0.6 * Math.exp(-(((a - 1.3) / 0.22) ** 2)), l = y < 0.45 ? 1.4 : 1; g.c[i] *= k * (l > 1 ? 1.7 : 1); g.c[i + 1] *= k * (l > 1 ? 1.25 : 1); g.c[i + 2] *= k; }
  }, { ...o, reach: 0.6, deep: 0.35, ground: false });
  make('halls', 'hallBailiffBell', (g) => {
    const L = new Lump(921), R = [[0, 3.55], [0.5, 3.42], [1.1, 3.05], [1.6, 2.76], [2.1, 2.48], [2.7, 2.32], [3.3, 2.2]], at = (y) => { let i = 1; while (i < R.length - 1 && R[i][0] < y) i++; const [a, b] = [R[i - 1], R[i]]; return mix(a[1], b[1], clamp((y - a[0]) / (b[0] - a[0]))); };
    // a sheet of it over the right shoulder of the lip
    for (const [a, y0, y1, w] of [[0.36, 0.9, 1.6, 0.2], [0.46, 0.5, 3.0, 0.24], [0.55, 0.3, 2.6, 0.3], [0.65, 0.15, 2.2, 0.32], [0.75, 0.1, 1.9, 0.32], [0.85, 0.1, 1.5, 0.3], [0.95, 0.1, 1.1, 0.26], [1.04, 0.1, 0.7, 0.2]]) L.run(times(8, (i) => { const y = mix(y0, y1, i / 7), r = at(y) - 0.0 - 0.06 * w / 0.3, b = a - 0.07 * sin(i * 1.3 + a * 9) * (i / 7); return [sin(b) * r, y, cos(b) * r]; }), (t) => w * mix(0.72, 0.3, t), 0.2);
    for (const [a, l, r] of [[0.4, 0.7, 0.12], [0.5, 1.2, 0.17], [0.58, 2.1, 0.2], [0.66, 1.1, 0.16], [0.74, 1.6, 0.15], [0.86, 0.9, 0.15], [1.02, 1.1, 0.16], [1.1, 0.7, 0.13]]) tongue(L, [sin(a) * 3.47, a < 0.45 ? 0.9 : 0.3, cos(a) * 3.47], l * 1.05, r, { out: [sin(a) * 0.08, cos(a) * 0.08], tip: 0.05, k: 0.18 });
    L.cast(g, { cell: 0.06, tris: 2200, T: 1.8, look: (p, n) => ivory(p, n).map((v, i) => v * [0.42, 0.39, 0.33][i] * (0.8 + 0.2 * sin(p[1] * 5 + p[0] * 7))) });
  }, seat);
}

/* ---------- the building ---------- */
// a great column in drums, its head carved with leaves and scrolls
const column = (g, [x, z], r, y0, y1, head, n = 16) => g.at({ p: [x, 0, z] }, () => {
  const k = max(1, Math.round((y1 - y0) / 1.55)), h = (y1 - y0) / k;
  times(k, (i) => { const y = y0 + i * h, t = g.R(0.95, 1.03); g.at({ r: [0, PI / 2 + g.R(-0.5, 0.5), 0] }, () => g.lathe([[r * 0.975, y + 0.025], [r, y + 0.05], [r, y + 0.05], [r, y + h - 0.05], [r, y + h - 0.05], [r * 0.975, y + h - 0.025]], { n, ...D, T: PI * r, c: [t, t * 0.96, t * 0.88] })); g.lathe([[r * 0.97, y - 0.026], [r * 0.97, y + 0.026]], { n, ...D, c: 0.8 }); });
  g.lathe([[r, y1 - 0.02], [r * 1.16, y1 + 0.04], [r * 1.2, y1 + 0.14], [r * 1.14, y1 + 0.24], [r * 1.0, y1 + 0.28]], { n, ...D });
  const a = y1 + 0.26, H = head - 0.26, wide = (t) => r * mix(1.0, 1.32, t ** 1.7), C = { ...D, T: 3 };
  g.lathe(times(7, (i) => [wide(i / 6), a + (H * i) / 6]), { n, ...D, c: 0.62 });
  // each face alike: a leaf in the middle that opens as a hand does, smaller ones at its foot, and a scroll at either corner on a stem of its own
  times(4, (f) => g.at({ r: [0, (f / 4) * TAU, 0] }, () => {
    const on = (x, y, out = 0) => { const R = wide(clamp((y - a) / H)) + out; return [x, y, sqrt(max(0.02, R * R * 1.02 - x * x * 0.7))]; };
    for (const q of [-2, -1, 0, 1, 2]) { const tip = [q * r * 0.36, a + H * (0.84 - 0.14 * abs(q))]; sweep(g, times(6, (i) => { const t = i / 5; return on(tip[0] * t ** 1.3, mix(a + H * 0.04, tip[1], t) - (t > 0.9 ? H * 0.05 : 0), 0.03 + r * 0.17 * t * t); }), [[-r * 0.15, 0], [0, r * 0.13], [r * 0.15, 0]], { ...C, up: [0, 0, 1], c: g.R(1.0, 1.18), size: (t) => mix(0.6, 1.1, sin(t * 2.6)) }); }
    for (const q of [-1, 1]) {
      sweep(g, times(5, (i) => { const t = i / 4; return on(q * r * (0.62 + 0.14 * t), a + H * 0.42 * t, 0.03 + r * 0.17 * t * t); }), [[-r * 0.2, 0], [0, r * 0.13], [r * 0.2, 0]], { ...C, up: [0, 0, 1], size: (t) => mix(1, 0.5, t * t) });
      const cx = q * r * 0.98, cy = a + H * 0.79, R0 = min(H * 0.2, r * 0.25), z = r * 1.14, P = [on(q * r * 0.34, a + H * 0.12, 0.02), on(q * r * 0.42, a + H * 0.45, 0.06), ...times(27, (i) => { const t = i / 26, w = PI / 2 + 0.7 - t * TAU * 1.85, k = R0 * mix(1, 0.2, t); return [cx + q * cos(w) * k, cy + sin(w) * k, z + 0.1 * r * t]; })];
      rod(g, P, (t) => r * mix(0.095, 0.055, t), 5, { ...C, c: 1.25 }); g.at({ p: [cx, cy, z - r * 0.22], r: [PI / 2, 0, 0] }, () => g.lathe([[R0 * 0.94, -0.1 * r], [R0 * 0.94, 0.2 * r], [0, 0.22 * r]], { n: 12, ...C, c: 0.72 }));
    }
  }));
});
const foot = (g, [x, z], r, y0) => g.at({ p: [x, y0, z] }, () => g.lathe([[r * 1.42, 0], [r * 1.44, 0.16], [r * 1.3, 0.28], [r * 1.18, 0.34], [r * 1.24, 0.46], [r * 1.18, 0.6], [r, 0.68]], { n: 16, ...D, T: 2 }));
// a ring of stones over an opening, with a roll along either side, and courses over that up to crest(x)
const vault = (g, A, n, thick, z, { crest, x0, x1, hole, w = 0.72, lo = 0 }) => {
  voussoirs(g, A, n, thick, -z, z, { ...D, bevel: 0.05, gap: 0.014, wild: 0.02, T: 2.8 });
  for (const f of [1, -1]) for (const [k, s] of [[0.1, 0.22], [thick * 0.4, 0.14], [thick * 0.68, 0.2], [thick - 0.06, 0.3]]) sweep(g, times(25, (i) => { const [x, y, u, v] = A(i / 24); return [x + u * k, y + v * k, f * (z + 0.02)]; }), SQUARE(s, s), { ...D, up: [0, 0, 1], cap: false, T: 2.4 });
  const spans = (y) => { const out = [], a = hole(y); let from = null; for (let x = x0; x <= x1 + 0.001; x += 0.08) { const on = crest(x) >= y && !(x > a[0] && x < a[1]); if (on && from === null) from = x; if (!on && from !== null) { out.push([from, x - 0.08]); from = null; } } if (from !== null) out.push([from, x1]); return out.filter(([p, q]) => q - p > 0.25); }, top = max(...times(30, (i) => crest(mix(x0, x1, i / 29))));
  for (const f of [1, -1]) bond(g, { y0: lo, y1: top, h: 0.74, len: 1.3, wild: 0.05, spans, at: (x, y) => [[x, y, f * w], [0, 0, f]] });
  // the middle of it
  const N = 40; for (let i = 0; i < N; i++) { const a = mix(x0, x1, i / N), b = mix(x0, x1, (i + 1) / N), m = (a + b) / 2; let y = lo; while (y < crest(m)) { const h = hole(y); if (!(m > h[0] && m < h[1])) break; y += 0.1; } if (crest(m) - y > 0.2) g.box([m, (y + crest(m)) / 2, 0], [b - a + 0.01, crest(m) - y, 2 * w - 0.1], { ...D, T: 5, bevel: 0, c: 0.6, skip: '-y' }); }
  times(Math.round((x1 - x0) / 0.8), (i) => { const x = x0 + 0.4 + i * 0.8, y = crest(x), h = hole(y - 0.2); if (x > h[0] && x < h[1]) return; g.at({ p: [x + g.R(-0.2, 0.2), y + g.R(-0.05, 0.2), g.R(-0.2, 0.2)], r: [g.R(-0.15, 0.15), g.R(-0.4, 0.4), g.R(-0.15, 0.15)] }, () => slab(g, [0, 0, 0], [g.R(0.6, 1.1), g.R(0.4, 0.66), g.R(0.9, 1.4)], { bevel: 0.08, c: g.R(0.8, 1) })); });
};
const night = (g) => { for (let i = 0; i < g.c.length; i += 3) { g.c[i] *= 0.82; g.c[i + 1] *= 0.84; g.c[i + 2] *= 0.86; } }; // candlelight does not reach up there
const dirt = (g, y0 = 9, k = 0.3) => grime(g, ([, y]) => k * clamp((y - y0) / 6));

function building(make) {
  // A pier: a great column on the front of a square core (+z) and one on its left (-x), flat strips on the other two. The arches spring from its head, 15.6 m up
  make('halls', 'hallBailiffPier', (g) => {
    const w = 2.6, r = 0.92, q = 1.42; slab(g, [0, 0.35, 0], [4.7, 0.7, 4.7], { cuts: 3, bevel: 0.08 }); slab(g, [0, 0.85, 0], [4.3, 0.3, 4.3], { cuts: 2, bevel: 0.08 }); stack(g, [0, 0], [w, w], 1.0, 15, { h: 1.25, len: 2.7, wild: 0.02, jog: 0.06, T: 6 });
    for (const [x, z] of [[0, q], [-q, 0]]) { foot(g, [x, z], r, 1.0); column(g, [x, z], r, 1.6, 13.45, 1.25); }
    for (const [x, z] of [[-1.24, 1.24], [1.24, 1.24], [-1.24, -1.24]]) { foot(g, [x, z], 0.34, 1.0); times(8, (i) => g.at({ p: [x, 0, z], r: [0, g.R(TAU), 0] }, () => g.lathe([[0.33, 1.6 + i * 1.4], [0.34, 1.65 + i * 1.4], [0.34, 2.95 + i * 1.4], [0.33, 3 + i * 1.4]], { n: 10, ...D, T: 3.4, c: g.R(0.85, 1) }))); g.at({ p: [x, 0, z] }, () => g.lathe([[0.34, 12.75], [0.44, 12.9], [0.42, 13.1], [0.36, 13.2], [0.5, 14.5]].map(([q, y]) => [q, y]), { n: 10, ...D, T: 5 })); }
    for (const [x, z] of [[q, 0], [0, -q]]) { const a = x > 0; stack(g, [x, z], a ? [0.5, 1.3] : [1.3, 0.5], 1.0, 13, { h: 1.25, len: 2, wild: 0.02, jog: 0.06, T: 6 }); slab(g, [x, 14.05, z], a ? [0.9, 2.1, 1.7] : [1.7, 2.1, 0.9], { bevel: 0.2 }); }
    mould(g, [0, 12.9, 0], [w, w], [[0.1, 0.14], [0.18, 0.16]]); slab(g, [0, 14.2, 0], [w + 0.3, 1.9, w + 0.3], { bevel: 0.1 });
    for (const [x, z] of [[0, q], [q, 0], [0, -q], [-q, 0]]) { const a = x !== 0, big = x < 0 || z > 0, m = big ? 1 : 0.72; for (const [y, h, w0] of [[14.82, 0.26, 2.1], [15.1, 0.3, 2.26], [15.42, 0.34, 2.46]]) slab(g, [x * m, y, z * m], a ? [w0 * 0.86, h, w0] : [w0, h, w0 * 0.86], { bevel: 0.07, c: 1.05 }); }
    grime(g, ([, y]) => (y < 1.2 ? 0.18 : 0));
  }, o);
  // the arch from one of them to the next, and the wall on its back. y: 0 is the top of the pier's head
  make('halls', 'hallBailiffArch', (g) => {
    const R = 5.7, S = 0.7, A = (t) => (t < 0.05 ? [-R, (S * t) / 0.05, -1, 0] : t > 0.95 ? [R, (S * (1 - t)) / 0.05, 1, 0] : round(R, S)((t - 0.05) / 0.9)), out = R + 0.95;
    vault(g, A, 23, 1.05, 1.15, { x0: -6.65, x1: 6.65, crest: (x) => 11 + 0.6 * sin(x * 1.7) + (x > 2.5 ? -0.75 * (x - 2.5) : 0) - 0.5 * abs(sin(x * 4.1)), hole: (y) => { const v = y - S, q = v < 0 ? out - 0.1 : v < out ? sqrt(out * out - v * v) - 0.1 : 0; return [-q, q]; } }); dirt(g, 4); night(g);
  }, { ...o, reach: 1.2, ground: false });
  // The ribs that rise from the head of a pier and lean out over the floor (+z): five of them, stone between them, broken off where the vault is gone
  make('halls', 'hallBailiffFan', (g) => {
    const N = 5, rib = (i, t, k = 0) => { const a = ((i - 2) / 2) * 0.95, w = t * 1.12, o = 0.5 + k + 8.6 * (1 - cos(w)); return [((i - 2) * 0.36) + sin(a) * o * 0.8, 12.6 * sin(w), 0.55 + cos(a) * o]; }, E = [0.9, 0.78, 1, 0.84, 0.94];
    for (let i = 0; i < N; i++) { const a = ((i - 2) / 2) * 0.95, up = [sin(a), 0, cos(a)], n = 13; sweep(g, times(n, (j) => rib(i, (E[i] * j) / (n - 1))), SQUARE(0.5, 0.46), { ...D, up, T: 3.2, c: 0.98 }); sweep(g, times(n, (j) => rib(i, (E[i] * j) / (n - 1), 0.3)), SQUARE(0.24, 0.26), { ...D, up, T: 3.2, c: 1.1 }); }
    for (let i = 0; i < N - 1; i++) for (let j = 0; j < 9; j++) { const m = min(E[i], E[i + 1]) * 0.96, u = (j / 9) * m, v = ((j + 1) / 9) * m, c = g.R(0.6, 0.76); g.quad([rib(i, u, -0.16), rib(i + 1, u, -0.16), rib(i + 1, v, -0.16), rib(i, v, -0.16)], g.patch('dressed', 0.7, 1.4, 2.6), { c }); g.quad([rib(i + 1, u, -0.2), rib(i, u, -0.2), rib(i, v, -0.2), rib(i + 1, v, -0.2)], g.patch('dressed', 0.7, 1.4, 2.6), { c }); }
    times(N, (i) => { const [x, y, z] = rib(i, E[i]); g.at({ p: [x, y, z], r: [g.R(-0.3, 0.3), g.R(-0.4, 0.4), g.R(-0.2, 0.2)] }, () => slab(g, [0, 0, 0], [0.7, 0.5, 0.7], { bevel: 0.1, c: 0.9 })); }); night(g);
  }, { ...o, reach: 0.8, ground: false });
  // half of one, broken off under the cornice it carried
  const HA = 4.7, HB = 5.4, H0 = 1.55, half = (t) => { const a = t * PI * 0.47, x = H0 + HA * (1 - cos(a)), y = HB * sin(a), n = [-cos(a) / HA, sin(a) / HB], l = hypot(...n); return [x, y, n[0] / l, n[1] / l]; };
  make('halls', 'hallBailiffHalf', (g) => {
    const th = 0.95, E = half(1); vault(g, half, 11, th, 1.0, { w: 0.62, x0: -1.1, x1: 6.3, crest: () => 6.35, hole: (y) => { const s = clamp(y / HB), a = Math.asin(min(1, s)); return y > HB + th - 0.2 ? [9, 9] : [y > HB ? 5.0 : H0 + HA * (1 - cos(a)) - th * mix(1, 0.4, s) + 0.05, 99]; } });
    for (const [y, h, e, d] of [[6.25, 0.3, 0.1, 1.9], [6.68, 0.6, 0, 1.7], [7.1, 0.3, 0.14, 2.1], [7.42, 0.36, 0.26, 2.5]]) slab(g, [2.75, y, 0], [7.7 + e * 2, h, d], { cuts: 4, bevel: 0.07 });
    slab(g, [E[0] + 0.3, 5.75, 0], [1.5, 0.9, 1.75], { bevel: 0.12 }); times(9, (i) => g.at({ p: [-0.8 + i * 0.75, 7.75 + g.R(0, 0.25) + (i < 3 ? 0.5 : 0), g.R(-0.4, 0.4)], r: [g.R(-0.1, 0.1), g.R(-0.4, 0.4), g.R(-0.15, 0.15)] }, () => slab(g, [0, 0, 0], [g.R(0.7, 1.2), g.R(0.4, 0.9), g.R(0.8, 1.6)], { bevel: 0.08, c: g.R(0.8, 1) }))); dirt(g, 4); night(g);
  }, { ...o, reach: 1.2, ground: false });
  make('halls', 'hallBailiffHalf', (g) => { const L = new Lump(931); L.slab([6.35, 7.6, 0.4], [1.1, 0.22, 2.0], 0.08, 0.15); for (const [x, z, l] of [[5.95, 1.36, 2.4], [6.25, 1.4, 1.2], [6.6, 1.38, 4.2], [6.78, 1.1, 2.7], [6.95, 0.6, 1.5], [6.95, 0.1, 2.6], [6.93, -0.4, 1.3]]) tongue(L, [x, 7.55, z], l * 0.8, 0.17, { tip: 0.05, k: 0.2 }); L.cast(g, { cell: 0.09, tris: 900, T: 1.8, look: (p, n) => ivory(p, n).map((v) => v * 0.62) }); }, seat);
  // One bay of the walk between two piers: a column on its right, a round arch, a pierced parapet, and what it stands on. 0 is the ledge under it
  make('halls', 'hallBailiffWalk', (g) => {
    const W = 5.4, R = 2.2, S = 7.15, top = 11.5, Z = 0.62, th = 0.55, x = W / 2;
    slab(g, [x, 0.14, 0], [1.9, 0.28, 1.9]); foot(g, [x, 0], 0.62, 0.28); column(g, [x, 0], 0.62, 0.7, 5.55, 1.1, 14); slab(g, [x, 6.78, 0], [1.95, 0.24, 1.95]); slab(g, [x, 7.0, 0], [2.15, 0.22, 2.15]);
    vault(g, round(R, S), 13, th, Z + 0.1, { w: Z, lo: S - 0.02, x0: -W / 2, x1: W / 2, crest: () => top, hole: (y) => { const v = y - S, r = R + th - 0.06, q = v < r ? sqrt(r * r - v * v) : 0; return [-q, q]; } });
    // where two of them meet
    for (const f of [1, -1]) sweep(g, times(17, (i) => { const [a, b, u, v] = round(R, S)(i / 16); return [a + u * (th + 0.06), b + v * (th + 0.06), f * (Z + 0.1)]; }), SQUARE(0.14, 0.2), { ...D, up: [0, 0, 1], cap: false });
    slab(g, [0, top + 0.12, 0], [W, 0.24, 2 * Z + 0.5], { cuts: 3 }); slab(g, [0, top + 0.36, 0], [W, 0.26, 2 * Z + 0.8], { cuts: 3 });
    // the parapet: little pointed openings between two rails, and a post
    const y = top + 0.5, n = 6, P = 0.72; for (const f of [0.35]) { times(n, (i) => { const c = ((i + 0.5) / n - 0.5) * (W - P) + P / 2 - P * 0.5 + 0.0, q = 0.27, A = pointed(q, y + 0.95, 0.4, c); plate(g, [[c - (W - P) / n / 2, y], [c - q, y], ...times(9, (k) => A(k / 8).slice(0, 2)), [c + q, y], [c + (W - P) / n / 2, y], [c + (W - P) / n / 2, y + 1.62], [c - (W - P) / n / 2, y + 1.62]], f - 0.17, f + 0.17, { ...D, T: 3, bevel: 0.03, c: g.R(0.86, 1) }); }); slab(g, [0, y + 1.75, f], [W, 0.26, 0.62], { cuts: 3 }); slab(g, [0, y + 1.95, f], [W, 0.16, 0.8], { cuts: 2 }); slab(g, [0, y + 0.08, f], [W, 0.16, 0.56], { cuts: 2 }); slab(g, [W / 2 - P / 2 + 0.02, y + 0.95, f], [P, 1.7, 0.66]); }
    // the ledge, and the arch in the wall below it
    slab(g, [0, -0.2, 0], [W, 0.4, 3.0], { cuts: 3, bevel: 0.08 }); slab(g, [0, -0.56, 0], [W, 0.32, 2.7], { cuts: 2 }); slab(g, [0, -1.35, 0], [W, 0.24, 2.6], { cuts: 2 });
    const s = -6.0, r = 2.15, t = 0.6, low = (y1) => { const v = y1 - s, q = v < 0 ? r + t : v < r + t ? sqrt((r + t) ** 2 - v * v) : 0; return [-q + 0.05, q - 0.05]; }; vault(g, round(r, s), 13, t, 1.15, { w: 1.05, lo: -11, x0: -W / 2, x1: W / 2, crest: () => -0.7, hole: low }); both((q) => g.box([q * (r + 0.28), -9, 0], [0.62, 6, 2.2], { ...D, T: 4, bevel: 0.04, c: 0.7 }));
    grime(g, ([, y1]) => 0.75 * clamp((-1.4 - y1) / 8));
  }, { ...o, reach: 1, ground: false });
}

// The bay between the two piers on the right: a slim shaft with a leafy head either side of a blind arch, a ledge with a pierced parapet over it. y: 0 is the floor
function right(make) {
  make('halls', 'hallBailiffBay', (g) => {
    const W = 3.2, S = 8.45, q = 0.66, A = pointed(q, S, 1.15), B = pointed(q + 0.36, S, 1.3), pts = (f) => times(13, (i) => f(i / 12).slice(0, 2));
    stack(g, [0, -0.98], [W, 0.7], 0, 7, { h: 1.2, len: 1.5, wild: 0.03, jog: 0.05, T: 5 }); g.box([0, 10.4, -0.8], [W, 4.2, 0.5], { ...D, T: 5, bevel: 0, c: 0.32 });
    const open = pts(A); plate(g, [[-W / 2, S], ...open, [W / 2, S], [W / 2, 12], [-W / 2, 12]], -0.62, -0.18, { ...D, T: 4, bevel: 0.06 });
    for (const [f, z, w, c] of [[A, -0.16, 0.24, 1.15], [B, -0.12, 0.3, 1.0]]) sweep(g, times(17, (i) => [...f(i / 16).slice(0, 2), z]), SQUARE(w, 0.3), { ...D, up: [0, 0, 1], cap: false, T: 2.4, c });
    for (const [x, z, r] of [[-q - 0.12, 0.05, 0.27], [q + 0.12, 0.05, 0.27], [q + 0.55, -0.18, 0.2]]) { foot(g, [x, z], r, 0.9); column(g, [x, z], r, 1.4, 7.25, 1.0, 12); slab(g, [x, 8.34, z], [r * 3.1, 0.2, r * 3.1], { c: 1.1 }); }
    for (const [x, z, r] of [[-1.32, 0.12, 0.34], [-1.75, -0.1, 0.24]]) { foot(g, [x, z], r, 0.9); column(g, [x, z], r, 1.4, 14.6, 1.1, 14); }
    slab(g, [0, 0.45, 0], [W, 0.9, 1.2], { cuts: 2, bevel: 0.08 });
    for (const [y, h, d] of [[12.0, 0.18, 1.1], [12.2, 0.24, 1.4], [12.44, 0.2, 1.7]]) slab(g, [0, y, -0.1], [W, h, d], { cuts: 2, c: 1.1 });
    times(4, (i) => { const c = (i - 1.5) * 0.76, P = pointed(0.24, 13.35, 0.4, c); plate(g, [[c - 0.38, 12.54], [c - 0.24, 12.54], ...times(9, (k) => P(k / 8).slice(0, 2)), [c + 0.24, 12.54], [c + 0.38, 12.54], [c + 0.38, 14.1], [c - 0.38, 14.1]], 0.3, 0.6, { ...D, T: 3, bevel: 0.03 }); }); slab(g, [0, 14.2, 0.45], [W, 0.24, 0.66], { cuts: 2, c: 1.1 });
    for (const x of [-1.3, -0.45, 0.45, 1.3]) slab(g, [x, 11.72, 0.25], [0.24, 0.5, 0.6], { bevel: 0.08 });
  }, o);
  // a column that stands free at the edge of the picture, and the first stones of what it carried
  make('halls', 'hallBailiffShaft', (g) => { const r = 0.62; slab(g, [0, 0.2, 0], [2.0, 0.4, 2.0]); foot(g, [0, 0], r, 0.4); column(g, [0, 0], r, 0.95, 6.1, 1.15, 16); for (const [y, h, w] of [[7.32, 0.2, 1.75], [7.52, 0.24, 1.95]]) slab(g, [0, y, 0], [w, h, w]); for (const [z, w] of [[0.3, 0.5], [-0.3, 0.5], [0, 0.8]]) sweep(g, times(12, (i) => { const a = (i / 11) * 1.2; return [6 * (1 - Math.cos(a)), 7.6 + 7 * sin(a), z]; }), SQUARE(w, 0.5), { ...D, up: [0, 0, 1], T: 2.6 }); }, o);
}

// Wax that was poured, not dripped: sheets of it as thick as a hand
const thick = (lo, hi, dark = 0.62) => (p, n) => { const k = mix(0.4, 1.02, clamp(0.2 + 0.55 * max(0, n[2]) + 0.6 * max(0, n[1]) + 0.18 * n[0])) * mix(dark, 1, clamp((p[1] - lo) / (hi - lo))); return ivory(p, n).map((v, i) => v * k * [0.84, 0.81, 0.77][i]); };
function poured(make) {
  // over a ledge two metres up (its face is z = 0) and down to the floor, where it spreads: strands of all sizes that have run together
  make('halls', 'hallBailiffPour', (g) => slab(g, [0, 0.01, -0.3], [0.3, 0.02, 0.3]), { ...o, reach: 0.2, ground: false });
  make('halls', 'hallBailiffPour', (g) => {
    const L = new Lump(961), N = 19; times(10, (i) => L.blob([(i - 4.5) * 0.22 + L.R(-0.06, 0.06), 2.01, L.R(-0.42, -0.1)], [L.R(0.16, 0.3), L.R(0.05, 0.09), L.R(0.18, 0.32)], 0.08));
    times(N, (i) => { const u = i / (N - 1) - 0.5 + L.R(-0.02, 0.02), x = u * 1.95, short = abs(u) > 0.36 || i % 5 === 2, end = short ? L.R(0.5, 1.5) : 0, r = L.R(0.045, 0.12) * (short ? 0.8 : 1), out = L.R(0.3, 1.3) * (1 - abs(u) * 0.8), sw = L.R(-0.16, 0.16), z0 = L.R(0.02, 0.1); L.run(times(17, (k) => { const t = k / 16, y = mix(2.03, end, min(1, t / 0.7)), f = clamp((t - 0.7) / 0.3); return short ? [x + sw * 0.5 * t, mix(2.03, end, t), z0 + 0.03 * sin(t * 6 + i)] : [x * (1 - 0.3 * sin(min(1, t / 0.7) * PI) + 0.7 * f) + sw * t + 0.02 * sin(t * 13 + i * 2), max(0.02, y), z0 + 0.2 * clamp((0.8 - y) / 0.8) ** 2 + f * out]; }), (t) => (short ? max(0.02, r * mix(1.15, 0.3, t)) : r * (t < 0.7 ? mix(1.2, 0.75, sin((t / 0.7) * PI)) : mix(1.3, 0.45, (t - 0.7) / 0.3))), 0.045); });
    for (const [x, z, a, b] of [[-0.6, 0.5, 0.55, 0.32], [0.05, 0.7, 0.7, 0.45], [0.7, 0.45, 0.5, 0.3], [-1.1, 0.3, 0.32, 0.16], [1.15, 0.28, 0.3, 0.16], [0.35, 1.15, 0.36, 0.22], [-0.45, 1.05, 0.3, 0.22]]) L.blob([x, 0.0, z], [a, 0.06, b], 0.07);
    L.cast(g, { cell: 0.036, tris: 6000, T: 1.6, look: thick(0, 1.4, 0.82) });
  }, { ...seat, ground: false });
  // one stream of it, as wide as a hand is long
  make('halls', 'hallBailiffStream', (g) => slab(g, [0, 0.01, -0.3], [0.2, 0.02, 0.2]), { ...o, reach: 0.2, ground: false });
  make('halls', 'hallBailiffStream', (g) => {
    const L = new Lump(967); for (const [x, z, a, b] of [[-0.3, -0.3, 0.4, 0.3], [0.2, -0.22, 0.42, 0.26], [0.05, -0.6, 0.36, 0.3]]) L.blob([x, 2.0, z], [a, 0.06, b], 0.1);
    for (const [x, end, r] of [[-0.62, 1.55, 0.06], [-0.42, 1.2, 0.08], [-0.24, 0, 0.075], [-0.1, 0, 0.1], [0.04, 0, 0.07], [0.17, 0, 0.09], [0.36, 0.9, 0.08], [0.55, 1.45, 0.06]]) L.run(times(13, (k) => { const t = k / 12, y = mix(2.02, end, t); return [x * mix(1, end ? 0.95 : 0.6, sin(t * PI)) + 0.025 * sin(t * 7 + x * 9), y, 0.05 + (end ? 0 : 0.16 * clamp((0.35 - y) / 0.35) ** 2)]; }), (t) => r * (end ? mix(1.1, 0.3, t) : mix(1.05, 0.65, sin(t * 2.7) ** 2) + 0.4 * clamp(t * 6 - 5)), 0.05);
    for (const [x, z, a, b] of [[0, 0.3, 0.55, 0.32], [-0.5, 0.25, 0.42, 0.2], [0.55, 0.3, 0.45, 0.22], [0.2, 0.62, 0.36, 0.2], [-0.95, 0.3, 0.22, 0.1]]) L.blob([x, 0.0, z], [a, 0.05, b], 0.08); L.cast(g, { cell: 0.036, tris: 2800, T: 1.6, look: thick(0, 1.4, 0.82) });
  }, { ...seat, ground: false });
  // a broad sheet that hangs from an edge at y = 0 in tongues of all lengths
  make('halls', 'hallBailiffHang', (g) => slab(g, [0, -0.12, -0.2], [0.4, 0.1, 0.2]), { ...o, reach: 0.2, ground: false });
  make('halls', 'hallBailiffHang', (g) => {
    const L = new Lump(971); times(10, (i) => L.blob([(i - 4.5) * 0.2 + L.R(-0.05, 0.05), 0.0, L.R(-0.4, -0.08)], [L.R(0.14, 0.28), L.R(0.03, 0.065), L.R(0.14, 0.26)], 0.07));
    for (const [x, l, r] of [[-0.94, 0.28, 0.05], [-0.84, 0.6, 0.07], [-0.72, 0.36, 0.06], [-0.62, 1.0, 0.09], [-0.5, 0.72, 0.07], [-0.38, 0.45, 0.07], [-0.26, 0.6, 0.06], [-0.14, 0.4, 0.07], [-0.02, 1.0, 0.09], [0.1, 1.35, 0.1], [0.2, 1.7, 0.11], [0.32, 1.15, 0.09], [0.44, 0.7, 0.08], [0.56, 0.42, 0.06], [0.68, 0.98, 0.085], [0.8, 0.55, 0.07], [0.92, 0.3, 0.05]]) L.run(times(9, (k) => { const t = k / 8; return [x + 0.03 * sin(t * 5 + x * 9), 0.02 - l * t, 0.03 + 0.025 * sin(t * 4 + x * 20)]; }), (t) => max(0.012, r * mix(1.2, 0.14, t ** 0.75)), 0.05);
    L.cast(g, { cell: 0.034, tris: 3400, T: 1.6, look: thick(-1.6, -0.2, 0.75) });
  }, { ...seat, ground: false });
}

function rest(make) {
  // what is left of another hall, on a pier of its own far out in the cloud
  // not used in this court any more, but the spindle and the uncounted soul hang it
  make('halls', 'hallBailiffDrape', (g) => slab(g, [0, -0.12, 0], [0.4, 0.1, 0.4]), { ...o, reach: 0.2, ground: false });
  make('halls', 'hallBailiffDrape', (g) => {
    const L = new Lump(951), H = [0.22, 0.5, 0.3, 0.85, 0.44, 1, 1, 1, 1, 1, 1, 1, 0.36, 0.9, 0.3, 0.55, 0.24], N = H.length;
    times(12, (i) => L.blob([(i - 5.5) * 0.17 + L.R(-0.04, 0.04), 0.0, L.R(-0.14, 0.12)], [L.R(0.1, 0.2), 0.045, L.R(0.1, 0.18)], 0.08)); times(15, (i) => { const x = (i - 7) * 0.13, d = 0.16 + 0.3 * (1 - abs(x) / 1.05) * (0.7 + 0.3 * sin(i * 2.3)); L.slab([x, -d / 2, 0.275], [0.16, d, 0.05], 0.025, 0.06); });
    // the long ones go on over the foot of it, close together, as one sheet
    H.forEach((h, i) => { const x = (i / (N - 1) - 0.5) * 1.9 + L.R(-0.03, 0.03), far = abs(i - 8) < 4, l = far ? [1.75, 2.1, 1.55, 2.3, 1.9, 2.05, 1.6][i - 5] : h, z = (y) => (y > -0.25 ? 0.285 : y > -0.6 ? 0.285 - (-0.25 - y) * 0.3 : y > -1.2 ? 0.18 + 0.02 * sin(y * 9 + i) : y > -1.42 ? 0.18 + (-1.2 - y) * 0.75 : 0.345); L.run(times(13, (k) => { const t = k / 12, y = 0.02 - l * t; return [x * (1 - 0.16 * t) + 0.03 * sin(t * 6 + i), y, z(y)]; }), (t) => (far ? max(0.012, 0.085 * (1.05 - t ** 3)) : max(0.01, 0.055 * (1 - t) ** 0.8)), 0.09); });
    L.cast(g, { cell: 0.034, tris: 3400, T: 1.5, look: (p, n) => { const k = mix(0.5, 0.96, clamp(n[2] * 0.7 + 0.25 + 0.35 * max(0, n[1]))) * mix(1, 0.8, clamp(-p[1] / 1.6)); return ivory(p, n).map((v, i) => v * k * [0.74, 0.7, 0.62][i]); } });
  }, { ...seat, ground: false });
  make('halls', 'hallBailiffIsle', (g) => {
    const oct = (r, y0, y1, c = 1) => g.lathe([[r, y0], [r, y1], [r, y1], [0, y1]], { n: 8, turn: PI / 8, ...D, T: 4, c }); oct(3.7, -0.5, 0); oct(3.35, -1.0, -0.5, 0.9); oct(3.5, -1.35, -1.0); g.lathe([[2.0, -16], [2.2, -8], [2.5, -4], [3.1, -1.35]], { n: 8, turn: PI / 8, ...D, T: 5, c: 0.75 });
    times(8, (i) => g.at({ r: [0, (i / 8) * TAU, 0] }, () => { const A = pointed(0.62, -4.0, 0.5); sweep(g, [[-0.62, -7.5, 2.42], ...times(9, (k) => { const [x, y] = A(k / 8); return [x, y, 2.55 + (y + 4) * 0.12]; }), [0.62, -7.5, 2.42]], SQUARE(0.2, 0.3), { ...D, up: [0, 0, 1], cap: false }); }));
    const w = 1.75, F = [[0, w], [PI / 2, w], [PI, w], [-PI / 2, w]];
    for (const [a] of F) g.at({ r: [0, a, 0] }, () => { const q = 0.48, open = [-0.8, 0.8].map((c) => times(9, (k) => pointed(q, 5.2, 0.55, c)(k / 8).slice(0, 2)));
      both((s) => { slab(g, [s * 1.66, 3.6, w], [0.5, 7.2, 0.5], { cuts: 1, T: 3 }); }); slab(g, [0, 3.0, w], [0.34, 5.4, 0.34]); plate(g, [[-1.9, 5.0], ...open.flatMap((P, i) => [[P[0][0], 5.0], ...P, [P.at(-1)[0], 5.0]]), [1.9, 5.0], [1.9, 7.4], [-1.9, 7.4]], w - 0.2, w + 0.2, { ...D, T: 3, bevel: 0.03 }); slab(g, [0, 0.4, w], [4, 0.8, 0.6], { cuts: 3 }); });
    mould(g, [0, 7.4, 0], [3.9, 3.9], [[0.06, 0.2], [0.28, 0.26], [0.12, 0.2]]); times(22, (i) => { const a = g.R(TAU), r = g.R(0.5, 1.7), h = 2.4 * (1 - r / 2.4); g.at({ p: [cos(a) * r, 8.1 + g.R(0, h), sin(a) * r], r: [g.R(-0.2, 0.2), g.R(TAU), g.R(-0.2, 0.2)] }, () => slab(g, [0, 0, 0], [g.R(0.6, 1.3), g.R(0.4, 0.9), g.R(0.6, 1.2)], { bevel: 0.1, c: g.R(0.8, 1) })); });
    grime(g, ([, y]) => 0.85 * clamp((-4 - y) / 9)); for (let i = 0; i < g.c.length; i += 3) { g.c[i] *= 0.5; g.c[i + 1] *= 0.56; g.c[i + 2] *= 0.68; } // far off in the haze
  }, { ...o, reach: 0.8, rays: 8, ground: false });
  make('halls', 'hallBailiffIsle', (g) => { const L = new Lump(941); for (const [a, n] of [[0.2, 5], [1.5, 4], [2.9, 5], [4.6, 5]]) { times(n, (i) => { const b = a + (i - n / 2) * 0.13; tongue(L, [sin(b) * 3.45, 0.02, cos(b) * 3.45], [1.2, 3.4, 2.0, 4.0, 1.4][i], 0.2, { out: [sin(b) * 0.12, cos(b) * 0.12], tip: 0.08, k: 0.25 }); L.blob([sin(b) * 3.1, 0.05, cos(b) * 3.1], [0.5, 0.12, 0.5], 0.15); }); times(4, (i) => { const b = a + (i - 1.5) * 0.16, r = 2.7 + 0.35 * (i % 2); candle(g, [sin(b) * r, 0.05, cos(b) * r], { r: 0.16, h: [0.7, 1.2, 0.5, 0.9][i], n: 6, runs: 0, lit: { size: 0.9 } }); }); } L.cast(g, { cell: 0.12, tris: 1300, T: 1.8, look: ivory }); }, seat);
}
export const HALLS = [press, building, right, poured, rest];
