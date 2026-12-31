// What only Three Signs and Behind the Veil are made of, and how their rooms come by it. The bench looks materials up in materials.js.
// Those of this file go into the scene by a hook of their own: claim(k), once for every room, road and for what lies far off.
import { T, TAU, pbr, rng } from '../../../gfx.js';
import { paint } from '../../../terrace_parts.js';
import { NOISE } from '../../../fxkit.js';
import { fireField } from '../../choir/light.js';
import { finishMesh, pack } from '../../pack.js';
import { INK, laid, make } from './materials.js';
import * as P from './pictures.js';
import { at } from '../craft.js';

const { min, max, floor, ceil, round, abs, sin, cos, hypot, PI } = Math;
/* ---------- pictures ---------- */
const haze = (c, x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
const nine = (W, f) => (c) => { for (const u of [-W, 0, W]) for (const v of [-W, 0, W]) { c.save(); c.translate(u, v); f(c); c.restore(); } };
const clouds = (c, R, W, n, cols, [r0, r1], [a0, a1]) => { for (let i = 0; i < n; i++) { const x = R(W), y = R(W), r = R(r0, r1), col = cols[floor(R() * cols.length)], a = R(a0, a1); nine(W, (q) => { haze(q, x, y, r, col, a); })(c); } };
// A crack as thin as a hair that ink has crept into. It forks
function hair(c, R, W, x, y, t, n, step, w, a = 0.8) {
  const pts = [[x, y]]; for (let i = 0; i < n; i++) { t += R(-0.55, 0.55); x += cos(t) * step; y += sin(t) * step; pts.push([x, y]); if (n > 4 && R() < 0.16) hair(c, R, W, x, y, t + (R() < 0.5 ? 0.9 : -0.9), floor(n * 0.45), step, w * 0.7, a * 0.85); }
  nine(W, (q) => { q.lineCap = 'round'; for (let i = 1; i < pts.length; i++) { q.strokeStyle = `rgba(26,28,38,${a * (1 - (0.6 * i) / pts.length)})`; q.lineWidth = w * (1.1 - (0.8 * i) / pts.length); q.beginPath(); q.moveTo(...pts[i - 1]); q.lineTo(...pts[i]); q.stroke(); } })(c);
}
const grit = (c, R, W, n, k = 1) => { for (let i = 0; i < n; i++) { c.fillStyle = R() < 0.5 ? `rgba(120,116,108,${R(0.04, 0.16) * k})` : `rgba(255,255,255,${R(0.08, 0.3) * k})`; c.fillRect(R(W), R(W), R(1, 3), R(1, 3)); } };
function stoneOf(c, R, x, y, w, h, v, warm, r, soft = 1) {
  const g = (k) => `rgb(${min(252, v * k + warm) | 0},${min(251, v * k + warm * 0.45) | 0},${min(250, v * k - warm * 0.6) | 0})`; c.fillStyle = g(0.93); c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); c.fillStyle = g(0.975); c.beginPath(); c.roundRect(x + 1.6, y + 1.6, w - 3.2, h - 3.2, r); c.fill(); c.fillStyle = g(1); c.beginPath(); c.roundRect(x + 4, y + 4, w - 8, h - 8, r); c.fill();
  if (R() < 0.5 * soft) haze(c, x + R(w), y + R(h), R(12, 60), R() < 0.55 ? '196,190,178' : '255,255,255', R(0.1, 0.32));
}
const wrapped = (W, x, w) => (x + w > W ? [0, -W] : [0]);
// The unprinted court: small setts in running bond, ten courses to 4.2 m, nearly white
export function setts() {
  const W = 1024, n = 10, m = 6, H = W / n, c = paint(W), R = rng(8812); c.fillStyle = '#968f82'; c.fillRect(0, 0, W, W);
  for (let j = 0; j < n; j++) { const off = (j % 2 ? 0.5 : 0) * (W / m) + R(-9, 9), cut = Array.from({ length: m }, (_, i) => off + (i * W) / m + R(-14, 14)); for (let i = 0; i < m; i++) { const x = cut[i], w = (i === m - 1 ? cut[0] + W : cut[i + 1]) - x, v = R(231, 246), warm = R() < 0.22 ? R(4, 12) : R(-2, 3), s = floor(R() * 1e6); for (const u of [W, 0, -W]) stoneOf(c, rng(s), x + u + 2.2, j * H + 2.2, w - 4.4, H - 4.4, v, warm, 6); } }
  clouds(c, R, W, 34, ['206,196,176', '196,200,206', '255,255,255'], [60, 230], [0.06, 0.2]); for (let i = 0; i < 5; i++) hair(c, R, W, R(W), R(W), R(TAU), 11, 15, 1.7, 0.55); grit(c, R, W, 16000, 0.6); return c;
}
// Limewashed masonry in tall courses: what the bleached bay has in place of every other stone
export function chalk() {
  const W = 1024, n = 5, H = W / n, c = paint(W), R = rng(2771); c.fillStyle = '#aaa69c'; c.fillRect(0, 0, W, W);
  for (let j = 0; j < n; j++) { let x = R(0, 200); const end = x + W; while (x < end - 1) { let w = R(240, 420); if (end - x - w < 170) w = end - x; const v = R(222, 242), warm = R() < 0.3 ? R(5, 13) : R(0, 4), s = floor(R() * 1e6); for (const u of [0, -W]) stoneOf(c, rng(s), x + u + 1.6, j * H + 1.6, w - 3.2, H - 3.2, v, warm, 5, 1.6); x += w; } }
  clouds(c, R, W, 44, ['190,178,152', '186,190,196', '255,255,253', '255,255,253'], [50, 220], [0.08, 0.26]); for (let i = 0; i < 260; i++) haze(c, R(W), R(W), R(2, 6), '110,104,94', R(0.15, 0.4));
  for (let i = 0; i < 40; i++) { const x = R(W), y = R(W), l = R(60, 260), w = R(5, 26); nine(W, (q) => { const g = q.createLinearGradient(0, y, 0, y + l); g.addColorStop(0, `rgba(150,146,136,${0.05 + 0.13 * (i % 3) / 2})`); g.addColorStop(1, 'rgba(150,146,136,0)'); q.fillStyle = g; q.fillRect(x, y, w, l); })(c); }
  for (let i = 0; i < 7; i++) hair(c, R, W, R(W), R(W), R(TAU), 12, 13, 1.7, 0.6); grit(c, R, W, 26000, 0.9); return c;
}
// Glaze: white, crazed all over, and ink has found its way into the crazing
export function glaze() {
  const W = 1024, c = paint(W), R = rng(619); c.fillStyle = '#f1f2f1'; c.fillRect(0, 0, W, W); clouds(c, R, W, 50, ['214,222,232', '255,255,255', '226,220,208'], [30, 170], [0.1, 0.35]);
  for (let i = 0; i < 26; i++) hair(c, R, W, R(W), R(W), R(TAU), 17, 17, 1.5, 0.42); for (let i = 0; i < 6; i++) hair(c, R, W, R(W), R(W), R(TAU), 26, 20, 3.4, 0.85); return c;
}
// Five by five glazed tiles to 4.5 m. Some are crazed, and ink has come up through two of them
export function tiles() {
  const W = 1024, n = 5, S = W / n, c = paint(W), R = rng(4107); c.fillStyle = '#a7a399'; c.fillRect(0, 0, W, W);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = i * S + 2.5, y = j * S + 2.5, s = S - 5, k = R(), v = R(232, 249); c.save(); c.beginPath(); c.roundRect(x, y, s, s, 5); c.clip();
    c.fillStyle = `rgb(${v},${v + 1 | 0},${v + 2 | 0})`; c.fillRect(x, y, s, s); const g = c.createLinearGradient(x, y, x + s, y + s); g.addColorStop(0, 'rgba(255,255,255,.6)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(176,184,196,.28)'); c.fillStyle = g; c.fillRect(x, y, s, s);
    c.strokeStyle = 'rgba(150,156,166,.34)'; c.lineWidth = 3; c.strokeRect(x + 15, y + 15, s - 30, s - 30); if (k < 0.42) hair(c, R, 1e5, x + R(s), y + R(s), R(TAU), 13, 14, 1.9, 0.75); if (k > 0.86) { hair(c, R, 1e5, x, y + R(s), R(-0.5, 0.5), 14, 17, 3.2, 0.9); }
    c.restore();
  }
  clouds(c, R, W, 16, ['200,204,210', '255,255,255'], [70, 220], [0.05, 0.16]); grit(c, R, W, 9000, 0.5); return c;
}
// Limewash on boards: the grain only just shows through it
export const LIMED = 3.6;
export function limed() {
  const W = 1024, n = 12, H = W / n, c = paint(W), R = rng(5531); c.fillStyle = '#a9a498'; c.fillRect(0, 0, W, W);
  for (let j = 0; j < n; j++) { const cut = R(0, W), v = R(218, 240), w = R(2, 7); for (const [x, l, d] of [[0, cut - 1.5, 0], [cut + 1.5, W - cut, R(-9, 9)]]) { const t = v + d; c.save(); c.beginPath(); c.rect(x, j * H + 1.4, l, H - 2.8); c.clip(); c.fillStyle = `rgb(${t + w * 0.5 | 0},${t | 0},${t - w | 0})`; c.fillRect(x, j * H, l, H); for (let i = 0; i < 46; i++) { const y = j * H + R(H), a = R(3), p = R(TAU); c.strokeStyle = R() < 0.62 ? `rgba(128,116,98,${R(0.05, 0.26)})` : `rgba(255,255,255,${R(0.1, 0.4)})`; c.lineWidth = R(0.8, 2.6); c.beginPath(); for (let u = 0; u <= W; u += 32) c.lineTo(u, y + sin((u / W) * TAU + p) * a); c.stroke(); } for (let i = 0; i < 3; i++) { const y = j * H + R(H), u = x + R(l), e = R(40, 190); c.strokeStyle = `rgba(74,66,56,${R(0.25, 0.6)})`; c.lineWidth = R(1, 2.2); c.beginPath(); c.moveTo(u, y); c.lineTo(u + e, y + R(-3, 3)); c.stroke(); } c.restore(); for (const e of [x + 12, x + l - 12]) for (const f of [0.26, 0.74]) { c.fillStyle = 'rgba(96,88,78,.55)'; c.beginPath(); c.arc(e, (j + f) * H, 2.6, 0, TAU); c.fill(); } } }
  clouds(c, R, W, 36, ['255,255,253', '196,184,160', '190,194,198'], [40, 200], [0.06, 0.24]); grit(c, R, W, 14000, 0.7); return c;
}
export function weave() { const W = 512, c = paint(W), R = rng(208); c.fillStyle = '#eeede9'; c.fillRect(0, 0, W, W); for (let i = 0; i < W; i += 2) { c.fillStyle = `rgba(128,126,122,${R(0.03, 0.2)})`; c.fillRect(0, i, W, 1); c.fillStyle = `rgba(128,126,122,${R(0.03, 0.2)})`; c.fillRect(i, 0, 1, W); } for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(170,166,160,${R(0.06, 0.14)})`; if (i % 2) c.fillRect(R(W), R(W), R(30, 160), 1.4); else c.fillRect(R(W), R(W), 1.4, R(30, 160)); } return c; }
// Marquetry in panels of 2.1 m: a square on its corner inside a square, four to the picture
export const PARQUET = 4.2;
export function parquet() {
  const W = 1024, S = W / 2, c = paint(W), R = rng(3391); c.fillStyle = '#1d1613'; c.fillRect(0, 0, W, W);
  const board = (Q, v, dir) => { // a slat: four corners, how bright, which way its grain runs
    c.save(); c.beginPath(); for (const p of Q) c.lineTo(...p); c.closePath(); c.fillStyle = `rgb(${v * 1.03 | 0},${v * 0.97 | 0},${v * 0.92 | 0})`; c.fill(); c.clip(); const [cx, cy] = [0, 1].map((e) => Q.reduce((s, p) => s + p[e], 0) / Q.length); c.translate(cx, cy); c.rotate(dir);
    for (let i = 0; i < 26; i++) { const y = R(-34, 34), a = R(2), p = R(TAU); c.strokeStyle = R() < 0.68 ? `rgba(40,28,20,${R(0.08, 0.36)})` : `rgba(250,234,210,${R(0.06, 0.22)})`; c.lineWidth = R(0.7, 2.2); c.beginPath(); for (let x = -260; x <= 260; x += 20) c.lineTo(x, y + sin(x / 60 + p) * a); c.stroke(); } c.restore();
    c.strokeStyle = 'rgba(16,10,8,.8)'; c.lineWidth = 1.8; c.beginPath(); for (const p of Q) c.lineTo(...p); c.closePath(); c.stroke();
  };
  for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
    const cx = (i + 0.5) * S, cy = (j + 0.5) * S, h = S / 2, f = 34, turn = (q, t) => [cx + q[0] * cos(t) - q[1] * sin(t), cy + q[0] * sin(t) + q[1] * cos(t)];
    for (let q = 0; q < 4; q++) { const t = (q * PI) / 2, A = [[-h, -h], [h, -h], [h - f, -h + f], [-h + f, -h + f]].map((p) => turn(p, t)); board(A, R(118, 142), t); }
    const r = h - f, w = 27; for (let q = 0; q < 4; q++) { const t = (q * PI) / 2, n = ceil(r / w); // corners filled with slats that run with the diamond, the diamond with slats across it
      for (let e = 0; e < n; e++) { const d0 = r * (1 - e / n), d1 = r * (1 - (e + 1) / n), a = R(104, 150); board([[r - d1, -r], [r, -r + d1], [r, -r + d0], [r - d0, -r]].map((p) => turn(p, t)), a, t + PI / 4); }
      const m = 6; for (let e = 0; e < m; e++) { const u0 = (e / m) * r, u1 = ((e + 1) / m) * r; board([[u0, 0], [u1, 0], [0, -u1], [0, -u0]].map((p) => turn(p, t)), R(112, 168), t + PI / 4); } }
  }
  clouds(c, R, W, 40, ['26,18,14', '26,18,14', '236,218,190'], [40, 200], [0.05, 0.2]); for (let i = 0; i < 22000; i++) { c.fillStyle = R() < 0.6 ? `rgba(26,18,14,${R(0.05, 0.2)})` : `rgba(250,236,214,${R(0.04, 0.15)})`; c.fillRect(R(W), R(W), R(1, 3), R(1, 3)); } return c;
}
// Plates of old type let into a floor, sixteen to the picture: letters cast the wrong way round, worn bright on top, ink in their hollows
export const TYPES = 4.6;
export function types() {
  const W = 2048, q = document.createElement('canvas'); q.width = q.height = W; const c = q.getContext('2d', { willReadFrequently: true }), R = rng(717), S = W / 4, set = 'ABCDEFGHIKLMNOPQRSTVWXYZ&'; c.fillStyle = '#17120f'; c.fillRect(0, 0, W, W);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = i * S + 9, y = j * S + 9, s = S - 18, v = R(84, 116); c.fillStyle = `rgb(${v * 1.05 | 0},${v * 0.94 | 0},${v * 0.8 | 0})`; c.fillRect(x, y, s, s); c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(x + 20, y + 20, s - 40, s - 40); const n = R() < 0.5 ? 2 : 3, m = n === 2 ? 2 : 3, h = (s - 52) / n, w = (s - 52) / m;
    for (let a = 0; a < n; a++) for (let b = 0; b < m; b++) { const cx = x + 26 + (b + 0.5) * w, cy = y + 26 + (a + 0.5) * h, u = v * R(1.0, 1.3); c.fillStyle = `rgb(${v * 0.62 | 0},${v * 0.55 | 0},${v * 0.47 | 0})`; c.fillRect(cx - w / 2 + 4, cy - h / 2 + 4, w - 8, h - 8); c.save(); c.translate(cx, cy); c.scale(-1, 1); c.font = `bold ${h * 0.92 | 0}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; const ch = set[floor(R(set.length))]; c.fillStyle = 'rgba(8,6,6,.9)'; c.fillText(ch, 5, h * 0.05 + 6); c.fillStyle = `rgb(${u * 1.25 | 0},${u * 1.12 | 0},${u * 0.92 | 0})`; c.fillText(ch, 0, h * 0.05); c.restore(); } }
  for (let i = 0; i < 90; i++) haze(c, R(W), R(W), R(40, 220), R() < 0.6 ? '16,12,10' : '190,160,120', R(0.06, 0.26)); return q;
}
// The round stone in the middle of the court of three signs: an octagon cut in rings, two of them of letters, worn by feet
export function rosette() {
  const W = 2048, q = document.createElement('canvas'); q.width = q.height = W; const c = q.getContext('2d', { willReadFrequently: true }), R = rng(4127), o = W / 2, oct = (r) => { c.beginPath(); for (let i = 0; i < 8; i++) { const t = ((i + 0.5) * PI) / 4; c.lineTo(o + (r / cos(PI / 8)) * sin(t), o - (r / cos(PI / 8)) * cos(t)); } c.closePath(); };
  c.fillStyle = '#8d867a'; c.fillRect(0, 0, W, W); const cut = (draw, w = 5) => { c.save(); c.lineJoin = 'round'; c.translate(2, 3); c.strokeStyle = 'rgba(236,226,204,.4)'; c.lineWidth = w; draw(); c.stroke(); c.translate(-3, -4); c.strokeStyle = 'rgba(22,18,16,.62)'; c.lineWidth = w; draw(); c.stroke(); c.restore(); };
  const RINGS = [1010, 800, 590, 400, 210]; for (let g = 0; g < 4; g++) for (let i = 0; i < 8; i++) { const r0 = RINGS[g + 1], r1 = RINGS[g], n = [3, 4, 2, 1][g]; for (let j = 0; j < n; j++) { const at2 = (r, f) => { const a = ((i - 0.5) * PI) / 4, b = ((i + 0.5) * PI) / 4, K = r / cos(PI / 8); return [o + K * (sin(a) * (1 - f) + sin(b) * f), o - K * (cos(a) * (1 - f) + cos(b) * f)]; }, v = R(118, 158), P = [at2(r0, j / n), at2(r1, j / n), at2(r1, (j + 1) / n), at2(r0, (j + 1) / n)], path = () => { c.beginPath(); for (const p of P) c.lineTo(...p); c.closePath(); }; c.save(); path(); c.fillStyle = `rgb(${v},${v * 0.955 | 0},${v * 0.875 | 0})`; c.fill(); c.clip(); for (let e = 0; e < 5; e++) { const x = P[0][0] + R(-160, 160), y = P[0][1] + R(-160, 160); haze(c, x, y, R(40, 150), R() < 0.5 ? '60,50,40' : '226,214,190', R(0.05, 0.16)); } c.restore(); cut(path, 6); } }
  const word = (text, r, h, per) => { c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${h}px Georgia, serif`; [...text].forEach((ch, i) => { const side = floor(i / per), f = (i % per + 0.5) / per - 0.5, t = (side * PI) / 4, x = f * 2 * r * Math.tan(PI / 8) * 0.93; c.save(); c.translate(o, o); c.rotate(t); c.fillStyle = 'rgba(240,230,206,.35)'; c.fillText(ch, x + 2, -r + 3); c.fillStyle = `rgba(26,20,17,${R(0.45, 0.72)})`; c.fillText(ch, x, -r); c.restore(); }); c.restore(); };
  word('ABCDEFGHI KLMNOPQRSTVXYZÆABCDEFGHI KLMNOPQRSTVXYZÆ&ABCDEFGHI KL', 905, 118, 8); word('REGISTERINDEXBLANKTHENNONE', 695, 78, 5); word('HI KLMNO', 305, 120, 1); for (const r of [800, 590, 400]) cut(() => oct(r), 11);
  c.save(); c.translate(o, o); for (let i = 0; i < 8; i++) { c.rotate(PI / 4); c.fillStyle = i % 2 ? 'rgba(40,33,28,.5)' : 'rgba(224,212,188,.35)'; c.beginPath(); c.moveTo(0, -190); c.lineTo(26, -52); c.lineTo(0, 0); c.lineTo(-26, -52); c.fill(); } c.restore();
  for (let i = 0; i < 70; i++) haze(c, R(W), R(W), R(60, 300), R() < 0.55 ? '34,27,22' : '214,200,176', R(0.05, 0.18)); for (let i = 0; i < 16; i++) hair(c, R, W, R(W), R(W), R(TAU), 11, 26, 3.4, 0.55); grit(c, R, W, 26000, 1.2); return q;
}
// What the three lecterns hold, on one picture of 2 by 2: a page of the register, its torn fellow, an index card, the board of a blank book
export const SIGNS = { page: [0, 0, 0.5, 0.5], torn: [0.5, 0, 1, 0.5], card: [0, 0.5, 0.5, 1], cover: [0.5, 0.5, 1, 1] };
export function signs() {
  const W = 2048, S = W / 2, q = document.createElement('canvas'); q.width = q.height = W; const c = q.getContext('2d', { willReadFrequently: true }), R = rng(1107);
  const word = (x, y, w, h, a) => { c.strokeStyle = `rgba(40,27,22,${a})`; c.lineWidth = R(2.2, 3.6); c.beginPath(); let u = x; c.moveTo(u, y); while (u < x + w) { const s = R(7, 13), k = R() < 0.2 ? -h * 1.6 : -h * R(0.5, 1); c.quadraticCurveTo(u + s * 0.3, y + k, u + s * 0.7, y + k * 0.2); c.quadraticCurveTo(u + s * 0.85, y + h * 0.2, u + s, y - h * R(0, 0.3)); u += s; } c.stroke(); };
  const vellum = (X, Y, path, base, stain) => { c.save(); path(); c.fillStyle = base; c.fill(); c.clip(); for (let i = 0; i < 80; i++) haze(c, X + R(S), Y + R(S), R(30, 240), R() < 0.55 ? stain : '255,250,232', R(0.05, 0.2)); for (let i = 0; i < 4200; i++) { c.fillStyle = R() < 0.5 ? 'rgba(110,80,46,.13)' : 'rgba(255,252,238,.2)'; c.fillRect(X + R(S), Y + R(S), R(1, 9), 1.4); } };
  const torn = (X, Y, side) => { const m = 14, P = []; const go = (a, b, n, big) => { for (let i = 0; i < n; i++) { const t = i / n, l = hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, d = R() < 0.14 ? R(8, 30) * big : R(0, 6); P.push([a[0] + (b[0] - a[0]) * t + nx * d, a[1] + (b[1] - a[1]) * t + ny * d]); } }; const [x0, y0, x1, y1] = [X + m, Y + m, X + S - m, Y + S - m];
    if (side) { go([x0, y0], [x1, y0], 26, 1); go([x1, y0], [x1, Y + S * 0.52], 20, 1.2); go([x1, Y + S * 0.52], [X + S * 0.7, Y + S * 0.66], 9, 1.6); go([X + S * 0.7, Y + S * 0.66], [X + S * 0.6, y1], 12, 1.4); go([X + S * 0.6, y1], [x0, y1], 14, 1); go([x0, y1], [x0, y0], 6, 0); } else { go([x0, y0], [x1, y0], 26, 1); go([x1, y0], [x1, y1], 6, 0); go([x1, y1], [x0, y1], 26, 1); go([x0, y1], [x0, y0], 30, 1.3); } return () => { c.beginPath(); for (const p of P) c.lineTo(...p); c.closePath(); }; };
  for (const [X, side] of [[0, 0], [S, 1]]) { // the register: columns of names, most of them struck out
    const path = torn(X, 0, side); vellum(X, 0, path, '#d9c9a5', '146,104,56'); c.strokeStyle = 'rgba(96,64,34,.3)'; for (const l of [44, 22, 9]) { c.lineWidth = l; path(); c.stroke(); }
    c.fillStyle = 'rgba(150,40,34,.62)'; c.fillRect(X + S * 0.09, S * 0.115, S * 0.82, 4); for (const u of [0.13, 0.62]) c.fillRect(X + S * u, S * 0.07, 3, S * 0.87); word(X + S * 0.3, S * 0.09, S * 0.4, 26, 0.95);
    for (let i = 0; i < 17; i++) { const y = S * (0.165 + i * 0.047); word(X + S * 0.16, y, S * R(0.24, 0.42), 14, 0.86); word(X + S * 0.65, y, S * R(0.1, 0.22), 12, 0.7); }
    for (let i = 0; i < 6; i++) { const y = S * (0.15 + 0.047 * floor(R(0, 16))), l = S * R(0.4, 0.7); c.save(); c.translate(X + S * 0.14, y); c.rotate(R(-0.02, 0.02)); c.fillStyle = 'rgba(14,11,14,.97)'; c.beginPath(); for (let e = 0; e <= 16; e++) c.lineTo((l * e) / 16, -21 + R(-4, 4)); for (let e = 16; e >= 0; e--) c.lineTo((l * e) / 16 + R(-7, 7), 21 + R(-5, 5)); c.fill(); for (let e = 0; e < 5; e++) c.fillRect(R(l), 0, R(3, 7), R(30, 100)); c.restore(); }
    c.restore();
  }
  { const X = 0, Y = S, m = 14, tab = () => { c.beginPath(); c.moveTo(X + m, Y + S * 0.1); c.lineTo(X + S * 0.3, Y + S * 0.1); c.lineTo(X + S * 0.33, Y + m); c.lineTo(X + S * 0.62, Y + m); c.lineTo(X + S * 0.65, Y + S * 0.1); c.lineTo(X + S - m, Y + S * 0.1); c.lineTo(X + S - m, Y + S - m); c.lineTo(X + m, Y + S - m); c.closePath(); }; // the card: ruled, printed with nothing, punched
    vellum(X, Y, tab, '#e6d6ac', '176,138,78'); c.strokeStyle = 'rgba(80,60,40,.5)'; c.lineWidth = 7; tab(); c.stroke(); c.fillStyle = 'rgba(160,44,36,.85)'; c.fillRect(X + S * 0.24, Y + S * 0.12, 5, S * 0.86); c.fillRect(X + m, Y + S * 0.225, S, 6); c.fillStyle = 'rgba(78,92,112,.6)'; for (let i = 0; i < 12; i++) c.fillRect(X + m, Y + S * (0.29 + i * 0.057), S - 2 * m, 3.4); word(X + S * 0.38, Y + S * 0.075, S * 0.2, 24, 0.95); word(X + S * 0.32, Y + S * 0.2, S * 0.34, 28, 0.95); c.restore();
    c.globalCompositeOperation = 'destination-out'; for (const v of [0.33, 0.48, 0.71, 0.86]) { c.beginPath(); c.arc(X + S * 0.12, Y + S * v, S * 0.045, 0, TAU); c.fill(); } for (let j = 0; j < 9; j++) for (let i = 0; i < 7; i++) if ((i * 5 + j * 3 + i * j) % 4 < 2) { c.beginPath(); c.roundRect(X + S * (0.31 + i * 0.09), Y + S * (0.3 + j * 0.071), S * 0.045, S * 0.036, 6); c.fill(); } c.globalCompositeOperation = 'source-over'; }
  { const X = S, Y = S; c.fillStyle = '#efeee9'; c.fillRect(X, Y, S, S); for (let i = 0; i < 90; i++) haze(c, X + R(S), Y + R(S), R(30, 200), R() < 0.5 ? '206,204,196' : '255,255,255', R(0.06, 0.2)); // white calf, tooled without ink or gold
    const line = (d, w, a) => { c.strokeStyle = `rgba(120,116,106,${a})`; c.lineWidth = w; c.strokeRect(X + d, Y + d, S - 2 * d, S - 2 * d); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = w * 0.6; c.strokeRect(X + d + w, Y + d + w, S - 2 * d, S - 2 * d); }; line(70, 7, 0.75); line(98, 3, 0.6); line(250, 5, 0.6); c.save(); c.translate(X + S / 2, Y + S / 2); c.strokeStyle = 'rgba(120,116,106,.7)'; c.lineWidth = 5; for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.beginPath(); c.ellipse(0, -100, 26, 76, 0, 0, TAU); c.stroke(); } c.restore(); for (let i = 0; i < 9000; i++) { c.fillStyle = R() < 0.5 ? 'rgba(120,116,106,.2)' : 'rgba(255,255,255,.4)'; c.fillRect(X + R(S), Y + R(S), 2, 2); } }
  return q;
}
// The pool under the portal, as the Child's own skin is: black glass, cracked, pale in the cracks
export function skin() {
  const W = 1024, c = paint(W), R = rng(39); c.fillStyle = '#0a0c11'; c.fillRect(0, 0, W, W); clouds(c, R, W, 20, ['24,30,40', '4,5,8'], [60, 260], [0.2, 0.5]);
  const go = (x, y, t, n, w) => { for (let i = 0; i < n; i++) { const X = x + cos(t) * 26, Y = y + sin(t) * 26; c.strokeStyle = `rgba(214,220,226,${0.34 + 0.4 * (1 - i / n)})`; c.lineWidth = w * (1 - (0.75 * i) / n); c.beginPath(); c.moveTo(x, y); c.lineTo(X, Y); c.stroke(); x = X; y = Y; t += R(-0.42, 0.42); if (i > 1 && R() < 0.2) go(x, y, t + R(0.6, 1.2) * (R() < 0.5 ? 1 : -1), floor((n - i) * 0.6), w * 0.6); } };
  for (let i = 0; i < 8; i++) go(500 + R(-30, 30), 430 + R(-30, 30), (i / 8) * TAU + R(-0.3, 0.3), 21, 5); for (let i = 0; i < 5; i++) go(R(W), R(W), R(TAU), 9, 2.6); return c;
}

/* ---------- materials ---------- */
const thin = (k) => (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `outgoingLight+=diffuseColor.rgb*vec3(${k});\n#include <opaque_fragment>`); };
// Limewash creeping over a floor: the colour of a corner says how much of it there is, from 0 to 1, in its first channel
const CREEP = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `diffuseColor.rgb=mix(vec3(.68,.665,.62),diffuseColor.rgb*2.7,.42); { /* laid on with a broad brush along the boards: strokes that run out dry, each with its bristles */ vec2 q=vPlace.xz; float lane=floor(q.y/.42+.35*texture2D(evenN,q*.05).r), end=texture2D(evenN,vec2(q.x*.045+lane*.37,lane*.613)).r, hairs=texture2D(evenN,vec2(q.x*.07+lane*.19,q.y*2.9)).g, fine=texture2D(evenN,vec2(q.x*.3,q.y*6.1)).r; float n=end*.62+hairs*.26+fine*.12; float d=smoothstep(.0,.12,vColor.r-n*.98); if(d<.03) discard; diffuseColor.a*=d*.94; }`); };
// linen before the camera goes away as a whole sheet, as the shared linen does (HUNG in materials.js)
const HUNG = (s) => {
  s.vertexShader = 'attribute vec3 heart; varying vec3 vHung; varying float vHigh;\n' + s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\n { vec4 h=modelMatrix*vec4(heart,1.); vHigh=h.y-hole.z; vHung=(viewMatrix*h).xyz; }');
  s.fragmentShader = 'varying vec3 vHung; varying float vHigh;\n' + s.fragmentShader.replace('hideAt(vHp,-vViewPosition,vTall)', 'hideAt(vHp,vHung,vHigh)');
};
const heart = (g, lot) => { const P = g.attributes.position.array, H = P.slice(); for (const [from, to] of lot.hung ?? []) { let m = 0; for (let i = from; i < to; i++) m += P[i * 3 + 1] / (to - from); for (let i = from; i < to; i++) H[i * 3 + 1] = m; } g.setAttribute('heart', new T.BufferAttribute(H, 3)); };
const MAKE = {
  setts: () => laid('unwritten setts', setts(), 3.1, 0.6, { roughness: 0.86 }, { stain: 0.1, share: 0.55, more: thin('.05,.052,.056') }),
  chalk: () => laid('unwritten chalk', chalk(), 4.4, 0.7, { roughness: 0.94 }, { stain: 0.16, lift: 1.15, share: 0.6 }),
  glaze: () => laid('unwritten glaze', glaze(), 1.6, 0.25, { roughness: 0.24, envMapIntensity: 1.3 }, { stain: 0.05, share: 0.8, more: thin('.045,.047,.052') }),
  tile: () => laid('unwritten tile', tiles(), 4.5, 0.5, { roughness: 0.42, envMapIntensity: 1.1 }, { stain: 0.12, share: 0.6, more: thin('.03,.031,.034') }),
  types: () => laid('unwritten types', types(), TYPES, 1.3, { roughness: 0.74, metalness: 0.15 }, { stain: 0.5, share: 1.1, lift: 1.25 }),
  rosette: () => laid('unwritten rosette', rosette(), 0, 1.5, { roughness: 0.88 }, { stain: 0.3, share: 1.1, lift: 1.2 }),
  parquet: () => laid('unwritten parquet', parquet(), PARQUET, 0.9, { roughness: 0.82 }, { stain: 0.5, share: 1.1 }),
  signs: () => laid('unwritten signs', signs(), 0, 0.35, { roughness: 0.92, alphaTest: 0.5, side: T.DoubleSide }, { stain: 0, share: 0.8, more: thin('.075,.068,.056') }),
  skin: () => laid('unwritten skin', skin(), 0, 0.3, { roughness: 0.16, envMapIntensity: 1.5 }, { stain: 0, share: 1 }),
  lawn: () => laid('unwritten lawn', weave(), 0.9, 0.3, { roughness: 1, side: T.DoubleSide }, { stain: 0.02, share: 0.7, more: (s) => { HUNG(s); thin('.15,.156,.168')(s); } }),
  limed: () => laid('unwritten limed', limed(), LIMED, 0.7, { roughness: 0.9 }, { stain: 0.1, lift: 1.15, share: 0.6 }),
  dull: () => laid('unwritten dull', P.brass(), 1.3, 0.5, { roughness: 0.5, metalness: 0.38, envMapIntensity: 1.4 }, { stain: 0.35, share: 1 }),
  hungdull: () => laid('unwritten hung dull', P.brass(), 1.3, 0.5, { roughness: 0.5, metalness: 0.38, envMapIntensity: 1.4 }, { stain: 0.35, share: 1 }), // the same metal where it hangs high: its shadow on a white floor looked like a row of holes
  // the same stone where it hangs high over a floor: its shadow would lie there as a hard black bar
  aloft: () => mine('chalk'),
  creep: () => { const m = laid('unwritten creep', P.planks(), P.PLANK, 1, { roughness: 0.95, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }, { stain: 0.2, share: 0.7, more: CREEP }); return m; },
  shade: () => { const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: {},
    vertexShader: 'attribute vec3 color; varying vec2 U; varying vec3 K; void main(){ U=uv; K=color; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec2 U; varying vec3 K; void main(){ float d=1.-min(1.,length(U)); gl_FragColor=vec4(.02,.025,.034,K.r*d*d*(3.-2.*d));\n#include <colorspace_fragment>\n }' }); m.name = 'Archive unwritten shade'; m.userData.keep = true; return m; },
  slot: () => slotGlass(),
};
const SILENT = new Set(['aloft', 'hungdull', 'creep', 'shade', 'slot', 'lawn', 'skin']);
const kept = {};
const mine = (key) => (kept[key] ??= MAKE[key]());
// Narrow channels cut in a floor. The face is flat: behind it the eye is followed down four walls to the ink. uv: -1 to 1 over the slot.
// colour: half its length, half its width, its depth. normal: which way its length runs
function slotGlass() {
  const m = new T.ShaderMaterial({ uniforms: { ...fireField(), grain: NOISE, clock: { value: 0 } },
    vertexShader: 'attribute vec3 color; varying vec2 U; varying vec3 K, L, W; void main(){ U=uv; K=color; L=normal; W=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(W,1.); }',
    fragmentShader: `uniform sampler2D fireGlow, grain; uniform vec4 fireGlowBox; uniform float clock; varying vec2 U; varying vec3 K, L, W;
      void main(){ vec3 e=normalize(W-cameraPosition), l=normalize(L); vec2 X=l.xz, Y=vec2(-l.z,l.x), p=U*K.xy, d=vec2(dot(e.xz,X),dot(e.xz,Y))/max(.05,-e.y);
        vec2 far=(sign(d)*K.xy-p)/(abs(d)+1e-4)*sign(d); float t=min(min(far.x,far.y),K.z); bool wall=t<K.z-.001; vec2 h=p+d*t; vec2 w=W.xz+vec2(dot(d*t,vec2(X.x,Y.x)),dot(d*t,vec2(X.y,Y.y)));
        vec4 f=texture2D(fireGlow,(w-fireGlowBox.xy)*fireGlowBox.zw); float glow=f.z/(1.+.5*f.z); vec3 col;
        if(wall){ float along=far.x<far.y?h.y:h.x; float n=texture2D(grain,vec2(along*.35,t*.5)).r, row=smoothstep(.0,.05,abs(fract(t/.34+.5)-.5)*.34); float up=smoothstep(.0,.05,abs(fract(along/.8+floor(t/.34)*.5)-.5)*.8); col=vec3(.088,.086,.082)*(.5+.9*n)*(.4+.6*row*up)*exp(-t*2.1)*(.6+vec3(1.5,.95,.5)*glow); }
        else { vec2 a=texture2D(grain,w*.12+clock*vec2(.011,.007)).rg-.5, b=texture2D(grain,w*.5-clock*vec2(.02,.014)).gr-.5; float edge=min(K.x-abs(h.x),K.y-abs(h.y)); vec2 q=w+(a+b*.6)*1.6+e.xz*2.; vec4 g=texture2D(fireGlow,(q-fireGlowBox.xy)*fireGlowBox.zw); float s=smoothstep(.05,.5,g.z);
          col=vec3(.004,.006,.009)+vec3(.05,.062,.075)*smoothstep(.12,.42,a.x+b.y*.7)*.7+vec3(1.,.46,.14)*s*s*.42*smoothstep(-.05,.3,b.x+a.y*.8); col*=smoothstep(0.,.22,edge)*.7+.3; }
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }` });
  m.name = 'Archive unwritten slot'; m.userData.keep = true; return m;
}
export const clock = (t) => { if (kept.slot) kept.slot.uniforms.clock.value = t; };

/* ---------- the hook ---------- */
// In the bleached bay whatever the shared kit cuts from lime is limewashed masonry, and its brass has gone dull
const BLEACHED = { lime: 'chalk', stone: 'chalk', pave: 'setts', linen: 'lawn' };
export function claim(k) {
  if (k.closing) return k; const { c } = k, white = k.white;
  k.closing = () => {
    if (white && k.layer !== undefined) reflectLots(k);
    for (const [key, lot] of [...k.lots]) {
      const [layer, had, title, yaw] = key.split('|'), mat = (white && BLEACHED[had]) || had; if (!MAKE[mat]) continue; k.lots.delete(key); if (!lot.m) continue; if (white && had === 'stone') for (let i = 0; i < lot.n * 3; i++) lot.C[i] = min(1, lot.C[i] * 2.3);
      const motion = c.motions.find((m) => m.id === layer), on = motion?.layer ?? layer, near = on !== 'surrounds', g = lot.geometry(), mesh = new T.Mesh(g, mine(mat));
      if (mat === 'lawn') heart(g, lot);
      if (mat === 'lawn' && !motion) { const u = g.attributes.uv.array, n = u.length / 2, s = new Float32Array(n); for (let i = 0; i < n; i++) s[i] = min(0.24, max(0, u[2 * i + 1] - 0.6) * 0.02); g.setAttribute('sway', new T.BufferAttribute(s, 1)); }
      mesh.name = k.part.id + ' / ' + on + ' / ' + mat; Object.assign(mesh.userData, { part: k.part.id, layer: on }); if (title) mesh.userData.turnaround = { title, yaw: +yaw };
      mesh.castShadow = near && !SILENT.has(mat); mesh.receiveShadow = near; if (mat === 'shade' || mat === 'creep') mesh.renderOrder = mat === 'shade' ? 2 : 1;
      if (motion) { if (!motion.mesh) { motion.mesh = new T.Group(); motion.mesh.name = k.part.id + ' / ' + layer; motion.centre = new T.Vector3(...motion.pivot); motion.axis = motion.kind === 'turn' || motion.kind === 'slide' ? new T.Vector3(0, 1, 0) : new T.Vector3(-sin(motion.a), 0, cos(motion.a)); c.w.g.add(motion.mesh); } pack(g); motion.mesh.add(mesh); continue; }
      c.w.g.add(mesh); if (on === 'panel') c.panel.parts.push(mesh); else if (near && mat !== 'shade' && mat !== 'slot') finishMesh(c, mesh); else if (mat !== 'slot') pack(g);
    }
    k.after?.();
  };
  return k;
}

/* ---------- small tools ---------- */
export const W = { lime: ['chalk', [0.84, 0.825, 0.78]], cap: ['chalk', [0.91, 0.9, 0.865]], deep: ['chalk', [0.46, 0.47, 0.48]], high: ['aloft', [0.88, 0.87, 0.83]], glaze: ['glaze', [0.93, 0.94, 0.95]], lawn: ['lawn', [0.95, 0.945, 0.92]], oak: ['limed', [0.84, 0.81, 0.74]], ash: ['limed', [0.56, 0.54, 0.5]], dull: ['dull', [0.62, 0.46, 0.24]], dark: ['iron', [0.2, 0.2, 0.2]], book: ['paper', [1.12, 1.12, 1.1]], leaf: ['paper', [0.95, 0.95, 0.93]], ink: ['ink', INK.ink] };
// The hollows of white cloth and white stone are not grey but cool
export const cool = (ink, v) => [ink[0] * (0.46 + 0.56 * v), ink[1] * (0.49 + 0.53 * v), ink[2] * (0.53 + 0.5 * v)];
// a place in a frame: across, up, out
export const frame = (k, p, a) => (x, y, z = 0) => { const q = at(p, a, x, z); return [q[0], k.y + y, q[1]]; };
// The soft dark where a thing meets the floor. w, d: its foot, m: how far the shade reaches
export function shade(k, p, a, w, d, m = 0.7, strength = 0.42, y = 0.034) {
  if (k.muted) return; const L = k.lot('shade'), X = [-w / 2 - m, -w / 2, w / 2, w / 2 + m], Z = [-d / 2 - m, -d / 2, d / 2, d / 2 + m], u = [-1, 0, 0, 1], F = frame(k, p, a);
  const id = Z.map((z, j) => X.map((x, i) => L.v(F(x, y, z), [0, 1, 0], [strength, 1, 0], 1, u[i], u[j]))); for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { L.t(id[j][i], id[j + 1][i], id[j + 1][i + 1]); L.t(id[j][i], id[j + 1][i + 1], id[j][i + 1]); }
}
// A slot in the floor, l long and w wide. depth: how far down the ink stands
export function slot(k, p, a, l, w, depth = 1.2, y = 0.02) {
  if (k.muted) return; const L = k.lot('slot'), F = frame(k, p, a), n = [cos(a), 0, sin(a)], id = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => L.v(F((u * l) / 2, y, (v * w) / 2), n, [l / 2, w / 2, depth], 1, u, v)); L.t(id[0], id[2], id[1]); L.t(id[0], id[3], id[2]);
}
// Limewash over a floor. rows of points [x, z, how much]
export function creep(k, rows, y = 0.03) { if (k.muted) return; const L = k.lot('creep'), id = rows.map((r) => r.map(([x, z, v]) => L.v([x, k.y + y, z], [0, 1, 0], [v, v, v], 1, x, z))); for (let i = 1; i < rows.length; i++) for (let j = 1; j < rows[i].length; j++) { const [a, b, c, d] = [id[i - 1][j - 1], id[i - 1][j], id[i][j], id[i][j - 1]], A = rows[i - 1][j - 1], B = rows[i - 1][j], D = rows[i][j - 1], up = (B[0] - A[0]) * (D[1] - A[1]) - (B[1] - A[1]) * (D[0] - A[0]) < 0; if (up) { L.t(a, b, c); L.t(a, c, d); } else { L.t(a, c, b); L.t(a, d, c); } } }
// A crack that ink has filled, drawn on any flat face: from o, in the plane of u and v (unit vectors), n out of it
export function inkCrack(k, o, u, v, n, seed, { l = 3, w = 0.012, t = 0, forks = 2, off = 0.007 } = {}) {
  if (k.muted) return; const R = rng(floor(abs(seed) * 977) + 7), L = k.lot('aloft'), put = (x, y, h) => [0, 1, 2].map((e) => o[e] + u[e] * x + v[e] * y + n[e] * (off + h));
  // a hair of ink with a broken lip of stone along it, pale on one side, in shade on the other: so it lies in the wall and not on it. It jumps, as stone breaks
  const go = (x, y, t0, m, w0, deep) => { const P = [[x, y]]; let s = 0; for (let i = 0; i < m; i++) { const q = t0 + s + (R() < 0.3 ? R(-1.0, 1.0) : R(-0.28, 0.28)); s = max(-0.7, min(0.7, s + R(-0.2, 0.2))); const d = R(0.05, 0.2); x += cos(q) * d; y += sin(q) * d; P.push([x, y]); if (deep && i > 2 && R() < forks / m) go(x, y, q + R(0.5, 1.0) * (R() < 0.5 ? 1 : -1), max(1, floor((m - i) * 0.5)), w0 * 0.6, deep - 1); }
    for (const [side, wide, ink, h] of [[1, 2.6, [0.93, 0.92, 0.89], 0], [-1, 2.4, [0.5, 0.5, 0.5], 0.001], [0, 1, [0.17, 0.172, 0.185], 0.003]]) { let was = null; for (let i = 0; i <= m; i++) { const A = P[max(0, i - 1)], B = P[min(m, i + 1)], a = Math.atan2(B[1] - A[1], B[0] - A[0]) + PI / 2, W0 = w0 * (1 - (0.8 * i) / m) * (0.7 + 0.6 * R()), c = [cos(a), sin(a)], e0 = side ? (side > 0 ? 0 : -wide * W0) : -W0, e1 = side ? (side > 0 ? wide * W0 : 0) : W0, id = [e1, e0].map((e) => L.v(put(P[i][0] + c[0] * e, P[i][1] + c[1] * e, h), n, ink, 1, 0, 0)); if (was) { L.t(was[0], was[1], id[1]); L.t(was[0], id[1], id[0]); L.t(was[0], id[1], was[1]); L.t(was[0], id[0], id[1]); } was = id; } } };
  go(0, 0, t, max(4, round(l / 0.125)), w, 2);
}

/* ---------- the still pool ---------- */
// How high what is pale stands over every metre of the level, seen from above. The black water looks the hall up in it
const CELL = 1;
function mirrorOf(c) { if (c.mirror) return c.mirror; const Q = c.lay.P, x0 = min(...Q.map((p) => p.x - p.bound)) - 46, z0 = min(...Q.map((p) => p.z - p.bound)) - 46, w = min(512, ceil((max(...Q.map((p) => p.x + p.bound)) + 46 - x0) / CELL)), h = min(512, ceil((max(...Q.map((p) => p.z + p.bound)) + 46 - z0) / CELL)); return (c.mirror = { x0, z0, w, h, lo: new Float32Array(w * h).fill(1e3), hi: new Float32Array(w * h).fill(-1e3), tone: new Float32Array(w * h) }); }
function reflectLots(k) {
  const M = mirrorOf(k.c), put = (x, y, z, t) => { const i = floor((x - M.x0) / CELL), j = floor((z - M.z0) / CELL); if (i < 0 || j < 0 || i >= M.w || j >= M.h) return; const q = j * M.w + i; if (y < M.lo[q]) M.lo[q] = y; if (y > M.hi[q]) M.hi[q] = y; if (t > M.tone[q]) M.tone[q] = t; };
  for (const [key, l] of k.lots) { const mat = key.split('|')[1]; if (!['lime', 'chalk', 'lawn', 'linen', 'limed', 'aloft', 'sheet'].includes(mat)) continue; const { P, C, I } = l, k1 = mat === 'lawn' || mat === 'linen' ? 1 : mat === 'limed' ? 0.5 : mat === 'sheet' ? 1 : 0.72;
    for (let i = 0; i < l.m; i += 3) for (let e = 0; e < 3; e++) { const a = I[i + e] * 3, b = I[i + ((e + 1) % 3)] * 3, dx = P[b] - P[a], dy = P[b + 1] - P[a + 1], dz = P[b + 2] - P[a + 2], n = min(40, ceil(hypot(dx, dz) / (CELL * 0.8))), t = k1 * min(1, C[a + 1]); for (let s = 0; s < max(1, n); s++) { const f = s / max(1, n); put(P[a] + dx * f, P[a + 1] + dy * f, P[a + 2] + dz * f, t); } } }
}
// Black and quite still. Nothing moves in it but a slow swell that bends what it shows
export function stillWater(c) {
  const mesh = c.w.g.children.find((m) => m.name === 'Black ink'); if (!mesh || !c.mirror) return; const { w } = c, M = c.mirror, n = M.w * M.h, D = new Uint16Array(n * 4), H = T.DataUtils.toHalfFloat;
  for (let i = 0; i < n; i++) { const on = M.hi[i] > -900 ? 1 : 0; D[4 * i] = H(on ? M.lo[i] + 5 : 0); D[4 * i + 1] = H(on ? M.hi[i] + 5 : 0); D[4 * i + 2] = H(on); D[4 * i + 3] = H(on * M.tone[i]); }
  const map = new T.DataTexture(D, M.w, M.h, T.RGBAFormat, T.HalfFloatType); map.magFilter = map.minFilter = T.LinearFilter; map.needsUpdate = true;
  const m = new T.ShaderMaterial({ uniforms: { ...fireField(), hall: { value: map }, box: { value: new T.Vector4(M.x0, M.z0, 1 / (M.w * CELL), 1 / (M.h * CELL)) }, t: w.time, grain: NOISE, haze: { value: w.fog.color }, reach: { value: new T.Vector2(w.fog.near, w.fog.far) } },
    vertexShader: 'varying vec3 P; void main(){ P=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(P,1.); }',
    fragmentShader: `uniform sampler2D hall, grain, fireGlow; uniform vec4 box, fireGlowBox; uniform float t; uniform vec3 haze; uniform vec2 reach; varying vec3 P;
      void main(){
        float d=distance(cameraPosition,P); vec3 e=(P-cameraPosition)/d; float calm=1./(1.+d*.02);
        vec2 a=texture2D(grain,P.xz*.017+vec2(.0031,.0022)*t).rg-.5, b=texture2D(grain,P.xz*.071-vec2(.0051,.004)*t).gr-.5;
        vec3 n=normalize(vec3((a.x*.05+b.x*.045)*calm,1.,(a.y*.05+b.y*.045)*calm)), r=reflect(e,n); r.y=max(r.y,.05); r=normalize(r);
        float fres=.05+.95*pow(1.-max(0.,dot(-e,n)),4.), flat_=length(r.xz), s=.5, light=0., open=1.; vec2 dir=r.xz/max(flat_,1e-3); float climb=r.y/max(flat_,1e-3);
        s=.3+.5*fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
        for(int i=0;i<38;i++){ float ds=.42+s*.055; vec2 q=(P.xz+dir*s-box.xy)*box.zw; vec4 h=texture2D(hall,q); float y=s*climb; if(h.z>.02){ vec2 lh=h.xy/h.z; float hit=h.z*smoothstep(-1.2,.6,y-lh.x+.5)*smoothstep(-.8,1.2,lh.y-y); hit=1.-exp(-hit*ds*2.4); light+=open*hit*(h.w/h.z)*(.35+.65*exp(-y*.03)); open*=1.-hit; } s+=ds; if(open<.04) break; }
        vec3 sky=haze*(.35+.5*smoothstep(.1,.9,r.y)); vec3 seen=vec3(.62,.66,.7)*light+sky*open*.5;
        vec3 col=vec3(.0016,.0022,.0032)+seen*(.075+.8*fres);
        vec2 g=(P.xz+dir*(5.5/max(climb,.12))-fireGlowBox.xy)*fireGlowBox.zw; float f=texture2D(fireGlow,g).z; f=smoothstep(.05,.6,f); col+=vec3(1.,.5,.18)*f*f*(.1+.6*fres);
        col+=vec3(.05,.058,.066)*smoothstep(.3,.36,a.x+b.y*.4)*calm*.35;
        col=mix(col,haze,smoothstep(reach.x,reach.y,d)); gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }` });
  m.name = 'Archive still pool'; mesh.material = m; w.g.addEventListener('removed', () => { map.dispose(); m.dispose(); });
}
