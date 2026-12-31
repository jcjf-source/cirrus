// Pictures and materials that only The Citadel and The Warrant need: cast type, the great sheet, the gilded page, feathers, loose
// leaves in the air and steam. mine(k) lets a bench use them like those of materials.js.
import { T, TAU, pbr, rng } from '../../../gfx.js';
import { finishMesh, pack } from '../../pack.js';
import { NOISE } from '../../../fxkit.js';
import { INK_LOOK } from './ink.js';
import { own } from '../../stone.js';
import { make, laid, material, INK } from './materials.js';
import { add, sub, dot, cross, unit } from './bench.js';

const { abs, sin, cos, min, max, floor, round, hypot, PI } = Math;
const canvas = (w, h = w) => { const q = document.createElement('canvas'); q.width = w; q.height = h; return q.getContext('2d', { willReadFrequently: true }); };
const haze = (c, x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
const FACE = 'Georgia, "Times New Roman", serif';

/* ---------- cast type ---------- */
// One picture of 2048. Four bands run round without an end (v 0 to .5): an inscription, one of two lines, the scrollwork of a halo, a
// row of studs. Under them eight plates of cast type, four across. Bright stands proud.
export const TYPE = { line: [0, 0.125], double: [0.125, 0.25], scroll: [0.25, 0.375], stud: [0.375, 0.5], long: 8, plate: (i) => [(i % 4) / 4, i % 8 > 3 ? 0.75 : 0.5, (i % 4) / 4 + 0.25, i % 8 > 3 ? 1 : 0.75] };
export function type() {
  const W = 2048, c = canvas(W), R = rng(917), A = 'NOMENVERITASQVODDELETVMESTSCRIPTVMMANETLITTERARVMCVSTOSÆ', S = A + '&RGKZ§¶';
  c.fillStyle = '#57534e'; c.fillRect(0, 0, W, W);
  const glyph = (t, x, y, s, wide = 1) => { // cast in relief, back to front as type is
    c.save(); c.translate(x, y); c.scale(-wide, 1); c.font = `bold ${s}px ${FACE}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(14,12,10,.55)'; c.lineWidth = s * 0.16; c.strokeText(t, 0, s * 0.05); c.strokeStyle = '#a39d92'; c.lineWidth = s * 0.07; c.strokeText(t, 0, s * 0.04); c.fillStyle = '#e2dccf'; c.fillText(t, 0, s * 0.03); c.restore();
  };
  const fillet = (y, h, v = 214) => { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(20,16,14,.9)'); g.addColorStop(0.2, `rgb(${v},${v - 6},${v - 18})`); g.addColorStop(0.8, `rgb(${v - 40},${v - 46},${v - 56})`); g.addColorStop(1, 'rgba(12,10,8,.95)'); c.fillStyle = g; c.fillRect(0, y, W, h); };
  const run = (y, h, s, n, off) => { for (let i = 0; i < n; i++) { const x = ((i + 0.5) / n) * W; if ((i + off) % 9 === 8) { c.fillStyle = '#cfc8b9'; c.save(); c.translate(x, y + h / 2); c.rotate(PI / 4); c.fillRect(-s * 0.13, -s * 0.13, s * 0.26, s * 0.26); c.restore(); } else glyph(A[(i * 1 + off) % A.length], x, y + h / 2, s); } };
  fillet(6, 16); fillet(234, 16); run(24, 208, 158, 18, 0);
  fillet(262, 14); fillet(492, 14); run(280, 100, 84, 36, 5); run(384, 100, 84, 36, 23); c.fillStyle = 'rgba(16,14,12,.7)'; c.fillRect(0, 381, W, 4);
  // the halo: a stem that rolls up into scrolls, first to one side, then to the other
  fillet(516, 16); fillet(748, 16); const scroll = (x, y, s, f) => { const Q = []; for (let i = 0; i <= 46; i++) { const t = i / 46, a = f * (PI * 0.5 + t * TAU * 1.35), r = s * (1 - 0.8 * t); Q.push([x + cos(a) * r * 1.05, y + f * 0 + sin(a) * r]); } for (const [w, col] of [[30, 'rgba(12,10,8,.55)'], [19, '#a8a194'], [9, '#ece6d8']]) { c.strokeStyle = col; c.lineCap = 'round'; for (const u of [-W, 0, W]) { c.lineWidth = w; c.beginPath(); for (const q of Q) c.lineTo(q[0] + u, q[1]); c.stroke(); } } c.fillStyle = '#e8e2d4'; c.beginPath(); c.arc(Q.at(-1)[0], Q.at(-1)[1], 13, 0, TAU); c.fill(); };
  for (let i = 0; i < 12; i++) { const x = ((i + 0.5) / 12) * W, f = i % 2 ? 1 : -1; scroll(x, 640, 74, f); for (const v of [-1, 1]) { c.save(); c.translate(x + 85, 640 + v * 62); c.rotate(v * f * 0.7); c.fillStyle = 'rgba(12,10,8,.5)'; c.beginPath(); c.ellipse(0, 0, 34, 17, 0, 0, TAU); c.fill(); c.fillStyle = '#cdc6b7'; c.beginPath(); c.ellipse(0, -2, 27, 11, 0, 0, TAU); c.fill(); c.restore(); } }
  fillet(776, 22); fillet(996, 22); for (let i = 0; i < 32; i++) { const x = ((i + 0.5) / 32) * W, y = 896; if (i % 4 === 0) { haze(c, x, y, 74, '10,8,8', 0.8); c.fillStyle = '#8c867b'; c.beginPath(); c.arc(x, y, 50, 0, TAU); c.fill(); c.fillStyle = '#d9d2c3'; c.beginPath(); c.arc(x - 3, y - 4, 38, 0, TAU); c.fill(); c.fillStyle = '#6d675f'; c.beginPath(); c.arc(x, y, 14, 0, TAU); c.fill(); } else { c.fillStyle = 'rgba(12,10,8,.7)'; c.fillRect(x - 15, y - 66, 34, 136); c.fillStyle = '#b5ae9f'; c.fillRect(x - 15, y - 66, 28, 130); } }
  for (let q = 0; q < 8; q++) { // plates: a stout rim, then rows of blocks, no two plates set alike
    const X = (q % 4) * 512, Y = 1024 + floor(q / 4) * 512, r = rng(q * 71 + 5), n = q % 3 === 2 ? 3 : 4, m = 40, g = (512 - 2 * m) / n; c.fillStyle = '#1c1a18'; c.fillRect(X, Y, 512, 512); c.fillStyle = '#a49d90'; c.fillRect(X + 5, Y + 5, 502, 502); c.fillStyle = 'rgba(240,232,214,.55)'; c.fillRect(X + 5, Y + 5, 502, 6); c.fillRect(X + 5, Y + 5, 6, 502); c.fillStyle = '#1a1816'; c.fillRect(X + 30, Y + 30, 452, 452);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const two = r() < 0.16 && n === 4, x = X + m + i * g, y = Y + m + j * g, v = r(82, 122); c.fillStyle = `rgb(${v},${v - 4},${v - 10})`; c.fillRect(x + 3, y + 3, g - 7, g - 7); c.fillStyle = 'rgba(236,228,210,.28)'; c.fillRect(x + 3, y + 3, g - 7, 3); c.fillRect(x + 3, y + 3, 3, g - 7); if (r() < 0.05) { c.fillStyle = '#0d0c0b'; c.fillRect(x + 2, y + 2, g - 4, g - 4); continue; } if (two) { for (const e of [-1, 1]) for (const f of [-1, 1]) glyph(S[floor(r(S.length))], x + g / 2 + e * g * 0.22, y + g / 2 + f * g * 0.22, g * 0.4); } else glyph(r() < 0.14 ? 'aæbgkqrs'[floor(r(8))] : S[floor(r(S.length))], x + g / 2, y + g / 2, g * 0.8); }
    for (const e of [18, 494]) for (const f of [18, 494]) { c.fillStyle = '#2a2724'; c.beginPath(); c.arc(X + e, Y + f, 9, 0, TAU); c.fill(); c.fillStyle = '#d6cfc0'; c.beginPath(); c.arc(X + e - 1, Y + f - 1.5, 6, 0, TAU); c.fill(); }
  }
  for (let i = 0; i < 700; i++) haze(c, R(W), R(W), R(8, 60), R() < 0.66 ? '26,18,12' : '236,226,206', R(0.06, 0.24)); for (let i = 0; i < 70000; i++) { c.fillStyle = R() < 0.6 ? `rgba(18,14,12,${R(0.05, 0.25)})` : `rgba(255,246,228,${R(0.04, 0.16)})`; c.fillRect(R(W), R(W), R(1, 3), R(1, 3)); }
  return c.canvas;
}

/* ---------- cast iron ---------- */
// The skin of a big casting: even, sand-pocked, with a few file marks and runs of old oil. No broad blotches: they would read as camouflage
export function cast() {
  const W = 1024, c = canvas(W), R = rng(1871), wrap = (x, y, r, f) => { for (const u of [-W, 0, W]) for (const v of [-W, 0, W]) if (x + u + r > 0 && x + u - r < W && y + v + r > 0 && y + v - r < W) { c.save(); c.translate(u, v); f(); c.restore(); } }; c.fillStyle = '#b9b6b0'; c.fillRect(0, 0, W, W);
  for (let i = 0; i < 90; i++) { const x = R(W), y = R(W), r = R(60, 220), k = R(0.03, 0.09), d = R() < 0.55; wrap(x, y, r, () => haze(c, x, y, r, d ? '70,64,60' : '226,222,212', k)); }
  for (let i = 0; i < 5200; i++) { const x = R(W), y = R(W), r = R(0.7, 2.4); c.fillStyle = `rgba(34,28,26,${R(0.14, 0.42)})`; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = 'rgba(244,238,226,.2)'; c.beginPath(); c.arc(x + 0.8, y + 1.2, r * 0.8, 0, TAU); c.fill(); }
  for (let i = 0; i < 240; i++) { const x = R(W), y = R(W), r = R(3, 15); wrap(x, y, r, () => haze(c, x, y, r, R() < 0.7 ? '126,72,40' : '40,34,32', R(0.12, 0.4))); } for (let i = 0; i < 26; i++) { const x = R(W), y = R(W), l = R(80, 330), w = R(3, 14); for (const v of [0, -W]) { const g = c.createLinearGradient(0, y + v, 0, y + v + l); g.addColorStop(0, `rgba(38,30,26,${R(0.12, 0.34)})`); g.addColorStop(1, 'rgba(38,30,26,0)'); c.fillStyle = g; c.fillRect(x, y + v, w, l); } }
  for (let i = 0; i < 190; i++) { const x = R(W), y = R(W), a = R(TAU), l = R(8, 60); c.strokeStyle = R() < 0.5 ? `rgba(40,34,30,${R(0.12, 0.34)})` : `rgba(250,246,236,${R(0.12, 0.36)})`; c.lineWidth = R(0.6, 1.4); c.beginPath(); c.moveTo(x, y); c.lineTo(x + cos(a) * l, y + sin(a) * l); c.stroke(); } for (let i = 0; i < 30000; i++) { c.fillStyle = R() < 0.6 ? `rgba(26,22,20,${R(0.04, 0.2)})` : `rgba(255,250,240,${R(0.04, 0.16)})`; c.fillRect(R(W), R(W), R(1, 3), R(1, 3)); } return c.canvas;
}

/* ---------- the great sheet ---------- */
const scrawl = (c, R, x, y, w, h, col) => { c.strokeStyle = col; c.lineWidth = h * R(0.17, 0.25); c.beginPath(); let u = x; c.moveTo(u, y); while (u < x + w) { const t = R(), s = h * R(0.45, 0.95), k = t < 0.16 ? -h * 1.5 : t < 0.28 ? h * 1.25 : -h * R(0.5, 1); c.quadraticCurveTo(u + s * 0.2, y + k, u + s * 0.62, y + k * 0.3); c.quadraticCurveTo(u + s * 0.8, y + h * 0.16, u + s, y - h * R(0, 0.25)); u += s; } c.stroke(); };
const words = (c, R, x, y, w, h, col) => { let u = x; while (u < x + w) { const l = R(1.6, 6.5) * h; scrawl(c, R, u, y, min(l, x + w - u), h, col); u += l + h * 1.1; } };
const bar = (c, R, x, y, l, t, s) => { c.save(); c.translate(x, y); c.rotate(t); c.fillStyle = 'rgba(15,12,14,.97)'; c.beginPath(); for (let i = 0; i <= 22; i++) c.lineTo((l * i) / 22, -s / 2 + R(-s, s) * 0.09); for (let i = 22; i >= 0; i--) c.lineTo((l * i) / 22 + R(-s, s) * 0.16, s / 2 + R(-s, s) * 0.11); c.fill(); for (let i = 0; i < 16; i++) c.fillRect(R(l * 0.66, l * 1.1), R(-s / 2, s / 2), R(0.4, 1.8) * s, R(0.03, 0.11) * s); for (let i = 0; i < 5; i++) { const u = R(l * 0.08, l * 0.92), d = R(0.5, 2.4) * s, w = R(0.05, 0.13) * s; c.fillRect(u, 0, w, d); c.beginPath(); c.arc(u + w / 2, d, w * 0.8, 0, TAU); c.fill(); } c.restore(); };
// A torn outline with small bites and a few longer tears. corner: how much of the lower right corner has gone
const torn = (R, x, y, w, h, bite, corner) => { const Q = [], go = (a, b, n) => { const l = hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; let e = 0; for (let i = 0; i < n; i++) { e = e * 0.7 + R(0, 0.45) * bite; const k = R() < 0.035 ? bite * R(1.5, 3.6) : e; Q.push([a[0] + ((b[0] - a[0]) * i) / n + nx * k, a[1] + ((b[1] - a[1]) * i) / n + ny * k]); } }, r = x + w, b = y + h, n = round(w / (bite * 1.1)), m = round(h / (bite * 1.1)); go([x, y], [r, y], n); go([r, y], [r, b - corner], m); if (corner) go([r, b - corner], [r - corner, b], round(corner / bite)); go([r - corner, b], [x, b], n); go([x, b], [x, y], m); return Q; };
const trace = (c, Q) => { c.beginPath(); for (const p of Q) c.lineTo(p[0], p[1]); c.closePath(); };
function stock(c, R, x, y, w, h, s, base = '#d6c8ab') { // the stuff of old paper: mottled, foxed, with long fibres
  c.fillStyle = base; c.fillRect(x, y, w, h); for (let i = 0; i < 260; i++) haze(c, x + R(w), y + R(h), R(0.02, 0.16) * w, R() < 0.5 ? '142,104,60' : '250,240,214', R(0.03, 0.12)); for (let i = 0; i < 12000 * s; i++) { c.fillStyle = R() < 0.5 ? 'rgba(108,80,48,.13)' : 'rgba(255,250,234,.16)'; const l = R(2, 13); if (R() < 0.5) c.fillRect(x + R(w), y + R(h), l, 1.3); else c.fillRect(x + R(w), y + R(h), 1.3, l); } for (let i = 0; i < 260 * s; i++) haze(c, x + R(w), y + R(h), R(2, 9), '122,76,34', R(0.1, 0.4));
}
const holes = (c, x, V, r) => { c.globalCompositeOperation = 'destination-out'; for (const v of V) { c.beginPath(); c.arc(x, v, r, 0, TAU); c.fill(); } c.globalCompositeOperation = 'source-over'; c.strokeStyle = 'rgba(78,48,24,.55)'; c.lineWidth = r * 0.16; for (const v of V) { c.beginPath(); c.arc(x, v, r * 1.07, 0, TAU); c.stroke(); } };
// 36 m of paper on the floor of the court. Its margins are written on, the middle lies under the seal
export function page36() {
  const W = 2048, c = canvas(W), R = rng(5102), Q = torn(R, 26, 26, W - 52, W - 52, 15, 150); c.save(); trace(c, Q); c.clip(); stock(c, R, 0, 0, W, W, 2.4);
  for (const [t, k] of [[0.25, 1], [0.5, 1.2], [0.75, 1]]) for (const up of [0, 1]) { const v = W * (t + 0.004 * (up ? 1 : -1)); for (const [o, col] of [[-5, 'rgba(92,64,36,.16)'], [0, `rgba(74,50,28,${0.34 * k})`], [4, 'rgba(255,248,226,.42)']]) { c.strokeStyle = col; c.lineWidth = o ? 7 : 3; c.beginPath(); for (let i = 0; i <= 40; i++) { const u = (i / 40) * W, w = v + o + R(-1.6, 1.6); if (up) c.lineTo(w, u); else c.lineTo(u, w); } c.stroke(); } } // it was folded twice each way
  const ink = '58,38,28'; for (let y = 120; y < W - 90; y += 46) { const half = Math.sqrt(max(0, 940 ** 2 - (y - 1024) ** 2)), x0 = 176, x1 = W - 96; for (const [a, b] of half > 40 ? [[x0, 1024 - half - 24], [1024 + half + 24, x1]] : [[x0, x1]]) if (b - a > 60) words(c, R, a + (R() < 0.12 ? 30 : 0), y, (b - a) * (R() < 0.18 ? R(0.4, 0.8) : 1), 17, `rgba(${ink},${R(0.55, 0.78)})`); }
  for (const [x, y, l, t] of [[180, 168, 250, 0.02], [1610, 232, 260, -0.03], [190, 1800, 230, -0.02], [1560, 1890, 220, 0.03], [250, 330, 120, 0], [1716, 1716, 150, 0.5]]) bar(c, R, x, y, l, t, 34);
  for (const l of [70, 34, 14]) { c.strokeStyle = 'rgba(94,62,32,.2)'; c.lineWidth = l; trace(c, Q); c.stroke(); } haze(c, 1650, 420, 130, '40,26,18', 0.2); for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(22,16,18,${R(0.4, 0.9)})`; const a = R(TAU), d = R(960, 1330); c.beginPath(); c.arc(1024 + cos(a) * d, 1024 + sin(a) * d, R(1.5, 8), 0, TAU); c.fill(); }
  c.strokeStyle = 'rgba(120,84,50,.4)'; c.lineWidth = 2; c.beginPath(); c.moveTo(150, 60); c.lineTo(150, W - 60); c.stroke(); c.restore(); holes(c, 88, [W * 0.22, W * 0.69], 30); return c.canvas;
}
// The one marked sheet, as it leaves the press: two holes in the margin, its front right corner gone, struck through and stamped
export function marked() {
  const W = 1024, H = 2048, c = canvas(W, H), R = rng(733), Q = torn(R, 12, 12, W - 24, H - 24, 9, 168); c.save(); trace(c, Q); c.clip(); stock(c, R, 0, 0, W, H, 1.5, '#ddd0b4'); const ink = '34,24,22';
  for (let q = 0; q < 3; q++) words(c, R, 200 + q * 250, 110, 190, 30, `rgba(${ink},.92)`); for (let y = 190; y < H - 120; y += 47) words(c, R, 176 + (R() < 0.15 ? 40 : 0), y, R() < 0.16 ? R(300, 560) : R(700, 742), 17, `rgba(${ink},${R(0.66, 0.92)})`);
  for (const [x, y, l, t, s] of [[230, 420, 560, 0.02, 62], [180, 700, 660, -0.03, 74], [380, 905, 500, 0.02, 54], [230, 1130, 600, 0, 70], [250, 1420, 610, 0.03, 80], [200, 1640, 470, -0.02, 66], [420, 1830, 420, 0.02, 56]]) bar(c, R, x, y, l, t, s);
  for (const t of [-0.55, 0.5]) bar(c, R, 260, t < 0 ? 1600 : 1210, 560, t, 40); for (const l of [50, 24, 9]) { c.strokeStyle = 'rgba(98,66,36,.22)'; c.lineWidth = l; trace(c, Q); c.stroke(); } c.restore(); holes(c, 84, [H * 0.84, H * 0.93], 23); return c.canvas;
}
// The page the player comes for. Leaf laid over red bole over paper: rubbed through on the folds, a name written into it
export function gilt() {
  const W = 1024, c = canvas(W), R = rng(64); c.save(); const Q = torn(R, 40, 14, W - 80, W - 28, 12, 210); trace(c, Q); c.clip(); c.fillStyle = '#f1e6c4'; c.fillRect(0, 0, W, W);
  for (let j = 0; j < 7; j++) for (let i = 0; i < 6; i++) { const v = R(-14, 10), x = i * 175 - 20 + R(-6, 6), y = j * 152 - 20 + R(-6, 6); c.fillStyle = `rgb(${240 + v},${228 + v},${190 + v * 1.4})`; c.fillRect(x, y, 178, 155); c.strokeStyle = 'rgba(138,84,34,.38)'; c.lineWidth = R(1, 2.6); c.strokeRect(x, y, 178, 155); } // squares of leaf, lapped
  for (let i = 0; i < 260; i++) { let x = R(W), y = R(W), t = R(TAU); c.strokeStyle = R() < 0.6 ? `rgba(150,96,40,${R(0.14, 0.42)})` : `rgba(255,252,232,${R(0.2, 0.6)})`; c.lineWidth = R(0.8, 2.2); c.beginPath(); c.moveTo(x, y); for (let q = 0; q < 5; q++) { t += R(-0.9, 0.9); x += cos(t) * 26; y += sin(t) * 26; c.lineTo(x, y); } c.stroke(); }
  const s = '96,40,16'; c.save(); c.font = `italic 118px ${FACE}`; c.fillStyle = `rgba(${s},.8)`; c.textAlign = 'center'; c.fillText('Nomen', 540, 190); c.restore(); for (let y = 285; y < W - 160; y += 62) words(c, R, 200, y, y > 780 ? 420 : R(620, 690), 22, `rgba(${s},.72)`);
  for (const l of [44, 20]) { c.strokeStyle = 'rgba(120,58,24,.2)'; c.lineWidth = l; trace(c, Q); c.stroke(); } for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(136,52,26,${R(0.25, 0.7)})`; c.fillRect(R() < 0.5 ? R(40, 130) : R(890, 980), R(W), R(2, 12), R(2, 8)); } c.restore(); holes(c, 118, [W * 0.22, W * 0.69], 30); return c.canvas;
}
// One barb of a feather, root on the left, its hooks on both sides, frayed at the end
export function barb() {
  const W = 512, H = 128, c = canvas(W, H), R = rng(41); c.fillStyle = '#d8d2ce'; c.beginPath(); c.moveTo(0, 4); c.lineTo(W * 0.72, 8); for (let i = 0; i <= 12; i++) c.lineTo(W * (0.8 + 0.2 * R()), 8 + (i / 12) * (H - 16)); c.lineTo(W * 0.72, H - 8); c.lineTo(0, H - 4); c.fill(); c.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 420; i++) { const x = R(-40, W), up = i % 2 ? 1 : -1; c.strokeStyle = R() < 0.6 ? `rgba(40,24,22,${R(0.1, 0.34)})` : `rgba(255,252,248,${R(0.1, 0.36)})`; c.lineWidth = R(0.8, 2); c.beginPath(); c.moveTo(x, H / 2); c.lineTo(x + 50, H / 2 + up * H * 0.5); c.stroke(); } c.fillStyle = 'rgba(30,18,18,.5)'; c.fillRect(0, 0, W, 9); c.fillRect(0, H - 9, W, 9); c.fillStyle = 'rgba(255,250,246,.75)'; c.fillRect(0, H / 2 - 5, W * 0.9, 9); c.globalCompositeOperation = 'source-over'; return c.canvas;
}

/* ---------- materials ---------- */
const THIN = (k = '.055,.05,.044') => (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `outgoingLight+=diffuseColor.rgb*vec3(${k});\n#include <opaque_fragment>`); };
// close by, a picture of 36 m is too coarse: the fibres of ordinary paper lie over it
const FINE = (s) => { s.uniforms.fibre = { value: material('paper').map }; s.fragmentShader = 'uniform sampler2D fibre;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb*=.42+.72*texture2D(fibre,vPlace.xz*.83).rgb*(.72+.36*texture2D(fibre,vPlace.zx*.21+.3).g);'); THIN('.05,.046,.04')(s); };
// The fires of the court as the great press sees them, high and low before it: the lamps that follow the player never reach its head
export const fires = { on: { value: 0 } };
const HEAD = (s) => { s.uniforms.firesOn = fires.on; s.fragmentShader = 'uniform float firesOn;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `if(firesOn>.5){ vec3 q=vec3(0.); for(int i=0;i<4;i++){ vec3 o=i==0?vec3(4.,7.,-72.):i==1?vec3(6.,15.5,-61.):i==2?vec3(6.,15.5,-83.):vec3(7.,24.,-72.); vec3 l=(viewMatrix*vec4(o,1.)).xyz+vViewPosition; float d=length(l); l/=d; float f=clamp(1.-d/19.,0.,1.); q+=vec3(1.,.7,.42)*f*f*(max(dot(normal,l),0.)*3.2+pow(max(dot(normal,normalize(l+normalize(vViewPosition))),0.),26.)*2.6); } outgoingLight+=diffuseColor.rgb*q; }
#include <opaque_fragment>`); };
export const drifting = { t: { value: 0 } };
// how far the sheet in the press has been drawn out, as a part of its length
export const feeding = { value: 0, at: null };
const DRIFT = (s) => { // leaves that ride on the warm air: orbit = [radius, height, where it swings about, speed], about = the middle
  s.uniforms.wind = drifting.t; s.vertexShader = 'attribute vec4 orbit; attribute vec3 about; uniform float wind;\nvec3 fly(vec3 p,float n){ float a=orbit.z+.55*sin(orbit.w*wind+orbit.x), e=orbit.z*7.; vec3 r=vec3(.35*sin(wind*.9+e),-a+e,.45*sin(wind*.63+e*1.7)); float c=cos(r.x),d=sin(r.x); p.yz=mat2(c,d,-d,c)*p.yz; c=cos(r.z);d=sin(r.z); p.xy=mat2(c,d,-d,c)*p.xy; c=cos(r.y);d=sin(r.y); p.xz=mat2(c,-d,d,c)*p.xz; return p+n*(about+vec3(cos(a)*orbit.x*(1.+.12*sin(wind*.31+e)),orbit.y+1.4*sin(wind*.37+e)+.4*sin(wind*1.1+e*2.),sin(a)*orbit.x*(1.+.12*sin(wind*.31+e)))); }\n' + s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal=fly(normal,0.);').replace('#include <begin_vertex>', 'vec3 transformed=fly(position,1.);');
};
const thin = (key, pic, bump, set, o) => laid(key, pic, 0, bump, { alphaTest: 0.5, side: T.DoubleSide, ...set }, o);
const MIRRORED = (much, rings) => (s) => { Object.assign(s.uniforms, { grain: NOISE, clock: drifting.t }); s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform sampler2D grain; uniform float clock; const vec3 dusk=vec3(.02,.021,.022);\n' + INK_LOOK + 'void main() {').replace('#include <opaque_fragment>', `{ outgoingLight=mix(min(outgoingLight,diffuseColor.rgb*1.6+.006),outgoingLight,.12); outgoingLight=dot(outgoingLight,vec3(.33))*vec3(1.08,1.,.92); float wet=1.-smoothstep(.012,.05,diffuseColor.r); vec2 ring=vec2(0.); ${rings} vec3 e=normalize(vPlace-cameraPosition); vec3 P=vPlace+vec3(ring.x,0.,ring.y)*2.; vec3 q=normalize(e+vec3(ring.x,0.,ring.y)); outgoingLight+=max(inkLook(P,q,distance(cameraPosition,vPlace)*.4,clock)-vec3(.02,.021,.022)*.4-.006,0.)*vec3(1.,.96,.9)*wet*${much}+vec3(.5,.36,.22)*dot(ring,ring)*wet; }\n#include <opaque_fragment>`); };
const MADE = {
  // Ink on a floor and in the well: smooth, black, and a mirror for the flames alone. Wax on a floor is the same thing without the mirror
  spill: () => make('spill', pbr({ roughness: 0.34, metalness: 0, envMapIntensity: 0.12 }, 'soft'), { stain: 0, share: 1.1, more: MIRRORED('.5', '') }),
  well: () => make('well', pbr({ roughness: 0.2, metalness: 0, envMapIntensity: 0.1 }, 'soft'), { stain: 0, share: 0.5, more: MIRRORED('.36', 'for(int i=0;i<2;i++){ vec2 c=i==0?vec2(146.95,-64.56):vec2(147.85,-59.44); float d0=length(vPlace.xz-c), t0=fract(clock*.35+(i==0?.72:.22)); ring+=normalize(vPlace.xz-c+.001)*sin(d0*9.-t0*26.)*exp(-pow(d0-t0*2.9,2.)*2.)*(1.-t0)*.3; }') }),
  cast: () => laid('cast', cast(), 2.2, 0.8, { roughness: 0.6, metalness: 0.5, envMapIntensity: 1.7 }, { stain: 0.42, share: 1.45, lift: 1.25, more: HEAD }),
  type: () => laid('type', type(), 0, 1.5, { roughness: 0.58, metalness: 0.55, envMapIntensity: 1.3 }, { stain: 0.34, share: 1.2 }),
  page36: () => thin('page36', page36(), 0.5, { roughness: 0.96 }, { stain: 0.3, share: 0.8, more: FINE }),
  marked: () => thin('marked', marked(), 0.4, { roughness: 0.94 }, { stain: 0.08, share: 0.8, more: (s) => { THIN('.09,.082,.07')(s); s.uniforms.feed = feeding; s.vertexShader = 'uniform float feed; varying float vRun;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vRun=vMapUv.y-feed; vMapUv.y=vRun;\n#ifdef USE_NORMALMAP\n vNormalMapUv.y-=feed;\n#endif'); s.fragmentShader = 'varying float vRun;\n' + s.fragmentShader.replace('#include <map_fragment>', ' if(vRun<.002||vRun>.998) discard;\n#include <map_fragment>'); } }),
  gilt: () => thin('gilt', gilt(), 1.1, { roughness: 0.34, metalness: 0.86, envMapIntensity: 2.2, emissive: new T.Color(0.62, 0.36, 0.09), emissiveIntensity: 0.12 }, { stain: 0, share: 1.4 }),
  feather: () => thin('feather', barb(), 0.8, { roughness: 0.72 }, { stain: 0.12, share: 0.9, more: THIN('.1,.085,.075') }),
  drift: () => { const q = material('sheet'), m = pbr({ map: q.map, normalMap: q.normalMap, roughness: 1, alphaTest: 0.5, side: T.DoubleSide }, 'soft'); return make('drift', m, { stain: 0, share: 0.6, more: (s) => { THIN('.12,.108,.09')(s); DRIFT(s); } }); },
};
const kept = {};
export const stuff = (key) => (kept[key] ??= MADE[key]());

// The tube of the shared bench has the faces of its wall turned inwards. This is the same tube the right way out
function tube(P, r, c, { n = 7, closed = false, wide = 1, up, face, cap = true, tone } = {}) {
  if (this.muted) return; const m = P.length, R = typeof r === 'function' ? r : () => r, rows = []; let side;
  for (let i = 0; i < m; i++) { const p = P[i], q = closed ? P[(i + 1) % m] : P[min(m - 1, i + 1)], o = closed ? P[(i + m - 1) % m] : P[max(0, i - 1)], d = unit(sub(q, o)); if (face) side = face; else if (up) side = unit(cross(up, d)); else { side ??= abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]; side = unit(add(side, d, -dot(side, d))); } const w = cross(d, side), k = R(i / (m - 1 || 1)); rows.push(Array.from({ length: n }, (_, j) => { const t = (j / n) * TAU, a = cos(t) * k * wide, b = sin(t) * k; return [0, 1, 2].map((e) => p[e] + side[e] * a + w[e] * b); })); }
  if (closed) rows.push(rows[0]); this.sheet(rows, c, { around: true, along: true, tone, flip: true }); if (cap && !closed) { if (R(0) > 0.012) this.polygon(rows[0].slice().reverse(), c); if (R(1) > 0.012) this.polygon(rows.at(-1), c); }
}
// What turns is not drawn from another end of the level, where the haze has taken it
const afar = (c, m, p) => c.watching?.push(({ cam }) => { m.visible = hypot(cam.position.x - p[0], cam.position.z - p[2]) < 185; });
// Lets a bench draw with the materials above: when a room is closed, their meshes are made here
export function mine(k) {
  let r = k; while (!Object.hasOwn(r, 'lots')) r = Object.getPrototypeOf(r); if (r.closing) return k; r.worn = { ...r.worn, cast: 1.8, type: 1.3 }; r.bevel = { ...r.bevel, cast: 0.018, type: 0.012 };
  r.tube = tube; r.closing = () => {
    const { c } = r; for (const [key, lot] of [...r.lots]) {
      const [layer, mat, title, yaw] = key.split('|'); if (!MADE[mat]) continue; r.lots.delete(key); if (!lot.m) continue; const motion = c.motions.find((m) => m.id === layer), on = motion?.layer ?? layer, near = on !== 'surrounds', mesh = new T.Mesh(lot.geometry(), stuff(mat)); mesh.name = r.part.id + ' / ' + on + ' / ' + mat; Object.assign(mesh.userData, { part: r.part.id, layer: on }); if (title) mesh.userData.turnaround = { title, yaw: +yaw };
      mesh.castShadow = near && mat !== 'type' && mat !== 'page36' && mat !== 'spill' && mat !== 'well'; mesh.receiveShadow = near; if (motion) { if (!motion.mesh) { motion.mesh = new T.Group(); afar(c, motion.mesh, motion.pivot); motion.mesh.name = r.part.id + ' / ' + layer; motion.centre = new T.Vector3(...motion.pivot); motion.axis = new T.Vector3(0, 1, 0); c.w.g.add(motion.mesh); } pack(mesh.geometry); motion.mesh.add(mesh); continue; } c.w.g.add(mesh); if (near) finishMesh(c, mesh); else pack(mesh.geometry); if (mat === 'marked') { const go = feeding.at; mesh.onBeforeRender = () => { feeding.value = go?.(c.w.time?.value ?? 0) ?? 0; }; }
    }
  };
  return k;
}

/* ---------- in the air ---------- */
const uv = (id) => [(id % 4) / 4, id > 3 ? 0.5 : 0];
// n loose leaves that drift round o: r, y and size are [from, to], within the angles of span (0 is east, a quarter turn is south)
export function flock(k, o, n, r, y, size, seed = 1, speed = 0.09, span = [0, TAU]) {
  if (k.muted) return; const R = rng(seed * 577 + 11), M = 4, V = (M + 1) * (M + 1), g = new T.BufferGeometry(), A = { position: [3], normal: [3], color: [3], uv: [2], orbit: [4], about: [3] }, I = []; for (const q of Object.values(A)) q.push(new Float32Array(V * n * q[0]));
  for (let i = 0; i < n; i++) { const w = R(...size), h = w * 1.45, id = floor(R(7)), [U, W] = uv(id), a = R(...span), rad = r[0] + (r[1] - r[0]) * Math.sqrt(R()), hi = R(...y), sp = speed * R(0.6, 1.5), b = R(0.6, 1.5), t = R(0.8, 1.1); for (let j = 0; j < V; j++) { const s = (j % (M + 1)) / M, e = floor(j / (M + 1)) / M, x = i * V + j, put = (key, v) => A[key][1].set(v, x * A[key][0]), f = 0.32 * w * b, dx = (s - 0.5) * 2; put('position', [(s - 0.5) * w, f * (dx * dx * 0.7 + 0.5 * sin(e * 4 + a)), (e - 0.5) * h]); const N = [-1.4 * f * dx * 2 / w, 1, -0.5 * f * cos(e * 4 + a) * 4 / h], l = hypot(...N); put('normal', N.map((v) => v / l)); put('color', INK.paper.map((v) => v * 1.18 * t)); put('uv', [U + (0.002 + s * 0.996) / 4, W + (0.002 + e * 0.996) / 2]); put('orbit', [rad, hi, a, sp]); put('about', o); } for (let q = 0; q < M; q++) for (let s = 0; s < M; s++) { const v = i * V + q * (M + 1) + s; I.push(v, v + M + 1, v + 1, v + 1, v + M + 1, v + M + 2); } }
  for (const [key, [w, a]] of Object.entries(A)) g.setAttribute(key, new T.BufferAttribute(a, w)); g.setIndex(I); g.boundingSphere = new T.Sphere(new T.Vector3(o[0], (o[1] + (y[0] + y[1])) / 2, o[2]), r[1] * 1.3 + (y[1] - y[0])); const m = new T.Mesh(g, stuff('drift')); m.name = 'Loose leaves'; m.userData.layer = 'surrounds'; m.onBeforeRender = () => { drifting.t.value = k.c.w.time?.value ?? 0; }; k.c.w.g.add(m); afar(k.c, m, o);
}
// Breaths of steam. list: [x, y, z, size, start]; beat: how many seconds from one breath to the next, 0 for a steady plume
let vapour; const steamy = () => (vapour ??= own(new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: drifting.t, grain: NOISE },
  vertexShader: 'attribute vec4 at; attribute vec3 how; uniform float t; varying vec2 u; varying float a, s; void main(){ float l=how.y>0.?fract(t/how.y+at.w*0.+how.x):fract(t*.11+how.x); float g=at.w*(.35+1.5*l); vec3 p=at.xyz+vec3(.5*l,how.z*(.35*l+.65*l*l),.2*l)*at.w*2.2; vec4 v=viewMatrix*vec4(p,1.); v.xy+=position.xy*g*2.; u=position.xy+.5; s=how.x*7.; a=smoothstep(0.,.08,l)*pow(1.-l,1.7); gl_Position=projectionMatrix*v; }',
  fragmentShader: 'uniform sampler2D grain; uniform float t; varying vec2 u; varying float a, s; void main(){ vec2 q=u-.5; float d=1.-smoothstep(.05,.5,length(q)); float n=texture2D(grain,u*.35+vec2(s,s*.7-t*.03)).r*.62+texture2D(grain,u*.9+vec2(-s,t*.05)).g*.38; float k=d*smoothstep(.3,.72,n)*a*.5; if(k<.004) discard; gl_FragColor=vec4(vec3(.34,.33,.31),k);\n#include <colorspace_fragment>\n}' })));
export function steam(k, list) {
  if (k.muted) return; const g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1); g.index = q.index; g.setAttribute('position', q.attributes.position); const n = list.length, A = new Float32Array(n * 4), H = new Float32Array(n * 3), c = [0, 0, 0]; list.forEach(([x, y, z, s, phase, beat = 0, rise = 1], i) => { A.set([x, y, z, s], i * 4); H.set([phase, beat, rise], i * 3); c[0] += x / n; c[1] += y / n; c[2] += z / n; });
  g.setAttribute('at', new T.InstancedBufferAttribute(A, 4)); g.setAttribute('how', new T.InstancedBufferAttribute(H, 3)); g.instanceCount = n; g.boundingSphere = new T.Sphere(new T.Vector3(...c), 40); const m = new T.Mesh(g, steamy()); m.name = 'Steam'; m.renderOrder = 8; m.userData.layer = 'steam'; m.onBeforeRender = () => { drifting.t.value = k.c.w.time?.value ?? 0; }; k.c.w.g.add(m); afar(k.c, m, c);
}
