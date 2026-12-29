// The Wax-Bailiff's court, after 07_wax_bailiff_court.jpg: a great press on its steps, the bell that calls the debt over the floor, and broken arcades round
// them. The way in comes from the lower left, from a landing between the counting house and the weighing hall; from the counting house, stairs go down to the moulds.
import { H, SIDES, ASH, PALE, BRASS, channel } from '../hall_mason.js';
import { T, TAU, rng, box, cyl, pbr } from '../gfx.js';
import { paint, stone } from '../terrace_parts.js';
import { propMat as kitMat } from '../props.js';
import { propMat } from '../realmprops.js';
import { lit, paving, slabs, worn } from '../hall_floor.js';

const { sin, cos, abs, PI, atan2, hypot, max, min, round, sqrt } = Math;
const UP = 1.6, DOWN = -1.6, TURN = 26.3, A = (TURN * PI) / 180, DARK = [0x12100f, 0x4a423a];
// The press looks at the middle of the ring. s: along its front, from the middle of the lowest step; b: back from there
const face = (s, b) => [7.35 + s * cos(A) + b * sin(A), -12.55 + s * sin(A) - b * cos(A)];
// sides of a convex room from its corners, in the order west, south, east, north
const sides = (V, [cx, cz] = [0, 0]) => V.map(([x, z], i) => { const [u, v] = V[(i + 1) % V.length], L = hypot(u - x, v - z), nx = -(v - z) / L, nz = (u - x) / L; return [(atan2(nx, nz) * 180) / PI, nx * (x - cx) + nz * (z - cz)]; });
const COURT = [[-12.5, 11.3], [-3.75, 15.3], [1.88, 17.2], [7.9, 15.5], [13.6, 12.6], [17.7, 6.4], [19.9, 0.2], [20.4, -3.4], [18.4, -7.1], [-2.5, -17.42], [-8.2, -18], [-12.6, -16.2], [-16.9, -11.3], [-19.6, -5.6], [-19.9, -1.5], [-18.4, 4.1], [-17, 8.2]];
const FLOOR = [[-9.6, 3.2], [13.2, 3.2], [13.2, 12.4], [9.4, 14.6], [-7.6, 14.6], [-9.6, 11.6]].map(([s, b]) => face(s, b));

export function plan(o) {
  o.rect("The debtors' landing", -21.4, 32, 15, 15, 2.4, { turn: 53.1 });
  const court = o.poly('The Wax-Bailiff', 0, 0, sides(COURT), { boss: true, enter: [0, 6] });
  const m = face(1.8, 8.9), press = o.poly('The foot of the press', ...m, sides(FLOOR, m), { enter: [face(0.9, 3.9)[0] - m[0], face(0.9, 3.9)[1] - m[1]] });
  const count = o.rect('The counting house', 3.4, 50.6, 20, 18, 2, { turn: 53.1 });
  const weigh = o.rect('The weighing hall', -39.4, 56, 19, 20, 2, { turn: 53.1 });
  const mould = o.rect('The mould cellar', -15.8, 76, 19, 20, 2, { turn: 143.1 });
  o.path(0, court, 4.6, { from: { x: -21.4, z: 32 }, to: { x: 2.2, z: 0.6 } });
  const [ax, az] = face(0, -8), [bx, bz] = face(0, 8); o.stairs(court, press, 3, 1, { from: { x: ax, z: az }, to: { x: bx, z: bz } });
  o.path(0, count, 3); o.path(0, weigh, 3);
  o.stairs(count, mould, 3, -1, { lead: 2 });
  o.start = court;
  o.view = { room: court, clear: 12, pitch: 0.4, radius: 24, shot: { yh: 520, f: 1650, h: 9.6, at: [1318, 982] } };
}

// One flag of an old floor (in metres): broken in two or in four, each piece with worn corners, a side that has sunk and a side that has come up
function flagOn(c, R, P0, t0 = 1, broken = R()) {
  const cutUp = (P) => { const n = P.length, i = R(n) | 0, j = (i + max(1, round(n / 2 + R(-0.6, 0.6)))) % n, on = (k) => { const a = P[k], b = P[(k + 1) % n], t = R(0.38, 0.62); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }; if (i === j) return [P]; const p = on(i), q = on(j), A = [p], B = [q]; for (let k = (i + 1) % n; ; k = (k + 1) % n) { A.push(P[k]); if (k === j) break; } A.push(q); for (let k = (j + 1) % n; ; k = (k + 1) % n) { B.push(P[k]); if (k === i) break; } B.push(p); return [A, B]; };
  let parts = [P0]; if (broken < 0.3) parts = parts.flatMap(cutUp); if (broken < 0.09) parts = parts.flatMap(cutUp); const small = parts.length > 1, brown = R(0, 1);
  for (const P of parts) {
    const mx = P.reduce((t, p) => t + p[0], 0) / P.length, my = P.reduce((t, p) => t + p[1], 0) / P.length, g = small ? R(0.001, 0.009) : R(0.004, 0.013), t = t0 * R(0.9, 1.05) * (small ? R(0.92, 1.05) : 1), E = []; let far = 0;
    P.forEach(([X, Y], i) => { const [U, V] = P[(i + 1) % P.length], d = hypot(U - X, V - Y), n = max(1, (d / 0.2) | 0); far = max(far, hypot(X - mx, Y - my)); for (let k = 0; k < n; k++) { const f = (k + (k ? R(-0.3, 0.3) : 0)) / n, x = X + (U - X) * f, y = Y + (V - Y) * f, l = hypot(x - mx, y - my) || 1, pull = g + (k || d < 0.4 ? R(0, 0.016) : R(0.01, 0.05)); E.push([x - ((x - mx) / l) * pull, y - ((y - my) / l) * pull]); } });
    const path = () => { c.beginPath(); E.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); }, v = R(-4, 4);
    path(); c.fillStyle = `rgb(${((112 + 10 * brown) * t + v) | 0},${((100 + 3 * brown) * t + v) | 0},${((90 - 8 * brown) * t + v) | 0})`; c.fill(); c.save(); c.clip();
    const a = R(TAU), sag = R(0.1, 0.32), G = c.createLinearGradient(mx - cos(a) * far, my - sin(a) * far, mx + cos(a) * far, my + sin(a) * far); G.addColorStop(0, `rgba(216,196,164,${sag * 0.5})`); G.addColorStop(0.45, 'rgba(0,0,0,0)'); G.addColorStop(1, `rgba(14,10,7,${sag})`); c.fillStyle = G; c.fillRect(mx - 2 * far, my - 2 * far, 4 * far, 4 * far);
    for (let i = 0; i < 6; i++) { const x = mx + R(-far, far), y = my + R(-far, far), l = R(0.06, 0.45), G1 = c.createRadialGradient(x, y, 0, x, y, l), q = R() < 0.62 ? '20,14,10,' : '208,186,150,'; G1.addColorStop(0, `rgba(${q}${R(0.08, 0.26)})`); G1.addColorStop(1, `rgba(${q}0)`); c.fillStyle = G1; c.fillRect(x - l, y - l, 2 * l, 2 * l); }
    path(); c.lineJoin = 'round'; c.lineWidth = 0.07; c.strokeStyle = 'rgba(16,11,8,.2)'; c.stroke(); worn(c, E, R, 1, 0.05);
    if (R() < 0.4) { const p = E[(R() * E.length) | 0], q = E[(R() * E.length) | 0]; for (const [col, w, o] of [['rgba(214,190,152,.2)', 0.03, 0.014], ['rgba(14,10,7,.72)', 0.017, 0]]) { const Q = rng(((p[0] + 40) * 997) | 0); c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let k = 0; k <= 8; k++) { const f = k / 8, j = k % 8 ? 0.07 : 0, x = p[0] + (q[0] - p[0]) * f + Q(-j, j) + o, y = p[1] + (q[1] - p[1]) * f + Q(-j, j) + o; k ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); } }
    c.restore();
  }
}
// The floor of the court: worn slabs in rough courses between a wide gilded band and two thin ones, eight seals, and strips that run out over the flags
const BROKEN = [[888, 1036, 1.25], [1146, 1116, 0.95], [1655, 1112, 1.5], [1790, 962, 1.2], [1152, 884, 0.8]];
const REACH = 15.4;
function ledger(F) {
  const S = 2048, c = paint(S), R = rng(707); c.translate(S / 2, S / 2); c.scale(S / 2 / REACH, S / 2 / REACH);
  const arc = (r, a = 0, b = TAU, back) => c.arc(0, 0, r, a, b, back), tone = (k = 1) => { const v = R(-4, 4); return `rgb(${(122 * k + v) | 0},${(109 * k + v) | 0},${(95 * k + v * 0.8) | 0})`; };
  const gilt = (w = 0.13) => { for (const [col, q] of [['rgba(18,13,10,.5)', w * 1.16], ['#705739', w * 1.0], ['rgba(204,166,110,.36)', w * 0.36]]) { c.strokeStyle = col; c.lineWidth = q; c.stroke(); } };
  c.fillStyle = '#40352b'; c.beginPath(); arc(12.45); c.fill();
  // the courses are not true: the joint between two of them wanders, and hardly a slab in them is square
  const wob = (r, a) => (r > 3.7 && ![6.1, 6.22, 7.02, 7.2, 11.45].includes(r) ? 0.2 * sin(a * 3 + r * 5) + 0.13 * sin(a * 7 + r * 11) : 0), at = (r, a) => { const q = r + wob(r, a); return [cos(a) * q, sin(a) * q]; };
  const course = (r0, r1, n, k = 1) => { const A = []; let a = R(TAU); const end = a + TAU, mean = TAU / n; while (a < end - 1e-3) { let w = mean * R(0.62, 1.45); if (end - a - w < mean * 0.62) w = end - a; A.push([a, w, R(-0.12, 0.12) * mean, R(-0.12, 0.12) * mean]); a += w; }
    A.forEach(([b, w, p, q], i) => { const [, , p1, q1] = A[(i + 1) % A.length], P = []; for (let m = 0; m <= 4; m++) P.push(at(r1, b + p + ((w + p1 - p) * m) / 4)); for (let m = 4; m >= 0; m--) P.push(at(r0, b + q + ((w + q1 - q) * m) / 4)); flagOn(c, R, P, k * 1.04, r1 < 3 ? 1 : R() * 1.25); }); };
  course(7.2, 8.75, 23); course(8.75, 10.15, 27); course(10.15, 11.45, 30); course(3.7, 4.95, 14); course(4.95, 6.1, 18); course(6.22, 7.02, 27); course(0, 0.9, 1); course(0.9, 1.75, 9); course(2.1, 2.75, 16);
  // where it has broken up altogether there is a hollow under the pieces
  for (const [u, v, w] of BROKEN) { const [X, Y] = F(u, v); c.fillStyle = 'rgba(66,53,40,.95)'; c.beginPath(); for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU, l = w * R(0.72, 1.0); i ? c.lineTo(X + cos(a) * l, Y + sin(a) * l) : c.moveTo(X + cos(a) * l, Y + sin(a) * l); } c.fill(); }
  // a carved band: two stems that wind round one another, and a bud in every loop. go(t, h): where that is, t along it from 0 to 1 and h across from -1 to 1
  const wind = (go, n, w) => { for (const [col, l, d] of [['rgba(20,14,10,.85)', w * 1.7, 0], ['rgba(178,148,100,.75)', w * 0.75, w * 0.4]]) { c.strokeStyle = col; c.lineWidth = l; for (const q of SIDES) { c.beginPath(); for (let i = 0; i <= n * 10; i++) { const [x, y] = go(i / (n * 10), 0.68 * q * sin((i / 10) * PI)); i ? c.lineTo(x + d, y + d) : c.moveTo(x + d, y + d); } c.stroke(); } for (let i = 0; i < n; i++) { const [x, y] = go((i + 0.5) / n, 0), [u, v] = go((i + 0.5) / n, 0.26); c.beginPath(); c.arc(x + d, y + d, hypot(u - x, v - y), 0, TAU); c.stroke(); } } };
  const band = (r0, r1, n) => { c.fillStyle = r1 < 4 ? '#584a3b' : '#54483a'; c.beginPath(); arc(r1); arc(r0, TAU, 0, true); c.fill(); const m = (r0 + r1) / 2, h = (r1 - r0) / 2; wind((t, q) => [cos(t * TAU) * (m + h * q), sin(t * TAU) * (m + h * q)], n, 0.045 * min(1, h / 0.4)); };
  // the great band is carved by hand: rings, knots and scrolls in turn, and here and there it is worn away
  c.fillStyle = '#5e4d39'; c.beginPath(); arc(12.25); arc(11.55, TAU, 0, true); c.fill(); for (let i = 0, n = 104; i < n; i++) { const a = (i / n) * TAU, h = 0.27, kind = [0, 0, 1, 2, 0, 1][i % 6]; if (R() < 0.1) continue; for (const [col, w, d] of [['rgba(18,12,8,.85)', 0.085, 0.012], [`rgba(172,142,96,${R(0.35, 0.75)})`, 0.036, 0]]) { c.save(); c.translate(cos(a) * 11.9, sin(a) * 11.9); c.rotate(a + PI / 2); c.strokeStyle = col; c.lineWidth = w; c.beginPath(); if (kind === 0) { c.arc(d, d, h, 0, TAU); c.moveTo(d + h * 0.45, d); c.arc(d, d, h * 0.45, 0, TAU); } else if (kind === 1) for (let k = 0; k <= 26; k++) { const t = k / 26, w1 = t * TAU * 1.7, q = h * (1 - 0.8 * t); k ? c.lineTo(d + cos(w1) * q * 1.15, d + sin(w1) * q) : c.moveTo(d + q * 1.15, d); } else { c.moveTo(d - 0.32, d - h); c.bezierCurveTo(d + 0.2, d - h, d - 0.2, d + h, d + 0.32, d + h); c.moveTo(d - 0.32, d + h); c.bezierCurveTo(d + 0.2, d + h, d - 0.2, d - h, d + 0.32, d - h); } c.stroke(); c.restore(); } }
  band(2.75, 3.55, 36); band(1.72, 2.06, 40);
  const ring = (r, w) => { c.beginPath(); arc(r); gilt(w); }; for (const [r, w] of [[12.32, 0.17], [11.5, 0.15], [7.1, 0.2], [6.14, 0.18], [3.62, 0.2], [2.75, 0.09], [2.1, 0.07], [1.75, 0.07], [1.2, 0.05]]) ring(r, w);
  // the disc in the middle is cut as fine as a coin
  c.fillStyle = 'rgba(84,68,50,.85)'; c.beginPath(); arc(1.7); c.fill(); for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; c.beginPath(); c.moveTo(cos(a) * 0.55, sin(a) * 0.55); c.lineTo(cos(a + 0.13) * 1.15, sin(a + 0.13) * 1.15); c.lineTo(cos(a + 0.26) * 0.55, sin(a + 0.26) * 0.55); gilt(0.025); } for (const q of [1.62, 1.2, 0.86, 0.5]) { c.beginPath(); arc(q); gilt(0.05); }
  // strips between the rings and beyond them, as they are painted
  for (const [u, v, a, b] of [[1230, 1150, 7.24, 11.44], [1352, 872, 7.24, 11.44], [1622, 895, 7.24, 11.44], [700, 1135, 12.42, REACH - 0.1], [1790, 1205, 12.42, REACH - 0.1], [2010, 985, 12.42, REACH - 0.1], [650, 900, 12.42, REACH - 0.1]]) { const [x, y] = F(u, v), w = 0.4; c.save(); c.rotate(atan2(y, x)); c.fillStyle = '#66564a'; c.fillRect(a, -w, b - a, 2 * w); wind((t, q) => [a + (b - a) * t, w * 0.9 * q], round((b - a) / 0.62), 0.04); for (const q of SIDES) { c.beginPath(); c.moveTo(a, q * w); c.lineTo(b, q * w); gilt(0.07); } c.restore(); }
  // eight seals with a point, each on a stem from the inner ring
  for (const [x, y] of [[-5.66, -2.98], [-1.9, -5.31], [2.03, -4.83], [4.57, -1.88], [4.31, 1.96], [0.77, 4.4], [-2.71, 3.82], [-5.48, 0.58]]) { c.save(); c.rotate(atan2(y, x)); c.translate(5.05, 0); for (const q of SIDES) { c.beginPath(); c.moveTo(-1.35, q * 0.12); c.lineTo(-0.7, q * 0.14); gilt(0.07); } c.scale(0.8, 0.8); const leaf = (k) => { c.beginPath(); c.moveTo(1.22 * k, 0); c.bezierCurveTo(0.72 * k, 0.25 * k, 0.6 * k, 0.66 * k, 0, 0.66 * k); c.bezierCurveTo(-0.95 * k, 0.66 * k, -0.95 * k, -0.66 * k, 0, -0.66 * k); c.bezierCurveTo(0.6 * k, -0.66 * k, 0.72 * k, -0.25 * k, 1.22 * k, 0); }; leaf(1); c.fillStyle = '#5a5044'; c.fill(); gilt(0.13); c.beginPath(); for (let i = 0; i <= 60; i++) { const t = i / 60, w = t * TAU * 2.6, q = 0.5 * (1 - 0.9 * t); i ? c.lineTo(-0.08 + cos(w) * q * 1.1, sin(w) * q) : c.moveTo(-0.08 + q * 1.1, 0); } gilt(0.075); c.restore(); }
  { const g = c.createRadialGradient(0, 0, 0, 0, 0, 9); g.addColorStop(0, 'rgba(240,190,128,.3)'); g.addColorStop(0.22, 'rgba(232,186,132,.2)'); g.addColorStop(0.5, 'rgba(226,196,156,.12)'); g.addColorStop(1, 'rgba(210,190,160,0)'); c.fillStyle = g; c.beginPath(); arc(9); c.fill(); const q = c.createLinearGradient(-3, 2, 1, 13); q.addColorStop(0, 'rgba(220,214,206,0)'); q.addColorStop(1, 'rgba(200,206,216,.1)'); c.globalCompositeOperation = 'source-atop'; c.fillStyle = q; c.fillRect(-13, -13, 26, 26); const l = c.createLinearGradient(-13, 0, -3, 0); l.addColorStop(0, 'rgba(16,12,10,.12)'); l.addColorStop(1, 'rgba(16,12,10,0)'); c.fillStyle = l; c.fillRect(-13, -13, 26, 26); c.globalCompositeOperation = 'source-over'; }
  // the light of the press and of all the candles lies on it where it is worn smooth
  sheen(c, F, [[1325, 885, 2.6, 0.5], [1322, 935, 2.2, 0.3], [1318, 975, 1.6, 0.3], [1180, 870, 2.2, 0.4], [1480, 880, 2.4, 0.3], [960, 925, 2.4, 0.4], [1745, 1030, 2.4, 0.2], [1400, 850, 2.4, 0.4]]);
  // soot and wear
  c.save(); c.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 150; i++) { const x = R(-13, 13), y = R(-13, 13), r = R(0.4, 1.5), d = R() < 0.6, g = c.createRadialGradient(x, y, 0, x, y, r), q = d ? '20,14,11' : '205,180,142'; g.addColorStop(0, `rgba(${q},${d ? R(0.05, 0.17) : R(0.03, 0.12)})`); g.addColorStop(1, `rgba(${q},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); } for (let i = 0; i < 60000; i++) { c.fillStyle = R() < 0.6 ? `rgba(24,18,14,${R(0.05, 0.25)})` : `rgba(210,190,156,${R(0.03, 0.13)})`; c.fillRect(R(-13, 13), R(-13, 13), R(0.01, 0.05), R(0.01, 0.04)); } c.restore();
  const m = lit(stone(c, 1.7, true), 'hall rings'); m.roughness = 0.44; m.color.setRGB(1.22, 1.12, 1.01); m.userData.toned = true; const o = new T.Mesh(new T.CircleGeometry(REACH, 90).rotateX(-PI / 2), m); o.position.y = 0.022; o.renderOrder = -1; return o;
}

// Fire on worn stone: it takes to what stands up and leaves the joints dark
function sheen(c, F, L) { c.save(); for (const [mode, col, k1] of [['overlay', '255,170,84', 1], ['soft-light', '255,190,110', 0.8]]) { c.globalCompositeOperation = mode; for (const [u, v, l, k] of L) { const [X, Y] = F(u, v), G = c.createRadialGradient(X, Y, 0, X, Y, l); G.addColorStop(0, `rgba(${col},${k * k1})`); G.addColorStop(1, `rgba(${col},0)`); c.fillStyle = G; c.fillRect(X - l, Y - l, 2 * l, 2 * l); } } c.restore(); }
// The flags round it, in uneven courses with leaning joints
const FLAGS = 17; let flagMat;
function flagstones() {
  if (flagMat) return flagMat;
  const S = 2048, c = paint(S), R = rng(4177), W = FLAGS; c.scale(S / W, S / W); c.fillStyle = '#33291f'; c.fillRect(0, 0, W, W);
  const wob = (y, x) => (y < 0.01 || y > W - 0.01 ? 0 : 0.1 * sin((x / W) * TAU * 2 + y * 3) + 0.07 * sin((x / W) * TAU * 5 + y * 7));
  let y = 0; while (y < W - 0.01) {
    let h = R(0.95, 1.75); if (W - y - h < 0.95) h = W - y; const A = []; { let x = 0; while (x < W - 0.01) { let w = R(0.95, 2.6); if (W - x - w < 0.95) w = W - x; A.push([x, w, R(-0.2, 0.2), R(-0.2, 0.2)]); x += w; } } const x0 = R(W);
    A.forEach(([x, w, p, q], i) => { const [, , p1, q1] = A[(i + 1) % A.length], l = (x + x0) % W, seed = (R() * 1e6) | 0, half = h > 1.35 && w < 1.9 && R() < 0.5, k = R(0.4, 0.6), t = R(0.9, 1.06); for (const o of l + w + 0.4 > W ? [0, -W] : l < 0.4 ? [0, W] : [0]) { const Q = rng(seed), X = l + o, at = (f, u) => [X + f, y + u * h + wob(y + u * h > W - 0.01 ? W : u === 1 ? y + h : u === 0 ? y : y + h / 2, l + f) * (u === 0 || u === 1 ? 1 : 0)], a = at(p, 0), b = at(w + p1, 0), d = at(w + q1, 1), e = at(q, 1); if (half) { const m = [a[0] + (e[0] - a[0]) * k, a[1] + (e[1] - a[1]) * k], n = [b[0] + (d[0] - b[0]) * k, b[1] + (d[1] - b[1]) * k]; flagOn(c, Q, [a, b, n, m], t); flagOn(c, Q, [m, n, d, e], t); } else flagOn(c, Q, [a, b, d, e], t); } });
    y += h;
  }
  for (let i = 0; i < 60000; i++) { c.fillStyle = R() < 0.62 ? `rgba(20,14,10,${R(0.05, 0.28)})` : `rgba(210,190,156,${R(0.03, 0.15)})`; c.fillRect(R(W), R(W), R(0.008, 0.045), R(0.008, 0.03)); }
  const m = lit(stone(c, 2.2), 'hall flags'); m.roughness = 0.42; m.color.setRGB(1.38, 1.3, 1.22); m.userData.toned = true; m.userData.keep = true; return (flagMat = m);
}
// pieces of the floor that have come up: [what they are a part of], a hand thick and none of them level
function shards(F, stones2) {
  const R = rng(88), pos = [], nor = [], uv = [], col = [], tri = (P, n, k) => { for (const [x, y, z] of P) { pos.push(x, y, z); nor.push(...n); uv.push((x * 0.89 + z * 0.45) / FLAGS + 0.31, (x * 0.45 - z * 0.89) / FLAGS + 0.12); col.push(k, k * 0.95, k * 0.88); } };
  for (const [u, v, w] of BROKEN) { const [X, Z] = F(u, v), n = 5 + ((R() * 3) | 0), mid = [X + R(-0.2, 0.2) * w, Z + R(-0.2, 0.2) * w], A = Array.from({ length: n }, (_, i) => ((i + R(-0.22, 0.22)) / n) * TAU);
    for (let i = 0; i < n; i++) { const a = A[i], b = i + 1 < n ? A[i + 1] : A[0] + TAU, l0 = w * R(0.75, 1.05), l1 = w * R(0.75, 1.05), P = [mid, [X + cos(a) * l0, Z + sin(a) * l0], [X + cos((a + b) / 2) * w * R(0.85, 1.12), Z + sin((a + b) / 2) * w * R(0.85, 1.12)], [X + cos(b) * l1, Z + sin(b) * l1]], mx = P.reduce((t, p) => t + p[0], 0) / 4, mz = P.reduce((t, p) => t + p[1], 0) / 4, tx = R(-0.018, 0.018), tz = R(-0.018, 0.018), h = R(0.05, 0.08), k = R(0.86, 1.0), top = P.map(([x, z]) => { const q = [mx + (x - mx) * 0.965, mz + (z - mz) * 0.965]; return [q[0], h + (q[0] - mx) * tx + (q[1] - mz) * tz, q[1]]; });
      tri([top[0], top[2], top[1]], [-tx, 1, -tz], k); tri([top[0], top[3], top[2]], [-tx, 1, -tz], k); for (let e = 0; e < 4; e++) { const p = top[e], q = top[(e + 1) % 4], m = [(p[0] + q[0]) / 2 - mx, 0.3, (p[2] + q[2]) / 2 - mz], L = hypot(...m), N = m.map((t) => t / L), o = (r) => [r[0] + N[0] * 0.03, 0, r[2] + N[2] * 0.03]; tri([p, q, o(q)], N, k * 0.8); tri([p, o(q), o(p)], N, k * 0.8); } } }
  const g = new T.BufferGeometry(); for (const [n, a, k] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['color', col, 3]]) g.setAttribute(n, new T.Float32BufferAttribute(a, k));
  const o = new T.Mesh(g, stones2); o.receiveShadow = true; return o;
}

// What has run out over the floor, traced from the painting (its pixels), in one sheet that lies on the flags
const RUNS = [[398, 985, 450, 970, 540, 965, 570, 935, 600, 900, 660, 905, 640, 925, 690, 940, 745, 932, 765, 942, 700, 952, 690, 965, 724, 992, 698, 990, 672, 968, 610, 960, 560, 974, 480, 988], [455, 1192, 470, 1150, 560, 1150, 620, 1120, 648, 1100, 654, 1110, 625, 1130, 600, 1145, 680, 1152, 688, 1166, 620, 1165, 575, 1190, 565, 1216, 520, 1238, 470, 1228], [172, 1332, 200, 1308, 290, 1298, 330, 1272, 380, 1262, 420, 1248, 464, 1256, 430, 1280, 395, 1300, 418, 1322, 385, 1320, 340, 1310, 300, 1324, 260, 1340, 252, 1326, 210, 1336], [620, 1449, 660, 1400, 710, 1388, 735, 1366, 764, 1374, 750, 1395, 775, 1402, 720, 1425, 690, 1449],
  [2055, 987, 2130, 962, 2200, 966, 2260, 980, 2335, 1005, 2356, 1030, 2300, 1034, 2250, 1020, 2284, 1046, 2220, 1026, 2160, 1020, 2104, 1016, 2160, 1000, 2112, 992], [2110, 1142, 2150, 1122, 2250, 1117, 2335, 1132, 2345, 1160, 2260, 1162, 2200, 1150, 2160, 1146], [1842, 1184, 1900, 1188, 1950, 1208, 2014, 1214, 1990, 1236, 1920, 1252, 1880, 1236, 1868, 1210], [1676, 1236, 1720, 1222, 1780, 1238, 1804, 1260, 1760, 1278, 1742, 1250], [1046, 846, 1110, 832, 1150, 842, 1210, 850, 1254, 836, 1240, 826, 1180, 830], [1060, 1410, 1130, 1326, 1250, 1336, 1340, 1376, 1440, 1382, 1490, 1366, 1420, 1412, 1300, 1449, 1090, 1449], [1645, 1372, 1800, 1326, 1960, 1336, 1990, 1384, 1850, 1404, 1690, 1404], [835, 858, 880, 848, 980, 838, 1035, 846, 990, 862, 900, 866], [560, 940, 620, 902, 700, 890, 690, 900, 640, 915, 600, 945], [1770, 846, 1840, 836, 1880, 842, 1850, 858, 1800, 858], [1880, 1345, 1900, 1325, 1960, 1330, 1940, 1350]];
function runoff(F, flat) {
  const S = 2048, X0 = -21, Z0 = -8, W = 42, D = 28, c = paint(S), R = rng(515), px = (u, v) => { const [x, z] = F(u, v); return [((x - X0) / W) * S, ((z - Z0) / D) * S]; };
  // its edge is ragged: every side of the traced outline bulges and is drawn in again, and is finer the closer it is looked at
  const fray = (P, k = 0.2, n = 3) => { P = P.flatMap((a, i) => { const b = P[(i + 1) % P.length]; return [[a[0] * 0.78 + b[0] * 0.22, a[1] * 0.78 + b[1] * 0.22], [a[0] * 0.22 + b[0] * 0.78, a[1] * 0.22 + b[1] * 0.78]]; }); for (let q = 0; q < n; q++, k *= 0.72) P = P.flatMap((a, i) => { const b = P[(i + 1) % P.length], d = [b[0] - a[0], b[1] - a[1]], o = R(-k, k); return [a, [(a[0] + b[0]) / 2 - d[1] * o, (a[1] + b[1]) / 2 + d[0] * o]]; }); return P; };
  const blob = (P) => { c.beginPath(); P.forEach(([x, y], i) => { const [u, v] = P[(i + 1) % P.length]; if (!i) c.moveTo((x + P.at(-1)[0]) / 2, (y + P.at(-1)[1]) / 2); c.quadraticCurveTo(x, y, (x + u) / 2, (y + v) / 2); }); c.closePath(); };
  const all = RUNS.map((L) => fray(Array.from({ length: L.length / 2 }, (_, i) => px(L[2 * i], L[2 * i + 1]))));
  for (const [u, v, n, w] of [[625, 1200, 9, 60], [350, 1345, 5, 90], [60, 1410, 2, 40], [560, 1010, 7, 90], [2100, 1050, 5, 90], [1780, 1290, 3, 50], [820, 880, 5, 60], [1870, 960, 3, 50]]) for (let i = 0; i < n; i++) { const [x, y] = px(u + R(-w, w), v + R(-w, w) * 0.3), r = R(3, 9); all.push(fray(Array.from({ length: 7 }, (_, j) => [x + cos((j / 7) * TAU) * r * R(0.6, 1.3), y + sin((j / 7) * TAU) * r * R(0.6, 1.3) * 1.4]), 0.3, 2)); }
  c.beginPath(); for (const Q of flat) Q.forEach(([x, , z], i) => { const X = ((x - X0) / W) * S, Y = ((z - Z0) / D) * S; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.clip('nonzero');
  c.filter = 'blur(3px)'; for (const P of all) { blob(P); c.fillStyle = 'rgba(12,8,5,.6)'; c.save(); c.translate(3, 7); c.fill(); c.restore(); } c.filter = 'none';
  // all of it in one, with a rim as thick as a finger and what is inside a little lower and clearer
  for (const [w, col] of [[7, 'rgb(150,128,98)'], [4, 'rgb(222,208,180)'], [0, 'rgb(222,208,180)']]) for (const P of all) { blob(P); c.lineJoin = 'round'; c.fillStyle = c.strokeStyle = col; c.fill(); if (w) { c.lineWidth = w; c.stroke(); } }
  c.filter = 'blur(2.5px)'; for (const P of all) { c.save(); blob(P); c.clip(); c.translate(1.5, 2.5); blob(P); c.lineWidth = 9; c.strokeStyle = 'rgb(236,224,198)'; c.fillStyle = 'rgb(188,170,138)'; c.fill(); c.lineWidth = 7; c.stroke(); c.restore(); } c.filter = 'none'; c.globalCompositeOperation = 'source-atop';
  for (const P of all) for (let i = 0; i < P.length / 5; i++) { const k0 = (R() * P.length) | 0, p = P[k0], q = P[(k0 + ((P.length * R(0.1, 0.3)) | 0)) % P.length], m = P[(k0 + ((P.length * 0.6) | 0)) % P.length].map((v, a) => v * 0.3 + (p[a] + q[a]) * 0.35), l = R(2, 6); for (const [o, col] of [[0, `rgba(112,90,64,${R(0.1, 0.28)})`], [l * 0.6, `rgba(244,234,212,${R(0.14, 0.4)})`]]) { c.lineWidth = l; c.strokeStyle = col; c.beginPath(); c.moveTo(p[0], p[1] + o); c.quadraticCurveTo(m[0], m[1] + o, q[0], q[1] + o); c.stroke(); } }
  c.globalCompositeOperation = 'destination-over'; for (const [u, v, a, b, k] of [[340, 1335, 90, 40, 0.3], [430, 1010, 110, 50, 0.2], [1340, 880, 150, 40, 0.3], [1350, 850, 120, 30, 0.2], [1900, 1010, 120, 60, 0.22], [2180, 1050, 120, 50, 0.2], [760, 890, 120, 40, 0.18]]) { const [x, y] = px(u, v); for (let i = 0; i < 7; i++) { const X = x + R(-a, a) * 0.6, Y = y + R(-b, b) * 1.6, r = R(24, 60), g = c.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, `rgba(226,150,84,${k * 0.6})`); g.addColorStop(1, 'rgba(226,150,84,0)'); c.fillStyle = g; c.fillRect(X - r, Y - r, 2 * r, 2 * r); } }
  const m = lit(stone(c, 1.8, true), 'hall rings'); m.roughness = 0.24; m.color.setRGB(0.8, 0.745, 0.65); m.userData.toned = true; const o = new T.Mesh(new T.PlaneGeometry(W, D).rotateX(-PI / 2), m); o.position.set(X0 + W / 2, 0.034, Z0 + D / 2); return o;
}

// Plain blocks of the same stone that the candles light: [x, y, z, w, h, d, yaw, tone]
function masonry(L) {
  const S = 512, c = paint(S), R = rng(808); c.fillStyle = 'rgb(136,125,111)'; c.fillRect(0, 0, S, S);
  for (let i = 0; i < 70; i++) { const x = R(S), y = R(S), r = R(12, 80), q = R() < 0.55 ? '22,17,14' : '204,184,150', a = R(0.05, 0.2); for (const u of [-S, 0, S]) for (const v of [-S, 0, S]) { const g = c.createRadialGradient(x + u, y + v, 0, x + u, y + v, r); g.addColorStop(0, `rgba(${q},${a})`); g.addColorStop(1, `rgba(${q},0)`); c.fillStyle = g; c.fillRect(x + u - r, y + v - r, 2 * r, 2 * r); } }
  for (let i = 0; i < 26; i++) { let x = R(S), y = R(S); c.strokeStyle = `rgba(18,13,10,${R(0.3, 0.7)})`; c.lineWidth = R(0.8, 2.4); c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 6; j++) c.lineTo((x += R(-22, 22)), (y += R(-6, 26))); c.stroke(); }
  for (let i = 0; i < 9000; i++) { c.fillStyle = R() < 0.6 ? `rgba(20,15,12,${R(0.05, 0.3)})` : `rgba(214,196,162,${R(0.04, 0.16)})`; c.fillRect(R(S), R(S), R(1, 3), R(1, 3)); }
  const pos = [], nor = [], uv = [], col = [], ix = [];
  // each with its edges taken off: the narrow faces catch the light and draw it sharp
  const face4 = (P, N, q, o) => { const k = pos.length / 3; for (const p of P) { pos.push(...p.w); nor.push(...N); uv.push(p.u + o[0], p.v + o[1]); col.push(...q); } ix.push(k, k + 1, k + 2, k, k + 2, k + 3); };
  for (const [x, y, z, w, h, d, yaw = 0, t = 1] of L) {
    const q = Array.isArray(t) ? t : [t, t, t], S3 = [w / 2, h / 2, d / 2], e = min(0.045, 0.2 * min(w, h, d)), o = [R(), R()], cs = cos(yaw), sn = sin(yaw), turn = (X, Y, Z) => [X * cs + Z * sn, Y, Z * cs - X * sn];
    const at = (V, A) => { const p = turn(...V); return { w: [p[0] + x, p[1] + y, p[2] + z], u: V[A === 0 ? 2 : 0] / 2.4, v: V[A === 1 ? 2 : 1] / 2.4 }; }, wind = (V, N, A, k) => { const [a, b, c1] = V, u = a.map((v, i) => b[i] - v), l = a.map((v, i) => c1[i] - v), n = [u[1] * l[2] - u[2] * l[1], u[2] * l[0] - u[0] * l[2], u[0] * l[1] - u[1] * l[0]]; if (n[0] * N[0] + n[1] * N[1] + n[2] * N[2] < 0) V.reverse(); const L1 = hypot(...N); face4(V.map((v) => at(v, A)), turn(...N.map((v) => v / L1)), q.map((v) => v * k), o); };
    for (let A = 0; A < 3; A++) for (const s of SIDES) {
      if (A === 1 && s < 0) continue; const B1 = (A + 1) % 3, C1 = (A + 2) % 3, V = (i, j) => { const v = [0, 0, 0]; v[A] = s * S3[A]; v[B1] = i * (S3[B1] - e); v[C1] = j * (S3[C1] - e); return v; }, N = [0, 0, 0]; N[A] = s; wind([V(-1, -1), V(1, -1), V(1, 1), V(-1, 1)], N, A, 1);
      for (const s2 of SIDES) { const E = (k, far) => { const v = [0, 0, 0]; v[A] = s * (S3[A] - (far ? e : 0)); v[B1] = s2 * (S3[B1] - (far ? 0 : e)); v[C1] = k * (S3[C1] - e); return v; }, M = [0, 0, 0]; M[A] = s; M[B1] = s2; wind([E(-1, 0), E(1, 0), E(1, 1), E(-1, 1)], M, C1 === 1 ? 0 : A, 1.3); }
    }
  }
  const g = new T.BufferGeometry(); for (const [n, a, k] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['color', col, 3]]) g.setAttribute(n, new T.Float32BufferAttribute(a, k)); g.setIndex(ix);
  const m = lit(stone(c, 2.0), 'hall flags'), o = new T.Mesh(g, m); m.userData.toned = true; o.receiveShadow = o.castShadow = true; return o;
}

// Candles that glow from within, each with a flame of its own: [x, y, z, k], k being about its height
function tapers(w, L) {
  const G = [], C = [], ix = [], n = 12, P = [[0.4, 0], [0.31, 0.03], [0.21, 0.085], [0.187, 0.3], [0.18, 0.6], [0.188, 0.86], [0.2, 0.95], [0.186, 1], [0.13, 0.965], [0, 0.95]], R = rng(66), tone = (y, i) => { const t = y ** 0.8, k = i > 7 ? 1.05 : 0.94 + 0.1 * R(); return [(0.27 + 0.5 * t) * k, (0.13 + 0.34 * t) * k, (0.045 + 0.145 * t) * k]; };
  P.forEach(([r, y], i) => { for (let j = 0; j < n; j++) { const a = (j / n) * TAU, q = r * (1 + (i > 0 && i < 8 ? 0.09 * sin(j * 2.6 + (i > 4 ? 1 : 0)) : 0)); G.push(sin(a) * q, y + (i > 5 && i < 8 ? 0.03 * sin(a * 2 + 1) : 0), cos(a) * q); C.push(...tone(y, i)); if (i) { const p = (i - 1) * n, o = i * n, e = (j + 1) % n; ix.push(p + j, p + e, o + j, p + e, o + e, o + j); } } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(G, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(ix); g.computeVertexNormals();
  const o = new T.InstancedMesh(g, new T.MeshBasicMaterial({ vertexColors: true }), L.length), M = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0);
  L.forEach(([x, y, z, K], i) => { K *= 0.92; const k = K * (0.78 + 0.36 * R()); o.setMatrixAt(i, M.compose(new T.Vector3(x, y, z), q.setFromEuler(new T.Euler(R(-0.05, 0.05), i * 1.7, R(-0.05, 0.05))), new T.Vector3(K * 0.95, k, K * 0.95))); (w.wicks ??= []).push([x, y + k * 0.97 + 0.07, z, 0.22 * (0.45 + 0.8 * k)]); w.halos.push([x, y + k + 0.14, z, 1.25 * (0.4 + 0.7 * k), 0xffa850]); });
  o.frustumCulled = false; o.name = 'glow'; return o;
}

// The smoke of all those candles on the night behind: thick at the horizon, thin overhead
function dusk() { // it is gone before it comes down to the clouds, or they would show where it cuts them
  const g = new T.SphereGeometry(140, 64, 96), p = g.attributes.position, C = [], k = new T.Color(0x41474d), ease = (t) => { t = max(0, min(1, t)); return t * t * (3 - 2 * t); }; for (let i = 0; i < p.count; i++) { const h = p.getY(i) / 140; const a = atan2(p.getX(i), -p.getZ(i)), b = Math.exp(-(((a - 0.36) / 0.4) ** 2)) * (h < 0 ? 1 : max(0, 1 - h / 0.75)); const up = ease((h - 0.16) / 0.3); C.push((k.r + 0.05 * b) * (1 - up) + 0.004 * up, (k.g + 0.075 * b) * (1 - up) + 0.007 * up, (k.b + 0.1 * b) * (1 - up) + 0.016 * up, (h < 0 ? 0.76 * ease(1 + h / 0.066) : max(0.7 * (1 - min(1, h / 0.55)) + 0.06, 0.42 * up) + 0.1 * b * (1 - up))); }
  g.setAttribute('color', new T.Float32BufferAttribute(C, 4)); const o = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.BackSide, fog: false })); o.position.set(0, 0, 25); o.renderOrder = 4; o.name = 'glow'; o.frustumCulled = false; return o;
}

// Mist that lies where the hall falls away
function mist(R, quads) {
  const S = 512, c = paint(S), pos = [], uv = [], ix = []; for (let i = 0; i < 46; i++) { const x = R(90, S - 90), y = 256 + (R(-1, 1) * R(0, 1)) * 150, r = R(40, 110) * (1 - abs(y - 256) / 330), g = c.createRadialGradient(x, y, 0, x, y, min(r, x, S - x, y, S - y)); g.addColorStop(0, `rgba(255,255,255,${R(0.08, 0.2)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, S, S); }
  const map = new T.CanvasTexture(c.canvas); map.colorSpace = T.SRGBColorSpace;
  quads.forEach(([x, y, z, w, h, a = 0, flat]) => { const n = pos.length / 3; for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(x + p * w * 0.5 * cos(a), flat ? y : y + q * h * 0.5, flat ? z + q * h * 0.5 : z - p * w * 0.5 * sin(a)); uv.push((p + 1) / 2, (q + 1) / 2); } ix.push(n, n + 1, n + 2, n, n + 2, n + 3); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
  const o = new T.Mesh(g, new T.MeshBasicMaterial({ map, color: 0x5c626c, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false, opacity: 0.8 })); o.renderOrder = 5; o.name = 'glow'; return o;
}

// The smoke of an open fire: a few strands that wind round one another and come apart as they rise
function plume(x, y, z, w, h, seed) {
  const W = 256, H2 = 512, c = paint(W, H2), R = rng(seed); c.filter = 'blur(5px)';
  for (let i = 0; i < 46; i++) { const a = R(TAU), q = R(0.3, 1), o = R(-1, 1), t0 = R(0, 0.55), t1 = min(1, t0 + R(0.25, 0.6)), X = (t) => W * (0.3 + 0.26 * t + (0.05 + 0.2 * t) * sin(a * 0.12 + t * 9) + o * q * (0.03 + 0.13 * t)); c.strokeStyle = `rgba(255,255,255,${R(0.16, 0.5)})`; c.lineWidth = R(3, 15); c.beginPath(); for (let k = 0; k <= 16; k++) { const t = t0 + ((t1 - t0) * k) / 16; k ? c.lineTo(X(t), H2 * (0.97 - 0.92 * t)) : c.moveTo(X(t), H2 * (0.97 - 0.92 * t)); } c.stroke(); }
  c.filter = 'none'; c.globalCompositeOperation = 'destination-in'; const g = c.createLinearGradient(0, 0, 0, H2); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.4, 'rgba(0,0,0,.6)'); g.addColorStop(0.85, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H2);
  const map = new T.CanvasTexture(c.canvas); map.colorSpace = T.SRGBColorSpace; const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map, color: 0xb2aea8, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false, opacity: 0.6 })); o.position.set(x, y, z); o.rotation.y = atan2(-0.62 - x, 34.29 - z); o.renderOrder = 6; o.name = 'glow'; return o;
}

// Noise that repeats: n cells across, k octaves, S pixels
function clouds(S, n, k, seed) { const R = rng(seed), out = new Float32Array(S * S); let amp = 1, sum = 0; for (let o = 0; o < k; o++, n *= 2, amp *= 0.55) { sum += amp; const L = Float32Array.from({ length: n * n }, () => R()); for (let y = 0; y < S; y++) { const v = (y / S) * n, j = v | 0, f = v - j, fy = f * f * (3 - 2 * f), a = (j % n) * n, b = ((j + 1) % n) * n; for (let x = 0; x < S; x++) { const u = (x / S) * n, i = u | 0, g = u - i, fx = g * g * (3 - 2 * g), q = i % n, r = (i + 1) % n; out[y * S + x] += amp * ((L[a + q] * (1 - fx) + L[a + r] * fx) * (1 - fy) + (L[b + q] * (1 - fx) + L[b + r] * fx) * fy); } } } for (let i = 0; i < out.length; i++) out[i] /= sum; return out; }
// Torn clouds that the moon has caught, behind the press. [x, y, z, w, h, which part of the picture]
function torn(at, L) {
  const S = 512, c = paint(S), N0 = clouds(S, 4, 6, 41), M = clouds(S, 3, 3, 8), V = clouds(S, 5, 3, 9), N = (x, y) => { const i = y * S + x; return N0[(((y + (V[i] - 0.5) * 190) | 0) + S) % S * S + ((((x + (M[i] - 0.5) * 190) | 0) + S) % S)]; }, I = c.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const q = (x % 256) / 128 - 1, e = (y % 256) / 128 - 1, d = max(0, 1 - q * q) * max(0, 1 - e * e), n = N(x, y), a = max(0, min(1, (n - 0.66 + 0.3 * d) * 2.6)) * min(1, d * 2.2), l = 150 + 100 * max(0, min(1, 0.45 - e * 0.5 + (n - 0.5) * 1.2)); I.data.set([l * 0.93, l * 0.97, l, 255 * a], (y * S + x) * 4); } c.putImageData(I, 0, 0);
  const map = new T.CanvasTexture(c.canvas); map.colorSpace = T.SRGBColorSpace; const pos = [], uv = [], ix = []; L.forEach(([u, v, d, w, h, k]) => { const [x, z] = at.away(u, d), y = at.height(x, z, v), n = pos.length / 3; for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(x + (p * w) / 2, y + (q * h) / 2, z); uv.push(((k % 2) + (p + 1) / 2) / 2, ((k >> 1) + (q + 1) / 2) / 2); } ix.push(n, n + 1, n + 2, n, n + 2, n + 3); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); const o = new T.Mesh(g, new T.MeshBasicMaterial({ map, color: 0x7f8b9b, transparent: true, depthWrite: false, fog: false, opacity: 0.6 })); o.renderOrder = 5; o.name = 'glow'; return o;
}

// Old iron, for the press and the bell. Red: how light; green: how much rust; blue: how high it stands, with pits and scratches in it
let METAL; function metal() {
  if (METAL) return METAL; const S = 512, R = rng(77), H1 = clouds(S, 8, 6, 5), Q = clouds(S, 5, 5, 6), P = clouds(S, 64, 2, 7), px = new Uint8Array(S * S * 4), clip = (v) => max(0, min(255, v)); for (let i = 0; i < S * S; i++) { const pit = max(0, P[i] - 0.68) * 5; px.set([clip(255 * ((H1[i] - 0.5) * 1.25 + 0.5 - pit * 0.35)), clip(255 * ((Q[i] - 0.5) * 2.4 + 0.5 + pit * 0.3)), clip(255 * ((H1[i] - 0.5) * 0.9 + 0.55 - pit * 0.6)), 255], i * 4); }
  for (let k = 0; k < 420; k++) { let x = R(S), y = R(S); const a = R() < 0.6 ? R(-0.4, 0.4) : R(TAU), l = R(8, 90), up = R() < 0.72 ? R(30, 110) : -70; for (let t = 0; t < l; t++) { const i = (((y | 0) + S) % S) * S + (((x | 0) + S) % S), f = sin((t / l) * PI); px[i * 4] = clip(px[i * 4] + up * f); px[i * 4 + 1] = clip(px[i * 4 + 1] - 50 * f); px[i * 4 + 2] = clip(px[i * 4 + 2] - 60 * f); x += cos(a); y += sin(a); } }
  METAL = new T.DataTexture(px, S, S); METAL.wrapS = METAL.wrapT = T.RepeatWrapping; METAL.magFilter = T.LinearFilter; METAL.minFilter = T.LinearMipmapLinearFilter; METAL.generateMipmaps = true; METAL.anisotropy = 8; METAL.needsUpdate = true; return METAL;
}
// 3: the smooth stone of rails and posts, which is as worn as the rest here
const FORGED = { hallBailiffPress: 1, hallBailiffBell: 2, balance: 1 }, WORN = /^hall(Rail|Post)/;
function weathered(s) {
  s.uniforms.metalPic = { value: metal() }; s.vertexShader = 'varying vec3 vObj, vObjN;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj = position + vec3(instanceMatrix[3][0], 0., instanceMatrix[3][2]) * .37; vObjN = normal;');
  s.fragmentShader = 'varying vec3 vObj, vObjN; uniform sampler2D metalPic; vec2 mH = vec2(0.);\n' + s.fragmentShader
    .replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 a = abs(vObjN), X = dFdx(vObj), Y = dFdy(vObj); int k = a.y > max(a.x, a.z) ? 0 : a.x > a.z ? 1 : 2; vec2 q = k == 0 ? vObj.xz : k == 1 ? vObj.zy : vObj.xy, x = k == 0 ? X.xz : k == 1 ? X.zy : X.xy, y = k == 0 ? Y.xz : k == 1 ? Y.zy : Y.xy;
        const float U = .55; vec4 m = textureGrad(metalPic, q * U, x * U, y * U), w = textureGrad(metalPic, q.yx * .17 + .2, x.yx * .17, y.yx * .17); mH = vec2(textureGrad(metalPic, (q + x) * U, x * U, y * U).b, textureGrad(metalPic, (q + y) * U, x * U, y * U).b) - m.b;
        diffuseColor.rgb *= mix(vec3(.5, .47, .44), vec3(1.12, 1.08, 1.02), clamp(m.r * .7 + w.r * .5 - .1, 0., 1.)) * (1. - .3 * smoothstep(.5, .8, w.g)); }`)
    .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\ngH += mH * .04;');
}
function forged(s, bell) {
  s.uniforms.metalPic = { value: metal() }; s.vertexShader = 'varying vec3 vObj, vObjN;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj = position; vObjN = normal;');
  s.fragmentShader = 'varying vec3 vObj, vObjN; uniform sampler2D metalPic; vec4 mP = vec4(0.); float mOn = 0.; vec2 mH = vec2(0.);\n' + s.fragmentShader
    .replace('#include <color_fragment>', `#include <color_fragment>
      { ${bell ? '' : 'if (vObj.y > -.01)'} { vec3 a = abs(vObjN), X = dFdx(vObj), Y = dFdy(vObj); int k = a.y > max(a.x, a.z) ? 0 : a.x > a.z ? 1 : 2;
        vec2 q = k == 0 ? vObj.xz : k == 1 ? vObj.zy : vObj.xy, x = k == 0 ? X.xz : k == 1 ? X.zy : X.xy, y = k == 0 ? Y.xz : k == 1 ? Y.zy : Y.xy;
        ${bell ? 'float an = atan(vObj.x, vObj.z); q = vec2(an * 2.6, vObj.y); vec2 nn = vec2(vObj.z, -vObj.x) / max(dot(vObj.xz, vObj.xz), .01); x = vec2(dot(nn, X.xz) * 2.6, X.y); y = vec2(dot(nn, Y.xz) * 2.6, Y.y);' : ''}
        const float U = .46; mP = textureGrad(metalPic, q * U, x * U, y * U); vec4 w = textureGrad(metalPic, q.yx * .11 + .37, x.yx * .11, y.yx * .11);
        mH = vec2(textureGrad(metalPic, (q + x) * U, x * U, y * U).b, textureGrad(metalPic, (q + y) * U, x * U, y * U).b) - mP.b; mOn = 1.;
        float t = clamp(mP.r * .62 + w.r * .5 - .06, 0., 1.), r = smoothstep(.44, .8, mP.g * .55 + w.g * .5);
        vec3 c = ${bell ? 'mix(mix(vec3(.05, .036, .02), vec3(.195, .15, .095), t), vec3(.05, .046, .034), r * .5)' : 'mix(mix(vec3(.05, .043, .038), vec3(.22, .19, .165), t), mix(vec3(.07, .048, .033), vec3(.205, .145, .1), t), r * .7)'};
        mP.a = t; diffuseColor.rgb = c * vColor.rgb * 1.9 ${bell ? '' : '* mix(vec3(1.6, 1.2, .86), vec3(1.), smoothstep(1., 10., vObj.y))'}; } }`)
    .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nif (mOn > .5) { metalnessFactor = .35; roughnessFactor = mix(.62, .34, mP.a); gH = mH * .05; }')
    .replace(/#include <opaque_fragment>(?![\s\S]*#include <opaque_fragment>)/, `if (mOn > .5) { float f = pow(1. - abs(dot(normalize(normal), normalize(vViewPosition))), 3.); outgoingLight += diffuseColor.rgb * f * ${bell ? 'vec3(.8, .6, .4)' : 'vec3(.9, .95, 1.1)'} + diffuseColor.rgb * vec3(.9, 1.05, 1.4) * smoothstep(.35, .95, vObjN.y) * ${bell ? '.2' : 'smoothstep(8., 16., vObj.y)'}; }\n#include <opaque_fragment>`);
}

// How light and how warm the painting has it, place by place, as seen from where the painter stood: 32 by 18 soft patches, each a
// factor from 0 to 2 for red, green and blue, laid over whatever stone, wax and iron stands there. Rooms behind the painter are left alone
const TONE = 'ZoiUZYSMXWJYREIvIComjnpV1rOCZZfWcYyqbIWKVF5avcaqRFZYZp25mpqZd3hycnd4bnV/U4DQtc3b/f39/f39/f39/f39cWuCZFttcXl4w8GxWFZFW1I/mp2OJy8paYCFZHmAcmBLelk7PTor+8F87vHuWZbLiZN6nq+gcXdtVmZnRltd/f39mZyYl5yalZudj5qjk5ufgYKAlpublZydmpyYmpuYWYXeWoThnu/9N1eHSEQ/dFpCvcS9NUBEaXRuUz08LRsXJyEbLCYfsaeWf6W9aZ7H/f39/f39i4yAMDY1/f3vjcnwcHd+cHV8k5mhlpucl5ubgIB9jI6Ml5uah4qJdXd1/f39/f39/f39b6ffVmFm1JFaaGVfNUhPanFrXUA+SCggLSQaVkcvzLOXnaiwdHiFcYe4/f39NkRHoJeG/f39/f39e4WPcHV8k5mhkZuhkpOSgYKAfoKDfYOEcnd4g4eH/f39/f39/f39MFJzg3x02baHh3hxJTs/YmRa4MSV+uvNnIBhRTUm59bQ3s/cXVRaISdKP2SbUVtWqaKr0vz9WYfdhYuQkpeblZmflJihlpmYeXx7c3d3dHh4ioyLmJqb9P39THG7VHKklMT9d2dT9eDSk46EESAjztPCfoiJ9ObY/eWrNy4m59bV38rGt5x6xbnMFR81NjxAo6rGzv39/fDxkNn9/P39/f39/f39m5uXmZyYiYuJlJaVmpuYmZqavO/9YYG3Z3KCs9r9hoN78tW0cnByFiIlboCASF91X2l9u556JyUkenyH/fa7kE06ND5AGSY+GB8oq7XX3P39eY6wSXS29f39s879tb/NmpyXm5uWkJOQmZyYmZuYl5ub/f39j2JVd0EwUGJQXmt0TUVHS1JbIioqJzI/V3WE/f39npBUEBMYbXSJ/f39/f39JC40JjlFFR0sUWGJapr9ICYvIDFR7P39l5mvu8XUmZyYnZqVmJyZmJualZmZio6Q5PT9mnqnu4ly0dXBX2d0IiYyYWFjMzcyIC5Bb5io/f39S042DxEYSlh2v+r9hH+jPEhHUXiYHyUwQlZ0/f39Xn28NFCB2f39jp7dqL7ZmJiVnZmXl5qcl5uajpKTfH6B4fX9iX2istz95eDrYVhhKSUtXVlZNDYyISYsocv67+/hMTxGFhkeW3CI/f39/f39QkRDbI6jknlh07qk/f39kqCndomK2bybuaCTlaXF/ezhv6ibzv39/f397/TaVXDDhr39iazlcXB7i8Lb4siZQzc2MzU5ISkukIeI+s6h/f39ycfjRzwspYVv/f397P39VGp6f46Sz7GF5riQ/f3TyM+vsci9/ezE37yMbmtlSlFTUVROTlJZjX9wtIthlGhKrZ17eo6bjYFnfJy4r6ydUU5RHyo5IS04Y2yCnbDHVWBvcHBr6te4/fyv/f396+DdcHF10+nc3OPRz93Z7Pn9mLXXiKnMeZjQl7z9hKbkjbDdmsz9rOj92Pf98uDi/f3979mwWV9Lp3dNeVU7Tj00k46UKzVGHigyL0RLksrjIikqgYN65ub8i3tw5r6SqK6il6Kixtnal6izm6Wmmaasj6e7k7HMlLbmnsf9pd79r/L90P393f39od79qbzV/f395P39kbDPaGdpUkxEPzUzzrJ3jXZkNj4/VGqBmcLKKC8qSUZEPT1Ea2JispqEanJ4gZSYkZ+XfYmGmqajpLW7hJ6we46fma61x9jZudjsncXqouL9mN/9ZXyVZ3F8vMfVsdHzjLboa4yxKzpXHSIzcUw1OiYZgF1BNEqCeZCoND9MOj9KGBsieKHMt+D9eZS9eI+ci5+ej52ceIKAiY+Lpa2htr6w8/3u9P3cvcy+hZ6ii6y/hKGxfJKbpMbaocDxboClcoihOEhkGh8wISIsHBkWDw8PQScanMn1vNnNboaBRD9BOkVbQ1uAi52jc3+Cd4+eco6Zk7K7VGqGXGBXdoB/MEJdRFtwdoF9hpeaanR7bH6Qe6LDSmaNQ2OQUmePKi88KCcocYaQcW5pOzUsDw8PDw8PxbyjaYNzXHJtKzQ8LjE6Y2uBb3x9b3RwboeXX3yWd5GgpLKqpZp5Q0szUV9XIC9EMjpIfo6nZoqwUVpdNEZPTWaAR1p1ICs4SDssHBsWMkg5HiovgY+KXWljFBcRHiMaxcrNTGpyTmJkbo2SoaeS8em9nbq2jJ2am7/Fl661lrO78P3qdHlWMz8uLjw5ZXp8YG5xiJGFa4yhVGBbKDs+VHWRVF1dJjA5fqnDM0dUGiMoJS01UYOJeZGQDxQTQE1BRlFK';
function toned(c) {
  const W = 32, H = 18, raw = TONE ? Uint8Array.from(atob(TONE), (q) => q.charCodeAt(0)) : new Uint8Array(W * H * 3).fill(128), px = new Uint8Array(W * H * 4); for (let i = 0; i < W * H; i++) px.set([raw[i * 3], raw[i * 3 + 1], raw[i * 3 + 2], 255], i * 4);
  const tex = new T.DataTexture(px, W, H), made = new Map(), stone = new Set([propMat('lamps'), kitMat(), paving()]); tex.magFilter = tex.minFilter = T.LinearFilter; tex.needsUpdate = true;
  const tint = (base, work = 0) => { const key = work ? base.uuid + work : base; if (!made.has(key)) { const m = base.clone(); m.userData.toned = false; m.onBeforeCompile = (s, r) => { base.onBeforeCompile.call(base, s, r); if (work > 2) weathered(s); else if (work) forged(s, work > 1); s.uniforms.patches = { value: tex };
    if (!s.fragmentShader.includes('vCandle')) { s.vertexShader = 'varying vec3 vCandle;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvCandle = (modelMatrix * vec4(transformed, 1.)).xyz;'); s.fragmentShader = 'varying vec3 vCandle;\n' + s.fragmentShader; }
    s.fragmentShader = 'uniform sampler2D patches;\n' + s.fragmentShader.replace(/#include <opaque_fragment>(?![\s\S]*#include <opaque_fragment>)/, `{ vec3 e = vCandle - vec3(-.62, 9.6, 34.29); float d = max(4., -e.z); vec3 k = 2. * texture2D(patches, vec2(1288. + 1650. * e.x / d, 520. - 1650. * e.y / d) / vec2(2576., 1449.)).rgb; k = mix(vec3(dot(k, vec3(.3, .59, .11))), k, .72); float kl = clamp(dot(k, vec3(.3, .59, .11)), .64, .92); k = mix(k, mix(vec3(kl), clamp(k, .6, .95), .3), smoothstep(.4, .62, diffuseColor.g)); outgoingLight *= mix(vec3(1.), k, smoothstep(9., 14., -e.z)); outgoingLight = mix(outgoingLight, mix(outgoingLight, dot(outgoingLight, vec3(.3, .59, .11)) * vec3(1.1, .98, .8), .5) * .86, smoothstep(.4, .62, diffuseColor.g)); }\n#include <opaque_fragment>`); };
    m.customProgramCacheKey = () => base.customProgramCacheKey() + ' patches' + work; made.set(key, m); } return made.get(key); };
  c.w.g.addEventListener('childadded', ({ child }) => child.traverse((o) => { if (o.isMesh && o.material === paving()) o.material = flagstones(); if (o.isMesh && (stone.has(o.material) || o.material.userData.toned)) o.material = tint(o.material, FORGED[o.name] ?? (WORN.test(o.name) ? 3 : 0)); }));
  c.w.g.addEventListener('removed', () => { tex.dispose(); for (const m of made.values()) m.dispose(); });
}

export function build(c) {
  toned(c);
  const { at, P, R } = c, [land, p, press, count, weigh, mould] = P, F = (u, v, y = 0) => at.floor(u, v, y);
  /* ---------- pieces ---------- */
  const line = (a, b) => ({ L: hypot(b[0] - a[0], b[1] - a[1]), yaw: -atan2(b[1] - a[1], b[0] - a[0]), mid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], on: (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t] });
  // the painted balustrade between two places, in whole models
  const wicks = [], stones = [], segs = [];
  const RAIL = 1.43, fence = (a, b, y = 0) => { const l = line(a, b), n = max(1, round(l.L / 2 / RAIL / 1.08)), m = l.L / n; if (!y) segs.push([a, b, l]); for (let i = 0; i < n; i++) c.put('hallRail', ...l.on((i + 0.5) / n), l.yaw, RAIL, y, m / 2); };
  // Candles where they are painted. Their foot at pixel (u, v), on something y high; d: at that distance from the eye instead
  const spot = (u, v, y, d) => { if (!d) return [...F(u, v, y), y]; const [x, z] = at.away(u, d); return [x, z, at.height(x, z, v)]; };
  const heaps = (L) => { for (const [kind, u, v, k, y = 0, d] of L) { const [x, z, h] = spot(u, v, y, d); if (kind === 2) wicks.push([x, h, z, k]); else if (kind !== 1) for (let i = 0; i < 5; i++) wicks.push([x + ((i * 0.37) % 1 - 0.45) * 1.5 * k, h, z + ((i * 0.61) % 1 - 0.5) * 0.6 * k, k * [0.75, 0.5, 0.95, 0.6, 0.42][i]]); else { c.put('hallWickCandles', x, z, R(-0.4, 0.4), k * 1.5, h); wicks.push([x + 0.62 * k, h, z + 0.3, k * 0.72], [x - 0.7 * k, h, z + 0.34, k * 0.55]); } } };
  // Wax that hangs from an edge. [model, u, v, scale, height of the edge, which way it faces (r: whichever way the nearest rail does), off from the eye]
  const A3 = { a: 'hallFlowRailA', b: 'hallFlowRailB', c: 'hallFlowRailC', la: 'hallFlowLongA', lb: 'hallFlowLongB', i: 'hallFlowIcicles', p: 'hallFlowPost', f: 'hallFlowFloor', H: 'hallBailiffHang', P: 'hallBailiffPour', S: 'hallBailiffStream' };
  const flow = (L) => { for (const [kind, u, v, k, y, yaw, d, push = 0, lift = 0] of L) { let out = push; const [x, z, h] = spot(u, v, y, d); let on = [x, z], a = yaw;
    if (yaw === 'r') { let best = 9; for (const [p, q, l] of segs) { const t = max(0.05, min(0.95, ((x - p[0]) * (q[0] - p[0]) + (z - p[1]) * (q[1] - p[1])) / (l.L * l.L))), o = l.on(t), e = hypot(o[0] - x, o[1] - z); if (e < best) { best = e; on = o; a = l.yaw + (cos(l.yaw) < 0 ? PI : 0); } } }
    const top = kind === 'p' && !y ? 1.4 * (k / 1.12) - 0.02 : 0; if (top) out = -0.43 * (k / 1.12); c.put(A3[kind], on[0] + sin(a) * out, on[1] + cos(a) * out, a, k, h + top + lift); } };
  // Light on the stone from candles that are only felt: they are counted when the light is laid out, and gone before the flames are drawn
  const felt = [], glow = (u, d, y, s) => { const [x, z] = at.away(u, d); felt.push([x, y, z, s]); };
  { const n = c.w.night, flush = n.flush; n.flush = () => { const W = (c.w.wicks ??= []); c.w.wicks = [...W, ...felt]; flush.call(n); c.w.wicks = W; c.w.smokes = c.w.smokes.filter((q) => q[4] !== 0x8d8074 || hypot(q[0] - mould.x, q[2] - mould.z) < 12); n.flush = flush; }; }
  const pillar = (x, z, a = 0, y = 0) => c.put('hallPost', x, z, a, 1.43, y, 1.2);
  // a stone trough with wax standing in it. Its front is at (x, z)
  const trough = (x, z, a, L, h, D, S) => { const q = (X, Y, Z, W, H, E, t) => { const Q = Z - D / 2; stones.push([x + X * cos(a) + Q * sin(a), Y + H / 2, z - X * sin(a) + Q * cos(a), W, H, E, a, t]); }; q(0, 0, 0, L + 0.36, 0.24, D + 0.36, 0.86); q(0, 0.24, 0, L + 0.12, 0.16, D + 0.12, 0.8); q(0, 0.3, 0, L - 0.3, h - 1.1, D - 0.3, 0.6); const n = 4; for (const i of SIDES) { for (let k = 0; k < n; k++) q(((k + 0.5) / n - 0.5) * L, 0.36, i * (D / 2 - 0.16), L / n - 0.02, h - 0.62, 0.32, R(0.62, 0.84)); q(i * (L / 2 - 0.16), 0.36, 0, 0.32, h - 0.62, D - 0.6, 0.72); } for (const s of SIDES) { for (let k = 0; k < 3; k++) q(((k + 0.5) / 3 - 0.5) * (L + 0.26), h - 0.28, s * (D / 2 - 0.02), (L + 0.26) / 3 - 0.02, 0.28, 0.34, R(0.86, 1.05)); q(s * (L / 2 - 0.02), h - 0.28, 0, 0.34, 0.28, D - 0.3, 0.95); } c.kit.add(box(L - 0.3, 0.06, D - 0.3), [0x9c8a6c, 0xe6d8b8], { p: [x - (D / 2) * sin(a), h - 0.3, z - (D / 2) * cos(a)], r: [0, a, 0] }); for (const [X, k, kind = 'Stream', y = 0] of S) c.put('hallBailiff' + kind, x + X * cos(a) + 0.14 * sin(a), z - X * sin(a) + 0.14 * cos(a), a, k, y); };
  const turned = (q, deg) => { const t = (deg * PI) / 180; return (a, b) => [q.x + a * cos(t) + b * sin(t), q.z - a * sin(t) + b * cos(t)]; };

  /* ---------- the floors ---------- */
  // The steps of the press are part of it. They are walked like any stairs, and only not drawn twice
  const night = c.w.night, place = night.place, foot = face(0, 0); night.place = (kind, x, z, ...more) => (kind === 'hallSteps' && hypot(x - foot[0], z - foot[1]) < 1.5 ? undefined : place.call(night, kind, x, z, ...more));
  const own = [];
  const Lc = turned(land, 53.1), side = (e, deg) => { const t = (deg * PI) / 180, a = e.n[0] * cos(t) - e.n[1] * sin(t), b = e.n[0] * sin(t) + e.n[1] * cos(t); return b > 0.9 ? 'front' : b < -0.9 ? 'back' : a > 0.9 ? 'right' : a < -0.9 ? 'left' : ''; };
  const POST = F(403, 1222); // where the rail of the way in meets that of the court
  const back = (e) => { const n = round(e.L / 1.7); for (let i = 0; i < 17; i++) for (let j = 0; j < n + (i % 2); j++) { const m = e.L / n, u = clampTo((j + 0.5 - (i % 2) / 2) * m - e.L / 2, e.L / 2 - m / 4), [x, z] = e.at(u, 2.2 + R(-0.04, 0.04)); if (i > 14 && R() < 0.4) continue; stones.push([x, 0.44 + i * 0.88, z, abs(u) > e.L / 2 - m / 3 ? m / 2 : m - 0.02, 0.87, 0.5, e.yaw, R(0.62, 0.84)]); } return true; }, clampTo = (v, m) => max(-m, min(m, v));
  const rim = (e, o) => { c.skirt(e, 0.45, 0.05); return c.rail(e, { ...o, under: false }); }; // without the posts that would stand under it
  c.ground((e, q) => {
    if (e.bridge?.w > 4) { c.skirt(e, 0.55, 0.02); const Q = [e.at(-e.L / 2, 0.2), e.at(e.L / 2, 0.2)]; Q.forEach((q, i) => { if (hypot(q[0] - POST[0], q[1] - POST[1]) < 4) Q[i] = POST; }); return fence(...Q); }
    if (e.bridge) return rim(e, { wax: 0.2 });
    if (q === p) return own.push(e);
    if (q === press) { c.skirt(e, 0.5, 0.02); if (e.n[1] > 0.5 || e.x < face(-7, 13)[0]) return; fence(e.at(-e.L / 2, 0.15), e.at(e.L / 2, 0.15), 0.001); for (const u of SIDES) { const [x, z] = e.at((u * e.L) / 2, 0.15); if (hypot(x - face(-9.6, 3.2)[0], z - face(-9.6, 3.2)[1]) > 1 && !own.corners?.some(([p, q]) => hypot(p - x, q - z) < 1)) { (own.corners ??= []).push([x, z]); pillar(x, z, e.yaw); } } return; }
    const s = side(e, q === mould ? 143.1 : 53.1);
    if (q === land) return s === 'back' ? c.wall(e, ['hallChapel', 'hallBay'], {}) : rim(e, { wax: 0.18 });
    if (q === count) return s === 'right' ? c.bays(e, ['hallStack'], { want: 1.0, v: 1.1, ends: 'hallPier', heaps: 0.6 }) && (c.skirt(e, 2.4, 0), felt.push([e.at(0, 5.2)[0], 4, e.at(0, 5.2)[1], 2]), back(e)) : rim(e, { wax: 0.16 }); // and a back to it, for the court looks at that
    if (q === weigh) return s === 'back' ? c.wall(e, ['hallRuin', 'hallTall', 'hallBay'], {}) : rim(e, { wax: 0.16 });
    e.n[1] < 0.5 ? (c.bays(e, s === 'back' ? ['hallWalk'] : ['hallTwin'], { want: 1, v: 1, heaps: 0.6, sight: 8 }), c.skirt(e, 2.1, 0)) : rim(e, { wax: 0.16 });
  });
  night.place = place;
  // larger flags than the other halls have
  const poly = (V, y) => [...V].reverse().map(([x, z]) => [x, y, z]), flat = [poly(COURT, 0.012)];
  { const [x, z] = [2.2, 0.6], L = hypot(land.x - x, land.z - z), d = [(land.x - x) / L, (land.z - z) / L], q = (t, w) => [x + d[0] * t - d[1] * w, z + d[1] * t + d[0] * w]; flat.push(poly([q(13, 4.55), q(L - 7.5, 4.55), q(L - 7.5, -4.55), q(13, -4.55)], 0.012)); }

  const fl = new T.Mesh(slabs(flat), flagstones()), P3 = fl.geometry.attributes.position, uv = fl.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) { const a = 0.47, x = P3.getX(i), z = P3.getZ(i); uv.setXY(i, (x * cos(a) + z * sin(a)) / FLAGS + 0.31, (x * sin(a) - z * cos(a)) / FLAGS + 0.12); } fl.renderOrder = -2; c.add(fl);
  { const Q = []; for (const [u, v, d, w, h] of [[150, 800, 82, 34, 13], [420, 760, 84, 30, 12], [640, 800, 80, 26, 11], [20, 860, 80, 26, 14], [560, 690, 112, 40, 14], [250, 700, 114, 44, 15], [1330, 690, 112, 36, 14], [1450, 640, 118, 34, 12], [2190, 790, 80, 24, 12], [2080, 740, 96, 30, 13], [2260, 700, 112, 36, 14], [1020, 700, 112, 30, 12], [110, 1130, 48, 14, 12], [60, 1000, 50, 14, 12], [120, 1100, 47, 12, 9], [140, 1160, 49, 14, 10], [90, 1080, 51, 14, 10], [2060, 330, 125, 60, 40], [1500, 560, 118, 34, 18], [2130, 420, 122, 44, 13], [2020, 470, 124, 40, 10], [2230, 500, 120, 34, 12], [1760, 330, 126, 50, 9], [1420, 470, 122, 26, 10], [560, 420, 120, 34, 10], [90, 640, 90, 24, 9], [1700, 640, 118, 40, 16], [2050, 620, 118, 34, 16], [660, 760, 58, 16, 9], [560, 800, 104, 20, 14], [560, 780, 106, 24, 14], [220, 830, 80, 16, 10], [2200, 830, 82, 18, 12]]) { const [x, z] = at.away(u, d); Q.push([x, at.height(x, z, v), z, w, h, 0]); } for (let i = 0; i < 16; i++) { const a = PI * (0.5 + ((i + 0.5) / 16) * 1.0) - PI / 2, q = [sin(a) * 105, 30 + cos(a) * 105]; Q.push([q[0], R(-9, -2), q[1], 46, R(12, 17), a]); } c.add(mist(rng(31), Q)); c.add(dusk()); }
  c.add(ledger(F)); c.add(runoff(F, flat));

  /* ---------- the edge of the court ---------- */
  own.forEach((e) => {
    const i = COURT.findIndex(([x, z]) => hypot(x - e.a[0], z - e.a[1]) < 0.1 || hypot(x - e.b[0], z - e.b[1]) < 0.1); void i; if (e.n[1] < -0.6 && e.x > -2) return;
    c.skirt(e, 0.55, 0.02); if (e.n[1] > 0.3) { const [x, z] = e.at(0, 0.42), [p, q] = e.at(0, 0.3); stones.push([x, -0.12, z, e.L + 0.5, 0.42, 1.3, e.yaw, 0.8], [p, -1.5, q, e.L + 0.3, 2.4, 1.0, e.yaw, 0.4]); } const right = e.n[0] > 0.6; if (right) { const [x, z] = e.at(0, 1.7); stones.push([x, -0.42, z, e.L + 1.4, 0.8, 3.6, e.yaw, 0.6]); } if (right && e.z > -2) return; if (e.x > -9 && e.z < -15) return fence(e.at(-e.L / 2, 0.6), e.at(e.L / 2, 0.6));
    fence(e.at(-e.L / 2, 0.2), e.at(e.L / 2, 0.2));
  });
  pillar(...POST, 0.5, 0); for (const i of [1, 2, 3, 12, 14, 15, 16]) { const [x, z] = COURT[i], l = hypot(x, z); pillar(x + (x / l) * 0.2, z + (z / l) * 0.2, atan2(x, z)); }
  // the pedestals that carry the greater candles
  const stand = (u, v, a, k) => { const [x, z] = F(u, v), r = 0.43 * k; c.put('hallPost', x - sin(a) * r, z - cos(a) * r, a, k); };
  stand(455, 944, 0.35, 1.42); stand(515, 930, 0.35, 1.42); stand(930, 838, 0.05, 1.25); stand(852, 838, 0.3, 1.1); stand(2286, 985, -1.15, 1.25); stand(2376, 1030, -1.15, 1.27);
  { const [x, z] = F(2385, 1118, 1.92); for (const [d, k] of [[0, 1.37], [1.25, 1.37]]) c.put('hallPost', x + 0.1 + d * 0.8, z - 0.2 - d * 0.5, 0.55, k); }
  { const [x, z] = at.away(2650, 19.8); for (const e of [c.edge({ a: [x + 2.4, z + 1.3], b: [x - 1.9, z + 1.6] }), c.edge({ a: [x - 1.9, z + 1.6], b: [x - 2.2, z - 1.6] })]) c.skirt(e, 0.2, 1.46); stones.push([x + 0.2, 1.24, z, 4.4, 0.42, 3.2, 0.08, 1.0], [x + 0.2, -0.6, z, 4.0, 3.4, 2.9, 0.08, 0.7]); }

  /* ---------- the press on its floor ---------- */
  const yaw = -A, [X, Z] = face(0.9, 7.8); c.put('hallBailiffPress', X, Z, yaw, 1, UP);
  const slab = (s0, s1, b0, b1, y, h, col, tex) => { const [x, z] = face((s0 + s1) / 2, (b0 + b1) / 2); c.block(x, y - h / 2, z, s1 - s0, h, b1 - b0, col, yaw, tex); };
  c.deck(UP + 0.012, face(-9.6, 1.3), face(-6.4, 1.3), face(-6.4, 3.5), face(-9.6, 3.5)); c.deck(UP + 0.012, face(8, 3.0), face(13.2, 3.0), face(13.2, 3.5), face(8, 3.5));
  slab(-9.6, -6.4, 1.3, 3.4, UP, UP, PALE, 'vein'); slab(8, 13.2, 3, 3.4, UP, UP, PALE, 'vein'); for (const [a, b, d] of [[-9.7, -6.3, 1.3], [7.9, 13.3, 3]]) { slab(a, b, d - 0.12, d + 0.3, UP - 0.02, 0.24, PALE, 'vein'); slab(a, b, d - 0.08, d + 0.2, 0.2, 0.22, PALE, 'vein'); }
  for (const [a, w, b, d] of [[-9.6, 5.2, 3.3, 4.2]]) { const [x, z] = face(a, b); stones.push([x, 0.78, z, w, 1.6, d, yaw, 1.15], [x, 1.5, z, w + 0.24, 0.24, d + 0.24, yaw, 1.4], [x, 0.14, z, w + 0.24, 0.28, d + 0.24, yaw, 1.2]); }
  c.deck(0.005, face(4.6, -0.9), face(12.4, -0.9), face(13.4, 3.2), face(4.6, 3.2)); c.deck(0.005, face(-12.6, -0.9), face(-2.8, -0.9), face(-2.8, 3.2), face(-12.6, 3.2));
  c.base = UP;
  for (const [s, b, r] of [[-4.6, 7.8, 1.7], [-1.6, 7.6, 2.3], [1.6, 7.6, 2.4], [4.2, 7.6, 2.3], [6.8, 7.6, 1.7], [9, 7.6, 1.3], [-7, 7.6, 0.9]]) c.solid(...face(s, b), r, r > 2 ? 15 : 0);
  for (const [u, v] of [[1307, 757], [1925, 806]]) { const [x, z] = F(u, v, UP); basket(c, x, z, 1.15); c.solid(x, z, 1.1); }
  for (const [u, v, top] of [[1373, 752, 590], [2027, 797, 610]]) { const q = c.stand('lampCandelabra', u, v, { top }); c.solid(q.x, q.z, 0.6); }
  c.base = 0; { const Q = [[1247, 763], [1376, 743], [1486, 729]].map(([u, v]) => F(u, v, UP)); c.deck(UP + 0.011, F(1240, 768, UP), F(1311, 766, UP), F(1412, 734, UP), F(1376, 741, UP)); for (const q of Q) pillar(...q, 0.45, UP); fence(Q[0], Q[1], UP); fence(Q[1], Q[2], UP); } pillar(...F(2126, 827, UP), 0.3, -0.05);
  // the two basins
  for (const [u, v, a, S] of [[1115, 838, 0.02, [[-1.75, 1.06], [1.85, 1.05], [0.4, 0.5, 'Hang', 2.12]]], [2034, 933, -1.235, [[-1.7, 1.06], [1.1, 0.72, 'Hang', 2.12], [2.5, 0.4, 'Hang', 2.12]]]]) { const [x, z] = F(u, v); trough(x, z, a, u > 2000 ? 5.9 : 6.4, 2.1, 2.8, S); for (const s of [-1, 0, 1]) c.solid(x - sin(a) * 1.35 + s * 1.9 * cos(a), z - cos(a) * 1.35 - s * 1.9 * sin(a), 1.4); }

  /* ---------- the building ---------- */
  const B = {}, pier = (name, u, off, turn, y = 0, k = 1) => { const [x, z] = at.away(u, off); c.put('hallBailiffPier', x, z, turn, k, y); c.put('hallBailiffPier', x, z, turn, k, y - 15.62 * k); c.block(x, y - 17, z, 3 * k, 34, 3 * k, [0x1d1d1c, 0x665e53], turn); return (B[name] = [x, z, y + 15.6 * k]); };
  pier('A', 430, 42.4, 0.12, -0.42, 1.08); pier('B', 880, 52.4, 0.72); pier('C', 1172, 60, 0.35, 1.6, 0.87); pier('L', -142, 40, 0.3);
  pier('R1', 2644, 25.4, -0.35, -1.14, 1.23); pier('R2', 2452, 32.8, -0.5, 0.5); pier('R3', 2304, 47.5, H - 0.2);
  const arch = (a, b, y = min(a[2], b[2])) => { const l = line(a, b); c.put('hallBailiffArch', ...l.mid, l.yaw, l.L / 13.3, y); };
  arch(B.L, B.A); arch(B.A, B.B, 15.1); arch(B.B, B.C, 14.0); arch(B.R2, B.R3); arch(B.R1, B.R2);
  const half = (a, to, k = 1, y = a[2]) => c.put('hallBailiffHalf', a[0], a[1], -atan2(to[1] - a[1], to[0] - a[0]), k, y);
  half(B.B, at.away(1110, 50.5), 1.15); half(B.R3, at.away(2040, 47)); { const [x, z] = at.away(2352, 31.4); half([x, z, B.R2[2] - 0.2], at.away(2000, 30.6), 1.1); } { const [x, z] = at.away(1375, 70); half([x, z, at.height(x, z, 165)], at.away(1500, 68), 1.4); }
  // the walk on the left, those between the piers behind and on the right, and the ledges they stand on
  const walk = (a, b, n, y) => { const l = line(a, b), k = l.L / n / 5.4; for (let i = 0; i < n; i++) c.put('hallBailiffWalk', ...l.on((i + 0.5) / n), l.yaw, k, y); };
  { const e = at.away(325, 42.6), d = at.away(75, 39), q = [d[0] - e[0], d[1] - e[1]]; walk([e[0] + q[0] * 3, e[1] + q[1] * 3], e, 3, 0.45); }
  walk(B.B, B.C, 2, -0.6); walk(B.R3, B.R2, 3, 0); walk(B.R2, B.R1, 1, -0.4);
  { const l = line(B.B, B.C), n = [sin(l.yaw), cos(l.yaw)], q = (p, o) => [p[0] + n[0] * o, p[1] + n[1] * o]; c.block(l.mid[0], 0.95, l.mid[1], l.L, 1.9, 3.2, PALE, l.yaw); c.deck(2.04, q(B.B, 1.7), q(B.B, -1.7), q(B.C, -1.7), q(B.C, 1.7)); c.skirt(c.edge({ a: q(B.C, 1.62), b: q(B.B, 1.62) }), 0.1, 2.05); }
  { const [x, z] = at.away(2418, 29.6); c.put('hallBailiffBay', x, z, -0.42, 1, 0.1); const [X, Z] = at.away(2592, 21.6); c.put('hallBailiffShaft', X, Z, 0, 1.0, 0.9); }
  // the ribs of the vault that was over it all
  for (const [q, a, k] of [[B.A, 0.35, 1], [B.B, 0.3, 0.9], [B.R2, -0.9, 1], [B.R1, -0.9, 1]]) c.put('hallBailiffFan', q[0], q[1], a, k, q[2] - 0.1);
  // the wall that stands behind the bell, and a piece of it that is still on its way down
  { const top = (u) => (u < 1204 ? max(0, (u - 1130) * 1.2) : u < 1330 ? 96 - (u - 1204) * 0.62 : 18), N = [0.4, 0.45, 0.56];
    for (let v = 8, i = 0; v < 330; i++) { const h = [27, 22, 31, 24][i % 4]; for (let u = 1100 + (i % 2) * 17; u < 1352; ) { const w = R(30, 54), m = u + w / 2; u += w; if (v < top(m) + R(-12, 12) || m > 1345 - max(0, v - 30) * 0.3 || (m < 1170 && v > 190)) continue; const [x, z] = at.away(m, 67 + R(-0.2, 0.2)), k = R(0.7, 0.92); stones.push([x, at.height(x, z, v + h / 2), z, (w * 67) / 1650, (h * 67) / 1650, 1.5, R(-0.04, 0.04), N.map((q) => q * k)]); } v += h; } }
  // what broke off behind the third pier
  half([...at.away(1196, 60.6), at.height(...at.away(1196, 60.6), 462) - 7.6 * 0.6], at.away(1400, 60), 0.6);
  // the arch overhead ends on a corbel
  { const [x, z] = at.away(1404, 69), y = at.height(x, z, 200); stones.push([x, y + 1.75, z, 3.0, 0.4, 2.6, 0, 0.8], [x, y + 1.3, z, 2.5, 0.5, 2.3, 0, 0.7], [x, y + 0.75, z, 2.0, 0.6, 1.9, 0, 0.62], [x, y + 0.2, z, 1.3, 0.5, 1.3, 0, 0.55]); c.put('hallSnuffDrip', x + 0.6, z + 1.2, 0.1, 0.8, y + 1.75); }
  // the ruin across the gap, its flying arch and its landing
  { const [x, z] = at.away(702, 64), b = B.B, l = line([x, z], b); c.put('hallStub', x, z, H + 0.2, 1.36, at.height(x, z, 748) - 1.6); c.put('hallFly', x + 0.6, z, -0.6, 1.02, at.height(x, z, 652) - 3.5 * 1.02); { const b = at.away(872, 61), e = at.away(560, 61); half(b, e, 1.2, 1.42 - 7.6 * 1.2); } }
  // the bell
  { const [x, z] = at.away(1290, 41.7); c.put('hallBailiffBell', x, z, 0, 0.98, 13.75); for (const s of SIDES) c.slack([x + s * 0.45, 20.9, z], [x + s * 0.45, 34, z], 0, 0.22); }
  for (const [u, v, d] of [[222, 772, 88], [556, 662, 118], [2205, 698, 88]]) c.afar('hallBailiffIsle', u, v, d, { yaw: 0.4, k: 0.95 });

  /* ---------- what hangs ---------- */
  const hang = (u, v, d) => { const [x, z] = at.away(u, d); return [x, at.height(x, z, v), z]; };
  c.slack(hang(484, 145, 40.6), hang(1012, -4, 41), 4.0 * 2 * 0.98, 0.33); c.slack(hang(1738, -8, 30), hang(2446, 92, 25.6), 2.9 * 2, 0.27); c.slack(hang(1996, 0, 31), hang(1984, 345, 31), 0, 0.2); c.slack(hang(745, 616, 60), hang(818, 668, 56), 1.6, 0.17);
  for (const [u, v, d, k, up] of [[566, 312, 38, 1.62, 8], [1080, 386, 50, 1.34, 6.8], [2114, 322, 31, 1.27, 6.2]]) { const [x, y, z] = hang(u, v, d); c.put('lampChandelier', x, z, 0.2, k, y); c.slack([x, y, z], [x, y + up, z], 0, 0.17); }
  for (const [u, v, w, d, k] of [[207, 556, 500, 41, 1], [990, 543, 520, 56, 0.72]]) { const [x, y, z] = hang(u, v, d); c.put('lampBowl', x, z, 0, k, y); c.slack([x, y, z], hang(u, w, d), 0, 0.08); }
  for (const [u, v, d, k, a] of [[440, 690, 40, 1.5, 1.2], [930, 645, 50.2, 1.45, 1.2], [2284, 694, 31.0, 1.15, -1.2], [2388, 794, 27.6, 1.25, -1.2]]) { const [x, y, z] = hang(u, v, d); c.put('hallSconce', x, z, a, k, y); const X = x - sin(a) * 0.1, Z = z - cos(a) * 0.1, bar = [0x1a1310, 0x6e4c34]; const near = u > 2350; c.kit.add(box(0.065 * k, (near ? 0.95 : 1.1) * k, 0.06 * k), bar, { p: [X, y + (near ? 0.1 : 0.3) * k, Z], r: [0, a, 0] }); for (const [h, r] of near ? [[0.62, 0.09], [-0.3, 0.22]] : [[0.94, 0.1], [-0.2, 0.16]]) c.kit.add(new T.TorusGeometry(r * k, 0.035 * k, 6, 18, 5), bar, { p: [X + sin(a) * r * k, y + h * k, Z + cos(a) * r * k], r: [0, a + H, 0] }); }

  /* ---------- wax and candles ---------- */
  heaps([ // 0: a few of them, 1: many, 2: one alone
    [2, 360, 1048, 0.6, 1.0], [2, 376, 1062, 0.92, 1.0], [2, 396, 1058, 0.62, 1.0], [2, 424, 1066, 0.7, 1.0], [2, 440, 1092, 0.5, 1.0], [2, 312, 1050, 0.52, 1.95], [2, 352, 916, 0.55, 1.5], [2, 549, 928, 0.74], [2, 563, 934, 0.5], [2, 580, 912, 0.86], [2, 612, 910, 0.52], [0, 872, 848, 1.0], [2, 852, 846, 0.6], [2, 900, 846, 0.6], [2, 962, 838, 0.8], [0, 985, 846, 1.1], [2, 1008, 842, 0.7], [0, 1255, 815, 1.2], [2, 1236, 818, 0.7], [2, 1278, 815, 0.6],
    [2, 1965, 1232, 0.62, 1.5], [2, 1925, 1236, 0.3, 1.5], [2, 903, 1372, 0.62], [2, 886, 1330, 0.6], [2, 926, 1318, 0.8], [2, 1250, 1350, 0.56], [2, 1318, 1374, 0.56], [2, 1160, 1345, 0.6], [2, 1200, 1338, 0.5], [2, 1855, 1334, 0.72], [2, 1908, 1336, 0.72], [2, 1718, 1352, 0.6], [2, 1826, 1340, 0.36],
    [2, 1888, 880, 0.6], [2, 1912, 884, 0.8], [2, 1932, 878, 0.6], [2, 2158, 970, 0.6], [2, 2183, 975, 0.45], [2, 2212, 960, 0.82], [2, 2226, 990, 0.8], [2, 2200, 982, 0.4], [2, 2295, 1015, 0.86], [2, 2322, 1025, 0.7], [2, 2275, 884, 0.8, 1.86], [2, 2313, 893, 1.0, 1.86], [2, 2284, 898, 0.45, 1.86], [2, 2298, 902, 0.45, 1.86], [2, 2366, 928, 0.7, 1.86], [2, 2386, 920, 0.6, 1.86], [2, 2384, 940, 0.55, 1.86], [2, 2360, 1104, 0.95, 1.98], [2, 2386, 1128, 0.6, 1.98], [2, 2424, 1122, 0.75, 1.98], [2, 2212, 1180, 0.42, 1.55], [2, 2248, 1176, 0.44, 1.55], [2, 2262, 1170, 0.48, 1.55], [2, 2292, 1168, 0.7, 1.55], [2, 2183, 1184, 0.4, 1.55], [2, 2550, 1216, 0.95, 1.5], [2, 2570, 1236, 0.6, 1.5], [2, 2536, 1244, 0.4, 1.5],
    [2, 446, 942, 0.72], [2, 470, 950, 0.55], [2, 499, 948, 0.6], [2, 474, 870, 1.25, 2.02], [2, 446, 872, 0.85, 2.02], [2, 498, 868, 0.8, 2.02], [2, 520, 862, 1.2, 2.02], [2, 424, 878, 0.7, 2.02], [2, 478, 1172, 0.92], [2, 515, 1186, 0.85], [2, 536, 1178, 0.4], [2, 294, 1300, 0.7], [2, 327, 1282, 0.95], [2, 374, 1272, 0.5], [2, 333, 1298, 0.36], [2, 286, 1140, 0.62, 1.55], [2, 28, 918, 0.95, 0.56], [2, 54, 920, 0.75, 0.56], [2, 162, 902, 0.7, 0.56], [2, 190, 900, 0.5, 0.56], [2, 247, 886, 0.7, 0.56], [2, 268, 880, 0.8, 0.56], [2, 288, 882, 0.45, 0.56], [2, 298, 872, 1.15, 0.56], [2, 1190, 1246, 0.5, 1.55], [2, 1168, 1250, 0.62, 1.55], [2, 2288, 1160, 0.66, 0.4], [2, 2205, 1172, 0.5, 0.3], [2, 2178, 1182, 0.5, 0.3], [2, 2100, 1196, 0.4, 1.3],
    // on the pedestals, the ledges and the steps
    
    [2, 872, 800, 0.8, 1.5], [2, 893, 798, 0.55, 1.5], [2, 912, 796, 1.0, 1.5], [2, 935, 793, 0.7, 1.5], [2, 952, 791, 0.5, 1.5], [2, 975, 788, 0.9, 1.5], [2, 1000, 786, 0.55, 1.5], [2, 820, 806, 0.6, 1.5], [2, 147, 313, 0.55, 0, 39.3], [2, 193, 318, 1.15, 0, 39.3], [2, 226, 326, 0.55, 0, 39.3], [0, 1030, 738, 1.1, 2.04], [0, 1110, 730, 1.2, 2.04], [0, 1150, 728, 1.0, 2.04], [0, 760, 746, 1.2, 1.4], [0, 1240, 470, 1.2, 0, 61],
    [0, 1372, 772, 1.5, UP], [2, 1448, 774, 0.92, UP], [2, 1470, 782, 1.04, UP], [2, 1488, 790, 0.8, UP], [2, 1506, 794, 0.96, UP], [2, 1430, 780, 0.8, UP], [2, 1462, 794, 0.64, UP], [2, 1526, 800, 0.72, UP], [2, 1762, 802, 0.92, UP], [2, 1782, 806, 0.8, UP], [2, 1796, 796, 1.2, UP], [2, 1812, 806, 0.96, UP], [2, 1830, 800, 0.8, UP], [2, 1846, 806, 1.04, UP], [2, 1400, 800, 0.64, UP], [2, 1748, 812, 0.48, UP], [2, 1440, 796, 0.6, UP], [2, 1478, 800, 0.5, UP], [2, 1516, 786, 0.55, UP], [2, 1808, 794, 0.6, UP], [2, 1836, 812, 0.5, UP], [2, 1390, 790, 0.5, UP], [0, 1005, 428, 1.0, 0, 54], [2, 2412, 266, 0.7, 0, 29.8], [2, 2428, 262, 0.95, 0, 29.9], [2, 2442, 262, 1.2, 0, 29.9]]);
  flow([['H', 1190, 1250, 1.2, 1.5, 'r', 0, 0.3], ['H', 1955, 1250, 0.6, 1.5, 'r', 0, 0.3], ['H', 1765, 1264, 0.5, 1.5, 'r', 0, 0.3], ['H', 2250, 1184, 1.3, 1.5, 'r', 0, 0.3],
    ['H', 275, 1140, 0.72, 1.5, 'r', 0, 0.3], ['H', 322, 1054, 0.72, 1.5, 'r', 0, 0.3], ['H', 365, 920, 0.74, 1.5, 'r', 0, 0.3], ['H', 575, 834, 0.7, 1.5, 'r', 0, 0.3], ['H', 775, 780, 0.8, 1.5, 'r', 0, 0.3], ['H', 700, 795, 0.62, 1.5, 'r', 0, 0.3],
    // the ledge on the left, and what was poured over the pedestals and has run out over the floor
    ['H', 120, 925, 2.3, 0.5, 0.45], ['H', 262, 892, 1.25, 0.5, 0.45], ['P', 494, 962, 1.0, 0, 0.4], ['P', 432, 1200, 0.86, 0, 1.25], ['P', 925, 846, 0.88, 0, 0.05], ['S', 852, 846, 0.8, 0, 0.3], ['P', 2282, 992, 0.92, 0, -1.0], ['S', 2368, 1036, 0.92, 0, -1.1], ['P', 2376, 1268, 1.0, 0, -0.25], ['P', 2322, 1226, 0.98, 0, -1.0],
    ['P', 1250, 822, 0.6, 0, 0.35], ['H', 1632, 806, 0.62, UP, 0.46], ['H', 1650, 822, 0.5, 1.2, 0.46], ['H', 1905, 822, 0.6, UP, 0.6], ['H', 2500, 1232, 1.35, 1.46, 0.08], ['H', 2570, 1230, 1.55, 1.46, 0.08], ['H', 2535, 1236, 1.7, 1.46, 0.08, 0, -0.06, -0.3], ['H', 2462, 1240, 1.2, 1.46, -0.9],
    ['H', 182, 322, 1.35, 0, 0.75, 39.2], ['H', 172, 408, 1.4, 0, 0.75, 39.5], ['H', 1000, 410, 1.0, 0, 0.8, 53.2], ['H', 1105, 742, 1.2, 2.04, 0.4], ['i', 1115, 430, 0.8, 0, 0.8, 57.6], ['H', 2425, 262, 0.8, 0, -0.42, 28.7], ['H', 2424, 384, 0.7, 0, -0.42, 28.5], ['i', 2318, 376, 0.8, 0, -1.2, 40], ['H', 762, 750, 0.9, 1.4, 0.4]]);
  for (const [u, v, d, w, h] of [[1345, 585, 66, 7.8, 11.2], [2010, 600, 66, 8.4, 12]]) { const [x, z] = at.away(u, d); c.add(plume(x, at.height(x, z, v), z, w, h, u)); }
  c.add(torn(at, [[1690, 330, 118, 24, 15, 0], [2130, 360, 120, 20, 13, 1], [1480, 610, 117, 22, 13, 2], [2070, 585, 116, 21, 14, 3], [1890, 480, 121, 22, 11, 1], [560, 470, 118, 18, 11, 2], [1580, 90, 119, 24, 13, 3], [60, 280, 118, 34, 17, 2], [650, 660, 119, 30, 13, 1], [250, 690, 119, 34, 13, 3], [1700, 690, 119, 36, 13, 0], [2160, 640, 120, 26, 12, 2]]));
  for (const [x, z, a, k, y] of [[...F(1398, 790, UP), 0.2, 0.6, UP], [...F(1850, 812, UP), 0.6, 0.6, UP]]) c.put('hallSnuffSheet', x, z, a, k, y);
  c.add(tapers(c.w, wicks));
  { const m = masonry(stones); c.add(m); c.add(shards(F, flagstones())); }
  // the light of them on the stone
  for (const [u, v, d, y, power] of [[470, 0, 38.6, 3.2, 2.2], [470, 0, 39, 7.2, 1.0], [900, 0, 48.6, 3, 2.0], [940, 0, 49.4, 7, 0.9], [90, 0, 37.4, 2, 1.2], [280, 0, 40, 2, 1.2], [2300, 0, 30.6, 4, 2.0], [2400, 0, 24.0, 4, 3.4], [2400, 0, 24.0, 8, 1.6], [1650, 0, 47.6, 3.4, 1.6], [1490, 0, 50, 3.4, 1.2], [1810, 0, 48.6, 3.4, 1.2]]) { const [x, z] = at.away(u, d); c.lamp(x, y, z, power); }

  for (const [u, d, y, s] of [[452, 38.9, 5, 3.6], [398, 38.6, 9, 2.2], [345, 40, 5, 1.6], [10, 38.2, 8, 2], [205, 38, 8.6, 1.8], [255, 38.6, 4.5, 1.2], [80, 36.8, 2, 1.6], [925, 48.8, 5, 3.4], [868, 49, 8, 2.2], [1190, 56.5, 5, 1.8], [2325, 29.8, 5, 8], [2352, 29.4, 9, 4], [2345, 29.2, 3, 2.4], [2395, 28.6, 5.4, 6], [2412, 23.9, 4.6, 11], [2440, 23.2, 2.4, 6], [2405, 24.4, 7.4, 6], [2560, 19.6, 3.4, 3], [2330, 30, 7, 4]]) glow(u, d, y, s); for (const [u, v] of [[1180, 1370], [1280, 1385], [1870, 1360], [1740, 1375], [900, 1370], [2240, 1225], [320, 1290], [500, 1180]]) { const [x, z] = F(u, v); felt.push([x, 0.9, z, 0.8]); } for (const [q, y] of [[count, 0], [weigh, 0], [mould, DOWN], [land, 0]]) for (const [a, b] of [[0, 0], [4, 3], [-4, 3], [3, -4], [-3, -4]]) felt.push([q.x + a, y + 2.2, q.z + b, 0.9]);
  for (const [s, b, y, k] of [[-4.0, 3.6, 5.6, 2.6], [5.8, 3.6, 5.6, 2.6], [0.9, 3.2, 12.6, 1.8], [0.9, 2.9, 4.4, 1.2], [8, 3.8, 5, 1.8], [-6.4, 4.2, 5, 1.6], [0.9, 1.6, 17.6, 0.8]]) felt.push([face(s, b)[0], y, face(s, b)[1], k]);

  /* ---------- behind the press: what the wheel is turned with, and what is pressed ---------- */
  c.base = UP; for (const [s, b] of [[-5.4, 12.4], [7.6, 13.4]]) { c.put('lampCandelabra', ...face(s, b), 0, 1.25); c.solid(...face(s, b), 0.45); } c.put('hallTub', ...face(-2.9, 13.1), 0.3, 0.95); c.solid(...face(-2.9, 13.1), 1.3); c.put('hallAltar', ...face(1.4, 13.9), yaw + PI, 1.05); c.solid(...face(1.4, 13.9), 1.2); for (const [s, b, k] of [[8.6, 13.0, 1.2], [9.6, 12.4, 1]]) { c.put('hallBarrel', ...face(s, b), s, k); c.solid(...face(s, b), 0.6); } c.base = 0;
  heaps([]); for (const [s, b, k] of [[-7.8, 11, 1.3], [-4, 13.4, 1.1], [2.6, 13.8, 1.2], [6.8, 13.9, 1.3], [-8.6, 6.6, 1.1]]) c.put('hallWickCandles', ...face(s, b), s, k, UP); for (const [s, b, a] of [[-4, 14.3, 0], [4.6, 14.4, 0], [13, 6.6, H]]) c.put('hallVigilWax', ...face(s, b), yaw + PI + a, 0.8, UP + 1.5);

  /* ---------- the landing ---------- */
  c.medal(land.x, land.z, 3.6, 'seals'); for (const [a, b] of [[-5.2, 4.9], [5.2, 4.9]]) { c.put('hallLantern', ...Lc(a, b), 0, 1.05); c.solid(...Lc(a, b), 0.45); } { const q = Lc(-2.6, -5.4), r = Lc(2.6, -5.4); for (const w of [q, r]) { c.put('lampCandelabra', ...w, 0, 1.2); c.solid(...w, 0.4); } }

  /* ---------- the counting house: ledgers to the roof, and the desk where it is all written down ---------- */
  { const L = turned(count, 143.1), t = (143.1 * PI) / 180, desk = (s, b) => { c.put('hallTable', ...L(s * 6, b), t + H * s, 1.15); for (const q of [-0.9, 0.9]) c.solid(...L(s * 6, b + q), 0.8); for (let i = 0; i < 9; i++) { const [x, z] = L(s * 6 + R(-0.35, 0.35), b + R(-1.2, 1.2)), n = 0.06 + 0.05 * (i % 4); c.kit.add(cyl(0.07, 0.07, n * 2, 10), BRASS, { p: [x, 0.96 + n, z] }); } };
    c.medal(...L(0, -2.6), 3.6, 'runes'); desk(-1, -4.6); desk(-1, 0.2); desk(1, -6.6); // the way in is on the other side of that
    c.put('hallDais', ...L(0, 5.2), t, 0.72); c.base = 0.576; c.put('hallAltar', ...L(0, 5.6), t + PI, 1.05); c.base = 0; c.solid(...L(0, 5.2), 3.2, 3);
    for (const s of SIDES) { c.put('lampCandelabra', ...L(s * 3.9, 7.4), 0, 1.35); c.solid(...L(s * 3.9, 7.4), 0.45); for (let i = 0; i < 3; i++) c.put('hallBarrel', ...L(s * (7.9 - 0.4 * (i % 2)), 6.4 + i * 0.95 - (i === 2 ? 0.5 : 0)), R(TAU), 1.1); c.solid(...L(s * 7.8, 7.2), 1.3); c.heap(...L(s * 3.4, 3.4), 1.2); } }

  // what has been counted, in heaps on the floor and piles on the desk, and the small scales over it
  { const L = turned(count, 143.1), q = rng(12); for (const [a, b, n, r] of [[-3.2, 9.0, 40, 0.9], [3.3, 9.0, 34, 0.9], [-7.7, -7.2, 26, 0.8], [7.8, -4.6, 26, 0.7]]) { for (let i = 0; i < n; i++) { const m = q(TAU), d = r * sqrt(q()), h = (1 - d / r) * 0.9 * r + 0.06, [x, z] = L(a + sin(m) * d, b + cos(m) * d); c.kit.add(cyl(0.1, 0.1, h, 9), GOLD, { p: [x, h / 2, z], r: [q(-0.08, 0.08), 0, q(-0.08, 0.08)] }); } c.solid(...L(a, b), r); }
    const [x, z] = L(0, 3.9), t = (143.1 * PI) / 180, y = 0.576; c.kit.add(cyl(0.36, 0.5, 0.3, 20), GOLD, { p: [x, y + 0.15, z] }); c.kit.add(cyl(0.08, 0.13, 3, 14), GOLD, { p: [x, y + 1.6, z] }); c.kit.add(box(2.9, 0.13, 0.1), GOLD, { p: [x, y + 3, z], r: [0, t, 0] }); for (const s of SIDES) { const X = x + cos(t) * 1.4 * s, Z = z - sin(t) * 1.4 * s; for (let i = 0; i < 3; i++) c.slack([X, y + 2.96, Z], [X + sin(i * 2.1) * 0.5, y + 1.5, Z + cos(i * 2.1) * 0.5], 0, 0.035); c.kit.add(cyl(0.6, 0.4, 0.14, 20), GOLD, { p: [X, y + 1.45, Z] }); } }

  /* ---------- the weighing hall: a balance as high as a house ---------- */
  { const L = turned(weigh, 53.1), t = (53.1 * PI) / 180; balance(c, L, t); c.medal(...L(0, 3.6), 3.4, 'seals'); for (const [a, b] of [[7, -7.4], [7, 7.4], [-7.6, -7.6]]) { c.put('lampCandelabra', ...L(a, b), 0, 1.3); c.solid(...L(a, b), 0.4); } for (const [a, b, k] of [[4.8, -8.2, 1], [-3.2, -8.4, 1.1], [3.6, 8.3, 1.1], [-4.6, 8.4, 1]]) { c.put('hallBarrel', ...L(a, b), R(TAU), 1.15 * k); c.put('hallBarrel', ...L(a + 1.05, b + 0.2), R(TAU), k); c.solid(...L(a + 0.5, b), 1.1); } }

  /* ---------- the mould cellar, below the counting house ---------- */
  { const L = turned(mould, 143.1), t = (143.1 * PI) / 180; c.base = DOWN; c.cauldron(...L(0, -5.6), 1.25); c.medal(...L(0, 3.4), 3.4, 'runes');
    for (const s of SIDES) { for (const b of [-6.4, -2, 2.6]) { c.put(b === -2 ? 'hallTable' : 'hallMould', ...L(s * 6.6, b), t + H * s, 1.15); for (const q of [-0.8, 0.8]) c.solid(...L(s * 6.6, b + q), 0.8); } c.put('hallTub', ...L(s * 3.6, -8), 0, 1); c.solid(...L(s * 3.6, -8), 1.3); c.put('hallDip', ...L(s * 7.4, 7), t - 0.5 * s, 1.15); c.solid(...L(s * 7.4, 7), 1.1); c.put('lampCandelabra', ...L(s * 3.9, -3), 0, 1.2); c.solid(...L(s * 3.9, -3), 0.4); c.heap(...L(s * 5, 5.4), 1.1); c.put('hallBarrel', ...L(s * 8.2, 0.4), 0, 1.1); }
    c.base = 0; }
}

// a basket of iron bars on four bent legs, and the fire in it
function basket(c, x, z, k) {
  const y = c.base, iron = [0x1c1512, 0x7a5a42], add = (g, p, r = [0, 0, 0]) => c.kit.add(g, iron, { p: [x + p[0] * k, y + p[1] * k, z + p[2] * k], r }), bar = (a, b, w) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = hypot(...d), q = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(...d).normalize())); add(cyl(w * k, w * k, L * k, 6), a.map((v, i) => v + d[i] / 2), [q.x, q.y, q.z]); };
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + 0.2, s = sin(a), o = cos(a); bar([s * 0.62, 0.42, o * 0.62], [s * 0.86, 1.0, o * 0.86], 0.05); bar([s * 0.86, 1.0, o * 0.86], [s * 0.93, 1.42, o * 0.93], 0.05); if (!(i % 3)) { bar([s * 0.93, 1.4, o * 0.93], [s * 1.12, 1.8, o * 1.12], 0.055); bar([s * 1.02, 0, o * 1.02], [s * 0.72, 0.24, o * 0.72], 0.075); bar([s * 0.72, 0.22, o * 0.72], [s * 0.56, 0.48, o * 0.56], 0.075); } }
  for (const [r, h] of [[0.86, 1.0], [0.72, 0.68], [0.93, 1.38]]) add(new T.TorusGeometry(r * k, 0.05 * k, 6, 26), [0, h, 0], [H, 0, 0]); add(cyl(0.7 * k, 0.5 * k, 0.16 * k, 16), [0, 0.44, 0]);
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.12 + 0.05 * i; c.kit.add(box(0.3, 0.2, 0.26), [0xff7a20, 0xffb050], { p: [x + sin(a) * r * k, y + 0.62 + 0.05 * (i % 3), z + cos(a) * r * k], r: [i, a, 0] }); }
  for (const [a, b, h, s] of [[0, 0, 0.95, 1.55], [-0.35, 0.2, 0.8, 1.1], [0.34, 0.15, 0.8, 1.15]]) (c.w.flames ??= []).push([x + a * k, y + h * k, z + b * k, s * k]);
  c.halo(x, 1.6 * k, z, 5.5 * k, 0xffa552); c.lamp(x, 1.7 * k, z + 0.4, 1.1, 0xffa95c); c.lamp(x + 0.3, 0.8, z + 1.9, 0.8, 0xffa95c);
}

// A bronze balance: what is owed on the one pan, what has been paid on the other
const GOLD = [0x2a2112, 0xa08548];
function balance(c, L, t) {
  const [x, z] = L(0, -4.7), top = 8.6, tilt = 0.13, arm = 5.2, G = [], cast = (g, p, r) => { g = g.index ? g.toNonIndexed() : g; G.push(g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), new T.Vector3(1, 1, 1)))); }, add = (g, a, y, b, r = [0, t, 0]) => { const [p, q] = L(a, b - 4.7); cast(g, [p, y, q], r); };
  c.put('hallDais', x, z, 0, 0.8); c.solid(x, z, 1.6, 8); add(cyl(0.7, 1.0, 1.4, 28), 0, 1.2, 0); add(cyl(0.3, 0.42, top - 1.6, 28), 0, top / 2 + 0.8, 0); for (const y of [2.1, 4.8, 7.4]) add(cyl(0.56, 0.56, 0.24, 28), 0, y, 0); add(new T.SphereGeometry(0.62, 24, 14), 0, top, 0);
  { const [p, q] = L(0, -4.7); const e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), t).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), tilt))); cast(box(2 * arm + 0.6, 0.5, 0.34), [p, top, q], [e.x, e.y, e.z]); for (let i = -4; i <= 4; i++) if (i) cast(box(0.16, 0.62, 0.42), [p + cos(t) * i * 1.2, top + i * 1.2 * sin(tilt), q - sin(t) * i * 1.2], [e.x, e.y, e.z]); }
  for (const s of SIDES) { // the beam lies across the hall
    const u = [cos(t), -sin(t)], X = x + u[0] * arm * s * cos(tilt), Z = z + u[1] * arm * s * cos(tilt), Y = top + s * arm * sin(tilt), y = Y - 5.6; for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.4; c.slack([X, Y, Z], [X + sin(a) * 1.5, y, Z + cos(a) * 1.5], 0, 0.09); }
    cast(cyl(1.75, 1.2, 0.34, 26), [X, y, Z], [0, 0, 0]); cast(cyl(1.84, 1.84, 0.12, 26), [X, y + 0.18, Z], [0, 0, 0]); c.solid(X, Z, 1.9);
    if (s < 0) { c.put('hallHeapBig', X, Z, 0.4, 1.3, y + 0.24); c.put('hallHeap', X + 0.8, Z - 0.5, 1.2, 1.2, y + 0.24); c.put('hallRun', X + 0.2, Z + 1.5, 0, 0.8, y + 0.24); c.lamp(X, y + 0.8, Z + 1, 1.2); } else for (const [a, b, r, h] of [[0, 0, 0.62, 0.9], [0.95, 0.3, 0.36, 0.56], [-0.8, 0.6, 0.42, 0.62], [-0.2, -0.95, 0.34, 0.5]]) { c.kit.add(cyl(r * 0.86, r, h, 14), [0x1a1a1c, 0x6d655c], { p: [X + a, y + 0.24 + h / 2, Z + b] }); c.kit.add(cyl(r * 0.2, r * 0.3, 0.2, 10), [0x1a1a1c, 0x6d655c], { p: [X + a, y + 0.34 + h, Z + b] }); }
  }
  const g = new T.BufferGeometry(); for (const n of ['position', 'normal', 'uv']) g.setAttribute(n, new T.Float32BufferAttribute(G.flatMap((q) => Array.from(q.attributes[n].array)), n === 'uv' ? 2 : 3)); g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(0.5), 3));
  const m = pbr({ vertexColors: true }, 'metal'), o = new T.Mesh(g, m); m.userData.toned = true; o.name = 'balance'; o.castShadow = o.receiveShadow = true; c.add(o);
}
