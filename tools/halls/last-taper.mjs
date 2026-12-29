// The Last Taper (stages/03): what is left of a round choir under a ribbed vault, open to the sky on one side, and the bronze lotus with the one
// great candle that still burns. Sizes are measured from the painting, in metres.
import { MeshoptSimplifier } from 'meshoptimizer';
import { PI, TAU, abs, add, cos, cross, curve, dot, hypot, max, min, mix, sin, spiral, sub, unit } from '../propkit.mjs';
import { Lump, SQUARE, both, candle, chain, clamp, plate, pointed, rivet, round, skin, socket, sweep, times, voussoirs } from '../propkit2.mjs';
import { bond, grime, ivory, mould, saint, slab, stack, warm } from '../props_lamps9.mjs';
import { BZ, D, IR } from '../props_halls1.mjs';

const { sqrt, atan2, sign, exp } = Math;
const o = { reach: 1.1, deep: 0.42, rays: 10, origin: 'base' }, up = { ...o, ground: false }, seat = { part: 'wax', deep: 0, origin: 'base' };
const iron = { ...IR, c: 0.42 }, bz = { ...BZ, c: [1.0, 0.86, 0.6], T: 6 };
const BACK = -0.3; // the bowl stands this much behind the middle of its steps
const rod = (g, P, r, n = 5, m = iron) => g.tube(P, r, { n, ...m });

/* ---------- the painting ---------- */
const EYE = [-0.05, 7.2, 31.8], px = (u, d) => [EYE[0] + ((u - 1288) * d) / 1210, EYE[2] - d], row = (v, d) => EYE[1] - ((v - 596) * d) / 1210, F = (u, v, y = 0) => px(u, (1210 * (EYE[1] - y)) / (v - 596));
// an upright plane from a to b: a pixel on it is [metres along it, height]
const wallOf = (a, b) => { const L = hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  return { L, d, yaw: atan2(-d[1], d[0]), at: (u, v) => { const k = (u - 1288) / 1210, s = (EYE[0] + k * (EYE[2] - a[1]) - a[0]) / (d[0] + k * d[1]);
      return [s, row(v, EYE[2] - a[1] - d[1] * s)]; } }; };
// puts work on that plane: x along it, z out of it to the right-hand side of the way from a to b, seen from above
const on = (g, a, b, work) => { const w = wallOf(a, b); g.at({ p: [a[0], 0, a[1]], r: [0, w.yaw, 0] }, () => work(w)); };

/* ---------- pieces ---------- */
// Leaves round a bell, in two rows: each with a rib, two furrows and toothed sides, its tip curled outwards. m0: how many in a row, fine: seen from near by
const leaves = (g, r, a, H, m0 = 8, fine = false) => { const P = fine ? 14 : 8, Q = fine ? 10 : 6; for (const [h1, off, big] of [[0.95, 0.5, 1], [0.6, 0, 1.12]]) times(m0, (i) => g.at({ r: [0, ((i + off) / m0) * TAU, 0] }, () => { const k = g.R(0.94, 1.06) * (fine ? 1.4 : 1), w = ((r * PI) / m0) * 1.12 * big;
    skin(g, P + 1, Q + 1, (p, q) => { const v = p / P, u = q / (Q / 2) - 1, c = clamp((v - 0.72) / 0.28), curl = c * PI * 0.95, R0 = r * (1.06 + 0.1 * v + 0.34 * max(0, v - 0.3) ** 1.6 * 2), W = w * (0.72 + 0.42 * sin(PI * min(1, v * 1.15)) - 0.55 * c * c) * (1 - (fine ? 0.3 : 0.16) * abs(sin(v * PI * (fine ? 4 : 3))) ** 2);
      const rib = 0.05 * cos(u * PI * 2.5) + 0.05 * (1 - abs(u)), y = a + H * h1 * (min(v, 0.72) / 0.8 + 0.115 * sin(curl)), R = R0 + r * (0.2 * (1 - cos(curl)) * 0.75 + rib * (1 - 0.6 * c) - 0.13 * u * u);
      return [sin((u * W) / r / 1.15) * R, y, cos((u * W) / r / 1.15) * R];
    }, { ...D, T: 3, c: (p, q) => { const u = q / (Q / 2) - 1, v = p / P; return k * (0.74 + 0.3 * cos(u * PI * 2.5) + 0.2 * (1 - abs(u))) * mix(0.55, 1.35, v) * (abs(u) > 0.95 ? 0.6 : 1); }, out: () => [0, 0.2, 1] }); })); };
// at the corners two bands that end in a scroll under the slab
const volutes = (g, r, y, fine = false) => times(4, (i) => g.at({ r: [0, PI / 4 + (i / 4) * TAU - PI / 2, 0], p: [0, y, 0] }, () => { const n = fine ? 30 : 13, S = r * (fine ? 0.42 : 0.36), X = r * 1.5;
    const P = times(n, (k) => { const t = k / (n - 1); if (t < 0.25) { const q = t / 0.25; return [mix(r * 1.02, X, q), mix(-r * 0.6, S, q ** 0.6), 0]; } const f = (t - 0.25) / 0.75, a = PI / 2 - f * TAU * 1.5, R = S * (1 - 0.8 * f); return [X + cos(a) * R, sin(a) * R, 0]; });
    for (const s of fine ? [-1, 0, 1] : [0]) rod(g, P.map(([a, b]) => [a, b, s * r * 0.09]), r * (fine ? 0.055 : 0.085), fine ? 6 : 4, { ...D, T: 3, c: s ? 1.3 : 0.9 });
    g.at({ p: [X, 0, 0], r: [PI / 2, 0, 0] }, () => g.lathe([[0, -r * 0.09], [S * 0.92, -r * 0.09], [S * 0.92, r * 0.09], [0, r * 0.09]], { n: fine ? 16 : 8, ...D, c: 0.45 })); }));
// a round shaft in drums under a head of leaves. y0: where the shaft begins, y1: where its head does
const column = (g, [x, z], r, y0, y1, head, { n = 14, drum = 1.7, lean = 0, plain = false, fine = false } = {}) => {
  const k = max(1, Math.round((y1 - y0) / drum)), h = (y1 - y0) / k, X = (y) => x + lean * (y - y0);
  times(k, (i) => { const y = y0 + i * h, t = g.R(0.86, 1.02);
    g.at({ p: [X(y + h / 2), 0, z], r: [0, g.R(TAU), 0] }, () => { g.lathe([[r * 0.965, y + 0.01], [r, y + 0.05], [r, y + 0.05], [r, y + h - 0.05], [r, y + h - 0.05], [r * 0.965, y + h - 0.01]], { n, ...D, T: 3.4, c: [t, t * 0.96, t * 0.9] });
    }); });
  g.at({ p: [x, 0, z] }, () => g.lathe([[r * 0.955, y0], [r * 0.955, y0 + 0.03]], { n, ...D, c: 0.5 }));
  g.at({ p: [X(y1), 0, z] }, () => { g.lathe([[r, y1 - 0.02], [r * 1.16, y1 + 0.05 * r], [r * 1.2, y1 + 0.18 * r], [r * 1.12, y1 + 0.3 * r], [r, y1 + 0.34 * r]], { n, ...D });
    const a = y1 + 0.32 * r, H = head - 0.32 * r; g.lathe([[r, a], [r * 0.98, a + H * 0.35], [r * 1.08, a + H * 0.7], [r * 1.4, a + H]], { n, ...D, c: 0.4 });
    leaves(g, r, a, H, plain || fine ? 6 : 8, fine); if (!plain) volutes(g, r, a + H * 0.74, fine); });
};
const foot = (g, [x, z], r, y0, k = 1) => g.at({ p: [x, y0, z] }, () => g.lathe([[r * 1.5, 0], [r * 1.52, 0.14 * k], [r * 1.36, 0.26 * k], [r * 1.18, 0.32 * k], [r * 1.26, 0.44 * k], [r * 1.18, 0.56 * k], [r, 0.62 * k]], { n: 16, ...D, T: 2 }));
// a square stand under a column: a step, a block and a moulding
const stand = (g, [x, z], w, y0, h, d = w) => { slab(g, [x, y0 + 0.16, z], [w + 0.44, 0.32, d + 0.44], { bevel: 0.05 });
  slab(g, [x, y0 + 0.4, z], [w + 0.2, 0.18, d + 0.2], { bevel: 0.05 }); slab(g, [x, y0 + h / 2 + 0.1, z], [w, h - 0.5, d], { bevel: 0.03, c: 0.94 });
  slab(g, [x, y0 + h - 0.24, z], [w + 0.14, 0.14, d + 0.14], { bevel: 0.03 }); slab(g, [x, y0 + h - 0.09, z], [w + 0.34, 0.18, d + 0.34], { bevel: 0.05, c: 1.04 }); };
const abacus = (g, [x, z], w, y, d = w, h = 0.6) => { slab(g, [x, y + h * 0.18, z], [w, h * 0.36, d], { bevel: 0.05 });
  slab(g, [x, y + h * 0.5, z], [w + 0.2, h * 0.3, d + 0.2], { bevel: 0.05 }); slab(g, [x, y + h * 0.83, z], [w + 0.42, h * 0.34, d + 0.42], { bevel: 0.05, c: 1.05 }); };
// a string of mouldings along x, from y down
const cornice = (g, x0, x1, y, z, k = 1) => { const W = x1 - x0, X = (x0 + x1) / 2, n = max(1, Math.round(W / 3.1));
  for (const [e, h, f] of [[0.62, 0.2, 0], [0.44, 0.16, 0.2], [0.3, 0.12, 0.36], [0.14, 0.2, 0.48], [0.26, 0.1, 0.68]]) slab(g, [X, y - (f + h / 2) * k, z + (e * k) / 2 - 0.2], [W, h * k, e * k + 0.4], { cuts: n, bevel: 0.03, skip: '-z', c: g.R(0.94, 1.04) });
};
// the profile of a rib: a roll between two fillets. y: away from the room
const ROLL = (k) => [[-0.5, 0.42], [0.5, 0.42], [0.5, 0.08], [0.36, 0], [0.36, -0.14], [0.2, -0.24], [0.17, -0.44], [0, -0.52], [-0.17, -0.44], [-0.2, -0.24], [-0.36, -0.14], [-0.36, 0], [-0.5, 0.08]].map(([a, b]) => [a * k, b * k]);
// a rib along a curve, stone by stone. out(i): away from the room there
const rib = (g, P, k, out, { per = 3, c = 1 } = {}) => { for (let i = 0; i < P.length - 1; i += per) { const Q = P.slice(i, i + per + 1); if (Q.length < 2) break;
    const e = 0.02 / hypot(...sub(Q.at(-1), Q[0])); Q[0] = Q[0].map((v, j) => mix(v, Q[1][j], e * per));
    sweep(g, Q, ROLL(k), { ...D, T: 2.6, up: (j) => out(i + j), cap: true, c: c * g.R(0.88, 1.04) }); } };
// Courses of stone on the skin between two curves, seen from `eye`; a dark skin behind them and a roof on that
const web = (g, A, B, eye, { h = 0.66, len = 1.15, roof = 0.5, lo = 0.72, hi = 0.96, n = 16, wild = 0.025, jog = 0.13, back = 0.06, dark = 0.42 } = {}) => {
  const at3 = (t, k) => { const a = A(t), b = B(t); return a.map((v, i) => mix(v, b[i], k)); }, S = [0];
  for (let i = 1; i <= 40; i++) S.push(S[i - 1] + hypot(...sub(at3(i / 40, 0.5), at3((i - 1) / 40, 0.5))));
  const T = (y) => { let i = 1; while (i < 40 && S[i] < y) i++; return (i - 1 + clamp((y - S[i - 1]) / (S[i] - S[i - 1] || 1))) / 40;
  }, wide = (t) => hypot(...sub(B(t), A(t)));
  const N = (t, k) => { const e = 0.01, u = sub(at3(min(1, t + e), k), at3(max(0, t - e), k)), v = sub(at3(t, min(1, k + 0.05)), at3(t, max(0, k - 0.05))), m = unit(cross(u, v)), p = at3(t, k);
    return dot(m, sub(eye, p)) < 0 ? m.map((q) => -q) : m; };
  bond(g, { y0: 0, y1: S[40], h, len, wild, jog, lo, hi, spans: (y) => { const w = wide(T(y)); return w > 0.3 ? [[0, w]] : [];
    }, at: (x, y) => { const t = T(y), w = wide(t) || 1, k = clamp(x / w); return [at3(t, k), N(t, k)]; } });
  // seen from outside it is courses of plain stone too
  if (roof) bond(g, { y0: 0, y1: S[40], h: 1.15, len: 2.4, wild: 0.04, lo: 0.6, hi: 0.85, spans: (y) => { const w = wide(T(y)); return w > 0.5 ? [[0, w]] : []; }, at: (x, y) => { const t = T(y), w = wide(t) || 1, k = clamp(x / w), q = N(t, k); return [add(at3(t, k), q, -roof - 0.02), q.map((v) => -v)]; } });
  for (const [d, s, c] of [[back, 1, dark], ...(roof ? [[roof, -1, 0.5]] : [])]) skin(g, n + 1, 5, (i, j) => { const t = i / n, k = j / 4;
    return add(at3(t, k), N(t, k), -d); }, { tile: 'dressed', T: 5, c, out: (p, i, j) => N(i / n, j / 4).map((v) => v * s) });
};
// The face of a wall with round-headed openings in it. L: [{ x, half, y, spring }], hi(x): how high it goes
const pierced = (g, { x0, x1, y0, y1, L = [], z = 0, face = 1, hi = () => y1, ring = 0.5, h = 0.72, len = 1.2, lo, tone }) => {
  const shut = (q, y) => { if (y < q.y || y > q.spring + q.half + ring) return 0; if (y < q.spring) return q.half; const R = q.half + ring - 0.06, v = y - q.spring;
    return v < R ? sqrt(R * R - v * v) : 0; };
  const spans = (y) => { const O = []; let from = null;
    for (let x = x0; x <= x1 + 0.001; x += 0.05) { const free = hi(x) >= y && !L.some((q) => abs(x - q.x) < shut(q, y)); if (free && from === null) from = x;
      if (!free && from !== null) { O.push([from, x - 0.05]); from = null; } } if (from !== null) O.push([from, x1]); return O.filter(([a, b]) => b - a > 0.15); };
  bond(g, { y0, y1, h, len, wild: 0.03, spans, lo, hi: tone, at: (x, y) => [[x, y, z], [0, 0, face]] });
  // the dark middle of it
  const n = Math.round((x1 - x0) / 0.4);
  times(n, (i) => { const a = mix(x0, x1, i / n), b = mix(x0, x1, (i + 1) / n), m = (a + b) / 2, q = L.filter((e) => abs(m - e.x) < e.half + ring - 0.1), t = min(hi(a), hi(b), y1);
    let y = y0;
    for (const e of [...q].sort((p, r) => p.y - r.y)) { if (e.y > y + 0.05) g.box([m, (y + e.y) / 2, z - face * 0.3], [b - a, e.y - y, 0.5], { ...D, T: 6, bevel: 0, c: 0.5, skip: '+x-x' });
      y = e.spring + sqrt(max(0, (e.half + ring - 0.1) ** 2 - (m - e.x) ** 2));
    } if (t > y + 0.05) g.box([m, (y + t) / 2, z - face * 0.3], [b - a, t - y, 0.5], { ...D, T: 6, bevel: 0, c: 0.5, skip: '+x-x' }); });
};
// two rolls round an arch and the stones between them
const archivolt = (g, x, half, spring, ring, z0, z1, n, { face = 1, T = 2.6 } = {}) => { const A = round(half, spring, 0, PI, x);
  voussoirs(g, A, n, ring, z0, z1, { ...D, bevel: 0.045, gap: 0.012, wild: 0.012, T, segs: 1 });
  for (const [k, w, d] of [[0.1, 0.16, 0.12], [ring * 0.55, 0.13, 0.08], [ring + 0.08, 0.26, 0.24]]) sweep(g, times(15, (i) => { const [a, b, u, v] = A(i / 14);
    return [a + u * k, b + v * k, face > 0 ? z1 + 0.02 : z0 - 0.02]; }), SQUARE(w, d), { ...D, up: [0, 0, 1], cap: false, T: 2.4 }); };
const soot = (g, y0, y1, k = 0.3) => grime(g, ([, y]) => (y < 0.8 ? 0.16 : k * clamp((y - y0) / (y1 - y0))));
const rubble = (g, P, r = 0.35) => { for (const [x, y, z, s] of P) g.at({ p: [x, y, z], r: [g.R(-r, r), g.R(-0.8, 0.8), g.R(-r, r)] }, () => slab(g, [0, 0, 0], [s * g.R(0.8, 1.2), s * g.R(0.45, 0.7), s * g.R(0.7, 1.1)], { bevel: s * 0.09, c: g.R(0.8, 1) }));
};

// the steps of the middle: four rounds of worn stone
// The four steps. Behind the bowl they are a little longer than round, as they are painted (LONG)
const LONG = 1.2;
const dais = (g) => { const from = g.p.length;
  [[6.6, 5.6, 34], [6.03, 5.0, 31], [5.45, 4.4, 28], [4.9, 3.7, 25]].forEach(([r1, r0, n], i) => { for (let j = 0; j < n; j++) { const a0 = ((j + 0.3 * (i % 2)) / n) * TAU, a1 = a0 + TAU / n, q = 0.012 / r1, d = g.R(-0.035, 0.02), R1 = r1 + d, y = 0.215 * (i + 1) + g.R(-0.012, 0.008), arc = (r, m = 3) => times(m + 1, (k) => { const a = mix(a0 + q, a1 - q, k / m);
        return [sin(a) * r, cos(a) * r]; });
      g.at({ r: [-PI / 2, 0, 0] }, () => plate(g, [...arc(R1).map(([x, z]) => [x, -z]), ...arc(r0).reverse().map(([x, z]) => [x, -z])], i ? 0.215 * i - 0.05 : -0.5, y, { ...D, T: 2.6, bevel: 0.045, c: g.R(0.78, 1), noBack: true }));
    } }); for (let i = from + 2; i < g.p.length; i += 3) if (g.p[i] < 0) g.p[i] *= LONG; };

// a face larger than its piece of the sheet would show what lies next to it there
const fit = (g) => { const box = g.box; g.box = function (p, s, o = {}) { const m = max(...s) / (o.cuts > 1 ? o.cuts * 0.6 : 1);
    return box.call(this, p, s, m > (o.T ?? 1.6) * 0.95 ? { ...o, T: m * 1.06 } : o); }; return g; };

// A veiled woman who prays, in weathered stone, 3.2 high before it is scaled. The veil lies over head and shoulders like a cape, her hands are joined
// before her breast, and from her forearms the sleeves hang down on both sides of a gown that falls in long folds
const mourner = (g, seed, place, tris = 9000) => {
  const L = new Lump(seed), sway = (y) => 0.045 * sin(y * 1.3 - 0.4), wide = (y, P) => { let i = 1; while (i < P.length - 1 && P[i][0] < y) i++;
    const [p, q] = [P[i - 1], P[i]], t = clamp((y - p[0]) / (q[0] - p[0])); return mix(p[1], q[1], t * t * (3 - 2 * t)); };
  // a fold: a round back between two narrow valleys
  const fold = (q) => 1 - 2 * (1 - abs(sin(q))) ** 2.2;
  const BODY = [[0, 0.55], [0.1, 0.5], [0.45, 0.39], [1.2, 0.335], [1.75, 0.3], [2.2, 0.34], [2.48, 0.31], [2.68, 0.15], [2.8, 0.1]];
  L.put((x, y, z) => {
    const X = x - sway(y), a = atan2(X, z), rx = wide(y, BODY), rz = rx * 0.78, knee = clamp(1 - hypot(a + 0.45, (y - 1.05) * 0.9) / 0.55), low = clamp((2.2 - y) / 1.4), far = 1 + 0.35 * clamp((0.35 - y) / 0.35);
    const f = 1 + 0.12 * knee + (0.022 + 0.055 * low) * far * (1 - 0.8 * knee) * fold(a * 6 + 0.5 * sin(y * 1.3 + seed) + 0.35 * y);
    return max((hypot(X / rx, z / rz) - f) * rz * 0.7, y - 2.8, -y);
  }, [-0.75, 0, -0.6], [0.75, 2.8, 0.6], 0.05);
  both((s) => {
    const elbow = [s * 0.4, 1.98, 0.1], wrist = [s * 0.075, 2.2, 0.4], low = s > 0 ? 0.92 : 1.16, d = [wrist[0] - elbow[0], wrist[2] - elbow[2]], l = hypot(...d);
    L.run([[s * 0.29, 2.5, 0.0], elbow], (t) => mix(0.13, 0.115, t), 0.08).run([elbow, wrist], (t) => mix(0.11, 0.07, t), 0.05).run([wrist, [s * 0.035, 2.29, 0.43]], 0.045, 0.03);
    // two hands, palm to palm, a little apart at the wrist
    L.put((x, y, z) => { const v = (y - 2.4) / 0.17, w = (z - 0.45 - (y - 2.4) * 0.2) / 0.062; return (hypot((x - s * 0.027) / 0.03, v, w) - 1) * 0.026;
    }, [s * 0.027 - 0.035, 2.2, 0.34], [s * 0.027 + 0.035, 2.6, 0.58], 0.008);
    // the sleeve: cloth that hangs from the forearm, long at the elbow and short at the wrist, in three waves
    L.put((x, y, z) => { const p = [x - elbow[0], z - elbow[2]], t = (p[0] * d[0] + p[1] * d[1]) / l / l, u = clamp(t, -0.15, 0.55), side = ((p[0] * d[1] - p[1] * d[0]) / l) * s, fall = clamp((2 - y) / 1), off = side + 0.05 * fall * sin(u * 24 + y * 1.2 + s) + 0.06 * fall, e = hypot(off, (t - u) * l) - mix(0.1, 0.06, fall), hem = mix(low, 1.78, clamp(u / 0.55) ** 1.2) + 0.1 * abs(sin(u * 7 + 0.6));
      return max(e * 0.75, y - mix(2.0, 2.18, clamp(t)), (hem - y) * 0.8);
    }, [min(elbow[0], wrist[0]) - 0.24, 0.8, -0.1], [max(elbow[0], wrist[0]) + 0.24, 2.22, 0.56], 0.045);
  });
  // the veil: from the crown over the shoulders to a hem above the elbows, open over face and breast
  const VEIL = [[2.02, 0.475], [2.3, 0.43], [2.5, 0.335], [2.66, 0.235], [2.8, 0.19], [2.98, 0.188], [3.08, 0.165], [3.15, 0.115], [3.19, 0.04], [3.22, 0.04]];
  L.put((x, y, z) => { const X = x - 0.02 * clamp((y - 2.5) * 2), Z = z - 0.02, a = atan2(X, Z), rx = wide(y, VEIL), rz = rx * mix(0.8, 1.08, clamp((y - 2.45) / 0.4)), f = 1 + 0.035 * clamp((2.9 - y) * 2) * fold(a * 7 + 1.6 * y + seed), hem = 2.06 + 0.09 * cos(a * 2) + 0.03 * abs(sin(a * 6)), gap = wide(y, [[2, 0.34], [2.45, 0.21], [2.7, 0.125], [2.92, 0.148], [3.06, 0.1], [3.13, 0]]);
    return max((abs(hypot(X / rx, Z / rz) - f) * min(rx, rz) - 0.042) * 0.7, y - 3.19, hem - y, z > 0.02 ? (gap - abs(X)) * 0.8 : -1); }, [-0.62, 1.95, -0.5], [0.62, 3.26, 0.52], 0.03);
  // neck and face, bent down and a little aside
  L.blob([0, 2.72, 0.02], [0.09, 0.2, 0.09], 0.05).blob([0.02, 2.955, 0.09], [0.112, 0.155, 0.125], 0.03).blob([0.022, 2.85, 0.125], [0.058, 0.055, 0.055], 0.04).run([[0.024, 3.0, 0.213], [0.027, 2.92, 0.238]], 0.016, 0.014).blob([0.026, 2.868, 0.198], [0.03, 0.011, 0.016], 0.01).run([[-0.04, 3.02, 0.194], [0.09, 3.02, 0.194]], 0.012, 0.03);
  both((s) => L.blob([0.022 + s * 0.045, 2.985, 0.213], [0.028, 0.014, 0.022], 0.02, true));
  L.warp = (x, y, z) => 0.0015 * sin(y * 19 + x * 23) * sin(z * 21 + y * 7);
  g.at(place, () => L.cast(g, { cell: 0.03, tris, tile: 'dressed', T: 2.2, look: (p, n) => { const e = 0.06, ao = clamp(L.at(p[0] + n[0] * e, p[1] + n[1] * e, p[2] + n[2] * e) / e), wash = 0.96 + 0.04 * sin(p[0] * 9 + 2 * sin(p[1] * 3.1)) * sin(p[1] * 2.3 + p[0] * 4), k = (0.8 + 0.34 * max(0, n[1]) + 0.16 * n[2]) * (p[1] > 2.78 && n[2] > 0 && hypot(p[0] - 0.02, p[1] - 2.93) < 0.17 ? 0.9 + 0.2 * ao : 0.55 + 0.5 * ao ** 1.2) * wash;
      return [1.5 * k, 1.5 * k, 1.5 * k]; } }));
};

export const HALLS = [(forge) => { const make = (realm, name, work, more) => forge(realm, name, (g) => work(fit(g)), more);
  /* ---------- a pier: a great column before a square core, a smaller one on its right, a flat strip on its left. 15.6 m ---------- */
  make('halls', 'hallTaperPier', (g) => {
    const f = [0, 1.05], r1 = [1.5, 0.05], l1 = [-1.45, 0.1];
    stack(g, [0, -0.75], [3.4, 1.9], 0.3, 15.5, { h: 1.0, len: 1.6, wild: 0.02 }); slab(g, [0, 0.2, -0.4], [4.4, 0.4, 3.2], { cuts: 3, bevel: 0.06 });
    stand(g, f, 1.75, 0, 1.45); stand(g, r1, 1.2, 0, 1.45); stand(g, l1, 1.2, 0, 1.45);
    foot(g, f, 0.72, 1.45); column(g, f, 0.72, 2.07, 12.95, 2.1, { n: 18 }); foot(g, r1, 0.47, 1.45, 0.85); column(g, r1, 0.47, 1.98, 13.15, 1.9, { n: 12 });
    stack(g, l1, [0.96, 0.96], 1.75, 13.1, { h: 1.35, len: 2, wild: 0.012, jog: 0.06 }); mould(g, [l1[0], 1.45, l1[1]], [0.96, 0.96], [[0.18, 0.14], [0.08, 0.14]]);
    mould(g, [l1[0], 13.05, l1[1]], [0.96, 0.96], [[0.1, 0.14]]);
    slab(g, [l1[0], 13.75, l1[1]], [0.92, 1.3, 0.92], { c: 0.7 }); slab(g, [l1[0], 14.6, l1[1]], [1.2, 0.6, 1.2], { c: 0.75, bevel: 0.12 });
    g.at({ p: [l1[0], 0, l1[1]] }, () => { leaves(g, 0.5, 13.15, 1.8, 8); volutes(g, 0.52, 14.5); });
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
      const R = half; bond(g, { y0: sill, y1: spring, h: 1.05, len: 1.4, lo: 0.4, hi: 0.52, spans: () => [[0, PI * R]], at: (q, y) => { const a = q / R;
          return [[x - cos(a) * R, y, -sin(a) * R * 0.95], [cos(a), 0, sin(a)]]; } });
      skin(g, 7, 13, (i, j) => { const b = (i / 6) * PI / 2, a = (j / 12) * PI; return [x - cos(a) * R * cos(b), spring + sin(b) * R, -sin(a) * R * 0.95 * cos(b)];
      }, { tile: 'dressed', T: 2.4, c: 0.4, out: (p) => [x - p[0], spring - p[1], -p[2] + 0.4] }); g.box([x, sill - 0.05, -0.8], [2 * R, 0.1, 1.9], { ...D, T: 3 });
      both((q) => { const X = x + q * (half + 0.42); foot(g, [X, 0.22], 0.25, sill, 0.6);
        g.at({ p: [X, 0, 0.22] }, () => times(3, (i) => { const h = (7.95 - sill - 0.37) / 3, y = sill + 0.37 + i * h;
          g.lathe([[0.24, y], [0.25, y + 0.03], [0.25, y + h - 0.03], [0.24, y + h]], { n: 9, ...D, T: 3, c: g.R(0.9, 1.02) }); }));
        g.at({ p: [X, 0, 0.22] }, () => { g.lathe([[0.25, 7.92], [0.31, 7.98], [0.26, 8.05], [0.28, 8.3], [0.42, 8.66]], { n: 10, ...D, ripple: 0.1 });
          leaves(g, 0.25, 8.0, 0.66, 5); }); slab(g, [X, 8.72, 0.16], [0.86, 0.14, 0.9]); slab(g, [X, 8.86, 0.16], [1.02, 0.16, 1.05]); });
      stand(g, [x, 0.95], 2.7, 0, sill, 1.7); slab(g, [x, 0.95, 1.83], [1.7, 0.75, 0.08], { c: 0.82 });
      slab(g, [x, sill + 0.11, 0.55], [1.7, 0.24, 1.5], { bevel: 0.04 });
    });
    // the wall stands on a bench of stone
    bond(g, { y0: 0, y1: 1.9, h: 0.64, len: 1.3, spans: () => [[-7, 7]], at: (x, y) => [[x, y, 0.7], [0, 0, 1]] });
    slab(g, [0, 2.02, 0.35], [14, 0.24, 1.0], { cuts: 9 }); slab(g, [0, 0.16, 0.45], [14, 0.32, 0.9], { cuts: 9 });
    cornice(g, -7, 7, 15.6, 0.0, 1);
    g.box([0, 7.8, -2.3], [14, 15.4, 0.3], { ...D, T: 7, c: 0.42 });
    soot(g, 12, 15.4, 0.1); warm(g, (x, y, z) => 0.7 * clamp(1 - hypot(abs(x) - N, (y - 3.6) * 0.6, z * 0.4) / 3.4));
  }, o);

  // its saints, and what stands over its string. A part of its own: on the left-hand wall of the hall the saints look more towards us and there is a
  // gallery over them (see `gallery`)
  make('halls', 'hallTaperBay', (g) => {
    mourner(g, 911, { p: [3.2, 2.62, 0.3], s: [2.05, 2.19, 2.0], r: [0, 0, 0] }); mourner(g, 1501, { p: [-3.2, 2.62, 0.3], s: [1.8, 1.8, 1.85], r: [0, 0.1, 0] });
    // three lights, the middle one higher, before a passage that is open to the night
    const W = pointed(6.4, 15.6, 0.36), top = (x) => { for (let i = 0; i <= 40; i++) { const [a, b] = W(i / 40 / 2); if (a >= -abs(x)) return b; } return 24;
    }, L = [[-3.4, 1.3, 20.2], [0, 1.3, 20.2], [3.4, 1.3, 20.2]].map(([x, h, spring]) => ({ x, half: h, y: 15.7, spring }));
    pierced(g, { x0: -6.4, x1: 6.4, y0: 15.6, y1: 24, L, z: -0.9, hi: top, ring: 0.5, h: 0.78, len: 1.3, lo: 0.7, tone: 0.92 });
    for (const { x, half: h, spring } of L) archivolt(g, x, h, spring, 0.42, -1.75, -0.86, 9);
    for (const x of [-5.1, -1.7, 1.7, 5.1]) { foot(g, [x, -1.15], 0.29, 15.6, 0.6); const h = 19.35;
      column(g, [x, -1.15], 0.28, 15.97, h, 0.72, { n: 9, drum: 1.8, plain: true }); slab(g, [x, 20.14, -1.25], [0.98, 0.16, 1.1]);
      if (abs(x) < 2) slab(g, [x, 20.6, -1.3], [0.7, 0.8, 0.8], { c: 0.85 }); }
    g.box([0, 15.5, -2.8], [13.6, 0.3, 3.6], { ...D, T: 5, c: 0.6 });
  }, { ...o, ground: false, part: 'lights' });

  /* ---------- a wall with one wide door, 9.4 m, both its faces alike ---------- */
  make('halls', 'hallTaperDoor', (g) => {
    const half = 2.75, spring = 7.85, Z = 0.8, L = [{ x: 0, half, y: 0, spring }];
    for (const f of [1, -1]) { pierced(g, { x0: -4.7, x1: 4.7, y0: 0, y1: 13.3, L, z: f * Z, face: f, ring: 1.0, h: 1.02, len: 1.8 });
      archivolt(g, 0, half, spring, 0.62, f > 0 ? 0 : -Z - 0.06, f > 0 ? Z + 0.06 : 0, 13, { face: f });
      archivolt(g, 0, half + 0.62, spring, 0.42, f > 0 ? 0.4 : -Z - 0.24, f > 0 ? Z + 0.24 : -0.4, 15, { face: f });
      g.at({ r: [0, f > 0 ? 0 : PI, 0] }, () => cornice(g, -4.7, 4.7, 14.05, Z)); }
    both((s) => { bond(g, { y0: 0, y1: spring, h: 0.86, len: 0.9, lo: 0.16, hi: 0.26, spans: () => [[-Z, Z]], at: (u, y) => [[s * half, y, u], [-s, 0, 0]] });
      slab(g, [s * (half + 0.4), spring - 0.12, 0], [1.1, 0.24, 2 * Z + 0.2]);
      for (const f of [1, -1]) { const p = [s * (half + 0.42), f * (Z + 0.12)]; slab(g, [p[0], 0.2, p[1]], [1.5, 0.4, 1.5]);
        slab(g, [p[0], 0.52, p[1]], [1.25, 0.26, 1.25]); foot(g, p, 0.42, 0.65, 0.75); column(g, p, 0.42, 1.12, 6.45, 0.95, { n: 13 });
        abacus(g, p, 1.12, 7.38, 1.12, 0.46); } });
    both((s) => { bond(g, { y0: 0, y1: 13.3, h: 1.02, len: 1.7, spans: () => [[-Z, Z]], at: (u, y) => [[s * 4.72, y, u], [s, 0, 0]] });
      slab(g, [s * 4.6, 13.75, 0], [0.5, 0.6, 2 * Z + 0.6]); });
    g.box([0, 13.65, 0], [9.4, 0.5, 1.6], { ...D, T: 5, bevel: 0, c: 0.6 }); soot(g, 12, 15.4, 0.14);
    grime(g, ([x, y, z]) => (y > spring - 0.3 && hypot(x, y - spring) < half + 0.1 && abs(z) < Z * 0.95 ? 0.72 : 0));
  }, o);

  /* ---------- one side of the vault, over the chord between two piers 14 m apart. z: in towards the middle of the hall ---------- */
  make('halls', 'hallTaperVault', (g) => {
    const S = 15.6, wall = pointed(6.05, S, 0.39), eye = [0, 9, 9], T1 = 1.0, mid = pointed(6.5, S, 0.77), crown = [0, 32.2, 15.2];
    const boss = [0, mid(0.5)[1], 3.5], cr = (s) => (t) => { const q = t ** 1.15, R = 17, h = 15.4 * q;
      return [s * 6.9 * (1 - q), S + sqrt(max(0, R * R - (R - h) ** 2)), 0.5 + 14.7 * q]; };
    const inner = (s, k = 0) => (t) => { const [x, y, u, v] = mid(t / 2); return [-s * (x + u * k * (1 - t ** 8)), y + v * k, 0.7 + 2.8 * sin(t * PI / 2)];
    }, outer = (s) => (t) => { const [x, y, u, v] = wall(t / 2); return [-s * (x + u * (T1 - 0.1) * (1 - t ** 8)), y + v * (T1 - 0.1), 0.35]; };
    // the arch along the wall: two steps of stone with rolls on them, deep enough to reach the wall behind
    voussoirs(g, wall, 19, T1, -1.75, 0.35, { ...D, bevel: 0.05, gap: 0.014, wild: 0.012, T: 2.8, segs: 1 });
    for (const [k, w, z] of [[-0.02, 0.24, 0.12], [0.36, 0.2, 0.42], [0.62, 0.15, 0.4], [0.94, 0.3, 0.5]]) sweep(g, times(27, (i) => { const [x, y, u, v] = wall(i / 26);
      return [x + u * k, y + v * k, z]; }), SQUARE(w, 0.26), { ...D, up: [0, 0, 1], cap: false, T: 2.6 });
    both((s) => {
      web(g, outer(s), inner(s, 0.3), eye, { h: 0.74, len: 1.35, lo: 0.92, hi: 1.0, wild: 0.004, jog: 0.08, back: 0.045, dark: 0.62 }); web(g, inner(s, 0.3), (t) => { const p = cr(s)(t * 0.93); return p;
      }, eye, { h: 0.74, len: 1.35, lo: 0.92, hi: 1.0, wild: 0.004, jog: 0.08, back: 0.045, dark: 0.62 });
      const I = times(19, (i) => inner(s)(i / 18)); rib(g, I, 0.62, (i) => { const [, , u, v] = mid(min(18, i) / 36); return [-s * u, v, 0.1]; });
      const C = times(22, (i) => cr(s)(i / 21));
      rib(g, C, 0.8, (i) => { const a = C[max(0, min(21, i) - 1)], b = C[min(21, i + 1)], d = unit(sub(b, a)), h = unit([d[0], 0, d[2] || 1]);
        return cross(d, cross([0, 1, 0], h)).map((v) => v * (d[1] > 0 ? 1 : 1)).map((v, k, A) => (A[1] < 0 ? -v : v)); });
      // stones of the ribs' common foot
      slab(g, [s * 6.5, S + 0.7, 0.4], [1.2, 1.4, 1.6], { bevel: 0.1, c: 0.85 });
    });
    const ridge = times(10, (i) => { const t = i / 9; return [0, boss[1] + (crown[1] - boss[1]) * sin(t * PI / 2), mix(boss[2], crown[2], t)]; });
    rib(g, ridge, 0.5, () => [0, 1, 0]);
    g.at({ p: [0, boss[1] - 0.25, boss[2]], r: [0.35, 0, 0] }, () => { g.lathe([[0, -0.3], [0.25, -0.34], [0.3, -0.26], [0.55, -0.26], [0.62, -0.1], [0.62, 0.3]], { n: 14, ...D });
      times(8, (i) => g.at({ r: [0, (i / 8) * TAU, 0] }, () => slab(g, [0, -0.3, 0.4], [0.14, 0.1, 0.22], { bevel: 0.03 }))); });
    grime(g, ([, y]) => 0.3 * clamp((y - 19) / 9)); warm(g, (x, y) => 0.25 * clamp(1 - (y - 15) / 8));
  }, up);

  /* ---------- the lotus: eight bronze petals round a bowl on a fluted foot, and the last candle, on four steps. Its foot is at 0.86 ---------- */
  make('halls', 'hallTaperLotus', (g) => { dais(g); grime(g, (p, n) => (abs(n[1]) < 0.4 ? 0.48 : 0)); g.at({ p: [0, 0.86, BACK] }, () => {
    const bronze = (k) => [0.94 * k, 0.66 * k, 0.3 * k], dark = { ...BZ, tile: 'dressed', c: bronze(0.8), T: 2 }, rim = { tile: 'dressed', c: [1.36, 0.94, 0.45], T: 2 };
    // the foot: three rolls, then eight broad leaves that lie over its slope
    for (const [L, k] of [[[[1.46, 0], [1.54, 0.05], [1.55, 0.13], [1.5, 0.19]], 0.7], [[[1.5, 0.19], [1.53, 0.23], [1.52, 0.31], [1.45, 0.36]], 1.05], [[[1.45, 0.36], [1.47, 0.4], [1.44, 0.46], [1.34, 0.5]], 0.8]]) g.lathe(L, { n: 44, ...dark, c: bronze(k) });
    const slope = [[1.36, 0.49], [1.26, 0.56], [1.06, 0.7], [0.88, 0.86], [0.75, 1.03], [0.67, 1.24]], down = (t) => { const f = clamp(t) * 5, k = min(4, Math.floor(f));
      return [mix(slope[k][0], slope[k + 1][0], f - k), mix(slope[k][1], slope[k + 1][1], f - k)]; };
    g.lathe(slope, { n: 30, ...dark, c: bronze(0.38) });
    times(8, (i) => { const a0 = ((i + 0.5) / 8) * TAU, wide = (t) => 0.36 * min(1, 0.42 + 5.4 * t) * (t < 0.12 ? sqrt(t / 0.12) : 1), leaf = (t, u, d) => { const [r, y] = down(t), a = a0 + u * wide(t);
        return [sin(a) * (r + d), y + d * 0.6, cos(a) * (r + d)]; };
      skin(g, 8, 7, (p, q) => { const t = 0.03 + (p / 7) * 0.97, u = q / 3 - 1; return leaf(t, u, 0.03 + 0.06 * (1 - u * u));
      }, { tile: 'dressed', T: 1.6, c: (p, q) => bronze((abs(q - 3) === 3 ? 0.35 : q === 3 ? 0.85 : 0.55) * mix(0.85, 1.15, p / 7)), out: (p) => [p[0], 0.7, p[2] - 0] });
      rod(g, times(15, (k) => { const t = abs(k / 7 - 1); return k === 7 ? leaf(0.015, 0, 0.05) : leaf(max(0.02, t * 0.97), k < 7 ? -1 : 1, 0.045);
      }), 0.032, 4, { ...rim, c: bronze(1.25) }); });
    // the collar, with a knob to every side
    g.lathe([[0.66, 1.22], [0.78, 1.25], [0.8, 1.31], [0.72, 1.36]], { n: 30, ...dark, c: bronze(1.1) });
    g.lathe([[0.72, 1.36], [0.68, 1.41], [0.76, 1.46], [0.8, 1.51], [0.76, 1.57], [0.7, 1.6]], { n: 30, ...dark, c: bronze(0.95) });
    times(4, (i) => { const a = (i / 4) * TAU;
      g.at({ p: [sin(a) * 0.78, 1.38, cos(a) * 0.78], r: [0, a, 0] }, () => slab(g, [0, 0, 0], [0.2, 0.26, 0.12], { ...rim, bevel: 0.05 })); });
    // the bowl: how far out it is at every height, and the petals it is made of
    const side = [[0.72, 1.56], [1.05, 1.62], [1.42, 1.8], [1.72, 2.08], [1.88, 2.36], [1.97, 2.62], [2.08, 2.84], [2.24, 2.94]], out = (t) => { const f = clamp(t) * 7, k = min(6, Math.floor(f));
      return [mix(side[k][0], side[k + 1][0], f - k), mix(side[k][1], side[k + 1][1], f - k)]; }, HALF = PI / 8;
    // u: -1..1 across a petal, t: 0..1 up it, d: out from it. Its top is round, its middle swells
    const petal = (u, t, d) => { const [r, y] = out(t * (1 - 0.24 * abs(u) ** 2.4)), R0 = r * (1 + 0.055 * (1 - u * u) * sin(PI * min(1, t * 1.1))) + d, a = u * HALF * 0.985;
      return [sin(a) * R0, y - d * 0.5, cos(a) * R0]; };
    times(8, (i) => g.at({ r: [0, ((i + 0.5) / 8) * TAU, 0] }, () => {
      skin(g, 13, 11, (p, q) => { const t = p / 12, u = q / 5 - 1, e = max(abs(u) - 0.68, (t - 0.8) * 1.6, (0.16 - t) * 1.6) / 0.14;
        return petal(u, t, mix(-0.045, 0.03, clamp(e)));
      }, { tile: 'dressed', T: 1.7, c: (p, q) => { const t = p / 12, u = abs(q / 5 - 1), e = clamp(max(u - 0.68, (t - 0.8) * 1.6, (0.16 - t) * 1.6) / 0.14);
          return bronze(mix(0.72 + 1.0 * max(0, 1 - hypot(u / 0.62, (t - 0.52) / 0.3)), 0.72, e) * mix(0.62, 1.1, t)); }, out: (p) => [p[0], -0.4, p[2]] });
      skin(g, 5, 7, (p, q) => petal(q / 3 - 1, 0.5 + p / 8, -0.09), { tile: 'dressed', T: 1.3, c: bronze(0.75), out: (p) => [-p[0], 0.6, -p[2]] });
      // a thick rolled edge, and a thinner one round the panel
      const round8 = (w, lo, hi) => times(25, (k) => { const q = k / 24;
        return q < 0.36 ? [-w, mix(lo, hi - 0.1, q / 0.36)] : q > 0.64 ? [w, mix(hi - 0.1, lo, (q - 0.64) / 0.36)] : [-w * cos(((q - 0.36) / 0.28) * PI), hi - 0.1 + 0.1 * sin(((q - 0.36) / 0.28) * PI)];
      });
      rod(g, round8(0.95, 0.03, 1).map(([u, t]) => petal(u, t, 0.03)), (t) => 0.036 + 0.018 * sin(t * PI), 6, rim);
      rod(g, round8(0.66, 0.2, 0.84).map(([u, t]) => petal(u, t, 0.0)), 0.022, 4, { ...rim, c: bronze(1.2) });
      both((s) => rod(g, times(12, (k) => { const a = (k / 11) * TAU * 1.3, q = 1 - 0.75 * (k / 11);
        return petal(s * (0.24 + 0.2 * q * cos(a)), 0.52 + 0.17 * q * sin(a), -0.03); }), 0.016, 3, { ...rim, c: bronze(1.5) }));
    }));
    both((s) => g.at({ r: [0, s * 1.18, 0], p: [0, 0, 0] }, () => rod(g, [[0, 1.86, 1.42], [0, 1.62, 1.5], [0, 1.42, 1.38], [0, 1.4, 1.24]], (t) => 0.13 - 0.05 * t, 6, dark)));
  }); }, { ...o, reach: 0.7, deep: 0.5 });
  // The candle itself. The runs on it are traced: [angle from the front, where each starts and ends, how wide], heights over the foot
  make('halls', 'hallTaperLotus', (g) => {
    const R0 = 0.76, TOP7 = 7.02, RUNS = [[-0.56, 7.0, 5.25, 0.085], [-0.6, 5.5, 2.8, 0.05], [0.5, 7.0, 5.15, 0.095], [0.46, 5.4, 4.05, 0.06], [1.32, 7.0, 5.5, 0.17], [1.25, 5.7, 4.2, 0.15], [1.05, 4.6, 2.8, 0.1], [-1.36, 7.0, 5.5, 0.17], [-1.3, 5.7, 4.3, 0.14], [-1.0, 4.5, 2.8, 0.09], [2.1, 7.0, 4.6, 0.16], [3.1, 7.0, 3.4, 0.18], [4.1, 7.0, 4.4, 0.16]];
    // a run is a rounded welt that thickens a little towards its end
    const lip = (a) => TOP7 + 0.05 * cos(a * 3 + 1) + 0.03 * cos(a * 5 + 2.2) - 0.05 * max(0, cos(a - 0.35)) ** 6, swell = (a, y) => { let d = 0;
      for (const [q, y1, y0, w] of RUNS) { const e = abs(((((a - q + 0.025 * sin(y * 2 + q * 9)) % TAU) + TAU + PI) % TAU) - PI) * R0, t = clamp((y - y0) / (y1 - y0)), W = w * mix(1.15, 0.9, clamp(t * 3)), l = max(0, y0 + W - y);
        if (y < y0 || y > y1 + 0.2) continue; const k = hypot(e, l) / (W * 1.5); if (k < 1) d = max(d, W * 0.62 * (1 - k * k) ** 0.8 * clamp((y1 + 0.2 - y) / 0.35)); } return d; };
    const amber = (y) => clamp((y - 4.7) / 1.7), n = 88, m = 52, turn = (j) => { const t = (j / n) * TAU - PI; return t - 0.5 * sin(t); }; // most of its points are in front
    g.at({ p: [0, 0.86, BACK] }, () => {
      skin(g, m + 1, n + 1, (i, j) => { const a = turn(j), y = mix(2.72, lip(a), i / m), foot = max(0, 1 - (y - 2.72) / 0.85) ** 2.2, r = R0 * (1 + 0.012 * cos(a * 4 + y)) + swell(a, y) + foot * (0.5 + 0.12 * cos(a * 7 + 1)) + 0.05 * clamp((y - lip(a) + 0.2) / 0.16);
        return [sin(a) * r, y, cos(a) * r];
      }, { tile: 'wax', T: 2.2, c: (i, j) => { const a = turn(j), y = mix(2.72, lip(a), i / m), k = 0.62 + 4 * swell(a, y);
          return [0.97 * k, mix(0.8, 0.86, amber(y)) * k, mix(0.6, 0.62, amber(y)) * k]; }, out: (p) => [p[0], 0.1, p[2]] });
      // its lip and the molten hollow
      skin(g, 7, n / 2 + 1, (i, j) => { const a = (j / (n / 2)) * TAU, [r, d] = [[R0 + 0.05, 0], [R0 - 0.02, 0.045], [R0 - 0.13, 0.0], [R0 - 0.22, -0.13], [R0 - 0.36, -0.2], [0.2, -0.22], [0.001, -0.22]][i];
        return [sin(a) * r, lip(a) * (1 - i / 6) + (TOP7 * i) / 6 + d, cos(a) * r]; }, { tile: 'wax', T: 1.6, c: (i) => [1.1, 1.0, 0.8], out: () => [0, 1, 0] });
      // what has gathered in the bowl
      skin(g, 9, 41, (i, j) => { const a = (j / 40) * TAU, r = mix(0.7, 1.94, i / 8);
        return [sin(a) * r, 2.78 + 0.2 * (1 - i / 8) ** 2 + 0.05 * sin(a * 7 + i) * (i / 8) - (i === 8 ? 0.2 : 0), cos(a) * r];
      }, { tile: 'wax', T: 1.6, c: (i) => { const k = 0.98 - 0.03 * i; return [k, 0.9 * k, 0.76 * k]; }, out: () => [0, 1, 0] });
      rod(g, [[0, 6.72, 0], [0.01, 7.0, 0], [0.03, 7.24, 0]], 0.03, 5, { tile: 'char', T: 1, c: 0.12 });
    });
  }, seat);

  /* ---------- the corona: an iron band on five chains, ten candles on it. It hangs from 0 ---------- */
  make('halls', 'hallTaperCorona', (g) => {
    const R = 3.05, Y = -4.75, m = { ...BZ, c: [0.36, 0.32, 0.28], T: 1.6 }; times(10, (i) => { const a = ((i + 0.12) / 10) * TAU;
      g.at({ p: [sin(a) * (R + 0.06), Y, cos(a) * (R + 0.06)], r: [0, a, PI / 4] }, () => slab(g, [0, 0, 0], [0.13, 0.13, 0.07], { ...m, c: [0.75, 0.6, 0.42], bevel: 0.03 }));
    });
    g.lathe([[R, Y - 0.29], [R + 0.09, Y - 0.29], [R + 0.09, Y - 0.23], [R + 0.04, Y - 0.2], [R + 0.04, Y + 0.2], [R + 0.09, Y + 0.23], [R + 0.09, Y + 0.29], [R, Y + 0.29]], { n: 56, ...m });
    g.lathe([[R - 0.02, Y + 0.29], [R - 0.02, Y - 0.29]], { n: 56, ...D, T: 1.6, c: [0.86, 0.64, 0.42] });
    g.lathe([[R - 0.02, Y - 0.29], [R + 0.09, Y - 0.29]], { n: 56, ...D, c: [1.27, 0.9, 0.46] });
    g.lathe([[0, -0.1], [0.4, -0.12], [0.58, -0.2], [0.62, -0.3], [0.62, -0.62], [0.5, -0.7], [0, -0.7]], { n: 18, ...m });
    g.lathe([[0.63, -0.34], [0.67, -0.36], [0.67, -0.56], [0.63, -0.58]], { n: 18, ...m, c: [1.27, 0.95, 0.55] });
    times(10, (i) => { const a = ((i + 0.62) / 10) * TAU, p = [sin(a), cos(a)], q = R + 0.24;
      g.at({ p: [p[0] * q, Y, p[1] * q], r: [0, a, 0], s: [0.78, 1, 0.78] }, () => {
      g.lathe([[0, -1.18], [0.05, -0.95], [0.1, -0.8], [0.05, -0.7], [0.12, -0.4], [0.16, -0.1], [0.13, 0.1], [0.2, 0.3], [0.17, 0.36], [0.28, 0.46], [0.36, 0.5], [0.37, 0.56], [0.17, 0.58]], { n: 10, ...m, c: [0.72, 0.56, 0.38] });
      g.box([0, 0.02, -0.14], [0.2, 0.3, 0.16], { ...m, bevel: 0.03 }); const n0 = g.c.length;
      candle(g, [0, 0.55, 0], { r: 0.17, h: 0.82, n: 7, runs: 2, lit: { size: 1.1 } }); for (let v = n0; v < g.c.length; v += 3) { g.c[v] *= 0.98; g.c[v + 1] *= 0.74;
        g.c[v + 2] *= 0.46; } }); });
    times(6, (i) => { const a = ((i + 0.3) / 6) * TAU;
      chain(g, [[sin(a) * 0.5, -0.5, cos(a) * 0.5], [sin(a) * R, Y + 0.44, cos(a) * R]], { L: 0.46, r: 0.038, n: 3, fat: 0.36, tile: 'bronze', c: 1.6 }); });
    chain(g, [[0, 5.5, 0], [0, -0.05, 0]], { L: 0.95, r: 0.105, n: 4, fat: 0.33, tile: 'bronze', c: 0.6 });
  }, { ...up, reach: 0.6, deep: 0.3 });

  /* ---------- a pinnacle that stands in the cloud: a ledge at 13, gables at 19.5, its point at 26.4 ---------- */
  make('halls', 'hallTaperSpire', (g) => { g.at({ s: [0.74, 1, 0.74] }, () => {
    g.box([0, -34, 0], [3.2, 36, 3.2], { ...D, T: 12, bevel: 0, c: 0.8, skip: '+y-y' }); stack(g, [0, 0], [3.3, 3.3], -16, 10.2, { h: 1.2, len: 1.6, wild: 0.02 });
    mould(g, [0, 10.2, 0], [3.3, 3.3], [[0.1, 0.24], [0.3, 0.24], [0.46, 0.2], [0.1, 0.2], [-0.2, 0.16]]);
    stack(g, [0, 0], [2.45, 2.45], 11.1, 19.0, { h: 0.95, len: 1.2, wild: 0.015 }); mould(g, [0, 14.0, 0], [2.6, 2.6], [[0.16, 0.16], [0.34, 0.16], [0.14, 0.14]]);
    times(4, (i) => g.at({ r: [0, (i * PI) / 2, 0] }, () => {
      both((s) => slab(g, [s * 1.12, 15.1, 1.12], [0.42, 8.0, 0.42], { bevel: 0.05 })); const A = pointed(0.62, 16.9, 0.5);
      sweep(g, [[-0.62, 14.6, 1.24], ...times(9, (k) => { const [x, y] = A(k / 8); return [x, y, 1.24];
      }), [0.62, 14.6, 1.24]], SQUARE(0.16, 0.16), { ...D, up: [0, 0, 1], T: 2 });
      plate(g, [[-0.6, 14.6], [0.6, 14.6], [0.6, 16.9], [0, 18.0], [-0.6, 16.9]], 1.12, 1.19, { ...D, bevel: 0, c: 0.4, noBack: true });
      plate(g, [[-1.22, 19.4], [1.22, 19.4], [0, 21.9]], 0.9, 1.36, { ...D, bevel: 0.05, T: 3 });
      both((s) => sweep(g, [[s * 1.34, 19.3, 1.4], [0, 22.1, 1.4]], SQUARE(0.24, 0.3), { ...D, up: [0, 0, 1], T: 2 }));
      plate(g, [[-0.7, 19.7], [0.7, 19.7], [0, 21.0]], 1.37, 1.4, { ...D, bevel: 0, c: 0.6, noBack: true });
      g.at({ p: [1.14, 0, 1.14] }, () => g.lathe([[0.3, 19.3], [0.26, 20.6], [0.32, 20.7], [0.2, 20.9], [0.05, 22.0], [0.1, 22.08], [0, 22.25]], { n: 6, ...D }));
      times(7, (k) => { const t = (k + 0.6) / 7.4, r = 1.42 * (1 - t) + 0.14; slab(g, [r * 0.72, 20.0 + 6.0 * t, r * 0.72], [0.26, 0.2, 0.26], { bevel: 0.06 }); });
    }));
    mould(g, [0, 18.9, 0], [2.4, 2.4], [[0.12, 0.2], [0.3, 0.2]]); times(7, (k) => { const t = k / 7, u = (k + 1) / 7, r = (q) => 1.46 * (1 - q) + 0.1;
      g.lathe([[r(t), 19.5 + 6.2 * t + 0.02], [r(u) + 0.02, 19.5 + 6.2 * u]], { n: 8, turn: PI / 8, ...D, T: 3, c: g.R(0.82, 0.96) }); });
    g.at({ p: [0, 25.6, 0] }, () => g.lathe([[0.1, 0], [0.24, 0.14], [0.12, 0.3], [0.1, 0.5], [0.05, 0.9]], { n: 7, ...D })); slab(g, [0, 26.15, 0], [0.62, 0.16, 0.16]);
    slab(g, [0, 26.15, 0], [0.16, 0.16, 0.62]);
  });
  }, { ...o, reach: 0.9 });

  court(make);
}];

/* ---------- what stands once: in the metres of the court, whose painted middle is at the origin ---------- */
const P2 = [-16.8, -4.7], P3 = [-4.2, -13.2], P4 = [9.75, -9.15], MID = [-0.75, 2.2];
export function court(make) {
  // the window behind: a deep arch, broken at the back, over what is left of an arcade
  const window = (g) => {
    const w = wallOf(P2, P3), mid = [(P2[0] + P3[0]) / 2, (P2[1] + P3[1]) / 2]; g.at({ p: [mid[0], 0, mid[1]], r: [0, w.yaw, 0] }, () => {
      const H = 6.35, S = 15.2, A = pointed(H, S, 0.42), run = [0];
      for (let i = 1; i <= 40; i++) run.push(run[i - 1] + hypot(A(i / 40)[0] - A((i - 1) / 40)[0], A(i / 40)[1] - A((i - 1) / 40)[1])); const t = (x) => { let i = 1;
        while (i < 40 && run[i] < x) i++; return (i - 1 + (x - run[i - 1]) / (run[i] - run[i - 1])) / 40; };
      bond(g, { y0: 1.7, y1: 7.9, h: 0.78, len: 1.3, lo: 0.7, hi: 0.95, spans: () => [[0, run[40]]], at: (x, d) => { const [X, Y, u, v] = A(t(clamp(x, 0, run[40])));
          return [[X, Y, -d], [-u, -v, 0]]; } });
      skin(g, 2, 25, (i, j) => { const [X, Y, u, v] = A(j / 24); return [X + u * (i ? 0.9 : 0.06), Y + v * (i ? 0.9 : 0.06), -8.3];
      }, { tile: 'dressed', T: 3, c: 0.7, out: () => [0, 0, -1] }); skin(g, 2, 25, (i, j) => { const [X, Y, u, v] = A(j / 24);
        return [X + u * 0.9, Y + v * 0.9, i ? -8.3 : -1.6]; }, { tile: 'dressed', T: 5, c: 0.6, out: (p) => [p[0], p[1] - S + 2, 0] });
      voussoirs(g, (q) => { const [X, Y, u, v] = A(q); return [X - u * 0.32, Y - v * 0.32, u, v];
      }, 21, 1.3, -8.3, -7.35, { ...D, bevel: 0.05, wild: 0.02, T: 2.8, segs: 1 });
      both((s) => { bond(g, { y0: 0, y1: S, h: 1.05, len: 1.8, spans: () => [[1.0, 8.2]], at: (d, y) => [[s * H, y, -d], [-s, 0, 0]] });
        g.box([s * (H + 0.75), S / 2, -4.6], [1.4, S, 7.2], { ...D, T: 7, bevel: 0, c: 0.5 });
        stack(g, [s * (H - 0.1), -7.8], [1.2, 1.3], 1.2, S - 0.8, { h: 0.9, len: 1.2 });
        mould(g, [s * (H - 0.1), 0, -7.8], [1.2, 1.3], [[0.3, 0.6], [0.2, 0.3], [0.08, 0.3]]); slab(g, [s * (H - 0.1), S - 0.55, -4.7], [1.0, 0.24, 7.4]);
        slab(g, [s * (H - 0.15), S - 0.25, -4.7], [1.4, 0.36, 7.5]); });
      // the arcade across it
      const z = -5, X = 2.8, half = 2.36, spring = 8.75, q = wallOf([mid[0] - 7.6 * w.d[0] + 5 * w.d[1], mid[1] - 7.6 * w.d[1] - 5 * w.d[0]], [mid[0] + 7.6 * w.d[0] + 5 * w.d[1], mid[1] + 7.6 * w.d[1] - 5 * w.d[0]]);
      const C = [[770, 362], [848, 374], [850, 391], [869, 400], [871, 410], [889, 414], [891, 428], [908, 432], [912, 444], [940, 447], [944, 436], [966, 434], [968, 422], [1012, 424], [1014, 436], [1030, 442], [1100, 450]].map(([u, v]) => { const [s, y] = q.at(u, v);
        return [s - 7.6, y]; }), hi = (x) => { let i = 1; while (i < C.length - 1 && C[i][0] < x) i++; const [a, b] = [C[i - 1], C[i]];
        return mix(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0] || 1))); };
      const L = [-2 * X, 0, 2 * X].map((x) => ({ x, half, y: 0, spring }));
      g.at({ p: [0, 0, z] }, () => { for (const f of [1, -1]) pierced(g, { x0: -H, x1: H, y0: spring, y1: 16, L, z: f * 0.55, face: f, hi, ring: 0.62, h: f > 0 ? 0.62 : 1.5, len: f > 0 ? 1.05 : 3 });
        for (const x of [-2 * X, 0, 2 * X]) { const a = x < 0 ? 0.42 : 0, b = x > 0 ? 0.58 : 1, R = round(half, spring, 0, PI, x), way = (k) => R(mix(a, b, k));
          voussoirs(g, way, Math.round(11 * (b - a)), 0.62, -0.62, 0.62, { ...D, bevel: 0.045, wild: 0.012, T: 2.6, segs: 1 });
          for (const f of [1, -1]) sweep(g, times(13, (i) => { const [p, y, u, v] = way(i / 12); return [p + u * 0.68, y + v * 0.68, f * 0.64];
          }), SQUARE(0.2, 0.22), { ...D, up: [0, 0, 1], cap: false, T: 2.4 }); }
        both((s) => { stand(g, [s * X, 0], 1.25, 0, 0.95); foot(g, [s * X, 0], 0.45, 0.95, 0.8); column(g, [s * X, 0], 0.43, 1.45, 7.2, 1.02, { n: 14 });
          abacus(g, [s * X, 0], 1.15, 8.22, 1.15, 0.5); }); rubble(g, times(12, (i) => { const x = mix(-5.8, 5.8, (i + 0.5) / 12);
          return [x, hi(x) + 0.02, g.R(-0.2, 0.2), g.R(0.6, 0.95)]; }), 0.12); });
    });
  };
  // the gallery over the saints on the left: two arches as they are painted, the second a little lower, and the wall of the passage behind them
  const gallery = (g) => on(g, [-18.55, 9.2], [-18.55, -4.2], () => {
    const W = pointed(6.2, 15.6, 0.36), top = (x) => { for (let i = 0; i <= 40; i++) { const [a, b] = W(i / 40 / 2); if (a >= -abs(x - 5.8)) return b; } return 24; };
    const front = [{ x: 6.42, half: 1.74, y: 15.5, spring: 19.45 }, { x: 10.46, half: 1.74, y: 15.5, spring: 19.6 }], rear = [{ x: 8.6, half: 2.1, y: 15.5, spring: 18.8 }];
    pierced(g, { x0: 1.2, x1: 12.9, y0: 15.5, y1: 24, L: front, hi: (x) => max(20.4, top(x) + 0.9), ring: 0.42, h: 0.78, len: 1.3, lo: 0.7, tone: 0.92 });
    for (const { x, half, spring } of front) archivolt(g, x, half, spring, 0.36, -0.9, 0.06, 11);
    for (const [x, y] of [[4.4, 19.45], [8.44, 19.45], [12.48, 19.6]]) { foot(g, [x, -0.3], 0.36, 15.5, 0.65);
      column(g, [x, -0.3], 0.35, 15.88, y - 0.95, 0.92, { n: 12, drum: 1.6 }); slab(g, [x, y - 0.05, -0.35], [1.05, 0.2, 1.15], { bevel: 0.04 }); }
    pierced(g, { x0: 6.5, x1: 16.4, y0: 15.5, y1: 23, L: rear, z: -3, ring: 0.45, h: 0.8, len: 1.3, lo: 0.6, tone: 0.8 });
    for (const { x, half, spring } of rear) archivolt(g, x, half, spring, 0.4, -3.7, -2.94, 9);
    for (const x of [10.95]) { column(g, [x, -2.85], 0.3, 15.5, 17.85, 0.8, { n: 9, plain: true }); slab(g, [x, 18.65, -2.9], [0.95, 0.2, 1.0]); }
    g.box([7.4, 15.4, -1.8], [17.6, 0.3, 3.8], { ...D, T: 5, c: 0.6 });
    g.box([7.4, 23, -1.8], [17.6, 0.3, 3.8], { ...D, T: 5, c: 0.3 });
    // the night behind the arches, and the wall one sees from outside
    g.box([6.6, 19, -4.4], [19.8, 9, 0.2], { ...D, T: 9, bevel: 0, c: [0.16, 0.25, 0.5], skip: '-z' });
    bond(g, { y0: 0, y1: 23.5, h: 1.7, len: 3.4, wild: 0.04, lo: 0.7, spans: () => [[-3.3, 16.5]], at: (x, y) => [[x, y, -4.55], [0, 0, -1]] });
  });
  // the wall to the right of the last pier, a light in it, its buttress, and what still stands over the string
  const flank = (g) => {
    const Z = -11.6, d = EYE[2] - Z, X = (u) => px(u, d)[0], Y = (v) => row(v, d), edge = [[118, 1640], [120, 1744], [152, 1746], [156, 1727], [190, 1724], [193, 1709], [212, 1720], [244, 1722], [247, 1699], [262, 1696], [284, 1689], [287, 1700], [310, 1701], [313, 1709], [332, 1710], [335, 1726], [400, 1728], [402, 1776]].map(([v, u]) => [Y(v), X(u)]), side = (y) => { let i = 1;
      while (i < edge.length - 1 && edge[i][0] > y) i++; const [a, b] = [edge[i - 1], edge[i]];
      return y > edge[0][0] ? -9 : mix(a[1], b[1], clamp((a[0] - y) / (a[0] - b[0] || 1))); }, hi = (x) => { let y = 15.2; while (y < 26 && side(y) >= x) y += 0.2;
      return y - 0.2; };
    const x0 = 10.4, x1 = X(1776), l = X(1686), half = 0.8, sill = Y(714), spring = Y(597), A = pointed(half, spring, 1.5, l), top = Math.max(...times(9, (i) => A(i / 8)[1]));
    const gap = (y) => (y < sill || y > top ? -9 : y < spring ? half : half * sqrt(max(0, 1 - ((y - spring) / (top - spring)) ** 1.6)));
    for (const [y0, y1, f] of [[0, 14.5, () => true], [15.15, 25.4, (x, y) => side(y) >= x]]) for (const s of [1, -1]) bond(g, { y0, y1, h: s > 0 ? 0.86 : 1.9, len: s > 0 ? 1.35 : 3.4, wild: 0.05, lo: 0.74, spans: (y) => { const O = [];
        let from = null; for (let x = x0; x <= x1 + 0.001; x += 0.06) { const free = f(x, y) && !(s > 0 && y < 14 && abs(x - l) < gap(y) + 0.12);
          if (free && from === null) from = x; if (!free && from !== null) { O.push([from, x - 0.06]); from = null; } } if (from !== null) O.push([from, x1]);
        return O.filter(([a, b]) => b - a > 0.2); }, at: (x, y) => [[x, y, Z + (s > 0 ? 0 : -1.7)], [0, 0, s]] });
    times(16, (i) => { const a = mix(x0, x1, i / 16), b = mix(x0, x1, (i + 1) / 16), m = (a + b) / 2, t = min(hi(a), hi(b)), cut = abs(m - l) < half + 0.2;
      g.box([m, (cut ? sill : t) / 2, Z - 0.85], [b - a, cut ? sill : t, 1.5], { ...D, T: 6, bevel: 0, c: 0.45, skip: '+x-x-y' });
      if (cut) { g.box([m, (top + t) / 2 + 0.1, Z - 0.85], [b - a, t - top - 0.2, 1.5], { ...D, T: 6, bevel: 0, c: 0.45, skip: '+x-x' });
        g.box([m, (sill + top) / 2, Z - 1.4], [b - a, top - sill + 1, 0.3], { ...D, T: 3, bevel: 0, c: 0.62, skip: '+x-x' }); } });
    both((s) => bond(g, { y0: sill, y1: spring, h: 0.8, len: 0.9, spans: () => [[0, 1.2]], at: (q, y) => [[l + s * half, y, Z - q], [-s, 0, 0]] }));
    skin(g, 2, 13, (i, j) => { const [x, y] = A(j / 12); return [x, y, Z - i * 1.25]; }, { tile: 'dressed', T: 2, c: 0.7, out: (p) => [l - p[0], spring - p[1], 0] });
    voussoirs(g, A, 8, 0.36, Z - 0.2, Z + 0.12, { ...D, bevel: 0.04, T: 2, segs: 2 }); sweep(g, times(13, (i) => { const [x, y, u, v] = A(i / 12);
      return [x + u * 0.42, y + v * 0.42, Z + 0.14]; }), SQUARE(0.16, 0.2), { ...D, up: [0, 0, 1], T: 2 });
    both((s) => { g.at({ p: [l + s * (half + 0.14), 0, Z + 0.1] }, () => g.lathe([[0.2, sill], [0.13, sill + 0.24], [0.13, spring - 0.4], [0.24, spring - 0.1]], { n: 9, ...D }));
      slab(g, [l + s * (half + 0.18), spring - 0.04, Z + 0.08], [0.6, 0.2, 0.5]); }); slab(g, [l, sill - 0.12, Z + 0.3], [2.5, 0.26, 1.0], { bevel: 0.06 });
    slab(g, [l, sill - 0.36, Z + 0.15], [2.1, 0.22, 0.6]);
    cornice(g, x0, x1 + 0.4, 15.15, Z, 1); g.box([(x0 + x1) / 2, 14.75, Z - 0.8], [x1 - x0, 0.8, 1.7], { ...D, T: 5, c: 0.7 });
    slab(g, [(x0 + x1) / 2, 0.3, Z + 0.2], [x1 - x0, 0.6, 0.7], { cuts: 4 });
    // the buttress
    const b0 = X(1731), b1 = X(1774), bx = (b0 + b1) / 2, bw = b1 - b0; stack(g, [bx, Z + 0.35], [bw, 1.9], 7.6, 15.0, { h: 0.86, len: 1.2, wild: 0.05 });
    stack(g, [bx, Z + 0.6], [bw + 0.25, 2.5], 0, 6.7, { h: 0.86, len: 1.2, wild: 0.05 });
    g.at({ p: [bx, 7.25, Z + 1.35], r: [0.62, 0, 0] }, () => slab(g, [0, 0, 0], [bw + 0.4, 0.4, 1.3], { bevel: 0.07 }));
    mould(g, [bx, 14.6, Z + 0.35], [bw, 1.9], [[0.12, 0.2], [0.32, 0.26], [0.46, 0.2]]);
    stack(g, [bx, Z + 0.1], [bw - 0.1, 1.5], 15.2, Y(336), { h: 0.8, len: 1.0, wild: 0.06 });
    slab(g, [bx - 0.3, Y(336) + 0.36, Z + 0.1], [bw - 0.9, 0.74, 1.4], { bevel: 0.1 });
    rubble(g, times(9, (i) => { const x = mix(x0 + 1, x1 - 0.3, i / 8); return [x, hi(x) + 0.05, Z - 0.8 + g.R(-0.3, 0.3), g.R(0.8, 1.2)]; }), 0.14);
    rubble(g, [[X(1720), 0.3, Z + 1.2, 0.8], [X(1728), 0.24, Z + 1.7, 0.6], [X(1712), 0.2, Z + 1.7, 0.45]], 0.3);
  };
  // the great arch that sprang from that pier and has come down on its far side
  const half = (g) => {
    on(g, [9.75, -8.9], [15.6, 6.2], (w) => { const I = curve([[1640, 372], [1645, 320], [1658, 250], [1684, 170], [1722, 104], [1774, 48], [1850, 0], [1930, -34]].map(([u, v]) => w.at(u, v)), 4), n = I.length - 1, way = (t) => { const f = t * n, i = min(n - 1, Math.floor(f)), k = f - i, a = I[i], b = I[i + 1], d = [b[0] - a[0], b[1] - a[1]], l = hypot(...d) || 1;
        return [mix(a[0], b[0], k), mix(a[1], b[1], k), -d[1] / l, d[0] / l]; };
      voussoirs(g, way, 13, 1.25, -0.75, 0.75, { ...D, bevel: 0.07, wild: 0.03, T: 3, segs: 1 });
      for (const [z, s] of [[-0.8, -1], [0.8, 1]]) for (const [k, q] of [[1.12, 0.3]]) sweep(g, times(24, (i) => { const [x, y, u, v] = way(i / 24);
        return [x + u * k, y + v * k, z]; }), SQUARE(q, q), { ...D, up: [0, 0, 1], T: 2.6 });
      // the web that is still on it
      for (let k = 0; k < 16; k++) { const t = 0.12 + k * 0.05, [x, y, u, v] = way(min(0.98, t)), m = 2 + Math.floor(3.4 * (1 - t));
        times(m, (j) => g.at({ p: [x + u * (1.7 + j * 0.62), y + v * (1.7 + j * 0.62), 0.3], r: [0, 0, atan2(-u, v) + g.R(-0.04, 0.04)] }, () => slab(g, [0, 0, 0], [1.15, 0.6, 1.5], { bevel: 0.08, c: g.R(0.68, 0.9) })));
      }
      { const a = [9.75, -8.9], f = wallOf(a, [15.6, 6.2]), n = [-f.d[1], f.d[0]], A = (t) => { const [x, y, u, v] = way(t * 0.96);
          return [x + u * 0.7, y + v * 0.7, -0.5];
        }, H = unit([MID[0] - P4[0], 0, MID[1] - P4[1]]), B = (t) => { const q = (t * 0.62) ** 1.15, R = 17, h = 15.4 * q, l = 15.6 * q + 0.7, w = [P4[0] + H[0] * l - a[0], P4[1] + H[2] * l - a[1]];
          return [w[0] * f.d[0] + w[1] * f.d[1], 15.6 + sqrt(max(0, R * R - (R - h) ** 2)), w[0] * n[0] + w[1] * n[1]]; };
        web(g, A, B, [f.d[0] * -9.75 + f.d[1] * 11.1, 9, n[0] * -9.75 + n[1] * 11.1], { h: 0.95, len: 1.7, roof: 0 }); }
      const [x, y] = way(1); rubble(g, [[x + 0.1, y + 0.4, 0.2, 1.1], [x + 0.2, y + 1.0, -0.5, 0.9]], 0.4); });
  };
  // what flies from the walls to the pinnacles. L: the pixels along its back, M: those along its belly
  const flyer = (g, a, b, L, M, w = 0.55) => on(g, a, b, (q) => { const T = L.map((p) => q.at(...p)), B = M.map((p) => q.at(...p)), S = curve(B, 3);
    plate(g, [...T, ...[...S].reverse()], -w + 0.06, w - 0.06, { ...D, T: 2.6, bevel: 0.02, c: 0.4 });
    { const O = [...T, ...[...S].reverse()], inside = (x, y) => { let k = false;
        for (let i = 0, j = O.length - 1; i < O.length; j = i++) if (O[i][1] > y !== O[j][1] > y && x < ((O[j][0] - O[i][0]) * (y - O[i][1])) / (O[j][1] - O[i][1]) + O[i][0]) k = !k;
        return k; }, X = O.map((p) => p[0]), Y = O.map((p) => p[1]), x0 = min(...X), x1 = max(...X), f = 1;
      bond(g, { y0: min(...Y), y1: max(...Y), h: 0.55, len: 0.95, wild: 0.04, lo: 0.74, spans: (y) => { const R = []; let from = null;
          for (let x = x0; x <= x1 + 0.01; x += 0.06) { const k = inside(x, y); if (k && from === null) from = x; if (!k && from !== null) { R.push([from, x]);
              from = null; } } if (from !== null) R.push([from, x1]); return R.filter(([a, b]) => b - a > 0.15); }, at: (x, y) => [[x, y, f * w], [0, 0, f]] });
    } sweep(g, T.map((p) => [...p, 0]), SQUARE(2 * w + 0.4, 0.36), { ...D, up: [0, 1, 0], T: 3, c: 1.06 });
    sweep(g, S.map((p) => [...p, 0]), SQUARE(2 * w + 0.16, 0.34), { ...D, up: [0, 1, 0], T: 5, c: 0.42 }); });
  const flyers = (g) => {
    const b = [px(1775, 43)[0], -11.9], s1 = px(1907, 50), s2 = px(2031, 86), e = px(2180, 38.6), s3 = px(2383, 39.8);
    flyer(g, b, s1, [[1778, 458], [1898, 580]], [[1898, 770], [1874, 760], [1866, 690], [1861, 630], [1845, 588], [1818, 556], [1778, 540]].reverse());
    flyer(g, s1, s2, [[1912, 665], [2031, 744]], [[1912, 727], [1960, 728], [1984, 748], [1998, 780], [2006, 812], [2031, 822]], 0.7);
    flyer(g, e, s3, [[2190, 966], [2366, 1055]], [[2190, 1049], [2220, 1048], [2250, 1056], [2275, 1074], [2291, 1101], [2299, 1132], [2300, 1168], [2312, 1188], [2366, 1190]], 0.4);
    { const q = px(2347, 39.8), y = row(1192, 39.8), at = [q[0], q[1] + 0.1];
      mould(g, [at[0], y, at[1]], [2.3, 1.9], [[0.0, 0.24], [0.08, 0.26], [0.14, 0.2], [0.04, 0.2]]); g.box([at[0], y - 32, at[1]], [2.2, 24, 1.8], { ...D, T: 9, bevel: 0, c: 0.4, skip: '+y-y' });
      stack(g, at, [2.3, 1.9], y - 20, y, { h: 1.1, len: 1.7, wild: 0.05, lo: 0.36, hi: 0.5 }); }
  };
  // under the way that leaves on the right: a blind arch between the wall of the hall and a last pier
  const under = (g) => {
    const a = [14.4, 3.5], b = [29.6, -6.8]; on(g, a, b, (w) => {
      const L = w.L, [ax, ay] = w.at(2098, 1004), R = 2.8, z = 0.45; const O = [{ x: ax, half: R, y: w.at(2107, 1098)[1], spring: ay }];
      pierced(g, { x0: -1, x1: L, y0: -15, y1: -0.9, L: O, z, ring: 0.8, h: 1.35, len: 2.6, lo: 0.62, tone: 0.84 });
      archivolt(g, ax, R, ay, 0.62, z - 0.9, z + 0.14, 11); archivolt(g, ax, R - 0.4, ay, 0.4, z - 1.3, z - 0.2, 11);
      { const x1 = w.at(2188, 1000)[0] + 1.3, x0 = ax - R - 4; g.box([(x0 + x1) / 2, -7.4, z - 2.0], [x1 - x0, 13.6, 0.3], { ...D, T: 3, c: 0.45 });
        bond(g, { y0: O[0].y, y1: ay + R + 0.6, h: 0.9, len: 1.5, wild: 0.04, lo: 0.42, hi: 0.6, spans: () => [[ax - R - 0.8, ax + R + 0.8]], at: (x, y) => [[x, y, z - 1.8], [0, 0, 1]] });
      } slab(g, [ax + 0.6, O[0].y - 0.2, z + 0.1], [2 * R + 3.6, 0.3, 1.0], { cuts: 4 }); slab(g, [ax + 0.6, O[0].y - 0.5, z], [2 * R + 3.4, 0.3, 0.8], { cuts: 4 });
      cornice(g, -1, L - 0.5, 0.02, z - 0.1, 0.55); g.box([L / 2, -0.5, -1], [L + 1, 0.9, 3], { ...D, T: 5, c: 0.6 });
      const [p0] = w.at(2152, 1000), [p1] = w.at(2182, 1000), c = (p0 + p1) / 2;
      stack(g, [c, z - 0.1], [p1 - p0, 1.3], O[0].y - 0.3, -1.2, { h: 0.95, len: 1.2, wild: 0.04, lo: 0.7, hi: 0.92 });
      mould(g, [c, -1.3, z - 0.1], [p1 - p0, 1.3], [[0.08, 0.3], [0.2, 0.3], [0.32, 0.3], [0.38, 0.2]]);
      mould(g, [c, O[0].y - 0.95, z - 0.1], [p1 - p0, 1.3], [[0.16, 0.3], [0.4, 0.36]]);
      stack(g, [c, z - 0.1], [p1 - p0 + 0.1, 1.4], -27, O[0].y - 0.95, { h: 1.3, len: 1.9, wild: 0.04, lo: 0.6, hi: 0.8 });
    });
  };
  // the corner of the hall that is nearest: rough blocks, and before them a column on its stand. It leans, as it is painted
  const corner = (g) => {
    // it was drawn 12.35 m from the eye; it stands at the end of the balustrade, NEAR times as far and as large, which looks the same from there
    const D0 = 12.35, NEAR = 0.73, [x, z] = px(206, D0), r = 0.455;
    g.at({ p: EYE.map((v) => v * (1 - NEAR)), s: NEAR }, () => g.at({ p: [x, 0, z], r: [0, 0, 0.122] }, () => {
      slab(g, [0.0, -0.5, 0.05], [1.62, 0.3, 1.6], { bevel: 0.06 }); slab(g, [0.0, -0.74, 0.05], [1.46, 0.2, 1.44], { bevel: 0.05 });
      slab(g, [0.0, -0.92, 0.05], [1.4, 0.14, 1.38], { bevel: 0.04 }); slab(g, [0.0, -1.9, 0.05], [1.26, 2.0, 1.24]);
      slab(g, [0.0, -1.9, 0.66], [0.86, 1.4, 0.08], { c: 1.15, bevel: 0.03 }); slab(g, [0.0, -2.85, 0.05], [1.42, 0.18, 1.4], { bevel: 0.05 });
      slab(g, [0.0, -3.15, 0.05], [1.6, 0.4, 1.56], { bevel: 0.06 }); slab(g, [-0.4, -7.3, 0], [2.4, 8, 2.2], { c: 0.6 });
      foot(g, [0, 0], r * 0.86, -0.36, 0.95); column(g, [0, 0], r, 0.24, 11.62, 1.75, { n: 28, drum: 1.25, fine: true }); abacus(g, [0, 0], 1.55, 13.37);
      slab(g, [-0.2, 17, 0], [2.4, 5.4, 2.0], { c: 0.8 });
      // the rough pier it stands against, course by course; its corner is worn and catches the light
      times(21, (i) => { const h = 0.98, y = -4.6 + i * h, q = -0.36 + g.R(-0.035, 0.02), w = i % 2 ? 1.0 : 1.5, t = g.R(0.75, 1), a = 0.34 + g.R(-0.03, 0.03);
        slab(g, [q - w / 2, y + h / 2, a - 0.75], [w - 0.02, h - 0.035, 1.5], { bevel: 0.075, c: t, T: 3 });
        slab(g, [q - w - 0.9, y + h / 2, a - 0.77], [1.76, h - 0.035, 1.5], { bevel: 0.06, c: g.R(0.65, 0.9), T: 3 }); });
    }));
    // the shafts that rise from the first pier into the vault
    { const deep = 21.2, up3 = (L) => curve(L.map(([u, v]) => { const [x, z] = px(u, deep); return [x, row(v, deep), z]; }), 3), away = unit([-0.61, 0, -0.79]);
      for (const [L, k] of [[[[338, 205], [336, 120], [328, 40], [314, -40], [292, -110]], 0.72], [[[372, 205], [376, 120], [386, 40], [404, -40], [432, -110]], 0.7], [[[402, 205], [410, 120], [428, 40], [458, -30], [504, -100]], 0.68]]) rib(g, up3(L), k, () => away, { per: 4, c: 0.95 });
      { const [x, z] = px(346, deep + 1.1); g.at({ p: [x, 0, z], r: [0, 0.65, 0] }, () => g.box([-0.25, 17.4, 0], [1.3, 7, 0.8], { ...D, T: 7, c: 0.4 })); } }
    // over the door beside it: the gallery, dark behind its columns
    on(g, [-17.1, 12.0], [-13.4, 20.4], (w) => { stack(g, [w.L / 2, 1.9], [w.L + 1.5, 0.9], 13.8, 22.5, { h: 1.3, len: 2.4, lo: 0.42, hi: 0.6 });
      g.box([w.L / 2, 13.9, 1.0], [w.L + 1, 0.4, 2.2], { ...D, T: 8, c: 0.6 }); for (const u of [243, 322]) { const [q] = w.at(u, 40);
        foot(g, [q, 0.75], 0.34, 14.1, 0.7); column(g, [q, 0.75], 0.32, 14.55, 18.4, 0.9, { n: 11, plain: true }); } });
  };
  // The first pier behind it, between the door and the saints: a flat strip and a slender column, which lean as they are painted. [column, row] of the middle
  // of each shaft high up and low down
  const second = (g) => { const d = 21.6, y0 = 1.55, y1 = 11.85, lean = 0.067;
    for (const [u, r, flat] of [[322, 0.47, true], [408, 0.54, false]]) { const e = d + (flat ? 0.5 : 0), [x, z] = px(u + 44, e);
      g.at({ p: [x, 0, z], r: [0, 0.42, lean] }, () => { stand(g, [0, 0], 1.5 * (flat ? 0.86 : 1.02), 0, y0 - 0.1);
        if (!flat) { foot(g, [0, 0], r * 0.92, y0 - 0.1, 0.85); column(g, [0, 0], r, y0 + 0.4, y1, 1.75, { n: 20, drum: 1.55, fine: true }); }
        else { mould(g, [0, y0 - 0.1, 0], [0.96, 0.96], [[0.2, 0.18], [0.12, 0.16], [0.05, 0.12]]); times(6, (i) => { const h = (y1 - y0 - 0.2) / 6; slab(g, [0, y0 + 0.3 + h * (i + 0.5), 0], [0.9 + g.R(-0.015, 0.015), h - 0.012, 0.9], { bevel: 0.04, c: g.R(0.86, 1) }); }); mould(g, [0, y1 - 0.05, 0], [0.92, 0.92], [[0.09, 0.13]]);
          slab(g, [0, y1 + 0.95, 0], [0.84, 1.75, 0.84], { c: 0.45 }); leaves(g, 0.46, y1 + 0.15, 1.65, 6, true); volutes(g, 0.47, y1 + 1.35, true); }
        abacus(g, [0, 0], flat ? 1.2 : 1.5, y1 + 1.75, flat ? 1.2 : 1.5, 0.8); }); }
    { const [x, z] = px(352, d + 1.9); stack(g, [x, z], [1.9, 1.6], 0, 15.4, { h: 1.0, len: 1.6, wild: 0.02 }); } };
  // the side of the passage behind the first door
  const passage = (g) => { on(g, [-17.1, 13.9], [-23.1, 16.5], (w) => { bond(g, { y0: 0, y1: 11.8, h: 0.8, len: 1.35, wild: 0.04, lo: 0.24, hi: 0.36, spans: () => [[0, w.L]], at: (x, y) => [[x, y, 0], [0, 0, -1]] });
      g.box([w.L / 2, 5.9, 0.35], [w.L, 11.8, 0.6], { ...D, T: 7, c: 0.2 });
      bond(g, { y0: -2, y1: 11.8, h: 0.8, len: 1.35, wild: 0.04, lo: 0.42, hi: 0.62, spans: () => [[0, w.L]], at: (x, y) => [[x, y, 0.7], [0, 0, 1]] });
      rubble(g, times(5, (i) => [mix(0.4, w.L - 0.4, i / 4), 12.0, 0.35, g.R(0.6, 1.0)]), 0.15); });
    on(g, [-14.7, 19.4], [-20.7, 22.0], (w) => { bond(g, { y0: 0, y1: 11.8, h: 0.8, len: 1.35, wild: 0.04, lo: 0.24, hi: 0.36, spans: () => [[0, w.L]], at: (x, y) => [[x, y, 0], [0, 0, 1]] });
      bond(g, { y0: -2, y1: 11.8, h: 0.8, len: 1.35, wild: 0.04, lo: 0.42, hi: 0.62, spans: () => [[0, w.L]], at: (x, y) => [[x, y, -0.8], [0, 0, -1]] });
      g.box([w.L / 2, 5.9, -0.4], [w.L, 11.8, 0.7], { ...D, T: 7, c: 0.2 }); }); };
  // a flag that broke: its corners are gone and no side of it is straight
  const flagstone = (g, w, d, y0, y1, c) => { const J = (a) => g.R(-a, a), P = [];
    for (const [x, z] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) { const q = g.R(0.06, 0.22), s = g.R(0.06, 0.22), X = (x * w) / 2, Z = (z * d) / 2, one = [X - x * q * w * 0.5, Z + J(0.03)], two = [X + J(0.03), Z - z * s * d * 0.5];
      P.push(...(x * z > 0 ? [two, one] : [one, two])); } g.at({ r: [-PI / 2, 0, 0] }, () => plate(g, P, y0, y1, { ...D, T: 3, bevel: 0.1, c })); };
  // a balustrade from a to b with n stout balusters; c: how light its stone is, lit: how light the balusters are
  const warmer = (g, by, work) => { const n0 = g.c.length; work(); for (let i = n0; i < g.c.length; i++) g.c[i] *= by[(i - n0) % 3]; };
  const baluster = (g, c) => { slab(g, [0, 0.36, 0], [0.36, 0.1, 0.36], { bevel: 0.03, c });
    g.lathe([[0.15, 0.4], [0.16, 0.44], [0.085, 0.5], [0.12, 0.57], [0.17, 0.68], [0.165, 0.75], [0.105, 0.88], [0.075, 0.97], [0.12, 1.01], [0.085, 1.05], [0.15, 1.12]], { n: 11, ...D, T: 2, c }); };
  const run = (g, a, b, n, c = 0.66, lit = c) => on(g, a, b, (w) => { const L = w.L, k3 = (k) => (c * k) / 0.66;
    for (const [y, z, k] of [[1.385, 0.31, 1.3], [1.21, 0.24, 0.9], [0.3, 0.305, 1.1]]) slab(g, [L / 2, y, z], [L, 0.035, 0.05], { cuts: 5, bevel: 0.006, c: k3(k) });
    slab(g, [L / 2, 1.3, 0], [L, 0.2, 0.62], { cuts: 3, bevel: 0.05, c }); slab(g, [L / 2, 1.16, 0], [L, 0.1, 0.46], { cuts: 3, bevel: 0.03, c });
    slab(g, [L / 2, 0.16, 0], [L, 0.32, 0.6], { cuts: 3, bevel: 0.05, c });
    for (let i = 0; i < n; i++) g.at({ p: [((i + 0.5) / n) * L, 0, 0], r: [0, g.R(3), 0] }, () => baluster(g, lit)); });
  // the balustrades at the right, the side towards us warm from the candles before them: two straight ones, one round the corner, and beside the way out
  const sideRails = (g) => { const WARM = [1.3, 1.02, 0.76], PALE = [0.98, 1, 1.05]; warmer(g, WARM, () => run(g, [14.35, 3.75], [13.2, 9.45], 8, 1.0, 1.35)); warmer(g, PALE, () => { run(g, [15.0, 2.95], [20.6, -0.8], 10, 1.0, 1.3); run(g, [21.45, -1.4], [28.2, -5.95], 12, 1.0, 1.3); });
    const P = curve([[12.95, 9.95], [12.72, 11.0], [12.22, 12.3], [11.4, 13.7], [10.5, 14.9], [9.7, 15.6]], 3), at = (y) => P.map(([x, z]) => [x, y, z]), o = { ...D, up: [0, 1, 0], T: 3 };
    warmer(g, WARM, () => { sweep(g, at(1.3), SQUARE(0.46, 0.2), o); sweep(g, at(1.15), SQUARE(0.34, 0.12), o); sweep(g, at(0.16), SQUARE(0.6, 0.32), o);
      let left = 0.36; for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], l = hypot(b[0] - a[0], b[1] - a[1]); for (; left < l; left += 0.66) { const t = left / l; g.at({ p: [mix(a[0], b[0], t), 0, mix(a[1], b[1], t)] }, () => baluster(g, 1.35)); } left -= l; } }); };
  // the ledge under the balustrades, and the broken end of the floor
  const ledge = (g) => {
    const E = [[-8.6, 22.7], [-4.15, 19.65], [2.05, 20.35], [4.7, 19.55]]; for (let i = 1; i < E.length; i++) on(g, E[i - 1], E[i], (w) => { const L = w.L;
      slab(g, [L / 2, 0.15, 0.04], [L + 0.05, 0.3, 0.56], { cuts: max(2, Math.round(L / 1.9)), bevel: 0.05, wild: 0.04, c: 1.02 });
      for (const [y, h, d, c] of [[-0.12, 0.26, 0.45, 1], [-0.36, 0.22, 0.32, 0.9], [-0.98, 1.04, 0.12, 1.0], [-1.6, 0.24, 0.4, 1.2], [-1.84, 0.24, 0.26, 1.1]]) slab(g, [L / 2, y, d / 2 - 0.7], [L + (i === 2 ? 0.3 : 0.1), h, d + 1.4], { cuts: max(2, Math.round(L / 2.5)), bevel: 0.05, skip: '-z-y', c });
      bond(g, { y0: -5.2, y1: -1.95, h: 0.8, len: 1.5, lo: 0.8, hi: 1.15, spans: () => [[-0.1, L + 0.1]], at: (x, y) => [[x, y, 0.0], [0, 0, 1]] });
      bond(g, { y0: -25, y1: -5.2, h: 1.3, len: 2.4, wild: 0.05, lo: 0.5, hi: 0.72, spans: () => [[-0.1, L + 0.1]], at: (x, y) => [[x, y, -0.2 + 0.035 * (y + 5.2)], [0, 0, 1]] });
      g.box([L / 2, -13, -1.2], [L, 24, 0.6], { ...D, T: 7, c: 0.24 }); });
    // the last flags, still in their courses, cracked and tipped a little; then one body of rock that falls away
    { const Q = [[4.7, 19.75], [5.6, 18.75], [6.6, 17.75], [7.7, 17.25], [8.7, 16.5], [9.4, 15.75]];
      Q.forEach(([x, z], i) => { for (let k = 0; k < 2; k++) { const a = atan2(x, z - 4.7) + g.R(-0.05, 0.05), o = -0.55 + k * 0.5 + g.R(-0.12, 0.12), s = (k - 1) * g.R(0.1, 0.45), w = g.R(0.6, 1.35), d = g.R(0.5, 0.95);
          g.at({ p: [x + sin(a) * o + cos(a) * s, -0.02 - 0.05 * k * k * g.R(0.4, 1.4), z + cos(a) * o - sin(a) * s], r: [0.07 * k * g.R(0, 2), a + g.R(-0.14, 0.14), g.R(-0.05, 0.05)] }, () => { for (const [k, y0, y1, tone] of [[1, -0.42 - 0.1 * g.R(0, 1), 0.02, g.R(0.95, 1.2)]]) flagstone(g, w * k, d * k, y0, y1, tone);
          }); } });
      const L = new Lump(78), R = L.R, block = (p, e, a, t, k) => { const c = cos(a), s = sin(a), ct = cos(t), st = sin(t), big = hypot(...e);
        L.put((x, y, z) => { const X = x - p[0], Y0 = y - p[1], Z = z - p[2], u0 = X * c - Z * s, w = X * s + Z * c, u = u0 * ct - Y0 * st, v = u0 * st + Y0 * ct, A = abs(u) - e[0], B = abs(v) - e[1], D = abs(w) - e[2];
          return max(A, B, D, (A + B) * 0.7 + 0.12, (A + D) * 0.7 + 0.14, (B + D) * 0.7 + 0.12, (A + B + D) * 0.58 + 0.19); }, p.map((v) => v - big), p.map((v) => v + big), k); };
      for (let j = 0; j < 10; j++) for (let i = 0; i < 8; i++) { const t = (i + R(0.1, 0.9)) / 8, y = -0.95 - j * 0.8 + R(-0.25, 0.25), o = 0.05 - j * 0.13 + R(-0.28, 0.28);
        block([mix(4.5, 8.3 - j * 0.12, t) + 0.55 * o, y, mix(19.3, 15.9, t) + 0.8 * o], [R(0.45, 0.85), R(0.3, 0.55), R(0.45, 0.8)], -0.7 + R(-0.6, 0.6), R(-0.28, 0.28), 0.02);
      } for (let i = 0; i < 16; i++) { const t = (i + R(0.1, 0.9)) / 16, o = R(-0.35, 0.3);
        block([mix(4.6, 9.3, t) + 0.55 * o, -0.52 + R(-0.12, 0.1), mix(19.5, 15.8, t) + 0.8 * o], [R(0.3, 0.7), R(0.16, 0.3), R(0.3, 0.6)], -0.7 + R(-0.7, 0.7), R(-0.3, 0.3), 0.02);
      } L.cast(g, { cell: 0.1, tris: 6000, tile: 'stone', T: 2.6, look: (p, n) => { const e = 0.35, ao = clamp(L.at(p[0] + n[0] * e, p[1] + n[1] * e, p[2] + n[2] * e) / e), k = (0.85 + 0.75 * max(0, n[1]) + 0.25 * n[2]) * (0.35 + 0.75 * ao);
          return [k, k * 0.97, k * 0.93]; } }); }
    // what is left of the rail before the second post, and one baluster broken off
    { const q = (t) => [mix(-4.1, 2.0, t), mix(19.4, 20.2, t)], a = -0.13; for (const [t, w, y] of [[0.878, 0.66, 1.27], [0.845, 1.05, 0.13]]) { const [x, z] = q(t);
        g.at({ p: [x, y, z], r: [0, a, 0] }, () => slab(g, [0, 0, 0], [w, 0.26, 0.62], { bevel: 0.05 }));
      } for (const [t, h] of [[0.885, 1.14], [0.775, 0.62]]) { const [x, z] = q(t);
        g.at({ p: [x, 0, z] }, () => g.lathe([...[[0.15, 0.24], [0.14, 0.32], [0.08, 0.38], [0.17, 0.56], [0.16, 0.66], [0.09, 0.88], [0.07, 0.95], [0.12, 1.02], [0.13, 1.14]].filter(([, y]) => y <= h + 0.05), [0, h + 0.03]], { n: 11, ...D }));
      } }
    // the posts of the balustrades: a foot, a panelled block and a low point on top
    for (const [x, z, a, k = 1, warmed] of [[-4.1, 19.4, 0.12, 0.93], [2.0, 20.2, -0.25, 0.92], [9.42, 15.7, 0.5, 0.65, true], [12.98, 9.9, 0.35, 0.72, true], [14.55, 3.3, 0.75, 0.86], [21.0, -1.1, 0.98], [28.6, -6.2, 0.98], [23.8, -17, 0.2]]) g.at({ p: [x, 0, z], r: [0, a, 0], s: [k, 1, k] }, () => { const n0 = g.c.length; slab(g, [0, 0.15, 0], [1.02, 0.3, 1.02], { bevel: 0.05 });
      slab(g, [0, 0.37, 0], [0.9, 0.14, 0.9], { bevel: 0.04 }); slab(g, [0, 0.95, 0], [0.76, 1.06, 0.76], { bevel: 0.03, c: 0.9 });
      times(4, (i) => g.at({ r: [0, (i * PI) / 2, 0] }, () => { for (const [u, v, w, h] of [[0, 1.36, 0.6, 0.07], [0, 0.55, 0.6, 0.07], [-0.27, 0.955, 0.07, 0.8], [0.27, 0.955, 0.07, 0.8]]) slab(g, [u, v, 0.39], [w, h, 0.05], { bevel: 0, c: 1.05, skip: '-z' });
      })); slab(g, [0, 1.52, 0], [0.88, 0.1, 0.88], { bevel: 0.03 }); slab(g, [0, 1.65, 0], [1.06, 0.18, 1.06], { bevel: 0.05, c: 1.05 });
      slab(g, [0, 1.78, 0], [0.86, 0.1, 0.86], { bevel: 0.05, c: 0.95 }); if (warmed) for (let i = n0; i < g.c.length; i += 3) { g.c[i] *= 1.75; g.c[i + 1] *= 1.3; g.c[i + 2] *= 0.95; } });
    run(g, [-8.25, 22.5], [-4.55, 19.74], 10); run(g, [-3.6, 19.48], [-0.55, 19.88], 6);
    const L = new Lump(77); for (let i = 0; i < 34; i++) { const t = L.R(), y = -1.2 - 13 * t ** 1.2, k = L.R(), a = [mix(3.4, 7.8, k), mix(18.6, 15.4, k)];
      L.slab([a[0] - 0.9 * t + L.R(-0.3, 0.3), y, a[1] - 1.4 - 1.6 * t + L.R(-0.5, 0.6)], [L.R(1.4, 2.8), L.R(1.2, 2.4), L.R(1.8, 3)], 0.12, 0.16);
    } L.cast(g, { cell: 0.3, tris: 1700, tile: 'stone', T: 3, look: (p, n) => { const k = 0.5 + 0.3 * max(0, n[1]); return [k, k * 0.98, k * 0.98]; } });
    // the wall under the edge on the right, from the break to the way out
    const R = [[9.5, 15.95], [11.85, 13.05], [13.35, 10.0], [14.8, 3.6]];
    for (let i = 1; i < 4; i++) on(g, R[i - 1], R[i], (w) => { cornice(g, -0.1, w.L + 0.1, 0.02, 0.1, 0.5);
      bond(g, { y0: i === 3 ? -9 : -2.6, y1: -0.7, h: i === 3 ? 1.7 : 0.95, len: 3, lo: 0.55, hi: 0.78, spans: () => [[-0.2, w.L + 0.2]], at: (x, y) => [[x, y, 0.1], [0, 0, 1]] });
      g.box([w.L / 2, i === 3 ? -5 : -1.5, -0.55], [w.L, i === 3 ? 9 : 2.4, 1.1], { ...D, T: 7, c: 0.35 }); });
  };
  const brazier = (g, [x, z], a0) => g.at({ p: [x, 0, z], r: [0, a0, 0], s: 0.85 }, () => { const m = { ...BZ, c: [0.4, 0.36, 0.3], T: 1.8 };
    g.lathe([[0, 0.56], [0.2, 0.58], [0.5, 0.66], [0.86, 0.88], [1.07, 1.2], [1.13, 1.46], [1.11, 1.52], [1.2, 1.56], [1.22, 1.66], [1.14, 1.7], [1.06, 1.68]], { n: 26, ...m });
    g.lathe([[1.06, 1.68], [1.0, 1.42], [0.6, 1.36], [0, 1.4]], { n: 20, ...m, c: 0.22 });
    times(4, (i) => g.at({ r: [0, (i / 4) * TAU + 0.5, 0] }, () => { rod(g, [[0, 1.42, 1.16], [0, 1.16, 1.24], [0, 0.82, 1.0], [0, 0.5, 0.86], [0, 0.22, 1.0], [0, 0.05, 1.2], [0, 0.06, 1.34]], (t) => 0.085 - 0.03 * abs(t - 0.4), 5, m);
      slab(g, [0, 1.36, 1.17], [0.2, 0.3, 0.1], { ...m, bevel: 0.03 }); })); rod(g, times(17, (i) => { const a = (i / 16) * TAU;
      return [sin(a) * 0.88, 0.42, cos(a) * 0.88]; }), 0.05, 5, m);
    both((s) => rod(g, times(9, (i) => { const a = (i / 8) * TAU; return [s * (1.24 + 0.05 * cos(a)), 1.3 + 0.17 * sin(a), 0.17 * cos(a)]; }), 0.035, 4, m));
    times(9, (i) => { const a = g.R(TAU), q = 0.8 * sqrt(g.R(1)); slab(g, [sin(a) * q, 1.5, cos(a) * q], [0.3, 0.16, 0.24], { tile: 'char', c: 0.6, bevel: 0.05 }); });
  });
  make('halls', 'hallTaperCourt', (g) => { [[577, 1002], [815, 850], [1525, 815]].forEach(([u, v], i) => brazier(g, F(u, v), i * 0.7)); window(g); flank(g); half(g);
    gallery(g); }, { ...up, reach: 1.0 });
  make('halls', 'hallTaperCourt', (g) => { flyers(g); under(g); passage(g); ledge(g);
    grime(g, ([x, y, z]) => max(y < -3 ? 0.3 * clamp((-3 - y) / 8) : 0, x > 4 && x < 10.5 && z > 14 && y < -0.9 ? 0.4 * clamp((-0.9 - y) / 1.6) : 0));
  }, { ...up, reach: 1.0, part: 'edge' });
  // the piers nearest to us, and the two saints of the left-hand wall, who turn to whoever comes in
  make('halls', 'hallTaperCourt', (g) => { corner(g); second(g); sideRails(g);
    mourner(g, 1501, { p: [-16.85, 2.62, 7.45], s: [1.75, 1.95, 1.85], r: [0, 1.15, 0] }); mourner(g, 911, { p: [-17.0, 2.62, 0.62], s: [1.84, 2.1, 1.95], r: [0, 1.2, 0] }); }, { ...up, reach: 1.0, part: 'near' });
  // the canopy in the broken walk: three steps, an altar, four slender columns, a pointed arch with a gable over it and a little spire
  make('halls', 'hallTaperCourt', (g) => { g.at({ p: [17.5, 0, -18.6], r: [0, 0.27, 0] }, () => { mourner(g, 2203, { p: [0, 1.5, -0.1], s: [1.75, 1.62, 1.7] }, 8000);
    slab(g, [0, 0.12, 0.7], [4.3, 0.24, 4.4], { cuts: 4, bevel: 0.05 }); slab(g, [0, 0.36, 0.6], [3.7, 0.26, 3.6], { cuts: 3, bevel: 0.05 }); stand(g, [0, 0.1], 2.5, 0.5, 1.0, 1.9);
    const S = 7.0, H = 1.2, A = pointed(H, S, 0.55), z0 = -1.0, z1 = 1.0; both((s) => { for (const z of [z0, z1]) { stand(g, [s * 1.62, z], 0.62, 0.5, 0.7); foot(g, [s * 1.62, z], 0.2, 1.2, 0.6); column(g, [s * 1.62, z], 0.19, 1.5, S - 1.05, 0.75, { n: 12, drum: 1.5 }); abacus(g, [s * 1.62, z], 0.72, S - 0.3, 0.72, 0.3); }
      slab(g, [s * 1.62, S + 0.15, 0], [0.7, 0.3, 2.7], { bevel: 0.05 }); bond(g, { y0: 0.5, y1: S, h: 0.62, len: 0.9, lo: 0.6, hi: 0.8, spans: () => [[-1.0, -0.35]], at: (d, y) => [[s * 1.52, y, d], [-s, 0, 0]] });
      slab(g, [s * 1.62, S + 0.95, z1 + 0.05], [0.42, 1.3, 0.42]); g.at({ p: [s * 1.62, S + 1.6, z1 + 0.05] }, () => g.lathe([[0.34, 0], [0.34, 0.12], [0.24, 0.16], [0.04, 1.5], [0.1, 1.58], [0, 1.75]], { n: 8, ...D })); });
    // the back of it, and the arch before
    bond(g, { y0: 0.5, y1: S + 2.2, h: 0.62, len: 1.1, lo: 0.5, hi: 0.72, spans: (y) => [[-1.6 + max(0, y - S) * 0.62, 1.6 - max(0, y - S) * 0.62]], at: (x, y) => [[x, y, z0 + 0.1], [0, 0, 1]] });
    g.box([0, S / 2 + 0.4, z0 - 0.1], [3.3, S, 0.3], { ...D, T: 7, c: 0.6 });
    voussoirs(g, A, 13, 0.4, z1 - 0.28, z1 + 0.22, { ...D, bevel: 0.04, gap: 0.012, wild: 0.01, T: 2.4, segs: 1 }); sweep(g, times(17, (i) => { const [x, y, u, v] = A(i / 16); return [x + u * 0.46, y + v * 0.46, z1 + 0.26]; }), SQUARE(0.15, 0.16), { ...D, up: [0, 0, 1], T: 2 });
    const top = S + 4.1; plate(g, [[-1.95, S + 0.3], ...times(9, (i) => { const [x, y, u, v] = A(i / 8); return [x + u * 0.36, y + v * 0.36]; }), [1.95, S + 0.3], [0, top]], z1 - 0.2, z1 + 0.1, { ...D, bevel: 0.03, T: 3 });
    both((s) => { sweep(g, [[s * 2.05, S + 0.25, z1], [0, top + 0.12, z1]], SQUARE(0.5, 0.22), { ...D, up: [0, 0, 1], T: 2 }); times(5, (i) => { const t = (i + 0.7) / 5.6; slab(g, [s * 2.05 * (1 - t), S + 0.42 + (top - S - 0.1) * t, z1 + 0.05], [0.24, 0.26, 0.24], { bevel: 0.07 }); });
      skin(g, 2, 2, (i, j) => [s * 2.0 * (1 - i), S + 0.3 + (top - S - 0.3) * i, mix(z0 - 0.2, z1, j)], { tile: 'dressed', T: 4, c: 0.7, out: () => [s, 0.6, 0] }); });
    g.at({ p: [0, top, z1] }, () => g.lathe([[0.2, 0], [0.26, 0.14], [0.12, 0.3], [0.05, 1.0], [0.12, 1.08], [0, 1.3]], { n: 8, ...D })); slab(g, [0, top + 0.95, z1], [0.5, 0.12, 0.12]);
  }); }, { ...up, reach: 1.0, part: 'walk' });
  make('halls', 'hallTaperCourt', (g) => wax(g), { part: 'wax', deep: 0, origin: 'base' });
}

/* ---------- wax that has run and set, where the painting shows it ---------- */
// Strokes traced from the painting: each a line of [across, down, half as wide]. Tells how deep inside the wax a place is (below 0: bare stone),
// how thick the wax is there and how round its back. `melt`: how far two strokes that come close flow into one another
const traced = (strokes, melt, full) => {
  const S = strokes.flatMap((L) => (L.length === 1 ? [[L[0], L[0]]] : L.slice(1).map((b, i) => [L[i], b]))).map(([a, b]) => { const r = max(a[2], b[2]) + melt * 2;
    return { a, b, x: b[0] - a[0], y: b[1] - a[1], l: (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 || 1e-9, lo: [min(a[0], b[0]) - r, min(a[1], b[1]) - r], hi: [max(a[0], b[0]) + r, max(a[1], b[1]) + r] };
  });
  return (u, v) => {
    let deep = -9e9, back = 0;
    const wild = full > 1 ? 1.5 * sin(u * 0.13 + 1.6 * sin(v * 0.07)) + 1.2 * sin(v * 0.15 + 1.8 * sin(u * 0.08)) : full * (0.12 * sin(u * 9 + 2 * sin(v * 6)) + 0.1 * sin(v * 12 + 2 * sin(u * 5)));
    for (const { a, b, x, y, l, lo, hi } of S) {
      if (u < lo[0] || u > hi[0] || v < lo[1] || v > hi[1]) continue;
      const t = clamp(((u - a[0]) * x + (v - a[1]) * y) / l), r0 = mix(a[2], b[2], t), r = r0 + wild * clamp(r0 / (full * 0.8) - 0.8), d = r - hypot(u - a[0] - x * t, v - a[1] - y * t), h = max(melt - abs(d - deep), 0) / melt;
      deep = max(deep, d) + (h * h * melt) / 4; if (d > 0) back = max(back, r * (1 - (1 - d / r) ** 2));
    }
    return { deep, thick: deep > 0 ? (0.62 * sqrt(full) * deep) / sqrt(deep + full * 0.2) + 0.3 * min(back, full * 1.4) : 0 };
  };
};
// One sheet of wax. `bed`: rows of places on the stone below it, from above to below; `amount(p, i, j)`: { deep, thick } there, in metres.
// Where it ends its edge follows the strokes and not the net. `keep`: what part of its triangles is left when flat places are thinned out
const sheet = (g, bed, amount, out, { keep = 0.25, tone = 1, hang = 0.8, rim = 0.58, folds = [0.7, 0.07], hue = [1, 0.95, 0.83], T = 1.7 } = {}) => {
  const rows = bed.length, cols = bed[0].length, at = (A, i, j) => A[max(0, min(rows - 1, i))][max(0, min(cols - 1, j))], slope = (A) => A.map((r, i) => r.map((p, j) => { const n = unit(cross(sub(at(A, i, j + 1), at(A, i, j - 1)), sub(at(A, i + 1, j), at(A, i - 1, j)))), o = typeof out === 'function' ? out(p) : out;
    return dot(n, o) < 0 ? n.map((v) => -v) : n; }));
  const N = slope(bed), Q = bed.map((r, i) => r.map((p, j) => amount(p, i, j))), W = bed.map((r, i) => r.map((p, j) => add(p, N[i][j], Q[i][j].thick * (1 - 0.55 * max(0, N[i][j][1]))))), M = slope(W);
  const P = [], nor = [], col = [], I = [], ids = new Map();
  // it lets light through: dark where it is thin and the stone shows, dark in the folds and where it hangs, pale on its backs and where it lies
  const look = (i, j) => { const q = Q[i][j]; let s = 0, c = 0;
    for (const [a, b] of [[0, 3], [0, -3], [3, 0], [-3, 0], [0, 6], [0, -6]]) { s += at(Q, i + a, j + b).thick; c++;
    } const fold = clamp(0.5 + (q.thick - s / c) / folds[1]), thin = clamp(q.thick / 0.05);
    return tone * mix(0.6, 1, thin) * mix(folds[0], 1.13, fold) * mix(hang, 1.08, clamp(M[i][j][1] * 1.3)); };
  const put = (key, make) => { if (!ids.has(key)) { const [p, n, k] = make(); ids.set(key, P.length / 3); P.push(...p); nor.push(...n);
      col.push(...hue.map((v, a) => v * k * mix([0.97, 0.91, 0.8][a], [1.1, 1.06, 0.97][a], 0.5 + 0.5 * n[1]))); } return ids.get(key); };
  const corner = (i, j) => put(`${i},${j}`, () => [W[i][j], M[i][j], look(i, j)]);
  const edge = ([i, j], [k, l]) => put([`${i},${j}`, `${k},${l}`].sort().join('|'), () => { const a = Q[i][j].deep, b = Q[k][l].deep, t = a / (a - max(b, -9)), p = bed[i][j].map((v, q) => mix(v, bed[k][l][q], t));
    return [add(p, N[i][j], -0.012), unit(add(M[i][j], sub(bed[k][l], bed[i][j]), 14)), rim * tone]; });
  const face = (V) => { const F = []; V.forEach((a, k) => { const b = V[(k + 1) % 3], x = Q[a[0]][a[1]].deep > 0, y = Q[b[0]][b[1]].deep > 0; if (x) F.push(corner(...a));
      if (x !== y) F.push(x ? edge(a, b) : edge(b, a)); }); for (let k = 2; k < F.length; k++) I.push(F[0], F[k - 1], F[k]); };
  for (let i = 1; i < rows; i++) for (let j = 1; j < cols; j++) { const a = [i - 1, j - 1], b = [i - 1, j], c = [i, j], d = [i, j - 1];
    if ((i + j) % 2) { face([a, b, c]); face([a, c, d]); } else { face([a, b, d]); face([b, c, d]); } }
  if (!I.length) throw new Error('no wax there');
  let turned = 0;
  for (let t = 0; t < I.length; t += 3) { const [a, b, d] = [0, 1, 2].map((k) => P.slice(I[t + k] * 3, I[t + k] * 3 + 3)), m = nor.slice(I[t] * 3, I[t] * 3 + 3);
    turned += dot(cross(sub(b, a), sub(d, a)), m) < 0 ? -1 : 1; }
  const J = MeshoptSimplifier.simplifyWithAttributes(new Uint32Array(I), new Float32Array(P), 3, new Float32Array(nor), 3, [0.25, 0.25, 0.25], null, Math.round((I.length / 3) * keep) * 3, 0.02, ['LockBorder'])[0], to = new Map(), u0 = g.R(2), v0 = g.R(2), wave = (x) => abs(((x % 2) + 2) % 2 - 1);
  for (let t = 0; t < J.length; t += 3) g.i.push(...(turned < 0 ? [0, 2, 1] : [0, 1, 2]).map((k) => { const v = J[t + k], q = (A) => [A[v * 3], A[v * 3 + 1], A[v * 3 + 2]];
    if (!to.has(v)) { const p = q(P);
      to.set(v, g.v(p, q(nor), g.uv('wax', wave(u0 + (p[0] + p[2] * 0.62 + p[1] * 0.12) / T), wave(v0 + (p[1] - p[2] * 0.55 + p[0] * 0.09) / T)), { c: q(col) }));
    } return to.get(v); }));
};
// The stone a fall of wax lies on: a way over rail and ledge, [which of the lines, out from it, height], drawn from pixel u0 to u1 of the painting.
// Its corners are rounded, as wax does not follow a sharp one
const over = (lines, way, u0, u1, step, rows) => {
  const L = lines.map(([a, b]) => ({ a, ...wallOf(a, b) })), P = []; way.forEach(([k, e, y], i) => { if (!i) return P.push([k, e, y]);
    const [k0, e0, y0] = way[i - 1], n = max(1, Math.round((k === k0 ? hypot(e - e0, y - y0) : 0.12) / rows));
    for (let q = 1; q <= n; q++) P.push(k === k0 ? [k, mix(e0, e, q / n), mix(y0, y, q / n)] : [k, e, y]); });
  const from = L[0].at(u0, 0)[0], n = Math.round((L[0].at(u1, 0)[0] - from) / step), A = P.map(([k, e, y]) => { const { a, d, at } = L[k], s0 = at(u0, 0)[0], s1 = at(u1, 0)[0];
    return times(n + 1, (j) => { const s = mix(s0, s1, j / n); return [a[0] + d[0] * s - d[1] * e, y, a[1] + d[1] * s + d[0] * e]; }); });
  for (let q = 0; q < 7; q++) for (let j = 0; j <= n; j++) { const C = A.map((r) => r[j]);
    for (let i = 1; i < A.length - 1; i++) A[i][j] = C[i].map((v, a) => (C[i - 1][a] + 2 * v + C[i + 1][a]) / 4); }
  return A;
};
// ... with the strokes in the painting's own pixels
const fall = (g, lines, way, [u0, u1], strokes, { step = 0.026, rows = 0.046, melt = 5, ...more } = {}) => { const f = traced(strokes, melt, 13), [a, b] = lines[0], d = unit([b[0] - a[0], 0, b[1] - a[1]]);
  sheet(g, over(lines, way, u0, u1, step, rows), ([x, y, z]) => { const D = EYE[2] - z, m = D / 1210, q = f(1288 + (x - EYE[0]) / m, 596 + (EYE[1] - y) / m);
    return { deep: q.deep * m, thick: q.thick * m }; }, [-d[2], 0.8, d[0]], more); };

function wax(g) {
  const RL = [-7.85, 22.2], RA = [-4.1, 19.4], RB = [2.0, 20.2], RC = [9.5, 15.7], RM = [11.7, 13.0], RD = [13.2, 9.8], RE = [14.6, 3.3], E = [[-8.6, 22.7], [-4.15, 19.65], [2.05, 20.35], [4.7, 19.55]];
  const LEDGE = [[1, 0.1, 0.35], [1, 0.36, 0.34], [1, 0.52, 0.3], [1, 0.6, 0.18], [1, 0.62, 0.0], [1, 0.62, -1.6]], RAIL = [[0, -0.33, 1.42], [0, 0.3, 1.43], [0, 0.35, 1.34], [0, 0.37, 1.15], [0, 0.4, 0.4], ...LEDGE];
  // the front, from the left: over the rail, down between the balusters and out over the ledge. It lies over the lip of the hallFlowSheet that the stage hangs behind
  // each of the four falls, so that both are one piece
  fall(g, [[RL, RA]], RAIL.slice(0, 5), [324, 546], [
    [[334, 1312, 4], [365, 1306, 9], [410, 1296, 13], [460, 1282, 13], [505, 1268, 12], [536, 1256, 6]], [[384, 1312, 8], [403, 1316, 7], [406, 1336, 5], [405, 1358, 2.5]], [[450, 1298, 8], [453, 1322, 5], [455, 1346, 2]], [[480, 1290, 7], [482, 1322, 4.5], [481, 1350, 2]], [[510, 1282, 8], [514, 1318, 5], [515, 1364, 2]], [[526, 1274, 6], [527, 1292, 2]], [[430, 1302, 7], [431, 1316, 2.5]]], { keep: 0.35 });
  fall(g, [[RL, RA], [E[0], E[1]]], RAIL, [630, 850], [
    [[694, 1206, 5], [730, 1200, 11], [768, 1192, 13], [786, 1198, 7]], [[728, 1212, 9], [737, 1228, 11], [738, 1250, 6], [739, 1285, 4.5], [741, 1310, 7], [744, 1330, 14]], [[765, 1205, 11], [766, 1225, 8], [767, 1260, 6], [768, 1285, 8], [771, 1305, 12], [778, 1325, 18]], [[782, 1205, 6], [783, 1225, 3.5], [784, 1247, 2.5]], [[787, 1200, 4], [788, 1222, 3], [791, 1241, 2]], [[716, 1298, 3], [722, 1318, 6], [722, 1340, 10]],
    [[668, 1376, 4], [696, 1366, 10], [732, 1352, 19], [775, 1341, 20], [806, 1330, 11], [828, 1318, 5]], [[716, 1334, 10], [745, 1320, 16], [780, 1314, 16], [802, 1314, 7]], [[720, 1300, 6], [742, 1300, 12]], [[766, 1296, 14], [790, 1306, 10]],
    [[700, 1372, 12], [707, 1395, 8], [712, 1444, 3]], [[735, 1360, 15], [738, 1400, 8], [740, 1470, 5]], [[764, 1350, 20], [762, 1400, 13], [764, 1500, 9], [762, 1580, 4]], [[796, 1340, 12], [796, 1385, 6], [798, 1428, 2.5]], [[814, 1332, 11], [813, 1380, 7], [814, 1441, 2.5]]]);
  fall(g, [[RA, RB], [E[1], E[2]]], RAIL, [980, 1190], [
    [[1002, 1178, 6], [1020, 1175, 14], [1060, 1172, 16], [1100, 1172, 15], [1132, 1170, 6]], [[1004, 1188, 7], [1060, 1192, 9], [1112, 1192, 9], [1135, 1182, 5]], [[1008, 1185, 6], [1009, 1205, 4], [1010, 1222, 2]], [[1030, 1190, 12], [1036, 1210, 7], [1037, 1240, 5], [1037, 1262, 5], [1034, 1282, 9], [1030, 1300, 16]], [[1053, 1190, 8], [1056, 1210, 5], [1055, 1245, 4], [1055, 1270, 6], [1064, 1290, 8], [1068, 1300, 6]], [[1084, 1190, 6], [1085, 1212, 3.5], [1086, 1233, 3]], [[1110, 1190, 11], [1113, 1205, 6], [1111, 1235, 4.5], [1110, 1262, 6], [1112, 1285, 10], [1116, 1302, 18]],
    [[992, 1328, 6], [1015, 1324, 16], [1060, 1324, 24], [1110, 1324, 24], [1145, 1320, 14], [1178, 1318, 6]], [[1012, 1312, 8], [1040, 1304, 12]], [[1062, 1306, 10], [1100, 1306, 12], [1146, 1312, 8]], [[1030, 1290, 8], [1034, 1302, 14]], [[1111, 1286, 8], [1115, 1300, 15]],
    [[1004, 1330, 12], [1007, 1370, 9], [1010, 1434, 3]], [[1045, 1335, 22], [1054, 1390, 15], [1056, 1480, 13], [1060, 1600, 5]], [[1088, 1335, 20], [1090, 1400, 11], [1092, 1500, 8], [1090, 1560, 4]], [[1104, 1335, 12], [1103, 1398, 3]], [[1134, 1332, 14], [1132, 1380, 9], [1132, 1449, 5], [1133, 1480, 2]], [[1160, 1322, 10], [1164, 1352, 3]]]);
  fall(g, [[E[1], E[2]], [E[1], E[2]]], [[0, -0.5, 0.2], [0, -0.3, 0.33], ...LEDGE], [1255, 1425], [
    [[1258, 1330, 5], [1290, 1328, 18], [1330, 1328, 22], [1362, 1330, 12]], [[1320, 1312, 16], [1292, 1310, 11]], [[1280, 1350, 8], [1320, 1356, 12], [1352, 1350, 8]], [[1366, 1331, 5], [1390, 1330, 12], [1415, 1332, 6]], [[1350, 1330, 6], [1380, 1318, 6], [1390, 1306, 3]],
    [[1290, 1338, 16], [1298, 1400, 12], [1300, 1520, 6]], [[1325, 1340, 22], [1326, 1400, 17], [1324, 1500, 12], [1326, 1580, 4]], [[1348, 1340, 10], [1346, 1400, 6], [1347, 1440, 2.5]], [[1394, 1334, 11], [1395, 1365, 5], [1396, 1420, 4], [1396, 1432, 2]]]);
  fall(g, [[E[2], E[3]], [E[2], E[3]]], [[0, -0.95, 0.05], [0, -0.45, 0.3], ...LEDGE], [1530, 1692], [
    [[1545, 1303, 14], [1575, 1308, 24], [1610, 1306, 26], [1650, 1298, 24], [1676, 1285, 9]], [[1570, 1327, 12], [1610, 1332, 16], [1650, 1324, 14], [1676, 1315, 8]], [[1545, 1285, 8], [1590, 1275, 10], [1640, 1280, 10], [1672, 1282, 8]],
    [[1568, 1325, 14], [1577, 1370, 9], [1580, 1430, 3]], [[1606, 1328, 20], [1616, 1380, 13], [1618, 1480, 10], [1617, 1560, 4]], [[1640, 1325, 16], [1638, 1372, 8], [1640, 1405, 3]], [[1668, 1310, 12], [1670, 1360, 6], [1667, 1414, 2.5]]]);
  // over the broken edge at the right, and beside the post
  { const A = [7.96, 17.38], B = [9.66, 16.07], line = [[A, B]];
    fall(g, line, [[0, -1.9, 0.05], [0, -0.3, 0.07], [0, 0.02, 0.05], [0, 0.2, -0.08], [0, 0.26, -0.4], [0, 0.3, -6]], [1850, 2050], [
    [[1866, 1157, 4], [1905, 1155, 12], [1950, 1160, 20], [2000, 1150, 22], [2030, 1150, 10]], [[1905, 1174, 8], [1940, 1182, 10], [1965, 1190, 10]], [[1890, 1116, 10], [1950, 1125, 20], [2000, 1130, 14]], [[1970, 1190, 12], [1995, 1180, 14], [2020, 1165, 14]],
    [[1964, 1200, 8], [1963, 1230, 5], [1965, 1265, 4], [1965, 1294, 2]], [[1976, 1195, 8], [1974, 1225, 4], [1972, 1246, 2]], [[1988, 1190, 12], [1988, 1230, 9], [1985, 1280, 8], [1983, 1320, 7], [1988, 1370, 6], [1992, 1420, 5], [1992, 1475, 3]], [[2004, 1180, 13], [2005, 1230, 11], [2002, 1290, 10], [1997, 1350, 10], [1994, 1400, 8], [1992, 1460, 5], [1990, 1530, 2]], [[2012, 1180, 10], [2015, 1220, 8], [2010, 1265, 6], [2005, 1310, 3]], [[2026, 1160, 10], [2029, 1190, 7], [2028, 1225, 6], [2028, 1251, 4]], [[2033, 1150, 6], [2035, 1180, 4], [2033, 1215, 2]]], { step: 0.03, rows: 0.055, tone: 0.9, folds: [0.45, 0.045] });
  }
  fall(g, [[[9.9, 15.6], [10.95, 14.9]]], [[0, -0.5, 1.43], [0, 0.02, 1.42], [0, 0.16, 1.28], [0, 0.26, 0.9], [0, 0.34, 0.3], [0, 0.4, -0.5], [0, 0.42, -4.4]], [2024, 2094], [[[2030, 1052, 12], [2044, 1048, 13], [2060, 1050, 13], [2071, 1068, 12], [2075, 1090, 9]], [[2030, 1075, 14], [2046, 1078, 15], [2062, 1092, 16], [2071, 1118, 11]], [[2040, 1098, 9], [2056, 1108, 14], [2061, 1150, 11], [2056, 1200, 8]], [[2066, 1110, 11], [2068, 1150, 9], [2063, 1190, 8], [2054, 1235, 6], [2050, 1275, 5], [2048, 1308, 3]], [[2056, 1130, 8], [2051, 1170, 6], [2047, 1200, 4.5], [2045, 1229, 2.5]], [[2076, 1100, 5], [2075, 1140, 5], [2071, 1180, 3]]], { step: 0.024, rows: 0.05, tone: 1.2, folds: [0.45, 0.045] });
  // on the balustrades of the right-hand side
  // over the curved wall between the two posts: [out from its middle, height], and the strokes in metres [along it, over it, half as wide]
  { const P = curve([[12.72, 11.0], [12.4, 11.9], [11.9, 12.9], [11.4, 13.7]], 14), way = curve([[-0.33, 1.0], [-0.33, 1.36], [-0.2, 1.42], [0.2, 1.42], [0.33, 1.36], [0.35, 1.0], [0.36, 0.4]], 5), s = [0], v = [0];
    P.forEach((p, i) => i && s.push(s[i - 1] + hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1])));
    way.forEach((p, i) => i && v.push(v[i - 1] + hypot(p[0] - way[i - 1][0], p[1] - way[i - 1][1])));
    const f = traced([[[0.75, 0.62, 0.12], [1.2, 0.72, 0.2], [1.8, 0.7, 0.24], [2.3, 0.74, 0.13]], [[0.9, 0.8, 0.12], [0.92, 1.2, 0.08], [0.93, 1.62, 0.04]], [[1.3, 0.8, 0.16], [1.32, 1.3, 0.11], [1.33, 1.9, 0.05]], [[1.62, 0.9, 0.12], [1.63, 1.4, 0.06]], [[2.0, 0.85, 0.13], [2.02, 1.35, 0.09], [2.02, 1.75, 0.04]], [[1.15, 0.6, 0.1], [1.14, 0.3, 0.07], [1.14, 0.06, 0.04]], [[1.7, 0.6, 0.12], [1.72, 0.25, 0.07]], [[2.1, 0.6, 0.08], [2.1, 0.4, 0.04]]], 0.07, 0.1);
    sheet(g, way.map(([e, y]) => P.map(([x, z], j) => { const [q, r] = [P[max(0, j - 1)], P[min(P.length - 1, j + 1)]], l = hypot(r[0] - q[0], r[1] - q[1]);
      return [x + ((r[1] - q[1]) / l) * e, y, z - ((r[0] - q[0]) / l) * e]; })), (p, i, j) => { const q = f(s[j], v[i]); return { deep: q.deep, thick: q.thick };
    }, [0.6, 1, 0.4], { tone: 0.62 }); }
  fall(g, [[RE, RD]], [[0, -0.25, 1.43], [0, 0.25, 1.43], [0, 0.34, 1.34], [0, 0.36, 1.1], [0, 0.36, 0.3]], [1922, 1990], [[[1934, 862, 6], [1955, 868, 10], [1975, 878, 7], [1984, 881, 3]], [[1944, 875, 5], [1948, 895, 3.5], [1950, 921, 1.8]], [[1957, 878, 4], [1958, 906, 1.5]], [[1934, 868, 4], [1936, 883, 2]]], { step: 0.05, rows: 0.06, tone: 0.9 });
  fall(g, [[[14.6, 3.1], [28.6, -6.2]], [[14.7, 3.9], [28.9, -5.4]]], [[0, -0.28, 1.43], [0, 0.28, 1.43], [0, 0.37, 1.34], [0, 0.39, 1.1], [0, 0.41, 0.3], [1, -0.05, 0.12], [1, 0.3, 0.1], [1, 0.43, -0.06], [1, 0.47, -0.5], [1, 0.47, -7]], [2078, 2194], [
    [[2085, 795, 5], [2110, 790, 8], [2135, 786, 8], [2160, 782, 5]], [[2108, 795, 5], [2107, 830, 4], [2108, 845, 6]], [[2118, 792, 6], [2119, 830, 4], [2122, 846, 7]], [[2130, 790, 4], [2131, 820, 2.5], [2133, 836, 1.6]], [[2158, 785, 5], [2161, 815, 3], [2163, 838, 6]], [[2153, 784, 3], [2152, 806, 1.5]], [[2092, 852, 5], [2115, 848, 9], [2145, 845, 6]], [[2160, 838, 4], [2185, 834, 3]],
    [[2100, 855, 5], [2099, 890, 3], [2097, 936, 1.5]], [[2118, 855, 10], [2116, 890, 8], [2113, 930, 5.5], [2109, 970, 3.5], [2107, 1008, 1.5]], [[2128, 852, 5], [2127, 880, 3], [2126, 901, 1.5]], [[2142, 848, 5], [2139, 885, 3], [2137, 923, 1.5]], [[2166, 842, 3.5], [2164, 870, 2.5], [2163, 909, 1.3]], [[2173, 838, 3], [2171, 868, 1.3]]], { step: 0.055, rows: 0.09, melt: 4, tone: 0.85 });
  middle(g);
  high(g);
}

// The steps in the middle. It has come down them on three sides, in streams that run from tread to tread, flow together and part again; in front they
// go over into the stream that is painted on the floor
function middle(g) {
  const Z = 4.7, RIM = [[2.1, 0.872], [4.84, 0.876]], STEPS = [[4.5, 0.875], [4.88, 0.875], [4.945, 0.83], [4.95, 0.68], [5.02, 0.655], [5.43, 0.655], [5.495, 0.61], [5.5, 0.465], [5.57, 0.44], [6.01, 0.44], [6.075, 0.39], [6.08, 0.25], [6.15, 0.225], [6.58, 0.225], [6.645, 0.18], [6.65, 0.14], [6.72, 0.125], [7.7, 0.1]];
  // (the floor sheet of the stage is drawn a little nearer than it lies, so the wax at the foot of the steps lies higher than one would think)
  // along the steps: how far from the first point each lip lies
  const run = STEPS.reduce((o, p, i) => (o.push(i ? o[i - 1] + hypot(p[0] - STEPS[i - 1][0], p[1] - STEPS[i - 1][1]) : 0), o), []), LIP = [2, 6, 10, 14].map((i) => run[i]), FOOT = [3, 7, 11, 15].map((i) => run[i] + 0.03), R0 = 5.7, R = g.R;
  // `soft`: the wax does not follow the steps into their corners but hangs over them, in waves
  const bed = (way, a0, a1, step, fine, soft = 0) => { const n = Math.round(((a1 - a0) * R0) / step); let Q = []; way.forEach(([r, y], i) => { if (!i) return Q.push([r, y]);
      const [r0, y0] = way[i - 1], k = max(1, Math.round(hypot(r - r0, y - y0) / fine)); for (let q = 1; q <= k; q++) Q.push([mix(r0, r, q / k), mix(y0, y, q / k)]); });
    const s = Q.reduce((o, p, i) => (o.push(i ? o[i - 1] + hypot(p[0] - Q[i - 1][0], p[1] - Q[i - 1][1]) : 0), o), []);
    if (soft) { const S = Q.map((p, i) => { let x = 0, y = 0, w = 0; Q.forEach((q, j) => { const e = exp(-(((s[i] - s[j]) / soft) ** 2)); x += q[0] * e; y += q[1] * e; w += e; }); return [x / w, y / w]; });
      Q = Q.map((p, i) => { const m = 0.55, e = 0.045 * clamp((run.at(-1) - s[i] - 0.5) * 2) * clamp((s[i] - 0.25) * 4), a = mix(p[0], S[i][0], m) + e, y = mix(p[1], S[i][1], m) + e; return i < 3 || s[i] > LIP[3] + 0.45 ? p : [a, y]; }); }
    return { s, a: (j) => mix(a0, a1, j / n), P: Q.map(([r, y]) => times(n + 1, (j) => { const a = mix(a0, a1, j / n);
        return [sin(a) * r, y, Z + cos(a) * r * (cos(a) < 0 ? LONG : 1)]; })) }; };
  // the angle at which a step of radius r stands in column u of the painting
  const EDGE = [4.9, 5.45, 6.03, 6.6], turn = (u, r) => { let a = 0; for (let i = 0; i < 30; i++) a = Math.asin(max(-1, min(1, (EYE[0] + ((u - 1288) * (EYE[2] - Z - r * cos(a))) / 1210) / r))); return a; };
  const cascade = (a0, a1, strokes, melt, fat, high, soft, more) => { const B = bed(STEPS, a0, a1, 0.036, 0.046, soft), f = traced(strokes, melt, fat);
    sheet(g, B.P, (p, i, j) => { const q = f(B.a(j) * R0, B.s[i]); return { deep: q.deep, thick: q.thick * high }; }, ([x, , z]) => [x * 0.15, 1, (z - Z) * 0.15], more); };
  // one stream from s0 to s1 (metres along the steps), from x0 to x1 (metres round them): broad where it lies on a tread, thin where it hangs, a drop at its end
  const stream = (x0, x1, s0, s1, w, a = 1.2, b = 0.85) => { const n = max(4, Math.round((s1 - s0) / 0.09)), p = R(TAU), q = R(0.02, 0.06); return times(n + 1, (i) => { const t = i / n, s = mix(s0, s1, t), k = LIP.findIndex((l, j) => s > l - 0.05 && s < FOOT[j] + 0.03);
      return [mix(x0, x1, t) + q * sin(p + s * 4), s, w * (k < 0 ? a : b) * R(0.92, 1.08)]; }); };
  // where it lies on tread k (0: the top): a pool with a waved rim
  const pool = (k, x0, x1, w = 0.17) => { const y = k ? (k < 4 ? mix(FOOT[k - 1], LIP[k], 0.6) : FOOT[3] + 0.2) : LIP[0] - 0.12, n = max(2, Math.round(abs(x1 - x0) / 0.16)); return times(n + 1, (i) => [mix(x0, x1, i / n), y + R(-0.05, 0.05), (i && i < n ? w : w * 0.55) * R(0.75, 1.2)]); };
  const X = (u, k) => turn(u, EDGE[k]) * R0, END = FOOT[3] + 0.25, S = [];
  // in front: the great stream, a dozen runs side by side that leave a gap here and there
  for (const [u, v, w, to] of [[1108, 1096, 0.028, 1], [1118, 1108, 0.04, 2.2], [1127, 1112, 0.03, 1.4], [1136, 1112, 0.05, 4], [1146, 1128, 0.036, 2.4], [1154, 1132, 0.1, 4], [1163, 1150, 0.06, 3.3], [1171, 1158, 0.15, 4], [1181, 1172, 0.1, 4], [1189, 1186, 0.17, 4], [1199, 1200, 0.1, 4], [1207, 1212, 0.13, 4], [1216, 1224, 0.04, 2.6], [1224, 1230, 0.03, 1.2], [1238, 1240, 0.026, 0.8]])
    S.push(stream(X(u, 0), mix(X(u, 0), X(v, 3), to / 4), 0.15, to === 4 ? END : mix(LIP[Math.floor(to)], (FOOT[Math.floor(to)] + (LIP[Math.floor(to) + 1] ?? END)) / 2, to % 1), w));
  // ... and the lesser one at its right, which gathers on every tread
  for (const [u, v, w, to] of [[1254, 1254, 0.05, 4], [1262, 1264, 0.04, 4], [1272, 1276, 0.028, 1.5], [1290, 1291, 0.026, 0.9]]) S.push(stream(X(u, 0), mix(X(u, 0), X(v, 3), to / 4), 0.15, to === 4 ? END : mix(LIP[Math.floor(to)], FOOT[Math.floor(to)] + 0.05, to % 1), w));
  for (const [k, u0, u1, w] of [[0, 1108, 1240, 0.16], [0, 1236, 1300, 0.14], [1, 1112, 1232, 0.17], [1, 1232, 1296, 0.13], [2, 1106, 1236, 0.17], [2, 1240, 1286, 0.13], [3, 1098, 1240, 0.18], [3, 1236, 1290, 0.14]]) S.push(pool(k, X(u0, max(0, k - 1)), X(u1, max(0, k - 1)), w));
  // the pool in which it stands on the floor
  { const x = (u) => turn(u, 6.95) * R0, y = FOOT[3]; S.push([[x(1066), y + 0.5, 0.05], [x(1092), y + 0.42, 0.14], [x(1130), y + 0.38, 0.22], [x(1175), y + 0.44, 0.33], [x(1215), y + 0.36, 0.2], [x(1262), y + 0.3, 0.13], [x(1304), y + 0.4, 0.05]], [[x(1130), y + 0.5, 0.2], [x(1165), y + 0.7, 0.3], [x(1185), y + 0.8, 0.16]]); }
  cascade(-0.62, 0.14, S.splice(0), 0.08, 0.075, 0.8, 0.26, { keep: 0.4, tone: 0.8, hang: 0.62, rim: 0.62, folds: [0.5, 0.05] });
  // the two sides: it has buried the steps there, further forward the higher they lie
  for (const [back, us, foot] of [[-1.78, [1104, 1066, 1032, 1000], 985], [1.72, [1492, 1522, 1552, 1578], 1592]]) {
    const w = sign(back), a = back * R0; for (let x = a; (X(us[0], 0) - x) * w < 0; x -= w * R(0.18, 0.36)) { let to = 0; us.forEach((u, k) => { if ((X(u, k) - x) * w < 0) to = k + 1; }); if (!to) continue;
      S.push(stream(x, x + w * R(-0.05, 0.12), 0.05, to === 4 ? END + R(-0.1, 0.12) : FOOT[to - 1] + R(-0.1, 0.3), R(0.15, 0.3), 1.15, 0.95)); }
    us.forEach((u, k) => { if (k === 3) S.push(pool(4, a, turn(foot, 6.8) * R0, 0.24)); });
    const [a0, a1] = [back, turn(us[0], 4.9) - w * 0.1].sort((p, q) => p - q);
    cascade(a0 - 0.05, a1 + 0.05, S.splice(0), 0.17, 0.13, 0.42, 0.3, { keep: 0.32, tone: w < 0 ? 0.74 : 0.8, hang: 0.62, rim: 0.42, folds: [0.5, 0.05] });
  }
  // what lies round the feet of the candles on the top, in metres: [column, row, how wide]. It ends in round lobes
  const at = (L) => L.map(([u, v, r]) => [...F(u, v, 0.87), r]), top = [[[1100, 852, 0.6], [1135, 849, 0.7], [1165, 843, 0.55], [1194, 846, 0.24]], [[1392, 846, 0.3], [1408, 846, 0.55], [1436, 848, 0.7], [1452, 860, 0.6]], [[1430, 892, 0.34], [1462, 894, 0.5], [1490, 890, 0.55], [1500, 876, 0.5]], [[1066, 872, 0.42], [1069, 880, 0.5], [1094, 892, 0.42], [1118, 904, 0.36], [1150, 916, 0.36], [1187, 922, 0.42], [1225, 923, 0.34], [1262, 920, 0.26], [1298, 915, 0.16]], [[1069, 878, 0.4], [1080, 858, 0.42], [1092, 843, 0.46], [1120, 846, 0.36], [1150, 838, 0.25], [1182, 833, 0.42], [1220, 829, 0.3], [1256, 826, 0.18]], [[1120, 846, 0.3], [1150, 850, 0.2], [1182, 850, 0.12]], [[1300, 824, 0.2], [1345, 828, 0.32], [1394, 831, 0.4], [1423, 841, 0.48], [1462, 846, 0.34], [1480, 858, 0.4], [1492, 878, 0.44], [1486, 890, 0.36]], [[1440, 884, 0.24], [1410, 884, 0.13]]].map(at);
  for (const [a0, a1] of [[-3.0, 0.25], [0.55, 3.0]]) { const B = bed(RIM, a0, a1, 0.08, 0.08), f = traced(top, 0.22, 0.11);
    sheet(g, B.P, ([x, , z]) => f(x + 0.05 * sin(z * 7 + 2 * sin(x * 5)), z + 0.05 * sin(x * 8 + 2 * sin(z * 4))), [0, 1, 0], { keep: 0.4, tone: 0.86, rim: 0.4, folds: [0.6, 0.05] }); }
}

// On the string over the niches, on the sills and before the saints
function high(g) {
  const T2 = { step: 0.055, rows: 0.09, melt: 5, tone: 0.8, hue: [1, 0.9, 0.72] }, HANG = (y, e = 0.3, l = 3) => [[0, -0.35, y], [0, e, y + 0.01], [0, e + 0.1, y - 0.12], [0, e + 0.13, y - 0.4], [0, e + 0.13, y - l]];
  // from the drops alone, [column, row of its end, half as wide]: a lip along the row they start from, and the runs
  const drops = (v0, D) => [D.map(([u, , w], i) => [u, v0 + (i % 2) * 2, w + 3]), ...D.map(([u, v, w]) => [[u, v0, w + 2], [u, mix(v0, v, 0.35), w], [u + 0.5, v, 1.2]])];
  const W = [[-16.84, 9], [-16.84, -5]], S = wallOf(P3, P4), n = [-S.d[1], S.d[0]], q = (p, e) => [p[0] + n[0] * e, p[1] + n[1] * e], C = [-15.5, 9], D2 = [-15.5, -5];
  fall(g, [W], HANG(14.9, 0.2), [598, 668], drops(305, [[608, 326, 3], [620, 344, 4], [634, 398, 6], [646, 348, 3.5], [656, 356, 3]]), T2);
  fall(g, [W], HANG(14.9, 0.2), [450, 492], drops(262, [[460, 290, 3], [468, 314, 4], [480, 284, 3]]), T2);
  const f = [q(P3, -1.0), q(P4, -1.0)]; fall(g, [f], HANG(15.28, 0.2), [1250, 1314], drops(378, [[1262, 398, 3], [1274, 410, 4], [1288, 416, 4], [1300, 394, 3]]), T2);
  fall(g, [f], HANG(15.28, 0.2), [1428, 1498], drops(378, [[1438, 398, 3.5], [1450, 412, 4], [1461, 470, 6], [1474, 402, 4], [1487, 410, 3.5]]), T2);
  fall(g, [[q(P3, 0.15), q(P4, 0.15)]], HANG(2.5, 0.1, 1.6), [1402, 1490], drops(727, [[1412, 742, 3], [1424, 758, 3.5], [1436, 748, 3.5], [1450, 764, 4], [1464, 742, 3.5], [1478, 752, 3]]), T2);
  { const [x] = px(1686, 43.2);
    fall(g, [[[x - 1.5, -10.8], [x + 1.5, -10.8]]], HANG(3.1, 0.1, 1.4), [1652, 1708], drops(713, [[1662, 730, 3], [1672, 738, 3], [1682, 726, 3], [1690, 742, 3.5], [1699, 728, 2.5]]), T2);
  }
  fall(g, [[C, D2]], HANG(2.45, 0.1, 1.8), [624, 702], drops(778, [[634, 802, 3.5], [648, 824, 4.5], [662, 802, 4], [676, 838, 5], [690, 806, 3.5]]), T2);
  fall(g, [[C, D2]], HANG(2.45, 0.1, 1.8), [494, 550], drops(832, [[504, 852, 4], [518, 878, 5], [530, 858, 4], [540, 846, 3.5]]), T2);
  fall(g, [[[-12.45, 18.4], [-12.45, 15.2]]], HANG(13.08, 0.1, 2.6), [240, 300], drops(120, [[250, 196, 4], [262, 214, 5], [276, 186, 4], [289, 258, 5]]), { ...T2, step: 0.04, rows: 0.07 });
}
