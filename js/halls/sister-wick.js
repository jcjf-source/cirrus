// The winding house: a winch as high as a house in the breach of a round hall, a gallery on either hand, and the tower of candles in the
// broken arch beside it. Everything the painting shows stands where a pixel of it says (concept-art/.../04_sister_wick_court.jpg).
import { H, SIDES, ASH, PALE } from '../hall_mason.js';
import { T, TAU, rng } from '../gfx.js';
import { paint, stone } from '../terrace_parts.js';
import { worn, lit, slabs } from '../hall_floor.js';
import { NOISE } from '../fxkit.js';

const { sin, cos, abs, hypot, atan2, PI, max, min, round } = Math;
const UP = 3.1, DOWN = -0.65; // the galleries, and the landing three steps under the court
const WAY = [-0.8, 0.6]; // down to the landing
const RAIL = 1.27; // how much larger than life its balustrades are
// the corners of the court: a post stands on each of them
const COURT = [[-1, 18.55], [5.8, 18.05], [11.6, 15.6], [16.1, 12.2], [19.7, 6.9], [21.4, 1.6], [21.4, -8.1], [18.3, -12.6], [10.7, -20], [-1.96, -20], [-21.4, -7.8], [-21.4, 1.8], [-17.9, 9.4], [-14.2, 13.1], [-7.3, 17.1]];
const GAP = [2.4, 18.3]; // where the front of the floor has broken away
const sides = (Q) => Q.map(([x, z], i) => { const [u, v] = Q[(i + 1) % Q.length], l = hypot(u - x, v - z), n = [-(v - z) / l, (u - x) / l]; return [(atan2(n[0], n[1]) * 180) / PI, n[0] * x + n[1] * z]; });
// her winch: the middle of its frame, and how it is turned
const WINCH = { x: -10.75, z: -15.9, yaw: 0.56 };
const onWinch = (a, b) => [WINCH.x + a * cos(WINCH.yaw) + b * sin(WINCH.yaw), WINCH.z - a * sin(WINCH.yaw) + b * cos(WINCH.yaw)];
// the great shafts of the hall, from the west gallery round the back to the east
const W1 = [-36.3, 1.0], W2 = [-36.6, -11.1], W3 = [-31.1, -21.9], N1 = [-1.1, -30.3], N2 = [10.1, -28.3], E3 = [37.2, -18.3], E2 = [40.1, -6.7], E1 = [38.6, 4.7];

export function plan(o) {
  const foot = o.rect('The stair foot', -26.3, 26.6, 13, 14, 2, { y: DOWN, turn: 36.87 });
  const court = o.poly('Sister Wick', 0, 0, sides(COURT), { boss: true, enter: [0, 7] });
  const west = o.rect('The rope gallery', -39.8, -11.9, 24.4, 30.4, 0, { y: UP }), east = o.poly('The wick gallery', 40.8, -11.2, sides([[27.6, 3.3], [52, 3.3], [52, -28.6], [35, -21.4], [27.6, -8.4]].map(([x, z]) => [x - 40.8, z + 11.2])), { y: UP });
  o.path(court, west, 4.4, { from: { x: 0, z: -2.9 }, to: { x: -40, z: -2.9 }, lead: 0 });
  o.path(court, east, 4.4, { from: { x: 0, z: -3.3 }, to: { x: 40, z: -3.3 }, lead: 0 });
  const loft = o.rect('The winding loft', 5, -34, 15.6, 15.6, 0, { y: UP });
  o.path(court, loft, 3.6, { from: { x: 6.2, z: 0 }, to: { x: 6.2, z: -34 }, lead: 0 });
  o.path(court, foot, 3.7, { from: { x: 3.3 - 8, z: 4.4 + 6 }, to: { x: -26.3 + 0.24, z: 26.6 }, lead: 0 });
  const yard = o.rect('The rope yard', -48, 42.9, 20, 17, 3, { y: DOWN, turn: 36.87 });
  o.path(foot, yard, 3.7);
  o.start = court;
  o.view = { room: court, clear: 11.6, pitch: 0.4, radius: 24, tone: { expo: 0.985 }, shot: { yh: 560, f: 1235, h: 9.6, at: [1288, 912] } };
}

/* ---------- the great wheel let into the floor ---------- */
const WHEEL = { r: 13.5, z: -1.05 };
let wheel;
function wheelStone() {
  if (wheel) return wheel;
  const S = 2048, M = S / 2 / WHEEL.r, R = rng(404), c = paint(S); c.translate(S / 2, S / 2); c.scale(M, M);
  const ring = (r, z = 0) => { c.beginPath(); c.arc(0, z - (r > 9 ? 0 : WHEEL.z), r, 0, TAU); }, grey = (k) => { const v = R(-7, 7); return `rgb(${(141 * k + v) | 0},${(132 * k + v) | 0},${(120 * k + v * 0.8) | 0})`; };
  c.fillStyle = '#3a3027'; ring(13.3); c.fill();
  // courses of worn wedges. off: how far their middle lies from that of the outer band
  const course = (r0, r1, n, tone = 1, off = 0) => { let a = R(TAU); const end = a + TAU, w0 = TAU / n;
    const one = (q0, q1, a, b) => { const m = max(3, round(((b - a) * q1) / 0.22)), E = [], g = R(0.008, 0.022), at = (q, t) => E.push([cos(t) * q, off + sin(t) * q]); for (let i = 0; i <= m; i++) at(q1 - g * R(0.5, 1.5), a + g / q1 + ((b - a - (2 * g) / q1) * i) / m); at((q0 + q1) / 2, b - (g * R(0.4, 1.4)) / q1); for (let i = m; i >= 0; i--) at(q0 + g * R(0.5, 1.5), a + g / max(q0, 0.3) + ((b - a - (2 * g) / max(q0, 0.3)) * i) / m); at((q0 + q1) / 2, a + (g * R(0.4, 1.4)) / q1);
      c.beginPath(); E.forEach((e) => c.lineTo(...e)); c.closePath(); const k = tone * R(0.74, 0.96), h = R(-0.06, 0.04), v = R(-5, 5); c.fillStyle = `rgb(${(141 * k * (1 + h * 0.6) + v) | 0},${(130 * k + v) | 0},${(117 * k * (1 - h * 1.4) + v) | 0})`; c.fill(); worn(c, E, R, 1, 0.16); };
    while (a < end - 1e-3) { let w = w0 * R(0.55, 1.5); if (end - a - w < w0 * 0.6) w = end - a; if (r1 - r0 > 0.7 && R() < 0.3) { const q = r0 + (r1 - r0) * R(0.4, 0.6); one(r0, q, a, a + w); one(q, r1, a, a + w); } else one(r0, r1, a, a + w); a += w; } };
  course(12.62, 13.3, 44, 0.94); { const o = -WHEEL.z, mid = (t) => o * (1 - t); [[7.45, 8.75, 28], [8.75, 10.05, 32], [10.05, 11.4, 37]].map(([a, b, n], i) => () => { const m = mid((i + 0.5) / 3); c.fillStyle = '#3a3027'; c.beginPath(); c.arc(0, m, b + 0.03, 0, TAU); c.fill(); course(a - 0.34, b, n, 1, m); }).reverse().forEach((f) => f()); }
  const o = -WHEEL.z; for (const [a, b, n] of [[4.05, 5.4, 16], [5.4, 6.95, 21]]) course(a, b, n, 1, o); for (const [r1, col] of [[3.55, '#655a4c'], [2.3, '#574c40']]) { c.fillStyle = col; c.beginPath(); c.arc(0, o, r1, 0, TAU); c.fill(); } c.fillStyle = '#5c5040'; c.beginPath(); c.arc(0, o, 1.1, 0, TAU); c.fill();
  const gold = (r, z, w = 0.06) => { c.lineWidth = w * 2; c.strokeStyle = 'rgba(18,13,10,.7)'; c.beginPath(); c.arc(0, z, r, 0, TAU); c.stroke(); for (let a = 0; a < TAU; ) { const b = a + R(0.05, 0.5) / max(1, r * 0.4); c.lineWidth = w * R(0.75, 1.2); c.strokeStyle = `rgba(${R() < 0.5 ? '232,188,118' : '204,162,98'},${R() < 0.1 ? 0.15 : R(0.55, 0.95)})`; c.beginPath(); c.arc(0, z, r, a, b); c.stroke(); a = b; } };
  const band = (r0, r1, z, n, scroll) => { c.fillStyle = r1 < 5 ? '#615647' : '#5c5143'; c.beginPath(); c.arc(0, z, r1, 0, TAU); c.arc(0, z, r0, TAU, 0, true); c.fill(); const m = (r0 + r1) / 2, h = (r1 - r0) * 0.36; for (const [col, w] of [['rgba(20,14,10,.75)', 0.075], ['rgba(208,170,112,.72)', 0.034]]) { c.strokeStyle = col; c.lineWidth = w; for (let i = 0; i < n; i++) { c.save(); c.translate(0, z); c.rotate((i / n) * TAU); c.translate(m, 0); c.beginPath(); if (scroll && r1 > 5) { if (i % 2) { c.arc(0, 0, h * 0.86, 0, TAU); c.moveTo(-h * 0.5, 0); c.lineTo(h * 0.5, 0); c.moveTo(0, -h * 0.5); c.lineTo(0, h * 0.5); } else { const q = (m * TAU) / n * 0.62; c.moveTo(0, -q); c.quadraticCurveTo(h * 1.1, 0, 0, q); c.quadraticCurveTo(-h * 1.1, 0, 0, -q); } } else if (scroll) { const q = (m * TAU) / n / 2, s = i % 2 ? 1 : -1; c.moveTo(-h * s, -q); c.bezierCurveTo(-h * s, 0, h * s, 0, h * s, q); c.moveTo(h * 0.55, 0); c.arc(0, 0, h * 0.55, 0, TAU); } else { c.moveTo(-h, -h * 0.4); c.lineTo(h, 0); c.lineTo(-h, h * 0.4); if (i % 3) c.moveTo(h, -h * 0.5), c.lineTo(h * 0.2, h * 0.5); } c.stroke(); c.restore(); } } gold(r0, z); gold(r1, z); };
  band(11.5, 12.58, 0, 128, true); band(6.98, 7.4, o, 90, false); band(3.55, 4.05, o, 60, false); band(2.05, 2.6, o, 40, false); gold(1.2, o, 0.05); gold(0.45, o, 0.04); for (const r of [3.15]) gold(r, o, 0.03); for (const [r0, r1, n] of [[0.5, 0.95, 16], [1.35, 1.9, 26], [2.87, 3.13, 52]]) { c.lineWidth = 0.03; c.strokeStyle = 'rgba(166,134,86,.7)'; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, b = a + R(-0.4, 0.9) * (TAU / n); c.beginPath(); c.moveTo(cos(a) * r0, o + sin(a) * r0); c.quadraticCurveTo(cos(b) * (r0 + r1) / 2, o + sin(b) * (r0 + r1) / 2, cos(a + 0.4 * TAU / n) * r1, o + sin(a + 0.4 * TAU / n) * r1); c.stroke(); } }
  c.save(); c.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 420; i++) { const x = R(-13, 13), z = R(-13, 13), r = R(0.3, 2.2), dark = R() < 0.66, g = c.createRadialGradient(x, z, 0, x, z, r); g.addColorStop(0, dark ? `rgba(18,13,10,${R(0.04, 0.14)})` : `rgba(196,172,136,${R(0.03, 0.09)})`); g.addColorStop(1, 'rgba(18,13,10,0)'); c.fillStyle = g; c.fillRect(x - r, z - r, 2 * r, 2 * r); } for (let i = 0; i < 15000; i++) { c.fillStyle = R() < 0.6 ? `rgba(22,17,13,${R(0.06, 0.25)})` : `rgba(205,186,154,${R(0.03, 0.12)})`; c.fillRect(R(-13, 13), R(-13, 13), R(0.015, 0.05), 0.03); } c.restore();
  wheel = lit(stone(c, 1.8, true), 'hall rings'); wheel.userData.keep = true; wheel.roughness = 0.44; wheel.color.setRGB(1.42, 1.31, 1.19); return wheel;
}
// Her paving: small worn slabs in crooked courses, all of one brown, wet in places. It repeats every fifteen metres, as the paving of the other halls
let yard;
function yardStone() {
  if (yard) return yard;
  const S = 2048, M = S / 15, R = rng(5151), c = paint(S), w1 = TAU / S, bend = (x, y) => [x + 7 * sin(y * w1 * 3 + 1) + 3 * sin(x * w1 * 7 + y * w1 * 4), y + 6 * sin(x * w1 * 2 + 0.6) + 3 * sin(x * w1 * 5 + y * w1 * 3 + 2)];
  c.fillStyle = '#241e19'; c.fillRect(0, 0, S, S); const all = (f, B) => { for (const u of [-S, 0, S]) for (const v of [-S, 0, S]) { if (B && (B[0] + u > S || B[2] + u < 0 || B[1] + v > S || B[3] + v < 0)) continue; c.save(); c.translate(u, v); f(); c.restore(); } };
  const flag = (x, y, w, h) => {
    const g = R(1.8, 4.2), j = () => R(-2.2, 2.2), P = [], n = 7, m = 0.16 * min(w, h), chip = R() < 0.1 ? R(4) | 0 : -1;
    [[x + g, y + g, x + w - g, y + g], [x + w - g, y + g, x + w - g, y + h - g], [x + w - g, y + h - g, x + g, y + h - g], [x + g, y + h - g, x + g, y + g]].forEach(([X, Y, U, V], e) => { for (let i = 0; i < n; i++) { let q = [X + ((U - X) * i) / n, Y + ((V - Y) * i) / n]; if (!i) q = [q[0] + (e === 0 || e === 3 ? 1 : -1) * R(0, 1.6), q[1] + (e < 2 ? 1 : -1) * R(0, 1.6)]; if (!i && e === chip) q = [q[0] + (e === 0 || e === 3 ? m : -m), q[1] + (e < 2 ? m : -m)]; const [a, b] = bend(...q); P.push([a + j(), b + j()]); } });
    const k = R(0.8, 1.08), hue = R(-0.05, 0.04), t = R(-5, 5), cracks = R() < 0.32 ? [[R(0.2, 0.8), R(0.2, 0.8)], ...(R() < 0.4 ? [[R(0.2, 0.8), R(0.2, 0.8)]] : [])] : [], spots = Array.from({ length: 5 }, () => [x + R(w), y + R(h), R(0.15, 0.5) * min(w, h), R() < 0.6, R(0.05, 0.16)]), seed = R(1e6) | 0;
    all(() => { const Q = rng(seed); c.beginPath(); P.forEach(([X, Y], i) => (i ? c.lineTo(X, Y) : c.moveTo(X, Y))); c.closePath(); c.fillStyle = `rgb(${(126 * k * (1 + hue * 0.6) + t) | 0},${(115 * k + t) | 0},${(102 * k * (1 - hue * 1.4) + t * 0.8) | 0})`; c.fill(); c.save(); c.clip();
      for (const [X, Y, q, d, a] of spots) { const f = c.createRadialGradient(X, Y, 0, X, Y, q); f.addColorStop(0, `rgba(${d ? '24,18,13' : '204,182,148'},${a})`); f.addColorStop(1, `rgba(${d ? '24,18,13' : '204,182,148'},0)`); c.fillStyle = f; c.fillRect(X - q, Y - q, 2 * q, 2 * q); }
      c.lineWidth = 3.4; c.strokeStyle = 'rgba(214,194,160,.3)'; c.stroke(); c.lineWidth = 1.6; c.strokeStyle = 'rgba(24,18,13,.72)';
      for (const [u, v] of cracks) { const A = w > h ? [x + w * u, y] : [x, y + h * u], B = w > h ? [x + w * v, y + h] : [x + w, y + h * v]; c.beginPath(); c.moveTo(...bend(...A)); for (let i = 1; i <= 5; i++) { const e = i < 5 ? 0.07 * min(w, h) : 0; c.lineTo(...bend(A[0] + ((B[0] - A[0]) * i) / 5 + Q(-e, e), A[1] + ((B[1] - A[1]) * i) / 5 + Q(-e, e))); } c.stroke(); } c.restore(); worn(c, P, Q, M, 0.3); }, [x - 30, y - 30, x + w + 30, y + h + 30]); };
  // a floor that has been mended for centuries: fields of every size, cut across and cut again until they are the size of a stone
  const cut = (x, y, w, h) => { const W = w / M, Y = h / M, big = max(W, Y); if (big < 1.2 || (big < 2.2 && W * Y < 2.4 && R() < 0.6)) return flag(x, y, w, h); if (min(W, Y) < 0.7 && big < 2.4) return flag(x, y, w, h); const k = big > 4 ? R(0.35, 0.65) : R(0.38, 0.62); if (W * R(0.8, 1.25) > Y) { cut(x, y, w * k, h); cut(x + w * k, y, w * (1 - k), h); } else { cut(x, y, w, h * k); cut(x, y + h * k, w, h * (1 - k)); } };
  cut(0, 0, S, S);
  for (let i = 0; i < 200; i++) { const x = R(S), v = R(S), q = R(0.03, 0.12) * S, d = R() < 0.6, a = d ? R(0.05, 0.17) : R(0.03, 0.08); all(() => { const g = c.createRadialGradient(x, v, 0, x, v, q); g.addColorStop(0, `rgba(${d ? '24,18,13' : '204,182,148'},${a})`); g.addColorStop(1, `rgba(${d ? '24,18,13' : '204,182,148'},0)`); c.fillStyle = g; c.fillRect(x - q, v - q, 2 * q, 2 * q); }); }
  for (let i = 0; i < 110000; i++) { const d = R() < 0.6; c.fillStyle = d ? `rgba(26,20,15,${R(0.06, 0.26)})` : `rgba(208,188,154,${R(0.03, 0.13)})`; c.fillRect(R(S), R(S), R(1, 4), R(1, 3)); }
  yard = lit(stone(c, 1.9), 'hall flags'); yard.userData.keep = true; yard.roughness = 0.42; yard.color.setRGB(1.26, 1.22, 1.18); return yard;
}
let cord; const twine = () => { if (!cord) { cord = new T.MeshStandardMaterial({ color: 0x564d44, roughness: 0.85, vertexColors: true }); cord.userData.keep = true; } return cord; };
// a laid rope along the floor
function laid(points, r = 0.2) {
  const V = points.map(([x, z, y = 0]) => new T.Vector3(x, y + r * 0.9, z)), C = new T.CatmullRomCurve3(V, false, 'centripetal'), L = C.getLength(), m = Math.ceil(L * 9), n = 12, pos = [], col = [], ix = [], p = new T.Vector3(), t = new T.Vector3(), up = new T.Vector3(0, 1, 0), side = new T.Vector3();
  for (let i = 0; i <= m; i++) { C.getPointAt(i / m, p); C.getTangentAt(i / m, t); side.crossVectors(t, up).normalize(); const s = (i / m) * L; for (let k = 0; k < n; k++) { const a = (k / n) * TAU, f = abs(sin(2 * a - s * 7.5)), q = r * (0.72 + 0.34 * f ** 0.6), h = 0.25 + 1.0 * f ** 1.4; pos.push(p.x + side.x * cos(a) * q, p.y + sin(a) * q, p.z + side.z * cos(a) * q); col.push(h, h * 0.93, h * 0.84); if (i < m) { const j = (k + 1) % n, A = i * n; ix.push(A + k, A + n + j, A + j, A + k, A + n + k, A + n + j); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(ix); g.computeVertexNormals(); const o = new T.Mesh(g, twine()); o.castShadow = o.receiveShadow = true; o.name = 'rope'; return o;
}

// the half dome over the pit behind the winch. Part of it has fallen in. Seen from below and from in front
function dome(c, x, z, yaw, y) {
  // the hole is torn: every corner near it is pushed about, and where a stone is missing the thickness of the shell shows, lit from outside
  const r = 14.5, M = 28, N = 84, R = rng(77), hash = (i, j, k) => { const v = sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v) - 0.5; }, gone = (i, j) => { const u = ((i + 0.5) * 48) / N, w = ((j + 0.5) * 16) / M, X = (u - 17.6) / 5.7, Y = (w - 9.5 - (u - 17.4) * 0.12) / 2.0, a = atan2(Y, X); return hypot(X, Y) < 0.94 + 0.17 * sin(a * 3 + 0.8) + 0.15 * sin(a * 7 + 2) + 0.24 * hash(i, j, 3); };
  const P = (a, t, q = r) => { const b = (t * PI) / 2; return [sin(a) * cos(b) * q, sin(b) * q * 0.98, cos(a) * cos(b) * q]; }, turn = ([u, v, w]) => [x + u * cos(yaw) + w * sin(yaw), y + v, z - u * sin(yaw) + w * cos(yaw)];
  const near = (i, j) => hypot(((i * 48) / N - 17.6) / 6.6, ((j * 16) / M - 8.9) / 3.8) < 1, V = (i, j, q) => { const e = near(i, j) ? 0.62 : 0; return turn(P(PI / 2 + ((i + e * hash(i, j, 1)) / N) * PI, (j + e * hash(i, j, 2)) / M, q)); };
  const four = (Q, n, C, two) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(Q.flat(), 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n.flat(), 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 0.6, 0, 0.6, 0.6, 0, 0.6], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); c.kit.add(g, C, { tex: ['ashlar', 1], two }); };
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
    if (gone(i, j)) continue; const k = R(0.9, 1), Q = [V(i, j), V(i + 1, j), V(i + 1, j + 1), V(i, j + 1)], inward = Q.map((q) => new T.Vector3(x - q[0], y - q[1], z - q[2]).normalize().toArray());
    const E = gone(i + 1, j), O = gone(i - 1, j), U = j + 1 < M && gone(i, j + 1), D = gone(i, j - 1), cut = near(i, j) && E + O < 2 && U + D < 2 && (E || O) && (U || D); if (cut) Q[E ? (U ? 2 : 1) : U ? 3 : 0] = Q[E ? (U ? 1 : 0) : U ? 0 : 3];
    four(Q, inward, [new T.Color(0x3c3b40).multiplyScalar(k), new T.Color(0x67625c).multiplyScalar(k)], true);
    for (const [u, v, A, B] of [[1, 0, [1, 0], [1, 1]], [-1, 0, [0, 1], [0, 0]], [0, 1, [1, 1], [0, 1]], [0, -1, [0, 0], [1, 0]]]) if (!cut && j + v < M && gone(i + u, j + v)) { const a = V(i + A[0], j + A[1]), b = V(i + B[0], j + B[1]), o = r + 0.75; four([a, b, V(i + B[0], j + B[1], o), V(i + A[0], j + A[1], o)], inward, [0x7c7e88, 0xb0aea8], true); }
  }
  for (let i = 0; i < 6; i++) { const a = PI / 2 + ((i + 0.02) / 5) * PI * 0.99, pts = Array.from({ length: 12 }, (_, k) => { const [u, v, w] = P(a, k / 11.5, r - 0.2); return new T.Vector3(x + u * cos(yaw) + w * sin(yaw), y + v, z - u * sin(yaw) + w * cos(yaw)); }); if (i !== 2) c.kit.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 14, 0.3, 6), [0x3c3a3c, 0x6c665e], { tex: ['ashlar', 1] }); }
}
// banks of tallow smoke that lie over the drop. [x, y, z, width, height, how thick]
// deep: only its depth, so that the shading in the corners of what lies behind a thick bank is not drawn over it
function mist(list, time, deep = false) {
  const g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv);
  g.setAttribute('at', new T.InstancedBufferAttribute(new Float32Array(list.flatMap((l) => l.slice(0, 3))), 3)); g.setAttribute('size', new T.InstancedBufferAttribute(new Float32Array(list.flatMap((l) => l.slice(3, 6))), 3)); g.setAttribute('hue', new T.InstancedBufferAttribute(new Float32Array(list.flatMap((l) => l[6] ?? [0.1, 0.115, 0.155])), 3)); g.instanceCount = list.length;
  const o = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: deep, colorWrite: !deep, fog: false, uniforms: { t: time, N: NOISE },
    vertexShader: 'attribute vec3 at, size, hue; varying vec2 u; varying vec3 k, h; void main(){ u=uv; k=vec3(at.xz*.07,size.z); h=hue; vec4 v=viewMatrix*vec4(at,1.); v.xy+=position.xy*size.xy; gl_Position=projectionMatrix*v; }',
    fragmentShader: `varying vec2 u; varying vec3 k, h; uniform float t; uniform sampler2D N; vec2 M(vec2 p){ return abs(fract(p*.5)*2.-1.); } void main(){ vec2 q=u*vec2(1.,.6)+k.xy; float a=texture2D(N,M(q*.55+vec2(t*.004,-t*.002))).r, b=texture2D(N,M(q*1.3+a*.3-vec2(t*.006,0.))).r, d=length((u-.5)*2.); float m=smoothstep(1.,.15,d)*mix(smoothstep(.12,.78,a*.6+b*.5),1.,clamp(k.z*.3-.6,0.,.7))*k.z; gl_FragColor=vec4(h*(.42+1.25*b),min(m,.97));${deep ? 'if(m<.9) discard;' : ''}\n#include <colorspace_fragment>\n}` }));
  o.frustumCulled = false; o.renderOrder = 7.1; o.name = 'mist'; return o;
}

// wax that has run over a ledge and frozen there, in one piece. at(u, d, o): the point u (0 to 1) along the edge, d metres under it and o metres out
function curtain(at, len, { n = 200, drips = 24, long = [0.6, 3], wide = [0.25, 0.6], lip = 0.45, seed = 5, deep = 2.2 } = {}) {
  const Q = rng(seed), D = Array.from({ length: drips }, () => [Q(0, len), Q(...wide), long[0] + (long[1] - long[0]) * Q(0, 1) ** 2]), pos = [], ix = [], O = [[-deep, 0], [-0.5, 0], [0.05, 0.08], [0.22, 0.24], [0.2, 0.5], [0.13, 0.75], [0.05, 1]], m = O.length;
  for (let i = 0; i <= n; i++) { const x = (i / n) * len; let d = lip, swell = 0; for (const [c, w, l] of D) { const q = Math.max(0, 1 - abs(x - c) / w); d = Math.max(d, lip + l * q ** 1.7); swell = Math.max(swell, q); } d *= 0.92 + 0.08 * sin(x * 7.3); O.forEach(([o, k], j) => pos.push(...at(i / n, j < 3 ? 0.06 * j - 0.08 * swell : d * k, o + (j > 1 ? 0.2 * swell * (1 - k * 0.7) : 0)))); }
  for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + m; ix.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
const floorOf = (k, n) => Math.floor(k / n);
export function build(c) {
  const [foot, p, west, east, loft, yard] = c.P, { at, R } = c;
  for (const q of c.P) q.foot = -17; // the cloud keeps below the arches that carry them
  const px = (u, v, y = 0) => at.floor(u, v, y), deep = (u, v, Z) => { const [x, z] = at.away(u, Z); return [x, at.height(x, z, v), z]; };

  const put = c.put; // a cluster is three single ones, each as it came out of the mould
  c.put = (kind, x, z, yaw = 0, k = 1, y = 0, wide = k) => { if (kind !== 'hallWickCandles') return put(kind, x, z, yaw, k, y, wide); for (const [a, b, q] of [[0, 0, 0.8], [0.42, 0.12, 0.5], [-0.36, 0.2, 0.62]]) put('hallWickTaper', x + (a * cos(yaw) + b * sin(yaw)) * k, z + (b * cos(yaw) - a * sin(yaw)) * k, yaw + a * 7, q * k, y); };
  /* ---------- pieces ---------- */
  const kerb = (e, y = 0, from = -e.L / 2, to = e.L / 2) => { const n = max(1, round((to - from) / 2.5)), k = (to - from) / n / 2.5; for (let i = 0; i < n; i++) { const q = e.at(from + (i + 0.5) * 2.5 * k, 0), gone = hypot(q[0] - GAP[0], q[1] - GAP[1]) < 1; c.put('hallWickEdge', ...q, e.yaw + PI, 1, y - (gone ? 0.62 : 0.02), k); } };
  // a stone that was broken out of the masonry
  const Qr = rng(717), rock = (x, y, z, w, h, d, yaw = Qr(TAU), tilt = 0.3) => { const g = new T.IcosahedronGeometry(0.62, 1), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const [a, b, e] = [P.getX(i), P.getY(i), P.getZ(i)], n = 1 + 0.2 * sin(a * 7.1 + b * 5.3 + w * 9) + 0.14 * sin(e * 8.7 - b * 6.1 + d * 5), sq = (v) => Math.sign(v) * min(0.5, abs(v * n)); P.setXYZ(i, sq(a) * w, sq(b) * h, sq(e) * d); } g.computeVertexNormals(); c.kit.add(g, [0x3e3832, 0x958878], { p: [x, y, z], r: [Qr(-tilt, tilt), yaw, Qr(-tilt, tilt)], flat: true, tex: ['ashlar', 1] }); };
  // a slab split across: flat above, with straight torn sides
  const shard = (x, y, z, w, h, d, yaw = Qr(TAU), tilt = 0.12) => { const sh = new T.Shape(), n = Qr() < 0.5 ? 4 : 5; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + Qr(-0.5, 0.5), q = Qr(0.36, 0.74); sh[i ? 'lineTo' : 'moveTo'](cos(a) * w * q, sin(a) * d * q); } sh.closePath(); const g = new T.ExtrudeGeometry(sh, { depth: h, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1 }).rotateX(-H); g.translate(0, -h / 2, 0); g.deleteAttribute('uv'); c.kit.add(g, [0x3a342e, 0x857767], { p: [x, y, z], r: [Qr(-tilt, tilt), yaw, Qr(-tilt, tilt)], tex: ['vein', 1] }); };
  // a block with its corners knocked off, as it came to rest
  const chunk = (x, y, z, w, h, d, yaw = 0, tip = [0, 0]) => { const g = new T.BoxGeometry(w, h, d, 3, 2, 2), P = g.attributes.position, at = new Map(); for (let i = 0; i < P.count; i++) { const v = [P.getX(i), P.getY(i), P.getZ(i)], k = v.map((q) => q.toFixed(2)).join(); if (!at.has(k)) { const e = (abs(v[0]) > w * 0.49) + (abs(v[1]) > h * 0.49) + (abs(v[2]) > d * 0.49), j = e > 2 ? Qr(0.1, 0.42) : e > 1 ? Qr(0, 0.2) : Qr(-0.03, 0.05); at.set(k, v.map((q, n) => q * (1 - j * [0.5, 0.7, 0.5][n] * Qr(0.4, 1)))); } P.setXYZ(i, ...at.get(k)); } const f = g.toNonIndexed(); f.computeVertexNormals(); f.setIndex([...Array(f.attributes.position.count).keys()]); f.deleteAttribute('uv'); c.kit.add(f, [0x37312b, 0x8a7d6e], { p: [x, y, z], r: [tip[0], yaw, tip[1]], tex: ['vein', 1] }); };
  const post = (x, z, yaw = 0, crown = false, y = 0) => { c.put('hallPost', x, z, yaw, RAIL * (crown ? 1.12 : 1), y, RAIL * (crown ? 1 : 0.8)); if (crown) c.put('hallCrown', x, z, R(TAU), 1.25, y + 1.4 * RAIL * 1.12 - 0.02); };
  // a balustrade from one place to another; from, to: the part of it that still stands, in metres
  const fence = (a, b, { from = 0, to, wax = [], y = 0 } = {}) => { const L = hypot(b[0] - a[0], b[1] - a[1]), t = to ?? L, d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = max(1, round((t - from) / (2 * RAIL))), w = (t - from) / n, yaw = -atan2(d[1], d[0]); for (let i = 0; i < n; i++) { const s = from + (i + 0.5) * w; c.put(wax.includes(i) ? 'hallRailWax' : 'hallRail', a[0] + d[0] * s, a[1] + d[1] * s, yaw + PI, RAIL, y, w / 2); } };
  const along = (e, y = 0, { wax = 0.25, posts = 5.2 } = {}) => { const n = max(1, round(e.L / posts)); for (let i = 0; i < n; i++) { const a = e.at((i / n - 0.5) * e.L, 0.1), b = e.at(((i + 1) / n - 0.5) * e.L, 0.1); fence(a, b, { y, wax: R() < wax ? [R() < 0.5 ? 0 : 1] : [] }); if (i) post(...a, e.yaw, false, y); } };
  const between = (a, b) => { const L = hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; return { L, d, yaw: atan2(-d[1], d[0]), mid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; };
  const bay = (a, b, y = 0, k) => { const q = between(a, b); c.put('hallWickBay', ...q.mid, q.yaw, k ?? q.L / 11.4, y, q.L / 11.4); return q; };
  const pier = (a, yaw, k = 1, y = 0) => { c.put('hallWickPier', ...a, yaw, k, y); c.solid(a[0], a[1], 1.75 * k); };
  // candles standing in their wax at a pixel of the painting, h pixels high
  const wax = (u, v, h, { y = 0, big = false, run = 0, turn } = {}) => { const [x, z] = px(u, v, y), k = (h * at.metre(x, z)) / (big ? 1.45 : 1.28); c.put(big ? 'hallHeapBig' : 'hallWickCandles', x, z, turn ?? R(TAU), k, y); if (h > 30) { const q = min(1.9, k * 0.85), f = 1 - (0.95 * q) / hypot(x, z); c.spill(x * f, z * f, q, y); c.spill(x * f + R(-1, 1) * q, z * f + R(-0.5, 0.5) * q, q * 0.95, y); } return [x, z]; };
  // a crowd of candles in what has run from them, towards the middle of the court. h: how high the tallest is painted, in pixels
  const pool = (u, v, h, { y = 0, wide = 0.85, turn } = {}) => { const [x, z] = px(u, v, y), k = (h * at.metre(x, z)) / 0.95; c.put('hallFlowFloor', x, z, turn ?? atan2(-x, -1 - z), k, y, k * wide); };
  // wax and candles on the ledge from a to b, in column u of the painting. out: how far its face lies out from that line
  const flow = (kind, u, a, b, y, k, wide, out) => { const q = between(a, b), n = [-q.d[1], q.d[0]], o = out - 0.225 * k, X0 = a[0] + n[0] * o, Z0 = a[1] + n[1] * o; let s = 0, e = q.L; for (let i = 0; i < 40; i++) { const m = (s + e) / 2; at.see(X0 + q.d[0] * m, y, Z0 + q.d[1] * m)[0] < u ? (s = m) : (e = m); } c.put(kind, X0 + q.d[0] * s, Z0 + q.d[1] * s, q.yaw, k, y, wide); };
  // one as tall as a man, h pixels high
  const great = (u, v, h, y = 0) => { const [x, z] = px(u, v, y); c.put('hallWickTaper', x, z, R(TAU), (h * at.metre(x, z)) / 1.5, y); };

  /* ---------- the floor and its edges ---------- */
  const night = c.w.night, place = night.place;
  night.place = (kind, x, z, yaw, k, y, wide) => (kind !== 'hallSteps' ? place(kind, x, z, yaw, k, y, wide) : abs(y) < 0.1 ? place('hallWickSteps', x, z, yaw, 1, y, (k * 3) / 4.4) : undefined);
  c.ground((e, q, way) => {
    if (e.bridge) { if (e.y < 0 || e.bridge.a === 0) { kerb(e); if (e.x < -21 && e.z > 18) along(e); } else kerb(e); return; }
    if (q === p) return void kerb(e);
    kerb(e);
    if (q === west || q === east || q === loft) { const inner = (q === west && way === 'east') || (q === east && way === 'west'); if (inner || (q === loft && way === 'south')) return void (e.L > 1.6 && along(e, 0, { wax: 0 })); if (way === 'south') return; return void along(e, 0, { posts: 6 }); }
    along(e);
  });
  night.place = place;
  let stone; const pave = (...Q) => { const m = new T.Mesh(slabs(Q), stone); m.receiveShadow = true; m.name = 'steps'; c.w.g.add(m); };
  c.w.g.traverse((m) => { if (m.name !== 'flags') return; m.material = stone = yardStone(); });
  { const m = new T.Mesh(new T.CircleGeometry(WHEEL.r, 96).rotateX(-H), wheelStone()); m.position.set(0, 0.022, WHEEL.z); m.receiveShadow = true; m.renderOrder = -1; m.name = 'wheel'; c.add(m); }

  // the balustrade of the court, as it is painted: standing, broken, gone
  const [S0, S1, S2, S3, S4, S5, S6, S7, S8, , S10, S11, S12, S13, S14] = COURT, yawOf = (a, b) => between(a, b).yaw;
  post(...S0, 0.03); post(...S1, 0.2); post(...S2, 0.5); post(...S3, 0.75); post(...S4, 1.05); post(...S5, H, true); post(...S6, H, true); post(...S7, 0.9); post(14.4, -16.4, 0.78); post(10.3, -20.1, 0, true); post(2.1, -20.1, 0, true); post(-21.2, -7.6, H, true); post(...S11, H, true); post(...S12, 1.0); post(...S13, 0.62, true); post(...S14, 0.42, true);
  fence(S14, S0, { to: 2.2, wax: [] }); fence(S14, S0, { from: 4.2, to: 6.4 }); fence(S0, S1, { to: 1.6 }); fence(S0, S1, { from: 4.7, to: 6.8 }); fence(S1, S2, { to: 1.6 }); fence(S2, S3); fence(S3, S4); fence(S4, S5); fence(S6, S7); fence(S7, [14.4, -16.4], { wax: [1] }); fence([14.4, -16.4], [10.3, -20.1], { wax: [1] });
  fence(S11, S12, { wax: [1, 2] }); fence(S12, S13, { wax: [] });
  { const q = between(S0, S1), n = [-q.d[1], q.d[0]], P = (t, o) => [S0[0] + q.d[0] * t + n[0] * o, S0[1] + q.d[1] * t + n[1] * o], put = (t, o, y, ...k) => { const [x, z] = P(t, o); shard(x, y, z, ...k); };
    for (const [t, o, y, w, h, d, a, u, v] of [[2.35, 0.15, -0.16, 1.15, 0.36, 1.25, 0.06, 0.03, -0.05], [3.05, 0.35, -0.42, 0.8, 0.4, 1.1, -0.2, 0.16, -0.22], [3.7, 0.5, -0.66, 0.75, 0.42, 0.8, 0.5, 0.3, 0.2], [4.3, 0.2, -0.26, 1.0, 0.38, 1.15, -0.08, 0.06, 0.16], [3.45, -0.35, -0.3, 0.9, 0.3, 0.7, 0.35, -0.1, 0.1], [2.9, 0.95, -0.95, 0.6, 0.4, 0.5, 0.9, 0.4, 0.3], [4.0, -0.7, 0.1, 0.42, 0.26, 0.36, 0.8, 0.1, 0.2], [2.95, -0.75, 0.07, 0.3, 0.2, 0.28, 0.2, 0, 0.3]]) { const [x, z] = P(t, o * 0.55); chunk(x, y * 0.8 - 0.05, z, w * 0.74, h * 0.8, d * 0.72, q.yaw + a, [u, v]); } c.block(P(3.3, 0)[0], -1.55, P(3.3, 0)[1], 4.0, 1.9, 2.4, [0x1d1916, 0x4d443b], q.yaw);
    // the torn ends of the balustrade
    const torn = (a, b, t, s) => { const e = between(a, b), at = (o) => [a[0] + e.d[0] * (t + s * o), a[1] + e.d[1] * (t + s * o)]; { const [x, z] = at(0.12); chunk(x, 1.2, z, 0.5, 0.2, 0.42, e.yaw, [0.05, 0.14 * s]); } { const [x, z] = at(0.3); chunk(x, 0.12, z, 0.7, 0.2, 0.55, e.yaw, [0, 0.05 * s]); } };
    torn(S14, S0, 2.2, 1); torn(S14, S0, 4.2, -1); torn(S0, S1, 1.6, 1); torn(S0, S1, 4.7, -1); torn(S1, S2, 1.6, 1);
    { const e = between(S14, S0), [x, z] = [S14[0] + e.d[0] * 3.75, S14[1] + e.d[1] * 3.75]; c.kit.add(new T.CylinderGeometry(0.1, 0.16, 0.78, 9), [0x4a423a, 0x9a8d7e], { p: [x, 0.42, z], tex: ['ashlar', 1] }); shard(x, 0.84, z, 0.34, 0.14, 0.32); rock(x, 0.06, z, 0.44, 0.14, 0.44, 0.2, 0.02); } }
  const tops = [[-27.9, 1.85], [-27.9, -7.6], [27.9, 1.45], [27.9, -8.0], [2.2, -26.5], [10.2, -26.5]]; for (const [x, z] of tops) { post(x, z, 0, false, UP); c.put('hallWickCandles', x, z, R(TAU), 0.62, UP + 1.4 * RAIL); }
  // the way down: three steps, and its two balustrades
  const N = [0.6, 0.8], line = (n, t) => [N[0] * n + WAY[0] * t, N[1] * n + WAY[1] * t];
  { const F0 = line(1.75, 19.2), F1 = line(1.75, 31); c.base = DOWN; const J = S13; fence([J[0], J[1]], F1, { from: 0.6, to: 2.8, wax: [0], y: -0.3 }); const m = [J[0] + ((F1[0] - J[0]) * 3.2) / hypot(F1[0] - J[0], F1[1] - J[1]), J[1] + ((F1[1] - J[1]) * 3.2) / hypot(F1[0] - J[0], F1[1] - J[1])]; post(...m, -0.64, false, -0.3); fence(m, F1, { from: 0.4, y: -0.3 }); void F0;
    const Q0 = line(9.25, 17.4), Q1 = line(9.25, 31), P1 = line(9.25, 19.3); post(...P1, -0.64, false, -0.25); fence(P1, Q0, { from: 0.4, to: 1.2, y: -0.25 }); fence(P1, Q1, { from: 0.4, y: -0.25 }); c.base = 0; fence(S14, line(9.25, 16.2), { from: 0.4, to: 1.5 }); }
  { const f = ([x, z]) => [x, DOWN - 0.012, z]; pave([f([S13[0] + 0.3, S13[1]]), f([S14[0], S14[1] - 0.3]), f(line(9.3, 21.5)), f(line(1.7, 21.5))]); for (const t of [17.2, 19.4]) c.put('hallWickEdge', ...line(9.25, t), atan2(0.6, 0.8), 1, DOWN); }
  { const q = between(S13, S14), n = [-q.d[1], q.d[0]], P = (t, o, y) => [S13[0] + q.d[0] * t + n[0] * o, y, S13[1] + q.d[1] * t + n[1] * o]; for (let i = 0; i < 3; i++) { const y = -0.1 - i * 0.2, o0 = i * 0.62 - 0.1, o1 = o0 + 0.8, m = P(q.L / 2, o1 - 0.32, 0); void m; const n = 5 + (i % 2), w = (q.L - 0.2) / n; for (let j = 0; j < n; j++) { const e = P(0.1 + (j + 0.5) * w, (o0 + o1) / 2, 0), t = R(0.86, 1.08); c.block(e[0], y - 0.17 + R(-0.012, 0.012), e[2], w - 0.04, 0.34, o1 - o0, [0x12100e, 0x6e6458].map((h) => new T.Color(h).multiplyScalar(t).getHex()), q.yaw, 'vein'); } } }

  /* ---------- the hall ---------- */
  c.base = UP;
  for (const [a, b] of [[W1, W2], [W2, W3], [E3, E2], [E2, E1]]) bay(a, b, 0, 1);
  pier(W1, H); pier(W2, H - 0.2); pier(W3, 0.95, 1.18); pier(N1, 0.3, 1.16); pier(N2, 0.05, 1.16); pier(E3, -0.9, 1.18); pier(E2, -H); pier(E1, -H);
  const arch = (a, b, y) => { const q = between(a, b); const k = q.L / 18.4; c.put('hallSpan', ...q.mid, q.yaw, k, y - 8 * k); return q; }, A1 = arch(W3, N1, 22.4), A2 = arch(N2, E3, 22.2), NB = bay(N1, N2, 0, 1); void NB;
  c.put('hallWickStub', N2[0] + A2.d[0] * 1.3, N2[1] + A2.d[1] * 1.3, A2.yaw, 1.05); c.put('hallWickStub', E3[0] - A2.d[0] * 0.9, E3[1] - A2.d[1] * 0.9, A2.yaw + PI, 0.94, 0, 0.72);
  // the aisles behind them: a second row of arches, dark on the west side, where the vault still holds
  for (const [a, b] of [[[-47, 0.8], [-47, -9.5]], [[-47, -9.5], [-47, -19.8]], [[-47, -14.65 + 0], [-47, -14.65]]].slice(0, 0)) bay(a, b);
  const AISLE = [[-47, [3.2, -3.6, -13.1, -23.4]], [47, [-28.9, -18.4, -7.9, 2.6]]]; for (const [x, Z] of AISLE) for (let i = x < 0 ? 0 : 2; i < 3; i++) bay([x, Z[i]], [x, Z[i + 1]], 0, 0.9); c.put('hallWickStub', 47, -7.9, between([47, -7.9], [47, -18.4]).yaw, 0.9); c.put('hallWickPier', 47, -7.9, -H, 0.92);
  for (const [x, Z] of AISLE) for (const z of Z) if (x < 0 || z > -8) { c.solid(x, z - 1.0, 1.0); c.solid(x, z + 1.0, 1.0); } for (const x of [-47, 47]) c.put('hallWickPier', x, 2.6, x < 0 ? H : -H, 0.92);
  bay([-42.1, -26.4], [-31.8, -26.4], 0, 0.9); c.put('hallWickPier', -43.0, -25.4, 0.35, 0.86); c.solid(-43.0, -25.4, 1.5); c.put('hallWickPier', -46.2, -25.5, 0, 0.86); c.solid(-46.2, -25.5, 1.5); c.block(-41, 26.6, -11.5, 14, 0.8, 32, [0x4a4540, 0x7a7065]); c.block(-45, 13, -26.6, 6, 26, 1.2, [0x4a443e, 0x7a7065]); for (let i = 0; i < 4; i++) c.block(-41, 25.6, 2.5 - i * 9.4, 13, 1.4, 1.0, [0x3a342e, 0x6b6054]);
  // the pit behind the winch: five bays round it, dark, and what is left of its dome
  { const [x, z] = A1.mid, r = 14.6; for (let i = 0; i < 5; i++) { const a = [0, 1].map((j) => { const b = A1.yaw + H + ((i + j) / 5) * PI; return [x + sin(b) * r, z + cos(b) * r]; }).reverse(), q = bay(a[0], a[1], 1, 0.8); c.block(...[q.mid[0], -9, q.mid[1]], q.L + 1, 20.4, 1.8, [0x34363c, 0x64605f], q.yaw); c.put('hallWickPier', ...a[0], q.yaw, 0.74, 1); const back = (u, y, w, h) => { c.block(q.mid[0] + q.d[0] * u - q.d[1] * -1.0, y, q.mid[1] + q.d[1] * u + q.d[0] * -1.0, w, h, 0.5, [0x2e2d30, 0x5a554e], q.yaw); }; if (i !== 1) back(0, 21, q.L, 13); else { back(-2.6, 21, 2.4, 13); back(2.6, 21, 2.4, 13); } for (const u of SIDES) back(u * 2.75, 6.5, 2.3, 14); const O = [q.mid[0] + q.d[1] * 1.9, q.mid[1] - q.d[0] * 1.9]; { c.put('hallWickBay', ...O, q.yaw + PI, 0.8, 1, (q.L + 0.9) / 11.4); c.block(O[0], -9, O[1], q.L + 1.4, 20.2, 1.6, [0x2b2a2c, 0x6e655a], q.yaw); } } dome(c, x, z, A1.yaw, UP + 22.3); }
  c.base = 0;
  // blind arches carry the galleries
  for (const [x0, x1, z] of [[-51.6, -29.6, 3.2], [29.6, 51.6, 3.2]]) { const n = 3, w = (x1 - x0) / n; for (let i = 0; i <= n; i++) c.block(x0 + i * w, -22.8, z, 1.5, 20, 1.3, [0x0c0d10, 0x4a4239]); for (let i = 0; i < n; i++) { c.put('hallTall', x0 + (i + 0.5) * w, z, 0, 1.15, -13.0, w / 6.3); c.block(x0 + (i + 0.5) * w, -15.6, z - 1.2, w, 34, 0.5, [0x101114, 0x26262a]); } c.block((x0 + x1) / 2 - Math.sign(x0) * 5, -34, z - 0.2, x1 - x0 + 10.6, 33, 2, [0x0c0d10, 0x37322c]); }
  for (const s of SIDES) c.block(s * 25.4, -30, 1.3, 8.8, 34.4, 1.2, [0x0c0d10, 0x37322c]);
  for (const s of SIDES) c.put('hallColumn', s * 28.7, 3.0, 0, 1.15, -13.4);

  /* ---------- the winch ---------- */
  c.put('hallWickWinch', WINCH.x, WINCH.z, WINCH.yaw);
  for (const a of [-13, -10, -7, -4, -1, 2, 5, 8, 11]) c.solid(...onWinch(a, 1.6), 2.3);
  { const q = [[-13.6, -4.6], [13.6, -4.6], [13.6, 3], [-13.6, 3]].map(([a, b]) => onWinch(a, b)); pave(q.map(([x, z]) => [x, -0.03, z])); const n = 10; for (let i = 0; i < n; i++) c.put('hallWickEdge', ...onWinch((i + 0.5 - n / 2) * 2.72, -4.1), WINCH.yaw + PI, 1, -0.03, 1.088); for (const s of SIDES) for (let i = 0; i < 3; i++) c.put('hallWickEdge', ...onWinch(s * 13.1, -3.4 + i * 2.5), WINCH.yaw + s * H, 1, -0.03); }
  c.add(laid([[...onWinch(1.4, 7.0)], ...[[1119, 819], [1181, 828], [1201, 845], [1181, 866], [1100, 872], [950, 856], [819, 872], [728, 884], [706, 899], [745, 909], [805, 905], [848, 913], [845, 936], [852, 955], [890, 966], [960, 971], [1040, 961], [1085, 946], [1108, 930], [1094, 918]].map(([u, v]) => px(u, v))], 0.165));
  c.add(laid([[868, 984], [840, 996], [790, 1016], [735, 1042], [662, 1060]].map(([u, v]) => px(u, v)), 0.15)); c.add(laid([[1885, 898], [1925, 916], [1957, 938], [1950, 956], [1890, 968], [1880, 984], [1910, 1000], [1980, 1012], [2068, 1032]].map(([u, v]) => px(u, v)), 0.15)); c.add(laid([[2008, 953], [2050, 951], [2090, 944]].map(([u, v]) => px(u, v)), 0.15)); c.add(laid([[2035, 1010], [2080, 1005], [2125, 1008]].map(([u, v]) => px(u, v)), 0.15));

  /* ---------- beyond ---------- */
  c.spire(1852, 745, 78, 78, { sink: 3 });
  // the little bridges that lead to it, and the stump one of them ends on
  c.afar('hallStub', 1583, 772, 74, { top: 548, yaw: 0.3 });
  // two little bridges that come down from it, each on one arch. s: which way it goes
  for (const [u0, v0, u1, v1, s] of [[1722, 590, 1600, 640, -1], [1985, 590, 2108, 636, 1]]) {
    const Z = 73, A = deep(u0, v0, Z), B = deep(u1, v1, Z), w = abs(B[0] - A[0]), h = B[1] - A[1], foot = deep(u1, 790, Z)[1] - A[1], sh = new T.Shape(), ax = w * 0.55, ar = w * 0.27, hole = new T.Path(), top = h * 0.7 - 1.9;
    sh.moveTo(0, 0); sh.lineTo(w, h); sh.lineTo(w, foot); sh.lineTo(0, foot); hole.moveTo(ax - ar, foot + 0.05); hole.lineTo(ax - ar, top - ar); hole.absarc(ax, top - ar, ar, PI, 0, true); hole.lineTo(ax + ar, foot + 0.05); sh.holes.push(hole);
    const g = new T.ExtrudeGeometry(sh, { depth: 2.2, bevelEnabled: false, curveSegments: 14 }); if (s < 0) { g.scale(-1, 1, 1); g.index || (g.setIndex([...Array(g.attributes.position.count).keys()])); const I = g.index.array; for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; g.computeVertexNormals(); }
    c.kit.add(g, [0x2a2520, 0x94826c], { p: [A[0], A[1], A[2] - 1.1], tex: ['ashlar', 3] });
    const L = hypot(w, h), tilt = atan2(h, w) * s; for (const [y, H1, D1] of [[0.12, 0.34, 2.7], [-0.75, 0.24, 2.5]]) c.kit.add(new T.BoxGeometry(L, H1, D1), [0x4a4036, 0xa5937b], { p: [A[0] + (s * w) / 2, A[1] + h / 2 + y, A[2]], r: [0, 0, tilt], tex: ['ashlar', 3] });
    c.kit.add(new T.TorusGeometry(ar + 0.25, 0.26, 5, 16, PI), [0x5a4d40, 0xb09d84], { p: [A[0] + s * ax, A[1] + top - ar, A[2] + 1.15], tex: ['ashlar', 1] });
    for (const [t, k] of [[0.12, 1.4], [0.45, 1.0], [0.62, 1.2], [0.86, 0.9]]) c.put('hallWickCandles', A[0] + s * w * t, A[2] + 0.4, t * 9, k, A[1] + h * t + 0.28);
  }

  for (const [u, v, h, Z] of [[1711, 566, 78, 71.5], [2008, 588, 82, 71.5]]) { const [x, y, z] = deep(u, v, Z), k = (h * Z) / 1235; c.put('hallWickTaper', x, z, 0.3, k / 1.28, y, k / 1.5); c.put('hallFlowPost', x, z, 0, 2.1, y - 0.1); for (let j = 0; j < 9; j++) c.block(x, y - 0.8 - j * 1.4, z - 0.2, 1.5 + 0.07 * j, 1.42, 1.7, [0x3a2c20, 0x86694a], 0.06 * (j % 2)); }

  // the glow of its small candles along every round
  for (const [u, v, k] of [[1780, 318, 3], [1905, 268, 3], [1760, 415, 3.2], [1840, 398, 3], [1930, 350, 3.4], [1745, 535, 3.6], [1815, 525, 3.6], [1885, 505, 3.6], [1960, 480, 4], [1995, 488, 3.4], [1770, 640, 3.8], [1840, 640, 3.8], [1905, 635, 3.8], [1975, 622, 4.2], [1800, 730, 4], [1930, 735, 4.2], [2010, 715, 3.6]]) { const [x, y, z] = deep(u, v, 66); c.w.halos.push([x, y, z, k, 0xff9a3c]); }

  /* ---------- what hangs ---------- */
  const hung = (x, z, y, k, up) => { c.put('hallChandelierTall', x, z, R(TAU), k, y); c.slack([x, y + c.base + 0.05, z], [x, y + c.base + up, z], 0, 0.1); }, lamp = (u, v, Z, w) => { const [x, y, z] = deep(u, v, Z); hung(x, z, y, ((w * Z) / 1235) / 3.31, 30); };
  lamp(456, 386, 42, 124); lamp(2031, 336, 42, 124); lamp(1370, 433, 59.5, 92);
  const hang = (a, b, sag, r = 0.13) => c.slack(deep(...a), deep(...b), sag, r);
  hang([-60, 40, 28], [520, -40, 28], 4.6, 0.27); hang([1560, -20, 40], [2125, 88, 48], 5.6, 0.22); { // both chains over the drop are made fast to what is left of a pier, just outside the picture
    const X = 23.4, Z = 14.6; c.slack(deep(2092, 1262, 19), [X - 1.3, 2.3, Z], 3.2, 0.24); c.slack([X + 0.9, 2.0, Z - 1.3], [34, 0.6, 3.8], 1.2, 0.24); c.slack([17, -4.6, 9], [X - 1.3, -4.5, Z - 0.6], 0.5, 0.2); c.slack([X + 0.6, -4.7, Z - 1.3], [36, -8, 3.6], 1.0, 0.2);
    c.block(X, -14.2, Z, 2.5, 33.6, 2.5, [0x1c1916, 0x7a6e60], 0.12); c.block(X, -3.2, Z, 3.0, 0.5, 3.0, [0x3a332c, 0x84776a], 0.12); for (const [a, b, y, w] of [[-0.45, 0.3, 2.75, 1.5], [0.6, -0.4, 2.6, 1.1], [-0.3, -0.7, 3.1, 0.9]]) c.block(X + a, y, Z + b, w, 0.9, w, [0x3a332c, 0x84776a], a); c.put('hallWickCandles', X + 0.7, Z + 0.6, 0.4, 0.8, 2.6);
    for (const [a, b, y] of [[-1.3, 0, 2.3], [0.9, -1.3, 2.0], [-1.3, -0.6, -4.5], [0.6, -1.3, -4.7]]) c.kit.add(new T.TorusGeometry(0.42, 0.11, 6, 14), [0x1c1b1b, 0x4b4846], { p: [X + a, y, Z + b], r: [0, abs(b) > 1 ? H : 0, 0] }); }
  for (const [x, y, z, k] of [[20.0, -5.4, 4.4, 1.9], [20.2, -7.8, 2.6, 2.4], [18.6, -8.4, 6.6, 2.5], [21.0, -5.0, 0.4, 2.0], [17.6, -5.8, 8.6, 1.8], [19.0, -10.8, 4.6, 2.6]]) for (let q = 0; q < 3; q++) rock(x + R(-0.8, 0.8), y - q * 0.7, z + R(-0.8, 0.8), k * R(0.7, 1.1), k * R(0.8, 1.3), k * R(0.7, 1.1), R(TAU), R(-0.4, 0.4));
  hang([706, 482, 44], [622, 782, 40.5], 1.0, 0.2); hang([1262, 520, 55], [1326, 700, 57], 1.4, 0.2); hang([1214, 505, 55], [1190, 600, 54], 0.4, 0.2); hang([2165, 612, 53], [2392, 500, 59], 1.0, 0.13); hang([2165, 634, 53], [2392, 568, 59], 1.0, 0.13); for (const [u, Z] of [[1297, 78], [1476, 78], [2402, 59.5]]) { const [x, , z] = deep(u, 600, Z); c.put('hallPier', x, z, 0, 1, 3.5); c.block(x, -16, z, 2.6, 39, 2.6, [0x0e1013, 0x4f473d]); } hang([1300, 536, 78], [1474, 604, 78], 1.4, 0.15); hang([1300, 560, 78], [1474, 650, 78], 1.4, 0.15);

  /* ---------- candles ---------- */
  for (const q of [[738, 855, 56], [856, 845, 56], [1262, 798, 48], [1562, 790, 44], [1836, 838, 60], [512, 940, 50], [520, 1112, 80], [1548, 1296, 70], [2118, 1062, 60], [2078, 940, 56]]) pool(...q);
  for (const q of [[1343, 781, 30], [1624, 1262, 76], [428, 984, 74], [1886, 838, 34], [470, 930, 30], [2030, 912, 30]]) wax(...q);
  // wax that has run down the last shaft of the west side for a hundred years, one fall over another
  { const [x, y, z] = deep(624, 424, 53.6); c.put('hallWickFall', x, z, 0.35, 1, y - 15.2, 0.95); for (const [a, k, wide, top] of [[-10.4, 2.45, 1.06, 12.1], [10.4, 1.7, 1.02, 12.0]]) { c.put('hallFlowSheetA', ...onWinch(a, 0.83 - 0.225 * k), WINCH.yaw, k, top, wide); c.put('hallFlowSheetB', ...onWinch(a + 0.05, 0.86 - 0.17 * k), WINCH.yaw, k * 0.75, top + 0.35, 0.56); c.put('hallFlowSheetB', ...onWinch(a - 0.05, 0.84 - 0.12 * k), WINCH.yaw, k * 0.52, top - 0.5, 0.54); } }
  for (const [u, v, k] of [[1606, 76, 1.0], [1628, 40, 1.35], [1664, 14, 0.8]]) { const [x, y, z] = deep(u, v, 60.5); c.put('hallFlowIcicles', x, z - 0.2, A2.yaw, 2.3 * k, y, 1.5 * k); }
  { const [x, z] = px(1040, 1196); c.put('hallFlowFloor', x - 1.9, z + 0.3, atan2(-x, -1 - z) - 0.35, 1.15, 0, 1.0); }
  // over the corners of the court on either hand
  c.put('hallFlowRailA', 20.5, 7.2, 0.75, 1.9, 0, 1.1); 
  great(2156, 990, 128); great(2184, 984, 92); great(396, 1040, 84); great(408, 1004, 60); pool(205, 1262, 80, { y: DOWN, wide: 0.62, turn: 0.5 });
  const up = (u, v, h) => { const [x, z] = px(u, v, UP); c.put('hallWickCandles', x, z, R(TAU), (h * at.metre(x, z)) / 1.28, UP); };
  for (const q of [[412, 750, 34], [2376, 792, 34], [2230, 747, 26], [1446, 690, 34]]) up(...q); pool(320, 756, 50, { y: UP, wide: 0.6, turn: 0.4 }); pool(2176, 748, 54, { y: UP, wide: 0.5, turn: -0.3 });
  const wash = [], stick = (u, v, top) => { const [x, z] = px(u, v, UP); c.base = UP; const s = c.stand('lampCandelabra', u, v, { top, yaw: R(TAU), solid: 0.35 }); c.base = 0; warm.push([x, UP + 3.4, z, 6 * (s.k / 1.9)], [x * 0.985, UP + 5.8, z - 0.6, 5 * (s.k / 1.9)]); if (u > 200) wash.push([x, UP + 5.0, z + 0.9, 5.4, 9.5, 0.42, [0.34, 0.165, 0.05]]); };
  const warm = []; for (const [x, y, z, k] of [[-30.6, 21, -3, 0.75], [-30.2, 21, -8, 1.0], [-29.6, 21, -14, 1.0], [-26.5, 21, -17, 0.4], [-31, 6, -1, 0.7], [-30.6, 7, -11, 0.8], [-27.6, 6, -20.5, 0.7], [-43, 23, -3, 1.3], [-43, 23, -14, 1.3], [...onWinch(-9.5, 6.5), 3].map((v, i, a) => [a[0], a[2], a[1]][i]).concat(0.9), [...onWinch(5.5, 7), 3].map((v, i, a) => [a[0], a[2], a[1]][i]).concat(0.9)]) warm.push([x, y, z, k]); stick(366, 742, 590); stick(164, 728, 612); stick(2116, 716, 588); stick(2418, 796, 598); stick(1494, 700, 572);
  // over the strings of the walls, on the beam, and over the kerbs
  { const y = UP + 17.95; for (const [kind, u, a, b, k, wide] of [['hallFlowRailA', 82, W1, W2, 2.3, 1.5], ['hallFlowRailB', 184, W1, W2, 2.2, 1.1], ['hallFlowRailB', 384, W2, W3, 1.7, 1.0], ['hallFlowRailA', 494, W2, W3, 1.9, 1.3], ['hallFlowRailB', 1334, N1, N2, 1.7, 1.1], ['hallFlowRailA', 1414, N1, N2, 2.1, 1.4], ['hallFlowRailB', 2288, E3, E2, 1.9, 1.2], ['hallFlowRailA', 2392, E3, E2, 2.4, 1.5]]) flow(kind, u, a, b, y, k, wide, 1.42); }
  for (const [kind, a, k, wide] of [['hallFlowRailA', -6.0, 2.3, 1.8], ['hallFlowRailB', 4.5, 2.3, 1.55]]) c.put(kind, ...onWinch(a, 0.85 - 0.225 * k), WINCH.yaw, k, 24.45, wide);
  { const E = 0.62; flow('hallFlowRailA', 955, S14, S0, 0, 2.05, 1.3, E); flow('hallFlowRailC', 1935, S1, S2, 0, 2.0, 1.35, E); flow('hallFlowRailB', 1880, S1, S2, 0, 1.6, 1.1, E); flow('hallFlowRailA', 2226, S3, S4, 0, 1.6, 1.0, E); flow('hallFlowLongA', 112, [-35, 3.3], [-27.6, 3.3], UP, 1.9, 1.15, E); flow('hallFlowLongB', 2462, [27.6, 3.3], [35, 3.3], UP, 1.9, 1.15, E); }
  { const [x, z] = px(610, 730, UP); c.put('hallFlowRailC', x, z, 0.5, 1.9, UP, 1.5); }
  { const y = atan2(0.6, 0.8), [bx, bz] = line(9.5, 17.5); c.block(bx, -0.85, bz, 2.6, 0.9, 1.5, [0x2a241f, 0x6b5f52], y); c.put('hallFlowPost', ...line(9.75, 17.5), y, 1.45, -0.4, 1.75); }

  /* ---------- the other rooms ---------- */
  const set = (kind, x, z, yaw, k, r = 0, y = 0) => { c.put(kind, x, z, yaw, k, y); if (r) c.solid(x, z, r); };
  const crowd = (x, z, k = 1) => { c.put('hallWickCandles', x, z, R(TAU), k); c.put('hallWickCandles', x + 0.9 * k, z + 0.35 * k, R(TAU), 0.7 * k); c.spill(x, z, 0.8 * k); };
  // rope laid down in a coil as high as a man, and its end beside it
  const coil = (x, z, r, high, y = 0, t = 0.2) => { const P = []; for (let h = 0; h < high; h++) for (let i = 0; i < 26; i++) { const a = ((i + h * 26) / 26) * TAU; P.push([x + sin(a) * (r - (h % 2) * 0.1), z + cos(a) * (r - (h % 2) * 0.1), y + (h + i / 26) * t * 1.75]); } for (let i = 1; i < 7; i++) P.push([x + r * 0.2 * i, z + r + i * 0.35, y + max(0, high * t * 1.75 - i * 0.5)]); c.add(laid(P, t)); c.solid(x, z, r + 0.35); };
  { // the stair foot: an altar to the candles that went out, between two lanterns
    c.base = DOWN; const on = (a, b) => [foot.x + a * 0.6 + b * 0.8, foot.z + a * 0.8 - b * 0.6];
    { const [x, z] = on(-4.7, 0); set('hallAltar', x, z, 0.6435, 1.15, 1.7); c.put('lampNiche', ...on(-7.4, 0), 0.6435 + H, 1.1); c.solid(...on(-4.7, 1.4), 1.2); c.solid(...on(-4.7, -1.4), 1.2); for (const s of SIDES) { set('hallLantern', ...on(-5.2, s * 3.4), R(TAU), 1.05, 0.6); crowd(...on(-4.6, s * 2.6), 0.9); } }
    for (const b of [-5.2, 5.2]) { const q = on(-7.6, b); c.put('hallRuin', ...q, 0.6435 + H, 0.72, 0, 0.62); c.block(q[0], -6.0, q[1], 4.4, 12, 1.9, [0x6a5f52, 0xa09280], 0.6435 + H); c.solid(...q, 0.9); }
    crowd(...on(5.2, 3.4), 1.1); crowd(...on(5.4, -1.6), 0.8); coil(...on(5.0, -4.0), 1.15, 6, 0, 0.12);
  }
  { // the rope yard: a small winch at the back, spare drums, and the great coil in the middle
    c.base = DOWN; const on = (a, b) => [yard.x + a * 0.8 + b * 0.6, yard.z - a * 0.6 + b * 0.8], turn = 0.6435;
    { const q = on(-1.0, -5.6); set('hallWickWinch', ...q, turn, 0.4); for (const a of [-4.4, -2.6, -0.8, 1, 2.6]) c.solid(...on(a, -5.6), 1.6); }
    for (const [a, k] of [[-6.6, 0.95], [0.2, 0.8], [6.8, 1.0]]) { const q = on(a, -9.0); c.put('hallRuin', ...q, turn, k, 0, 1.02); c.block(q[0], -7.0, q[1], 6.9, 14, 2.4, [0x6a5f52, 0xa09280], turn); }
    coil(...on(-0.6, 1.4), 1.9, 6, 0, 0.19);
    for (const [a, b, y, k] of [[-7.4, -0.4, 0.3 + H, 0.95], [6.8, 4.4, 2.0 + H, 0.95]]) set('hallSpindleSpool', ...on(a, b), y, k, 1.9);
    set('hallBarrel', ...on(7.6, -3.4), 0.4, 1.25, 0.8); set('hallBarrel', ...on(8.3, -2.1), 1.4, 1.25, 0.8); set('hallTub', ...on(-3.8, 6.2), 0, 1.1, 1.5); set('hallRack', ...on(-8.6, 2.6), 0.6435 + H, 1.3, 1.2); coil(...on(3.4, 6.0), 1.1, 6, 0, 0.12); crowd(...on(-7.6, -4.6), 1.1); crowd(...on(7.6, 1.0), 1.0); crowd(...on(0.4, 6.8), 0.9); crowd(...on(-8.3, 5.8), 1.2);
    for (const s of SIDES) set('hallLantern', ...on(s * 8.6, -6.4), R(TAU), 1.2, 0.6);
  }
  { // the rope gallery: the great drum that feeds the winch
    c.base = UP; set('hallSpool', -41.2, 0.2, H, 2.5, 2.6); c.solid(-43.4, 0.2, 2); c.solid(-39, 0.2, 2); c.add(laid([[-40.4, -1.9, 0.2], [-40, -3.2], [-38.2, -4.4], [-39.6, -6.6], [-42.4, -7.4], [-43.2, -9.6], [-41.4, -11.4], [-39.6, -10.6]].map(([x, z, y = 0]) => [x, z, y]), 0.2));
    set('hallSpool', -44, -23.6, 0.4, 1.5, 1.8); coil(-44.8, -8.6, 1.2, 7, 0, 0.13); coil(-38.8, -22.6, 1.05, 6, 0, 0.12); set('hallRack', -49.4, -12, H, 1.2, 1); set('lampCandelabra', -39.4, -15.2, 0.4, 1.8, 0.7); set('hallHeapBig', -45.2, -19.6, 0, 1.6, 1.0); c.spill(-44.6, -18.6, 1.6); set('hallBarrel', -49.6, -4.6, 0, 1.3, 0.8); hung(-41.6, -17.4, 11.0, 1.4, 14);
    for (const [x, z, k] of [[-44.6, -3.6, 1.2], [-38.4, 2.4, 0.9], [-50.2, -22, 1.2], [-50.2, 1.6, 1.0], [-44.8, -12.6, 1], [-37, -25.4, 1.1]]) crowd(x, z, k);
  }
  { // the wick gallery: where the wicks are dipped, and hung up to dry
    c.cauldron(41.6, -0.4, 1.05); set('hallDip', 44.6, -9.6, H, 1.6, 1.8); set('hallTub', 38.0, 1.4, 0, 0.9, 1.2); for (const [x, z, y] of [[50.3, 0, -H], [50.3, -4.2, -H], [50.3, -12.6, -H]]) set('hallRack', x, z, y, 1.35, 1.2);
    set('lampCandelabra', 46.8, -10.8, 0.4, 1.8, 0.7); set('lampCandelabra', 39.0, -21.4, 1.4, 1.8, 0.7); c.put('hallFlowFloor', 40.6, -14.4, 0.6, 1.2); set('hallTable', 44.4, -12.4, H, 1.3, 1.5);  set('hallMould', 39.0, -18.6, 0.4, 1.2, 1.7);
    for (const [x, z, k] of [[45.0, -3.2, 1.2], [45.2, 1.6, 1], [44.6, -15.4, 1], [36.6, -19.4, 1.0], [47.4, -24.0, 1.2]]) crowd(x, z, k);
  }
  { // the winding loft: the drum that takes up the end of the line
    set('hallSpool', 10.6, -36.4, 0, 2.5, 2.1); c.solid(10.6, -39.0, 2.1); c.solid(10.6, -33.8, 2.1); set('hallAltar', 0.6, -39.4, 0, 1.15, 1.5); c.solid(-0.8, -39.4, 1.2); c.solid(2.0, -39.4, 1.2); c.add(laid([[9.4, -34, 0.4], [7.8, -33.2], [6.2, -34.2], [5.6, -36.6], [7.6, -37.6], [5.6, -37.4], [3.4, -36.2]].map(([x, z, y = 0]) => [x, z, y]), 0.16)); crowd(7.6, -40.6, 1.1); crowd(-0.6, -32.6, 0.9); set('hallRack', -1.7, -36.0, H, 1.1, 1); set('hallBarrel', -1.5, -33.0, 0, 1.15, 0.75);  for (const [x, z, k] of [[-1.6, -31.2, 1], [11.4, -41, 1.1], [4.2, -40.8, 0.6]]) crowd(x, z, k);
    c.base = 0;
  }

  // the stone of the rails and of the vaults below is darker in this painting, and the walls are smoother: [red, green, blue, relief]
  { const LOOK = { hallRailFine: [0.62, 0.575, 0.52, 1], hallPostFine: [0.6, 0.555, 0.505, 1], hallRailWaxFine: [0.86, 0.81, 0.74, 1], hallPostWaxFine: [0.86, 0.81, 0.74, 1], hallTall: [0.7, 0.68, 0.68, 0.8], hallColumn: [0.7, 0.68, 0.68, 0.8], hallWickBay: [0.77, 0.73, 0.69, 0.5], hallWickPier: [0.78, 0.735, 0.69, 0.5], hallWickStub: [0.72, 0.68, 0.64, 0.6], hallSpan: [0.8, 0.76, 0.72, 0.8], hallCandleSpire: [0.84, 0.75, 0.66, 1], ...Object.fromEntries(['hallFlowRailA', 'hallFlowRailB', 'hallFlowRailC', 'hallFlowLongA', 'hallFlowLongB', 'hallFlowIcicles', 'hallFlowPost', 'hallFlowSheetA', 'hallFlowSheetB'].map((k) => [k, [0.76, 0.75, 0.72, 1, 0.4, 0.02]])), hallFlowFloor: [0.78, 0.74, 0.68, 1, 0.3, 0.02], hallWickSteps: [0.68, 0.66, 0.63, 1], hallStepsFine: [0.68, 0.66, 0.63, 1], hallWickFall: [0.86, 0.86, 0.86, 1, 0.35, 0.02], hallWickWinch: [0.9, 0.98, 1.1, 1.4, 0.5, 0] }, skins = new Map(); let left = 120;
    c.w.anim.push(() => { if (left-- <= 0) return; c.w.g.traverse((m) => { const q = m.isMesh && !m.userData.wick && LOOK[m.parent?.name]; if (!q || !m.material?.isMeshStandardMaterial) return; m.userData.wick = true; const base = m.material, key = m.parent.name + base.uuid; if (!skins.has(key)) { const n = base.clone(); n.color.multiply(new T.Color().setRGB(q[0], q[1], q[2])); if (n.normalScale) n.normalScale = n.normalScale.clone().multiplyScalar(q[3]); if (q[4]) { n.roughness = q[4]; n.emissive = new T.Color().setRGB(q[5], q[5] * 0.78, q[5] * 0.5); } const tower = m.parent.name === 'hallCandleSpire', wall = /^hallWick(Bay|Pier|Stub)$/.test(m.parent.name); // dark brown stone under pale wax: only its dark tones go darker
      n.onBeforeCompile = (a, b) => { base.onBeforeCompile.call(base, a, b); if (wall) a.fragmentShader = a.fragmentShader.replace('#include <opaque_fragment>', '{ float x = cameraPosition.x - dot(viewMatrix[0].xyz, vViewPosition); outgoingLight *= 1. - .14 * smoothstep(26., 33., x) + .1 * smoothstep(-24., -30., x); }\n#include <opaque_fragment>'); if (tower) a.fragmentShader = a.fragmentShader.replace('#include <opaque_fragment>', '{ float l = dot(outgoingLight, vec3(.3, .59, .11)), hot = smoothstep(1.7, 4., outgoingLight.r / max(outgoingLight.b, .001)); outgoingLight = mix(outgoingLight, l * vec3(1.24, .96, .68), .5 * hot); outgoingLight *= mix(vec3(.46, .4, .35), vec3(1.14, 1.04, .88), smoothstep(.07, .3, l)); }\n#include <opaque_fragment>'); }; const was = base.customProgramCacheKey?.() ?? ''; n.customProgramCacheKey = () => (tower ? was + ' wick tower' : wall ? was + ' wick wall' : was); skins.set(key, n); } m.material = skins.get(key); }); }); }

  /* ---------- light and air ---------- */
  // what falls on the great shafts from the candelabra beside them, and less of it on the dark foreground
  Object.defineProperty(c.w, 'near', { configurable: true, get() { return this.nearer; }, set(f) { this.nearer = (list) => [...f(list).map(([x, y, z, k]) => [x, y, z, k * (z > 9 ? 0.09 : 0.55)]), ...warm]; } });
  for (const l of [...c.w.lamps, ...c.w.glints]) l[3] *= 0.5;
  for (const l of [...c.w.lamps, ...c.w.glints]) if (l[0] > 17 && l[2] < -30) l[4] = -40; else if (l[2] > 22 || l[1] > 3 && abs(l[0]) > 36) l[3] *= 0.5; // there is no floor under the tower for its candles to shine on
  // three great soft lights that are nobody's: before the winch, over the floor, and under the west side. The hall may not shorten their reach
  { const a = onWinch(0, 13); for (const [x, y, z, k, hue, far] of [[a[0], 21, a[1], 36, 0xffdcb8, 46], [3, 14, 3, 25, 0xffeedd, 40], [-27.6, 20, -4, 22, 0xfff0e4, 34]]) c.w.lamps.push(Object.defineProperty([x, y, z, k, -40, hue], 6, { get: () => far, set() {}, enumerable: true })); }
  { const L = [], hang = (u, v, Z, w, h, k, hue) => { const [x, y, z] = deep(u, v, Z); L.push([x, y, z, (w * Z) / 1235, (h * Z) / 1235, k, ...(hue ? [hue] : [])]); }, dusk = [0.15, 0.146, 0.155], pale = [0.125, 0.123, 0.132];
    for (const q of [[1852, 420, 70, 420, 640, 0.42, [0.3, 0.17, 0.075]], [190, 1010, 29.4, 480, 300, 0.6, [0.034, 0.034, 0.04]], [1850, 650, 62, 640, 420, 0.5, [0.27, 0.155, 0.078]], [1850, 785, 65, 640, 120, 0.8, dusk], [1700, 795, 64, 460, 130, 0.5, dusk], [1950, 795, 64, 500, 130, 0.5, dusk], [1820, 805, 62, 700, 90, 0.8, dusk], [1720, 868, 60, 620, 170, 1.3, dusk], [1960, 878, 60, 620, 170, 1.3, dusk], [1840, 970, 58, 900, 260, 1.3, dusk], [1640, 770, 63, 300, 90, 0.6, dusk], [1620, 620, 90, 300, 300, 0.35, dusk], [2060, 640, 90, 300, 320, 0.35, dusk], [860, 690, 62, 500, 260, 0.7], [1120, 720, 64, 420, 220, 0.7], [900, 520, 60, 640, 460, 1.1, [0.062, 0.068, 0.085]], [1080, 420, 61, 640, 560, 0.9, [0.056, 0.063, 0.083]], [960, 690, 58, 820, 260, 1.5, [0.075, 0.08, 0.098]], [1100, 640, 57, 420, 240, 1.2, [0.07, 0.076, 0.094]], [1935, 70, 80, 130, 200, 0.8, [0.15, 0.145, 0.15]], [1985, 10, 82, 220, 200, 0.7, [0.13, 0.13, 0.14]], [470, 660, 66, 260, 200, 0.6], [180, 660, 62, 200, 200, 0.6], [1380, 640, 80, 240, 130, 0.6], [2300, 660, 70, 240, 170, 0.6], [1590, 640, 88, 460, 260, 0.7, dusk], [2110, 640, 88, 420, 260, 0.7, dusk], [2380, 1000, 29, 600, 340, 1.15, [0.012, 0.012, 0.014]], [2380, 1190, 28, 760, 330, 0.8, [0.075, 0.08, 0.095]], ...[[2520, 1400, 27, 1100, 560, 4.6, 0], [2470, 1350, 19.4, 620, 260, 0.75, 0], [2280, 1430, 25, 420, 260, 2.0, 2], [2240, 1240, 25, 330, 200, 1.7, 0], [2420, 1190, 26, 380, 170, 1.3, 1], [2560, 1230, 25, 380, 240, 1.8, 0], [2350, 1320, 23, 360, 200, 2.2, 1], [2200, 1360, 22, 260, 200, 2.0, 0], [2500, 1360, 22, 420, 210, 2.4, 0], [2300, 1430, 21, 420, 180, 2.4, 0], [2450, 1290, 23, 300, 130, 1.8, 1]].map((q) => [...q.slice(0, 6), [[0.115, 0.111, 0.116], [0.055, 0.054, 0.058], [0.15, 0.146, 0.15]][q[6]]]), [2380, 1330, 24, 860, 500, 1.3, pale], [2540, 1200, 26, 560, 420, 1.1, pale], [2240, 1420, 23, 420, 300, 1.2, pale], [2440, 1440, 20, 800, 380, 1.4, pale], [60, 1090, 31, 420, 180, 0.55, [0.085, 0.09, 0.1]], [330, 1130, 30, 300, 120, 0.4, [0.085, 0.09, 0.1]]]) hang(...q); L.push(...wash); for (const x of [-46, -36, 46]) L.push([x, -10.5, 5.2, 17, 12, 1.7, [0.05, 0.054, 0.066]], [x + 3, -14, 6, 20, 12, 1.8, [0.06, 0.064, 0.076]]); c.add(mist(L, c.w.time)); const D = mist(L.filter((q) => q[5] > 4), c.w.time, true); D.renderOrder = 7.2; c.add(D); }
}
