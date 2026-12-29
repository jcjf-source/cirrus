// The Tithe Door: a forecourt round a bowl of fire, a terrace with an arcade on either hand, and at the head of the steps the bronze gate, which
// is shut. Whoever has paid goes round it: up the stairs in the aisles to the terrace behind, and on to the foot of the tower.
// Left and right are the same building; `s` is the side. Heights and places are read off the painting (stages/01_the_tithe_door.jpg).
import { H, SIDES, ASH, PALE, BRASS, STEP } from '../hall_mason.js';
import { T, TAU, rng, cyl } from '../gfx.js';
import { NOISE } from '../fxkit.js';
import { paint, stone } from '../terrace_parts.js';
import { lit, worn } from '../hall_floor.js';

const { abs, sin, cos, PI, hypot, atan2, max, min, round, sqrt, exp } = Math;
const SIDE = 0.6; // the terraces lie three steps up
const FACE = 18.85; // the middle of their outer walls
const NAVE = 12.5; // the line of the arcade

export function plan(o) {
  o.round('The pilgrim walk', 0, 32, 8, 7.4);
  const court = o.poly('The offering floor', 0, 0, [[0, 7.2], [45, 10.2], [90, 11], [180, 14.6], [270, 11], [315, 10.2]], { boss: true, enter: [0, 4.6] });
  o.path(0, court, 3.85);
  const gate = o.rect('The shut gate', 0, -19.85, 24, 4.1, 0, { y: STEP });
  o.stairs(court, gate, 3.9, 1); o.P[gate].y = STEP;
  const behind = o.rect('The terrace of the counted', 0, -30.5, 36, 7.8, 1);
  for (const s of SIDES) {
    const [aisle, ledge, room] = s < 0 ? ['The west aisle', "The almoner's ledge", 'The chapel of small sums'] : ['The east aisle', "The bearer's ledge", 'The treasury of wicks'];
    const a = o.rect(aisle, s * 15.2, -8.9, 6, 21.2, 0, { y: SIDE });
    o.path(court, a, 7.2, { from: { x: 0, z: -6 }, to: { x: s * 15.2, z: -6 } });
    const turn = 212.7, side = (d) => (s < 0 ? d : 360 - d);
    const l = o.poly(ledge, s * 21.7, -5.1, [[0, 5.5], [side(315), 3.0], [side(270), 1.9], [side(turn), 4.0], [180, 5.5], [side(90), 2.2]].sort((p, q) => p[0] - q[0]), { y: SIDE });
    o.path(a, l, 1.6, { from: { x: s * 15.2, z: -5 }, to: { x: s * 21.7, z: -5 } });
    const r = o.round(room, s * 36, -27, 8, 7.5, { turn: side(turn) });
    o.stairs(l, r, 1.75, -3);
    if (s < 0) o.stairs(a, behind, 2.2, 3, { from: { x: s * 15.4, z: -15 }, to: { x: s * 15.4, z: -30 } }); else o.path(a, behind, 2.2, { n: 3, from: { x: s * 15.4, z: -15 }, to: { x: s * 15.4, z: -30 } });
  }
  const foot = o.round('The foot of the tower', 0, -46.6, 8, 7);
  o.stairs(behind, foot, 2.4, 2);
  o.start = court;
  o.view = { room: court, tone: { expo: 0.95 }, pitch: 0.36, radius: 22, shot: { yh: 680, f: 1150, h: 7.2, at: [1288, 1085] } };
}

/* ---------- cut stone ---------- */
// A block with its edges taken off. The worn edges are lighter than its faces
function cut(w, h, d, b = 0.035) {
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
const turned = (P, n = 10) => new T.LatheGeometry(P.map((p) => new T.Vector2(...p)), n);
const FRONT = [0.6, 0.69, 0.8], BRONZE = [0.62, 0.42, 0.22], IRON = [0.34, 0.25, 0.18], WOOD = [0.32, 0.37, 0.46];
// four metres of weathered limestone, and the band of bronze leaves that runs round the edge of the floor
let rock, frieze;
const own = (m) => { m.userData.keep = true; return m; };
function weathered() {
  if (rock) return rock; const S = 1024, c = paint(S), R = rng(2207); c.fillStyle = '#93877a'; c.fillRect(0, 0, S, S);
  const wrap = (f) => { for (const u of [-S, 0, S]) for (const v of [-S, 0, S]) { c.save(); c.translate(u, v); f(); c.restore(); } };
  for (let i = 0; i < 260; i++) { const x = R(S), y = R(S), r = R(20, 150), a = R(0.05, 0.2), col = R() < 0.55 ? '34,28,24' : R() < 0.5 ? '200,184,158' : '122,104,84'; wrap(() => { if (x + r < 0 || x - r > S) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }); }
  for (let i = 0; i < 52000; i++) { c.fillStyle = R() < 0.6 ? `rgba(24,19,16,${R(0.05, 0.25)})` : `rgba(214,198,170,${R(0.04, 0.16)})`; c.fillRect(R(S), R(S), R(1, 3.5), R(1, 3)); }
  for (let i = 0; i < 90; i++) { let x = R(S), y = R(S), a = R(TAU); c.strokeStyle = R() < 0.6 ? `rgba(20,15,12,${R(0.2, 0.6)})` : `rgba(216,200,172,${R(0.1, 0.3)})`; c.lineWidth = R(0.6, 2); c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 7; k++) { a += R(-0.7, 0.7); x += cos(a) * R(6, 26); y += sin(a) * R(6, 26); c.lineTo(x, y); } c.stroke(); }
  rock = own(lit(stone(c, 1.1), 'hall flags')); rock.roughness = 0.88; rock.color.setScalar(1.15); return rock;
}
// the same stone where the light of hundreds of candles lies on it
let warm; const embers = () => { if (warm) return warm; const m = weathered(); warm = own(lit(stone(m.map.image, 1.1), 'hall flags')); warm.roughness = 0.9; warm.emissiveMap = warm.map; warm.emissive.setRGB(1.3, 0.82, 0.44); const f = warm.onBeforeCompile; warm.onBeforeCompile = (q, g) => { f.call(warm, q, g); q.fragmentShader = q.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= vColor;'); }; warm.customProgramCacheKey = () => 'tithe embers'; return warm; };
// Worn flags, no two alike: courses whose corners have shifted, chips and cracks, and thin joints. Fifteen metres of them
let flagstones;
function paving() {
  if (flagstones) return flagstones; const S = 2048, M = S / 15, c = paint(S), R = rng(5521); c.fillStyle = '#261e19'; c.fillRect(0, 0, S, S); const rows = [0]; while (rows.at(-1) < S - 1.95 * M) rows.push(rows.at(-1) + R(1.1, 1.5) * M); rows.push(S);
  const jog = (x, y) => { const q = rng(((x * 7.3 + (y % S) * 13.7) | 0) + 11); return [q(-0.1, 0.1) * M, (y % S < 1 ? 0 : q(-0.085, 0.085)) * M]; };
  const flag = (P, tone) => { for (const [u, v] of [[0, 0], [S, 0], [-S, 0], [0, S], [0, -S]]) { if (!P.some(([x, y]) => x + u > -20 && x + u < S + 20 && y + v > -20 && y + v < S + 20)) continue; const Q = rng((P[0][0] * 3 + P[0][1] * 5) | 0), k = tone, E = []; c.save(); c.translate(u, v); c.beginPath(); P.forEach(([x, y], i) => { const [a, b] = P[(i + 1) % P.length]; const n = max(2, round(hypot(a - x, b - y) / 30)); for (let q = 0; q < n; q++) { const t = q / n, w = q ? 3.4 : 2; E.push([x + (a - x) * t + Q(-w, w), y + (b - y) * t + Q(-w, w)]); } }); E.forEach((e, i) => (i ? c.lineTo(...e) : c.moveTo(...e))); c.closePath(); const g = c.createLinearGradient(P[0][0], P[0][1], P[2][0], P[2][1]), h = Q(-8, 8), col = (m) => `rgb(${(134 * k * m + h) | 0},${(120 * k * m + h) | 0},${(105 * k * m + h * 0.8) | 0})`; g.addColorStop(0, col(1.07)); g.addColorStop(1, col(0.9)); c.fillStyle = g; c.fill(); c.clip(); c.lineWidth = 9; c.strokeStyle = `rgba(214,194,164,${Q(0.06, 0.2)})`; c.stroke(); c.lineWidth = 2; c.strokeStyle = 'rgba(30,23,19,.45)'; c.stroke();
    if (P.length === 4 && Q() < 0.62) { const [A, B] = Q() < 0.5 ? [[0, 1], [3, 2]] : [[0, 3], [1, 2]], mix = ([p, q], t) => [P[p][0] + (P[q][0] - P[p][0]) * t, P[p][1] + (P[q][1] - P[p][1]) * t], a = mix(A, Q(0.2, 0.8)), b = mix(B, Q(0.2, 0.8)); c.strokeStyle = 'rgba(22,16,13,.85)'; c.lineWidth = Q(1.6, 3.4); c.beginPath(); c.moveTo(...a); for (let i = 1; i <= 6; i++) c.lineTo(a[0] + ((b[0] - a[0]) * i) / 6 + Q(-9, 9), a[1] + ((b[1] - a[1]) * i) / 6 + Q(-9, 9)); c.stroke(); if (Q() < 0.5) { c.lineWidth = 1.4; c.beginPath(); c.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); c.lineTo(P[1][0], P[1][1]); c.stroke(); } } c.restore(); worn(c, E, Q, M, 0.05); } };
  for (let i = 0; i < rows.length - 1; i++) { const y0 = rows[i], y1 = rows[i + 1], cuts = [R(0.3, 1.4) * M]; while (cuts.at(-1) < cuts[0] + S - 1.75 * M) cuts.push(cuts.at(-1) + R(0.95, 1.35) * M); cuts.push(cuts[0] + S);
    for (let j = 0; j < cuts.length - 1; j++) { const a = cuts[j], b = cuts[j + 1], g = 0.4, J = (x, y, dx, dy) => { const [p, q] = jog(x % S, y); return [x + p + dx * g, y + q + dy * g]; }, P = [J(a, y0, 1, 1), J(b, y0, -1, 1), J(b, y1, -1, -1), J(a, y1, 1, -1)], t = R(0.88, 1.05); if (R() < 0.2) { const k = R(0.12, 0.3), q = R() < 0.5; const [A, B, C, D] = P, m = (p, s, z) => [p[0] + (s[0] - p[0]) * z, p[1] + (s[1] - p[1]) * z]; if (q) { flag([m(A, B, k), B, C, D, m(A, D, k)], t); flag([A, m(A, B, k * 0.9), m(A, D, k * 0.9)], t * 0.9); } else { flag([A, B, m(C, B, k), m(C, D, k), D], t); flag([m(C, B, k * 0.9), C, m(C, D, k * 0.9)], t * 0.92); } } else flag(P, t); } }
  for (let i = 0; i < 260; i++) { const x = R(S), y = R(S), q = R(20, 110), a = R(0.04, 0.12), col = R() < 0.5 ? '30,23,19' : '200,178,146'; for (const u of [-S, 0, S]) for (const v of [-S, 0, S]) { if (x + u + q < 0 || x + u - q > S || y + v + q < 0 || y + v - q > S) continue; const g = c.createRadialGradient(x + u, y + v, 0, x + u, y + v, q); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x + u - q, y + v - q, 2 * q, 2 * q); } }
  for (let i = 0; i < 70000; i++) { c.fillStyle = R() < 0.6 ? `rgba(26,20,16,${R(0.05, 0.22)})` : `rgba(212,194,164,${R(0.03, 0.14)})`; c.fillRect(R(S), R(S), R(1, 4), R(1, 3)); }
  flagstones = own(lit(stone(c, 2.5), 'hall flags')); flagstones.roughness = 0.42; flagstones.color.setRGB(0.76, 0.78, 0.77);
  // the fire lies warm on the stones about the bowl, and in front of the kerb they are cold
  const f = flagstones.onBeforeCompile; flagstones.onBeforeCompile = (q, g) => { f.call(flagstones, q, g); q.fragmentShader = q.fragmentShader.replace('#include <opaque_fragment>', `{ float d = length(vCandle.xz * vec2(1., .8) - vec2(0., .9)); float far = smoothstep(6.2, 8.5, vCandle.z);
      outgoingLight *= mix(vec3(1.), vec3(1., 1.02, 1.05), far); outgoingLight += diffuseColor.rgb * vec3(1.8, .8, .29) * (.42 * exp(-d * d * .1) * (1. - far) * (.55 + .45 * normal.y)); }
      #include <opaque_fragment>`); }; flagstones.customProgramCacheKey = () => 'tithe flags'; return flagstones;
}
// before the kerb nothing was ever laid straight: great flags in pieces, each a little away from the next
let shards;
function apron() {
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
function carved() {
  if (panel) return panel; const S = 512, x = paint(S), sx = (u) => ((u + 1.64) / 3.28) * S, sy = (v) => S - (v / 1.98) * S; x.fillStyle = '#6a4c35'; x.fillRect(0, 0, S, S); const R = rng(319); for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(${R() < 0.5 ? '20,12,7' : '120,88,58'},${R(0.03, 0.12)})`; x.fillRect(R(S), R(S), R(1, 3), R(20, 110)); }
  const draw = (f, w = 9) => { for (const [d, col, k] of [[4, '#35241a', w + 4], [0, '#7d5b3f', w], [-2, '#93704e', w * 0.35]]) { x.strokeStyle = x.fillStyle = col; x.lineWidth = k; x.save(); x.translate(d * 0.6, d); f(); x.restore(); } };
  for (const q of SIDES) { const X = (a) => sx(q * a), P = (...L) => { x.beginPath(); L.forEach(([a, b], i) => (i ? x.lineTo(X(a), sy(b)) : x.moveTo(X(a), sy(b)))); x.stroke(); };
    draw(() => { x.beginPath(); x.moveTo(X(0.14), sy(0.12)); x.lineTo(X(1.5), sy(0.12)); x.quadraticCurveTo(X(1.3), sy(1.2), X(0.14), sy(1.8)); x.closePath(); x.stroke(); }, 13);
    draw(() => { x.beginPath(); x.moveTo(X(0.3), sy(0.14)); x.quadraticCurveTo(X(0.32), sy(0.9), X(0.72), sy(1.28)); x.moveTo(X(1.22), sy(0.14)); x.quadraticCurveTo(X(1.1), sy(0.9), X(0.72), sy(1.28)); x.stroke(); }, 8);
    draw(() => P([0.74, 0.14], [0.74, 1.1]), 6); for (const [a, b, r, t] of [[0.55, 0.42, 34, 1], [0.95, 0.42, 34, -1], [0.58, 0.78, 26, 1], [0.9, 0.78, 26, -1], [0.3, 1.25, 24, 1], [1.25, 0.6, 18, -1], [0.3, 0.75, 17, 1], [0.4, 1.5, 12, 1]]) draw(() => { x.beginPath(); for (let i = 0; i <= 30; i++) { const w = i * 0.32, g = r * (1 - i / 36); x.lineTo(X(a) + q * t * cos(w) * g, sy(b) + sin(w) * g * 1.35); } x.stroke(); for (const w of [0.6, 2.2, 3.8, 5.3]) { x.beginPath(); x.ellipse(X(a) + cos(w) * r * 1.15, sy(b) + sin(w) * r * 1.5, 8, 4, w, 0, TAU); x.fill(); } }, 5); }
  draw(() => { x.beginPath(); x.moveTo(S / 2, 0); x.lineTo(S / 2, S); x.stroke(); }, 26); panel = own(lit(stone(x, 2.4), 'hall flags')); panel.roughness = 0.75; panel.emissive = new T.Color(0.42, 0.42, 0.43); panel.emissiveMap = panel.map; return panel;
}
// Wax that ran out over the flags and set: smooth lobes and long tongues that curl, thin enough to see the joints through
const clamp = (v) => Math.max(0, Math.min(1, v));
const pools = [];
function pool(n) {
  if (pools[n]) return pools[n]; const S = 512, x = paint(S), R = rng(907 + n * 31), t = document.createElement('canvas'); t.width = t.height = S; const c = t.getContext('2d', { willReadFrequently: true }); c.fillStyle = '#000'; c.fillRect(0, 0, S, S); c.filter = 'blur(9px)'; c.fillStyle = '#fff'; const dot = (a, b, r) => { c.beginPath(); c.arc(a, b, r, 0, TAU); c.fill(); };
  for (let i = 0; i < 7; i++) dot(S / 2 + R(-58, 58), S / 2 + R(-44, 44), R(20, 38)); const main = R(TAU);
  for (let i = 0; i < 11; i++) { let a = main + (i / 11) * TAU + R(-0.3, 0.3), X = S / 2 + cos(a) * 36, Y = S / 2 + sin(a) * 30; const far = 0.5 + 0.5 * cos(a - main), L = 8 + 15 * far + R(6), w = R(6.5, 12), b = R(-0.16, 0.16); for (let j = 0; j < L; j++) { const q = j / L; a += b * (0.4 + q) + R(-0.05, 0.05); X += cos(a) * 7; Y += sin(a) * 7; if (X < 30 || X > S - 30 || Y < 30 || Y > S - 30) break; dot(X, Y, w * (1 - 0.6 * q) + (q > 0.86 ? 3.5 : 0) + 2 * sin(j * 0.9 + i)); } }
  for (let i = 0; i < 10; i++) { const a = main + R(-1.2, 1.2), d = R(150, 205); dot(S / 2 + cos(a) * d, S / 2 + sin(a) * d, R(4, 10)); }
  const d = c.getImageData(0, 0, S, S).data, o = x.createImageData(S, S), ss = (a, b, v) => { const q = clamp((v - a) / (b - a)); return q * q * (3 - 2 * q); }, H0 = (i) => d[Math.max(0, Math.min(S * S - 1, i)) * 4] / 255;
  for (let i = 0; i < S * S; i++) { const v = H0(i), a = ss(0.4, 0.5, v), wet = ss(0.15, 0.42, v) * 0.22, up = (H0(i - S * 2 - 2) - H0(i + S * 2 + 2)) * -1, rim = a * (1 - ss(0.5, 0.72, v)), y = (i / S) | 0, u = i % S, grain = 0.5 + 0.5 * sin(u * 0.045 + 2.2 * sin(y * 0.03 + n)) * sin(y * 0.05 + 1.7 * sin(u * 0.028)), k = 0.72 + 0.14 * grain + 0.5 * rim + 1.1 * up; o.data[i * 4] = Math.min(255, 24 + a * (192 * k - 24)); o.data[i * 4 + 1] = Math.min(255, 18 + a * (176 * k - 18)); o.data[i * 4 + 2] = Math.min(255, 14 + a * (150 * k - 14)); o.data[i * 4 + 3] = 255 * Math.max(wet * (1 - a), a * (0.46 + 0.26 * ss(0.6, 0.98, v) + 0.24 * rim)); }
  x.clearRect(0, 0, S, S); x.putImageData(o, 0, 0); const m = own(lit(stone(x, 0.9, true), 'hall rings')); m.roughness = 0.16; m.polygonOffsetFactor = -2; return (pools[n] = m);
}
function mason(c) {
  const done = [], pos = [], nor = [], uv = [], col = [], M = new T.Matrix4(), E = new T.Euler(), v = new T.Vector3(), R = rng(4711), belts = { pos: [], nor: [], uv: [], col: [] };
  const hot = { pos: [], nor: [], uv: [], col: [] }, cold = { pos, nor, uv, col };
  const add = (g, p, { r = [0, 0, 0], tone = 0.8, jit = 0.09, size = 4, fade, glow } = {}) => {
    const { pos, nor, uv, col } = glow ? hot : cold;
    if (g.index) g = g.toNonIndexed(); const A = g.attributes.position, B = g.attributes.normal, K = g.attributes.tone, a = R(4), b = R(4), k = 1 + R(-jit, jit), C = typeof tone === 'number' ? [tone, tone * 0.955, tone * 0.89] : tone; M.makeRotationFromEuler(E.set(r[0], r[1], r[2], 'YXZ'));
    for (let i = 0; i < A.count; i += 3) { const n = [0, 1, 2].map((q) => abs(B.getComponent(i, q) + B.getComponent(i + 1, q) + B.getComponent(i + 2, q))), ax = n[1] > n[0] && n[1] > n[2] ? 1 : n[0] > n[2] ? 0 : 2;
      for (let j = i; j < i + 3; j++) { v.fromBufferAttribute(A, j); uv.push((ax === 0 ? v.z : v.x) / size + a, (ax === 1 ? v.z : v.y) / size + b); v.applyMatrix4(M); pos.push(v.x + p[0], v.y + p[1], v.z + p[2]); const f = k * (K ? K.getX(j) : 1) * (fade ? fade(v.y + p[1]) : 1); col.push(C[0] * f, C[1] * f, C[2] * f); v.fromBufferAttribute(B, j).applyMatrix4(M); nor.push(v.x, v.y, v.z); } }
  };
  const mul = (t, k) => (typeof t === 'number' ? t * k : t.map((v) => v * k));
  const block = (x, y, z, w, h, d, yaw = 0, tone = 0.8, more = {}) => add(cut(w, h, d, more.b), [x, y, z], { ...more, r: [more.pitch ?? 0, yaw, more.roll ?? 0], tone });
  // a line on the plan from a to b, v to the side that looks away from the middle of the floor
  const line = (a, b, mid = [0, -5]) => { let dx = b[0] - a[0], dz = b[1] - a[1]; const L = hypot(dx, dz), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; dx /= L; dz /= L; if (dz * (mx - mid[0]) - dx * (mz - mid[1]) < 0) { dx = -dx; dz = -dz; } return { L, yaw: -atan2(dz, dx), at: (u, v = 0) => [mx + dx * u + dz * v, mz + dz * u - dx * v] }; };
  const along = (e, v, y, h, d, { L = e.L, piece = 2.2, tone = 0.8, b = 0.035, glow } = {}) => { const n = max(1, round(L / piece)); for (let i = 0; i < n; i++) { const [x, z] = e.at(((i + 0.5) / n - 0.5) * L, v); block(x, y + h / 2, z, L / n - 0.012, h, d, e.yaw, tone, { b, glow }); } };
  const post = (x, z, { y = 0, h = 1.8, w = 0.72, yaw = 0, tone = 0.74 } = {}) => { const k = w / 0.72; for (const [a, H, W] of [[0, 0.2, 1.34], [0.2, 0.1, 1.2], [0.3, h - 0.62, 1], [h - 0.32, 0.08, 1.14], [h - 0.24, 0.13, 1.36], [h - 0.11, 0.11, 1.16]]) block(x, y + a + H / 2, z, w * W, H, w * W, yaw, tone); for (let i = 0; i < 4; i++) { const a = yaw + i * H; block(x + sin(a) * w * 0.5, y + (h - 0.35) / 2 + 0.17, z + cos(a) * w * 0.5, w * 0.62, h - 0.92, 0.05 * k, a, mul(tone, 1.12), { b: 0.02 }); } };
  // a balustrade: kerb, balusters, a moulded rail
  const rail = (e, { y = 0, h = 1.2, v = 0, tone = 0.72, from = -e.L / 2, to = e.L / 2 } = {}) => {
    const L = to - from, f = { ...e, L, at: (u, w = 0) => e.at(u + (from + to) / 2, w) }, k = h / 1.2, n = max(1, round(L / (0.5 * k))), t = 0.62 * k; along(f, v, y, 0.14 * k, 0.46 * k, { tone, piece: 2.6 }); along(f, v, y + 0.86 * k, 0.1 * k, 0.34 * k, { tone, piece: 2.6 }); along(f, v, y + 0.96 * k, 0.22 * k, 0.45 * k, { tone: mul(tone, 1.0), piece: 2.6, b: 0.06 });
    const g = turned([[0.11, 0], [0.11, 0.06], [0.075, 0.09], [0.13, 0.2], [0.14, 0.28], [0.1, 0.42], [0.065, 0.54], [0.1, 0.58], [0.1, 0.66]].map(([r, q]) => [r * k * 0.95, q * k * 1.12]), 8); void t; for (let i = 0; i < n; i++) { const [x, z] = f.at(((i + 0.5) / n - 0.5) * L, v); add(g, [x, y + 0.13 * k, z], { tone: mul(tone, 1.15) }); }
  };
  // the edge of a floor: a ledge, the bronze band under it, and a moulding. y is the top of the ledge
  const ledge = (e, { y = 0, v = 0, band = 0.46, deep = 1.2, L = e.L, tone = 0.72 } = {}) => {
    along(e, v - deep / 2 + 0.16, y - 0.14, 0.14, deep, { L: L + 0.2, tone: mul(tone, 1.05) }); along(e, v - deep / 2 + 0.06, y - 0.22, 0.08, deep, { L, tone: mul(tone, 0.8) }); along(e, v - deep / 2, y - 0.22 - band, band, deep - 0.04, { L, tone: 0.3 }); along(e, v - deep / 2 + 0.1, y - 0.34 - band, 0.12, deep, { L: L + 0.12, tone }); along(e, v - deep / 2 - 0.02, y - 0.5 - band, 0.16, deep, { L, tone: mul(tone, 0.7) });
    const A = e.at(-L / 2, v + 0.012), B = e.at(L / 2, v + 0.012), t = y - 0.22, k = band * 4, r = 0.25 * (R(4) | 0); const q = [[...[A[0], t - band, A[1]], 0, r], [...[B[0], t - band, B[1]], L / k, r], [...[B[0], t, B[1]], L / k, r + 0.25], [...[A[0], t, A[1]], 0, r + 0.25]], n = [e.at(0, 1)[0] - e.at(0, 0)[0], 0, e.at(0, 1)[1] - e.at(0, 0)[1]];
    for (const i of [0, 2, 1, 0, 3, 2]) { belts.pos.push(...q[i].slice(0, 3)); belts.uv.push(q[i][3], q[i][4]); belts.nor.push(...n); belts.col.push(1, 1, 1); }
  };
  // a wall of coursed blocks under an edge, going dark as it goes down
  const under = (e, { y = 0, v = 0, down = 8, L = e.L, h = 0.7, w = 1.25, tone = 0.55 } = {}) => { for (let i = 0; i * h < down; i++) { const n = max(1, round(L / w)), off = i % 2 ? 0.5 : 0; for (let j = 0; j < n + (off ? 1 : 0); j++) { const a = max(0, (j - off) / n), b = min(1, (j + 1 - off) / n); if (b - a < 0.02) continue; const [x, z] = e.at(((a + b) / 2 - 0.5) * L, v - 0.4 + R(-0.03, 0.03)); block(x, y - (i + 0.5) * h, z, (b - a) * L - 0.03, h - 0.03, 0.8, e.yaw, mul(tone, max(0.3, 1 - i * 0.1)), { jit: 0.2, b: 0.05 }); } } };
  const bake = (o, m) => { const g = new T.BufferGeometry(); for (const [k, A, n] of [['position', o.pos, 3], ['normal', o.nor, 3], ['uv', o.uv, 2], ['color', o.col, 3]]) g.setAttribute(k, new T.Float32BufferAttribute(A, n)); const q = new T.Mesh(g, m); q.castShadow = q.receiveShadow = true; q.name = 'cut stone'; c.w.g.add(q); };
  return { done, edges: [], R, add, block, line, along, post, rail, ledge, under, mesh() { bake(cold, weathered()); if (hot.pos.length) bake(hot, embers()); if (belts.pos.length) bake(belts, leaves()); } };
}

/* ---------- wax ---------- */
// It glows by as much as it is told to: 0 is wax gone cold in the night, 1 the rim of a burning candle
let tallow;
function waxen() {
  return (tallow ??= own(new T.ShaderMaterial({ uniforms: { N: NOISE }, side: T.DoubleSide,
    vertexShader: 'attribute float heat; varying float h; varying vec3 n, p; void main(){ h=heat; n=normal; p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying float h; varying vec3 n, p; uniform sampler2D N; void main(){ vec3 V=normalize(cameraPosition-p), q=normalize(n); if(dot(q,V)<0.) q=-q; float f=dot(q,V), s=texture2D(N,vec2(p.x+p.z,p.y*.35)*.6).r, w=texture2D(N,p.xz*.9+p.y*.2).r, t=texture2D(N,vec2((p.x+p.z)*1.7,p.y*.11)).r, side=1.-smoothstep(.3,.75,abs(q.y)), k=clamp(h+(s-.5)*.16,0.,1.);
      vec3 o=mix(vec3(.43,.312,.222),vec3(.52,.285,.135),smoothstep(0.1,.5,k)); o*=mix(.36,1.,smoothstep(0.,.26,k)); o=mix(o,vec3(1.,.515,.2),smoothstep(.45,1.,k));
      o*=(.42+.58*f)*(.86+.2*q.y)*(.72+.56*mix(s,w,abs(q.y)))*(1.+.5*smoothstep(.55,.72,w)*smoothstep(.8,.97,q.y)); side*=1.-smoothstep(.12,.3,h); o*=mix(1.,.7+.56*smoothstep(.25,.75,t),side); o=mix(o,o.ggg*vec3(1.02,1.,.94),.5*(1.-smoothstep(.02,.16,h))); o+=vec3(.03,.04,.052)*pow(max(0.,dot(q,normalize(V+vec3(.2,1.,.1)))),30.)*(1.-k); gl_FragColor=vec4(o,1.);
      #include <colorspace_fragment>
    }` })));
}
function chandler(c) {
  const P = [], K = [], I = [], R = rng(881), { w } = c;
  const grid = (n, m, f) => { const o = P.length / 3; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const [x, y, z, h] = f(i / n, j / m, i, j); P.push(x, y, z); K.push(h); } for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = o + i * (m + 1) + j; I.push(a, a + 1, a + m + 1, a + 1, a + m + 2, a + m + 1); } };
  // a strand that hangs or clings: points from the top down, how thick at each
  const strand = (Q, r, h, m = 6) => { const n = Q.length - 1; grid(n, m, (t, a, i) => { const [x, y, z] = Q[i], k = r(t); return [x + cos(a * TAU) * k, y, z + sin(a * TAU) * k, typeof h === 'function' ? h(t) : h]; }); };
  const flame = (x, y, z, k) => { (w.wicks ??= []).push([x, y, z, 0.21 * k]); w.halos.push([x, y + 0.12 * k, z, 0.95 * k, 0xffb05a]); };
  const candle = (x, y, z, r, h, { burn = true, flow = true, cool = 0.32, fire = 1 } = {}) => {
    const a0 = R(TAU), a1 = R(TAU), prof = [[1.55, 0], [1.2, 0.05], [1.04, 0.16], [1, 0.5], [0.98, 0.86], [1.02, 0.97], [0.93, 1.0], [0.72, 0.965], [0, 0.95]], n = prof.length - 1, lean = R(-0.02, 0.02) * h;
    grid(n, 10, (_, u, i) => { const a = u * TAU, [q, t] = prof[i], rim = i >= 4 && i <= 6 ? 0.05 * r * (sin(a * 2 + a0) + sin(a * 3 + a1)) * 3 : 0, k = r * q * (1 + 0.035 * sin(a * 3 + a0) + (i < 2 ? 0.16 * sin(a * 4 + a1) : 0)); return [x + cos(a) * k + lean * t, y + h * t + rim, z + sin(a) * k, burn ? cool + (1 - cool) * t * t * (i > 6 ? 1 : 0.94) : 0.12]; });
    if (flow) for (let i = 0; i < 3; i++) { const a = a0 + i * 2.1 + R(0.9), l = h * R(0.25, 0.85), X = x + cos(a) * r * 0.97 + lean, Z = z + sin(a) * r * 0.97; strand([0, 0.3, 0.75, 1].map((t) => [X, y + h * 0.985 - l * t, Z]), (t) => r * (0.13 + 0.13 * t) * (t > 0.95 ? 0.2 : 1), (t) => (burn ? 0.95 - 0.5 * t * l / h : 0.15), 5); }
    if (burn) flame(x + lean, y + h + 0.05 + r * 0.25, z, fire * min(2.6, 0.5 + r * 5));
  };
  // what has run out over the floor: long tongues from one middle. to: which way most of it went
  const spill = (x, y, z, k = 1) => c.spill(x, z, k * 0.75, y - c.base);
  // Over an edge: a skin on top, a curtain, and the spikes it ends in. (x, z) lies on the edge, n points outwards. spikes: [where, how long, how thick]
  const run = (x, y, z, n, W, spikes, { deep = 0.35, out = 0.1, h = 0.1, skin = 0.05, wide = 0.16, join = 0.34, cap = 0.6 } = {}) => {
    if (join > 0.5) { const l = max(...spikes.map((q) => q[1])); for (let i = 0, m = round(W * 4); i < m; i++) { const a = R(-0.46, 0.46) * W; spikes = [...spikes, [a, l * R(0.1, 0.34), R(0.024, 0.045)]]; } }
    const t = [n[1], -n[0]], seed = R(TAU), wave = (u) => 0.03 * sin(u * 7 + seed) + 0.02 * sin(u * 17 + seed * 2), long = (u) => { let q = 0.05 + 0.03 * sin(u * 9 + seed); for (const [a, l] of spikes) q = max(q, min(l * join, cap) * exp(-(((u - a) / wide) ** 2)) + 0.05); return q; }, side = (u) => sqrt(max(0, 1 - ((2 * u) / W) ** 4));
    const m = max(10, round(W / (join > 0.5 ? 0.03 : 0.075))); grid(7, m, (_, s, i) => { const u = (s - 0.5) * W, l = long(u) * side(u), B = 0.05 * sin(u * 13 + seed) + 0.03 * sin(u * 29 + seed) + (join > 0.5 && i > 3 ? 0.045 * sin(u * 47 + seed * 3) + 0.03 * sin(u * 83) : 0), q = [[-deep * side(u) * (0.8 + B * 3), 0.0], [-deep * 0.5, skin], [out * 0.3, skin], [out * 0.8, skin * 0.2], [out + B * 0.7, -l * 0.3], [out * 0.92 + B * 0.7, -l * 0.7], [out * 0.7 + B * 0.4, -l], [out * 0.3, -l * 0.92]][i]; return [x + t[0] * u + n[0] * (q[0] + (i < 2 ? wave(u) * 3 : 0)), y + q[1] + (i > 0 && i < 4 ? wave(u) : 0), z + t[1] * u + n[1] * (q[0] + (i < 2 ? wave(u) * 3 : 0)), h * (i < 3 ? 1.5 : 1)]; });
    for (const [a, l, r = 0.06] of spikes) { const b = R(-0.05, 0.05), Q = Array.from({ length: 8 }, (_, i) => { const k = i / 7, d = out * 0.72 + 0.02 * sin(k * 7 + a * 9); return [x + t[0] * (a + b * k) + n[0] * d, y - 0.03 - l * k, z + t[1] * (a + b * k) + n[1] * d]; }); strand(Q, (k) => r * (join > 0.5 ? 0.74 : 1) * (1.35 * (1 - k) ** 0.8 + (join > 0.5 && k < 0.99 ? 0.3 : 0.14) + 0.1 * sin(k * 11 + a * 5) * (1 - k)), h, 7); }
  };
  return { R, grid, strand, candle, spill, run, flame, mesh() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('heat', new T.Float32BufferAttribute(K, 1)); g.setIndex(I); g.computeVertexNormals(); const m = new T.Mesh(g, waxen()); m.name = 'wax'; m.castShadow = true; c.w.g.add(m); } };
}

// x, height, z, strength, on either side
const GLOW = [[17.2, 7.5, 2.6, 0.36], [17.2, 12.6, 1.4, 0.36], [16.6, 3.4, -1.6, 0.5], [16.6, 4, -8, 0.55], [15.4, 4.4, -13, 1.4], [15.2, 4.2, -18, 1.7], [15.4, 6.4, -24.5, 1.7], [11.4, 14.6, -12.8, 0.95], [11.4, 14.6, -20, 0.95], [17.4, 13, 4.4, 0.45], [11.2, 3, -20.5, 0.35], [6.5, 3.4, -21.4, 0.25], [1.5, 1.8, -1, 0.4], [1.2, 2.6, -15.8, 0.85], [3.4, 2.6, -15.8, 0.7], [7, 1.6, -16.6, 0.45], [3, 3.4, -25, 0.8], [7, 4, -25, 0.7], [16, 0.6, 3.6, 0.5], [9, 0.6, 7.6, 0.4], [12, 0.6, 6, 0.4], [19.5, 0.4, 2.5, 0.35], [17.5, 6.8, -5, 0.5], [17.3, 9.0, -5, 0.4], [17.3, 9.6, -1, 0.4], [6, 3.2, -28.5, 0.8], [2.4, 4.6, -20.6, 0.5], [6.6, 4.6, -20.6, 0.5], [2, 5.5, -30, 0.9], [1.5, 6.6, -35.6, 1.1], [1.5, 7.8, -38.6, 1.1], [16.8, 12, 2.9, 0.35]].flatMap(([x, ...q]) => SIDES.map((s) => [s * x, q[0], q[1], q[2] * (s < 0 ? 1.7 : 0.54)])).concat([[-17.3, 10.6, -2.6, 0.45], [-17.2, 10.2, -6.6, 0.3], [-17.7, 4.2, 5.4, 0.95], [-17.6, 7.2, 5.2, 0.55], [-17.3, 13.4, 5.2, 0.8], [17.3, 13.4, 5.2, 0.6], [-17.4, 13.4, 1.9, 0.7], [17.4, 13.4, 1.9, 0.55], [-17.2, 6, 2.4, 0.5], [-17, 9, -3, 0.3], [-16.6, 3, 3.6, 0.85], [-16.4, 1.2, 3.4, 0.7]]);
// and a little everywhere over the floor, from the fire and from all of them together
for (let x = -9; x <= 9; x += 2) for (let z = -13; z <= 6; z += 2) GLOW.push([x, 2.2, z, 0.17 + (z < -5 ? 0.21 : 0) + 0.24 * exp(-(x * x + (z - 2.6) ** 2) / 22)]);
for (let x = -3; x <= 3; x += 2) for (let z = 7.5; z <= 14; z += 2) GLOW.push([x, 2, z, 0.27]);
for (const s of SIDES) for (let z = -15; z <= 0; z += 2.4) for (const x of [14, 16.5]) GLOW.push([s * x, 1.9, z, 0.42]);

export function build(c) {
  const { w } = c, S = mason(c), X = chandler(c);
  // The light that the painting has on its walls comes from more candles than anybody sees, and the front of it lies in shadow
  let near; Object.defineProperty(w, 'near', { configurable: true, get: () => near, set(f) { near = (flames) => [...f(flames).map(([x, y, z, k]) => [x, y, z, abs(x) > 19.6 && z > -13 && z < 3 ? k * 0.22 : z > 5 && z < 21 ? k * 0.3 : abs(x) > 12 && y > 8 && z > -1 && z < 5 ? k * 0.16 : abs(x) > 16 && abs(x) < 18.6 && z > -4 && z < 3.6 && y > 2.4 && y < 5.6 ? k * 0.14 : abs(x) < 20 && z > -14 && y < 2.4 ? k * 0.42 : abs(x) < 12.4 && z > -23 && y < 4 ? k * 0.3 : k * 0.85]), ...GLOW]; } });
  // the steps to the gate are wider than the common ones, and the three to the terraces are only kerbs
  const night = w.night, place = night.place;
  night.place = function (kind, x, z, ...more) { if (kind === 'hallSteps' && z > -17.9 && abs(x) < 13) return undefined; return place.call(this, kind, x, z, ...more); };
  c.ground((e, q, way) => dress(c, S, e, q, way));
  night.place = place;
  for (const m of w.g.children) if (m.name === 'flags') m.material = paving();
  // finish() lays the decks beside the floor with the common flags. And the stone of the doors and arches is greyer than the common light makes it
  const TINT = { hallCandleSpire: [0.84, 0.76, 0.66], hallTitheDoor: [0.97, 1.05, 1.13], hallTitheArch: [0.72, 0.8, 0.9], hallTitheNave: [0.86, 0.88, 0.92], hallTithePier: [0.86, 0.88, 0.92], hallTitheHead: [0.84, 0.87, 0.92], hallTitheGate: [1.02, 0.95, 0.88], hallTitheScreen: [1.04, 0.97, 0.9], hallStub: [0.7, 0.8, 0.92] }, tint = (o) => { const t = TINT[o.name]; if (t) o.traverse((m) => { if (m.isInstancedMesh && !m.instanceColor) { const k = new T.Color(...t); for (let i = 0; i < m.instanceMatrix.count; i++) m.setColorAt(i, k); } }); };
  const add = w.g.add; w.g.add = function (...m) { m.forEach(tint); for (const q of m) if (q.isInstancedMesh && q.geometry.parameters?.width === 4.27) q.material = pool(1); // what lies on the floor
    for (const q of m) if (q.isMesh && !q.name && q.receiveShadow && !q.castShadow && q.geometry.type === 'BufferGeometry' && !q.isInstancedMesh && q.material?.userData?.keep && q.material.vertexColors) q.material = paving(); return add.apply(this, m); };

  c.put('hallTitheSteps', 0, -14.6, 0, 1);
  forecourt(c, S); ruins(c, S); beyond(c, S, X); candles(c, S, X); rooms(c, S, X);
  S.mesh(); X.mesh();
}

function dress(c, S, e, q, way) {
  if (e.bridge) { const { a, b } = e.bridge, door = abs(c.P[a].x) > 14 && abs(c.P[a].x) < 17 && abs(c.P[b].x) > 21; return door ? undefined : a === 0 ? c.skirt(e) : edging(c, S, e); }
  const i = c.P.indexOf(q);
  if (i === 1) return way !== 'south' && way !== 'north' && e.z > 0 && abs(e.n[0]) > 0.95 ? c.skirt(e) : undefined; // the floor of the painting. Its rails stand where they are painted
  if (i === 2) return; // before the gate
  if (abs(q.x) > 14 && abs(q.x) < 17) return; // the aisles
  if (abs(q.x) > 21 && abs(q.x) < 22) { const FRONT = [0.36, 0.43, 0.53]; S.ledge(e, { y: SIDE + 0.06, v: 0.45, L: e.L + 0.5, tone: FRONT }); S.rail(e, { y: SIDE + 0.06, h: 1.25, tone: FRONT }); const p = e.at(-e.L / 2); if (e.L > 1 && p[1] > -6) S.post(...p, { y: SIDE, h: 1.45, w: 0.62, yaw: e.yaw, tone: FRONT }); return; }
  edging(c, S, e, { rail: !(i === 3 && way === 'south' && abs(e.x) < 12) });
}
// the edge of the other floors: the same kerb, bronze and balusters as in front
function edging(c, S, e, { rail = true } = {}) {
  S.edges.push({ ...e, room: c.P[e.owner] });
  if (!rail) { S.along(e, 0.1, e.y - 0.26, 0.26, 0.5, { tone: 0.7, glow: true }); return; }
  const y = e.y; S.ledge(e, { y: y + 0.1, v: 0.5, L: e.L + 0.4 }); S.under(e, { y: y - 0.75, v: 0.35, down: 5.6, L: e.L + 0.2 });
  if (e.L > 0.9) S.rail(e, { y: y + 0.1, h: 1.2 }); const n = max(1, round(e.L / 6)); for (let i = 0; i <= n; i++) { const [x, z] = e.at((i / n - 0.5) * e.L); if (S.done.some(([a, b]) => hypot(a - x, b - z) < 0.8)) continue; S.done.push([x, z]); S.post(x, z, { y, h: 1.6, w: 0.62, yaw: e.yaw }); }
}

// the corners of the painted edge, on the right-hand side
const CORNERS = { A: [10.75, 1.46], B: [11.15, 3.3], C: [7.3, 7.1], D: [3.85, 7.25], E: [16.4, 1.46] };
function forecourt(c, S) {
  // the bowl, its disc, and the lines of brass that meet under it
  const disc = (r, h, tone) => S.add(cyl(r, r, h, 56), [0, h / 2, 0], { tone, jit: 0 }); disc(1.62, 0.05, [0.62, 0.48, 0.25]); disc(1.54, 0.062, [0.27, 0.24, 0.2]); disc(1.24, 0.074, [0.5, 0.4, 0.22]); disc(1.2, 0.084, [0.25, 0.225, 0.19]); for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU; S.add(new T.TorusGeometry(0.1, 0.014, 4, 10).rotateX(H), [sin(a) * 1.39, 0.066, cos(a) * 1.39], { tone: [0.5, 0.4, 0.23], jit: 0 }); } disc(0.96, 0.1, [0.3, 0.33, 0.26]);
  { const G = [0.42, 0.29, 0.15], D = [0.22, 0.155, 0.085], ring = (R0, r, y, tone = G) => S.add(new T.TorusGeometry(R0, r, 6, 44).rotateX(H), [0, y, 0], { tone, jit: 0 });
    S.add(turned([[0.88, 0.1], [0.9, 0.16], [0.86, 0.24], [0.74, 0.32], [0.6, 0.46], [0.52, 0.58], [0.52, 0.64], [0.66, 0.68], [0.84, 0.82], [0.97, 1.0], [1.03, 1.16], [1.05, 1.28], [1.12, 1.33], [1.13, 1.4], [1.05, 1.42], [0.98, 1.36], [0.9, 1.22]], 44), [0, 0, 0], { tone: [0.25, 0.175, 0.1], jit: 0, size: 1.4 });
    ring(0.87, 0.035, 0.26); ring(0.54, 0.04, 0.61); ring(1.0, 0.025, 1.08); ring(1.06, 0.03, 1.26); ring(0.7, 0.02, 0.72, D);
    for (let i = 0; i < 22; i++) { const a = (i / 22) * TAU; S.add(new T.TorusGeometry(0.07, 0.016, 4, 9), [sin(a) * 1.045, 1.17, cos(a) * 1.045], { r: [0, a, 0], tone: G, jit: 0 }); S.add(new T.TorusGeometry(0.075, 0.018, 4, 8, PI), [sin(a) * 0.925, 0.92, cos(a) * 0.925], { r: [0.6, a, 0], tone: G, jit: 0 }); if (i % 2) S.add(new T.TorusGeometry(0.08, 0.016, 4, 8, PI), [sin(a) * 0.7, 0.36, cos(a) * 0.7], { r: [-0.7, a, 0], tone: G, jit: 0 }); }
    for (const a of [0, PI]) { S.add(new T.SphereGeometry(0.1, 8, 7).scale(1, 1.9, 0.6), [sin(a) * 1.04, 1.12, cos(a) * 1.04], { r: [0.25, a, 0], tone: G, jit: 0 }); S.add(cyl(0.035, 0.05, 0.5, 6), [sin(a) * 0.62, 0.45, cos(a) * 0.62], { r: [-0.5, a, 0], tone: G }); }
    for (const q of SIDES) { S.add(new T.TorusGeometry(0.15, 0.035, 6, 14).scale(0.55, 1.35, 1), [q * 1.17, 1.05, 0], { tone: G, jit: 0 }); S.add(new T.TorusGeometry(0.12, 0.035, 6, 12), [q * 1.12, 1.4, 0], { tone: G, jit: 0 }); }
    S.add(cyl(0.98, 0.6, 0.3, 24), [0, 1.08, 0], { tone: [0.9, 0.35, 0.1], glow: true, jit: 0 }); for (let i = 0; i < 46; i++) { const a = S.R(TAU), t = 0.9 * sqrt(S.R()); S.add(new T.IcosahedronGeometry(S.R(0.07, 0.14), 0), [sin(a) * t, 1.26 + 0.16 * (1 - t), cos(a) * t], { r: [S.R(3), S.R(3), 0], tone: S.R() < 0.6 ? [2.0, 0.9, 0.28] : [0.5, 0.2, 0.08], glow: true }); }
    const { w } = c; for (const [x, z, y, k] of [[0.02, 0, 1.38, 0.95], [-0.26, 0.12, 1.32, 0.78], [0.28, 0.1, 1.32, 0.8], [0.05, 0.3, 1.28, 0.7], [-0.52, 0.05, 1.28, 0.62], [0.55, 0, 1.28, 0.62], [-0.12, -0.35, 1.32, 0.7], [0.36, 0.42, 1.24, 0.52], [-0.4, 0.42, 1.24, 0.52], [-0.72, 0.1, 1.26, 0.42], [0.74, 0.12, 1.26, 0.42], [0, 0.62, 1.22, 0.42]]) (w.flames ??= []).push([x, y, z, k]); c.solid(0, 0, 1.25); c.lamp(0, 2.1, 0.2, 1.5, 0xffb765); c.halo(0, 1.6, 0, 1.9, 0xffc878); c.halo(0, 1.5, 0.3, 1.25, 0xfff0c0); c.halo(0, 1.46, 0.5, 0.8, 0xfff6dc); }
  S.along(S.line([-3.7, 6.9], [3.7, 6.9]), 0, -0.04, 0.09, 0.4, { tone: [0.6, 0.63, 0.65], piece: 1.4, b: 0.03 });
  { const g = new T.PlaneGeometry(7.3, 17.3).rotateX(-H), at = g.attributes; for (let i = 0; i < at.uv.count; i++) at.uv.setXY(i, at.position.getX(i) / 7.5 + 0.31, -at.position.getZ(i) / 7.5); g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(at.uv.count * 3).fill(1), 3)); const m = new T.Mesh(g, apron()); m.position.set(0, 0.012, 15.95); m.receiveShadow = true; m.name = 'apron'; c.w.g.add(m); }
  // the line in front of the bowl throws its fire back
  for (let z = 1.62; z < 6.86; z += 0.29) { const k = exp(-(z - 1.62) / 2.4), a = 0.85 + 0.15 * S.R(); S.block(0, 0.012, z + 0.14, 0.15, 0.036, 0.29, 0, [0.34 + 1.5 * k * a, 0.3 + 1.35 * k * a, 0.14 + 0.62 * k * a], { b: 0.0004, glow: true, jit: 0.05 }); for (const q of SIDES) S.block(q * 0.105, 0.016, z + 0.14, 0.03, 0.036, 0.29, 0, [0.6 + 3 * k, 0.55 + 2.8 * k, 0.26 + 1.4 * k], { b: 0.0004, glow: true, jit: 0 }); }
  const brass = [0.8, 0.66, 0.34]; for (const [x, z, w, d] of [[0, 4.25, 0.24, 5.3], [0, -7.6, 0.24, 12], [-6.3, 0, 9.4, 0.17], [6.3, 0, 9.4, 0.17]]) { S.block(x, 0.004, z, w, 0.036, d, 0, brass, { b: 0.01 }); if (w < 1) for (const [o, k, t] of [[0.1, 0.04, [1.7, 1.3, 0.62]], [0.065, 0.022, [0.2, 0.15, 0.09]]]) for (const q of SIDES) S.block(x + q * o, 0.008, z, k, 0.036, d, 0, t, { b: 0.004 }); }
  S.along(S.line([-3.6, 7.1], [3.6, 7.1]), 0, 0, 0.09, 0.42, { piece: 1.3, tone: 0.62 });

  { for (const s of SIDES) { const q = new T.Shape(); q.moveTo(-1.64, 0); q.quadraticCurveTo(-1.45, 1.35, 0, 1.98); q.quadraticCurveTo(1.45, 1.35, 1.64, 0); q.closePath(); const g = new T.ShapeGeometry(q, 10), at = g.attributes.uv; for (let i = 0; i < at.count; i++) at.setXY(i, (at.getX(i) + 1.64) / 3.28, at.getY(i) / 1.98); const m = new T.Mesh(g, carved()); m.position.set(s * 18.86, SIDE + 5.42, -5); m.rotation.y = -s * H; m.name = 'carving'; c.w.g.add(m); } }
  for (const s of SIDES) {
    const V = (a) => s * a, lo = (a, b) => [Math.min(V(a), V(b)), max(V(a), V(b))], at = (k) => [V(CORNERS[k][0]), CORNERS[k][1]], run = (a, b, mid) => S.line(a, b, mid);
    c.deckTop(0.001, lo(4.3, NAVE)[0], -17.9, lo(4.3, NAVE)[1], -14.5); c.deckTop(0.001, lo(10.9, NAVE)[0], -16, lo(10.9, NAVE)[1], -13);
    // the wall under the balustrade before the gate
    { const e = run([V(4.4), -18.0], [V(12.2), -18.0]); S.along(e, -0.3, 0, 0.26, 0.9, { tone: 0.7 }); for (const [y, h, n] of [[0.26, 0.6, 1.5], [0.86, 0.56, 1.2]]) S.along(e, -0.45, y, h, 0.8, { piece: n, tone: 0.6 }); S.along(e, -0.3, STEP - 0.18, 0.2, 1.0, { tone: 0.8 }); S.rail(e, { y: STEP, h: 1.3, v: -0.3, tone: 0.74 }); S.post(V(4.5), -18.25, { y: STEP - 0.2, h: 1.9, w: 0.78 }); S.post(V(11.7), -18.25, { y: STEP - 0.2, h: 1.8, w: 0.78 }); }
    // three steps to the terrace
    for (let i = 0; i < 3; i++) S.along(run([V(11.0 + i * 0.4), -13.9], [V(11.0 + i * 0.4), 1.2], [0, -5]), 0, i * 0.2 - 0.02, 0.215, 0.62, { piece: 2.4 + i * 0.3, tone: 0.74, b: 0.03 }), S.along(run([V(11.4 + i * 0.4), -13.9], [V(11.4 + i * 0.4), 1.2]), 0, -0.2, 0.2 + i * 0.2 - 0.02, 0.5, { tone: 0.4 });
    // the front: down from the terrace, across the corner, and along the walk
    const EA = run(at('E'), at('A')), AB = run(at('A'), at('B'), [0, 2]), BC = run(at('B'), at('C')), CD = run(at('C'), at('D')), DW = run(at('D'), [V(3.85), 24.6], [0, 16]);
    const tone = FRONT; S.ledge(EA, { y: SIDE + 0.08, v: 0.45, L: EA.L + 0.6, band: 0.42, tone }); S.rail(EA, { y: SIDE + 0.08, h: 1.25, tone }); S.rail(AB, { y: 0.42, h: 1.2, tone }); S.along(AB, 0, 0, 0.42, 0.9, { tone });
    for (const [e, L, V0] of [[BC, 0.4, 0.34], [CD, 0.3, 0.5]]) { S.ledge(e, { y: 0.42, v: V0, L: e.L + L, deep: 1.1, tone }); S.rail(e, { y: 0.42, h: 1.2, tone }); S.under(e, { y: -0.4, v: V0 - 0.14, down: 9, L: e.L + L - 0.2, tone: 0.45 }); }
    S.rail(DW, { h: 1.2, tone }); c.solid(V(3.9), 8, 0.5);
    S.post(...at('A'), { y: 0.3, h: 1.68, w: 0.76, tone }); S.post(...at('B'), { y: 0.2, h: 1.42, w: 0.5, yaw: s * 0.4, tone }); S.post(...at('C'), { y: 0.4, h: 1.42, w: 0.58, yaw: s * 0.3, tone }); S.post(...at('D'), { h: 1.76, w: 0.76, tone }); S.post(...at('E'), { y: SIDE, h: 1.5, w: 0.62, tone }); S.post(V(3.85), 15, { h: 1.5, tone }); S.post(V(3.85), 24.6, { h: 1.7, tone });

    // the wall of the terrace: a free arch over the drop, the door, and the corner where the turret stands
    const w = -s * H; // facing the floor
    c.base = SIDE; c.put('hallTitheArch', V(18.25), 3.35, w, 1); c.put('hallTitheDoor', V(FACE), -5, w, 1);
    c.put('hallTitheArch', V(15.5), -9.3, 0, 1.05); for (const z of [-12.7, -18.6]) c.put('hallTitheArch', V(FACE), z, w, 1); c.base = 0;
    for (const [a, b] of [[-10.6, -14.9], [-16.5, -20.8]]) { const e = run([V(18.35), a], [V(18.35), b]); S.along(e, 0, SIDE - 0.1, 0.6, 0.9, { tone: 0.62 }); S.rail(e, { y: 1.1, h: 1.7 }); }
    // what the piers of the free arch stand on
    for (const z of [0.95, 5.75]) { const o = z > 2 ? 0.5 : 0, q = z > 2 ? 0.7 : 1, B = (x, y, w, h, tone) => S.block(V(x + o), y, z, w * q, h, w * q, 0, tone); B(17.95, 0.96, 1.4, 1.1, FRONT); B(17.95, 1.5, 1.54, 0.12, FRONT); B(17.95, 0.3, 1.64, 0.24, FRONT); B(17.9, 0.06, 1.98, 0.26, FRONT); for (const [y, h, k] of [[-0.36, 0.58, 1.75], [-0.95, 0.56, 1.4], [-1.5, 0.54, 1.15]]) B(17.75, y, k, h, [0.33, 0.36, 0.4]); if (z > 2) { for (let i = 0; i < 5; i++) B(18.2, -1.6 - i * 0.8, 1.6, 0.78, 0.7); boulder(S, [V(20.6), -5.2, 6.4], [2.5, 3.6, 2.2], 91 + s, [0.62, 0.6, 0.58]); boulder(S, [V(19.4), -10, 2.6], [3.0, 3.4, 5.0], 93 + s, [0.62, 0.6, 0.58]); } }
    for (let i = 0; i < 12; i++) for (const q of [-0.45, 0.45]) S.block(V(19.95), 0.6 + i * 0.94, -9.8 + q, 2.1, 0.92, 0.88, 0, [0.6, 0.62, 0.64], { jit: 0.14, b: 0.03 }); turret(S, s); flyer(S, s);
    c.block(V(15.6), 11.45, -14.6, 6.4, 0.4, 10.2, ASH); for (const [x, z] of [[12.4, -12], [12.4, -17.5]]) S.block(V(x + 3), 11.7, z, 5.6, 0.12, 5.3, 0, 0.5);
    for (const z of [-9.1, -16.3, -23.5]) { c.put('hallTithePier', V(NAVE), z, s < 0 ? 0 : PI, 1); c.solid(V(NAVE), z, 1.35); } for (const z of [-12.7, -19.9]) c.put('hallTitheNave', V(NAVE), z, w, 1);
    for (const [a, b, z0, z1] of [[18.7, 0.45, -20.8, -6], [17.95, 0.45, -29, -20.8]]) S.under(run([V(a), z0], [V(a), z1]), { y: b, down: 7.7, tone: 0.6 }); for (const [y, z0, d] of [[1.7, -22.6, 1.3], [3.0, -25.2, 1.3]]) S.under(run([V(18), z0], [V(18), -29]), { y, down: d, tone: 0.62 });
    // the leaf of the door, open towards the ledge
    { const y0 = SIDE + 0.06, z = -6.5, X0 = 18.95, W = 1.36, p = (u, y, d, ww, h, t, col = WOOD) => S.block(V(X0 + u), y0 + y, z + d, ww, h, t, 0, col, { b: 0.02 }); p(W / 2, 2.6, 0, W, 5.2, 0.12); for (const u of [0.08, W - 0.08]) p(u, 2.6, 0.08, 0.16, 5.2, 0.08, WOOD.map((v) => v * 1.3)); for (const y of [0.12, 1.55, 1.9, 5.1]) p(W / 2, y, 0.08, W, 0.2, 0.08, WOOD.map((v) => v * 1.3)); for (const u of [0.42, 0.75, 1.08]) p(u, 3.2, 0.09, 0.07, 2.5, 0.05, WOOD.map((v) => v * 1.2)); p(W / 2, 0.85, 0.08, 0.95, 0.95, 0.05, WOOD.map((v) => v * 1.15));
      for (const [u, y, q] of [[0.42, 3.5, 0.2], [1.08, 3.5, 0.2], [0.42, 4.1, 0.24], [1.08, 4.1, 0.24], [W / 2, 4.05, 0.55]]) S.add(new T.TorusGeometry(q, 0.03, 4, 14, PI), [V(X0 + u), y0 + y, z + 0.1], { tone: WOOD.map((v) => v * 1.5) }); for (const u of [0.42, 1.08]) S.add(new T.TorusGeometry(0.33, 0.035, 5, 16, PI), [V(X0 + u), y0 + 4.42, z + 0.1], { tone: WOOD.map((v) => v * 1.35) }); S.add(new T.TorusGeometry(0.22, 0.035, 5, 18), [V(X0 + W / 2), y0 + 4.75, z + 0.1], { tone: WOOD.map((v) => v * 1.35) }); S.add(new T.TorusGeometry(0.16, 0.04, 6, 14), [V(X0 + W - 0.1), y0 + 2.5, z + 0.2], { tone: IRON }); }
    for (const z of [-3.1, -6.9]) c.solid(V(FACE), z, 0.5); for (const z of [-1.4, 0.3, -8.6, -10]) c.solid(V(FACE), z, 1.1);
    // the gate, its screens, and the great piers with what is left of the arch between them
    for (let i = 0; i < 13; i++) S.along(run([V(13.25), -19.75 - i * 0.54], [V(17.5), -19.75 - i * 0.54], [0, -60]), 0, SIDE + 0.02 + i * 0.27, 0.27, 0.62, { piece: 1.5, tone: [0.17, 0.162, 0.15], b: 0.03, glow: true });
    c.base = STEP; c.put('hallTitheScreen', V(6.76), -22.5, 0, 1); c.put('hallTitheHead', V(10.6), -22.5, s < 0 ? 0 : PI, 1); c.base = 0; for (const x of [1.3, 3.4, 5, 6.8, 8.6, 10.6]) c.solid(V(x), -22.6, 1);
    c.deckTop(STEP, lo(0, 12.6)[0], -23.8, lo(0, 12.6)[1], -21.8); c.block(V(6), -5, -20.9, 12.2, 12.9, 5.4, ASH); S.under(run([V(12.4), -18.3], [V(12.4), -23.7]), { y: STEP - 0.1, v: 0.3, down: 9, tone: 0.55 });
    // steps go on behind it, as wide as the screens
    for (let i = 0; i < 10; i++) S.along(run([V(0), -23.6 - i * 0.3], [V(11.2), -23.6 - i * 0.3], [0, -40]), 0, STEP - 0.05 + i * 0.25, 0.27, 0.36, { tone: 0.42, piece: 2.8, b: 0.03, glow: true }); 
  }
  c.put('hallTitheGate', 0, -22.5, 0, 1, STEP); S.add(cyl(0.44, 0.44, 0.12, 20).rotateX(H), [0, 3.84, -22.28], { tone: IRON }); S.add(new T.TorusGeometry(0.42, 0.06, 6, 20), [0, 3.84, -22.24], { tone: BRONZE }); S.add(new T.TorusGeometry(0.2, 0.05, 6, 14), [0, 3.84, -22.2], { tone: BRONZE });
}

// the turret on the corner, built stone by stone: a square shaft, a moulding, and a chamber with a tall opening in each of its sides. Nothing of its
// crown hangs: how high it stands is only a question of where along the wall
function turret(S, s) {
  const cx = s * 19.45, cz = -9.6, yaw = s * -0.17, W = 1.44, K = [0.56, 0.58, 0.61], put = (u, y, v, w, h, d, turn, tone = K, more = {}) => { const a = yaw, x = u * cos(a) + v * sin(a), z = -u * sin(a) + v * cos(a); S.block(cx + x, y, cz + z, w, h, d, a + turn, tone, more); };
  const crown = [0, 1, 2, 3].map((f) => (u) => { const a = f * H, X = (u * cos(a) + W * sin(a)) * s, Z = -u * sin(a) + W * cos(a); return 21.45 + 0.42 * abs(X + 0.15) - (X > 0 ? 0.36 * X : 0) - (Z < 0 ? 0.3 : 0) + 0.2 * sin(X * 5 + Z * 3 + s); });
  for (let f = 0; f < 4; f++) { const a = f * H, side = (u, y, d, w, h, tone, more) => put(u * cos(a) + (W - d) * sin(a), y, -u * sin(a) + (W - d) * cos(a), w, h, 0.5, a, tone, more);
    for (let y = 9, i = 0; y < 17.95; y += 0.45, i++) { const n = i % 2 ? 4 : 3; for (let j = 0; j < n; j++) side(-W + ((j + 0.5) / n) * 2 * W, y + 0.225, 0.25, (2 * W) / n - 0.01, 0.442, K, { jit: 0.16, b: 0.012 }); }
    for (const [y, o, h] of [[18.0, 0.1, 0.16], [18.16, 0.24, 0.2], [18.36, 0.12, 0.14]]) side(0, y + h / 2, 0.25 - o, 2 * (W + o), h, K);
    const gap = (y) => (y < 20.15 ? 0.52 : y < 21.0 ? 0.52 * sqrt(max(0, 1 - ((y - 20.15) / 0.85) ** 2)) : 0); // the opening, pointed at the top
    for (let y = 18.5, i = 0; y < 23; y += 0.42, i++) { const g = gap(y + 0.2); for (const q of SIDES) { const L = W - g, n = i % 2 ? 2 : g > 0.1 ? 1 : 2; for (let j = 0; j < n; j++) { const u = q * (g + ((j + 0.5) / n) * L); if (y + 0.3 > crown[f](u) || y + 0.3 > crown[f](q * (g + 0.1))) continue; side(u, y + 0.21, 0.25, L / n - 0.012, 0.41, K, { jit: 0.14, b: 0.02 }); } } }
    for (const q of SIDES) { side(q * 0.56, 19.35, 0.02, 0.13, 1.7, [0.54, 0.57, 0.61]); side(q * 0.58, 20.2, 0.0, 0.26, 0.14, [0.54, 0.57, 0.61]); for (let i = 0; i < 5; i++) { const y0 = 20.15 + i * 0.165, y1 = y0 + 0.165, a = gap(y0), b = i === 4 ? 0 : gap(y1); side(q * ((a + b) / 2 + 0.04), (y0 + y1) / 2, 0.02, 0.13, hypot(a - b, 0.165) + 0.05, [0.54, 0.57, 0.61], { roll: q * atan2(a - b, 0.165) }); } } }
}

// the flying arch between the pier and the turret, by its painted corners: a quarter of a circle under a straight coping
function flyer(S, s) {
  const Z = 29.64, m = Z / 1150, at = ([u, v]) => new T.Vector2(s * (1288 - u) * m, 7.2 - (v - 680) * m), arc = [[612, 474], [620, 440], [632, 408], [650, 376], [674, 348], [702, 328], [732, 316], [768, 311]], back = [[768, 232], [748, 244], [590, 352], [590, 474]], COLD = [0.5, 0.55, 0.62];
  const solid = (P, d, tone) => { const g = new T.ExtrudeGeometry(new T.Shape(P.map(at)), { depth: d, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 1 }); S.add(g, [0, 0, 20.44 - Z - d / 2], { tone, size: 3 }); };
  solid([...arc, ...back], 0.8, COLD); solid([[584, 360], [584, 346], [750, 233], [770, 220], [770, 236], [750, 249]], 1.15, [0.5, 0.56, 0.64]);
  for (let i = 0; i < arc.length - 1; i++) { const [a, b] = [arc[i], arc[i + 1]], n = (p, q) => { const l = hypot(q[0] - p[0], q[1] - p[1]); return [(q[1] - p[1]) / l, -(q[0] - p[0]) / l]; }, k = n(arc[max(0, i - 1)], b), l = n(a, arc[min(arc.length - 1, i + 2)]), w = 19, g = 0.05, P = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], [A, B] = [P(a, b, g), P(b, a, g)]; solid([A, B, [b[0] + l[0] * w, b[1] + l[1] * w], [a[0] + k[0] * w, a[1] + k[1] * w]], 0.98, [0.62 + 0.1 * (i % 2), 0.6 + 0.06 * (i % 2), 0.62]); }
}

// a boulder split along flat planes, with a flat top. size: half its width, height and depth
function boulder(S, [x, y, z], [rx, ry, rz], seed, tone = 0.5, more = {}) {
  const R = rng(seed * 57 + 3), F = [[0, 1, 0, 0.62]]; for (let i = 0; i < 24; i++) { const a = R(TAU), b = R(-0.95, 0.5), k = sqrt(1 - b * b); F.push([cos(a) * k, b, sin(a) * k, R(0.68, 1)]); } const q1 = R(TAU), q2 = R(TAU);
  const edge = [], g = new T.IcosahedronGeometry(1, 9), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const d = [P.getX(i), P.getY(i), P.getZ(i)]; let r = 1.25, next = 1.25; for (const [a, b, e, h] of F) { const q = a * d[0] + b * d[1] + e * d[2]; if (q > 0.01) { const l = h / q; if (l < r) { next = r; r = l; } else next = min(next, l); } } edge.push(1 + 0.9 * exp(-(next - r) * 20) * (0.55 + 0.45 * d[1]) + (d[1] * r > 0.6 ? 0.35 : 0)); r *= 1 + 0.03 * abs(sin(d[0] * 7 + d[1] * 4 + q1)) - 0.035 * abs(sin(d[2] * 8 - d[1] * 5 + q2)); if (ry > 1.4 * rx) r *= 1 - 0.07 * abs(sin(atan2(d[0], d[2]) * 6 + q1 + 1.3 * sin(d[1] * 4))) + 0.03 * sin(d[1] * 17 + d[0] * 5); P.setXYZ(i, d[0] * r * rx, d[1] * r * ry, d[2] * r * rz); }
  g.setAttribute('tone', new T.Float32BufferAttribute(edge, 1)); const h = g.index ? g.toNonIndexed() : g; h.computeVertexNormals(); S.add(h, [x, y, z], { tone, size: 3, ...more });
}
// A broken wall: courses of small blocks along a line, as high as top(x, z) says, and the last of them have come loose
function ragged(S, e, y0, top, { h = 0.34, w = 0.62, d = 1, tone = 0.6, jit = 0.18, v = 0, glow, size = 3, hole } = {}) {
  for (let y = y0, i = 0, any = true; any && i < 90; y += h, i++) { any = false; const off = (i % 2) * 0.5 + S.R(-0.14, 0.14); for (let j = -1; j * w < e.L; j++) { const a = max(0, (j + off) * w), b = min(e.L, (j + 1 + off) * w); if (b - a < 0.05) continue; const u = (a + b - e.L) / 2, t = top(...e.at(u)); if (y + h * 0.55 > t) continue; any = true; if (hole && hole(e.at(u)[0], y + h / 2)) continue; const loose = y + 1.7 * h > t, [x, z] = e.at(u + (loose ? S.R(-0.05, 0.05) : 0), v + S.R(-0.025, 0.025)); S.block(x, y + h / 2, z, b - a - 0.012, h - 0.008, d + (loose ? S.R(-0.22, 0.06) : S.R(-0.04, 0.04)), e.yaw + (loose ? S.R(-0.09, 0.09) : 0), tone, { jit, glow, size, b: loose ? 0.055 : 0.022, roll: loose ? S.R(-0.05, 0.05) : 0 }); } }
}
// What has fallen and what still leans
function ruins(c, S) {
  const { at } = c, dim = (top, bottom) => (y) => max(0.25, min(1, (y - bottom) / (top - bottom)));
  for (const s of SIDES) {
    const w = -s * H, V = (a) => s * a;
    // on the wall: courses that climb to the turret, a drum of a column, and more courses at the near end
    const COLD = [0.5, 0.515, 0.54], step = (q, n) => (Math.floor(q * n) + 0.5) / n;
    ragged(S, S.line([V(FACE), -3.9], [V(FACE), -8.4]), 12.0, (x, z) => 12.5 + 4.9 * step(clamp((-3.9 - z) / 4.5), 7) ** 1.15 + 0.16 * sin(z * 9 + s), { h: 0.36, w: 0.66, tone: COLD });
    ragged(S, S.line([V(FACE), -0.9], [V(FACE), -4.2]), 12.02, (x, z) => (z > -2.2 ? 13.05 : 12.6) + 0.18 * sin(z * 7), { h: 0.34, w: 0.6, d: 0.9, tone: [0.62, 0.62, 0.62] });
    ragged(S, S.line([V(FACE), 2.6], [V(FACE), 6.6]), 12.02, (x, z) => 12.6 + 2.9 * step(clamp((z - 2.6) / 3.4), 5), { h: 0.42, w: 0.86, d: 0.95, tone: [0.98, 0.94, 0.9], size: 2 });
    { const y = 12.02, r = 0.8, cx = V(FACE - 0.2), cz = 0.15; S.add(turned([[0, 0], [1.3, 0], [1.3, 0.12], [1.18, 0.2], [1.2, 0.28], [1.04, 0.36], [r, 0.42]], 24), [cx, y, cz], { tone: 0.8, r: [0, 0, s * 0.02] });
      const topAt = (a, b) => (s < 0 ? 1.95 : 1.55) - 0.2 * abs(a + 0.15) + 0.16 * b + 0.12 * abs(sin(a * 5 + b * 2)) - 0.1 * abs(sin(b * 7 - a * 3)) + 0.02 * sin(a * 9 + b * 7), lid = new T.RingGeometry(0.001, r * 0.96, 40, 7).rotateX(-H), L = lid.attributes.position; for (let i = 0; i < L.count; i++) L.setY(i, topAt(L.getX(i) * s, L.getZ(i)) - 0.12 * (1 - hypot(L.getX(i), L.getZ(i)) / r)); lid.computeVertexNormals(); S.add(lid, [cx, y + 0.36, cz], { tone: [1.25, 1.22, 1.2], jit: 0, size: 2, r: [0.05, 0, s * 0.075] });
      const g = new T.CylinderGeometry(r * 0.96, r, 1, 40, 6, true), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const a = P.getX(i) * s, b = P.getZ(i), t = P.getY(i) + 0.5; P.setY(i, t * topAt(a, b)); } g.computeVertexNormals(); S.add(g, [cx, y + 0.36, cz], { tone: [1.4, 1.26, 1.1], jit: 0, size: 2, r: [0.05, 0, s * 0.075] }); S.add(new T.TorusGeometry(r * 0.985, 0.014, 4, 30).rotateX(H), [cx - s * 0.06, y + 1.16, cz + 0.04], { tone: 0.14, r: [0.05, 0, s * 0.075] }); }
    ragged(S, S.line([V(18.8), -13.4], [V(18.8), -18.6]), 12.0, (x, z) => 12.5 + 3.0 * step(clamp((-13.4 - z) / 5), 6) + 0.2 * sin(z * 8), { h: 0.38, w: 0.68, tone: COLD });
    ragged(S, S.line([V(13.5), -10.7], [V(16.3), -10.7]), 11.7, (x) => 14.5 - 0.95 * (abs(x) - 13.5) + 0.25 * sin(x * 6), { h: 0.36, w: 0.6, d: 0.8, tone: COLD });
    // a stump of the next tower behind the great pier
    for (let i = 0; i < 24; i++) S.block(V(13.0), -7 + i * 0.84, -25, 2.3 + S.R(-0.05, 0.05), 0.82, 2.0 + S.R(-0.05, 0.05), 0, 0.7, { jit: 0.16, b: 0.05 }); { const top = s < 0 ? 24.8 : 22.6; for (let y = 13.2, i = 0; y < top; y += 0.7, i++) { const l = (top - y) / 0.7; for (const [j, u] of [[0, -0.55], [1, 0.55]]) if (l > 2.2 || (l > 1.1 ? j === 1 : false) || (l <= 1.1 && j === 1)) S.block(V(12.95) + u * (i % 2 ? 1 : 0.94) + S.R(-0.03, 0.03), y + 0.35, -24.9, l < 1.1 ? 0.8 : 1.12, 0.69, 1.9, S.R(-0.02, 0.02), [0.6, 0.63, 0.67], { jit: 0.16, b: 0.05 }); } }
    // the rock that the terraces stand on
    { const e = S.line([V(11.6), 1.1], [V(13.4), 1.1]); S.under(e, { y: -0.35, down: 1.3, tone: 0.6 }); }
    for (const [i, [x, y, z, a, b, d]] of [[14.4, -3.4, -1.7, 3.2, 3.6, 3.0], [17.6, -2.6, -2.0, 2.4, 2.6, 2.9], [15.6, -6.2, -2.4, 2.6, 4.4, 2.8], [12.0, -5.4, -1.5, 2.6, 5.4, 3.4], [14.2, -9.6, -3, 2.2, 4.8, 2.6], [20.6, -1.6, -3.6, 2.2, 2.0, 3.4], [16.8, -2.1, 0.0, 2.2, 1.7, 1.7], [16.4, -6.2, -2.4, 3.3, 7.6, 3.0], [16.0, -11, -3.4, 2.5, 8.5, 2.8], [16, -4, -10, 5, 5, 6.5], [15.6, -8, -14, 4, 7, 6]].entries()) boulder(S, [V(x), y, z], [a, b, d], i * 2 + (s > 0 ? 1 : 0) + 5, [0.4, 0.46, 0.56], { fade: dim(-0.5, -12) });
  }
  // what floats: as wide as it is painted, u, v of its middle, distance, half its width and height in pixels
  for (const [i, [u, v, off, a, b, tone]] of [[56, 846, 64, 60, 58, 0.62], [146, 903, 60, 12, 9, 0.5], [42, 940, 60, 17, 14, 0.5], [72, 1178, 26, 19, 18, 0.5], [2556, 930, 64, 56, 58, 0.55], [2458, 898, 60, 13, 10, 0.5], [2520, 998, 60, 12, 7, 0.5], [2512, 1372, 19, 100, 92, 0.62], [2338, 1364, 21, 34, 30, 0.5], [2470, 1150, 40, 15, 11, 0.5], [2558, 1118, 44, 22, 17, 0.5], [2392, 1010, 70, 9, 7, 0.5], [2300, 1300, 30, 10, 8, 0.45]].entries()) { const m = off / at.f, [x, z] = at.away(u, off); boulder(S, [x, at.height(x, z, v), z], [a * m * 1.1, b * m * 1.6, a * m], 60 + i, [tone * 1.1, tone * 1.3, tone * 1.6]); }
}

// A bank of cloud, or the glow of many candles in the smoke: soft patches on a sheet that faces the painting's eye
let soft; const puff = () => { if (soft) return soft; const q = document.createElement('canvas'); q.width = q.height = 256; const x = q.getContext('2d'), R = rng(71); for (let i = 0; i < 60; i++) { const a = R(TAU), d = R(0, 78) , r = R(26, 50), X = 128 + cos(a) * d, Y = 128 + sin(a) * d * 0.7, g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, 'rgba(255,255,255,.2)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); } soft = new T.CanvasTexture(q); soft.userData.keep = true; return soft; };
let sparks; const veils = {};
// near: it thins out as whoever looks comes closer than so many metres past the bowl of fire
function mist(c, u, v, off, w, h, colour, opacity, order = 7, near) {
  const m = off / c.at.f, [x, z] = c.at.away(u, off), key = [colour, opacity, near, u, v, off].join('/'); veils[key] ??= new T.MeshBasicMaterial({ map: puff(), color: colour, opacity, transparent: true, depthWrite: false, fog: false }); veils[key].userData.keep = true;
  const o = new T.Mesh(new T.PlaneGeometry(w * m, h * m), veils[key]); o.position.set(x, c.at.height(x, z, v), z); o.renderOrder = order; o.name = 'mist'; c.add(o); turning(o, opacity, near);
}

// a sheet is only good from in front: it fades as whoever looks comes round to its edge, or closer than `near`
function turning(o, opacity, near) { o.onBeforeRender = (_, __, eye) => { const p = o.position, E = eye.matrixWorld.elements, dx = E[12] - p.x, dy = E[13] - p.y, dz = E[14] - p.z, k = max(0, min(1, (abs(dz) / hypot(dx, dy, dz) - 0.42) / 0.22)); o.material.opacity = opacity * k * (near === undefined ? 1 : max(0, min(1, (E[14] - near) / 12))); }; }

// A bank of cloud: many puffs along a ridge, lighter where the night falls on them
let cumulus;
function cloud(c, u, v, off, w, h, colour, opacity) {
  if (!cumulus) { const q = document.createElement('canvas'); q.width = 512; q.height = 256; const x = q.getContext('2d'), R = rng(93), ball = (X, Y, r, l, a) => { const g = x.createRadialGradient(X - r * 0.15, Y - r * 0.35, r * 0.05, X, Y, r); g.addColorStop(0, `rgba(${l},${l},${l},${a})`); g.addColorStop(0.6, `rgba(${l * 0.78 | 0},${l * 0.78 | 0},${l * 0.8 | 0},${a * 0.6})`); g.addColorStop(1, `rgba(${l * 0.6 | 0},${l * 0.6 | 0},${l * 0.62 | 0},0)`); x.fillStyle = g; x.fillRect(X - r, Y - r, 2 * r, 2 * r); };
    for (let i = 0; i < 420; i++) { const X = R(40, 472), e = sin((PI * (X - 20)) / 472), top = 205 - e * (95 + 34 * sin(X * 0.021 + 1) + 22 * sin(X * 0.053)), t = R(), Y = top + t * (215 - top), r = R(10, 34) * (0.5 + 0.6 * e) * (0.7 + 0.5 * t); ball(X, Y, r, (245 - 130 * t) | 0, 0.3); } x.globalCompositeOperation = 'destination-in'; for (const [a, b, stops] of [[0, 256, [[0, 1], [0.62, 1], [0.97, 0]]], [512, 0, [[0, 0], [0.12, 1], [0.88, 1], [1, 0]]]]) { const g = x.createLinearGradient(0, 0, a, b); for (const [k, o] of stops) g.addColorStop(k, `rgba(0,0,0,${o})`); x.fillStyle = g; x.fillRect(0, 0, 512, 256); } cumulus = new T.CanvasTexture(q); cumulus.userData = { keep: true }; }
  const key = ['cloud', colour, opacity, u, v].join('/'); veils[key] ??= own(new T.MeshBasicMaterial({ map: cumulus, color: colour, opacity, transparent: true, depthWrite: false, fog: false })); const m = off / c.at.f, [x, z] = c.at.away(u, off), o = new T.Mesh(new T.PlaneGeometry(w * m, h * m), veils[key]); o.position.set(x, c.at.height(x, z, v), z); o.renderOrder = 6; o.name = 'mist'; c.add(o); turning(o, opacity);
}

// Smoke that curls up from a snuffed wick
let curl;
function wisp(c, u, v, off, w, h, opacity, turn) {
  if (!curl) { const S = 512, q = document.createElement('canvas'); q.width = q.height = S; const x = q.getContext('2d'), R = rng(433); for (let s = 0; s < 9; s++) { let X = S * 0.42 + R(-10, 10), Y = S * 0.97, a = -H + R(-0.2, 0.2); const w0 = R(2, 4), turnings = [R(0.018, 0.03), R(0.05, 0.08), R(TAU), R(TAU)]; for (let j = 0; j < 460; j++) { const t = j / 460; a += (0.05 + 0.05 * t) * sin(j * turnings[0] + turnings[2]) + 0.045 * t * sin(j * turnings[1] + turnings[3]); a += (-H + 0.45 * t - a) * 0.06; X += cos(a) * 1.45; Y += sin(a) * 1.3; const r = w0 + 6 + t * 40 + 8 * t * abs(sin(j * 0.05 + s)), g = x.createRadialGradient(X, Y, 0, X, Y, r), f = 0.05 * sin(PI * min(1, t * 1.02)) ** 0.7 * (0.5 + 0.5 * sin(j * 0.03 + s * 2)) / (1 + t * 1.2); g.addColorStop(0, `rgba(255,255,255,${f.toFixed(3)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(X - r, Y - r, 2 * r, 2 * r); } } curl = new T.CanvasTexture(q); curl.userData = { keep: true }; }
  const key = 'curl' + opacity; veils[key] ??= own(new T.MeshBasicMaterial({ map: curl, color: 0xa8968a, opacity, transparent: true, depthWrite: false, fog: false })); const m = off / c.at.f, [x, z] = c.at.away(u, off), o = new T.Mesh(new T.PlaneGeometry(w * m, h * m), veils[key]); o.position.set(x, c.at.height(x, z, v), z); o.rotation.z = -turn; o.renderOrder = 6; o.name = 'mist'; c.add(o);
}

// The tower of candles stands on a round foot with blind arches in it, and between the ruins of the hall that was there first
const FAR = 90;
const GILT = [0.47, 0.35, 0.245]; // its stone, in the light of its own candles
function tower(c, S, X) {
  const F = c.at.f, cz = c.at.away(1288, FAR)[1], y1 = 9.9, R = 13.6, foot = -16, Y = (v, off) => 7.2 - ((v - 680) * off) / F, hot = (y0, y1) => (y) => 0.42 + 0.95 * exp(-max(0, y - y0) / 1.3) + 0.45 * exp(-max(0, y1 - y) / 0.9), front = 1.95;
  // a storey: piers, a row of arches with darkness in them, and courses over them
  const storey = (r, y0, y1, n, a0) => { const H1 = y1 - y0, w = (TAU * r) / n, fade = hot(y0, y1), half = w * 0.27, top = y0 + H1 * 0.62, put = (a, q, y, W, h, d, tone = GILT, more = {}) => S.block(sin(a) * q, y, cz + cos(a) * q, W, h, d, a, tone, { glow: true, fade: (Y) => fade(Y + y * 0), jit: 0.22, b: 0.035, ...more });
    S.add(cyl(r - 0.42, r - 0.42, H1, 30), [0, (y0 + y1) / 2, cz], { tone: [0.055, 0.034, 0.022], glow: true, jit: 0, fade });
    for (let i = 0; i < n; i++) { const a = a0 + (i / n) * TAU, b = a + PI / n; if (cos(a) > -0.3) { for (let y = y0, j = 0; y < top; j++) { const h = min(top - y, w * 0.36 * S.R(0.85, 1.15)); put(a, r - 0.2, y + h / 2, w * 0.42, h - 0.02, 0.5); y += h; } put(a, r - 0.02, y0 + H1 * 0.3, w * 0.12, H1 * 0.6, 0.2); put(a, r - 0.06, top, w * 0.52, 0.12 * w, 0.5); }
      if (cos(b) > -0.3) { S.add(new T.TorusGeometry(half * 1.12, half * 0.24, 5, 10, PI), [sin(b) * (r - 0.12), top, cz + cos(b) * (r - 0.12)], { r: [0, b, 0], tone: GILT.map((v) => v * 1.25), glow: true, fade, jit: 0 }); put(b, r - 0.12, y0 + 0.12 * w, w * 0.64, 0.24 * w, 0.4);
        if (i % 3 !== 1) { const h = H1 * 0.42, k = h / 1.9; S.add(turned([[0.34, 0], [0.36, 0.1], [0.24, 0.7], [0.28, 1.2], [0.2, 1.45], [0.08, 1.52], [0.15, 1.66], [0.13, 1.8], [0, 1.9]].map(([p, q]) => [p * k, q * k]), 8), [sin(b) * (r - 0.3), y0 + 0.24 * w, cz + cos(b) * (r - 0.3)], { tone: GILT.map((v) => v * 0.8), glow: true, fade, jit: 0.1 }); } } }
    for (let y = top + half * 0.7, j = 0; y < y1 - 0.05; j++) { const h = min(y1 - y, 0.62 * S.R(0.8, 1.1)), m = max(8, round((TAU * r) / 1.25)); for (let i = 0; i < m; i++) { const a = ((i + (j % 2) / 2) / m) * TAU; if (cos(a) > -0.3) put(a, r - 0.24 + S.R(-0.03, 0.03), y + h / 2, (TAU * r) / m - 0.03, h - 0.02, 0.5); } y += h; } };
  // a ledge that has filled with wax and run over. It lies askew: higher on the right by twice `lean`
  const ledge = (r, y, lean, { drip = 2, many = 34, small = 26, deep = 1.3, groups = 5, stone = true } = {}) => { const Q = X.R, at = (a, q, h) => [sin(a) * q, y + lean * sin(a) * (q / r) + h, cz + cos(a) * q], D = Array.from({ length: many }, () => [Q(-front, front), drip * (0.22 + 0.78 * Q() ** 1.7), Q(0.12, 0.3)]), G = Array.from({ length: groups }, () => [Q(-1.6, 1.6), Q(0.4, 1)]), sd = Q(TAU);
    if (stone) S.add(turned([[r - deep, -0.45], [r - 0.15, -0.45], [r - 0.02, -0.2], [r, 0.04], [r - deep, 0.1]], 40), [0, y, cz], { r: [0, 0, atan2(lean, r)], tone: GILT.map((v) => v * 0.6), glow: true, jit: 0 });
    const bump = (a) => 0.06 * sin(a * 9 + sd) + 0.05 * sin(a * 23 + sd * 2), long = (a) => { let l = 0.42 + 0.14 * abs(sin(a * 6 + sd)) + 0.08 * abs(sin(a * 17 + sd)); for (const [b, L, w] of D) { const q = (abs(a - b) * r) / w; if (q < 3) l = max(l, L * exp(-q * q * 0.8)); if (q < 9) l = max(l, min(1.0, L * 0.42) * exp(-q * q * 0.06)); } return l; };
    X.grid(10, max(60, round(r * 34)), (_, u, i) => { const a = (u * 2 - 1) * front, l = long(a), k = bump(a), e = [[r - deep, 0.06], [r - deep * 0.6, 0.2 + k], [r - 0.12, 0.17 + k], [r + 0.1, 0.06 + k * 0.6], [r + 0.15, -0.08], [r + 0.13 + k * 0.5, -l * 0.25], [r + 0.1 + k * 0.5, -l * 0.5], [r + 0.08 + k * 0.4, -l * 0.75], [r + 0.05, -l * 0.94], [r + 0.02, -l], [r - 0.02, -l * 0.97]][i], [x, h, z] = at(a, e[0], e[1]); return [x, h, z, [0.5, 0.5, 0.42, 0.33, 0.28, 0.25, 0.22, 0.2, 0.18, 0.17, 0.15][i]]; });
    for (let i = 0; i < small; i++) { const g = G[(Q() * G.length) | 0], a = Q() < 0.78 ? g[0] + Q(-0.24, 0.24) : Q(-1.7, 1.7), q = Q(0.066, 0.15), [x, h, z] = at(a, r - Q(0.12, deep * 0.7), 0.12); X.candle(x, h, z, q, q * Q(2.4, 9) * g[1], { flow: Q() < 0.3, fire: 1.4, cool: 0.4 }); } for (const [a, k] of G) { const [x, h, z] = at(a, r - 0.4, 0.7); c.halo(x, h - c.base, z, 3.8 * k, 0xff8636); } };
  const off = (r) => FAR - r;
  for (const [r, v0, v1, n, a] of [[8.0, 646, 486, 18, 0.1], [5.7, 482, 392, 14, 0.2], [4.05, 392, 318, 12, 0], [2.7, 312, 256, 8, 0.39], [2.38, 249, 204, 8, 0.1]]) storey(r, Y(v0, off(r)), Y(v1, off(r)), n, a);
  for (const [r, v, lean, o] of [[9.1, 560, 0.5, { drip: 4.4, many: 110, small: 84, deep: 1.6, groups: 7 }], [8.3, 484, 1.75, { drip: 4.8, many: 100, small: 110, deep: 2.6, groups: 8 }], [5.85, 385, 1.0, { drip: 4.0, many: 74, small: 54, deep: 2.0 }], [4.35, 313, 0.95, { drip: 3.6, many: 54, small: 32, deep: 1.7 }], [2.5, 200, 0.05, { drip: 2.7, many: 30, small: 7, deep: 2.4, groups: 2 }]]) ledge(r, Y(v, off(r)), lean, o);
  { const y = Y(250, 87); for (const [q, h, k] of [[3.0, 0.24, 1.1], [2.8, 0.3, 0.8]]) S.add(cyl(q, q - 0.1, h, 8), [0, y - (q > 2.9 ? 0.12 : 0.38), cz], { r: [0, 0.39, 0], tone: GILT.map((v) => v * k), glow: true, jit: 0 }); for (let i = 0; i < 9; i++) { const a = X.R(-1.3, 1.3); X.candle(sin(a) * 2.72, y, cz + cos(a) * 2.72, X.R(0.07, 0.12), X.R(0.25, 0.6), { flow: false, fire: 1.4 }); } }
  // the candles that can be told apart: column, rim, foot, half width, how far out they stand
  for (const [u, top, foot, w, q] of [[1283, 146, 203, 8.5, 0.6], [1262, 173, 203, 5, 1.6], [1307, 181, 203, 5, 1.6], [1243, 303, 325, 5, 4.2], [1336, 262, 302, 5, 4.2], [1303, 287, 311, 4, 4.2], [1316, 285, 309, 3.6, 4.1], [1225, 366, 396, 5.5, 5.7], [1353, 352, 375, 4, 5.7], [1314, 357, 384, 5, 5.7], [1378, 417, 462, 7, 7.6], [1317, 440, 484, 5, 7.6], [1332, 448, 482, 4.5, 7.6], [1356, 446, 474, 4, 7.6], [1248, 519, 568, 6.5, 8.4], [1405, 536, 566, 5.5, 8.4], [1392, 546, 566, 4, 8.4]]) { const o = FAR - sqrt(max(0.2, q * q - (((u - 1288) * 80) / F) ** 2)), m = o / F; X.candle((u - 1288) * m, Y(foot, o), 20.44 - o, w * m, (foot - top) * m, { fire: 0.85, cool: 0.4 }); }
  // two that have a turret each
  for (const [u, top, cap, w, q] of [[1190, 455, 520, 7.5, 15], [1420, 472, 522, 8, 22]]) { const o = 85, m = o / F, x = (u - (u > 1300 ? 12 : -4) - 1288) * m, z = 20.44 - o, y = Y(cap, o), k = q * m; for (let h = 6, j = 0; h < y - 0.2; h += 0.7, j++) for (let i = 0; i < 9; i++) { const a = ((i + (j % 2) / 2) / 9) * TAU; if (cos(a) > -0.35) S.block(x + sin(a) * (k - 0.2), h + 0.35, z + cos(a) * (k - 0.2), (TAU * k) / 9 + 0.02, 0.69, 0.5, a, GILT, { glow: true, fade: hot(-9, y), b: 0.04, jit: 0.2 }); } S.add(cyl(k + 0.22, k + 0.1, 0.34, 18), [x, y - 0.17, z], { tone: GILT, glow: true, jit: 0 }); const X0 = (u - 1288) * m; X.candle(X0, y, z + 0.3, w * m, (cap - top) * m, { fire: 0.95, cool: 0.4 }); if (u < 1300) X.run(x, y, z + k + 0.1, [0, 1], 2 * k, [[-0.5, 1.2, 0.1], [-0.1, 2.0, 0.13], [0.35, 1.5, 0.1]], { deep: 0.8, h: 0.2, join: 0.6, cap: 1.2, wide: 0.16 }); }
  // the walls that lean on it, with an arch in each, and what stands of the hall that was here first
  { const o = 84, m = o / F, z = 20.44 - o, at = ([u, v]) => new T.Vector2((u - 1288) * m, Y(v, o)); for (const [P, hole] of [[[[1210, 516], [1165, 530], [1105, 560], [1105, 652], [1210, 652]], [1174, 25, 584]], [[[1428, 530], [1475, 546], [1532, 578], [1532, 652], [1428, 652]], [1472, 25, 590]]]) { const [u, w, v] = hole, X0 = (u - 1288) * m, Y0 = Y(v + 18, o), L = P.slice(0, 3).map(at).sort((p, q) => p.x - q.x), slope = (x) => { const [p, q] = x < L[1].x ? [L[0], L[1]] : [L[1], L[2]]; return p.y + ((q.y - p.y) * (x - p.x)) / (q.x - p.x); }; ragged(S, S.line([L[0].x, z - 0.8], [L[2].x, z - 0.8], [0, -200]), -7, (x) => slope(x) + 0.3, { h: 0.6, w: 1.15, d: 1.6, tone: [0.2, 0.172, 0.148], glow: true, jit: 0.22, size: 5, hole: (x, y) => y > Y(640, o) && (y < Y0 ? abs(x - X0) < w * m : hypot(x - X0, y - Y0) < w * m) }); for (const q of SIDES) S.block(X0 + q * (w * m + 0.2), (Y(640, o) + Y0) / 2, z - 0.1, 0.5, Y0 - Y(640, o), 0.6, 0, [0.27, 0.22, 0.175], { glow: true }); const g = new T.TorusGeometry(w * m + 0.25, 0.26, 5, 16, PI); S.add(g, [(u - 1288) * m, Y(v + 18, o), z], { tone: [0.29, 0.24, 0.19], glow: true, jit: 0 });
      const top = P.slice(0, 3); for (let i = 0; i < 2; i++) { const a = at(top[i]), b = at(top[i + 1]), l = a.distanceTo(b); for (let j = 0, n = round(l / 1.1); j < n; j++) { const k = (j + 0.5) / n; S.block(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k + 0.1, z - 0.8, l / n - 0.04, 0.32, 2, 0, [0.31, 0.255, 0.2], { glow: true, roll: atan2(b.y - a.y, b.x - a.x), jit: 0.2 }); if (X.R() < 0.55) X.candle(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k + 0.2, z - 0.2, X.R(0.07, 0.13), X.R(0.3, 0.9), { flow: false, fire: 1.4 }); } } for (let i = 0; i < 6; i++) X.candle((u - 1288 + X.R(-20, 20)) * m, Y(612, o) + X.R(-0.4, 0.2), z - 2.4, 0.12, X.R(0.3, 0.8), { flow: false, fire: 1.4 }); } }
  for (const [u0, u1, v, notch, dz] of [[1063, 1110, 497, 0.4, 3], [1458, 1490, 501, 1.2, 5], [1514, 1560, 497, 1.6, 2]]) { const o = FAR - 1, m = o / F, z = 20.44 - o - dz * 0.3, x0 = (u0 - 1288) * m, x1 = (u1 - 1288) * m, y = Y(v, o); ragged(S, S.line([x0, z], [x1, z], [0, -200]), -6, (x) => y - notch * abs(sin((x - x0) * 1.7)) + 0.2, { h: 0.86, w: 1.5, d: 2.6, tone: [0.155, 0.145, 0.135], glow: true, jit: 0.24, size: 6 }); }
  // plinths and courses on what leans here
  for (const [u0, u1] of [[1063, 1110], [1514, 1560]]) { const m = 84 / F, w = (u1 - u0) * m, x = ((u0 + u1) / 2 - 1288) * m, z = 20.44 - (w < 5 ? 88 : 84); for (const [y, h, o, d] of [[-0.6, 1.2, 0.5, 0.7], [0.3, 0.3, 0.3, 0.5], [y1 + 0.4, 0.34, 0.24, 0.36], [y1 + 0.75, 0.22, 0.4, 0.5]]) S.block(x, y + h / 2, z - 0.2, w + o, h, (w < 5 ? 2.8 : 0.6) + d, 0, [0.2, 0.175, 0.155], { glow: true, jit: 0.1 }); }
  // the round foot: a rim that has run over, and arches with candles in them
  S.add(turned([[R - 0.9, foot], [R - 0.9, y1 - 1.6], [R, y1 - 1.3], [R + 0.25, y1 - 1.1], [R + 0.25, y1 - 0.8], [R + 0.7, y1 - 0.45], [R + 0.7, y1 - 0.1], [R - 1.5, y1 + 0.05], [4, y1 + 0.1]], 48), [0, 0, cz], { tone: 0.42, jit: 0 }); ledge(R + 0.62, y1 - 0.02, 0, { drip: 2.6, many: 70, small: 46, deep: 1.4, groups: 9, stone: false });
  for (let i = -6; i <= 6; i++) { const a = i * 0.24, at = (q, b = a) => [sin(b) * q, cz + cos(b) * q]; { const [x, z] = at(R - 0.42); for (let y = foot, j = 0; y < y1 - 2; y += 0.72, j++) S.block(x, y + 0.36, z, 1.0 + (j % 2 ? 0.12 : -0.06), 0.7, 0.8, a, 0.56, { b: 0.04, jit: 0.2 }); S.block(x, y1 - 1.9, z, 1.4, 0.3, 1.0, a, 0.7); }
    if (i < 6) { const b = a + 0.12, [x, z] = at(R - 0.55, b), y = y1 - 5.4; S.add(new T.TorusGeometry(0.98, 0.17, 6, 14, PI), [x, y1 - 3.2, z], { r: [0, b, 0], tone: [0.7, 0.5, 0.32], glow: true }); S.block(...[at(R - 0.8, b)].map(([p, q]) => [p, y1 - 3.8, q])[0], 1.9, 3.4, 0.1, b, [0.62, 0.3, 0.12], { glow: true, fade: (h) => exp(-max(0, h - y) / 1.1), jit: 0 }); for (let j = 0; y - j * 0.72 > foot; j++) for (const q of [-0.5, 0.5]) { const [p, l] = at(R - 0.62, b + (q * 1.05) / R); S.block(p, y - 0.36 - j * 0.72, l, 1.04, 0.7, 0.5, b, 0.46, { b: 0.04, jit: 0.24 }); } S.block(x, y + 0.05, z, 2.1, 0.22, 1.0, b, 0.75);
      for (let j = 0; j < 4; j++) { const [p, l] = at(R - 0.3, b + X.R(-0.05, 0.05)); X.candle(p, y + 0.15, l, X.R(0.1, 0.17), X.R(0.4, 1.3), { flow: j < 2 }); } const [p, l] = at(R - 0.05, b); X.run(p, y + 0.16, l, [sin(b), cos(b)], 1.5, [[-0.45, 0.7, 0.07], [X.R(-0.2, 0.2), X.R(1.1, 2.4), 0.1], [0.45, 0.9, 0.07]], { deep: 0.5, h: 0.2, join: 0.6, cap: 1.2, wide: 0.13 }); } }
  boulder(S, [0, -17, cz], [24, 19, 13], 77, [0.4, 0.42, 0.46]);
  for (const [v, y] of [[520, 18.4], [560, 15.2]]) c.slack([-10.6, 7.2 - (v - 680) * (44 / F), -23.0], [-15.6, y + 0.8, cz + 1.2], 3.0, 0.1);
}
function beyond(c, S, X) {
  tower(c, S, X); mist(c, 1288, 700, 45, 760, 330, 0x8c7262, 0.24, 7, 6);
  // candlelight in the smoke behind the bars and round the foot of the tower, and cloud under the terraces
  mist(c, 1288, 640, 74.8, 1250, 400, 0x9a7658, 0.62, 7, -45); mist(c, 1288, 470, 104, 900, 620, 0x7a583e, 0.4, 5, -45); mist(c, 1430, 420, 104, 300, 320, 0x4c5566, 0.32, 6); mist(c, 1288, 645, 60, 260, 170, 0xa58360, 0.5, 7, -30); mist(c, 1120, 440, 104, 340, 280, 0x4a5466, 0.32, 6);
  for (const u of [398, 2178]) mist(c, u, 830, 31.5, 230, 620, 0x3f4857, 1, 6, 6);
  // sparks over the tower
  { const R = rng(63), P = []; for (let i = 0; i < 64; i++) { const u = 1288 + (R(1) < 0.5 ? -1 : 1) * R(30, 230), v = R(120, 560), o = R(62, 80), [x, z] = c.at.away(u, o); P.push(x, c.at.height(x, z, v), z); } for (let i = 0; i < 22; i++) { const h = R(0.4, 2.6), a = R(TAU), q = 0.12 + 0.16 * h * R(1); P.push(sin(a) * q, 1.7 + h, cos(a) * q); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); const m = (sparks ??= own(new T.PointsMaterial({ color: new T.Color(1.05, 0.4, 0.1), size: 1.25, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.8, depthWrite: false }))), o = new T.Points(g, m); o.name = 'sparks'; c.w.g.add(o); }
  for (const [u, v, off, w, h, a] of [[60, 1250, 30, 900, 560, 0.42], [250, 1420, 17.5, 620, 300, 0.2], [120, 900, 95, 700, 520, 0.4], [2520, 1230, 30, 900, 560, 0.42], [2230, 1400, 17.5, 640, 340, 0.3], [2480, 860, 95, 800, 560, 0.45], [2350, 260, 130, 900, 380, 0.24]]) mist(c, u, v, off, w, h, off > 100 ? (v < 400 ? 0x2c4258 : 0x3d4b60) : v > 1300 || off < 40 ? 0x868b94 : 0x767f94, min(1, a * 1.7), 6, off < 40 ? 8 : undefined);
  mist(c, 2240, 230, 140, 1300, 620, 0x3a5468, 0.6, 5); for (const [u, v, w, h, k, a] of [[1860, 120, 460, 300, 0x44546c, 0.34], [1846, 184, 220, 150, 0x66708a, 0.24], [1874, 232, 210, 110, 0x7a665f, 0.24]]) mist(c, u, v, 139, w, h, k, a, 5); mist(c, 250, 170, 140, 1300, 700, 0x2a3a50, 0.7, 5);
  for (const [u, v, w, h, k, a] of [[2330, 262, 760, 200, 0x66747f, 0.62], [2560, 330, 460, 240, 0x647282, 0.7], [230, 170, 760, 200, 0x4c5866, 0.4], [60, 330, 420, 200, 0x465260, 0.45], [2500, 780, 420, 260, 0x76829a, 0.9], [2440, 700, 300, 160, 0x5f6c80, 0.8], [2540, 660, 300, 150, 0x6c788c, 0.7], [2430, 900, 380, 220, 0x69768a, 0.9], [60, 720, 420, 220, 0x5c6b80, 0.7], [60, 1040, 520, 260, 0x808a98, 0.95], [2540, 1060, 420, 240, 0x808a98, 0.8]]) cloud(c, u, v, 128, w, h, k, a);
  // candlelight at the head of the stairs in the aisles
  for (const u of [860, 1716]) mist(c, u, 700, 47, 130, 190, 0xb07a4a, 0.75, 6, 6); for (const u of [648, 1928]) { mist(c, u, 740, 38.5, 170, 420, 0x4c5058, 0.9, 6, 6); };
for (const [u, v, w, h, a, t] of [[1336, 22, 240, 250, 0.17, 0.3], [1384, 172, 150, 220, 0.12, 0.62], [1430, 340, 250, 190, 0.15, 0.3]]) wisp(c, u, v, 82, w, h, a, t);
}

/* ---------- candles and wax, at their painted pixels ---------- */
// column, row of the foot, row of the rim, half its width in pixels, the floor it stands on
const LIT = [
  // left: behind the front rail, on the rail, on the kerb behind the balusters
  [633, 1140, 1099, 11.7, 0], [651, 1140, 1127, 6, 0], [663, 1132, 1112, 7, 0], [672, 1100, 1057, 8, 0], [687, 1115, 1103, 5, 0], [694, 1100, 1057, 9, 0], [712, 1095, 1073, 7, 0],
  [418, 1002, 988, 4, 1.93], [433, 1002, 991, 4, 1.93], [455, 1002, 990, 3.5, 1.93], [724, 1170, 1125, 12, 1.62], [763, 1171, 1147, 9, 1.62], [791, 1170, 1155, 7, 1.62], [780, 1250, 1221, 8, 0.42], [825, 1251, 1213, 10, 0.42], [868, 1251, 1221, 12, 0.42],
  [1015, 1290, 1227, 12, 0], [1006, 1327, 1272, 12, 0], [1047, 1307, 1259, 10, 0], [981, 1367, 1328, 12, 0],
  // the terrace
  [396, 1006, 978, 8, SIDE], [372, 1064, 1038, 6, SIDE], [404, 1064, 1030, 7, SIDE], [430, 1064, 1036, 6, SIDE], [458, 1064, 1033, 7, SIDE], [484, 1064, 1039, 6, SIDE], [545, 949, 926, 5, SIDE], [561, 949, 907, 6.5, SIDE], [575, 944, 922, 5, SIDE], [639, 914, 897, 4, SIDE], [646, 912, 902, 3, SIDE], [663, 910, 900, 4, SIDE], [737, 945, 935, 5, SIDE], [754, 945, 919, 6, SIDE], [700, 882, 865, 3, SIDE], [708, 880, 870, 4, SIDE], [742, 866, 851, 4, SIDE],
  // round the pier, on the steps, before the wall
  [829, 982, 953, 5, 0], [812, 972, 950, 4, 0], [845, 985, 962, 4.5, 0], [860, 984, 944, 4, 0], [902, 966, 950, 3.5, 0], [883, 978, 962, 4, 0], [858, 976, 949, 5, 0], [867, 970, 930, 5, 0], [874, 968, 926, 5, 0], [880, 974, 943, 5.5, 0], [891, 962, 945, 4, 0], [948, 903, 882, 3.5, 0], [959, 902, 879, 4, 0], [977, 903, 896, 3, 0], [1082, 914, 905, 4, 0], [1098, 915, 886, 5, 0], [1113, 915, 878, 5, 0], [1110, 921, 909, 5, 0],
  [1155, 888, 857, 4, 0.55], [1165, 851, 843, 4, STEP], [1163, 886, 877, 3, 0.55], [1172, 851, 846, 2.5, STEP],
  // right
  [1560, 1300, 1222, 12, 0], [1530, 1302, 1255, 10, 0], [1569, 1345, 1283, 12.5, 0], [1597, 1389, 1327, 13, 0], [1854, 1171, 1111, 12, 1.62], [1822, 1170, 1146, 7.5, 1.62], [1802, 1170, 1149, 8, 1.62], [1771, 1171, 1164, 6, 1.62], [1709, 1250, 1216, 9, 0.42], [1751, 1250, 1224, 8, 0.42],
  [1836, 1099, 1074, 7.5, 0], [1861, 1093, 1075, 5, 0], [1876, 1096, 1055, 9, 0], [1895, 1099, 1067, 7, 0], [1919, 1130, 1092, 9, 0], [1695, 964, 945, 4.5, 0], [1708, 953, 933, 6, 0], [1707, 975, 952, 5, 0], [1757, 975, 948, 5, 0], [1820, 947, 922, 6, SIDE], [1829, 947, 938, 4, SIDE], [1841, 947, 936, 4.5, SIDE],
  [1662, 916, 900, 5, 0], [1682, 916, 898, 4, 0], [1582, 902, 887, 3, 0], [1612, 900, 886, 5, 0], [1629, 907, 885, 5, 0], [1465, 903, 880, 4, 0], [1464, 919, 902, 4, 0], [1479, 908, 892, 4, 0], [1493, 912, 900, 4, 0], [1424, 920, 905, 4, 0], [1407, 877, 861, 3, 0.8], [1419, 874, 856, 4, 0.8], [1412, 849, 839, 5, STEP],
  [1931, 904, 890, 4.5, SIDE], [1934, 920, 905, 5, SIDE], [1834, 864, 854, 3, SIDE], [1999, 940, 923, 4, SIDE], [2014, 946, 906, 6.5, SIDE], [2029, 950, 929, 6, SIDE], [2183, 1010, 977, 8, SIDE], [2128, 1002, 996, 4, 1.93], [2147, 1002, 992, 4, 1.93], [2117, 1064, 1038, 5, SIDE], [2089, 1064, 1045, 7, SIDE], [2204, 1064, 1044, 4, SIDE],
];
// the same, on something whose foot is hidden: column, rim, half width, how far from the eye, the height it stands at
const HIGH = [
  ...[[1033, 775], [1039, 778], [1050, 783], [1067, 788], [1072, 788], [1092, 787], [1122, 784], [1157, 777], [1164, 782], [1177, 782], [1181, 783]].map(([u, v]) => [u, v, 3.4, 42.45, 2.87]), ...[[1028, 803], [1034, 800], [1042, 799], [1055, 797], [1061, 799], [1093, 795], [1107, 802]].map(([u, v]) => [u, v, 3.8, 38.15, 2.9]),
  ...[[1395, 777], [1412, 781], [1482, 786], [1498, 785], [1526, 783], [1540, 785], [1544, 781]].map(([u, v]) => [u, v, 3.4, 42.45, 2.87]), ...[[1497, 804], [1509, 802], [1534, 799], [1520, 803]].map(([u, v]) => [u, v, 3.8, 38.15, 2.9]), [1584, 833, 4, 37.75, 1.62], [948, 797, 3, 39.6, 2.7], [955, 784, 3, 39.6, 2.7], [964, 785, 3, 39.6, 2.7], [1612, 786, 3, 39.6, 2.7], [1619, 784, 3, 39.6, 2.7], [1628, 795, 3, 39.6, 2.7],
  // on the rails of the aisles, on the wall, and on the gallery
  [661, 817, 4.5, 33.4, 2.8], [674, 817, 4.5, 34.1, 2.8], [736, 797, 4, 37.9, 2.8], [752, 795, 4, 39, 2.8], [758, 795, 4, 39.5, 2.8], [1901, 813, 4, 34.1, 2.8], [1914, 810, 5, 33.4, 2.8], [1928, 818, 4, 32.7, 2.8], [1818, 795, 4, 39.5, 2.8], [1831, 793, 4, 38.5, 2.8],
  [128, 350, 10.5, 18.0, 12.04], [153, 331, 12.5, 18.4, 12.04], [190, 362, 10.5, 19.1, 12.04], [2388, 357, 10.5, 19.0, 12.04], [2416, 327, 12.5, 18.5, 12.04], [2452, 337, 11, 17.9, 12.04], [2228, 407, 8, 22.2, 12.04],
];
// over an edge: middle column, how far from the eye, the height of the edge, which way it hangs, how wide, and its spikes [column, row where it ends, thickness]
const FLOW = [
  // before the gate
  ['hallFlowRailA', 1070, 37.95, 2.9, 0.7, 1.12], ['hallFlowIcicles', 1064, 37.66, 1.66, 0.72, 1.3], ['hallFlowIcicles', 970, 37.66, 1.66, 0.5, 0.6], ['hallFlowRailB', 1508, 37.95, 2.9, 0.68, 1.1], ['hallFlowIcicles', 1586, 37.66, 1.66, 0.75, 1.05], ['hallFlowIcicles', 1490, 37.66, 1.66, 0.5, 0.6],
  ['hallFlowRailB', 1172, 42.4, 2.88, 0.55, 0.6], ['hallFlowRailB', 1404, 42.4, 2.88, 0.55, 0.6], 
];

// a crown of candles on four chains. angles: where its candles stand, from the front to the right
const links = (S, a, b, sag, k, tone = [0.5, 0.36, 0.22]) => { const L = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) + sag, n = max(2, round(L / (k * 1.5))), g = new T.TorusGeometry(k * 0.5, k * 0.14, 5, 9).scale(0.7, 1.25, 1), up = new T.Vector3(0, 1, 0), at = (t) => new T.Vector3(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t); for (let i = 0; i < n; i++) { const p = at((i + 0.5) / n), d = at((i + 1) / n).sub(at(i / n)).normalize(), q = g.clone(); q.rotateY(i % 2 ? H : 0.3); q.applyQuaternion(new T.Quaternion().setFromUnitVectors(up, d)); S.add(q, [p.x, p.y, p.z], { tone, size: 1 }); } };
function crown(c, S, X, [x, y, z], R, cap, up, { at = [-1.5, -0.72, 0.18, 0.98, 1.42, 2.45, 3.19, 3.9], k = 1, cone = false, main = 0.32, thin = 0.17, turn = 0.4, arms = 4 } = {}) {
  const I = cone ? [0.46, 0.32, 0.21] : [0.27, 0.2, 0.145], t = (cone ? 0.4 : 0.46) * k, W = (cone ? 0.6 : 0.09) * k; S.add(turned([[R - W * 0.35, 0.02 * k], [R, 0], [R + 0.05 * k, 0.05 * k], [R, 0.1 * k], [R, t - 0.08 * k], [R + 0.05 * k, t - 0.04 * k], [R, t], [R - 0.1 * k, t], [R - 0.12 * k, 0.05 * k]], 44), [x, y, z], { tone: I, jit: 0, size: 1.5 }); if (!cone) S.add(new T.CylinderGeometry(R - 0.14 * k, R - 0.14 * k, t, 44, 1, true).scale(-1, 1, 1), [x, y + t / 2, z], { tone: [0.27, 0.185, 0.09], glow: true, jit: 0 }); S.add(new T.RingGeometry(R - W, R, 44).rotateX(H), [x, y, z], { tone: cone ? [0.6, 0.4, 0.22] : [0.42, 0.29, 0.17], jit: 0 });
  if (cone) S.add(turned([[0, -0.62 * k], [0.09 * k, -0.52 * k], [0.03 * k, -0.42 * k], [0.13 * k, -0.34 * k], [R * 0.4, -0.2 * k], [R - 0.03, 0]], 24), [x, y, z], { tone: [0.36, 0.26, 0.17], jit: 0 });
  else for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.3; S.add(new T.SphereGeometry(0.05 * k, 6, 5), [x + sin(a) * R, y + t * 0.5, z + cos(a) * R], { tone: BRONZE }); }
  for (const a of at) { const q = R + (cone ? -0.08 : 0.08) * k, X0 = x + sin(a) * q, Z0 = z + cos(a) * q; S.add(turned([[0, -0.58], [0.04, -0.5], [0.025, -0.4], [0.06, -0.34], [0.085, 0.3], [0.13, 0.36], [0.3, 0.42], [0.31, 0.46], [0, 0.47]].map(([r, h]) => [r * k * (cone ? 0.7 : 1), cone ? h * 0.4 + 0.1 : h * k]), 10), [X0, y, Z0], { tone: I }); X.candle(X0, y + (cone ? 0.2 : 0.46) * k, Z0, (cone ? 0.1 : 0.138) * k, (cone ? 0.24 : X.R(0.4, 0.68)) * k, { flow: !cone, cool: 0.6 }); }
  S.add(turned((cone ? [[0, 0], [0.32, 0], [0.38, 0.05], [0.38, 0.25], [0.33, 0.3], [0.1, 0.34], [0, 0.38]] : [[0.3, 0.02], [0.38, 0], [0.4, 0.03], [0.4, 0.3], [0.38, 0.34], [0.06, 0.36], [0, 0.36]]).map(([r, h]) => [r * k * (cone ? 0.55 : 1), h * k]), 18), [x, cap, z], { tone: cone ? [0.3, 0.22, 0.15] : [0.36, 0.26, 0.17] });
  for (let i = 0; i < arms; i++) { const a = turn + (i / arms) * TAU; links(S, [x + sin(a) * R * 0.97, y + t, z + cos(a) * R * 0.97], [x + sin(a) * 0.28 * k, cap, z + cos(a) * 0.28 * k], 0, thin, cone ? [0.42, 0.29, 0.18] : [0.6, 0.4, 0.24]); } links(S, [x, cap + 0.36 * k, z], [x, up, z], 0, main, [0.24, 0.19, 0.15]);
}

function candles(c, S, X) {
  const { at } = c, F = at.f, floor = (u, v, y) => { const [x, z] = at.floor(u, v, y); return [x, z, (20.44 - z) / F]; };
  for (const [u, foot, top, r, y] of LIT) { if (y > 1.95) continue; const [x, z, m] = floor(u, foot, y); X.candle(x, y, z - r * m * 0.8, r * m, max(0.1, (foot - top) * m)); }
  for (const [u, top, r, Z, y] of HIGH) { if (Z === 38.15 || y === 2.8) continue; const m = Z / F, x = (u - 1288) * m; X.candle(x, y, 20.44 - Z, r * m, max(0.12, 7.2 - (top - 680) * m - y)); }
  const flow = (kind, x, y, z, k, wide = k, turn = 0) => c.put(kind, x - sin(turn) * 0.225 * k, z - cos(turn) * 0.225 * k, turn, k, y - c.base, wide);
  for (const [kind, u, Z, y, k, wide, turn = 0] of FLOW) { flow(kind, ((u - 1288) * Z) / F, y, 20.44 - Z, k, wide, turn); if (kind === 'hallFlowIcicles') X.run(((u - 1288) * Z) / F, y + 0.03, 20.44 - Z, [sin(turn), cos(turn)], 1.5 * wide, [[-0.4 * wide, 0.3, 0.04], [0.3 * wide, 0.36, 0.05]], { deep: 0.42 * min(1, wide), h: 0.14 }); }
  // Wax over the front: [column, how far from the eye, height, width, spikes]. It leaves the edge as one sheet and tears into spikes
  const FALL = [
    [762, 12.86, 1.63, 0.95, [[-0.36, 0.34, 0.05], [-0.2, 0.62, 0.05], [0.02, 1.3, 0.085], [0.17, 0.5, 0.05], [0.34, 0.42, 0.045]]], [752, 12.4, 0.45, 1.36, [[-0.5, 0.45, 0.05], [-0.32, 0.95, 0.06], [-0.05, 2.0, 0.085], [0.14, 1.0, 0.07], [0.36, 0.75, 0.05], [0.52, 0.4, 0.04]]],
    [1832, 12.86, 1.63, 0.95, [[-0.38, 0.3, 0.045], [-0.2, 0.42, 0.05], [0.06, 1.3, 0.085], [0.22, 0.6, 0.05], [0.38, 0.45, 0.045]]], [1836, 12.4, 0.45, 1.36, [[-0.52, 0.4, 0.045], [-0.34, 0.9, 0.06], [0.03, 1.7, 0.085], [0.2, 0.75, 0.06], [0.42, 0.95, 0.06]]],
    [436, 18.7, 1.93, 0.8, [[-0.28, 0.4, 0.05], [-0.08, 0.72, 0.06], [0.14, 0.4, 0.05], [0.3, 0.6, 0.05]]], [378, 17.96, 0.72, 2.3, [[-0.95, 0.6, 0.06], [-0.72, 1.25, 0.075], [-0.42, 0.95, 0.07], [-0.12, 2.85, 0.11], [0.12, 1.6, 0.08], [0.5, 1.35, 0.075], [0.86, 0.95, 0.06]]],
    [2140, 18.7, 1.93, 0.8, [[-0.3, 0.55, 0.05], [-0.1, 0.42, 0.05], [0.1, 0.78, 0.06], [0.28, 0.4, 0.05]]], [2178, 17.96, 0.72, 2.3, [[-0.92, 0.7, 0.06], [-0.66, 1.35, 0.075], [-0.3, 1.0, 0.07], [0.12, 2.95, 0.11], [0.34, 1.5, 0.08], [0.7, 1.3, 0.075], [0.95, 0.6, 0.05]]],
    ...[1070, 1572].map((u, i) => [u, 37.6, 2.92, 1.9, [[-0.72, 1.0, 0.09], [-0.4, 1.7, 0.11], [i ? 0.2 : -0.05, 2.4, 0.13], [0.36, 1.5, 0.1], [0.72, 1.1, 0.09]]]),
    ...[690, 1886].map((u) => [u, 28.55, 12.42, 1.7, [[-0.65, 0.7, 0.07], [-0.35, 0.45, 0.06], [0.05, 0.95, 0.08], [0.4, 0.5, 0.06], [0.68, 0.8, 0.07]]]),
  ]; for (const [u, Z, y, W, spikes] of FALL) X.run(((u - 1288) * Z) / F, y, 20.44 - Z, [0, 1], W, spikes, { deep: 0.4, out: 0.09, h: y > 1.5 ? 0.14 : 0.075, skin: 0.06, wide: 0.085, join: 0.62, cap: 1.3 });
  X.run(3.66, 1.25, 9.75, [-1, 0], 1.25, [[-0.42, 0.36, 0.05], [-0.18, 0.5, 0.06], [0.1, 0.62, 0.06], [0.4, 0.34, 0.05]], { deep: 0.42, out: 0.07, skin: 0.07, h: 0.07, wide: 0.12, join: 0.7, cap: 1 });
  // what has run over the wall, and over the corner of the front, whose edges do not face the eye
  for (const s of SIDES) {
    const U = (u) => (s < 0 ? u : 2576 - u), n = atan2(s * 0.703, 0.711), side = -s * H;
    X.run(s * 17.3, 12.06, 2.5, [-s, 0], 2.2, [[-0.95, 0.5, 0.06], [-0.7, 1.15, 0.075], [-0.4, 0.8, 0.07], [-0.12, 1.5, 0.085], [0.14, 2.6, 0.11], [0.38, 1.3, 0.08], [0.66, 1.0, 0.07], [0.92, 0.6, 0.05]].map(([a, ...q]) => [-s * a, ...q]), { h: 0.2, deep: 0.75, out: 0.12, skin: 0.09, wide: 0.1, join: 0.6, cap: 1.3 });
    X.run(s * 9.72, 0.47, 5.72, [s * 0.703, 0.711], 1.35, [[-0.5, 0.7, 0.06], [-0.3, 1.5, 0.08], [-0.05, 2.35, 0.105], [0.2, 1.3, 0.08], [0.42, 0.9, 0.06]], { h: 0.06, deep: 0.62, out: 0.12, skin: 0.09, wide: 0.1, join: 0.62, cap: 1.4 }); X.run(s * 9.5, 1.62, 5.45, [s * 0.703, 0.711], 0.75, [[-0.22, 0.6, 0.05], [0, 1.15, 0.07], [0.2, 0.5, 0.05]], { h: 0.07, deep: 0.4, out: 0.1, skin: 0.07, wide: 0.09, join: 0.7, cap: 1.2 });
    X.run(s * 20.05, 0.76, 1.05, [s * 0.479, 0.878], 1.5, [[-0.55, 0.9, 0.06], [-0.3, 1.7, 0.085], [0, 3.2, 0.115], [0.28, 2.0, 0.09], [0.55, 0.8, 0.06]], { h: 0.05, deep: 0.8, out: 0.12, skin: 0.09, wide: 0.1, join: 0.6, cap: 1.5 }); X.run(s * 20.7, 1.96, 0.1, [s * 0.783, 0.62], 0.9, [[-0.25, 0.7, 0.06], [0.05, 1.15, 0.07], [0.3, 0.6, 0.05]], { h: 0.07, deep: 0.4, out: 0.1, skin: 0.07, wide: 0.09, join: 0.7, cap: 1.2 });
    // on the rails of the aisles, and along the gallery over the arcade
    for (const [z, k, q] of [[-13.2, 0.75, 'A'], [-18.4, 0.7, 'B']]) flow('hallFlowRail' + q, s * 18.02, 2.82, z, k, k, side);
    for (const [z, q] of [[-11.6, 'A'], [-14.4, 'B'], [-18.6, 'A'], [-21.4, 'B']]) flow('hallFlowRail' + q, s * 11.42, 13.42, z, 0.98, 0.9, side);
    // the pier that has disappeared under its wax
    const Q = (P, i = 0) => X.strand(P.map(([u, v, , Z]) => { const m = Z / F; return [(U(u) - 1288) * m, 7.2 - (v - 680) * m, 20.44 - Z]; }), (t) => { const i = min(P.length - 2, (t * (P.length - 1)) | 0), k = t * (P.length - 1) - i; return (P[i][2] + (P[i + 1][2] - P[i][2]) * k) * 0.0248; }, (t) => 0.14 + 0.08 * (i % 4) + 0.12 * t, 7);
    // wax by its painted outline, row by row: a tongue down from the capital, two legs round a gash, and a low mound
    { const skin = (O, seed, f0 = 1) => { const n = O.length - 1, at = (t) => { const q = min(n - 1e-6, t * n), i = q | 0, f = q - i, k = f * f * (3 - 2 * f); return O[i].map((v, j) => v + (O[i + 1][j] - v) * (j ? k : f)); };
      X.grid(n * 5, 30, (t, u) => { const [v, l, r, near] = at(t), a = u * TAU, Z = 28.5 - near, m = Z / F, w = ((r - l) / 2) * m, cx = (U((l + r) / 2) - 1288) * m, y = max(0.01, 7.2 - (v - 680) * m), q = v / 30 + seed, fold = f0 * (0.1 * sin(a * 3 + 2.4 * sin(q * 1.3)) + 0.09 * sin(a * 7 + 3 * sin(q * 0.8)) * sin(q * 1.7 + a) + 0.07 * sin(q * 5 + a * 2) + 0.05 * sin(a * 19 + 2 * sin(q * 0.9))), k = w * (1 + fold * 0.6); return [cx + sin(a) * k, y, 20.44 - Z - 0.2 + cos(a) * (min(k, 0.34) + near * 0.5 * (1 + fold)), 0.17 + 0.4 * max(-0.1, fold) + 0.06 * (near > 0.1 ? 1 : 0)]; }); };
      const sd = s * 2;
      // the tongue under the capital, torn open on its inner side
      skin([[696, 826, 838, 0], [708, 823, 838, 0.01], [724, 820, 831, 0.02], [742, 818, 833, 0.03], [762, 819, 840, 0.04], [782, 822, 843, 0.05], [800, 823, 837, 0.03], [818, 821, 831, 0]], sd, 0.9);
      // two legs, and the skin between them
      skin([[786, 812, 816, 0], [806, 811, 824, 0.02], [835, 809, 827, 0.05], [866, 807, 826, 0.08], [905, 803, 828, 0.18]], sd + 1, 1.0); skin([[806, 826, 836, 0], [830, 827, 843, 0.03], [852, 828, 846, 0.06], [880, 829, 846, 0.08], [908, 827, 852, 0.18]], sd + 2, 1.0); skin([[840, 822, 832, -0.12], [905, 820, 834, -0.04]], sd + 5);
      // and the skirt it ends in
      skin([[893, 805, 849, 0.1], [906, 801, 861, 0.24], [922, 799, 864, 0.34], [942, 798, 867, 0.42], [960, 793, 876, 0.52], [974, 782, 890, 0.7], [984, 768, 906, 0.9]], sd + 3, 1.3);
      for (const [i, [u0, v0, u1, v1, r]] of [[803, 902, 799, 966, 2.4], [811, 900, 808, 970, 2.0], [820, 904, 817, 974, 2.8], [829, 902, 828, 978, 2.0], [838, 904, 839, 974, 2.8], [846, 904, 850, 978, 2.2], [854, 908, 860, 968, 2.8], [861, 912, 869, 966, 2.0], [815, 838, 812, 905, 1.6], [821, 846, 823, 900, 1.5], [836, 846, 834, 902, 1.6], [842, 850, 845, 905, 1.6]].entries()) { const P = []; for (let j = 0; j <= 10; j++) { const t = j / 10, v = v0 + (v1 - v0) * t; P.push([u0 + (u1 - u0) * t + 1.5 * sin(t * 7 + i * 2.1), v, r * 0.8 * (0.45 + 0.5 * sin(t * PI) + 0.25 * sin(t * 11 + i)), 28.1 - (v > 900 ? 0.56 + 0.42 * t : 0.14)]); } Q(P, i % 4); } }
    { const m = 28.2 / F, x = (U(836) - 1288) * m, z = -7.7, r = s * 3; X.grid(7, 72, (t, u) => { const a = u * TAU, k = 0.36 + 0.95 * t ** 1.5 + 0.07 * sin(a * 9 + r) + 0.12 * t * sin(a * 6) + 0.075 * sin(a * 19 + r); return [x + sin(a) * k * 1.05, 0.6 * (1 - t) ** 1.3 + 0.12 * (1 - t) * sin(a * 3 + r) + 0.02, z + cos(a) * k * 0.8, 0.18 + 0.12 * sin(a * 7 + r)]; }); }
    // what ran on over the floor from there
    { const x = ((U(836) - 1288) * 28.2) / F; c.spill(x - s * 0.9, -6.5, 1.9); c.spill(x - s * 1.7, -7.0, 1.4); c.spill(x + s * 1.2, -7.4, 1.0, SIDE); }
    for (const [u, v, k, y] of [[725, 1104, 1.3, 0], [775, 1090, 0.9, 0], [1035, 1300, 0.95, 0], [1025, 1372, 0.75, 0], [1125, 922, 1.7, 0], [1068, 916, 1.1, 0], [965, 906, 1.2, 0], [562, 948, 1.1, SIDE], [650, 914, 1.0, SIDE], [748, 944, 1.0, SIDE], [704, 880, 0.8, SIDE], [1168, 889, 0.4, 0.55]]) { const [x, z] = floor(U(u), v, y); c.spill(x, z, k, y); }
    S.block(s * 11.7, 2.1, -19.2, 1.3, 1.16, 1.0, 0, 0.6);
    // the great crown over the front of the terrace, and the small ones in the arches
    { crown(c, S, X, [s < 0 ? -14.93 : 15.05, 9.84, 1.9], 1.74, s < 0 ? 13.0 : 13.15, 26, { thin: 0.135, main: 0.25, k: 0.9, at: [-1.5, -0.72, 0.18, 0.98, 1.42, 2.45, 3.19, 3.9, 4.45].map((a) => (s < 0 ? a : -a)) }); } crown(c, S, X, [s * 18.4, 6.72, 3.0], 0.46, 7.93, 9.95, { cone: true, k: 0.55, at: [-1.4, -0.3, 0.3, 1.4, 3], thin: 0.1, main: 0.17, turn: 1.57 }); crown(c, S, X, [s * 17, 7.15, -14.6], 0.58, 8.65, 11, { cone: true, k: 0.6, at: [-1.4, -0.2, 0.7, 2, 3.4], thin: 0.1, main: 0.16 }); c.slack([s * 13.4, 6.4, -15.4], [s * 13.4, 11.4, -15.4], 0, 0.1);
    // the chains from floor to floor
    c.slack([s * 11.5, -0.3, 3.8], [s * 18.5, s < 0 ? 0 : -1.1, s < 0 ? 4.8 : 1.7], s < 0 ? 3.55 : 3.4, 0.17); c.slack([s * 19.9, -0.3, 0.6], [s * 19.9, -2.6, 0.6], 0, 0.1); c.slack([s * 17.9, -2, 0.6], [s * 17.9, -3.4, 0.6], 0, 0.09);
    c.lamp(s * 11, 2.6, -11.5, 0.8); c.lamp(s * 15.5, 3, -13, 0.8);
  }
  { const list = c.w.halos, push = list.push; list.push = function (...m) { for (const h of m) if (abs(abs(h[0]) - 14.6) < 3 && h[1] > 1.5 && h[1] < 5.5 && h[2] > -9 && h[2] < 5 && h[3] < 1.4) h[3] *= 0.6; else if (h[1] > 6 && h[1] < 9 && h[2] < 4.5 && h[2] > 1.5 && abs(h[0]) > 17) h[3] *= 0.45; return push.apply(this, m); }; }
  for (const [u, v, top] of [[365, 1020, 838], [590, 946, 785], [2212, 1020, 838], [1990, 946, 785]]) { const { lamps, glints } = c.w, had = [lamps.length, glints.length], r = c.stand('lampCandelabra', u, v, { top, y: SIDE }); for (const l of [...lamps.slice(had[0]), ...glints.slice(had[1])]) { l[3] *= u === 2212 ? 0.1 : u === 365 ? 0.13 : 0.25; l[2] += 1; l[0] -= Math.sign(l[0]) * 0.7; } c.solid(r.x, r.z, 0.5); c.lamp(r.x, 3.2, r.z + 0.9, 0.1); }
}

/* ---------- the other rooms ---------- */
const lift = (c, y, f) => { c.base = y; f(); c.base = 0; };
// a bank of wax with candles standing in it
function bank(X, x, y, z, w, d, h, n, { yaw = 0, size = 0.16 } = {}) {
  const R = X.R, sd = R(TAU), p = (a, b) => [x + cos(yaw) * a + sin(yaw) * b, z - sin(yaw) * a + cos(yaw) * b], up = (q) => (1 - q * q) ** 0.7; X.grid(9, 54, (t, u) => { const a = u * TAU, k = t * (1 + 0.13 * sin(a * 3 + sd) * t + 0.07 * sin(a * 8 + sd) + 0.05 * sin(a * 19 + sd)), [X0, Z0] = p((sin(a) * k * w) / 2, (cos(a) * k * d) / 2); return [X0, y + h * (0.86 * up(min(1, t)) + 0.14 * (1 - t) ** 2) * (0.84 + 0.12 * sin(a * 4 + sd) + 0.1 * sin(a * 11 + t * 9)) + 0.02, Z0, 0.32 - 0.12 * t + 0.08 * sin(a * 11)]; });
  for (let i = 0; i < n; i++) { const a = R(TAU), t = sqrt(R()) * 0.86, [X0, Z0] = p((sin(a) * t * w) / 2, (cos(a) * t * d) / 2); X.candle(X0, y + h * up(t) * 0.92 - 0.05, Z0, size * R(0.7, 1.25), size * R(2, 6.5), { flow: R() < 0.4 }); }
}
function rooms(c, S, X) {
  const { P } = c, [walk, , , terrace, , , chapel, , , store, foot] = P;
  const edgesOf = (q) => S.edges.filter((e) => e.room === q), north = (q, k = 0.55) => edgesOf(q).filter((e) => -e.n[1] > k && e.L > 3), giant = (x, y, z, r, h) => { X.candle(x, y, z, r, h, { cool: 0.36 }); X.spill(x, y, z, r * 3.2, { spread: 5.6, n: 7, h: 0.2 }); c.solid(x, z, r * 1.3); }, some = (x, y, z, n, k = 1) => { for (let i = 0; i < n; i++) X.candle(x + X.R(-0.7, 0.7) * k, y, z + X.R(-0.5, 0.5) * k, X.R(0.09, 0.17) * k, X.R(0.3, 1.0) * k); X.spill(x, y, z, 1.1 * k, { spread: 5, n: 7 }); };
  // behind the bars: banks of wax where those who were counted left their candles, with a clear way up the middle
  lift(c, terrace.y, () => { for (const s of SIDES) { for (const [x, z, w, d, h, n] of [[5.6, -27.6, 4.4, 1.7, 1.3, 14], [9.9, -28.2, 4.6, 2.2, 1.8, 17], [15.6, -33.0, 3, 1.7, 1.4, 12]]) { bank(X, s * x, terrace.y, z, w * 1.15, d, h * 0.75, n, { size: 0.12 }); for (let i = 0; i < 4; i++) X.spill(s * x + X.R(-0.5, 0.5) * w, terrace.y, z + X.R(-0.4, 0.6) * d, 1.3, { n: 7, spread: 5 }); c.solid(s * x, z, w * 0.42); } c.put('lampCandelabra', s * 2.9, -33.2, 0, 1.3); c.solid(s * 2.9, -33.2, 0.5); c.put('hallTwin', s * 15, -34.6, 0, 0.95); some(s * 8.6, terrace.y, -33.8, 6, 0.8); S.post(s * 5.2, -33.3, { y: terrace.y, h: 1.2, w: 1.1, tone: 0.85 }); c.put('hallSoulSaint', s * 5.2, -33.3, 0, 1.0, terrace.y + 1.18 - c.base); some(s * 5.2, terrace.y, -32.4, 5, 0.8); c.solid(s * 5.2, -33.3, 0.9); } c.medal(0, -30.6, 2.7, 'seals'); });
  // the walk: one of the uncounted sits over the way with their hands folded, and a pair of great posts opens the bridge
  { const [x, z] = [walk.x, walk.z + 4.2]; for (const [y, h, r] of [[0, 0.28, 2.5], [0.28, 0.28, 2.0], [0.56, 0.26, 1.5]]) S.add(cyl(r, r + 0.05, h, 8), [x, y + h / 2, z], { r: [0, PI / 8, 0], tone: 0.8 }); S.post(x, z, { y: 0.8, h: 1.7, w: 1.2, tone: 0.85 }); S.add(turned([[0, 0], [0.35, 0.02], [0.7, 0.24], [0.84, 0.46], [0.88, 0.5], [0.78, 0.47], [0.3, 0.16], [0, 0.14]], 26), [x, 2.5, z], { tone: BRONZE }); for (let i = 0; i < 26; i++) { const a = X.R(TAU), t = X.R(0.55); S.add(cyl(0.11, 0.11, 0.03, 9), [x + sin(a) * t, 2.74 + t * 0.2 + X.R(0.1), z + cos(a) * t], { r: [X.R(-0.5, 0.5), 0, X.R(-0.5, 0.5)], tone: [0.9, 0.72, 0.4] }); } c.solid(x, z, 2.5); for (let i = 0; i < 9; i++) { const a = i * 0.698 + 0.2; X.candle(x + sin(a) * 1.75, 0.56, z + cos(a) * 1.75, X.R(0.1, 0.16), X.R(0.3, 0.9)); } X.spill(x, 0, z - 2.4, 1.8, { to: PI, spread: 2.6 });
    for (const s of SIDES) { S.post(s * 4.6, walk.z - 7.0, { h: 3.2, w: 1.0, tone: 0.85 }); c.put('hallSoulSaint', s * 4.6, walk.z - 7.0, 0, 0.86, 3.18); for (const a of [-0.55, 0.55]) X.candle(s * 4.6 + a * 0.7, 3.2, walk.z - 6.6, 0.07, 0.3); c.solid(s * 4.6, walk.z - 7, 0.9); c.put('hallLotus', s * 5.1, walk.z - 0.6, 0, 0.72); c.solid(s * 5.1, walk.z - 0.6, 1.2); giant(s * 4.4, 0, walk.z + 4.6, 0.3, 1.9); some(s * 5.4, 0, walk.z + 2.8, 4); } for (const [q, dz] of [[-1, 21.8], [1, 23.0]]) some(q * 3.0, 0, dz, 5, 0.8); c.medal(walk.x, walk.z - 1.2, 3.4, 'seals'); }
  // the chapel: a balance as tall as a house, with flame in one of its pans, before a wall of small altars
  lift(c, chapel.y, () => { const { x, y, z } = chapel; for (const e of north(chapel)) c.wall(e, [abs(e.n[0]) < 0.5 ? 'hallChapel' : 'hallBay'], { floor: false, wax: 0, v: 1.6 });
    const X0 = x, Z0 = z - 2.2; for (const [h0, h, r] of [[0, 0.3, 1.9], [0.3, 0.3, 1.4]]) S.add(cyl(r, r + 0.06, h, 8), [X0, y + h0 + h / 2, Z0], { r: [0, PI / 8, 0], tone: 0.85 }); S.add(turned([[0.7, 0], [0.75, 0.12], [0.4, 0.3], [0.26, 0.7], [0.32, 0.9], [0.2, 1.1], [0.16, 3.2], [0.26, 3.35], [0.16, 3.5], [0.13, 5.1], [0.3, 5.3], [0.3, 5.6], [0.12, 5.75], [0, 6.3]], 16), [X0, y + 0.6, Z0], { tone: BRONZE }); const tilt = -0.12, L = 2.7;
    S.block(X0, y + 6.05, Z0, 2 * L, 0.2, 0.22, 0, BRONZE, { roll: tilt }); S.add(new T.TorusGeometry(0.42, 0.06, 6, 20), [X0, y + 6.05, Z0], { tone: BRONZE }); for (const q of SIDES) { const px = X0 + q * L * cos(tilt), py = y + 6.05 + q * L * sin(tilt), by = py - 3.5; S.add(turned([[0, 0], [0.4, 0.05], [0.85, 0.24], [1.05, 0.46], [1.1, 0.5], [1.0, 0.48], [0.4, 0.14], [0, 0.1]], 24), [px, by, Z0], { tone: BRONZE }); for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; links(S, [px + sin(a) * 1.02, by + 0.48, Z0 + cos(a) * 1.02], [px, py - 0.1, Z0], 0, 0.13, BRONZE); } if (q > 0) for (let i = 0; i < 9; i++) { const a = X.R(TAU), t = X.R(0.7); X.candle(px + sin(a) * t, by + 0.16 + t * 0.2, Z0 + cos(a) * t, X.R(0.09, 0.16), X.R(0.4, 0.9)); } else for (let i = 0; i < 26; i++) { const a = X.R(TAU), t = X.R(0.75); S.add(cyl(0.13, 0.13, 0.035, 9), [px + sin(a) * t, by + 0.2 + t * 0.25 + X.R(0.12), Z0 + cos(a) * t], { r: [X.R(-0.5, 0.5), 0, X.R(-0.5, 0.5)], tone: [0.9, 0.72, 0.4] }); } }
    c.solid(X0, Z0, 1.9); c.lamp(X0 + 2, 3.4, Z0 + 1, 1.0); some(X0 - 2.6, y, Z0 + 0.6, 4); some(X0 + 2.6, y, Z0 + 0.2, 4); c.medal(x, z + 2, 3, 'runes');
    for (const [dx, dz] of [[-5.6, 0.6], [-5.2, 3.2], [5.4, 0.4]]) { c.put('hallRack', x + dx, z + dz, dx < 0 ? H : -H, 1.1); c.solid(x + dx, z + dz, 1.2); } giant(x - 4.2, y, z - 4.6, 0.34, 2.3); giant(x + 4.4, y, z - 4.4, 0.3, 1.8); });
  // the walls go on as ruins on the outer side, and their tops are broken
  for (const q of [chapel, store]) lift(c, q.y, () => { const o = Math.sign(q.x); for (const e of edgesOf(q)) if (e.n[0] * o > 0.5 && e.n[1] < 0.25 && e.n[1] > -0.56 && e.L > 4 && (abs(e.x) + 4) / (20.44 - e.z) < 0.86) c.wall(e, ['hallRuin'], { floor: false, wax: 0, v: 1.6, rails: false }); });
  for (const q of [chapel, store]) lift(c, q.y, () => { const top = q === store ? 13.6 : 13.05; for (const e of north(q)) { for (const u of [-0.5, 0.5]) { const [x, z] = e.at(u * e.L, 3.3); for (let i = 0; i < 9 - (u ? 2 : 0); i++) S.block(x, q.y + i * 1.1 + 0.55, z, 1.3, 1.08, 1.7 - i * 0.12, e.yaw, 0.62, { b: 0.07, jit: 0.18 }); }
    if (q === store) continue; ragged(S, e, q.y + top - 0.05, (x, z) => q.y + top + 1.7 + 0.9 * sin(x * 0.8 + 1) + 0.7 * sin(z * 1.5) + 0.3 * sin(x * 4), { h: 0.46, w: 0.82, d: 1.05, v: 1.6, tone: 0.62 }); } });
  for (const q of [chapel, store]) lift(c, q.y, () => { const s = Math.sign(q.x); for (const t of SIDES) some(q.x - s * 3.44 - s * t * 2.1, q.y, q.z + 5.3 - t * 1.37, 4, 0.8); }); for (const s of SIDES) boulder(S, [s * 26, -8.6, -11.5], [3.2, 4.2, 4.6], 121 + s, [0.5, 0.5, 0.52]);
  // the treasury: shelves of unburnt wicks to the ceiling that is gone, and the vat they are dipped in
  lift(c, store.y, () => { const { x, y, z } = store; for (const e of north(store)) c.bays(e, ['hallStack'], { want: 0.86, v: 1.0, sight: 12, ends: 'hallPier' }); c.cauldron(x, z - 1.6, 0.85); some(x - 2.6, y, z - 0.6, 4); some(x + 2.7, y, z - 0.9, 4);
    for (const [k, dx, dz, a, q, r] of [['hallDip', -4.6, -2.6, 0.7, 1.1, 1.2], ['hallDip', 4.4, -3.4, -0.6, 1.1, 1.2], ['hallSpool', 5.0, 0.4, 1.2, 0.9, 1.3], ['hallSpool', 5.3, 2.6, 1.7, 0.7, 1.1], ['hallTable', -5.3, 1.0, 1.4, 1, 1.3], ['hallBarrel', -4.6, 3.4, 0, 1.1, 0.6], ['hallBarrel', -5.6, 3.1, 1, 1.0, 0.6], ['hallBarrel', -3.7, 4.4, 2, 0.9, 0.5]]) { c.put(k, x + dx, z + dz, a, q); c.solid(x + dx, z + dz, r); } c.medal(x, z + 2.4, 2.6, 'gilt'); });
  // the ledges behind the doors: a box for alms, and what was left beside it
  for (const [i, q] of [[5, P[5]], [8, P[8]]]) lift(c, q.y, () => { const o = Math.sign(q.x), z = q.z + 1.7, x = q.x + o * 0.15; S.block(x, q.y + 0.14, z, 1.9, 0.28, 1.5, 0, 0.8); S.block(x, q.y + 0.85, z, 1.4, 1.15, 1.0, 0, 0.7); S.block(x, q.y + 1.5, z, 1.62, 0.2, 1.2, 0, 0.9); if (i === 5) { S.add(turned([[0, 0], [0.3, 0.02], [0.5, 0.2], [0.55, 0.32], [0.5, 0.3], [0, 0.12]], 20), [x, q.y + 1.6, z], { tone: BRONZE }); for (let j = 0; j < 14; j++) { const a = S.R(TAU), t = S.R(0.36); S.add(cyl(0.09, 0.09, 0.025, 8), [x + sin(a) * t, q.y + 1.78 + S.R(0.08), z + cos(a) * t], { r: [S.R(-0.4, 0.4), 0, S.R(-0.4, 0.4)], tone: [0.9, 0.72, 0.4] }); } } else c.put('hallCherub', x, z, -o * H, 0.9, 1.6); { const X1 = q.x + o * 1.5, z1 = q.z - 0.2; S.block(X1, q.y + 0.3, z1, 1.3, 0.6, 1.3, 0, 0.8); c.put('hallSoulSaint', X1, z1, -o * 0.35, 0.95, 0.6); c.solid(X1, z1, 0.7); some(X1 - o * 0.9, q.y, z1 + 0.8, 4, 0.8); c.lamp(X1 - o * 0.8, 1.4, z1 + 1, 0.5); } c.medal(q.x + o * 0.1, q.z - 2.7, 1.5, i === 5 ? 'seals' : 'gilt'); { const rim = [[-8.9, 21.0]]; for (const [z2, x2] of rim) { some(o * x2, q.y, z2, 5, 0.8); giant(o * (x2 - 0.7), q.y, z2 + (z2 < -5 ? 0.1 : 0.2), 0.2, z2 < -5 ? 1.5 : 1.1); } } some(x - o * 0.4, q.y + 1.6, z, 3, 0.55); some(x - o * 1.1, q.y, z + 0.6, 4, 0.8); c.solid(x, z, 1.1); });
  // the foot of the tower: an altar for the last coin, between flowers of bronze and candles taller than whoever brings it
  lift(c, foot.y, () => { const { x, y, z } = foot; c.put('hallAltar', x, z - 4.6, 0, 1.35); c.solid(x, z - 4.6, 2.3); X.spill(x, y, z - 3.6, 2.2, { to: 0, n: 9, spread: 2.8 }); for (const s of SIDES) { c.put('hallLotus', x + s * 5.6, z - 1.8, 0, 0.75); c.solid(x + s * 5.6, z - 1.8, 1.2); for (const [a, b, r, h] of [[3.0, -5.2, 0.36, 1.5], [3.8, -4.7, 0.3, 1.9], [4.6, -4.2, 0.3, 1.2], [5.6, 0.6, 0.36, 2.6], [5.5, 1.6, 0.28, 1.7]]) giant(x + s * a, y, z + b, r, h); some(x + s * 4.9, y, z + 3.4, 5); } c.medal(x, z + 0.6, 3.6, 'gilt'); });
}
