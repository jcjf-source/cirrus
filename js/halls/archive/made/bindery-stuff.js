// Materials and small tools of the Bindery and the Margins: tooled leather, the edges of leaves, cord, inked steel, wet slate and a web of
// paper that runs with its rollers. Painted once, like the pictures of the shared kit (pictures.js): dark is deep.
import { T, TAU, rng, pbr } from '../../../gfx.js';
import { paint } from '../../../terrace_parts.js';
import { finishMesh, pack } from '../../pack.js';
import { INK, laid, make, material } from './materials.js';
import { flags, FLAGS } from './pictures.js';
import { INK_LOOK, SEEN } from './ink.js';
import { NOISE } from '../../../fxkit.js';
import { wind, OPENING } from '../../../props.js';
import { sub, add, dot, cross, unit, pick } from './bench.js';
import { at } from '../craft.js';

const { sin, cos, min, max, abs, round, floor, hypot, sqrt, PI } = Math;
export const m = (key, ink) => [key, Array.isArray(ink) ? ink : INK[ink]];
// Hides, by the name of what they were dyed with
export const HIDE = { madder: [0.2, 0.07, 0.045], tan: [0.25, 0.135, 0.07], oxblood: [0.15, 0.04, 0.036], bark: [0.135, 0.08, 0.052], moss: [0.085, 0.098, 0.06], slate: [0.075, 0.085, 0.1], calf: [0.33, 0.215, 0.125] };
export const CORD = [0.27, 0.026, 0.022], FLAX = [0.4, 0.29, 0.17], LEAF = [0.5, 0.42, 0.3];

/* ---------- pictures ---------- */
const puff = (c, x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
const line = (c, P, w, col, close) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (const p of P) c.lineTo(p[0], p[1]); if (close) c.closePath(); c.stroke(); };
const GILT = '#f0b43c', DEEP = 'rgba(28,24,22,.8)';
// Gold leaf pressed into the hide: a dark dent, the leaf in it, and rubbed away here and there
const gilt = (c, R, draw, w = 5) => { c.lineJoin = c.lineCap = 'round'; c.strokeStyle = DEEP; c.lineWidth = w + 5; draw(); c.stroke(); c.strokeStyle = GILT; c.lineWidth = w; draw(); c.stroke(); void R; };
function fleuron(c, x, y, s) { // one stamp: four petals, four leaves and a pearl
  c.save(); c.translate(x, y); for (const [q, w] of [[DEEP, 9], [GILT, 4.5]]) { c.strokeStyle = c.fillStyle = q; c.lineWidth = w; for (let i = 0; i < 4; i++) { c.save(); c.rotate((i * PI) / 2); c.beginPath(); c.moveTo(0, -s * 0.14); c.bezierCurveTo(s * 0.34, -s * 0.36, s * 0.2, -s * 0.8, 0, -s); c.bezierCurveTo(-s * 0.2, -s * 0.8, -s * 0.34, -s * 0.36, 0, -s * 0.14); c.stroke(); c.rotate(PI / 4); c.beginPath(); c.moveTo(0, -s * 0.2); c.lineTo(0, -s * 0.62); c.stroke(); c.beginPath(); c.arc(0, -s * 0.7, s * 0.07, 0, TAU); c.fill(); c.restore(); } c.beginPath(); c.arc(0, 0, s * 0.1, 0, TAU); c.fill(); } c.restore();
}
// Other stamps, so that no two panels of a spine repeat: rings in a knot, a sun, a lozenge, a crescent over a star of leaves
function stamp(c, R, x, y, s, kind) {
  if (kind === 0) return fleuron(c, x, y, s); const ring = (u, v, q) => { c.moveTo(x + (u + q) * s, y + v * s); c.arc(x + u * s, y + v * s, q * s, 0, TAU); };
  gilt(c, R, () => { c.beginPath(); if (kind === 1) { for (let i = 0; i < 4; i++) ring(0.36 * cos((i * PI) / 2), 0.36 * sin((i * PI) / 2), 0.42); ring(0, 0, 0.14); } else if (kind === 2) { ring(0, 0, 0.3); for (let i = 0; i < 16; i++) { const t = (i / 16) * TAU, l = i % 2 ? 0.66 : 0.95; c.moveTo(x + cos(t) * 0.4 * s, y + sin(t) * 0.4 * s); c.lineTo(x + cos(t) * l * s, y + sin(t) * l * s); } } else if (kind === 3) { for (const q of [1, 0.72, 0.3]) { c.moveTo(x, y - q * s); c.lineTo(x + q * s * 1.25, y); c.lineTo(x, y + q * s); c.lineTo(x - q * s * 1.25, y); c.closePath(); } } else { c.moveTo(x + 0.62 * s, y - 0.5 * s); c.arc(x, y, 0.8 * s, -0.68, 0.68 + PI * 1.0 + 1.4); ring(0.16, 0, 0.26); } }, 5);
}
function hide(c, R, x, y, w, h) { // the skin itself inside a rectangle
  c.fillStyle = '#aca6a2'; c.fillRect(x, y, w, h); for (let i = 0; i < 150; i++) puff(c, x + R(w), y + R(h), R(30, 210), R() < 0.62 ? '46,38,36' : '232,226,220', R(0.05, 0.2));
  for (let i = 0; i < (w * h) / 190; i++) { const a = x + R(w), b = y + R(h), r = R(1.6, 5); c.strokeStyle = `rgba(26,20,18,${R(0.1, 0.32)})`; c.lineWidth = 1.1; c.beginPath(); c.ellipse(a, b, r, r * R(0.5, 1), R(PI), 0, TAU); c.stroke(); }
  for (let i = 0; i < 46; i++) { let a = x + R(w), b = y + R(h), t = R(TAU); const P = [[a, b]]; for (let j = 0; j < 9; j++) { t += R(-0.6, 0.6); P.push([(a += cos(t) * 13), (b += sin(t) * 13)]); } line(c, P, R(1, 2.6), `rgba(20,15,13,${R(0.3, 0.7)})`); } // dry cracks
  for (let i = 0; i < 40; i++) { const a = x + R(w), b = y + R(h), l = R(20, 150), t = R(-0.5, 0.5) + (R() < 0.3 ? PI / 2 : 0); line(c, [[a, b], [a + cos(t) * l, b + sin(t) * l]], R(1.4, 4), `rgba(236,230,224,${R(0.18, 0.5)})`); } // scuffs
}
const rubbed = (c, R, x, y, w, h) => { for (let i = 0; i < 210; i++) { const e = floor(R(4)), t = R(), [a, b] = [[x + t * w, y], [x + w, y + t * h], [x + t * w, y + h], [x, y + t * h]][e]; puff(c, a, b, R(8, 44), '238,232,226', R(0.14, 0.5)); } };
// From 0 to a half: a front board. Then two spines, each a quarter wide, with raised bands at BANDS
export const BANDS = [0.105, 0.285, 0.465, 0.645, 0.825];
function tome() {
  const W = 2048, c = paint(W), R = rng(9031); c.save(); c.beginPath(); c.rect(0, 0, 1024, W); c.clip(); hide(c, R, 0, 0, 1024, W);
  for (const [d, w] of [[74, 7], [92, 3], [176, 3], [190, 6]]) gilt(c, R, () => { c.beginPath(); c.roundRect(d, d, 1024 - 2 * d, W - 2 * d, 6); }, w);
  for (let i = 0; i < 2 * (9 + 20); i++) { const n = i < 18 ? [142 + ((i % 9) + 0.5) * 82, i < 9 ? 133 : W - 133] : [i < 38 ? 133 : 1024 - 133, 150 + (((i - 18) % 20) + 0.5) * 87.4]; fleuron(c, n[0], n[1], 27); }
  for (const [x, y, u, v] of [[190, 190, 1, 1], [834, 190, -1, 1], [190, W - 190, 1, -1], [834, W - 190, -1, -1]]) { gilt(c, R, () => { c.beginPath(); c.moveTo(x, y + v * 270); c.bezierCurveTo(x + u * 30, y + v * 120, x + u * 120, y + v * 30, x + u * 270, y); c.moveTo(x + u * 20, y + v * 190); c.bezierCurveTo(x + u * 150, y + v * 170, x + u * 170, y + v * 150, x + u * 190, y + v * 20); }, 5); fleuron(c, x + u * 74, y + v * 74, 54); }
  for (const [s, w] of [[1, 8], [0.86, 4], [0.5, 4]]) gilt(c, R, () => { c.beginPath(); for (let i = 0; i <= 96; i++) { const t = (i / 96) * TAU, q = s * (1 + 0.13 * abs(cos(t * 4))); c.lineTo(512 + cos(t) * 196 * q, 1024 + sin(t) * 300 * q); } c.closePath(); }, w);
  fleuron(c, 512, 1024, 118); for (const v of [-1, 1]) { fleuron(c, 512, 1024 + v * 430, 58); gilt(c, R, () => { c.beginPath(); c.moveTo(512, 1024 + v * 340); c.lineTo(512, 1024 + v * 366); c.moveTo(400, 1024 + v * 470); c.quadraticCurveTo(512, 1024 + v * 540, 624, 1024 + v * 470); }, 4); }
  for (let i = 0; i < 120; i++) puff(c, R(1024), R(W), R(14, 70), '150,144,140', R(0.2, 0.75)); rubbed(c, R, 0, 0, 1024, W); c.restore(); // where hands wore the gold away
  for (const s of [0, 1]) {
    const X = 1024 + s * 512, Q = rng(77 + s); c.save(); c.beginPath(); c.rect(X, 0, 512, W); c.clip(); hide(c, Q, X, 0, 512, W); const E = [0, ...BANDS, 1].map((v) => v * W);
    for (let i = 0; i < 6; i++) {
      const y0 = E[i] + (i ? 40 : 34), y1 = E[i + 1] - (i < 5 ? 40 : 34), y = (y0 + y1) / 2, h = y1 - y0;
      if (i === 1) { c.fillStyle = s ? 'rgba(74,28,24,.92)' : 'rgba(40,36,36,.92)'; c.fillRect(X + 62, y0 + 12, 388, h - 24); gilt(c, Q, () => { c.beginPath(); c.rect(X + 76, y0 + 26, 360, h - 52); }, 4); for (let q = 0; q < 3; q++) { let x = X + 122 + Q(26); const e = X + 512 - 122 - Q(30), b = y - 62 + q * 62; while (x < e) { const l = Q(9, 17); c.fillStyle = GILT; c.fillRect(x, b - 17, 4.5, 34); if (Q() < 0.6) c.fillRect(x, b - 17 + Q(30), l, 4.5); if (Q() < 0.5) c.fillRect(x + l, b - 17, 4.5, 34); x += l + 11; } } continue; }
      gilt(c, Q, () => { c.beginPath(); c.roundRect(X + 66, y0 + 6, 380, h - 12, 4); }, 4); const kind = (s ? [3, 0, -1, 1, 4, 2] : [2, 0, 0, 3, -1, 1])[i]; if (kind >= 0) { stamp(c, Q, X + 256, y, min(82, h * 0.36), kind); if (kind !== 3) for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) (kind % 2 ? gilt(c, Q, () => { c.beginPath(); c.arc(X + 256 + u * 146, y + v * h * 0.33, 13, 0, TAU); }, 4) : fleuron(c, X + 256 + u * 140, y + v * h * 0.31, 27)); } else gilt(c, Q, () => { c.beginPath(); for (let q = -3; q <= 3; q++) { c.moveTo(X + 256 + q * 46 - 40, y0 + 30); c.lineTo(X + 256 + q * 46 + 40, y1 - 30); c.moveTo(X + 256 + q * 46 + 40, y0 + 30); c.lineTo(X + 256 + q * 46 - 40, y1 - 30); } }, 3);
    }
    for (const v of BANDS) for (const d of [-30, 30]) gilt(c, Q, () => { c.beginPath(); c.moveTo(X, v * W + d); c.lineTo(X + 512, v * W + d); }, 4);
    for (const v of BANDS) for (let i = 0; i < 26; i++) puff(c, X + 512 * (0.5 + (Q() - 0.5) * 0.9), v * W + Q(-10, 10), Q(12, 40), '240,234,228', Q(0.15, 0.45));
    for (let i = 0; i < 60; i++) puff(c, X + Q(512), Q(W), Q(14, 60), '146,140,136', Q(0.2, 0.7)); rubbed(c, Q, X - 60, 0, 632, W); c.restore();
  }
  return c;
}
// The two open pages of the great book. Something was written here once: it fades from the first line to the last
function folio() {
  const W = 2048, q = document.createElement('canvas'); q.width = q.height = W; const c = q.getContext('2d', { willReadFrequently: true });
  for (const s of [0, 1]) {
    const R = rng(515 + s), X = s * 1024, w = 1024; c.save(); c.beginPath(); c.rect(X, 0, w, W); c.clip(); c.fillStyle = '#dccfb4'; c.fillRect(X, 0, w, W);
    for (let i = 0; i < 190; i++) puff(c, X + R(w), R(W), R(40, 330), R() < 0.5 ? '172,132,82' : '250,242,218', R(0.04, 0.15)); for (let i = 0; i < 90; i++) { const e = s ? X + w : X; puff(c, e + R(-30, 30), R(W), R(40, 150), '120,82,44', R(0.06, 0.2)); puff(c, X + R(w), R() < 0.5 ? R(30) : W - R(30), R(40, 130), '120,82,44', R(0.06, 0.2)); }
    const x0 = X + (s ? 120 : 210), x1 = X + (s ? 830 : 900); // two columns and a capital
    for (let col = 0; col < 2; col++) { const a = x0 + col * ((x1 - x0) / 2 + 18), b = a + (x1 - x0) / 2 - 26; for (let j = 0; j < 34; j++) { const y = 260 + j * 44, fade = max(0, 1 - (j + col * 34 + s * 60) / 92), first = !s && !col && j < 5; let x = a + (first ? 140 : 0); while (x < b) { const l = min(R(22, 74), b - x); if (R() < 0.35 + fade) { c.strokeStyle = `rgba(66,42,30,${0.1 + 0.62 * fade * R(0.6, 1)})`; c.lineWidth = 3.6; c.beginPath(); c.moveTo(x, y); for (let u = 0; u < l; u += 8) c.quadraticCurveTo(x + u + 3, y - R(8, 26), x + u + 8, y - R(0, 5)); c.stroke(); } x += l + 14; } } }
    if (!s) { const [x, y] = [x0 + 4, 226]; c.fillStyle = 'rgba(140,34,26,.75)'; c.fillRect(x, y, 118, 200); c.strokeStyle = 'rgba(96,64,30,.8)'; c.lineWidth = 7; c.strokeRect(x - 8, y - 8, 134, 216); c.strokeStyle = 'rgba(226,204,160,.85)'; c.lineWidth = 11; c.beginPath(); c.moveTo(x + 24, y + 176); c.bezierCurveTo(x + 30, y + 20, x + 96, y + 10, x + 88, y + 86); c.bezierCurveTo(x + 84, y + 130, x + 40, y + 110, x + 34, y + 100); c.stroke(); }
    for (let i = 0; i < 5; i++) { const x = X + R(w), y = R(W * 0.4, W), r = R(60, 150); c.strokeStyle = `rgba(122,80,40,${R(0.08, 0.2)})`; c.lineWidth = R(3, 9); c.beginPath(); c.arc(x, y, r, R(TAU), R(4, 9)); c.stroke(); }
    for (let i = 0; i < 7000; i++) { c.fillStyle = R() < 0.5 ? 'rgba(110,80,46,.12)' : 'rgba(255,250,234,.16)'; c.fillRect(X + R(w), R(W), R(1, 8), 1.4); }
    for (let i = 0; i < 9; i++) line(c, [[X + (s ? w : 0), R(W)], [X + w / 2 + R(-300, 300), R(W)]], R(2, 4), `rgba(120,88,52,${R(0.08, 0.2)})`); c.restore();
    // torn along the free edge and the foot, two holes in the left one, a bite out of the right one
    c.globalCompositeOperation = 'destination-out'; const bite = (P) => { c.beginPath(); for (const p of P) c.lineTo(p[0], p[1]); c.closePath(); c.fill(); }; let y = 0; const e = s ? X + w : X, u = s ? -1 : 1; const E = [[e - u * 9, -9]]; while (y < W) { E.push([e + u * R(1, R() < 0.12 ? 34 : 9), y]); y += R(16, 60); } E.push([e - u * 9, W + 9]); bite(E); let x = X; const F = [[X - 5, W + 9]]; while (x < X + w) { F.push([x, W - R(1, R() < 0.12 ? 30 : 9)]); x += R(16, 60); } F.push([X + w + 5, W + 9]); bite(F);
    if (!s) for (const v of [0.24, 0.62]) { c.beginPath(); c.ellipse(X + 74, v * W, 27, 23, 0, 0, TAU); c.fill(); } else { bite([[X + w + 4, 860], [X + w - 74, 906], [X + w - 52, 936], [X + w - 116, 978], [X + w + 4, 962]]); bite([[X + 470, W + 4], [X + 500, W - 96], [X + 520, W - 60], [X + 548, W + 4]]); }
    c.globalCompositeOperation = 'source-over'; if (!s) for (const v of [0.24, 0.62]) { c.strokeStyle = 'rgba(96,60,28,.6)'; c.lineWidth = 7; c.beginPath(); c.ellipse(X + 74, v * W, 30, 26, 0, 0, TAU); c.stroke(); }
  }
  return q;
}
function leaves() { const W = 512, c = paint(W), R = rng(203); c.fillStyle = '#cfc4ae'; c.fillRect(0, 0, W, W); let y = 0; while (y < W) { const h = R(4, 10), v = R(150, 236), a = R(TAU), k = floor(R(1, 4)); c.fillStyle = `rgb(${v | 0},${v * 0.94 | 0},${v * 0.82 | 0})`; c.beginPath(); for (let x = 0; x <= W; x += 16) c.lineTo(x, y + sin((x / W) * TAU * k + a) * 1.6); for (let x = W; x >= 0; x -= 16) c.lineTo(x, y + h + sin((x / W) * TAU * k + a) * 1.6); c.fill(); c.fillStyle = `rgba(52,34,20,${R(0.4, 0.95)})`; c.fillRect(0, y + h - 1.6, W, R(1, 2.6)); y += h; } for (let i = 0; i < 60; i++) puff(c, R(W), R(W), R(10, 70), R() < 0.6 ? '92,62,34' : '255,248,228', R(0.06, 0.24)); return c; }
// Eight turns of laid cord, one over the other, three strands in each
function cord() { const W = 512, n = 8, H = W / n, c = paint(W), R = rng(311); c.fillStyle = '#1c1816'; c.fillRect(0, 0, W, W); for (let j = 0; j < n; j++) { const y = j * H, s = R(0.9, 1.1); c.save(); c.beginPath(); c.roundRect(-9, y + 2, W + 18, H - 4, 20); c.clip(); c.fillStyle = '#8f8a86'; c.fillRect(0, y, W, H); for (let i = -2; i < 17; i++) { const x = i * 32 + (j % 2) * 14; c.strokeStyle = `rgb(${[222, 214, 208].map((v) => (v * s) | 0)})`; c.lineWidth = 19; c.beginPath(); c.moveTo(x, y + H + 4); c.quadraticCurveTo(x + 20, y + H / 2, x + 46, y - 4); c.stroke(); for (let q = 0; q < 5; q++) { const d = R(-9, 9); c.strokeStyle = R() < 0.6 ? 'rgba(60,46,42,.5)' : 'rgba(255,250,246,.45)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(x + d, y + H + 4); c.quadraticCurveTo(x + 20 + d, y + H / 2, x + 46 + d, y - 4); c.stroke(); } } const g = c.createLinearGradient(0, y, 0, y + H); g.addColorStop(0, 'rgba(12,8,8,.75)'); g.addColorStop(0.28, 'rgba(12,8,8,0)'); g.addColorStop(0.7, 'rgba(12,8,8,.1)'); g.addColorStop(1, 'rgba(12,8,8,.85)'); c.fillStyle = g; c.fillRect(0, y, W, H); c.restore(); } return c; }
// A steel cylinder unrolled, u along it and v round it: bright where it is wiped, black where the ink sits, dragged out in the way it turns
function inked() { const W = 1024, c = paint(W), R = rng(677); c.fillStyle = '#74767c'; c.fillRect(0, 0, W, W); const all = (y, f) => { for (const v of [-W, 0, W]) f(y + v); };
  for (let i = 0; i < 1400; i++) { const x = R(W), y = R(W), l = R(30, 380), a = R(0.05, 0.3), col = R() < 0.5 ? '52,54,60' : '230,232,236', w = R(0.6, 2.2); all(y, (v) => line(c, [[x, v], [x + R(-2, 2), v + l]], w, `rgba(${col},${a})`)); }
  for (let i = 0; i < 26; i++) { const x = R(W), y = R(W), r = R(10, 46); all(y, (v) => puff(c, x, v, r, '132,84,52', 0.4)); }
  const blot = (x, y, w, h) => { const P = [], n = 26, s = floor(R(1e6)); const Q = rng(s); for (let i = 0; i < n; i++) P.push([x + (w * i) / n, y - Q(0, h * 0.16) - (Q() < 0.3 ? Q(0, h * 0.4) : 0)]); for (let i = n; i > 0; i--) P.push([x + (w * i) / n, y + h * 0.5 + Q(0, h * 0.3) + (Q() < 0.35 ? Q(0, h * 0.7) : 0)]); all(0, (v) => { c.beginPath(); for (const p of P) c.lineTo(p[0], p[1] + v); c.closePath(); c.fillStyle = '#0b0b0e'; c.fill(); }); };
  for (let i = 0; i < 34; i++) blot(R(-120, W - 60), R(W), R(90, 420), R(60, 300)); for (let i = 0; i < 90; i++) { const x = R(40, W - 40), y = R(W), w = R(3, 14), l = R(80, 460); all(y, (v) => { c.fillStyle = 'rgba(11,11,14,.96)'; c.fillRect(x, v, w, l); }); }
  for (let i = 0; i < 260; i++) { const x = R(W), y = R(W), l = R(40, 300); all(y, (v) => line(c, [[x, v], [x, v + l]], R(1, 2.4), 'rgba(70,72,80,.5)')); }
  // the ink has no hard edge: it thins out along the way the cylinder turns
  const q = document.createElement('canvas'); q.width = q.height = W; const g = q.getContext('2d'); g.drawImage(c.canvas ?? c, 0, 0); c.globalAlpha = 0.16; for (let i = 1; i <= 9; i++) for (const v of [-W, 0]) c.drawImage(q, 0, v + i * 9); c.globalAlpha = 1; return c; }
// A web of proofs, one sheet to every twelve metres: on the left half as it comes, on the right half as the inked roller leaves it
export const WEB = 12;
function web() {
  const W = 2048, w = 1024, q = document.createElement('canvas'); q.width = q.height = W; const c = q.getContext('2d', { willReadFrequently: true });
  for (const s of [0, 1]) {
    const R = rng(1201), X = s * w, y0 = 0, y1 = W, P = []; const go = (a, b, n) => { for (let i = 0; i < n; i++) { const t = i / n, d = R() < 0.1 ? R(8, 26) : R(0, 7), nx = -(b[1] - a[1]), ny = b[0] - a[0], l = hypot(nx, ny); P.push([a[0] + (b[0] - a[0]) * t + (nx / l) * d, a[1] + (b[1] - a[1]) * t + (ny / l) * d]); } };
    go([X + w - 6, 0], [X + w - 6, W], 58); P.push([X + w - 6, W]); go([X + 6, W], [X + 6, 0], 58); P.push([X + 6, 0]); const path = () => { c.beginPath(); for (const p of P) c.lineTo(p[0], p[1]); c.closePath(); };
    path(); c.fillStyle = '#d9ccb0'; c.fill(); c.save(); path(); c.clip(); for (let i = 0; i < 120; i++) { const x = X + R(w), y = R(W), q = R(40, 240), t = R() < 0.5 ? '160,120,72' : '252,244,218', l = R(0.05, 0.16); for (const v of [-W, 0, W]) puff(c, x, y + v, q, t, l); } c.fillStyle = 'rgba(96,66,38,.26)'; for (const l of [44, 20]) { c.fillRect(X, 0, l, W); c.fillRect(X + w - l, 0, l, W); }
    // the hand of the hanging pages, a hand high. A metre is 93 points across the web and 171 along it
    const K = 1.83, scrawl = (x, y, l, h, col, t) => { c.save(); c.scale(1, K); y /= K; c.strokeStyle = col; c.lineWidth = t; c.lineCap = c.lineJoin = 'round'; c.beginPath(); let u = x; c.moveTo(u, y); while (u < x + l) { const q = R(), d = R(6.5, 12.5), v = q < 0.16 ? -h * 1.6 : q < 0.28 ? h * 1.2 : -h * R(0.55, 1); c.quadraticCurveTo(u + d * 0.2, y + v, u + d * 0.62, y + v * 0.3); c.quadraticCurveTo(u + d * 0.8, y + h * 0.16, u + d, y - h * R(0, 0.25)); u += d; } c.stroke(); c.restore(); };
    for (let q = 0; q < 3; q++) scrawl(X + 250 + q * 190, 176, 150, 24, 'rgba(48,30,24,.92)', 3.6); for (let j = 0; j < 26; j++) { const y = 296 + j * 63; if (j % 7 === 6) continue; let x = X + 150 + (j % 7 ? 0 : 60); const e = X + (j % 7 === 5 ? R(500, 760) : 912); while (x < e) { const l = min(R(34, 104), e - x); scrawl(x, y, l, 13, `rgba(48,30,24,${R(0.66, 0.92)})`, 2.5); x += l + 21; } }
    c.fillStyle = 'rgba(48,34,28,.6)'; for (let x = 8; x < w; x += 26) c.fillRect(X + x, 0, 13, 5); c.fillStyle = 'rgba(96,66,38,.2)'; c.fillRect(X, 5, w, 16); // where one sheet will be torn from the next
    if (s) for (let i = 0; i < 7; i++) { const y = 330 + i * 205 + R(-30, 30), x = X + R(130, 340), l = R(380, 640), h = R(40, 72), t = i % 3 === 1 ? R(-0.3, 0.3) : R(-0.04, 0.04); c.save(); c.translate(x, y); c.rotate(t); c.fillStyle = '#0d0b0d'; c.beginPath(); for (let u = 0; u <= 20; u++) c.lineTo((l * u) / 20, -h / 2 + R(-7, 7)); for (let u = 20; u >= 0; u--) c.lineTo((l * u) / 20 + R(-14, 14), h / 2 + R(-8, 8)); c.fill(); for (let u = 0; u < 5; u++) { const d = R(l); c.fillRect(d, 0, R(6, 13), R(60, 190)); } c.restore(); }
    c.restore(); c.globalCompositeOperation = 'destination-out'; for (const v of [0.24, 0.66]) { c.beginPath(); c.arc(X + 82, y0 + (y1 - y0) * v, 34, 0, TAU); c.fill(); } c.globalCompositeOperation = 'source-over';
  }
  return q;
}
// Broad stones that have been walked on for ages: pecked by the mason, polished, stained, cracked here and there
export const PAVING = 5.2;
function paving() {
  const W = 2048, c = paint(W), R = rng(4411), all = (x, y, r, f) => { for (const a of [-W, 0, W]) for (const b of [-W, 0, W]) if (x + a > -r && x + a < W + r && y + b > -r && y + b < W + r) f(x + a, y + b); }; c.fillStyle = '#b3aa9c'; c.fillRect(0, 0, W, W);
  for (let i = 0; i < 150; i++) { const x = R(W), y = R(W), r = R(120, 520), t = R() < 0.55 ? '112,92,70' : '206,198,184', a = R(0.05, 0.13); all(x, y, r, (u, v) => puff(c, u, v, r, t, a)); }
  for (let i = 0; i < 26000; i++) { const x = R(W), y = R(W), l = R(3, 13), a = R(-0.5, 0.5) + 0.8; line(c, [[x, y], [x + cos(a) * l, y + sin(a) * l]], R(1.2, 3), R() < 0.55 ? `rgba(58,46,36,${R(0.08, 0.3)})` : `rgba(238,230,214,${R(0.06, 0.24)})`); }
  for (let i = 0; i < 2600; i++) { const x = R(W), y = R(W), r = R(1.4, 5); c.fillStyle = `rgba(40,31,25,${R(0.2, 0.6)})`; c.beginPath(); c.ellipse(x, y, r, r * R(0.5, 1), R(PI), 0, TAU); c.fill(); }
  for (let i = 0; i < 13; i++) { let x = R(W), y = R(W), a = R(TAU); const P = [[x, y]]; for (let j = 0; j < 22; j++) { a += R(-0.55, 0.55); P.push([(x += cos(a) * R(10, 34)), (y += sin(a) * R(10, 34))]); } all(0, 0, W, (u, v) => { line(c, P.map((p) => [p[0] + u, p[1] + v]), R(2, 3.4), 'rgba(34,26,21,.72)'); line(c, P.map((p) => [p[0] + u + 3, p[1] + v + 3]), 1.4, 'rgba(236,226,208,.3)'); }); }
  for (let i = 0; i < 90; i++) { const x = R(W), y = R(W), l = R(60, 320), a = R(TAU); line(c, [[x, y], [x + cos(a) * l, y + sin(a) * l]], R(1, 2.2), `rgba(232,224,208,${R(0.12, 0.3)})`); }
  for (let i = 0; i < 16; i++) { const x = R(W), y = R(W), r = R(24, 110); all(x, y, r * 1.3, (u, v) => puff(c, u, v, r, '44,30,22', 0.12)); } return c;
}
// Chequered plate: lozenges stand up from it, bright where boots have been, brown round their feet
export const TREAD = 2.4;
function tread() {
  const W = 1024, c = paint(W), R = rng(5117), n = 8, H = W / n; c.fillStyle = '#6d6b68'; c.fillRect(0, 0, W, W); const all = (x, y, r, f) => { for (const a of [-W, 0, W]) for (const b of [-W, 0, W]) if (x + a > -r && x + a < W + r && y + b > -r && y + b < W + r) f(x + a, y + b); };
  for (let i = 0; i < 90; i++) { const x = R(W), y = R(W), r = R(30, 190), t = R() < 0.55 ? '44,42,42' : '150,146,140', a = R(0.08, 0.26); all(x, y, r, (u, v) => puff(c, u, v, r, t, a)); } for (let i = 0; i < 46; i++) { const x = R(W), y = R(W), r = R(16, 80); all(x, y, r, (u, v) => puff(c, u, v, r, '128,74,38', 0.3)); }
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = (i + 0.5) * H, y = (j + 0.5) * H, wear = R(0.75, 1.1); c.save(); c.translate(x, y); c.rotate((i + j) % 2 ? PI / 4 : -PI / 4); const loz = (k, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(-58 * k, 0); c.quadraticCurveTo(0, -30 * k, 58 * k, 0); c.quadraticCurveTo(0, 30 * k, -58 * k, 0); c.fill(); }; loz(1.2, 'rgba(26,22,20,.55)'); loz(1.08, 'rgba(30,26,24,.8)'); const v = (168 * wear) | 0; loz(0.94, `rgb(${v},${v - 4},${v - 10})`); loz(0.6, `rgba(226,222,214,${0.5 * wear})`); c.restore(); }
  for (let i = 0; i < 240; i++) { const x = R(W), y = R(W), l = R(20, 160), a = R(TAU); line(c, [[x, y], [x + cos(a) * l, y + sin(a) * l]], R(0.8, 1.8), `rgba(216,212,206,${R(0.08, 0.3)})`); } return c;
}
function slate() { const c = flags(), W = 1024, R = rng(88); c.globalCompositeOperation = 'color'; c.fillStyle = '#7c8083'; c.globalAlpha = 0.72; c.fillRect(0, 0, W, W); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; for (let i = 0; i < 24; i++) puff(c, R(W), R(W), R(40, 150), '96,76,50', R(0.05, 0.16)); c.globalAlpha = 0.34; c.fillStyle = '#63666a'; c.fillRect(0, 0, W, W); c.globalAlpha = 1; return c; }

/* ---------- materials ---------- */
const GOLD = (s) => { s.fragmentShader = 'float leafed=0.;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n { vec3 g=texture2D(map,vMapUv).rgb; leafed=smoothstep(.26,.5,g.r-g.b); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.5,.29,.095)*(.35+g.r),leafed); }').replace('roughnessFactor=mix(roughnessFactor,.92,rust);', 'metalnessFactor=mix(metalnessFactor,.85,leafed); roughnessFactor=mix(roughnessFactor,.4,leafed);'); };
const WET = (s) => { s.fragmentShader = 'float wet=0.;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n { float g=dot(texture2D(map,vMapUv).rgb,vec3(.33)); wet=1.-smoothstep(.015,.17,g); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.006,.007,.01),wet); }').replace('roughnessFactor=mix(roughnessFactor,.92,rust);', 'metalnessFactor*=1.-wet; roughnessFactor=mix(roughnessFactor,.2,wet);'); };
// Damp stone: the hollows hold a film of water, in broad pools that keep off the joints
const DAMP = (s) => { s.fragmentShader = 'float wet=0.;\n' + s.fragmentShader.replace('roughnessFactor=mix(roughnessFactor,.92,rust);', '{ float a=texture2D(evenN,vPlace.xz*.037).r*.62+texture2D(evenN,vPlace.xz*.15+.3).g*.38; wet=smoothstep(.47,.66,a); roughnessFactor=mix(roughnessFactor,.5,wet*.85); diffuseColor.rgb*=1.-.3*wet; }'); };
const DULL = (s) => { DAMP(s); s.fragmentShader = s.fragmentShader.replace('mix(roughnessFactor,.5,wet*.85)', 'mix(roughnessFactor,.72,wet*.85)'); }; // the court is dry under its dust
export const CLOCK = { value: 0 }; // how far the paper has run, in metres
// What a polished roller stands among: the pale light between the beams, the rows of candles, the floor. The drum turns under it, and it stays
// where it is, long and broken: narrow and sharp on the film of ink, broad and dull on wiped steel
const GLOSS = (s) => { WET(s); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `{ vec3 e=normalize(vPlace-cameraPosition), n=normalize(inverseTransformDirection(normal,viewMatrix)), r=reflect(e,n); float along=dot(vPlace.xz,vec2(.83,.55)), g=texture2D(evenN,vec2(along*.045,.37)).r, h=texture2D(evenN,vec2(along*.21,.71)).g;
  float piers=smoothstep(.36,.6,g+.22*(h-.5)), k=mix(.11,.05,wet), sky=exp(-pow((r.y-.72)/(k*1.7),2.)), row=exp(-pow((r.y-.3)/k,2.)), low=exp(-pow((r.y+.42)/.2,2.)), f=.42+.58*pow(1.-max(0.,dot(-e,n)),3.);
  vec3 shine=vec3(.36,.4,.45)*sky*(.25+.95*piers)+vec3(.42,.27,.14)*row*(.12+1.1*smoothstep(.42,.7,h))+vec3(.085,.062,.042)*low; outgoingLight+=shine*f*mix(vec3(.62),vec3(.95),wet); }
  #include <opaque_fragment>`); };
// Spilt ink: vColor falls from 1 in the middle to 0 at the rim. It thins out over the stone, and mirrors next to nothing
const BLOT = (s) => { Object.assign(s.uniforms, { grain: NOISE, clock: wind }); s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform sampler2D grain;\n' + SEEN + 'void main() {').replace('#include <opaque_fragment>', `{ vec3 e=normalize(vPlace-cameraPosition); float q=vColor.r+.34*(texture2D(evenN,vPlace.xz*.16).r-.5)+.2*(texture2D(evenN,vPlace.zx*.53).g-.5)+.07*(texture2D(grain,vPlace.xz*.9).r-.5), body=smoothstep(.3,.46,q);
  vec3 r=reflect(e,normalize(vec3(.05*(texture2D(grain,vPlace.xz*.31).r-.5),1.,.05*(texture2D(grain,vPlace.zx*.31).g-.5)))); r.y=max(r.y,.08); float f=.05+.95*pow(1.-max(0.,-e.y),4.); vec3 fire=seen(vPlace,r,1.)+seen(vPlace,r,5.);
  outgoingLight=mix(vec3(.013,.0105,.0095),vec3(.0045,.005,.0062)+vec3(.03,.036,.042)*(.25+f)+fire*(.06+f)*.16/(1.+3.*fire.r),body); diffuseColor.a=smoothstep(.12,.36,q)*(.62+.36*body); }
  #include <opaque_fragment>`); };
// A cord goes away before the camera as a whole, however little of it hangs there: every point asks for seventeen places along its cord
const WHOLE = (s) => {
  const near = OPENING.replace('uniform vec3 hole; uniform float thin;', 'uniform float thin;').replace('uniform vec3 hp;', '');
  s.vertexShader = 'attribute vec3 cordA, cordM, cordB; varying float vGone;\n' + s.vertexShader.replace('void main() {', near + 'void main() {')
    .replace('#include <fog_vertex>', '#include <fog_vertex>\n vGone=0.; for(int i=0;i<17;i++){ float t=float(i)/16.; vec3 c=mix(cordA,cordB,t)+(cordM-.5*(cordA+cordB))*4.*t*(1.-t); vGone=max(vGone,1.-opening((modelMatrix*vec4(c,1.)).xyz)); }');
  s.fragmentShader = 'varying float vGone;\n' + s.fragmentShader.replace('hideAt(vHp,-vViewPosition,vTall)', 'vGone');
};
const RUN = (s) => { s.uniforms.ran = CLOCK; s.vertexShader = 'uniform float ran;\n' + s.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>\n vMapUv.y-=ran/${WEB}.; vNormalMapUv.y-=ran/${WEB}.;`); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight+=diffuseColor.rgb*vec3(.055,.05,.044);\n#include <opaque_fragment>'); };
const THIN = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight+=diffuseColor.rgb*vec3(.06,.055,.046);\n#include <opaque_fragment>'); };
const STILL = (s) => { Object.assign(s.uniforms, { grain: NOISE, clock: wind }); s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform sampler2D grain; uniform float clock; const vec3 dusk=vec3(.02,.026,.03);\n' + INK_LOOK + 'void main() {').replace('#include <opaque_fragment>', '{ vec3 e=normalize(vPlace-cameraPosition); outgoingLight=inkLook(vPlace,e,distance(cameraPosition,vPlace)+30.,clock*.3); outgoingLight=min(outgoingLight*.42,vec3(.2,.13,.07))+vec3(.004,.005,.006); }\n#include <opaque_fragment>'); };
const MAKE = {
  tome: () => laid('tome', tome(), 0, 1.1, { roughness: 0.66 }, { stain: 0.35, share: 1.15, lift: 1.25, more: GOLD }),
  folio: () => laid('folio', folio(), 0, 0.3, { roughness: 1, alphaTest: 0.5, side: T.DoubleSide }, { stain: 0.12, share: 0.75, more: THIN }),
  leaves: () => laid('leaves', leaves(), 0.9, 1.1, { roughness: 1 }, { stain: 0.3, share: 0.8 }),
  cord: () => laid('cord', cord(), 0.9, 1.5, { roughness: 0.82 }, { stain: 0.35, lift: 1.3 }),
  inked: () => laid('inked', inked(), 0, 0.5, { roughness: 0.34, metalness: 0.85, envMapIntensity: 2.4 }, { stain: 0.25, share: 1.7, lift: 1.4, more: GLOSS }),
  web: () => laid('web', web(), 0, 0.3, { roughness: 1, alphaTest: 0.5, side: T.DoubleSide }, { stain: 0.1, share: 0.75, more: RUN }),
  slate: () => laid('slate', slate(), FLAGS, 1.35, { roughness: 0.82 }, { stain: 0.55, share: 1.2, more: DAMP }),
  paving: () => laid('paving', paving(), PAVING, 0.75, { roughness: 0.96, envMapIntensity: 0.6 }, { stain: 0.42, share: 1.25, more: DULL }),
  tread: () => laid('tread', tread(), TREAD, 1.5, { roughness: 0.56, metalness: 0.55, envMapIntensity: 1.5 }, { stain: 0.5, rust: true, share: 1.35 }),
  blot: () => make('blot', pbr({ roughness: 1, metalness: 0, envMapIntensity: 0, side: T.DoubleSide, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }, 'soft'), { stain: 0, share: 0.2, more: BLOT }),
  twine: () => { const c = stuff('cord'); return make('twine', pbr({ map: c.map, normalMap: c.normalMap, roughness: 0.82 }, 'soft'), { stain: 0.35, lift: 1.3, more: WHOLE }); }, galley: () => material('sheet'), // cord and paper high overhead: no shadow falls on the fight
  pool: () => make('pool', pbr({ roughness: 0.3, metalness: 0, envMapIntensity: 0 }, 'soft'), { stain: 0, share: 0.2, more: STILL }), // the same lying still: it mirrors the flames as the sea of it does
  tar: () => make('tar', pbr({ roughness: 0.13, metalness: 0, envMapIntensity: 0.55 }, 'soft'), { stain: 0, share: 1.8 }), // ink as it comes from the drum
};
const kept = {}, stuff = (key) => (kept[key] ??= MAKE[key]()), QUIET = new Set(['web', 'folio', 'slate', 'paving', 'twine', 'galley', 'tar', 'pool', 'blot', 'tread']);
export const TAR = m('tar', [0.007, 0.0075, 0.01]);
export const POOL = m('pool', [0.007, 0.0075, 0.01]);
// Draw something overhead so that it throws no shadow
const HIGH = { cord: 'twine', sheet: 'galley', iron: 'lacquer', wax: 'lacquer', brass: 'lacquer', walnut: 'lacquer' };
export const high = (k) => { const b = Object.create(k); b.lot = (mat) => k.lot(HIGH[mat] ?? mat); return b; };
// Paper goes away before the camera leaf by leaf: each point is told where the middle of its leaf hangs (see bench.js)
const hearts = (g, lot) => { const P = g.attributes.position.array, H = P.slice(); for (const [from, to] of lot.hung ?? []) for (let e = 0; e < 3; e++) { let s = 0; for (let i = from; i < to; i++) s += P[i * 3 + e] / (to - from); for (let i = from; i < to; i++) H[i * 3 + e] = s; } g.setAttribute('heart', new T.BufferAttribute(H, 3)); return g; };

// The same for cord: each point is told where its cord begins, sags and ends
const spans = (g, lot) => { const n = g.attributes.position.count; ['cordA', 'cordM', 'cordB'].forEach((name, e) => { const L = new Float32Array(n * 3); for (const [from, to, ...P] of lot.hung ?? []) for (let i = from; i < to; i++) L.set(P[e], i * 3); g.setAttribute(name, new T.BufferAttribute(L, 3)); }); return g; };
// Ink that was spilt, with a rim that thins out. y: a hair over what it lies on
export function blot(k, p, rx, rz, y = 0.031, a = 0) { const n = 26, ring = (q) => Array.from({ length: n + 1 }, (_, j) => { const t = (j / n) * TAU, [x, z] = at(p, a, cos(t) * rx * q * 1.45, sin(t) * rz * q * 1.45); return [x, k.y + y, z]; }), R = [0.001, 0.3, 0.55, 0.78, 1]; k.sheet(R.map(ring), m('blot', [1, 1, 1]), { flip: true, tone: (t) => 1 - R[round(t * 4)] }); }

// The shared bench only knows the shared materials. What is made of these is laid down here, just before it closes its lots (Bound.flush)
export function ready(k) {
  if (Object.hasOwn(k, 'closing')) return; k.closing = () => {
    const { c } = k;
    for (const [key, lot] of [...k.lots]) {
      const [layer, mat, title, yaw] = key.split('|'); if (!MAKE[mat]) continue; k.lots.delete(key); if (!lot.m) continue;
      const motion = c.motions.find((q) => q.id === layer), on = motion?.layer ?? layer, mesh = new T.Mesh(mat === 'galley' ? hearts(lot.geometry(), lot) : mat === 'twine' ? spans(lot.geometry(), lot) : lot.geometry(), stuff(mat)), near = on !== 'surrounds';
      mesh.name = k.part.id + ' / ' + on + ' / ' + mat; Object.assign(mesh.userData, { part: k.part.id, layer: on }); if (title) mesh.userData.turnaround = { title, yaw: +yaw }; mesh.castShadow = near && !QUIET.has(mat); mesh.receiveShadow = near;
      if (motion) { if (!motion.mesh) { motion.mesh = new T.Group(); motion.mesh.name = k.part.id + ' / ' + layer; motion.centre = new T.Vector3(...motion.pivot); motion.axis = motion.kind === 'turn' || motion.kind === 'slide' ? new T.Vector3(0, 1, 0) : new T.Vector3(-sin(motion.a), 0, cos(motion.a)); c.w.g.add(motion.mesh); } pack(mesh.geometry); motion.mesh.add(mesh); continue; }
      c.w.g.add(mesh); if (near) finishMesh(c, mesh); else pack(mesh.geometry);
    }
  };
}
// Something that moves in a way of its own: move(group, seconds)
export function moving(k, draw, move) { const layer = k.layer, id = 'clockwork ' + (k.c.motions.length + 1); k.c.motions.push({ id, layer, pivot: [0, 0, 0], a: 0, kind: 'free', speed: 0, phase: 0, amplitude: 0, animate: (q, t) => move(q.mesh, t) }); k.layer = id; try { draw(); } finally { k.layer = layer; } }

/* ---------- tools ---------- */
// Points and pieces in the frame of a thing that stands at p and looks along +z when a is 0. o: raise it off the floor
export function frame(k, p, a, o = 0) {
  const P = (x, y, z) => { const q = at(p, a, x, z); return [q[0], k.y + o + y, q[1]]; }, q = (x, z) => at(p, a, x, z);
  return { P, q, a, box: (x, z, w, d, y, h, c, t = 0) => k.box(q(x, z), w, d, y + o, h, c, a + t), bar: (A, B, w, h, c) => k.bar3(P(...A), P(...B), w, h, c), tube: (L, r, c, u) => k.tube(L.map((v) => P(...v)), r, c, u), pin: (A, B, r, c, n = 12) => pin(k, P(...A), P(...B), r, c, n), turned: (A, B, prof, c, n = 14) => k.spindle(P(...A), P(...B), prof, c, { n }), beam: (L, w, h, c, up = [0, 1, 0]) => { const u = at([0, 0], a, up[0], up[2]); k.beam(L.map((v) => P(...v)), w, h, c, { up: [u[0], up[1], u[1]] }); }, rivet: (v, n, r, c) => { const u = at([0, 0], a, n[0], n[2]); k.rivet(P(...v), [u[0], n[1], u[1]], r, c); }, dir: (x, y, z) => { const u = at([0, 0], a, x, z); return [u[0], y, u[1]]; } };
}
// A round bar with worn ends
export const pin = (k, A, B, r, c, n = 12) => { const e = min(0.4, 0.04 / (hypot(...sub(B, A)) || 1)), b = min(0.03, r * 0.25); k.spindle(A, B, [[0, 0], [r - b, 0], [r, e], [r, 1 - e], [r - b, 1], [0, 1]], c, { n }); };
// A face whose front looks along N
export const face = (k, Q, N, c, t = 1) => { const s = cross(sub(Q[1], Q[0]), sub(Q[2], Q[0])); k.polygon(dot(s, N) < 0 ? Q.slice().reverse() : Q, c, t); };
// A cast toothed wheel. O: its middle, D: its axle, r: the pitch circle, n teeth, turned by `off`. Two wheels mesh when r / n is the same
export function cog(k, O, D, r, n, w, c, { off = 0, spokes = 6, hub = 0.2, up = [0, 1, 0], solid = false, pinc = c } = {}) {
  const d = unit(D), u = unit(sub(up, d.map((v) => v * dot(up, d)))), v = cross(d, u), mod = (2 * r) / n, ro = r + mod * 0.92, ri = r - mod * 1.12, rim = ri - max(0.07, r * 0.1), pt = (R, t, z) => [0, 1, 2].map((e) => O[e] + (u[e] * cos(t) + v[e] * sin(t)) * R + d[e] * z), h = w / 2, step = TAU / n, prof = [[-0.5, ri], [-0.27, ri], [-0.13, ro], [0.13, ro], [0.27, ri]], N = (t) => [0, 1, 2].map((e) => u[e] * cos(t) + v[e] * sin(t));
  for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) {
    const [a, R] = prof[j], [b, S] = j < 4 ? prof[j + 1] : [0.5, ri], t = off + (i + a) * step, q = off + (i + b) * step; if (abs(t - q) < 1e-6) continue; const mid = (t + q) / 2, tooth = R > ri || S > ri;
    for (const s of [-1, 1]) face(k, [pt(R, t, s * h), pt(S, q, s * h), pt(rim, q, s * h), pt(rim, t, s * h)], d.map((e) => e * s), c, 1);
    const side = R === S ? N(mid) : add(N(mid), cross(d, N(mid)), R < S ? -1.2 : 1.2); face(k, [pt(R, t, -h), pt(S, q, -h), pt(S, q, h), pt(R, t, h)], side, c, tooth ? 1.35 : 0.6);
    if (!solid) face(k, [pt(rim, t, -h), pt(rim, q, -h), pt(rim, q, h), pt(rim, t, h)], N(mid).map((e) => -e), c, 0.8);
  }
  if (solid) for (const s of [-1, 1]) { const L = Array.from({ length: 24 }, (_, i) => pt(rim, (i / 24) * TAU, s * h * 0.62)); face(k, L, d.map((e) => e * s), c, 0.85); }
  else for (let i = 0; i < spokes; i++) { const t = off + (i / spokes) * TAU, W = max(0.07, r * 0.13); k.beam([pt(hub * r * 0.7, t, 0), pt(r * 0.5, t, 0), pt(rim + 0.02, t, 0)], W, w * 0.62, c, { up: d, taper: (e) => 1.25 - 0.4 * e }); }
  const H = max(w * 0.95, 0.12); k.spindle(pt(0, 0, -H), pt(0, 0, H), [[0, 0], [hub * r * 0.55, 0], [hub * r * 0.62, 0.05], [hub * r * 0.62, 0.2], [hub * r, 0.24], [hub * r, 0.76], [hub * r * 0.62, 0.8], [hub * r * 0.62, 0.95], [hub * r * 0.55, 1], [0, 1]], pinc, { n: 14 });
}
// how far a second wheel has to be turned so that its teeth fall into the gaps of the first. t: the way from the first to the second, from `up` towards cross(axle, up)
export const meshed = (off, n1, t, n2) => { const f = ((t - off) * n1) / TAU; return t + PI - ((0.5 - f) * TAU) / n2; };
// Laid cord through points. Its strands wind round it
export function rope(k, P, r, ink = CORD, { n = 7, lay = 3 } = {}) { const mPt = P.length, rows = []; let side = null, s = 0; const S = []; for (let i = 0; i < mPt; i++) { const d = unit(sub(P[min(mPt - 1, i + 1)], P[max(0, i - 1)])); side ??= abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]; side = unit(add(side, d, -dot(side, d))); const w = cross(d, side); if (i) s += hypot(...sub(P[i], P[i - 1])); S.push(s); const R = typeof r === 'function' ? r(i / (mPt - 1)) : r; rows.push(Array.from({ length: n + 1 }, (_, j) => { const t = (j / n) * TAU; return [0, 1, 2].map((e) => P[i][e] + (side[e] * cos(t) + w[e] * sin(t)) * R); })); } const r0 = typeof r === 'function' ? r(0.5) : r, turn = 0.1125 * lay, L = k.lot('cord'), from = L.n; k.sheet(rows, m('cord', ink), { flip: false, uv: (i, j) => [S[i] * 0.6, (j / n) * turn + S[i] * (turn / max(0.2, r0 * 14))] }); if (L.n > from) (L.hung ??= []).push([from, L.n, P[0], P[mPt >> 1], P.at(-1)]); }
// The line a slack cord takes between two points
export const hang = (A, B, sag, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [0, 1, 2].map((e) => A[e] + (B[e] - A[e]) * t - (e === 1 ? sag * 4 * t * (1 - t) : 0)); });
export { sub, add, dot, cross, unit, pick, INK, TAU };
void sqrt; void round;
