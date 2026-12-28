// The eleven stages of the Thousand Lamps, after concept-art/realms/03_thousand_lamps/stages: the building they all stand in.
// Walls are made in bays, open towards +z, and stand side by side. The game puts them together (js/lamp_halls.js).
import { PI, TAU, abs, cos, curve, hypot, max, min, mix, sin } from './propkit.mjs';
import { Lump, SQUARE, both, candle, chain, clamp, plate, pointed, rivet, round, sag, skin, socket, sweep, times, voussoirs } from './propkit2.mjs';
import { bond, grime, ivory, mould, saint, slab, stack, tongue, warm } from './props_lamps9.mjs';

const { sqrt, floor } = Math;
export const D = { tile: 'dressed' }, BZ = { tile: 'bronze', T: 0.8, c: 0.8 }, IR = { tile: 'iron', T: 0.9 }, WD = { tile: 'wood', T: 1.7 };
export const lite = { size: 1 };

/* ---------- pieces ---------- */
// a column in drums, with a foot and a carved head
export const shaft = (g, [x, y, z], r, h, { n = 12, foot = true, head = r * 3.2, o = D } = {}) => g.at({ p: [x, y, z] }, () => {
  const a = foot ? r * 1.7 : 0, b = h - head, k = max(1, Math.round((b - a) / 1.15)), L = (b - a) / k;
  if (foot) g.lathe([[r * 1.6, 0], [r * 1.6, a * 0.35], [r * 1.3, a * 0.45], [r * 1.42, a * 0.62], [r * 1.36, a * 0.75], [r * 1.05, a * 0.86], [r, a]], { n, ...o, T: 1.4 });
  times(k, (i) => g.at({ p: [0, a + i * L, 0] }, () => g.lathe([[r * 0.965, 0], [r, 0.02], [r, L - 0.02], [r * 0.965, L]], { n, ...o, T: 1.15, c: g.R(0.86, 1.03) })));
  g.lathe([[r, b], [r * 1.18, b + head * 0.08], [r * 1.02, b + head * 0.17], [r * 1.06, b + head * 0.2, 'dressed', 0.9, 1], [r * 1.22, b + head * 0.48, 'dressed', 1, 1], [r * 1.6, b + head * 0.72, 'dressed', 1.05, 1], [r * 1.5, b + head * 0.8]], { n: n + (n % 2), ripple: 0.12, ...o, T: 1 });
  g.box([0, h - head * 0.1, 0], [r * 3.5, head * 0.22, r * 3.5], { ...D, bevel: 0.03, T: 2 });
});
const BAL = [[0.1, 0], [0.1, 0.07], [0.055, 0.1], [0.06, 0.14], [0.115, 0.26], [0.105, 0.34], [0.052, 0.5], [0.05, 0.55], [0.085, 0.58], [0.085, 0.64]];
export const baluster = (g, x, y, z, h = 0.64, n = 7, k = 1) => g.at({ p: [x, y, z], s: [k, h / 0.64, k] }, () => g.lathe(BAL, { n, ...D, T: 0.9, turn: PI / n, c: g.R(0.86, 1) }));
// candles standing in what has run from them, over an edge at y: hangs down towards out
export function spill(L, g, [x, y, z], w, { n = 5, out = 1, drop = 1, tall = 0.5, deep = 0.3, over = deep / 2, fat = 1 } = {}) {
  L.slab([x, y + 0.015, z], [w, 0.07, deep], 0.03, 0.08);
  const m = max(3, Math.round(w / 0.2));
  times(m, (i) => { const u = x - w / 2 + ((i + 0.5) / m) * w + L.R(-0.05, 0.05); tongue(L, [u, y + 0.01, z + out * over], drop * [0.45, 1, 0.3, 0.72, 0.2, 0.85][(i * 5 + n) % 6] * L.R(0.8, 1.15), L.R(0.05, 0.085) * fat, { out: [0, out * 0.05], tip: 0.036 * fat, k: 0.1 * fat }); });
  times(n, (i) => { const u = x + (((i + 0.5) / n) - 0.5) * w * 0.82, h = tall * [0.62, 1, 0.45, 0.8, 0.55, 0.9][(i * 7 + m) % 6]; candle(g, [u, y + 0.03, z + L.R(-0.06, 0.06)], { r: 0.055 + 0.05 * h, h, n: 8, runs: 2, lit: lite }); });
}

/* ---------- walls ---------- */
// Storeys of open arches one over the other. L: { y: its floor, half: of the opening, spring, lean }, top: how high the wall goes or crest(x)
export function storeys(g, { W = 6, Z = 0.62, L, top, crest, rail = true, back = 0, h = 0.62, len = 1.08, cornice = !crest, ring = 0.42 }) {
  const hi = crest ?? (() => top), high = top ?? max(...times(41, (i) => crest((i / 40 - 0.5) * W))), arc = (o, k = 0) => { const lean = o.lean ?? 0, A = lean ? pointed(o.half, o.spring, lean) : round(o.half, o.spring); return (t) => { const [x, y, u, v] = A(t); return [x + u * k, y + v * k, u, v]; }; };
  const gap = (y) => { for (const o of L) { if (y < o.y || y > o.spring + 2 * o.half) continue; if (y < o.spring) return o.half; const d = o.half * (o.lean ?? 0), R = o.half + d + ring - 0.05, v = y - o.spring; return v < R ? max(0, sqrt(R * R - v * v) - d) : 0; } return 0; };
  const spans = (y) => { const o = [], k = gap(y); let from = null; for (let x = -W / 2; x <= W / 2 + 0.001; x += 0.05) { const on = hi(x) >= y && abs(x) >= k; if (on && from === null) from = x; if (!on && from !== null) { o.push([from, x - 0.05]); from = null; } } if (from !== null) o.push([from, W / 2]); return o.filter(([a, b]) => b - a > 0.15); };
  L.forEach((o, i) => {
    const y1 = L[i + 1]?.y ?? high, up = i ? o.y + 0.28 : o.y, seen = hi(0) > o.spring + o.half * 0.9, A = arc(o, 0.3);
    for (const f of back ? [1] : [1, -1]) bond(g, { y0: o.y, y1, h, len, wild: 0.03, spans, at: (x, y) => [[x, y, f * Z], [0, 0, f]] });
    both((s) => {
      if (hi(s * W / 2) < o.spring - 1) return;
      bond(g, { y0: up, y1: min(o.spring, hi(s * (o.half + 0.3))), h, len: Z * 1.3, spans: () => [[-Z, Z]], at: (u, y) => [[s * o.half, y, u], [-s, 0, 0]] });
      const t = min(y1, hi(s * (W / 2 - 0.2))); g.box([s * (o.half + W / 2) / 2 + s * 0.04, (o.y + t) / 2, 0], [W / 2 - o.half - 0.08, t - o.y, 2 * Z - 0.1], { ...D, T: 5, bevel: 0, c: 0.5 });
      slab(g, [s * (o.half + 0.13), o.spring - 0.1, 0], [0.5, 0.2, 2 * Z + 0.26]);
      for (const f of back ? [1] : [1, -1]) shaft(g, [s * (o.half + 0.24), o.y + (i ? 0.25 : 0), f * (Z + 0.08)], i ? 0.12 : 0.16, o.spring - o.y - (i ? 0.45 : 0.2), { n: 8 });
    });
    if (seen) {
      voussoirs(g, arc(o), i ? 9 : 13, ring, -Z - 0.07, Z + 0.07, { ...D, bevel: 0.035, gap: 0.012, wild: 0.015, T: 2.6 });
      for (const f of back ? [1] : [1, -1]) sweep(g, times(15, (k) => { const [x, y] = arc(o, ring + 0.03)(k / 14); return [x, y, f * (Z + 0.09)]; }), SQUARE(0.13, 0.16), { ...D, up: [0, 0, 1], cap: false, T: 2.4 });
      if (!crest || hi(0) > o.spring + o.half + 0.6) plate(g, [...times(13, (k) => A(k / 12).slice(0, 2)), [W / 2, o.spring], [W / 2, y1 - 0.1], [-W / 2, y1 - 0.1], [-W / 2, o.spring]], -Z + 0.05, Z - 0.05, { ...D, T: 5, bevel: 0, c: 0.5 });
    }
    // the floor of a gallery, on little brackets, and its rail
    if (i) {
      slab(g, [0, o.y, 0.12], [W, 0.24, 2 * Z + 0.75], { cuts: 4 }); slab(g, [0, o.y + 0.17, 0.12], [W, 0.12, 2 * Z + 0.95], { cuts: 3 });
      times(7, (k) => slab(g, [(k / 7 - 0.43) * W, o.y - 0.26, Z + 0.16], [0.26, 0.3, 0.34], { bevel: 0.06 }));
      if (rail) { const z = Z + 0.3, n = 10; times(n, (k) => baluster(g, ((k + 0.5) / n - 0.5) * (W - 0.2), o.y + 0.22, z, 0.62, 6)); slab(g, [0, o.y + 0.92, z], [W, 0.16, 0.32], { cuts: 3 }); }
    }
  });
  if (cornice) mould(g, [0, top, 0], [W - 0.001, 2 * Z], [[0, 0.16], [0.001, 0.12]].map(([e, k]) => [e, k])), slab(g, [0, top + 0.34, 0], [W, 0.18, 2 * Z + 0.36], { cuts: 3 });
  if (crest) times(15, (i) => { const x = ((i + 0.5) / 15 - 0.5) * W, y = hi(x); if (gap(y - 0.2) > abs(x)) return; const r = 0.14; g.at({ p: [x + g.R(-0.1, 0.1), y + g.R(-0.05, 0.16), g.R(-0.2, 0.2)], r: [g.R(-r, r), g.R(-0.5, 0.5), g.R(-r, r)] }, () => slab(g, [0, 0, 0], [g.R(0.4, 0.75), g.R(0.3, 0.46), g.R(0.7, 1.15)], { bevel: 0.07, c: g.R(0.8, 1) })); });
}
const steps = (P) => (x) => { let i = 1; while (i < P.length - 1 && P[i][0] < x) i++; const [a, b] = [P[i - 1], P[i]]; return mix(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0] || 1))); };
const LOW = { y: 0, half: 2.15, spring: 4.4 }, UP = { y: 7.5, half: 1.6, spring: 10 };
function walls(make) {
  const o = { reach: 0.9, deep: 0.5, rays: 16, origin: 'base' }, glow = (g) => { grime(g, ([x, y], n) => max(n[1] < -0.5 ? 0.4 : 0, y < 1 ? 0.2 : 0, 0.18 * clamp((y - 10) / 4))); };
  const wax = (g, s, seed, more) => { const L = new Lump(seed); spill(L, g, [s * 1.35, 8.52, 0.93], 1.9, { n: 5, drop: 2.0, deep: 0.36, fat: 1.7 }); more?.(L); L.cast(g, { cell: 0.05, tris: 1500, T: 1.4, look: ivory }); };
  make('halls', 'hallBay', (g) => { storeys(g, { L: [LOW, UP], top: 12.7 }); glow(g); }, o);
  make('halls', 'hallBay', (g) => wax(g, -1, 501), { part: 'wax', deep: 0, origin: 'base' });
  // two that have come down: one to its gallery, one half way up the arch of it
  make('halls', 'hallRuin', (g) => { storeys(g, { L: [LOW, UP], crest: steps([[-3, 12.9], [-2.4, 12.6], [-2.3, 11.7], [-1.9, 11.5], [-1.7, 10.6], [-1.55, 9.2], [1.6, 9.2], [1.7, 10.1], [2.2, 10.0], [2.3, 9.3], [3, 9.1]]) }); glow(g); }, o);
  make('halls', 'hallRuin', (g) => wax(g, 1, 502), { part: 'wax', deep: 0, origin: 'base' });
  make('halls', 'hallLow', (g) => { storeys(g, { L: [LOW], crest: steps([[-3, 8.9], [-2.2, 8.6], [-2.1, 7.9], [-0.9, 7.6], [-0.8, 7.3], [1.3, 7.3], [1.4, 7.9], [2.3, 8.1], [2.4, 7.6], [3, 7.7]]) }); glow(g); }, o);
  // a closed bay with a saint in it
  make('halls', 'hallChapel', (g) => {
    storeys(g, { L: [LOW, UP], top: 12.7 }); plate(g, [[-2.3, 0], [2.3, 0], [2.3, 7], [-2.3, 7]], -0.6, -0.5, { tile: 'stone', T: 3, bevel: 0, c: 0.55 });
    stack(g, [0, 0.02], [2.6, 0.9], 0, 1.05, { h: 0.5, len: 0.8 }); slab(g, [0, 1.12, 0.05], [2.9, 0.18, 1.1]);
    const L = new Lump(511); saint(L, false); g.at({ p: [0, 1.2, -0.05], s: 0.98 }, () => L.cast(g, { cell: 0.055, tris: 2600, tile: 'dressed', T: 3.4, look: () => [1, 1, 1] })); glow(g);
    warm(g, (x, y, z) => clamp(1 - hypot(x, y - 1.6) / 3.1) * (z < 0.8 ? 0.8 : 0.3));
  }, o);
  make('halls', 'hallChapel', (g) => wax(g, 1, 503, (L) => { spill(L, g, [-0.95, 1.2, 0.36], 0.8, { n: 4, drop: 0.7, deep: 0.4 }); spill(L, g, [0.95, 1.2, 0.36], 0.8, { n: 4, drop: 0.8, deep: 0.4 }); }), { part: 'wax', deep: 0, origin: 'base' });
  // what stands between two bays, and the rib that sprang from it
  make('halls', 'hallPier', (g) => {
    stack(g, [0, 0], [1.24, 1.5], 0.5, 12.9, { h: 0.62, len: 0.9 }); mould(g, [0, 0, 0], [1.24, 1.5], [[0.34, 0.22], [0.22, 0.14], [0.12, 0.16]]);
    both((f) => { shaft(g, [0, 0.5, f * 0.86], 0.27, 10.4); both((s) => shaft(g, [s * 0.44, 0.5, f * 0.8], 0.15, 6.7, { n: 8 })); slab(g, [0, 11.05, f * 0.8], [1.2, 0.3, 1]); });
    mould(g, [0, 7.35, 0], [1.24, 1.5], [[0.06, 0.12], [0.14, 0.14], [0.05, 0.1]]); mould(g, [0, 12.8, 0], [1.24, 1.5], [[0.06, 0.12], [0.16, 0.16], [0.05, 0.2]]); glow(g);
  }, o);
  // the same where the wall beside it is down
  make('halls', 'hallStub', (g) => {
    stack(g, [0, 0], [1.24, 1.5], 0.5, 9.1, { h: 0.62, len: 0.9, wild: 0.05 }); mould(g, [0, 0, 0], [1.24, 1.5], [[0.34, 0.22], [0.22, 0.14], [0.12, 0.16]]); mould(g, [0, 7.35, 0], [1.24, 1.5], [[0.06, 0.12], [0.14, 0.14], [0.05, 0.1]]);
    both((f) => { shaft(g, [0, 0.5, f * 0.86], 0.27, f > 0 ? 8.1 : 6.9); both((s) => shaft(g, [s * 0.44, 0.5, f * 0.8], 0.15, 6.7, { n: 8 })); });
    for (const [x, y, z, w, h, d] of [[-0.24, 9.4, 0.2, 0.7, 0.62, 0.9], [0.32, 9.3, -0.3, 0.56, 0.44, 0.7], [-0.2, 9.95, 0.3, 0.52, 0.5, 0.6], [0.1, 9.3, 0.5, 0.8, 0.36, 0.5]]) g.at({ p: [x, y, z], r: [g.R(-0.1, 0.1), g.R(-0.4, 0.4), g.R(-0.12, 0.12)] }, () => slab(g, [0, 0, 0], [w, h, d], { bevel: 0.07, c: 0.95 }));
  }, o);
  make('halls', 'hallRib', (g) => {
    // from the head of a pier up and in over the floor, until it breaks off
    g.at({ r: [0, -PI / 2, 0] }, () => {
      const A = (t) => { const a = mix(PI, PI * 0.63, t), R = 13; return [13.3 + cos(a) * R, 11.0 + sin(a) * R * 0.82, cos(a), sin(a)]; };
      voussoirs(g, A, 9, 0.62, -0.3, 0.3, { ...D, bevel: 0.05, T: 2.4, wild: 0.03 }); for (const z of [-0.36, 0.36]) sweep(g, times(12, (i) => { const [x, y, u, v] = A(i / 12.5); return [x + u * 0.12, y + v * 0.12, z]; }), SQUARE(0.2, 0.2), { ...D, up: [0, 0, 1], T: 2 });
      // a little of the web is still on it
      both((s) => plate(g, times(9, (i) => { const [x, y, u, v] = A(i / 13); return [x + u * 0.6, y + v * 0.6]; }).concat([...times(7, (i) => { const [x, y, u, v] = A((6 - i) / 13); return [x + u * (1.5 - 0.1 * (i % 3)), y + v * (1.3 + 0.13 * (i % 2))]; })]), s * 0.24 - 0.14, s * 0.24 + 0.14, { ...D, T: 3, bevel: 0.05, c: 0.8 }));
    });
  }, { ...o, ground: false });
  // the drop outside every floor: a cornice, a band of bronze and courses going down into the cloud
  make('halls', 'hallEdge', (g) => {
    bond(g, { y0: -7.6, y1: -0.62, h: 0.66, len: 1.0, wild: 0.035, spans: () => [[-1, 1]], at: (x, y) => [[x, y, -0.2], [0, 0, 1]] }); plate(g, [[-1, -7.6], [1, -7.6], [1, -0.4], [-1, -0.4]], -0.5, -0.26, { ...D, bevel: 0, c: 0.45, noBack: true });
    slab(g, [0, -0.52, -0.2], [2, 0.18, 0.5]); g.box([0, -0.36, -0.2], [2, 0.16, 0.66], { ...BZ, faces: { '+z': 'frieze' }, bevel: 0.02 }); slab(g, [0, -0.15, -0.25], [2, 0.3, 1.0], { cuts: 2 });
    times(3, (i) => slab(g, [i * 0.66 - 0.66, -0.76, -0.02], [0.24, 0.32, 0.4], { bevel: 0.06 }));
    grime(g, ([, y]) => 0.72 * clamp((-1.4 - y) / 5.6) + (y < -0.6 && y > -1.2 ? 0.25 : 0));
  }, { ...o, ground: false });
}

/* ---------- what goes round a floor ---------- */
function fences(make) {
  const o = { reach: 0.4, deep: 0.45, rays: 16, origin: 'base' };
  const rail = (g) => { slab(g, [0, 0.12, 0], [2, 0.24, 0.5], { cuts: 2 }); times(5, (i) => baluster(g, i * 0.4 - 0.8, 0.24, 0, 0.62, 8, 1.1)); slab(g, [0, 0.95, 0], [2, 0.2, 0.44], { cuts: 2 }); };
  make('halls', 'hallRail', rail, o);
  make('halls', 'hallRailWax', (g) => {
    rail(g); const L = new Lump(521); spill(L, g, [-0.1, 1.05, 0.02], 1.5, { n: 4, drop: 1.25, tall: 0.46, deep: 0.42, over: 0.24 }); times(5, (i) => tongue(L, [i * 0.3 - 0.7, 1.05, -0.2], L.R(0.2, 0.7), 0.06, { out: [0, -0.05], tip: 0.035 }));
    L.cast(g, { cell: 0.045, tris: 1000, T: 1.4, look: ivory }); times(3, (i) => candle(g, [i * 0.4 - 0.4, 0.24, -0.02], { r: 0.07, h: 0.22 + 0.1 * (i % 2), n: 7, runs: 1, lit: { size: 0.8 } }));
  }, o);
  const post = (g) => { slab(g, [0, 0.16, 0], [0.86, 0.32, 0.86]); slab(g, [0, 0.72, 0], [0.62, 0.84, 0.62]); for (const [x, z, r] of [[0, 1, 0], [0, -1, 0], [1, 0, 1], [-1, 0, 1]]) g.at({ p: [x * 0.3, 0.72, z * 0.3], r: [0, r ? PI / 2 : 0, 0] }, () => slab(g, [0, 0, 0], [0.36, 0.54, 0.09], { bevel: 0.03, c: 1.08 })); mould(g, [0, 1.12, 0], [0.62, 0.62], [[0.06, 0.08], [0.14, 0.12], [0.06, 0.08]]); };
  make('halls', 'hallPost', post, o);
  make('halls', 'hallPostWax', (g) => { post(g); const L = new Lump(523); L.slab([0, 1.41, 0], [0.62, 0.08, 0.62], 0.03, 0.08); times(12, (i) => { const a = (i / 12) * TAU, k = 0.37 / max(abs(sin(a)), abs(cos(a))); tongue(L, [sin(a) * min(k, 0.44), 1.4, cos(a) * min(k, 0.44)], L.R(0.25, 1.1), 0.065, { out: [sin(a) * 0.07, cos(a) * 0.07], tip: 0.035 }); }); L.cast(g, { cell: 0.045, tris: 1300, T: 1.4, look: ivory }); for (const [x, z, h] of [[-0.14, 0.08, 0.72], [0.14, -0.06, 0.5], [0.05, 0.2, 0.3], [-0.12, -0.18, 0.4]]) candle(g, [x, 1.42, z], { r: 0.06 + 0.05 * h, h, n: 8, runs: 2, lit: lite }); }, o);
  // eight treads going up towards -z between two low walls
  make('halls', 'hallSteps', (g) => {
    const N = 8, H = 0.2, T = 0.4, w = 3; times(N, (i) => g.box([0, H * (i + 0.5), -T * (i + 0.5) - 0.02], [2 * w, H, T + 0.1], { ...D, cuts: 4 + (i % 2), bevel: 0.03, T: 2.4, skip: '-y-z', c: g.R(0.88, 1) }));
    both((s) => { stack(g, [s * (w + 0.3), -N * T * 0.5], [0.6, N * T], 0, 0.35, { h: 0.35 }); g.at({ r: [0, s * -PI / 2, 0], p: [s * (w + 0.3), 0, 0] }, () => plate(g, s > 0 ? [[0, 0.3], [-N * T, 0.3], [-N * T, N * H + 0.35], [0, 0.42]].map(([x, y]) => [-x * -1, y]) : [[0, 0.3], [N * T, 0.3], [N * T, N * H + 0.35], [0, 0.42]], -0.26, 0.26, { ...D, T: 3 }));
      times(7, (i) => { const t = (i + 0.5) / 7; baluster(g, s * (w + 0.3), 0.36 + t * N * H, -t * N * T, 0.62, 7); }); sweep(g, [[s * (w + 0.3), 1.08, 0.1], [s * (w + 0.3), 1.08 + N * H, -N * T]], SQUARE(0.4, 0.2), { ...D, up: [0, 1, 0], T: 2.4 }); });
  }, o);
  // a round of four steps to stand something on
  make('halls', 'hallDais', (g) => { times(4, (i) => { const r = 4.6 - i * 0.46, y = i * 0.2; g.course(i === 3 ? 0.02 : r - 0.7, r, y, y + 0.2, i === 3 ? 12 : 22 - i * 2, { segs: 2, off: i * 0.13, tile: 'dressed', odd: 'dressed', T: 2.4 }); }); grime(g, ([x, , z], n) => (n[1] > 0.8 ? 0.12 : 0.2)); }, o);
}

/* ---------- the bronze screen ---------- */
const bz = { ...BZ, c: 0.62 };
const bar = (g, P, r, n = 5, o = {}) => g.tube(P, r, { n, ...bz, ...o });
const arch2 = (g, x, y0, spring, half, r, z = 0) => { const A = pointed(half, spring, 0.6, x); bar(g, [[x - half, y0, z], ...times(9, (i) => [...A(i / 8).slice(0, 2), z]), [x + half, y0, z]], r); };
const foil = (g, x, y, R, n, r, z = 0, a0 = 0) => { bar(g, times(21, (i) => { const a = (i / 20) * TAU; return [x + cos(a) * R, y + sin(a) * R, z]; }), r); times(n, (k) => { const a = a0 + (k / n) * TAU; bar(g, times(9, (i) => { const b = a - 1.9 + (i / 8) * 3.8; return [x + cos(a) * R * 0.52 + cos(b) * R * 0.4, y + sin(a) * R * 0.52 + sin(b) * R * 0.4, z]; }), r * 0.7, 4); }); };
const spike = (g, x, y, z, h, r) => g.at({ p: [x, y, z] }, () => { g.lathe([[r, 0], [r, h * 0.3], [r * 1.5, h * 0.33], [r * 1.5, h * 0.38], [r * 0.9, h * 0.42], [r * 0.2, h * 0.86], [r * 0.7, h * 0.9], [0, h]], { n: 4, turn: PI / 4, ...bz }); });
function screens(make) {
  const o = { reach: 0.3, deep: 0.35, rays: 14, origin: 'base' };
  make('halls', 'hallScreen', (g) => {
    slab(g, [0, 0.45, 0], [4, 0.9, 0.8], { cuts: 3 }); slab(g, [0, 0.96, 0], [4, 0.14, 1], { cuts: 2 });
    both((s) => { g.box([s * 1.9, 4.1, 0], [0.22, 6.2, 0.3], { ...bz, bevel: 0.04 }); spike(g, s * 1.9, 7.2, 0, 1.6, 0.13); arch2(g, s * 0.93, 1, 4.1, 0.82, 0.06); both((q) => arch2(g, s * 0.93 + q * 0.41, 1, 3.5, 0.37, 0.036)); foil(g, s * 0.93, 4.62, 0.36, 4, 0.038, 0, PI / 4); times(3, (i) => bar(g, [[s * 0.93 + (i - 1) * 0.41, 1, 0], [s * 0.93 + (i - 1) * 0.41, i === 1 ? 4.0 : 3.5, 0]], 0.03, 4)); });
    foil(g, 0, 5.95, 0.62, 6, 0.045); both((s) => foil(g, s * 1.27, 6.1, 0.42, 3, 0.036, 0, PI / 2)); for (const y of [2.5, 5.2, 6.75]) g.box([0, y, 0], [3.8, y > 5 ? 0.14 : 0.08, 0.2], { ...bz, bevel: 0.02 });
    times(9, (i) => { const x = (i - 4) * 0.42; bar(g, curve([[x - 0.2, 6.8, 0], [x - 0.12, 7.04, 0], [x, 7.12, 0], [x + 0.12, 7.04, 0], [x + 0.2, 6.8, 0]], 2), 0.03, 4); spike(g, x, 7.1, 0, 0.5, 0.045); });
  }, o);
  make('halls', 'hallGate', (g) => {
    both((s) => { stack(g, [s * 3.1, 0], [1.0, 1.2], 0, 1.4, { h: 0.7 }); mould(g, [s * 3.1, 1.4, 0], [1, 1.2], [[0.1, 0.14], [0.02, 0.1]]); g.box([s * 3.1, 5.2, 0], [0.56, 7.2, 0.62], { ...bz, bevel: 0.08 }); times(3, (i) => g.box([s * 3.1, 3 + i * 2.6, 0], [0.7, 0.2, 0.76], { ...bz, bevel: 0.04 })); spike(g, s * 3.1, 8.8, 0, 3.6, 0.3); both((q) => spike(g, s * 3.1 + q * 0.32, 8.4, 0.3, 1.5, 0.09)); });
    const A = pointed(2.7, 6.2, 0.55); for (const [k, r] of [[0, 0.1], [0.22, 0.07]]) bar(g, [[-2.7 - k, 0.3, 0], ...times(15, (i) => { const [x, y, u, v] = A(i / 14); return [x + u * k, y + v * k, 0]; }), [2.7 + k, 0.3, 0]], r, 6);
    foil(g, 0, 7.6, 1.15, 6, 0.075); foil(g, 0, 7.6, 0.4, 6, 0.04); both((s) => { foil(g, s * 1.62, 6.55, 0.52, 4, 0.05, 0, PI / 4); arch2(g, s * 1.34, 0.2, 4.6, 1.26, 0.075); both((q) => { arch2(g, s * 1.34 + q * 0.62, 0.2, 4.0, 0.57, 0.05); foil(g, s * 1.34 + q * 0.62, 4.0, 0.3, 4, 0.03, 0, PI / 4); }); foil(g, s * 1.34, 5.15, 0.44, 4, 0.045, 0, PI / 4); });
    // two leaves of lattice, shut
    times(17, (i) => { const x = (i - 8) * 0.31; bar(g, [[x, 0.2, 0.03], [x, 3.6, 0.03]], 0.025, 4); }); times(9, (i) => bar(g, [[-2.6, 0.4 + i * 0.4, 0.03], [2.6, 0.4 + i * 0.4, 0.03]], 0.022, 4)); g.box([0, 2.2, 0.06], [0.16, 4.2, 0.16], { ...bz, bevel: 0.03 }); for (const y of [0.25, 3.7]) g.box([0, y, 0.03], [5.3, 0.2, 0.16], { ...bz, bevel: 0.03 });
    // the gable
    const top = 12.6; both((s) => { sweep(g, [[s * 3.1, 8.5, 0], [0, top, 0]], SQUARE(0.3, 0.42), { ...bz, up: [0, 0, 1] }); times(7, (i) => { const t = (i + 0.6) / 7.4, x = s * 3.1 * (1 - t), y = mix(8.5, top, t); bar(g, curve([[x, y, 0], [x + s * 0.16, y + 0.24, 0], [x + s * 0.34, y + 0.26, 0], [x + s * 0.36, y + 0.1, 0]], 2), 0.045, 4, { cap: true }); }); foil(g, s * 1.95, 8.75, 0.42, 3, 0.04, 0, PI / 2); }); foil(g, 0, 10.4, 0.72, 3, 0.055, 0, PI / 2); spike(g, 0, top - 0.1, 0, 1.9, 0.16); g.box([0, top + 1.15, 0], [0.62, 0.13, 0.13], { ...bz, bevel: 0.03 });
  }, o);
}
export const HALLS_A = [walls, fences, screens];
