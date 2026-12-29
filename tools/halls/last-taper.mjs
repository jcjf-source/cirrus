// The Last Taper (stages/03): what is left of a round choir under a ribbed vault, open to the sky on one side, and the bronze lotus with the one
// great candle that still burns. Sizes are measured from the painting, in metres.
import { PI, TAU, abs, add, cos, cross, curve, dot, hypot, max, min, mix, sin, spiral, sub, unit } from '../propkit.mjs';
import { Lump, SQUARE, both, candle, chain, clamp, plate, pointed, rivet, round, skin, socket, sweep, times, voussoirs } from '../propkit2.mjs';
import { bond, grime, ivory, mould, saint, slab, stack, warm } from '../props_lamps9.mjs';
import { BZ, D, IR } from '../props_halls1.mjs';

const { sqrt, atan2 } = Math;
const o = { reach: 1.1, deep: 0.42, rays: 10, origin: 'base' }, up = { ...o, ground: false }, seat = { part: 'wax', deep: 0, origin: 'base' };
const iron = { ...IR, c: 0.42 }, bz = { ...BZ, c: [1.0, 0.86, 0.6], T: 6 };
const rod = (g, P, r, n = 5, m = iron) => g.tube(P, r, { n, ...m });

/* ---------- the painting ---------- */
const EYE = [-0.05, 7.2, 31.8], px = (u, d) => [EYE[0] + ((u - 1288) * d) / 1210, EYE[2] - d], row = (v, d) => EYE[1] - ((v - 596) * d) / 1210, F = (u, v, y = 0) => px(u, (1210 * (EYE[1] - y)) / (v - 596));
// an upright plane from a to b: a pixel on it is [metres along it, height]
const wallOf = (a, b) => { const L = hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; return { L, d, yaw: atan2(-d[1], d[0]), at: (u, v) => { const k = (u - 1288) / 1210, s = (EYE[0] + k * (EYE[2] - a[1]) - a[0]) / (d[0] + k * d[1]); return [s, row(v, EYE[2] - a[1] - d[1] * s)]; } }; };
// puts work on that plane: x along it, z out of it to the right-hand side of the way from a to b, seen from above
const on = (g, a, b, work) => { const w = wallOf(a, b); g.at({ p: [a[0], 0, a[1]], r: [0, w.yaw, 0] }, () => work(w)); };

/* ---------- pieces ---------- */
const leaves = (g, r, a, H, m0 = 8) => { for (const [m, h0, h1, off] of [[m0, 0, 0.56, 0], [m0, 0.08, 0.92, 0.5]]) times(m, (i) => g.at({ r: [0, ((i + off) / m) * TAU, 0] }, () => { const w = (r * 3.7) / m0, k = g.R(0.95, 1.08); skin(g, 7, 5, (p, q) => { const v = p / 6, u = q / 2 - 1, W = w * (0.8 + 0.35 * sin(PI * v)) * (v > 0.7 ? 1 - 1.9 * (v - 0.7) : 1) * (p % 2 ? 1.1 : 0.9), R = r * (1.1 + 0.16 * v + 0.62 * max(0, v - 0.4) ** 1.2 * 2 - 0.16 * u * u + (abs(u) < 0.1 ? 0.07 : 0)); return [u * W, a + H * (h0 + (h1 - h0) * min(v * 1.12, 1) - 0.16 * max(0, v - 0.84) * 6 * (h1 - h0)), R]; }, { ...D, T: 3, c: (p, q) => k * (q === 2 ? 1.12 : q % 2 ? 0.82 : 1) * (0.72 + 0.42 * (p / 6)), out: () => [0, 0.25, 1] }); })); };
const volutes = (g, r, y) => times(4, (i) => g.at({ r: [0, PI / 4 + (i / 4) * TAU, 0], p: [0, y, 0] }, () => g.at({ p: [0, 0, r * 1.72], r: [0, PI / 2, 0] }, () => rod(g, spiral([r * 0.62, -r * 0.55], 2.0, r * 2.9, -1.35, 0, 11), (t) => r * mix(0.24, 0.15, t), 5, { ...D, T: 3, c: 1.15 }))));
// a round shaft in drums under a head of leaves. y0: where the shaft begins, y1: where its head does
const column = (g, [x, z], r, y0, y1, head, { n = 14, drum = 1.7, lean = 0, plain = false } = {}) => {
  const k = max(1, Math.round((y1 - y0) / drum)), h = (y1 - y0) / k, X = (y) => x + lean * (y - y0);
  times(k, (i) => { const y = y0 + i * h, t = g.R(0.86, 1.02); g.at({ p: [X(y + h / 2), 0, z], r: [0, g.R(TAU), 0] }, () => { g.lathe([[r * 0.965, y + 0.01], [r, y + 0.05], [r, y + 0.05], [r, y + h - 0.05], [r, y + h - 0.05], [r * 0.965, y + h - 0.01]], { n, ...D, T: 3.4, c: [t, t * 0.96, t * 0.9] }); }); });
  g.at({ p: [x, 0, z] }, () => g.lathe([[r * 0.955, y0], [r * 0.955, y0 + 0.03]], { n, ...D, c: 0.5 }));
  g.at({ p: [X(y1), 0, z] }, () => { g.lathe([[r, y1 - 0.02], [r * 1.16, y1 + 0.05 * r], [r * 1.2, y1 + 0.18 * r], [r * 1.12, y1 + 0.3 * r], [r, y1 + 0.34 * r]], { n, ...D }); const a = y1 + 0.32 * r, H = head - 0.32 * r; g.lathe([[r, a], [r * 1.06, a + H * 0.35], [r * 1.25, a + H * 0.7], [r * 1.5, a + H]], { n, ...D, c: 0.8 }); leaves(g, r, a, H, plain ? 5 : 8); if (!plain) volutes(g, r, a + H * 0.78); });
};
const foot = (g, [x, z], r, y0, k = 1) => g.at({ p: [x, y0, z] }, () => g.lathe([[r * 1.5, 0], [r * 1.52, 0.14 * k], [r * 1.36, 0.26 * k], [r * 1.18, 0.32 * k], [r * 1.26, 0.44 * k], [r * 1.18, 0.56 * k], [r, 0.62 * k]], { n: 16, ...D, T: 2 }));
// a square stand under a column: a step, a block and a moulding
const stand = (g, [x, z], w, y0, h, d = w) => { slab(g, [x, y0 + 0.16, z], [w + 0.44, 0.32, d + 0.44], { bevel: 0.05 }); slab(g, [x, y0 + 0.4, z], [w + 0.2, 0.18, d + 0.2], { bevel: 0.05 }); slab(g, [x, y0 + h / 2 + 0.1, z], [w, h - 0.5, d], { bevel: 0.03, c: 0.94 }); slab(g, [x, y0 + h - 0.24, z], [w + 0.14, 0.14, d + 0.14], { bevel: 0.03 }); slab(g, [x, y0 + h - 0.09, z], [w + 0.34, 0.18, d + 0.34], { bevel: 0.05, c: 1.04 }); };
const abacus = (g, [x, z], w, y, d = w, h = 0.6) => { slab(g, [x, y + h * 0.18, z], [w, h * 0.36, d], { bevel: 0.05 }); slab(g, [x, y + h * 0.5, z], [w + 0.2, h * 0.3, d + 0.2], { bevel: 0.05 }); slab(g, [x, y + h * 0.83, z], [w + 0.42, h * 0.34, d + 0.42], { bevel: 0.05, c: 1.05 }); };
// a string of mouldings along x, from y down
const cornice = (g, x0, x1, y, z, k = 1) => { const W = x1 - x0, X = (x0 + x1) / 2, n = max(1, Math.round(W / 3.1)); for (const [e, h, f] of [[0.62, 0.2, 0], [0.44, 0.16, 0.2], [0.3, 0.12, 0.36], [0.14, 0.2, 0.48], [0.26, 0.1, 0.68]]) slab(g, [X, y - (f + h / 2) * k, z + (e * k) / 2 - 0.2], [W, h * k, e * k + 0.4], { cuts: n, bevel: 0.03, skip: '-z', c: g.R(0.94, 1.04) }); };
// the profile of a rib: a roll between two fillets. y: away from the room
const ROLL = (k) => [[-0.5, 0.42], [0.5, 0.42], [0.5, 0.08], [0.36, 0], [0.36, -0.14], [0.2, -0.24], [0.17, -0.44], [0, -0.52], [-0.17, -0.44], [-0.2, -0.24], [-0.36, -0.14], [-0.36, 0], [-0.5, 0.08]].map(([a, b]) => [a * k, b * k]);
// a rib along a curve, stone by stone. out(i): away from the room there
const rib = (g, P, k, out, { per = 3, c = 1 } = {}) => { for (let i = 0; i < P.length - 1; i += per) { const Q = P.slice(i, i + per + 1); if (Q.length < 2) break; const e = 0.02 / hypot(...sub(Q.at(-1), Q[0])); Q[0] = Q[0].map((v, j) => mix(v, Q[1][j], e * per)); sweep(g, Q, ROLL(k), { ...D, T: 2.6, up: (j) => out(i + j), cap: true, c: c * g.R(0.88, 1.04) }); } };
// Courses of stone on the skin between two curves, seen from `eye`; a dark skin behind them and a roof on that
const web = (g, A, B, eye, { h = 0.66, len = 1.15, roof = 0.5, lo = 0.72, hi = 0.96, n = 16 } = {}) => {
  const at3 = (t, k) => { const a = A(t), b = B(t); return a.map((v, i) => mix(v, b[i], k)); }, S = [0]; for (let i = 1; i <= 40; i++) S.push(S[i - 1] + hypot(...sub(at3(i / 40, 0.5), at3((i - 1) / 40, 0.5))));
  const T = (y) => { let i = 1; while (i < 40 && S[i] < y) i++; return (i - 1 + clamp((y - S[i - 1]) / (S[i] - S[i - 1] || 1))) / 40; }, wide = (t) => hypot(...sub(B(t), A(t)));
  const N = (t, k) => { const e = 0.01, u = sub(at3(min(1, t + e), k), at3(max(0, t - e), k)), v = sub(at3(t, min(1, k + 0.05)), at3(t, max(0, k - 0.05))), m = unit(cross(u, v)), p = at3(t, k); return dot(m, sub(eye, p)) < 0 ? m.map((q) => -q) : m; };
  bond(g, { y0: 0, y1: S[40], h, len, wild: 0.025, lo, hi, spans: (y) => { const w = wide(T(y)); return w > 0.3 ? [[0, w]] : []; }, at: (x, y) => { const t = T(y), w = wide(t) || 1, k = clamp(x / w); return [at3(t, k), N(t, k)]; } });
  for (const [d, s, c] of [[0.06, 1, 0.42], ...(roof ? [[roof, -1, 0.5]] : [])]) skin(g, n + 1, 5, (i, j) => { const t = i / n, k = j / 4; return add(at3(t, k), N(t, k), -d); }, { tile: 'dressed', T: 5, c, out: (p, i, j) => N(i / n, j / 4).map((v) => v * s) });
};
// The face of a wall with round-headed openings in it. L: [{ x, half, y, spring }], hi(x): how high it goes
const pierced = (g, { x0, x1, y0, y1, L = [], z = 0, face = 1, hi = () => y1, ring = 0.5, h = 0.72, len = 1.2, lo, tone }) => {
  const shut = (q, y) => { if (y < q.y || y > q.spring + q.half + ring) return 0; if (y < q.spring) return q.half; const R = q.half + ring - 0.06, v = y - q.spring; return v < R ? sqrt(R * R - v * v) : 0; };
  const spans = (y) => { const O = []; let from = null; for (let x = x0; x <= x1 + 0.001; x += 0.05) { const free = hi(x) >= y && !L.some((q) => abs(x - q.x) < shut(q, y)); if (free && from === null) from = x; if (!free && from !== null) { O.push([from, x - 0.05]); from = null; } } if (from !== null) O.push([from, x1]); return O.filter(([a, b]) => b - a > 0.15); };
  bond(g, { y0, y1, h, len, wild: 0.03, spans, lo, hi: tone, at: (x, y) => [[x, y, z], [0, 0, face]] });
  // the dark middle of it
  const n = Math.round((x1 - x0) / 0.4); times(n, (i) => { const a = mix(x0, x1, i / n), b = mix(x0, x1, (i + 1) / n), m = (a + b) / 2, q = L.filter((e) => abs(m - e.x) < e.half + ring - 0.1), t = min(hi(a), hi(b), y1); let y = y0; for (const e of [...q].sort((p, r) => p.y - r.y)) { if (e.y > y + 0.05) g.box([m, (y + e.y) / 2, z - face * 0.3], [b - a, e.y - y, 0.5], { ...D, T: 6, bevel: 0, c: 0.5, skip: '+x-x' }); y = e.spring + sqrt(max(0, (e.half + ring - 0.1) ** 2 - (m - e.x) ** 2)); } if (t > y + 0.05) g.box([m, (y + t) / 2, z - face * 0.3], [b - a, t - y, 0.5], { ...D, T: 6, bevel: 0, c: 0.5, skip: '+x-x' }); });
};
// two rolls round an arch and the stones between them
const archivolt = (g, x, half, spring, ring, z0, z1, n, { face = 1, T = 2.6 } = {}) => { const A = round(half, spring, 0, PI, x); voussoirs(g, A, n, ring, z0, z1, { ...D, bevel: 0.045, gap: 0.012, wild: 0.012, T, segs: 1 }); for (const [k, w, d] of [[0.1, 0.16, 0.12], [ring * 0.55, 0.13, 0.08], [ring + 0.08, 0.26, 0.24]]) sweep(g, times(15, (i) => { const [a, b, u, v] = A(i / 14); return [a + u * k, b + v * k, face > 0 ? z1 + 0.02 : z0 - 0.02]; }), SQUARE(w, d), { ...D, up: [0, 0, 1], cap: false, T: 2.4 }); };
const soot = (g, y0, y1, k = 0.3) => grime(g, ([, y]) => (y < 0.8 ? 0.16 : k * clamp((y - y0) / (y1 - y0))));
const rubble = (g, P, r = 0.35) => { for (const [x, y, z, s] of P) g.at({ p: [x, y, z], r: [g.R(-r, r), g.R(-0.8, 0.8), g.R(-r, r)] }, () => slab(g, [0, 0, 0], [s * g.R(0.8, 1.2), s * g.R(0.45, 0.7), s * g.R(0.7, 1.1)], { bevel: s * 0.09, c: g.R(0.8, 1) })); };

// the steps of the middle: four rounds of worn stone
const dais = (g) => g.at({ p: [0, 0, 0] }, () => { [[6.6, 5.6, 34], [6.03, 5.0, 31], [5.45, 4.4, 28], [4.9, 3.7, 25]].forEach(([r1, r0, n], i) => { for (let j = 0; j < n; j++) { const a0 = ((j + 0.3 * (i % 2)) / n) * TAU, a1 = a0 + TAU / n, q = 0.012 / r1, d = g.R(-0.035, 0.02), R1 = r1 + d, y = 0.215 * (i + 1) + g.R(-0.012, 0.008), arc = (r, m = 3) => times(m + 1, (k) => { const a = mix(a0 + q, a1 - q, k / m); return [sin(a) * r, cos(a) * r]; }); g.at({ r: [-PI / 2, 0, 0] }, () => plate(g, [...arc(R1).map(([x, z]) => [x, -z]), ...arc(r0).reverse().map(([x, z]) => [x, -z])], 0.215 * i - 0.05, y, { ...D, T: 2.6, bevel: 0.045, c: g.R(0.78, 1), noBack: true })); } }); g.lathe([[6.5, 0.02], [6.5, 0.12]], { n: 40, ...D, c: 0.3 }); });

// a face larger than its piece of the sheet would show what lies next to it there
const fit = (g) => { const box = g.box; g.box = function (p, s, o = {}) { const m = max(...s) / (o.cuts > 1 ? o.cuts * 0.6 : 1); return box.call(this, p, s, m > (o.T ?? 1.6) * 0.95 ? { ...o, T: m * 1.06 } : o); }; return g; };

export const HALLS = [(forge) => { const make = (realm, name, work, more) => forge(realm, name, (g) => work(fit(g)), more);
  /* ---------- a pier: a great column before a square core, a smaller one on its right, a flat strip on its left. 15.6 m ---------- */
  make('halls', 'hallTaperPier', (g) => {
    const f = [0, 1.05], r1 = [1.5, 0.05], l1 = [-1.45, 0.1];
    stack(g, [0, -0.75], [3.4, 1.9], 0.3, 15.5, { h: 1.0, len: 1.6, wild: 0.02 }); slab(g, [0, 0.2, -0.4], [4.4, 0.4, 3.2], { cuts: 3, bevel: 0.06 });
    stand(g, f, 1.75, 0, 1.45); stand(g, r1, 1.2, 0, 1.45); stand(g, l1, 1.2, 0, 1.45);
    foot(g, f, 0.72, 1.45); column(g, f, 0.72, 2.07, 12.95, 2.1, { n: 18 }); foot(g, r1, 0.47, 1.45, 0.85); column(g, r1, 0.47, 1.98, 13.15, 1.9, { n: 12 });
    stack(g, l1, [0.96, 0.96], 1.75, 13.1, { h: 1.35, len: 2, wild: 0.012, jog: 0.06 }); mould(g, [l1[0], 1.45, l1[1]], [0.96, 0.96], [[0.18, 0.14], [0.08, 0.14]]); mould(g, [l1[0], 13.05, l1[1]], [0.96, 0.96], [[0.1, 0.14]]);
    slab(g, [l1[0], 13.75, l1[1]], [0.92, 1.3, 0.92], { c: 0.7 }); slab(g, [l1[0], 14.6, l1[1]], [1.2, 0.6, 1.2], { c: 0.75, bevel: 0.12 }); g.at({ p: [l1[0], 0, l1[1]] }, () => { leaves(g, 0.5, 13.15, 1.8, 8); volutes(g, 0.52, 14.6); });
    abacus(g, f, 1.9, 15.0); abacus(g, r1, 1.35, 15.0); abacus(g, l1, 1.35, 15.0); slab(g, [0, 15.3, -0.7], [3.7, 0.6, 2.3], { cuts: 2 });
    soot(g, 11, 16, 0.12);
  }, o);

  /* ---------- a wall between two piers, 14 m: two niches for the saints under a string, and three lights over it. Its face is at z = 0 ---------- */
  make('halls', 'hallTaperBay', (g) => {
    const N = 3.2, half = 1.75, spring = 8.95, sill = 2.45, B = [{ x: -N, half, y: sill, spring }, { x: N, half, y: sill, spring }];
    pierced(g, { x0: -7, x1: 7, y0: 0, y1: 14.8, L: B, ring: 0.85, h: 0.9, len: 1.55 });
    both((s) => {
      const x = s * N; archivolt(g, x, half, spring, 0.8, -0.5, 0.16, 11);
      // the hollow the saint stands in
      const R = half; bond(g, { y0: sill, y1: spring, h: 1.05, len: 1.4, lo: 0.62, hi: 0.8, spans: () => [[0, PI * R]], at: (q, y) => { const a = q / R; return [[x - cos(a) * R, y, -sin(a) * R * 0.95], [cos(a), 0, sin(a)]]; } });
      skin(g, 7, 13, (i, j) => { const b = (i / 6) * PI / 2, a = (j / 12) * PI; return [x - cos(a) * R * cos(b), spring + sin(b) * R, -sin(a) * R * 0.95 * cos(b)]; }, { tile: 'dressed', T: 2.4, c: 0.62, out: (p) => [x - p[0], spring - p[1], -p[2] + 0.4] }); g.box([x, sill - 0.05, -0.8], [2 * R, 0.1, 1.9], { ...D, T: 3 });
      both((q) => { const X = x + q * (half + 0.42); foot(g, [X, 0.22], 0.25, sill, 0.6); g.at({ p: [X, 0, 0.22] }, () => times(3, (i) => { const h = (7.95 - sill - 0.37) / 3, y = sill + 0.37 + i * h; g.lathe([[0.24, y], [0.25, y + 0.03], [0.25, y + h - 0.03], [0.24, y + h]], { n: 9, ...D, T: 3, c: g.R(0.9, 1.02) }); })); g.at({ p: [X, 0, 0.22] }, () => { g.lathe([[0.25, 7.92], [0.31, 7.98], [0.26, 8.05], [0.28, 8.3], [0.42, 8.66]], { n: 10, ...D, ripple: 0.1 }); leaves(g, 0.25, 8.0, 0.66, 5); }); slab(g, [X, 8.72, 0.16], [0.86, 0.14, 0.9]); slab(g, [X, 8.86, 0.16], [1.02, 0.16, 1.05]); });
      stand(g, [x, 0.95], 2.7, 0, sill, 1.7); slab(g, [x, 0.95, 1.83], [1.7, 0.75, 0.08], { c: 0.82 }); slab(g, [x, sill + 0.11, 0.55], [1.7, 0.24, 1.5], { bevel: 0.04 });
    });
    both((s) => { const L = new Lump(s > 0 ? 911 : 1501); saint(L, false); g.at({ p: [s * N, 2.62, 0.35], s: 2.14, r: [0, -0.32, 0] }, () => L.cast(g, { cell: 0.045, tris: 3600, tile: 'dressed', T: 1.7, look: (p, n) => { const k = 0.72 + 0.5 * max(0, n[1]) + 0.16 * n[2]; return [1.5 * k, 1.42 * k, 1.3 * k]; } })); });
    // the wall stands on a bench of stone
    bond(g, { y0: 0, y1: 1.9, h: 0.64, len: 1.3, spans: () => [[-7, 7]], at: (x, y) => [[x, y, 0.7], [0, 0, 1]] }); slab(g, [0, 2.02, 0.35], [14, 0.24, 1.0], { cuts: 9 }); slab(g, [0, 0.16, 0.45], [14, 0.32, 0.9], { cuts: 9 });
    cornice(g, -7, 7, 15.6, 0.0, 1);
    // three lights, the middle one higher, before a passage that is open to the night
    const W = pointed(6.4, 15.6, 0.36), top = (x) => { for (let i = 0; i <= 40; i++) { const [a, b] = W(i / 40 / 2); if (a >= -abs(x)) return b; } return 24; }, L = [[-3.4, 1.3, 20.2], [0, 1.3, 21.0], [3.4, 1.3, 20.2]].map(([x, h, spring]) => ({ x, half: h, y: 15.7, spring }));
    pierced(g, { x0: -6.4, x1: 6.4, y0: 15.6, y1: 24, L, z: -0.9, hi: top, ring: 0.5, h: 0.78, len: 1.3, lo: 0.7, tone: 0.92 }); for (const { x, half: h, spring } of L) archivolt(g, x, h, spring, 0.42, -1.75, -0.86, 9);
    for (const x of [-5.1, -1.7, 1.7, 5.1]) { foot(g, [x, -1.15], 0.29, 15.6, 0.6); const h = 19.35; column(g, [x, -1.15], 0.28, 15.97, h, 0.72, { n: 9, drum: 1.8, plain: true }); slab(g, [x, 20.14, -1.25], [0.98, 0.16, 1.1]); if (abs(x) < 2) slab(g, [x, 20.6, -1.3], [0.7, 0.8, 0.8], { c: 0.85 }); }
    pierced(g, { x0: -6.4, x1: 6.4, y0: 15.6, y1: 23, L: [[-4.3, 1.1], [0.4, 1.1], [4.6, 1.1]].map(([x, h]) => ({ x, half: h, y: 16, spring: 19.4 })), z: -4.4, hi: top, ring: 0.3, h: 1.4, len: 2.4, lo: 0.5, tone: 0.66 }); g.box([0, 15.5, -2.8], [13.6, 0.3, 3.6], { ...D, T: 5, c: 0.6 }); g.box([0, 7.8, -2.3], [14, 15.4, 0.3], { ...D, T: 7, c: 0.42 });
    soot(g, 12, 15.4, 0.1); warm(g, (x, y, z) => 0.7 * clamp(1 - hypot(abs(x) - N, (y - 3.6) * 0.6, z * 0.4) / 3.4));
  }, o);

  /* ---------- a wall with one wide door, 9.4 m, both its faces alike ---------- */
  make('halls', 'hallTaperDoor', (g) => {
    const half = 2.75, spring = 7.85, Z = 0.8, L = [{ x: 0, half, y: 0, spring }]; for (const f of [1, -1]) { pierced(g, { x0: -4.7, x1: 4.7, y0: 0, y1: 13.3, L, z: f * Z, face: f, ring: 1.0, h: 1.02, len: 1.8 }); archivolt(g, 0, half, spring, 0.62, f > 0 ? 0 : -Z - 0.06, f > 0 ? Z + 0.06 : 0, 13, { face: f }); archivolt(g, 0, half + 0.62, spring, 0.42, f > 0 ? 0.4 : -Z - 0.24, f > 0 ? Z + 0.24 : -0.4, 15, { face: f }); g.at({ r: [0, f > 0 ? 0 : PI, 0] }, () => cornice(g, -4.7, 4.7, 14.05, Z)); }
    both((s) => { bond(g, { y0: 0, y1: spring, h: 0.86, len: 0.9, spans: () => [[-Z, Z]], at: (u, y) => [[s * half, y, u], [-s, 0, 0]] }); slab(g, [s * (half + 0.4), spring - 0.12, 0], [1.1, 0.24, 2 * Z + 0.2]);
      for (const f of [1, -1]) { const p = [s * (half + 0.42), f * (Z + 0.12)]; slab(g, [p[0], 0.2, p[1]], [1.5, 0.4, 1.5]); slab(g, [p[0], 0.52, p[1]], [1.25, 0.26, 1.25]); foot(g, p, 0.42, 0.65, 0.75); column(g, p, 0.42, 1.12, 6.45, 0.95, { n: 13 }); abacus(g, p, 1.12, 7.38, 1.12, 0.46); } });
    g.box([0, 13.65, 0], [9.4, 0.5, 1.6], { ...D, T: 5, bevel: 0, c: 0.6 }); soot(g, 12, 15.4, 0.14);
  }, o);

  /* ---------- one side of the vault, over the chord between two piers 14 m apart. z: in towards the middle of the hall ---------- */
  make('halls', 'hallTaperVault', (g) => {
    const S = 15.6, wall = pointed(6.05, S, 0.39), eye = [0, 9, 9], T1 = 1.0, mid = pointed(6.5, S, 0.77), crown = [0, 32.2, 15.2];
    const boss = [0, mid(0.5)[1], 3.5], cr = (s) => (t) => { const q = t ** 1.15, R = 17, h = 15.4 * q; return [s * 6.9 * (1 - q), S + sqrt(max(0, R * R - (R - h) ** 2)), 0.5 + 14.7 * q]; };
    const inner = (s, k = 0) => (t) => { const [x, y, u, v] = mid(t / 2); return [-s * (x + u * k), y + v * k, 0.7 + 2.8 * sin(t * PI / 2)]; }, outer = (s) => (t) => { const [x, y, u, v] = wall(t / 2); return [-s * (x + u * (T1 - 0.1)), y + v * (T1 - 0.1), 0.35]; };
    // the arch along the wall: two steps of stone with rolls on them, deep enough to reach the wall behind
    voussoirs(g, wall, 19, T1, -1.75, 0.35, { ...D, bevel: 0.05, gap: 0.014, wild: 0.012, T: 2.8, segs: 1 }); for (const [k, w, z] of [[-0.02, 0.24, 0.12], [0.36, 0.2, 0.42], [0.62, 0.15, 0.4], [0.94, 0.3, 0.5]]) sweep(g, times(27, (i) => { const [x, y, u, v] = wall(i / 26); return [x + u * k, y + v * k, z]; }), SQUARE(w, 0.26), { ...D, up: [0, 0, 1], cap: false, T: 2.6 });
    both((s) => {
      web(g, outer(s), inner(s, 0.3), eye); web(g, inner(s, 0.3), (t) => { const p = cr(s)(t * 0.93); return p; }, eye, { h: 0.7, len: 1.25 });
      const I = times(19, (i) => inner(s)(i / 18)); rib(g, I, 0.62, (i) => { const [, , u, v] = mid(min(18, i) / 36); return [-s * u, v, 0.1]; });
      const C = times(22, (i) => cr(s)(i / 21)); rib(g, C, 0.8, (i) => { const a = C[max(0, min(21, i) - 1)], b = C[min(21, i + 1)], d = unit(sub(b, a)), h = unit([d[0], 0, d[2] || 1]); return cross(d, cross([0, 1, 0], h)).map((v) => v * (d[1] > 0 ? 1 : 1)).map((v, k, A) => (A[1] < 0 ? -v : v)); });
      // stones of the ribs' common foot
      slab(g, [s * 6.5, S + 0.7, 0.4], [1.2, 1.4, 1.6], { bevel: 0.1, c: 0.85 });
    });
    const ridge = times(10, (i) => { const t = i / 9; return [0, boss[1] + (crown[1] - boss[1]) * sin(t * PI / 2), mix(boss[2], crown[2], t)]; }); rib(g, ridge, 0.5, () => [0, 1, 0]);
    g.at({ p: [0, boss[1] - 0.25, boss[2]], r: [0.35, 0, 0] }, () => { g.lathe([[0, -0.3], [0.25, -0.34], [0.3, -0.26], [0.55, -0.26], [0.62, -0.1], [0.62, 0.3]], { n: 14, ...D }); times(8, (i) => g.at({ r: [0, (i / 8) * TAU, 0] }, () => slab(g, [0, -0.3, 0.4], [0.14, 0.1, 0.22], { bevel: 0.03 }))); });
    grime(g, ([, y]) => 0.3 * clamp((y - 19) / 9)); warm(g, (x, y) => 0.25 * clamp(1 - (y - 15) / 8));
  }, up);

  /* ---------- the lotus: bronze petals round a bowl, and the last candle, on four steps. Its foot is at 0.86 ---------- */
  make('halls', 'hallTaperLotus', (g) => { dais(g); grime(g, (p, n) => (abs(n[1]) < 0.4 ? 0.8 : 0)); g.at({ p: [0, 0.86, 0] }, () => {
    const gold = { tile: 'dressed', c: [1.12, 0.76, 0.32], T: 2.2 }, dark = { ...BZ, c: [1.25, 0.96, 0.52], T: 2 };
    g.lathe([[1.46, 0], [1.56, 0.04], [1.58, 0.14], [1.48, 0.2], [1.5, 0.26], [1.44, 0.34], [1.3, 0.38], [1.24, 0.44]], { n: 40, ...dark, c: [1.27, 1.0, 0.55] }); g.lathe([[1.22, 0.42], [1.08, 0.6], [0.8, 0.82], [0.62, 1.02], [0.56, 1.2]], { n: 28, ...dark });
    // leaves that hang down over the foot, and a collar
    times(12, (i) => g.at({ r: [0, (i / 12) * TAU, 0] }, () => { const P = [[1.3, 0.4], [1.16, 0.62], [0.92, 0.84], [0.7, 1.04], [0.62, 1.2]], W = [0.16, 0.31, 0.27, 0.19, 0.14]; skin(g, 5, 5, (a, b) => { const u = b / 2 - 1; return [u * W[a], P[a][1], P[a][0] + 0.06 - 0.09 * u * u]; }, { tile: 'bronze', T: 1.6, c: (a, b) => (abs(b - 2) === 2 ? [0.7, 0.55, 0.34] : [1.15, 0.93, 0.58]), out: () => [0, 0.5, 1] }); rod(g, times(9, (k) => { const t = k / 8, q = t < 0.5 ? -1 : 1, e = abs(t - 0.5) * 2, j = (1 - e) * 0 + e * 4, a = min(3, Math.floor(j)), w = mix(W[a], W[a + 1], j - a), p = mix(P[a][0], P[a + 1][0], j - a), y = mix(P[a][1], P[a + 1][1], j - a); return [q * w * (e < 0.02 ? 0 : 1), y, p + 0.0]; }), 0.028, 4, gold); }));
    g.lathe([[0.58, 1.18], [0.72, 1.22], [0.74, 1.32], [0.62, 1.38], [0.72, 1.44], [0.74, 1.54], [0.6, 1.6]], { n: 28, ...gold }); times(8, (i) => { const a = (i / 8) * TAU; g.at({ p: [sin(a) * 0.74, 1.38, cos(a) * 0.74], r: [0, a, 0] }, () => slab(g, [0, 0, 0], [0.12, 0.34, 0.1], { ...gold, tile: 'bronze', bevel: 0.03 })); });
    g.lathe([[0.62, 1.58], [1.0, 1.74], [1.36, 2.0], [1.62, 2.34], [1.74, 2.66], [1.6, 2.74], [1.2, 2.72], [0, 2.7]], { n: 32, ...dark });
    // two rows of petals. Each is a hollow spoon with a raised rim, a rib and scrolls between them
    for (const [n, off, K, tone] of [[8, 0.5, 0.96, 0.8], [8, 0, 1, 1]]) times(n, (i) => g.at({ r: [0, ((i + off) / n) * TAU, 0], s: K }, () => {
      const Q = (v) => { const t = v; return [0.72 + 1.5 * sin(min(1, t * 1.02) * PI * 0.42) ** 0.95 + 0.14 * max(0, t - 0.82) * 5, 1.62 + 1.5 * t ** 1.35 + (off ? 0.14 : 0)]; }, W = (v) => 0.92 * sin(PI * (0.12 + 0.76 * v ** 0.9)) ** 0.85 * (0.36 + 0.64 * min(1, v * 1.5)), P = (u, v, d = 0) => { const [r, y] = Q(v), w = W(v), a = (u * w) / max(0.6, r); return [sin(a) * (r - 0.16 * u * u + d), y - 0.05 * u * u * v + d * 0.4, cos(a) * (r - 0.16 * u * u + d)]; };
      skin(g, 9, 9, (a, b) => { const u = b / 4 - 1, v = a / 8, e = max(abs(u), v > 0.85 ? (v - 0.55) * 2 : 0); return P(u, v, e > 0.95 ? 0.04 : 0.07 * (1 - u * u) * sin(v * PI)); }, { tile: 'bronze', T: 1.3, c: (a, b) => { const u = abs(b / 4 - 1), k = (u > 0.7 || a > 7 ? 1.3 : u < 0.1 ? 1.25 : 1.12) * tone; return [1.27 * k, 0.94 * k, 0.48 * k]; }, out: (p) => [p[0], -0.4, p[2]] });
      skin(g, 5, 5, (a, b) => P(b / 2 - 1, 0.5 + a / 8, -0.05), { tile: 'bronze', T: 1.3, c: [0.8 * tone, 0.62 * tone, 0.36 * tone], out: (p) => [-p[0], 0.6, -p[2]] });
      const rim = times(17, (k) => { const t = k / 16; return t < 0.42 ? P(-1, t / 0.42) : t > 0.58 ? P(1, (1 - t) / 0.42) : P(((t - 0.42) / 0.16) * 2 - 1, 1); }); rod(g, rim, 0.05, 5, { ...gold, c: [1.4 * tone, 1.12 * tone, 0.66 * tone] });
      if (!off) { rod(g, times(7, (k) => P(0, 0.08 + (k / 6) * 0.8, 0.1)), 0.03, 4, gold); both((s) => { rod(g, times(8, (k) => { const t = k / 7; return P(s * 0.42 * sin(t * PI), 0.2 + 0.5 * t, 0.09); }), 0.022, 4, gold); rod(g, times(7, (k) => { const a = (k / 6) * TAU * 0.85; return P(s * (0.34 + 0.16 * cos(a)), 0.7 + 0.09 * sin(a), 0.09); }), 0.02, 4, gold); }); }
      if (!off) { const [r, y] = Q(1); g.at({ p: [0, y, r - 0.02] }, () => rod(g, [[-0.1, 0, 0], [0, 0.03, 0.05], [0.1, 0, 0]], 0.07, 5, gold)); }
    }));
    both((s) => g.at({ r: [0, s * 0.93, 0] }, () => g.at({ p: [0, 1.62, 1.22] }, () => rod(g, [[0, 0.1, -0.1], [0, -0.1, 0.12], [0, -0.32, 0.1], [0, -0.4, 0]], (t) => 0.12 - 0.05 * t, 5, gold))));
    rod(g, [[0, 6.95, 0], [0.01, 7.15, 0], [0.04, 7.34, 0]], 0.05, 5, { tile: 'ash', T: 1, c: 0.25 });
  }); }, { ...o, reach: 0.7, deep: 0.5 });
  make('halls', 'hallTaperLotus', (g) => {
    const L = new Lump(631), R = 0.66; L.put((x, y, z) => { const a = atan2(x, z), q = hypot(x, z), r = R * (1 + 0.018 * cos(a * 5 + y)) + 0.36 * max(0, 1 - (y - 2.7) / 0.7) ** 2; return max((q - r) * 0.9, y - 7.02, 2.55 - y); }, [-1.25, 2.55, -1.25], [1.25, 7.05, 1.25], 0.05);
    L.blob([0, 7.12, 0], [0.54, 0.2, 0.54], 0.05, true); times(15, (i) => { const a = (i / 15) * TAU, h = L.R(-0.02, 0.1); L.blob([sin(a) * 0.64, 7.0 + h * 0.5, cos(a) * 0.64], [0.2, 0.1, 0.2], 0.12); });
    // what has run down it, thick and thin
    times(12, (i) => { const a = (i / 12) * TAU + 0.12, l = [1.9, 3.5, 1.2, 2.6, 4.1, 0.8, 3.0][i % 7], w = L.R(0.04, 0.08); L.run(times(7, (k) => { const t = k / 6; return [sin(a + 0.05 * sin(k * 1.4 + i)) * (R + 0.03), 6.98 - l * t, cos(a + 0.05 * sin(k * 1.4 + i)) * (R + 0.03)]; }), (t) => w * mix(0.75, 1, t) + 0.03, 0.12); L.blob([sin(a) * (R + 0.05), 6.98 - l, cos(a) * (R + 0.05)], [w * 1.3, w * 2, w * 1.3], 0.08); });
    // and lies in the bowl
    L.put((x, y, z) => { const q = hypot(x, z), a = atan2(x, z); return max(abs(y - (2.86 + 0.05 * cos(a * 7) - 0.03 * q)) - 0.14, q - 1.78 - 0.1 * cos(a * 8)); }, [-1.95, 2.6, -1.95], [1.95, 3.1, 1.95], 0.2);
    g.at({ p: [0, 0.86, 0] }, () => L.cast(g, { cell: 0.075, tris: 4800, T: 1.8, look: (p, n) => { const k = clamp((p[1] - 2.7) / 4.3), q = ivory(p, n), b = 1.0 + 0.25 * k; return [q[0] * b * mix(1.0, 1.15, k), q[1] * b * mix(0.74, 0.98, k), q[2] * b * mix(0.46, 0.7, k)]; } }));
  }, seat);

  /* ---------- the corona: an iron band on five chains, ten candles on it. It hangs from 0 ---------- */
  make('halls', 'hallTaperCorona', (g) => {
    const R = 3.05, Y = -4.75, m = { ...BZ, c: [0.62, 0.5, 0.36], T: 1.6 }; g.lathe([[R, Y - 0.42], [R + 0.09, Y - 0.42], [R + 0.09, Y - 0.34], [R + 0.04, Y - 0.3], [R + 0.04, Y + 0.3], [R + 0.09, Y + 0.34], [R + 0.09, Y + 0.42], [R, Y + 0.42]], { n: 56, ...m }); g.lathe([[R - 0.02, Y + 0.42], [R - 0.02, Y - 0.42]], { n: 56, ...D, T: 1.6, c: [1.2, 0.84, 0.42] }); g.lathe([[R - 0.02, Y - 0.42], [R + 0.09, Y - 0.42]], { n: 56, ...D, c: [1.27, 0.9, 0.46] });
    g.lathe([[0, -0.1], [0.4, -0.12], [0.58, -0.2], [0.62, -0.3], [0.62, -0.62], [0.5, -0.7], [0, -0.7]], { n: 18, ...m }); g.lathe([[0.63, -0.34], [0.67, -0.36], [0.67, -0.56], [0.63, -0.58]], { n: 18, ...m, c: [1.27, 0.95, 0.55] });
    times(10, (i) => { const a = ((i + 0.62) / 10) * TAU, p = [sin(a), cos(a)], q = R + 0.24; g.at({ p: [p[0] * q, Y, p[1] * q], r: [0, a, 0] }, () => {
      g.lathe([[0, -1.18], [0.05, -0.95], [0.1, -0.8], [0.05, -0.7], [0.12, -0.4], [0.16, -0.1], [0.13, 0.1], [0.2, 0.3], [0.17, 0.36], [0.28, 0.46], [0.36, 0.5], [0.37, 0.56], [0.17, 0.58]], { n: 10, ...m }); g.box([0, 0.02, -0.2], [0.34, 0.5, 0.2], { ...m, bevel: 0.03 }); candle(g, [0, 0.55, 0], { r: 0.17, h: 0.82, n: 7, runs: 2, lit: { size: 1.1 } }); }); });
    times(10, (i) => { const a = ((i + 0.12) / 10) * TAU; g.at({ p: [sin(a) * (R + 0.07), Y, cos(a) * (R + 0.07)], r: [0, a, PI / 4] }, () => g.box([0, 0, 0], [0.22, 0.22, 0.1], { ...m, c: [1.2, 0.95, 0.6], bevel: 0.03 })); });
    times(6, (i) => { const a = ((i + 0.3) / 6) * TAU; chain(g, [[sin(a) * 0.5, -0.5, cos(a) * 0.5], [sin(a) * R, Y + 0.44, cos(a) * R]], { L: 0.62, r: 0.06, n: 3, fat: 0.36, tile: 'bronze', c: 0.8 }); });
    chain(g, [[0, 5.5, 0], [0, -0.05, 0]], { L: 0.95, r: 0.105, n: 4, fat: 0.33, tile: 'bronze', c: 0.6 });
  }, { ...up, reach: 0.6, deep: 0.3 });

  /* ---------- a pinnacle that stands in the cloud: a ledge at 13, gables at 19.5, its point at 26.4 ---------- */
  make('halls', 'hallTaperSpire', (g) => {
    stack(g, [0, 0], [3.0, 3.0], -6, 12.4, { h: 1.2, len: 1.6, wild: 0.02 }); mould(g, [0, 12.4, 0], [3.0, 3.0], [[0.1, 0.24], [0.3, 0.24], [0.46, 0.2], [0.2, 0.2], [0, 0.16]]); stack(g, [0, 0], [2.35, 2.35], 13.3, 19.0, { h: 0.95, len: 1.2, wild: 0.015 });
    times(4, (i) => g.at({ r: [0, (i * PI) / 2, 0] }, () => {
      both((s) => slab(g, [s * 1.12, 16.2, 1.12], [0.42, 5.6, 0.42], { bevel: 0.05 })); const A = pointed(0.62, 16.9, 0.5); sweep(g, [[-0.62, 13.8, 1.2], ...times(9, (k) => { const [x, y] = A(k / 8); return [x, y, 1.2]; }), [0.62, 13.8, 1.2]], SQUARE(0.16, 0.16), { ...D, up: [0, 0, 1], T: 2 }); plate(g, [[-0.6, 13.8], [0.6, 13.8], [0.6, 16.9], [0, 18.0], [-0.6, 16.9]], 1.12, 1.19, { ...D, bevel: 0, c: 0.4, noBack: true });
      plate(g, [[-1.22, 19.4], [1.22, 19.4], [0, 21.9]], 0.9, 1.36, { ...D, bevel: 0.05, T: 3 }); both((s) => sweep(g, [[s * 1.34, 19.3, 1.4], [0, 22.1, 1.4]], SQUARE(0.24, 0.3), { ...D, up: [0, 0, 1], T: 2 })); plate(g, [[-0.7, 19.7], [0.7, 19.7], [0, 21.0]], 1.37, 1.4, { ...D, bevel: 0, c: 0.6, noBack: true });
      g.at({ p: [1.14, 0, 1.14] }, () => g.lathe([[0.3, 19.3], [0.26, 20.6], [0.32, 20.7], [0.2, 20.9], [0.05, 22.0], [0.1, 22.08], [0, 22.25]], { n: 6, ...D }));
      times(7, (k) => { const t = (k + 0.6) / 7.4, r = 1.42 * (1 - t) + 0.14; slab(g, [r * 0.72, 20.0 + 6.0 * t, r * 0.72], [0.26, 0.2, 0.26], { bevel: 0.06 }); });
    }));
    mould(g, [0, 18.9, 0], [2.4, 2.4], [[0.12, 0.2], [0.3, 0.2]]); times(7, (k) => { const t = k / 7, u = (k + 1) / 7, r = (q) => 1.46 * (1 - q) + 0.1; g.lathe([[r(t), 19.5 + 6.2 * t + 0.02], [r(u) + 0.02, 19.5 + 6.2 * u]], { n: 8, turn: PI / 8, ...D, T: 3, c: g.R(0.82, 0.96) }); });
    g.at({ p: [0, 25.6, 0] }, () => g.lathe([[0.1, 0], [0.24, 0.14], [0.12, 0.3], [0.1, 0.5], [0.05, 0.9]], { n: 7, ...D })); slab(g, [0, 26.15, 0], [0.62, 0.16, 0.16]); slab(g, [0, 26.15, 0], [0.16, 0.16, 0.62]);
  }, { ...o, reach: 0.9 });

  court(make);
}];

/* ---------- what stands once: in the metres of the court, whose painted middle is at the origin ---------- */
const P2 = [-16.8, -4.7], P3 = [-4.2, -13.2], P4 = [9.75, -9.15], MID = [-0.75, 2.2];
export function court(make) {
  // the window behind: a deep arch, broken at the back, over what is left of an arcade
  const window = (g) => {
    const w = wallOf(P2, P3), mid = [(P2[0] + P3[0]) / 2, (P2[1] + P3[1]) / 2]; g.at({ p: [mid[0], 0, mid[1]], r: [0, w.yaw, 0] }, () => {
      const H = 6.35, S = 15.2, A = pointed(H, S, 0.42), run = [0]; for (let i = 1; i <= 40; i++) run.push(run[i - 1] + hypot(A(i / 40)[0] - A((i - 1) / 40)[0], A(i / 40)[1] - A((i - 1) / 40)[1])); const t = (x) => { let i = 1; while (i < 40 && run[i] < x) i++; return (i - 1 + (x - run[i - 1]) / (run[i] - run[i - 1])) / 40; };
      bond(g, { y0: 1.7, y1: 7.9, h: 0.78, len: 1.3, lo: 0.7, hi: 0.95, spans: () => [[0, run[40]]], at: (x, d) => { const [X, Y, u, v] = A(t(clamp(x, 0, run[40]))); return [[X, Y, -d], [-u, -v, 0]]; } });
      skin(g, 2, 25, (i, j) => { const [X, Y, u, v] = A(j / 24); return [X + u * (i ? 0.9 : 0.06), Y + v * (i ? 0.9 : 0.06), -8.3]; }, { tile: 'dressed', T: 3, c: 0.7, out: () => [0, 0, -1] }); skin(g, 2, 25, (i, j) => { const [X, Y, u, v] = A(j / 24); return [X + u * 0.9, Y + v * 0.9, i ? -8.3 : -1.6]; }, { tile: 'dressed', T: 5, c: 0.6, out: (p) => [p[0], p[1] - S + 2, 0] });
      voussoirs(g, (q) => { const [X, Y, u, v] = A(q); return [X - u * 0.32, Y - v * 0.32, u, v]; }, 21, 1.3, -8.3, -7.35, { ...D, bevel: 0.05, wild: 0.02, T: 2.8, segs: 1 });
      both((s) => { bond(g, { y0: 0, y1: S, h: 1.05, len: 1.8, spans: () => [[1.0, 8.2]], at: (d, y) => [[s * H, y, -d], [-s, 0, 0]] }); g.box([s * (H + 0.75), S / 2, -4.6], [1.4, S, 7.2], { ...D, T: 7, bevel: 0, c: 0.5 }); stack(g, [s * (H - 0.1), -7.8], [1.2, 1.3], 1.2, S - 0.8, { h: 0.9, len: 1.2 }); mould(g, [s * (H - 0.1), 0, -7.8], [1.2, 1.3], [[0.3, 0.6], [0.2, 0.3], [0.08, 0.3]]); slab(g, [s * (H - 0.1), S - 0.55, -4.7], [1.0, 0.24, 7.4]); slab(g, [s * (H - 0.15), S - 0.25, -4.7], [1.4, 0.36, 7.5]); });
      // the arcade across it
      const z = -5, X = 2.8, half = 2.36, spring = 8.75, q = wallOf([mid[0] - 7.6 * w.d[0] + 5 * w.d[1], mid[1] - 7.6 * w.d[1] - 5 * w.d[0]], [mid[0] + 7.6 * w.d[0] + 5 * w.d[1], mid[1] + 7.6 * w.d[1] - 5 * w.d[0]]);
      const C = [[770, 362], [848, 374], [850, 391], [869, 400], [871, 410], [889, 414], [891, 428], [908, 432], [912, 444], [940, 447], [944, 436], [966, 434], [968, 422], [1012, 424], [1014, 436], [1030, 442], [1100, 450]].map(([u, v]) => { const [s, y] = q.at(u, v); return [s - 7.6, y]; }), hi = (x) => { let i = 1; while (i < C.length - 1 && C[i][0] < x) i++; const [a, b] = [C[i - 1], C[i]]; return mix(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0] || 1))); };
      const L = [-2 * X, 0, 2 * X].map((x) => ({ x, half, y: 0, spring })); g.at({ p: [0, 0, z] }, () => { for (const f of [1, -1]) pierced(g, { x0: -H, x1: H, y0: spring, y1: 16, L, z: f * 0.55, face: f, hi, ring: 0.62, h: f > 0 ? 0.62 : 1.5, len: f > 0 ? 1.05 : 3 });
        for (const x of [-2 * X, 0, 2 * X]) { const a = x < 0 ? 0.42 : 0, b = x > 0 ? 0.58 : 1, R = round(half, spring, 0, PI, x), way = (k) => R(mix(a, b, k)); voussoirs(g, way, Math.round(11 * (b - a)), 0.62, -0.62, 0.62, { ...D, bevel: 0.045, wild: 0.012, T: 2.6, segs: 1 }); for (const f of [1, -1]) sweep(g, times(13, (i) => { const [p, y, u, v] = way(i / 12); return [p + u * 0.68, y + v * 0.68, f * 0.64]; }), SQUARE(0.2, 0.22), { ...D, up: [0, 0, 1], cap: false, T: 2.4 }); }
        both((s) => { stand(g, [s * X, 0], 1.25, 0, 0.95); foot(g, [s * X, 0], 0.45, 0.95, 0.8); column(g, [s * X, 0], 0.43, 1.45, 7.2, 1.02, { n: 14 }); abacus(g, [s * X, 0], 1.15, 8.22, 1.15, 0.5); }); rubble(g, times(12, (i) => { const x = mix(-5.8, 5.8, (i + 0.5) / 12); return [x, hi(x) + 0.02, g.R(-0.2, 0.2), g.R(0.6, 0.95)]; }), 0.12); });
    });
  };
  // the wall to the right of the last pier, a light in it, its buttress, and what still stands over the string
  const flank = (g) => {
    const Z = -11.6, d = EYE[2] - Z, X = (u) => px(u, d)[0], Y = (v) => row(v, d), edge = [[118, 1640], [120, 1744], [152, 1746], [156, 1727], [190, 1724], [193, 1709], [212, 1720], [244, 1722], [247, 1699], [262, 1696], [284, 1689], [287, 1700], [310, 1701], [313, 1709], [332, 1710], [335, 1726], [400, 1728], [402, 1776]].map(([v, u]) => [Y(v), X(u)]), side = (y) => { let i = 1; while (i < edge.length - 1 && edge[i][0] > y) i++; const [a, b] = [edge[i - 1], edge[i]]; return y > edge[0][0] ? -9 : mix(a[1], b[1], clamp((a[0] - y) / (a[0] - b[0] || 1))); }, hi = (x) => { let y = 15.2; while (y < 26 && side(y) >= x) y += 0.2; return y - 0.2; };
    const x0 = 10.4, x1 = X(1776), l = X(1686), half = 0.8, sill = Y(714), spring = Y(597), A = pointed(half, spring, 1.5, l), top = Math.max(...times(9, (i) => A(i / 8)[1]));
    const gap = (y) => (y < sill || y > top ? -9 : y < spring ? half : half * sqrt(max(0, 1 - ((y - spring) / (top - spring)) ** 1.6)));
    for (const [y0, y1, f] of [[0, 14.5, () => true], [15.15, 25.4, (x, y) => side(y) >= x]]) for (const s of [1, -1]) bond(g, { y0, y1, h: s > 0 ? 0.86 : 1.9, len: s > 0 ? 1.35 : 3.4, wild: 0.05, lo: 0.74, spans: (y) => { const O = []; let from = null; for (let x = x0; x <= x1 + 0.001; x += 0.06) { const free = f(x, y) && !(s > 0 && y < 14 && abs(x - l) < gap(y) + 0.12); if (free && from === null) from = x; if (!free && from !== null) { O.push([from, x - 0.06]); from = null; } } if (from !== null) O.push([from, x1]); return O.filter(([a, b]) => b - a > 0.2); }, at: (x, y) => [[x, y, Z + (s > 0 ? 0 : -1.7)], [0, 0, s]] });
    times(16, (i) => { const a = mix(x0, x1, i / 16), b = mix(x0, x1, (i + 1) / 16), m = (a + b) / 2, t = min(hi(a), hi(b)), cut = abs(m - l) < half + 0.2; g.box([m, (cut ? sill : t) / 2, Z - 0.85], [b - a, cut ? sill : t, 1.5], { ...D, T: 6, bevel: 0, c: 0.45, skip: '+x-x-y' }); if (cut) { g.box([m, (top + t) / 2 + 0.1, Z - 0.85], [b - a, t - top - 0.2, 1.5], { ...D, T: 6, bevel: 0, c: 0.45, skip: '+x-x' }); g.box([m, (sill + top) / 2, Z - 1.4], [b - a, top - sill + 1, 0.3], { ...D, T: 3, bevel: 0, c: 0.62, skip: '+x-x' }); } });
    both((s) => bond(g, { y0: sill, y1: spring, h: 0.8, len: 0.9, spans: () => [[0, 1.2]], at: (q, y) => [[l + s * half, y, Z - q], [-s, 0, 0]] })); skin(g, 2, 13, (i, j) => { const [x, y] = A(j / 12); return [x, y, Z - i * 1.25]; }, { tile: 'dressed', T: 2, c: 0.7, out: (p) => [l - p[0], spring - p[1], 0] });
    voussoirs(g, A, 8, 0.36, Z - 0.2, Z + 0.12, { ...D, bevel: 0.04, T: 2, segs: 2 }); sweep(g, times(13, (i) => { const [x, y, u, v] = A(i / 12); return [x + u * 0.42, y + v * 0.42, Z + 0.14]; }), SQUARE(0.16, 0.2), { ...D, up: [0, 0, 1], T: 2 }); both((s) => { g.at({ p: [l + s * (half + 0.14), 0, Z + 0.1] }, () => g.lathe([[0.2, sill], [0.13, sill + 0.24], [0.13, spring - 0.4], [0.24, spring - 0.1]], { n: 9, ...D })); slab(g, [l + s * (half + 0.18), spring - 0.04, Z + 0.08], [0.6, 0.2, 0.5]); }); slab(g, [l, sill - 0.12, Z + 0.3], [2.5, 0.26, 1.0], { bevel: 0.06 }); slab(g, [l, sill - 0.36, Z + 0.15], [2.1, 0.22, 0.6]);
    cornice(g, x0, x1 + 0.4, 15.15, Z, 1); g.box([(x0 + x1) / 2, 14.75, Z - 0.8], [x1 - x0, 0.8, 1.7], { ...D, T: 5, c: 0.7 }); slab(g, [(x0 + x1) / 2, 0.3, Z + 0.2], [x1 - x0, 0.6, 0.7], { cuts: 4 });
    // the buttress
    const b0 = X(1731), b1 = X(1774), bx = (b0 + b1) / 2, bw = b1 - b0; stack(g, [bx, Z + 0.35], [bw, 1.9], 7.6, 15.0, { h: 0.86, len: 1.2, wild: 0.05 }); stack(g, [bx, Z + 0.6], [bw + 0.25, 2.5], 0, 6.7, { h: 0.86, len: 1.2, wild: 0.05 }); g.at({ p: [bx, 7.25, Z + 1.35], r: [0.62, 0, 0] }, () => slab(g, [0, 0, 0], [bw + 0.4, 0.4, 1.3], { bevel: 0.07 })); mould(g, [bx, 14.6, Z + 0.35], [bw, 1.9], [[0.12, 0.2], [0.32, 0.26], [0.46, 0.2]]); stack(g, [bx, Z + 0.1], [bw - 0.1, 1.5], 15.2, Y(336), { h: 0.8, len: 1.0, wild: 0.06 }); slab(g, [bx - 0.3, Y(336) + 0.36, Z + 0.1], [bw - 0.9, 0.74, 1.4], { bevel: 0.1 });
    rubble(g, times(9, (i) => { const x = mix(x0 + 1, x1 - 0.3, i / 8); return [x, hi(x) + 0.05, Z - 0.8 + g.R(-0.3, 0.3), g.R(0.8, 1.2)]; }), 0.14); rubble(g, [[X(1720), 0.3, Z + 1.2, 0.8], [X(1728), 0.24, Z + 1.7, 0.6], [X(1712), 0.2, Z + 1.7, 0.45]], 0.3);
  };
  // the great arch that sprang from that pier and has come down on its far side
  const half = (g) => {
    on(g, [9.75, -8.9], [15.6, 6.2], (w) => { const I = curve([[1640, 372], [1645, 320], [1658, 250], [1684, 170], [1722, 104], [1774, 48], [1850, 0], [1930, -34]].map(([u, v]) => w.at(u, v)), 4), n = I.length - 1, way = (t) => { const f = t * n, i = min(n - 1, Math.floor(f)), k = f - i, a = I[i], b = I[i + 1], d = [b[0] - a[0], b[1] - a[1]], l = hypot(...d) || 1; return [mix(a[0], b[0], k), mix(a[1], b[1], k), -d[1] / l, d[0] / l]; };
      voussoirs(g, way, 17, 1.2, -0.75, 0.75, { ...D, bevel: 0.06, wild: 0.03, T: 3, segs: 1 }); for (const [z, s] of [[-0.8, -1], [0.8, 1]]) for (const [k, q] of [[0.02, 0.3], [0.5, 0.24], [1.0, 0.24], [1.36, 0.34]]) sweep(g, times(24, (i) => { const [x, y, u, v] = way(i / 24); return [x + u * k, y + v * k, z]; }), SQUARE(q, q), { ...D, up: [0, 0, 1], T: 2.6 });
      for (const z of [-0.36, 0.36]) sweep(g, times(24, (i) => { const [x, y, u, v] = way(i / 24); return [x - u * 0.06, y - v * 0.06, z]; }), SQUARE(0.3, 0.24), { ...D, up: [0, 0, 1], T: 2.6 });
      // the web that is still on it
      for (let k = 0; k < 16; k++) { const t = 0.12 + k * 0.05, [x, y, u, v] = way(min(0.98, t)), m = 2 + Math.floor(3.4 * (1 - t)); times(m, (j) => g.at({ p: [x + u * (1.7 + j * 0.62), y + v * (1.7 + j * 0.62), 0.3], r: [0, 0, atan2(-u, v) + g.R(-0.04, 0.04)] }, () => slab(g, [0, 0, 0], [1.15, 0.6, 1.5], { bevel: 0.08, c: g.R(0.68, 0.9) }))); }
      { const a = [9.75, -8.9], f = wallOf(a, [15.6, 6.2]), n = [-f.d[1], f.d[0]], A = (t) => { const [x, y, u, v] = way(t * 0.96); return [x + u * 0.7, y + v * 0.7, -0.5]; }, H = unit([MID[0] - P4[0], 0, MID[1] - P4[1]]), B = (t) => { const q = (t * 0.62) ** 1.15, R = 17, h = 15.4 * q, l = 15.6 * q + 0.7, w = [P4[0] + H[0] * l - a[0], P4[1] + H[2] * l - a[1]]; return [w[0] * f.d[0] + w[1] * f.d[1], 15.6 + sqrt(max(0, R * R - (R - h) ** 2)), w[0] * n[0] + w[1] * n[1]]; }; web(g, A, B, [f.d[0] * -9.75 + f.d[1] * 11.1, 9, n[0] * -9.75 + n[1] * 11.1], { h: 0.95, len: 1.7, roof: 0 }); }
      const [x, y] = way(1); rubble(g, [[x + 0.1, y + 0.4, 0.2, 1.1], [x + 0.2, y + 1.0, -0.5, 0.9]], 0.4); });
  };
  // what flies from the walls to the pinnacles. L: the pixels along its back, M: those along its belly
  const flyer = (g, a, b, L, M, w = 0.55) => on(g, a, b, (q) => { const T = L.map((p) => q.at(...p)), B = M.map((p) => q.at(...p)), S = curve(B, 3); plate(g, [...T, ...[...S].reverse()], -w, w, { ...D, T: 2.6, bevel: 0.05, c: 0.86 }); sweep(g, T.map((p) => [...p, 0]), SQUARE(2 * w + 0.4, 0.36), { ...D, up: [0, 1, 0], T: 3, c: 1.06 }); sweep(g, S.map((p) => [...p, 0]), SQUARE(2 * w + 0.24, 0.42), { ...D, up: [0, 1, 0], T: 2.4 }); });
  const flyers = (g) => {
    const b = [px(1775, 43)[0], -11.9], s1 = px(1907, 50), s2 = px(2031, 86), e = px(2200, 38.6), s3 = px(2383, 39.8);
    flyer(g, b, s1, [[1778, 458], [1890, 572]], [[1886, 700], [1866, 690], [1861, 630], [1845, 588], [1818, 556], [1778, 540]].reverse()); flyer(g, s1, s2, [[1930, 676], [2016, 734]], [[1930, 728], [1960, 728], [1984, 748], [1998, 780], [2004, 812]], 0.7); flyer(g, e, s3, [[2205, 972], [2345, 1044]], [[2205, 1050], [2247, 1055], [2277, 1085], [2294, 1122], [2302, 1165], [2340, 1180]]);
  };
  // under the way that leaves on the right: a blind arch between the wall of the hall and a last pier
  const under = (g) => {
    const a = [14.4, 3.5], b = [29.6, -6.8]; on(g, a, b, (w) => {
      const L = w.L, [ax, ay] = w.at(2098, 1004), R = 2.8, z = 0.45; const O = [{ x: ax, half: R, y: w.at(2107, 1098)[1], spring: ay }]; pierced(g, { x0: -1, x1: L, y0: -15, y1: -0.9, L: O, z, ring: 0.8, h: 1.35, len: 2.6, lo: 0.62, tone: 0.84 }); archivolt(g, ax, R, ay, 0.62, z - 0.9, z + 0.14, 11); archivolt(g, ax, R - 0.4, ay, 0.4, z - 1.3, z - 0.2, 11);
      g.box([ax + 4.5, ay - 2, z - 1.5], [2 * R + 11, 13, 0.3], { ...D, T: 7, c: 0.4 }); slab(g, [ax + 0.6, O[0].y - 0.2, z + 0.1], [2 * R + 3.6, 0.3, 1.0], { cuts: 4 }); slab(g, [ax + 0.6, O[0].y - 0.5, z], [2 * R + 3.4, 0.3, 0.8], { cuts: 4 });
      cornice(g, -1, L + 0.4, 0.02, z + 0.1, 1.05); g.box([L / 2, -0.5, -1], [L + 1, 0.9, 3], { ...D, T: 5, c: 0.6 });
      const [p0] = w.at(2166, 1000), [p1] = w.at(2214, 1000), c = (p0 + p1) / 2; stack(g, [c, z - 0.1], [p1 - p0, 2.2], O[0].y - 0.3, -1.2, { h: 0.95, len: 1.2, wild: 0.04, lo: 0.7, hi: 0.92 }); mould(g, [c, -1.3, z - 0.1], [p1 - p0, 2.2], [[0.14, 0.34], [0.36, 0.3], [0.56, 0.34], [0.7, 0.24]]); mould(g, [c, O[0].y - 0.95, z - 0.1], [p1 - p0, 2.2], [[0.16, 0.3], [0.4, 0.36]]); stack(g, [c, z - 0.1], [p1 - p0 + 0.1, 2.3], -16, O[0].y - 0.95, { h: 1.3, len: 1.9, wild: 0.04, lo: 0.6, hi: 0.8 });
    });
  };
  // the corner of the hall that is nearest: rough blocks, and before them a column on its stand. It leans, as it is painted
  const corner = (g) => {
    const D0 = 12.35, [x, z] = px(181, D0), r = 0.575; g.at({ p: [x, 0, z], r: [0, 0, 0.098] }, () => {
      slab(g, [0.12, -0.12, 0.05], [2.5, 0.34, 2.3], { bevel: 0.06 }); slab(g, [0.12, 0.2, 0.05], [2.2, 0.3, 2.05], { bevel: 0.06 }); slab(g, [0.12, -1.3, 0.05], [2.1, 2.1, 1.95]); slab(g, [0, -2.7, 0.05], [2.5, 0.5, 2.3]); slab(g, [-0.3, -6, 0], [2.4, 6.4, 2.2], { c: 0.6 });
      foot(g, [0, 0], r * 1.12, 0.34, 0.95); column(g, [0, 0], r, 0.94, 11.85, 2.0, { n: 20, drum: 1.35 }); abacus(g, [0, 0], 2.0, 13.85); slab(g, [-0.2, 17, 0], [2.4, 5.4, 2.0], { c: 0.8 });
      // the rough pier beside it, course by course
      times(21, (i) => { const h = 0.98, y = -4.6 + i * h, q = -1.38 + g.R(-0.06, 0.06), k = i % 2; slab(g, [q - 0.75, y + h / 2, 0.28 + g.R(-0.04, 0.04)], [k ? 1.9 : 2.3, h - 0.03, 1.5], { bevel: 0.1, c: g.R(0.72, 0.92), T: 3 }); slab(g, [q - 2.6, y + h / 2, 0.3], [k ? 1.8 : 1.4, h - 0.03, 1.5], { bevel: 0.1, c: g.R(0.7, 0.9), T: 3 }); });
    });
    // the shafts that rise from the first pier into the vault
    { const deep = 21.2, up3 = (L) => curve(L.map(([u, v]) => { const [x, z] = px(u, deep); return [x, row(v, deep), z]; }), 3), away = unit([-0.61, 0, -0.79]); for (const [L, k] of [[[[338, 196], [335, 120], [326, 40], [312, -40], [290, -110]], 1.05], [[[378, 200], [384, 120], [394, 40], [412, -40], [440, -110]], 1.0], [[[416, 200], [424, 120], [441, 40], [468, -30], [512, -100]], 0.95]]) rib(g, up3(L), k, () => away, { per: 4, c: 0.95 }); { const [x, z] = px(372, deep + 1.1); g.at({ p: [x, 0, z], r: [0, 0.65, 0] }, () => g.box([0, 17.4, 0], [3.1, 7, 0.8], { ...D, T: 7, c: 0.4 })); } }
    // over the door beside it: the gallery, dark behind its columns
    on(g, [-17.1, 12.0], [-13.4, 20.4], (w) => { stack(g, [w.L / 2, 1.9], [w.L + 1.5, 0.9], 13.8, 22.5, { h: 1.3, len: 2.4, lo: 0.42, hi: 0.6, sides: '-z' }); g.box([w.L / 2, 13.9, 1.0], [w.L + 1, 0.4, 2.2], { ...D, T: 8, c: 0.6 }); for (const u of [243, 322]) { const [q] = w.at(u, 40); foot(g, [q, 0.75], 0.34, 14.1, 0.7); column(g, [q, 0.75], 0.32, 14.55, 18.4, 0.9, { n: 11, plain: true }); } });
  };
  // the side of the passage behind the first door
  const passage = (g) => { on(g, [-17.1, 13.9], [-23.1, 16.5], (w) => { bond(g, { y0: 0, y1: 11.8, h: 0.8, len: 1.35, wild: 0.04, lo: 0.6, hi: 0.82, spans: () => [[0, w.L]], at: (x, y) => [[x, y, 0], [0, 0, -1]] }); g.box([w.L / 2, 5.9, 0.35], [w.L, 11.8, 0.6], { ...D, T: 7, c: 0.42 }); slab(g, [w.L / 2, 8.0, -0.12], [w.L, 0.3, 0.5], { cuts: 4 }); }); on(g, [-14.7, 19.4], [-20.7, 22.0], (w) => { bond(g, { y0: 0, y1: 11.8, h: 0.8, len: 1.35, wild: 0.04, lo: 0.6, hi: 0.82, spans: () => [[0, w.L]], at: (x, y) => [[x, y, 0], [0, 0, 1]] }); bond(g, { y0: -2, y1: 11.8, h: 0.8, len: 1.35, wild: 0.04, lo: 0.6, hi: 0.82, spans: () => [[0, w.L]], at: (x, y) => [[x, y, -0.8], [0, 0, -1]] }); g.box([w.L / 2, 5.9, -0.4], [w.L, 11.8, 0.7], { ...D, T: 7, c: 0.42 }); }); };
  // the ledge under the balustrades, and the broken end of the floor
  const ledge = (g) => {
    const E = [[-8.6, 22.7], [-4.15, 19.65], [2.05, 20.35], [4.7, 19.55]]; for (let i = 1; i < E.length; i++) on(g, E[i - 1], E[i], (w) => { const L = w.L; for (const [y, h, d, c] of [[-0.12, 0.26, 0.45, 1], [-0.36, 0.22, 0.32, 0.9], [-0.98, 1.04, 0.12, 0.72], [-1.6, 0.24, 0.4, 0.86], [-1.84, 0.24, 0.26, 0.8]]) slab(g, [L / 2, y, d / 2 - 0.7], [L + (i === 2 ? 0.3 : 0.1), h, d + 1.4], { cuts: max(2, Math.round(L / 2.5)), bevel: 0.05, skip: '-z-y', c }); bond(g, { y0: -12, y1: -1.95, h: 1.7, len: 3, lo: 0.5, hi: 0.72, spans: () => [[-0.1, L + 0.1]], at: (x, y) => [[x, y, 0.0], [0, 0, 1]] }); g.box([L / 2, -9, -0.5], [L, 14, 0.8], { ...D, T: 7, c: 0.3 }); });
    // blocks that hang over the break, by the pixel of their middle, and how large they are
    for (const [u, v, w, h, d, a, y] of [[1700, 1318, 1.5, 0.5, 1.3, 0.35, -0.2], [1672, 1296, 1.0, 0.36, 0.8, 0.2, -0.05], [1748, 1262, 1.2, 0.42, 0.9, 0.5, -0.12], [1800, 1236, 1.1, 0.4, 0.9, 0.3, -0.1], [1885, 1212, 1.35, 0.6, 1.0, 0.62, -0.18], [1838, 1204, 0.9, 0.36, 0.8, 0.7, -0.1], [1790, 1296, 1.0, 0.5, 0.9, 0.8, -0.55], [1850, 1262, 1.1, 0.6, 1.0, 0.4, -0.75], [1735, 1372, 1.6, 0.7, 1.3, 0.3, -0.85], [1800, 1355, 1.4, 0.8, 1.2, 0.6, -1.4], [1880, 1310, 1.6, 0.9, 1.3, 0.7, -1.6]]) { const [x, z] = F(u, v, y); g.at({ p: [x, y, z], r: [g.R(-0.06, 0.06), a, g.R(-0.06, 0.06)] }, () => slab(g, [0, -h / 2, 0], [w, h, d], { bevel: 0.09, c: g.R(0.72, 0.95), T: 3 })); }
    // and the rock under it, block by block
    for (let j = 0; j < 7; j++) for (let i = 0; i < 6; i++) { const t = (i + 0.5 + g.R(-0.3, 0.3)) / 6, y = -0.75 - j * 0.95 + g.R(-0.2, 0.2), o = 0.35 - j * 0.16 + g.R(-0.25, 0.25), w = g.R(1.1, 1.9); g.at({ p: [mix(4.6, 8.7 - j * 0.28, t) + 0.6 * o, y, mix(19.6, 16.0, t) + 0.78 * o], r: [g.R(-0.22, 0.22), g.R(-0.9, 0.9) - 0.6, g.R(-0.2, 0.2)] }, () => slab(g, [0, 0, 0], [w, g.R(0.7, 1.15), g.R(1.0, 1.7)], { bevel: 0.16, skip: '-z', c: g.R(0.5, 0.75) * (1 - j * 0.05), T: 3 })); }
    // what is left of the rail before the second post, and one baluster broken off
    { const q = (t) => [mix(-4.1, 2.0, t), mix(19.4, 20.2, t)], a = -0.13; for (const [t, w, y] of [[0.878, 0.66, 1.27], [0.845, 1.05, 0.13]]) { const [x, z] = q(t); g.at({ p: [x, y, z], r: [0, a, 0] }, () => slab(g, [0, 0, 0], [w, 0.26, 0.62], { bevel: 0.05 })); } for (const [t, h] of [[0.885, 1.14], [0.775, 0.62]]) { const [x, z] = q(t); g.at({ p: [x, 0, z] }, () => g.lathe([...[[0.15, 0.24], [0.14, 0.32], [0.08, 0.38], [0.17, 0.56], [0.16, 0.66], [0.09, 0.88], [0.07, 0.95], [0.12, 1.02], [0.13, 1.14]].filter(([, y]) => y <= h + 0.05), [0, h + 0.03]], { n: 11, ...D })); } }
    // the posts of the balustrades: a foot, a panelled block and a low point on top
    for (const [x, z, a, k = 1] of [[-4.1, 19.4, 0.12], [2.0, 20.2, -0.25], [9.5, 15.7, 0.5], [13.2, 9.8, 0.35], [14.6, 3.3, 0.75], [21.0, -1.1, 0.98], [28.6, -6.2, 0.98], [23.8, -17, 0.2]]) g.at({ p: [x, 0, z], r: [0, a, 0], s: k }, () => { slab(g, [0, 0.15, 0], [1.02, 0.3, 1.02], { bevel: 0.05 }); slab(g, [0, 0.37, 0], [0.9, 0.14, 0.9], { bevel: 0.04 }); slab(g, [0, 0.95, 0], [0.76, 1.06, 0.76], { bevel: 0.03, c: 0.9 }); times(4, (i) => g.at({ r: [0, (i * PI) / 2, 0] }, () => { for (const [u, v, w, h] of [[0, 1.36, 0.6, 0.07], [0, 0.55, 0.6, 0.07], [-0.27, 0.955, 0.07, 0.8], [0.27, 0.955, 0.07, 0.8]]) slab(g, [u, v, 0.39], [w, h, 0.05], { bevel: 0, c: 1.05, skip: '-z' }); })); slab(g, [0, 1.52, 0], [0.88, 0.1, 0.88], { bevel: 0.03 }); slab(g, [0, 1.65, 0], [1.06, 0.18, 1.06], { bevel: 0.05, c: 1.05 }); g.at({ r: [0, PI / 4, 0] }, () => g.lathe([[0.72, 1.74], [0.6, 1.8], [0.12, 1.95], [0, 1.96]], { n: 4, ...D, c: 1.08 })); });
    const L = new Lump(77); for (let i = 0; i < 34; i++) { const t = L.R(), y = -1.2 - 13 * t ** 1.2, k = L.R(), a = [mix(3.6, 9.0, k), mix(19.0, 15.2, k)]; L.slab([a[0] - 0.9 * t + L.R(-0.3, 0.3), y, a[1] - 1.4 - 1.6 * t + L.R(-0.5, 0.6)], [L.R(1.4, 2.8), L.R(1.2, 2.4), L.R(1.8, 3)], 0.12, 0.16); } L.cast(g, { cell: 0.3, tris: 1700, tile: 'stone', T: 3, look: (p, n) => { const k = 0.34 + 0.3 * max(0, n[1]); return [k, k * 0.98, k * 0.98]; } });
    // the wall under the edge on the right, from the break to the way out
    const R = [[9.5, 15.95], [11.85, 13.05], [13.35, 10.0], [14.8, 3.6]]; for (let i = 1; i < 4; i++) on(g, R[i - 1], R[i], (w) => { cornice(g, -0.1, w.L + 0.1, 0.02, 0.1, 0.5); bond(g, { y0: i === 3 ? -9 : -2.6, y1: -0.7, h: i === 3 ? 1.7 : 0.95, len: 3, lo: 0.55, hi: 0.78, spans: () => [[-0.2, w.L + 0.2]], at: (x, y) => [[x, y, 0.1], [0, 0, 1]] }); g.box([w.L / 2, i === 3 ? -5 : -1.5, -0.55], [w.L, i === 3 ? 9 : 2.4, 1.1], { ...D, T: 7, c: 0.35 }); });
  };
  make('halls', 'hallTaperCourt', (g) => { window(g); flank(g); half(g); corner(g); }, { ...up, reach: 1.0 });
  make('halls', 'hallTaperCourt', (g) => { flyers(g); under(g); passage(g); ledge(g); grime(g, ([, y]) => (y < -3 ? 0.3 * clamp((-3 - y) / 8) : 0)); }, { ...up, reach: 1.0, part: 'edge' });
  make('halls', 'hallTaperCourt', (g) => wax(g), { part: 'wax', deep: 0, origin: 'base' });
}

/* ---------- wax that has run and set, where the painting shows it ---------- */
function wax(g) {
  const look = (k) => (p, n) => ivory(p, n).map((v, i) => v * k * [1, 0.98, 0.94][i]), cast = (L, tris, cell, k = 0.8) => L.P.length && L.cast(g, { cell, tris: Math.round(tris * 0.4), T: 1.8, look: look(k) });
  const W0 = 1.02, tint = (k) => [W0 * k, 0.92 * W0 * k, 0.76 * W0 * k];
  // icicles from [x, y, z]: down by l; broad where they leave the edge, then thin, with a drop at the end
  const thread = (x, y, z, l, r, k = 1, n = 6) => { const m = n < 5 ? 5 : max(5, min(8, Math.ceil(l / 0.35) + 3)), s = g.R(-0.035, 0.035) * l, w = g.R(6), T = times(m + 1, (i) => (i / m) ** 1.25); g.tube(T.map((t) => [x + s * t + 0.012 * sin(w + t * 7) * min(1, l), y - l * t, z - s * t * 0.3]), (f) => { const t = f ** 1.25; return t > 0.995 ? 0.004 : r * (0.34 + 0.5 * (1 - t) ** 0.9 + 0.1 * sin(w + t * 9)) + min(0.07, r * 1.1) * Math.exp((-t * l) / 0.2) + (t > 0.9 && t < 0.99 ? r * 0.06 : 0) * 1; }, { n, tile: 'wax', T: 0.9, c: tint(k) }); };
  const drop = (L, [x, y, z], l, r) => thread(x, y, z, l, r, L.dark ?? 0.8);
  // A sheet of it over an edge from a to b at height y, how far it comes down told by the rows of the painting: [u, row, how thick]
  const curtain = (L, a, b, y, deep, D, { out = 0.12, thick = 0.09, lip = 0.3, k = 0.8, top = 1 } = {}) => {
    const w = wallOf(a, b), n = [-w.d[1], w.d[0]], S = D.map(([u, v, r]) => { const [s, h] = w.at(u, v); return [s, max(0.12, y - h), r]; }), lo = min(...S.map((q) => q[0])) - 0.26, hi = max(...S.map((q) => q[0])) + 0.26, P = (s, h, e = 0) => [a[0] + w.d[0] * s + n[0] * e, h, a[1] + w.d[1] * s + n[1] * e], m = max(8, Math.round((hi - lo) / 0.07)), ph = g.R(6);
    const extra = S.flatMap(([s, l, r]) => times(r > 0.075 ? 1 : 0, () => [s + (g.R(1) < 0.5 ? 1 : -1) * g.R(0.12, 0.26), l * g.R(0.15, 0.5), r * 0.5])).filter(([, l]) => l > 0.1), all = [...S, ...extra], end = (s) => clamp(min(s - lo, hi - s) / 0.3) ** 0.6;
    const fall = (s) => { let d = lip * (0.35 + 0.2 * sin(s * 7 + ph)); for (const [q, l, r] of all) d += min(l * 0.4, 0.1 + r * 1.3) * Math.exp(-(((s - q) / (0.035 + r * 0.7)) ** 2)); return d * end(s); };
    skin(g, 7, m + 1, (i, j) => { const s = mix(lo, hi, j / m), f = end(s), d = fall(s), bulge = 0.02 * sin(s * 23 + ph) + 0.015 * sin(s * 41), back = -deep * (0.6 + 0.26 * sin(s * 3.1 + ph) + 0.07 * sin(s * 7)) * f; return [P(s, y + 0.006, back), P(s, y + thick * 0.5 * f + 0.01, back * 0.6), P(s, y + (thick * 0.7 + bulge) * f + 0.01, back * 0.15), P(s, y + thick * 0.2 * f, out * 0.75), P(s, y - 0.06 * f, out + bulge), P(s, y - 0.06 - d * 0.6, out + bulge), P(s, y - 0.06 - d, out - 0.015)][i]; }, { tile: 'wax', T: 0.9, c: (i) => tint(k * [0.9, 1.08, 1.14, 1.12, 1, 0.9, 0.84][i] * (i < 4 ? top : 1)), out: (p, i) => (i < 3 ? [n[0] * 0.2, 1, n[1] * 0.2] : [n[0], 0.35, n[1]]) });
    all.forEach(([s, l, r], i) => { const e = P(s, y - 0.1, out + r * 0.2); thread(e[0], e[1], e[2], l, r * (r > 0.12 ? 0.62 : 0.8), k * 0.92, i < S.length ? 6 : 4); });
  };
  const RL = [-7.85, 22.2], RA = [-4.1, 19.4], RB = [2.0, 20.2], TOP = 1.4;
  { // the balustrade in front
    let L = new Lump(701); curtain(L, RA, RB, TOP, 0.42, [[1004, 1300, 0.1], [1022, 1240, 0.08], [1044, 1205, 0.07], [1060, 1310, 0.13], [1083, 1232, 0.07], [1106, 1310, 0.12], [1124, 1210, 0.06]], { lip: 0.12, k: 0.5, out: 0.3 }); for (const [u, v, a, b] of [[1010, 1300, 0.26, 0.3], [1060, 1310, 0.4, 0.34], [1110, 1308, 0.36, 0.32], [1150, 1300, 0.2, 0.22]]) { const [x, z] = F(u, v, 0.02); L.blob([x, 0.05, z], [a, 0.1, b], 0.16); } cast(L, 2600, 0.07, 0.4);
    const E0 = [-4.15, 20.12], E1 = [2.2, 20.82]; L = new Lump(702); curtain(L, E0, E1, 0.03, 0.8, [[996, 1395, 0.1], [1012, 1440, 0.12], [1040, 1500, 0.2], [1062, 1520, 0.22], [1088, 1470, 0.18], [1112, 1500, 0.16], [1134, 1470, 0.13], [1156, 1370, 0.09]], { top: 0.5, lip: 0.24, k: 0.62, out: 0.24, thick: 0.07 }); curtain(L, E0, E1, 0.03, 0.7, [[1284, 1500, 0.16], [1304, 1540, 0.2], [1326, 1520, 0.17], [1346, 1400, 0.1], [1392, 1425, 0.1], [1410, 1350, 0.06]], { top: 0.5, lip: 0.24, k: 0.62, out: 0.24, thick: 0.07 }); cast(L, 3000, 0.08, 0.2);
    L = new Lump(703); curtain(L, RL, RA, TOP, 0.34, [[388, 1376, 0.07], [420, 1340, 0.06], [447, 1362, 0.08], [470, 1330, 0.05], [488, 1356, 0.06], [508, 1370, 0.07], [524, 1310, 0.05]], { lip: 0.12, k: 0.4, out: 0.24, thick: 0.05 }); curtain(L, RL, RA, TOP, 0.42, [[712, 1318, 0.09], [736, 1326, 0.11], [756, 1330, 0.12], [775, 1310, 0.09], [788, 1238, 0.06]], { lip: 0.12, k: 0.4, out: 0.28, thick: 0.08 }); for (const [u, v, a, b] of [[690, 1322, 0.34, 0.24], [745, 1326, 0.4, 0.3], [800, 1318, 0.3, 0.24]]) { const [x, z] = F(u, v, 0.02); L.blob([x, 0.05, z], [a, 0.1, b], 0.16); } cast(L, 2400, 0.07, 0.3);
    L = new Lump(704); curtain(L, [-8.4, 23.1], [-4.2, 20.12], 0.03, 0.8, [[652, 1348, 0.05], [706, 1428, 0.1], [728, 1392, 0.08], [752, 1500, 0.2], [776, 1470, 0.14], [800, 1420, 0.09], [820, 1436, 0.08]], { top: 0.5, lip: 0.24, k: 0.55, out: 0.24, thick: 0.07 }); cast(L, 1700, 0.08, 0.2);
    L = new Lump(705); curtain(L, [2.2, 20.75], [4.8, 19.85], 0.02, 0.9, [[1552, 1380, 0.09], [1574, 1432, 0.13], [1594, 1470, 0.17], [1618, 1500, 0.19], [1640, 1400, 0.1], [1660, 1420, 0.11], [1676, 1352, 0.08]], { top: 0.5, lip: 0.24, k: 0.55, out: 0.26, thick: 0.09 }); cast(L, 1900, 0.08, 0.2);
  }
  { // over the right-hand edge
    let L = new Lump(711); const A = [7.95, 17.65], B = [10.9, 15.5]; curtain(L, A, B, 0.03, 1.1, [[1882, 1190, 0.08], [1928, 1220, 0.12], [1950, 1280, 0.16], [1972, 1400, 0.24], [1992, 1500, 0.26], [2010, 1460, 0.24], [2028, 1380, 0.2], [2040, 1290, 0.16]], { lip: 0.2, k: 0.42, out: 0.2, thick: 0.13 }); for (const [u, v, a, b] of [[1905, 1138, 0.6, 0.34], [1955, 1144, 0.6, 0.4], [2000, 1140, 0.5, 0.4]]) { const [x, z] = F(u, v); L.blob([x, 0.04, z], [a, 0.12, b], 0.2); } cast(L, 3000, 0.09, 0.45);
    L = new Lump(712); L.dark = 0.3; for (const [x, z, l, r] of [[11.1, 13.75, 0.9, 0.09], [11.3, 13.5, 1.5, 0.12], [11.5, 13.25, 2.4, 0.15], [11.65, 13.0, 2.9, 0.14], [11.85, 12.6, 1.7, 0.11], [12.05, 12.2, 1.0, 0.09]]) { L.blob([x - 0.12, TOP, z - 0.1], [0.34, 0.11, 0.34], 0.18); drop(L, [x + 0.12, TOP, z + 0.12], l, r); } curtain(L, [13.45, 9.8], [14.8, 3.4], TOP, 0.4, [[1932, 902, 0.08], [1944, 926, 0.08], [1958, 916, 0.07], [1974, 936, 0.07], [1988, 916, 0.06]], { lip: 0.2, k: 0.42, out: -0.26, thick: 0.08 }); cast(L, 2200, 0.09, 0.3);
    L = new Lump(713); curtain(L, [14.6, 3.1], [28.6, -6.2], TOP * 1.0, 0.44, [[2084, 850, 0.12], [2098, 870, 0.15], [2112, 866, 0.15], [2126, 860, 0.14], [2140, 852, 0.12], [2152, 846, 0.12], [2166, 836, 0.1]], { lip: 0.15, k: 0.34, out: 0.4, thick: 0.1 }); curtain(L, [14.7, 3.9], [28.9, -5.4], 0.05, 0.6, [[2086, 930, 0.16], [2098, 960, 0.2], [2110, 1005, 0.26], [2122, 950, 0.2], [2134, 910, 0.15], [2164, 906, 0.14], [2172, 880, 0.1]], { lip: 0.15, k: 0.34, out: 0.3, thick: 0.1 }); cast(L, 2600, 0.12, 0.3);
  }
  { // the middle: it has come down the steps on three sides
    const st = (r) => (r > 6.6 ? 0 : r > 6.03 ? 0.215 : r > 5.45 ? 0.43 : r > 4.9 ? 0.645 : 0.86), C = [0, 4.7], at = (a, r, h = 0) => [C[0] + sin(a) * r, st(r) + h, C[1] + cos(a) * r];
    const E = [[3.75, 4.9, 0.86], [4.9, 5.45, 0.645], [5.45, 6.03, 0.43], [6.03, 6.6, 0.215]], on3 = (a, r, h) => [C[0] + sin(a) * r, h, C[1] + cos(a) * r];
    // full: how much of the riser is under it, 0 to 1; on each step from angle a0 to a1
    const spill = (A, full, k, step = 0.05) => E.forEach(([r0, r1, h], q) => { const [a0, a1] = A[q], m = Math.round(((a1 - a0) * r1) / step), D = []; let s = a0 + 0.02; while (s < a1) { D.push([s, g.R(0.3, 1.2), g.R(0.03, 0.07)]); s += g.R(0.12, 0.34) / r1; } const ph = g.R(6), end = (a) => clamp((min(a - a0, a1 - a) * r1) / 0.35) ** 0.5, F = (a) => { let d = 0.1 + full * 0.9 + 0.12 * sin(a * 31 + ph); for (const [c, l, w] of D) d += l * Math.exp(-((((a - c) * r1) / (w * 1.5)) ** 2)); return min(1, d) * 0.215 * end(a); };
      skin(g, 7, m + 1, (i, j) => { const a = mix(a0, a1, j / m), f = end(a), d = F(a), z = 0.02 * sin(a * 63 + ph) + 0.016 * sin(a * 117), back = mix(r1 - 0.03, r0 + 0.05, f * clamp(0.75 + 0.45 * sin(a * 17 + ph * 2) + full)); return [on3(a, back, h + 0.012), on3(a, mix(back, r1, 0.4), h + 0.03 + 0.02 * f + z * 0.5), on3(a, r1 - 0.07, h + 0.045 + z * 0.5), on3(a, r1 + 0.045, h + 0.012), on3(a, r1 + 0.075 + z, h - 0.045), on3(a, r1 + 0.07 + z, h - 0.03 - d * 0.6), on3(a, r1 + 0.05 + (d > 0.19 ? 0.07 : 0), h - d - 0.002)][i]; }, { tile: 'wax', T: 0.9, c: (i, j) => tint(k * [0.9, 1.05, 1.16, 1.18, 1.02, 0.86, 0.8][i] * (0.94 + 0.1 * sin(j * 1.7))), out: (p, i) => (i < 3 ? [0, 1, 0.1] : [p[0] - C[0], 0.4, p[2] - C[1]]) }); });
    spill([[-0.55, 0.16], [-0.44, 0.13], [-0.4, 0.13], [-0.42, 0.06]], 0.12, 0.42, 0.04); spill([[-1.85, -0.72], [-1.8, -0.88], [-1.75, -1.0], [-1.72, -1.08]], 0.55, 0.25, 0.06); spill([[0.75, 1.85], [0.9, 1.8], [1.0, 1.75], [1.06, 1.7]], 0.55, 0.25, 0.06); let L;
    // mounds on the top, under the candles that stand there
    L = new Lump(724); for (const [u, v, r] of [[1092, 842, 0.6], [1069, 878, 0.62], [1094, 892, 0.5], [1120, 846, 0.45], [1182, 832, 0.5], [1220, 826, 0.4], [1130, 908, 0.5], [1187, 926, 0.55], [1225, 926, 0.4], [1150, 918, 0.45], [1423, 842, 0.62], [1474, 862, 0.66], [1394, 830, 0.42], [1361, 828, 0.36], [1490, 886, 0.6], [1450, 890, 0.5], [1440, 850, 0.4]]) { const [x, z] = F(u, v, 0.86); L.blob([x, 0.88, z], [r, 0.12, r * 0.9], 0.24); }
    // stumps that have melted out of shape
    for (const [u, v, top, w] of [[1092, 841, 756, 22], [1069, 880, 808, 25], [1120, 844, 804, 16], [1094, 894, 836, 22], [1182, 833, 788, 18], [1423, 841, 764, 22], [1474, 863, 804, 24], [1394, 830, 806, 16], [1361, 830, 810, 14], [1219, 826, 808, 12], [1187, 925, 880, 24]]) { const [x, z] = F(u, v, 0.86), k = (EYE[2] - z) / 1210, h = (v - top) * k, r = (w * k) / 2; L.run([[x, 0.86, z], [x, 0.86 + h * 0.5, z], [x + r * 0.1, 0.86 + h - r * 0.6, z]], (t) => r * mix(1.25, 0.92, t), 0.1); times(6, (i) => { const a = (i / 6) * TAU + 0.4, l = h * L.R(0.4, 0.95); thread(x + sin(a) * r * 0.98, 0.86 + h * 0.94, z + cos(a) * r * 0.98, l, r * 0.3, 0.85, 4); }); } cast(L, 6000, 0.075, 0.9);
  }
  { // the saints' stands, the string and the sill of the light: [a and b of the edge, its height, how deep, the drops]
    const string = 14.84, W = [[-16.84, 9], [-16.84, -5]].map(([x, z]) => [x + 0.02, z]); let L = new Lump(731); curtain(L, W[0], W[1], string, 0.5, [[608, 322, 0.12], [620, 340, 0.14], [634, 398, 0.2], [646, 345, 0.12], [654, 356, 0.12]], { k: 0.55, out: 0.12, thick: 0.1 }); curtain(L, W[0], W[1], string, 0.5, [[460, 290, 0.1], [468, 314, 0.13], [480, 282, 0.1]], { k: 0.55, out: 0.12, thick: 0.1 }); cast(L, 1700, 0.11, 0.5);
    L = new Lump(732); const S = wallOf(P3, P4), n = [S.d[1], -S.d[0]], q = (p, e) => [p[0] + n[0] * e, p[1] + n[1] * e], f = [q(P3, 0.85), q(P4, 0.85)]; curtain(L, ...f, string, 0.6, [[1262, 398, 0.1], [1274, 408, 0.14], [1288, 414, 0.14], [1300, 392, 0.1]], { k: 0.5, out: 0.12, thick: 0.1 }); curtain(L, ...f, string, 0.6, [[1438, 396, 0.12], [1450, 410, 0.15], [1461, 470, 0.22], [1474, 400, 0.14], [1486, 408, 0.13]], { k: 0.5, out: 0.12, thick: 0.1 }); cast(L, 1900, 0.12, 0.5);
    L = new Lump(733); curtain(L, q(P3, -0.55), q(P4, -0.55), 2.48, 0.8, [[1412, 730, 0.1], [1424, 752, 0.13], [1436, 742, 0.12], [1450, 756, 0.13], [1464, 734, 0.12], [1478, 746, 0.11]], { k: 0.55, out: 0.1, thick: 0.1 }); const [sx] = px(1686, 43.2); curtain(L, [sx - 1.5, -10.8], [sx + 1.5, -10.8], 3.1, 0.7, [[1662, 730, 0.09], [1672, 738, 0.1], [1682, 724, 0.1], [1690, 740, 0.12], [1698, 728, 0.08]], { k: 0.55, out: 0.08, thick: 0.1 }); cast(L, 2000, 0.11, 0.5);
    L = new Lump(734); curtain(L, [-15.5, 9], [-15.5, -5], 2.36, 0.9, [[634, 802, 0.09], [648, 822, 0.13], [662, 800, 0.11], [676, 836, 0.14], [690, 806, 0.1]], { k: 0.5, out: 0.1, thick: 0.1 }); curtain(L, [-15.5, 9], [-15.5, -5], 2.36, 0.9, [[504, 850, 0.09], [518, 876, 0.13], [530, 858, 0.11], [540, 838, 0.09]], { k: 0.5, out: 0.1, thick: 0.1 }); cast(L, 2000, 0.09, 0.5);
    L = new Lump(735); { const [x, z] = px(252, 14.2); curtain(L, [-13.0, 19.5], [-16.6, 11.2], 14.1, 0.4, [[250, 190, 0.07], [264, 170, 0.07], [278, 180, 0.08], [289, 258, 0.12]], { k: 0.5, out: 0.08, thick: 0.06 }); } cast(L, 700, 0.07, 0.5);
  }
}
