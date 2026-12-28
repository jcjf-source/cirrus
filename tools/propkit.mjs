// What tools/props.mjs builds with: thin-skinned shapes laid out by hand, each face of them with a place on the realm's sheet (tools/skin_props.py).
// Metres; +y up, +z towards whoever looks. Nothing here is sculpted: masonry, turned pieces, bent tubes and cards.
import fs from 'fs';

const { sin, cos, PI, hypot, abs, min, max, round, sqrt } = Math;
export const TAU = PI * 2;
export { sin, cos, PI, hypot, abs, min, max };
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
  dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  unit = (a) => { const l = hypot(...a) || 1; return a.map((v) => v / l); }, mix = (a, b, t) => a + (b - a) * t;
export const rng = (seed) => (a = 1, b) => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  const v = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return b === undefined ? v * a : a + v * (b - a);
};
// a smooth line through some points
export function curve(P, n = 5) {
  const out = [];
  for (let i = 0; i < P.length - 1; i++) {
    const [a, b, c, d] = [P[max(0, i - 1)], P[i], P[i + 1], P[min(P.length - 1, i + 2)]];
    for (let k = 0; k < n; k++) {
      const t = k / n;
      out.push(b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)));
    }
  }
  return [...out, P.at(-1)];
}
// a scroll in a plane: from `from`, starting out along angle a, tightening as it goes
export function spiral([x, y], a, len, turns, z = 0, n = 14) {
  const out = [[x, y, z]];
  for (let i = 0; i < n; i++) {
    const t = i / n;
    a += (turns * TAU * (0.35 + 1.3 * t)) / n;
    const s = (len / n) * (1.5 - 1.05 * t);
    out.push([(x += cos(a) * s), (y += sin(a) * s), z]);
  }
  return out;
}

const maps = JSON.parse(fs.readFileSync(new URL('./propmaps.json', import.meta.url)));
const eye = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
const place = ({ p = [0, 0, 0], r = [0, 0, 0], s = 1 } = {}) => {
  const [a, b, c] = r, [X, Y, Z] = typeof s === 'number' ? [s, s, s] : s, [sa, ca, sb, cb, sc, cc] = [sin(a), cos(a), sin(b), cos(b), sin(c), cos(c)];
  // turned about z, then x, then y
  return [(cb * cc + sb * sa * sc) * X, (-cb * sc + sb * sa * cc) * Y, sb * ca * Z, p[0], ca * sc * X, ca * cc * Y, -sa * Z, p[1], (-sb * cc + cb * sa * sc) * X, (sb * sc + cb * sa * cc) * Y, cb * ca * Z, p[2]];
};
const times = (A, B) => { const o = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) o.push(A[i * 4] * B[j] + A[i * 4 + 1] * B[4 + j] + A[i * 4 + 2] * B[8 + j] + (j === 3 ? A[i * 4 + 3] : 0)); return o; };

export class Prop {
  constructor(realm, seed = 1) {
    this.map = maps[realm];
    this.R = rng(seed);
    Object.assign(this, { p: [], n: [], t: [], c: [], s: [], i: [], thin: [], m: eye, tint: 1 });
  }
  get tris() { return this.i.length / 3; }
  // whatever work builds is put there: { p, r, s }
  at(o, work) { const was = this.m; this.m = times(was, place(o)); work(this); this.m = was; return this; }
  shade(k, work) { const was = this.tint; this.tint = was * k; work(this); this.tint = was; return this; }
  // a place on the sheet; u across and v down its piece, both 0..1
  uv(key, u, v) {
    const b = this.map.box[key], [W, H] = this.map.size;
    if (!b) throw new Error('no piece called ' + key);
    return [(b[0] + 0.5 + min(1, max(0, u)) * (b[2] - 1)) / W, (b[1] + 0.5 + min(1, max(0, v)) * (b[3] - 1)) / H];
  }
  v(p, n, uv, { c = 1, s = 0, thin = 0 } = {}) {
    const m = this.m, q = [0, 1, 2].map((i) => m[i * 4] * p[0] + m[i * 4 + 1] * p[1] + m[i * 4 + 2] * p[2] + m[i * 4 + 3]),
      k = [0, 1, 2].map((j) => m[j] ** 2 + m[4 + j] ** 2 + m[8 + j] ** 2), // for what is stretched
      a = unit([0, 1, 2].map((i) => (m[i * 4] * n[0]) / k[0] + (m[i * 4 + 1] * n[1]) / k[1] + (m[i * 4 + 2] * n[2]) / k[2])),
      col = (typeof c === 'number' ? [c, c, c] : c).map((v) => v * this.tint);
    this.p.push(...q); this.n.push(...a); this.t.push(...uv); this.c.push(...col); this.s.push(s); this.thin.push(thin);
    return this.p.length / 3 - 1;
  }
  tri(a, b, c) {
    // whichever way round agrees with the light
    const P = (i) => this.p.slice(i * 3, i * 3 + 3), N = (i) => this.n.slice(i * 3, i * 3 + 3), n = cross(sub(P(b), P(a)), sub(P(c), P(a))), flip = dot(n, add(add(N(a), N(b)), N(c))) < 0;
    this.i.push(a, flip ? c : b, flip ? b : c);
  }
  // corners anticlockwise from the bottom left as it is looked at; uvs to match
  quad(P, uvs, o = {}) {
    const n = o.n ?? unit(cross(sub(P[1], P[0]), sub(P[2], P[0]))), N = Array.isArray(n[0]) ? n : [n, n, n, n], q = P.map((p, i) => this.v(p, N[i], uvs[i], o));
    this.tri(q[0], q[1], q[2]); this.tri(q[0], q[2], q[3]);
  }
  // somewhere at random on a piece of plain stone, w by h metres of it. T: how many metres it is across
  patch(key, w, h, T = 1.6) {
    const a = min(1, w / T), b = min(1, h / T), u = this.R(1 - a + 1e-9), v = this.R(1 - b + 1e-9);
    return [[u, v + b], [u + a, v + b], [u + a, v], [u, v]].map(([x, y]) => this.uv(key, x, y));
  }
  whole(key, [l, t, r, b] = [0, 0, 1, 1]) { return [[l, b], [r, b], [r, t], [l, t]].map(([x, y]) => this.uv(key, x, y)); }
  // A block from its middle. tile: its stone; faces: { '+z': piece } for a carved side; skip: sides nobody sees; bevel: how much is taken off its edges;
  // cuts: how many stones it is made of along x, with a dark joint between them
  box([x, y, z], [w, h, d], { tile = 'marble', faces = {}, skip = '', bevel = 0.018, cuts = 1, T, c = 1 } = {}) {
    if (cuts > 1) {
      const at = [0]; for (let i = 1; i < cuts; i++) at.push((i + this.R(-0.16, 0.16)) / cuts); at.push(1);
      for (let i = 0; i < cuts; i++) this.box([x - w / 2 + (w * (at[i] + at[i + 1])) / 2, y, z], [w * (at[i + 1] - at[i]) - 0.008, h, d], { tile: this.R() < 0.16 && tile === 'marble' ? 'mended' : tile, faces, skip, bevel, T, c: c * this.R(0.95, 1.02) });
      // what shows in the joints
      for (let i = 1; i < cuts; i++) { const X = x - w / 2 + w * at[i], b = bevel * 0.5, H = h / 2 - b, D = d / 2 - b, uv = this.patch(tile, 0.02, 0.02); this.quad([[X - 0.02, y + H, z + D], [X + 0.02, y + H, z + D], [X + 0.02, y + H, z - D], [X - 0.02, y + H, z - D]], uv, { c: 0.42 }); this.quad([[X - 0.02, y - H, z + D], [X + 0.02, y - H, z + D], [X + 0.02, y + H, z + D], [X - 0.02, y + H, z + D]], uv, { c: 0.42 }); }
      return this;
    }
    const e = [w / 2, h / 2, d / 2], b = min(bevel, ...e.map((v) => v * 0.6)), mid = [x, y, z], ax = { x: 0, y: 1, z: 2 };
    for (const f of ['+z', '-z', '+x', '-x', '+y', '-y']) {
      if (skip.includes(f)) continue;
      const s = f[0] === '+' ? 1 : -1, k = ax[f[1]], U = k === 0 ? [0, 0, -s] : k === 1 ? [1, 0, 0] : [s, 0, 0], V = k === 1 ? [0, 0, -s] : [0, 1, 0], n = [0, 0, 0]; n[k] = s;
      const iu = U.findIndex((q) => q), iv = V.findIndex((q) => q), hu = e[iu] - b, hv = e[iv] - b,
        P = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, q]) => mid.map((m, i) => m + n[i] * e[i] + U[i] * a * hu + V[i] * q * hv));
      this.quad(P, faces[f] ? this.whole(faces[f]) : this.patch(tile, hu * 2, hv * 2, T), { n, c });
    }
    if (!b) return this;
    const uvs = this.patch(tile, 0.04, 0.3, T);
    for (let k = 0; k < 3; k++) { // the four edges that run along axis k
      const [i, j] = [(k + 1) % 3, (k + 2) % 3], name = 'xyz';
      for (const [a, q] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) {
        const A = (a > 0 ? '+' : '-') + name[i], B = (q > 0 ? '+' : '-') + name[j];
        if (skip.includes(A) || skip.includes(B)) continue;
        const pt = (l, on) => { const o = [0, 0, 0]; o[k] = l * (e[k] - b); o[i] = a * (e[i] - (on ? 0 : b)); o[j] = q * (e[j] - (on ? b : 0)); return add(mid, o); }, nn = (on) => { const o = [0, 0, 0]; o[i] = on ? a : 0; o[j] = on ? 0 : q; return o; },
          P = [pt(-1, 1), pt(1, 1), pt(1, 0), pt(-1, 0)], N = [nn(1), nn(1), nn(0), nn(0)];
        this.quad(P, uvs, { n: N, c: c * 1.05 });
      }
    }
    // and its eight corners
    for (const a of [1, -1]) for (const q of [1, -1]) for (const r of [1, -1]) {
      const F = [(a > 0 ? '+' : '-') + 'x', (q > 0 ? '+' : '-') + 'y', (r > 0 ? '+' : '-') + 'z'];
      if (F.some((f) => skip.includes(f))) continue;
      const S = [a, q, r], id = [0, 1, 2].map((k) => this.v(mid.map((m, i) => m + S[i] * (e[i] - (i === k ? 0 : b))), [0, 1, 2].map((i) => (i === k ? S[i] : 0)), uvs[k], { c: c * 1.05 }));
      this.tri(id[0], id[1], id[2]);
    }
    return this;
  }
  // Turned on a lathe: rows [radius, height, piece?], from the bottom up along its outside. A row said twice makes a sharp edge.
  // see: { key, R, lo, hi, k } is a painting of its near side, R wide and lo..hi high, laid round it twice, mirrored; otherwise it is wrapped in its stone
  lathe(rows, { n = 12, tile = 'marble', see, T = 1.6, c = 1, turn = 0, arc = TAU, s = 0, square = 0, ripple = 0 } = {}) {
    if (see) n = Math.ceil(n / 4) * 4; // so that it turns back exactly at the sides
    let run = 0; const L = rows.map((r, i) => (run += i ? hypot(r[0] - rows[i - 1][0], r[1] - rows[i - 1][1]) : 0)), K = max(1, run / T), v0 = this.R(1 - run / T / K + 1e-9),
      girth = max(...rows.map((r) => r[0])) * TAU, laps = max(1, round(girth / T / 2)), q = [];
    rows.forEach((r, i) => {
      const same = (a, b) => a && b && abs(a[0] - b[0]) + abs(a[1] - b[1]) < 1e-6, was = rows[i - 1], next = rows[i + 1], up = next && !same(r, next) ? [next[0] - r[0], next[1] - r[1]] : null, dn = was && !same(r, was) ? [r[0] - was[0], r[1] - was[1]] : null,
        g = (d) => { if (!d) return [1, 0]; const l = hypot(...d) || 1; return [d[1] / l, -d[0] / l]; }, a = up ? g(up) : g(dn), b = dn ? g(dn) : a, N = [a[0] + b[0], a[1] + b[1]], row = [];
      for (let k = 0; k <= n; k++) {
        const th = turn + (k / n) * arc, x = sin(th), z = cos(th), sq = square ? 1 / max(abs(x), abs(z)) ** square : 1, R = r[0] * sq * (r[4] ? 1 + (k % 2 ? ripple : -ripple) : 1), p = [x * R, r[1], z * R];
        let uv;
        if (see) uv = this.uv(see.key, 0.5 + (0.5 * (see.k ?? 0.93) * r[0] * (Math.asin(max(-1, min(1, x))) * 2)) / PI / see.R, 1 - (r[1] - see.lo) / (see.hi - see.lo));
        else { const f = (((k / n) * (arc / TAU) * laps * 2) % 2 + 2) % 2; uv = this.uv(r[2] || tile, f > 1 ? 2 - f : f, 1 - (v0 + L[i] / T / K)); }
        row.push(this.v(p, [x * N[0], N[1], z * N[0]], uv, { c: Array.isArray(c) ? c.map((v) => v * (r[3] ?? 1)) : c * (r[3] ?? 1), s }));
      }
      q.push(row);
      if (i && !same(r, was)) for (let k = 0; k < n; k++) { const A = q[i - 1]; if (was[0] > 1e-5) this.tri(A[k], A[k + 1], row[k + 1]); if (r[0] > 1e-5) this.tri(A[k], row[k + 1], row[k]); }
    });
    return this;
  }
  // A ring of stone blocks: its top, its outside and the joints between them
  course(r0, r1, y0, y1, count, { segs = 3, off = 0, tile = 'marble', T = 1.6, odd = 'mended' } = {}) {
    const b = 0.022, at = (r, a, y) => [sin(a) * r, y, cos(a) * r];
    for (let i = 0; i < count; i++) {
      const a0 = off + (i / count) * TAU, w = TAU / count, g = 0.011 / r1, key = this.R() < 0.17 ? odd : tile, c = this.R(0.94, 1.03), len = w * r1, U = min(1, len / T), u0 = this.R(1 - U + 1e-9), v0 = this.R(1 - min(1, (r1 - r0 + y1 - y0) / T) + 1e-9);
      const row = (r, y, n, d, k = 1) => Array.from({ length: segs + 1 }, (_, j) => { const a = a0 + g + (j / segs) * (w - 2 * g); return this.v(at(r, a, y), [sin(a) * n[0], n[1], cos(a) * n[0]], this.uv(key, u0 + (j / segs) * U, v0 + d / T), { c: c * k }); }),
        R = [row(r0, y1, [0, 1], 0), row(r1 - b, y1, [0, 1], r1 - r0), row(r1, y1 - b, [1, 0], r1 - r0 + b, 1.05), row(r1, y0, [1, 0], r1 - r0 + y1 - y0)];
      for (let k = 0; k < 3; k++) for (let j = 0; j < segs; j++) { this.tri(R[k][j], R[k + 1][j], R[k + 1][j + 1]); this.tri(R[k][j], R[k + 1][j + 1], R[k][j + 1]); }
      const uv = this.patch(tile, 0.02, 0.02), G = 0.02 / r1, y = y1 - 0.012, r = r1 - 0.012;
      this.quad([at(r, a0 - G, y), at(r, a0 + G, y), at(r0, a0 + (G * r1) / r0, y), at(r0, a0 - (G * r1) / r0, y)], uv, { n: [0, 1, 0], c: 0.36 });
      this.quad([at(r, a0 - G, y0), at(r, a0 + G, y0), at(r, a0 + G, y), at(r, a0 - G, y)], uv, { n: [sin(a0), 0, cos(a0)], c: 0.36 });
    }
    return this;
  }
  // A bent tube. r: a number, or (t) => its radius; square: flat bar instead, [across, along the binormal]
  tube(pts, r, { n = 6, tile = 'gold', T = 0.8, c = 1, cap = false, up, laps = 2, s = 0, thin = 0 } = {}) {
    const m = pts.length, D = pts.map((_, i) => unit(sub(pts[min(m - 1, i + 1)], pts[max(0, i - 1)]))), rad = typeof r === 'function' ? r : () => r;
    let N = up ?? (abs(D[0][1]) > 0.9 ? [0, 0, 1] : [0, 1, 0]), run = 0; const rows = [], u0 = this.R(0.5);
    pts.forEach((p, i) => {
      N = unit(add(N, D[i], -dot(N, D[i]))); const B = cross(D[i], N); if (i) run += hypot(...sub(p, pts[i - 1]));
      const R = rad(i / (m - 1)), f = (run / T) % 2, v = f > 1 ? 2 - f : f, sway = typeof s === 'function' ? s(i / (m - 1)) : s;
      rows.push(Array.from({ length: n + 1 }, (_, k) => { const a = (k / n) * TAU + PI / n, d = add(N.map((q) => q * cos(a)), B, sin(a)), g = (((k / n) * laps + u0) % 2 + 2) % 2; return this.v(add(p, d, R), d, this.uv(tile, g > 1 ? 2 - g : g, v), { c, s: sway, thin }); }));
    });
    for (let i = 1; i < m; i++) for (let k = 0; k < n; k++) { const [a, b, A, B] = [rows[i - 1][k], rows[i - 1][k + 1], rows[i][k], rows[i][k + 1]]; this.tri(a, B, b); this.tri(a, A, B); }
    if (cap) for (const [e, s2] of [[0, -1], [m - 1, 1]]) { const o = this.v(pts[e], D[e].map((v) => v * s2), this.uv(tile, 0.5, 0.5), { c }), q = rows[e]; for (let k = 0; k < n; k++) s2 > 0 ? this.tri(o, q[k + 1], q[k]) : this.tri(o, q[k], q[k + 1]); }
    return this;
  }
  // a square bar between two places; no ends
  bar(a, b, w, { tile = 'iron', d = w, c = 1 } = {}) {
    const D = unit(sub(b, a)), X = unit(abs(D[1]) > 0.9 ? cross([0, 0, 1], D) : cross([0, 1, 0], D)), Z = cross(X, D), uv = this.patch(tile, 0.1, 0.6, 0.8), A = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([x, z]) => add(X.map((v) => (v * x * w) / 2), Z, (z * d) / 2));
    for (let k = 0; k < 4; k++) { const p = A[k], q = A[(k + 1) % 4]; this.quad([add(a, q), add(a, p), add(b, p), add(b, q)], uv, { c }); }
    return this;
  }
  // A card with a painting on it, to be seen from both sides. X and Y: from its middle to its right and to its top
  card(o, X, Y, key, { n, crop, c = 1, s = 0, bend = 0, nx = 1, ny = 1, sTop } = {}) {
    const N = n ?? unit(cross(X, Y)), [l, t, r, b] = crop ?? [0, 0, 1, 1], F = unit(cross(X, Y)), id = [];
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      const u = i / nx, v = j / ny, a = u * 2 - 1, q = v * 2 - 1, p = add(add(add(o, X, a), Y, q), F, -bend * (a * a + q * q) * 0.5);
      id.push(this.v(p, typeof N === 'function' ? N(a, q) : bend ? unit(add(add(N, X, (a * bend) / dot(X, X)), Y, (q * bend) / dot(Y, Y))) : N, this.uv(key, l + (r - l) * u, b + (t - b) * v), { c, s: sTop === undefined ? s : mix(s, sTop, v), thin: 1 }));
    }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; this.tri(id[a], id[a + 1], id[a + nx + 2]); this.tri(id[a], id[a + nx + 2], id[a + nx + 1]); }
    return this;
  }
  // How much of the sky each corner sees, burnt into its colour. floor: whether it stands on the ground
  dusk({ rays = 40, reach = 1.1, deep = 0.5, ground = true, others = [] } = {}) {
    const T = [], P = this.p;
    for (const g of [this, ...others]) for (let i = 0; i < g.i.length; i += 3) { const [a, b, c] = [0, 1, 2].map((k) => { const j = g.i[i + k] * 3; return [g.p[j], g.p[j + 1], g.p[j + 2]]; }); if (!g.thin[g.i[i]]) T.push([a, sub(b, a), sub(c, a), [0, 1, 2].map((k) => min(a[k], b[k], c[k])), [0, 1, 2].map((k) => max(a[k], b[k], c[k]))]); }
    const build = (list) => { const lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9]; for (const t of list) for (let k = 0; k < 3; k++) { lo[k] = min(lo[k], t[3][k]); hi[k] = max(hi[k], t[4][k]); } if (list.length <= 6) return { lo, hi, list }; const k = [0, 1, 2].sort((a, b) => hi[b] - lo[b] - hi[a] + lo[a])[0]; list.sort((a, b) => a[3][k] + a[4][k] - b[3][k] - b[4][k]); const h = list.length >> 1; return { lo, hi, a: build(list.slice(0, h)), b: build(list.slice(h)) }; },
      tree = build(T), hit = (o, d, far) => { let best = far; const st = [tree]; while (st.length) { const q = st.pop(); let t0 = 0, t1 = best; for (let k = 0; k < 3 && t0 <= t1; k++) { const i = 1 / (d[k] || 1e-9); let a = (q.lo[k] - o[k]) * i, b = (q.hi[k] - o[k]) * i; if (a > b) [a, b] = [b, a]; t0 = max(t0, a); t1 = min(t1, b); } if (t0 > t1) continue; if (!q.list) { st.push(q.a, q.b); continue; } for (const [v, e, f] of q.list) { const h = cross(d, f), det = dot(e, h); if (abs(det) < 1e-12) continue; const i = 1 / det, s = sub(o, v), u = dot(s, h) * i; if (u < 0 || u > 1) continue; const w = cross(s, e), x = dot(d, w) * i; if (x < 0 || u + x > 1) continue; const t = dot(f, w) * i; if (t > 1e-4 && t < best) best = t; } } return best; };
    const known = new Map();
    for (let i = 0; i < P.length / 3; i++) {
      if (this.thin[i]) continue;
      const p = P.slice(i * 3, i * 3 + 3), n = this.n.slice(i * 3, i * 3 + 3), key = [...p, ...n].map((v) => round(v * 200)).join();
      let k = known.get(key);
      if (k === undefined) {
        const X = unit(abs(n[1]) > 0.9 ? cross([1, 0, 0], n) : cross([0, 1, 0], n)), Y = cross(n, X), o = add(p, n, 0.012); let open = 0;
        for (let j = 0; j < rays; j++) { const r = sqrt((j + 0.5) / rays), a = j * 2.39996, d = add(add(X.map((v) => v * r * cos(a)), Y, r * sin(a)), n, sqrt(1 - r * r)); let t = hit(o, d, reach); if (ground && d[1] < 0) t = min(t, o[1] / -d[1]); open += min(1, t / reach); }
        known.set(key, (k = 1 - deep * (1 - open / rays)));
      }
      for (let c = 0; c < 3; c++) this.c[i * 3 + c] *= k;
    }
    return this;
  }
  pack() {
    const b64 = (a) => Buffer.from(a.buffer).toString('base64'), lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9], N = this.p.length / 3, seen = new Map(), to = [], keep = [];
    for (let i = 0; i < N; i++) { const k = [...this.p.slice(i * 3, i * 3 + 3).map((v) => round(v * 5e3)), ...this.n.slice(i * 3, i * 3 + 3).map((v) => round(v * 40)), ...this.t.slice(i * 2, i * 2 + 2).map((v) => round(v * 8e3)), ...this.c.slice(i * 3, i * 3 + 3).map((v) => round(v * 60)), round(this.s[i] * 99)].join(); if (!seen.has(k)) { seen.set(k, keep.length); keep.push(i); } to.push(seen.get(k)); }
    for (const i of keep) for (let k = 0; k < 3; k++) { lo[k] = min(lo[k], this.p[i * 3 + k]); hi[k] = max(hi[k], this.p[i * 3 + k]); }
    const each = (a, w) => keep.flatMap((i) => a.slice(i * w, i * w + w)), I = this.i.map((i) => to[i]).reduce((o, _, k, a) => (k % 3 || (a[k] !== a[k + 1] && a[k + 1] !== a[k + 2] && a[k] !== a[k + 2] && o.push(a[k], a[k + 1], a[k + 2])), o), []),
      out = { lo: lo.map((v) => +v.toFixed(4)), hi: hi.map((v) => +v.toFixed(4)), p: b64(Uint16Array.from(each(this.p, 3), (v, i) => round(((v - lo[i % 3]) / (hi[i % 3] - lo[i % 3] || 1)) * 65535))), n: b64(Int8Array.from(each(this.n, 3), (v) => round(v * 127))),
        t: b64(Uint16Array.from(each(this.t, 2), (v) => round(v * 65535))), c: b64(Uint8Array.from(each(this.c, 3), (v) => min(255, round(v * 200)))), i: b64(Uint16Array.from(I)) };
    if (keep.length > 65535) throw new Error('too many corners');
    if (this.s.some((v) => v)) out.s = b64(Uint8Array.from(keep, (i) => min(255, round(this.s[i] * 255))));
    return { out, tris: I.length / 3, verts: keep.length };
  }
}
