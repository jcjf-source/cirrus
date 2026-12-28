// The paving of the painted halls: worn flags of every size laid in courses, and the great rings let into them.
import { T, TAU, rng } from './gfx.js';
import { paint, stone } from './terrace_parts.js';
import { candlelit } from './candle_field.js';

const { sin, cos, max, min, sqrt, floor, hypot } = Math;
export const TILE = 15; // metres that one painting of flags covers

export const lit = (m, key) => {
  const before = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => { before.call(m, s, r); candlelit(s, 1, [1.9, 1.14, 0.52], 0.34); };
  m.customProgramCacheKey = () => key;
  return m;
};
const grey = (R, k = 1, a = 1) => { const v = R(-7, 7); return `rgba(${(146 * k + v) | 0},${(135 * k + v * 0.95) | 0},${(123 * k + v * 0.8) | 0},${a})`; };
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

let flags;
export function paving() {
  if (flags) return flags;
  const S = 2048, M = S / TILE, R = rng(9127), c = paint(S);
  c.fillStyle = '#2a231e'; c.fillRect(0, 0, S, S);
  const flag = (x, y, w, h) => { // one stone, a little out of square, drawn again where it runs over an edge
    const g = R(1.1, 2.6), q = () => R(0, 2.6), P = [[x + g + q(), y + g + q()], [x + w - g - q(), y + g + q()], [x + w - g - q(), y + h - g - q()], [x + g + q(), y + h - g - q()]];
    const chip = R() < 0.42 ? (R(4) | 0) : -1, cut = R(0.1, 0.3) * min(w, h), tone = R(0.7, 1.16), col = grey(R, tone), edge = `rgba(196,176,146,${R(0.05, 0.16)})`, split = R() < 0.34, A = R(0.2, 0.8), B = R(0.2, 0.8), sag = R(0.05, 0.2);
    const seed = R(1e6) | 0;
    for (const u of x + w > S ? [0, -S] : [0]) {
      const Q = rng(seed); c.save(); c.translate(u, 0); c.beginPath();
      P.forEach(([X, Y], i) => { if (i === chip) { const p = P[(i + 3) % 4], n = P[(i + 1) % 4], a = cut / hypot(p[0] - X, p[1] - Y), b = cut / hypot(n[0] - X, n[1] - Y); c.lineTo(X + (p[0] - X) * a, Y + (p[1] - Y) * a); c.lineTo(X + (n[0] - X) * b * 0.8, Y + (n[1] - Y) * b * 0.8); } else c.lineTo(X, Y); });
      c.closePath(); c.fillStyle = col; c.fill(); c.save(); c.clip();
      const f = c.createLinearGradient(x, y, x + w * 0.4, y + h); f.addColorStop(0, `rgba(210,190,158,${sag * 0.5})`); f.addColorStop(0.5, 'rgba(0,0,0,0)'); f.addColorStop(1, `rgba(14,10,8,${sag})`); c.fillStyle = f; c.fillRect(x, y, w, h);
      c.lineWidth = 5; c.strokeStyle = edge; c.stroke(); c.strokeStyle = 'rgba(18,13,11,.8)';
      if (split) { if (w > h) crack(c, Q, x + w * A, y, x + w * B, y + h, 3); else crack(c, Q, x, y + h * A, x + w, y + h * B, 3); }
      c.restore(); c.restore();
    }
  };
  const rows = []; let y = 0; while (y < S) { let h = R(0.62, 1.3) * M; if (S - y - h < 0.6 * M) h = S - y; rows.push([y, h]); y += h; }
  for (const [y0, h] of rows) { const x0 = R(S); let x = 0; while (x < S) { let w = R(0.75, 2.0) * M; if (S - x - w < 0.7 * M) w = S - x; const at = (x0 + x) % S; if (h > 1.0 * M && w < 1.3 * M && R() < 0.45) { const k = R(0.4, 0.6) * h; flag(at, y0, w, k); flag(at, y0 + k, w, h - k); } else flag(at, y0, w, h); x += w; } }
  wear(c, R, S, 320); grain(c, R, S, 60000);
  flags = lit(stone(c, 1.25), 'hall flags'); flags.userData.keep = true; flags.roughness = 0.86; flags.color.setScalar(1.3);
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
      c.beginPath(); arc(r1 - gap - Math.abs(d), a + g1, b - g1); arc(r0 + gap, b - g0, a + g0, true); c.closePath(); c.fillStyle = grey(R, R(0.8, 1.1)); c.fill();
      c.lineWidth = gap; c.strokeStyle = `rgba(198,178,148,${R(0.04, 0.13)})`; c.stroke();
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
  const m = lit(stone(c, 1.1, true), 'hall rings'); m.color.setScalar(1.12); return m;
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
