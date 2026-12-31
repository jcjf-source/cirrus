// The painted surfaces of the Archive. Each picture tiles, is painted once and is nearly white where the colour comes from the
// vertices. What is dark lies deep: relief() reads the normal map and the polish off the same picture. Sizes are in metres.
import { TAU, rng } from '../../../gfx.js';
import { paint } from '../../../terrace_parts.js';

const { sin, cos, min, max, hypot, floor, round, PI } = Math;

/* ---------- brushes ---------- */
// Draw whatever crosses the edge of a picture once more on the other side
const wrap = (c, W, x, y, r, f) => {
  for (const u of [-W, 0, W]) for (const v of [-W, 0, W]) {
    if (x + u + r <= 0 || x + u - r >= W || y + v + r <= 0 || y + v - r >= W) continue;
    c.save(); c.translate(u, v); f(); c.restore();
  }
};
const haze = (c, x, y, r, col, a) => {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`);
  c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r);
};
const stains = (c, R, W, n, [lo, hi], cols, [a, b]) => {
  for (let i = 0; i < n; i++) {
    const x = R(W), y = R(W), r = R(lo, hi), col = cols[floor(R() * cols.length)], k = R(a, b);
    wrap(c, W, x, y, r, () => haze(c, x, y, r, col, k));
  }
};
const speck = (c, R, W, n, dark, light, k = 1) => {
  for (let i = 0; i < n; i++) {
    c.fillStyle = R() < 0.6 ? `rgba(${dark},${R(0.05, 0.22) * k})` : `rgba(${light},${R(0.05, 0.2) * k})`;
    c.fillRect(R(W), R(W), R(1, 3), R(1, 3));
  }
};
const crack = (c, R, W, x, y, n, step, w, a) => {
  let t = R(TAU); const P = [[x, y]];
  for (let j = 0; j < n; j++) { t += R(-0.7, 0.7); P.push([(x += cos(t) * step), (y += sin(t) * step)]); }
  wrap(c, W, P[0][0], P[0][1], n * step, () => {
    for (const [d, col] of [[1.6, `rgba(255,250,240,${a * 0.4})`], [0, `rgba(16,14,14,${a})`]]) {
      c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (const p of P) c.lineTo(p[0] + d, p[1] + d); c.stroke();
    }
  });
};
// A block with soft worn corners and a lit upper edge
function block(c, R, x, y, w, h, v, r = 9) {
  const P = [], q = 6, arc = (cx, cy, a) => { for (let i = 0; i <= 3; i++) P.push([cx + cos(a + (i / 3) * PI / 2) * r + R(-2, 2), cy + sin(a + (i / 3) * PI / 2) * r + R(-2, 2)]); };
  const side = (a, b) => { for (let i = 1; i < q; i++) P.push([a[0] + (b[0] - a[0]) * i / q + R(-1.8, 1.8), a[1] + (b[1] - a[1]) * i / q + R(-1.8, 1.8)]); };
  arc(x + r, y + r, PI); side([x + r, y], [x + w - r, y]); arc(x + w - r, y + r, -PI / 2); side([x + w, y + r], [x + w, y + h - r]);
  arc(x + w - r, y + h - r, 0); side([x + w - r, y + h], [x + r, y + h]); arc(x + r, y + h - r, PI / 2); side([x, y + h - r], [x, y + r]);
  const path = (d = 0) => { c.beginPath(); for (const p of P) c.lineTo(p[0] + (x + w / 2 - p[0]) * d * 2 / w, p[1] + (y + h / 2 - p[1]) * d * 2 / h); c.closePath(); };
  path(); c.fillStyle = `rgb(${v.map((t) => t * 0.72 | 0)})`; c.fill();
  path(3); c.fillStyle = `rgb(${v.map((t) => t * 0.9 | 0)})`; c.fill();
  path(7); c.fillStyle = `rgb(${v.map((t) => t | 0)})`; c.fill();
  return path;
}

/* ---------- wood ---------- */
// The grain of one board, along x, inside a clip that the caller has set
function fibres(c, R, x, y, w, h, n, dark, light, k = 1) {
  const p = R(TAU), q = R(TAU), amp = R(1, 6), f = R(0.5, 1.6);
  for (let i = 0; i < n; i++) {
    const v = y + R(-6, h + 6), a = amp * R(0.6, 1.2);
    c.strokeStyle = R() < 0.7 ? `rgba(${dark},${R(0.06, 0.34) * k})` : `rgba(${light},${R(0.05, 0.22) * k})`;
    c.lineWidth = R(0.6, 2.3); c.beginPath();
    for (let u = 0; u <= w; u += 14) c.lineTo(x + u, v + sin((u / 300) * f * TAU + p) * a + sin((u / 97) * TAU + q) * a * 0.22);
    c.stroke();
  }
}
const knot = (c, R, x, y, r) => {
  for (let j = 5; j > 0; j--) { c.strokeStyle = `rgba(34,24,18,${0.36 - j * 0.045})`; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, r * (0.6 + j * 0.7), r * (0.34 + j * 0.26), 0, 0, TAU); c.stroke(); }
  haze(c, x, y, r, '20,14,10', 0.8);
};
export const PLANK = 4.2;
// Fourteen boards to the picture, laid along x with their ends staggered, nailed, trodden pale down the middle
export function planks() {
  const W = 2048, n = 14, c = paint(W), R = rng(4413), H = W / n;
  c.fillStyle = '#231d19'; c.fillRect(0, 0, W, W);
  for (let j = 0; j < n; j++) {
    const cuts = [R(0, W * 0.9)]; if (j % 3 === 1) cuts.push(cuts[0] + W * R(0.36, 0.62));
    for (const [i, x] of cuts.entries()) {
      const w = (i || cuts.length < 2 ? cuts[0] + W : cuts[1]) - x - 5, y = j * H + 2.5, h = H - 5, v = R(116, 164), hue = R(-7, 7);
      for (const u of [0, -W]) {
        const r = rng(j * 31 + i * 7 + 5); c.save(); c.translate(u, 0);
        c.beginPath(); c.roundRect(x, y, w, h, 5); c.fillStyle = `rgb(${v * 0.62 | 0},${v * 0.6 | 0},${v * 0.58 | 0})`; c.fill();
        c.beginPath(); c.roundRect(x + 3, y + 3, w - 6, h - 6, 5); c.fillStyle = `rgb(${v + hue | 0},${v * 0.985 | 0},${v * 0.95 - hue | 0})`; c.fill(); c.clip();
        fibres(c, r, x, y, w, h, 150, '44,32,24', '246,232,212', 1.1);
        for (let q = 0; q < 5; q++) { const l = r(60, 340), a = x + r(w - l), b = y + r(8, h - 8); c.strokeStyle = `rgba(18,13,10,${r(0.4, 0.8)})`; c.lineWidth = r(1.2, 3.2); c.beginPath(); for (let k = 0; k <= 8; k++) c.lineTo(a + l * k / 8, b + r(-2, 2)); c.stroke(); }
        if (r() < 0.45) knot(c, r, x + r(60, w - 60), y + r(24, h - 24), r(6, 13));
        const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(20,14,10,.2)'); g.addColorStop(0.25, 'rgba(255,244,226,.05)'); g.addColorStop(0.75, 'rgba(255,244,226,.03)'); g.addColorStop(1, 'rgba(20,14,10,.24)'); c.fillStyle = g; c.fillRect(x, y, w, h);
        c.restore(); c.save(); c.translate(u, 0);
        for (const e of [x + 20, x + w - 20]) for (const f of [0.22, 0.78]) { const q = y + h * f; haze(c, e, q, 11, '14,10,8', 0.34); c.fillStyle = '#4a413a'; c.beginPath(); c.arc(e, q, 5.4, 0, TAU); c.fill(); c.fillStyle = 'rgba(214,200,184,.5)'; c.beginPath(); c.arc(e - 1.4, q - 1.6, 2, 0, TAU); c.fill(); }
        c.restore();
      }
    }
  }
  stains(c, R, W, 46, [60, 260], ['24,18,14', '24,18,14', '236,220,196'], [0.05, 0.2]); // boots, damp, and ink that was spilt
  for (let i = 0; i < 9; i++) { const x = R(W), y = R(W); wrap(c, W, x, y, 60, () => { haze(c, x, y, R(18, 52), '10,10,16', 0.5); }); }
  speck(c, R, W, 60000, '26,18,14', '250,238,220', 0.8);
  return c;
}
export const GRAIN = 2.4;
export function walnut() {
  const W = 1024, c = paint(W), R = rng(7207); c.fillStyle = '#a89c92'; c.fillRect(0, 0, W, W);
  for (let i = 0; i < 46; i++) { // the broad figure of the wood
    const y = R(W), h = R(18, 80), col = R() < 0.6 ? '56,38,30' : '244,226,200', a = R(0.08, 0.26);
    for (const v of [-W, 0, W]) { const g = c.createLinearGradient(0, y + v - h, 0, y + v + h); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(0.5, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(0, y + v - h, W, 2 * h); }
  }
  const line = (y, amp, w, col, x0 = 0, l = W) => { const p = R(TAU), k = round(R(1, 3)), q = R(TAU); for (const v of [-W, 0, W]) for (const u of x0 + l > W ? [0, -W] : [0]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let x = x0; x <= x0 + l; x += 16) c.lineTo(x + u, y + v + sin((x / W) * TAU * k + p) * amp + sin((x / W) * TAU * 5 + q) * amp * 0.2); c.stroke(); } };
  for (let i = 0; i < 620; i++) line(R(W), R(1, 8), R(0.6, 2), R() < 0.7 ? `rgba(38,24,18,${R(0.06, 0.34)})` : `rgba(255,240,216,${R(0.05, 0.22)})`);
  for (let i = 0; i < 260; i++) line(R(W), 1, R(0.7, 1.6), `rgba(22,14,10,${R(0.25, 0.6)})`, R(W), R(14, 60)); // open pores
  for (let i = 0; i < 26; i++) line(R(W), R(1, 4), R(1.2, 3), `rgba(18,12,10,${R(0.35, 0.8)})`, R(W), R(80, 420)); // splits
  for (let i = 0; i < 7; i++) { const x = R(W), y = R(W), r = R(8, 16); wrap(c, W, x, y, 90, () => knot(c, R, x, y, r)); }
  stains(c, R, W, 40, [24, 130], ['24,16,12', '255,236,208'], [0.05, 0.2]); speck(c, R, W, 26000, '28,18,14', '255,242,222');
  return c;
}

/* ---------- stone ---------- */
const pitted = (c, R, W, k = 1, cracks = 34 * k) => {
  stains(c, R, W, 150 * k | 0, [16, 130], ['40,44,48', '40,44,48', '120,100,72', '238,232,220'], [0.05, 0.2]);
  for (let i = 0; i < 1500 * k; i++) { const x = R(W), y = R(W), r = R(1, 5); haze(c, x, y, r * 1.5, '20,20,22', R(0.12, 0.42)); }
  for (let i = 0; i < cracks; i++) crack(c, R, W, R(W), R(W), round(R(5, 14)), R(8, 18), R(0.8, 2.2), R(0.3, 0.7));
  speck(c, R, W, 42000 * k | 0, '26,26,28', '252,246,232');
};
export const ASHLAR = 4.2;
// Rough courses of a cellar: no two of one height, every stone tooled a little differently, some of them warm
export function ashlar() {
  const W = 1024, c = paint(W), R = rng(2239); c.fillStyle = '#4c4a47'; c.fillRect(0, 0, W, W);
  const rows = []; let y = 0; while (y < W) { const h = min(W - y, R(88, 140)); rows.push([y, W - y - h < 60 ? W - y : h]); y += rows.at(-1)[1]; }
  for (const [j, [top, h]] of rows.entries()) {
    const start = R(0, 160); let x = start;
    while (x < start + W - 1) {
      let w = R(110, 250); if (start + W - x - w < 90) w = start + W - x; const v = R(112, 186), warm = R() < 0.3 ? R(6, 26) : R(-8, 4);
      for (const u of [0, -W]) {
        if (x + u > W || x + w + u < 0) continue; const r = rng(j * 97 + round(x)); const path = block(c, r, x + u + 4, top + 4, w - 8, h - 8, [v + warm, v, v - warm * 0.7], 11);
        c.save(); path(2); c.clip();
        for (let i = 0; i < 26; i++) { const a = r(-0.9, -0.5), l = r(10, 40), px = x + u + r(w), py = top + r(h); c.strokeStyle = r() < 0.6 ? `rgba(30,30,32,${r(0.1, 0.35)})` : `rgba(250,244,230,${r(0.08, 0.25)})`; c.lineWidth = r(1, 3); c.beginPath(); c.moveTo(px, py); c.lineTo(px + cos(a) * l, py + sin(a) * l); c.stroke(); }
        for (let i = 0; i < 3; i++) haze(c, x + u + r(w), top + r(h), r(20, 70), r() < 0.6 ? '30,30,34' : '244,236,218', r(0.1, 0.3)); c.restore();
      }
      x += w;
    }
  }
  pitted(c, R, W, 0.6); return c;
}
export const MASONRY = 9.6;
// The great wall round the hall: dressed blocks as long as a man, nearly of one tone, thin joints, damp that has run down from them
export function masonry() {
  const W = 1024, n = 8, H = W / n, c = paint(W), R = rng(8821); c.fillStyle = '#3f3d3a'; c.fillRect(0, 0, W, W);
  for (let j = 0; j < n; j++) {
    const m = j % 2 ? 4 : 5, start = R(0, W / m); let x = start; const L = Array.from({ length: m }, () => R(0.8, 1.25)), sum = L.reduce((s, v) => s + v, 0);
    for (const l of L) { const w = (l / sum) * W, v = R(132, 160), warm = R(-3, 9); for (const u of [0, -W]) { if (x + u > W || x + w + u < 0) continue; const r = rng(j * 53 + round(x)), path = block(c, r, x + u + 2.5, j * H + 2.5, w - 5, H - 5, [v + warm, v, v - warm * 0.8], 6); c.save(); path(1); c.clip(); for (let i = 0; i < 7; i++) haze(c, x + u + r(w), j * H + r(H), r(20, 80), r() < 0.55 ? '40,42,46' : '236,228,210', r(0.05, 0.16)); for (let i = 0; i < 16; i++) { const px = x + u + r(w), py = j * H + r(H), l = r(6, 20); c.strokeStyle = `rgba(34,34,36,${r(0.06, 0.2)})`; c.lineWidth = r(1, 2); c.beginPath(); c.moveTo(px, py); c.lineTo(px + l * 0.5, py - l); c.stroke(); } c.restore(); } x += w; }
  }
  for (let i = 0; i < 26; i++) { const x = R(W), y = R(W), l = R(80, 380), w = R(5, 26); for (const v of [0, -W]) { const g = c.createLinearGradient(0, y + v, 0, y + v + l); g.addColorStop(0, `rgba(30,32,34,${R(0.12, 0.3)})`); g.addColorStop(1, 'rgba(30,32,34,0)'); c.fillStyle = g; c.fillRect(x, y + v, w, l); } }
  pitted(c, R, W, 0.35, 9); return c;
}
export const FLAGS = 4.4;
// Flagstones of every size, fitted together by cutting a square again and again, hollowed where people walked
export function flags(clean = false) {
  const W = 1024, c = paint(W), R = rng(clean ? 911 : 6121); c.fillStyle = clean ? '#a09a8e' : '#34322f'; c.fillRect(0, 0, W, W);
  const n = 4, G = W / n, taken = new Set(), at = (i, j) => (i % n) + n * (j % n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    if (taken.has(at(i, j))) continue; let a = 1, b = 1; const t = R();
    if (t < 0.4 && !taken.has(at(i + 1, j)) && i < n) a = 2; else if (t < 0.6 && !taken.has(at(i, j + 1))) b = 2;
    for (let u = 0; u < a; u++) for (let v = 0; v < b; v++) taken.add(at(i + u, j + v));
    const cells = a * b === 1 && R() < 0.4 ? [[0, 0, 1, R(0.4, 0.6)]] : [[0, 0, 1, 1]]; if (cells[0][3] < 1) cells.push([0, cells[0][3], 1, 1 - cells[0][3]]);
    for (const [cx, cy, cw, ch] of cells) {
      const x = (i + cx * a) * G, y = (j + cy * b) * G, w = cw * a * G, h = ch * b * G, v = clean ? R(196, 226) : R(106, 146), warm = clean ? R(4, 14) : R(-8, 18), s = floor(R() * 1e6);
      for (const u of [0, -W]) for (const q of [0, -W]) { if (x + u + w < 0 || y + q + h < 0) continue; const r = rng(s), g = clean ? 3 : 5, path = block(c, r, x + u + g, y + q + g, w - 2 * g, h - 2 * g, [v + warm, v, v - warm], clean ? 5 : 13); c.save(); path(3); c.clip(); for (let k = 0; k < 4; k++) haze(c, x + u + r(w), y + q + r(h), r(40, 130), r() < 0.5 ? '34,34,38' : '250,240,220', r(0.06, clean ? 0.1 : 0.24)); c.restore(); }
    }
  }
  pitted(c, R, W, clean ? 0.3 : 0.8, 5); return c;
}
// Dressed stone without joints, for caps, rims, steps and mouldings
export function dressed() { const W = 1024, c = paint(W), R = rng(5519); c.fillStyle = '#b4b1ab'; c.fillRect(0, 0, W, W); pitted(c, R, W, 1.1); stains(c, R, W, 60, [6, 34], ['250,246,236'], [0.06, 0.2]); return c; }

/* ---------- metal ---------- */
export function iron() { // black scale, rubbed bright where it stands proud, rust coming through in the hollows
  const W = 1024, c = paint(W), R = rng(3361); c.fillStyle = '#a2a4a8'; c.fillRect(0, 0, W, W);
  stains(c, R, W, 260, [14, 120], ['60,62,68', '60,62,68', '214,216,220', '150,96,62'], [0.08, 0.32]);
  stains(c, R, W, 520, [3, 14], ['168,92,48', '96,56,38', '40,40,44'], [0.18, 0.5]);
  for (let i = 0; i < 2300; i++) { const x = R(W), y = R(W), r = R(0.8, 3.6); c.fillStyle = `rgba(28,24,24,${R(0.3, 0.7)})`; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = 'rgba(240,232,220,.3)'; c.beginPath(); c.arc(x + 1, y + 1.4, r * 0.7, 0, TAU); c.fill(); }
  for (let i = 0; i < 60; i++) { const x = R(W), y = R(W), l = R(40, 220), w = R(3, 12), g = c.createLinearGradient(0, y, 0, y + l); g.addColorStop(0, `rgba(150,78,38,${R(0.12, 0.36)})`); g.addColorStop(1, 'rgba(150,78,38,0)'); c.fillStyle = g; for (const v of [0, -W]) c.fillRect(x, y + v, w, l); }
  speck(c, R, W, 26000, '26,24,24', '255,248,238'); return c;
}
// One cast iron grating, seen from above: ribs, a stouter cross, bolts in its corners, and nothing but dark between them
export function grate() {
  const W = 512, c = paint(W), R = rng(77), iron = iron_(); c.fillStyle = '#060607'; c.fillRect(0, 0, W, W); const lay = (x, y, w, h) => { c.save(); c.beginPath(); c.roundRect(x, y, w, h, 3); c.clip(); c.drawImage(iron, R(400), R(400), 512, 512, 0, 0, W, W); c.fillStyle = 'rgba(255,246,230,.3)'; c.fillRect(x, y, w, 2.6); c.fillRect(x, y, 2.6, h); c.fillStyle = 'rgba(0,0,0,.42)'; c.fillRect(x, y + h - 3.4, w, 3.4); c.fillRect(x + w - 3.4, y, 3.4, h); c.restore(); };
  for (let i = 0; i < 9; i++) lay(34 + i * 50 + 2, 20, 26, W - 40); for (const y of [128, 246, 364]) lay(20, y, W - 40, 20); for (const [x, y, w, h] of [[0, 0, W, 34], [0, W - 34, W, 34], [0, 0, 34, W], [W - 34, 0, 34, W], [W / 2 - 22, 0, 44, W]]) lay(x, y, w, h);
  for (const x of [17, W / 2, W - 17]) for (const y of [17, 256, W - 17]) { haze(c, x, y, 17, '8,8,8', 0.8); c.fillStyle = '#a89a88'; c.beginPath(); c.arc(x, y, 9, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,246,230,.55)'; c.beginPath(); c.arc(x - 2.4, y - 2.6, 3.6, 0, TAU); c.fill(); }
  return c;
}
const iron_ = () => iron().canvas;
export function brass() { // polished by hands, brown and green in the hollows
  const W = 512, c = paint(W), R = rng(421); c.fillStyle = '#d0ccc4'; c.fillRect(0, 0, W, W);
  stains(c, R, W, 150, [8, 80], ['58,46,34', '58,46,34', '54,78,66', '255,250,232'], [0.05, 0.18]);
  for (let i = 0; i < 240; i++) { const x = R(W), y = R(W), a = R(TAU), l = R(6, 50); c.strokeStyle = R() < 0.5 ? `rgba(40,30,20,${R(0.1, 0.35)})` : `rgba(255,252,240,${R(0.1, 0.35)})`; c.lineWidth = R(0.5, 1.3); c.beginPath(); c.moveTo(x, y); c.lineTo(x + cos(a) * l, y + sin(a) * l); c.stroke(); }
  for (let i = 0; i < 700; i++) { c.fillStyle = `rgba(30,22,16,${R(0.15, 0.45)})`; c.beginPath(); c.arc(R(W), R(W), R(0.5, 2.3), 0, TAU); c.fill(); }
  speck(c, R, W, 8000, '40,30,20', '255,250,236'); return c;
}

/* ---------- books, scrolls and drawers ---------- */
// Eight shelves of spines, five metres and a third long each. SPINES lists where every one of them stands, so that a book can be
// modelled on its own (from u0 to u1 of row j) or a whole shelf of them laid on one face high up in the dark.
export const SHELF = { rows: 8, long: 5.33, high: 0.62 };
export const SPINES = Array.from({ length: SHELF.rows }, (_, j) => {
  const R = rng(j * 71 + 19), L = []; let x = 0;
  while (x < 1024 - 14) { let w = round(R(15, 36) * (R() < 0.14 ? 1.5 : 1)); if (1024 - x - w < 14) w = 1024 - x; L.push({ u0: x / 1024, u1: (x + w) / 1024, w: (w / 1024) * SHELF.long, tall: R(0.7, 0.97), seed: floor(R() * 1e6) }); x += w; }
  return L;
});
const HIDES = [[104, 44, 36], [84, 34, 30], [112, 68, 40], [92, 58, 38], [70, 48, 38], [50, 62, 50], [44, 52, 60], [58, 44, 48], [104, 78, 50], [74, 62, 50], [98, 84, 62], [48, 40, 38], [78, 40, 32], [46, 54, 44]];
export function spines() {
  const W = 1024, H = W / SHELF.rows, c = paint(W); c.fillStyle = '#0f0c0b'; c.fillRect(0, 0, W, W);
  SPINES.forEach((row, j) => row.forEach(({ u0, u1, tall, seed }) => {
    const R = rng(seed), x = u0 * W + 1, w = (u1 - u0) * W - 2, h = H * tall - 2, y = (j + 1) * H - h, hide = HIDES[floor(R() * HIDES.length)], k = R(0.8, 1.15), tone = (q) => `rgb(${hide.map((v) => min(236, v * k * q) | 0)})`;
    const g = c.createLinearGradient(x, 0, x + w, 0); for (const [t, q] of [[0, 0.5], [0.12, 0.92], [0.5, 1.06], [0.88, 0.92], [1, 0.48]]) g.addColorStop(t, tone(q)); c.fillStyle = g; c.fillRect(x, y, w, h);
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    for (let i = 0; i < 16; i++) haze(c, x + R(w), y + R(h), R(3, 16), R() < 0.6 ? '14,10,8' : '240,220,190', R(0.05, 0.22)); // rubbed and grimy
    const gilt = R() < 0.45 ? '206,164,92' : '226,206,168', bands = 2 + floor(R(4)), at = Array.from({ length: bands }, (_, i) => y + h * (0.1 + (0.8 * (i + R(-0.08, 0.08))) / max(1, bands - 1)));
    for (const b of at) { c.fillStyle = 'rgba(12,8,6,.6)'; c.fillRect(x, b + 2.4, w, 2.4); c.fillStyle = tone(1.24); c.fillRect(x, b - 2.4, w, 4.6); if (R() < 0.6) { c.fillStyle = `rgba(${gilt},.34)`; c.fillRect(x, b - 5, w, 1.2); } }
    if (R() < 0.62) { const a = y + h * R(0.18, 0.34), s = h * R(0.12, 0.22); if (R() < 0.6) { c.fillStyle = R() < 0.5 ? 'rgba(150,126,92,.8)' : 'rgba(44,20,18,.9)'; c.fillRect(x + 1.5, a, w - 3, s); } c.fillStyle = `rgba(${gilt},.5)`; if (w > 17) for (let q = 0; q < 3; q++) c.fillRect(x + w * 0.22, a + s * (0.22 + 0.27 * q), w * R(0.3, 0.56), 1.6); }
    c.fillStyle = 'rgba(8,6,5,.5)'; c.fillRect(x, y + h - 5, w, 5); c.fillStyle = tone(1.35); c.fillRect(x, y, w, 2); c.restore();
  }));
  speck(c, rng(4), W, 9000, '10,8,6', '255,236,206', 0.7); return c;
}
export const CASE = 2.1; // the pictures of pigeonholes and drawers are 2.1 m square
export function holes() {
  const W = 1024, n = 5, S = W / n, c = paint(W), R = rng(808); c.fillStyle = '#7a5a45'; c.fillRect(0, 0, W, W);
  fibres(c, R, 0, 0, W, W, 420, '40,24,16', '240,208,170', 0.9);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = i * S + 9, y = j * S + 9, s = S - 18; c.fillStyle = '#0b0908'; c.fillRect(x, y, s, s); const g = c.createLinearGradient(0, y, 0, y + s); g.addColorStop(0, 'rgba(0,0,0,.9)'); g.addColorStop(1, 'rgba(62,42,30,.75)'); c.fillStyle = g; c.fillRect(x, y, s, s);
    const roll = (cx, cy, r) => { const v = R(74, 132); c.fillStyle = `rgb(${v},${v * 0.84 | 0},${v * 0.64 | 0})`; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill(); for (let q = r - 3; q > 2; q -= 4) { c.strokeStyle = 'rgba(56,38,22,.75)'; c.lineWidth = 1.4; c.beginPath(); c.arc(cx + 0.6, cy + 0.6, q, 0, TAU); c.stroke(); } c.fillStyle = '#140e0a'; c.beginPath(); c.arc(cx, cy, r * 0.22, 0, TAU); c.fill(); };
    const kind = R(); if (kind < 0.2) continue; c.save(); c.beginPath(); c.rect(x, y, s, s); c.clip();
    if (kind < 0.72) { const r = R(22, 32), m = 1 + floor(R(4)); for (let q = 0; q < m; q++) roll(x + r + 4 + (q % 3) * r * 2.05 + (q > 2 ? r : 0), y + s - r - (q > 2 ? r * 1.75 : 0), r * R(0.88, 1)); }
    else { let b = y + s; for (let q = 0; q < 2 + R(5); q++) { const h = R(10, 24), l = R(0.6, 0.94) * s, v = R(56, 118); b -= h; c.fillStyle = `rgb(${v},${v * 0.8 | 0},${v * 0.58 | 0})`; c.fillRect(x + R(s - l), b, l, h - 2); c.fillStyle = 'rgba(20,12,8,.5)'; c.fillRect(x, b + h - 3, s, 3); } }
    c.restore();
  }
  speck(c, R, W, 14000, '16,10,8', '255,236,206', 0.8); return c;
}
export function drawers() {
  const W = 1024, nx = 3, ny = 4, c = paint(W), R = rng(515), w = W / nx, h = W / ny; c.fillStyle = '#1c1310'; c.fillRect(0, 0, W, W);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const x = i * w + 9, y = j * h + 9, a = w - 18, b = h - 18, v = R(78, 112); c.save(); c.beginPath(); c.roundRect(x, y, a, b, 5); c.fillStyle = `rgb(${v},${v * 0.72 | 0},${v * 0.55 | 0})`; c.fill(); c.clip(); fibres(c, R, x, y, a, b, 90, '34,20,14', '236,200,160', 1);
    c.strokeStyle = 'rgba(16,10,8,.75)'; c.lineWidth = 4; c.strokeRect(x + 17, y + 17, a - 34, b - 34); c.strokeStyle = 'rgba(240,204,160,.35)'; c.lineWidth = 2.5; c.strokeRect(x + 20, y + 21, a - 34, b - 34); c.restore();
    const lx = x + a * 0.32, ly = y + b * 0.27, lw = a * 0.36, lh = b * 0.2; c.fillStyle = '#6a4e2e'; c.fillRect(lx - 5, ly - 5, lw + 10, lh + 10); const card = R() < 0.72 ? R(96, 134) : 34; c.fillStyle = `rgb(${card},${card * 0.86 | 0},${card * 0.66 | 0})`; c.fillRect(lx, ly, lw, lh); c.fillStyle = 'rgba(40,27,20,.8)'; for (let q = 0; q < 2; q++) c.fillRect(lx + 7, ly + lh * (0.28 + 0.34 * q), lw * R(0.4, 0.8), 3);
    const cx = x + a / 2, cy = y + b * 0.72; haze(c, cx, cy + 6, 32, '10,6,4', 0.7); c.strokeStyle = '#86653a'; c.lineWidth = 6; c.beginPath(); c.arc(cx, cy, 17, 0.15, PI - 0.15); c.stroke(); for (const s of [-17, 17]) { c.fillStyle = '#9a7646'; c.beginPath(); c.arc(cx + s, cy, 6, 0, TAU); c.fill(); }
  }
  speck(c, R, W, 14000, '16,10,8', '255,236,206', 0.8); return c;
}

/* ---------- paper ---------- */
export function fibre() { const W = 512, c = paint(W), R = rng(98); c.fillStyle = '#ddd3c0'; c.fillRect(0, 0, W, W); stains(c, R, W, 70, [14, 90], ['142,108,64', '255,250,236', '110,82,54'], [0.05, 0.2]); for (let i = 0; i < 900; i++) { const x = R(W), y = R(W), a = R(TAU), l = R(4, 18); c.strokeStyle = R() < 0.5 ? 'rgba(120,94,62,.16)' : 'rgba(255,252,240,.2)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); c.lineTo(x + cos(a) * l, y + sin(a) * l); c.stroke(); } for (let i = 0; i < 90; i++) { const x = R(W), y = R(W); haze(c, x, y, R(2, 6), '120,76,36', R(0.15, 0.45)); } speck(c, R, W, 9000, '96,72,46', '255,250,236', 0.7); return c; }
// Eight sheets of handmade paper on one picture, four across and two down. Kept see-through round their torn edges.
// 0 to 3 are written and struck out, 4 and 5 written, 6 is the blank sheet with two holes and a missing corner, 7 is white and whole.
export const SHEETS = { across: 4, down: 2, struck: [0, 1, 2, 3], print: [4, 5], blank: [6], white: [7] };
export function sheets() {
  const W = 2048, cell = [W / 4, W / 2], q = document.createElement('canvas'); q.width = q.height = W; const c = q.getContext('2d', { willReadFrequently: true });
  const scrawl = (R, x, y, w, h, col) => { // a word that looks as if it could be read
    c.strokeStyle = col; c.lineWidth = R(1.7, 2.7); c.beginPath(); let u = x; c.moveTo(u, y);
    while (u < x + w) { const t = R(), s = R(4, 8.5), k = t < 0.16 ? -h * 1.5 : t < 0.28 ? h * 1.25 : -h * R(0.5, 1); c.quadraticCurveTo(u + s * 0.2, y + k, u + s * 0.62, y + k * 0.3); c.quadraticCurveTo(u + s * 0.8, y + h * 0.16, u + s, y - h * R(0, 0.25)); u += s; } c.stroke();
    if (R() < 0.12) { c.beginPath(); c.moveTo(x, y - h * 1.7); c.lineTo(x + w * 0.4, y - h * 1.8); c.stroke(); }
  };
  for (let n = 0; n < 8; n++) {
    const R = rng(n * 401 + 3), X = (n % 4) * cell[0], Y = floor(n / 4) * cell[1], w = cell[0], h = cell[1], m = 10, white = n === 7, P = [], N = 34;
    // torn: straight runs, small bites, one longer tear
    const go = (a, b, k) => { for (let i = 0; i < k; i++) { const t = i / k, bite = R() < 0.1 ? R(6, 17) : R(0, 4.5); const nx = -(b[1] - a[1]), ny = b[0] - a[0], l = hypot(nx, ny); P.push([a[0] + (b[0] - a[0]) * t + (nx / l) * bite, a[1] + (b[1] - a[1]) * t + (ny / l) * bite]); } };
    const r = X + w - m, b = Y + h - m; go([X + m, Y + m], [r, Y + m], 20);
    if (white) { go([r, Y + m], [r, b], N); go([r, b], [X + m, b], 26); } else { go([r, Y + m], [r, Y + h * 0.84], N); go([r, Y + h * 0.84], [X + w * 0.78, b], 7); go([X + w * 0.78, b], [X + m, b], 20); }
    go([X + m, b], [X + m, Y + m], N); const path = () => { c.beginPath(); P.forEach((p) => c.lineTo(...p)); c.closePath(); };
    path(); c.fillStyle = white ? '#e9e5da' : '#d8cbb0'; c.fill(); c.save(); path(); c.clip();
    for (let i = 0; i < 70; i++) haze(c, X + R(w), Y + R(h), R(20, 150), white ? (R() < 0.5 ? '206,204,200' : '255,255,252') : R() < 0.55 ? '150,110,62' : '252,242,214', R(0.05, 0.2));
    if (!white) { c.strokeStyle = 'rgba(96,66,38,.24)'; for (const l of [26, 14, 6]) { c.lineWidth = l; path(); c.stroke(); } } // handled brown along its edges
    for (let i = 1; i < 4; i++) { const y = Y + (h * i) / 4 + R(-8, 8); c.fillStyle = 'rgba(92,66,40,.2)'; c.fillRect(X, y, w, 2.4); c.fillStyle = 'rgba(255,250,232,.3)'; c.fillRect(X, y + 2.4, w, 2); }
    for (let i = 0; i < 1700; i++) { c.fillStyle = R() < 0.5 ? 'rgba(110,80,46,.14)' : 'rgba(255,250,234,.18)'; c.fillRect(X + R(w), Y + R(h), R(1, 6), 1.2); }
    if (n < 6) { const ink = '42,28,24', x0 = X + w * 0.17; for (let q = 0; q < 3; q++) scrawl(R, X + w * (0.2 + 0.23 * q), Y + h * 0.085, w * 0.17, 15, `rgba(${ink},.92)`); let y = Y + h * 0.14, k = 0; while (y < Y + h * 0.83) { let x = x0 + (k % 6 === 0 ? 26 : 0); const end = X + w * (k % 6 === 5 ? R(0.4, 0.7) : R(0.84, 0.9)); while (x < end) { const l = R(16, 62); scrawl(R, x, y, min(l, end - x), 8.4, `rgba(${ink},${R(0.62, 0.9)})`); x += l + 11; } y += k % 6 === 5 ? 38 : 25; k++; } scrawl(R, X + w * 0.56, Y + h * 0.89, w * 0.18, 17, `rgba(${ink},.85)`); }
    if (n < 4) { const bar = (x, y, l, t, s) => { c.save(); c.translate(x, y); c.rotate(t); c.fillStyle = 'rgba(17,13,15,.965)'; c.beginPath(); for (let i = 0; i <= 14; i++) c.lineTo((l * i) / 14, -s / 2 + R(-3, 3)); for (let i = 14; i >= 0; i--) c.lineTo((l * i) / 14 + R(-5, 5), s / 2 + R(-4, 4)); c.fill(); for (let i = 0; i < 7; i++) { c.fillRect(R(l * 0.7, l * 1.08), R(-s / 2, s / 2), R(8, 34), R(1, 2.6)); } if (R() < 0.8) { const d = R(l * 0.2, l * 0.8); c.fillRect(d, 0, R(2.5, 5), R(30, 90)); } c.restore(); }; const k = 3 + (n % 3); for (let i = 0; i < k; i++) bar(X + w * R(0.14, 0.3), Y + h * (0.2 + (0.56 * (i + R(0.1, 0.8))) / k), w * R(0.42, 0.66), R(-0.05, 0.05) + (n === 1 && i === 1 ? -0.42 : 0), R(18, 34)); if (n > 1) for (const t of n === 2 ? [-0.62] : [0.72, -0.72]) bar(X + w * 0.24, Y + h * (t < 0 ? 0.66 : 0.4), w * 0.7, t, 15); }
    c.restore();
    if (!white) { c.globalCompositeOperation = 'destination-out'; for (const v of [0.22, 0.69]) { c.beginPath(); c.arc(X + w * 0.095, Y + h * v, w * 0.034, 0, TAU); c.fill(); } c.globalCompositeOperation = 'source-over'; c.strokeStyle = 'rgba(84,52,26,.5)'; c.lineWidth = 4; for (const v of [0.22, 0.69]) { c.beginPath(); c.arc(X + w * 0.095, Y + h * v, w * 0.034 + 2, 0, TAU); c.stroke(); } }
  }
  return q;
}
export function linen() { const W = 512, c = paint(W), R = rng(64); c.fillStyle = '#dedbd3'; c.fillRect(0, 0, W, W); for (let i = 0; i < W; i += 3) { c.fillStyle = `rgba(110,106,100,${R(0.05, 0.24)})`; c.fillRect(0, i, W, 1.2); c.fillStyle = `rgba(110,106,100,${R(0.05, 0.24)})`; c.fillRect(i, 0, 1.2, W); } stains(c, R, W, 40, [30, 120], ['150,144,134', '255,255,252'], [0.05, 0.18]); return c; }
export function hide() { const W = 512, c = paint(W), R = rng(33); c.fillStyle = '#b9b0a8'; c.fillRect(0, 0, W, W); stains(c, R, W, 110, [10, 80], ['36,24,20', '36,24,20', '244,222,196'], [0.06, 0.26]); for (let i = 0; i < 2600; i++) { const x = R(W), y = R(W), r = R(1.4, 4); c.strokeStyle = `rgba(24,16,12,${R(0.12, 0.34)})`; c.lineWidth = 1; c.beginPath(); c.ellipse(x, y, r, r * R(0.6, 1), R(PI), 0, TAU); c.stroke(); } for (let i = 0; i < 50; i++) crack(c, R, W, R(W), R(W), 6, 9, 0.9, 0.4); speck(c, R, W, 7000, '24,16,12', '255,240,220'); return c; }
export function tallow() { const W = 256, c = paint(W), R = rng(12); c.fillStyle = '#ddd6c6'; c.fillRect(0, 0, W, W); stains(c, R, W, 60, [8, 50], ['168,140,96', '255,253,244'], [0.08, 0.3]); speck(c, R, W, 900, '120,96,64', '255,255,250'); return c; }
