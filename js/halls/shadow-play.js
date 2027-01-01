// The Shadow Play: a theatre in the ruins of the choir. Benches that nobody sits on, the workshops behind the stage, and an open apse where three lamps
// of brass still throw a wood on a cloth of linen. Its plan and its fights are those of the approved grey level (cathedral/theatre.js).
import { T } from '../gfx.js';
import { box2, polar, rad } from './cathedral/blocks.js';
import { theatreRooms } from './cathedral/theatre.js';
import { candleRow } from './cathedral/carver.js';
import { adrift, clouds, distant, finished } from './cathedral/finished.js';
import { bracketLamp, glass, sheetOf, waxed } from './cathedral/ironwork.js';
import { beam, spot } from './cathedral/light.js';
import { surroundings, walk } from './cathedral/precinct.js';
import { rope, scaffold, sheave } from './cathedral/tackle.js';
import { runner } from './ground.js';
import { lampFloor } from './roundel.js';
import { spill } from './spill.js';
import { matte } from './waxworks/forge.js';
import { cluster, drip, glow, shelfOf, taper } from './vigil/candles.js';
import { model } from './vigil/distance.js';
import { SIDES, line, parapet } from './vigil/masonry.js';
import { brass, bronze, crate, iron, oak, pine, standard, steel, sun, tar } from './vigil/props.js';
import { INLAY } from './processional/building.js';
import { gear } from './processional/engines.js';
import { papers } from './processional/furnishings.js';
import { boulder } from './stone.js';
import { closeArea } from './pack.js';

const { PI, sin, cos, atan2, hypot, abs, max, min, round } = Math, H = PI / 2, TAU = PI * 2;
const look = { 'latecomers-landing': 'cool', 'empty-benches': 'cool', 'cutting-room': 'warm', 'lens-closet': 'warm', 'lamp-hoist': 'pale', 'stage-foot': 'cool', 'shadow-play': 'warm', 'behind-the-cloth': 'pale' };
const shade = [0.2, 0.135, 0.07], canvas = [0.5, 0.43, 0.32]; for (const c of [shade, canvas]) matte.add(c);
const stands = (k, list) => { for (const [x, z] of list) { k.stop(box2([x, z], 0.9, 0.9)); standard(k.q, x, z, k.y, true, x); } };

/* ---------- what a theatre has ---------- */
// a dead tree, sawn out of a board or thrown on a cloth. (x, z): its foot
const LIMBS = [[[[0, 0], [0.1, 0.8], [0.47, 1.63], [0.27, 2.59], [0.8, 3.37], [0.66, 4.4], [1.48, 5.37]], 0.34], [[[0.4, 1.56], [1.62, 2.4], [1.86, 3.1], [2.91, 3.88]], 0.17], [[[0.33, 2.52], [-0.54, 3.41], [-0.38, 4.02], [-0.79, 4.9]], 0.16], [[[0.72, 3.47], [1.55, 4.3], [2.22, 4.3], [2.8, 4.96]], 0.13], [[[1.67, 2.53], [2.62, 2.59], [3.41, 3.11]], 0.1], [[[0.67, 4.41], [0.08, 5.11], [0.24, 5.85]], 0.11], [[[-0.42, 3.5], [-1.3, 3.9], [-1.5, 4.6]], 0.08], [[[1.86, 3.1], [1.7, 3.9], [2.0, 4.3]], 0.07], [[[1.48, 5.37], [1.4, 5.9], [1.9, 6.3]], 0.07], [[[0, 0.1], [-0.6, 0]], 0.2], [[[0.1, 0.1], [0.75, 0]], 0.18]];
function tree(q, x, z, y, yaw, scale, mirror, colour, d = 0.06) { const F = q.M.child([x, y, z], yaw); for (const [P, w] of LIMBS) for (let j = 1; j < P.length; j++) { const f = 1 - (j - 1) / P.length, a = P[j - 1], b = P[j], l = hypot(b[0] - a[0], b[1] - a[1]), o = (0.1 * w) / l; F.beam([(a[0] - (b[0] - a[0]) * o) * scale * mirror, (a[1] - (b[1] - a[1]) * o) * scale + 0.02, 0], [(b[0] + (b[0] - a[0]) * o) * scale * mirror, (b[1] + (b[1] - a[1]) * o) * scale + 0.02, 0], w * scale * 2 * f, d, colour, min(0.02, d / 3)); } }
// A stage lamp of cast brass in a yoke, on a carved plinth. to: [x, y, z] it throws its light at
function projector(q, x, z, y, to, { plinth = true } = {}) {
  const { S, M, c } = q, yaw = atan2(to[0] - x, to[2] - z), block = (Y, w, h, d, t) => S.block(x, y + Y + h / 2, z, w, h, d, yaw, t, { b: 0.05 }); if (plinth) { block(0, 1.6, 0.2, 1.6, 0.5); block(0.2, 1.24, 0.54, 1.24, 0.62); block(0.74, 1.5, 0.17, 1.5, 0.74); for (let i = 0; i < 4; i++) { const a = yaw + i * H; S.block(x + sin(a) * 0.63, y + 0.47, z + cos(a) * 0.63, 0.86, 0.36, 0.05, a, 0.42, { b: 0.02 }); S.block(x + sin(a) * 0.66, y + 0.47, z + cos(a) * 0.66, 0.2, 0.2, 0.05, a, 0.72, { roll: PI / 4, b: 0.02 }); } }
  const F = M.child([x, y + (plinth ? 0.9 : 0), z], yaw), r = 0.42, Y = 0.92, up = -atan2(to[1] - y - 1.8, hypot(to[0] - x, to[2] - z)); F.lathe([0, 0, 0], [[0, 0], [0.56, 0], [0.58, 0.07], [0.46, 0.13], [0.36, 0.2], [0.2, 0.26], [0.2, 0.36], [0, 0.36]], brass, 26); for (let i = 0; i < 10; i++) F.lathe([sin(i * 0.628) * 0.5, 0.1, cos(i * 0.628) * 0.5], [[0, 0], [0.035, 0], [0.025, 0.03], [0, 0.035]], bronze, 6);
  for (const s of SIDES) { F.beam([s * 0.14, 0.28, 0], [s * 0.56, 0.52, 0], 0.13, 0.17, bronze, 0.02); F.beam([s * 0.56, 0.48, 0], [s * 0.54, Y + 0.08, 0], 0.09, 0.17, bronze, 0.02); F.rod([s * 0.4, Y, 0], [s * 0.68, Y, 0], 0.07, steel, 10); F.lathe([s * 0.62, Y, 0], [[0, 0], [0.15, 0], [0.15, 0.04], [0.06, 0.08], [0, 0.08]], brass, 16, [0, 0, -s * H]); } const W = F.child([0.78, Y - 0.32, 0.1], [0, H, 0]); gear(W, 0.17, { d: 0.05, spokes: 5, tone: bronze });
  const B = F.child([0, Y, 0], [up, 0, 0]), body = (z0, z1, R, col, n = 28) => B.rod([0, 0, z0], [0, 0, z1], R, col, n); body(-0.5, 0.5, r, brass); B.lathe([0, 0, -0.5], [[r, 0], [r * 0.92, 0.09], [r * 0.6, 0.2], [0, 0.25]], brass, 28, [-H, 0, 0]); for (const [z0, R, w] of [[-0.5, r + 0.03, 0.07], [-0.1, r + 0.02, 0.05], [0.36, r + 0.03, 0.06], [0.5, r + 0.07, 0.1]]) body(z0, z0 + w, R, bronze); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; B.lathe([cos(a) * (r + 0.03), sin(a) * (r + 0.03), 0.6], [[0, 0], [0.03, 0], [0.02, 0.025], [0, 0.03]], steel, 6, [H, 0, 0]); } B.box([0, r + 0.06, -0.06], [0.42, 0.2, 0.66], bronze, 0, 0.04); B.box([0, r + 0.18, -0.06], [0.3, 0.07, 0.54], brass, 0, 0.02); B.box([0, -r - 0.06, 0], [0.34, 0.16, 0.5], bronze, 0, 0.03);
  const lens = B.world([0, 0, 0.42]), out = B.world([0, 0, 1.2]); B.ring([0, 0, 0.62], 0.33, 0.05, brass, 0, 30, 8); S.add(new T.SphereGeometry(0.31, 20, 10, 0, TAU, 0, 0.9).rotateX(H), lens, { r: [up, yaw, 0, 'YXZ'], tone: [1.9, 1.5, 0.85], glow: true, jit: 0 }); c.w.halos.push([out[0], out[1], out[2], 2.4, 0xffd080]); glow(q, x, y + 1.2, z, 1.1, 5); beam(c, B.world([0, 0, 0.7]), to, { k: 0.85 });
}
// a flat of canvas on a frame of laths, with a tree on it. It faces the way yaw does
function flat(q, x, z, y, yaw, w, h, mirror) { const F = q.M.child([x, y, z], yaw); for (const s of SIDES) { F.beam([(s * w) / 2, 0, 0], [(s * w) / 2, h, 0], 0.16, 0.12, oak, 0.02); F.beam([(s * w) / 2, 0.1, -0.05], [(s * w) / 2, h * 0.55, -0.05], 0.07, 0.05, tar, 0.01); } for (const Y of [0.1, h * 0.5, h]) F.beam([-w / 2, Y, 0], [w / 2, Y, 0], 0.14, 0.1, oak, 0.02); sheetOf(q, x + sin(yaw) * 0.07, z + cos(yaw) * 0.07, y + 0.1, yaw, w - 0.1, h - 0.15, { colour: canvas, sag: 0.02, folds: 2, torn: 0.05, k: 0.35 }); const [a, , b] = F.world([-0.35 * mirror, 0, 0.17]); tree(q, a, b, y + 0.15, yaw, h / 7, mirror, shade, 0.03); }
// a bench of oak with what is needed to cut scenery: rolls, a saw, shears, pots, a lamp
function workbench(q, x, z, y, yaw, w, d, h) {
  const F = q.M.child([x, y, z], yaw), n = round(d / 0.32); for (let i = 0; i < n; i++) F.box([0, h - 0.05, ((i + 0.5) / n - 0.5) * d], [w + 0.05 * sin(i * 4), 0.1, d / n - 0.012], i % 2 ? oak : pine, 0, 0.012); for (const s of SIDES) { for (const v of SIDES) F.box([s * (w / 2 - 0.3), h / 2 - 0.05, v * (d / 2 - 0.2)], [0.2, h - 0.1, 0.2], oak, 0, 0.02); F.beam([(s * w) / 2 - s * 0.3, 0.3, -d / 2 + 0.2], [(s * w) / 2 - s * 0.3, 0.3, d / 2 - 0.2], 0.12, 0.1, tar, 0.02); } for (const v of SIDES) F.box([0, h - 0.2, v * (d / 2 - 0.14)], [w - 0.4, 0.2, 0.07], tar, 0, 0.01); F.box([0, 0.34, 0], [w - 0.6, 0.06, d - 0.5], pine, 0, 0.01); if (w > 5) for (const v of SIDES) F.box([0, h / 2 - 0.05, v * (d / 2 - 0.2)], [0.2, h - 0.1, 0.2], oak, 0, 0.02);
  for (let i = 0; i < 5; i++) F.rod([-w * 0.42 + i * 0.24, h + 0.11 + (i % 2) * 0.02, -d * 0.36], [-w * 0.42 + i * 0.24 + 0.05, h + 0.11 + (i % 2) * 0.02, d * 0.34], 0.11, i % 2 ? canvas : pine, 12); sheetOf(q, ...((v) => [v[0], v[2]])(F.world([w * 0.16, 0, d / 2 + 0.05])), y + 0.25, yaw, 1.5, h - 0.2, { colour: canvas, sag: 0, folds: 3, torn: 0.25, k: 0.6 }); tree(q, ...((v) => [v[0], v[2]])(F.world([0.1, 0, 0])), y + h + 0.02, yaw, 0.24, 1, shade, 0.05);
  for (const [u, v] of [[w * 0.36, -0.3], [w * 0.4, 0.05], [w * 0.31, -0.55]]) F.lathe([u, h, v], [[0, 0], [0.09, 0], [0.12, 0.16], [0.1, 0.17], [0.08, 0.05], [0, 0.05]], v < -0.4 ? brass : iron, 12); F.box([w * 0.22, h + 0.02, 0.2], [0.9, 0.025, 0.16], steel, 0.3, 0); F.box([w * 0.28, h + 0.05, 0.36], [0.24, 0.09, 0.14], oak, 0.3, 0.02); papers(q, F, [[-0.6, 0.3, h], [-0.2, -0.4, h], [0.9, 0.35, h]]); glass(q, F.world([w * 0.46, h + 0.59, d * 0.3]), 0.8); cluster(q, ...F.world([-w * 0.02, h, d * 0.28]), { r: 0.2, n: 5, k: 0.5, light: 1.4 }); for (const u of [-w * 0.3, w * 0.05]) crate(F.child([u, 0.65, 0], 0.1), 1.1, 0.5, 0.7);
}
// the table of the lens closet: an oval mirror, a prism, two lenses and a tall glass
function optics(q, x, z, y) {
  const { S, M } = q, F = M.child([x, y, z], H), h = 1.05, G = (u, Y, r, k = 1, w = 0) => { const E = F.child([u, h, -0.1], w); E.lathe([0, 0, 0], [[0, 0], [0.24 * k, 0], [0.25 * k, 0.05], [0.1 * k, 0.1], [0.05, 0.2], [0.09, Y * 0.3], [0.05, Y * 0.36], [0.05, Y - r], [0, Y - r]], brass, 16); E.ring([0, Y, 0], r, r * 0.09, brass, 0, 36, 7); E.ring([0, Y, 0], r * 0.88, r * 0.04, bronze, 0, 32, 5); const p = E.world([0, Y, 0]); S.add(new T.CylinderGeometry(r * 0.88, r * 0.88, 0.04, 30).rotateX(H), p, { r: [0, H + w, 0], tone: [0.62, 0.72, 0.78], glow: true, jit: 0.02 }); q.c.w.halos.push([...p, r * 2.4, 0x8a8068]); };
  q.S.part('table', () => {}); F.box([0, h - 0.06, 0], [4.2, 0.12, 1.5], oak, 0, 0.02); F.box([0, h - 0.24, 0], [3.9, 0.26, 1.3], tar, 0, 0.02); for (const s of [-1, 0, 1]) for (const v of SIDES) F.lathe([s * 1.85, 0, v * 0.58], [[0, 0], [0.09, 0], [0.1, 0.1], [0.06, 0.2], [0.1, 0.4], [0.07, 0.62], [0.11, 0.74], [0.11, 0.84], [0, 0.84]], oak, 12); for (const v of SIDES) F.box([0, 0.18, v * 0.58], [3.7, 0.09, 0.09], tar, 0, 0.01); for (const s of SIDES) { F.box([s * 0.95, h - 0.24, 0.66], [1.5, 0.18, 0.03], oak, 0, 0.01); F.ring([s * 0.95, h - 0.27, 0.7], 0.06, 0.012, brass, 0, 14, 5); }
  G(-1.45, 0.86, 0.5, 1.2, 0.35); G(-0.45, 0.62, 0.24, 0.8, -0.2); G(1.5, 0.95, 0.42, 1.1, -0.35); for (const [u, w] of [[0.25, 0.4], [0.8, 1.1]]) { F.lathe([u, h, 0], [[0, 0], [0.15, 0], [0.05, 0.1], [0.04, 0.4], [0.16, 0.44], [0, 0.45]], brass, 12); const p = F.world([u, h + 0.6, 0]); S.add(new T.CylinderGeometry(0.17, 0.17, 0.34, 3).rotateZ(H), p, { r: [0, w, 0], tone: [0.9, 1, 1.05], glow: true, jit: 0.1 }); } taper(q, ...F.world([1.05, h, 0.45]), 0.07, 0.4, { halo: true }); taper(q, ...F.world([-0.95, h, 0.5]), 0.06, 0.28, { halo: true }); papers(q, F, [[0.1, 0.5, h], [-0.2, 0.45, h]]); glow(q, x + 1, y + 1.6, z, 2.4, 8);
}

/* ---------- the rooms ---------- */
const O = [-86, 63], oval = (r, d) => [O[0] + (r + 6) * sin(rad(d)), O[1] - r * cos(rad(d))];
function benches(k, q, c, p) {
  const { S } = q; k.own = {
    // one row of a block of seats: a riser, the seat with its lip, and a back that is worn or gone
    bench(edge, a, b, r, row, h, gone) {
      const L = hypot(edge(r, a)[0] - edge(r, b)[0], edge(r, a)[1] - edge(r, b)[1]), n = max(3, round(L / 1.35)); for (let i = 0; i < n; i++) {
        const f = (t, R0) => edge(R0, a + (b - a) * t), P = f((i + 0.5) / n, r + 0.64), A = f(i / n, r + 0.64), B = f((i + 1) / n, r + 0.64), w = hypot(A[0] - B[0], A[1] - B[1]), yaw = atan2(P[0] - O[0], P[1] - O[1]), N = [sin(yaw), cos(yaw)], lost = gone && (i + row) % 3 !== 0;
        S.part('step', () => { const y = p.y, seat = h + 0.19; for (let Y = 0; Y < h - 0.02; Y += 0.72) S.block(P[0], y + Y + min(0.72, h - Y) / 2, P[1], w - 0.012, min(0.72, h - Y) - 0.01, 1.3, yaw, 0.42 * S.R(0.88, 1.1), { b: 0.03 }); if (lost) { if (S.R() < 0.6) S.block(P[0], y + h + 0.1, P[1], w * 0.6, 0.24, 0.7, yaw + S.R(-0.5, 0.5), 0.5, { roll: S.R(-0.1, 0.1), b: 0.06 }); return; } S.block(P[0] - N[0] * 0.06, y + h + 0.09, P[1] - N[1] * 0.06, w - 0.012, 0.2, 1.36, yaw, 0.66 * S.R(0.88, 1.12), { b: 0.045 }); if (S.R() < 0.86) S.block(P[0] + N[0] * 0.42, y + seat + 0.26, P[1] + N[1] * 0.42, w - 0.02, 0.54, 0.34, yaw, 0.56 * S.R(0.88, 1.12), { b: 0.05 }); });
        if (!lost && S.R() < 0.17) { const s = [P[0] - N[0] * 0.24, P[1] - N[1] * 0.24]; cluster(q, s[0], p.y + h + 0.19, s[1], { r: 0.3, n: 5, k: 0.7, deep: 0.7, yaw, light: 1 }); drip(q, P[0] - N[0] * 0.74, p.y + h + 0.19, P[1] - N[1] * 0.74, [-N[0], -N[1]], 0.95, { drop: 0.95, near: true, deep: 0.5 }); }
      }
    },
  }; theatreRooms['empty-benches'](k); lampFloor(c, O[0], p.y, O[1], 13, 'stage', 1.6);
  // a low wall between the benches and the floor, with candles along it
  for (const [s, e] of [[-109, -78], [-74, -48], [-17, 16], [21, 53], [57, 77], [112, 139]]) { const n = 2; for (let i = 0; i < n; i++) { const a = oval(20.0, s + ((e - s) * i) / n), b = oval(20.0, s + ((e - s) * (i + 1)) / n), m = [(a[0] + b[0]) / 2 - O[0], (a[1] + b[1]) / 2 - O[1]], l = hypot(...m), E = line(c, { x: a[0], y: a[1] }, { x: b[0], y: b[1] }, { x: m[0] / l, y: m[1] / l }, p.y); shelfOf(q, (u, v) => { const [x, z] = E.at(u, 0.9 - v); return [x, z]; }, p.y + 1.03, [-m[0] / l, -m[1] / l], E.L - 1, { v: 0, each: 2.6, k: 1.1, drop: 0.9, light: 1.1, wax: 0.9 }); }
    for (const d of [s, e]) { const w = oval(19.2, d); if (c.lay.shapeOf(...w)?.id === p.id && hypot(w[0] - O[0], w[1] - O[1]) > 20.7) stands(k, [w]); } }
}
function cutting(k, q, c, p) {
  k.skin = new Map([[0x687179, oak]]); let n = 0;
  k.own = {
    tree(P, a, y, scale, mirror) { if (scale === 1.15) tree(q, P[0], P[1], p.y + y, -a, scale, mirror, shade, 0.05); },
    flat([x, z]) { flat(q, x + 0.15, z, p.y, H, 5.5, 5.1, n++ % 2 ? 1 : -1); }, 'bench table': ([x, z]) => workbench(q, x, z, p.y, -0.04, 8.4, 2.15, 1.12),
  }; theatreRooms['cutting-room'](k); k.skin = undefined; const F = q.M.child([0, p.y, 0], 0);
  // ropes and lanterns from the working gallery, and what stands under it
  for (const [x, s] of [[-136, 1], [-94, -1]]) for (const [i, z] of [-50, -41, -33, -23].entries()) { const X = x + s * 1.6, Z = z + (x > -100 ? 2 : 0); if (i % 2) glass(q, [X, p.y + 5.9, Z], 1.2), F.rod([X, 6.7, Z], [X, 7.55, Z], 0.025, iron, 6), glow(q, X, p.y + 5.4, Z, 1.9, 8); else { sheave(F, [X, 7.1, Z], 0.24); rope(F, [X + 0.2, 7.1, Z], [X + 0.22, 3.4, Z]); rope(F, [X - 0.2, 7.1, Z], [X - 0.24, 4.6, Z]); F.lathe([X + 0.22, 2.9, Z], [[0, 0], [0.12, 0.03], [0.13, 0.42], [0.05, 0.52], [0, 0.56]], iron, 10); } }
  k.stop(box2([-92.6, -22], 2.2, 5.6)); scaffold(q, -92.9, -44, p.y, H, 6.4, 1.8); k.stop(box2([-92.9, -44], 1.9, 6.6));
  for (const [x, z, a] of [[-93, -24, 0.1], [-92.6, -22.2, 0.5], [-93.2, -20.4, -0.1]]) crate(F.child([x, 0.42, z], a), 1.1, 0.84, 0.9); for (let i = 0; i < 5; i++) F.rod([-91.9 + i * 0.2, 0, -25.2], [-92 + i * 0.16, 2.6 + (i % 3) * 0.3, -26.8], 0.1, i % 2 ? canvas : pine, 10);
  k.stop(box2([-112, -54.6], 2, 2)); projectorOnStool(q, -112, -54.6, p.y, [-100.5, p.y + 3.4, -57.2]); stands(k, [[-118.6, -53.6], [-101, -14.4], [-132.6, -19]]); runner(q.S, [-112, -13], [-114, -46], 4, p.y + 0.012, { tone: 0.62 }); papers(q, F, [[-121, -47.5], [-118.5, -48.6], [-124, -46.8], [-109, -52]]); c.mark('dust', -118, -46, 9); c.mark('dust', -100, -36, 8);
}
function projectorOnStool(q, x, z, y, to) { const F = q.M.child([x, y, z], 0.2); for (const [s, v] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { F.beam([s * 0.62, 0, v * 0.62], [s * 0.42, 1.2, v * 0.42], 0.13, 0.13, oak, 0.02); F.beam([s * 0.58, 0.25, v * 0.58], [-s * 0.47, 1.0, v * 0.47], 0.07, 0.05, tar, 0.01); } F.box([0, 1.24, 0], [1.2, 0.1, 1.2], oak, 0, 0.02); projector(q, x, z, y + 1.29, to, { plinth: false }); }
function stage(k, q, c, p) {
  const cloth = [34, -105]; k.own = {
    tree(P, a, y, scale, mirror) { tree(q, P[0], P[1] - 0.02, p.y + y, -a, scale, mirror, shade, 0.012); },
    projector(P, a, y, to) { projector(q, P[0], P[1], p.y + y, [to[0] + (P[0] - 34) * 0.35, p.y + 5.6, to[1] + 0.4]); },
    cloth(P, h) { sheetOf(q, P[0], P[1], p.y + 0.95, 0, 14.7, h - 1.1, { sag: 0.75, folds: 5, torn: 0.5, k: 0.7 }); for (const s of SIDES) for (const Y of [h - 0.2, h * 0.5, 1.3]) { const F = q.M.child([P[0], p.y, P[1]], 0); rope(F, [s * 7.3, Y, 0], [s * 7.55, Y + 0.05, 0]); } const F = q.M.child([P[0], p.y, P[1]], 0); rope(F, [-7.5, h + 0.1, 0], [7.5, h + 0.1, 0], { sag: 0.7, r: 0.035 }); },
    pedestal(f) { const { S } = q; for (const [Y, w, h, t] of [[0, 1.6, 0.2, 0.5], [0.2, 1.16, 0.7, 0.6], [0.9, 1.45, 0.18, 0.74]]) S.block(f[0], p.y + Y + h / 2, f[1], w, h, w, 0, t, { b: 0.05 }); cluster(q, f[0], p.y + 1.08, f[1], { r: 0.55, n: 11, k: 1.3, light: 2 }); for (const s of SIDES) drip(q, f[0] + s * 0.72, p.y + 1.08, f[1], [s, 0], 1.2, { drop: 0.95, near: true }); },
    rail(P) { k.stop(box2(P, 24, 1.1)); parapet(q, line(c, { x: P[0] - 12, y: P[1] }, { x: P[0] + 12, y: P[1] }, { x: 0, y: 1 }, p.y), { v: 0.1, wax: 0.95, gone: 0.05, tone: 0.62 }); },
  }; theatreRooms['shadow-play'](k); const y = p.y; k.layer = 'structure';
  // the light on the cloth, and what it gives back to the floor
  spot(c, [34, y + 5.4, cloth[1] + 0.5], [0, 1], 19, 12, { k: 0.5 }); spot(c, [34, y + 5.2, cloth[1] + 0.6], [0, 1], 8, 7, { k: 0.2, colour: 0xfff0c8 });
  // the shadow that is acted there tonight: somebody in a long coat holds up a lantern among the trees, as large as a house
  if (!c.w.fit) { const F = q.M.child([34, y + 1.15, cloth[1] + 0.72], 0), b = (a, e, w) => F.beam([...a, 0], [...e, 0], w, 0.03, shade, 0.005); b([-0.15, 0], [-0.1, 3.3], 1.5); b([-0.85, 0], [-0.35, 3.2], 0.8); b([0.6, 0], [0.15, 3.2], 0.8); b([-0.1, 3.1], [-0.1, 3.75], 1.05); b([-0.1, 3.6], [-0.08, 4.5], 0.62); b([-0.5, 4.42], [0.36, 4.46], 0.16); b([-0.08, 4.4], [0.02, 5.2], 0.44); b([0.25, 3.5], [1.35, 4.05], 0.34); b([1.3, 4], [2.0, 5.2], 0.28); b([2, 5.1], [2, 4.6], 0.05); b([1.72, 4.55], [2.28, 4.55], 0.1); b([1.8, 4.5], [1.8, 3.75], 0.07); b([2.2, 4.5], [2.2, 3.75], 0.07); b([2, 4.5], [2, 3.8], 0.05); b([1.68, 3.72], [2.32, 3.72], 0.12); b([-0.4, 3.4], [-1.15, 2.2], 0.3); b([-1.15, 2.3], [-1.35, 0], 0.1); }
  spill(c.w, 34, y, cloth[1] + 7, 15, { size: [6, 0], colour: 0xffc880, power: 0.45 }); for (const x of [28, 34, 40]) c.w.lamps.push([x, y + 3.6, -101.5, 3, y, 0xffd9a0, 15]); c.w.halos.push([34, y + 5.6, -104, 9, 0x4a3818]);
  lampFloor(c, 34, y, -84, 11.5, 'shade', 1.6); for (const s of SIDES) { for (const [u, v, n] of [[7.4, 2.6, 9], [4.6, 3.2, 7], [9.6, 0.4, 8]]) cluster(q, 34 + s * u, y, cloth[1] + 1.4 + v, { r: 0.5, n, k: 1.1, light: 1.4 }); for (let i = 0; i < 4; i++) drip(q, 34 + s * (1.4 + i * 1.65), y + 0.7, cloth[1] + 1.25, [0, 1], 1.1, { drop: 0.6, near: true, deep: 0.5, crest: true }); }
  // the ribs of the apse: lamps, wax and altars of candles between them
  for (let i = 0; i < 7; i++) { const d = i * 30 - 90, P = polar([34, -96], 15, d), n = [-sin(rad(d)), cos(rad(d))]; if (abs(d) < 80) waxed(q, P[0] + n[0] * 1.1, P[1] + n[1] * 1.1, y, y + 18.2, n, 2, { fall: 3, burn: i !== 3 }); bracketLamp(q, P[0] + n[0] * 0.95, y + 7.2, P[1] + n[1] * 0.95, n, 1.35, { light: 1.8 }); }
  stands(k, [[24.6, -98.6], [43.4, -98.6], [18, -100], [50, -100]]); for (const s of SIDES) { candleRow(k, [34 + s * 13.5, -58], [34 + s * 13.5, -70]); candleRow(k, [34 + s * 30, -72], [34 + s * 30, -90]); }
}

const rooms = {
  'latecomers-landing'(k, q, c, p) { k.own = { projector(P, a, y, to) { projector(q, P[0], P[1], p.y + y, [to[0], p.y + 1.4, to[1]]); } }; theatreRooms['latecomers-landing'](k); c.mark('rose', -148, 128, 8); stands(k, [[-160, 131], [-139, 137.4]]); },
  'empty-benches': benches, 'cutting-room': cutting, 'shadow-play': stage,
  'lens-closet'(k, q, c, p) { k.own = { optics: ([x, z]) => { k.stop(box2([x, z], 1.7, 4.4)); optics(q, x, z, p.y); } }; theatreRooms['lens-closet'](k); sun(q, -184, -36, p.y, 4, 12, { bed: true, inks: INLAY }); for (const d of [30, 150, 210, 330]) { const [x, z] = polar([-184, -36], 8.4, d); cluster(q, x, p.y, z, { r: 0.6, n: 9, k: 1, light: 1.2 }); } },
  'lamp-hoist'(k, q, c, p) { k.skin = new Map([[0x687179, oak], [0x9ca1a6, oak]]); theatreRooms['lamp-hoist'](k); k.skin = undefined; sun(q, 12, 62, p.y, 5.3, 12, { bed: true, inks: INLAY }); k.stop(box2([-4.7, 57.6], 1.9, 6)); scaffold(q, -4.7, 57.6, p.y, H, 5.4, 1.7, { ladder: -1 }); stands(k, [[23.2, 51], [3.4, 77.6]]); },
  'stage-foot'(k, q, c, p) { theatreRooms['stage-foot'](k); sun(q, -26, -30, p.y, 4.6, 12, { bed: true, inks: INLAY }); stands(k, [[-30, -41], [-33.6, -21]]); },
  'behind-the-cloth'(k, q, c, p) { theatreRooms['behind-the-cloth'](k); k.stop(box2([93.4, -143.4], 1.6, 1.6)); const F = q.M.child([93.4, p.y, -143.4], 0.4); crate(F.child([0, 0.5, 0], 0), 1.2, 1, 1.1); crate(F.child([0.1, 1.35, 0], 0.4), 0.8, 0.7, 0.8); sun(q, 84, -152, p.y, 5, 12, { bed: true, inks: INLAY }); for (const x of [75.4, 92.6]) for (const z of [-148.6, -153.8]) cluster(q, x, p.y, z, { r: 0.55, n: 9, k: 1, light: 1.4 }); },
};
const ADRIFT = [[-190, 90, -8, 12, 12], [-150, 60, -8, 11, 11], [-30, 110, -8, 12, 12], [-150, -80, -6, 12, 13], [-60, -80, -8, 11, 12], [-40, -110, -5, 12, 13], [100, -60, -6, 12, 12], [70, 20, -8, 12, 12], [-60, 10, -12, 9, 10], [120, -110, 0, 13, 13], [40, -160, -3, 12, 13]];
function beyond(c) {
  // the Candle Tower, from behind
  const [x, z] = [-76, 150], y = -12, k = 2.4, id = 'candle tower rock', { S } = c.area(id); S.part('adrift', () => { boulder(S, [x, y - 8.2, z], [31, 13, 28], 47, [0.27, 0.28, 0.32], { detail: 9 }); }); model(c, 'lampTower', x, y - 0.6, z, PI, k, 9); c.w.halos.push([x, y + 27 * k, z, 26, 0x7a431c]); c.far.push([x, z, 34]); closeArea(c, id);
  for (const [name, pts, pattern, opt] of surroundings(c)) distant(c, name, (far) => walk(far, pts, pattern, opt)); adrift(c, ADRIFT, [-20, 0]);
  clouds(c, [[-148, 100, 130], [-100, 100, 130], [-86, 20, 130], [-120, -80, 140], [-190, -10, 120], [10, 40, 130], [-20, -50, 120], [34, -40, 120], [34, -130, 140], [84, -180, 130], [90, -110, 130], [-60, -30, 110], [60, 20, 130]], { x: -40, z0: 200, z1: -260, tint: [0x6c7c9c, 0x7a89a8], near: 0x8092b0, haze: 0x5a6a88, high: [[-160, -240, 20, 170], [20, -290, 30, 170], [190, -240, 16, 150], [-260, -60, 20, 150]] });
}
export const { fitPlan, view, workshop, room, road, beyond: around } = finished({ rooms, look, beyond, tone: { expo: 1.12, sat: 0.98 } });
export { around as beyond, look };
