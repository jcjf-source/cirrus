// The floors of the painted stages: cracked marble with dials, dark enamel and brass laid into it. Each great floor is one painting made here
// in metres, seen from straight above, its middle at (0, 0) and north up; it becomes one texture with its own relief. Lesser floors share flags().
import { T, TAU, rng, relief, pbr } from '../gfx.js';
import { paint } from '../terrace_parts.js';
import { weathered } from './stone.js';

const { sin, cos, PI, min, max, hypot, abs, floor, ceil, atan2, sqrt } = Math;
export const INK = '#43474a', DEEP = '#2f302f', BRASS = '#80602c', GILT = '#b08a48', WARM = '#d9d0bf';
const NUM = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
// a is clockwise from north
export const polar = (r, a) => [sin(a) * r, -cos(a) * r];
export const ngon = (n, r, turn = 0) => Array.from({ length: n }, (_, i) => polar(r, ((i + 0.5) / n) * TAU + turn));

export function material(canvas, key, bump = 0.85) {
  const map = new T.CanvasTexture(canvas); map.colorSpace = T.SRGBColorSpace; map.wrapS = map.wrapT = T.RepeatWrapping; map.anisotropy = 12;
  return weathered(pbr({ map, normalMap: relief(canvas, bump) }, 'inlay'), 'floor', { floor: true, holes: false });
}

// size: metres from side to side. px: points from side to side
export function scribe(size, seed, px = 2048) {
  const c = paint(px), M = px / size, R = rng(seed), h = size / 2; c.scale(M, M); c.translate(h, h); c.lineJoin = 'round';
  const trace = (P, close = true) => { c.beginPath(); P.forEach(([x, z], i) => (i ? c.lineTo(x, z) : c.moveTo(x, z))); if (close) c.closePath(); };
  const inside = (P, f) => { c.save(); if (typeof P === 'function') { c.beginPath(); P(); } else trace(P); c.clip('evenodd'); f(); c.restore(); };
  const blot = (x, z, r, col, a) => { const g = c.createRadialGradient(x, z, 0, x, z, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, z - r, 2 * r, 2 * r); };
  const box = (P) => { const X = P.map((p) => p[0]), Z = P.map((p) => p[1]); return [min(...X), min(...Z), max(...X), max(...Z)]; };
  // light stone, each slab a little unlike the next
  const pale = (k = 1) => { const v = R(-9, 9), w = R(-4, 4); return `rgb(${(205 * k + v + w) | 0},${(196 * k + v) | 0},${(178 * k + v - w) | 0})`; };
  const dark = (k = 1) => { const v = R(-7, 7); return `rgb(${(70 * k + v) | 0},${(74 * k + v) | 0},${(76 * k + v) | 0})`; };
  // a crack wanders from one place to another, with its lip in the light
  function crack(x, z, u, v, w = 0.035, rough = 0.09) {
    const n = max(4, (hypot(u - x, v - z) / 0.35) | 0), d = hypot(u - x, v - z) * rough, P = [[x, z]]; let o = 0;
    for (let i = 1; i <= n; i++) { const k = i / n; o = o * 0.6 + R(-d, d) * 0.7 * (i < n); P.push([x + (u - x) * k - ((v - z) / (hypot(u - x, v - z) || 1)) * o, z + (v - z) * k + ((u - x) / (hypot(u - x, v - z) || 1)) * o]); }
    for (const [dx, col, k] of [[w * 0.8, 'rgba(255,250,238,.5)', 0.9], [0, 'rgba(58,50,42,.85)', 1]]) for (let i = 1; i < P.length; i++) { c.beginPath(); c.moveTo(P[i - 1][0] + dx, P[i - 1][1] + dx); c.lineTo(P[i][0] + dx, P[i][1] + dx); c.lineWidth = w * k * (1.25 - (0.8 * i) / P.length) * R(0.6, 1.3); c.strokeStyle = col; c.stroke(); }
    return P;
  }
  // veins and clouds in the marble, over whatever is there
  function veins([x0, z0, x1, z1], n) {
    for (let i = 0; i < n; i++) { const x = R(x0, x1), z = R(z0, z1), a = R(TAU), l = R(0.6, 3); c.lineWidth = R(0.01, 0.05); c.strokeStyle = R() < 0.6 ? `rgba(120,112,102,${R(0.12, 0.35)})` : `rgba(172,140,92,${R(0.12, 0.34)})`; c.beginPath(); c.moveTo(x, z); c.bezierCurveTo(x + cos(a) * l * 0.3 + R(-0.4, 0.4), z + sin(a) * l * 0.3 + R(-0.4, 0.4), x + cos(a) * l * 0.7 + R(-0.5, 0.5), z + sin(a) * l * 0.7 + R(-0.5, 0.5), x + cos(a) * l, z + sin(a) * l); c.stroke(); }
    const area = (x1 - x0) * (z1 - z0);
    for (let i = 0; i < area * 0.35; i++) blot(R(x0, x1), R(z0, z1), R(0.3, 1.5), R() < 0.55 ? '118,106,90' : '250,244,230', R(0.05, 0.16));
  }
  // One slab: its face, a lit lip and a dark one. The light comes over the north-west
  function slab(P, col = pale(), { gap = 0.035, lip = 0.05 } = {}) {
    const m = P.reduce((a, p) => [a[0] + p[0] / P.length, a[1] + p[1] / P.length], [0, 0]), Q = P.map(([x, z]) => { const l = hypot(x - m[0], z - m[1]) || 1, k = 1 - gap / l; return [m[0] + (x - m[0]) * k, m[1] + (z - m[1]) * k]; });
    c.fillStyle = col; trace(Q); c.fill();
    for (let i = 0; i < Q.length; i++) { const [x, z] = Q[i], [u, v] = Q[(i + 1) % Q.length], l = hypot(u - x, v - z) || 1, k = ((v - z) * -0.6 + (u - x) * 0.8) / l; c.lineWidth = lip; c.strokeStyle = k > 0 ? `rgba(255,252,240,${k * 0.5})` : `rgba(50,44,38,${-k * 0.42})`; c.beginPath(); c.moveTo(x, z); c.lineTo(u, v); c.stroke(); }
    return Q;
  }
  // Flags in courses over the whole of P. w: how wide a course is. turn: how the courses lie. broken: how many are in pieces
  function flags(P, { w = 1.5, long = 1.25, turn = 0, k = 1, broken = 0.22, joint = '#6d6456', col } = {}) {
    const b = box(P), r = hypot(b[2] - b[0], b[3] - b[1]) / 2 + w, mx = (b[0] + b[2]) / 2, mz = (b[1] + b[3]) / 2, s = sin(turn), e = cos(turn), at = (x, z) => [mx + x * e - z * s, mz + x * s + z * e];
    inside(P, () => {
      c.fillStyle = joint; c.fillRect(b[0] - 1, b[1] - 1, b[2] - b[0] + 2, b[3] - b[1] + 2);
      for (let z = -r; z < r; z += w) for (let x = -r + R(-w, 0); x < r;) {
        const l = w * R(0.8, 1.35) * long, Q = [at(x, z), at(x + l, z), at(x + l, z + w), at(x, z + w)], t = R(0.9, 1.06) * k;
        if (max(...Q.map((q) => q[0])) > b[0] && min(...Q.map((q) => q[0])) < b[2] && max(...Q.map((q) => q[1])) > b[1] && min(...Q.map((q) => q[1])) < b[3]) {
          const f = slab(Q, col ? col(t) : pale(t), { gap: 0.05 });
          if (R() < broken) { const i = (R(4) | 0), g = (p, q, a) => [p[0] + (q[0] - p[0]) * a, p[1] + (q[1] - p[1]) * a], A = g(f[i], f[(i + 1) % 4], R(0.25, 0.75)), B = g(f[(i + 2) % 4], f[(i + 3) % 4], R(0.25, 0.75)); const C = crack(...A, ...B, 0.04, 0.12); if (R() < 0.6) { const m = C[(C.length / 2) | 0]; crack(...m, ...g(f[(i + 1) % 4], f[(i + 2) % 4], R(0.2, 0.8)), 0.03, 0.12); } }
        }
        x += l;
      }
      veins(b, ((b[2] - b[0]) * (b[3] - b[1])) / 9);
    });
  }
  // One broad face of marble with cracks and no joints
  function marble(P, { k = 1, cracks = 6, col } = {}) {
    const b = box(P); inside(P, () => { c.fillStyle = col ?? pale(k); c.fillRect(b[0], b[1], b[2] - b[0], b[3] - b[1]); veins(b, ((b[2] - b[0]) * (b[3] - b[1])) / 4); for (let i = 0; i < cracks; i++) { const x = R(b[0], b[2]), z = R(b[1], b[3]), a = R(TAU), l = R(1, 4), C = crack(x, z, x + cos(a) * l, z + sin(a) * l, R(0.025, 0.05), 0.14); for (let j = 0; j < 2; j++) { const m = C[(R(0.2, 0.9) * C.length) | 0], q = a + R(0.5, 1.3) * (j ? 1 : -1), t = l * R(0.25, 0.6); crack(...m, m[0] + cos(q) * t, m[1] + sin(q) * t, 0.025, 0.14); } } });
    return P;
  }
  const sector = (r0, r1, a0, a1) => { const n = max(2, ceil(abs(a1 - a0) / 0.09)), P = []; for (let i = 0; i <= n; i++) P.push(polar(r1, a0 + ((a1 - a0) * i) / n)); if (r0 > 0.01) for (let i = n; i >= 0; i--) P.push(polar(r0, a0 + ((a1 - a0) * i) / n)); else P.push([0, 0]); return P; };
  // a ring cut into n stones; col(i): what each is made of
  function stones(r0, r1, n, col = () => pale(), turn = 0, o) { for (let i = 0; i < n; i++) { const P = sector(r0, r1, ((i - 0.5) / n) * TAU + turn, ((i + 0.5) / n) * TAU + turn); inside(P, () => { c.fillStyle = '#6d6456'; trace(P); c.fill(); slab(P, col(i), { gap: 0.03, ...o }); veins(box(P), 4 + (r1 - r0) * 2); }); } }
  // brass let into the floor: a dark seat, the bar itself, and the light along one side of it
  function line(P, w = 0.14, close = false, col = BRASS) { for (const [k, s, d] of [[1.9, 'rgba(42,34,24,.75)', 0], [1, col, 0], [0.34, GILT, -0.22 * w]]) { c.save(); c.translate(d, d); trace(P, close); c.lineWidth = w * k; c.strokeStyle = s; c.stroke(); c.restore(); } }
  const ring = (r, w = 0.14, x = 0, z = 0, col = BRASS) => { for (const [k, s, d] of [[1.9, 'rgba(42,34,24,.75)', 0], [1, col, 0], [0.34, GILT, -0.22 * w]]) { c.beginPath(); c.arc(x + d, z + d, r, 0, TAU); c.lineWidth = w * k; c.strokeStyle = s; c.stroke(); } };
  const band = (r0, r1, col = INK) => { c.beginPath(); c.arc(0, 0, (r0 + r1) / 2, 0, TAU); c.lineWidth = r1 - r0; c.strokeStyle = col; c.stroke(); inside(() => { c.arc(0, 0, r1, 0, TAU); c.arc(0, 0, r0, 0, TAU, true); }, () => veins([-r1, -r1, r1, r1], r1 * 3)); };
  const spokes = (n, r0, r1, w = 0.1, turn = 0) => { for (let i = 0; i < n; i++) { const a = (i / n) * TAU + turn; line([polar(r0, a), polar(r1, a)], w); } };
  const ticks = (n, r0, r1, w = 0.06, long = 5, col = GILT) => { for (let i = 0; i < n; i++) { const a = (i / n) * TAU, big = i % long === 0; c.beginPath(); c.moveTo(...polar(big ? r0 : r0 + (r1 - r0) * 0.45, a)); c.lineTo(...polar(r1, a)); c.lineWidth = big ? w * 1.7 : w; c.strokeStyle = col; c.stroke(); } };
  // The hours. size: how tall they are. ink: what they are cut in. at: which hour lies north. out: their feet towards the middle
  function numerals(r, size, { ink = '#8a6a34', back = false, turn = 0, wide = 1, skip = () => false, upright = false } = {}) {
    for (let i = 0; i < 12; i++) { if (skip(i)) continue; const a = (i / 12) * TAU + turn; c.save(); c.translate(...polar(r, a)); if (!upright) c.rotate(a); c.scale(size / 100, size / 100); if (wide !== 1) c.scale(wide, 1); c.font = 'bold 116px "Times New Roman", Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; const t = NUM[back ? (12 - i) % 12 : i]; c.fillStyle = 'rgba(255,250,235,.6)'; c.fillText(t, 3, 9); c.fillStyle = 'rgba(40,30,20,.7)'; c.fillText(t, -3, 3); c.fillStyle = ink; c.fillText(t, 0, 6); c.restore(); }
  }
  // a wheel of flat brass sunk in the floor
  function gear(x, z, r, teeth = 18, { spokes: n = 6, fill = false, col = BRASS } = {}) {
    c.save(); c.translate(x, z); if (fill) { c.beginPath(); c.arc(0, 0, r * 1.06, 0, TAU); c.fillStyle = fill === true ? DEEP : fill; c.fill(); }
    const P = []; for (let i = 0; i < teeth; i++) for (const [a, q] of [[0, 0.86], [0.12, 1], [0.42, 1], [0.54, 0.86]]) P.push(polar(r * q, ((i + a) / teeth) * TAU));
    for (const [d, s] of [[0.05, 'rgba(36,28,18,.7)'], [0, col]]) { c.fillStyle = s; c.beginPath(); P.forEach(([u, v], i) => (i ? c.lineTo(u + d, v + d) : c.moveTo(u + d, v + d))); c.closePath(); c.arc(d, d, r * 0.7, 0, TAU, true); c.fill('evenodd'); }
    for (let i = 0; i < n; i++) line([polar(r * 0.12, (i / n) * TAU), polar(r * 0.74, (i / n) * TAU)], r * 0.09); c.restore(); ring(r * 0.84, r * 0.035, x, z); ring(r * 0.72, r * 0.03, x, z); ring(r * 0.2, r * 0.09, x, z); blot(x, z, r * 0.14, '230,190,110', 0.9);
  }
  // a star or a compass rose. points: how many
  function rose(x, z, r, points = 8, k = 0.3, col = [GILT, BRASS]) { for (let i = 0; i < points; i++) { const a = (i / points) * TAU, l = i % 2 ? r * 0.62 : r; for (const s of [-1, 1]) { const p = polar(l, a), q = polar(r * k, a + (s * PI) / points); c.beginPath(); c.moveTo(x, z); c.lineTo(x + p[0], z + p[1]); c.lineTo(x + q[0], z + q[1]); c.closePath(); c.fillStyle = col[s > 0 ? 1 : 0]; c.fill(); c.lineWidth = 0.02; c.strokeStyle = 'rgba(42,32,20,.8)'; c.stroke(); } } }
  // a small dial by itself
  function medal(x, z, r, { face = WARM, hub = 8, rings: n = 3, marks = 12 } = {}) { c.save(); c.translate(x, z); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = face; c.fill(); c.beginPath(); c.arc(0, 0, r * 0.66, 0, TAU); c.lineWidth = r * 0.22; c.strokeStyle = 'rgba(84,78,68,.55)'; c.stroke(); for (let i = 0; i < n; i++) ring(r * (1 - i * 0.24), r * (i ? 0.03 : 0.06)); for (let i = 0; i < marks; i++) line([polar(r * 0.8, (i / marks) * TAU), polar(r * 0.94, (i / marks) * TAU)], r * 0.02); if (hub) rose(0, 0, r * 0.42, hub); c.restore(); }
  // leafwork in brass: pairs of scrolls round a place
  function scrolls(x, z, r, n = 4, w = 0.06) { for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const a = (i / n) * TAU, P = []; for (let j = 0; j <= 16; j++) { const t = j / 16, q = a + s * (0.1 + t * 0.5), l = r * (0.35 + 0.65 * sin(t * 2.4)); P.push([x + sin(q) * l, z - cos(q) * l]); } line(P, w); } }
  // dust and rain: soft, brown, thickest where P says the edge is
  function dirt(n = 60, reach = h, a = 0.16) { for (let i = 0; i < n; i++) blot(R(-reach, reach), R(-reach, reach), R(0.5, 3.2), R() < 0.7 ? '122,94,56' : '66,62,58', R(0.04, a)); }
  function edges(P, depth = 1.6, a = 0.34, n = 5) { for (let i = 0; i < P.length; i++) { const [x, z] = P[i], [u, v] = P[(i + 1) % P.length], l = hypot(u - x, v - z); for (let j = 0; j < l * n * 0.5; j++) { const k = R(); blot(x + (u - x) * k + R(-0.5, 0.5), z + (v - z) * k + R(-0.5, 0.5), R(0.4, depth), R() < 0.72 ? '132,100,54' : '70,64,56', R(0.06, a)); } } }
  // the great cracks that run across several stones
  function faults(n, reach, w = 0.05) { for (let i = 0; i < n; i++) { const a = R(TAU), r = R(0.35, 1) * reach, x = sin(a) * r, z = cos(a) * r, q = a + PI + R(-1.2, 1.2), l = R(2, 6.5), C = crack(x, z, x + sin(q) * l, z + cos(q) * l, w, 0.1); for (let j = 0; j < 3; j++) { const m = C[(R(0.1, 0.95) * C.length) | 0], b = q + R(-1.3, 1.3), t = l * R(0.2, 0.5); crack(...m, m[0] + sin(b) * t, m[1] + cos(b) * t, w * 0.6, 0.12); } } }
  const chips = (n, reach) => { for (let i = 0; i < n; i++) { const x = R(-reach, reach), z = R(-reach, reach), r = R(0.04, 0.17); c.fillStyle = 'rgba(48,42,36,.6)'; c.beginPath(); for (let j = 0; j < 6; j++) { const a = (j / 6) * TAU, q = r * R(0.6, 1.2); c.lineTo(x + cos(a) * q, z + sin(a) * q); } c.fill(); } };
  return { c, R, M, size, polar, trace, inside, blot, pale, dark, crack, veins, slab, flags, marble, sector, stones, line, ring, band, spokes, ticks, numerals, gear, rose, medal, scrolls, dirt, edges, faults, chips };
}

// The plain paving of terraces and bridges, one painting for all of them. It repeats every FLAG metres
export const FLAG = 16;
let common;
export function flagstones() {
  if (common) return common;
  const s = scribe(FLAG, 4711, 1536), h = FLAG / 2, n = 11, w = FLAG / n, { R } = s;
  s.c.fillStyle = '#6d6456'; s.c.fillRect(-h, -h, FLAG, FLAG);
  for (let j = 0; j < n; j++) { // courses that meet again at the far side
    const L = []; let x = 0; while (x < FLAG - 0.9) { const l = R(1.1, 2.1); L.push(x); x += l; } const k = FLAG / x, off = R(1);
    L.forEach((a, i) => { const b = (i + 1 < L.length ? L[i + 1] : x) * k, x0 = a * k + off - h, x1 = b + off - h, col = s.pale(R(0.88, 1.05)), broke = R() < 0.3, m = R(0.3, 0.7), q = R(0.3, 0.7);
      for (const o of x1 > h ? [0, -FLAG] : [0]) { const f = s.slab([[x0 + o, j * w - h], [x1 + o, j * w - h], [x1 + o, (j + 1) * w - h], [x0 + o, (j + 1) * w - h]], col, { gap: 0.05 }); if (broke && x1 < h) s.crack(f[0][0] + (f[1][0] - f[0][0]) * m, f[0][1], f[3][0] + (f[2][0] - f[3][0]) * q, f[3][1], 0.045, 0.14); } });
  }
  s.veins([-h, -h, h, h], 40); s.dirt(70, h - 2.5, 0.2); s.chips(60, h - 0.4);
  return (common = material(s.c.canvas, 'flags', 0.9));
}
// A flat piece of floor. P: its corners [x, z], y: how high. of: [canvas size, its middle] for a painting, else the common flags
export function lay(P, y, { size = FLAG, at = [0, 0], turn = 0 } = {}) {
  const pos = [], uv = [], col = [], nor = [], idx = [], tri = T.ShapeUtils.triangulateShape(P.map((p) => new T.Vector2(p[0], p[1])), []), s = sin(turn), k = cos(turn);
  P.forEach(([x, z], i) => { const a = x - at[0], b = z - at[1], u = a * k + b * s, v = b * k - a * s, h = Array.isArray(y) ? y[i] : y; pos.push(x, h, z); nor.push(0, 1, 0); col.push(1, 1, 1); uv.push(u / size + 0.5, 0.5 - v / size); });
  for (const [a, b, c] of tri) { const A = P[a], B = P[b], C = P[c], up = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]) < 0; idx.push(...(up ? [a, b, c] : [a, c, b])); }
  return { pos, uv, col, nor, idx };
}
export function sheets(L) {
  const g = new T.BufferGeometry(), A = { pos: [], uv: [], col: [], nor: [] }, idx = []; for (const l of L) { const b = A.pos.length / 3; for (const k in A) for (const v of l[k]) A[k].push(v); for (const i of l.idx) idx.push(i + b); }
  for (const [n, k, s] of [['position', 'pos', 3], ['uv', 'uv', 2], ['color', 'col', 3], ['normal', 'nor', 3]]) g.setAttribute(n, new T.Float32BufferAttribute(A[k], s)); g.setIndex(idx); return g;
}
