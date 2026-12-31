// What Keep It Dark and The Catalogue share: the card drawers, cast brass and type plates as pictures of their own, and the tools a clerk,
// a porter or a machine minder left standing about. Everything here is drawn over a grey piece or where nothing blocks the way.
import { TAU, rng } from '../../../gfx.js';
import { paint } from '../../../terrace_parts.js';
import { laid, register, CELLS, INK } from './materials.js';
import { KIT, DARK, cluster, round4, moulded, strap, inkwell, CORNICE, SKIRT } from './kit.js';
import { pick, unit, sub } from './bench.js';
import { CASE } from './pictures.js';
import { inset } from './ground.js';
import { C, E, S, sides, at, angle, lerp, len, box2, polar, motion } from '../craft.js';

const { min, max, abs, sin, cos, round, floor, sqrt, hypot, PI } = Math;
export const B = ['brass', INK.brass], OLD = ['brass', INK.bronze], GILT = ['brass', INK.gilt], IRON = ['iron', INK.iron], STEEL = ['iron', INK.steel], STONE = ['stone', INK.stone], PALE = ['stone', INK.pale], OAK = ['walnut', INK.oak], NUT = ['walnut', INK.walnut], DEEP = ['walnut', INK.umber], BLACK = ['walnut', INK.recess], PAPER = ['paper', INK.cream], WAX = ['wax', INK.tallow];
// What f draws is one thing: before the camera it goes away as a whole
export const entire = (f, o) => (k, ...a) => k.whole(() => f(k, ...a), o);
// a point in the frame of a piece: across, up from the floor, out to the front
export const local = (k, p, a = 0) => (x, y, z = 0) => { const q = at(p, a, x, z); return [q[0], k.y + y, q[1]]; };

/* ---------- pictures ---------- */
const smear = (c, x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
// Twelve fronts of card drawers, three across and four down, laid out like drawers() in pictures.js. Their labels are old and brown: a wall
// of them has to stay a wall of wood
function cards() {
  const W = 2048, nx = 3, ny = 4, c = paint(W), R = rng(5150), w = W / nx, h = W / ny; c.fillStyle = '#140d0a'; c.fillRect(0, 0, W, W);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const n = j * nx + i, x = i * w + 12, y = j * h + 12, a = w - 24, b = h - 24, v = R(76, 104), red = R(0.7, 0.77), wood = (t) => `rgb(${v * t | 0},${v * red * t | 0},${v * red * 0.76 * t | 0})`;
    c.save(); c.beginPath(); c.roundRect(x, y, a, b, 8); c.fillStyle = wood(0.7); c.fill(); c.clip(); c.beginPath(); c.roundRect(x + 6, y + 6, a - 12, b - 12, 6); c.fillStyle = wood(1.16); c.fill();
    const p = R(TAU), amp = R(4, 16); for (let q = 0; q < 210; q++) { const z = y + R(-10, b + 10); c.strokeStyle = R() < 0.72 ? `rgba(26,14,9,${R(0.08, 0.34)})` : `rgba(232,186,140,${R(0.04, 0.15)})`; c.lineWidth = R(0.8, 3); c.beginPath(); for (let u = 0; u <= a; u += 24) c.lineTo(x + u, z + sin((u / a) * 5 + p) * amp * R(0.96, 1.04)); c.stroke(); }
    for (let q = 0; q < 6; q++) smear(c, x + R(a), y + R(b), R(40, 150), R() < 0.7 ? '16,9,6' : '196,140,96', R(0.08, 0.24)); smear(c, x + a / 2, y + b * 0.72, 150, '214,160,108', 0.2); // rubbed pale round the pull
    c.lineWidth = 9; c.strokeStyle = 'rgba(14,8,6,.8)'; c.strokeRect(x + 34, y + 34, a - 68, b - 68); c.lineWidth = 5; c.strokeStyle = 'rgba(214,160,112,.4)'; c.strokeRect(x + 41, y + 42, a - 82, b - 82);
    for (let q = 0; q < 5; q++) { const s = R(a), l = R(30, 130); c.strokeStyle = `rgba(20,11,8,${R(0.3, 0.7)})`; c.lineWidth = R(1, 3); c.beginPath(); c.moveTo(x + s, y + R(b)); c.lineTo(x + s + l, y + R(b) * 0.1 + R(b) * 0.9); c.stroke(); }
    c.restore();
    // the brass holder and its card
    const lw = 176, lh = 76, lx = x + a / 2 - lw / 2, ly = y + b * 0.21, brass = (t) => `rgb(${156 * t | 0},${112 * t | 0},${56 * t | 0})`; smear(c, lx + lw / 2, ly + lh / 2 + 10, 130, '8,5,3', 0.5);
    c.fillStyle = brass(0.62); c.fillRect(lx - 13, ly - 13, lw + 26, lh + 28); c.fillStyle = brass(1); c.fillRect(lx - 11, ly - 13, lw + 22, lh + 24); c.fillStyle = brass(1.36); c.fillRect(lx - 11, ly - 13, lw + 22, 4);
    if (n === 7) { c.fillStyle = '#120c09'; c.fillRect(lx, ly, lw, lh); } else { const t = R(0.74, 1.06), tan = [148, 124, 84]; c.fillStyle = `rgb(${tan.map((q) => q * t | 0)})`; c.fillRect(lx, ly, lw, lh); for (let q = 0; q < 7; q++) smear(c, lx + R(20, lw - 20), ly + R(12, lh - 12), R(12, 20), R() < 0.6 ? '70,44,22' : '214,188,140', R(0.12, 0.4)); if (n % 5 === 2) { c.fillStyle = 'rgba(110,22,18,.85)'; c.fillRect(lx, ly, 26, lh); }
      c.fillStyle = 'rgba(32,18,12,.9)'; c.font = 'italic 700 50px Georgia, serif'; c.textAlign = 'center'; c.fillText(['Aa', 'Ab–Ac', 'Ad', 'Ae', 'Æ', 'Bo', 'Ca', '', 'Ey', 'Ma', 'Un', 'Zz'][n], lx + lw / 2 + (n % 5 === 2 ? 10 : 0), ly + 48); c.fillRect(lx + 30, ly + 61, lw - 66, 2.4); }
    for (const e of [-5, lw + 5]) { c.fillStyle = '#2a1c10'; c.beginPath(); c.arc(lx + e, ly + lh / 2, 4, 0, TAU); c.fill(); }
    // a pull with its two roses, on a plate worn bright where fingers go
    const cx = x + a / 2, cy = y + b * 0.7; smear(c, cx, cy + 16, 96, '8,5,3', 0.62); c.fillStyle = brass(0.72); c.beginPath(); c.moveTo(cx - 88, cy); c.quadraticCurveTo(cx - 66, cy - 30, cx - 42, cy - 15); c.quadraticCurveTo(cx - 20, cy - 34, cx, cy - 36); c.quadraticCurveTo(cx + 20, cy - 34, cx + 42, cy - 15); c.quadraticCurveTo(cx + 66, cy - 30, cx + 88, cy); c.quadraticCurveTo(cx + 62, cy + 26, cx + 40, cy + 12); c.quadraticCurveTo(cx, cy + 28, cx - 40, cy + 12); c.quadraticCurveTo(cx - 62, cy + 26, cx - 88, cy); c.fill();
    c.strokeStyle = brass(1.15); c.lineWidth = 3; c.stroke(); c.strokeStyle = 'rgba(12,7,4,.85)'; c.lineWidth = 15; c.beginPath(); c.arc(cx, cy + 5, 51, 0.12, PI - 0.12); c.stroke(); c.strokeStyle = brass(1.45); c.lineWidth = 9; c.beginPath(); c.arc(cx, cy, 51, 0.12, PI - 0.12); c.stroke();
    for (const s of [-51, 51]) { c.fillStyle = brass(1.4); c.beginPath(); c.arc(cx + s, cy, 10, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,232,180,.7)'; c.beginPath(); c.arc(cx + s - 3, cy - 3, 3.4, 0, TAU); c.fill(); }
  }
  for (let i = 0; i < 22000; i++) { c.fillStyle = R() < 0.65 ? `rgba(10,6,4,${R(0.05, 0.3)})` : `rgba(246,206,160,${R(0.03, 0.14)})`; c.fillRect(R(W), R(W), R(1, 3.4), R(1, 3.4)); }
  return c;
}
// Cast brass that is rubbed bright: broad changes of tone, a cloudy bloom, hairlines from the rag. No pits: the dirt lies in the corners of
// a model, and its own tones say where
function casting() {
  const W = 1024, c = paint(W), R = rng(1907); c.fillStyle = '#d9d2c0'; c.fillRect(0, 0, W, W);
  const wrap = (x, y, r, f) => { for (const u of [-W, 0, W]) for (const v of [-W, 0, W]) if (x + u + r > 0 && x + u - r < W && y + v + r > 0 && y + v - r < W) f(x + u, y + v); };
  for (let i = 0; i < 90; i++) { const x = R(W), y = R(W), r = R(110, 380), t = R(), col = t < 0.5 ? '112,80,46' : t < 0.62 ? '96,110,84' : '255,250,230', a = R(0.06, 0.17); wrap(x, y, r, (u, v) => smear(c, u, v, r, col, a)); }
  for (let i = 0; i < 420; i++) { const x = R(W), y = R(W), r = R(14, 60), col = R() < 0.5 ? '120,88,52' : '255,250,232', a = R(0.03, 0.1); wrap(x, y, r, (u, v) => smear(c, u, v, r, col, a)); }
  for (let i = 0; i < 520; i++) { const x = R(W), y = R(W), t = R(-0.5, 0.5) + (R() < 0.3 ? 1.5 : 0), l = R(20, 150); c.strokeStyle = R() < 0.5 ? `rgba(96,70,42,${R(0.04, 0.14)})` : `rgba(255,252,240,${R(0.05, 0.2)})`; c.lineWidth = R(0.6, 1.5); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + cos(t) * l * 0.5 + R(-8, 8), y + sin(t) * l * 0.5 + R(-8, 8), x + cos(t) * l, y + sin(t) * l); c.stroke(); }
  return c;
}
// Sixteen plates of cast type to walk on, four by four: letters stand up from the ground of the plate, worn smooth in the middle
function dies() {
  const W = 1024, n = 4, s = W / n, c = paint(W), R = rng(424), T = 'AREMSBZTÆKNGDLUO'; c.fillStyle = '#7d7568'; c.fillRect(0, 0, W, W);
  for (let i = 0; i < 260; i++) smear(c, R(W), R(W), R(10, 90), R() < 0.6 ? '40,36,34' : R() < 0.5 ? '150,96,60' : '220,208,184', R(0.06, 0.22));
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = i * s, y = j * s; c.strokeStyle = '#15110f'; c.lineWidth = 9; c.strokeRect(x, y, s, s); c.strokeStyle = 'rgba(206,176,122,.75)'; c.lineWidth = 5; c.strokeRect(x + 15, y + 15, s - 30, s - 30); c.strokeStyle = 'rgba(20,16,14,.8)'; c.lineWidth = 5; c.strokeRect(x + 21, y + 22, s - 40, s - 40);
    c.save(); c.translate(x + s / 2, y + s / 2 + 6); c.rotate((floor(R(4)) * PI) / 2 * (R() < 0.35 ? 1 : 0)); c.font = '700 150px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(12,10,9,.85)'; c.fillText(T[j * n + i], 5, 7); c.fillStyle = 'rgba(204,176,126,.94)'; c.fillText(T[j * n + i], 0, 0); c.restore();
    for (const u of [30, s - 30]) for (const v of [30, s - 30]) { c.fillStyle = '#1a1512'; c.beginPath(); c.arc(x + u, y + v, 8, 0, TAU); c.fill(); c.fillStyle = 'rgba(226,200,150,.8)'; c.beginPath(); c.arc(x + u - 1.5, y + v - 2, 4, 0, TAU); c.fill(); }
  }
  for (let i = 0; i < 26000; i++) { c.fillStyle = R() < 0.65 ? `rgba(16,12,10,${R(0.06, 0.32)})` : `rgba(250,232,196,${R(0.04, 0.2)})`; c.fillRect(R(W), R(W), R(1, 3.4), R(1, 3.4)); } return c;
}

/* ---------- materials of these two levels ---------- */
const smoothed = (m) => { Object.assign(m.defines, { GRAIN: '.1', BUMP: '.02' }); return m; }; // cast and rubbed, it has no grain like wood or hide
register('index-cards', () => laid('index-cards', cards(), 0, 1.25, { roughness: 0.7 }, { lift: 1.6, stain: 0.42, share: 1.1, cool: 0.3, more: CELLS(3, 4) })); // no two fronts of one tone, some cases darker than the next
// Whatever it mirrors, it shines in its own colour: where the hall behind the camera is red, three plates of one casting must not be three metals
const OWN_HUE = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <aomap_fragment>', '#include <aomap_fragment>\n { const vec3 Y=vec3(.3,.59,.11); vec3 hue=diffuseColor.rgb*vec3(.93,1.02,1.1)/max(.001,dot(diffuseColor.rgb,Y)); float d=dot(reflectedLight.directDiffuse,Y), l=dot(reflectedLight.directSpecular,Y), e=dot(reflectedLight.indirectSpecular,Y); reflectedLight.indirectSpecular=hue*e/(1.+3.*e); reflectedLight.directDiffuse=hue*d/(1.+9.*d); reflectedLight.directSpecular=hue*l/(1.+5.*l); }'); };
register('index-cast', () => smoothed(laid('index-cast', casting(), 3.9, 0.12, { roughness: 0.36, metalness: 0.84, envMapIntensity: 1.8 }, { lift: 2.3, stain: 0.3, share: 0.85, cool: 0.22, more: OWN_HUE })), { bevel: 0.035, worn: 1.5 });
register('index-dies', () => laid('index-dies', dies(), 0, 1.5, { roughness: 0.62, metalness: 0.5 }, { stain: 0.45, share: 1.2 }), { shadow: false });
export const CAST = (ink = INK.gilt) => ['index-cast', ink];
// on the bench of these two levels every drawer front shows our picture
export function ready(k) { if (!k.ours) { k.ours = true; const { lot } = k; k.lot = function (mat) { return lot.call(k, mat === 'drawers' ? 'index-cards' : mat); }; } return k; }
// every function of a level gets that bench
export const benched = (o) => Object.fromEntries(Object.entries(o).map(([key, f]) => [key, typeof f === 'function' ? (k, ...a) => f(ready(k), ...a) : f.after ? { after: (k, ...a) => f.after(ready(k), ...a) } : f]));

/* ---------- drawers ---------- */
// One front. V: local(). n: which of the twelve pictures. pull: a bail of brass bent out from its roses
export function front(k, V, x0, x1, y0, y1, z, n, { tone = 1, back = z - 0.12, pull = true, ink = INK.one } = {}) {
  const M = 3, N = 4, i = n % M, j = floor(n / M) % N, m = 0.01, uv = [i / M + m, j / N + m, (i + 1) / M - m, (j + 1) / N - m], L = ['index-cards', ink], g = [uv[0] + 0.12, uv[1] + 0.012, uv[0] + 0.17, uv[1] + 0.022];
  k.card([V(x0, y0, z), V(x1, y0, z), V(x1, y1, z), V(x0, y1, z)], uv, L, tone); k.card([V(x0, y1, z), V(x1, y1, z), V(x1, y1, back), V(x0, y1, back)], g, L, tone * 1.15); k.card([V(x0, y0, back), V(x1, y0, back), V(x1, y0, z), V(x0, y0, z)], g, L, tone * 0.5);
  k.card([V(x1, y0, z), V(x1, y0, back), V(x1, y1, back), V(x1, y1, z)], g, L, tone * 0.75); k.card([V(x0, y0, back), V(x0, y0, z), V(x0, y1, z), V(x0, y1, back)], g, L, tone * 0.75);
  if (pull) { const c = (x0 + x1) / 2, w = (x1 - x0) * 0.076, y = y0 + (y1 - y0) * 0.3; k.tube([-1, -0.8, 0, 0.8, 1].map((t) => V(c + t * w, y - w * 0.96 * sqrt(1 - t * t), z + 0.012 + 0.03 * (1 - t * t))), 0.011, B, { n: 4, cap: false }); }
}
// a card or a folder that stands in a drawer: its face, its back and its upper edge
const slip = (k, V, x, w, y, h, z, d, c) => { const q = (s, e, o) => V(x + s * w, y + e * h, z + o * d); k.polygon([q(-1, 0, 1), q(1, 0, 1), q(1, 1, 1), q(-1, 1, 1)], c, 0.92); k.polygon([q(-1, 1, 1), q(1, 1, 1), q(1, 1, -1), q(-1, 1, -1)], c, 1.25); k.polygon([q(1, 0, -1), q(-1, 0, -1), q(-1, 1, -1), q(1, 1, -1)], c, 0.7); };
// A drawer that somebody pulled out and did not push back: cards stand in it, a few half drawn, and one sheet hangs over its edge
export function pulled(k, p, a, x, y, w, h, out, seed = 0, spill = true) {
  const V = local(k, p, a), t = 0.022, h1 = h * 0.8, R = (i) => pick(seed, i, x); front(k, V, x - w / 2, x + w / 2, y, y + h, out, floor(R(1) * 12), { back: out - 0.03, tone: 1.05 });
  k.box(at(p, a, x, out / 2 - 0.02), w - 0.06, out, y + 0.02, t, OAK, a); for (const s of sides) k.box(at(p, a, x + s * (w / 2 - 0.035), out / 2 - 0.02), t, out, y + 0.02, h1, OAK, a); // tray and sides
  k.card([V(x - w / 2, y, 0.004), V(x + w / 2, y, 0.004), V(x + w / 2, y + h, 0.004), V(x - w / 2, y + h, 0.004)], [0.001, 0.001, 0.005, 0.005], ['index-cards', INK.one], 0.4); // the hole it came from
  const n = max(2, round(out / 0.12)); for (let i = 0; i < n; i++) { if (R(i + 9) < 0.16) continue; const z = 0.05 + ((out - 0.12) * i) / n, H = h1 * (0.86 + 0.42 * R(i + 20)); slip(k, V, x + 0.03 * (R(i) - 0.5), w / 2 - 0.06, y + 0.045, H, z, 0.03, ['paper', INK.cream.map((q) => q * (0.7 + 0.42 * R(i + 40)))]); }
  if (spill) { const q = (s, e) => { const u = e < 0.35 ? e / 0.35 : 1, d = max(0, e - 0.35); return V(x + (s - 0.3) * w * 0.46 + 0.05 * e, y + h + 0.025 + 0.012 * sin(e * 9 + s) - d * d * 0.42, out - 0.2 + u * 0.22 + 0.05 * sin(d * 5)); }; k.leaf(q, R(3) < 0.5 ? 'struck' : 'print', { n: 3, m: 6, seed: R(4) * 50, tone: 0.6 }); }
}
// a front of drawers with some of them left open, on any board the kit fills with files
export const contents = entire(function (k, p, a, w, y, h, kind = 'books', seed = 0) {
  KIT.contents(k, p, a, w, y, h, kind, seed); if (kind !== 'drawers' || k.layer === 'surrounds' || y > 4 || h < 2) return;
  const nx = max(1, round(w / (CASE / 3))), ny = max(1, round(h / (CASE / 4))), dx = w / nx, dy = h / ny, s0 = pick(p[0], p[1], seed) * 90, n = max(1, round(nx * min(ny, 8) * 0.03)); let last = -9;
  for (let i = 0; i < n; i++) { const u = floor(((i + pick(s0, i)) / n) * nx), v = 1 + floor(pick(i, s0, 3) * min(ny - 1, 5)); if (abs(u - last) < 2) continue; last = u; pulled(k, at(p, a, 0, 0.22), a, -w / 2 + (u + 0.5) * dx, y + v * dy + 0.02, dx - 0.04, dy - 0.04, 0.2 + 0.32 * pick(s0, i, 7), s0 + i, pick(i, s0) > 0.45); }
});

/* ---------- machines ---------- */
// A cast wheel with real teeth. It stands upright, its axle to the front. phase: the angle of one tooth, from +x towards the top
export function gear(k, p, a, y, r, teeth, d, c, { phase = 0, spokes = 6, hub = 0.2, z = 0 } = {}) {
  const V = local(k, p, a), N = teeth * 4, dep = min(0.16 * r, (r * TAU) / teeth * 0.34), rr = r - dep, ri = r * 0.76, P = (R, t, e) => V(cos(t) * R, y + sin(t) * R, z + e), out = [], inn = [];
  for (let i = 0; i < teeth; i++) for (const [f, R] of [[-0.29, rr], [-0.15, r], [0.15, r], [0.29, rr]]) { const t = phase + ((i + f) / teeth) * TAU; out.push([R, t]); inn.push([ri, t]); } const loop = (L, e) => [...L, L[0]].map(([R, t]) => P(R, t, e));
  k.sheet([loop(out, d / 2), loop(inn, d / 2)], c, {}); k.sheet([loop(inn, -d / 2), loop(out, -d / 2)], c, {}); k.sheet([loop(inn, d / 2), loop(inn, -d / 2)], c, {});
  for (let i = 0; i < N; i++) { const q = out[i], s = out[(i + 1) % N]; k.polygon([P(q[0], q[1], d / 2), P(q[0], q[1], -d / 2), P(s[0], s[1], -d / 2), P(s[0], s[1], d / 2)], c, i % 4 === 1 ? 1.45 : 0.9); }
  for (let i = 0; i < spokes; i++) { const t = phase + (i / spokes) * TAU; k.beam([0.12, 0.5, 0.8].map((q) => P(r * q, t, 0)), d * 0.55, r * 0.11, c, { up: [-sin(t) * cos(a), cos(t), -sin(t) * sin(a)], taper: (e) => 1.3 - 0.4 * sin(e * PI) }); }
  k.spindle(P(0, 0, -d * 0.8), P(0, 0, d * 0.8), [[0, 0], [r * hub, 0], [r * hub, 0.86], [r * hub * 0.82, 1], [r * hub * 0.4, 1], [r * hub * 0.4, 1.12], [0, 1.12]], c, { n: 14 });
}
// Gears that drive each other: [x, y, pitch radius, teeth], each meshing with the one before. They turn with the ratio of their teeth
export function train(k, p, a, y, list, d, speed, c, z = 0) {
  let v = speed, phase = 0; list.forEach(([x, e, r, n], i) => {
    if (i) { const [x0, e0, , n0] = list[i - 1], t = Math.atan2(e - e0, x - x0), g = ((t - phase) / TAU) * n0, off = g - floor(g); phase = t + PI + (PI + (off * TAU)) / n; v = -v * n0 / n; }
    const q = at(p, a, x, z); motion(k, q, y + e, a, 'spin', v, () => gear(k, q, a, y + e, r * 1.06, n, d, c[i % c.length], { phase, spokes: n > 20 ? 6 : 5 }));
  });
}
// A lattice jib of iron: it leaves p along the front of a, l long, with a sheave in its nose. Returns the place under the sheave
export const jib = entire(function (k, p, a, y, l, h = 1.1, w = 0.42) {
  const V = local(k, p, a), n = max(3, round(l / 0.85)), Y = (t, top) => y + (top ? h - (h - 0.5) * t : 0.14 * t); for (const s of sides) {
    k.bar3(V(s * w / 2, Y(0, 1), 0), V(s * w * 0.36, Y(1, 1), l), 0.1, 0.12, IRON); k.bar3(V(s * w / 2, Y(0, 0), 0), V(s * w * 0.36, Y(1, 0), l), 0.1, 0.12, IRON);
    for (let i = 0; i < n; i++) { const [t, u] = [i / n, (i + 1) / n], f = (e) => s * w * (0.5 - 0.14 * e); k.tube([V(f(t), Y(t, i % 2), l * t), V(f(u), Y(u, !(i % 2)), l * u)], 0.032, STEEL, { n: 4, cap: false }); }
  }
  for (let i = 1; i <= 2; i++) { const t = i / 2.6; k.box(at(p, a, 0, l * t), w, 0.1, Y(t, 1), 0.07, IRON, a); }
  const y1 = y + 0.34, A = V(-w * 0.42, y1, l + 0.06), Z = V(w * 0.42, y1, l + 0.06); k.spindle(A, Z, [[0, 0], [0.34, 0], [0.34, 0.12], [0.24, 0.3], [0.24, 0.7], [0.34, 0.88], [0.34, 1], [0, 1]], STEEL, { n: 18 }); k.spindle(V(-w * 0.62, y1, l + 0.06), V(w * 0.62, y1, l + 0.06), [[0, 0], [0.09, 0], [0.09, 1], [0, 1]], B, { n: 10 });
  k.box(p, w + 0.3, 0.24, y - 0.24, h + 0.5, IRON, a); return at(p, a, 0, l + 0.36);
});
// A crane on a footing of its own, out in the ink beside a floor: two riveted posts with braces between them, a lattice jib, its winch, and
// a sheet that was hauled up to dry and forgotten. p: where it stands, a: where the jib points, l: how far, page: [width, height] of the sheet
export const crane = entire(function (k, p, a, l, { H = 19, page = [4.6, 8.6], turn = 0, fire = 0 } = {}) {
  const V = local(k, p, a), RUST = ['iron', [0.24, 0.17, 0.12]], foot = -5.6, w = 0.95; k.slab(box2(p, 3.8, 2.6, a), foot - 1, 5.2, ['masonry', INK.masonry.map((v) => v * 0.7)], box2(p, 3.1, 1.9, a)); k.slab(box2(p, 3.3, 2.1, a), foot + 4.2, 0.4, ['stone', INK.stone.map((v) => v * 0.7)]);
  for (const s of sides) { const q = at(p, a, s * w); k.box(q, 0.34, 0.12, foot + 4.6, H - foot - 3.4, IRON, a); for (const z of [-0.3, 0.3]) k.box(at(q, a, 0, z), 0.46, 0.1, foot + 4.6, H - foot - 3.4, IRON, a); for (let y = 0.6; y < H; y += 1.5) k.rivet(V(s * w, y, 0.36), [sin(a) * -1, 0, cos(a)], 0.075, STEEL); }
  for (let i = 0, y = foot + 5.4; y < H - 1.6; i++, y += 2.9) { for (const s of sides) k.bar3(V(-s * w, y, 0), V(s * w, y + 2.9, 0), 0.1, 0.14, i % 2 ? RUST : IRON); k.box(p, 2 * w + 0.3, 0.3, y - 0.1, 0.22, IRON, a); }
  k.box(p, 2 * w + 0.9, 1.0, H - 0.1, 0.5, IRON, a); for (const s of sides) k.bar3(V(s * 0.5, H - 4.2, 0.2), V(s * 0.3, H + 0.3, 3.6), 0.2, 0.26, IRON); // knees
  const nose = jib(k, at(p, a, 0, 0.5), a, H, l, 1.7, 0.9), y = H * 0.62, r = 0.95, g = at(p, a, 0, 0.62); motion(k, g, y, a, 'spin', 0.05, () => gear(k, g, a, y, r, 26, 0.16, RUST, { spokes: 5 })); k.spindle(V(-w - 0.3, y + 1.45, 0.4), V(w + 0.3, y + 1.45, 0.4), [[0, 0], [0.42, 0], [0.42, 0.06], [0.28, 0.08], [0.31, 0.5], [0.28, 0.92], [0.42, 0.94], [0.42, 1], [0, 1]], STEEL, { n: 14 });
  slack(k, V(0.1, y + 1.7, 0.6), V(0.1, H + 0.3, l * 0.62), 1.3, STEEL, 0.44);
  if (fire) firepan(k, nose, H + 0.3, fire, 0.95, 1.6); else hook(k, nose, H + 0.3, H * 0.52); if (page) hung(k, at(p, a, 0, 0.5 + l * 0.52), a + E + turn, H + 0.15, H - 2.4 - page[1], page[0], page[1]);
});
// a slack chain between two points in space
export function slack(k, A, Z, sag, c = STEEL, s = 0.3) {
  const n = max(4, round(hypot(...sub(A, Z)) / (s * 0.8))), P = (t) => [A[0] + (Z[0] - A[0]) * t, A[1] + (Z[1] - A[1]) * t - 4 * sag * t * (1 - t), A[2] + (Z[2] - A[2]) * t];
  for (let i = 0; i < n; i++) { const u = P(i / n), v = P((i + 1) / n), d = unit(sub(v, u)), m = P((i + 0.5) / n), f = i % 2 ? [0, 1, 0] : unit([d[2], 0, -d[0]]), w = 0.055, l = hypot(...sub(v, u)) * 0.64, g = unit([f[1] * d[2] - f[2] * d[1], f[2] * d[0] - f[0] * d[2], f[0] * d[1] - f[1] * d[0]]); k.tube(Array.from({ length: 6 }, (_, j) => { const t = (j / 6) * TAU; return [0, 1, 2].map((e) => m[e] + d[e] * cos(t) * l + g[e] * sin(t) * w); }), 0.02, c, { n: 3, closed: true }); }
}
export const hook = entire(function (k, p, y1, y0, c = STEEL) {
  k.chain(p, y1, y0 + 0.9, c, 0.3, 0.024); const V = local(k, p, pick(...p) * 3); k.section(p, pick(...p) * 3, [[-0.15, k.y * 0 + y0 + 0.9], [0.15, y0 + 0.9], [0.2, y0 + 0.62], [0.09, y0 + 0.36], [-0.09, y0 + 0.36], [-0.2, y0 + 0.62]], 0.16, OLD);
  k.tube([[0, 0.38], [0, 0.22], [0.1, 0.12], [0.17, 0.0], [0.12, -0.13], [0, -0.18], [-0.12, -0.12], [-0.15, 0]].map(([x, y]) => V(x, y0 + y, 0)), (t) => 0.045 - 0.02 * t, STEEL, { n: 6 });
});
// A dish of fire on three chains, with a ring they meet in
export const firepan = entire(function (k, p, y1, y, r = 0.62, weight = 1.3) {
  const top = y + r * 2.3; if (y1 > top + 0.3) k.chain(p, y1, top + 0.08, STEEL, 0.32, 0.024); k.link([p[0], k.y + top, p[1]], [0, 1, 0], [1, 0, 0], 0.12, 0.1, 0.022, STEEL, 5);
  k.lathe(p, y, [[0, -0.34 * r], [0.1 * r, -0.3 * r], [0.16 * r, -0.2 * r], [0.5 * r, -0.12 * r], [0.86 * r, 0.12 * r], [r, 0.34 * r], [1.08 * r, 0.36 * r], [1.08 * r, 0.44 * r], [0.95 * r, 0.44 * r], [0.8 * r, 0.24 * r], [0, 0.2 * r]], OLD, { n: 18 });
  for (let i = 0; i < 3; i++) { const t = pick(...p) * 6 + (i * TAU) / 3, q = at(p, t, r * 1.03); k.tube([[q[0], k.y + y + 0.4 * r, q[1]], [p[0], k.y + top, p[1]]], 0.018, STEEL, { n: 4, cap: false }); k.box(q, 0.1, 0.1, y + 0.26 * r, 0.24 * r, B, t); }
  for (let i = 0; i < 9; i++) { const t = i * 2.4, q = at(p, t, r * 0.16 * sqrt(i)); k.lump([q[0], k.y + y + 0.27 * r, q[1]], [0.17 * r, 0.13 * r, 0.15 * r], i + p[0], i % 3 ? ['walnut', INK.black] : ['glow', [1.5, 0.34, 0.06]], { detail: 1, base: -0.9 }); }
  for (const [x, z, s] of [[0, 0, 0.62], [0.34, 0.16, 0.4], [-0.3, 0.22, 0.44], [0.06, -0.36, 0.36]]) k.flame([p[0] + x * r, p[1] + z * r], y + 0.38 * r, s * (0.4 + r * 0.7), x ? 0 : weight);
});
// Two candles on a bent arm. p stands on the face of a wall or a post, a looks away from it
export const sconce = entire(function (k, p, a, y, n = 2) {
  const V = local(k, p, a); k.slab(box2(at(p, a, 0, 0.02), 0.2, 0.05, a), y - 0.34, 0.62, OLD); k.lathe(at(p, a, 0, 0.05), y - 0.12, [[0, 0], [0.09, 0.02], [0.09, 0.08], [0, 0.1]], B, { n: 8 });
  for (let i = 0; i < n; i++) { const x = n === 1 ? 0 : (i - (n - 1) / 2) * 0.36, e = 0.08 * (i % 2); k.tube([[0, -0.06, 0.05], [x * 0.3, -0.24, 0.17], [x * 0.8, -0.22, 0.3], [x, -0.05 + e, 0.34]].map((q) => V(q[0], y + q[1], q[2])), 0.024, OLD, { n: 5 }); KIT.candle(k, at(p, a, x, 0.34), y - 0.04 + e, 0.34 + 0.1 * pick(x, y), 0.062); }
});

/* ---------- what lies about ---------- */
// Candles on the floor that have run together, in a skin of their own wax. n of them, no two of one height
export function candles(k, p, n = 6, seed = pick(...p) * 90, y = 0) {
  const R = (i, j = 0) => pick(seed, i, j), L = []; for (let i = 0; i < n; i++) { const t = i * 2.4 + R(i), d = 0.17 * sqrt(i) * (0.95 + 0.35 * R(i, 1)); L.push([cos(t) * d, sin(t) * d * 0.8, (i ? 0.14 + 0.32 * R(i, 2) : 0.52), 0.06 + 0.035 * R(i, 3)]); }
  const r = 0.16 + 0.12 * sqrt(n), m = 26, o = R(5) * 6; k.floor(Array.from({ length: m }, (_, i) => { const t = (i / m) * TAU; return polar(p, r * (1 + 0.16 * sin(t * 3 + o) + 0.1 * sin(t * 5 + o * 2) + 0.05 * sin(t * 9 + o * 3)), (i / m) * 360); }), y + 0.03, ['wax', INK.tallow.map((v) => v * 0.42)]);
  for (const [x, z, h, r] of L) { const q = at(p, R(77) * 6, x, z), s = pick(...q); // plain candles: hundreds of them stand in a level
    k.lathe(q, y + 0.012, [[r * 2.6, 0], [r * 1.5, r * 0.6], [r * 1.03, r * 1.8], [r * 1.03, h * 0.97], [0, h]], ['wax', INK.tallow], { n: 6, a: s * 6, tone: (t) => 0.66 + 0.8 * t * t }); if (s > 0.4) { const t = s * 40, u = at(q, t, 0, r * 1.02), Y = k.y + y; k.tube([[u[0], Y + h * 0.95, u[1]], [u[0], Y + h * (0.75 - 0.4 * s), u[1]]], (v) => r * (0.14 + 0.16 * v), ['wax', INK.tallow], { n: 4 }); } k.flame(q, y + h + 0.03, 0.2 + r * 1.5 + h * 0.05, 0.4); }
}
// Loose sheets blown together. They lie flat: nobody trips over them
export function litter(k, p, n = 5, r = 1.4, seed = pick(...p) * 70, y = 0.046) { for (let i = 0; i < n; i++) { const t = pick(seed, i) * TAU, d = r * sqrt(pick(i, seed)); k.lying([p[0] + cos(t) * d, p[1] + sin(t) * d], pick(seed, i, 2) * 7, y + i * 0.006, 0.4 + 0.26 * pick(i, 3, seed), i % 4 === 3 ? 'print' : i % 5 === 4 ? 'blank' : 'struck', seed + i); } }
// Books dropped on the floor, no higher than a boot, one of them open on its face
export function dropped(k, p, n = 4, seed = pick(...p) * 50, y = 0) {
  const R = (i, j = 0) => pick(seed, i, j), H = [C.oak, C.leather, C.iron]; let top = y + 0.012; for (let i = 0; i < n; i++) { const pile = i && R(i, 1) < 0.4 && top < 0.3, h = 0.09 + 0.07 * R(i, 2), q = at(p, i * 2.3 + R(0) * 6, pile ? 0.05 : 0.25 + 0.34 * i); if (!pile) top = y + 0.012; KIT.book(k, q, R(i, 4) * 7, top, 0.46 + 0.24 * R(i, 5), h, H[floor(R(i, 6) * 3)]); top += h; }
  litter(k, at(p, R(8) * 6, 0.7), 2 + round(n / 2), 0.9, seed + 5);
}
// A book lying open: its two leaves arch from the spine. y: what it lies on
export function folio(k, p, a, y, w = 1.1, tilt = 0) {
  const h = w * 0.68, V = local(k, p, a), Y = (z) => y + sin(tilt) * (h / 2 - z); for (const s of sides) { k.sheet([-0.5, 0.5].map((v) => [0, 0.5, 1].map((u) => V(s * u * w * 0.53, Y(v * h * 1.05) + 0.008, v * h * 1.05))), ['leather', INK.leather], { both: true }); for (const [e, kind] of [[0.05, 'print'], [0.1, s > 0 ? 'struck' : 'print']]) k.leaf((q, t) => { const u = s > 0 ? q : 1 - q; return V(s * u * w * 0.5, Y((t - 0.5) * h) + 0.012 + e * (0.35 + sqrt(max(0, u)) * 1.15 - u * 1.1), (t - 0.5) * h); }, kind, { n: 6, m: 2, seed: p[0] + s }); }
  k.lathe(at(p, a, 0, h * 0.62), y, [[0, 0]], B, { n: 3 });
}
// A line of proofs pegged up to dry, sagging between two hooks
export const proofs = entire(function (k, A, Z, sag = 1.1, n = 6, size = 1.15) {
  const P = (t) => [A[0] + (Z[0] - A[0]) * t, A[1] + (Z[1] - A[1]) * t - 4 * sag * t * (1 - t), A[2] + (Z[2] - A[2]) * t], a = Math.atan2(Z[2] - A[2], Z[0] - A[0]); k.tube(Array.from({ length: 13 }, (_, i) => P(i / 12)), 0.022, IRON, { n: 4, cap: false });
  for (let i = 0; i < n; i++) { const t = (i + 0.6 + 0.3 * (pick(i, A[0]) - 0.5)) / (n + 0.2), q = P(t), h = size * (1.3 + 0.35 * pick(i, A[2])), w = size * (0.82 + 0.2 * pick(i, 4)); KIT.page(k, [q[0], q[2]], a + 0.16 * (pick(i, 7) - 0.5), q[1] - k.y - h - 0.03, w, h, i % 4 === 2 ? 'print' : 'struck'); for (const s of sides) k.box([q[0] + cos(a) * s * w * 0.36, q[2] + sin(a) * s * w * 0.36], 0.05, 0.07, q[1] - k.y - 0.1, 0.14, OLD, a); }
});

/* ---------- things that block the way: each stands over a grey box of the same size ---------- */
const PROPS = {
  crate(k, p, a, w, d, h) { // slats on corner posts, packed with files
    k.box(p, w - 0.12, d - 0.12, 0.04, h * 0.72, DEEP, a); for (const s of sides) { for (const t of sides) k.box(at(p, a, s * (w / 2 - 0.06), t * (d / 2 - 0.06)), 0.12, 0.12, 0, h, OAK, a); for (let i = 0; i < 4; i++) { const y = 0.05 + (i * (h - 0.05)) / 4, H = h / 4 - 0.035; k.box(at(p, a, 0, s * (d / 2 - 0.02)), w + 0.02, 0.04, y, H, i % 2 ? NUT : OAK, a + 0.008 * (i - 1)); k.box(at(p, a, s * (w / 2 - 0.02)), 0.04, d + 0.02, y, H, i % 2 ? OAK : NUT, a); } }
    const n = max(3, round(w / 0.2)); for (let i = 0; i < n; i++) k.box(at(p, a, ((i + 0.5) / n - 0.5) * (w - 0.3), 0.05 * (pick(i, p[0]) - 0.5)), (w - 0.3) / n - 0.03, d * 0.72, h * 0.7, h * (0.16 + 0.22 * pick(i, p[1])), pick(i, w, p[0]) < 0.4 ? ['leather', INK.leather] : PAPER, a); strap(k, p, w, d, a, h * 0.44, 0.08, IRON, false);
  },
  bales(k, p, a, w, d, h) { const n = max(1, round(w / 1.1)); for (let i = 0; i < n; i++) KIT.stack(k, at(p, a, ((i + 0.5) / n - 0.5) * w, 0.06 * (i % 2)), a + 0.12 * (pick(i, p[0]) - 0.5), min(1.25, w / n), h * (0.62 + 0.38 * pick(i, p[1], 2)), true); },
  barrel(k, p, a, w, d, h) { const n = max(1, round(w / 0.95)), r = min(0.45, w / n / 2); for (let i = 0; i < n; i++) { const q = at(p, a, ((i + 0.5) / n - 0.5) * w, 0.12 * sin(i * 5)); k.lathe(q, 0, [[r * 0.8, 0], [r * 0.84, 0.04], [r, h * 0.35], [r, h * 0.62], [r * 0.84, h * 0.97], [r * 0.78, h], [r * 0.74, h - 0.05], [0, h - 0.05]], NUT, { n: 18, tone: (t, v) => 0.8 + 0.4 * pick(floor(v * 14), i) }); for (const [t, R] of [[0.12, 0.9], [0.3, 0.995], [0.68, 0.995], [0.86, 0.91]]) k.lathe(q, h * t, [[r * R, -0.035], [r * R + 0.025, -0.035], [r * R + 0.02, 0.035], [r * R, 0.035]], IRON, { n: 18 }); } },
  lectern(k, p, a, w, d) { // gothic, with a register open on its slope
    moulded(k, p, w, d, a, 0, [[0, 0], [0.12, 0], [0.18, -0.08]], DEEP); k.box(p, w * 0.7, d * 0.62, 0.16, 0.92, NUT, a); for (const f of [0, S]) for (const x of [-0.17, 0.17]) { k.box(at(p, a + f, x * w, d * 0.315), w * 0.24, 0.03, 0.3, 0.44, BLACK, a + f); k.sweep(at(p, a + f, x * w, d * 0.33), a + f, 0.74, w * 0.13, [[0, -0.02], [0, 0.03], [0.035, 0.03], [0.035, -0.02]], OAK, { n: 6 }); }
    moulded(k, p, w * 0.78, d * 0.7, a, 1.04, [[0, 0], [0.05, 0.05], [0.1, 0.05]], OAK); const V = local(k, p, a); k.bar3(V(0, 1.2, d * 0.46), V(0, 1.62, -d * 0.42), w, 0.06, NUT); k.box(at(p, a, 0, d * 0.47), w, 0.05, 1.2, 0.09, B, a);
    for (const s of sides) k.leaf((x, t) => { const u = s > 0 ? x : 1 - x; return V(s * u * w * 0.46, 1.66 - 0.36 * t + 0.09 * sqrt(u) - 0.09 * u, -d * 0.36 + d * 0.74 * t); }, s > 0 ? 'struck' : 'print', { n: 6, m: 3, seed: p[0] + s });
    for (const s of sides) k.tube([V(s * 0.08, 1.7, -d * 0.35), V(s * 0.1, 1.42, d * 0.3), V(s * 0.12, 1.05, d * 0.5)], 0.014, ['lacquer', INK.red], { n: 4 });
  },
  candelabrum(k, p, a, w, d, h) { // seven lights on an iron stem, three feet, its arms heavy with wax
    for (let i = 0; i < 3; i++) { const t = a + (i * TAU) / 3, V = local(k, p, t); k.tube([[0, 0.42], [0.1, 0.24], [0.26, 0.16], [0.36, 0.03], [0.44, 0.05]].map(([z, y]) => V(0, y, z)), (e) => 0.045 - 0.014 * e, IRON, { n: 6 }); }
    k.lathe(p, 0, [[0.05, 0.2], [0.06, 0.42], [0.035, 0.5], [0.03, h * 0.45], [0.075, h * 0.48], [0.03, h * 0.51], [0.03, h * 0.74], [0.09, h * 0.77], [0.035, h * 0.8]], IRON, { n: 10 }); const V = local(k, p, a);
    for (let i = -3; i <= 3; i++) { const x = i * 0.21, y = h - 0.09 * abs(i); if (i) k.tube([[0, h * 0.77], [x * 0.5, h * 0.7], [x * 0.95, h * 0.74], [x, y - 0.02]].map(([u, v]) => V(u, v, 0)), 0.02, IRON, { n: 5 }); KIT.candle(k, at(p, a, x), y, 0.3 + 0.12 * pick(i, p[0]), 0.052); }
  },
  steps(k, p, a, w, d, h) { // library steps on small wheels
    const V = local(k, p, a), n = max(3, round(h / 0.42)); for (const s of sides) { k.bar3(V(s * w * 0.46, 0.12, d * 0.46), V(s * w * 0.46, h, -d * 0.3), 0.07, 0.2, NUT); k.bar3(V(s * w * 0.46, 0.12, -d * 0.44), V(s * w * 0.46, h, -d * 0.36), 0.08, 0.09, NUT); k.tube([V(s * w * 0.46, h, -d * 0.36), V(s * w * 0.46, h + 0.72, -d * 0.36)], 0.028, B, { n: 6 }); for (const z of [-0.44, 0.46]) k.spindle(V(s * w * 0.46 - 0.03, 0.1, d * z), V(s * w * 0.46 + 0.03, 0.1, d * z), [[0, 0], [0.1, 0], [0.1, 1], [0, 1]], OLD, { n: 10 }); }
    for (let i = 1; i <= n; i++) k.box(at(p, a, 0, d * (0.46 - (0.76 * i) / n)), w * 0.94, 0.3, (h * i) / n - 0.05, 0.05, OAK, a); k.tube([V(-w * 0.46, h + 0.72, -d * 0.36), V(w * 0.46, h + 0.72, -d * 0.36)], 0.028, B, { n: 6 }); KIT.book(k, at(p, a, 0.1, -d * 0.28), a + 0.3, h, 0.5, 0.12, C.leather);
  },
  trolley(k, p, a, w, d, h) { // a filing trolley with a load it was never emptied of
    for (const s of sides) for (const t of sides) { k.box(at(p, a, s * (w / 2 - 0.08), t * (d / 2 - 0.08)), 0.08, 0.08, 0.14, h - 0.14, IRON, a); const q = at(p, a, s * (w / 2 - 0.16)), V = local(k, q, a); k.spindle(V(0, 0.15, t * (d / 2) - 0.04), V(0, 0.15, t * (d / 2) + 0.04), [[0, 0], [0.15, 0], [0.15, 1], [0, 1]], IRON, { n: 14 }); }
    for (const y of [0.24, h * 0.56, h - 0.05]) k.box(p, w, d, y, 0.06, NUT, a); for (const s of sides) k.box(at(p, a, 0, s * d / 2), w, 0.03, 0.3, 0.1, B, a); const n = round(w / 0.24); for (let i = 0; i < n; i++) { if (pick(i, p[0]) < 0.14) continue; KIT.book(k, at(p, a, ((i + 0.5) / n - 0.5) * (w - 0.2), 0), a + E + 0.1 * (pick(i, 2) - 0.5), 0.3, d * 0.8, h * 0.18, C.leather); }
    KIT.stack(k, at(p, a, -w * 0.22), a + 0.1, min(0.8, w * 0.45), 0.42, true, h * 0.56 + 0.06); KIT.stack(k, at(p, a, w * 0.24, 0.02), a - 0.14, min(0.7, w * 0.42), 0.5, false, h); k.lying(at(p, a, -w * 0.2), a + 0.3, h + 0.012, 0.5, 'struck'); inkwell(k, at(p, a, -w * 0.02, d * 0.2), h + 0.01, a);
  },
  chest(k, p, a, w, d, h) { // a low bank of drawers that serves as a counter
    k.box(p, w - 0.08, d - 0.1, 0.1, h - 0.2, DEEP, a); round4(k, p, w - 0.1, d - 0.1, a, 0, SKIRT, OAK, 0.7); k.box(p, w + 0.04, d + 0.04, h - 0.1, 0.1, NUT, a); for (const f of [0, S]) contents(k, at(p, a + f, 0, d / 2 - 0.24), a + f, w - 0.24, 0.34, h - 0.46, 'drawers', round(p[0]) + f); for (const s of sides) k.box(at(p, a, s * (w / 2 - 0.05), 0), 0.12, d - 0.02, 0.32, h - 0.42, OAK, a);
    folio(k, at(p, a, -w * 0.18, 0.05), a + 0.12, h, min(1, w * 0.36)); KIT.stack(k, at(p, a, w * 0.3, -0.04), a + 0.2, 0.62, 0.34, true, h); inkwell(k, at(p, a, w * 0.08, -d * 0.2), h, a); candles(k, at(p, a, w * 0.42, d * 0.16), 3, p[0], h);
  },
  winch(k, p, a, w, d, h) { // a brass drum of chain between two cheeks, with its great wheel outside
    const r = h * 0.42, y = h * 0.5, V = local(k, p, a); moulded(k, p, w, d, a, 0, [[0, 0], [0.16, 0], [0.22, -0.06]], IRON); for (const s of sides) { const x = s * w * 0.3; k.section(at(p, a, x), a + E, [[-d * 0.42, 0.2], [d * 0.42, 0.2], [d * 0.18, y + 0.2], [0.1, y + 0.36], [-0.1, y + 0.36], [-d * 0.18, y + 0.2]], 0.14, OLD); k.spindle(V(x - 0.13, y, 0), V(x + 0.13, y, 0), [[0, 0], [0.2, 0], [0.24, 0.3], [0.24, 0.7], [0.2, 1], [0, 1]], B, { n: 14 }); for (const z of [-0.3, 0.3]) k.rivet(V(x + s * 0.08, 0.42, z * d), [cos(a) * s, 0, sin(a) * s], 0.05, STEEL); }
    k.spindle(V(-w * 0.27, y, 0), V(w * 0.27, y, 0), [[0, 0], [r * 0.7, 0], [r * 0.7, 0.07], [r * 0.5, 0.09], [r * 0.5, 0.91], [r * 0.7, 0.93], [r * 0.7, 1], [0, 1]], B, { n: 22 }); for (let i = 0; i < 7; i++) k.spindle(V(-w * 0.2 + (i * w * 0.4) / 7, y, 0), V(-w * 0.2 + ((i + 0.9) * w * 0.4) / 7, y, 0), [[r * 0.5, 0], [r * 0.56, 0.25], [r * 0.56, 0.75], [r * 0.5, 1]], STEEL, { n: 14 });
    const q = at(p, a, w * 0.42); motion(k, q, y, a - E, 'spin', 0.12, () => gear(k, q, a - E, y, r, 30, 0.16, GILT, { spokes: 6 })); const u = at(p, a, w * 0.42, d * 0.34); void u;
  },
  press(k, p, a, w, d, h) { // an iron hand press, a struck sheet still on its bed
    const V = local(k, p, a), H = h - 0.5; moulded(k, p, w, d, a, 0, [[0, 0], [0.2, 0], [0.28, -0.08]], IRON);
    for (const s of sides) { const x = s * w * 0.33; k.section(at(p, a, x, -d * 0.12), a + E, [[-0.5, 0.25], [0.5, 0.25], [0.34, 0.9], [0.26, H * 0.62], [0.34, H], [-0.34, H], [-0.26, H * 0.62], [-0.34, 0.9]], 0.3, IRON); for (const y of [0.6, H - 0.3]) for (const z of [-0.18, 0.18]) k.rivet(V(x + s * 0.16, y, z - d * 0.12), [cos(a) * s, 0, sin(a) * s], 0.055, STEEL); }
    moulded(k, at(p, a, 0, -d * 0.12), w * 0.86, 0.72, a, H - 0.1, [[0, -0.05], [0.1, 0.02], [0.44, 0.02], [0.5, -0.06], [0.6, -0.12]], IRON); k.box(at(p, a, 0, -d * 0.12), w * 0.6, 0.6, H * 0.62, 0.22, IRON, a);
    k.spindle(V(0, h * 0.5, -d * 0.12), V(0, H + 0.62, -d * 0.12), [[0.16, 0], [0.16, 0.2], [0.11, 0.22], [0.13, 0.28], [0.11, 0.34], [0.13, 0.4], [0.11, 0.46], [0.13, 0.52], [0.11, 0.6], [0.12, 0.9], [0.17, 0.93], [0.17, 1], [0, 1]], STEEL, { n: 12 }); k.tube([V(-w * 0.62, H * 0.86, -d * 0.2), V(0, H * 0.84, -d * 0.12), V(w * 0.5, H * 0.86, d * 0.06)], 0.05, STEEL, { n: 7 });
    k.box(at(p, a, 0, -d * 0.12), w * 0.48, 0.9, h * 0.42, 0.16, STEEL, a); for (const s of sides) k.box(at(p, a, s * w * 0.2, d * 0.02), 0.12, d * 0.98, 0.94, 0.12, IRON, a); k.box(at(p, a, 0, d * 0.06), w * 0.5, d * 0.8, 1.06, 0.12, NUT, a); k.leaf((s, t) => V((s - 0.5) * w * 0.4, 1.2 + (t > 0.8 ? -((t - 0.8) ** 2) * 9 : 0), -d * 0.3 + d * 0.84 * t), 'struck', { n: 4, m: 9, seed: 2 });
    for (const s of sides) k.box(at(p, a, s * w * 0.2, d * 0.36), 0.16, 0.16, 0.2, 0.76, IRON, a); const q = at(p, a, w * 0.5, 0.1); motion(k, q, 1.3, a - E, 'spin', 0.1, () => gear(k, q, a - E, 1.3, 0.72, 26, 0.13, STEEL)); const o = at(p, a, w * 0.5, 0.1 - 0.98); motion(k, o, 1.3, a - E, 'spin', -0.26, () => gear(k, o, a - E, 1.3, 0.3, 10, 0.13, OLD, { phase: PI / 10, spokes: 4 }));
  },
};
export function prop(k, p, a, w, d, h, kind) { if (PROPS[kind]) k.whole(() => PROPS[kind](k, p, a, w, d, h)); }

// A pool of ink let into the floor: a kerb of dressed stone with a turned rail on it, and under it a shaft of old masonry down to the
// ink. The hole itself is cut by `openings` (see well() in catalogue.js); what blocks the way is the grey box round it
export const KERB = 0.46, DOWN = 1.75;
export function pool(k, p, a, w = 5, d = 4) {
  const y = 0.42, T = KERB, north = (f) => cos(f) < -0.9, BRICK = ['masonry', INK.masonry.map((v) => v * 0.8)], EDGE = ['stone', INK.stone.map((v) => v * 0.6)];
  for (let i = 0; i < 4; i++) {
    const f = a + i * E, W = i % 2 ? d : w, D = i % 2 ? w : d, n = max(2, round(W / 1.5)), run = W - (i % 2 ? 2 * T : 0), IW = W - 2 * T, wall = (x, out = 0) => at(p, f, x, D / 2 - T - out), V = local(k, at(p, f, 0, D / 2 - T), f + S);
    for (let j = 0; j < n; j++) { const u = pick(i, j, p[0]); k.box(at(p, f, ((j + 0.5) / n - 0.5) * run, D / 2 - T / 2), run / n - 0.018, T + 0.02 * u, 0, y - 0.02 * u, ['stone', INK.stone.map((v) => v * (0.8 + 0.36 * u))], f); }
    k.box(at(p, f, 0, D / 2 + 0.05), W + 0.2, 0.12, 0, 0.1, ['ashlar', INK.ashlar], f);
    // the wall under it, seen from inside (V looks into the pool): low arches that stand in the ink, and pipes that come out of the far wall
    k.box(wall(0, 0.09), IW, 0.18, -0.34, 0.2, EDGE, f); const m = max(1, round(IW / 1.9)), s = IW / m, r = s / 2 - 0.2, N = 7, arc = (j, o = 0) => { const c = (1 - j / N) * PI; return [cos(c) * (r + o), -1.35 + sin(c) * (0.78 + o)]; };
    for (let j = 0; j < m; j++) {
      const x = ((j + 0.5) / m - 0.5) * IW, face = (P, z, c, tone) => k.polygon(P.map(([g, e]) => V(x + g, e, z)), c, tone); face([[-r, -DOWN - 0.1], [r, -DOWN - 0.1], [r, -0.4], [-r, -0.4]], 0.015, ['masonry', INK.dark], 0.5);
      for (const g of sides) { const L = g < 0 ? -s / 2 : r, R = g < 0 ? -r : s / 2; face([[L, -DOWN - 0.1], [R, -DOWN - 0.1], [R, -0.3], [L, -0.3]], 0.16, BRICK, 0.9); }
      for (let e = 0; e < N; e++) { const P = arc(e), Q = arc(e + 1); face([P, Q, [Q[0], -0.3], [P[0], -0.3]], 0.16, BRICK, 1); face([arc(e + 0.05), arc(e + 0.95), arc(e + 0.95, 0.16), arc(e + 0.05, 0.16)], 0.18, EDGE, 0.9 + 0.8 * pick(e, j, i)); k.polygon([[P, 0], [Q, 0], [Q, 0.18], [P, 0.18]].map(([g, z]) => V(x + g[0], g[1], z)), BRICK, 0.6); }
      if (north(f) && (m < 3 ? !j : j % 2 === 0)) for (const e of [-0.2, 0.2]) { k.tube([[-0.86, 0], [-0.86, 0.26], [-0.92, 0.42], [-1.08, 0.5], [-DOWN - 0.1, 0.5]].map(([v, z]) => V(x + e, v, z)), 0.125, ['iron', INK.steel], { n: 8 }); const [c, , d] = V(x + e, 0, 0.5); k.lathe([c, d], -1.2, [[0.12, -0.05], [0.175, -0.05], [0.175, 0.05], [0.12, 0.05]], ['iron', INK.steel], { n: 8 }); }
    }
    const A = at(p, f, -W / 2 + 0.23, D / 2 - 0.23), Z = at(p, f, W / 2 - 0.23, D / 2 - 0.23), h = max(3, round((W - 0.7) / 0.42));
    k.box(A, 0.32, 0.32, y - 0.02, 0.86, NUT, a); moulded(k, A, 0.32, 0.32, a, y + 0.82, [[0, 0.02], [0.06, 0.06], [0.12, 0.05], [0.18, -0.06]], OAK); k.bar(A, Z, 0.16, y + 0.01, 0.07, OAK); k.bar(A, Z, 0.2, y + 0.68, 0.1, OAK);
    for (let j = 0; j < h; j++) k.lathe(lerp(A, Z, (j + 0.9) / (h + 0.8)), y + 0.08, [[0.05, 0], [0.028, 0.08], [0.056, 0.24], [0.045, 0.52], [0.03, 0.6]], NUT, { n: 5 });
  }
  // candles on a ledge just over the ink, that stand in it upside down
  for (const s of sides) { const q = at(p, a, s * (w / 2 - T - 0.42), -(d / 2 - T - 0.36)); k.box(q, 0.8, 0.7, -DOWN - 0.3, 0.72, EDGE, a); for (const [x, z, h] of [[-0.14, 0, 0.34], [0.1, -0.08, 0.5], [0.14, 0.13, 0.22]]) { const c = at(q, a, x, z); k.lathe(c, -DOWN + 0.42, [[0.11, 0], [0.065, 0.05], [0.06, h * 0.9], [0, h]], WAX, { n: 7, tone: (t) => 0.7 + 0.8 * t }); k.flame(c, -DOWN + 0.44 + h, 0.3, x > 0.12 ? 3 : 0, true); } }
}

// A torn sheet on its bar, two chains up to whatever it hangs from. y: its lower edge
export const hung = entire(function (k, p, a, hook, y, w, h, kind = 'struck') {
  KIT.page(k, p, a, y, w, h, kind); const V = local(k, p, a); k.spindle(V(-w / 2 - 0.3, y + h, 0), V(w / 2 + 0.3, y + h, 0), [[0, 0], [0.07, 0.01], [0.09, 0.025], [0.05, 0.04], [0.05, 0.96], [0.09, 0.975], [0.07, 0.99], [0, 1]], IRON, { n: 8 });
  for (const s of sides) { const q = at(p, a, s * w * 0.42); const c = min(hook, y + h + 3.4); k.chain(q, c, y + h + 0.06, STEEL, 0.36, 0.024); if (hook > c) k.tube([[q[0], k.y + c - 0.1, q[1]], [q[0], k.y + hook, q[1]]], 0.035, STEEL, { n: 4, cap: false }); k.box(q, 0.16, 0.14, y + h - 0.16, 0.24, OLD, a); }
});
// Lights and sheets on a front of the hall: a candle arm on every pier, a sheet before some of its bays
export function lights(k, p, a, n, span, y = 4.3, { from = 0, to = n, pages = [], h = 23, two = 2 } = {}) {
  for (let i = from; i <= to; i++) sconce(k, at(p, a, (i - n / 2) * span, 1.46), a, y, two); for (const i of pages) hung(k, at(p, a, (i + 0.5 - n / 2) * span, 2.2), a, h - 0.6, h * 0.45, span * 0.3, h * 0.4, 'struck');
}
// how deep the stone border of a room is (see deck in ground.js)
export const rim = (k) => { const p = k.part, P = p.outline, R = min(...P.map((q, i) => { const r = P[(i + 1) % P.length], a = angle(q, r); return abs((p.x - q[0]) * -sin(a) + (p.z - q[1]) * cos(a)); })); return p.kind === 'vault' ? 2.1 : min(5.2, max(2.4, R * 0.19)); };

/* ---------- floors ---------- */
export const clip = (P, lo, hi) => { for (const e of [0, 1]) for (const [v, s] of [[lo[e], 1], [hi[e], -1]]) { const Q = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length], a = (p[e] - v) * s, b = (q[e] - v) * s; if (a >= 0) Q.push(p); if ((a > 0) !== (b > 0) && a !== b) Q.push(lerp(p, q, a / (a - b))); }); P = Q.filter((p, i) => len(p, Q[(i + 1) % Q.length]) > 0.004); if (P.length < 3) return []; } return P; };
const span = (P) => [0, 1].map((e) => [min(...P.map((p) => p[e])), max(...P.map((p) => p[e]))]);
// Boards in squares, each across the next, as in the paintings of the arenas
export function parquet(k, P, s = 2.1, y = 0.006, ink = INK.plank, stone = 0) { const [X, Z] = span(P); for (let i = 0; X[0] + i * s < X[1]; i++) for (let j = 0; Z[0] + j * s < Z[1]; j++) { const Q = clip(P, [X[0] + i * s, Z[0] + j * s], [X[0] + (i + 1) * s, Z[0] + (j + 1) * s]); if (Q.length > 2) { const r = pick(i, j, X[0]), f = r < stone; k.floor(Q, y, f ? ['flag', INK.flag] : ['plank', ink], { turn: (i + j) % 2 === 0, tone: f ? 0.9 : 0.8 + 0.34 * pick(j, i, 5) }); } } }
export const ringed = (p, r, n = 48, from = 0) => Array.from({ length: n }, (_, i) => polar(p, r, from + (i / n) * 360));
// a flat ring sector as one plate with a picture on it
export function sector(k, p, r0, r1, a0, a1, y, uv, c, tone = 1) { const P = (r, a) => { const q = polar(p, r, a); return [q[0], k.y + y, q[1]]; }, n = 4; for (let i = 0; i < n; i++) { const t = a0 + ((a1 - a0) * i) / n, u = a0 + ((a1 - a0) * (i + 1)) / n, U = (e) => uv[0] + ((uv[2] - uv[0]) * e) / n; k.card([P(r0, t), P(r0, u), P(r1, u), P(r1, t)], [U(i), uv[1], U(i + 1), uv[3]], c, tone); } }
export { inset, cluster, round4, moulded, strap, inkwell, CORNICE, SKIRT, KIT, DARK, INK, C, E, S, sides, at, angle, lerp, len, box2, polar, motion, pick, TAU };
