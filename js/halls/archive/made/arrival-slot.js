// The admissions slot, 18 x 13 x 7 m: the hero of the first level, from its turnaround (sheet 04). A wall of dark stone in an iron frame,
// pigeonholes of scrolls under barred arches, and between them a brass mouth out of which one blank sheet has come.
// x runs across its front, z out of it: the wall itself stands at 2.5, its pilasters at 3.4, the roof hangs out to 5.
import { motion } from '../craft.js';
import { raw, face, rivets, frameOf, scroll, sconce, puddle, pipe, links, pick, TAU, INK, DARK, sides, E, m } from './arrival-parts.js';
import { vault as vaulting, cheek as closing, cove as curve } from './arrival-shapes.js';

const { min, max, sin, cos, sqrt, PI, round } = Math;
const WALL = 2.5, FRONT = 3.38, LIP = 5.05, CAP = 8.45, EAVE = 11.75, TOP = 13, X = [-8.4, -3.5, 3.5, 8.4], W = 1.16;
const I = DARK.strap, J = DARK.steel, B = m('brass', [0.47, 0.36, 0.2]), F = DARK.fine, S = m('arrival-rubble', [0.175, 0.167, 0.152]), D = m('stone', [0.2, 0.192, 0.176]), IRON = m('iron', [0.2, 0.186, 0.17]);

const SOOT = ['walnut', [0.012, 0.0095, 0.0075]];
const EDGE = { wall: WALL, lip: LIP, cap: CAP, eave: EAVE }, cove = (t, y0) => curve(EDGE, t, y0), vault = (k, f, x0, x1, r, y0) => vaulting(k, f, EDGE, x0, x1, r, y0, { wall: S, stone: D, iron: IRON }), cheek = (k, f, x, s) => closing(k, f, EDGE, x, s, S, face);

function pilaster(k, f, x) {
  const { V, q } = f, c = q(x, 0), a = f.a, d = FRONT - WALL, mid = (WALL + FRONT) / 2, P = (y) => q(x, y);
  void c; const block = (w, z1, y, h, col = IRON) => k.box(P((WALL - 0.3 + z1) / 2), w, z1 - WALL + 0.3, y, h, col, a);
  block(W + 0.24, FRONT + 0.1, 0, 0.34, D); block(W + 0.18, FRONT + 0.07, 0.34, 0.72); block(W + 0.06, FRONT + 0.02, 1.06, 0.14, J); // its foot
  block(W, FRONT - 0.12, 1.2, CAP - 2.16, m('iron', [0.13, 0.12, 0.112]));
  for (const s of sides) { raw(k, q(x + s * (W / 2 - 0.09), FRONT - 0.1), 0.18, 0.12, 1.3, CAP - 2.42, m('iron', [0.3, 0.275, 0.245]), a, 1.15); rivets(k, V(x + s * (W / 2 - 0.09), 1.5, FRONT - 0.035), V(x + s * (W / 2 - 0.09), CAP - 1.3, FRONT - 0.035), f.n, 0.036, J, 0.52); }
  for (const y of [1.3, 3.0, 5.42, CAP - 1.3]) raw(k, q(x, FRONT - 0.1), W - 0.3, 0.11, y, 0.18, m('iron', [0.3, 0.275, 0.245]), a, 1.1);
  // the boss: a lion worn faceless by hands
  const o = V(x, 4.36, FRONT - 0.13), out = (r, z) => [o[0] + f.n[0] * z, o[1], o[2] + f.n[2] * z, r]; k.spindle(out(0, 0), out(0, 0.24), [[0.3, 0], [0.3, 0.18], [0.24, 0.3], [0.17, 0.32], [0.21, 0.6], [0.13, 0.92], [0, 1]], F, { n: 14 }); for (let i = 0; i < 8; i++) { const t = (i / 8) * TAU; k.rivet(V(x + cos(t) * 0.245, 4.36 + sin(t) * 0.245, FRONT - 0.075), f.n, 0.03, B); }
  k.link(V(x, 4.2, FRONT + 0.06), [0, 1, 0], f.u, 0.15, 0.12, 0.022, B, 5);
  // capital, in five steps
  for (const [w, z, y, h, col] of [[0.1, 0.03, CAP - 0.98, 0.12, J], [0, -0.05, CAP - 0.86, 0.3, IRON], [0.12, 0.05, CAP - 0.56, 0.1, J], [0.22, 0.1, CAP - 0.46, 0.18, IRON], [0.32, 0.16, CAP - 0.28, 0.28, IRON]]) block(W + w, FRONT + z, y, h, col);
  rivets(k, V(x - 0.38, CAP - 0.71, FRONT - 0.045), V(x + 0.38, CAP - 0.71, FRONT - 0.045), f.n, 0.045, J, 0.38);
  // the bracket: two flanges and a web, sprung from the capital out to the eaves
  const n = 14, arm = (inn, w, h) => k.beam(Array.from({ length: n + 1 }, (_, i) => { const [z, y] = cove(i / n, CAP), t = (i / n) * PI / 2; return V(x, y + inn * sin(t), z + 0.86 - 0.86 * (i / n) - inn * cos(t)); }), h, w, IRON, { up: f.u });
  arm(0, 1.0, 0.13); arm(0.05, 0.62, 0.16); arm(0.36, 0.3, 0.6); arm(0.66, 0.74, 0.1);
  for (const s of sides) for (let i = 1; i < 9; i++) { const [z, y] = cove(i / 9, CAP), t = (i / 9) * PI / 2; k.rivet(V(x + s * 0.34, y - 0.075 * sin(t), z + 0.86 - 0.86 * (i / 9) + 0.07 * cos(t)), [f.n[0] * cos(t), -sin(t), f.n[2] * cos(t)], 0.042, J); }
  void mid; void d;
}
// the shoe of iron over each bracket, up on the eaves
function shoe(k, f, x) { const { V, q } = f, w = 1.34; k.box(q(x, LIP - 0.52), w, 1.4, EAVE - 0.12, TOP - EAVE + 0.24, IRON, f.a); raw(k, q(x, LIP + 0.18), w - 0.34, 0.03, EAVE + 0.1, TOP - EAVE - 0.22, IRON, f.a, 0.86); for (const s of sides) for (const y of [EAVE + 0.02, TOP - 0.02]) k.rivet(V(x + s * (w / 2 - 0.12), y, LIP + 0.18), f.n, 0.055, J); }

function lunette(k, f, x, r, y0) { // bars, and the dark that the machine is in
  const { V, q } = f; face(k, Array.from({ length: 15 }, (_, i) => { const t = PI * (i / 14); return V(x + cos(t) * r, y0 + sin(t) * r, WALL - 0.9); }).concat([V(x - r, CAP - 0.1, WALL - 0.9), V(x + r, CAP - 0.1, WALL - 0.9)]), f.n, ['iron', [0.012, 0.012, 0.014]]);
  k.sheet(Array.from({ length: 15 }, (_, i) => { const t = PI * (i / 14); return [V(x + cos(t) * r, y0 + sin(t) * r, WALL - 0.9), V(x + cos(t) * r, y0 + sin(t) * r, WALL)]; }), S, { tone: (t, u) => 0.25 + 0.6 * u });
  const n = round((2 * r) / 0.3); for (let i = 1; i < n; i++) { const u = -r + (2 * r * i) / n, top = y0 + sqrt(r * r - u * u); k.tube([V(x + u, CAP - 0.08, WALL - 0.12), V(x + u, top, WALL - 0.12)], 0.036, J, { n: 5, cap: false }); }
  k.sweep(q(x, WALL - 0.12), f.a, y0, r * 0.6, [[0, -0.05], [0, 0.05], [0.07, 0.05], [0.07, -0.05]], J, { n: 10 }); raw(k, q(x, WALL - 0.12), 2 * r, 0.1, y0 + 0.02, 0.08, J, f.a);
}
// Pigeonholes, really hollow, half of them with scrolls in
function holes(k, f, x0, x1, y0, y1) {
  const { V, q } = f, a = f.a, w = x1 - x0, h = y1 - y0, nx = 9, ny = 15, dx = w / nx, dy = h / ny, c = (x0 + x1) / 2, Z = WALL + 0.42, C = DARK.cap, back = WALL - 0.22;
  raw(k, q(c, back), w, 0.06, y0, h, ['walnut', [0.03, 0.02, 0.016]], a); for (let i = 0; i <= nx; i++) { const big = i % 3 === 0; raw(k, q(x0 + i * dx, (back + Z) / 2), big ? 0.085 : 0.045, Z - back + (big ? 0.05 : 0), y0, h, C, a, 0.85 + 0.25 * pick(i, x0)); } for (let j = 0; j <= ny; j++) raw(k, q(c, (back + Z) / 2 - 0.01), w, Z - back - 0.02, y0 + j * dy - 0.022, 0.044, C, a, 0.9 + 0.2 * pick(j, x1));
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const r = pick(i + 3, j, x0); if (r < 0.36) continue; const n = r < 0.62 ? 1 : r < 0.82 ? 2 : 3, R = min(dx, dy) * (n > 1 ? 0.19 : 0.23), X0 = x0 + i * dx, Y0 = y0 + j * dy + 0.024;
    if (r > 0.95) { for (let e = 0; e < 3; e++) raw(k, q(X0 + dx * 0.5, Z - 0.22 - 0.03 * e), dx * 0.76, 0.36, Y0 + e * 0.05, 0.042, ['paper', INK.cream.map((v) => v * (0.5 + 0.25 * e))], a + 0.05 * e); continue; }
    for (let e = 0; e < n; e++) { const u = X0 + dx * (n === 1 ? 0.3 + 0.4 * pick(i, j) : e < 2 ? 0.27 + 0.42 * e : 0.48), y = Y0 + R + (e === 2 ? R * 1.72 : 0), out = Z + 0.02 + 0.16 * pick(j, i, e) - 0.08; scroll(k, V(u, y, back + 0.08), V(u + 0.03 * (r - 0.6), y, out), R * (0.86 + 0.14 * pick(e, i)), i + j * 3 + e); }
  }
  for (const s of [x0 - 0.1, x1 + 0.1]) k.box(q(s, WALL + 0.24), 0.2, 0.6, y0 - 0.95, h + 1.05, DARK.post, a);
  // the cupboard under them
  k.box(q(c, WALL + 0.16), w, 0.56, 0.12, y0 - 0.14, DARK.deep, a); k.box(q(c, WALL + 0.24), w + 0.3, 0.62, y0 - 0.12, 0.13, DARK.post, a); k.box(q(c, WALL + 0.26), w + 0.3, 0.62, 0, 0.2, DARK.cap, a);
  for (const s of sides) { const u = c + s * w * 0.25; k.box(q(u, WALL + 0.45), w * 0.44, 0.05, 0.27, y0 - 0.48, DARK.post, a); k.box(q(u, WALL + 0.49), w * 0.36, 0.05, 0.36, y0 - 0.66, DARK.trim, a); k.rivet(V(u - s * w * 0.2, y0 * 0.52, WALL + 0.5), f.n, 0.045, B); }
}
// Brass: a moulded frame round the mouth, the throat behind it, and the bar the paper falls over
function mouth(k, f) {
  const { V, q } = f, a = f.a, Z = WALL, x1 = 2.86, y0 = 3.5, y1 = 5.98, ox = 2.24, oy0 = 4.36, oy1 = 5.32, P = (x0, x2, y, h, d, c = B, tone) => k.box(q((x0 + x2) / 2, Z + d / 2 - 0.06), x2 - x0, d + 0.12, y, h, c, a, tone);
  P(-x1, x1, oy1, y1 - oy1, 0.16); P(-x1, x1, y0, oy0 - y0, 0.12, F); for (const s of sides) P(min(s * ox, s * x1), max(s * ox, s * x1), y0 + 0.02, y1 - y0 - 0.04, 0.16);
  P(-x1 - 0.05, x1 + 0.05, y1 - 0.16, 0.2, 0.36); P(-x1 - 0.02, x1 + 0.02, y1 - 0.24, 0.09, 0.27, F); P(-ox - 0.12, ox + 0.12, oy1 - 0.02, 0.12, 0.3); for (const s of sides) { P(min(s * (x1 - 0.13), s * (x1 + 0.03)), max(s * (x1 - 0.13), s * (x1 + 0.03)), y0, y1 - y0, 0.24); P(min(s * ox, s * (ox + 0.1)), max(s * ox, s * (ox + 0.1)), oy0, oy1 - oy0, 0.24, F); }
  for (let i = 0; i < 7; i++) k.rivet(V(-2.55 + i * 0.85, oy1 + 0.27, Z + 0.17), f.n, 0.055, F); for (const s of sides) for (const y of [y0 + 0.2, 4.2, 5.1]) k.rivet(V(s * 2.56, y, Z + 0.17), f.n, 0.055, F);
  // the throat, bent up and back into the dark
  const T = [[Z, oy0], [Z - 0.7, oy0 + 0.1], [Z - 1.5, oy0 + 0.9]], U = [[Z, oy1], [Z - 0.35, oy1 + 0.1], [Z - 1.0, oy1 + 0.75]]; for (const L of [T, U]) for (const [i, c, t0] of [[0, F, 0.5], [1, SOOT, 1]]) k.sheet(L.slice(i, i + 2).map(([z, y]) => [V(-ox, y, z), V(ox, y, z)]), c, { both: true, tone: (t) => t0 * (1 - 0.8 * t) }); for (const s of sides) for (const [e, c, t0] of [[0, F, 0.45], [1, SOOT, 1]]) k.sheet([e, e + 1].map((i) => [V(s * ox, T[i][1], T[i][0]), V(s * ox, U[i][1], U[i][0])]), c, { both: true, tone: (t) => t0 * (1 - 0.8 * t) }); face(k, [V(-ox, T[2][1], T[2][0]), V(ox, T[2][1], T[2][0]), V(ox, U[2][1], U[2][0]), V(-ox, U[2][1], U[2][0])], f.n, SOOT, 0.3);
  // the sill, worn bright where every sheet has gone over it
  k.sheet(Array.from({ length: 7 }, (_, i) => { const t = (i / 6) * PI * 0.5; return [V(-ox, oy0 - 0.16 + 0.16 * cos(t) + 0.02, Z + 0.1 + 0.2 * sin(t)), V(ox, oy0 - 0.16 + 0.16 * cos(t) + 0.02, Z + 0.1 + 0.2 * sin(t))]; }), m('brass', 'gilt'), { flip: true });
  for (const s of sides) { k.box(q(s * 2.62, Z + 0.32), 0.16, 0.66, BAR[1] - 0.34, 0.5, F, a); k.beam([V(s * 2.62, BAR[1] - 0.9, Z + 0.12), V(s * 2.62, BAR[1] - 0.72, Z + 0.34), V(s * 2.62, BAR[1] - 0.3, Z + 0.5)], 0.13, 0.12, F); }
  k.spindle(V(-3.02, BAR[1], BAR[0]), V(3.02, BAR[1], BAR[0]), [[0, 0], [0.07, 0.002], [0.11, 0.01], [0.13, 0.02], [0.1, 0.032], [0.07, 0.036], [0.12, 0.042], [0.12, 0.052], [0.085, 0.056], [0.085, 0.09], [0.135, 0.098], [0.15, 0.104], [0.15, 0.896], [0.135, 0.902], [0.085, 0.91], [0.085, 0.944], [0.12, 0.948], [0.12, 0.958], [0.07, 0.964], [0.1, 0.968], [0.13, 0.98], [0.11, 0.99], [0.07, 0.998], [0, 1]], B, { n: 20 });
}
const BAR = [WALL + 0.66, 4.3]; // [out, up]
// The sheet, 4.12 m wide. It comes level out of the mouth, turns over the bar and hangs, its lower edge rolling forward again
function sheet(k, f) {
  const { V } = f, R = 0.165, path = [[WALL - 0.7, 4.62], [WALL - 0.1, 4.5], [WALL + 0.36, 4.475]]; for (let i = 0; i <= 6; i++) { const t = (i / 6) * 0.2; path.push([BAR[0] + 0.06 + R * sin(t), BAR[1] + R * cos(t)]); }
  let [z, y] = path.at(-1); for (let i = 1; i <= 17; i++) { const t = i / 17, a = 0.2 + 1.02 * sin(min(1, t * 1.35) * PI / 2) - 0.6 * max(0, t - 0.72) ** 1.4 * 3, d = 0.196; z += cos(a) * d; y -= sin(a) * d; path.push([z, y]); }
  const L = [0]; for (let i = 1; i < path.length; i++) L.push(L[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1])); const all = L.at(-1), n = 22, rows = path.map(([Z, Y], i) => Array.from({ length: n + 1 }, (_, j) => { const s = j / n, t = L[i] / all, free = max(0, t - 0.36) / 0.64, e = Math.abs(s - 0.5) * 2, wave = free * (0.09 * sin(s * 6.4 + 0.7) + 0.035 * sin(s * 15 + t * 5)), curl = free ** 2 * e ** 5 * 0.3; return V((s - 0.5) * 4.36 * (1 - 0.018 * free), Y + curl * 0.35, Z + wave * 0.8 + curl); }));
  k.sheet(rows, ['admissions-slip', [0.64, 0.585, 0.485]], { flip: false, uv: (i, j) => [0.001 + (j / n) * 0.998, 0.002 + (L[i] / all) * 0.996], tone: (t, s) => 1 + 0.06 * sin(s * 6.4 + 1.9) });
}
// A walk of iron bars over the ink, and the red rule let into it
function grate(k, f) {
  const { q, V } = f, a = f.a, z0 = 3.56, z1 = 6.36, w = 19.2, c = (z0 + z1) / 2, H = 0.05; k.floor([q(-w / 2, z0), q(w / 2, z0), q(w / 2, z1), q(-w / 2, z1)], 0.012, m('ink', 'ink'));
  for (const z of [z0, z1]) k.box(q(0, z), w + 0.3, 0.26, -0.05, H + 0.075, IRON, a); for (const x of [-w / 2, -3.5, 3.5, w / 2]) k.box(q(x, c), 0.3, z1 - z0 + 0.26, -0.05, H + 0.08, IRON, a);
  for (const [x0, x1] of [[-w / 2, -3.5], [-3.5, 3.5], [3.5, w / 2]]) { const n = round((x1 - x0) / 0.19); for (let i = 1; i < n; i++) raw(k, q(x0 + ((x1 - x0) * i) / n, c), 0.07, z1 - z0, 0.012, H - 0.012, J, a, 0.72 + 0.4 * pick(i, x0)); for (const z of [z0 + 0.72, z1 - 0.72]) raw(k, q((x0 + x1) / 2, z), x1 - x0, 0.09, 0.014, H - 0.006, J, a, 1.05); for (const x of [x0 + 0.02, x1 - 0.02]) for (const z of [z0, c, z1]) k.rivet(V(x, H + 0.03, z), [0, 1, 0], 0.045, J); }
  raw(k, q(0, z1 - 1.12), w - 0.3, 0.3, 0.012, H - 0.002, F, a); raw(k, q(0, z1 - 1.12), w - 0.3, 0.18, 0.012, H + 0.004, m('lacquer', 'red'), a);
}
// Behind it all: a store with an iron gallery, and the housing that the paper goes back into
function rear(k, f) {
  const { V, q } = f, a = f.a, z0 = -1.5, z1 = -3.42, n = [-f.n[0], 0, -f.n[2]], h = EAVE + 0.1;
  for (const s of sides) k.box(q(s * 8.62, (z0 + z1) / 2 + 0.05), 0.76, z0 - z1 + 0.1, 0, h, S, a); k.box(q(0, (z0 + z1) / 2), 18, z0 - z1 + 0.04, h, TOP - h - 0.12, D, a);
  for (const x of [-3.5, 3.5]) { k.box(q(x, z1 + 0.2), 0.36, 0.34, 0, h, IRON, a); for (const y of [0.02, 4.0, h - 0.5]) k.box(q(x, z1 + 0.2), 0.56, 0.5, y, 0.5, J, a); for (const y of [4.02, h]) for (const s of sides) k.beam(Array.from({ length: 7 }, (_, i) => { const t = (i / 6) * PI / 2; return V(x + s * (0.18 + 1.5 * (1 - cos(t))), y - 1.5 * (1 - sin(t)), z1 + 0.2); }), 0.14, 0.14, IRON, { up: n }); }
  k.box(q(0, (z0 + z1) / 2 + 0.05), 16.5, z0 - z1 + 0.1, 4.0, 0.16, DARK.deep, a); for (const y of [3.84, 4.18]) k.box(q(0, z1 + 0.1), 16.5, 0.16, y, 0.16, IRON, a); for (let i = 0; i <= 22; i++) raw(k, q(-8.2 + i * 0.745, z1 + 0.1), 0.05, 0.05, 4.3, 0.94, J, a); for (const y of [4.76, 5.22]) raw(k, q(0, z1 + 0.1), 16.5, 0.07, y, 0.07, J, a);
  // the housing: riveted plates, its top sloping to the wall, and its drain
  const P = [[-2.05, 4.5], [2.05, 4.5], [2.05, 6.3], [2.05, 7.2], [-2.05, 7.2], [-2.05, 6.3]], bz = z0 - 1.25; k.box(q(0, z0 - 0.62), 4.1, 1.28, 4.6, 1.9, m('iron', [0.24, 0.17, 0.13]), a); k.slab([q(-2.05, z0), q(2.05, z0), q(2.05, bz), q(-2.05, bz)], 6.5, 0.86, m('iron', [0.26, 0.18, 0.135]), [q(-2.05, z0), q(2.05, z0), q(2.05, z0 - 0.45), q(-2.05, z0 - 0.45)]); void P;
  for (const y of [4.72, 5.55, 6.38]) rivets(k, V(-1.9, y, bz - 0.01), V(1.9, y, bz - 0.01), n, 0.04, J, 0.42); for (const x of [-0.7, 0.7]) raw(k, q(x, bz - 0.01), 0.08, 0.05, 4.62, 1.86, J, a); raw(k, q(0, bz - 0.02), 4.2, 0.08, 6.42, 0.12, J, a);
  pipe(k, [V(-2.05, 5.6, z0 - 0.5), V(-2.5, 5.6, z0 - 0.5), V(-2.62, 5.4, z0 - 0.5), V(-2.62, 1.2, z0 - 0.5), V(-2.62, 0.9, z0 - 0.3)], 0.13, m('iron', [0.25, 0.17, 0.12]));
  for (const s of sides) { const c = q(s * 5.0, z0 - 0.1); k.card([V(s * 5 + 0.95, 4.2, z0 - 0.05), V(s * 5 - 0.95, 4.2, z0 - 0.05), V(s * 5 - 0.95, 8.2, z0 - 0.05), V(s * 5 + 0.95, 8.2, z0 - 0.05)], [0, 0, 0.92, 1.9], ['holes', INK.spine], 0.8); k.card([V(s * 5 + 0.95, 1, z0 - 0.05), V(s * 5 - 0.95, 1, z0 - 0.05), V(s * 5 - 0.95, 3.84, z0 - 0.05), V(s * 5 + 0.95, 3.84, z0 - 0.05)], [0, 0, 0.92, 1.35], ['holes', INK.spine], 0.8); for (const e of sides) raw(k, q(s * 5 + e * 1.02, z0 - 0.08), 0.16, 0.3, 0, 8.3, DARK.post, a); raw(k, q(s * 5, z0 - 0.08), 2, 0.24, 0, 1, DARK.deep, a); raw(k, q(s * 5, z0 - 0.08), 2.3, 0.34, 8.2, 0.2, DARK.cap, a); void c;
    for (const y of [0, 4.18]) door(k, f, s * 7.25, y, 1.3, 2.7, z0 - 0.02, n); }
  door(k, f, 0, 0, 2.3, 2.9, z0 - 0.02, n, true); for (const x of [2.2, 2.4]) k.tube([V(x, 0, z0 - 0.1), V(x, 2.2, z0 - 0.1)], 0.045, J, { n: 5 }); raw(k, q(2.3, z0 - 0.14), 0.7, 0.24, 2.1, 0.7, IRON, a);
}
function door(k, f, x, y, w, h, z, n, square = false) { const { V, q } = f, r = w / 2, top = square ? y + h : y + h - r, P = square ? [V(x - r, y, z), V(x + r, y, z), V(x + r, top, z), V(x - r, top, z)] : [V(x - r, y, z), ...Array.from({ length: 9 }, (_, i) => { const t = PI * (1 - i / 8); return V(x + cos(t) * r, top + sin(t) * r, z); }), V(x + r, y, z)]; face(k, P, n, ['iron', [0.012, 0.012, 0.014]]); for (let i = 1; i < 6; i++) { const u = -r + (w * i) / 6; raw(k, q(x + u, z - 0.08), 0.05, 0.05, y, square ? h : h - r + sqrt(r * r - u * u), J, f.a); } for (const e of [0.3, 0.68]) raw(k, q(x, z - 0.08), w, 0.05, y + h * e, 0.08, J, f.a); if (square) for (const s of sides) raw(k, q(x + s * (r + 0.1), z - 0.06), 0.24, 0.2, y, h + 0.2, D, f.a); }

export function slot(k, p) {
  const f = { ...frameOf(k, p, 0), a: 0 }, { V, q } = f;
  k.hero('admissions-slot', 0, () => {
    k.box(q(0, -0.45), 17.9, 1.9, 0, EAVE, S, 0); // the core of the wall, and its two ends
    for (const s of sides) { k.box(q(s * 8.62, 1.35), 0.66, 2.3, 0, EAVE, S, 0); k.box(q(s * 8.72, 1.35), 0.6, 2.36, 0, 0.6, D, 0); cheek(k, f, s * 8.4, s); cheek(k, f, s * 8.92, s); }
    // facing of the middle bay, cut out round the mouth
    for (const [x0, x1, y0, y1] of [[-2.96, 2.96, 0, 3.55], [-2.96, 2.96, 5.8, CAP - 0.6], [-2.96, -2.5, 3.55, 5.8], [2.5, 2.96, 3.55, 5.8]]) k.box(q((x0 + x1) / 2, WALL - 0.12), x1 - x0, 0.24, y0, y1 - y0, S, 0);
    face(k, Array.from({ length: 19 }, (_, i) => { const t = PI * (i / 18); return V(cos(t) * 2.72, 8.55 + sin(t) * 2.72, WALL - 0.42); }).concat([V(-2.72, CAP - 0.6, WALL - 0.42), V(2.72, CAP - 0.6, WALL - 0.42)]), f.n, S, 0.72); k.sheet(Array.from({ length: 19 }, (_, i) => { const t = PI * (i / 18); return [V(cos(t) * 2.72, 8.55 + sin(t) * 2.72, WALL - 0.42), V(cos(t) * 2.72, 8.55 + sin(t) * 2.72, WALL)]; }), D, { tone: () => 0.7 });
    k.box(q(0, WALL + 0.02), 5.9, 0.3, 0, 0.5, D, 0); k.box(q(0, WALL + 0.0), 5.9, 0.24, 0.5, 0.22, D, 0);
    vault(k, f, -3.5 + W / 2 - 0.05, 3.5 - W / 2 + 0.05, 2.72, 8.55); for (const s of sides) { const c = s * 5.95; vault(k, f, c - 1.92, c + 1.92, 1.72, 8.75); lunette(k, f, c, 1.72, 8.75); for (const e of sides) face(k, [V(c + e * 1.72, CAP - 0.1, WALL), V(c + e * 1.92, CAP - 0.1, WALL), V(c + e * 1.92, 8.8, WALL), V(c + e * 1.72, 8.8, WALL)], f.n, S); holes(k, f, c - 1.68, c + 1.68, 1.16, CAP - 0.72); }
    for (const s of sides) face(k, [V(s * 2.72, CAP - 0.1, WALL), V(s * 2.97, CAP - 0.1, WALL), V(s * 2.97, 8.6, WALL), V(s * 2.72, 8.6, WALL)], f.n, S);
    // the iron band the arches stand on
    k.box(q(0, WALL + 0.12), 16.8, 0.36, CAP - 0.6, 0.12, J, 0); k.box(q(0, WALL + 0.08), 16.8, 0.3, CAP - 0.48, 0.34, IRON, 0); k.box(q(0, WALL + 0.16), 16.8, 0.44, CAP - 0.14, 0.12, IRON, 0); for (const [x0, x1] of [[-7.6, -4.3], [-2.7, 2.7], [4.3, 7.6]]) rivets(k, V(x0, CAP - 0.31, WALL + 0.24), V(x1, CAP - 0.31, WALL + 0.24), f.n, 0.045, J, 0.66);
    for (const x of X) { pilaster(k, f, x); shoe(k, f, x); }
    // the eaves: a riveted girder, and one course of blocks on it
    k.box(q(0, LIP - 0.1), 17.6, 0.34, EAVE - 0.06, 0.16, J, 0); k.box(q(0, LIP - 0.16), 17.6, 0.22, EAVE + 0.1, 0.3, IRON, 0); k.box(q(0, LIP - 0.06), 17.6, 0.42, EAVE + 0.4, 0.12, IRON, 0); rivets(k, V(-8, EAVE + 0.25, LIP - 0.04), V(8, EAVE + 0.25, LIP - 0.04), f.n, 0.045, J, 0.8);
    for (let x = -8.7, i = 0; x < 8.7; i++) { const w = min(8.7 - x, 0.9 + 0.8 * pick(i, 4)); k.box(q(x + w / 2, LIP - 0.55 - 0.05 * pick(i, 2)), w - 0.03, 1.1, EAVE + 0.52, TOP - EAVE - 0.56 + 0.1 * pick(i, 7), D, 0.01 * (pick(i, 1) - 0.5)); x += w; }
    k.box(q(0, 0.7), 17.8, 7.9, EAVE + 0.12, TOP - EAVE - 0.3, D, 0); k.box(q(0, (LIP - 4.4) / 2), 16.4, LIP + 2.4, TOP - 0.3, 0.26, ['arrival-rubble', [0.25, 0.235, 0.205]], 0);
    for (const s of sides) for (let i = 0, z = -3.4; i < 5; i++) { const d = 1.45; k.box(q(s * 8.62, z + d / 2), 0.86, d - 0.03, TOP - 0.3, 0.34 + 0.06 * pick(i, s), D, 0); z += d; }
    mouth(k, f); grate(k, f); rear(k, f);
    // it breathes a little: something behind the wall is pulling at the other end
    motion(k, q(0, BAR[0]), BAR[1], E, 'swing', 0.62, () => { sheet(k, f); }, 0.4, 0.03);
  });
  // what the years have left on the grate
  for (const [x, z, r] of [[-5.3, 5.9, 0.42], [6.35, 5.8, 0.5], [5.2, 4.3, 0.36]]) puddle(k, q(x, z), 0.056, r, x); for (const x of [X[1], X[2]]) sconce(k, q(x, FRONT - 0.06), 0, 6.3, 3, 1.15); for (const x of [X[0], X[3]]) sconce(k, q(x, FRONT - 0.06), 0, 3.4, 2, 1);
  void links; void TAU;
}
