// Cut stone for the halls of the lamps: blocks with worn edges, balustrades, kerbs with a band of bronze leaves, coursed walls and
// broken ones, boulders. Everything an area asks for goes into one mesh (mesh()).
import { stone as note } from './fit.js';
import { T, TAU, rng, cyl } from '../gfx.js';
import { paint, stone } from '../terrace_parts.js';
import { seeThrough } from '../props.js';
import { lit, worn } from './floor.js';

const { abs, sin, cos, PI, hypot, atan2, max, min, round, sqrt, exp } = Math;
const H = PI / 2, SIDES = [-1, 1];

// A block with its edges taken off. The worn edges are lighter than its faces
export function cut(w, h, d, b = 0.035) {
  const L = [w / 2, h / 2, d / 2], pos = [], nor = [], tone = []; b = min(b, w * 0.3, h * 0.3, d * 0.3);
  const at = (s, k) => [0, 1, 2].map((i) => s[i] * (L[i] - (i === k ? 0 : b)));
  const tri = (A, B, C, n, t) => { const u = B.map((v, i) => v - A[i]), v = C.map((q, i) => q - A[i]), x = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; for (const p of x[0] * n[0] + x[1] * n[1] + x[2] * n[2] > 0 ? [A, B, C] : [A, C, B]) { pos.push(...p); nor.push(...n); tone.push(t); } };
  const quad = (A, B, C, D, n, t) => { tri(A, B, C, n, t); tri(A, C, D, n, t); };
  for (let k = 0; k < 3; k++) for (const s of SIDES) {
    const i = (k + 1) % 3, j = (k + 2) % 3, S = (p, q) => { const o = [0, 0, 0]; o[k] = s; o[i] = p; o[j] = q; return o; }, n = [0, 0, 0]; n[k] = s;
    quad(at(S(-1, -1), k), at(S(1, -1), k), at(S(1, 1), k), at(S(-1, 1), k), n, 1);
    for (const t of SIDES) { const m = [0, 0, 0]; m[k] = s * 0.7071; m[i] = t * 0.7071; quad(at(S(t, -1), k), at(S(t, 1), k), at(S(t, 1), i), at(S(t, -1), i), m, 1.28); }
  }
  for (const x of SIDES) for (const y of SIDES) for (const z of SIDES) { const o = [x, y, z]; tri(at(o, 0), at(o, 1), at(o, 2), o.map((v) => v * 0.5774), 1.28); }
  const g = new T.BufferGeometry(); for (const [k, A, n] of [['position', pos, 3], ['normal', nor, 3], ['tone', tone, 1]]) g.setAttribute(k, new T.Float32BufferAttribute(A, n)); return g;
}
// A stone that lies in a wall: only the side that is looked at, front (1) or back (-1), has its edges taken off. Less than half the work
export function faced(w, h, d, b = 0.035, s = 1) {
  const pos = [], nor = [], tone = [], x = w / 2, y = h / 2, z = (d / 2) * s; b = min(b, w * 0.3, h * 0.3); const q = z - b * s, C = [[-1, -1], [1, -1], [1, 1], [-1, 1]], at = (i, k, Z) => [C[i % 4][0] * (x - k), C[i % 4][1] * (y - k), Z];
  const quad = (A, B, D, E, n, t) => { for (const p of s > 0 ? [A, B, D, A, D, E] : [A, D, B, A, E, D]) { pos.push(...p); nor.push(...n); tone.push(t); } };
  quad(at(0, b, z), at(1, b, z), at(2, b, z), at(3, b, z), [0, 0, s], 1); quad(at(1, 0, -z), at(0, 0, -z), at(3, 0, -z), at(2, 0, -z), [0, 0, -s], 1);
  for (let i = 0; i < 4; i++) { const n = [[0, -1], [1, 0], [0, 1], [-1, 0]][i]; quad(at(i, 0, q), at(i + 1, 0, q), at(i + 1, b, z), at(i, b, z), [n[0] * 0.7071, n[1] * 0.7071, 0.7071 * s], 1.28); quad(at(i, 0, -z), at(i + 1, 0, -z), at(i + 1, 0, q), at(i, 0, q), [n[0], n[1], 0], 1); }
  const g = new T.BufferGeometry(); for (const [k, A, n] of [['position', pos, 3], ['normal', nor, 3], ['tone', tone, 1]]) g.setAttribute(k, new T.Float32BufferAttribute(A, n)); return g;
}
export const turned = (P, n = 10) => new T.LatheGeometry(P.map((p) => new T.Vector2(...p)), n);
export const FRONT = [0.6, 0.69, 0.8], BRONZE = [0.62, 0.42, 0.22], IRON = [0.34, 0.25, 0.18], WOOD = [0.32, 0.37, 0.46];
// four metres of weathered limestone, and the band of bronze leaves that runs round the edge of the floor
let rock, frieze;
export const own = (m) => { m.userData.keep = true; return m; };
// Whatever stands between the camera and the hero opens round him, as the scenery of every other realm does. Where it is cut, the far side of each
// block is painted plain and dark, without light, so that a cut pier looks solid and not like a cluster of empty boxes
export const opens = (m) => { const before = m.onBeforeCompile, key = m.customProgramCacheKey(); m.onBeforeCompile = (s, r) => { before.call(m, s, r); seeThrough(s); s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', 'if(!gl_FrontFacing) { gl_FragColor=vec4(.03,.021,.014,1.); return; }\n#include <map_fragment>'); }; m.side = T.DoubleSide; m.shadowSide = T.BackSide; m.customProgramCacheKey = () => key + ' opens'; return m; };
function weathered() {
  if (rock) return rock; const S = 1024, c = paint(S), R = rng(2207); c.fillStyle = '#93877a'; c.fillRect(0, 0, S, S);
  const wrap = (f) => { for (const u of [-S, 0, S]) for (const v of [-S, 0, S]) { c.save(); c.translate(u, v); f(); c.restore(); } };
  for (let i = 0; i < 260; i++) { const x = R(S), y = R(S), r = R(20, 150), a = R(0.05, 0.2), col = R() < 0.55 ? '34,28,24' : R() < 0.5 ? '200,184,158' : '122,104,84'; wrap(() => { if (x + r < 0 || x - r > S) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }); }
  for (let i = 0; i < 52000; i++) { c.fillStyle = R() < 0.6 ? `rgba(24,19,16,${R(0.05, 0.25)})` : `rgba(214,198,170,${R(0.04, 0.16)})`; c.fillRect(R(S), R(S), R(1, 3.5), R(1, 3)); }
  for (let i = 0; i < 90; i++) { let x = R(S), y = R(S), a = R(TAU); c.strokeStyle = R() < 0.6 ? `rgba(20,15,12,${R(0.2, 0.6)})` : `rgba(216,200,172,${R(0.1, 0.3)})`; c.lineWidth = R(0.6, 2); c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 7; k++) { a += R(-0.7, 0.7); x += cos(a) * R(6, 26); y += sin(a) * R(6, 26); c.lineTo(x, y); } c.stroke(); }
  rock = opens(own(lit(stone(c, 1.1), 'hall flags'))); rock.roughness = 0.88; rock.color.setScalar(1.15); return rock;
}
// the same stone where the light of hundreds of candles lies on it
let warm; const embers = () => { if (warm) return warm; const m = weathered(); warm = own(lit(stone(m.map.image, 1.1), 'hall flags')); warm.roughness = 0.9; warm.emissiveMap = warm.map; warm.emissive.setRGB(1.3, 0.82, 0.44); const f = warm.onBeforeCompile; warm.onBeforeCompile = (q, g) => { f.call(warm, q, g); seeThrough(q); q.fragmentShader = q.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= vColor;'); }; warm.customProgramCacheKey = () => 'tithe embers opens'; return warm; };
// before the kerb nothing was ever laid straight: great flags in pieces, each a little away from the next
let shards;
export function apron() {
  if (shards) return shards; const S = 1024, M = S / 7.5, c = paint(S), R = rng(7741); c.fillStyle = '#1f1a17'; c.fillRect(0, 0, S, S);
  const grid = 7, jog = (x, y) => { const q = rng(((((x % S) + S) % S) * 3.1 + (((y % S) + S) % S) * 7.7 + 5) | 0); return [x + q(-9, 9), y + ((y % S) < 1 ? 0 : q(-9, 9))]; }, list = [];
  for (let i = 0; i < grid; i++) { const y0 = round((i * S) / grid), y1 = i === grid - 1 ? S : round(((i + 1) * S) / grid), from = R(20, 150), cuts = [from]; while (cuts.at(-1) < from + S - 210) cuts.push(cuts.at(-1) + R(125, 190)); cuts.push(from + S);
    for (let j = 0; j < cuts.length - 1; j++) { const [A, B, C, D] = [jog(cuts[j], y0), jog(cuts[j + 1], y0), jog(cuts[j + 1], y1), jog(cuts[j], y1)], mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], q = R();
      if (q < 0.22) { const e = mix(A, B, R(0.3, 0.7)), f = mix(D, C, R(0.25, 0.75)), m = [(e[0] + f[0]) / 2 + R(-16, 16), (e[1] + f[1]) / 2 + R(-14, 14)]; list.push([A, e, m, f, D], [e, B, C, f, m]); } else if (q < 0.29) { const e = mix(A, D, R(0.35, 0.65)), f = mix(B, C, R(0.3, 0.7)), g = mix(D, C, R(0.4, 0.6)), m = [(e[0] + f[0]) / 2 + R(-14, 14), (e[1] + f[1]) / 2 + R(-10, 10)]; list.push([A, B, f, m, e], [e, m, g, D], [m, f, C, g]); } else if (q < 0.62) { const e = mix(B, A, R(0.2, 0.5)), f = mix(B, C, R(0.25, 0.6)); list.push([A, e, f, C, D], [e, B, f]); } else list.push([A, B, C, D]); } }
  list.forEach((P0, i) => { const mx = P0.reduce((a, p) => a + p[0], 0) / P0.length, my = P0.reduce((a, p) => a + p[1], 0) / P0.length, P = P0.map(([x, y]) => { const l = hypot(x - mx, y - my); return [x + ((mx - x) * 2.2) / l, y + ((my - y) * 2.2) / l]; });
    for (const u of [-S, 0, S]) for (const v of [-S, 0, S]) { if (!P.some(([a, b]) => a + u > -10 && a + u < S + 10 && b + v > -10 && b + v < S + 10)) continue; const Q = rng(i * 91 + 7), E = []; P.forEach(([a, b], j) => { const [d, e] = P[(j + 1) % P.length], n = max(1, round(hypot(d - a, e - b) / 24)); for (let q = 0; q < n; q++) E.push([a + ((d - a) * q) / n + Q(-2.6, 2.6), b + ((e - b) * q) / n + Q(-2.6, 2.6)]); }); c.save(); c.translate(u, v); const k = Q(0.78, 1.08), h = Q(-6, 6), g = c.createLinearGradient(mx - 60, my - 60, mx + 60, my + 60); for (const [s, m] of [[0, 1.1], [1, 0.88]]) g.addColorStop(s, `rgb(${(126 * k * m + h) | 0},${(117 * k * m + h) | 0},${(106 * k * m + h) | 0})`); c.fillStyle = g; c.beginPath(); E.forEach((e, q) => (q ? c.lineTo(...e) : c.moveTo(...e))); c.closePath(); c.fill(); worn(c, E, Q, M, 0.07); c.restore(); } });
  shards = own(lit(stone(c, 3.2), 'hall flags')); shards.roughness = 0.5; shards.color.setRGB(0.8, 0.81, 0.82); return shards;
}
function leaves() {
  if (frieze) return frieze; const W = 1024, c = paint(W), h = 256; c.fillStyle = '#362c20'; c.fillRect(0, 0, W, W);
  for (let r = 0; r < 4; r++) { c.save(); c.translate(0, r * h); c.fillStyle = '#5a4a32'; c.fillRect(0, 0, W, 20); c.fillRect(0, h - 20, W, 20); c.fillStyle = '#1b140e'; c.fillRect(0, 20, W, 7); c.fillRect(0, h - 27, W, 7); c.lineCap = 'round';
    for (const [dx, dy, col, w] of [[3, 4, '#17110c', 13], [0, 0, '#77634a', 11], [-2, -2, '#9c8860', 4]]) { c.strokeStyle = c.fillStyle = col; c.lineWidth = w; c.beginPath(); for (let x = -8; x <= W + 8; x += 8) c.lineTo(x + dx, h / 2 + dy + 58 * sin((x / 256) * PI)); c.stroke(); for (let i = -1; i <= 8; i++) { const x = i * 128 + 64 + dx, q = i % 2 ? -1 : 1, y = h / 2 + dy - q * 12; c.beginPath(); for (let t = 0; t <= 26; t++) { const a = t * 0.36 + (q > 0 ? -H : H), g = 46 - t * 1.5; c.lineTo(x + cos(a * q) * g, y + sin(a * q) * g * 0.9); } c.stroke(); for (const a of [0.2, 1.3, 2.4, 3.5, 4.6, 5.7]) { c.beginPath(); c.ellipse(x + cos(a) * 55, y + sin(a) * 50, w * 1.1, w * 0.5, a + 0.6, 0, TAU); c.fill(); } } }
    c.restore(); }
  frieze = own(lit(stone(c, 1.2), 'hall flags')); frieze.roughness = 0.6; return frieze;
}
// everything of cut stone that the painting asks for and no model has, in one mesh
let panel; // two panels of leaves and tracery either side of a mullion
export function carved() {
  if (panel) return panel; const S = 512, x = paint(S), sx = (u) => ((u + 1.64) / 3.28) * S, sy = (v) => S - (v / 1.98) * S; x.fillStyle = '#6a4c35'; x.fillRect(0, 0, S, S); const R = rng(319); for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(${R() < 0.5 ? '20,12,7' : '120,88,58'},${R(0.03, 0.12)})`; x.fillRect(R(S), R(S), R(1, 3), R(20, 110)); }
  const draw = (f, w = 9) => { for (const [d, col, k] of [[4, '#35241a', w + 4], [0, '#7d5b3f', w], [-2, '#93704e', w * 0.35]]) { x.strokeStyle = x.fillStyle = col; x.lineWidth = k; x.save(); x.translate(d * 0.6, d); f(); x.restore(); } };
  for (const q of SIDES) { const X = (a) => sx(q * a), P = (...L) => { x.beginPath(); L.forEach(([a, b], i) => (i ? x.lineTo(X(a), sy(b)) : x.moveTo(X(a), sy(b)))); x.stroke(); };
    draw(() => { x.beginPath(); x.moveTo(X(0.14), sy(0.12)); x.lineTo(X(1.5), sy(0.12)); x.quadraticCurveTo(X(1.3), sy(1.2), X(0.14), sy(1.8)); x.closePath(); x.stroke(); }, 13);
    draw(() => { x.beginPath(); x.moveTo(X(0.3), sy(0.14)); x.quadraticCurveTo(X(0.32), sy(0.9), X(0.72), sy(1.28)); x.moveTo(X(1.22), sy(0.14)); x.quadraticCurveTo(X(1.1), sy(0.9), X(0.72), sy(1.28)); x.stroke(); }, 8);
    draw(() => P([0.74, 0.14], [0.74, 1.1]), 6); for (const [a, b, r, t] of [[0.55, 0.42, 34, 1], [0.95, 0.42, 34, -1], [0.58, 0.78, 26, 1], [0.9, 0.78, 26, -1], [0.3, 1.25, 24, 1], [1.25, 0.6, 18, -1], [0.3, 0.75, 17, 1], [0.4, 1.5, 12, 1]]) draw(() => { x.beginPath(); for (let i = 0; i <= 30; i++) { const w = i * 0.32, g = r * (1 - i / 36); x.lineTo(X(a) + q * t * cos(w) * g, sy(b) + sin(w) * g * 1.35); } x.stroke(); for (const w of [0.6, 2.2, 3.8, 5.3]) { x.beginPath(); x.ellipse(X(a) + cos(w) * r * 1.15, sy(b) + sin(w) * r * 1.5, 8, 4, w, 0, TAU); x.fill(); } }, 5); }
  draw(() => { x.beginPath(); x.moveTo(S / 2, 0); x.lineTo(S / 2, S); x.stroke(); }, 26); panel = own(lit(stone(x, 2.4), 'hall flags')); panel.roughness = 0.75; panel.emissive = new T.Color(0.42, 0.42, 0.43); panel.emissiveMap = panel.map; return panel;
}
let parts = 0;
export function quarry(c) {
  const done = [], pos = [], nor = [], uv = [], col = [], M = new T.Matrix4(), E = new T.Euler(), v = new T.Vector3(), R = rng(4711), belts = { pos: [], nor: [], uv: [], col: [] };
  // While a test looks on (js/halls/fit.js) every stone is written down: what it is, and which arch, rib or rail it is a part of
  const { fit } = c.w, q = { what: undefined, of: undefined };
  const part = (what, build) => { const was = { ...q }; q.what = what; q.of = ++parts; try { return build(q.of); } finally { Object.assign(q, was); } };
  const hot = { pos: [], nor: [], uv: [], col: [] }, cold = { pos, nor, uv, col };
  // A tone that is one number is the colour of the stone: warm near the great fire, grey away from it (c.cool)
  const add = (g, p, { r = [0, 0, 0], tone = 0.8, jit = 0.09, size = 4, fade, glow, dice = R } = {}) => { // dice: of its own, for what must not move the stones that come after it
    const { pos, nor, uv, col } = glow ? hot : cold;
    if (g.index) g = g.toNonIndexed(); const A = g.attributes.position, B = g.attributes.normal, K = g.attributes.tone, a = dice(4), b = dice(4), k = 1 + dice(-jit, jit), C = typeof tone === 'number' ? (c.cool ? [tone * 0.94, tone * 0.97, tone] : [tone, tone * 0.955, tone * 0.89]) : tone; M.makeRotationFromEuler(E.set(r[0], r[1], r[2], 'YXZ')); if (fit) { g.computeBoundingBox(); const { min: a, max: b } = g.boundingBox; note(fit, [a.x, a.y, a.z], [b.x, b.y, b.z], M.elements, p, { what: q.what, of: q.of, tone }); return; }
    for (let i = 0; i < A.count; i += 3) { const n = [0, 1, 2].map((q) => abs(B.getComponent(i, q) + B.getComponent(i + 1, q) + B.getComponent(i + 2, q))), ax = n[1] > n[0] && n[1] > n[2] ? 1 : n[0] > n[2] ? 0 : 2;
      for (let j = i; j < i + 3; j++) { v.fromBufferAttribute(A, j); uv.push((ax === 0 ? v.z : v.x) / size + a, (ax === 1 ? v.z : v.y) / size + b); v.applyMatrix4(M); pos.push(v.x + p[0], v.y + p[1], v.z + p[2]); const f = k * (K ? K.getX(j) : 1) * (fade ? fade(v.y + p[1]) : 1); col.push(C[0] * f, C[1] * f, C[2] * f); v.fromBufferAttribute(B, j).applyMatrix4(M); nor.push(v.x, v.y, v.z); } }
  };
  const mul = (t, k) => (typeof t === 'number' ? t * k : t.map((v) => v * k));
  const block = (x, y, z, w, h, d, yaw = 0, tone = 0.8, more = {}) => {
    if (fit) { R(); R(); R(); M.makeRotationFromEuler(E.set(more.pitch ?? 0, yaw, more.roll ?? 0, 'YXZ')); note(fit, [-w / 2, -h / 2, -d / 2], [w / 2, h / 2, d / 2], M.elements, [x, y, z], { what: q.what, of: q.of, tone }); return; }
    add(more.face ? faced(w, h, d, more.b, more.face) : cut(w, h, d, more.b), [x, y, z], { ...more, r: [more.pitch ?? 0, yaw, more.roll ?? 0], tone });
  };
  // a line on the plan from a to b, v to the side that looks away from the middle of the floor
  const line = (a, b, mid = [0, -5]) => { let dx = b[0] - a[0], dz = b[1] - a[1]; const L = hypot(dx, dz), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; dx /= L; dz /= L; if (dz * (mx - mid[0]) - dx * (mz - mid[1]) < 0) { dx = -dx; dz = -dz; } return { L, yaw: -atan2(dz, dx), at: (u, v = 0) => [mx + dx * u + dz * v, mz + dz * u - dx * v] }; };
  // How far something that lies v out from an edge reaches: round a corner it is longer than the edge, in a corner shorter (e.miter)
  const span = (e, v, L) => (L === undefined && e.miter ? [-e.L / 2 - v * e.miter[0], e.L / 2 + v * e.miter[1]] : [-(L ?? e.L) / 2, (L ?? e.L) / 2]);
  const along = (e, v, y, h, d, { L: L0, piece = 2.2, tone = 0.8, b = 0.035, glow } = {}) => { const [u0, u1] = span(e, v + d / 2, L0), L = u1 - u0; if (L < 0.1) return; const n = max(1, round(L / piece)); for (let i = 0; i < n; i++) { const [x, z] = e.at(u0 + ((i + 0.5) / n) * L, v); block(x, y + h / 2, z, L / n - 0.012, h, d, e.yaw, tone, { b, glow }); } };
  const post = (x, z, { y = 0, h = 1.8, w = 0.72, yaw = 0, tone = 0.74 } = {}) => { const k = w / 0.72; for (const [a, H, W] of [[0, 0.2, 1.34], [0.2, 0.1, 1.2], [0.3, h - 0.62, 1], [h - 0.32, 0.08, 1.14], [h - 0.24, 0.13, 1.36], [h - 0.11, 0.11, 1.16]]) block(x, y + a + H / 2, z, w * W, H, w * W, yaw, tone); for (let i = 0; i < 4; i++) { const a = yaw + i * H; block(x + sin(a) * w * 0.5, y + (h - 0.35) / 2 + 0.17, z + cos(a) * w * 0.5, w * 0.62, h - 0.92, 0.05 * k, a, mul(tone, 1.12), { b: 0.02 }); } };
  // a balustrade: kerb, balusters, a moulded rail
  const rail = (e, o = {}) => part('rail', (of) => { railing(e, o); if (fit) { const { y = 0, h = 1.2, v = 0, from = -e.L / 2, to = e.L / 2, loose } = o; for (const [i, u] of [from, to].entries()) if (loose !== true && loose !== i) { const [x, z] = e.at(u, v); fit.ends.push({ what: 'rail', of, p: [x, y + h * 0.6, z] }); } } });
  const railing = (e, { y = 0, h = 1.2, v = 0, tone = 0.72, from = -e.L / 2, to = e.L / 2 } = {}) => {
    const L = to - from, f = { ...e, L, at: (u, w = 0) => e.at(u + (from + to) / 2, w) }, k = h / 1.2, n = max(1, round(L / (0.5 * k))), t = 0.62 * k; along(f, v, y, 0.14 * k, 0.46 * k, { tone, piece: 2.6 }); along(f, v, y + 0.86 * k, 0.1 * k, 0.34 * k, { tone, piece: 2.6 }); along(f, v, y + 0.96 * k, 0.22 * k, 0.45 * k, { tone: mul(tone, 1.0), piece: 2.6, b: 0.06 });
    const g = turned([[0.11, 0], [0.11, 0.06], [0.075, 0.09], [0.13, 0.2], [0.14, 0.28], [0.1, 0.42], [0.065, 0.54], [0.1, 0.58], [0.1, 0.66]].map(([r, q]) => [r * k * 0.95, q * k * 1.12]), 8); void t; for (let i = 0; i < n; i++) { const [x, z] = f.at(((i + 0.5) / n - 0.5) * L, v); add(g, [x, y + 0.13 * k, z], { tone: mul(tone, 1.15) }); }
  };
  const spindle = {}, baluster = (x, y, z, h, tone = 0.8) => add((spindle[h] ??= turned([[0.11, 0], [0.11, 0.09], [0.07, 0.13], [0.13, 0.3], [0.14, 0.42], [0.1, 0.64], [0.065, 0.82], [0.1, 0.88], [0.1, 1]].map(([r, q]) => [r, q * h]), 7)), [x, y, z], { tone });
  // the edge of a floor: a ledge, the bronze band under it, and a moulding. y is the top of the ledge
  const ledge = (e, { y = 0, v = 0, band = 0.46, deep = 1.2, L: L0, tone = 0.72 } = {}) => {
    const [u0, u1] = span(e, v, L0), L = u1 - u0; if (L < 0.1) return; if (L0 === undefined && e.miter) e = { ...e, miter: undefined, L, at: ((f, m) => (u, w) => f(u + m, w))(e.at, (u0 + u1) / 2) };
    along(e, v - deep / 2 + 0.16, y - 0.14, 0.14, deep, { L: L + 0.2, tone: mul(tone, 1.05) }); along(e, v - deep / 2 + 0.06, y - 0.22, 0.08, deep, { L, tone: mul(tone, 0.8) }); along(e, v - deep / 2, y - 0.22 - band, band, deep - 0.04, { L, tone: 0.3 }); along(e, v - deep / 2 + 0.1, y - 0.34 - band, 0.12, deep, { L: L + 0.12, tone }); along(e, v - deep / 2 - 0.02, y - 0.5 - band, 0.16, deep, { L, tone: mul(tone, 0.7) });
    const A = e.at(-L / 2, v + 0.012), B = e.at(L / 2, v + 0.012), t = y - 0.22, k = band * 4, r = 0.25 * (R(4) | 0); const q = [[...[A[0], t - band, A[1]], 0, r], [...[B[0], t - band, B[1]], L / k, r], [...[B[0], t, B[1]], L / k, r + 0.25], [...[A[0], t, A[1]], 0, r + 0.25]], n = [e.at(0, 1)[0] - e.at(0, 0)[0], 0, e.at(0, 1)[1] - e.at(0, 0)[1]];
    for (const i of [0, 2, 1, 0, 3, 2]) { belts.pos.push(...q[i].slice(0, 3)); belts.uv.push(q[i][3], q[i][4]); belts.nor.push(...n); belts.col.push(1, 1, 1); }
  };
  // a wall of coursed blocks under an edge, going dark as it goes down
  const under = (e, { y = 0, v = 0, down = 8, L: L0, h = 0.7, w = 1.25, tone = 0.55 } = {}) => { const [u0, u1] = span(e, v, L0), L = u1 - u0; if (L < 0.1) return; for (let i = 0; i * h < down; i++) { const n = max(1, round(L / w)), off = i % 2 ? 0.5 : 0; for (let j = 0; j < n + (off ? 1 : 0); j++) { const a = max(0, (j - off) / n), b = min(1, (j + 1 - off) / n); if (b - a < 0.02) continue; const [x, z] = e.at(u0 + ((a + b) / 2) * L, v - 0.4 + R(-0.03, 0.03)); block(x, y - (i + 0.5) * h, z, (b - a) * L - 0.03, h - 0.03, 0.8, e.yaw, mul(tone, max(0.3, 1 - i * 0.1)), { jit: 0.2, b: 0.05, face: -1 }); } } };
  const bake = (o, m) => { const g = new T.BufferGeometry(); for (const [k, A, n] of [['position', o.pos, 3], ['normal', o.nor, 3], ['uv', o.uv, 2], ['color', o.col, 3]]) g.setAttribute(k, new T.Float32BufferAttribute(A, n)); const q = new T.Mesh(g, m); q.castShadow = q.receiveShadow = true; q.name = 'cut stone'; c.w.g.add(q); };
  return { done, edges: [], fit, part, span, solid: c.solid ?? (() => {}), floor: c.floor ?? (() => true), R, add, block, line, along, post, rail, baluster, ledge, under, mesh() { if (pos.length) bake(cold, weathered()); if (hot.pos.length) bake(hot, embers()); if (belts.pos.length) bake(belts, leaves()); } };
}

// the turret on the corner, built stone by stone: a square shaft, a moulding, and a chamber with a tall opening in each of its sides. Nothing of its
// crown hangs: how high it stands is only a question of where along the wall
export function turret(S, s) {
  const cx = s * 19.45, cz = -9.6, yaw = s * -0.17, W = 1.44, K = [0.56, 0.58, 0.61], put = (u, y, v, w, h, d, turn, tone = K, more = {}) => { const a = yaw, x = u * cos(a) + v * sin(a), z = -u * sin(a) + v * cos(a); S.block(cx + x, y, cz + z, w, h, d, a + turn, tone, more); };
  const crown = [0, 1, 2, 3].map((f) => (u) => { const a = f * H, X = (u * cos(a) + W * sin(a)) * s, Z = -u * sin(a) + W * cos(a); return 21.45 + 0.42 * abs(X + 0.15) - (X > 0 ? 0.36 * X : 0) - (Z < 0 ? 0.3 : 0) + 0.2 * sin(X * 5 + Z * 3 + s); });
  for (let f = 0; f < 4; f++) { const a = f * H, side = (u, y, d, w, h, tone, more) => put(u * cos(a) + (W - d) * sin(a), y, -u * sin(a) + (W - d) * cos(a), w, h, 0.5, a, tone, more);
    for (let y = 9, i = 0; y < 17.95; y += 0.45, i++) { const n = i % 2 ? 4 : 3; for (let j = 0; j < n; j++) side(-W + ((j + 0.5) / n) * 2 * W, y + 0.225, 0.25, (2 * W) / n - 0.01, 0.442, K, { jit: 0.16, b: 0.012 }); }
    for (const [y, o, h] of [[18.0, 0.1, 0.16], [18.16, 0.24, 0.2], [18.36, 0.12, 0.14]]) side(0, y + h / 2, 0.25 - o, 2 * (W + o), h, K);
    const gap = (y) => (y < 20.15 ? 0.52 : y < 21.0 ? 0.52 * sqrt(max(0, 1 - ((y - 20.15) / 0.85) ** 2)) : 0); // the opening, pointed at the top
    for (let y = 18.5, i = 0; y < 23; y += 0.42, i++) { const g = gap(y + 0.2); for (const q of SIDES) { const L = W - g, n = i % 2 ? 2 : g > 0.1 ? 1 : 2; for (let j = 0; j < n; j++) { const u = q * (g + ((j + 0.5) / n) * L); if (y + 0.3 > crown[f](u) || y + 0.3 > crown[f](q * (g + 0.1))) continue; side(u, y + 0.21, 0.25, L / n - 0.012, 0.41, K, { jit: 0.14, b: 0.02 }); } } }
    for (const q of SIDES) { side(q * 0.56, 19.35, 0.02, 0.13, 1.7, [0.54, 0.57, 0.61]); side(q * 0.58, 20.2, 0.0, 0.26, 0.14, [0.54, 0.57, 0.61]); for (let i = 0; i < 5; i++) { const y0 = 20.15 + i * 0.165, y1 = y0 + 0.165, a = gap(y0), b = i === 4 ? 0 : gap(y1); side(q * ((a + b) / 2 + 0.04), (y0 + y1) / 2, 0.02, 0.13, hypot(a - b, 0.165) + 0.05, [0.54, 0.57, 0.61], { roll: q * atan2(a - b, 0.165) }); } } }
}

// a boulder split along flat planes, with a flat top. size: half its width, height and depth
export function boulder(S, [x, y, z], [rx, ry, rz], seed, tone = 0.5, { detail = 9, ...more } = {}) {
  const R = rng(seed * 57 + 3), F = [[0, 1, 0, 0.62]]; for (let i = 0; i < 24; i++) { const a = R(TAU), b = R(-0.95, 0.5), k = sqrt(1 - b * b); F.push([cos(a) * k, b, sin(a) * k, R(0.68, 1)]); } const q1 = R(TAU), q2 = R(TAU);
  const edge = [], g = new T.IcosahedronGeometry(1, S.fit ? 2 : detail), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const d = [P.getX(i), P.getY(i), P.getZ(i)]; let r = 1.25, next = 1.25; for (const [a, b, e, h] of F) { const q = a * d[0] + b * d[1] + e * d[2]; if (q > 0.01) { const l = h / q; if (l < r) { next = r; r = l; } else next = min(next, l); } } edge.push(1 + 0.9 * exp(-(next - r) * 20) * (0.55 + 0.45 * d[1]) + (d[1] * r > 0.6 ? 0.35 : 0)); r *= 1 + 0.03 * abs(sin(d[0] * 7 + d[1] * 4 + q1)) - 0.035 * abs(sin(d[2] * 8 - d[1] * 5 + q2)); if (ry > 1.4 * rx) r *= 1 - 0.07 * abs(sin(atan2(d[0], d[2]) * 6 + q1 + 1.3 * sin(d[1] * 4))) + 0.03 * sin(d[1] * 17 + d[0] * 5); P.setXYZ(i, d[0] * r * rx, d[1] * r * ry, d[2] * r * rz); }
  g.setAttribute('tone', new T.Float32BufferAttribute(edge, 1)); const h = g.index ? g.toNonIndexed() : g; h.computeVertexNormals(); S.add(h, [x, y, z], { tone, size: 3, ...more });
}
// A broken wall: courses of small blocks along a line, as high as top(x, z) says, and the last of them have come loose
export function ragged(S, e, y0, top, { h = 0.34, w = 0.62, d = 1, tone = 0.6, jit = 0.18, v = 0, glow, size = 3, hole } = {}) {
  for (let y = y0, i = 0, any = true; any && i < 90; y += h, i++) { any = false; const off = (i % 2) * 0.5 + S.R(-0.14, 0.14); for (let j = -1; j * w < e.L; j++) { const a = max(0, (j + off) * w), b = min(e.L, (j + 1 + off) * w); if (b - a < 0.05) continue; const u = (a + b - e.L) / 2, t = top(...e.at(u)); if (y + h * 0.55 > t) continue; any = true; if (hole && hole(e.at(u)[0], y + h / 2)) continue; const loose = y + 1.7 * h > t, [x, z] = e.at(u + (loose ? S.R(-0.05, 0.05) : 0), v + S.R(-0.025, 0.025)); S.block(x, y + h / 2, z, b - a - 0.012, h - 0.008, d + (loose ? S.R(-0.22, 0.06) : S.R(-0.04, 0.04)), e.yaw + (loose ? S.R(-0.09, 0.09) : 0), tone, { jit, glow, size, b: loose ? 0.055 : 0.022, roll: loose ? S.R(-0.05, 0.05) : 0 }); } }
}
