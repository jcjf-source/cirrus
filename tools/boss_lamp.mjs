// Ignace, the Lamplighter, twice over, because the fight has two of him: `tending` after concept-art/bosses/ignace_option_a_tending.jpg
// (a melting coat, a crooked hat, a chandelier for a face) and `open` after ignace_option_b_open.jpg (a cowl of wax, plated arms, eyes
// in the glass, the hat blown off by what was burning under it). Both hang on the same bones. The paintings lie over them, from the
// sheet tools/ignace.py makes. Arms are sculpted straight out to the sides and the poles stand alone behind; js/boss_lamp.js poses it all.
//   python tools/ignace.py && node tools/boss_lamp.mjs
import fs from 'fs';
import { MeshoptSimplifier } from 'meshoptimizer';
import { sculpt, meshPart, ell, cap, box, field, solid } from './sculpt.mjs';
import { add, cross, rgb, sub, unit } from './raw.mjs';

const { hypot, max, min, abs, sin, cos, atan2, sqrt, floor, PI } = Math,
  TAU = PI * 2,
  SIDES = [1, -1];
const mix = (a, b, t) => a + (b - a) * t,
  mixv = (a, b, t) => a.map((v, i) => mix(v, b[i], t)),
  sat = (v) => max(0, min(1, v)),
  smooth = (a, b, v) => ((v = sat((v - a) / (b - a))), v * v * (3 - 2 * v)),
  die = (i) => { const s = sin(i * 127.1 + 3.7) * 43758.5; return s - floor(s); }, // prettier-ignore
  // straight lines through [[x, y, ...], ...], by their first number
  line = (P) => (x) => {
    let i = 0;
    while (i < P.length - 2 && x > P[i + 1][0]) i++;
    const t = smooth(0, 1, sat((x - P[i][0]) / (P[i + 1][0] - P[i][0]))) * 0.35 + 0.65 * sat((x - P[i][0]) / (P[i + 1][0] - P[i][0])),
      r = P[i].slice(1).map((v, k) => mix(v, P[i + 1][k + 1], t));
    return r.length < 2 ? r[0] : r;
  },
  // a smooth line through points, at t from 0 to 1
  along = (P) => (t) => {
    const q = sat(t) * (P.length - 1),
      i = min(P.length - 2, q | 0),
      f = q - i,
      g = (j) => P[max(0, min(P.length - 1, j))];
    return P[0].map((_, c) => {
      const [a, b, d, e] = [g(i - 1)[c], g(i)[c], g(i + 1)[c], g(i + 2)[c]];
      return b + 0.5 * f * (d - a + f * (2 * a - 5 * b + 4 * d - e + f * (3 * (b - d) + e - a)));
    });
  },
  steps = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n, i));

// bones, in the order js/boss_lamp.js builds them; pairs are [its left, its right]
const B = {
  pelvis: 0, spine: 1, chest: 2, neck1: 3, neck2: 4, head: 5, hat: 6, lamp: 7, // six lanterns, 7 to 12
  up: [13, 14], fore: [15, 16], hand: [17, 18], fin: [19, 20], claw: [21, 22], point: [23, 24], nail: [25, 26],
  thigh: [27, 28], shin: [29, 30], foot: [31, 32],
  coat: [33, 34, 35, 36], tail: [37, 38, 39, 40], // front left, front right, back left, back right
  pole: 41, hook: 42, cape: [43, 44],
}; // prettier-ignore
const SH = [0.78, 6.05],
  ELBOW = SH[0] + 1.65,
  WRIST = ELBOW + 1.6,
  HIP = [0.3, 4.0],
  KNEE = HIP[1] - 1.82,
  ANKLE = 0.36,
  POLE = 7.2; // where the crook begins

/* ---------- the sheet ---------- */
const S = 2048,
  PIC = fs.readFileSync(new URL('./ignace.rgb', import.meta.url)),
  // as in ignace.py
  ART = { a: [265, 20, 765, 830, 0, 0, 900, 1458], b: [260, 30, 880, 770, 904, 0, 1116, 1332] },
  VERD = [0, 1468, 290, 280],
  LEATHER = [0, 1754, 290, 290],
  GREEN = [296, 1468, 290, 280],
  BROWN = [296, 1754, 290, 290],
  SKIN = [592, 1468, 200, 280],
  GOLD = [592, 1754, 200, 290],
  BRASS = [904, 1340, 266, 118],
  WAX = [798, 1468, 370, 576],
  PANE = [1180, 1340, 400, 700],
  EYE = [1590, 1340, 420, 700];
const pic = (b, px, py) => { const [l, t, r, d, x, y, w, h] = ART[b]; return [(x + sat((px - l) / (r - l)) * w) / S, (y + sat((py - t) / (d - t)) * h) / S]; }, // prettier-ignore
  fold = (v) => abs(((((v + 1) % 2) + 2) % 2) - 1), // there and back again, so that no seam shows
  patch = ([x, y, w, h], u, v) => [(x + 4 + fold(u) * (w - 8)) / S, (y + 4 + fold(v) * (h - 8)) / S],
  look = (u, v) => { const o = (min(S - 1, (v * S) | 0) * S + min(S - 1, (u * S) | 0)) * 3; return [PIC[o], PIC[o + 1], PIC[o + 2]].map((q) => (q / 255) ** 2.2); }, // prettier-ignore
  // a strip of a painting, along a line [px, py, half its width]: t from end to end, s from -1 to 1 across
  strip = (b, P) => {
    const at = along(P);
    return (t, s) => {
      const [x, y, w] = at(t),
        [a, c] = [at(t - 0.02), at(t + 0.02)],
        [dx, dy] = [c[0] - a[0], c[1] - a[1]],
        l = hypot(dx, dy) || 1;
      return pic(b, x - (dy / l) * w * s, y + (dx / l) * w * s);
    };
  };
// eighty of the first painting's pixels are a metre; his heels are on its line 815, the middle of him on 597
const X = (px) => (px - 597) / 80,
  Y = (py) => (815 - py) / 80;

/* ---------- a mesh, laid out by hand ---------- */
// Every vertex has t: a place on the sheet, how much of it shows, and how deep in shadow it lies;
// and m: how far down a drip it is, how far up a flame (both keep upright however he leans), and whether it is metal
class Kit {
  constructor() {
    Object.assign(this, { p: [], n: [], c: [], m: [], j: [], w: [], i: [], t: [] });
  }
  v(p, n, [u, v], bone, { metal = 0, dark = 0, laid = 1, color } = {}) {
    const c = laid ? look(u, v) : rgb(color);
    this.p.push(...p);
    this.n.push(...unit(n));
    this.c.push(...c.map((q) => q * (1 - 0.8 * dark)));
    this.m.push(0, 0, metal);
    this.t.push(u, v, laid, dark);
    const L = Object.entries(typeof bone === 'object' ? bone : { [bone]: 1 }).filter((q) => q[1] > 0.004).sort((a, b) => b[1] - a[1]).slice(0, 4), // prettier-ignore
      all = L.reduce((a, b) => a + b[1], 0);
    for (let a = 0; a < 4; a++) {
      this.j.push(L[a] ? +L[a][0] : 0);
      this.w.push(L[a] ? L[a][1] / all : 0);
    }
    return this.p.length / 3 - 1;
  }
  // winding follows the normals; what has no area is dropped
  tri(a, b, c) {
    const P = (q) => this.p.slice(q * 3, q * 3 + 3),
      f = cross(sub(P(b), P(a)), sub(P(c), P(a)));
    if (hypot(...f) < 1e-7) return;
    let s = 0;
    for (const q of [a, b, c]) for (let k = 0; k < 3; k++) s += f[k] * this.n[q * 3 + k];
    this.i.push(a, ...(s >= 0 ? [b, c] : [c, b]));
  }
  grid(id, n, m) {
    for (let i = 0; i < n; i++)
      for (let k = 0; k < m; k++) {
        const a = id[i][k], b = id[i][k + 1], c = id[i + 1][k + 1], d = id[i + 1][k]; // prettier-ignore
        this.tri(a, b, c);
        this.tri(a, c, d);
      }
    return this;
  }
  // Cloth: P(u, v), u across and v down it. in: how its other side is painted, or nothing for a single skin
  sheet({ n = 12, m = 12, P, uv, bone, inside, out = (p) => [p[0], 0.1, p[2]], dark, deep = 0.35, thick = 0.035, metal = 0, rows, holes }) {
    const E = 2e-3,
      A = [],
      I = [];
    for (let i = 0; i <= n; i++) {
      A.push([]);
      I.push([]);
      for (let k = 0; k <= m; k++) {
        const [u, v] = [k / m, rows ? rows[i] : i / n],
          [a, b] = [min(1 - E, max(E, u)), min(1 - E, max(E, v))],
          p = P(u, v);
        let N = unit(cross(sub(P(a + E, b), P(a - E, b)), sub(P(a, b + E), P(a, b - E))));
        const o = out(p, u, v);
        if (N[0] * o[0] + N[1] * o[1] + N[2] * o[2] < 0) N = N.map((q) => -q);
        const bn = typeof bone === 'function' ? bone(p, u, v) : bone;
        A[i].push(this.v(p, N, uv(u, v, p), bn, { dark: dark?.(u, v, p) ?? 0, metal }));
        const T = thick * smooth(0, 0.05, min(u, 1 - u)) * smooth(0, 0.04, 1 - v); // the two sides meet at its edges
        if (inside) I[i].push(this.v(p.map((q, c) => q - N[c] * T), N.map((q) => -q), inside(u, v, p), bn, { dark: deep })); // prettier-ignore
      }
    }
    if (!holes) this.grid(A, n, m);
    else for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) holes((k + 0.5) / m, (i + 0.5) / n) || this.grid([[A[i][k], A[i][k + 1]], [A[i + 1][k], A[i + 1][k + 1]]], 1, 1); // prettier-ignore
    if (inside) {
      if (!holes) this.grid(I, n, m);
      else for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) holes((k + 0.5) / m, (i + 0.5) / n) || this.grid([[I[i][k], I[i][k + 1]], [I[i + 1][k], I[i + 1][k + 1]]], 1, 1); // prettier-ignore
    }
    return this;
  }
  // A round thing through points: r(t), uv(t, s) with s going 0 to 1 and back round it
  tube(pts, r, k, uv, bone, o = {}) {
    const n = pts.length - 1,
      id = [];
    let ref = null;
    pts.forEach((p, i) => {
      const d = unit(sub(pts[min(n, i + 1)], pts[max(0, i - 1)]));
      ref = ref ? unit(sub(ref, d.map((q) => q * (ref[0] * d[0] + ref[1] * d[1] + ref[2] * d[2])))) : unit(cross(abs(d[2]) > 0.9 ? [0, 1, 0] : [0, 0, 1], d)); // prettier-ignore
      const f = cross(d, ref),
        t = i / n,
        R = typeof r === 'function' ? r(t) : Array.isArray(r) ? r[i] : r,
        slope = typeof r === 'function' ? (r(max(0, t - 0.02)) - r(min(1, t + 0.02))) * 4 : 0;
      id.push(
        steps(k, (s) => {
          const a = s * TAU,
            q = add(ref.map((v) => v * cos(a)), f, sin(a)), // prettier-ignore
            K = o.shape ? o.shape(t, a) : 1;
          return this.v(add(p, q, R * K), add(q, d, slope), uv(t, s), typeof bone === 'function' ? bone(t, p) : bone, { metal: o.metal, dark: o.dark?.(t, a) ?? 0 });
        }),
      );
    });
    return this.grid(id, n, k);
  }
  // Turned round an upright axis. prof: [[radius, y, swatch, metal], ...] from the bottom up. flat: with n sides, else round
  lathe({ o, s = 1, tilt = [0, 0], prof, n = 6, bone, flat = true, twist = 0.5, rep = 3 }) {
    const turn = tip(tilt),
      P = (r, y, a) => turn([sin(a) * r * s, y * s, cos(a) * r * s]).map((v, i) => v + o[i]);
    for (let i = 0; i < prof.length - 1; i++) {
      const [r0, y0] = prof[i],
        [r1, y1, sw = VERD, metal = 1] = prof[i + 1],
        l = hypot(r1 - r0, y1 - y0) || 1;
      for (let k = 0; k < n; k++) {
        const a = ((k + twist) / n) * TAU,
          b = ((k + 1 + twist) / n) * TAU,
          N = (q) => turn([(sin(q) * (y1 - y0)) / l, (r0 - r1) / l, (cos(q) * (y1 - y0)) / l]),
          mid = (a + b) / 2,
          uv = (q, h) => patch(sw, (q / TAU) * rep + 0.1 * i, h * 0.9 + 0.13 * i),
          id = [[r0, y0, a], [r0, y0, b], [r1, y1, b], [r1, y1, a]].map(([r, y, q]) => this.v(P(r, y, q), N(flat ? mid : q), uv(q, y), bone, { metal })); // prettier-ignore
        this.tri(id[0], id[1], id[2]);
        this.tri(id[0], id[2], id[3]);
      }
    }
    return P;
  }
  ring(c, d, r, w, bone, uv = brass, k = 10, metal = 1, thick = 5) {
    // a hoop of wire round a point, facing along d
    const x = unit(cross(d, abs(d[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0])),
      y = cross(unit(d), x),
      [rx, ry] = Array.isArray(r) ? r : [r, r];
    return this.tube(steps(k, (t) => add(add(c, x, cos(t * TAU) * rx), y, sin(t * TAU) * ry)), w, thick, uv, bone, { metal }); // prettier-ignore
  }
  // a finished mesh, painted by dress(p, n) => [uv, options]
  take(m, dress) {
    const base = this.p.length / 3;
    for (let i = 0, v = 0; i < m.p.length; i += 3, v += 4) {
      const p = m.p.slice(i, i + 3),
        n = m.n.slice(i, i + 3),
        [uv, o = {}] = dress(p, n, m.c.slice(i, i + 3)),
        bn = {};
      for (let a = 0; a < 4; a++) if (m.w[v + a]) bn[m.j[v + a]] = m.w[v + a];
      this.v(p, n, uv, bn, o);
    }
    for (const q of m.i) this.i.push(q + base);
    return this;
  }
  // the same shape and the same picture on it, from as few triangles as that takes
  slim(error) {
    const n = this.p.length / 3,
      seen = new Map(),
      one = Array.from({ length: n }, (_, v) => {
        const k = [...this.p.slice(v * 3, v * 3 + 3).map((q) => Math.round(q * 4e3)), ...this.n.slice(v * 3, v * 3 + 3).map((q) => Math.round(q * 50)), ...this.t.slice(v * 4, v * 4 + 4).map((q) => Math.round(q * 2e3)), ...this.c.slice(v * 3, v * 3 + 3).map((q) => Math.round(q * 200)), ...this.m.slice(v * 3, v * 3 + 3)].join(); // prettier-ignore
        if (!seen.has(k)) seen.set(k, v);
        return seen.get(k);
      }),
      A = new Float32Array(n * 6);
    for (let v = 0; v < n; v++) A.set([...this.n.slice(v * 3, v * 3 + 3), this.t[v * 4], this.t[v * 4 + 1], this.t[v * 4 + 3]], v * 6);
    const [I] = MeshoptSimplifier.simplifyWithAttributes(new Uint32Array(this.i.map((v) => one[v])), new Float32Array(this.p), 3, A, 6, [0.3, 0.3, 0.3, 1.5, 1.5, 0.3], null, 0, error, ['ErrorAbsolute']),
      to = new Map(),
      out = { p: [], n: [], c: [], m: [], j: [], w: [], t: [] };
    this.i = Array.from(I, (v) => {
      if (!to.has(v)) {
        to.set(v, to.size);
        for (const k in out) { const w = 'jwt'.includes(k) ? 4 : 3; out[k].push(...this[k].slice(v * w, v * w + w)); } // prettier-ignore
      }
      return to.get(v);
    });
    return Object.assign(this, out);
  }
}
const tip = ([a, b]) => {
  // leaning forward by a, to its right by b
  const [cx, sx, cz, sz] = [cos(a), sin(a), cos(b), sin(b)];
  return ([x, y, z]) => {
    const X = x * cz - y * sz,
      Y = x * sz + y * cz;
    return [X, Y * cx - z * sx, Y * sx + z * cx];
  };
};
const brass = (t, s) => patch(BRASS, t * 5, 0.1 + 0.8 * s),
  green = (t, s) => patch(VERD, s * 1.6, t * 2),
  hide = (t, s) => patch(LEATHER, s * 2, t * 2),
  tallow = (t, s) => patch(WAX, 0.42 + s * 0.5, 0.05 + t * 0.6);
const make = (o) => meshPart({ ao: 0, ...o }, solid(o.prims));
const mirrored = (f) => SIDES.forEach((s, i) => f(s, i));

/* ---------- what drips ---------- */
// a string of wax with a bead at the end of it
const drop = (K, [x, y, z], l, r, bone, uv = tallow) => {
  const at = K.p.length;
  K.tube([0, 0.45, 0.75, 1].map((t) => [x, y - (l - r * 2.4) * t, z]).concat([[x, y - l + r, z], [x, y - l + r * 0.3, z], [x, y - l, z]]), [r, r * 0.6, r * 0.55, r * 0.9, r * 1.08, r * 0.8, 0.002], 7, uv, bone); // prettier-ignore
  for (let v = at; v < K.p.length; v += 3) K.m[v] = sat(y - K.p[v + 1]);
};
// a candle: the stump, a pool round its foot, runs down its side; and its flame, which is a light
function candle(K, G, [x, y, z], h, r, bone, lean = [0, 0], i = 0) {
  const q = tip(lean),
    at = (p) => q(p).map((v, c) => v + [x, y, z][c]);
  K.tube([-0.12, 0.02, 0.1, 0.45, 0.8, 0.96, 1, 0.97].map((t) => at([0, h * t, 0])), [r * 2.3, r * 1.5, r * 1.12, r, r * 0.95, r * 1.06, r * 0.95, r * 0.3], 9, (t, s) => patch(WAX, 0.3 + 0.13 * s + i * 0.17, 0.1 + 0.35 * t), bone, { shape: (t, a) => 1 + 0.09 * sin(a * 3 + i * 2) + 0.05 * sin(a * 5 + t * 6) }); // prettier-ignore
  for (let k = 0; k < 2; k++) {
    const a = i * 2.1 + k * 2.6;
    drop(K, at([sin(a) * r * 0.95, h * 0.95, cos(a) * r * 0.95]), h * (0.35 + 0.4 * die(i + k * 7)), r * 0.22, bone);
  }
  K.tube([at([0, h * 0.95, 0]), at([0, h + 0.05, 0])], 0.012, 4, hide, bone);
  flame(G, at([0, h + 0.03, 0]), 0.2 + r * 0.9, bone);
}
const HOT = [1.0, 0.62, 0.2],
  BURN = [0.9, 0.28, 0.03],
  EMBER = [0.5, 0.07, 0.004];
// lights have no painting of their own: a point in the middle of the brightest glass, and a colour
function flame(G, [x, y, z], h, bone, lean = [0, 0]) {
  const q = tip(lean),
    W = [[0.05, 0, EMBER], [0.2, 0.14, BURN], [0.24, 0.3, HOT], [0.17, 0.55, HOT], [0.07, 0.82, BURN], [0.004, 1.1, EMBER]]; // prettier-ignore
  const id = W.map(([r, t, c]) =>
    steps(6, (s) => {
      const a = s * TAU,
        d = [sin(a), 0.2, cos(a)],
        v = G.v(q([sin(a) * r * h, t * h, cos(a) * r * h]).map((k, i) => k + [x, y, z][i]), d, [0, 0], bone, { laid: 0, color: 0 });
      G.c.splice(v * 3, 3, ...c);
      return v;
    }),
  ); // prettier-ignore
  for (const row of id) for (const v of row) if (!lean[1]) G.m[v * 3 + 1] = sat(G.p[v * 3 + 1] - y);
  G.grid(id, W.length - 1, 6);
}

/* ---------- lanterns ---------- */
// unit: its glass is a metre high. K takes the frame, G the glass
function lantern(K, G, o, s, bone, { tilt = [0, 0], n = 6, glass = PANE, wide = 1, bare = false } = {}) {
  const turn = tip(tilt),
    w = wide,
    P = K.lathe({ o, s, tilt, n, bone, prof: [
      [0, -1.22], [0.05, -1.12, BRASS], [0.025, -1.04, BRASS], [0.1, -0.98, BRASS], [0.07, -0.93, BRASS], [0.1, -0.87, VERD], [0.24 * w, -0.72, VERD], [0.4 * w, -0.6, VERD], [0.47 * w, -0.56, BRASS], [0.47 * w, -0.5, BRASS], [0.4 * w, -0.48, BRASS],
    ] }); // prettier-ignore
  K.lathe({ o, s, tilt, n, bone, prof: [[0.55 * w, 0.46], [0.66 * w, 0.47, BRASS], [0.68 * w, 0.53, BRASS], [0.6 * w, 0.58, BRASS], [0.44 * w, 0.76, VERD], [0.27 * w, 0.9, VERD], [0.19 * w, 0.95, VERD]] }); // prettier-ignore
  if (!bare) K.lathe({ o, s, tilt, n: 8, flat: false, bone, prof: [[0.19 * w, 0.95], [0.21 * w, 0.99, BRASS], [0.1, 1.04, BRASS], [0.08, 1.1, BRASS], [0.14, 1.17, BRASS], [0.06, 1.24, BRASS], [0.035, 1.34, BRASS], [0, 1.52, BRASS]] }); // prettier-ignore
  const rb = 0.38 * w,
    rt = 0.54 * w,
    at = (r, y, a) => turn([sin(a) * r * s, y * s, cos(a) * r * s]).map((v, i) => v + o[i]);
  for (let k = 0; k < n; k++) {
    const a = ((k + 0.5) / n) * TAU,
      b = ((k + 1.5) / n) * TAU,
      m = (a + b) / 2,
      N = turn([sin(m), 0.05, cos(m)]),
      id = steps(4, (v) => steps(2, (u) => { const y = mix(-0.5, 0.48, v), r = mix(rb, rt, v); return G.v(mixv(at(r, y, a), at(r, y, b), u), N, patch(glass === EYE && k % 2 === 0 ? PANE : glass, 0.03 + 0.94 * u, 0.985 - 0.97 * v), bone); })); // prettier-ignore
    G.grid(id, 4, 2);
    // the bar at this corner, the ridge of the roof over it, and the thorn where they meet
    K.tube([-0.52, 0, 0.48].map((y) => at(mix(rb, rt, (y + 0.5) / 0.98) + 0.012, y, a)), 0.034 * s, 4, brass, bone, { metal: 1 });
    K.tube([[0.63 * w, 0.565], [0.44 * w, 0.77], [0.2 * w, 0.955]].map(([r, y]) => at(r, y, a)), 0.026 * s, 4, brass, bone, { metal: 1 });
    K.tube([[0.66 * w, 0.5], [0.72 * w, 0.58], [0.71 * w, 0.72]].map(([r, y]) => at(r, y, a)), [0.04 * s, 0.03 * s, 0.002], 4, brass, bone, { metal: 1 });
    // a rail across the foot of the glass and one under the roof
    for (const [y, r] of [[-0.44, mix(rb, rt, 0.06)], [0.42, mix(rb, rt, 0.94)]]) K.tube([at(r + 0.008, y, a), at(r + 0.008, y, b)], 0.016 * s, 4, brass, bone, { metal: 1 }); // prettier-ignore
  }
  return P;
}

/* ---------- hands ---------- */
// Long, bony and pale; the last joint of every finger is a claw. As they lie: palm down, fingers out, thumb forward
function hands(K, G, hot) {
  const y = SH[1],
    W = WRIST,
    o = (bone, k) => ({ mirror: true, bone, k, color: 0xffffff }),
    F = [[-0.17, 0.4, 0.33, 0.27, 0], [-0.065, 0.45, 0.38, 0.31, 0], [0.045, 0.46, 0.4, 0.33, 0], [0.15, 0.43, 0.38, 0.33, 1]], // z, then how long each bone is; 1: the one it points with
    claws = [],
    prims = [
      cap([W - 0.25, y, 0], [W + 0.06, y, 0], 0.085, 0.085, o(B.hand, 0)),
      ell(0.26, 0.075, 0.17, { p: [W + 0.26, y, 0], ...o(B.hand, 0.08) }),
    ]; // prettier-ignore
  for (const [z, l0, l1, l2, point] of F) {
    const [b1, b2] = point ? [B.point, B.nail] : [B.fin, B.claw],
      a = [W + 0.42, y + 0.02, z * 0.95],
      b = [a[0] + l0 * 0.72, y + 0.045, z * 1.25],
      c = [b[0] + l1 * 0.8, y + 0.015, z * 1.42],
      d = [c[0] + l2 * 0.35, y - 0.03, z * 1.5];
    prims.push(
      cap([W + 0.08, y + 0.035, z * 0.35], a, 0.035, 0.05, o(B.hand, 0.05)), // the cord along the back of the hand
      ell(0.068, 0.062, 0.06, { p: a, ...o(B.hand, 0.03) }),
      cap(a, b, 0.05, 0.043, o(b1, 0.02)),
      ell(0.06, 0.055, 0.052, { p: b, ...o(b1, 0.02) }),
      cap(b, c, 0.042, 0.037, o(b1, 0.015)),
      ell(0.05, 0.046, 0.044, { p: c, ...o(b2, 0.015) }),
      cap(c, d, 0.038, 0.03, o(b2, 0.012)),
    );
    claws.push([d, [d[0] + l2 * 0.6, y - 0.07, z * 1.53], [d[0] + l2 * 1.15, y - 0.17, z * 1.54], b2, 0.036]);
  }
  const t = [[W + 0.1, y - 0.03, 0.12], [W + 0.27, y - 0.06, 0.3], [W + 0.47, y - 0.07, 0.4], [W + 0.55, y - 0.075, 0.42]]; // prettier-ignore
  prims.push(cap(t[0], t[1], 0.075, 0.055, o(B.hand, 0.05)), ell(0.06, 0.055, 0.06, { p: t[1], ...o(B.hand, 0.02) }), cap(t[1], t[2], 0.048, 0.04, o(B.hand, 0.015)), cap(t[2], t[3], 0.04, 0.032, o(B.hand, 0.01)));
  claws.push([t[3], add(t[3], [0.12, -0.03, 0.03]), add(t[3], [0.24, -0.1, 0.03]), B.hand, 0.036]);
  const m = make({ cell: 0.0165, tris: 4600, span: 5.4, center: [0, y, 0], soft: 0.018, slack: 0.02, seam: 0.01, prims });
  K.take(m, ([x, Y, z], n) => [patch(SKIN, z * 2.4 + 0.5 + n[1] * 0.1, (abs(x) - W) * 1.1), { dark: 0.55 * smooth(-0.2, -1, n[1]) + 0.25 * smooth(0.3, -0.2, n[1]) }]);
  mirrored((s, i) =>
    claws.forEach(([a, b, c, bn, r], k) => {
      const side = (p) => [p[0] * s, p[1], p[2]],
        P = along([a, mixv(a, b, 0.6), b, c].map(side)),
        pts = steps(5, (t) => P(t)),
        R = (u) => r * (1.12 - 1.08 * u ** 1.4);
      if (!hot) return K.tube(pts, R, 6, (u, q) => patch(LEATHER, q, 0.2), bn[i] ?? bn, { dark: (u) => 0.75 - 0.4 * (1 - u) });
      // alight from inside, whitest at the point
      const at = G.p.length / 3;
      G.tube(pts, (u) => R(u) * 1.05, 6, () => [0, 0], Array.isArray(bn) ? bn[i] : bn);
      for (let v = at; v < G.p.length / 3; v++) {
        const u = floor((v - at) / 7) / 5;
        G.t.splice(v * 4, 4, 0, 0, 0, 0);
        G.c.splice(v * 3, 3, ...mixv([0.42, 0.16, 0.05], [1, 0.62, 0.2], smooth(0, 0.8, u)));
      }
      // the finger it points with is lit on one hand, the thumb on the other
      if (k === (i ? 4 : 3)) flame(G, side(c), i ? 0.26 : 0.34, Array.isArray(bn) ? bn[i] : bn, [0, i ? PI / 2 - 0.4 : -PI / 2 + 0.2]);
    }),
  );
}

/* ---------- cloth that hangs from the hips ---------- */
const swing = (split = 0) => ([x, y, z]) => {
  const up = smooth(4.7, 5.5, y),
    low = smooth(4.5, 3.8, y),
    S = { [B.chest]: up, [B.spine]: (1 - up) * smooth(3.9, 4.8, y) * (1 - low), [B.pelvis]: (1 - up) * (1 - smooth(3.9, 4.8, y)) * (1 - low) };
  if (low > 0) {
    const back = smooth(1.1, 2.0, abs(atan2(x, z))),
      t = smooth(2.9, 1.6, y),
      side = y > 3.4 - split ? smooth(-0.12, 0.12, x) : x > 0 ? 1 : 0,
      soft = mix(side, 0.5, smooth(3.4, 4.3, y));
    [soft * (1 - back), (1 - soft) * (1 - back), soft * back, (1 - soft) * back].forEach((w, k) => {
      S[B.coat[k]] = w * low * (1 - t);
      S[B.tail[k]] = w * low * t;
    });
  }
  return S;
}; // prettier-ignore
const leg = (i) => (t, p) => {
    const k = smooth(KNEE + 0.22, KNEE - 0.22, p[1]),
      f = smooth(ANKLE + 0.2, ANKLE - 0.1, p[1]);
    return { [B.thigh[i]]: 1 - k, [B.shin[i]]: k * (1 - f), [B.foot[i]]: f };
  },
  armBone = (i) => (t, p) => {
    const k = smooth(ELBOW - 0.25, ELBOW + 0.25, abs(p[0]));
    return { [B.up[i]]: 1 - k, [B.fore[i]]: k };
  },
  neckBone = (y) => { const a = smooth(6.6, 6.95, y), b = smooth(7.0, 7.3, y), c = smooth(6.25, 6.6, y); return { [B.chest]: 1 - c, [B.neck1]: c * (1 - a), [B.neck2]: a * (1 - b), [B.head]: b }; }; // prettier-ignore

/* ================================================================ tending ================================================================ */
const HEAD = [0, 8.08, 0.05];
// the six small ones: where the middle of its glass is, how big, how it leans
const LAMPS = [
  [-0.7, 8.02, 0.32, 0.5, [0, 0.03]],
  [0.72, 8.04, 0.26, 0.52, [0, -0.04]],
  [-1.0, 7.52, 0.2, 0.5, [0, 0.14]],
  [1.06, 7.55, 0.16, 0.5, [0, -0.15]],
  [-0.46, 7.5, -0.42, 0.46, [0, 0.02]],
  [0.46, 7.5, -0.46, 0.46, [0, -0.02]],
];
function tending() {
  const K = new Kit(),
    G = new Kit();

  /* the coat */
  const half = line([[0.4, 1.78], [1.2, 1.72], [1.9, 1.5], [2.75, 1.17], [3.5, 0.88], [4.1, 0.64], [4.55, 0.57], [5.1, 0.66], [5.6, 0.76], [6.0, 0.78], [6.3, 0.52], [6.5, 0.34]]), // prettier-ignore
    deep = (y) => half(y) * mix(0.84, 0.7, smooth(3.4, 5.4, y)),
    open = line([[0.4, 0.68], [1.5, 0.7], [2.3, 0.66], [3.0, 0.54], [3.6, 0.42], [4.2, 0.27], [4.7, 0.17], [5.4, 0.15], [6.5, 0.12]]),
    // the coat's right side as it was painted: the button edge, and the outline
    edge = line([[395, 609], [430, 609], [483, 622], [536, 637], [605, 662], [670, 684], [745, 694]]),
    side = line([[395, 652], [430, 648], [474, 655], [517, 672], [592, 696], [661, 724], [717, 742], [745, 736]]),
    torn = (U, s) => 0.72 * abs(sin(U * 13 + s)) ** 3 * smooth(0, 0.12, U) + 0.32 * abs(sin(U * 31 + s * 2)) ** 2 + 0.16 * sin(U * 77) ** 2 - 0.12 * smooth(0.1, 0, U),
    HOLES = [[0.2, 0.62, 0.02, 0.026], [0.3, 0.72, 0.022, 0.03], [0.4, 0.8, 0.018, 0.026], [0.25, 0.79, 0.014, 0.018], [0.62, 0.74, 0.02, 0.03], [0.75, 0.83, 0.02, 0.026]]; // prettier-ignore
  mirrored((s) => {
    const P = (U, v) => {
      const hem = 0.5 + torn(U, s > 0 ? 0.4 : 1.7),
        y = mix(6.2, hem, v),
        a = mix(open(y), PI - 0.02 - 0.12 * smooth(3.2, 1, y), U),
        pl = sin(U * 21 + 1.2 * sin(U * 5)) * smooth(4.4, 1.4, y) * smooth(0, 0.08, U),
        r = 1 + 0.075 * pl + 0.1 * smooth(1.6, 0.5, y) * sin(U * 9 + s);
      return [sin(a) * half(y) * r * s, y, cos(a) * deep(y) * r - 0.1 * smooth(3, 0.6, y)];
    };
    const paint = (U, v, p) => {
      const y = p[1],
        py = y > 2 ? min(745, max(418, 815 - 80 * y)) : mix(655, 742, (2 - y) / 1.6),
        q = U < 0.5 ? U * 2 : 1 - (U - 0.5) * 1.5;
      return pic('a', mix(edge(py) - 1, side(py), q * 0.84), py);
    };
    K.sheet({
      n: 44, m: 58, P, bone: swing(), uv: paint,
      inside: (U, v) => patch(GREEN, U * 3, 0.25 + 0.7 * v), deep: 0.6, thick: 0.05,
      dark: (U, v, p) => 0.4 * smooth(0.2, -1, sin(U * 21 + 1.2 * sin(U * 5))) * smooth(4.2, 2, p[1]) + 0.35 * smooth(4.9, 5.3, p[1]),
      holes: (U, v) => HOLES.some(([a, b, r, h]) => hypot((U - a) / r, (v - b) / h) < 1 + 0.25 * sin(U * 200)),
    }); // prettier-ignore
    // piping down the edge, buttons on one side and their loops on the other
    K.tube(steps(40, (v) => add(P(0.004, 0.18 + 0.82 * v), [0, 0, 0.015])), 0.026, 5, brass, (t, p) => swing()(p), { metal: 1 });
    for (let i = 0; i < 15; i++) {
      const v = 0.27 + i * 0.043,
        p = P(0.045, v),
        b = swing()(p);
      if (s < 0) K.lathe({ o: add(p, [0, 0, 0.03]), n: 8, flat: false, bone: b, tilt: [PI / 2 - 0.1, 0], prof: [[0.055, -0.02], [0.055, 0.015, BRASS], [0.03, 0.04, BRASS], [0, 0.045, BRASS]] });
      else K.tube([0.012, 0.05, 0.085, 0.1].map((U) => add(P(U, v), [0, 0, 0.028])), [0.016, 0.018, 0.024, 0.004], 5, brass, b, { metal: 1 });
    }
    // the flap of a pocket
    const F = (u, v) => add(P(mix(0.2, 0.44, u), mix(0.395, 0.45, v * (1 - 0.35 * abs(u * 2 - 1)) + 0.12 * (1 - u))), [0, 0, 0.0]).map((q, c) => (c === 1 ? q : q * 1.055)); // prettier-ignore
    K.sheet({ n: 3, m: 8, P: F, bone: (p) => swing()(p), uv: (u, v) => pic('a', mix(646, 676, u), mix(500, 516, v)) });
    K.tube(steps(14, (t) => (t < 0.2 ? F(0, t * 5) : t < 0.8 ? F((t - 0.2) / 0.6, 1) : F(1, (1 - t) * 5))), 0.016, 4, brass, (t, p) => swing()(p), { metal: 1 });
  });

  /* the waistcoat, its closures, the crest on it, and the two points it ends in */
  const vest = (a, y) => [sin(a) * (half(y) - 0.07), y, cos(a) * (deep(y) - 0.05)];
  K.sheet({ n: 16, m: 14, P: (u, v) => vest(mix(-0.75, 0.75, u), mix(6.4, 4.1, v)), bone: swing(), uv: (u, v, p) => { const px = 597 + p[0] * 80 * 0.92, py = 815 - p[1] * 80; return abs(p[0]) < 0.2 && py > 318 ? pic('a', px, min(470, py)) : patch(LEATHER, p[0] * 2, p[1]); } }); // prettier-ignore
  for (let i = 0; i < 9; i++) {
    const y = 5.52 - i * 0.145,
      z = vest(0, y)[2] + 0.02;
    K.tube([-0.13, -0.09, -0.05, 0, 0.05, 0.09, 0.13].map((x, k) => [x, y + (k % 2 ? 0.02 : -0.012), z]), [0.012, 0.022, 0.014, 0.024, 0.014, 0.022, 0.012], 5, brass, swing()([0, y, 1]), { metal: 1 });
    for (const x of SIDES) K.ring([x * 0.14, y, z], [0, 0, 1], 0.02, 0.009, swing()([0, y, 1]), brass, 7);
  }
  K.tube(steps(12, (t) => [0, mix(5.95, 4.2, t), vest(0, mix(5.95, 4.2, t))[2] + 0.012]), 0.011, 4, brass, (t, p) => swing()(p), { metal: 1 });
  for (const s of SIDES) {
    // leaves of gold that climb from the crest to his throat
    for (const [a, b, c, r] of [[[0.02, 5.72], [0.13, 5.78], [0.1, 5.95], 0.02], [[0.02, 5.8], [0.17, 5.93], [0.13, 6.15], 0.022], [[0.02, 5.68], [0.12, 5.64], [0.08, 5.54], 0.018], [[0.03, 5.9], [0.08, 6.05], [0.05, 6.25], 0.018]])
      K.tube(steps(6, (t) => { const [x, y] = along([a, b, c])(t); return [x * s, y, vest(asin(x / half(y)), y)[2] + 0.025]; }), (t) => r * (1.1 - t), 5, brass, B.chest, { metal: 1 }); // prettier-ignore
  }
  K.lathe({ o: [0, 5.72, vest(0, 5.72)[2] + 0.02], n: 7, flat: false, tilt: [PI / 2, 0], bone: B.chest, prof: [[0.075, 0], [0.07, 0.03, BRASS], [0.035, 0.05, BRASS], [0, 0.07, BRASS]] });
  mirrored((s) => {
    const inner = line([[0, 0.02, 4.4], [0.4, 0.06, 3.7], [1, 0.27, 2.66]]),
      outer = line([[0, 0.34, 4.4], [0.6, 0.5, 3.5], [1, 0.56, 3.12]]),
      P = (u, v) => { const [a, b] = [inner(v), outer(v)], q = mixv(a, b, u); return [q[0] * s, q[1] - 0.05 * abs(sin(u * 14)) * smooth(0.8, 1, v), 0.4 + 0.2 * v + 0.03 * sin(u * 8 + v * 3)]; }; // prettier-ignore
    K.sheet({ n: 10, m: 8, P, bone: swing(), out: () => [0, 0, 1], uv: (u, v, p) => pic('a', 597 + p[0] * 80 * 0.97, 812 - p[1] * 80), inside: (u, v) => patch(LEATHER, u, v), deep: 0.5 }); // prettier-ignore
    K.tube([...steps(8, (t) => P(0, t)), ...steps(6, (t) => P(t, 1)), ...steps(6, (t) => P(1, 1 - t))], 0.017, 4, brass, (t, p) => swing()(p), { metal: 1 });
  });
  K.ring([0, 4.5, 0.02], [0, 1, 0], [half(4.5) - 0.05, deep(4.5) - 0.03], 0.045, B.spine, hide, 24, 0);
  K.lathe({ o: [0, 4.48, deep(4.5)], n: 8, tilt: [PI / 2, 0], bone: B.spine, flat: false, prof: [[0.13, 0], [0.13, 0.04, BRASS], [0.07, 0.05, BRASS], [0.05, 0.02, BRASS], [0, 0.03, LEATHER]] });

  /* lapels and the collar, green with gold along the edge */
  mirrored((s) => {
    const inn = along([[0.13, 6.34], [0.1, 6.0], [0.13, 5.5], [0.17, 4.95]]),
      out = along([[0.34, 6.42], [0.2, 6.1], [0.3, 5.98], [0.48, 5.82], [0.36, 5.5], [0.25, 5.2], [0.185, 4.95]]),
      z = (x, y) => cos(asin(min(0.95, x / (half(y) + 0.06)))) * (deep(y) + 0.06),
      P = (u, v) => { const [a, b] = [inn(v), out(v)], [x, y] = mixv(a, b, u); return [x * s, y, z(x, y) + 0.05 + 0.13 * u * (1 - u) + 0.05 * u * smooth(1, 0.5, v)]; }; // prettier-ignore
    K.sheet({ n: 24, m: 7, P, bone: B.chest, out: () => [0, 0, 1], uv: (u, v) => patch(VERD, 0.2 + u * 0.4, v * 1.3), inside: (u, v) => patch(VERD, u * 0.4, v), dark: (u) => 0.3 * (1 - u), deep: 0.6 }); // prettier-ignore
    K.tube(steps(30, (t) => P(1, t)), 0.024, 5, brass, B.chest, { metal: 1 });
    K.tube(steps(14, (t) => P(0, t)), 0.016, 4, brass, B.chest, { metal: 1 });
    // little sprigs worked into the green
    for (const v of [0.42, 0.52, 0.62]) K.tube(steps(5, (t) => add(P(0.35 + 0.4 * t, v + 0.05 * sin(t * 5)), [0, 0, 0.012])), (t) => 0.013 * (1.2 - t), 4, brass, B.chest, { metal: 1 });
  });
  {
    const wing = (u) => abs(u * 2 - 1),
      P = (u, v) => {
        const a = mix(0.34, TAU - 0.34, u),
          w = wing(u),
          r = mix(0.34 + 0.24 * smooth(0.72, 1, w), mix(0.7, 1.0, smooth(0.5, 1, w)), v ** 1.2),
          h = mix(0.72, 0.42, smooth(0.35, 0.8, w)) + 0.06 * smooth(0.85, 1, w);
        return [sin(a) * r * 1.02, 6.3 + v * h - 0.42 * smooth(0.72, 1, w) * (1 - v), cos(a) * r * 0.82 - 0.06];
      };
    K.sheet({ n: 7, m: 36, P, bone: (p) => ({ [B.chest]: 1 }), out: (p) => [-p[0], 0.6, -p[2]], uv: (u, v) => patch(VERD, u * 3, 0.2 + v * 0.8), inside: (u, v) => patch(VERD, u * 3 + 0.4, v), deep: 0.25, dark: (u, v) => 0.5 * (1 - v) }); // prettier-ignore
    K.tube([...steps(5, (t) => P(0, t)), ...steps(40, (t) => P(t, 1)), ...steps(5, (t) => P(1, 1 - t))], 0.026, 5, brass, B.chest, { metal: 1 });
  }

  /* two capes of tallow over his shoulders, still running */
  const top = line([[612, 296], [650, 300], [700, 332], [722, 350]]),
    low = line([[612, 428], [650, 428], [690, 415], [722, 398]]),
    shoulders = (s, i) => ([x, y]) => { const k = smooth(0.35, 1.05, abs(x)) * smooth(6.5, 5.9, y); return { [B.chest]: 1 - k, [B.cape[i]]: k }; }; // prettier-ignore
  const cape = [];
  mirrored((s, i) => {
    for (const [y0, y1, r0, r1, v0, v1, ph] of [[6.0, 4.98, 0.72, 1.36, 0.42, 1, 1], [6.5, 5.42, 0.34, 1.2, 0, 0.62, 0]]) {
      const jag = (u) => 0.22 * abs(sin(u * 15 + ph)) ** 3 + 0.12 * abs(sin(u * 34 + ph * 2)) ** 3 - 0.06,
        P = (u, v) => {
          const a = mix(0.36 + (ph ? 0 : 0.75 * (1 - v) ** 3), PI + 0.02, u),
            t = sin(v ** 0.85 * PI * 0.5),
            r = mix(r0, r1, t) * (1 + 0.05 * sin(u * 23 + v * 2 + ph) * v),
            y = mix(y0, y1, v * v * 0.78 + v * 0.22) - v ** 4 * jag(u) - 0.2 * v * smooth(0.25, 0, u);
          return [sin(a) * r * 1.08 * s, y, cos(a) * r * 0.74 * (1 - 0.1 * ph) + 0.02 + 0.06 * (1 - ph) * smooth(0.5, 0, u)];
        },
        rope = (u, v) => sin(u * 41 + 3 * sin(v * 4 + ph)) * smooth(0.1, 0.6, v),
        Q = (u, v) => { const p = P(u, v), n = unit([p[0], 0.3, p[2]]); return add(p, n, 0.035 * rope(u, v)); }; // prettier-ignore
      if (!ph) for (let k = 0; k < 900; k++) cape.push(Q((k % 30) / 29, 0.02 + ((k / 30) | 0) / 32));
      K.sheet({
        n: 14, m: 64, P: Q, bone: shoulders(s, i),
        uv: (u, v) => { const q = u < 0.5 ? u * 2 : 1 - (u - 0.5) * 1.7, px = mix(622, 706, q), V = mix(v0, v1, v); return pic('a', px, mix(top(px) + 8, low(px) - 20, V)); }, // prettier-ignore
        dark: (u, v) => 0.3 * smooth(0, -1, rope(u, v)) + (ph ? 0.45 * smooth(0.5, 0.1, v) : 0),
        inside: (u, v) => patch(BROWN, u * 2, v), deep: 0.65, thick: 0.05,
      }); // prettier-ignore
      for (let k = 0; k < 13; k++) {
        const u = 0.03 + (k + 0.6 * die(k + ph * 20)) / 13.6;
        drop(K, add(Q(u, 0.985), [0, 0.06, 0]), 0.16 + 0.36 * die(k * 3 + ph * 9 + i) ** 1.6, 0.022 + 0.012 * die(k + 40), shoulders(s, i)(Q(u, 1)));
      }
    }
  });
  // where each candle stands on them, how tall, how thick
  const onCape = (x, z) => cape.reduce((a, b) => (hypot(a[0] - x, a[2] - z) < hypot(b[0] - x, b[2] - z) ? a : b));
  for (const [k, [x, z, h, r]] of [[0.74, 0.16, 0.6, 0.1], [0.56, 0.42, 0.28, 0.08], [1.0, 0.1, 0.32, 0.075], [-0.95, 0.14, 0.34, 0.09], [-0.72, 0.3, 0.24, 0.065], [0.5, -0.5, 0.3, 0.08], [-0.42, -0.48, 0.42, 0.085], [-0.84, -0.22, 0.2, 0.07]].entries()) {
    const p = onCape(x, z);
    candle(K, G, add(p, [0, 0.01, 0]), h, r, shoulders(1, x > 0 ? 0 : 1)(p), [0, 0.02 * (k % 5 - 2)], k);
  } // prettier-ignore

  /* sleeves: narrow to the elbow, then a bell that opens and drips */
  const sleeve = strip('a', [[704, 432, 13], [710, 446, 16], [718, 466, 18], [731, 492, 20], [742, 512, 20]]);
  mirrored((s, i) => {
    const L = WRIST - 0.42 - 0.66,
      P = (u, v) => {
        const a = u * TAU,
          under = max(0, -cos(a)),
          rag = 0.16 * abs(sin(u * 19)) ** 2 + 0.1 * abs(sin(u * 47)),
          r = mix(0.34, 0.3, smooth(0, 0.4, v)) + 0.2 * smooth(0.45, 1, v) + 0.012 * sin(a * 5 + v * 20) + 0.02 * sin(v * 34 + 2 * sin(a)) * smooth(0.6, 0.2, abs(v - 0.45)), // prettier-ignore
          x = 0.66 + v * L + (v > 0.6 ? rag * (v - 0.6) * 1.2 : 0) - 0.3 * under ** 2 * smooth(0.7, 1, v);
        return [s * x, SH[1] + cos(a) * r - under ** 1.5 * 0.72 * smooth(0.42, 1, v) ** 1.6, sin(a) * r * (1 - 0.35 * under * smooth(0.6, 1, v))];
      };
    K.sheet({
      n: 26, m: 30, P, bone: (p) => armBone(i)(0, p), out: (p, u) => [0, cos(u * TAU), sin(u * TAU)],
      uv: (u, v) => (v > 0.86 ? patch(VERD, u * 3, v * 5) : sleeve(v / 0.86, sin(u * TAU) * 0.86)), // prettier-ignore
      dark: (u, v) => 0.3 * smooth(0.2, -1, cos(u * TAU)) + 0.3 * smooth(0.15, 0, v),
      inside: (u, v) => patch(GREEN, u * 3, v * 0.6), deep: 0.55, thick: 0.045,
    }); // prettier-ignore
    K.tube(steps(40, (t) => P(t, 1)), 0.024, 5, brass, (t, p) => armBone(i)(0, p), { metal: 1 });
    // where the wax has run over the green
    K.tube(steps(36, (t) => { const p = P(t, 0.87 + 0.025 * sin(t * 44)); return p; }), (t) => 0.03 + 0.012 * sin(t * 60), 5, tallow, (t, p) => armBone(i)(0, p)); // prettier-ignore
    for (let k = 0; k < 9; k++) {
      const u = 0.5 + (k - 4) * 0.045,
        p = P(u, 0.62 + 0.36 * die(k + 60 + i));
      drop(K, add(p, [0, 0.03, 0]), 0.14 + 0.34 * die(k + 9 * i), 0.024, armBone(i)(0, p));
    }
    // the wrist, wound with gold
    K.tube(steps(6, (t) => [s * mix(ELBOW + 0.3, WRIST - 0.04, t), SH[1], 0]), (t) => mix(0.15, 0.1, t), 9, hide, B.fore[i]);
    for (const [x, r] of [[-0.3, 0.125], [-0.24, 0.13], [-0.19, 0.12], [-0.13, 0.118], [-0.08, 0.108]]) K.ring([s * (WRIST + x), SH[1], 0], [1, 0.12 * sin(x * 60), 0.1], r, 0.017, B.fore[i], brass, 12);
  });
  hands(K, G, false);

  /* legs: tight black hose, gold cord crossed all the way down; shoes that curl */
  mirrored((s, i) => {
    const mid = (t) => [s * (HIP[0] + 0.02 * sin(t * PI)), mix(HIP[1] + 0.2, 0.2, t), 0.05 * sin(t * PI)],
      r = (t) => line([[0, 0.24], [0.25, 0.205], [0.42, 0.16], [0.5, 0.185], [0.57, 0.14], [0.7, 0.155], [0.9, 0.095], [1, 0.1]])(t);
    K.tube(steps(26, mid), r, 11, (t, q) => patch(LEATHER, q * 2, t * 4), leg(i), { dark: (t, a) => 0.1 });
    for (const d of SIDES)
      K.tube(steps(110, (t) => { const u = mix(0.16, 0.93, t), a = d * (u * 46 + 0.8 * sin(u * 25)) + d, m = mid(u), R = r(u) + 0.008; return [m[0] + sin(a) * R, m[1], m[2] + cos(a) * R]; }), 0.0125, 4, brass, leg(i), { metal: 1 }); // prettier-ignore
  });
  K.take(
    make({
      cell: 0.021, tris: 1500, span: 1.6, center: [0, 0.3, 0.3], prims: [
        cap([0.3, 0.13, -0.17], [0.31, 0.12, 0.3], 0.145, 0.13, { mirror: true, bone: B.foot }),
        cap([0.31, 0.12, 0.3], [0.32, 0.1, 0.68], 0.13, 0.085, { mirror: true, bone: B.foot, k: 0.05 }),
        cap([0.32, 0.1, 0.68], [0.325, 0.2, 0.92], 0.083, 0.05, { mirror: true, bone: B.foot, k: 0.05 }),
        cap([0.325, 0.2, 0.92], [0.325, 0.42, 0.93], 0.05, 0.022, { mirror: true, bone: B.foot, k: 0.04 }),
        cap([0.325, 0.42, 0.93], [0.325, 0.52, 0.86], 0.024, 0.006, { mirror: true, bone: B.foot, k: 0.02 }),
        cap([0.3, 0.2, -0.06], [0.3, 0.42, -0.02], 0.135, 0.145, { mirror: true, bone: B.foot, k: 0.06 }),
        box(0.27, 0.1, 0.2, 0.02, { p: [0.3, 0.045, -0.16], mirror: true, bone: B.foot, k: 0.02 }),
        field((x, y, z) => hypot(x - 0.31, (y - 0.13) * 0.95, (z - 0.2) * 1.5) - 0.17, [0, 1], { mirror: true, bone: B.foot, sub: false, k: 0.01 }),
      ],
    }),
    ([x, y, z], n) => {
      const gilt = z > 0.72 || abs(z - 0.2 + (y - 0.13) * 0.3) < 0.07;
      return [gilt ? patch(GOLD, x * 5, 0.25 + 0.1 * y) : patch(LEATHER, x * 2, z * 3), { metal: gilt ? 1 : 0, dark: 0.35 * smooth(0, -0.8, n[1]) }];
    },
  ); // prettier-ignore
  mirrored((s, i) => K.tube(steps(16, (t) => { const a = t * TAU; return [s * 0.3 + sin(a) * 0.155, 0.46 + 0.07 * cos(a * 2) + 0.03 * cos(a), -0.02 + cos(a) * 0.155]; }), 0.02, 4, brass, B.foot[i], { metal: 1 })); // prettier-ignore

  /* the neck, ringed like a gas pipe */
  const nk = steps(26, (t) => [0, mix(6.2, 7.32, t), 0]);
  K.tube(nk, (t) => mix(0.21, 0.15, t) * (1 + 0.06 * sin(t * 60)), 12, (t, q) => patch(LEATHER, q * 2, t * 2), (t, p) => neckBone(p[1]));
  for (let i = 0; i < 9; i++) K.ring([0, 6.42 + i * 0.1, 0], [0.12 * sin(i * 2), 1, 0.12 * cos(i * 1.7)], mix(0.215, 0.162, i / 9), 0.017, neckBone(6.42 + i * 0.1), brass, 14); // prettier-ignore

  /* the face: a street lamp, and six more on arms round it */
  K.lathe({ o: [0, 0, 0.0], n: 10, flat: false, bone: B.head, prof: [[0.16, 7.2], [0.2, 7.24, BRASS], [0.15, 7.3, BRASS], [0.18, 7.34, BRASS], [0.13, 7.4, BRASS], [0.2, 7.5, VERD]] });
  lantern(K, G, HEAD, 0.78, B.head, { n: 8, wide: 1.0, bare: true });
  LAMPS.forEach(([x, y, z, s, tilt], i) => {
    lantern(K, G, [x, y, z], s, B.lamp + i, { tilt });
    const foot = [x + sin(tilt[1]) * 1.1 * s, y - 1.12 * s, z],
      l = hypot(x, z),
      d = [x / l, z / l],
      dip = i < 2 ? 0.13 : 0.24,
      arm = along([[d[0] * 0.1, 7.36, d[1] * 0.1], [d[0] * 0.32, 7.46 - (i < 2 ? 0.05 : 0), d[1] * 0.32], [mix(d[0] * 0.3, foot[0], 0.45), foot[1] - dip * 0.55, mix(d[1] * 0.3, z, 0.45)], [mix(d[0] * 0.3, foot[0], 0.8), foot[1] - dip, mix(d[1] * 0.3, z, 0.8)], [foot[0] + d[0] * 0.03, foot[1] - dip * 0.5, z + d[1] * 0.03], foot]);
    K.tube(steps(18, arm), (t) => 0.04 * (1 - 0.25 * t) * (1 + 0.5 * smooth(0.03, 0, abs(t - 0.45)) + 0.5 * smooth(0.03, 0, abs(t - 0.93))), 7, brass, (t) => ({ [B.head]: 1 - smooth(0.4, 1, t), [B.lamp + i]: smooth(0.4, 1, t) }), { metal: 1 });
    // a curl under each, and a drip of brass
    const c = arm(0.62);
    K.tube(steps(9, (t) => { const a = t * 4.6; return [c[0] - d[0] * (0.1 * sin(a) * (1 - 0.6 * t)), c[1] - 0.1 + 0.1 * cos(a) * (1 - 0.6 * t), c[2] - d[1] * 0.1 * sin(a) * (1 - 0.6 * t)]; }), (t) => 0.024 * (1 - 0.6 * t), 5, brass, { [B.head]: 0.6, [B.lamp + i]: 0.4 }, { metal: 1 }); // prettier-ignore
  }); // prettier-ignore

  /* the hat, bent at the tip, with a curtain ring through it */
  {
    const o = [0, 8.86, 0.02],
      lean = tip([-0.05, -0.2]),
      put = (p) => add(o, lean(p)),
      brim = (a, r) => put([sin(a) * r * 1.02, -0.1 * smooth(0.36, 0.72, r) * (0.6 - 0.9 * sin(a + 0.4)) + 0.06 * sin(a * 3 + 1) * smooth(0.4, 0.7, r) - 0.03, cos(a) * r * 0.92]),
      felt = (u, v) => patch(VERD, u * 4, v * 1.2),
      spine = along([[0, 0, 0], [0.01, 0.25, 0], [0.05, 0.5, -0.02], [0.13, 0.72, -0.03], [0.26, 0.9, -0.02], [0.42, 0.9, 0], [0.56, 0.78, 0.02]]);
    K.sheet({ n: 6, m: 40, P: (u, v) => brim(u * TAU, mix(0.36, 0.84, v)), bone: B.hat, out: () => [0, 1, 0], uv: felt, dark: (u, v) => 0.35 * (1 - v), inside: (u, v) => patch(GOLD, u * 7, v * 0.9), deep: 0.55, thick: 0.03 }); // prettier-ignore
    K.tube(steps(44, (t) => brim(t * TAU, 0.84)), 0.024, 5, brass, B.hat, { metal: 1 });
    K.tube(steps(22, (t) => put(spine(t))), (t) => line([[0, 0.42], [0.17, 0.375], [0.4, 0.275], [0.62, 0.185], [0.8, 0.105], [1, 0.012]])(t), 15, (t, s) => patch(VERD, s * 2, t * 2.2), B.hat, { shape: (t, a) => 1 + 0.07 * sin(t * 26 + 2 * sin(a)) * smooth(0.12, 0.35, t) + 0.04 * sin(a * 3 + t * 9), dark: (t, a) => 0.35 * smooth(0, -1, sin(t * 26 + 2 * sin(a))) * smooth(0.12, 0.35, t) }); // prettier-ignore
    K.tube([0.02, 0.05, 0.13, 0.16].map((y) => put([0, y, 0])), [0.405, 0.42, 0.405, 0.385], 22, (t, s) => patch(GOLD, s * 9, 0.25 + 0.5 * t), B.hat, { metal: 1 });
    for (let k = 0; k < 9; k++) { const a = (k / 9) * TAU; K.lathe({ o: put([sin(a) * 0.415, 0.09, cos(a) * 0.415]), n: 6, flat: false, bone: B.hat, tilt: [PI / 2, -a], prof: [[0.035, 0], [0.03, 0.02, BRASS], [0, 0.035, BRASS]] }); } // prettier-ignore
    const e = put([0.55, 0.78, 0.02]);
    K.ring(e, [1, 0.2, 0], 0.035, 0.012, B.hat, brass, 8);
    K.ring(add(e, [0.03, -0.18, 0]), [0.35, 0, 1], [0.1, 0.16], 0.017, B.hat, brass, 20);
  }
  pole(K, G, false);
  return [K, G];
}
const asin = Math.asin;

/* ---------- the pole, standing alone at z = -4; its crook looks forward ---------- */
function pole(K, G, spiky) {
  const Z = -4,
    H = POLE,
    at = (x, y, z) => [x, y, Z + z],
    P = B.pole,
    turned = (y, prof, n = 10) => K.lathe({ o: [0, y, Z], n, flat: false, bone: P, prof });
  turned(0, [[0, 0], [0.09, 0.32, BRASS], [0.105, 0.42, BRASS], [0.06, 0.47, BRASS], [0.095, 0.54, BRASS], [0.06, 0.6, BRASS], [0.09, 0.66, BRASS], [0.1, 0.71, BRASS], [0.065, 0.76, BRASS]], 8);
  K.tube(steps(24, (t) => at(0, mix(0.7, H - 0.9, t), 0)), (t) => 0.062 + 0.004 * sin(t * 40), 9, (t, s) => patch(VERD, s * 1.2, t * 6), P, { metal: 1 });
  // thread wound round it, loosely
  for (const [a, b, n] of [[1.5, 3.4, 5], [4.6, 6.2, 4]]) K.tube(steps(60, (t) => { const q = t * n * TAU + sin(t * 9); return at(sin(q) * 0.076, mix(a, b, t), cos(q) * 0.076); }), 0.0125, 4, brass, P, { metal: 1 }); // prettier-ignore
  turned(H - 1.0, spiky
    ? [[0.06, 0], [0.13, 0.05, BRASS], [0.08, 0.13, BRASS], [0.085, 0.2, VERD], [0.14, 0.26, BRASS], [0.08, 0.33, BRASS], [0.09, 0.42, VERD], [0.15, 0.5, BRASS], [0.085, 0.57, BRASS], [0.1, 0.68, VERD], [0.16, 0.76, BRASS], [0.09, 0.84, BRASS], [0.12, 0.96, VERD], [0.18, 1.04, VERD], [0.09, 1.1, VERD]]
    : [[0.06, 0], [0.12, 0.04, BRASS], [0.13, 0.1, BRASS], [0.075, 0.16, BRASS], [0.09, 0.4, BRASS], [0.1, 0.58, BRASS], [0.15, 0.63, BRASS], [0.14, 0.7, BRASS], [0.085, 0.75, BRASS], [0.085, 0.95, VERD]]); // prettier-ignore
  if (spiky) turned(3.9, [[0.06, 0], [0.095, 0.03, BRASS], [0.08, 0.08, BRASS], [0.08, 0.85, BRASS], [0.095, 0.9, BRASS], [0.06, 0.95, BRASS]]);
  // the crook: up, over and in on itself. js/boss_lamp.js hangs the lantern where it ends
  const R = 0.62,
    crook = along([[-0.02, 0], [-0.1, 0.22], [-0.06, 0.5], [0.06, 0.78], [0.2, 1.02], [0.45, 1.2], [0.75, 1.21], [1.0, 1.04], [1.1, 0.76], [1.02, 0.5], [0.82, 0.38], [0.65, 0.46], [0.66, 0.6], [0.77, 0.6]].map(([z, y]) => [0, H - 0.1 + y, Z + z])),
    thick = (t) => (spiky ? 0.1 : 0.085) * (1 - 0.72 * t ** 1.4);
  K.tube(steps(52, crook), thick, 9, (t, s) => (abs(s - 0.5) < 0.2 ? patch(VERD, s * 2, t * 4) : patch(VERD, s * 2, t * 4)), P, { metal: 1, shape: (t, a) => 1 + 0.12 * abs(cos(a)) });
  K.tube(steps(52, (t) => { const p = crook(t), q = crook(t + 0.01), o = crook(t - 0.01), d = unit(sub(q, o)); return add(p, [0, -d[2], d[1]], thick(t) * 0.85); }), (t) => 0.02 * (1 - 0.6 * t), 5, brass, P, { metal: 1 }); // prettier-ignore
  const thorn = (t, l, w, out = 1, bend = 0) => {
    const p = crook(t), d = unit(sub(crook(t + 0.01), crook(t - 0.01))), n = [0, d[2] * out, -d[1] * out]; // prettier-ignore
    K.tube([p, add(p, n, thick(t) * 1.1), add(add(p, n, l * 0.55), d, bend * 0.4), add(add(p, n, l), d, bend)], [w * 1.2, w, w * 0.45, 0.002], 6, brass, P, { metal: 1 });
  };
  for (const [t, l, w, o, b] of spiky
    ? [[0.1, 0.34, 0.07, 1, -0.05], [0.2, 0.3, 0.06, 1, 0.05], [0.3, 0.42, 0.07, 1, 0], [0.42, 0.36, 0.06, 1, 0], [0.52, 0.3, 0.055, 1, 0], [0.62, 0.36, 0.055, 1, 0], [0.18, 0.24, 0.05, -1, 0], [0.3, 0.2, 0.045, -1, 0], [0.44, 0.18, 0.04, -1, 0], [0.55, 0.16, 0.035, -1, 0]]
    : [[0.13, 0.62, 0.1, 1, -0.22], [0.14, 0.4, 0.07, 1, 0.12], [0.3, 0.26, 0.05, 1, 0], [0.41, 0.42, 0.06, 1, 0], [0.5, 0.16, 0.035, 1, 0], [0.62, 0.24, 0.035, 1, 0], [0.24, 0.14, 0.03, -1, 0]]) thorn(t, l, w, o, b); // prettier-ignore
  // chain, and the lantern it is all for
  const hz = Z + 0.66,
    y0 = H + 0.36;
  for (let k = 0; k < 4; k++) K.ring([0, y0 - 0.07 - k * 0.125, hz], k % 2 ? [1, 0, 0] : [0, 0, 1], [0.045, 0.08], 0.016, B.hook, brass, 10);
  lantern(K, G, [0, y0 - 1.42, hz], 0.66, B.hook);
}

/* ================================================================ open ================================================================ */
function opened() {
  const K = new Kit(),
    G = new Kit(),
    half = line([[3.6, 0.52], [4.2, 0.46], [4.6, 0.44], [5.1, 0.56], [5.6, 0.72], [6.0, 0.76], [6.4, 0.5]]),
    deep = (y) => half(y) * 0.76;

  /* the body: hide over ribs, a belt */
  K.tube(steps(18, (t) => [0, mix(3.6, 6.4, t), 0]), 1, 24, (t, s) => patch(LEATHER, s * 4, t * 3), (t, p) => swing()([p[0], max(4.55, p[1]), p[2]]), { shape: (t, a) => { const y = mix(3.6, 6.4, t), c = cos(a), q = sin(a); return 1 / sqrt((c / half(y)) ** 2 + (q / deep(y)) ** 2) * (1 + 0.035 * sin(y * 24) * smooth(4.8, 5.2, y)); }, dark: (t, a) => 0.3 * smooth(0, -1, sin(mix(3.6, 6.4, t) * 24)) }); // prettier-ignore
  mirrored((s) => { for (let i = 0; i < 5; i++) K.tube(steps(8, (t) => { const y = 5.75 - i * 0.17 - 0.12 * t * t, a = 0.1 + t * 1.3; return [s * sin(a) * (half(y) + 0.02), y, cos(a) * (deep(y) + 0.02)]; }), (t) => 0.032 * (1 - 0.4 * t), 5, (t, q) => patch(SKIN, q, t), B.chest, { dark: () => 0.72 }); }); // prettier-ignore
  for (const [y, w, tilt] of [[4.52, 0.1, 0.05], [4.38, 0.075, -0.16]]) {
    const P = (u, v) => { const a = u * TAU, Y = y + (v - 0.5) * w * 2 + tilt * sin(a); return [sin(a) * (half(y) + 0.06), Y, cos(a) * (deep(y) + 0.06)]; }; // prettier-ignore
    K.sheet({ n: 2, m: 36, P, bone: B.spine, uv: (u, v) => patch(BROWN, u * 6, v * 0.4), thick: 0.05, inside: (u, v) => patch(LEATHER, u, v) });
    for (const v of [0, 1]) K.tube(steps(36, (t) => P(t, v)), 0.017, 4, brass, B.spine, { metal: 1 });
    for (let k = 0; k < 14; k++) K.lathe({ o: P((k + 0.5) / 14, 0.5), n: 6, flat: false, bone: B.spine, tilt: [PI / 2, -((k + 0.5) / 14) * TAU], prof: [[0.035, 0], [0.03, 0.025, BRASS], [0, 0.035, BRASS]] });
  }
  K.lathe({ o: [0, 4.5, deep(4.5) + 0.05], n: 14, flat: false, bone: B.spine, tilt: [PI / 2, 0], prof: [[0.2, 0], [0.2, 0.05, BRASS], [0.15, 0.075, BRASS], [0.135, 0.04, BRASS], [0.08, 0.05, LEATHER], [0.05, 0.08, BRASS], [0, 0.09, BRASS]] });

  /* a cowl of wax, all candles. What was painted dark lies deep in it */
  const crest = line([[628, 262], [645, 246], [672, 248], [700, 270], [730, 300]]),
    lip = line([[628, 392], [660, 402], [700, 392], [730, 352]]),
    A0 = 0.4,
    seen = (u, v) => { const q = fold(u * 2), px = mix(632, 728, q); return pic('b', px, mix(crest(px) + 6, lip(px) - 8, v)); }, // prettier-ignore
    lum = (u, v) => { const c = look(...seen(u, v)); return sqrt(c[0] * 0.3 + c[1] * 0.6 + c[2] * 0.1); }, // prettier-ignore
    shoulders = (p) => { const k = smooth(0.4, 1.1, abs(p[0])) * smooth(6.6, 5.9, p[1]) * 0.9; return { [B.chest]: 1 - k, [B.cape[p[0] > 0 ? 0 : 1]]: k }; }, // prettier-ignore
    cowl = (u, v) => {
      const a0 = mix(1.0, A0, smooth(0, 0.35, v)),
        a = mix(a0, TAU - a0, u),
        back = smooth(1.2, 2.6, min(a, TAU - a)),
        t = v ** 0.9,
        r = mix(0.42, 1.36, sin(t * PI * 0.5)) + 0.2 * back * sin(PI * min(1, v * 1.3)),
        jag = 0.5 * abs(sin(u * 27)) ** 4 + 0.3 * abs(sin(u * 61 + 1)) ** 3,
        y = mix(6.5 + 0.45 * back, 4.95, v ** 1.7 * 0.7 + v * 0.3) - v ** 4 * jag * 0.9 + 0.1 * sin(v * PI);
      return [sin(a) * r * 1.06, y, cos(a) * r * 0.86 - 0.1 * back];
    },
    melt = (u, v) => { const p = cowl(u, v), n = unit([p[0], 0.5, p[2]]), rope = sin(u * 58 + 3 * sin(v * 5)) * smooth(0.15, 0.7, v); return add(p, n, 0.3 * (lum(u, v) - 0.38) * smooth(0, 0.1, v) + 0.045 * rope); }; // prettier-ignore
  K.sheet({ n: 30, m: 120, P: melt, bone: shoulders, uv: seen, dark: (u, v) => 0.4 * smooth(0, -1, sin(u * 58 + 3 * sin(v * 5))) * smooth(0.2, 0.7, v), inside: (u, v) => patch(BROWN, u * 4, v), deep: 0.7, thick: 0.07 }); // prettier-ignore
  // its rim, thick and rolled, where the neck comes out
  K.tube([...steps(8, (t) => cowl(0, 0.75 * (1 - t))), ...steps(24, (t) => cowl(t, 0.0)), ...steps(8, (t) => cowl(1, 0.75 * t))], (t) => 0.075 + 0.02 * sin(t * 50), 7, (t, s) => patch(WAX, 0.3 + t * 2, s * 0.4), (t, p) => shoulders(p)); // prettier-ignore
  // strings of it running down over the rest
  for (let k = 0; k < 46; k++) {
    const u = 0.02 + 0.96 * die(k * 2 + 1),
      v0 = 0.12 + 0.5 * die(k * 5 + 2),
      v1 = min(0.99, v0 + 0.25 + 0.4 * die(k + 77)),
      r = 0.026 + 0.026 * die(k + 21);
    K.tube(steps(9, (t) => { const p = melt(u + 0.006 * sin(t * 7 + k), mix(v0, v1, t)); return add(p, unit([p[0], 0.3, p[2]]), r * 0.3); }), (t) => r * (t < 0.99 ? 0.6 + 0.5 * smooth(0.6, 0.92, t) : 0.1), 6, tallow, (t, p) => shoulders(p)); // prettier-ignore
  }
  for (let k = 0; k < 40; k++) {
    const u = (k + 0.7 * die(k)) / 40.5,
      p = melt(u, 0.97);
    drop(K, add(p, [0, 0.08, 0]), 0.22 + 0.55 * die(k + 11) ** 1.7, 0.026 + 0.016 * die(k + 5), shoulders(p));
  }
  // rags of what was under it, and one long torn corner
  K.sheet({ n: 9, m: 72, P: (u, v) => { const a = mix(0.8, TAU - 0.8, u), r = mix(0.9, 1.4, v), t = 0.75 * abs(sin(u * 17 + 0.5)) ** 2 + 0.3 * abs(sin(u * 43)); return [sin(a) * r * 1.05, mix(5.75, 4.55, v) - 0.55 * v * v * t - 0.25 * v * smooth(1.5, 3, min(a, TAU - a)), cos(a) * r * 0.84 - 0.05]; }, bone: shoulders, uv: (u, v) => patch(BROWN, u * 5, 0.2 + 0.78 * v), inside: (u, v) => patch(BROWN, u * 5, v), deep: 0.5 }); // prettier-ignore
  // where the painter stood each candle: across it (0 one edge, 1 the other), down it, how tall, how thick
  for (const [i, [u, v, h, r]] of [[0.12, 0.22, 0.24, 0.075], [0.2, 0.42, 0.2, 0.08], [0.25, 0.1, 0.56, 0.1], [0.32, 0.3, 0.32, 0.085], [0.38, 0.52, 0.3, 0.09], [0.17, 0.68, 0.14, 0.07], [0.45, 0.14, 0.4, 0.085], [0.52, 0.36, 0.34, 0.09], [0.6, 0.12, 0.5, 0.095], [0.68, 0.34, 0.26, 0.08], [0.76, 0.14, 0.38, 0.085], [0.83, 0.44, 0.22, 0.08], [0.9, 0.24, 0.18, 0.07]].entries()) { const p = melt(u, v); candle(K, G, add(p, [0, -0.02, 0]), h, r, shoulders(p), [p[2] * 0.07, -p[0] * 0.07], i); } // prettier-ignore

  /* arms: green plate with gold bands on it, bare at the elbow */
  mirrored((s, i) => {
    const y = SH[1],
      at = (x) => [s * x, y, 0],
      bn = armBone(i);
    K.tube(steps(8, (t) => at(mix(0.6, ELBOW - 0.3, t))), (t) => 0.235 - 0.04 * t + 0.015 * sin(t * PI), 13, (t, q) => patch(VERD, q * 2, t * 1.4), bn, { metal: 1 });
    K.tube(steps(10, (t) => at(mix(ELBOW - 0.36, ELBOW + 0.36, t))), (t) => 0.175 + 0.045 * sin(t * PI), 13, (t, q) => patch(SKIN, q * 2, t * 0.9), bn, { shape: (t, a) => 1 + 0.07 * sin(a * 4 + t * 7), dark: (t, a) => 0.25 + 0.25 * smooth(0, -1, sin(a * 4 + t * 7)) });
    K.tube(steps(10, (t) => at(mix(ELBOW + 0.28, WRIST - 0.05, t))), (t) => 0.225 - 0.075 * t, 13, (t, q) => patch(VERD, q * 2, 0.3 + t * 1.6), bn, { metal: 1 });
    const band = (x, r, w = 0.055) => K.tube([-1, -0.94, -0.6, 0.6, 0.94, 1].map((k) => at(x + k * w)), [r - 0.02, r + 0.018, r + 0.012, r + 0.012, r + 0.018, r - 0.02], 16, (t, q) => patch(GOLD, q * 8, 0.04 + 0.42 * t), bn(0, at(x)), { metal: 1 });
    for (const [x, r] of [[0.95, 0.24], [1.22, 0.235], [1.5, 0.228], [ELBOW - 0.34, 0.215]]) band(x, r, 0.04);
    for (const [x, r, w] of [[ELBOW + 0.32, 0.24, 0.05], [ELBOW + 0.62, 0.225, 0.05], [ELBOW + 0.92, 0.205, 0.04], [WRIST - 0.34, 0.195, 0.045], [WRIST - 0.2, 0.18, 0.075], [WRIST - 0.06, 0.165, 0.05]]) band(x, r, w);
    for (let k = 0; k < 7; k++) drop(K, [s * (1.5 + k * 0.36 + 0.2 * die(k)), y - 0.17, 0.05 * sin(k * 3)], 0.16 + 0.35 * die(k + 30 + i * 5) ** 2, 0.02, bn(0, [1.5 + k * 0.36, 0, 0])); // prettier-ignore
  });
  hands(K, G, true);

  /* the skirts: a green coat burnt to ribbons, red rags inside it, an apron in front */
  const girth = line([[0.2, 1.95], [0.9, 1.62], [1.8, 1.24], [2.8, 0.92], [3.6, 0.68], [4.3, 0.5], [4.6, 0.5]]);
  mirrored((s, i) => {
    const jag = (U) => 1.0 * abs(sin(U * 11 + i)) ** 3 + 0.55 * abs(sin(U * 27 + i * 2)) ** 2 + 0.2 * abs(sin(U * 71)),
      P = (U, v) => {
        const hem = 0.22 + jag(U) * (0.55 + 0.45 * smooth(0, 0.2, U)),
          y = mix(4.55, hem, v),
          a = mix(mix(0.3, 0.92, smooth(4.5, 2.6, y)), PI + 0.02 - 0.14 * smooth(3, 1, y), U),
          pl = sin(U * 19 + 2 * sin(U * 4)),
          r = girth(y) * (1 + 0.1 * pl * smooth(4.2, 1.8, y)) + 0.42 * v ** 5 * (0.4 + 0.6 * sin(U * 33) ** 2);
        return [sin(a) * r * s, y + 0.18 * v ** 6 * sin(U * 20), cos(a) * r * 0.82 - 0.14 * smooth(3, 0.5, y)];
      };
    K.sheet({
      n: 34, m: 66, P, bone: swing(), uv: (U, v) => patch(GREEN, U * 2.4 + i * 0.3, 0.03 + 0.95 * v ** 1.15),
      dark: (U, v) => 0.5 * smooth(0.1, -1, sin(U * 19 + 2 * sin(U * 4))) * smooth(0.1, 0.5, v), inside: (U, v) => patch(BROWN, U * 3, v), deep: 0.35, thick: 0.05,
      holes: (U, v) => v > 0.7 && sin(U * 57 + v * 9) * sin(v * 47 + U * 23) > 0.86,
    }); // prettier-ignore
    K.tube(steps(30, (t) => P(0.004, t * 0.96)), (t) => 0.03 * (1 - 0.4 * t), 5, brass, (t, p) => swing()(p), { metal: 1 });
    // inside it
    K.sheet({ n: 14, m: 44, P: (U, v) => { const y = mix(4.4, 0.55 + 1.2 * abs(sin(U * 14 + i)) ** 2 + 0.4 * abs(sin(U * 41)), v), a = mix(0.75, PI, U), r = girth(y) * 0.84 * (1 + 0.08 * sin(U * 25)); return [sin(a) * r * s, y, cos(a) * r * 0.78 - 0.12]; }, bone: swing(), uv: (U, v) => patch(BROWN, U * 3, 0.1 + 0.88 * v), dark: () => 0.15 }); // prettier-ignore
    // wax over the hip, and what stands in it
    const hip = (u, v) => { const U = mix(0.1, 0.44, u), p = P(U, 0.035 + v * (0.3 + 0.1 * sin(u * 17) + 0.05 * sin(u * 41))), n = unit([p[0], 0.4, p[2]]); return add(p, n, 0.06 + 0.07 * sin(PI * min(1, v * 1.2)) + 0.025 * sin(u * 30)); }; // prettier-ignore
    K.sheet({ n: 12, m: 26, P: hip, bone: swing(), uv: (u, v) => patch(WAX, 0.2 + u * 0.7 + i * 0.4, v * 0.6), dark: (u) => 0.35 * smooth(0, -1, sin(u * 30)) }); // prettier-ignore
    for (let k = 0; k < 9; k++) { const p = hip((k + 0.5) / 9, 0.96); drop(K, add(p, [0, 0.06, 0]), 0.2 + 0.5 * die(k + i * 9 + 3) ** 1.5, 0.028, swing()(p)); } // prettier-ignore
    for (const [k, [u, v, h, r]] of [[0.25, 0.3, 0.3, 0.075], [0.5, 0.36, 0.36, 0.09], [0.78, 0.5, 0.26, 0.08]].entries()) { const p = hip(u, v); candle(K, G, add(p, [0, -0.02, 0]), h, r, swing()(p), [0, -0.1 * s], k + i * 3); } // prettier-ignore
  });
  {
    const P = (u, v) => {
      const w = mix(0.28, 0.33, v) * (1 - 0.35 * smooth(0.75, 1, v)),
        jag = 0.6 * abs(sin(u * 5 + 0.6)) ** 1.5 + 0.12 * abs(sin(u * 19));
      return [(u - 0.5) * 2 * w, mix(4.42, 1.35 + jag, v) - 0.07 * sin(u * PI) * sin(v * 9) * smooth(0.5, 0, v), 0.42 + 0.16 * v + 0.05 * sin(u * 16 + 1) * smooth(0, 0.3, v)];
    };
    const front = (p) => { const S = {}, k = smooth(4.4, 3.9, p[1]), t = smooth(2.9, 1.6, p[1]), a = 0.5 + p[0] * 0.25; S[B.pelvis] = 1 - k; [a, 1 - a].forEach((w, q) => { S[B.coat[q]] = k * w * (1 - t); S[B.tail[q]] = k * w * t; }); return S; }; // prettier-ignore
    K.sheet({ n: 22, m: 18, P, bone: front, out: () => [0, 0, 1], uv: (u, v) => pic('b', mix(614, 660, u), mix(466, 640, v)), dark: (u, v) => 0.35 * smooth(0, -1, sin(u * 16 + 1)) * smooth(0, 0.3, v), inside: (u, v) => patch(BROWN, u, v), deep: 0.5 }); // prettier-ignore
  }

  /* legs: hide wrapped in straps, a plate on each knee, greaves; one of them the wax has got to */
  mirrored((s, i) => {
    const mid = (t) => [s * HIP[0], mix(HIP[1] + 0.2, 0.22, t), 0.05 * sin(t * PI)],
      thigh = steps(12, (t) => mid(t * 0.52)),
      shin = steps(14, (t) => mid(mix(0.5, 0.97, t)));
    K.tube(thigh, (t) => mix(0.29, 0.21, t), 13, (t, q) => patch(BROWN, q * 2, t * 0.55), leg(i), { shape: (t, a) => 1 + 0.05 * sin(t * 34 + 2 * sin(a + i)), dark: (t, a) => 0.35 * smooth(0, -1, sin(t * 34 + 2 * sin(a + i))) });
    for (const [t, k] of [[0.22, 0.4], [0.3, -0.3], [0.38, 0.25]]) { const m = mid(t); K.ring(m, [k, 1, 0.2], mix(0.29, 0.21, t / 0.52) + 0.012, 0.03, leg(i)(0, m), (a, b) => patch(BROWN, a * 3, 0.3 * b), 16, 0, 4); } // prettier-ignore
    const wax = i === 1;
    K.tube(shin, (t) => line([[0, 0.12], [0.08, 0.2], [0.3, 0.235], [0.6, 0.185], [0.88, 0.14], [1, 0.19]])(t) * (wax ? 1.06 : 1), 14, (t, q) => (wax ? patch(WAX, 0.1 + q * 0.5, 0.05 + t * 0.7) : patch(VERD, q * 1.5, t * 1.6)), leg(i), { metal: wax ? 0 : 1, shape: (t, a) => 1 + (wax ? 0.08 * sin(a * 6 + 2 * sin(t * 6)) : 0.09 * max(0, cos(a - PI / 2)) ** 6), dark: (t, a) => (wax ? 0.35 * smooth(0, -1, sin(a * 6 + 2 * sin(t * 6))) : 0) }); // prettier-ignore
    if (!wax) for (const a of [-0.7, 0.7]) K.tube(steps(10, (t) => { const m = mid(mix(0.58, 0.94, t)), r = line([[0, 0.24], [0.5, 0.2], [1, 0.16]])(t); return [m[0] + sin(a * (1 - 0.3 * t)) * r, m[1], m[2] + cos(a * (1 - 0.3 * t)) * r]; }), 0.016, 4, brass, leg(i), { metal: 1 }); // prettier-ignore
    else for (let k = 0; k < 13; k++) { const a = k * 2.4, t0 = 0.54 + 0.14 * die(k), t1 = t0 + 0.12 + 0.24 * die(k + 3); K.tube(steps(6, (t) => { const u = mix(t0, t1, t), m = mid(u), r = line([[0.5, 0.225], [0.64, 0.25], [0.8, 0.19], [0.92, 0.155], [1, 0.19]])(u); return [m[0] + sin(a + 0.2 * sin(t * 4 + k)) * r, m[1], m[2] + cos(a + 0.2 * sin(t * 4 + k)) * r]; }), (t) => (0.03 + 0.02 * die(k + 8)) * (t < 0.99 ? 0.7 + 0.4 * smooth(0.6, 0.9, t) : 0.1), 6, tallow, leg(i)); } // prettier-ignore
    // knee: a faceted plate with a point above it and two lames under it
    const O = [s * HIP[0], KNEE + 0.02, 0.05],
      plate = (rows, bn, small) => K.sheet({ n: rows.length - 1, m: 10, rows: rows.map((_, k) => k / (rows.length - 1)), out: (p) => sub(p, O), bone: bn, metal: 1, uv: (u, v, p) => (abs(u - 0.5) > 0.44 || v < 0.06 || v > 0.94 ? brass(u, 0.4) : small ? patch(VERD, u, v) : pic('b', 701 + (p[0] - O[0]) * 62, 600 - (p[1] - O[1]) * 68)), P: (u, v) => { const q = v * (rows.length - 1), k = min(rows.length - 2, q | 0), [y, r, w, peak] = mixv(rows[k], rows[k + 1], q - k), a = (u - 0.5) * 2 * w; return [O[0] + sin(a) * r, O[1] + y + peak * (1 - abs(u * 2 - 1)), O[2] + cos(a) * r + 0.05 * (1 - abs(u * 2 - 1))]; }, inside: (u, v) => patch(LEATHER, u, v), deep: 0.5 }); // prettier-ignore
    plate([[0.18, 0.24, 1.2, 0.22], [0.08, 0.3, 1.35, 0.1], [-0.05, 0.32, 1.35, 0], [-0.17, 0.27, 1.2, -0.1]], B.shin[i]);
    plate([[-0.12, 0.27, 1.2, -0.1], [-0.27, 0.265, 1.15, -0.14]], B.shin[i], 1);
    plate([[-0.22, 0.26, 1.1, -0.12], [-0.38, 0.25, 1.05, -0.2]], B.shin[i], 1);
    for (const e of SIDES) { const o = [O[0] + e * 0.29, O[1], O[2] + 0.02]; K.lathe({ o, n: 12, flat: false, bone: B.shin[i], tilt: [0, -e * PI / 2], prof: [[0.12, -0.02], [0.12, 0.03, BRASS], [0.09, 0.05, BRASS], [0.08, 0.03, VERD], [0.03, 0.05, BRASS], [0, 0.06, BRASS]] }); } // prettier-ignore
  });
  // pointed iron shoes, in lames
  K.take(
    make({ cell: 0.021, tris: 1300, span: 1.6, center: [0, 0.3, 0.3], prims: [
      cap([0.3, 0.13, -0.14], [0.31, 0.13, 0.25], 0.15, 0.135, { mirror: true, bone: B.foot }),
      cap([0.31, 0.12, 0.25], [0.33, 0.06, 0.95], 0.14, 0.012, { mirror: true, bone: B.foot, k: 0.03, disp: (x, y, z) => 0.012 * (((z * 7) % 1) + 1) % 1 }),
      cap([0.3, 0.2, -0.04], [0.3, 0.42, -0.01], 0.15, 0.155, { mirror: true, bone: B.foot, k: 0.05 }),
    ] }),
    ([x, y, z], n) => [patch(z > 0.86 || abs(((z * 6.5) % 1) - 0.1) < 0.09 ? GOLD : VERD, x * 3, 0.2 + z), { metal: 1, dark: 0.35 * smooth(0, -0.8, n[1]) + 0.25 }],
  ); // prettier-ignore

  /* the neck: long, soft, and wound with wire */
  const coil = (y) => mix(0.6, 0.2, sqrt(smooth(5.4, 7.6, y)));
  K.tube(steps(30, (t) => [0, mix(5.7, 7.36, t), 0]), (t) => coil(mix(5.7, 7.36, t)) * (1 + 0.05 * sin(t * 66)), 14, (t, q) => patch(LEATHER, q * 2.5, t * 2.6), (t, p) => neckBone(p[1]), { shape: (t, a) => 1 + 0.05 * sin(a * 3 + t * 15) });
  K.tube(steps(150, (t) => { const y = mix(6.3, 7.32, t), a = t * 13 * TAU + sin(t * 40), r = coil(y) * 1.06 + 0.012; return [sin(a) * r, y + 0.02 * sin(a * 2), cos(a) * r]; }), 0.015, 4, brass, (t, p) => neckBone(p[1]), { metal: 1 }); // prettier-ignore

  /* the face, looking at you */
  lantern(K, G, HEAD, 0.8, B.head, { n: 6, glass: EYE, wide: 1.0 });
  LAMPS.forEach(([x, y, z, s], i) => lantern(K, G, [x, y, z], s, B.lamp + i, { glass: EYE, wide: 1.05 }));

  /* the snuffer, with the holes the heat went out by. It no longer sits on anything */
  {
    const o = [0, 8.86, 0.02],
      R = (t) => mix(0.47, 0.03, t) + 0.035 * smooth(0.06, 0, t);
    K.tube(steps(16, (t) => add(o, [0, t * 1.45, 0])), R, 20, (t, s) => patch(VERD, s * 2.4, t * 1.8), B.hat, { metal: 1 });
    K.tube(steps(6, (t) => add(o, [0, 0.02 + t * 1.2, 0])), (t) => (R(t * 0.82) - 0.03) * 1, 20, () => patch(PANE, 0.5, 0.62), B.hat, { dark: (t) => 0.2 + 0.75 * t }); // lit from below
    for (const [y, w] of [[0, 0.032], [0.62, 0.022], [1.38, 0.016]]) K.ring(add(o, [0, y, 0]), [0, 1, 0], R(y / 1.45) + 0.004, w, B.hat, brass, 26);
    K.lathe({ o: add(o, [0, 1.42, 0]), n: 7, flat: false, bone: B.hat, prof: [[0.05, 0], [0.08, 0.04, BRASS], [0.03, 0.09, BRASS], [0.035, 0.14, BRASS], [0, 0.34, BRASS]] });
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * TAU,
        y = 0.24 + 0.1 * (k % 2),
        r = R(y / 1.45) + 0.012;
      const c = add(o, [sin(a) * r, y, cos(a) * r]),
        f = unit([sin(a), 0.3, cos(a)]);
      K.ring(c, f, k % 2 ? [0.03, 0.03] : [0.032, 0.062], 0.011, B.hat, brass, 9);
      const at = G.p.length / 3;
      G.ring(c, f, k % 2 ? [0.014, 0.014] : [0.015, 0.032], 0.015, B.hat, () => [0, 0], 6, 0, 4);
      for (let v = at; v < G.p.length / 3; v++) G.t.splice(v * 4, 4, 0, 0, 0, 0), G.c.splice(v * 3, 3, 0.7, 0.16, 0.03);
    }
  }
  pole(K, G, true);
  return [K, G];
}

// one to leave standing about
function loose() {
  const K = new Kit(),
    G = new Kit();
  lantern(K, G, [0, 0.56, 0], 0.84, 0);
  return [K, G];
}
const [tend, tendGlow] = tending(),
  [open, openGlow] = opened(),
  [lamp, lampGlow] = loose();
for (const [k, m] of Object.entries({ tend, tendGlow, open, openGlow, lamp, lampGlow })) if (m.p.some((v) => !Number.isFinite(v))) throw new Error('a hole in ' + k);
await MeshoptSimplifier.ready;
for (const k of [tend, open, lamp]) k.slim(0.01);
sculpt('boss_lamp', { tend, tendGlow, open, openGlow, lamp, lampGlow }, { skinned: true });
