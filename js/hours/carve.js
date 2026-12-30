// The stonecutter's and the brazier's tools for the Court of Hours. Every edge is chamfered, and the light turns over it as it does over
// a real one; mouldings are cut along their run and mitred at the corners; gears and tracery are sawn out of plate.
// Metres; +y up, +z towards whoever looks. Shapes go into a Kit, which holds one landmark in one mesh.
import { T, TAU, pbr, rng } from '../gfx.js';
import { Kit, onBand, place, propMat, seeThrough } from '../props.js';

const { sin, cos, PI, hypot, abs, min, max, round, floor } = Math;
export { Kit, place, TAU, sin, cos, PI, hypot, abs, min, max };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  unit = (a) => { const l = hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const times = (n, f) => Array.from({ length: n }, (_, i) => f(i));
export const both = (f) => { f(1); f(-1); };

// What things are made of: [colour in the shade below, colour towards the light], band of the painted sheet, metres to one length of it
export const mat = (lo, hi, band = 'vein', across = 6.2) => ({ c: [new T.Color(lo), new T.Color(hi)], band, across });
export const M = {
  ivory: mat(0xe9dcc2, 0xfff6e6, 'aged'), marble: mat(0xe0d2b6, 0xfaeed8), pale: mat(0xf4e8d0, 0xfffaf0, 'aged'),
  old: mat(0x8b7a62, 0xbfac8d, 'aged'), wall: mat(0xcab797, 0xf2e2c6, 'blocks', 6.6), deep: mat(0x5b4d40, 0xa08c70, 'blocks', 6.6),
  slate: mat(0x1f2430, 0x3c4557, 'aged'), roof: mat(0x222838, 0x49546b, 'tile', 5), enamel: mat(0x101a37, 0x24386b, 'worn'),
  iron: mat(0x1f1d1f, 0x3a3535, 'plain'), steel: mat(0x3b3736, 0x6a625b, 'plain'),
  brass: mat(0x9a6829, 0xd8a24a, 'plain'), bronze: mat(0x73491f, 0xaa763c, 'plain'), gold: mat(0xd59b40, 0xffdc88, 'plain'),
  oak: mat(0x6b4326, 0xb0713f, 'plain'), sand: mat(0xe0b063, 0xffe2a0, 'plain'), glow: mat(0xffb04a, 0xffe7ae, 'plain'),
  night: mat(0x0b0d15, 0x1a2030, 'worn'), wax: mat(0x7c1c1c, 0xb63a30, 'plain'), paper: mat(0xc9b083, 0xf2e2ba, 'worn', 3),
};
// What each is, for the one stage whose surfaces are laid by js/hours/surface.js. 0 there leaves it to the colour
const LAY = { ivory: 2, marble: 1, pale: 1, old: 3, wall: 3, deep: 3, slate: 7, roof: 7, enamel: 7, iron: 11, steel: 11, brass: 5, bronze: 5, gold: 6, oak: 5, sand: 1, glow: 10, night: 7, wax: 1, paper: 1 };
for (const k in LAY) M[k].lay = LAY[k];
// Carved and gilded bands, as high as the face they are put on: a scroll, egg and dart, a key, and leaves standing up
export const ORN = Object.fromEntries(['scroll', 'egg', 'key', 'leaves'].map((k, i) => [k, { ...mat(0xe9dcc2, 0xfff6e6, 'plain'), lay: 12 + i }]));
const banded = (m) => m.lay > 11 && m.lay < 16;
export const tint = (m, k) => ({ ...m, c: m.c.map((c) => c.clone().multiplyScalar(k)) });

// Fine: how closely round things are cut. A phone gets fewer sides, and none of the smallest pins.
let fine = 1;
export const cutting = (rich) => { fine = rich ? 1 : 0.62; };
export const rich = () => fine === 1;
export const sides = (n, least = 5) => max(least, round(n * fine));

// The masonry's own paint, with the light that a sunlit floor of marble throws back up at whatever faces away from the sun.
// away: where the sun does not come from, on the level
let facade;
export function facadeMat() {
  if (facade) return facade;
  const { map, normalMap } = propMat();
  facade = pbr({ map, normalMap }, 'metal');
  facade.userData.keep = true;
  facade.customProgramCacheKey = () => 'hours-facade';
  facade.onBeforeCompile = (s) => {
    seeThrough(s); s.vertexShader = s.vertexShader.replace('if(sway>0.)', 'if(false)'); // here `sway` says what a corner is made of, not how it blows
    s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { vec3 wn=inverseTransformDirection(normalize(vNormal),viewMatrix); float back=max(0.,.34-.3*wn.y+.5*dot(wn.xz,vec2(-.72,.62)));
        totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.86,.66)*(.34*back+.05); }`);
  };
  return facade;
}

/* ---------- the bench: corners, faces, colour ---------- */
const R = rng(4021);
function corner(K, p, n, u, v, m) {
  const [a, b] = banded(m) ? [u, v] : onBand(m.band, u, v);
  K.pos.push(p[0], p[1], p[2]); K.nor.push(n[0], n[1], n[2]); K.uv.push(a, b); K.col.push(1, 1, 1); K.sw.push(((m.lay ?? 0) + 0.25) / 255);
  return K.n - 1;
}
const at = (K, i) => [K.pos[i * 3], K.pos[i * 3 + 1], K.pos[i * 3 + 2]], nor = (K, i) => [K.nor[i * 3], K.nor[i * 3 + 1], K.nor[i * 3 + 2]];
function tri(K, a, b, c) {
  const p = at(K, a), n = cross(sub(at(K, b), p), sub(at(K, c), p)), q = nor(K, a), r = nor(K, b), s = nor(K, c);
  if (n[0] * (q[0] + r[0] + s[0]) + n[1] * (q[1] + r[1] + s[1]) + n[2] * (q[2] + r[2] + s[2]) < 0) K.idx.push(a, c, b); else K.idx.push(a, b, c);
}
const quad = (K, a, b, c, d) => { tri(K, a, b, c); tri(K, a, c, d); };
// Colours what was cut since `base`: darker below, and each stone a little unlike its neighbour
function dye(K, base, m, k = 1) {
  let lo = Infinity, hi = -Infinity;
  for (let i = base; i < K.n; i++) { const y = K.pos[i * 3 + 1]; lo = min(lo, y); hi = max(hi, y); }
  for (let i = base; i < K.n; i++) {
    const t = hi - lo > 1e-5 ? (K.pos[i * 3 + 1] - lo) / (hi - lo) : 0.7, [a, b] = m.c;
    K.col[i * 3] = (a.r + (b.r - a.r) * t) * k; K.col[i * 3 + 1] = (a.g + (b.g - a.g) * t) * k; K.col[i * 3 + 2] = (a.b + (b.b - a.b) * t) * k;
  }
}
// Where on its band a face w by h metres is cut from. What is taller than the band is stretched over the whole of it
const TALL = { vein: 164 / 1024, aged: 164 / 1024, blocks: 512 / 1024, tile: 156 / 1024, worn: 124 / 1024, plank: 74 / 1024, plain: 1 };
// or, if it has no courses in it, turned on its side: a tall pier is one long stone
const LONG = { aged: 1, vein: 1, worn: 1 };
function patch(m, h, w = Infinity) {
  if (banded(m)) return (x, y) => [x / (4 * h), y / h];
  const tall = TALL[m.band] * m.across, side = LONG[m.band] && h > tall && h > w, q = side ? w : h, k = min(1, q / tall), u = R(1), v = R(1 - k + 1e-9);
  return side ? (x, y) => [u + y / m.across, v + (x / (q || 1)) * k] : (x, y) => [u + x / m.across, v + (y / (q || 1)) * k];
}

// A dressed stone, or a bar of metal: its middle, its size. b: how much is taken off every edge
export function block(K, [x, y, z], [w, h, d], m, { b = 0.03, tone = 1 } = {}) {
  if (m.band === 'blocks' && h > 3.6) { // painted courses are only so tall
    const n = Math.ceil(h / 3.4); for (let i = 0; i < n; i++) block(K, [x, y - h / 2 + ((i + 0.5) * h) / n, z], [w, h / n, d], m, { b: 0.01, tone: tone * (0.8 + (0.2 * (i + 1)) / n) });
    return K;
  }
  const e = [w / 2, h / 2, d / 2], base = K.n, c = b && min(b, e[0] * 0.7, e[1] * 0.7, e[2] * 0.7), id = {};
  for (let k = 0; k < 3; k++) for (const s of [1, -1]) {
    const i = k === 0 ? 2 : 0, j = k === 1 ? 2 : 1, uv = patch(m, e[j] * 2, e[i] * 2), n = [0, 0, 0]; n[k] = s;
    const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, t]) => {
      const p = [x, y, z]; p[k] += s * e[k]; p[i] += a * (e[i] - c); p[j] += t * (e[j] - c);
      const sign = [0, 0, 0]; sign[k] = s; sign[i] = a; sign[j] = t;
      return (id[k + '' + sign] = corner(K, p, n, ...uv((a + 1) * e[i], (t + 1) * e[j]), m));
    });
    quad(K, ...q);
  }
  if (c > 1e-4) {
    for (let k = 0; k < 3; k++) { const i = (k + 1) % 3, j = (k + 2) % 3;
      for (const a of [1, -1]) for (const t of [1, -1]) { const S = (l) => { const o = [0, 0, 0]; o[k] = l; o[i] = a; o[j] = t; return o; }; quad(K, id[i + '' + S(-1)], id[i + '' + S(1)], id[j + '' + S(1)], id[j + '' + S(-1)]); } }
    for (const a of [1, -1]) for (const t of [1, -1]) for (const s of [1, -1]) tri(K, id['0' + [a, t, s]], id['1' + [a, t, s]], id['2' + [a, t, s]]);
  }
  dye(K, base, m, tone);
  return K;
}
// The same stone standing on y instead
export const slab = (K, x, y, z, w, h, d, m, o) => block(K, [x, y + h / 2, z], [w, h, d], m, o);
// A wall of real courses, each stone with its own edges. size: how long and how high one is
export function courses(K, [x, y, z], [w, h, d], m, { long = 1.5, high = 0.62, b = 0.028 } = {}) {
  const rows = max(1, round(h / high)), t = h / rows;
  for (let j = 0; j < rows; j++) {
    const n = max(1, round(w / long)), s = w / n, off = j % 2 && n > 1 ? s / 2 : 0;
    for (let i = 0; i < n + (off ? 1 : 0); i++) {
      const a = max(0, i * s - off), c = min(w, (i + 1) * s - off);
      block(K, [x - w / 2 + (a + c) / 2, y + (j + 0.5) * t, z], [c - a - 0.012, t - 0.012, d - (R() < 0.12 ? 0.03 : 0)], m, { b, tone: R(0.9, 1.05) });
    }
  }
  return K;
}

// Sawn out of plate, with what is pierced left open. ring: [x, y] corners; b: the bevel
const area = (P) => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
function inset(P, b) {
  return P.map((p, i) => {
    const o = P[(i + P.length - 1) % P.length], q = P[(i + 1) % P.length], a = [p[0] - o[0], p[1] - o[1]], c = [q[0] - p[0], q[1] - p[1]], la = hypot(...a) || 1, lc = hypot(...c) || 1,
      n = [-a[1] / la - c[1] / lc, a[0] / la + c[0] / lc], l = n[0] * n[0] + n[1] * n[1] || 1, k = min(2 * b / l, b * 2.2 / Math.sqrt(l));
    return [p[0] + n[0] * k, p[1] + n[1] * k];
  });
}
export function plate(K, outline, z0, z1, m, { holes = [], b = 0.02, back = true, tone = 1, edge = m } = {}) {
  const base = K.n, rings = [area(outline) > 0 ? outline : [...outline].reverse(), ...holes.map((h) => (area(h) < 0 ? h : [...h].reverse()))],
    inner = b ? rings.map((r) => inset(r, b)) : rings, V = inner.map((r) => r.map((p) => new T.Vector2(...p))), F = T.ShapeUtils.triangulateShape(V[0], V.slice(1)), flat = inner.flat(),
    lo = min(...outline.map((p) => p[1])), high = max(...outline.map((p) => p[1])) - lo, wide = max(...outline.map((p) => p[0])) - min(...outline.map((p) => p[0])), left = min(...outline.map((p) => p[0])), uv = patch(m, high, wide), sideUv = patch(edge, z1 - z0);
  for (const [z, s] of back ? [[z1, 1], [z0, -1]] : [[z1, 1]]) {
    const ids = flat.map((p) => corner(K, [p[0], p[1], z], [0, 0, s], ...uv(p[0] - left, p[1] - lo), m));
    for (const [a, c, d] of F) tri(K, ids[a], ids[c], ids[d]);
    dye(K, base, m, tone);
    if (!b) continue;
    const lip = K.n;
    rings.forEach((r, k) => { r.forEach((p, i) => { // the bevel, from the face to the side
      const j = (i + 1) % r.length, q = r[j], l = hypot(q[0] - p[0], q[1] - p[1]) || 1, n = [(q[1] - p[1]) / l, -(q[0] - p[0]) / l, 0], w = [n[0] * 0.7, n[1] * 0.7, s * 0.7], A = inner[k][i], B = inner[k][j], y = z - s * b;
      quad(K, corner(K, [A[0], A[1], z], [0, 0, s], 0, 0.5, edge), corner(K, [B[0], B[1], z], [0, 0, s], l / edge.across, 0.5, edge), corner(K, [q[0], q[1], y], w, l / edge.across, 0.5, edge), corner(K, [p[0], p[1], y], w, 0, 0.5, edge));
    }); });
    dye(K, lip, edge, tone * 1.06);
  }
  const wall = K.n;
  for (const r of rings) r.forEach((p, i) => { // round what turns gently, sharp where it turns a corner
    const j = (i + 1) % r.length, q = r[j], g = r[(i + r.length - 1) % r.length], f = r[(j + 1) % r.length], N = (a, c) => { const l = hypot(c[0] - a[0], c[1] - a[1]) || 1; return [(c[1] - a[1]) / l, -(c[0] - a[0]) / l]; },
      n = N(p, q), was = N(g, p), next = N(q, f), soft = (a, c) => (a[0] * c[0] + a[1] * c[1] > 0.8 ? unit([a[0] + c[0], a[1] + c[1], 0]) : [a[0], a[1], 0]), l = hypot(q[0] - p[0], q[1] - p[1]);
    quad(K, corner(K, [p[0], p[1], z0 + (back ? b : 0)], soft(n, was), ...sideUv(0, 0), edge), corner(K, [q[0], q[1], z0 + (back ? b : 0)], soft(n, next), ...sideUv(l, 0), edge), corner(K, [q[0], q[1], z1 - b], soft(n, next), ...sideUv(l, z1 - z0), edge), corner(K, [p[0], p[1], z1 - b], soft(n, was), ...sideUv(0, z1 - z0), edge));
  });
  dye(K, wall, edge, tone * 0.85);
  return K;
}

// Turned on a lathe. rows: [radius, height, what of?]; where the outline breaks by more than a third of a right angle the edge stays sharp
export function turned(K, rows, m, { n = 16, p: [x, y, z] = [0, 0, 0], ripple = 0, arc = TAU, from = 0, tone = 1, axis = 'y' } = {}) {
  n = arc < TAU || n < 7 ? n : sides(n, 6);
  const N = rows.slice(1).map((r, i) => { const a = r[1] - rows[i][1], c = rows[i][0] - r[0], l = hypot(a, c) || 1; return [a / l, c / l]; }), put = (r, h, a) => {
    const s = sin(a) * r, c = cos(a) * r; return axis === 'y' ? [x + s, y + h, z + c] : axis === 'z' ? [x + s, y + c, z + h] : [x + h, y + s, z + c]; };
  let run = 0;
  for (let i = 1; i < rows.length; i++) {
    const A = rows[i - 1], B = rows[i], q = B[2] ?? m, base = K.n, soft = (k, j) => { const o = N[j]; if (!o) return N[k]; return o[0] * N[k][0] + o[1] * N[k][1] > 0.72 ? unit([o[0] + N[k][0], o[1] + N[k][1], 0]) : N[k]; },
      a0 = soft(i - 1, i - 2), a1 = soft(i - 1, i), l = hypot(A[0] - B[0], A[1] - B[1]), wide = max(A[0], B[0]) * arc / q.across, tall = TALL[q.band] * q.across, v0 = (run / tall) % 1, v1 = min(1, v0 + l / tall);
    if (l < 1e-6) continue;
    run += l;
    const turns = wide > 0.7 ? round(wide) : wide;
    const long = LONG[q.band] && l > tall, U = R(1), fold = (k) => { const t = ((k / n) * 2) % 2; return t > 1 ? 2 - t : t; };
    let u, w; const rounds = banded(q) && max(1, round((max(A[0], B[0]) * arc) / (l * 4)));
    for (let k = 0; k <= n; k++) {
      const a = from + (arc * k) / n, g = ripple ? 1 + ripple * (k % 2 ? 1 : -1) : 1, dir = put(1, 0, a), D = [dir[0] - x, dir[1] - y, dir[2] - z], up = axis === 'y' ? [0, 1, 0] : axis === 'z' ? [0, 0, 1] : [1, 0, 0],
        nn = (c) => [D[0] * c[0] + up[0] * c[1], D[1] * c[0] + up[1] * c[1], D[2] * c[0] + up[2] * c[1]], s = corner(K, put(A[0] * g, A[1], a), nn(a0), rounds ? (k / n) * rounds : long ? U : (k / n) * turns, rounds ? 0 : long ? fold(k) : v0, q), t = corner(K, put(B[0] * g, B[1], a), nn(a1), rounds ? (k / n) * rounds : long ? U + l / q.across : (k / n) * turns, rounds ? 1 : long ? fold(k) : v1, q);
      if (k) { if (A[0] > 1e-5) tri(K, u, s, t); if (B[0] > 1e-5) tri(K, u, t, w); }
      u = s; w = t;
    }
    dye(K, base, q, tone);
  }
  return K;
}
export const disc = (K, r, z, h, m, o = {}) => turned(K, [[r, -h / 2], [r, h / 2 - 0.02], [r - 0.02, h / 2], [0, h / 2]], m, { axis: 'z', p: [0, 0, z], ...o });
export function ball(K, p, r, m, n = 12) { return turned(K, times(sides(n, 6) / 2 + 2 | 0, (i) => { const a = -PI / 2 + (PI * i) / ((sides(n, 6) / 2 + 1) | 0); return [max(0, cos(a) * r), sin(a) * r]; }), m, { n, p }); }

// A moulding, cut along a run of frames { o, x, y }: x and y carry the outline [[x, y], ...], once round. hard: the run has real corners in it
export function sweep(K, F, outline, m, { closed = false, hard = false, ends = true, soft = false, tone = 1, size, skip = [] } = {}) {
  const base = K.n, n = outline.length, o = area(outline) > 0 ? 1 : -1, run = closed ? [...F, F[0]] : F, uv = patch(m, 0.6),
    P = (f, i, [a, b]) => { const s = size ? size(i / (run.length - 1)) : 1; return [f.o[0] + (f.x[0] * a + f.y[0] * b) * s, f.o[1] + (f.x[1] * a + f.y[1] * b) * s, f.o[2] + (f.x[2] * a + f.y[2] * b) * s]; };
  const len = [0]; for (let i = 1; i < run.length; i++) len.push(len[i - 1] + hypot(...sub(run[i].o, run[i - 1].o)));
  const E = outline.map((p, j) => { const q = outline[(j + 1) % n], l = hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(o * (q[1] - p[1])) / l, (-o * (q[0] - p[0])) / l]; });
  for (let j = 0; j < n; j++) {
    if (skip.includes(j)) continue;
    const a = outline[j], b = outline[(j + 1) % n], join = (k) => { const c = E[(k + n) % n], e = E[j]; return soft || c[0] * e[0] + c[1] * e[1] > 0.8 ? unit([c[0] + e[0], c[1] + e[1], 0]) : e; }, na = join(j - 1), nb = join(j + 1), v = R(0.6), w = min(0.38, hypot(b[0] - a[0], b[1] - a[1]) / (TALL[m.band] * m.across));
    let s, t;
    run.forEach((f, i) => {
      const N = (e) => unit([f.x[0] * e[0] + f.y[0] * e[1], f.x[1] * e[0] + f.y[1] * e[1], f.x[2] * e[0] + f.y[2] * e[1]]), u = len[i] / m.across;
      if (hard && i) {
        const g = run[i - 1], A = P(g, i - 1, a), B = P(g, i - 1, b), C = P(f, i, b), D = P(f, i, a), q = unit(cross(sub(B, A), sub(D, A))), e = N(E[j]), z = dot(q, e) < 0 ? q.map((c) => -c) : q, U = len[i - 1] / m.across;
        quad(K, corner(K, A, z, U, v, m), corner(K, B, z, U, v + w, m), corner(K, C, z, u, v + w, m), corner(K, D, z, u, v, m));
        return;
      }
      if (hard) return;
      const c = corner(K, P(f, i, a), N(na), u, v, m), d = corner(K, P(f, i, b), N(nb), u, v + w, m);
      if (i) quad(K, s, t, d, c);
      s = c; t = d;
    });
  }
  if (ends && !closed) {
    const tris = T.ShapeUtils.triangulateShape(outline.map((p) => new T.Vector2(...p)), []);
    for (const [i, s] of [[0, -1], [run.length - 1, 1]]) {
      const f = run[i], g = run[i ? i - 1 : 1], d = unit(sub(f.o, g.o)), id = outline.map((p) => corner(K, P(f, i, p), d, ...uv(p[0], p[1] + 0.3), m));
      for (const [a, b, c] of tris) tri(K, id[a], id[b], id[c]);
    }
  }
  dye(K, base, m, tone);
  return K;
}
// An arc in the plane of the wall: outline is [out from the middle, towards the eye]
export const arc = (r, a0, a1, n, [x, y, z] = [0, 0, 0], tall = 1) => times(n + 1, (i) => { const a = a0 + ((a1 - a0) * i) / n; return { o: [x + cos(a) * r, y + sin(a) * r * tall, z], x: [cos(a), sin(a), 0], y: [0, 0, 1] }; });
export const ringOf = (r, n, p) => arc(r, 0, TAU, n, p).slice(0, -1);
// Along a plan [[x, z], ...] at a height, walked with the wall on the left: outline is [out from the wall, up]
export function plan(P, y = 0, closed = false) {
  const n = P.length, dir = (i) => { const a = P[(i + n) % n], b = P[(i + 1 + n) % n], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  return P.map((p, i) => {
    const a = closed || i ? dir(i - 1) : dir(0), b = closed || i < n - 1 ? dir(i) : dir(n - 2), s = [a[0] + b[0], a[1] + b[1]], l = s[0] * s[0] + s[1] * s[1] || 1;
    return { o: [p[0], y, p[1]], x: [(s[0] * 2) / l, 0, (s[1] * 2) / l], y: [0, 1, 0] };
  });
}
// Along any line in the air; up: which way the outline's y looks to begin with
export function along(P, up = [0, 1, 0]) {
  let y = up;
  return P.map((p, i) => {
    const d = unit(sub(P[min(P.length - 1, i + 1)], P[max(0, i - 1)])), k = dot(y, d); y = [y[0] - d[0] * k, y[1] - d[1] * k, y[2] - d[2] * k];
    if (hypot(...y) < 1e-3) y = cross(d, [1, 0, 0]);
    y = unit(y);
    return { o: p, x: unit(cross(y, d)), y };
  });
}
export const round2 = (r, n = 8, k = 1) => times(sides(n, 4), (i) => { const a = (i / sides(n, 4)) * TAU; return [cos(a) * r, sin(a) * r * k]; });
export const bar = (w, h = w, b = 0.02) => { const x = w / 2, y = h / 2, c = min(b, x * 0.6, y * 0.6); return [[-x + c, -y], [x - c, -y], [x, -y + c], [x, y - c], [x - c, y], [-x + c, y], [-x, y - c], [-x, -y + c]]; };
// A lath laid against something: its back is never seen, and is left off
export const lath = (w, h = w * 0.5) => [[-w / 2, 0], [w / 2, 0], [w * 0.3, h], [-w * 0.3, h]];
export const strip = (K, P, w, h, m, up, size) => sweep(K, along(P, up), lath(w, h), m, { size, ends: false, skip: [0] });
export const rod = (K, a, b, r, m, n = 8, up) => sweep(K, along([a, b], up ?? (abs(b[1] - a[1]) > abs(b[0] - a[0]) + abs(b[2] - a[2]) ? [0, 0, 1] : [0, 1, 0])), typeof r === 'number' ? round2(r, n) : r, m, { soft: typeof r === 'number' });
export const tube = (K, P, r, m, { n = 6, size, up, ends } = {}) => sweep(K, along(P, up), typeof r === 'number' ? round2(r, n) : r, m, { soft: typeof r === 'number', size, ends });
export const torus = (K, r, t, m, { p, n = 32, k = 7 } = {}) => sweep(K, ringOf(r, sides(n, 12), p), round2(t, k), m, { closed: true, soft: true });
// A flat hoop with its edges taken off: outer and inner radius, half its depth
export const hoop = (K, r0, r1, d, m, { p, n = 40, b = 0.03, a0, a1 } = {}) => { const w = (r1 - r0) / 2, q = min(b, w * 0.5, d * 0.5), o = [[-w, -d + q], [-w + q, -d], [w - q, -d], [w, -d + q], [w, d - q], [w - q, d], [-w + q, d], [-w, d - q]]; const r = (r0 + r1) / 2;
  return a1 === undefined ? sweep(K, ringOf(r, sides(n, 14), p), o, m, { closed: true }) : sweep(K, arc(r, a0, a1, sides(n, 6), p), o, m); };

// Four corners in the air, seen from outside: tiles, and whatever else lies at a slant
export function leaf(K, P, m, tone = 1) {
  const base = K.n, n = unit(cross(sub(P[1], P[0]), sub(P[3], P[0]))), w = hypot(...sub(P[1], P[0])), h = hypot(...sub(P[3], P[0])), uv = patch(m, h), e = unit(sub(P[1], P[0])), along = (q) => dot(sub(q, P[0]), e); // measured on the slope, or the tiles would shear where it narrows
  quad(K, corner(K, P[0], n, ...uv(0, 0), m), corner(K, P[1], n, ...uv(w, 0), m), corner(K, P[2], n, ...uv(along(P[2]), h), m), corner(K, P[3], n, ...uv(along(P[3]), h), m));
  dye(K, base, m, tone);
  return K;
}

/* ---------- what the clockmakers cut most ---------- */
export const circle = (r, n, [x, y] = [0, 0], off = 0) => times(n, (i) => { const a = off + (i / n) * TAU; return [x + cos(a) * r, y + sin(a) * r]; });
// A wheel in one piece of plate: teeth with worn shoulders, a rim, and as many spokes as it needs
export function cog(K, r, teeth, d, m, { spokes = 6, p = [0, 0, 0], turn = 0, hub = 0.2, rim = 0.2, trim = M.gold, back = false } = {}) {
  const k = TAU / teeth, t = min(0.16 * r, (r * k) * 0.55), out = [];
  for (let i = 0; i < teeth; i++) for (const [a, q] of r > 0.6 ? [[0.02, r - t], [0.2, r - t * 0.15], [0.28, r], [0.46, r], [0.54, r - t * 0.15], [0.72, r - t]] : [[0.02, r - t], [0.24, r], [0.5, r], [0.72, r - t]]) out.push([cos((i + a) * k) * q, sin((i + a) * k) * q]);
  const r0 = r * hub * 1.35, r1 = r * (1 - rim) - t, w = r * 0.055, holes = spokes ? times(spokes, (i) => {
    const a = (i / spokes) * TAU, e = TAU / spokes, H = [], g0 = Math.asin(min(0.95, w * 1.35 / r0)), g1 = Math.asin(w / r1), n = sides(24 / spokes + 2, 3);
    for (let j = 0; j <= n; j++) { const q = a + g1 + ((e - 2 * g1) * j) / n; H.push([cos(q) * r1, sin(q) * r1]); }
    if (e - 2 * g0 > 0.12) for (let j = 0; j <= 3; j++) { const q = a + e - g0 - ((e - 2 * g0) * j) / 3; H.push([cos(q) * r0, sin(q) * r0]); } else { const q = a + e / 2; H.push([cos(q) * r0, sin(q) * r0]); }
    return H; }) : [];
  const S = new Kit(), b = min(0.03, d * 0.22, r * 0.03);
  plate(S, out, -d / 2, d / 2, m, { holes, b, back });
  if (r > 0.6) for (const s of back ? [1, -1] : [1]) sweep(S, ringOf(r1 + (r - t - r1) * 0.5, sides(teeth, 16), [0, 0, (s * d) / 2]), [[-r * 0.028, 0], [r * 0.028, 0], [r * 0.012, s * r * 0.02], [-r * 0.012, s * r * 0.02]], trim, { closed: true });
  turned(S, [[0, -d * 0.95], [r * hub * 0.55, -d * 0.95], [r * hub * 0.6, -d * 0.5], [r * hub, -d * 0.5], [r * hub, d * 0.5], [r * hub * 0.62, d * 0.62], [r * hub * 0.55, d * 0.95], [r * hub * 0.2, d * 1.1], [0, d * 1.1]], trim, { n: r > 0.5 ? 14 : 8, axis: 'z' });
  K.put(S, place(...p, 0, 1, 0, turn));
  return K;
}
// A scroll of flat brass, from a corner outwards
export function scroll(K, [x, y, z], r, turns, a0, m, { w = 0.07, d = 0.06, s = 1, bead = true } = {}) {
  const n = sides(turns * 11, 7), P = times(n + 1, (i) => { const t = i / n, a = a0 + s * t * turns * TAU, q = r * (1 - 0.86 * t); return [x + cos(a) * q - cos(a0) * r, y + sin(a) * q - sin(a0) * r, z]; });
  strip(K, P, w, d, m, [0, 0, 1], (t) => 1.1 - 0.45 * t);
  if (bead) ball(K, P.at(-1), w * 0.95, m, 7);
  return K;
}
// A leafy stem for friezes and spandrels: waves with a curl in each
export function vine(K, x0, x1, y, z, h, m, n = round(abs(x1 - x0) / h / 1.15)) {
  const w = (x1 - x0) / n, r = h * 0.4;
  for (let i = 0; i < n; i++) { const s = i % 2 ? -1 : 1, x = x0 + (i + 0.5) * w;
    strip(K, times(8, (j) => { const a = -PI * 0.5 + (j / 7) * TAU * 1.05, q = r * (1 - (0.7 * j) / 7); return [x + cos(a) * q, y + s * sin(a) * q, z]; }), h * 0.12, 0.05, m, [0, 0, 1]);
    strip(K, [[x - w / 2, y + s * r * 0.9, z], [x - w * 0.2, y - s * r * 0.95, z], [x + w * 0.2, y - s * r * 1.05, z], [x + w / 2, y - s * r * 0.9, z]], h * 0.11, 0.045, m, [0, 0, 1]);
    ball(K, [x, y, z], h * 0.085, m, 6); }
  return K;
}
export function rivets(K, P, r, m) { if (rich()) for (const p of P) turned(K, [[r, 0], [r * 0.8, r * 0.45], [0, r * 0.7]], m, { n: 6, axis: 'z', p }); return K; }
// a chain of real links between two places
export function chain(K, a, b, m, { r = 0.13, t = 0.032, sag = 0 } = {}) {
  const l = hypot(...sub(b, a)), n = max(2, round(l / (r * 1.52))), L = new Kit(), k = sides(12, 8);
  sweep(L, times(k, (i) => { const q = (i / k) * TAU, y = sin(q) * r, x = cos(q) * r * 0.55; return { o: [x, y, 0], x: unit([cos(q) / 0.55, sin(q), 0]), y: [0, 0, 1] }; }), round2(t, 5), m, { closed: true, soft: true });
  const d = unit(sub(b, a)), Q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(...d)), H = new T.Quaternion();
  for (let i = 0; i < n; i++) { const f = (i + 0.5) / n; H.setFromAxisAngle(new T.Vector3(0, 1, 0), i % 2 ? PI / 2 : 0); K.put(L, new T.Matrix4().compose(new T.Vector3(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f - sag * 4 * f * (1 - f), a[2] + (b[2] - a[2]) * f), Q.clone().multiply(H), new T.Vector3(1, 1, 1))); }
  return K;
}
// A hand of a clock along +y from its pin: a leaf of gold with its boss, its eye and its point
export function hand(K, l, w, m, { d = 0.09, z = 0, broken = false, eye = 0.62, tail = 0.2 } = {}) {
  const E = l * eye, r = w * 1.5, S = [[w * 0.32, -l * tail], [w * 0.5, 0], [w * 0.42, E - r * 1.5], [w * 0.5, E - r]], top = broken ? [[w * 0.62, E + r], [w * 0.55, l * 0.8], [w * 0.1, l * 0.86], [-w * 0.08, l * 0.8], [-w * 0.34, l * 0.9], [-w * 0.62, E + r]] : [[w * 0.55, E + r], [w * 0.9, E + r * 1.5], [0, l], [-w * 0.9, E + r * 1.5], [-w * 0.55, E + r]];
  plate(K, [[-w * 0.32, -l * tail], [w * 0.32, -l * tail], ...S.slice(1), [r * 0.95, E - r * 0.45], [r * 1.05, E], [r * 0.95, E + r * 0.45], ...top, [-r * 0.95, E + r * 0.45], [-r * 1.05, E], [-r * 0.95, E - r * 0.45], ...S.slice(1).reverse().map(([x, y]) => [-x, y])],
    z - d / 2, z + d / 2, m, { holes: [circle(r * 0.62, sides(14, 8), [0, E])], b: min(0.03, d * 0.3) });
  turned(K, [[w * 1.15, -d * 0.8], [w * 1.15, d * 0.5], [w * 0.8, d * 0.9], [w * 0.35, d * 1.2], [0, d * 1.2]], m, { n: 14, axis: 'z', p: [0, 0, z] });
  return K;
}

/* ---------- soot in the corners ---------- */
// How much of the sky each corner of the finished work can see, by feeling through a coarse grid of what is there. A tenth of a second for the largest.
const RAYS = times(18, (i) => { const y = 1 - (2 * i + 1) / 18, a = i * 2.39996, r = Math.sqrt(1 - y * y); return [cos(a) * r, y, sin(a) * r]; }), STEPS = [0.42, 0.85, 1.5, 2.6];
export function soot(K, { cell = 0.24, deep = 0.62, ground = 0, others = [] } = {}) {
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity], all = [K, ...others];
  for (let i = 0; i < K.pos.length; i++) { const k = i % 3, v = K.pos[i]; if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; }
  const [nx, ny, nz] = [0, 1, 2].map((k) => floor((hi[k] - lo[k]) / cell) + 3), G = new Uint8Array(nx * ny * nz), c = (x, y, z) => { const i = floor((x - lo[0]) / cell) + 1, j = floor((y - lo[1]) / cell) + 1, k = floor((z - lo[2]) / cell) + 1; return i < 0 || j < 0 || k < 0 || i >= nx || j >= ny || k >= nz ? -1 : (k * ny + j) * nx + i; };
  for (const { pos: P, idx: I } of all) for (let t = 0; t < I.length; t += 3) {
    const a = I[t] * 3, b = I[t + 1] * 3, d = I[t + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[d] - P[a], vy = P[d + 1] - P[a + 1], vz = P[d + 2] - P[a + 2],
      n = min(160, Math.ceil(max(hypot(ux, uy, uz), hypot(vx, vy, vz), hypot(ux - vx, uy - vy, uz - vz)) / (cell * 0.8)));
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const u = i / n, v = j / n, q = c(P[a] + ux * u + vx * v, P[a + 1] + uy * u + vy * v, P[a + 2] + uz * u + vz * v); if (q >= 0) G[q] = 1; }
  }
  const seen = new Map();
  for (let i = 0; i < K.n; i++) {
    const x = K.pos[i * 3], y = K.pos[i * 3 + 1], z = K.pos[i * 3 + 2], a = K.nor[i * 3], b = K.nor[i * 3 + 1], d = K.nor[i * 3 + 2], key = round(x * 9) * 73856093 ^ round(y * 9) * 19349663 ^ round(z * 9) * 83492791 ^ (round(a * 2) + round(b * 2) * 7 + round(d * 2) * 49) * 2654435;
    let k = seen.get(key);
    if (k === undefined) {
      const X = x + a * cell * 1.3, Y = y + b * cell * 1.3, Z = z + d * cell * 1.3; let sum = 0, got = 0;
      for (const [p, q, r] of RAYS) { const f = p * a + q * b + r * d; if (f < 0.08) continue; const w = f * (q > 0 ? 1.25 : 0.75); sum += w;
        for (let s = 0; s < 4; s++) { const l = STEPS[s], h = Y + q * l; if (h < ground) { got += w * 0.55; break; } const g = c(X + p * l, h, Z + r * l); if (g >= 0 && G[g]) { got += w * (1 - s * 0.19); break; } } }
      seen.set(key, (k = 1 - deep * (got / (sum || 1)) ** 1.15));
    }
    // shade in here is warm, for the light comes back off stone and brass
    K.col[i * 3] *= k ** 0.86; K.col[i * 3 + 1] *= k; K.col[i * 3 + 2] *= k ** 1.12;
  }
  return K;
}
