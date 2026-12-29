// The rotunda of the uncounted: three storeys of shelves for those nobody counted, and all of their lights in one lantern.
// After stages/11_uncounted_soul_court.jpg. Its thirteen painted piers stand where they are painted; the south side has fallen.
import { T, TAU, rng, box, cyl } from '../gfx.js';
import { paint, stone } from '../terrace_parts.js';
import { lit, worn as hewn } from '../hall_floor.js';
import { blocksSight } from '../realm_stone.js';
import { propMat as kitMat } from '../props.js';
import { NIGHT_RECORDS, prop, propMat } from '../realmprops.js';
import { NOISE } from '../fxkit.js';
import { H, SIDES, ASH, PALE, STEP } from '../hall_mason.js';

const { sin, cos, abs, max, min, hypot, atan2, sqrt, PI, round, floor } = Math, RAD = PI / 180;

/* ---------- where the piers stand ---------- */
// Degrees from north for the piers -6 to 6, on the ground and above it. The ring is a little longer than it is wide, and the storeys
// step in and out by a hand. low: how much lower everything lies at the north than at the sides
const RING = [
  { r: 15.8, c: 1.62, e: 1.07, low: 0.07, at: [-123.5, -98.9, -79.8, -61.8, -41.9, -21.1, 0.1, 21, 44.2, 63.9, 82.5, 100.4, 123.5] },
  { r: 15.98, c: 2.0, e: 1.06, low: 0.09, at: [-127, -99.2, -80.1, -61.8, -41.7, -21.1, 0.1, 21, 44.3, 63.8, 82.1, 100.7, 127] },
];
const pier = (storey, i) => { const q = RING[storey && 1], a = q.at[i + 6] * RAD; return { x: q.r * sin(a), z: q.c - q.r * q.e * cos(a), k: 1 - q.low * cos(a) }; };
// the bay between pier i and the next: its middle, which way it looks, how wide it is
const bay = (storey, i) => { const a = pier(storey, i), b = pier(storey, i + 1), dx = b.x - a.x, dz = b.z - a.z, L = hypot(dx, dz), n = [-dz / L, dx / L]; return { a, b, L, x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, k: (a.k + b.k) / 2, n, t: [dx / L, dz / L], yaw: atan2(n[0], n[1]), at(u, v) { return [this.x + this.t[0] * u + n[0] * v, this.z + this.t[1] * u + n[1] * v]; } }; };
const FLOORS = [0, 6.62, 13.72], CORNICE = 21.6; // of the three storeys
const SOUTH = 0.3, DOORS = [-2, 1], FIRST = -6, LAST = 5, AISLE = 10.4;

export function plan(o) {
  const door = o.rect('The Uncounted Door', 0, 26, 12, 9, 1.4);
  // the floor ends at the benches; at the south, where the wall is down, at a balustrade
  const sides = []; for (let i = FIRST; i <= LAST; i++) { const b = bay(0, i), [x, z] = b.at(0, 0.12); sides.push([atan2(-b.n[0], -b.n[1]) / RAD, -(x * b.n[0] + z * b.n[1])]); }
  for (const a of [40, 20, 0, -20, -40]) sides.push([a, 17.2]);
  const court = o.poly('The Uncounted Soul', 0, 0, sides, { boss: true, enter: [0, 8.4] });
  o.path(door, court, 2.6);
  // the two ways out go through the wall. A room stands square to the way that leads to it: [sides, metres to each], and `far` from the wall
  const out = (i, far) => { const b = bay(0, i), [fx, fz] = b.at(0, 5), [x, z] = b.at(0, -far); return { turn: atan2(b.n[0], b.n[1]) / RAD, way: { from: { x: fx, z: fz }, to: { x, z } } }; };
  const L = out(DOORS[0], 33), R = out(DOORS[1], 23.2), to = ({ x, z }, a, far) => [x + sin(a * RAD) * far, z + cos(a * RAD) * far];
  const aisles = o.round('The Reading Aisles', L.way.to.x, L.way.to.z, 12, AISLE, { turn: L.turn }), yard = o.round('The Crane Yard', R.way.to.x, R.way.to.z, 10, 10.2, { turn: R.turn });
  o.path(court, aisles, 1.5, L.way); o.stairs(court, yard, 1.5, 4, { ...R.way, lead: 5.4 });
  const w = L.turn + 240, e = R.turn + 108, store = o.rect('The Store of Unnamed Lamps', ...to(L.way.to, w, AISLE + 14.5), 17, 17, 3, { turn: w }); o.path(aisles, store, 1.9);
  const loft = o.rect('The Hoisting Loft', ...to(R.way.to, e, 26), 17, 17, 3, { turn: e }); o.stairs(yard, loft, 3, 2);
  o.start = court; o.view = { room: court, clear: 14, tone: { expo: 0.9 }, pitch: 0.36, radius: 24, shot: { yh: 606, f: 1200, h: 9, at: [1288, 1075] } };
}

/* ---------- the floor ---------- */
const DARK = '#564c41', tone = (R, k, a = 1) => { const v = R(-9, 9); return `rgba(${(158 * k + v) | 0},${(149 * k + v) | 0},${(139 * k + v * 0.8) | 0},${a})`; };
const crack = (c, R, x, y, u, v, w) => { c.lineWidth = w; c.beginPath(); c.moveTo(x, y); for (let i = 1; i <= 5; i++) { const k = i / 5, d = hypot(u - x, v - y) * 0.08 * (i < 5); c.lineTo(x + (u - x) * k + R(-d, d), y + (v - y) * k + R(-d, d)); } c.stroke(); };
// clouds of tone at every size, for the face of worn stone. They close on themselves on every side
function clouds(seed, S, layers) {
  const R = rng(seed), sum = new Float32Array(S * S), sm = (t) => t * t * (3 - 2 * t);
  for (const [n, k] of layers) { const G = Array.from({ length: n * n }, () => R(-1, 1)), at = (i, j) => G[(j % n) * n + (i % n)]; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const X = (x / S) * n, Y = (y / S) * n, i = floor(X), j = floor(Y), f = sm(X - i), g = sm(Y - j); sum[y * S + x] += k * ((at(i, j) * (1 - f) + at(i + 1, j) * f) * (1 - g) + (at(i, j + 1) * (1 - f) + at(i + 1, j + 1) * f) * g); } }
  return sum;
}
let faces; const stoneFace = () => { if (faces) return faces; const S = 512, c = paint(S), d = c.createImageData(S, S), F = clouds(5407, S, [[8, 0.5], [21, 0.6], [57, 0.75], [140, 0.8], [256, 0.6]]); F.forEach((f, i) => { const v = 128 + 46 * f; d.data.set([v, v, v, 255], i * 4); }); c.putImageData(d, 0, 0); return (faces = c.canvas); };
function worn(c, R, W, Ht, blots, grains) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'overlay'; for (const [size, a] of [[W / 2, 0.2], [W / 6, 0.22]]) { c.globalAlpha = a; for (let x = 0; x < W; x += size) for (let y = 0; y < Ht; y += size) c.drawImage(stoneFace(), x, y, size, size); } c.globalAlpha = 1;
  c.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < blots; i++) { const x = R(W), y = R(Ht), r = R(0.02, 0.12) * W, light = R() < 0.36; for (const u of [x, x - W, x + W]) { const g = c.createRadialGradient(u, y, 0, u, y, r); const a = light ? R(0.03, 0.09) : R(0.05, 0.17); g.addColorStop(0, light ? `rgba(200,180,150,${a})` : `rgba(20,16,14,${a})`); g.addColorStop(1, light ? 'rgba(200,180,150,0)' : 'rgba(20,16,14,0)'); c.fillStyle = g; c.fillRect(u - r, y - r, 2 * r, 2 * r); } }
  for (let i = 0; i < grains; i++) { c.fillStyle = R() < 0.6 ? `rgba(24,18,15,${R(0.05, 0.24)})` : `rgba(210,192,160,${R(0.03, 0.13)})`; c.fillRect(R(W), R(Ht), R(1, 4), R(1, 3)); }
}
// one stone from r0 to r1 and from a0 to a1, a little out of true. p(r, a): where that is on the canvas
function flag(c, R, p, r0, r1, a0, a1, gap) {
  const mid = (r0 + r1) / 2, g = gap / mid, j = () => R(-0.028, 0.028), n = 6, P = [], q = [j(), j(), j(), j()], rough = () => R(-0.006, 0.007), at = (r, a) => P.push(p(r, a));
  for (let i = 0; i <= n; i++) at(r1 - gap + q[0] * (1 - i / n) + q[1] * (i / n) - abs(q[2]) * 0.6 - rough() - (i % n ? 0 : R(0.05)), a0 + g + ((a1 - a0 - 2 * g) * i) / n); const side = (a, from, to, s) => { for (const t of [0.2, 0.4, 0.6, 0.8]) at(from + (to - from) * t, a + (s * rough()) / mid); }; side(a1 - g, r1 - gap, r0 + gap, -1);
  for (let i = n; i >= 0; i--) at(r0 + gap + abs(q[3]) * 0.5 + rough() + (i % n ? 0 : R(0.05)), a0 + g + ((a1 - a0 - 2 * g) * i) / n); side(a0 + g, r0 + gap, r1 - gap, 1);
  c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = tone(R, R() < 0.05 ? R(0.76, 0.84) : R(0.87, 1.07)); c.fill(); c.fillStyle = R() < 0.5 ? `rgba(70,84,100,${R(0.13)})` : `rgba(120,84,48,${R(0.1)})`; c.fill(); c.save(); c.clip();
  // it lies a little aslant; round it runs a dark hollow and inside that a worn lip
  const X = P.map((q) => q[0]), Y = P.map((q) => q[1]), mx = (min(...X) + max(...X)) / 2, my = (min(...Y) + max(...Y)) / 2, rr = hypot(max(...X) - mx, max(...Y) - my), w = R(TAU), sag = R(0.06, 0.26), f = c.createLinearGradient(mx - cos(w) * rr, my - sin(w) * rr, mx + cos(w) * rr, my + sin(w) * rr);
  f.addColorStop(0, `rgba(222,204,174,${sag * 0.6})`); f.addColorStop(0.5, 'rgba(0,0,0,0)'); f.addColorStop(1, `rgba(14,10,8,${sag})`); c.fillStyle = f; c.fillRect(mx - 2 * rr, my - 2 * rr, 4 * rr, 4 * rr); c.lineWidth = 6; c.strokeStyle = 'rgba(20,15,12,.15)'; c.stroke(); c.lineWidth = 4; c.strokeStyle = `rgba(214,194,162,${R(0.08, 0.26)})`; c.stroke();
  hewn(c, P, R, 112, 0.2);
  // its edge towards the lantern is lit, the other in shade
  const edge = (r, w, col) => { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); for (let i = 0; i <= n; i++) { const [x, y] = p(r, a0 + g + ((a1 - a0 - 2 * g) * i) / n); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }; edge(r0 + gap + 0.03, 3, `rgba(236,212,172,${R(0.1, 0.3)})`); edge(r1 - gap - 0.02, 3, `rgba(20,15,12,${R(0.15, 0.35)})`);
  if (R() < 0.3) { c.strokeStyle = 'rgba(22,16,13,.5)'; const A = p(r0, a0 + (a1 - a0) * R(0.2, 0.8)), B = p(r1, a0 + (a1 - a0) * R(0.2, 0.8)); crack(c, R, ...A, ...B, 1.6); } c.restore();
}
const course = (c, R, p, r0, r1, size, gap, from = 0, to = TAU) => { const n = max(1, round(((to - from) * (r0 + r1)) / 2 / size)), cut = [from]; for (let i = 1; i < n; i++) cut.push(from + ((i + R(-0.24, 0.24)) / n) * (to - from)); cut.push(to); for (let i = 0; i < n; i++) flag(c, R, p, r0, r1, cut[i], cut[i + 1], gap); };
// the ground between two rings, cut up at random until no piece is longer than `size`: no seam runs far
// q: the same ground with its lines drawn askew, more in the middle of it than at its edges
const askew = (p, r0, r1, A = TAU, e = 0) => (r, a) => { const m = min(1, max(0, (r - r0) / 0.7), max(0, (r1 - r) / 0.7)), n = e ? min(1, max(0, ((((a % A) + A) % A) - e) * 9), max(0, (A - e - (((a % A) + A) % A)) * 9)) : 1, b = a * 8; return p(r + m * (0.05 * sin(b * 2 + r * 1.3) + 0.03 * sin(b * 3 - r * 1.7 + 1)), a + (n * (0.06 * sin(r * 1.5 + b * 2) + 0.03 * sin(r * 1.9 - b * 3 + 2))) / r); };
function rubble(c, R, p, r0, r1, a0, a1, size, gap) {
  const w = (a1 - a0) * (r0 + r1) / 2, h = r1 - r0, big = max(w, h); if (big < size * R(0.6, 1.6)) return flag(c, R, p, r0, r1, a0, a1, gap);
  const t = R(0.36, 0.64); if (w > h * 1.05) { const m = a0 + (a1 - a0) * t; rubble(c, R, p, r0, r1, a0, m, size, gap); rubble(c, R, p, r0, r1, m, a1, size, gap); } else { const m = r0 + h * t; rubble(c, R, p, r0, m, a0, a1, size, gap); rubble(c, R, p, m, r1, a0, a1, size, gap); }
}
const WOOD = [0x44342a, 0x64493a], OLD = [0x3b322a, 0x62554a];
const RUNES = [[[0, 0, 0, 1], [0, 1, 0.6, 0.7], [0, 0.6, 0.6, 0.3]], [[0, 0, 0, 1], [0, 1, 0.55, 0.75], [0.55, 0.75, 0, 0.5], [0, 0.5, 0.6, 0]], [[0, 0, 0, 1], [0, 1, 0.6, 0.6], [0.6, 0.6, 0.6, 0]], [[0, 0, 0.6, 1], [0.6, 0, 0, 1]], [[0, 0, 0, 1], [0.6, 0, 0.6, 1], [0, 0.7, 0.6, 0.35]], [[0.3, 0, 0.3, 1], [0, 0.65, 0.3, 1], [0.3, 1, 0.6, 0.65]], [[0, 1, 0.55, 0.75], [0.55, 0.75, 0, 0.3], [0, 0.3, 0.55, 0]], [[0, 0, 0, 1], [0, 0.8, 0.5, 0.5], [0.5, 0.5, 0, 0.2]], [[0, 0, 0, 1], [0.6, 0, 0.6, 1], [0, 1, 0.6, 0.5], [0, 0.5, 0.6, 1]], [[0.3, 0, 0.3, 1], [0, 0.3, 0.6, 0.7]]];
RUNES.push([[0, 0, 0, 1], [0, 0.5, 0.6, 1], [0, 0.5, 0.6, 0]], [[0, 0, 0.3, 1], [0.3, 1, 0.6, 0]], [[0, 1, 0.6, 1], [0.6, 1, 0, 0], [0, 0, 0.6, 0]], [[0, 0, 0, 1], [0, 1, 0.6, 1], [0.6, 1, 0.6, 0]], [[0.3, 0, 0.3, 1], [0, 0.5, 0.3, 0.8], [0.3, 0.8, 0.6, 0.5], [0, 0.2, 0.3, 0.5], [0.3, 0.5, 0.6, 0.2]], [[0, 0.5, 0.3, 1], [0.3, 1, 0.6, 0.5], [0.6, 0.5, 0.3, 0], [0.3, 0, 0, 0.5]]);
const DISC = 9.72, WIDE = 17.4;
// the round in the middle: flags between two rings, eight seals, and the names that were never read out
function middle(seed) {
  const S = 2048, k = S / 2 / DISC, c = paint(S), R = rng(seed), p = (r, a) => [S / 2 + sin(a) * r * k, S / 2 + cos(a) * r * k], ring = (r, w, col) => { c.lineWidth = w * k; c.strokeStyle = col; c.beginPath(); c.arc(S / 2, S / 2, r * k, 0, TAU); c.stroke(); };
  c.fillStyle = DARK; c.beginPath(); c.arc(S / 2, S / 2, S / 2 - 1, 0, TAU); c.fill();
  course(c, R, p, 0.02, 5.5, 5, 0.02); for (let i = 0; i < 16; i++) rubble(c, R, askew(p, 5.6, 8.48), 5.6, 8.48, (i / 16) * TAU, ((i + 1) / 16) * TAU, 1.16, 0.004); course(c, R, p, 9.2, 9.66, 1.2, 0.008);
  c.lineWidth = 0.6 * k; c.strokeStyle = '#91867a'; c.beginPath(); c.arc(S / 2, S / 2, 8.86 * k, 0, TAU); c.stroke(); for (const [r, w] of [[5.56, 0.025], [8.52, 0.035], [9.17, 0.03], [9.69, 0.03]]) { ring(r, w * 0.4, 'rgba(26,20,17,.4)'); ring(r + w * 0.8, 0.02, 'rgba(214,190,150,.42)'); }
  const cut = (draw) => { for (const [d, w, col] of [[0, 0.022, 'rgba(32,25,20,.62)'], [0.018, 0.014, 'rgba(226,204,166,.36)']]) { c.lineWidth = w * k; c.strokeStyle = col; c.beginPath(); draw(d); c.stroke(); } };
  for (let i = 0; i < 128; i++) { const a = (i / 128) * TAU, g = RUNES[floor(R(RUNES.length))], z = i % 16 === 8; c.save(); c.translate(...p(8.86, a)); c.rotate(-a); c.scale(k * 0.84, k * 0.96); for (const [d, w, col] of [[0, 0.036, 'rgba(34,26,21,.7)'], [0.02, 0.014, 'rgba(222,200,160,.4)']]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); if (z) for (let q = 0; q < 4; q++) { const b = (q * PI) / 2; c.moveTo(d, d); c.arc(d + sin(b) * 0.1, d + cos(b) * 0.1, 0.06, 0, TAU); } else for (const [x, y, u, v] of g) { c.moveTo((x - 0.3) * 0.42 + d, (0.5 - y) * 0.38 + d); c.lineTo((u - 0.3) * 0.42 + d, (0.5 - v) * 0.38 + d); } c.stroke(); } c.restore(); }
  for (let i = 0; i < 8; i++) {
    const [x, y] = p(7.02, (i / 8) * TAU), arc = (r) => (d) => c.arc(x + d * k, y + d * k, r * k, 0, TAU); c.fillStyle = '#82776a'; c.beginPath(); c.arc(x, y, 1.42 * k, 0, TAU); c.fill(); 
    for (const r of [1.4, 1.34, 1.2, 0.95, 0.86]) cut(arc(r)); cut((d) => { for (let q = 0; q < 8; q++) { const a = (q / 8) * TAU; c.moveTo(x + (sin(a) * 0.86 + d) * k, y + (cos(a) * 0.86 + d) * k); c.lineTo(x + (sin(a) * 1.22 + d) * k, y + (cos(a) * 1.22 + d) * k); } });
    const turned = -(i / 8) * TAU, on = (a, r, d) => [x + (sin(a + turned) * r + d) * k, y + (cos(a + turned) * r + d) * k]; for (const f of [0, PI / 3]) cut((d) => { for (let q = 0; q <= 3; q++) { const P = on(f + (q / 3) * TAU, 0.79, d); q ? c.lineTo(...P) : c.moveTo(...P); } });
    { const g = c.createRadialGradient(x - 6, y - 6, 0, x, y, 0.5 * k); g.addColorStop(0, '#b6ab95'); g.addColorStop(0.7, '#94897a'); g.addColorStop(1, '#6a5f53'); c.fillStyle = g; c.beginPath(); c.arc(x, y, 0.5 * k, 0, TAU); c.fill(); } cut(arc(0.5)); cut(arc(0.44));
    for (let q = 0; q < 4; q++) { const a = (q / 4) * TAU; c.fillStyle = 'rgba(150,138,120,.7)'; c.beginPath(); c.moveTo(...on(a - 0.09, 0.88, 0)); c.lineTo(...on(a, 1.52, 0)); c.lineTo(...on(a + 0.09, 0.88, 0)); c.fill(); cut((d) => { c.moveTo(...on(a - 0.09, 0.88, d)); c.lineTo(...on(a, 1.52, d)); c.lineTo(...on(a + 0.09, 0.88, d)); }); }
  }
  c.lineWidth = 0.46 * k; c.strokeStyle = 'rgba(206,190,164,.2)'; c.beginPath(); c.arc(S / 2, S / 2, 9.44 * k, 0, TAU); c.stroke(); // the kerb is paler
  worn(c, R, S, S, 260, 30000); return c;
}
// an eighth of what lies round it, laid out flat: across it goes round, down it goes in
function around(seed) {
  const c = paint(1536), cv = c.canvas; cv.height = 1100; const W = 1536, Ht = 1100, A = TAU / 8, kr = Ht / (WIDE - DISC), R = rng(seed), p = (r, a) => [(a / A) * W, (WIDE - r) * kr];
  c.fillStyle = DARK; c.fillRect(0, 0, W, Ht); const s = 0.36, at = (r) => s / r;
  // only the kerb is a ring of its own; what lies inside and outside it was laid as the stones came
  course(c, R, p, 13.68, 14.28, 1.25, 0.007); for (let i = 0; i < 4; i++) rubble(c, R, askew(p, 14.31, 17.4, A), 14.31, 17.4, (i / 4) * A, ((i + 1) / 4) * A, 1.3, 0.004);
  // between the strips: they run out from the round in the middle of the picture, so what lies between them goes over its edges
  const e = at(11.6); for (const off of [0, -A]) { const Q = rng(seed + 5), q = askew((r, a) => p(r, a + A / 2 + off), 9.74, 13.65, A, e); for (let i = 0; i < 4; i++) rubble(c, Q, q, 9.74, 13.65, e + (i / 4) * (A - 2 * e), e + ((i + 1) / 4) * (A - 2 * e), 1.3, 0.004); }
  // a strip of long stones runs out from the round to the kerb
  for (let r = DISC; r < 13.5; r += 1.25) for (const [a0, a1] of [[0, 1], [-1, 0]]) flag(c, R, (q, a) => p(q, A / 2 + a), r, min(13.62, r + 1.25), a0 * at(r + 0.6), a1 * at(r + 0.6), 0.012);
  for (const [r, w] of [[13.67, 0.012], [14.29, 0.012]]) { c.fillStyle = 'rgba(34,27,23,.5)'; c.fillRect(0, (WIDE - r - w / 2) * kr, W, w * kr); c.fillStyle = 'rgba(206,180,138,.4)'; c.fillRect(0, (WIDE - r - w / 2) * kr - 3, W, 3); }
  c.fillStyle = 'rgba(206,190,164,.2)'; c.fillRect(0, (WIDE - 14.27) * kr, W, 0.57 * kr);
  worn(c, R, W, Ht, 150, 26000); return c;
}
// the night leaves less of its light on the east side, and the feet of the walls keep their candlelight to themselves
const floorLook = (m) => { const was = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { was.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('{ vec4 cf = texture2D(candleField', 'outgoingLight *= (1.02 - .18 * smoothstep(5., 11., vCandle.z)) * (1. - .3 * smoothstep(3., 12., vCandle.x)) * (1. + .32 * smoothstep(5., 13., -vCandle.x) * smoothstep(9., 3., vCandle.z));\n{ vec4 cf = texture2D(candleField').replace('much * 1.00 * (1. - candleWax.x * smoothstep(.35, .8, diffuseColor.g))', 'much * (1.2 + 1.3 * smoothstep(9., 14., length(vCandle.xz)))'); }; m.customProgramCacheKey = () => 'uncounted floor'; return m; };
function paving(c, own) {
  const M = (canvas, key) => { const m = floorLook(lit(stone(canvas, 1.25, true), 'hall rings')); m.color.setRGB(1.12, 1.07, 0.99); own.push(m); return m; };
  const a = new T.Mesh(new T.CircleGeometry(DISC, 96).rotateX(-H), M(middle(911))); a.position.y = 0.024;
  // the canvas is seen from above with its lower edge to the south, as it lies
  const n = 144, pos = [], uv = [], ix = []; for (let i = 0; i <= n; i++) for (const r of [DISC, WIDE]) { const t = (i / n) * TAU; pos.push(sin(t) * r, 0, cos(t) * r); uv.push((i / n) * 8, r === WIDE ? 1 : 0); } for (let i = 0; i < n; i++) { const q = i * 2; ix.push(q, q + 1, q + 3, q, q + 3, q + 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); const b = new T.Mesh(g, M(around(912))); b.position.y = 0.016;
  // two kerbs stand a hand's breadth out of it, with the same stone on them as lies under them
  const kerb = (r0, r1, at, mat) => { const pos = [], nor = [], uv = [], ix = [], up = 0.035; for (let i = 0; i <= n; i++) { const t = (i / n) * TAU, S = sin(t), C = cos(t); for (const [r, y, h, o] of [[r0, 0, 0, -1], [r0 + 0.01, up - 0.02, 0.5, -1], [r0 + 0.04, up, 1, 0], [r1 - 0.04, up, 1, 0], [r1 - 0.01, up - 0.02, 0.5, 1], [r1, 0, 0, 1]]) { pos.push(S * r, y, C * r); const l = hypot(o, h || 0.15); nor.push((S * o) / l, (h || 0.15) / l, (C * o) / l); uv.push(...at(r, t, i / n)); } } for (let i = 0; i < n; i++) for (let k = 0; k < 5; k++) { const q = i * 6 + k; ix.push(q, q + 1, q + 7, q, q + 7, q + 6); } const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); G.setIndex(ix); const m = new T.Mesh(G, mat); m.castShadow = m.receiveShadow = true; c.add(m); };
  { const side = (m) => { const q = m.clone(); q.onBeforeCompile = m.onBeforeCompile; q.customProgramCacheKey = m.customProgramCacheKey; q.side = T.DoubleSide; q.polygonOffset = false; own.push(q); return q; }; kerb(9.2, 9.7, (r, t) => [0.5 + (sin(t) * r) / DISC / 2, 0.5 - (cos(t) * r) / DISC / 2], side(a.material)); kerb(13.69, 14.27, (r, t, k) => [k * 8, (r - DISC) / (WIDE - DISC)], side(b.material)); }
  for (const m of [a, b]) { m.receiveShadow = true; m.renderOrder = -1; c.add(m); }
}

export function build(c) {
  const [door, court, aisles, yard, store, loft] = c.P, { at, w, R } = c, own = [];
  const y = (f, k) => FLOORS[f] * k;
  c.ground((e, q, way) => {
    if (q === court) { if (e.z > 11.5 && abs(e.way) < 1.2) c.rail(e, { wax: 0.45 }); return; }
    if (e.bridge) {
      if (e.bridge.w > 1.5) return c.rail(e, { wax: 0.4 }); if (e.L < 9) return;
      // the long way to the aisles: open to the sky as soon as it has left the wall
      const far = (u) => hypot(...e.at(u)) > 22.6, s = hypot(...e.at(e.L / 2)) > hypot(...e.at(-e.L / 2)) ? 1 : -1; let u = -e.L / 2; while (u < e.L / 2 && !far(u * s)) u += 0.2; const L = e.L / 2 - u, m = (s * (u + e.L / 2)) / 2; if (L > 2) c.rail({ ...e, L, at: (a, v = 0) => e.at(m + a, v), x: e.at(m)[0], z: e.at(m)[1] }, { wax: 0.45, heaps: 0.3 });
      return;
    }
    if (q === aisles) { if (e.n[1] > SOUTH) c.rail(e, { wax: 0.5 }); return; } // elsewhere it has walls of its own
    if (q === store) return shelved(c, e);
    if (q === yard) return walled(c, e);
    if (q === loft) return beamed(c, e, loft);
    if (q === door && e.n[1] > 0.9 && e.L > 7) { for (const s of SIDES) { const L = (e.L - 3.4) / 2, m = s * (e.L - L) / 2, p = e.at(m); c.rail({ ...e, L, at: (a, v = 0) => e.at(m + a, v), x: p[0], z: p[1] }, { wax: 0.3 }); } { const [x, z] = e.at(0, -0.25); under(c, x, z, 4.4, 1.2, -0.03, e.yaw); } return; }
    c.rail(e, { wax: 0.45 });
  });
  paving(c, own);

  /* ---------- the ring ---------- */
  for (const i of [-6, -5, 4, 5]) { const b = bay(1, i), Y = y(2, b.k) + 0.02, W = b.L - 1.5, add = (g, u, h, v = -0.24) => { const [x, z] = b.at(u, v); c.kit.add(g.rotateY(b.yaw), [0x9a8a72, 0xb8a588], { p: [x, Y + h, z] }); };
    add(box(W, 0.18, 0.4), 0, 0.09); add(box(W, 0.17, 0.42), 0, 1.13); for (const u of [-W / 2 + 0.16, 0, W / 2 - 0.16]) add(box(0.24, 0.9, 0.32), u, 0.62); for (const s of SIDES) for (let j = 0; j < 5; j++) { const u = s * (0.36 + (j * (W / 2 - 0.76)) / 4); add(cyl(0.05, 0.1, 0.5, 9), u, 0.7); add(cyl(0.1, 0.055, 0.27, 9), u, 0.32); } }
  const doors = new Set(DOORS), open = 1; // the bay the wall has come down from, over the right-hand door
  for (let i = FIRST; i <= LAST + 1; i++) {
    const a = pier(0, i), u = pier(1, i), turn = (p, s) => { const l = i > FIRST ? bay(s, i - 1) : null, r = i <= LAST ? bay(s, i) : null, n = [0, 1].map((j) => (l?.n[j] ?? r.n[j]) + (r?.n[j] ?? l.n[j])); return atan2(n[0], n[1]); };
    c.put('hallSoulPier', (a.x + u.x) / 2, (a.z + u.z) / 2, turn(a, 0), a.k * (i ? 1 : 0.965)); blocksSight(w, a.x, a.z, 1.2, 20);
  }
  // seen from the eye, how far along the bay one looks for each metre into it
  const slant = (b, deep) => { const dx = b.x - at.eye.x, dz = b.z - at.eye.z, k = (dx * b.t[0] + dz * b.t[1]) / -(dx * b.n[0] + dz * b.n[1]); return max(-2.9, min(2.9, k * deep * 0.8)); };
  for (let i = FIRST; i <= LAST; i++) {
    const g = bay(0, i), u = bay(1, i), W = 5.6;
    c.put(doors.has(i) ? 'hallSoulDoor' : 'hallSoulArch', g.x, g.z, g.yaw, g.k, 0, g.L / W); if (!doors.has(i)) c.put('hallSoulShelfFar', ...g.at(slant(g, 1.5), -2.15), g.yaw, 0.8, 0.5, 0.8);
    blocksSight(w, g.x, g.z, 2.6, 20); blocksSight(w, ...g.at(0, -2.6), 3.2, 20);
    for (const f of [1, 2]) {
      if (i === open) continue; const k = f === 2 ? u.k * 1.05 : u.k, Y = y(f, u.k);
      c.put(f === 2 ? 'hallSoulBayFar' : 'hallSoulBay', u.x, u.z, u.yaw, k, Y, u.L / W);
      c.put(f === 1 && (i < -4 || i > 3) ? 'hallSoulShelf' : 'hallSoulShelfFar', ...u.at(slant(u, 2.5), -3.55), u.yaw, k, Y, k);
      if (i === FIRST || i === LAST) { const S = i === FIRST ? -1 : 1, INK = [0x3a3835, 0x4a4742], [x, z] = u.at(0, -4.0), ends = [S, -S].map((e) => u.at(e * (u.L / 2 - 0.12), -2.8)); c.kit.add(box(u.L + 0.6, 7.2, 0.3).rotateY(u.yaw), INK, { p: [x, Y + 3.4, z], tex: ['ashlar', 2] }); { const q = u.at(-S * (u.L / 2 - 0.55), -3.3); c.put('hallSoulShelfFar', ...q, atan2(S * u.t[0], S * u.t[1]), 0.8, Y); } for (const [X, Z] of ends) c.kit.add(box(0.3, 7.2, 3.2).rotateY(u.yaw), INK, { p: [X, Y + 3.4, Z], tex: ['ashlar', 2] }); }
      if (i >= -2 && i <= 1 && f === 1 || f === 2 && (i === -2 || i === 0)) c.put('hallSoulSaint', ...u.at(f === 2 && !i ? 0.7 : 0.15, f === 2 ? -3.25 : -2.9), u.yaw + (i % 2 ? 0.5 : -0.4), 0.84, Y + 0.2);
    }
    // the outside of the ground storey, the roof of the highest, and what they stand on
    const [ox, oz] = g.at(0, -3.3); if (!doors.has(i)) c.block(ox, 3.3, oz, g.L * 1.22, 6.6, 0.5, ASH, g.yaw);
    { const [x, z] = u.at(0, -2.4); c.block(x, y(2, u.k) + 7.35 * u.k, z, u.L * 1.16, 0.4, 3.4, PALE, u.yaw, 'worn'); } { const [x, z] = g.at(0, -1.5); under(c, x, z, g.L * 1.22, 5, -0.2, g.yaw, 4); }
    for (const [d, h, lip] of [[0.0, 0.34, 0.1], [0.34, 0.5, 0], [0.84, 0.3, 0.24], [1.1, 0.2, 0.42]]) { for (const q of [-1, 0, 1]) { if (d > 0.3 && (i === -1 && q > 0 || i === 0 && q < 0)) continue; const [X, Z] = u.at((q * u.L) / 3, -0.95 + lip / 2); block(c, X, CORNICE * u.k - 1.3 + d + h / 2, Z, u.L / 3 - 0.015, h, 1.3 + lip, u.yaw, 0, lip ? 1.08 : 0.95); } }
  }

  for (const [i, s] of [[FIRST, -1], [LAST, 1]]) { const b = bay(1, i); for (let Y = 0; Y < CORNICE * b.k; Y += 0.5) for (let v = 1.5; v < 4.6; v += 0.72) { const drop = 21 - 5.5 * max(0, sin(v * 1.9 + s)) - 2 * sin(v * 5); if (Y > drop) continue; const [x, z] = b.at(s * (b.L / 2 + 0.05 + 0.08 * sin(Y * 1.9 + v * 2.2) + R(0.05)), -v); block(c, x, Y + 0.25, z, 0.74, 0.49, 0.8, b.yaw + H + R(-0.04, 0.04), 0, 0.9); } }
  for (const [i, s] of [[FIRST, -1], [LAST, 1]]) { const b = bay(1, i), yaw = b.yaw + s * H; for (const v of [2.1, 4.1]) c.put('hallSoulPier', ...b.at(s * (b.L / 2 + 0.5), -v), yaw, b.k * (v > 3 ? 0.84 : 0.9)); }
  for (let i = FIRST; i < LAST; i++) { const b = bay(1, i), t = [cos(b.yaw), -sin(b.yaw)], yaw = (b.yaw + bay(1, i + 1).yaw) / 2 + (abs(b.yaw - bay(1, i + 1).yaw) > PI ? PI : 0); for (const [deep, y0, h, w0, d] of [[5.0, -9, 17, 1.5, 1.6], [4.7, 8, 7.5, 1.3, 1.2], [4.5, 15.5, 4.4, 1.1, 0.8]]) { const [x, z] = b.at(b.L / 2 + 0.55, -deep); c.block(x, y0 + h / 2, z, w0, h, d, ASH, yaw); block(c, x, y0 + h + 0.14, z, w0 + 0.3, 0.28, d + 0.4, yaw); } }
  crown(c, y); gap(c); bright(w, 1.45, () => wax(c)); tackle(c); heaven(c, own); mist(c, own);
  porch(c, door); reading(c, aisles); hoist(c, yard); lamps(c, store); timber(c, loft); grade(c);

  /* ---------- the lantern: take this block out, and its solid with it, and the floor is clear for the fight ---------- */
  { const n = w.halos.length; c.put('hallSoulShrine', 0, 0, 0, 1); for (const h of w.halos.slice(n)) h[3] *= 0.5; } c.solid(0, 0, 5.3); c.lamp(0, 4.2, 1.2, 3, 0xffa850, 14); c.halo(0, 4.4, 0, 7, 0xff9a38); c.halo(0, 4.2, 0, 4.2, 0xff9c40); c.halo(0, 3.6, 0.3, 2.8, 0xffb860); (w.flames ??= []).push([0, 4.2, 0, 0.74], [0.34, 3.9, 0.2, 0.36], [-0.36, 3.9, 0.15, 0.32], [0.05, 3.8, 0.6, 0.3]); c.add(cast(own)); c.add(embers(c, own));
  /* ---------- the end of the lantern ---------- */
}

/* ---------- masonry of the scene's own ---------- */
const GREY = [0x55534f, 0xa09c94], cool = (R, k = 1) => { const v = R(0.8, 1.06) * k; return [0x55, 0x53, 0x50].reduce((o, n) => o * 256 + min(255, round(n * v)), 0); }, tint = (R, k) => { const v = R(0.82, 1.06) * k; return [0.9, 1].map((q) => [0xa8, 0xa3, 0x98].reduce((o, n) => o * 256 + min(255, round(n * v * q)), 0)); };
// a stone round (x, y, z): yaw turns it, then pitch tips its top away from where it looks
const block = (c, x, y, z, W, h, d, yaw = 0, pitch = 0, k = 1) => c.kit.add(box(W, h, d).rotateX(-pitch).rotateY(yaw), tint(c.R, k), { p: [x, y, z], tex: ['worn', max(0.3, W * 0.3)] });
// one in the middle of a wall: only its two faces show, and its top
const inner = (c, x, y, z, W, h, d, yaw = 0, pitch = 0, k = 1) => { const g = box(W, h, d), I = g.index?.array; if (I?.length === 36) g.setIndex([...I.slice(12, 18), ...I.slice(24, 36)]); c.kit.add(g.rotateX(-pitch).rotateY(yaw), tint(c.R, k), { p: [x, y, z], tex: ['worn', max(0.3, W * 0.3)] }); };
// the same, but broken: its corners gone and its edges worn
const chip = (c, x, y, z, W, h, d, yaw = 0, pitch = 0, k = 1) => {
  const g = new T.BoxGeometry(W, h, d), P = g.attributes.position, small = min(W, h, d), seen = new Map(), { R } = c;
  for (let i = 0; i < P.count; i++) { const q = [P.getX(i), P.getY(i), P.getZ(i)], key = q.map((n) => n > 0).join(); if (!seen.has(key)) seen.set(key, q.map((n) => n - Math.sign(n) * small * (R() < 0.3 ? R(0.12, 0.4) : R(0, 0.1)))); P.setXYZ(i, ...seen.get(key)); }
  g.computeVertexNormals(); c.kit.add(g.rotateX(-pitch).rotateY(yaw), tint(R, k), { p: [x, y, z], tex: ['worn', max(0.4, W * 0.5)] });
};
// where a line of sight through column u meets the ledge of a storey: which bay, how far along it from its middle, and where that is
function ledge(at, f, u, v = -0.1) {
  const s = f && 1;
  for (let i = FIRST; i <= LAST; i++) { const b = bay(s, i), t = (q) => at.see(...((p) => [p[0], 0, p[1]])(b.at(q, v)))[0]; let lo = -b.L / 2, hi = b.L / 2; if (t(lo) > u || t(hi) < u) continue; for (let n = 0; n < 24; n++) { const m = (lo + hi) / 2; if (t(m) < u) lo = m; else hi = m; } const [x, z] = b.at(lo, v); return { b, i, s: lo, x, z, yaw: b.yaw, k: b.k, y: f === 3 ? CORNICE * b.k : FLOORS[f] * b.k }; }
}
// what is placed inside keeps its flames, but the floor and the walls get little of them
const dim = (w, work) => { const L = ['lamps', 'glints'].map((k) => [k, w[k].length]), n = w.wicks?.length ?? 0, m = w.halos.length; work(); for (const [k, l] of L) w[k].length = l; for (const h of w.halos.slice(m)) h[3] *= 1.15; };
// n candles in a row on a ledge, each of its own height
const ONE = 'hallVigilCandle', row = (c, x, z, yaw, y, wide, n, tall, back = 0.14) => { for (let i = 0; i < n; i++) { const u = ((i + 0.5) / n - 0.5) * wide + c.R(-0.05, 0.05), v = -back - c.R(0.12), k = (tall * [0.8, 1.15, 0.62, 0.95][(i + n) % 4]) / 1.16; c.put(NIGHT_RECORDS.halls[ONE] ? ONE : 'hallHeap', x + cos(yaw) * u + sin(yaw) * v, z - sin(yaw) * u + cos(yaw) * v, c.R(TAU), k, y); } };
// what is placed inside takes no part in the light: candles that have gone out
const unlit = (w, work) => { const L = ['wicks', 'halos', 'lamps', 'glints'].map((k) => [k, w[k]?.length ?? 0]); work(); for (const [k, n] of L) if (w[k]) w[k].length = n; };
// wax over a ledge: [how wide, how far it hangs]. Of these the one that must be stretched the least. (x, z) is the edge itself, yaw looks out over the drop
const FLOW = { hallFlowRailA: [2.3, 2.14, 0.21], hallFlowRailB: [2.27, 1.53, 0.21], hallFlowRailC: [2.6, 1.87, 0.21], hallSoulDrip: [1.95, 2.9, 0.1], hallSoulDripB: [1.95, 2.9, 0.1], hallBailiffDrape: [2.0, 2.2, 0.1] };
function drape(c, kind, x, z, yaw, y, wide, drop) { if (!NIGHT_RECORDS.halls[kind]) kind = 'hallFlowRailA'; const [W, D, v] = FLOW[kind], k = drop / D; c.put(kind, x - sin(yaw) * v * k, z - cos(yaw) * v * k, yaw, k, y, max(0.7 * k, min(1.9 * k, wide / W))); }
// one great run with its candles, and where it is wide another beside it that hangs less far
const ONCE = ['hallSoulDrip', 'hallSoulDripB'];
function flow(c, x, z, yaw, y, wide, drop, turn = 0, single = 0) {
  const s = turn % 2 ? -1 : 1, t = (q) => [x + cos(yaw) * q, z - sin(yaw) * q], broad = !single && wide > drop * 0.95;
  drape(c, ONCE[turn & 1], ...t(broad ? s * wide * 0.16 : 0), yaw, y, broad ? wide * 0.74 : wide, drop);
  if (broad) drape(c, ONCE[(turn + 1) & 1], ...t(-s * wide * 0.24), yaw, y + 0.012, wide * 0.62, drop * 0.62);
}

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
    for (let j = 0; j < n; j++) { const t = ((j + 0.5) / n) * end, s = hypot(A * sin(t), B * cos(t)) * (end / n) + 0.06; for (const [w, d, o, k] of [[1.16, 0.62, 0.3, 0.86], [0.72, 0.98, 0.1, 1.0], [0.96, 0.3, -0.12, 1.0]]) { const [x, h, z] = on(r + 0.15, a, y0, t, o); block(c, x, h, z, w * (1 - 0.12 * t), s, d, -a, -lean(t), k * R(0.985, 1.005)); } }
  }
  for (let i = FIRST; i <= LAST; i++) {
    const b = bay(1, i), wide = 0.66, n = round(b.L / wide);
    for (let j = 0; j < 33; j++) for (let q = 0; q <= n; q++) {
      const t = 0.03 + j * 0.0355, u = ((q + 0.5 * (j % 2)) / n - 0.5) * b.L; if (abs(u) > b.L / 2) continue; const put = (d) => { const [X, Z] = b.at(u + d, -0.55), { r, a } = base(X, Z); return [r, a, ...on(r, a, CORNICE * b.k, t)]; }, [r, a, x, h, z] = put(0), [U, V] = [-0.3, 0.3].map((d) => at.see(...put(d).slice(2))).reduce((m, p) => (p[1] - edge(p[0]) < m[1] - edge(m[0]) ? p : m));
      if (V - 4 - 5 * R() < edge(U) || (edge(U) < -900 && t > 0.62 + 0.2 * sin(i * 2.3 + u) + (abs(i + 0.5) > 5 ? -0.3 : 0))) continue;
      const s = hypot(A * sin(t), B * cos(t)) * 0.0355; const near = V - edge(U) < 34 && edge(U) > -900; if (near && R() < 0.35) chip(c, x + R(-0.2, 0.2), h + s * R(0.6, 0.95), z + R(-0.1, 0.1), R(0.45, 0.7), R(0.32, 0.42), R(0.5, 0.62), -a + R(-0.15, 0.15), R(-0.1, 0.1), R(1, 1.15)); (near ? chip : inner)(c, x, h, z, (b.L / n) * (near ? R(0.86, 1.05) : 0.98), s + 0.005, 0.6 + R(0.1), -a + R(-0.012, 0.012), -lean(t) + R(-0.012, 0.012), R(1.02, 1.14));
    }
  }
}
/* ---------- where the second storey has come down ---------- */
const slab = (c, x, y, z, W, h, d, yaw, k) => { const q = tint(c.R, k)[1]; c.kit.add(box(W, h, d).rotateY(yaw), [q, q], { p: [x, y, z], tex: ['worn', 0.55] }); };
function gap(c) {
  const { at, R } = c, b = bay(1, 1), Y = FLOORS[2] * b.k, half = 2.16, spring = Y + 3.45 * b.k, N = 17;
for (let i = 0; i < N; i++) { const a = PI * (1 - (i + 0.5) / N); for (const [r, d, deep, k] of [[half + 0.24, 0.46, 1.2, 1], [half + 0.5, 0.13, 1.34, 1.06], [half + 0.2, 0.06, 1.28, 1.08]]) { const [x, z] = b.at(cos(a) * r, -1.05); c.kit.add(box((PI * (r + d / 2)) / N - 0.012, d, deep).rotateZ(a - PI / 2).rotateY(b.yaw), tint(R, k), { p: [x, spring + sin(a) * r, z], tex: ['worn', 0.2] }); } }
  for (const s of SIDES) for (const v of [-0.72, -1.3]) { const [x, z] = b.at(s * (half + 0.24), v), low = s < 0 ? 0 : Y + 0.2; const y0 = max(low, Y + 0.2), h = spring - y0; c.kit.add(cyl(0.2, 0.21, h - 0.5, 14), tint(R, 1), { p: [x, y0 + (h - 0.5) / 2, z], tex: ['worn', 0.3] }); c.kit.add(cyl(0.34, 0.21, 0.42, 12), tint(R, 1.04), { p: [x, spring - 0.29, z], tex: ['worn', 0.2] }); block(c, x, spring - 0.05, z, 0.66, 0.12, 0.66, b.yaw); }
  for (let y = spring - 0.1; y < CORNICE * b.k - 1.2; y += 0.42) for (let u = -b.L / 2 + 0.4; u < b.L / 2; u += 0.8) { const h = y + 0.21 - spring; if (h > 0 && hypot(u, h) < half + 0.56) continue; if (h <= 0 && abs(u) < half + 0.1) continue; if (u < -0.7 && h < 1.7 + 0.8 * sin(u * 7)) continue; const [x, z] = b.at(u, -1.1); block(c, x, y + 0.2, z, 0.79, 0.41, 1.1, b.yaw, 0, 0.94); }
  // what is left of the cornice where a rib has gone
  { const p = pier(1, 0); for (let i = 0; i < 40; i++) { const u = R(-1.7, 1.7); chip(c, p.x + u, at.height(p.x, p.z, 292 - 14 * abs(u) * R(0.4, 1.2)) - R(0.5), p.z + R(-0.7, 0.35), R(0.3, 0.7), R(0.24, 0.46), R(0.4, 0.8), R(-0.5, 0.5), R(-0.3, 0.3), R(0.8, 1)); } }
  // Everything below is cut to the painted outline. ray(u, off): where the painter looks through column u at a wall that stands `off` from the bay
  const y1 = FLOORS[1] * b.k, along = (P, v) => { let i = 1; while (i < P.length - 1 && P[i][0] < v) i++; const [a, q] = [P[i - 1], P[i]]; return a[1] + (q[1] - a[1]) * max(0, min(1, (v - a[0]) / (q[0] - a[0]))); };
  const ray = (u, off) => { const [x1, z1] = at.onZ(u, -5), e = at.eye, [bx, bz] = b.at(0, off), dx = x1 - e.x, dz = z1 - e.z, t = ((bx - e.x) * b.n[0] + (bz - e.z) * b.n[1]) / (dx * b.n[0] + dz * b.n[1]); return [e.x + dx * t, e.z + dz * t]; };
  const place = (u, off) => { const [x, z] = ray(u, off), [ox, oz] = b.at(0, off); return (x - ox) * b.t[0] + (z - oz) * b.t[1]; };
  // squared stones in courses from the fixed side to the edge the wall broke along. edge: [row, column]; the ends stand out by turns
  const broken = (off, u0, edge, y0, top, deep, k, hole) => {
    const h = 0.44, side = Math.sign(along(edge, 600) - u0); for (let n = 0, y = y0; y < top; y += h, n++) {
      const [ex, ez] = ray(u0, off), v = at.see(ex, y + h / 2, ez)[1], a = place(u0, off), e = place(along(edge, v), off) + side * [0.09, -0.12, 0.03, -0.16, 0.13, -0.05][n % 6], w = abs(e - a), cuts = [0]; for (let q = (n % 2 ? 0.55 : 0.95); q < w - 0.32; q += R(0.75, 1.1)) cuts.push(q); cuts.push(w);
      for (let i = 1; i < cuts.length; i++) { const [p, q] = [cuts[i - 1], cuts[i]], m = a + (side * (p + q)) / 2, last = i === cuts.length - 1, [x, z] = b.at(m, off), [U, V] = at.see(x, y + h / 2, z); if (q - p < 0.1 || (hole && U > hole[0] && U < hole[1] && V > hole[2] && V < hole[3])) continue; (last ? chip : block)(c, x, y + h / 2, z, q - p - 0.012, h - 0.014, deep * (last ? R(0.75, 1) : 1), b.yaw, 0, k * (last ? R(1.02, 1.14) : R(0.92, 1.04))); }
    }
  };
  const shelf = (off, u0, u1, y, k = 1) => { const a = place(u0, off), e = place(u1, off); for (const [d, h, o] of [[0, 0.3, 0.12], [0.3, 0.16, 0.3], [0.46, 0.24, 0.44]]) for (let i = 0; i < 3; i++) { const l = (e - a) / 3, [x, z] = b.at(a + l * (i + 0.5), off + o / 2); (i === 2 ? chip : block)(c, x, y + d + h / 2, z, abs(l) - 0.01 + (i === 2 ? R(-0.1, 0.12) : 0), h, 1.1 + o, b.yaw, 0, k * R(0.96, 1.05)); } };
  broken(-1.1, 1488, [[500, 1534], [545, 1541], [570, 1534], [595, 1517], [620, 1513], [700, 1521]], y1, Y - 0.5, 1.1, 0.86); shelf(-1.1, 1486, 1534, Y - 0.62);
  broken(-1.1, 1702, [[500, 1630], [520, 1632], [545, 1643], [570, 1655], [595, 1651], [620, 1663], [645, 1660], [700, 1664]], y1, Y - 0.5, 1.1, 0.86); shelf(-1.1, 1702, 1622, Y - 0.62);
  // the wall behind it that the moon falls on, with a tall window in it, and what still hangs from its vault
  broken(-4.3, 1486, [[290, 1566], [335, 1574], [352, 1562], [395, 1557], [470, 1553], [520, 1551], [560, 1532], [700, 1500]], y1, at.height(...ray(1540, -4.3), 300), 0.8, 1.16, [1514, 1549, 408, 505]);
  { const y = (v) => at.height(...ray(1531, -4.3), v), [x, z] = ray(1531, -4.7); c.kit.add(box(1.4, y(404) - y(506), 0.1).rotateY(b.yaw), [0x15181d, 0x1a1f27], { p: [x, (y(404) + y(506)) / 2, z] }); for (const u of [1514, 1547]) { const [X, Z] = ray(u, -4.0); block(c, X, (y(404) + y(506)) / 2, Z, 0.4, y(404) - y(506), 0.5, b.yaw, 0, 1.18); } }
  for (const [u, v, w, h, r] of [[1574, 296, 0.9, 0.5, -0.5], [1584, 308, 0.8, 0.46, -0.35], [1571, 318, 1.0, 0.5, -0.2], [1594, 322, 0.62, 0.42, -0.5], [1580, 332, 0.9, 0.44, 0.1], [1565, 340, 0.8, 0.5, 0], [1598, 334, 0.4, 0.36, 0.4], [1570, 354, 0.6, 0.4, 0.2]]) { const [x, z] = ray(u, -3.0); chip(c, x, at.height(x, z, v), z, w, h, 1.0, b.yaw + r * 0.6, 0, 1.24); }
  // the edge of the floor, one who sits by the stairs, and the stones round them
  for (let u = -b.L / 2 + 0.6; u < b.L / 2 - 0.5; u += 0.72) for (const v of [-0.55, -1.25, -1.95]) { const [x, z] = b.at(u + R(-0.05, 0.05), v); chip(c, x, y1 - 0.02 + R(0.05), z, 0.71, 0.24, 0.69, b.yaw + R(-0.04, 0.04), R(-0.03, 0.03), R(0.8, 0.96)); }
  for (const [u, v] of [[1556, 634], [1568, 628], [1580, 638], [1591, 645], [1602, 653], [1613, 664]]) for (let d = -2.9, y = y1 + 0.02, [x, z] = ray(u, d), top = at.height(x, z, v); y < top; y += 0.4) chip(c, x + R(-0.06, 0.06), y + 0.2, z, 0.62, 0.4, 0.6, b.yaw + R(-0.1, 0.1), 0, R(0.78, 0.9)); for (const [u, k, d, up] of [[1570, 0.9, -2.2, 0.2], [1581, 0.7, -2.0, 0.2], [1610, 0.8, -2.5, 0.2], [1576, 0.6, -2.4, 0.65], [1589, 0.5, -1.7, 0.15], [1622, 0.5, -2.1, 0.1], [1604, 0.55, -2.6, 0.6], [1636, 0.4, -1.9, 0.1]]) { const [x, z] = ray(u, d); chip(c, x, y1 + up + 0.1, z, k, k * 0.62, k * 0.8, R(TAU), R(-0.2, 0.2), R(0.86, 1)); }
}

/* ---------- wax and candles, each where it is painted ---------- */
// flames as large as they are painted
const bright = (w, k, work) => { const n = w.wicks?.length ?? 0, m = w.halos.length; work(); for (let i = n; i < (w.wicks?.length ?? 0); i++) w.wicks[i][3] *= k; for (let i = m; i < w.halos.length; i++) w.halos[i][3] *= k * 0.8; };
// where a great candle has run over an edge and down to what lies below: [x, z, yaw, floor, height, from the candle to the edge, how wide, how far it spreads]
function falls(c, L) {
  const P = [], U = [], X = [], I = 26, J = 14, hump = (a, b, t) => { t = max(0, min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (const [x, z, yaw, y0, h, edge, wide, spread] of L) {
    const R = c.R, f = Array.from({ length: 7 }, (_, i) => [3 + i * 2.3 + R(0.9), R(TAU), R(0.6, 1.2)]), n = P.length / 3, C = cos(yaw), S = sin(yaw), wave = (a, t, k) => f.reduce((m, [q, o, w], i) => m + (w * sin(q * a + o + 0.8 * sin(t * 3 + i))) / (1 + i * 0.35), 0) * k;
    for (let j = 0; j <= J; j++) for (let i = 0; i <= I; i++) {
      const t = j / J, a = (i / I - 0.5) * PI * 1.06, over = hump(0, 0.2, t), q = max(0, (t - 0.12) / 0.88), high = h * (1 - q) ** 1.7, foot = Math.exp(-high * 5) * hump(0.3, 1, q), w = wave(a, t * 1.6, 1);
      const half0 = wide + spread * foot * 0.6, strand = abs(sin(a * 5.6 + 0.9 * w + 1.4 * sin(t * 4 + x))) ** 0.7 - 0.55, rib = min(0.17, half0 * 0.7) * (strand + 0.22 * w) * over * (1 - 0.55 * foot), lobe = 1 + 0.24 * w * foot + 0.2 * strand * foot;
      const half = wide * (0.02 + 0.98 * over) * (0.8 + 0.12 * w * q + 0.15 * q) + rib + spread * foot * lobe, deep = 0.04 + 0.1 * over + 0.12 * q + rib * 1.5 + spread * foot * lobe * 0.95, u = sin(a) * half, v = edge * over + cos(a) * deep, y = j === J ? y0 : y0 + 0.055 + high * (1 - 0.05 * over * (1 - cos(a))) + 0.08 * (1 - over) + 0.03 * strand * foot;
      P.push(x + C * u + S * v, y, z - S * u + C * v); U.push(i / I * 0.7, t * 1.1);
    }
    for (let j = 0; j < J; j++) for (let i = 0; i < I; i++) { const q = n + j * (I + 1) + i; X.push(q, q + I + 1, q + 1, q + 1, q + I + 1, q + I + 2); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(X); g.computeVertexNormals();
  if (!runs.length) { const S = 256, x = paint(S), d = x.createImageData(S, S), F = clouds(61, S, [[4, 0.6], [9, 0.5], [30, 0.3]]); F.forEach((q, i) => { const v = 1 + 0.12 * q; d.data.set([192 * v, 181 * v, 160 * v, 255], i * 4); }); x.putImageData(d, 0, 0); const m = lit(stone(x, 0.3, true), 'hall rings'); m.transparent = false; m.depthWrite = true; m.polygonOffset = false; m.side = T.DoubleSide; m.roughness = 0.4; m.emissive?.setRGB(0.1, 0.084, 0.06); m.userData.keep = true; m.color.setRGB(0.88, 0.79, 0.66); near(m); runs.push(m); }
  const o = new T.Mesh(g, runs[0]); o.castShadow = o.receiveShadow = true; c.add(o);
}
const runs = [];
// wax by the frame of the picture is not darkened for being near
const near = (m) => { if (m.userData.near) return; m.userData.near = true; const was = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { was.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('candleWax.w *', '.15 *'); }; m.customProgramCacheKey = () => 'uncounted run'; };
function wax(c) {
  const { at, w, R } = c, one = NIGHT_RECORDS.halls[ONE] ? ONE : 'hallHeap', run = []; let nth = 0;
  // [storey, from column, to column, the row its longest drop reaches, does it burn]
  for (const [f, u0, u1, low, on = 1] of [
    [1, 52, 212, 985, 5], [1, 332, 396, 840, 2], [1, 418, 466, 815, 0], [1, 580, 668, 860, 3], [1, 742, 772, 758, 0], [1, 790, 864, 806, 3], [1, 1032, 1082, 775, 2], [1, 1082, 1132, 785, 0], [1, 1146, 1188, 768, 1], [1, 1392, 1446, 765, 2], [1, 1462, 1512, 790, 0], [1, 1508, 1558, 780, 3], [1, 1612, 1658, 775, 2], [1, 1740, 1802, 777, 2], [1, 1930, 2038, 855, 4], [1, 2126, 2182, 862, 0], [1, 2216, 2268, 805, 2], [1, 2380, 2532, 975, 5],
    [2, 98, 164, 365, 0], [2, 303, 412, 490, 2], [2, 584, 624, 502, 2], [2, 742, 800, 545, 0], [2, 1018, 1058, 578, 1], [2, 1144, 1174, 542, 1], [2, 1330, 1418, 580, 2], [2, 1748, 1812, 540, 3], [2, 1958, 2062, 542, 3], [2, 2222, 2292, 468, 0], [2, 2432, 2524, 365, 2],
    [3, 758, 840, 280, 1], [3, 1208, 1242, 325, 1], [3, 1384, 1434, 365, 2], [3, 1566, 1662, 332, 3], [3, 1732, 1772, 230, 0],
  ]) {
    const v = [0, 0.1, -0.09, 0.14][f], a = ledge(at, f, u0, v), b = ledge(at, f, u1, v), m = ledge(at, f, (u0 + u1) / 2, v); if (!m) continue;
    const wide = a && b ? hypot(a.x - b.x, a.z - b.z) : 2, drop = m.y - at.height(m.x, m.z, low), go = () => flow(c, m.x, m.z, m.yaw, m.y + 0.01, wide, drop, nth++); drop > 1.9 && on ? dim(w, go) : unlit(w, go); if (on) dim(w, () => row(c, m.x, m.z, m.yaw, m.y + (f === 2 && (m.i < -4 || m.i > 3) ? 1.24 : 0.03), wide * (on > 2 ? 0.8 : 0.45), on, f === 1 ? 0.64 : 0.74));
  }
  // out of the great candles on the rail itself
  for (const [f, u, drop, wide] of [[1, 138, 1.35, 1.25], [1, 2436, 1.35, 1.25], [1, 612, 1.3, 0.9], [1, 1984, 1.3, 0.9]]) { const m = ledge(at, f, u, -0.46); if (!m) continue; const q = m.k; for (const [d, k, h] of [[0, 0.17, 1.2], [0.17, 0.12, 1.17], [-0.16, 0.1, 1.17], [0.32, 0.09, 1.1]]) run.push([m.x + cos(m.yaw) * d, m.z - sin(m.yaw) * d, m.yaw + d * 0.4, m.y, h * q, 0.12 + abs(d) * 0.1, wide * k * 0.5, 0.07]); dim(w, () => { for (const [d, k] of [[0, 0.62], [0.34, 0.4]].slice(0, wide > 1.1 ? 2 : 1)) c.put(one, m.x + cos(m.yaw) * d, m.z - sin(m.yaw) * d, R(TAU), k * 0.8, m.y + 1.2 * q); }); }
  // on the benches: [column, how wide in pixels, does it burn]
  for (const [u, wide, on = 1] of [[82, 74], [172, 92], [436, 62, 0], [571, 50], [646, 60], [768, 48], [858, 32, 0], [1156, 46], [1420, 46], [1752, 40], [1826, 52], [1956, 58], [2042, 46], [2184, 68], [2428, 86], [2516, 62]]) {
    const m = ledge(at, 0, u, 0.05); if (!m) continue; const across = wide * at.metre(m.x, m.z), go = () => flow(c, m.x, m.z, m.yaw, 1.045 * m.k, across * 1.1, max(0.72, min(1.05, across * 0.95)), nth++, 1); unlit(w, go); if (on) dim(w, () => row(c, m.x, m.z, m.yaw, 1.05 * m.k, across * 0.85, max(3, min(5, round(across / 0.28))), 0.52));
  }
  // candles that stand on the floor: [column, row of its foot, row of its top]
  for (const [u, v, top] of [[267, 1220, 1183], [292, 1226, 1206], [374, 1160, 1127], [397, 1163, 1143], [572, 1040, 1016], [588, 1041, 1022], [696, 986, 966], [742, 976, 956], [772, 968, 946], [792, 965, 948], [1070, 914, 894], [1088, 916, 900], [1140, 914, 898], [1158, 914, 900], [1440, 914, 898], [1462, 916, 902], [1508, 914, 896], [1526, 914, 900], [1828, 972, 952], [1908, 996, 976], [1928, 998, 980], [2006, 1044, 1018], [2024, 1046, 1024], [2042, 1040, 1022], [2196, 1160, 1138], [2218, 1166, 1130], [2302, 1238, 1210], [2320, 1240, 1202], [2342, 1244, 1218], [2436, 1390, 1346], [2470, 1386, 1332], [2455, 1402, 1366], [2492, 1394, 1352], [2362, 1246, 1220], [310, 1232, 1206], [352, 1164, 1140], [2176, 1158, 1132], [2262, 1234, 1212], [716, 984, 962], [1846, 974, 956], [560, 1046, 1026], [2060, 1048, 1026]]) { const [x, z] = at.floor(u, v), k = ((at.height(x, z, top) - 0.02) * 1.18) / 1.16; dim(w, () => c.put(one, x, z, R(TAU), k)); }
  // the great ones that have run down over the pedestals and out over the flags: [pier, side of it]
  for (const [i, s] of [[-5, 1], [-3, 1], [-1, 0], [1, 0], [3, -1], [5, -1]]) { const p = pier(0, i), z0 = i === -5 ? -0.34 : 0, a = atan2(p.x, -(p.z - RING[0].c)), t = [cos(a), sin(a)], n = [-sin(a), cos(a)], on = (u, v) => [p.x + n[0] * v + t[0] * u, p.z + n[1] * v + t[1] * u], q = p.k; dim(w, () => { const big = abs(i) === 1 ? 0.92 : 0.8, m = i === -5 ? 0.02 : 0.36; c.put(one, ...on(s * m, 0.56 * q), -a, big, 1.12 * q); c.put(one, ...on(s * 0.66, 0.52 * q), a, 0.52, 1.03 * q); if (abs(i) < 5) for (const [u, v, k] of [[0.95, 1.25, 0.5], [-0.3, 1.45, 0.4], [0.62, 1.6, 0.32], [1.2, 1.05, 0.36]]) c.put(one, ...on(s * u, v * q), a, k); }); for (const [u, v, h, e, k, r] of [[0.36, 0.56, 1.17, 0.2, 0.12, 0.62], [0.6, 0.6, 1.1, 0.2, 0.08, 0.5], [0.14, 0.62, 1.1, 0.2, 0.07, 0.55], [0.5, 0.58, 1.12, 0.24, 0.06, 0.3], [0.24, 0.6, 1.12, 0.26, 0.06, 0.34]]) run.push([...on(s * (u + z0), v * q), -a + (u - 0.36) * s * 0.9, 0, h * q, e * q, k, r]); }
  for (const [i, s] of [[-5, 1], [-3, 1], [-1, 0], [1, 0], [3, -1], [5, -1]]) { const p = pier(0, i), a = atan2(p.x, -(p.z - RING[0].c)), m = s * (i === -5 ? 0.05 : 0.38), q = p.k; unlit(w, () => { drape(c, ONCE[i > 0 ? 1 : 0], p.x - sin(a) * 0.74 * q + cos(a) * m, p.z + cos(a) * 0.74 * q + sin(a) * m, -a, 1.14 * q, 0.95, 1.12 * q); }); }
  falls(c, run);
  // what has spread over the flags: [column, row, how large]
  puddles(c, [[95, 1395, 1.5, 0.3], [185, 1420, 0.9], [350, 1180, 1.25, -0.2], [450, 1166, 0.7, 0.2], [255, 1240, 0.7], [545, 1050, 0.8, 0.3], [735, 996, 0.95, 0.2], [745, 1272, 0.72, 0.5], [1100, 914, 0.8, 0], [1475, 914, 0.8, 0], [1860, 998, 0.95, -0.2], [2010, 1052, 0.7], [2180, 1185, 1.05, 0.2], [2350, 1290, 0.8], [2450, 1400, 0.9], [1510, 1400, 0.72, 0.2], [1850, 1195, 0.7, 2.6]].map(([u, v, k, turn]) => [...at.floor(u, v), k, turn]));
  // figures and lamps on the benches
  for (const [kind, u, top, turn = 0, on = 0] of [['hallSoulCherub', 92, 1104, 0.7], ['hallSoulCherub', 2508, 1112, -0.7], ['hallSoulCherub', 802, 858, 0.2], ['hallSoulCherub', 1795, 862, -0.2], ['hallSoulCherub', 607, 902, 0.3], ['hallSoulCherub', 1994, 905, -0.3], ['lampCandelabra', 387, 950, 0, 1], ['lampCandelabra', 2222, 950, 0, 1], ['lampCandelabra', 832, 866, 0, 1], ['lampCandelabra', 1762, 866, 0, 1]]) { const m = ledge(at, 0, u, -0.42); if (!m) continue; const y = 1.04 * m.k, k = (at.height(m.x, m.z, top) - y) / (on ? 2.95 : 1.42), go = () => c.put(kind, m.x, m.z, m.yaw + turn, k, y); on ? dim(w, go) : go(); }
  // two who stand before the piers, up to the knees in wax
  for (const i of [-1, 1]) { const p = pier(1, i), a = atan2(p.x, -(p.z - RING[1].c)), Y = FLOORS[1] * p.k, f = (d, u) => [p.x - sin(a) * d + cos(a) * u, p.z + cos(a) * d + sin(a) * u]; c.put('hallSoulSaint', ...f(0.98, 0), -a, 0.74, Y + 1.05); unlit(w, () => drape(c, 'hallSoulDrip', ...f(1.38, 0), -a, Y + 1.75, 0.95, 1.6)); dim(w, () => { flow(c, ...f(1.42, 0), -a, Y + 1.5, 0.95, 1.5, 0); flow(c, ...f(0.72, -0.45), -a, Y + 0.02, 1.3, 1.9, 0, 1); flow(c, ...f(0.7, 0.75), -a, Y + 0.02, 1.0, 1.2, 1, 1); }); }
  { const p = pier(1, 0); c.put('hallSoulSaint', p.x, p.z + 0.35, 0.2, 0.62, at.height(p.x, p.z + 0.35, 386)); } // it looks down from where a rib has fallen
  for (const u of [1058, 1518]) { const m = ledge(at, 0, u, -0.5), y = at.height(m.x, m.z, 838); c.put('hallSconce', m.x, m.z, m.yaw, 0.6, y); }
}

/* ---------- what hangs ---------- */
function tackle(c) {
  const { at, w } = c, hang = (u, v, wide, off, pitch, roll) => {
    const [x, z] = at.away(u, off), k = (wide * at.metre(x, z)) / 3.3, y = at.height(x, z, v) + 2.07 * k, g = prop('hallChandelier'); g.position.set(x, y, z); g.scale.set(k, k * 1.28, k); g.rotation.set(pitch, 0.32, roll); g.name = 'hallChandelier'; c.w.g.add(g); g.updateMatrixWorld(true);
    for (const q of NIGHT_RECORDS.halls.hallChandelier.sockets) { const p = new T.Vector3(...q.at).applyMatrix4(g.matrix); (w.wicks ??= []).push([p.x, p.y, p.z, 0.12 * k]); w.halos.push([p.x, p.y + 0.1 * k, p.z, 0.2 * k, 0xffb05a]); } { const up = max(y + 1, min(y + 7, at.height(x, z, -40))); c.slack([x, y - 0.02, z], [x, up, z], 0, 0.12); c.kit.add(cyl(0.05, 0.05, 9, 4), IRON, { p: [x, up + 4.5, z] }); }
  };
  hang(446, 547, 194, 17, 0.1, -0.07); hang(2119, 547, 190, 17, 0.1, 0.07); hang(742, 592, 102, 25, 0.12, -0.05); hang(1812, 592, 102, 25, 0.12, 0.05);
  // the crane on the third floor, drawn as the painter saw it: every joint by its column and row, `d` metres nearer than its foot
  { const b = ledge(at, 2, 826, -0.35), V3 = (...p) => new T.Vector3(...p), on = (u, v, d = 0) => { const [x, z] = at.onZ(u, b.z + d); return V3(x, at.height(x, z, v), z); }, LIT = [0x62544a, 0x8f7a67], DIM = [0x443b34, 0x65574c], OAK = [0x51463d, 0x746455];
    const bar = (p, q, t, d = t, col = OAK, over = 0) => { const e = q.clone().sub(p), l = e.length() + over; c.kit.add(box(t, l, d).applyQuaternion(new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), e.normalize())), col, { p: p.clone().add(q).multiplyScalar(0.5).toArray() }); }, m = at.metre(b.x, b.z);
    // its deck: a box of planks on two beams that reach out over the ledge
    const deck = (u0, u1, v0, v1, d0, d1, col) => { const a = on(u0, v1, d1), e = on(u1, v1, d1), top = on(u0, v0, d1).y; c.kit.add(box(e.x - a.x, top - a.y, d1 - d0), col, { p: [(a.x + e.x) / 2, (top + a.y) / 2, b.z + (d0 + d1) / 2] }); };
    deck(748, 856, 428, 458, -1.6, 0.9, DIM); deck(745, 860, 424, 431, -1.7, 1.02, LIT); deck(790, 886, 459, 466, -1.0, 1.1, OAK); deck(752, 878, 453, 458, -1.2, 1.0, LIT); for (let i = 0; i < 6; i++) deck(752 + i * 19, 756 + i * 19, 430, 452, 0.8, 0.98, LIT);
    // the winch: two frames, and the drum between them
    for (const d of [-0.9, 0.75]) { bar(on(778, 426, d), on(797, 370, d), 0.2, 0.18, LIT); bar(on(836, 428, d), on(800, 370, d), 0.2, 0.18, OAK); bar(on(786, 404, d), on(822, 404, d), 0.12, 0.12, OAK); }
    { const a = on(788, 379, 0.2), e = on(832, 384, -0.2), g = (r, p, q) => { const l = q.clone().sub(p); c.kit.add(cyl(r, r, l.length(), 14).applyQuaternion(new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), l.clone().normalize())), OAK, { p: p.clone().add(q).multiplyScalar(0.5).toArray() }); }; g(8 * m, a, e); for (const t of [0, 1]) { const o = a.clone().lerp(e, t), k = e.clone().sub(a).normalize().multiplyScalar(0.07); g(13 * m, o.clone().sub(k), o.clone().add(k)); } }
    // the jib: four long beams that draw together, and a ladder of braces between them
    const J = [[832, 436, 982, 238], [866, 444, 995, 245]], D = [[0.7, 1.5], [-0.5, 1.1]], joint = (i, j, t) => on(J[i][0] + (J[i][2] - J[i][0]) * t, J[i][1] + (J[i][3] - J[i][1]) * t, D[j][0] + (D[j][1] - D[j][0]) * t);
    for (const i of [0, 1]) for (const j of [0, 1]) bar(joint(i, j, 0), joint(i, j, 1), 0.2, 0.2, j ? DIM : i ? OAK : LIT, 0.1); for (let n = 0; n < 9; n++) { const t = 0.06 + n * 0.1; bar(joint(0, 0, t), joint(1, 0, t + 0.02), 0.11, 0.1, LIT); if (n < 8) bar(joint(1, 0, t + 0.02), joint(0, 0, t + 0.1), 0.08, 0.08, OAK); if (n % 2) { bar(joint(0, 1, t), joint(1, 1, t), 0.1, 0.1, DIM); bar(joint(0, 0, t), joint(0, 1, t), 0.1, 0.1, OAK); } }
    bar(on(842, 432, 0.9), on(888, 458, 0.9), 0.18, 0.2, OAK);
    // two grooved wheels at its head, the ropes over them, and the block they carry
    const head = on(991, 236, 1.3); for (const o of [-0.16, 0.16]) for (const [r, d, col] of [[15 * m, 0.09, [0x4c4036, 0x927b66]], [11.5 * m, 0.2, [0x2c2621, 0x4a4038]], [4 * m, 0.4, [0x5a4636, 0x8f6c4c]]]) c.kit.add(cyl(r, r, d, 18).rotateX(H), col, { p: [head.x, head.y, head.z + o] });
    const ROPE = [0x4c4238, 0x6b5f52]; for (const [u, v, U, W] of [[790, 371, 982, 226], [806, 374, 986, 234]]) bar(on(u, v, 0.2), on(U, W, 1.3), 0.05, 0.05, ROPE); bar(on(790, 372, 0), on(747, 424, 0.6), 0.05, 0.05, ROPE); bar(on(982, 240, 1.3), on(992, 508, 1.3), 0.05, 0.05, ROPE); bar(on(1003, 240, 1.3), on(1004, 508, 1.3), 0.05, 0.05, ROPE);
    const k = on(998, 522, 1.3); for (const [r, d, col] of [[15 * m, 0.16, LIT], [11 * m, 0.34, DIM], [4 * m, 0.42, LIT]]) c.kit.add(cyl(r, r, d, 14).rotateX(H), col, { p: k.toArray() }); bar(on(990, 510, 1.3), on(1006, 510, 1.3), 0.2, 0.24, DIM); bar(on(998, 532, 1.3), on(998, 546, 1.3), 0.09, 0.09, DIM); { const q = on(998, 554, 1.3); c.kit.add(new T.TorusGeometry(8 * m, 0.055, 6, 14, PI * 1.45).rotateZ(PI * 0.8), LIT, { p: q.toArray() }); } }
  // the arm on the broken wall, and the little scale that hangs from it
  const p = pier(1, 2), [ax, az] = [p.x - 0.75, p.z + 0.55], ay = at.height(ax, az, 424), far = at.onZ(1587, az + 1.6), ang = atan2(-(far[1] - az), far[0] - ax), reach = hypot(far[0] - ax, far[1] - az) / 4.2; { const L = reach * 4.2, o = (d, h, v = 0) => new T.Vector3(ax + cos(ang) * d + sin(ang) * v, ay + h, az - sin(ang) * d + cos(ang) * v), bar = (p, q, t, d = t) => { const e = q.clone().sub(p), l = e.length(); c.kit.add(box(t, l, d).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), e.normalize())).rotateY(0), OLD, { p: p.clone().add(q).multiplyScalar(0.5).toArray(), tex: ['plank', 1] }); };
    bar(o(-0.3, -0.1), o(L + 0.2, 0.45), 0.24, 0.3); bar(o(0, 0.2), o(0, -3.4), 0.24); bar(o(L * 0.74, 0.2), o(0.05, -2.9), 0.2); bar(o(L * 0.42, 0.1), o(0.3, -2.0), 0.12); bar(o(0.1, -1.0), o(L * 0.5, -0.75), 0.11); bar(o(L * 0.22, 0), o(0.1, -0.95), 0.1); bar(o(L + 0.1, 0.75), o(L + 0.1, 0.05), 0.34); block(c, ...o(0.0, -3.5).toArray(), 0.62, 0.24, 0.62, ang); block(c, ...o(0.0, -3.72).toArray(), 0.46, 0.22, 0.46, ang); c.slack(o(L * 0.95, 0.2).toArray(), o(L * 0.3, -1.6).toArray(), 0.7, 0.065); } const cy = at.height(far[0], far[1], 604), ck = (48 * at.metre(...far)) / 3.31; const rr = 1.55 * ck; c.kit.add(new T.TorusGeometry(rr, 0.07, 6, 28).scale(1, 1, 1.8).rotateX(H + 0.1), [0x3a2c22, 0x5c4636], { p: [far[0], cy, far[1]] }); for (let i = 0; i < 3; i++) { const q = i * 2.09 + 0.5; c.slack([far[0] + sin(q) * rr, cy, far[1] + cos(q) * rr], [far[0], cy + 2.3 * ck, far[1]], 0, 0.06); } for (let i = 0; i < 6; i++) { const q = i * 1.047; c.kit.add(cyl(0.04, 0.045, 0.2, 6), [0x6a5f4e, 0x94866c], { p: [far[0] + sin(q) * rr, cy + 0.15, far[1] + cos(q) * rr] }); } c.slack([far[0], ay + 0.1, far[1]], [far[0], cy + 2.3 * ck, far[1]], 0, 0.07);
}

/* ---------- the light of the place ---------- */
// The stone here is lit by an open sky: cooler and paler the higher it lies. The lantern's own bronze is greener than the rest.
const looks = {}, GRAIN = { stone: '(.6 + .32 * smoothstep(27., 34., vViewPosition.z))', bay: '(.6 + .32 * smoothstep(27., 34., vViewPosition.z))', shelf: '.12', saint: '.4', child: '.3', gold: '.2' }, LOOK = {
  stone: ['mix(vec3(1.13, 1.01, .87), vec3(.95, 1.03, 1.06), smoothstep(.1, .8, gH)), .85', 'mix(vec3(.045, .042, .038), vec3(.165, .182, .19), gH)', '1.02'],
  bay: ['mix(vec3(1.13, 1.01, .87), vec3(.95, 1.03, 1.06), smoothstep(.1, .8, gH)), .85', 'mix(vec3(.045, .042, .038), vec3(.165, .182, .19), gH)', '1.02 * vDeep'],
  shelf: ['vec3(1., 1., 1.), .6', 'mix(vec3(.13, .105, .085), vec3(.16, .21, .255), gH)', '.74 * mix(vec3(.95), vec3(.4, .46, .54), smoothstep(11.5, 14., vG.y))'],
  saint: ['vec3(.98, 1., 1.02), .7', 'mix(vec3(.2, .19, .175), vec3(.17, .195, .21), gH)', '.85'],
  kit: ['mix(vec3(1.03, 1., .95), vec3(.94, 1.01, 1.08), gH), .92 * (1. - smoothstep(1.25, 1.45, diffuseColor.r / max(diffuseColor.g, .001)))', 'mix(vec3(.03, .029, .027), vec3(.21, .26, .29), gH * gH) + vec3(.06, .062, .066) * smoothstep(-.5, -4., vG.y) + vec3(.022, .012, .007) * smoothstep(1.35, 1.6, diffuseColor.r / max(diffuseColor.g, .001)) + vec3(.42, .29, .13) * smoothstep(1.7, 2.2, diffuseColor.r / max(diffuseColor.b, .001)) * smoothstep(.3, .42, diffuseColor.g)', '1.'],
  iron: ['vec3(1.14, 1., .84), .92', 'vec3(.13, .17, .2)', '.85'], tallow: ['vec3(1.06, 1., .88), .5', 'vec3(.0)', '.62'], candle: ['vec3(1.06, 1., .9), .75', 'vec3(.05, .05, .05)', 'vec3(1., .97, 1.12)'], wax: ['vec3(1.02, 1., .93), .72', 'vec3(.17, .17, .17)', 'vec3(.95, .93, .9)'],
  // the lantern: its steps are stone, the light inside runs down its pillars
  gold: ['mix(vec3(1.05, 1., .92), vec3(1.05, 1., .78), step(.8, vG.y)), .35', '(vG.y < .8 ? vec3(.05, .052, .052) : vec3(.105, .1, .05) + vec3(1.5, .92, .24) * (.15 + 1.1 * max(0., dot(normal, normalize((viewMatrix * vec4(-vG.x, .4, -vG.z, 0.)).xyz)))) * smoothstep(2.2, 3.4, vG.y) * smoothstep(6.6, 4.6, vG.y) * (.25 + .75 * smoothstep(1.85, 1.2, length(vG.xz))) * step(length(vG.xz), 6.) * (1. - .85 * smoothstep(.45, .6, diffuseColor.g)) + vec3(.85, .46, .13) * step(2.1, length(vG.xz)) * step(length(vG.xz), 6.) * smoothstep(.7, 1.5, vG.y) * step(vG.y, 1.9) * smoothstep(.45, .6, diffuseColor.g))', 'mix(vec3(1.), mix(vec3(.62, .55, .45), vec3(.8, .77, .7), smoothstep(1.7, 1.9, length(vG.xz))), smoothstep(.42, .7, diffuseColor.g))'],
  child: ['vec3(1., 1., .98), .7', 'mix(vec3(.42, .39, .35), vec3(.2, .225, .24), gH)', '.95'],
  wood: ['vec3(1.08, 1., .9), .6', 'vec3(.42, .33, .27)', '1.'],
};
function look(name, base) {
  if (looks[name]) return looks[name];
  const m = (looks[name] = base.clone()), [hue, sky, all] = LOOK[name]; m.userData.keep = true;
  m.onBeforeCompile = (s, r) => {
    base.onBeforeCompile(s, r);
    s.vertexShader = 'varying vec3 vG;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 q = vec4(transformed, 1.);
        #ifdef USE_INSTANCING
          q = instanceMatrix * q;
        #endif
        vG = (modelMatrix * q).xyz; ${name === 'candle' ? 'vLit = smoothstep(.1, 1.1, transformed.y);' : name === 'bay' ? 'vDeep = (1. - .5 * smoothstep(-.7, -1.7, transformed.z)) * (1. - .22 * step(.21, transformed.y) * step(transformed.y, 1.02) * step(abs(transformed.x), 2.));' : ''} }`); if (name === 'bay') { s.vertexShader = 'varying float vDeep;\n' + s.vertexShader; s.fragmentShader = 'varying float vDeep;\n' + s.fragmentShader; } if (name === 'candle') { s.vertexShader = 'varying float vLit;\n' + s.vertexShader; s.fragmentShader = 'varying float vLit;\n' + s.fragmentShader; }
    // the painted grain is coarser than the stone in the painting
    if (GRAIN[name]) s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `{ vec3 far = textureLod(map, vMapUv, 4.).rgb * diffuse; diffuseColor.rgb = mix(diffuseColor.rgb, far, ${GRAIN[name]}); }\n#include <color_fragment>${name === 'gold' ? '\n{ float gB = step(.8, vG.y) * smoothstep(.5, .36, diffuseColor.g); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.33, .235, .105) * vColor, .28 * gB); }' : ''}`);
    const own = `{ float gH = smoothstep(2., 19., vG.y);${name === 'shelf' ? ' outgoingLight += mix(vec3(.085, .06, .038), vec3(.045, .06, .074), smoothstep(5., 15., vG.y)) * (.6 + diffuseColor.g);' : ''} vec4 gT = vec4(${hue});
      outgoingLight = mix(outgoingLight, dot(outgoingLight, vec3(.32, .5, .18)) * gT.rgb, gT.a);
      outgoingLight += ${name === 'kit' ? 'mix(diffuseColor.rgb, vec3(.24), .6 * smoothstep(.03, .12, diffuseColor.g) * (1. - smoothstep(1.25, 1.45, diffuseColor.r / max(diffuseColor.g, .001))))' : 'diffuseColor.rgb'} * ${sky} * (.62 + .38 * dot(normal, normalize((viewMatrix * vec4(0., .8, .6, 0.)).xyz)));${name === 'gold' ? ' { float gI = max(0., dot(normal, normalize((viewMatrix * vec4(-vG.x, .3, -vG.z, 0.)).xyz))), gR = length(vG.xz), gC = smoothstep(2.6, 3., vG.y) * smoothstep(5.6, 4.4, vG.y) * smoothstep(1.2, 1.4, gR) * step(gR, 3.) * (1. - smoothstep(.45, .6, diffuseColor.g)); outgoingLight = mix(outgoingLight, outgoingLight * vec3(.62, .5, .34), gC) + vec3(1.5, .74, .1) * gC * pow(gI, 1.6); if (vG.y > .8 && vG.y < 2.7 && gR < 2.6) outgoingLight *= mix(vec3(1.05, .86, .56), vec3(2.5, 2.05, 1.3), smoothstep(.1, .34, diffuseColor.g)); } outgoingLight += vec3(.26, .22, .12) * smoothstep(4., 6., vG.y) * step(diffuseColor.g, .4) * pow(max(0., dot(normal, normalize(normalize(vViewPosition) + 1.2 * normalize((viewMatrix * vec4(-.35, .9, .5, 0.)).xyz)))), 14.);' : ''} outgoingLight *= (1. + .24 * smoothstep(-3.5, -8., vG.x) * smoothstep(7.5, 4.5, vG.y) * step(-20., vG.z)) * (1. - .44 * smoothstep(2., 13., vG.x) * step(abs(vG.z), 20.)) * (1. - .55 * step(vG.z, -40.) * step(8., vG.x)) * (1. - .08 * smoothstep(-5., -12., vG.x) * smoothstep(-18., -12., vG.z)) * (1. - .22 * smoothstep(-10., -13., vG.z) * smoothstep(8., 5., abs(vG.x)) * step(-20., vG.z)) * (1. + ${name === 'kit' ? '-.12' : '-.06'} * smoothstep(-5., -12., vG.x) * smoothstep(5., 9., vG.y) * step(-20., vG.z)) * (1. - .5 * smoothstep(10., 7., vG.y) * smoothstep(3., 5., vG.y) * smoothstep(9., 6., abs(vG.x)) * step(-20., vG.z) * step(vG.z, -8.)); }\n`, mark = '{ vec4 cf = texture2D(candleField';
    s.fragmentShader = 'varying vec3 vG;\n' + (s.fragmentShader.includes(mark) ? s.fragmentShader.replace(mark, own + mark) : s.fragmentShader.replace('#include <opaque_fragment>', own + '#include <opaque_fragment>'));
    if (/stone|bay|shelf|saint|child/.test(name)) s.fragmentShader = s.fragmentShader.replace('much * 1.05 * (1. - candleWax.x * smoothstep(.35, .8, diffuseColor.g))', 'pow(much, 1.5) * (1.05 + 1.1 * smoothstep(1., 7., vG.z) * smoothstep(4., 2.5, vG.y) - .5 * smoothstep(3.6, 4.6, vG.y) * smoothstep(9., 7., vG.y) - .5 * smoothstep(-5., -9., vG.z) * smoothstep(11., 8., abs(vG.x)))').replace('candleWax.w *', '.24 *').replace('vec3(1.95,1.06,0.44)', 'vec3(2.3, 1.02, .32)');
    if (name === 'gold') s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, mix(vec3(1.25, .98, .64), vec3(1.14, .93, .66), smoothstep(1.7, 1.9, length(vG.xz))) * (1. - exp(-outgoingLight * vec3(1., 1.05, 1.2))), smoothstep(.42, .6, diffuseColor.g) * step(.8, vG.y));\n#include <opaque_fragment>');
    if (/^(candle|wax)$/.test(name)) s.fragmentShader = s.fragmentShader.replace('candleWax.w *', '.12 *');
    if (name === 'tallow' || name === 'wax') s.fragmentShader = s.fragmentShader.replace('min(candleWax.z * 3.3, 1.)', 'min(candleWax.z * 3.3, 1.) * .35');
    if (name === 'wax') s.fragmentShader = s.fragmentShader.replace('exp(-to.y * to.y * 2.5)', 'exp(-to.y * to.y * 9.)').replace('much * 1.05', 'much * .6');
    if (name === 'candle') s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight = outgoingLight * mix(vec3(.86, .74, .58), vec3(1., .72, .42), vLit) + vec3(.56, .24, .06) * vLit * vLit;\n#include <opaque_fragment>');
    if (all !== '1.') s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `outgoingLight *= ${all};\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'uncounted ' + name; return m;
}
const OWN = { hallSoulShelf: 'shelf', hallSoulSaint: 'saint', hallSoulCherub: 'child', hallSoulBay: 'bay', hallSoulArch: 'bay', hallSoulShelfFar: 'shelf', hallSoulBayFar: 'bay', hallSoulArchFar: 'bay' }, WOODEN = new Set(['lampCrane', 'lampArm', 'lampChandelier', 'hallWinch', 'hallSpool', 'hallBarrel', 'hallTable', 'hallRack']), BRONZE = new Set(['hallShrine', 'hallLantern', 'hallSconce', 'hallGate', 'hallCauldron', 'hallFire']);
// once everything stands: what is built of this place's own stone takes that light
function grade({ w }) {
  let done = false;
  w.anim.push(() => {
    if (done) return; done = true; const lamps = propMat('lamps'), kit = kitMat();
    w.g.traverse((m) => { if (!m.isMesh) return; if (m.material === kit) m.material = look('kit', kit); else if (m.material === lamps) { const n = m.parent?.name ?? ''; const k = n === 'hallSoulShrine' ? 'gold' : n === 'hallChandelier' ? (m.name === 'wax' ? 'tallow' : 'iron') : n === ONE ? 'candle' : /^hall(Vigil|BailiffDrape|SoulDrip)/.test(n) ? 'wax' : WOODEN.has(n) ? 'wood' : OWN[n] ?? OWN[n.replace('-far', '')] ? OWN[n] ?? OWN[n.replace('-far', '')] : n.startsWith('hall') && !BRONZE.has(n) && !/Flow|Candel|Chandel|Heap|Wax|VigilC/.test(n) ? 'stone' : ''; if (k) m.material = look(k, lamps); } });
  });
}
const PROJECT = 'gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);';
// what the lantern throws on the floor round it, and the shadows of its kerbs. It brightens what lies there and hides none of it
function cast(own) {
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.DstColorFactor, blendDst: T.OneFactor, polygonOffset: true, polygonOffsetFactor: -3, uniforms: { N: NOISE },
    vertexShader: `varying vec2 q; void main() { q = position.xz; ${PROJECT} }`,
    fragmentShader: `varying vec2 q; uniform sampler2D N; void main() { float r = length(q), a = abs(atan(q.x, q.y)) * 57.2958, n = texture2D(N, q * .07).r - .5;
      float s = 1e3; for (int i = 0; i < 3; i++) { float k = i == 0 ? 28. : i == 1 ? 82. : 136.; s = min(s, abs(a - k)); }
      float shade = 1. - (a > 110. ? .2 : .9) * smoothstep(17., 1., s + n * 4.) * (1. - .6 * smoothstep(9., 15., r));
      float much = 2.1 * (1. + .4 * smoothstep(34., 14., a)) * exp(-max(r - 5.2, 0.) / 3.3) * shade * (1. - .7 * smoothstep(72., 100., a)) * smoothstep(5.1, 6.3, r) * smoothstep(15., 10., r) * (1. - .35 * smoothstep(2., 11., q.x)); gl_FragColor = vec4(vec3(1.2, .88, .56) * much + vec3(1., .78, .54) * smoothstep(60., 130., a) * smoothstep(17., 9., r), 1.); }` });
  own.push(m); const o = new T.Mesh(new T.RingGeometry(4.9, 17, 96, 1).rotateX(-H), m); o.position.y = 0.1; o.renderOrder = 0.5; o.name = 'glow'; return o;
}
// wax that has run over the flags and gone grey, streaked the way it ran: [x, z, how large]
function puddles(c, L) {
  const { R } = c, S = 512, sm = (a, b, t) => { t = max(0, min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); }, draw = (seed) => {
    const x = paint(S), d = x.createImageData(S, S), F = clouds(seed, S, [[4, 0.8], [8, 0.7], [18, 0.5], [44, 0.24]]), G = clouds(seed + 9, S, [[16, 0.7], [40, 0.7], [90, 0.5]]), at = (A, a, b) => A[((b | 0) & 511) * S + ((a | 0) & 511)];
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const u = (i / S) * 2 - 1, v = (j / S) * 2 - 1, bend = 34 * sin(u * 3 + seed), f = 0.44 - hypot(u, v * 1.15) * 0.82 + 0.66 * at(F, i * 0.55 + 40, j + bend) + 0.12 * at(G, i * 0.3, j + bend), on = sm(0, 0.11, f), rim = sm(0.12, 0.02, f), run = at(G, i * 0.16, j * 0.9 + bend + 20 * at(F, j, i)), k = 0.84 + 0.18 * rim + 0.07 * run;
      d.data.set([222 * k, 203 * k, 170 * k, 255 * on * (0.56 + 0.14 * rim + 0.1 * run) * sm(1, 0.84, hypot(u, v))], (j * S + i) * 4);
    }
    x.putImageData(d, 0, 0); return x; };
  for (const j of [0, 1]) { const mine = L.filter((_, i) => i % 2 === j); if (!mine.length) continue; const m = (pools[j] ??= lit(stone(draw(77 + j * 5), 0.35, true), 'hall rings')); m.roughness = 0.42; m.polygonOffsetFactor = -2; m.userData.keep = true; m.color.setRGB(0.95, 0.94, 0.92); near(m); const o = new T.InstancedMesh(new T.PlaneGeometry(4.1, 4.1).rotateX(-H), m, mine.length), M = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0); mine.forEach(([x, z, k, turn = R(TAU)], i) => o.setMatrixAt(i, M.compose(new T.Vector3(x, 0.03 + i * 0.0005, z), q.setFromAxisAngle(up, turn), new T.Vector3(k, 1, k)))); o.receiveShadow = true; o.computeBoundingSphere(); c.add(o); }
}
const pools = [];
// the breath of so many flames, in front of the far wall
function mist(c, own) {
  const dusk = new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, vertexShader: `varying float a; varying vec2 q; void main() { q = uv; a = smoothstep(4., 1.5, distance(cameraPosition, vec3(0., 9., 23.))); ${PROJECT} }`, uniforms: { N: NOISE }, fragmentShader: 'varying float a; varying vec2 q; uniform sampler2D N; void main() { float n = texture2D(N, q * vec2(3., 5.)).r, low = smoothstep(.34, .08, q.y); gl_FragColor = vec4(mix(vec3(.016, .024, .035), vec3(.034, .046, .058) * (.75 + .5 * n) * (1. - .5 * step(.9, fract(q.y * 26.))), low), .93 * a);\n#include <colorspace_fragment>\n}' });
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending, uniforms: { N: NOISE, t: c.w.time }, vertexShader: `varying vec2 q; void main() { q = uv; ${PROJECT} }`,
    fragmentShader: `varying vec2 q; uniform sampler2D N; uniform float t; void main() { vec2 e = (q - vec2(.5, .42)) * vec2(2., 2.1); float a = texture2D(N, q * vec2(.9, .6) - vec2(0., t * .006)).r, b = texture2D(N, q * vec2(2.3, 1.5) + a * .25 - vec2(t * .003, t * .012)).r;
      float k = exp(-dot(e, e) * 2.6) * (.35 + 1.3 * smoothstep(.3, .75, a * .45 + b * .55)), up = exp(-pow((q.x - .5 - (b - .5) * .12) * 24., 2.)) * smoothstep(.45, .7, q.y) * smoothstep(1., .8, q.y) * smoothstep(.35, .7, b); vec3 h = mix(vec3(.17, .118, .068), vec3(.044, .056, .066), smoothstep(.15, .5, q.y)); gl_FragColor = vec4(h * k + vec3(.055, .062, .07) * up, 1.) * smoothstep(0., .1, q.x) * smoothstep(1., .9, q.x) * smoothstep(0., .08, q.y); }` });
  // and the night in the two doorways
  for (const i of DOORS) { const b = bay(0, i), [x, z] = b.at(0, -4.5), n = new T.Mesh(new T.PlaneGeometry(4, 4.6), dusk); n.position.set(x, 2.3, z); n.rotation.y = b.yaw; n.renderOrder = 5.5; n.name = 'glow'; c.add(n); }
  // and behind the stairs in the broken wall, seen from where the painter stood
  const veil = new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, vertexShader: `varying vec2 q; varying float a; void main() { q = uv; a = smoothstep(4., 1.5, distance(cameraPosition, vec3(0., 9., 23.))); ${PROJECT} }`, uniforms: { N: NOISE }, fragmentShader: `varying vec2 q; varying float a; uniform sampler2D N; void main() { float n = texture2D(N, q * vec2(1.1, .8)).r, k = smoothstep(1., .6, q.y + (n - .5) * .25) * smoothstep(0., .12, q.x) * smoothstep(1., .88, q.x); gl_FragColor = vec4(mix(vec3(.022, .035, .054), vec3(.052, .076, .108), smoothstep(.35, .75, n)), k * a);
      #include <colorspace_fragment>
    }` }); { const v = new T.Mesh(new T.PlaneGeometry(30, 24), veil); v.position.set(23, 6, -53.5); v.renderOrder = 6.5; v.name = 'glow'; c.add(v); }
  own.push(m, dusk, veil); const o = new T.Mesh(new T.PlaneGeometry(26, 25).translate(0, 12.5, -9.5), m); o.renderOrder = 6; o.name = 'glow'; c.add(o);
}
// sparks that the draught carries out of the lantern
function embers(c, own) {
  const R = rng(733), n = 170, P = [], S = []; for (let i = 0; i < n; i++) { const a = R(TAU), r = R(0.4, 3.6); P.push(sin(a) * r, 2.6, cos(a) * r); S.push(R(), R(0.5, 1.2)); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('s', new T.Float32BufferAttribute(S, 2));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: c.w.time }, vertexShader: 'attribute vec2 s; uniform float t; varying float k; void main() { float f = fract(s.x + t * .035 * s.y); k = sin(f * 3.1416); vec3 p = position; p.y += f * 6.5; p.xz *= 1. + f * .8; p.x += sin(t * .7 + s.x * 40.) * .35; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); gl_PointSize = projectionMatrix[1][1] * 34. * s.y / gl_Position.w; }', fragmentShader: 'varying float k; void main() { float d = length(gl_PointCoord - .5); gl_FragColor = vec4(vec3(1.6, .62, .14) * smoothstep(.5, .1, d) * k, 1.); }' });
  own.push(m); const o = new T.Points(g, m); o.frustumCulled = false; o.renderOrder = 7; return o;
}
// the night over the broken dome: torn banks of cloud where they are painted, and more of the same all the way round
function heaven(c, own) {
  const BANKS = [[830, 80, 60, 0.45], [960, 130, 60, 1.15], [1030, 90, 90, 1.25], [1120, 170, 80, 1.2], [1225, 235, 40, .3], [1575, 115, 70, 1.25], [1625, 85, 50, 1], [1745, 60, 60, 1.2], [1800, 100, 50, 0.9], [1620, 385, 60, 1], [1660, 335, 45, 0.9], [1590, 560, 70, 0.6]];
  const m = new T.ShaderMaterial({ side: T.BackSide, transparent: true, depthWrite: false, fog: false, uniforms: { N: NOISE, t: c.w.time, B: { value: BANKS.map((b) => new T.Vector4(...b)) } },
    vertexShader: 'varying vec3 v; void main() { v = position; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position.z = gl_Position.w * .99999; }',
    fragmentShader: `varying vec3 v; uniform sampler2D N; uniform float t; uniform vec4 B[${BANKS.length}];
      float cell(vec2 p) { return fract(sin(dot(p, vec2(12.98, 78.23))) * 43758.5); }
      void main() { vec3 d = normalize(v); vec2 q = d.xz / (max(d.y, 0.) + .55) + t * .0004;
        float a = texture2D(N, q * .45).r, b = texture2D(N, q * 1.3 + a * .2).r, e = texture2D(N, q * 3.7 + b * .12).r, h = texture2D(N, q * 9.1 + e * .1).r, n = a * .3 + b * .32 + e * .24 + h * .14;
        float bank = 0.; if (d.z < -.05) { vec2 p = vec2(1288. - 1200. * d.x / d.z, 606. + 1200. * d.y / d.z) + (vec2(b, a) - .5) * 260. + (vec2(e, b) - .5) * 110.; for (int i = 0; i < ${BANKS.length}; i++) { vec2 g = (p - B[i].xy) / B[i].z; bank += B[i].w * exp(-dot(g, g) * vec2(1., 1.).x); } }
        float else_ = smoothstep(.1, .7, abs(d.x)) + step(0., d.z), cover = smoothstep(.45, .68, n * .85 + bank * .3 + .12 * min(else_, 1.));
        vec3 c = mix(vec3(.052, .083, .116), vec3(.03, .049, .073), smoothstep(.1, .7, d.y));
        vec3 lit = mix(vec3(.05, .076, .105), vec3(.135, .18, .235), smoothstep(.35, .95, h * .35 + e * .4 + b * .2 + bank * .28)); c = mix(c, lit, cover);
        if (d.z < -.05) { vec2 p = vec2(1288. - 1200. * d.x / d.z, 606. + 1200. * d.y / d.z), g = vec2(dot(p - vec2(1560., 60.), vec2(.82, -.57)), dot(p - vec2(1560., 60.), vec2(.57, .82))); c += vec3(.05, .065, .085) * exp(-g.y * g.y / 5200. - g.x * g.x / 90000.) * smoothstep(.25, .8, e * .6 + h * .5) * (1. - cover); }
        vec2 s = d.xz / (1. + max(d.y, 0.)); for (int i = 0; i < 2; i++) { vec2 g = s * (i == 0 ? 60. : 130.), id = floor(g); float k = cell(id + float(i) * 7.); vec2 o = fract(g) - .5 - .35 * vec2(sin(k * 40.), cos(k * 70.)); c += vec3(.75, .85, 1.) * smoothstep(i == 0 ? .045 : .08, 0., length(o)) * step(i == 0 ? .95 : .84, k) * (i == 0 ? .75 : .26) * (1. - cover) * smoothstep(.04, .3, d.y); }
        c = mix(c, vec3(.018, .032, .055), smoothstep(.02, -.08, d.y)); float mine = smoothstep(5., 2., distance(cameraPosition, vec3(0., 9., 23.)) - .5); gl_FragColor = vec4(c, mix(smoothstep(-.03, .06, d.y), smoothstep(-.34, -.14, d.y), mine));
        #include <colorspace_fragment>
      }` });
  own.push(m); const o = new T.Mesh(new T.SphereGeometry(50, 32, 20), m); o.frustumCulled = false; o.renderOrder = -5; o.name = 'glow'; c.w.g.add(o);
}

/* ---------- the rooms beyond ---------- */
const IRON = [0x1c1816, 0x2c2622];
// what hangs under a room: courses of dressed stone with a band between every two, each a little further in than the one above. y: its top
function under(c, x, z, L, d, y, yaw, n = 3) { for (let i = 0; i < n; i++) { const h = 3.1, w = 0.3 * i, k = 1 - 0.2 * i, T0 = [0x7d766c, 0x8f877b].map((q) => [16, 8, 0].reduce((o, b) => o * 256 + round(((q >> b) & 255) * k), 0)); c.kit.add(box(L - w, h, d - w).rotateY(yaw), T0, { p: [x, y - (i + 0.5) * h, z], tex: ['ashlar', max(1, round(L / 3))] }); if (!i) c.kit.add(box(L - w + 0.24, 0.3, d - w + 0.24).rotateY(yaw), T0, { p: [x, y - i * h - 0.4, z], tex: ['worn', 1] }); } }
// what a wall stands on, past the edge of the floor
function footing(c, e, deep = 2.6) { const [x, z] = e.at(0, deep / 2 - 0.1); c.block(x, -0.2, z, e.L + 1.2, 0.36, deep, PALE, e.yaw); under(c, x, z, e.L + 0.8, deep - 0.3, c.base - 0.38, e.yaw); c.deck(-0.014, e.at(-e.L / 2 - 0.6, -0.35), e.at(e.L / 2 + 0.6, -0.35), e.at(e.L / 2 + 0.6, deep - 0.3), e.at(-e.L / 2 - 0.6, deep - 0.3)); }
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
      const a = a0 + i * 30, yaw = a * RAD + PI, to = (v) => go(a, AISLE + 0.12 + v), k = L / 5.6, way = open.includes(i), south = (q) => cos((a0 + q * 30) * RAD) > SOUTH, torn = south(i + 1) || south(i - 1); if (!south(i)) { const [x, z] = to(1.4); under(c, x, z, L * 1.2, 4.4, room.y - 0.2, yaw); }
      if (south(i)) { if (south(i + 1)) continue; const p = go(a + 15, (AISLE + 0.12) / cos(PI / n)); c.put('hallSoulStub', ...p, (a + 15) * RAD + PI, 1); continue; }
      c.put(way ? 'hallSoulDoor' : 'hallSoulArchFar', ...to(0), yaw, 1, 0, k * (i === 8 ? 1.12 : 1)); if (!way) c.put('hallSoulShelfFar', ...to(2.15), yaw, 0.8, 0.5, 0.8); blocksSight(c.w, ...to(0), 2.4, 13);
      const p = go(a + 15, (AISLE + 0.12) / cos(PI / n)); c.put(torn && south(i + 1) ? 'hallSoulStub' : 'hallSoulPost', ...p, (a + 15) * RAD + PI, 1); if (i % 4 !== 2) c.heap(...go(a + 11, AISLE - 0.7), 0.9);
      if (!way && i % 3) flow(c, ...go(a - 5, AISLE + 0.06), yaw, 1.05, 1.1, 0.8, i);
      // where it has come down the courses step away from the open side
      if (torn) { const s = south(i + 1) ? 1 : -1, tx = cos(yaw), tz = -sin(yaw); for (let y = 0; y < 15; y++) for (let u = -L / 2 + 0.3; u < L / 2; u += 0.62) { const x = u * s * -1; if (x * 1.0 + 1.6 < y * 0.36 + R(-0.2, 0.2)) continue; const [X, Z] = to(1.0); block(c, X + tx * u, Y + 0.22 + y * 0.44, Z + tz * u, 0.6, 0.43, 1.1, yaw, 0, R(0.8, 1.05)); } continue; }
      if (i % 2 === 0) c.put('hallRib', ...go(a + 15, (AISLE - 0.2) / cos(PI / n)), (a + 15) * RAD + PI, 1);
      c.put('hallSoulBayFar', ...to(0), yaw, 1, Y, k); c.put('hallSoulShelfFar', ...to(3.4), yaw, 0.98, Y); if (i % 3 === 1) c.put('hallSoulSaint', ...to(2.4), yaw, 1, Y);
      for (const [y, h, d] of [[13.0, 0.5, 1.5], [13.5, 0.34, 1.9]]) block(c, ...((p) => [p[0], y + room.y + h / 2, p[1]])(to(0.95)), L * 1.08, h, d, yaw); { const [x, z] = to(2.4); c.block(x, 13.7, z, L * 1.35, 0.4, 3.6, PALE, yaw, 'worn'); }
      for (const s of SIDES) { const [x, z] = go(a + s * 14.6, (AISLE + 2.5) / cos(PI / n)); for (let q = 0; q < 8; q++) for (const o of [-0.75, 0.75]) { const t = (a + s * 14.6) * RAD, m = o + (q % 2 ? 0.2 : -0.2); block(c, x + sin(t) * m, room.y + Y + 0.45 + q * 0.89, z + cos(t) * m, 0.4, 0.88, 1.5 - 0.27 * Math.sign(m * o) * (q % 2 ? 1 : -1) * Math.sign(o), t, 0, R(0.8, 0.96)); } }
      flow(c, ...go(a + 3, AISLE + 0.2), yaw, Y + 0.01, 1.6 + 0.4 * (i % 3), 1.5 + 0.35 * (i % 3), i);
    }
    // the shelves that stand free, two back to back, and a desk at the head of each
    for (const i of [2, 4, 6, 10]) { const a = a0 + i * 30, q = a * RAD, t = [cos(q), -sin(q)]; for (const [y, h, w, d] of [[3.95, 0.2, 4.15, 1.75], [4.15, 0.16, 4.35, 2.05]]) { const [X, Z] = go(a, 6.9); c.kit.add(box(w, h, d).rotateY(q + H), [0x5a4a3c, 0x7c6a56], { p: [X, y + h / 2, Z], tex: ['plank', 2] }); } for (let j = 0; j < 5; j++) unlit(c.w, () => c.put(j % 2 ? 'hallHeap' : 'lampLantern', ...go(a, 5.4 + j * 0.75), j, j % 2 ? 0.7 : 1.1, 4.3)); for (const s of SIDES) { const [x, z] = go(a, 6.9); c.put('hallSoulShelfFar', x + t[0] * s * 0.42, z + t[1] * s * 0.42, q + (s > 0 ? H : -H), 0.56); } for (const r of [5.3, 6.4, 7.5, 8.5]) c.solid(...go(a, r), 0.75); c.put('hallSoulSaint', ...go(a, 4.55), q + PI, 0.5); c.solid(...go(a, 4.5), 0.5); }
    c.put('hallDais', ...go(0, 0), 0, 0.42); c.put('hallSoulSaint', ...go(0, 0), a0 * RAD, 1.05, 0.33); c.solid(...go(0, 0), 1.75); for (let i = 0; i < 7; i++) c.put('hallHeap', ...go(a0 + 26 + i * 51, 1.25), i, 0.75, 0.33); c.corona(...go(0, 0), 8.6, 1.5, 12);
    for (const a of [a0 + 90, a0 + 150, a0 + 270, a0 - 30]) { const [x, z] = go(a, 6.3); c.put('hallTable', x, z, (a + 90) * RAD, 1); c.solid(x, z, 1.1); c.lamp(x, 1.7, z, 0.9); }
   
  });
}
// the yard where they began to mend the dome: a broken wall to the east, a balustrade to the south, and open night on the side of the painting
// one bay of the same house: its arch, shelves behind it in every other one, and over it what the storey above has left
function arcade(c, e, shelf) {
  const { R } = c; footing(c, e); const n = max(1, round(e.L / 5.8)), L = e.L / n; for (let i = 0; i < n; i++) { const u = ((i + 0.5) / n - 0.5) * e.L; c.put('hallSoulArchFar', ...e.at(u, 0.12), e.yaw, 1, 0, L / 5.6); if (shelf) { c.put('hallSoulShelfFar', ...e.at(u, 2.27), e.yaw, 0.8, 0.5, 0.8); const [X, Z] = e.at(u, 1.9); block(c, X, c.base + 6.1, Z, L * 0.98, 0.35, 2.4, e.yaw, 0, 0.92); for (const s of SIDES) for (let y = 0; y < 7; y++) { const [X, Z] = e.at(u + s * (L / 2 - 0.2), 1.75 + (y % 2) * 0.1); block(c, X, c.base + 0.44 + y * 0.87, Z, 0.42, 0.86, 2.2, e.yaw, 0, R(0.84, 0.98)); } } blocksSight(c.w, ...e.at(u, 0.8), 2.6, 9); flow(c, ...e.at(u + 0.9, 0.06), e.yaw, 1.05, 1.1, 0.8, i); flow(c, ...e.at(u - 0.4, -0.16), e.yaw, 6.63, 1.5, 1.7, i); }
  for (let i = 0; i <= n; i++) c.put('hallSoulStub', ...e.at((i / n - 0.5) * e.L, 0.5), e.yaw, [1, 1.06, 0.97][(i + round(abs(e.x))) % 3]);
  for (let y = 0; y < 7; y++) for (let u = -e.L / 2 + 0.3; u < e.L / 2; u += 0.7) { if (y > 2.6 + 2.6 * sin(u * 0.9 + e.x) + 1.3 * sin(u * 2.3) + R(-0.4, 0.4)) continue; const m = u + (y % 2) * 0.3; if (y && abs(m) > e.L / 2 - 0.45) continue; const [x, z] = e.at(m, 1.15); (y > 1 ? chip : inner)(c, x, c.base + 6.85 + y * 0.44, z, 0.7, 0.45, 1.0, e.yaw, 0, R(0.92, 1.04)); }
}
function walled(c, e) {
  const cols = [-0.5, 0, 0.5].map((k) => { const [x, z] = e.at(e.L * k, 1); return c.at.see(x, 5, z)[0]; }), seen = e.n[1] < -0.15 && e.x < 27, tall = e.L > 3 && e.n[1] < 0.35 && !cols.some((u) => u > 1470 && u < 1790);
  if (!tall) return c.rail(e, { wax: seen ? 0.12 : 0.5, runs: 0.2 });
  arcade(c, e, e.n[1] < -0.3);
}
function hoist(c, room) {
  const a0 = atan2(bay(0, DOORS[1]).n[0], bay(0, DOORS[1]).n[1]) / RAD, { R } = c;
  mine(c, room, (_, go) => {
    // the crane that was to set the last stone, and the stone
    const foot = go(a0 + 200, 6.2), yaw = (a0 + 200) * RAD + H, top = [foot[0] + cos(yaw) * 8.4 * 1.15, 6.6 * 1.15, foot[1] - sin(yaw) * 8.4 * 1.15]; c.put('hallDais', ...foot, 0, 0.5); c.put('lampCrane', ...foot, yaw, 1.15, 0.35); c.solid(...foot, 2.2);
    const Y = room.y; c.slack([top[0], top[1] + Y + 0.3, top[2]], [top[0], Y + 3.3, top[2]], 0, 0.13); for (let i = 0; i < 5; i++) { const t = (i - 2) * 0.2; block(c, top[0] + sin(t) * 3.4 * cos(yaw), Y + 2.9 - (1 - cos(t)) * 3.4, top[2] - sin(t) * 3.4 * sin(yaw), 0.72, 0.62, 0.9, yaw, 0, 0.7); } c.put('hallBlocks', top[0], top[2], yaw, 0.55); c.solid(top[0], top[2], 1.5);
    // voussoirs in rows, numbered by nobody
    { const [X, Z] = go(a0 + 50, 5.4), q = (a0 + 50) * RAD; for (let i = 0; i < 13; i++) { const b = ((i + 0.5) / 13 - 0.5) * PI, r = 2.5 + R(-0.35, 0.35), x = X + sin(q + b) * r, z = Z + cos(q + b) * r; if (i === 9) continue; chip(c, x, Y + 0.26, z, 0.64, 0.52, 0.95, q + b + R(-0.35, 0.35), R(-0.06, 0.06), 1.1); if (i % 2) c.solid(x, z, 0.6); } }
    for (const [a, r, n] of [[a0 - 62, 7.4, 13], [a0 + 150, 7.7, 12], [a0 + 262, 7.6, 9]]) { const [x, z] = go(a, r), block = chip; for (let i = 0; i < n; i++) { const u = R(TAU), d = 1.5 * sqrt(R()), low = i < n * 0.65, s = R(0.6, 1.15); block(c, x + sin(u) * d, Y + (low ? 0.24 * s : 0.62), z + cos(u) * d * 0.8, 0.95 * s, 0.5 * s, 0.66 * s, R(TAU), low ? R(-0.08, 0.08) : R(-0.4, 0.4), R(0.8, 1.02)); } c.solid(x, z, 1.55); }
    for (const [a, r, k] of [[a0 - 95, 8, 0.75], [a0 + 235, 8, 0.7]]) { c.put('hallBlocks', ...go(a, r), a, k); c.solid(...go(a, r), 1.7 * k); } for (const a of [a0 + 137, a0 - 118, a0 + 20, a0 - 35].filter((a) => { const [x, z] = go(a, 7.9), u = c.at.see(x, 0, z)[0]; return u < 1530 || u > 1740; }).slice(0, 2)) c.fire(...go(a, 7.9), 1); c.put('hallSpool', ...go(a0 + 178, 8.2), 0.4, 0.9); c.solid(...go(a0 + 178, 8.2), 1.3);
    // the stairs that led up to the dome, as they are seen through the broken wall
    { const a = a0 + 216, d = [sin(a * RAD), cos(a * RAD)], side = 1.9, turn = a * RAD - 0.34, e = [sin(turn), cos(turn)], base = go(a, 10.4), X0 = base[0] + cos(a * RAD) * side, Z0 = base[1] - sin(a * RAD) * side, run = 8.7, top = 4.35, on = (f, u = 0) => [X0 + e[0] * f + e[1] * u, Z0 + e[1] * f - e[0] * u];
      for (let i = 0; i < 22; i++) { const [x, z] = on(((i + 0.5) * run) / 22, R(-0.05, 0.05)), h = (top * (i + 1)) / 22; c.kit.add(box(5.6, 7, run / 22 + 0.03).rotateY(turn), tint(R, R(0.5, 0.58)), { p: [x, Y + h - 3.55, z], tex: ['worn', 0.9] }); c.kit.add(box(5.7, 0.075, run / 22 + 0.1).rotateY(turn), tint(R, R(1.15, 1.3)), { p: [x, Y + h - 0.02, z], tex: ['worn', 0.9] }); }
      for (let i = 0; i < 46; i++) { const f = R(-0.3, run + 2), s = i % 3 ? -1 : 1, u = s * R(1.9, 2.7), k = R(0.45, 1.05), low = (top * min(run, max(0, f))) / run, [x, z] = on(f, u); chip(c, x, Y + low + 0.2 + (s < 0 ? R(0.7) * (f / run) : 0), z, k, k * R(0.5, 0.8), k * R(0.6, 1), R(TAU), R(-0.4, 0.4), R(0.9, 1.15)); }
      // what is left of the gate at their head
      for (const s of SIDES) for (let y = 0, n = s < 0 ? 8 : 4; y < n; y++) { const [x, z] = on(run + 1.1, s * 1.75); (y > n - 3 ? chip : block)(c, x, Y + top + 0.22 + y * 0.44, z, 0.95 - 0.04 * (y % 2), 0.43, 0.95, turn + R(-0.03, 0.03), 0, R(0.95, 1.05)); }
      const [x, z] = on(run + 1.4); under(c, x, z, 4.8, 2.8, Y + top - 0.02, turn); c.deck(top + 0.01, ...[[0, -2.4], [0, 2.4], [2.8, 2.4], [2.8, -2.4]].map(([f, u]) => on(run + f, u))); }
    c.medal(...go(0, 0), 4.6, 'seals');
    // an arch of the new dome, half laid, on the timber that carries it until its last stone is in
    { const X = room.x - 7.7, Z = room.z - 0.8, q = 0.8, r = 2.05, on = (u, h, v = 0) => [X + cos(q) * u + sin(q) * v, Y + h, Z - sin(q) * u + cos(q) * v], beam = (a, b, t, d) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), e = B.clone().sub(A); c.kit.add(box(t, e.length(), d).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), e.normalize())), WOOD, { p: A.add(B).multiplyScalar(0.5).toArray(), tex: ['plank', 1] }); };
      for (const s of SIDES) for (let i = 0; i < 3; i++) block(c, ...on(s * (r + 0.32), 0.24 + i * 0.47), 0.86 - 0.05 * i, 0.46, 1.1, q + R(-0.03, 0.03));
      for (let i = 0; i < 11; i++) { if (i === 5 || i === 6) continue; const a = PI * (1 - (i + 0.5) / 11), [x, y, z] = on(cos(a) * (r + 0.32), 1.42 + sin(a) * (r + 0.32)); c.kit.add(box((PI * (r + 0.6)) / 11 - 0.02, 0.62, 1.0).rotateZ(a - H).rotateY(q), tint(R, 1.05), { p: [x, y, z], tex: ['worn', 0.4] }); }
      for (const v of [-0.38, 0.38]) { for (let i = 0; i < 8; i++) { const [a, b] = [i, i + 1].map((n) => (PI * n) / 8); beam(on(cos(a) * (r - 0.1), 1.42 + sin(a) * (r - 0.1), v), on(cos(b) * (r - 0.1), 1.42 + sin(b) * (r - 0.1), v), 0.16, 0.12); } beam(on(-r, 1.4, v), on(r, 1.4, v), 0.18, 0.14); for (const u of [-1.7, 0, 1.7]) beam(on(u, 0, v), on(u, 1.4, v), 0.18, 0.16); beam(on(0, 1.4, v), on(0, 3.3, v), 0.15, 0.12); for (const s of SIDES) beam(on(0, 1.5, v), on(s * 1.4, 2.75, v), 0.12, 0.1); }
      for (const u of [-2.3, -1.1, 0.1, 1.2, 2.3]) { const [x, , z] = on(u, 0); c.solid(x, z, 0.72); } const [x, , z] = on(0.2, 0, 1.7); c.heap(x, z, 0.8); }
    // the ones who were to stand on it, not yet let out of their stone, and a mason's bench
    for (const [x, z, t, k] of [[3.0, -8.1, 0.2, 0.86], [4.6, -7.3, -0.3, 0.8]]) { c.put('hallSoulSaint', room.x + x, room.z + z, t, k); c.solid(room.x + x, room.z + z, 0.6); } block(c, room.x + 3.8, Y + 0.3, room.z - 8.4, 1.0, 0.6, 0.8, 0.3);
    { const x = room.x - 8.2, z = room.z + 2.4; c.put('hallTable', x, z, H + 0.2, 1); c.solid(x, z, 1.1); c.lamp(x + 0.6, Y + 1.7, z, 0.9); } for (const [x, z] of [[-5.4, -7.0], [-4.4, -7.7], [-4.6, -6.6]]) { c.put('hallBarrel', room.x + x, room.z + z, x, 0.95); c.solid(room.x + x, room.z + z, 0.55); }
    for (const [x, z, k] of [[-2.6, -5.4, 0.9], [2.2, -3.9, 0.8], [6.6, -5.0, 1]]) vigil(c, room.x + x, room.z + z, k); c.lamp(room.x, Y + 3.4, room.z + 0.5, 1.6, 0xffb060, 9);
  });
}
// every wall of the store is shelves
function shelved(c, e) {
  if (e.n[1] > SOUTH) return c.rail(e, { wax: 0.4 });
  footing(c, e); if (e.L < 3.2) { c.put('hallSoulStub', ...e.at(0, 0.7), e.yaw, 0.9); return; }
  const n = max(1, round(e.L / 5)), k = e.L / n / 7; for (let i = 0; i < n; i++) { const u = ((i + 0.5) / n - 0.5) * e.L; c.put('hallSoulShelfFar', ...e.at(u, 0.62), e.yaw, k * 1.04); if ((i + round(abs(e.x + e.z))) % 3 !== 1) c.put('hallSoulShelfFar', ...e.at(u, 0.62), e.yaw, k * 1.04, 7.1 * k); blocksSight(c.w, ...e.at(u, 0.6), 2.2, 8); }
  const { R } = c, gone = (u) => { const i = min(n - 1, max(0, floor((u / e.L + 0.5) * n))); return (i + round(abs(e.x + e.z))) % 3 === 1; };
  for (let i = 0; i <= n; i++) { const u = (i / n - 0.5) * e.L, low = gone(u - 0.4) || gone(u + 0.4); c.put(low ? 'hallSoulStub' : 'hallSoulPost', ...e.at(u, 0.75), e.yaw, low ? 0.86 : 0.8 + 0.02 * (i % 2)); }
  // the courses over them step down to where a bay has fallen
  for (let u = -e.L / 2 - 0.3; u < e.L / 2 + 0.3; u += 0.7) { const low = gone(u), t = ((u / e.L + 0.5) * n) % 1, from = low ? 7.2 * k : 14.4 * k, rise = low ? 5.2 * abs(2 * t - 1) ** 1.4 * k + 0.3 : 0.5 + 0.9 * abs(sin(u * 1.3 + e.x)) + 0.5 * sin(u * 2.9); for (let y = 0; y * 0.44 < rise; y++) { const m = u + (y % 2) * 0.3 + R(-0.03, 0.03); if (abs(m) > e.L / 2 + 0.2) continue; const [x, z] = e.at(m, 0.95); ((y + 1) * 0.44 >= rise ? chip : inner)(c, x, c.base + from + 0.22 + y * 0.44, z, 0.7, 0.43, 0.95, e.yaw, 0, R(0.88, 1.04)); } }
  for (let u = -e.L / 2 + 1; u < e.L / 2 - 0.6; u += 0.62) if (c.R() < 0.58) { const put = () => c.put('lampLantern', ...e.at(u + c.R(-0.1, 0.1), -0.25 - c.R(0.35)), c.R(TAU), c.R(0.8, 1.15)); c.R() < 0.22 ? put() : unlit(c.w, put); }
}
// lamps that were filled and never given to anyone, round a lantern in which one flame is kept
function lamps(c, room) {
  const { R, w } = c; mine(c, room, (_, go) => {
    const a0 = room.a_ ?? bay(0, DOORS[0]).yaw / RAD + 240; unlit(w, () => c.put('hallSoulShrine', ...go(0, 0), 0.2, 0.6)); c.solid(...go(0, 0), 4.15); c.lamp(room.x, 6.4, room.z + 1.5, 9, 0x9ab8e0, 15); c.lamp(room.x, 2.6, room.z + 1.2, 0.6, 0xffa850, 8); c.halo(room.x, 2.9, room.z, 2.2, 0xff9a38); (w.flames ??= []).push([room.x, 2.55, room.z, 0.62]); for (let i = 0; i < 14; i++) { const a = a0 + 12 + i * 25.7, put = () => c.put('hallHeap', ...go(a, 1.75), i, 0.62, 0.41); i % 3 ? unlit(w, put) : put(); }
    let lit = 0; for (const [r, n] of [[3.5, 22], [3.95, 25]]) for (let i = 0; i < n; i++) { const a = a0 + (i / n) * 360 + R(-4, 4); if (abs(((a - a0 + 540) % 360) - 0) < 26 || abs(((a - 270 + 540) % 360) - 180) < 32) continue; const put = () => c.put('lampLantern', ...go(a, r + R(-0.12, 0.12)), R(TAU), R(0.8, 1.2)); if (lit++ % 4 === 1) put(); else unlit(w, put); }
    // beams across, and from them the ones that hang
    for (const s of [-4.6, 0, 4.6]) { const q = (a0 + 90) * RAD, [x, z] = [room.x + sin(a0 * RAD) * s, room.z + cos(a0 * RAD) * s]; c.kit.add(box(18.4, 0.5, 0.42).rotateY(q - H), [0x3a2a1e, 0x4c3727], { p: [x, 9.3, z], tex: ['plank', 4] }); for (const e of SIDES) { const X = x + sin(q) * e * 8.7, Z = z + cos(q) * e * 8.7; c.kit.add(box(0.42, 9.2, 0.42).rotateY(q), [0x3a2a1e, 0x4c3727], { p: [X, 4.6, Z], tex: ['plank', 2] }); c.solid(X, Z, 0.4); const m = [X - sin(q) * e * 0.9, Z - cos(q) * e * 0.9]; c.kit.add(box(0.26, 2.4, 0.26).rotateX(e * -0.78).rotateY(q), [0x3a2a1e, 0x4c3727], { p: [m[0], 8.35, m[1]], tex: ['plank', 1] }); } for (let i = 0; i < 12; i++) { const u = -7.6 + i * 1.38 + R(-0.3, 0.3); if (!s && abs(u) < 2.6) continue; const X = x + sin(q) * u, Z = z + cos(q) * u, y = R(4.3, 7.6), put = () => c.put('lampLantern', X, Z, R(TAU), 1.25, y); c.kit.add(cyl(0.02, 0.02, 8.15 - y, 4), IRON, { p: [X, (9.1 + y + 0.95) / 2, Z] }); if (i % 4 === 2) put(); else unlit(w, put); } }
    for (const [a, r] of [[60, 7], [120, 7.1], [240, 7.1], [300, 7]]) { const p = go(a0 + a, r); c.put('hallRack', ...p, (a0 + a) * RAD + PI, 1.15); c.solid(...p, 1.3); c.heap(...go(a0 + a + 13, r - 0.4), 0.8); }
   
  });
}
// the loft: rails over the drop, and at its back a gantry between two broken bays
function beamed(c, e, room) {
  const out = (e.x - room.x) * sin(LOFT()) + (e.z - room.z) * cos(LOFT()); if (e.L > 3 && (out > 6 || e.n[1] < -0.3) && e.n[1] < 0.35) return arcade(c, e, out > 6); c.rail(e, { wax: 0.45 });
}
const LOFT = () => (atan2(bay(0, DOORS[1]).n[0], bay(0, DOORS[1]).n[1]) / RAD + 108) * RAD;
function timber(c, room) {
  const a0 = LOFT() / RAD, { R } = c; mine(c, room, (_, go) => {
    const face = 0, w0 = go(180, 5.2); c.put('hallWinch', ...w0, face, 0.86); for (const u of [-4.2, -2, 0, 2, 4.2]) c.solid(w0[0] + cos(face) * u, w0[1] - sin(face) * u, 1.15);
    { const [x, z] = go(a0 - 160, 1.2); c.put('lampChandelier', x, z, 0.3, 1.45, 3.75); c.solid(x, z, 2.8); for (let i = 0; i < 5; i++) { const q = i * 1.26 + 0.4; for (const y of [0.28, 0.82]) chip(c, x + sin(q) * 2.0, room.y + y, z + cos(q) * 2.0, 1.0 - y * 0.2, 0.54, 0.8, q + y, 0, 1.15); } c.heap(x, z, 1.1); c.slack([x, room.y + 3.75, z], [w0[0], room.y + 7.4, w0[1]], 0.6, 0.12); }
    for (const [a, r, k] of [[a0 - 95, 7, 1], [a0 - 150, 7.2, 0.9]]) { c.put('hallSpool', ...go(a, r), a, k); c.solid(...go(a, r), 1.4); for (let i = 0; i < 3; i++) { const p = go(a + 14 + i * 9, r + 0.5 - (i % 2) * 0.8); c.put('hallBarrel', ...p, i, 0.95); c.solid(...p, 0.55); } }
    for (const s of SIDES) { c.put('hallPostWax', ...go(a0 + 180 + s * 27, 7.6), a0 * RAD + PI, 1); c.fire(...go(a0 + s * 38, 7.4), 0.9); vigil(c, ...go(a0 + s * 105, 7.2), 1); }
  });
}
