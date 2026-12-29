// The paving of the painted halls: worn flags of every size laid in courses, and the great rings let into them.
import { T, TAU, rng } from './gfx.js';
import { paint, stone } from './terrace_parts.js';
import { candlelit } from './candle_field.js';

const { sin, cos, max, min, sqrt, floor, hypot } = Math;
export const TILE = 15; // metres that one painting of flags covers, for whoever paints flags of their own
const FINE = 12; // and those below

export const lit = (m, key) => {
  const before = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => { before.call(m, s, r); candlelit(s, 1, [1.9, 1.14, 0.52], 0.34); };
  m.customProgramCacheKey = () => key;
  return m;
};
const grey = (R, k = 1, a = 1, vary = 1) => { const v = R(-7, 7) * vary, h = R(-0.07, 0.07) * vary; return `rgba(${(146 * k * (1 + h) + v) | 0},${(135 * k + v * 0.95) | 0},${(123 * k * (1 - h * 1.3) + v * 0.8) | 0},${a})`; };
// soot and the tread of feet, over whatever is there. Drawn again past every edge, so that the painting repeats without a seam
function wear(c, R, S, n, wrap = true) {
  for (let i = 0; i < n; i++) {
    const x = R(S), y = R(S), r = R(0.03, 0.16) * S, col = R() < 0.62 ? '20,15,12' : '196,174,140', a = col[0] === '2' ? R(0.08, 0.24) : R(0.03, 0.1);
    for (const u of wrap ? [-S, 0, S] : [0]) for (const v of wrap ? [-S, 0, S] : [0]) {
      if (x + u + r < 0 || x + u - r > S || y + v + r < 0 || y + v - r > S) continue;
      const g = c.createRadialGradient(x + u, y + v, 0, x + u, y + v, r);
      g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`);
      c.fillStyle = g; c.fillRect(x + u - r, y + v - r, 2 * r, 2 * r);
    }
  }
}
const grain = (c, R, S, n) => { for (let i = 0; i < n; i++) { const d = R() < 0.6; c.fillStyle = d ? `rgba(26,20,16,${R(0.05, 0.22)})` : `rgba(205,186,154,${R(0.03, 0.12)})`; const w = R(1, 4); c.fillRect(R(S), R(S), w, R(1, 3)); } };
// a crack wanders from one place to another
const crack = (c, R, x, y, u, v, w) => { c.lineWidth = w; c.beginPath(); c.moveTo(x, y); const n = 5; for (let i = 1; i <= n; i++) { const k = i / n, d = hypot(u - x, v - y) * 0.09 * (i < n); c.lineTo(x + (u - x) * k + R(-d, d), y + (v - y) * k + R(-d, d)); } c.stroke(); };

// One stone, once its colour is on: a hewn, pitted face, bites out of the edge, a lip that takes the light on one side and lies in the dark on the
// other. E: its outline, U: how many units of the canvas a metre is. Whoever paints flags of their own may use it as well
export function worn(c, E, R, U, much = 1) {
  const xs = E.map((p) => p[0]), ys = E.map((p) => p[1]), x0 = min(...xs), y0 = min(...ys), w = max(...xs) - x0, h = max(...ys) - y0, area = (w * h) / (U * U), trace = () => { c.beginPath(); E.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
  const blot = (x, y, r, n, col) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < n; i++) { const a = (i / n) * TAU + R(-0.3, 0.3), q = r * R(0.55, 1.15); c.lineTo(x + cos(a) * q, y + sin(a) * q); } c.closePath(); c.fill(); };
  c.save(); trace(); c.clip();
  for (let i = 0, n = area * 34 * much; i < n; i++) { const d = R() < 0.55; blot(x0 + R(w), y0 + R(h), R(0.02, 0.13) * U, 7, d ? `rgba(24,18,15,${R(0.08, 0.28)})` : `rgba(214,196,166,${R(0.05, 0.18)})`); }
  for (let i = 0, n = area * 22 * much; i < n; i++) { const x = x0 + R(w), y = y0 + R(h), r = R(0.005, 0.018) * U; blot(x + r * 0.5, y + r * 0.6, r * 1.3, 5, 'rgba(216,198,168,.22)'); blot(x, y, r, 5, `rgba(18,13,11,${R(0.3, 0.65)})`); }
  // the light lies across the floor from one side
  for (const wide of [1, 0]) for (let i = 0; i < E.length; i++) {
    const [x, y] = E[i], [u, v] = E[(i + 1) % E.length], l = hypot(u - x, v - y) || 1, k = ((v - y) * 0.6 - (u - x) * 0.8) / l;
    c.lineWidth = (wide ? 0.07 : 0.026) * U; c.strokeStyle = k > 0 ? `rgba(222,204,174,${k * (wide ? 0.1 : 0.34)})` : `rgba(14,10,8,${-k * (wide ? 0.26 : 0.5)})`; c.beginPath(); c.moveTo(x, y); c.lineTo(u, v); c.stroke();
  }
  for (const [x, y] of E) if (R() < 0.13 * much) { const r = R(0.025, 0.1) * U; blot(x + r * 0.22, y + r * 0.26, r * 1.12, 8, 'rgba(210,190,158,.4)'); blot(x, y, r, 8, 'rgba(26,20,16,.86)'); }
  c.restore();
}

let flags;
export function paving() {
  if (flags) return flags;
  const S = 2048, M = S / FINE, R = rng(9127), c = paint(S);
  c.fillStyle = '#30271e'; c.fillRect(0, 0, S, S);
  // The courses wander a little, and the wander repeats with the painting
  const wob = (y, x) => (sin((x / S) * TAU * 3 + y * 0.031) + 0.7 * sin((x / S) * TAU * 7 + y * 0.017)) * (y % S < 1 || S - y < 1 ? 0 : 0.045 * M);
  // one stone from its corners: worn edges, now and then broken into pieces that have moved apart
  const flag = (P0) => {
    const xs = P0.map((p) => p[0]), x0 = min(...xs), x1 = max(...xs), seed = R(1e6) | 0, tone = R(0.8, 1.06), broken = R();
    for (const u of [0, ...(x1 > S ? [-S] : []), ...(x0 < 0 ? [S] : [])]) {
      const Q = rng(seed); c.save(); c.translate(u, 0);
      let parts = [P0];
      const cutUp = (P) => { // from a place on one side to a place on another
        const n = P.length, i = Q(n) | 0, j = (i + (n < 5 ? 2 : 1 + (Q(n - 2) | 0))) % n, on = (k) => { const a = P[k], b = P[(k + 1) % n], t = Q(0.25, 0.75); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
        if (i === j) return [P]; const p = on(i), q = on(j), A = [p], B = [q];
        for (let k = (i + 1) % n; ; k = (k + 1) % n) { A.push(P[k]); if (k === j) break; } A.push(q);
        for (let k = (j + 1) % n; ; k = (k + 1) % n) { B.push(P[k]); if (k === i) break; } B.push(p);
        return [A, B];
      };
      if (broken < 0.36) parts = parts.flatMap(cutUp); if (broken < 0.15) parts = parts.flatMap(cutUp);
      for (const P of parts) {
        const mx = P.reduce((t, p) => t + p[0], 0) / P.length, my = P.reduce((t, p) => t + p[1], 0) / P.length, small = parts.length > 1, g = small ? Q(0.4, 1.4) : Q(0.7, 1.8), t = tone * (small ? Q(0.93, 1.07) : 1);
        const E = []; P.forEach(([X, Y], i) => { // drawn in from the joint, each side a little uneven, corners worn round
          const [U, V] = P[(i + 1) % P.length], d = hypot(U - X, V - Y), n = max(2, (d / 26) | 0);
          for (let k = 0; k < n; k++) { const f = (k + (k ? Q(-0.25, 0.25) : 0)) / n, px = X + (U - X) * f, py = Y + (V - Y) * f, l = hypot(px - mx, py - my) || 1, pull = g + (k ? Q(0, 1.7) : Q(2, 6)); E.push([px - ((px - mx) / l) * pull, py - ((py - my) / l) * pull]); }
        });
        c.beginPath(); E.forEach(([X, Y], i) => (i ? c.lineTo(X, Y) : c.moveTo(X, Y))); c.closePath(); c.fillStyle = grey(Q, t, 1, 0.4); c.fill(); c.save(); c.clip();
        const a = Q(TAU), r = 0.6 * hypot(x1 - x0, 60), sag = Q(0.06, 0.2), f = c.createLinearGradient(mx - cos(a) * r, my - sin(a) * r, mx + cos(a) * r, my + sin(a) * r);
        f.addColorStop(0, `rgba(214,196,168,${sag * 0.55})`); f.addColorStop(0.5, 'rgba(0,0,0,0)'); f.addColorStop(1, `rgba(14,10,8,${sag})`); c.fillStyle = f; c.fillRect(mx - 3 * r, my - 3 * r, 6 * r, 6 * r);
        c.lineWidth = 9; c.strokeStyle = 'rgba(20,15,12,.28)'; c.stroke(); c.lineWidth = 4; c.strokeStyle = `rgba(206,186,156,${Q(0.05, 0.2)})`; c.stroke(); // a dark hollow along the joint and a worn lip
        worn(c, E, Q, M, 0.3);
        if (!small && Q() < 0.3) { c.strokeStyle = 'rgba(18,13,11,.8)'; const [i, j] = [E[Q(E.length) | 0], E[Q(E.length) | 0]]; crack(c, Q, ...i, ...j, 2.6); }
        c.restore();
      }
      c.restore();
    }
  };
  const rows = []; let y = 0; while (y < S) { let h = R(0.62, 1.3) * M; if (S - y - h < 0.6 * M) h = S - y; rows.push([y, h]); y += h; }
  for (const [y0, h] of rows) {
    const cuts = []; { let x = 0; while (x < S) { let w = R(0.7, 1.9) * M; if (S - x - w < 0.7 * M) w = S - x; cuts.push([x, w, R(-0.13, 0.13) * M, R(-0.13, 0.13) * M]); x += w; } } const x0 = R(S);
    cuts.forEach(([x, w, t0, b0], i) => { // neighbours share their leaning joint
      const [, , t1, b1] = cuts[(i + 1) % cuts.length], at = (x0 + x) % S, l = at, r = at + w, Y0 = (X) => y0 + wob(y0, X), Y1 = (X) => y0 + h + wob(y0 + h, X);
      const P = [[l + t0, Y0(l + t0)], [r + t1, Y0(r + t1)], [r + b1, Y1(r + b1)], [l + b0, Y1(l + b0)]];
      if (h > 1.0 * M && w < 1.3 * M && R() < 0.45) { const k = R(0.4, 0.6), a = [l + t0 + (b0 - t0) * k, y0 + h * k], b = [r + t1 + (b1 - t1) * k, y0 + h * (k + R(-0.08, 0.08))]; flag([P[0], P[1], b, a]); flag([a, b, P[2], P[3]]); } else flag(P);
    });
  }
  wear(c, R, S, 320); grain(c, R, S, 60000);
  flags = lit(stone(c, 1.9), 'hall flags'); for (const t of [flags.map, flags.normalMap]) t.repeat.setScalar(TILE / FINE); flags.userData.keep = true; flags.roughness = 0.7; flags.color.setRGB(1.16, 1.1, 1.02);
  return flags;
}

// Courses of worn wedges between low carved bands. look: '' | 'runes' | 'seals' | 'gilt'. great: the floor of a court.
// B: courses of stone [from, to, how many], C: carved bands [from, to, how many signs], both as parts of the radius
export function rings(R, great, look) {
  const S = great ? 2048 : 1024, c = paint(S); c.translate(S / 2, S / 2); c.scale(S / 2, S / 2);
  const gold = look === 'gilt', gap = great ? 0.0019 : 0.0042, arc = (r, a = 0, b = TAU, back = false) => c.arc(0, 0, r, a, b, back);
  c.fillStyle = '#2a231e'; c.beginPath(); arc(0.995); c.fill();
  const course = (r0, r1, n) => {
    let a = R(TAU); const end = a + TAU, mean = TAU / n;
    while (a < end - 1e-3) {
      let w = mean * R(0.62, 1.42); if (end - a - w < mean * 0.6) w = end - a; const b = a + w, g0 = gap / max(r0, 0.05), g1 = gap / r1, d = R(-1, 1) * gap;
      c.beginPath(); arc(r1 - gap - Math.abs(d), a + g1, b - g1); arc(r0 + gap, b - g0, a + g0, true); c.closePath(); c.fillStyle = grey(R, R(0.6, 1.2)); c.fill();
      c.lineWidth = gap; c.strokeStyle = `rgba(198,178,148,${R(0.04, 0.13)})`; c.stroke();
      { const n = max(3, ((w * r1 * (great ? 11 : 3.4)) / 0.3) | 0), E = []; for (let i = 0; i <= n; i++) { const q = a + g1 + (w - 2 * g1) * (i / n); E.push([cos(q) * (r1 - gap), sin(q) * (r1 - gap)]); } for (let i = n; i >= 0; i--) { const q = a + g0 + (w - 2 * g0) * (i / n); E.push([cos(q) * (r0 + gap), sin(q) * (r0 + gap)]); } worn(c, E, R, 1 / (great ? 11 : 3.4), 0.8); }
      if (R() < 0.3) { const p = R(0.25, 0.75) * w + a, q = p + R(-0.2, 0.2) * w; c.strokeStyle = 'rgba(18,13,11,.8)'; crack(c, R, cos(p) * r0, sin(p) * r0, cos(q) * r1, sin(q) * r1, gap); }
      a = b;
    }
  };
  const groove = (r, w = gap * 2.6) => { c.lineWidth = w * 2; c.strokeStyle = 'rgba(16,12,10,.92)'; c.beginPath(); arc(r); c.stroke(); c.lineWidth = w * 0.8; c.strokeStyle = gold ? 'rgba(188,140,74,.75)' : 'rgba(196,160,108,.62)'; c.beginPath(); arc(r + w * 0.9); c.stroke(); };
  const band = (r0, r1, n) => {
    c.fillStyle = '#8f8170'; c.beginPath(); arc(r1); arc(r0, TAU, 0, true); c.fill(); for (let i = 0; i < n / 4; i++) { const a = R(TAU); c.lineWidth = gap; c.strokeStyle = 'rgba(18,13,11,.7)'; c.beginPath(); c.moveTo(cos(a) * r0, sin(a) * r0); c.lineTo(cos(a) * r1, sin(a) * r1); c.stroke(); }
    const m = (r0 + r1) / 2, h = (r1 - r0) * 0.33;
    for (const [col, off] of [['rgba(20,15,12,.85)', 0], [gold ? 'rgba(206,156,86,.8)' : 'rgba(206,170,118,.62)', gap * 0.6]]) {
      c.lineWidth = gap * 1.05; c.strokeStyle = col;
      for (let i = 0; i < n; i++) {
        c.save(); c.rotate((i / n) * TAU); c.translate(m + off, off); c.beginPath();
        if (look === 'runes') { const k = (i * 7) % 6; c.moveTo(-h, 0); c.lineTo(h, 0); if (k & 1) { c.moveTo(-h * 0.2, 0); c.lineTo(h * 0.5, h * 0.7); } if (k & 2) { c.moveTo(h * 0.4, 0); c.lineTo(-h * 0.2, -h * 0.7); } if (k > 3) c.rect(-h * 0.4, -h * 0.4, h * 0.8, h * 0.8); }
        else if (i % 2) c.arc(0, 0, h * 0.72, 0, TAU); else { c.moveTo(0, -h * 1.4); c.quadraticCurveTo(h, 0, 0, h * 1.4); c.quadraticCurveTo(-h, 0, 0, -h * 1.4); }
        c.stroke(); c.restore();
      }
    }
  };
  const B = great ? [[0, 0.075, 1], [0.075, 0.17, 7], [0.21, 0.31, 13], [0.31, 0.43, 17], [0.48, 0.6, 22], [0.6, 0.73, 27], [0.78, 0.89, 34], [0.945, 0.99, 44]] : [[0, 0.17, 1], [0.17, 0.4, 8], [0.49, 0.7, 13], [0.7, 0.87, 17]];
  for (const q of B) course(...q);
  if (great) { band(0.17, 0.21, 34); band(0.43, 0.48, 72); band(0.73, 0.78, 110); band(0.89, 0.945, 128); for (const r of [0.075, 0.17, 0.21, 0.43, 0.48, 0.73, 0.78, 0.89, 0.945]) groove(r); }
  else { band(0.4, 0.49, 30); band(0.87, 0.97, 56); for (const r of [0.17, 0.4, 0.49, 0.87, 0.97]) groove(r); }
  if (look === 'seals') for (let i = 0; i < 8; i++) { c.save(); c.rotate((i / 8) * TAU + 0.2); c.translate(0.665, 0); c.fillStyle = '#8f8170'; c.beginPath(); c.arc(0, 0, 0.062, 0, TAU); c.fill(); for (const [col, w] of [['#1a1411', 0.009], [gold ? '#b68a4c' : '#8a7354', 0.004]]) { c.strokeStyle = col; c.lineWidth = w; for (const r of [0.06, 0.04, 0.018]) { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); } } c.restore(); }
  c.save(); c.globalCompositeOperation = 'source-atop'; c.setTransform(1, 0, 0, 1, 0, 0); wear(c, R, S, 120, false); grain(c, R, S, 14000); c.restore();
  const m = lit(stone(c, 1.7, true), 'hall rings'); m.roughness = 0.66; m.color.setRGB(0.84, 0.81, 0.79); return m;
}

// Wax that has run out over the stones and set: a thick milky middle, tongues that thin out to nothing, streaks along the way it ran.
// 512 px painting, 120 px to the metre
export function splash(seed) {
  const R = rng(seed), S = 512, c = paint(S), arms = [];
  c.translate(S / 2, S / 2); c.scale(120, 120); c.lineJoin = c.lineCap = 'round';
  const main = R(TAU); for (let i = 0; i < 9; i++) { const a = main + (i / 9) * TAU + R(-0.3, 0.3), far = 0.5 + 0.5 * cos(a - main); arms.push([a, R(0.7, 0.95) + far * R(0, 0.75), R(0.2, 0.36)]); }
  const shape = (grow) => { const p = new Path2D(); for (let i = 0, n = 40; i <= n; i++) { const a = (i / n) * TAU, r = (0.66 + 0.09 * sin(a * 3 + seed) + 0.05 * sin(a * 7 + seed * 2)) * grow; i ? p.lineTo(cos(a) * r, sin(a) * r * 0.86) : p.moveTo(cos(a) * r, sin(a) * r * 0.86); } p.closePath();
    for (const [a, l, w] of arms) { const b = 0.35 * sin(a * 5 + seed), x = (t, o) => [cos(a + b * t) * l * t - sin(a) * o, (sin(a + b * t) * l * t + cos(a) * o) * 0.86]; const L = [], Q = []; for (let t = 0.2; t <= 1.001; t += 0.1) { const o = (w * (1 - t ** 1.5) * (0.8 + 0.2 * sin(t * 13 + a * 9)) + 0.05 * sqrt(max(0, 1 - ((t - 0.9) / 0.13) ** 2) * (t > 0.77)) + 0.03 * (1 - t)) * grow; L.push(x(t, o)); Q.unshift(x(t, -o)); } [...L, ...Q].forEach((q, i) => (i ? p.lineTo(...q) : p.moveTo(...q))); p.closePath(); }
    return p; };
  const rim = shape(1.1), body = shape(0.94), thick = shape(0.62);
  c.fillStyle = 'rgba(30,23,18,.34)'; c.fill(shape(1.32), 'nonzero'); // soaked stone
  c.fillStyle = 'rgba(168,150,124,.5)'; c.fill(rim, 'nonzero'); c.fillStyle = 'rgba(190,176,152,.62)'; c.fill(body, 'nonzero'); c.fillStyle = 'rgba(208,196,174,.8)'; c.fill(thick, 'nonzero');
  c.save(); c.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 120; i++) { const [a, l] = arms[R(arms.length) | 0], t = R(0.1, 0.8), o = R(-0.16, 0.16), q = a + R(-0.2, 0.2); c.lineWidth = R(0.008, 0.03); c.strokeStyle = R() < 0.5 ? `rgba(96,78,60,${R(0.1, 0.34)})` : `rgba(236,226,206,${R(0.12, 0.4)})`; c.beginPath(); c.moveTo(cos(a) * l * t * 0.3 - sin(a) * o, sin(a) * l * t * 0.3 + cos(a) * o); c.quadraticCurveTo(cos(q) * l * t * 0.7 - sin(q) * o, sin(q) * l * t * 0.7 + cos(q) * o, cos(a) * l * t - sin(a) * o * 0.6, sin(a) * l * t + cos(a) * o * 0.6); c.stroke(); }
  c.restore();
  for (let i = 0; i < 7; i++) { const a = main + R(-1.6, 1.6), d = R(0.9, 1.75), r = R(0.025, 0.09); c.fillStyle = 'rgba(190,176,152,.7)'; c.beginPath(); c.ellipse(cos(a) * d, sin(a) * d * 0.86, r * 1.4, r, a, 0, TAU); c.fill(); }
  const m = lit(stone(c, 1.1, true), 'hall rings'); m.roughness = 0.4; m.polygonOffsetFactor = -2; return m;
}

// Flat paving. pieces: [corners [x, y, z] clockwise as seen from above, ...]
export function slabs(polys) {
  const pos = [], uv = [], ix = [];
  for (const Q of polys) {
    const n = pos.length / 3; for (const [x, y, z] of Q) { pos.push(x, y, z); uv.push(x / TILE, -z / TILE); }
    const flat = Q.map(([x, , z]) => new T.Vector2(x, z));
    for (const [i, j, k] of T.ShapeUtils.triangulateShape(flat, [])) (flat[j].x - flat[i].x) * (flat[k].y - flat[i].y) - (flat[j].y - flat[i].y) * (flat[k].x - flat[i].x) > 0 ? ix.push(n + i, n + k, n + j) : ix.push(n + i, n + j, n + k);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(pos.map(() => 0.96), 3));
  g.setIndex(ix); g.computeVertexNormals();
  return g;
}
