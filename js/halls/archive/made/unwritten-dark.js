// Three Signs, room by room: the dark library for the last time. The red line thins, one letter has gone from its row, and at the far door the white begins.
import { at, angle, len, sides, E } from '../craft.js';
import { INK } from './materials.js';
import { KIT } from './kit.js';
import { pick, TAU } from './bench.js';
import { inset } from './ground.js';
import { claim, clock, creep } from './unwritten-stuff.js';
import * as S from './unwritten-signs.js';
import * as L from './unwritten-linen.js';

const { sin, cos, max, min, abs, round, PI } = Math;
const FLAG = ['flag', INK.flag], PALE_FLAG = ['chalk', [0.5, 0.485, 0.45]], PARQUET = ['parquet', [0.52, 0.335, 0.215]], BRASS = ['brass', INK.brass], RED = ['lacquer', INK.red], STONE = ['stone', INK.pale], TYPES = ['types', [0.42, 0.33, 0.25]];
const line = (k, P, d0, d1, y, c, h = 0.012) => { const A = inset(P, d0), B = inset(P, d1); for (let i = 0; i < P.length; i++) { const j = (i + 1) % P.length; k.slab([A[i], A[j], B[j], B[i]], y, h, c); } };
const octagon = ([x, z], apothem) => Array.from({ length: 8 }, (_, i) => { const t = ((i + 0.5) * PI) / 4, r = apothem / cos(PI / 8); return [x + r * sin(t), z - r * cos(t)]; });
const quad = ([x, z], w, d, a = 0) => [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([u, v]) => at([x, z], a, u, v));
// the slab under a group of letter plates, framed in brass
const plates = (k, c, w, d, y = 0.012) => { const P = quad(c, w, d); k.floor(P, y, TYPES); line(k, P, -0.14, 0.02, y - 0.004, ['iron', INK.steel], 0.018); };
// limewash that comes in from one side. f(x, z): how much of it, 0 to 1
const limewash = (k, f, n = 22) => { const O = k.part.outline, r = 0.5, X = max(...O.map((q) => abs(q[0] - k.part.x))) - r, Z = max(...O.map((q) => abs(q[1] - k.part.z))) - r, P = k.part; creep(k, Array.from({ length: n + 1 }, (_, j) => Array.from({ length: n + 1 }, (_, i) => { const x = P.x - X + (2 * X * i) / n, z = P.z - Z + (2 * Z * j) / n; return [x, z, max(0, min(1, f(x, z)))]; })), 0.028); };
const loose = (k, c, r, n, kind, seed) => { for (let i = 0; i < n; i++) { const t = pick(i, seed) * TAU, q = r * (0.35 + 0.65 * pick(seed, i, 2)); k.lying([c[0] + cos(t) * q, c[1] + sin(t) * q], pick(i, 5) * 7, 0.044, 0.42 + 0.26 * pick(i, 7), kind, i); } };

const dress = {
  'clue-west-quay'(k) { // flags by the water, plates of old type where the presses stood
    const P = k.part.outline; k.floor(P, 0.01, FLAG); line(k, P, 2.0, 2.14, 0.004, BRASS); plates(k, [-206, -64], 9.2, 9.2); plates(k, [-185.6, -64], 9.2, 9.2); for (const s of sides) k.floor(quad([-196, -64 + s * 11], 30, 4.2), 0.013, ['plank', INK.plank]); loose(k, [-207, -56], 5, 8, 'struck', 2);
  },
  'register-wing'(k) { // names under every step
    plates(k, [-98, -112], 18.4, 13.8, 0.024); for (const x of [-120.4, -75.6]) k.floor(quad([x, -112], 4.4, 30), 0.012, FLAG); loose(k, [-101, -124], 7, 12, 'struck', 3); loose(k, [-84, -98], 6, 7, 'struck', 9);
  },
  'card-wing'(k) { const P = k.part.outline; k.floor(P, 0.008, ['plank', [0.27, 0.19, 0.135]], { turn: true }); line(k, P, 2.0, 2.14, 0.004, BRASS); for (const s of sides) k.floor(quad([-92, 46 + s * 9.8], 36, 3.4), 0.013, FLAG); loose(k, [-104, 45], 7, 14, 'blank', 5); loose(k, [-78, 34], 6, 8, 'blank', 6); },
  'blank-book-vault'(k) { // the first pale room, behind bare brackets
    const P = k.part.outline; k.floor(P, 0.01, PALE_FLAG); line(k, P, 1.6, 1.76, 0.004, ['brass', INK.bronze]); limewash(k, (x, z) => 0.3 + 0.045 * (z - 104) + 0.03 * abs(x + 92)); loose(k, [-92, 114], 9, 14, 'white', 4); L.drift(k, [-104.4, 120], -E, 5, 1.6, 26, { y: 0.03, rise: 0.4 }); L.drift(k, [-96, 122], 0, 6, 1.4, 24, { y: 0.03, rise: 0.4 });
  },
  'trident-hub'(k) { // three slots, a trident, point the three ways on
    const P = k.part.outline; k.floor(P, 0.01, FLAG); line(k, P, 2.0, 2.14, 0.004, BRASS); k.floor(quad([-2, -4], 30, 22), 0.014, ['plank', INK.plank]); line(k, quad([-2, -4], 30, 22), -0.02, 0.14, 0.006, BRASS, 0.014); for (const x of [-9, -2, 5]) S.channel(k, [x, x === -2 ? -6 : -4.6], E, x === -2 ? 12 : 9, 0.86); S.channel(k, [-2, 3.2], 0, 14.9, 0.86); loose(k, [-18, 8], 5, 8, 'struck', 8);
  },
  'lectern-octagon'(k) { // parquet inside stone inside ink: the court of the three signs
    const c = [112, 58], P = k.part.outline; k.floor(P, 0.008, FLAG); line(k, P, 1.9, 2.04, 0.004, BRASS); const O = octagon(c, 16.7); k.floor(O, 0.014, PARQUET); for (const [d0, d1, m] of [[-0.05, 0.07, BRASS], [0.16, 0.44, RED], [0.53, 0.65, BRASS], [1.15, 1.2, BRASS]]) line(k, O, d0, d1, 0.006, m, 0.014);
    const M = octagon(c, 6.3); k.floor(M, 0.018, STONE); for (const r of [6.3, 4.6, 4.42, 2.5, 1.2]) line(k, octagon(c, r), -0.035, 0.035, 0.01, BRASS, 0.014); for (let i = 0; i < 8; i++) { const t = ((i + 0.5) * PI) / 4, R = 1 / cos(PI / 8), q = (r) => [c[0] + r * R * sin(t), c[1] - r * R * cos(t)]; k.bar(q(1.2), q(6.3), 0.06, 0.01, 0.014, BRASS); }
    for (let i = 0; i < 8; i++) { const a = (i * PI) / 4, q = at(c, a, 0, -5.45); k.floor(quad(q, 1.5, 1.2, a), 0.021, ['types', [0.36, 0.34, 0.31]]); line(k, quad(q, 1.5, 1.2, a), -0.05, 0.02, 0.012, BRASS, 0.014); }
    loose(k, [112, 39], 4, 7, 'struck', 1); loose(k, [128, 62], 4, 6, 'blank', 2); loose(k, [96, 62], 4, 6, 'white', 3);
    let now = 0; k.c.watching?.push((game, dt) => { clock((now += dt || 0)); });
  },
  'veil-clue-exit'(k) { // boards, and the white coming over them from the far door
    const e = k.c.lay.plan.items.find((q) => q.type === 'exit'), o = [k.part.x, k.part.z], d = [e.x - o[0], e.y - o[1]], l = Math.hypot(...d); limewash(k, (x, z) => 0.42 + (0.72 * ((x - o[0]) * d[0] + (z - o[1]) * d[1])) / (l * l)); loose(k, [e.x - d[0] * 0.25, e.y - d[1] * 0.25], 8, 26, 'white', 5); loose(k, o, 12, 10, 'white', 7);
    const a = Math.atan2(-d[0], d[1]) + PI; L.drift(k, at(o, a, -8.4, -13.4), a, 6, 1.8, 34, { y: 0.03, rise: 0.4 }); L.drift(k, at(o, a, 8.8, -12.6), a, 5, 1.6, 26, { y: 0.03, rise: 0.36 });
  },
};
// The red line of the first landing: it narrows as it goes, breaks, and is drops at the end
function thin(k, id, from, turn) {
  const q = k.thresholds?.get(id); if (!q) return; const P = [from, [turn, from[1]], [turn, q[1]], q], all = P.slice(1).reduce((s, p, i) => s + len(P[i], p), 0); let run = 0;
  for (let i = 1; i < P.length; i++) { const l = len(P[i - 1], P[i]), a = angle(P[i - 1], P[i]), n = max(1, round(l / 0.55)); for (let j = 0; j < n; j++) { const t = (run + (j * l) / n) / all, w = 0.42 * (1 - t) ** 0.8 + 0.05, m = at(P[i - 1], a, ((j + 0.5) * l) / n, 0.03 * sin((run + j) * 1.7)); if (t < 0.55) for (const s of sides) k.box(at(m, a, 0, s * (w / 2 + 0.09)), l / n + 0.01, 0.05, 0.02, 0.022, ['brass', INK.bronze], a); if (pick(j, i, 6) < t * 0.75 - 0.1) { if (pick(j, i) > 0.5) k.lathe(m, 0.03, [[0, 0.008], [w * 0.6, 0.007], [w * 0.7, 0]], RED, { n: 10 }); continue; } k.box(m, l / n + 0.012, w, 0.022, 0.014, RED, a); } run += l; }
}
const roads = Object.fromEntries(['1', '2', '3', '4', '5', '6', '7', '8', '9', 'sec'].map((i) => ['p-a11-' + i, (k, b) => { claim(k); if (i !== '9' && i !== 'sec') return; const a = angle(b.A, b.C), l = b.s1 - b.s0, n = 26; for (let j = 0; j < n; j++) { const t = b.s0 + pick(j, 4) ** (i === '9' ? 0.6 : 1) * l, part = b.parts.find(([u, v]) => t >= u && t <= v); if (part && part[2] === part[3]) k.lying(at(b.A, a, t, (pick(j, 8) - 0.5) * 2 * (b.w - 0.6)), pick(j, 6) * 7, part[2] + 0.02, 0.5, 'white', j); } }]));
export const dark = {
  pieces: { lectern: S.lectern, letters: S.letters, slots: S.slots, pool: S.pool, page: S.page, heap: S.heap, thin, loom: L.loom, veil: L.veil, pier: (k, p, a, h, w, d, y, pale) => (pale ? L.pier : KIT.pier)(k, p, a, h, w, d, y, pale) },
  rooms: Object.fromEntries(Object.entries(dress).map(([id, draw]) => [id, (k) => { claim(k); draw(k); }])), roads, back: null,
};
