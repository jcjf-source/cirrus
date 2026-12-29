// The rotunda of the uncounted: three storeys of shelves for those nobody counted, and all of their lights in one lantern.
// After stages/11_uncounted_soul_court.jpg. Its thirteen painted piers stand where they are painted; the south side has fallen.
import { T, TAU, rng, box, cyl } from '../gfx.js';
import { paint, stone } from '../terrace_parts.js';
import { lit } from '../hall_floor.js';
import { blocksSight } from '../realm_stone.js';
import { propMat as kitMat } from '../props.js';
import { propMat } from '../realmprops.js';
import { NOISE } from '../fxkit.js';
import { H, SIDES, ASH, PALE, STEP } from '../hall_mason.js';

const { sin, cos, abs, max, min, hypot, atan2, sqrt, PI, round, floor } = Math, RAD = PI / 180;

/* ---------- where the piers stand ---------- */
// Degrees from north for the piers -6 to 6, on the ground and above it. The ring is a little longer than it is wide, and the storeys
// step in and out by a hand. low: how much lower everything lies at the north than at the sides
const RING = [
  { r: 15.8, c: 1.62, e: 1.07, low: 0.07, at: [-120.6, -98.9, -79.8, -61.8, -41.9, -21.1, 0.1, 21, 44.2, 63.9, 82.5, 100.4, 120.6] },
  { r: 15.98, c: 2.0, e: 1.06, low: 0.09, at: [-122.2, -99.2, -80.1, -61.8, -41.7, -21.1, 0.1, 21, 44.3, 63.8, 82.1, 100.7, 122.4] },
];
const pier = (storey, i) => { const q = RING[storey && 1], a = q.at[i + 6] * RAD; return { x: q.r * sin(a), z: q.c - q.r * q.e * cos(a), k: 1 - q.low * cos(a) }; };
// the bay between pier i and the next: its middle, which way it looks, how wide it is
const bay = (storey, i) => { const a = pier(storey, i), b = pier(storey, i + 1), dx = b.x - a.x, dz = b.z - a.z, L = hypot(dx, dz), n = [-dz / L, dx / L]; return { a, b, L, x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, k: (a.k + b.k) / 2, n, t: [dx / L, dz / L], yaw: atan2(n[0], n[1]), at(u, v) { return [this.x + this.t[0] * u + n[0] * v, this.z + this.t[1] * u + n[1] * v]; } }; };
const FLOORS = [0, 6.62, 13.72], CORNICE = 21.6; // of the three storeys
const DOORS = [-2, 1], FIRST = -6, LAST = 5, AISLE = 10.4;

export function plan(o) {
  const door = o.rect('The Uncounted Door', 0, 26, 12, 9, 1.4);
  // the floor ends at the benches; at the south, where the wall is down, at a balustrade
  const sides = []; for (let i = FIRST; i <= LAST; i++) { const b = bay(0, i), [x, z] = b.at(0, 0.12); sides.push([atan2(-b.n[0], -b.n[1]) / RAD, -(x * b.n[0] + z * b.n[1])]); }
  for (const a of [40, 20, 0, -20, -40]) sides.push([a, 17.2]);
  const court = o.poly('The Uncounted Soul', 0, 0, sides, { boss: true, enter: [0, 8.4] });
  o.path(door, court, 2.6);
  // the two ways out go through the wall. A room stands square to the way that leads to it: [sides, metres to each], and `far` from the wall
  const out = (i, far) => { const b = bay(0, i), [fx, fz] = b.at(0, 5), [x, z] = b.at(0, -far); return { turn: atan2(b.n[0], b.n[1]) / RAD, way: { from: { x: fx, z: fz }, to: { x, z } } }; };
  const L = out(DOORS[0], 18.6), R = out(DOORS[1], 23.2), to = ({ x, z }, a, far) => [x + sin(a * RAD) * far, z + cos(a * RAD) * far];
  const aisles = o.round('The Reading Aisles', L.way.to.x, L.way.to.z, 12, AISLE, { turn: L.turn }), yard = o.round('The Crane Yard', R.way.to.x, R.way.to.z, 10, 10.2, { turn: R.turn });
  o.path(court, aisles, 1.5, L.way); o.stairs(court, yard, 1.5, 4, { ...R.way, lead: 5.4 });
  const w = L.turn + 240, e = R.turn + 108, store = o.rect('The Store of Unnamed Lamps', ...to(L.way.to, w, AISLE + 14.5), 17, 17, 3, { turn: w }); o.path(aisles, store, 1.9);
  const loft = o.rect('The Hoisting Loft', ...to(R.way.to, e, 26), 17, 17, 3, { turn: e }); o.stairs(yard, loft, 3, 2);
  o.start = court; o.view = { room: court, clear: 14, pitch: 0.36, radius: 24, shot: { yh: 606, f: 1200, h: 9, at: [1288, 1075] } };
}

/* ---------- the floor ---------- */
const DARK = '#574c42', tone = (R, k, a = 1) => { const v = R(-9, 9); return `rgba(${(158 * k + v) | 0},${(149 * k + v) | 0},${(139 * k + v * 0.8) | 0},${a})`; };
const crack = (c, R, x, y, u, v, w) => { c.lineWidth = w; c.beginPath(); c.moveTo(x, y); for (let i = 1; i <= 5; i++) { const k = i / 5, d = hypot(u - x, v - y) * 0.08 * (i < 5); c.lineTo(x + (u - x) * k + R(-d, d), y + (v - y) * k + R(-d, d)); } c.stroke(); };
// clouds of tone at every size, for the face of worn stone. They close on themselves on every side
function clouds(seed, S, layers) {
  const R = rng(seed), sum = new Float32Array(S * S), sm = (t) => t * t * (3 - 2 * t);
  for (const [n, k] of layers) { const G = Array.from({ length: n * n }, () => R(-1, 1)), at = (i, j) => G[(j % n) * n + (i % n)]; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const X = (x / S) * n, Y = (y / S) * n, i = floor(X), j = floor(Y), f = sm(X - i), g = sm(Y - j); sum[y * S + x] += k * ((at(i, j) * (1 - f) + at(i + 1, j) * f) * (1 - g) + (at(i, j + 1) * (1 - f) + at(i + 1, j + 1) * f) * g); } }
  return sum;
}
let faces; const stoneFace = () => { if (faces) return faces; const S = 512, c = paint(S), d = c.createImageData(S, S), F = clouds(5407, S, [[8, 0.5], [21, 0.6], [57, 0.75], [140, 0.8], [256, 0.6]]); F.forEach((f, i) => { const v = 128 + 46 * f; d.data.set([v, v, v, 255], i * 4); }); c.putImageData(d, 0, 0); return (faces = c.canvas); };
function worn(c, R, W, Ht, blots, grains) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'overlay'; for (const [size, a] of [[W / 2, 0.34], [W / 6, 0.34]]) { c.globalAlpha = a; for (let x = 0; x < W; x += size) for (let y = 0; y < Ht; y += size) c.drawImage(stoneFace(), x, y, size, size); } c.globalAlpha = 1;
  c.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < blots; i++) { const x = R(W), y = R(Ht), r = R(0.02, 0.12) * W, light = R() < 0.36; for (const u of [x, x - W, x + W]) { const g = c.createRadialGradient(u, y, 0, u, y, r); const a = light ? R(0.03, 0.09) : R(0.05, 0.17); g.addColorStop(0, light ? `rgba(200,180,150,${a})` : `rgba(20,16,14,${a})`); g.addColorStop(1, light ? 'rgba(200,180,150,0)' : 'rgba(20,16,14,0)'); c.fillStyle = g; c.fillRect(u - r, y - r, 2 * r, 2 * r); } }
  for (let i = 0; i < grains; i++) { c.fillStyle = R() < 0.6 ? `rgba(24,18,15,${R(0.05, 0.24)})` : `rgba(210,192,160,${R(0.03, 0.13)})`; c.fillRect(R(W), R(Ht), R(1, 4), R(1, 3)); }
}
// one stone from r0 to r1 and from a0 to a1, a little out of true. p(r, a): where that is on the canvas
function flag(c, R, p, r0, r1, a0, a1, gap) {
  const mid = (r0 + r1) / 2, g = gap / mid, j = () => R(-0.022, 0.022), n = 4, P = [], q = [j(), j(), j(), j()];
  for (let i = 0; i <= n; i++) P.push(p(r1 - gap + q[0] * (1 - i / n) + q[1] * (i / n) - abs(q[2]) * 0.6, a0 + g + ((a1 - a0 - 2 * g) * i) / n)); const side = (a, from, to) => { for (const t of [0.25, 0.5, 0.75]) P.push(p(from + (to - from) * t, a)); }; side(a1 - g, r1 - gap, r0 + gap); for (let i = n; i >= 0; i--) P.push(p(r0 + gap + abs(q[3]) * 0.5, a0 + g + ((a1 - a0 - 2 * g) * i) / n)); side(a0 + g, r0 + gap, r1 - gap);
  c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = tone(R, R(0.82, 1.05)); c.fill(); c.fillStyle = R() < 0.5 ? `rgba(70,84,100,${R(0.13)})` : `rgba(120,84,48,${R(0.1)})`; c.fill(); c.save(); c.clip(); c.lineWidth = 4; c.strokeStyle = `rgba(206,186,152,${R(0.06, 0.16)})`; c.stroke();
  // its edge towards the lantern is lit, the other in shade
  const edge = (r, w, col) => { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); for (let i = 0; i <= n; i++) { const [x, y] = p(r, a0 + g + ((a1 - a0 - 2 * g) * i) / n); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }; edge(r0 + gap + 0.012, 4, `rgba(236,212,172,${R(0.16, 0.36)})`); edge(r1 - gap - 0.012, 3, `rgba(20,15,12,${R(0.15, 0.35)})`);
  if (R() < 0.42) { c.strokeStyle = 'rgba(40,32,27,.6)'; const A = p(r0, a0 + (a1 - a0) * R(0.2, 0.8)), B = p(r1, a0 + (a1 - a0) * R(0.2, 0.8)); crack(c, R, ...A, ...B, 2.5); } c.restore();
}
const course = (c, R, p, r0, r1, size, gap, from = 0, to = TAU) => { const n = max(1, round(((to - from) * (r0 + r1)) / 2 / size)), cut = [from]; for (let i = 1; i < n; i++) cut.push(from + ((i + R(-0.24, 0.24)) / n) * (to - from)); cut.push(to); for (let i = 0; i < n; i++) flag(c, R, p, r0, r1, cut[i], cut[i + 1], gap); };
// the ground between two rings, cut up at random until no piece is longer than `size`: no seam runs far
// q: the same ground with its lines drawn askew, more in the middle of it than at its edges
const askew = (p, r0, r1, A = TAU, e = 0) => (r, a) => { const m = min(1, max(0, (r - r0) / 0.7), max(0, (r1 - r) / 0.7)), n = e ? min(1, max(0, ((((a % A) + A) % A) - e) * 9), max(0, (A - e - (((a % A) + A) % A)) * 9)) : 1, b = a * 8; return p(r + m * (0.11 * sin(b * 2 + r * 1.3) + 0.06 * sin(b * 3 - r * 1.7 + 1)), a + (n * (0.13 * sin(r * 1.5 + b * 2) + 0.07 * sin(r * 1.9 - b * 3 + 2))) / r); };
function rubble(c, R, p, r0, r1, a0, a1, size, gap) {
  const w = (a1 - a0) * (r0 + r1) / 2, h = r1 - r0, big = max(w, h); if (big < size * R(0.75, 1.35)) return flag(c, R, p, r0, r1, a0, a1, gap);
  const t = R(0.36, 0.64); if (w > h * 1.05) { const m = a0 + (a1 - a0) * t; rubble(c, R, p, r0, r1, a0, m, size, gap); rubble(c, R, p, r0, r1, m, a1, size, gap); } else { const m = r0 + h * t; rubble(c, R, p, r0, m, a0, a1, size, gap); rubble(c, R, p, m, r1, a0, a1, size, gap); }
}
const WOOD = [0x4e3424, 0x6a4730];
const RUNES = [[[0, 0, 0, 1], [0, 1, 0.6, 0.7], [0, 0.6, 0.6, 0.3]], [[0, 0, 0, 1], [0, 1, 0.55, 0.75], [0.55, 0.75, 0, 0.5], [0, 0.5, 0.6, 0]], [[0, 0, 0, 1], [0, 1, 0.6, 0.6], [0.6, 0.6, 0.6, 0]], [[0, 0, 0.6, 1], [0.6, 0, 0, 1]], [[0, 0, 0, 1], [0.6, 0, 0.6, 1], [0, 0.7, 0.6, 0.35]], [[0.3, 0, 0.3, 1], [0, 0.65, 0.3, 1], [0.3, 1, 0.6, 0.65]], [[0, 1, 0.55, 0.75], [0.55, 0.75, 0, 0.3], [0, 0.3, 0.55, 0]], [[0, 0, 0, 1], [0, 0.8, 0.5, 0.5], [0.5, 0.5, 0, 0.2]], [[0, 0, 0, 1], [0.6, 0, 0.6, 1], [0, 1, 0.6, 0.5], [0, 0.5, 0.6, 1]], [[0.3, 0, 0.3, 1], [0, 0.3, 0.6, 0.7]]];
const DISC = 9.72, WIDE = 17.4;
// the round in the middle: flags between two rings, eight seals, and the names that were never read out
function middle(seed) {
  const S = 2048, k = S / 2 / DISC, c = paint(S), R = rng(seed), p = (r, a) => [S / 2 + sin(a) * r * k, S / 2 + cos(a) * r * k], ring = (r, w, col) => { c.lineWidth = w * k; c.strokeStyle = col; c.beginPath(); c.arc(S / 2, S / 2, r * k, 0, TAU); c.stroke(); };
  c.fillStyle = DARK; c.beginPath(); c.arc(S / 2, S / 2, S / 2 - 1, 0, TAU); c.fill();
  course(c, R, p, 0.02, 5.5, 5, 0.02); for (let i = 0; i < 16; i++) rubble(c, R, askew(p, 5.6, 8.48), 5.6, 8.48, (i / 16) * TAU, ((i + 1) / 16) * TAU, 0.92, 0.009); course(c, R, p, 9.2, 9.66, 1.2, 0.02);
  c.lineWidth = 0.6 * k; c.strokeStyle = '#91867a'; c.beginPath(); c.arc(S / 2, S / 2, 8.86 * k, 0, TAU); c.stroke(); for (const [r, w] of [[5.56, 0.025], [8.52, 0.035], [9.17, 0.03], [9.69, 0.03]]) { ring(r, w, 'rgba(34,27,23,.9)'); ring(r + w * 0.75, 0.025, 'rgba(206,180,138,.5)'); }
  const cut = (draw) => { for (const [d, w, col] of [[0, 0.034, 'rgba(42,33,27,.85)'], [0.022, 0.016, 'rgba(222,200,160,.5)']]) { c.lineWidth = w * k; c.strokeStyle = col; c.beginPath(); draw(d); c.stroke(); } };
  for (let i = 0; i < 92; i++) { const a = (i / 92) * TAU, g = RUNES[floor(R(RUNES.length))], z = i % 11 === 5; c.save(); c.translate(...p(8.86, a)); c.rotate(-a); c.scale(k, k); for (const [d, w, col] of [[0, 0.05, 'rgba(30,23,19,.9)'], [0.022, 0.016, 'rgba(222,200,160,.5)']]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); if (z) for (let q = 0; q < 4; q++) { const b = (q * PI) / 2; c.moveTo(d, d); c.arc(d + sin(b) * 0.1, d + cos(b) * 0.1, 0.06, 0, TAU); } else for (const [x, y, u, v] of g) { c.moveTo((x - 0.3) * 0.56 + d, (0.5 - y) * 0.46 + d); c.lineTo((u - 0.3) * 0.56 + d, (0.5 - v) * 0.46 + d); } c.stroke(); } c.restore(); }
  for (let i = 0; i < 8; i++) {
    const [x, y] = p(7.02, (i / 8) * TAU), arc = (r) => (d) => c.arc(x + d * k, y + d * k, r * k, 0, TAU); c.fillStyle = '#8f8474'; c.beginPath(); c.arc(x, y, 1.42 * k, 0, TAU); c.fill(); c.fillStyle = '#a89c88'; c.beginPath(); c.arc(x, y, 0.5 * k, 0, TAU); c.fill();
    for (const r of [1.4, 1.22, 0.86, 0.8, 0.5, 0.45]) cut(arc(r)); cut((d) => { for (let q = 0; q < 8; q++) { const a = (q / 8) * TAU; c.moveTo(x + (sin(a) * 0.86 + d) * k, y + (cos(a) * 0.86 + d) * k); c.lineTo(x + (sin(a) * 1.22 + d) * k, y + (cos(a) * 1.22 + d) * k); } });
    for (const f of [0, PI / 4]) cut((d) => { for (let q = 0; q <= 4; q++) { const a = f + (q / 4) * TAU, X = x + (sin(a) * 0.78 + d) * k, Y = y + (cos(a) * 0.78 + d) * k; q ? c.lineTo(X, Y) : c.moveTo(X, Y); } });
    c.fillStyle = 'rgba(20,14,12,.8)'; for (let q = 0; q < 4; q++) { const a = (q / 4) * TAU + (i / 8) * TAU, s = (r, b) => [x + sin(a + b) * r * k, y + cos(a + b) * r * k]; c.beginPath(); c.moveTo(...s(1.24, 0.08)); c.lineTo(...s(1.62, 0)); c.lineTo(...s(1.24, -0.08)); c.fill(); }
  }
  c.lineWidth = 0.46 * k; c.strokeStyle = 'rgba(206,190,164,.2)'; c.beginPath(); c.arc(S / 2, S / 2, 9.44 * k, 0, TAU); c.stroke(); // the kerb is paler
  worn(c, R, S, S, 260, 30000); return c;
}
// an eighth of what lies round it, laid out flat: across it goes round, down it goes in
function around(seed) {
  const c = paint(1536), cv = c.canvas; cv.height = 1100; const W = 1536, Ht = 1100, A = TAU / 8, kr = Ht / (WIDE - DISC), R = rng(seed), p = (r, a) => [(a / A) * W, (WIDE - r) * kr];
  c.fillStyle = DARK; c.fillRect(0, 0, W, Ht); const s = 0.36, at = (r) => s / r;
  // only the kerb is a ring of its own; what lies inside and outside it was laid as the stones came
  course(c, R, p, 13.68, 14.28, 1.25, 0.014); for (let i = 0; i < 4; i++) rubble(c, R, askew(p, 14.31, 17.4, A), 14.31, 17.4, (i / 4) * A, ((i + 1) / 4) * A, 1.05, 0.01);
  // between the strips: they run out from the round in the middle of the picture, so what lies between them goes over its edges
  const e = at(11.6); for (const off of [0, -A]) { const Q = rng(seed + 5), q = askew((r, a) => p(r, a + A / 2 + off), 9.74, 13.65, A, e); for (let i = 0; i < 4; i++) rubble(c, Q, q, 9.74, 13.65, e + (i / 4) * (A - 2 * e), e + ((i + 1) / 4) * (A - 2 * e), 1.05, 0.01); }
  // a strip of long stones runs out from the round to the kerb
  for (let r = DISC; r < 13.5; r += 1.25) for (const [a0, a1] of [[0, 1], [-1, 0]]) flag(c, R, (q, a) => p(q, A / 2 + a), r, min(13.62, r + 1.25), a0 * at(r + 0.6), a1 * at(r + 0.6), 0.03);
  for (const [r, w] of [[13.67, 0.018], [14.29, 0.018]]) { c.fillStyle = 'rgba(34,27,23,.9)'; c.fillRect(0, (WIDE - r - w / 2) * kr, W, w * kr); c.fillStyle = 'rgba(206,180,138,.4)'; c.fillRect(0, (WIDE - r - w / 2) * kr - 3, W, 3); }
  c.fillStyle = 'rgba(206,190,164,.2)'; c.fillRect(0, (WIDE - 14.27) * kr, W, 0.57 * kr);
  worn(c, R, W, Ht, 150, 26000); return c;
}
// the night leaves less of its light on the east side, and the feet of the walls keep their candlelight to themselves
const floorLook = (m) => { const was = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { was.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('{ vec4 cf = texture2D(candleField', 'outgoingLight *= 1. - .22 * smoothstep(3., 12., vCandle.x);\n{ vec4 cf = texture2D(candleField').replace('much * 1.00', 'much * .8'); }; m.customProgramCacheKey = () => 'uncounted floor'; return m; };
function paving(c, own) {
  const M = (canvas, key) => { const m = floorLook(lit(stone(canvas, 0.9, true), 'hall rings')); m.color.setRGB(0.9, 0.94, 0.935); own.push(m); return m; };
  const a = new T.Mesh(new T.CircleGeometry(DISC, 96).rotateX(-H), M(middle(911))); a.position.y = 0.024;
  // the canvas is seen from above with its lower edge to the south, as it lies
  const n = 144, pos = [], uv = [], ix = []; for (let i = 0; i <= n; i++) for (const r of [DISC, WIDE]) { const t = (i / n) * TAU; pos.push(sin(t) * r, 0, cos(t) * r); uv.push((i / n) * 8, r === WIDE ? 1 : 0); } for (let i = 0; i < n; i++) { const q = i * 2; ix.push(q, q + 1, q + 3, q, q + 3, q + 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); const b = new T.Mesh(g, M(around(912))); b.position.y = 0.016;
  // two kerbs stand a hand's breadth out of it, with the same stone on them as lies under them
  const kerb = (r0, r1, at, mat) => { const pos = [], nor = [], uv = [], ix = [], up = 0.085; for (let i = 0; i <= n; i++) { const t = (i / n) * TAU, S = sin(t), C = cos(t); for (const [r, y, h, o] of [[r0, 0, 0, -1], [r0 + 0.01, up - 0.02, 0.5, -1], [r0 + 0.04, up, 1, 0], [r1 - 0.04, up, 1, 0], [r1 - 0.01, up - 0.02, 0.5, 1], [r1, 0, 0, 1]]) { pos.push(S * r, y, C * r); const l = hypot(o, h || 0.15); nor.push((S * o) / l, (h || 0.15) / l, (C * o) / l); uv.push(...at(r, t, i / n)); } } for (let i = 0; i < n; i++) for (let k = 0; k < 5; k++) { const q = i * 6 + k; ix.push(q, q + 1, q + 7, q, q + 7, q + 6); } const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); G.setIndex(ix); const m = new T.Mesh(G, mat); m.castShadow = m.receiveShadow = true; c.add(m); };
  { const side = (m) => { const q = m.clone(); q.onBeforeCompile = m.onBeforeCompile; q.customProgramCacheKey = m.customProgramCacheKey; q.side = T.DoubleSide; q.polygonOffset = false; own.push(q); return q; }; kerb(9.2, 9.7, (r, t) => [0.5 + (sin(t) * r) / DISC / 2, 0.5 - (cos(t) * r) / DISC / 2], side(a.material)); kerb(13.69, 14.27, (r, t, k) => [k * 8, (r - DISC) / (WIDE - DISC)], side(b.material)); }
  for (const m of [a, b]) { m.receiveShadow = true; m.renderOrder = -1; c.add(m); }
}

export function build(c) {
  const [door, court, aisles, yard, store, loft] = c.P, { at, w, R } = c, own = [];
  const y = (f, k) => FLOORS[f] * k;
  c.ground((e, q, way) => {
    if (q === court) { if (e.z > 11.5 && abs(e.way) < 1.2) c.rail(e, { wax: 0.45 }); return; }
    if (e.bridge) { if (e.bridge.w > 1.5) c.rail(e, { wax: 0.4 }); return; }
    if (q === aisles) return; // it has walls of its own
    if (q === store) return shelved(c, e);
    if (q === yard) return walled(c, e);
    if (q === loft) return beamed(c, e, loft);
    c.rail(e, { wax: 0.45 });
  });
  paving(c, own);

  /* ---------- the ring ---------- */
  const doors = new Set(DOORS), open = 1; // the bay the wall has come down from, over the right-hand door
  for (let i = FIRST; i <= LAST + 1; i++) {
    const a = pier(0, i), u = pier(1, i), turn = (p, s) => { const l = i > FIRST ? bay(s, i - 1) : null, r = i <= LAST ? bay(s, i) : null, n = [0, 1].map((j) => (l?.n[j] ?? r.n[j]) + (r?.n[j] ?? l.n[j])); return atan2(n[0], n[1]); };
    c.put('hallSoulPier', (a.x + u.x) / 2, (a.z + u.z) / 2, turn(a, 0), a.k * (i ? 1 : 0.965)); blocksSight(w, a.x, a.z, 1.2, 20);
  }
  // seen from the eye, how far along the bay one looks for each metre into it
  const slant = (b, deep) => { const dx = b.x - at.eye.x, dz = b.z - at.eye.z, k = (dx * b.t[0] + dz * b.t[1]) / -(dx * b.n[0] + dz * b.n[1]); return max(-2.9, min(2.9, k * deep * 0.8)); };
  for (let i = FIRST; i <= LAST; i++) {
    const g = bay(0, i), u = bay(1, i), W = 5.6;
    c.put(doors.has(i) ? 'hallSoulDoor' : 'hallSoulArch', g.x, g.z, g.yaw, g.k, 0, g.L / W); if (!doors.has(i)) c.put('hallSoulShelf', ...g.at(slant(g, 1.5), -2.15), g.yaw, 0.8, 0.5, 0.8);
    blocksSight(w, g.x, g.z, 2.6, 20); blocksSight(w, ...g.at(0, -2.6), 3.2, 20);
    for (const f of [1, 2]) {
      if (i === open) continue; const k = f === 2 ? u.k * 1.05 : u.k, Y = y(f, u.k);
      c.put('hallSoulBay', u.x, u.z, u.yaw, k, Y, u.L / W);
      c.put('hallSoulShelf', ...u.at(slant(u, 2.5), -3.55), u.yaw, k, Y, k);
      if (i >= -2 && i <= 1 && f === 1 || f === 2 && (i === -2 || i === 0)) c.put('hallSoulSaint', ...u.at(f === 2 && !i ? 0.7 : 0.15, -2.7), u.yaw + (i % 2 ? 0.5 : -0.4), 0.84, Y + 0.2);
    }
    // the outside of the ground storey, the roof of the highest, and what they stand on
    const [ox, oz] = g.at(0, -3.3); if (!doors.has(i)) c.block(ox, 3.3, oz, g.L * 1.22, 6.6, 0.5, ASH, g.yaw);
    { const [x, z] = u.at(0, -2.4); c.block(x, y(2, u.k) + 7.35 * u.k, z, u.L * 1.16, 0.4, 3.4, ASH, u.yaw); } { const [x, z] = g.at(0, -1.5); c.block(x, -15.2, z, g.L * 1.22, 30, 5, [0x1d1f22, 0x625b52], g.yaw); }
    for (const [d, h, lip] of [[0.0, 0.34, 0.1], [0.34, 0.5, 0], [0.84, 0.3, 0.24], [1.1, 0.2, 0.42]]) { for (const q of [-1, 0, 1]) { if (d > 0.3 && (i === -1 && q > 0 || i === 0 && q < 0)) continue; const [X, Z] = u.at((q * u.L) / 3, -0.95 + lip / 2); block(c, X, CORNICE * u.k - 1.3 + d + h / 2, Z, u.L / 3 - 0.015, h, 1.3 + lip, u.yaw, 0, lip ? 1.08 : 0.95); } }
  }

  for (const [i, s] of [[FIRST, -1], [LAST, 1]]) { const b = bay(1, i); for (let Y = 0; Y < CORNICE * b.k; Y += 0.5) for (let v = 1.5; v < 4.6; v += 0.72) { const drop = 21 - 5.5 * max(0, sin(v * 1.9 + s)) - 2 * sin(v * 5); if (Y > drop) continue; const [x, z] = b.at(s * (b.L / 2 + 0.05 + 0.08 * sin(Y * 1.9 + v * 2.2) + R(0.05)), -v); block(c, x, Y + 0.25, z, 0.74, 0.49, 0.8, b.yaw + H + R(-0.04, 0.04), 0, 0.9); } }
  for (let i = FIRST; i < LAST; i++) { const b = bay(1, i), t = [cos(b.yaw), -sin(b.yaw)], yaw = (b.yaw + bay(1, i + 1).yaw) / 2 + (abs(b.yaw - bay(1, i + 1).yaw) > PI ? PI : 0); for (const [deep, y0, h, w0, d] of [[5.0, -9, 17, 1.5, 1.6], [4.7, 8, 7.5, 1.3, 1.2], [4.5, 15.5, 4.4, 1.1, 0.8]]) { const [x, z] = b.at(b.L / 2 + 0.55, -deep); c.block(x, y0 + h / 2, z, w0, h, d, ASH, yaw); block(c, x, y0 + h + 0.14, z, w0 + 0.3, 0.28, d + 0.4, yaw); } }
  crown(c, y); gap(c); bright(w, 1.3, () => wax(c)); tackle(c); heaven(c, own); mist(c, own);
  porch(c, door); reading(c, aisles); hoist(c, yard); lamps(c, store); timber(c, loft); grade(c);

  /* ---------- the lantern: take this block out, and its solid with it, and the floor is clear for the fight ---------- */
  { const n = w.halos.length; c.put('hallSoulShrine', 0, 0, 0, 1); for (const h of w.halos.slice(n)) h[3] *= 0.5; } c.solid(0, 0, 5.3); c.lamp(0, 4.2, 1.2, 3, 0xffa850, 14); c.halo(0, 4.6, 0, 3.6, 0xff9a38); (w.flames ??= []).push([0, 4.35, 0, 0.78], [0.42, 4.05, 0.2, 0.45], [-0.45, 4.0, 0.15, 0.42], [0.1, 3.9, 0.55, 0.36]); c.add(cast(own)); c.add(embers(c, own));
  /* ---------- the end of the lantern ---------- */
}

/* ---------- masonry of the scene's own ---------- */
const GREY = [0x55534f, 0xa09c94], cool = (R, k = 1) => { const v = R(0.8, 1.06) * k; return [0x55, 0x53, 0x50].reduce((o, n) => o * 256 + min(255, round(n * v)), 0); }, tint = (R, k) => { const v = R(0.82, 1.06) * k; return [0.9, 1].map((q) => [0xa8, 0xa3, 0x98].reduce((o, n) => o * 256 + min(255, round(n * v * q)), 0)); };
// a stone round (x, y, z): yaw turns it, then pitch tips its top away from where it looks
const block = (c, x, y, z, W, h, d, yaw = 0, pitch = 0, k = 1) => c.kit.add(box(W, h, d).rotateX(-pitch).rotateY(yaw), tint(c.R, k), { p: [x, y, z], tex: ['worn', max(0.3, W * 0.3)] });
// where a line of sight through column u meets the ledge of a storey: which bay, how far along it from its middle, and where that is
function ledge(at, f, u, v = -0.1) {
  const s = f && 1;
  for (let i = FIRST; i <= LAST; i++) { const b = bay(s, i), t = (q) => at.see(...((p) => [p[0], 0, p[1]])(b.at(q, v)))[0]; let lo = -b.L / 2, hi = b.L / 2; if (t(lo) > u || t(hi) < u) continue; for (let n = 0; n < 24; n++) { const m = (lo + hi) / 2; if (t(m) < u) lo = m; else hi = m; } const [x, z] = b.at(lo, v); return { b, i, s: lo, x, z, yaw: b.yaw, k: b.k, y: f === 3 ? CORNICE * b.k : FLOORS[f] * b.k }; }
}
// what is placed inside keeps its flames, but the floor and the walls get little of them
const dim = (w, work) => { const L = ['lamps', 'glints'].map((k) => [k, w[k].length]), n = w.wicks?.length ?? 0, m = w.halos.length; work(); for (const [k, l] of L) w[k].length = l; for (const h of w.halos.slice(m)) h[3] *= 0.7; };
// what is placed inside takes no part in the light: candles that have gone out
const DEAD = []; // where the dead ones stand: their wax does not glow
const unlit = (w, work, x, y, z) => { if (x !== undefined) DEAD.push(new T.Vector4(x, y, z, 1)); const L = ['wicks', 'halos', 'lamps', 'glints'].map((k) => [k, w[k]?.length ?? 0]); work(); for (const [k, n] of L) if (w[k]) w[k].length = n; };

/* ---------- what is left of the dome ---------- */
// the edge of the masonry against the sky, as it is painted
const EDGE = [[740, -60], [762, 15], [780, 45], [790, 78], [800, 115], [808, 152], [820, 138], [840, 108], [880, 104], [905, 108], [930, 116], [957, 145], [972, 158], [992, 180], [1005, 205], [1018, 214], [1037, 185], [1055, 170], [1077, 166], [1122, 180], [1147, 185], [1162, 203], [1170, 227], [1200, 232], [1212, 250], [1250, 270], [1285, 287], [1315, 275], [1350, 246], [1375, 230], [1397, 226], [1405, 200], [1425, 185], [1432, 157], [1452, 153], [1492, 145], [1510, 166], [1540, 190], [1575, 202], [1610, 176], [1640, 142], [1660, 130], [1710, 105], [1742, 101], [1766, 132], [1782, 146], [1793, 138], [1811, 110], [1818, 78], [1838, 42], [1850, -60]];
const edge = (u) => { if (u <= EDGE[0][0] || u >= EDGE.at(-1)[0]) return -1e3; let i = 1; while (EDGE[i][0] < u) i++; const [a, b] = [EDGE[i - 1], EDGE[i]]; return a[1] + ((b[1] - a[1]) * (u - a[0])) / (b[0] - a[0]); };
function crown(c, y) {
  const { at, R } = c, C = RING[1].c, A = 13, B = 7.6, base = (x, z) => ({ r: hypot(x, z - C), a: atan2(x, -(z - C)) });
  // t: how far up its curve, in radians
  const on = (r, a, y0, t, out = 0) => { const q = r - A * (1 - cos(t)) + out * cos(t) * 0.9; return [sin(a) * q, y0 + B * sin(t) + out * sin(t), C - cos(a) * q]; }, lean = (t) => atan2(A * sin(t), B * cos(t));
  for (let i = FIRST; i <= LAST + 1; i++) {
    if (!i) continue; // that one has fallen
    const p = pier(1, i), { r, a } = base(p.x, p.z), y0 = CORNICE * p.k - 0.1, whole = abs(i) <= 3, end = whole ? 1.36 : 0.35 + 0.25 * R(), n = whole ? 17 : 6;
    for (let j = 0; j < n; j++) { const t = ((j + 0.5) / n) * end, s = hypot(A * sin(t), B * cos(t)) * (end / n) + 0.06; for (const [w, d, o, k] of [[1.0, 0.62, 0.3, 0.86], [0.62, 0.98, 0.1, 1.0]]) { const [x, h, z] = on(r + 0.15, a, y0, t, o); block(c, x, h, z, w * (1 - 0.12 * t), s, d, -a, -lean(t), k * R(0.94, 1.02)); } }
  }
  for (let i = FIRST; i <= LAST; i++) {
    const b = bay(1, i), wide = 0.43, n = round(b.L / wide);
    for (let j = 0; j < 33; j++) for (let q = 0; q <= n; q++) {
      const t = 0.03 + j * 0.0355 + 0.004 * R(), u = ((q + 0.5 * (j % 2)) / n - 0.5) * b.L; if (abs(u) > b.L / 2) continue; const [X, Z] = b.at(u, -0.55), { r, a } = base(X, Z), [x, h, z] = on(r, a, CORNICE * b.k, t), [U, V] = at.see(x, h, z);
      if (V - 7 - 9 * R() < edge(U) || (edge(U) < -900 && t > 0.62 + 0.2 * sin(i * 2.3 + u) + (abs(i + 0.5) > 5 ? -0.3 : 0))) continue;
      const s = hypot(A * sin(t), B * cos(t)) * 0.0355; block(c, x, h, z, (b.L / n) * 0.98, s + 0.005, 0.6 + R(0.1), -a + R(-0.03, 0.03), -lean(t) + R(-0.03, 0.03), R(0.66, 1));
    }
  }
}
/* ---------- where the second storey has come down ---------- */
function gap(c) {
  const { at, R } = c, b = bay(1, 1), Y = FLOORS[2] * b.k, half = 2.16, spring = Y + 3.45 * b.k, N = 13;
  for (let i = 4; i < N; i++) { const a = PI * (1 - (i + 0.5) / N), r = half + 0.26, [x, z] = b.at(cos(a) * r, -1.05); c.kit.add(box((PI * (half + 0.25)) / N - 0.02, 0.52, 1.25).rotateZ(a - PI / 2).rotateY(b.yaw), tint(R, 1), { p: [x, spring + sin(a) * r, z], tex: ['worn', 0.2] }); }
  for (let y = spring - 0.1; y < CORNICE * b.k - 1.2; y += 0.42) for (let u = -b.L / 2 + 0.4; u < b.L / 2; u += 0.8) { const h = y + 0.21 - spring; if (h > 0 && hypot(u, h) < half + 0.56) continue; if (h <= 0 && abs(u) < half + 0.1) continue; if (u < -0.7 && h < 1.7 + 0.8 * sin(u * 7)) continue; const [x, z] = b.at(u, -1.1); block(c, x, y + 0.2, z, 0.79, 0.41, 1.1, b.yaw, 0, 0.94); }
  // what is left of the cornice where a rib has gone
  { const p = pier(1, 0); for (let i = 0; i < 26; i++) { const u = R(-1.5, 1.5); block(c, p.x + u, at.height(p.x, p.z, 292 - 14 * abs(u) * R(0.4, 1.2)) - R(0.5), p.z + R(-0.7, 0.35), R(0.3, 0.7), R(0.24, 0.46), R(0.4, 0.8), R(-0.5, 0.5), R(-0.3, 0.3), R(0.8, 1)); } }
  // ragged edges on either hand: [along the bay, from the foot, wide, high]
  const L = b.L / 2, y1 = FLOORS[1] * b.k, H2 = Y - y1; for (const s of SIDES) for (let y = 0; y < H2 + 3.2; y += 0.34) { const t = y / H2, w = s < 0 ? 0.4 + 0.6 * max(0, sin(t * 4.1 + 0.4)) * (t < 1 ? 1 : 0.4) + 0.2 * sin(y * 5) + R(-0.12, 0.2) : t < 1 ? 0.75 + 1.5 * max(0, (t - 0.45) * 1.7) + 0.35 * sin(y * 4) + R(-0.12, 0.25) : 0.62; for (let u = 0; u < w; u += 0.52) { const last = u + 0.52 >= w, [x, z] = b.at(s * (L - 0.62 - u), -1.1 + R(-0.1, 0.1)); block(c, x, y1 + y + 0.2 - (last ? R(0.08) : 0), z, last ? R(0.3, 0.7) : 0.54, last ? R(0.24, 0.4) : 0.335, 1.15 - (last ? R(0.5) : 0), b.yaw + (last ? R(-0.3, 0.3) : 0), last ? R(-0.3, 0.3) : 0, R(0.72, 1)); } }
  for (let y = 0; y < 13; y += 0.44) for (let v = 1.8; v < 4.4 + 0.5 * sin(y * 1.7) + 0.4 * sin(y * 4.1) - max(0, y - 9) * 0.5; v += 0.6) { if (y > 7.6 && y < 11 && v > 2.3 && v < 3.8) continue; const [x, z] = b.at(-L + 0.62 + 0.05 * sin(y * 2.3 + v * 1.4) + R(0.05), -v); block(c, x, y1 + y + 0.2, z, 0.62, 0.435, 0.6, b.yaw + H + R(-0.02, 0.02), 0, R(1.1, 1.35)); }
  for (let u = -L + 0.8; u < L - 0.6; u += 0.55) { const [x, z] = b.at(u, -0.6 - R(0.7)); block(c, x, y1 + 0.08, z, R(0.3, 0.8), R(0.16, 0.34), R(0.4, 0.9), R(TAU), R(-0.2, 0.2), 0.9); }
}

/* ---------- wax and candles, each where it is painted ---------- */
// flames as large as they are painted
const bright = (w, k, work) => { const n = w.wicks?.length ?? 0, m = w.halos.length; work(); for (let i = n; i < (w.wicks?.length ?? 0); i++) w.wicks[i][3] *= k; for (let i = m; i < w.halos.length; i++) w.halos[i][3] *= k * 0.8; };
function wax(c) {
  DEAD.length = 0;
  const { at, w, R } = c, y3 = 0;
  // [storey, from column, to column, the row its longest drop reaches, does it burn]
  for (const [f, u0, u1, low, on = 1] of [
    [1, 52, 212, 985], [1, 332, 396, 840], [1, 418, 466, 815, 0], [1, 580, 668, 860], [1, 742, 772, 758, 0], [1, 790, 864, 806], [1, 1032, 1082, 775], [1, 1082, 1132, 785, 0], [1, 1146, 1188, 768], [1, 1392, 1446, 765], [1, 1462, 1512, 790, 0], [1, 1508, 1558, 780], [1, 1612, 1658, 775], [1, 1740, 1802, 777], [1, 1930, 2038, 855], [1, 2126, 2182, 862, 0], [1, 2216, 2268, 805], [1, 2380, 2532, 975],
    [2, 98, 164, 365, 0], [2, 303, 412, 490], [2, 584, 624, 502], [2, 742, 800, 545, 0], [2, 1018, 1058, 578], [2, 1144, 1174, 542], [2, 1330, 1418, 580], [2, 1748, 1812, 540], [2, 1958, 2062, 542], [2, 2222, 2292, 468, 0], [2, 2432, 2524, 365],
    [3, 758, 840, 280], [3, 1208, 1242, 325], [3, 1384, 1434, 365], [3, 1566, 1662, 332], [3, 1732, 1772, 230, 0],
  ]) {
    const v = f === 3 ? 0.12 : -0.1, a = ledge(at, f, u0, v), b = ledge(at, f, u1, v), m = ledge(at, f, (u0 + u1) / 2, v); if (!m) continue;
    const wide = a && b ? hypot(a.x - b.x, a.z - b.z) : 2, drop = m.y - at.height(m.x, m.z, low), k = max(0.45, min(1.8, drop / 2.75));
    // a wide one is several that have run together, the longest in the middle
    const n = max(1, min(6, round(wide / (1.05 * k)))), across = min(0.95 * k, wide / n / 1.5), go = () => { for (let q = 0; q < n; q++) { const t = n > 1 ? (q / (n - 1) - 0.5) * (wide - 1.8 * across) : 0, h = k * (n > 1 ? (n > 2 && q === (n >> 1) ? 1 : R(0.5, 0.82)) : 1); c.put('hallSoulRun', m.x + cos(m.yaw) * t + sin(m.yaw) * 0.1 * (q % 2), m.z - sin(m.yaw) * t + cos(m.yaw) * 0.1 * (q % 2), m.yaw + R(-0.08, 0.08), h, m.y + 0.05 * h, (q % 2 ? -1 : 1) * across); } }; on ? dim(w, go) : unlit(w, go, m.x, m.y, m.z);
  }
  // out of the great candles on the rail itself
  for (const [f, u, k] of [[1, 150, 0.62], [1, 2440, 0.62], [2, 330, 0.5], [2, 2500, 0.55], [1, 605, 0.42], [1, 1985, 0.42]]) { const m = ledge(at, f, u, -0.62); if (m) dim(w, () => c.put('hallSoulRun', m.x, m.z, m.yaw, k, m.y + 1.22 * m.k, k * 0.6)); }
  // on the benches: [column, how wide in pixels, does it burn]
  for (const [u, wide, on = 1] of [[82, 62], [172, 82], [436, 56, 0], [571, 44], [646, 54], [768, 42], [858, 26, 0], [1156, 42], [1420, 42], [1752, 36], [1826, 46], [1956, 52], [2042, 40], [2184, 62], [2428, 76], [2516, 54]]) {
    const m = ledge(at, 0, u, 0.05); if (!m) continue; const k = max(0.36, min(0.62, (wide * at.metre(m.x, m.z)) / 1.5)), go = () => c.put('hallSoulRun', m.x, m.z, m.yaw, k, 1.05 * m.k); on ? dim(w, go) : unlit(w, go, m.x, 1.05 * m.k, m.z);
  }
  // on the floor: [column, row of its foot, how large]
  for (const [u, v, k] of [[268, 1226, 0.95], [292, 1236, 0.6], [372, 1160, 0.85], [396, 1168, 0.6], [572, 1040, 0.8], [590, 1046, 0.7], [690, 990, 0.7], [768, 968, 0.75], [790, 964, 0.6], [1070, 912, 0.7], [1140, 912, 0.65], [1438, 912, 0.7], [1508, 912, 0.7], [1828, 970, 0.7], [1908, 996, 0.8], [1936, 1000, 0.7], [2002, 1044, 0.8], [2028, 1046, 0.7], [2196, 1158, 0.7], [2216, 1164, 0.95], [2302, 1236, 0.85], [2338, 1246, 0.8], [2440, 1404, 0.8], [2472, 1412, 0.95]]) { const [x, z] = at.floor(u, v); dim(w, () => c.put('hallHeap', x, z, R(TAU), k)); }
  // the great ones that have run down over the pedestals: [pier, side of it]
  for (const [i, s] of [[-5, 1], [-3, 1], [-1, 0], [1, 0], [3, -1], [5, -1]]) { const p = pier(0, i), a = atan2(p.x, -(p.z - RING[0].c)), t = [cos(a), sin(a)], n = [-sin(a), cos(a)], on = (u, v) => [p.x + n[0] * v + t[0] * u, p.z + n[1] * v + t[1] * u], g = s || 1; dim(w, () => { c.put('lampCandle', ...on(s * 0.3, 0.42), -a, 0.34, 1.02); c.put('hallSoulRun', ...on(s * 0.3, 0.6), -a, 0.52, 1.1, 0.42 * g); c.put('hallSoulRun', ...on(s * 0.2, 0.68), -a + 0.2, 0.44, 0.92, -0.4 * g); c.put('hallSoulRun', ...on(s * 0.5, 0.66), -a - s * 0.5, 0.4, 0.62, 0.42 * g); c.put('hallHeap', ...on(s * 0.95, 1.25), a * 7, 0.7); }); unlit(w, () => c.put('hallWaxfall', ...on(s * 0.3, 0.72), -a, 0.3, -0.45, 0.36 * g)); }
  // what has spread over the flags: [column, row, how large]
  puddles(c, [[110, 1390, 1.4], [345, 1190, 0.95], [450, 1172, 0.6], [545, 1056, 0.65], [735, 1000, 0.8], [740, 1275, 0.6], [1100, 916, 1], [1475, 916, 1], [1860, 1000, 0.8], [2010, 1052, 0.65], [2210, 1180, 1], [2350, 1290, 0.7], [2450, 1400, 0.8], [1500, 1405, 0.62], [1850, 1195, 0.55]].map(([u, v, k]) => [...at.floor(u, v), k]));
  // figures and lamps on the benches
  for (const [kind, u, k, turn = 0, v = -0.35] of [['hallSoulSaint', 92, 0.52, 0.5], ['hallSoulSaint', 2506, 0.52, -0.5], ['hallSoulSaint', 800, 0.44, 0.2], ['hallSoulSaint', 1798, 0.44, -0.2], ['hallSoulSaint', 2262, 0.3, -0.3], ['lampCandelabra', 387, 0.5], ['lampCandelabra', 2222, 0.5], ['lampCandelabra', 832, 0.42], ['lampCandelabra', 1762, 0.42]]) { const m = ledge(at, 0, u, v); if (m) unlit(w, () => c.put(kind, m.x, m.z, m.yaw + turn, k, 1.05 * m.k)); }
  for (const [u, k] of [[607, 0.42], [1994, 0.42]]) { const m = ledge(at, 0, u, -0.35); c.put('hallSoulSaint', m.x, m.z, m.yaw, k, 1.05 * m.k); }
  for (const i of [-1, 1]) { const p = pier(1, i), a = atan2(p.x, -(p.z - RING[1].c)); c.put('hallSoulSaint', p.x - sin(a) * 0.98, p.z + cos(a) * 0.98, -a, 0.66, FLOORS[1] * p.k + 1.05); const f = (d, u) => [p.x - sin(a) * d + cos(a) * u, p.z + cos(a) * d + sin(a) * u]; for (const [d, u, k, h, wide] of [[0.98, 0, 0.42, 1.75, 0.24], [0.8, 0.05, 0.62, 1.1, 0.5], [0.7, 0, 0.8, 0.05, 0.75]]) unlit(c.w, () => c.put('hallSoulRun', ...f(d, u), -a, k, FLOORS[1] * p.k + h, wide)); }
  { const p = pier(1, 0); c.put('hallSoulSaint', p.x, p.z + 0.35, 0.2, 0.62, at.height(p.x, p.z + 0.35, 386)); } // it looks down from where a rib has fallen
  for (const u of [1058, 1518]) { const m = ledge(at, 0, u, -0.5), y = at.height(m.x, m.z, 838); c.put('hallSconce', m.x, m.z, m.yaw, 0.6, y); }
}

/* ---------- what hangs ---------- */
function tackle(c) {
  const { at, w } = c, IRONS = [0x352820, 0x5c432f], hang = (u, v, wide, off) => {
    const [x, z] = at.away(u, off), y = at.height(x, z, v), r = (wide / 2.3) * at.metre(x, z), n = 16, add = (g, col, p, tex) => c.kit.add(g, col, { p, ...(tex ? { tex } : {}) }), crown = y + 1.46 * r, turn = 0.2;
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU; for (const [q, h, d, dy] of [[1, 0.13, 0.05, 0], [1.01, 0.03, 0.08, 0.065], [1.01, 0.03, 0.08, -0.065]]) add(box(((TAU * r) / n) * 1.06, h * r, d * r).rotateY(a), IRONS, [x + sin(a) * r * q, y + dy * r - 0.1 * r * cos(a), z + cos(a) * r * q]); }
    for (let i = 0; i < 8; i++) { const a = turn + (i / 8) * TAU, X = x + sin(a) * r * 1.05, Z = z + cos(a) * r * 1.05, tip = -0.1 * r * cos(a); add(cyl(0.035 * r, 0.006 * r, 0.42 * r, 6), IRONS, [X, y - 0.12 * r + tip, Z]); add(cyl(0.12 * r, 0.05 * r, 0.06 * r, 8), IRONS, [X, y + 0.1 * r + tip, Z]); add(cyl(0.046 * r, 0.05 * r, 0.25 * r, 8), [0xd2ae74, 0xffe6b0], [X, y + 0.24 * r + tip, Z]); (w.wicks ??= []).push([X, y + 0.38 * r + tip, Z, 0.075 * r]); }
    for (let i = 0; i < 4; i++) { const a = turn + 0.4 + (i / 4) * TAU, A = new T.Vector3(x + sin(a) * r, y + 0.1 * r, z + cos(a) * r), B = new T.Vector3(x + sin(a) * r * 0.12, crown, z + cos(a) * r * 0.12), d = B.clone().sub(A), L = 0.13 * r, m = round(d.length() / L), Q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize()); for (let k = 0; k < m; k++) add(new T.TorusGeometry(0.048 * r, 0.018 * r, 4, 6).scale(1, 1.7, 1).rotateY(k % 2 ? H : 0).applyQuaternion(Q), IRONS, A.clone().addScaledVector(d, (k + 0.5) / m).toArray()); }
    add(cyl(0.16 * r, 0.2 * r, 0.12 * r, 10), IRONS, [x, crown, z]); c.slack([x, crown + 0.05, z], [x, crown + 12, z], 0, 0.1);
  };
  hang(446, 566, 206, 17); hang(2121, 566, 206, 17); hang(741, 602, 110, 25); hang(1813, 602, 108, 25);
  // the crane on the third floor. Its foot and the head of its jib are painted; the way it points follows from them
  const b = ledge(at, 2, 838, -1.5), tip = [8.4, 6.6]; let best = [9e9]; for (let k = 0.5; k < 1.1; k += 0.02) for (let yaw = -PI; yaw < PI; yaw += 0.04) { const q = [b.x + cos(yaw) * tip[0] * k, b.y + tip[1] * k, b.z - sin(yaw) * tip[0] * k], [u, v, Z] = at.see(...q); if (Z < 16 || hypot(q[0], q[2]) > 13.5) continue; const e = hypot(u - 992, v - 236); if (e < best[0]) best = [e, k, yaw, q]; }
  const [, k, yaw, q] = best; c.put('lampCrane', b.x, b.z, yaw, k, b.y + 0.05); const foot = at.height(q[0], q[2], 520); for (const s of SIDES) c.slack([q[0] + s * 0.14, q[1], q[2]], [q[0] + s * 0.1, foot, q[2]], 0, 0.05); c.kit.add(box(0.5, 0.62, 0.24), WOOD, { p: [q[0], foot - 0.2, q[2]] }); c.kit.add(cyl(0.24, 0.24, 0.3, 12).rotateX(H), [0x2a201a, 0x6a5240], { p: [q[0], foot - 0.2, q[2]] }); c.kit.add(new T.TorusGeometry(0.24, 0.06, 6, 14, PI * 1.45).rotateZ(PI * 0.8), [0x2a2420, 0x4a3c30], { p: [q[0], foot - 0.85, q[2]] });
  { const C = cos(yaw), S = sin(yaw), beam = (u0, y0, v0, u1, y1, v1, t) => { const a = new T.Vector3(b.x + C * u0 + S * v0, b.y + y0, b.z - S * u0 + C * v0), e = new T.Vector3(b.x + C * u1 + S * v1, b.y + y1, b.z - S * u1 + C * v1), d = e.clone().sub(a), g = box(t, d.length(), t).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())); c.kit.add(g, WOOD, { p: a.add(e).multiplyScalar(0.5).toArray(), tex: ['plank', 1] }); };
    for (const v of [-0.34, 0.34]) { beam(0.2, 0.55, v * 1.3, tip[0] * k - 0.2, tip[1] * k - 0.1, v * 0.5, 0.2); beam(0.1, 0.4, v * 1.3, tip[0] * k * 0.55, tip[1] * k * 0.42, v * 0.9, 0.14); } c.kit.add(box(3.4, 0.3, 2.2).rotateY(yaw), WOOD, { p: [b.x, b.y + 0.2, b.z], tex: ['plank', 2] }); c.kit.add(cyl(0.34, 0.34, 1.5, 12).rotateX(H).rotateY(yaw), WOOD, { p: [b.x - C * 1.1, b.y + 1.0, b.z + S * 1.1] }); beam(-1.5, 0.3, -0.7, -0.9, 2.3, -0.5, 0.18); beam(-1.5, 0.3, 0.7, -0.9, 2.3, 0.5, 0.18); beam(0, 0.3, -0.7, -0.9, 2.3, -0.5, 0.18); beam(0, 0.3, 0.7, -0.9, 2.3, 0.5, 0.18); }
  // the arm on the broken wall, and the little scale that hangs from it
  const p = pier(1, 2), [ax, az] = [p.x - 0.75, p.z + 0.55], ay = at.height(ax, az, 556) + 2.0, far = at.onZ(1587, az + 1.6), ang = atan2(-(far[1] - az), far[0] - ax), reach = hypot(far[0] - ax, far[1] - az) / 4.2; c.put('lampArm', ax, az, ang, reach, ay - reach * 0.6); const cy = at.height(far[0], far[1], 604), ck = (48 * at.metre(...far)) / 3.31; unlit(w, () => c.put('lampChandelier', far[0], far[1], 0.4, ck, cy + 2.3 * ck)); c.slack([far[0], ay + reach * 2.6, far[1]], [far[0], cy + 2.3 * ck, far[1]], 0, 0.05);
}

/* ---------- the light of the place ---------- */
// The stone here is lit by an open sky: cooler and paler the higher it lies. The lantern's own bronze is greener than the rest.
const looks = {}, GRAIN = { stone: '.5', shelf: '.4', saint: '.7', cherub: '.7', gold: '.25' }, LOOK = {
  stone: ['mix(vec3(1.13, 1.01, .87), vec3(.95, 1.03, 1.06), smoothstep(.1, .8, gH)), .85', 'mix(vec3(.045, .042, .038), vec3(.165, .182, .19), gH)', '1.02'],
  shelf: ['vec3(1., 1., 1.), .6', 'mix(vec3(.13, .105, .085), vec3(.16, .21, .255), gH)', 'mix(vec3(.62), vec3(.34, .4, .48), smoothstep(11.5, 14., vG.y))'],
  saint: ['vec3(.98, 1., 1.02), .7', 'mix(vec3(.26, .245, .22), vec3(.2, .225, .24), gH)', '.85'],
  cherub: ['vec3(1.02, 1., .94), .5', 'vec3(.42, .38, .33)', '1.'],
  kit: ['mix(vec3(1.03, 1., .95), vec3(.94, 1.01, 1.08), gH), .92 * (1. - smoothstep(1.25, 1.45, diffuseColor.r / max(diffuseColor.g, .001)))', 'mix(vec3(.03, .029, .027), vec3(.21, .26, .29), gH * gH) + vec3(.022, .012, .007) * smoothstep(1.35, 1.6, diffuseColor.r / max(diffuseColor.g, .001)) + vec3(.42, .29, .13) * smoothstep(1.7, 2.2, diffuseColor.r / max(diffuseColor.b, .001)) * smoothstep(.3, .42, diffuseColor.g)', '1.'],
  // the lantern: its steps are stone, the light inside runs down its pillars
  gold: ['mix(vec3(1.05, 1., .92), vec3(1.05, 1., .78), step(.8, vG.y)), .35', '(vG.y < .8 ? vec3(.05, .052, .052) : vec3(.105, .1, .05) + vec3(1.5, .92, .24) * (.15 + 1.1 * max(0., dot(normal, normalize((viewMatrix * vec4(-vG.x, .4, -vG.z, 0.)).xyz)))) * smoothstep(2.2, 3.4, vG.y) * smoothstep(6.6, 4.6, vG.y) * (.25 + .75 * smoothstep(1.85, 1.2, length(vG.xz))) * step(length(vG.xz), 6.) * (1. - .85 * smoothstep(.45, .6, diffuseColor.g)) + vec3(.85, .46, .13) * step(2.1, length(vG.xz)) * step(length(vG.xz), 6.) * smoothstep(.7, 1.5, vG.y) * step(vG.y, 1.9) * smoothstep(.45, .6, diffuseColor.g))', 'mix(vec3(1.), vec3(.62, .55, .45), smoothstep(.42, .7, diffuseColor.g))'],
  wood: ['vec3(1.06, 1., .94), .2', 'vec3(.3, .2, .145)', '1.'],
  wax: ['vec3(1.13, 1., .8), .95', 'vec3(.155, .126, .09)', '.95'], flow: ['vec3(1.17, 1., .74), .95', 'vec3(.15, .117, .077)', '.88'], // the same, where nothing burns
};
function look(name, base) {
  if (looks[name]) return looks[name];
  const waxen = name === 'wax' || name === 'flow', m = (looks[name] = base.clone()), [hue, sky, all] = LOOK[name]; m.userData.keep = true;
  m.onBeforeCompile = (s, r) => {
    base.onBeforeCompile(s, r);
    s.vertexShader = 'varying vec3 vG;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 q = vec4(transformed, 1.);
        #ifdef USE_INSTANCING
          q = instanceMatrix * q;
        #endif
        vG = (modelMatrix * q).xyz; ${waxen ? (name === 'flow' ? 'vLit = 0.;' : 'vLit = smoothstep(.03, .42, transformed.y);') + ' for (int i = 0; i < 16; i++) vLit *= 1. - dead[i].w * step(distance(vG, dead[i].xyz), 1.3);' : ''} }`);
    if (waxen) { s.uniforms.dead = { value: Array.from({ length: 16 }, (_, i) => DEAD[i] ?? new T.Vector4()) }; s.vertexShader = 'uniform vec4 dead[16]; varying float vLit;\n' + s.vertexShader; s.fragmentShader = 'varying float vLit;\n' + s.fragmentShader; }
    // the painted grain is coarser than the stone in the painting
    if (GRAIN[name]) s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `{ vec3 far = textureLod(map, vMapUv, 4.).rgb * diffuse; diffuseColor.rgb = mix(diffuseColor.rgb, far, ${GRAIN[name]}); }\n#include <color_fragment>${name === 'gold' ? '\n{ float gB = step(.8, vG.y) * smoothstep(.5, .36, diffuseColor.g); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.33, .235, .105) * vColor, .28 * gB); }' : ''}`);
    const own = `{ float gH = smoothstep(2., 19., vG.y);${name === 'shelf' ? ' outgoingLight += mix(vec3(.02, .0155, .0115), vec3(.034, .052, .07), smoothstep(5., 15., vG.y)) * (.6 + diffuseColor.g);' : ''} vec4 gT = vec4(${hue});
      outgoingLight = mix(outgoingLight, dot(outgoingLight, vec3(.32, .5, .18)) * gT.rgb, gT.a);
      outgoingLight += ${name === 'kit' ? 'mix(diffuseColor.rgb, vec3(.24), .6 * smoothstep(.03, .12, diffuseColor.g) * (1. - smoothstep(1.25, 1.45, diffuseColor.r / max(diffuseColor.g, .001))))' : 'diffuseColor.rgb'} * ${sky} * ${waxen ? 'max(0., .3 + .8 * dot(normal, normalize((viewMatrix * vec4(-.7, .6, .4, 0.)).xyz)))' : '(.62 + .38 * dot(normal, normalize((viewMatrix * vec4(0., .8, .6, 0.)).xyz)))'};${waxen ? ' outgoingLight *= .5 + .5 * smoothstep(-.5, .8, dot(normal, normalize((viewMatrix * vec4(-.6, .5, .6, 0.)).xyz))); outgoingLight += vec3(.2, .2, .19) * pow(max(0., dot(normal, normalize(normalize(vViewPosition) + normalize((viewMatrix * vec4(-.5, .9, .4, 0.)).xyz)))), 22.);' : ''}${name === 'gold' ? ' { float gI = max(0., dot(normal, normalize((viewMatrix * vec4(-vG.x, .3, -vG.z, 0.)).xyz))), gR = length(vG.xz), gC = smoothstep(2.6, 3., vG.y) * smoothstep(5.6, 4.4, vG.y) * smoothstep(1.2, 1.4, gR) * step(gR, 3.) * (1. - smoothstep(.45, .6, diffuseColor.g)); outgoingLight = mix(outgoingLight, outgoingLight * vec3(.62, .5, .34), gC) + vec3(1.5, .74, .1) * gC * pow(gI, 1.6); if (vG.y > .8 && vG.y < 2.7 && gR < 2.6) outgoingLight *= mix(vec3(.45, .4, .32), vec3(1.5, 1.35, 1.), smoothstep(.12, .34, diffuseColor.g)); } outgoingLight += vec3(.26, .22, .12) * smoothstep(4., 6., vG.y) * step(diffuseColor.g, .4) * pow(max(0., dot(normal, normalize(normalize(vViewPosition) + 1.2 * normalize((viewMatrix * vec4(-.35, .9, .5, 0.)).xyz)))), 14.);' : ''} outgoingLight *= (1. - .44 * smoothstep(2., 13., vG.x) * step(abs(vG.z), 20.)) * (1. - .55 * step(vG.z, -40.) * step(8., vG.x)) * (1. - .08 * smoothstep(-5., -12., vG.x) * smoothstep(-18., -12., vG.z)) * (1. - .22 * smoothstep(-10., -13., vG.z) * smoothstep(8., 5., abs(vG.x)) * step(-20., vG.z)); }\n`, mark = '{ vec4 cf = texture2D(candleField';
    s.fragmentShader = 'varying vec3 vG;\n' + (s.fragmentShader.includes(mark) ? s.fragmentShader.replace(mark, own + mark) : s.fragmentShader.replace('#include <opaque_fragment>', own + '#include <opaque_fragment>'));
    if (/stone|shelf|saint/.test(name)) s.fragmentShader = s.fragmentShader.replace('much * 1.05', 'much * .58').replace('candleWax.w *', '.24 *');
    if (waxen) s.fragmentShader = s.fragmentShader.replace('(1. - candleWax.x *', '(1. - .1 *').replace('(1. - candleWax.y *', '(1. - .8 *').replace('candleWax.z *', '.12 *').replace('{ vec4 cf = texture2D(candleField', 'outgoingLight += vec3(.6, .25, .045) * vLit;\n{ vec4 cf = texture2D(candleField').replace('float much = cf.z / (1. + .55 * cf.z) * exp(-up * up) * (.24 + .76 * facing)', 'float much = min(.42, cf.z * 1.5) * exp(-up * up * 7.) * (.7 + .3 * facing)').replace('much * 1.05', 'much * 1.05');
    if (all !== '1.') s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `outgoingLight *= ${all};\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'uncounted ' + name; return m;
}
const OWN = { hallSoulShelf: 'shelf', hallSoulSaint: 'saint', hallCherub: 'cherub' }, WAXEN = new Set(['hallSoulRun', 'hallHeap', 'hallHeapBig', 'hallWaxfall', 'lampCandle']), WOODEN = new Set(['lampCrane', 'lampArm', 'lampChandelier', 'hallWinch', 'hallSpool', 'hallBarrel', 'hallTable', 'hallRack']), BRONZE = new Set(['hallShrine', 'hallLantern', 'hallSconce', 'hallGate', 'hallCauldron', 'hallFire']);
// once everything stands: what is built of this place's own stone takes that light
function grade({ w }) {
  let done = false;
  w.anim.push(() => {
    if (done) return; done = true; const lamps = propMat('lamps'), kit = kitMat();
    w.g.traverse((m) => { if (!m.isMesh) return; const vs = m.material.vertexShader; if (vs?.includes('v.z+=.5;')) { m.material.vertexShader = vs.replace('v.z+=.5;', 'v.xyz*=1.+.5/min(v.z,-1.);'); m.material.needsUpdate = true; } if (m.material.customProgramCacheKey?.() === 'hall flags') { const f = m.material; m.material = looks.flags ??= Object.assign(f.clone(), { onBeforeCompile: f.onBeforeCompile, customProgramCacheKey: f.customProgramCacheKey }); m.material.color.setRGB(1.12, 1.24, 1.32); } else if (m.material === kit) m.material = look('kit', kit); else if (m.material === lamps) { const n = m.parent?.name ?? ''; const k = n === 'hallSoulShrine' ? 'gold' : n === 'hallWaxfall' ? 'flow' : WAXEN.has(n) ? 'wax' : WOODEN.has(n) ? 'wood' : OWN[n] ?? OWN[n.replace('-far', '')] ? OWN[n] ?? OWN[n.replace('-far', '')] : n.startsWith('hall') && !BRONZE.has(n) ? 'stone' : ''; if (k) m.material = look(k, lamps); } });
  });
}
const PROJECT = 'gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);';
// what the lantern throws on the floor round it, and the shadows of its kerbs. It brightens what lies there and hides none of it
function cast(own) {
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.DstColorFactor, blendDst: T.OneFactor, polygonOffset: true, polygonOffsetFactor: -3, uniforms: { N: NOISE },
    vertexShader: `varying vec2 q; void main() { q = position.xz; ${PROJECT} }`,
    fragmentShader: `varying vec2 q; uniform sampler2D N; void main() { float r = length(q), a = abs(atan(q.x, q.y)) * 57.2958, n = texture2D(N, q * .07).r - .5;
      float s = 1e3; for (int i = 0; i < 3; i++) { float k = i == 0 ? 28. : i == 1 ? 82. : 136.; s = min(s, abs(a - k)); }
      float shade = 1. - (a > 110. ? .45 : .9) * smoothstep(9.5, 5.5, s + n * 2.) * (1. - .6 * smoothstep(9., 15., r));
      float much = 3.8 * (1. + .75 * smoothstep(34., 14., a)) * exp(-max(r - 5.2, 0.) / 3.3) * shade * smoothstep(5.1, 6.3, r) * smoothstep(17., 13., r) * (1. - .35 * smoothstep(2., 11., q.x)); gl_FragColor = vec4(vec3(1.12, .9, .66) * much, 1.); }` });
  own.push(m); const o = new T.Mesh(new T.RingGeometry(4.9, 17, 96, 1).rotateX(-H), m); o.position.y = 0.1; o.renderOrder = 0.5; o.name = 'glow'; return o;
}
// wax that has run over the flags and gone grey: [x, z, how large]
function puddles(c, L) {
  const { R } = c, S = 512, draw = (seed) => { const x = paint(S), d = x.createImageData(S, S), F = clouds(seed, S, [[4, 0.8], [9, 0.75], [21, 0.5], [50, 0.2]]), D = clouds(seed + 9, S, [[24, 0.6], [90, 0.6]]), sm = (a, b, t) => { t = max(0, min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const q = j * S + i, u = (i / S) * 2 - 1, v = (j / S) * 2 - 1, r = hypot(u, v), f = 0.47 - r * 0.8 + F[q] * 0.72, on = sm(0, 0.05, f), rim = sm(0.3, 0.1, f), k = 0.84 + 0.1 * rim + 0.14 * D[q]; d.data.set([226 * k, 219 * k, 203 * k, 255 * on * (0.62 + 0.18 * sm(0.3, 0, f) + 0.14 * D[q]) * sm(1, 0.86, r)], q * 4); }
    x.putImageData(d, 0, 0); return x; };
  for (const j of [0, 1]) { const mine = L.filter((_, i) => i % 2 === j), m = lit(stone(draw(77 + j * 5), 0.7, true), 'hall rings'); m.roughness = 0.5; m.polygonOffsetFactor = -2; const o = new T.InstancedMesh(new T.PlaneGeometry(4.6, 4.6).rotateX(-H), m, mine.length), M = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0); mine.forEach(([x, z, k], i) => o.setMatrixAt(i, M.compose(new T.Vector3(x, 0.03 + i * 0.0005, z), q.setFromAxisAngle(up, R(TAU)), new T.Vector3(k, 1, k)))); o.receiveShadow = true; o.computeBoundingSphere(); c.add(o); }
}
// the breath of so many flames, in front of the far wall
function mist(c, own) {
  const dusk = new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, vertexShader: `varying float a; void main() { a = smoothstep(4., 1.5, distance(cameraPosition, vec3(0., 9., 23.))); ${PROJECT} }`, fragmentShader: 'varying float a; void main() { gl_FragColor = vec4(.018, .03, .048, .85 * a);\n#include <colorspace_fragment>\n}' });
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending, uniforms: { N: NOISE, t: c.w.time }, vertexShader: `varying vec2 q; void main() { q = uv; ${PROJECT} }`,
    fragmentShader: `varying vec2 q; uniform sampler2D N; uniform float t; void main() { vec2 e = (q - vec2(.5, .42)) * vec2(2., 2.1); float a = texture2D(N, q * vec2(.9, .6) - vec2(0., t * .006)).r, b = texture2D(N, q * vec2(2.3, 1.5) + a * .25 - vec2(t * .003, t * .012)).r;
      float k = exp(-dot(e, e) * 2.6) * (.35 + 1.3 * smoothstep(.3, .75, a * .45 + b * .55)), up = exp(-pow((q.x - .5 - (b - .5) * .12) * 13., 2.)) * smoothstep(.45, .7, q.y) * smoothstep(1., .8, q.y) * smoothstep(.35, .7, b); vec3 h = mix(vec3(.105, .077, .05), vec3(.04, .052, .062), smoothstep(.15, .5, q.y)); gl_FragColor = vec4(h * k + vec3(.055, .06, .065) * up, 1.) * smoothstep(0., .1, q.x) * smoothstep(1., .9, q.x) * smoothstep(0., .08, q.y); }` });
  // and the night in the two doorways
  for (const i of DOORS) { const b = bay(0, i), [x, z] = b.at(0, -4.5), n = new T.Mesh(new T.PlaneGeometry(4, 4.6), dusk); n.position.set(x, 2.3, z); n.rotation.y = b.yaw; n.renderOrder = 5.5; n.name = 'glow'; c.add(n); }
  // and behind the stairs in the broken wall, seen from where the painter stood
  const veil = new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, vertexShader: `varying vec2 q; varying float a; void main() { q = uv; a = smoothstep(4., 1.5, distance(cameraPosition, vec3(0., 9., 23.))); ${PROJECT} }`, uniforms: { N: NOISE }, fragmentShader: `varying vec2 q; varying float a; uniform sampler2D N; void main() { float n = texture2D(N, q * vec2(1.1, .8)).r, k = smoothstep(1., .6, q.y + (n - .5) * .25) * smoothstep(0., .12, q.x) * smoothstep(1., .88, q.x); gl_FragColor = vec4(mix(vec3(.016, .026, .042), vec3(.036, .055, .083), smoothstep(.35, .75, n)), k * a);
      #include <colorspace_fragment>
    }` }); { const v = new T.Mesh(new T.PlaneGeometry(30, 24), veil); v.position.set(23, 6, -53.5); v.renderOrder = 6.5; v.name = 'glow'; c.add(v); }
  own.push(m, dusk, veil); const o = new T.Mesh(new T.PlaneGeometry(26, 25).translate(0, 12.5, -9.5), m); o.renderOrder = 6; o.name = 'glow'; c.add(o);
}
// sparks that the draught carries out of the lantern
function embers(c, own) {
  const R = rng(733), n = 90, P = [], S = []; for (let i = 0; i < n; i++) { const a = R(TAU), r = R(0.4, 3.6); P.push(sin(a) * r, 2.6, cos(a) * r); S.push(R(), R(0.5, 1.2)); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('s', new T.Float32BufferAttribute(S, 2));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: c.w.time }, vertexShader: 'attribute vec2 s; uniform float t; varying float k; void main() { float f = fract(s.x + t * .035 * s.y); k = sin(f * 3.1416); vec3 p = position; p.y += f * 6.5; p.xz *= 1. + f * .8; p.x += sin(t * .7 + s.x * 40.) * .35; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); gl_PointSize = projectionMatrix[1][1] * 34. * s.y / gl_Position.w; }', fragmentShader: 'varying float k; void main() { float d = length(gl_PointCoord - .5); gl_FragColor = vec4(vec3(1.6, .62, .14) * smoothstep(.5, .1, d) * k, 1.); }' });
  own.push(m); const o = new T.Points(g, m); o.frustumCulled = false; o.renderOrder = 7; return o;
}
// the night over the broken dome: torn banks of cloud where they are painted, and more of the same all the way round
function heaven(c, own) {
  const BANKS = [[830, 80, 70, 1.1], [960, 130, 60, 1], [1030, 90, 90, 1.25], [1120, 170, 80, 1.2], [1225, 225, 55, .85], [1300, 200, 40, 0.3], [1575, 115, 70, 1.25], [1625, 85, 50, 1], [1745, 60, 60, 1.2], [1800, 100, 50, 0.9], [1620, 385, 60, 1], [1660, 335, 45, 0.9], [1590, 560, 70, 0.6]];
  const m = new T.ShaderMaterial({ side: T.BackSide, transparent: true, depthWrite: false, fog: false, uniforms: { N: NOISE, t: c.w.time, B: { value: BANKS.map((b) => new T.Vector4(...b)) } },
    vertexShader: 'varying vec3 v; void main() { v = position; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position.z = gl_Position.w * .99999; }',
    fragmentShader: `varying vec3 v; uniform sampler2D N; uniform float t; uniform vec4 B[${BANKS.length}];
      float cell(vec2 p) { return fract(sin(dot(p, vec2(12.98, 78.23))) * 43758.5); }
      void main() { vec3 d = normalize(v); vec2 q = d.xz / (max(d.y, 0.) + .55) + t * .0004;
        float a = texture2D(N, q * .45).r, b = texture2D(N, q * 1.3 + a * .2).r, e = texture2D(N, q * 3.7 + b * .12).r, h = texture2D(N, q * 9.1 + e * .1).r, n = a * .3 + b * .32 + e * .24 + h * .14;
        float bank = 0.; if (d.z < -.05) { vec2 p = vec2(1288. - 1200. * d.x / d.z, 606. + 1200. * d.y / d.z) + (vec2(b, a) - .5) * 260. + (vec2(e, b) - .5) * 110.; for (int i = 0; i < ${BANKS.length}; i++) { vec2 g = (p - B[i].xy) / B[i].z; bank += B[i].w * exp(-dot(g, g) * vec2(1., 1.).x); } }
        float else_ = smoothstep(.1, .7, abs(d.x)) + step(0., d.z), cover = smoothstep(.45, .68, n * .85 + bank * .3 + .12 * min(else_, 1.));
        vec3 c = mix(vec3(.045, .072, .1), vec3(.032, .052, .078), smoothstep(.1, .75, d.y));
        vec3 lit = mix(vec3(.05, .076, .105), vec3(.115, .155, .205), smoothstep(.35, .95, h * .35 + e * .4 + b * .2 + bank * .28)); c = mix(c, lit, cover);
        vec2 s = d.xz / (1. + max(d.y, 0.)); for (int i = 0; i < 2; i++) { vec2 g = s * (i == 0 ? 60. : 130.), id = floor(g); float k = cell(id + float(i) * 7.); vec2 o = fract(g) - .5 - .35 * vec2(sin(k * 40.), cos(k * 70.)); c += vec3(.75, .85, 1.) * smoothstep(i == 0 ? .045 : .08, 0., length(o)) * step(i == 0 ? .9 : .78, k) * (i == 0 ? .75 : .3) * (1. - cover) * smoothstep(.04, .3, d.y); }
        c = mix(c, vec3(.018, .032, .055), smoothstep(.02, -.08, d.y)); float mine = smoothstep(5., 2., distance(cameraPosition, vec3(0., 9., 23.)) - .5); gl_FragColor = vec4(c, mix(smoothstep(-.03, .06, d.y), smoothstep(-.34, -.14, d.y), mine));
        #include <colorspace_fragment>
      }` });
  own.push(m); const o = new T.Mesh(new T.SphereGeometry(50, 32, 20), m); o.frustumCulled = false; o.renderOrder = -5; o.name = 'glow'; c.w.g.add(o);
}

/* ---------- the rooms beyond ---------- */
const IRON = [0x1c1816, 0x2c2622];
// what a wall stands on, past the edge of the floor
function footing(c, e, deep = 2.6) { const [x, z] = e.at(0, deep / 2 - 0.1); c.block(x, -0.2, z, e.L + 1.2, 0.36, deep, PALE, e.yaw); c.block(x, -8.4, z, e.L + 0.8, 16, deep - 0.3, [0x1d1f22, 0x625b52], e.yaw); c.deck(-0.014, e.at(-e.L / 2 - 0.6, -0.35), e.at(e.L / 2 + 0.6, -0.35), e.at(e.L / 2 + 0.6, deep - 0.3), e.at(-e.L / 2 - 0.6, deep - 0.3)); }
const mine = (c, room, work) => { const was = c.base; c.base = room.y; work((u, v) => [room.x + u, room.z + v], (a, r) => [room.x + sin(a * RAD) * r, room.z + cos(a * RAD) * r]); c.base = was; };
// one candle in a crowd of them, and what has run from them
const vigil = (c, x, z, k = 1) => { c.heap(x, z, k); c.solid(x, z, 0.55 * k); };

// where one comes in: a gate in the dark, and two who keep no list
function porch(c, room) {
  mine(c, room, (at) => { c.put('hallGate', ...at(0, 5.2), 0, 0.62, 0); for (const s of SIDES) { c.put('hallPostWax', ...at(s * 2.7, 4.2), 0, 1.15); c.solid(...at(s * 2.7, 4.2), 0.7); c.put('hallSoulSaint', ...at(s * 5.0, 1.2), -s * H * 0.8, 0.85); c.solid(...at(s * 5.0, 1.2), 0.6); c.put('hallLantern', ...at(s * 4.7, -3.2), s, 0.8); c.solid(...at(s * 4.7, -3.2), 0.4); vigil(c, ...at(s * 4.4, 2.4), 0.9); } });
}
// the small rotunda behind the shelves: two storeys of the same bays, and desks for the few who still read
function reading(c, room) {
  const { R } = c, n = 12, turn = bay(0, DOORS[0]), a0 = atan2(turn.n[0], turn.n[1]) / RAD, L = 2 * (AISLE + 0.12) * Math.tan(PI / n), open = [0, 8], Y = 6.62;
  mine(c, room, (_, go) => {
    for (let i = 0; i < n; i++) {
      const a = a0 + i * 30, yaw = a * RAD + PI, to = (v) => go(a, AISLE + 0.12 + v), k = L / 5.6, way = open.includes(i); { const [x, z] = to(1.4); c.block(x, -8.2, z, L * 1.2, 16, 4.4, [0x1d1f22, 0x625b52], yaw); }
      c.put(way ? 'hallSoulDoor' : 'hallSoulArch', ...to(0), yaw, 1, 0, k * (i === 8 ? 1.12 : 1)); if (!way) c.put('hallSoulShelf', ...to(2.15), yaw, 0.8, 0.5, 0.8); blocksSight(c.w, ...to(0), 2.4, 13);
      c.put('hallSoulBay', ...to(0), yaw, 1, Y, k); c.put('hallSoulShelf', ...to(3.4), yaw, 0.98, Y); if (i % 3 === 1) c.put('hallSoulSaint', ...to(2.4), yaw, 1, Y);
      for (const [y, h, d] of [[13.0, 0.5, 1.5], [13.5, 0.34, 1.9]]) block(c, ...((p) => [p[0], y + room.y + h / 2, p[1]])(to(0.95)), L * 1.08, h, d, yaw); { const [x, z] = to(2.4); c.block(x, 13.7, z, L * 1.35, 0.4, 3.6, ASH, yaw); }
      const p = go(a + 15, (AISLE + 0.12) / cos(PI / n)); c.put('hallPier', ...p, (a + 15) * RAD + PI, 1.02); if (i % 2 === 0) c.put('hallRib', ...go(a + 15, (AISLE - 0.2) / cos(PI / n)), (a + 15) * RAD + PI, 1); if (i % 4 !== 2) c.heap(...go(a + 11, AISLE - 0.7), 0.9);
      bright(c.w, 1.4, () => { if (i % 2) c.put('hallSoulRun', ...go(a + 3, AISLE + 0.0), yaw, 0.62 + 0.1 * (i % 3), Y + 0.02); if (!way && i % 3) c.put('hallSoulRun', ...go(a - 5, AISLE + 0.05), yaw, 0.45, 1.06); });
    }
    // the shelves that stand free, two back to back, and a desk at the head of each
    for (const i of [2, 4, 6, 10]) { const a = a0 + i * 30, q = a * RAD, t = [cos(q), -sin(q)]; for (const [y, h, w, d] of [[3.95, 0.2, 4.15, 1.75], [4.15, 0.16, 4.35, 2.05]]) { const [X, Z] = go(a, 6.9); c.kit.add(box(w, h, d).rotateY(q + H), [0x3c2c20, 0x5c4531], { p: [X, y + h / 2, Z], tex: ['plank', 2] }); } for (let j = 0; j < 5; j++) unlit(c.w, () => c.put(j % 2 ? 'hallHeap' : 'lampLantern', ...go(a, 5.4 + j * 0.75), j, j % 2 ? 0.7 : 1.1, 4.3)); for (const s of SIDES) { const [x, z] = go(a, 6.9); c.put('hallSoulShelf', x + t[0] * s * 0.42, z + t[1] * s * 0.42, q + (s > 0 ? H : -H), 0.56); } for (const r of [5.3, 6.4, 7.5, 8.5]) c.solid(...go(a, r), 0.75); c.put('hallSoulSaint', ...go(a, 4.55), q + PI, 0.5); c.solid(...go(a, 4.5), 0.5); }
    c.put('hallDais', ...go(0, 0), 0, 0.42); c.put('hallSoulSaint', ...go(0, 0), a0 * RAD, 1.05, 0.33); c.solid(...go(0, 0), 1.75); for (let i = 0; i < 7; i++) c.put('hallHeap', ...go(a0 + 26 + i * 51, 1.25), i, 0.75, 0.33); c.corona(...go(0, 0), 8.6, 1.5, 12);
    for (const a of [a0 + 90, a0 + 150, a0 + 270, a0 - 30]) { const [x, z] = go(a, 6.3); c.put('hallTable', x, z, (a + 90) * RAD, 1); c.solid(x, z, 1.1); c.lamp(x, 1.7, z, 0.9); }
    puddles(c, [[...go(a0 + 40, 7), 0.9], [...go(a0 + 200, 5), 1.1], [...go(a0 - 40, 4), 0.8]]);
  });
}
// the yard where they began to mend the dome: a broken wall to the east, a balustrade to the south, and open night on the side of the painting
function walled(c, e) {
  const seen = e.n[1] < -0.15 && e.x < 27, tall = !seen && e.L > 5 && e.x > 27 && e.n[1] < 0.75;
  if (!tall) return c.rail(e, { wax: seen ? 0.12 : 0.5, runs: 0.2 });
  broken(c, e, [e.n[1] < -0.3 ? 'hallRuin' : 'hallLow']);
}
function broken(c, e, seq) { c.wall(e, seq, { wax: 0.65, piers: false }); const n = max(1, round(e.L / 6.7)); for (let i = 0; i <= n; i++) c.put('hallPier', ...e.at((i / n - 0.5) * e.L, 1.2), e.yaw, 0.74 + 0.1 * ((i * 7) % 3)); }
function hoist(c, room) {
  const a0 = atan2(bay(0, DOORS[1]).n[0], bay(0, DOORS[1]).n[1]) / RAD, { R } = c;
  mine(c, room, (_, go) => {
    // the crane that was to set the last stone, and the stone
    const foot = go(a0 + 200, 6.2), yaw = (a0 + 200) * RAD + H, top = [foot[0] + cos(yaw) * 8.4 * 1.15, 6.6 * 1.15, foot[1] - sin(yaw) * 8.4 * 1.15]; c.put('hallDais', ...foot, 0, 0.5); c.put('lampCrane', ...foot, yaw, 1.15, 0.35); c.solid(...foot, 2.2);
    const Y = room.y; c.slack([top[0], top[1] + Y + 0.3, top[2]], [top[0], Y + 3.3, top[2]], 0, 0.09); for (let i = 0; i < 5; i++) { const t = (i - 2) * 0.2; block(c, top[0] + sin(t) * 3.4 * cos(yaw), Y + 2.9 - (1 - cos(t)) * 3.4, top[2] - sin(t) * 3.4 * sin(yaw), 0.72, 0.62, 0.9, yaw, 0, 0.7); } c.put('hallBlocks', top[0], top[2], yaw, 0.55); c.solid(top[0], top[2], 1.5);
    // voussoirs in rows, numbered by nobody
    for (const [a, r, n] of [[a0 + 60, 7.4, 6], [a0 - 62, 7.2, 5], [a0 + 150, 7.6, 5]]) { const [x, z] = go(a, r), q = (a + 90) * RAD; for (let i = 0; i < n; i++) for (let j = 0; j < 2 - (i % 3 === 2); j++) { const u = (i - (n - 1) / 2) * 0.98; block(c, x + sin(q) * u, Y + 0.32 + j * 0.62, z + cos(q) * u, 0.7, 0.6, 0.86, q + R(-0.1, 0.1), 0, 0.85); } for (const u of [-1.7, 0, 1.7]) c.solid(x + sin(q) * u, z + cos(q) * u, 0.85); }
    for (const [a, r, k] of [[a0 + 95, 8, 0.8], [a0 - 95, 8, 0.75], [a0 + 235, 8, 0.7]]) { c.put('hallBlocks', ...go(a, r), a, k); c.solid(...go(a, r), 1.7 * k); } for (const a of [a0 + 112, a0 - 118]) c.fire(...go(a, 7.9), 1); c.put('hallSpool', ...go(a0 + 178, 8.2), 0.4, 0.9); c.solid(...go(a0 + 178, 8.2), 1.3);
    // the stairs that led up to the dome, as they are seen through the broken wall
    { const a = a0 + 216, d = [sin(a * RAD), cos(a * RAD)], side = 1.9, off = ([x, z]) => [x + cos(a * RAD) * side, z - sin(a * RAD) * side], k = 0.68, run = 3.2 * k; for (let i = 0; i < 4; i++) { const [x, z] = off(go(a, 10.4 + i * run)); c.put('hallSteps', x, z, a * RAD + PI, k, i * 1.6 * k); c.block(x + d[0] * run / 2, i * 1.6 * k - 8.02, z + d[1] * run / 2, 4.6, 16, run + 0.05, [0x23221f, 0x7a7166], a * RAD); } const [x, z] = off(go(a, 10.4 + 4 * run + 1.4)); c.block(x, 6.4 * k - 8.02, z, 6.4, 16, 3, [0x23221f, 0x7a7166], a * RAD); unlit(c.w, () => c.put('hallRuin', x + d[0] * 0.9, z + d[1] * 0.9, a * RAD + PI, 0.62, 6.4 * k)); c.deck(6.4 * k + 0.01, ...[[-3.2, -1.5], [3.2, -1.5], [3.2, 1.5], [-3.2, 1.5]].map(([u, v]) => [x + cos(a * RAD) * u + d[0] * v, z - sin(a * RAD) * u + d[1] * v])); }
    c.medal(...go(0, 0), 4.6, 'seals'); puddles(c, [[...go(a0 + 20, 6), 1], [...go(a0 - 110, 5.5), 0.9]]);
  });
}
// every wall of the store is shelves
function shelved(c, e) {
  footing(c, e); if (e.L < 3.2) { c.put('hallPier', ...e.at(0, 0.9), e.yaw, 0.72); return; }
  const n = max(1, round(e.L / 5)), k = e.L / n / 7; for (let i = 0; i < n; i++) { const u = ((i + 0.5) / n - 0.5) * e.L; c.put('hallSoulShelf', ...e.at(u, 0.62), e.yaw, k * 1.04); c.put('hallSoulShelf', ...e.at(u, 0.62), e.yaw, k * 1.04, 7.1 * k); blocksSight(c.w, ...e.at(u, 0.6), 2.2, 8); }
  for (let i = 0; i <= n; i++) c.put('hallPier', ...e.at((i / n - 0.5) * e.L, 0.75), e.yaw, 0.8);
  { const [x, z] = e.at(0, 0.9); for (const [y, h, d] of [[14 * k, 0.4, 1.5], [14 * k + 0.4, 0.3, 1.9]]) block(c, x, c.base + y + h / 2, z, e.L + 0.8, h, d, e.yaw); }
  for (let u = -e.L / 2 + 1; u < e.L / 2 - 0.6; u += 0.62) if (c.R() < 0.75) unlit(c.w, () => c.put('lampLantern', ...e.at(u + c.R(-0.1, 0.1), -0.25 - c.R(0.35)), c.R(TAU), c.R(0.8, 1.15)));
}
// lamps that were filled and never given to anyone, round a lantern that was never lit
function lamps(c, room) {
  const { R, w } = c; mine(c, room, (_, go) => {
    const a0 = room.a_ ?? bay(0, DOORS[0]).yaw / RAD + 240; unlit(w, () => c.put('hallSoulShrine', ...go(0, 0), 0.2, 0.6)); c.solid(...go(0, 0), 4.15); c.lamp(room.x, 6.4, room.z + 1.5, 7, 0x9ab8e0, 13);
    let lit = 0; for (const [r, n] of [[3.5, 22], [3.95, 25]]) for (let i = 0; i < n; i++) { const a = a0 + (i / n) * 360 + R(-4, 4); if (abs(((a - a0 + 540) % 360) - 0) < 26 || abs(((a - 270 + 540) % 360) - 180) < 32) continue; const put = () => c.put('lampLantern', ...go(a, r + R(-0.12, 0.12)), R(TAU), R(0.8, 1.2)); if (lit++ % 11 === 4) put(); else unlit(w, put); }
    // beams across, and from them the ones that hang
    for (const s of [-4.6, 0, 4.6]) { const q = (a0 + 90) * RAD, [x, z] = [room.x + sin(a0 * RAD) * s, room.z + cos(a0 * RAD) * s]; c.kit.add(box(18.4, 0.5, 0.42).rotateY(q - H), [0x3a2a1e, 0x4c3727], { p: [x, 9.3, z], tex: ['plank', 4] }); for (let i = 0; i < 12; i++) { const u = -7.6 + i * 1.38 + R(-0.3, 0.3); if (!s && abs(u) < 2.6) continue; const X = x + sin(q) * u, Z = z + cos(q) * u, y = R(4.3, 7.6), put = () => c.put('lampLantern', X, Z, R(TAU), 1.25, y); c.kit.add(cyl(0.02, 0.02, 8.15 - y, 4), IRON, { p: [X, (9.1 + y + 0.95) / 2, Z] }); if (i % 6 === 2) put(); else unlit(w, put); } }
    for (const [a, r] of [[60, 7], [120, 7.1], [240, 7.1], [300, 7]]) { const p = go(a0 + a, r); c.put('hallRack', ...p, (a0 + a) * RAD + PI, 1.15); c.solid(...p, 1.3); c.heap(...go(a0 + a + 13, r - 0.4), 0.8); }
    puddles(c, [[...go(a0 + 90, 5.6), 1], [...go(a0 + 215, 5.8), 0.9]]);
  });
}
// the loft: rails over the drop, and at its back a gantry between two broken bays
function beamed(c, e, room) {
  const out = (e.x - room.x) * sin(LOFT()) + (e.z - room.z) * cos(LOFT()); if (out > 6 && e.L > 5) return broken(c, e, ['hallLow', 'hallRuin']); c.rail(e, { wax: 0.45 });
}
const LOFT = () => (atan2(bay(0, DOORS[1]).n[0], bay(0, DOORS[1]).n[1]) / RAD + 108) * RAD;
function timber(c, room) {
  const a0 = LOFT() / RAD, { R } = c; mine(c, room, (_, go) => {
    const face = a0 * RAD + PI, w0 = go(a0, 3.6); c.put('hallWinch', ...w0, face, 0.86); for (const u of [-4.2, -2, 0, 2, 4.2]) c.solid(w0[0] + cos(face) * u, w0[1] - sin(face) * u, 1.15);
    for (const s of [-1]) { const f = go(a0 + s * 78, 6.9), yaw = (a0 + s * 78) * RAD - H; c.put('lampCrane', ...f, yaw, 0.95); c.solid(...f, 1.7); const x = f[0] + cos(yaw) * 8, z = f[1] - sin(yaw) * 8, Y = room.y; c.slack([x, Y + 6.2, z], [x, Y + 0.4, z], 0, 0.08); c.put('lampChandelier', x, z, 0.3, 1.2, 0.4); }
    for (const [a, r, k] of [[a0 + 130, 6.6, 1], [a0 - 130, 6.6, 1]]) { c.put('hallSpool', ...go(a, r), a, k); c.solid(...go(a, r), 1.4); for (let i = 0; i < 3; i++) { const p = go(a + 14 + i * 9, r + 0.5 - (i % 2) * 0.8); c.put('hallBarrel', ...p, i, 0.95); c.solid(...p, 0.55); } }
    for (const s of SIDES) { c.put('hallPostWax', ...go(a0 + 180 + s * 27, 7.6), face, 1); c.fire(...go(a0 + s * 38, 7.4), 0.9); vigil(c, ...go(a0 + s * 105, 7.2), 1); } c.medal(...go(a0 + 180, 2.4), 3.4, 'seals'); puddles(c, [[...go(a0 + 100, 5), 1], [...go(a0 + 20, 1), 0.8]]);
  });
}
