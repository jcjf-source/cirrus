// What the Choir Stair is made of: blue-grey ashlar, carved stone with gold leaf along its edges, silver pipes, brass, oak, ruby glass, ivory,
// leather and lilac. Every texture is painted here, once, and shared by all twelve levels. Colours come from the vertices.
import { T, TAU, rng, pbr } from '../../gfx.js';
import { paint, stone } from '../../terrace_parts.js';
import { seeThrough } from '../../props.js';
import { own } from '../stone.js';
import { TILE } from '../floor.js';
import { glowing } from './light.js';

const { sin, cos, PI, abs, max, min, round, hypot, floor } = Math;

/* ---------- colours, linear, as they multiply a texture that is nearly white ---------- */
export const INK = {
  stone: [0.262, 0.262, 0.29], dark: [0.15, 0.153, 0.178], pale: [0.37, 0.36, 0.372], rock: [0.15, 0.165, 0.21],
  silver: [0.55, 0.58, 0.64], dull: [0.36, 0.385, 0.45], brass: [0.5, 0.315, 0.14], gold: [0.7, 0.455, 0.185], bell: [0.36, 0.25, 0.12], bronze: [0.3, 0.19, 0.095], iron: [0.1, 0.1, 0.115], steel: [0.42, 0.46, 0.54], verdigris: [0.2, 0.36, 0.31], aged: [0.46, 0.33, 0.16],
  oak: [0.2, 0.105, 0.062], pine: [0.31, 0.175, 0.105], black: [0.05, 0.036, 0.034], bark: [0.11, 0.075, 0.075],
  ivory: [0.78, 0.7, 0.55], ebony: [0.022, 0.021, 0.026], page: [0.95, 0.82, 0.58], leather: [0.05, 0.062, 0.105], cloth: [0.16, 0.06, 0.09], wax: [0.75, 0.62, 0.42], soot: [0.012, 0.012, 0.016],
  bloom: [0.94, 0.72, 0.9], lilac: [0.76, 0.6, 0.88], ruby: [1, 1, 1], glass: [0.32, 0.42, 0.58], blue: [0.4, 0.55, 1.1], leaf: [0.1, 0.13, 0.08],
};

const wrap = (c, S, x, y, r, f) => { for (const u of [-S, 0, S]) for (const v of [-S, 0, S]) if (x + u + r > 0 && x + u - r < S && y + v + r > 0 && y + v - r < S) { c.save(); c.translate(u, v); f(); c.restore(); } };
const haze = (c, x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
const speck = (c, R, S, n, dark, light) => { for (let i = 0; i < n; i++) { c.fillStyle = R() < 0.6 ? `rgba(${dark},${R(0.04, 0.2)})` : `rgba(${light},${R(0.03, 0.14)})`; c.fillRect(R(S), R(S), R(1, 3), R(1, 3)); } };

// Ashlar: eight metres of coursed blocks, no two of one height next to each other, their edges chipped, damp running down from the joints
function ashlar() {
  const S = 1024, M = S / 8, c = paint(S), R = rng(6101); c.fillStyle = '#666972'; c.fillRect(0, 0, S, S);
  const H = [0.5, 0.42, 0.58, 0.46, 0.54, 0.5, 0.4, 0.6, 0.5, 0.44, 0.56, 0.5, 0.42, 0.58, 0.48, 0.52]; let y = 0;
  H.forEach((h) => {
    const y1 = y + h * M, x0 = R(S); let x = 0; while (x < S - 1) {
      let w = R(0.7, 1.35) * M; if (S - x - w < 0.7 * M) w = S - x; const v = R(158, 204), k = R(-8, 8), a = x0 + x, chips = Array.from({ length: 3 }, () => [R(w), R() < 0.5 ? 0 : h * M, R(3, 9)]), tilt = R(-10, 10);
      for (const u of [-S, 0]) { if (a + u + w < 0 || a + u > S) continue; c.fillStyle = `rgb(${v + k},${v + 1},${v - k + 4})`; c.beginPath(); c.roundRect(a + u + 2, y + 2, w - 4, y1 - y - 4, 5); c.fill(); const g = c.createLinearGradient(a + u, y, a + u + tilt, y1); g.addColorStop(0, 'rgba(255,255,255,.07)'); g.addColorStop(0.18, 'rgba(255,255,255,0)'); g.addColorStop(0.8, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.12)'); c.fillStyle = g; c.fill(); c.fillStyle = '#6a6d76'; for (const [p, q, r] of chips) { c.beginPath(); c.ellipse(a + u + p, y + q, r * 1.6, r, 0, 0, TAU); c.fill(); } }
      x += w;
    } y = y1;
  });
  for (let i = 0; i < 150; i++) { const x = R(S), q = R(S), r = R(20, 130), col = R() < 0.62 ? '22,24,32' : '214,214,222', a = R(0.04, 0.15); wrap(c, S, x, q, r, () => haze(c, x, q, r, col, a)); }
  for (let i = 0; i < 130; i++) { const x = R(S), q = R(S), l = R(60, 420), w = R(3, 26), g = c.createLinearGradient(0, q, 0, q + l); g.addColorStop(0, `rgba(16,17,24,${R(0.1, 0.34)})`); g.addColorStop(1, 'rgba(18,20,28,0)'); c.fillStyle = g; c.fillRect(x, q, w, l); }
  speck(c, R, S, 42000, '20,22,28', '240,238,232'); return c;
}
// Carved stone, wood, metal and cloth share this way of being painted: a ground, clouds in it, and grain
function plainStone() { const S = 512, c = paint(S), R = rng(811); c.fillStyle = '#c3c4c8'; c.fillRect(0, 0, S, S); for (let i = 0; i < 120; i++) { const x = R(S), y = R(S), r = R(14, 90), col = R() < 0.6 ? '60,62,72' : '250,246,238', a = R(0.04, 0.14); wrap(c, S, x, y, r, () => haze(c, x, y, r, col, a)); } speck(c, R, S, 26000, '30,30,38', '255,252,246'); for (let i = 0; i < 24; i++) { let x = R(S), y = R(S), a = R(TAU); c.strokeStyle = `rgba(36,36,44,${R(0.15, 0.4)})`; c.lineWidth = R(0.6, 1.4); c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 6; j++) { a += R(-0.8, 0.8); c.lineTo((x += cos(a) * 14), (y += sin(a) * 14)); } c.stroke(); } return c; }
function boards() { // a metre and a half of oak, its grain along v
  const S = 512, c = paint(S), R = rng(1307), n = 5; for (let i = 0; i < n; i++) { const x = (i * S) / n, w = S / n, v = R(168, 214); c.fillStyle = `rgb(${v},${v * 0.96},${v * 0.92})`; c.fillRect(x, 0, w, S); for (let j = 0; j < 90; j++) { const p = R(w), a = R(0.05, 0.3), k = R(1, 4), s = R(TAU); c.strokeStyle = R() < 0.7 ? `rgba(40,24,16,${a})` : `rgba(255,236,206,${a * 0.6})`; c.lineWidth = R(0.6, 2.2); c.beginPath(); for (let y = 0; y <= S; y += 16) c.lineTo(x + min(w - 1, max(1, p + sin((y / S) * TAU * round(k) + s) * 5)), y); c.stroke(); } for (let j = 0; j < 2; j++) { const p = x + R(12, w - 12), q = R(S); for (let r = 12; r > 1; r -= 2.4) { c.strokeStyle = `rgba(30,16,10,${0.28})`; c.lineWidth = 1.2; c.beginPath(); c.ellipse(p, q, r * 0.7, r * 1.6, 0, 0, TAU); c.stroke(); } } c.fillStyle = 'rgba(8,5,4,.86)'; c.fillRect(x, 0, 3, S); } speck(c, R, S, 9000, '20,12,8', '255,240,220'); return c;
}
function metalSkin() { const S = 512, c = paint(S), R = rng(421); c.fillStyle = '#dcdcdc'; c.fillRect(0, 0, S, S); for (let i = 0; i < 160; i++) { const x = R(S), y = R(S), r = R(8, 80), a = R(0.05, 0.2); const col = R() < 0.65 ? '70,64,60' : '255,255,255'; wrap(c, S, x, y, r, () => haze(c, x, y, r, col, a)); } for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(30,24,20,${R(0.1, 0.4)})`; c.beginPath(); c.arc(R(S), R(S), R(0.5, 2.2), 0, TAU); c.fill(); } for (let i = 0; i < 260; i++) { c.strokeStyle = `rgba(${R() < 0.5 ? '255,255,255' : '40,36,34'},${R(0.05, 0.16)})`; c.lineWidth = 0.7; const x = R(S), y = R(S); c.beginPath(); c.moveTo(x, y); c.lineTo(x + R(-10, 10), y + R(10, 60)); c.stroke(); } return c; }

/* ---------- ruby glass ---------- */
const REDS = ['#f0182c', '#c80a20', '#ff3a3c', '#98061c', '#ff4a48', '#e0142a', '#b40a26', '#ff6a54', '#7a0420', '#f42836'];
// lead between pieces of glass, each brighter in its middle. The picture is the light itself
// the skin of an organ pipe: drawn metal, smooth, with long faint streaks from foot to mouth
function pipeSkin() { const S = 512, c = paint(S), R = rng(877); c.fillStyle = '#d6d7dc'; c.fillRect(0, 0, S, S); for (let i = 0; i < 240; i++) { const x = R(S), w = R(2, 26), a = R(0.02, 0.09), k = R() < 0.55 ? '92,92,108' : '255,255,255'; for (const u of [-S, 0, S]) { const g = c.createLinearGradient(x + u - w, 0, x + u + w, 0); g.addColorStop(0, `rgba(${k},0)`); g.addColorStop(0.5, `rgba(${k},${a})`); g.addColorStop(1, `rgba(${k},0)`); c.fillStyle = g; c.fillRect(x + u - w, 0, 2 * w, S); } } return c; }
const shard = (c, R, P, col = REDS[(R(REDS.length)) | 0]) => { const mx = P.reduce((a, p) => a + p[0], 0) / P.length, my = P.reduce((a, p) => a + p[1], 0) / P.length, r = max(...P.map((p) => hypot(p[0] - mx, p[1] - my))); c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); c.fillStyle = col; c.fill(); c.save(); c.clip(); haze(c, mx, my, r, '255,150,130', R(0.08, 0.36)); for (let i = 0; i < 3; i++) haze(c, mx + R(-r, r), my + R(-r, r), r * 0.7, R() < 0.6 ? '60,0,14' : '255,90,90', R(0.08, 0.3)); c.restore(); c.stroke(); };
// two lights of a window side by side, each four squares high, and no two squares alike: some are leaves of glass and nothing else, some hold a
// flower, a lozenge or a tall figure. Hotter towards the middle of a light
function lancetGlass() {
  const W = 1024, H = 2048, q = document.createElement('canvas'); q.width = W; q.height = H; const c = q.getContext('2d', { willReadFrequently: true }), R = rng(907), L = 512, b = 34; c.fillStyle = '#160408'; c.fillRect(0, 0, W, H); c.strokeStyle = '#1a0408'; c.lineWidth = 7; c.lineJoin = 'round';
  const hot = (e) => `rgb(${min(255, 96 + 170 * e) | 0},${4 + 118 * e ** 2.2 | 0},${16 + 74 * e ** 2 | 0})`, m = 5, n = 24, w = (L - 2 * b) / m, h = H / n;
  for (const X of [0, L]) {
    const at = (i, j) => { const k = ((j % n) + n) % n, r = rng(k * 41 + i * 7 + 3 + X); return [X + b + i * w + (i > 0 && i < m ? (r() - 0.5) * w * 0.95 : 0), j * h + (r() - 0.5) * h * 0.95]; }, warm = (i) => max(0, 1 - abs((i + 0.5) / m - 0.5) * 1.7);
    c.save(); c.beginPath(); c.rect(X + b, 0, L - 2 * b, H); c.clip(); for (let j = -1; j <= n; j++) for (let i = 0; i < m; i++) { const k = ((j % n) + n) % n, P = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], r = rng(k * 13 + i * 5 + X + 1), e = () => warm(i) * (0.35 + 0.6 * r()) * (r() < 0.12 ? 0.3 : 1); if (r() < 0.5) { const d = r() < 0.5; shard(c, R, d ? [P[0], P[1], P[2]] : [P[0], P[1], P[3]], hot(e())); shard(c, R, d ? [P[0], P[2], P[3]] : [P[1], P[2], P[3]], hot(e())); } else shard(c, R, P, hot(e())); } c.restore();
    for (let i = 0; i < 40; i++) for (const x of [X, X + L - b]) { const y = (i * H) / 40; shard(c, R, [[x, y], [x + b, y], [x + b, y + H / 40], [x, y + H / 40]], i % 5 ? '#6a0816' : '#a83026'); }
    const x = X + L / 2, kinds = X ? ['lozenge', '', 'flower', ''] : ['', 'figure', '', 'small'];
    kinds.forEach((kind, k) => { const y = (k + 0.5) * L, P = (r, a, s = 1.12) => [x + cos(a) * r, y + sin(a) * r * s], ring = (r0, r1, N, col, a0 = 0) => { for (let i = 0; i < N; i++) { const a = a0 + (i / N) * TAU, z = a0 + ((i + 1) / N) * TAU; shard(c, R, [P(r0, a), P(r1, a), P(r1, z), P(r0, z)], col(i)); } };
      if (kind === 'flower' || kind === 'small') { const s = kind === 'small' ? 0.62 : 1; ring(158 * s, 188 * s, 16, (i) => (i % 2 ? '#c43c28' : '#8c0c1e')); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, e = PI / 8; shard(c, R, [P(112 * s, a + e * 0.85), P(158 * s, a), P(158 * s, a + e), P(158 * s, a + 2 * e), P(112 * s, a + e * 1.15)], '#960a20'); shard(c, R, [P(48 * s, a), P(112 * s, a - e * 0.85), P(156 * s, a), P(112 * s, a + e * 0.85)], i % 2 ? '#f04c3a' : '#ff7048'); } ring(0, 50 * s, 6, () => '#ffa070'); }
      if (kind === 'lozenge') { const D = (r) => [[x, y - r * 1.5], [x + r, y], [x, y + r * 1.5], [x - r, y]]; for (const [r, col] of [[176, '#8c0a1c'], [140, '#d83828'], [100, '#a20c20'], [66, '#ff7a4e']]) shard(c, R, D(r), col); for (const s of [-1, 1]) for (const t of [-1, 1]) shard(c, R, [[x + s * 66, y], [x, y + t * 99], [x, y]], s * t > 0 ? '#ff8a58' : '#f0543c'); }
      if (kind === 'figure') { const A = [[-120, 240], [-120, -60], [-70, -170], [0, -236], [70, -170], [120, -60], [120, 240]].map(([u, v]) => [x + u, y + v]); shard(c, R, A, '#700614'); shard(c, R, [[-84, 236], [-60, -20], [0, -70], [60, -20], [84, 236]].map(([u, v]) => [x + u, y + v]), '#c81e24'); shard(c, R, [[-30, 236], [-20, 10], [20, 10], [30, 236]].map(([u, v]) => [x + u, y + v]), '#ff7a50'); shard(c, R, Array.from({ length: 10 }, (_, i) => [x + cos((i / 10) * TAU) * 58, y - 110 + sin((i / 10) * TAU) * 58]), '#f06a40'); shard(c, R, Array.from({ length: 9 }, (_, i) => [x + cos((i / 9) * TAU) * 27, y - 106 + sin((i / 9) * TAU) * 34]), '#ffd0a0'); } });
  }
  return q;
}
// A whole window as it falls on a floor: three lights under a rose, with the dark of the tracery wide between them, so that it is read as a window from above
function shadowOfGlass() {
  const W = 512, H = 1024, q = document.createElement('canvas'), R = rng(2203), S = document.createElement('canvas'); q.width = S.width = W; q.height = S.height = H; const c = q.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.strokeStyle = '#000'; c.lineJoin = 'round';
  const hue = (e) => { const r = R(); return r < 0.1 ? `rgb(${90 + 50 * e | 0},20,${110 + 50 * e | 0})` : r < 0.24 ? `rgb(${210 + 40 * e | 0},${62 + 44 * e | 0},34)` : `rgb(${84 + 150 * e | 0},${6 + 34 * e | 0},${16 + 26 * e | 0})`; };
  const pane = (P) => { c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); c.fillStyle = hue(R()); c.fill(); c.lineWidth = 6; c.stroke(); };
  for (let i = 0; i < 3; i++) { const w = 132, x = 42 + i * 148, top = i === 1 ? 470 : 430, n = 8, h = (H - 20 - top) / n; c.save(); c.beginPath(); c.moveTo(x, H - 20); c.lineTo(x, top + 90); c.quadraticCurveTo(x, top + 30, x + w / 2, top - 30); c.quadraticCurveTo(x + w, top + 30, x + w, top + 90); c.lineTo(x + w, H - 20); c.closePath(); c.clip();
    for (let j = -1; j < n; j++) { const y = top + j * h, m = x + w / 2 + R(-16, 16), v = y + h * R(0.35, 0.65); pane([[x, y], [m, v], [x, y + h]]); pane([[x + w, y], [m, v], [x + w, y + h]]); pane([[x, y], [x + w, y], [m, v]]); pane([[x, y + h], [x + w, y + h], [m, v]]); } c.restore(); }
  const X = W / 2, Y = 232, at = (r, a) => [X + cos(a) * r, Y + sin(a) * r]; for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, e = TAU / 24; pane([at(58, a - e * 0.8), at(118, a - e), at(138, a), at(118, a + e), at(58, a + e * 0.8)]); pane([at(150, a), at(178, a), at(178, a + 2 * e), at(150, a + 2 * e), at(132, a + e)]); } for (let i = 0; i < 6; i++) pane([at(0, 0), at(46, i * TAU / 6), at(46, (i + 1) * TAU / 6)]);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.4, x = X + s * 168, y = Y + 176; pane([[x, y], [x + cos(a) * 30, y + sin(a) * 30], [x + cos(a + 1.2) * 30, y + sin(a + 1.2) * 30]]); }
  const o = S.getContext('2d'); o.filter = 'blur(3.6px)'; o.drawImage(q, 0, 0); o.filter = 'none'; for (let i = 0; i < 46; i++) haze(o, R(W), R(H), R(40, 130), '0,0,0', R(0.15, 0.5)); return S;
}
// glass without a colour of its own, leaded in slanting leaves: the feathers of the wings give it theirs
function plumeGlass() {
  const W = 512, q = document.createElement('canvas'); q.width = q.height = W; const c = q.getContext('2d', { willReadFrequently: true }), R = rng(3107); c.fillStyle = '#0c0a10'; c.fillRect(0, 0, W, W); c.strokeStyle = '#0b090f'; c.lineWidth = 7; c.lineJoin = 'round';
  for (const s of [0, 1]) for (let j = -2; j < 11; j++) for (let i = 0; i < 2; i++) { const x = (v) => s ? W / 2 + v * W / 2 : W / 2 - v * W / 2, u = i * 0.5, y = j * W / 10, k = W / 7, v = 120 + R(125); const P = [[x(u), y + u * -k], [x(u + 0.5), y - (u + 0.5) * k], [x(u + 0.5), y - (u + 0.5) * k + W / 10], [x(u), y - u * k + W / 10]]; c.beginPath(); P.forEach((p, n) => (n ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); c.fillStyle = `rgb(${v},${v},${v})`; c.fill(); c.save(); c.clip(); haze(c, P[0][0], P[0][1] + 20, 50, '255,255,255', R(0.1, 0.6)); haze(c, P[2][0], P[2][1] - 10, 60, '0,0,0', R(0.1, 0.5)); c.restore(); c.stroke(); }
  return q;
}
// old silvered glass: the sky of this place in it, paler to the top, with a few slanting gleams, spots where the silver has gone, and a crack
function mirrorGlass() {
  const W = 512, H = 1024, q = document.createElement('canvas'); q.width = W; q.height = H; const c = q.getContext('2d', { willReadFrequently: true }), R = rng(2213), g = c.createLinearGradient(0, 0, 0, H); for (const [t, k] of [[0, '#8fa6d8'], [0.28, '#7282c0'], [0.52, '#a694cc'], [0.62, '#c9a6c8'], [0.7, '#5c5a92'], [1, '#232846']]) g.addColorStop(t, k); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 46; i++) { const y = H * R(0.44, 0.74); haze(c, R(W), y, R(30, 130), R() < 0.6 ? '226,206,238' : '60,60,116', R(0.1, 0.3)); } // clouds far away in it
  c.save(); c.globalCompositeOperation = 'screen'; for (const [x, w, a] of [[40, 70, 0.3], [150, 22, 0.2], [330, 110, 0.24], [470, 18, 0.2]]) { c.fillStyle = `rgba(200,222,255,${a})`; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + w, 0); c.lineTo(x + w - 210, H); c.lineTo(x - 210, H); c.fill(); } c.restore();
  for (let i = 0; i < 70; i++) { const e = R() < 0.5; haze(c, e ? (R() < 0.5 ? R(40) : W - R(40)) : R(W), e ? R(H) : R() < 0.5 ? R(50) : H - R(70), R(10, 60), '14,14,26', R(0.2, 0.65)); }
  for (let k = 0; k < 3; k++) { let x = R(W), y = R(H), a = R(TAU); for (const [w, col] of [[3.4, 'rgba(10,12,26,.7)'], [1.2, 'rgba(236,244,255,.8)']]) { const r = rng(40 + k); let u = x, v = y, b = a; c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(u, v); for (let i = 0; i < 16; i++) { b += (r() - 0.5) * 0.7; u += cos(b) * 34; v += sin(b) * 34; c.lineTo(u, v); } c.stroke(); } }
  return q;
}
// a rose: rings of petals round a heart that burns nearly white
function roseGlass() {
  const S = 1024, C = S / 2, c = paint(S), R = rng(313); c.fillStyle = '#120406'; c.fillRect(0, 0, S, S); c.strokeStyle = '#140507'; c.lineWidth = 7; c.lineJoin = 'round'; const P = (r, a) => [C + cos(a) * r, C + sin(a) * r];
  for (const [r0, r1, n, cols] of [[424, 512, 48, ['#98061c', '#f23844']], [300, 424, 32, ['#d00e24', '#ff3038', '#a80a24']], [196, 300, 24, ['#ff443e', '#c00c22']], [100, 196, 16, ['#ff6a54', '#e01a2c']], [44, 100, 8, ['#ff9c84', '#ff4a44']]]) for (let i = 0; i < n; i++) { const a = (i / n) * TAU, b = ((i + 1) / n) * TAU, m = (a + b) / 2; shard(c, R, [P(r0, a), P(r1 * 0.97, a), P(r1, m), P(r1 * 0.97, b), P(r0, b)], cols[i % cols.length]); }
  shard(c, R, Array.from({ length: 16 }, (_, i) => P(42, (i / 16) * TAU)), '#ffd9a0'); return c.canvas;
}
// the one great rose: sixteen petals round eight, red in their hearts and violet at their edges, with night blue between them
function wheelGlass() {
  const S = 2048, C = S / 2, c = paint(S), R = rng(919), P = (r, a) => [C + cos(a) * r * C, C + sin(a) * r * C], pick = (L) => L[(R(L.length)) | 0]; c.fillStyle = '#0d0610'; c.fillRect(0, 0, S, S); c.strokeStyle = '#0e0610'; c.lineWidth = 8; c.lineJoin = 'round';
  const BLUE = ['#1c2c9c', '#2a46c8', '#3a2a98', '#16206c', '#4a63dc'], VIOLET = ['#6a1c86', '#8c2690', '#54187c', '#a8327e'], RED = ['#f0182c', '#c80a20', '#ff4434', '#a8081e', '#ff6a48'], HOT = ['#ff9a5c', '#ffb878', '#ff7448'];
  for (const [r0, r1, n] of [[0.9, 1, 72], [0.78, 0.9, 64], [0.64, 0.78, 48], [0.5, 0.64, 48], [0.34, 0.5, 32], [0.18, 0.34, 24]]) for (let i = 0; i < n; i++) { const a = (i / n) * TAU, b = ((i + 1) / n) * TAU; shard(c, R, [P(r0, a), P(r1, a), P(r1, (a + b) / 2), P(r1, b), P(r0, b)], r0 > 0.88 && i % 3 === 0 ? pick(RED) : pick(BLUE)); }
  for (const [m, off, r0, r1] of [[16, 0.5, 0.5, 0.93], [8, 0, 0.2, 0.52]]) for (let i = 0; i < m; i++) { const a = ((i + off) / m) * TAU, h = (PI / m) * 0.92, w = (t) => h * (t < 0.62 ? 0.35 + 0.65 * sin((t / 0.62) * PI / 2) : cos(((t - 0.62) / 0.38) * PI / 2)), at = (t, s) => P(r0 + (r1 - r0) * t, a + w(t) * s), n = m === 16 ? 6 : 4;
    for (let j = 0; j < n; j++) for (const [s0, s1, cols] of [[-1, -0.6, VIOLET], [-0.6, 0, RED], [0, 0.6, RED], [0.6, 1, VIOLET]]) { const t0 = j / n, t1 = (j + 1) / n, e = (s0 + s1) / 2; shard(c, R, [at(t0, s0), at((t0 + t1) / 2, s0), at(t1, s0), at(t1, s1), at((t0 + t1) / 2, s1), at(t0, s1)], abs(e) < 0.5 && j > 0 && j < n - 1 && R() < 0.5 ? pick(HOT) : pick(cols)); }
    const [x, y] = P(r0 + (r1 - r0) * 0.62, a), q = (r1 - r0) * 0.15 * C; for (let k = 0; k < 6; k++) { const g = (k / 6) * TAU, z = ((k + 1) / 6) * TAU; shard(c, R, [[x, y], [x + cos(g) * q, y + sin(g) * q], [x + cos((g + z) / 2) * q * 1.12, y + sin((g + z) / 2) * q * 1.12], [x + cos(z) * q, y + sin(z) * q]], k % 2 ? '#ffd09a' : '#ff8c5a'); } }
  return c.canvas;
}
function blossoms() { // a spray of blossom, with nothing round it
  const S = 256, q = document.createElement('canvas'); q.width = q.height = S; const c = q.getContext('2d', { willReadFrequently: true }), R = rng(77); for (let i = 0; i < 34; i++) { const a = R(TAU), d = 98 * Math.sqrt(R()), x = S / 2 + cos(a) * d, y = S / 2 + sin(a) * d, r = R(13, 23), v = R(0.72, 1) * (0.7 + 0.3 * (i / 34)), s = R(TAU); for (let j = 0; j < 5; j++) { const b = s + (j / 5) * TAU; c.fillStyle = `rgb(${255 * v},${236 * v},${248 * v})`; c.beginPath(); c.ellipse(x + cos(b) * r * 0.5, y + sin(b) * r * 0.5, r * 0.52, r * 0.36, b, 0, TAU); c.fill(); c.strokeStyle = `rgba(120,60,110,.35)`; c.lineWidth = 1; c.stroke(); } c.fillStyle = `rgba(150,40,90,.75)`; c.beginPath(); c.arc(x, y, r * 0.14, 0, TAU); c.fill(); }
  return q;
}

// Slate, nineteen metres of it: wide slabs in courses, sawn close, so that from above a floor is one dark sheet with thin joints. Pale veins
// run through them, and here and there a corner has gone
const SLATE = 16, SPREAD = 19;
function slate() {
  const S = 2048, M = S / SLATE, c = paint(S), R = rng(5507); c.fillStyle = '#34363e'; c.fillRect(0, 0, S, S); const H = [1.55, 1.2, 1.75, 1.35, 1.6, 1.15, 1.7, 1.3, 1.5, 1.45, 1.45]; let y = 0; H[H.length - 1] = SLATE - H.slice(0, -1).reduce((a, b) => a + b, 0);
  const vein = (x, q, l, a, k) => { c.strokeStyle = k; c.beginPath(); c.moveTo(x, q); for (let t = 0; t < l; t += 14) { a += R(-0.32, 0.32); x += cos(a) * 14; q += sin(a) * 14; c.lineTo(x, q); } c.stroke(); };
  for (const h of H) {
    const cuts = [], off = R(S); let x = 0; while (x < S - 1) { let w = R(1.3, 2.7) * M; if (S - x - w < 1.3 * M) w = S - x; cuts.push([x, w]); x += w; }
    for (const [x0, w] of cuts) {
      const v = R(176, 208), k = R(-5, 5), seed = R(1e6) | 0, a = (x0 + off) % S; for (const u of [0, -S]) {
        if (a + u + w < 0 || a + u > S) continue; const Q = rng(seed), X = a + u, Y = y * M, W = w, G = h * M; c.save(); c.beginPath(); c.roundRect(X + 1.6, Y + 1.6, W - 3.2, G - 3.2, 4); c.fillStyle = `rgb(${v + k | 0},${v + 1 | 0},${v - k + 5 | 0})`; c.fill(); c.clip();
        for (let i = 0; i < 5; i++) haze(c, X + Q(W), Y + Q(G), Q(40, 150), Q() < 0.55 ? '58,62,76' : '236,236,240', Q(0.05, 0.17)); c.lineWidth = 5; c.strokeStyle = 'rgba(26,28,36,.26)'; c.strokeRect(X + 1, Y + 1, W - 2, G - 2); c.lineWidth = 2; c.strokeStyle = 'rgba(250,250,255,.16)'; c.strokeRect(X + 5, Y + 5, W - 10, G - 10);
        if (Q() < 0.24) { const g = Q(8, 30), sx = Q() < 0.5 ? X : X + W, sy = Q() < 0.5 ? Y : Y + G; c.fillStyle = 'rgba(40,42,50,.75)'; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + (sx === X ? g : -g), sy); c.lineTo(sx, sy + (sy === Y ? g : -g) * Q(0.6, 1.3)); c.fill(); }
        if (Q() < 0.16) { let px = X + Q(W), py = Y; c.lineWidth = 1.6; c.strokeStyle = 'rgba(28,30,38,.7)'; c.beginPath(); c.moveTo(px, py); while (py < Y + G) { px += Q(-12, 12); py += 13; c.lineTo(px, py); } c.stroke(); } c.restore();
      }
    } y += h;
  }
  for (let i = 0; i < 90; i++) { c.lineWidth = R(0.6, 1.7); vein(R(S), R(S), R(90, 380), R(TAU), R() < 0.7 ? `rgba(236,238,246,${R(0.1, 0.28)})` : `rgba(30,32,42,${R(0.1, 0.3)})`); }
  for (let i = 0; i < 60; i++) { const x = R(S), q = R(S), r = R(60, 230), k = R() < 0.6 ? '26,28,38' : '220,214,214', a = R(0.04, 0.12); wrap(c, S, x, q, r, () => haze(c, x, q, r, k, a)); } speck(c, R, S, 60000, '24,26,34', '248,246,244'); return c;
}
// The stones that are laid about the round floors (paving.js), sixteen cells of them: two rows of square ones, whole and broken, one of long ones, and
// at the foot two beds of mortar and grit where a stone has gone, and four old boards
function stones() {
  const S = 2048, Q = S / 4, c = paint(S), R = rng(6203); c.fillStyle = '#34363e'; c.fillRect(0, 0, S, S);
  const face = (x, y, w, h, broken) => {
    const v = R(178, 206), k = R(-4, 4), P = [], jag = (x0, y0, x1, y1) => { for (let i = 0; i < 12; i++) P.push([x0 + ((x1 - x0) * i) / 12 + R(-3, 3) * (i > 0), y0 + ((y1 - y0) * i) / 12 + R(-3, 3) * (i > 0)]); }, i = 7, r = () => R(0, 12); const a = r(), b = r(); jag(x + i + a, y + i + b, x + w - i - b, y + i + a); jag(x + w - i - b, y + i + a, x + w - i - a, y + h - i - b); jag(x + w - i - a, y + h - i - b, x + i + b, y + h - i - a); jag(x + i + b, y + h - i - a, x + i + a, y + i + b);
    c.save(); c.beginPath(); P.forEach((p) => c.lineTo(...p)); c.closePath(); c.fillStyle = `rgb(${v + k | 0},${v + 1 | 0},${v - k + 5 | 0})`; c.fill(); c.clip(); for (let j = 0; j < 16; j++) haze(c, x + R(w), y + R(h), R(50, 230), R() < 0.58 ? '52,56,70' : '238,236,240', R(0.05, 0.2));
    for (const [l, col] of [[44, 'rgba(26,28,36,.16)'], [22, 'rgba(22,24,32,.3)'], [9, 'rgba(238,238,246,.22)']]) { c.lineWidth = l; c.strokeStyle = col; c.stroke(); }
    for (let j = broken ? 2 + R(2) : R() < 0.4 ? 1 : 0; j > 0; j--) { const e = R() < 0.5; let px = e ? x + R(w) : x, py = e ? y : y + R(h), g = e ? R(1, 2.1) : R(-0.6, 0.6); const L = [[px, py]]; while (px > x - 9 && px < x + w + 9 && py > y - 9 && py < y + h + 9) { g += R(-0.45, 0.45); px += cos(g) * 22; py += sin(g) * 22; L.push([px, py]); } for (const [d, l, col] of [[2.5, 3, 'rgba(236,236,246,.3)'], [0, broken ? 6 : 3, 'rgba(18,20,28,.85)']]) { c.lineWidth = l; c.strokeStyle = col; c.beginPath(); L.forEach(([u, q]) => c.lineTo(u + d, q + d)); c.stroke(); } }
    if (broken) for (let j = 1 + R(3); j > 0; j--) { const [u, q] = P[R(P.length) | 0], z = R(26, 88); c.fillStyle = '#3c3e48'; c.beginPath(); for (let n = 0; n < 11; n++) c.lineTo(u + cos((n / 11) * TAU) * z * R(0.6, 1.15), q + sin((n / 11) * TAU) * z * R(0.6, 1.15)); c.closePath(); c.fill(); c.lineWidth = 3; c.strokeStyle = 'rgba(232,232,244,.28)'; c.stroke(); }
    for (let j = 0; j < 90; j++) { c.fillStyle = `rgba(24,26,34,${R(0.1, 0.4)})`; c.beginPath(); c.arc(x + R(w), y + R(h), R(1, 4), 0, TAU); c.fill(); } c.restore();
  };
  for (let i = 0; i < 4; i++) { face(i * Q, 0, Q, Q, false); face(i * Q, Q, Q, Q, true); } for (const i of [0, 2]) face(i * Q, 2 * Q, 2 * Q, Q, i > 0);
  for (const i of [0, 1]) { c.save(); c.beginPath(); c.rect(i * Q, 3 * Q, Q, Q); c.clip(); c.fillStyle = '#54545a'; c.fillRect(i * Q, 3 * Q, Q, Q); for (let j = 0; j < 260; j++) { const x = i * Q + R(Q), y = 3 * Q + R(Q), r = R(4, 34) * (R() < 0.4 ? 1 : 0.5), v = R(84, 158) | 0; for (const [d, col] of [[r * 0.25, 'rgba(14,14,20,.7)'], [0, `rgb(${v},${v},${v + 6})`]]) { c.fillStyle = col; c.beginPath(); for (let n = 0; n < 7; n++) c.lineTo(x + d + cos((n / 7) * TAU) * r * R(0.65, 1.1), y + d + sin((n / 7) * TAU) * r * R(0.65, 1.1)); c.fill(); } } for (const [l, col] of [[120, 'rgba(10,10,16,.22)'], [56, 'rgba(8,8,14,.34)'], [16, 'rgba(6,6,10,.7)']]) { c.lineWidth = l; c.strokeStyle = col; c.strokeRect(i * Q, 3 * Q, Q, Q); } c.restore(); }
  for (let i = 0; i < 4; i++) { const x = 2 * Q, y = 3 * Q + (i * Q) / 4, h = Q / 4, v = R(150, 190); c.save(); c.beginPath(); c.rect(x, y, 2 * Q, h); c.clip(); c.fillStyle = `rgb(${v | 0},${v * 0.97 | 0},${v * 0.94 | 0})`; c.fillRect(x, y, 2 * Q, h); for (let j = 0; j < 46; j++) { const q = y + R(h), a = R(-5, 5), f = R(1, 4), s = R(TAU); c.lineWidth = R(1, 3.4); c.strokeStyle = R() < 0.72 ? `rgba(30,24,22,${R(0.12, 0.44)})` : `rgba(246,236,222,${R(0.06, 0.22)})`; c.beginPath(); for (let u = 0; u <= 2 * Q; u += 32) c.lineTo(x + u, q + a * sin((u / Q) * f + s)); c.stroke(); } for (const u of [22, 2 * Q - 22]) for (const e of [0.28, 0.72]) { c.fillStyle = 'rgba(12,12,16,.9)'; c.beginPath(); c.arc(x + u, y + h * e, 5, 0, TAU); c.fill(); } c.lineWidth = 11; c.strokeStyle = 'rgba(8,8,12,.9)'; c.strokeRect(x, y, 2 * Q, h); c.restore(); }
  speck(c, R, S, 50000, '24,26,34', '248,246,244'); return c;
}
// a runner of beaten brass: knots in lozenges, and a border along each of its sides
function runner() {
  const S = 512, q = document.createElement('canvas'); q.width = q.height = S; const c = q.getContext('2d', { willReadFrequently: true }), R = rng(88); c.fillStyle = '#4a3a22'; c.fillRect(0, 0, S, S); const line = (w, k, f) => { c.lineWidth = w; c.strokeStyle = k; c.beginPath(); f(); c.stroke(); };
  for (const [w, k] of [[30, '#1c140b'], [20, '#f2dcae'], [6, '#8a6a38']]) { for (const [x, y] of [[0, 0], [S, 0], [0, S], [S, S], [S / 2, S / 2]]) { line(w, k, () => { c.moveTo(x - S / 2, y); c.lineTo(x, y - S / 2); c.lineTo(x + S / 2, y); c.lineTo(x, y + S / 2); c.closePath(); }); line(w * 0.7, k, () => c.arc(x, y, S * 0.17, 0, TAU)); for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU; line(w * 0.6, k, () => c.arc(x + cos(a) * S * 0.17, y + sin(a) * S * 0.17, S * 0.12, a - 1.5, a + 1.5)); } } }
  speck(c, R, S, 9000, '40,28,14', '255,240,210'); return q;
}

/* ---------- the materials ---------- */
const made = {};
const texture = (image, repeat, srgb = true) => { const t = new T.Texture(image); t.needsUpdate = true; if (srgb) t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; t.repeat.setScalar(1 / repeat); return own(t); };
// whatever goes down into the cloud takes on its colour, and is gone before it could end in an edge
const SINK = `#ifdef USE_FOG
  { float lump=1.9*abs(sin(vFP.x*.21+vFP.z*.17+.8*sin(vFP.x*.09-vFP.z*.13)))+.7*abs(sin(vFP.x*.62-vFP.z*.55)), over=vFP.y+26.2-lump, soft=max(length(vec2(dFdx(over),dFdy(over)))*2.,.001); // it ends along the round heads of a cloud.
  if(vFP.y<-8.){ float e=smoothstep(-9.,-27.,vFP.y+1.1*sin(vFP.x*.11+sin(vFP.z*.09)*1.9)+.6*sin(vFP.z*.17+vFP.x*.07)); outEnd=clamp(over/soft*.5+.5,0.,1.); if(outEnd<.02) discard; outSink=e; } }
#endif
`;
// what is built of these goes down into the cloud: where the picture has several samples to a pixel its end is as soft as any other edge
// (and a sliver of stone whose light comes out as no number at all, in a joint of a floor, is dark and not a white dot)
const HANGS = new Set(['wall', 'carved']);
const open = (m, key, share, more, pool) => { const before = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { before.call(m, s, r); seeThrough(s); s.fragmentShader = '#define WHOLE_BEYOND\n' + s.fragmentShader; glowing(s, share, pool); more?.(s); s.fragmentShader = s.fragmentShader.replace('#include <fog_fragment>', 'float outSink=0., outEnd=1.;\n' + SINK + '#include <fog_fragment>\n#ifdef USE_FOG\n gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor*mix(vec3(1.25,1.15,1.35),vec3(1.02,.94,1.16),smoothstep(.6,1.,outSink)),outSink); gl_FragColor.a=outEnd; if(!(dot(gl_FragColor.rgb,vec3(1.))<1e4)) gl_FragColor=vec4(.012,.012,.018,1.);\n#endif\n'); }; m.customProgramCacheKey = () => 'choir ' + key; m.name = 'Choir ' + key; if (HANGS.has(key)) m.alphaToCoverage = true; return own(m); };
const painted = (c, size, bump, kind) => { const m = stone(c, bump); for (const t of [m.map, m.normalMap]) t.repeat.setScalar(1 / size); own(m.map); own(m.normalMap); if (kind) { const n = pbr({ map: m.map, normalMap: m.normalMap }, kind); m.dispose(); return n; } return m; };
const MAKE = {
  wall: () => { const m = painted(ashlar(), 12.5, 1.1); m.roughness = 0.8; return open(m, 'wall', 1); },
  carved: () => { const m = painted(plainStone(), 2.6, 0.9); m.roughness = 0.82; return open(m, 'carved', 1); },
  wood: () => { const m = painted(boards(), 1.5, 1.2, 'soft'); m.roughness = 0.62; return open(m, 'wood', 0.5); },
  metal: () => { const c = metalSkin(), m = painted(c, 1.7, 0.45, 'soft'); m.metalness = 0.8; m.roughness = 0.42; m.envMapIntensity = 1.25; return open(m, 'metal', 0.8); },
  pipe: () => { const m = painted(pipeSkin(), 3.1, 0.12, 'soft'); m.metalness = 0.86; m.roughness = 0.3; m.envMapIntensity = 1.25; return open(m, 'pipe', 0.42); },
  chalk: () => { const m = painted(plainStone(), 1.3, 0.35, 'soft'); m.roughness = 0.6; return open(m, 'chalk', 1); },
  vellum: () => { const m = painted(plainStone(), 7, 0.08, 'soft'); m.roughness = 0.7; return open(m, 'vellum', 1); }, // the leaves of a great book: hardly a mark on them
  runner: () => { const m = painted(runner(), 2.2, 1.1, 'soft'); m.metalness = 0.6; m.roughness = 0.42; return open(m, 'runner', 0.8, (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight+=diffuseColor.rgb*.12;\n#include <opaque_fragment>'); }); },
  // brass let into a floor: walked bright, so it shows from above under any sky
  inlaid: () => { const m = painted(metalSkin(), 1.7, 0.3, 'soft'); m.metalness = 0.55; m.roughness = 0.4; return open(m, 'inlaid', 0.8, (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight+=diffuseColor.rgb*.1;\n#include <opaque_fragment>'); }); },
  ember: () => open(new T.MeshStandardMaterial({ color: 0x100804, emissive: 0xffffff, vertexColors: true, roughness: 0.8 }), 'ember', 0, (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= vColor;'); }),
  plume: () => glazing('plume', plumeGlass()), mirror: () => { const m = glazing('mirror', mirrorGlass()); m.color.set(0x223); m.roughness = 0.16; m.metalness = 0.3; m.envMapIntensity = 1; return m; },
  lancet: () => glazing('lancet', lancetGlass()), rose: () => glazing('rose', roseGlass()), wheel: () => glazing('wheel', wheelGlass()),
  // what a window throws on the floor in front of it
  thrown: () => { const m = glazing('thrown', shadowOfGlass()); m.color.set(0); m.blending = T.AdditiveBlending; m.transparent = true; m.depthWrite = false; m.fog = false; m.roughness = 1; m.envMapIntensity = 0; m.polygonOffset = true; m.polygonOffsetFactor = m.polygonOffsetUnits = -2; return m; },
  blossom: () => { const m = pbr({ map: texture(blossoms(), 1), alphaTest: 0.42, side: T.DoubleSide, roughness: 0.9 }, 'soft'); return open(m, 'blossom', 0.7, (s) => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', T.ShaderChunk.normal_fragment_begin.replace(/float faceDirection = [^;]+;/, 'float faceDirection = 1.;')).replace('#include <opaque_fragment>', 'outgoingLight+=diffuseColor.rgb*vec3(.2,.17,.24);\n#include <opaque_fragment>'); }); },
};
function glazing(key, image) { const map = texture(image, 1), m = new T.MeshStandardMaterial({ color: 0x120608, emissive: 0xffffff, emissiveMap: map, vertexColors: true, roughness: 0.4, metalness: 0, envMapIntensity: 0.5, side: T.DoubleSide }); return open(m, key, 0, (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= vColor;'); }); }
export const material = (key) => (made[key] ??= MAKE[key]());

// The flags of the floor and the stones laid by the quarry are those of the lamps, in the blue of this place
let flags, laid;
export function flagstones() { if (flags) return flags; flags = painted(slate(), 1, 1.3, 'inlay'); for (const t of [flags.map, flags.normalMap]) t.repeat.setScalar(TILE / SPREAD); flags.roughness = 0.5; flags.color.setRGB(0.122, 0.124, 0.136); return open(flags, 'flags', 2.3, undefined, true); }
let laidOut; export function paved() { if (laidOut) return laidOut; laidOut = painted(stones(), 1, 1.5, 'inlay'); for (const t of [laidOut.map, laidOut.normalMap]) t.wrapS = t.wrapT = T.ClampToEdgeWrapping; laidOut.roughness = 0.56; laidOut.color.setRGB(0.122, 0.124, 0.136); laidOut.polygonOffset = true; laidOut.polygonOffsetFactor = laidOut.polygonOffsetUnits = -0.5; return open(laidOut, 'flags', 2.3, undefined, true); }
// a floor painted for one hall alone (roundel.js). It takes the light as the flags round it do
export const floorCoat = (m) => { m.roughness = 0.52; m.color.setRGB(0.37, 0.37, 0.38); const o = open(m, 'medallion', 1.9, undefined, true); delete o.userData.keep; return o; };
export function quarried(o) { if (laid) return laid; laid = pbr({ map: o.map, normalMap: o.normalMap, roughness: 0.86 }, 'inlay'); laid.color.setRGB(0.62, 0.67, 0.8); return open(laid, 'quarried', 1); }
void abs; void floor; void PI;
