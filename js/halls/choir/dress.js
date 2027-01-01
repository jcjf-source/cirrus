// The grey levels of the Choir Stair (greybox/) say where everything stands and how large it is. This file runs the same plan and has each thing
// made: what the level asks for by name comes from parts.js, and every plain mass that is left is carved, panelled or turned after what it is of.
import { C, stage } from '../../../greybox/kit.js';
import { S as O } from '../../../greybox/organ.js';
import { G } from '../../../greybox/instruments.js';
import { HAND, kit as lampKit, sizeOf, workplan } from '../vigil/layout.js';
import { turn } from '../vigil/masonry.js';
import { PRO, bench, shade, vec } from './bench.js';
import { INK } from './materials.js';
import { world } from '../../editor/geometry.js';
import { undercroft } from './edges.js';
import * as P from './parts.js';
import * as ruins from './ruins.js';

const { sin, cos, PI, abs, max, min, round, hypot, atan2, floor, sqrt } = Math, H = PI / 2, TAU = 2 * PI, SIDES = [-1, 1], clamp = (v, a, b) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const LOW = -30; // nothing is seen through the clouds below this

/* ---------- what each grey tint stands for ---------- */
const TINT = new Map([[C.stone, 'stone'], [C.dark, 'dark'], [C.pale, 'pale'], [C.metal, 'bronze'], [C.wood, 'pine'], [C.inlay, 'brass'], [C.wax, 'wax'], [C.unlit, 'iron'], [O.silver, 'silver'], [O.dull, 'dull'], [O.gold, 'gold'], [O.oak, 'oak'], [O.dark, 'black'], [O.ruby, 'ruby'], [0xc23a50, 'ruby'], [0x8d3a6a, 'ruby'], [0x6d3040, 'ruby'], [0x5d2b3a, 'ruby'], [0xc2703a, 'ruby'], [O.rose, 'ruby'], [O.lilac, 'lilac'], [O.bloom, 'bloom'], [O.page, 'page'], [0xe4dac2, 'page'], [0xe9dfc6, 'page'], [0xc9bda3, 'page'], [0xc2b69c, 'page'], [O.cover, 'leather'], [G.ivory, 'ivory'], [G.ebony, 'ebony'], [G.steel, 'steel'], [G.verdigris, 'verdigris'], [G.glass, 'glass'], [0x6d6a78, 'cloth'], [0x565a66, 'iron'], [0x7a5f56, 'leather'], [0xb8904a, 'gold'], [0x99524a, 'cloth'], [0x9a7fb0, 'oak']]);
const FAMILY = { stone: 'stone', dark: 'stone', pale: 'stone', oak: 'wood', pine: 'wood', black: 'wood', brass: 'metal', gold: 'metal', bronze: 'metal', iron: 'metal', steel: 'metal', silver: 'metal', dull: 'metal', verdigris: 'metal' };
export const inkOf = (tint) => INK[TINT.get(tint) ?? 'stone'];

/* ---------- the plan of the work, with a bench in every part of the level ---------- */
export function choirplan(c) {
  const plan = workplan(c), { done } = plan; c.ruby = []; c.fires = []; c.panes = []; c.glazed = [];
  plan.touch = (q) => {
    q.B = bench(c, q.S, q.id); q.far = /^(far|adrift)/.test(q.id); q.group = 1.6;
    // there is no wax here: whatever the parts of the lamps would put on a ledge stays away
    const none = () => none, X = q.X; q.X = new Proxy(X, { get: (t, k) => (k === 'R' || k === 'base' ? t[k] : typeof t[k] === 'function' ? () => {} : t[k]) }); q.c = Object.create(c, { w: { value: Object.create(c.w, { wicks: { value: [] }, halos: { value: [] }, lamps: { value: [] } }) } }); 
  };
  plan.bench = (id) => bench(c, { fit: c.w.fit, part: (n, f) => f(n) }, id);
  const opened = new Map(), { work } = plan; plan.work = (id) => { const q = work(id); opened.set(id, q); return q; }; plan.done = (id) => { opened.get(id)?.B.flush(); opened.delete(id); done(id); };
  return plan;
}
// a fire: its flame, its light on the stone, and now and then a lamp for the hero
export function fire(c, x, y, z, r = 0.3, { power = 1, flame = true, lamp = 0 } = {}) { if (flame) (c.w.wicks ??= []).push([x, y, z, r]); c.fires.push([x, y + 0.3, z, power * 1.4, 5.5]); c.w.halos.push([x, y + 0.2, z, r * 3.4, 0xffa850]); if (lamp) c.w.lamps.push([x, y + 0.8, z, lamp, y, 0xffa860, 11]); }

/* ---------- named things ---------- */
function crafts(c, k) {
  const { plan } = c, yawOf = (p, d) => atan2(d.x - p.x, d.y - p.y);
  const stand = (what, f, u, v, make) => { const p = f(u, v); plan.later(p, (Q) => Q.B.as(what, () => make(Q.B.at(p.x, 0, p.y, yawOf(p, f(u, v + 1))), Q))); return true; };
  const place = (what, p, angle, make, id) => { const q = k.piece(what); plan.later(p, (Q) => Q.B.as(what, () => make(Q.B.at(p.x, 0, p.y, turn(angle)), Q)), id); return q; };
  const glow = (F, y, z, power, reach) => { const [x, Y, Z] = F.world([0, y, z]); c.ruby.push([x, Y, Z, power, reach]); };
  const pipeAt = (F, r, y, h, tint, far) => P.pipe(F, r, y, h, { ink: inkOf(tint ?? O.silver), far });
  const own = {
    pipe: (q, f, angle, u, v, r, y, h, tint) => stand('pipe', f, u, v, (F, Q) => pipeAt(F, r, y, h, tint, Q.far)),
    rank: (q, f, angle, u0, u1, v, r, y, tall, { foot = 1.2, tint } = {}) => stand('pipe', f, (u0 + u1) / 2, v, (F, Q) => {
      const L = u1 - u0, n = max(1, round(L / (r * 2.06))), w = L / n, D = r * 2.6; P.casework(F, L + 0.1, max(0.3, foot), D, { y: y - foot, far: Q.far, faces: [0, 1, 3], tracery: foot > 1 });
      for (let i = 0; i < n; i++) { const h = tall((i + 0.5) / n); pipeAt(F.child([u0 + (i + 0.5) * w - (u0 + u1) / 2, 0, 0]), w * 0.485, y + 0.06, h, tint ?? (k.chance(u0 + i, h) < 0.12 ? O.dull : O.silver), Q.far); }
      // a rail across them, carved and gilt
      const low = min(tall(0.02), tall(0.98), tall(0.5)) * 0.62; F.draw([[-L / 2, y + low, r * 1.05], [L / 2, y + low, r * 1.05]], PRO.mould(r * 0.9, r * 0.5), INK.oak, { ends: false }); for (const e of [-0.5, 0.5]) F.draw([[-L / 2, y + low + r * e, r * 1.2], [L / 2, y + low + r * e, r * 1.2]], PRO.bead(r * 0.1), INK.gold, { ends: false });
      for (const s of SIDES) { const h = tall(s < 0 ? 0.02 : 0.98) * 0.82; F.box([(s * (L + 0.12)) / 2, y - foot, 0], [max(0.14, r * 0.5), foot + h, D], INK.oak); P.finial(F, [(s * (L + 0.12)) / 2, y + h, 0], max(0.3, r * 0.9), INK.gold); }
    }),
    glass: (q, f, angle, u, v, w, y, h, { rose = true, blind } = {}) => c.glazed.push([f(u, v), w, y, y + h]) && stand('window', f, u, v, (F, Q) => { P.lancet(F, { w, y, h, rose: rose && w > 1.6, blind, far: Q.far, plain: w < 1 }); if (rose && w > 1.6) P.roseWindow(F.child([0, 0, 0.16]), { ...P.wheelIn(w, y, h), far: Q.far }); if (!blind && !Q.far && w > 2.2) c.panes.push({ F, w, y, h }); if (!blind) glow(F, y + h * 0.42, 2.4, clamp((w * h) / 26, 0.25, 2.1), clamp(4 + h * 0.75, 7, 17)); }),
    wheelOf: (q, f, u, v, y, r, lit = true, tint = C.stone) => stand('rose', f, u, v, (F, Q) => { P.roseWindow(F, { y, r, tint: inkOf(tint), far: Q.far }); if (lit && !Q.far && r > 2.4) c.panes.push({ F, w: r * 1.7, y: y - r, h: r * 2 }); if (lit) glow(F, y, 2.4, clamp((r * r) / 9, 0.3, 2.4), clamp(6 + r * 1.6, 8, 20)); }),
    gable: (q, f, u, v, w, d, y, rise, tint) => stand('gable', f, u, v, (F, Q) => P.gable(F, w, d, y, rise, { ink: inkOf(tint ?? C.stone), far: Q.far })),
    pinnacle: (q, p, w, y0, y1, angle = 0, tip = w * 2.6) => { plan.later(p, (Q) => Q.B.as('pinnacle', () => { sunk(Q.B, p.x, p.y, w, w, max(LOW, y0), 0); P.pinnacle(Q.B.at(p.x, 0, p.y, turn(angle)), w, max(LOW, y0), y1, tip, { far: Q.far || w < 0.7 }); })); return true; },
    flyer: (q, a, b, w = 1) => { plan.later({ x: (a[0] + b[0]) / 2, y: (a[2] + b[2]) / 2 }, (Q) => Q.B.as('buttress', () => P.flyer(Q.B, a, b, w, { far: Q.far }))); return true; },
    duct: (points, r, tint, q = k.piece('wind duct')) => { const m = points[points.length >> 1]; plan.later({ x: m[0], y: m[2] }, (Q) => Q.B.as('duct', () => P.duct(Q.B, points, r, { ink: inkOf(tint ?? O.brass) }))); return q; },
    // a pane of old silver as tall as a door: a moulded frame of gold that ends in an ogee, on two feet. empty: a few splinters are left along its edge
    mirror: (p, y, h, { angle = 0, w = h * 0.36, empty = false } = {}) => place('mirror', p, angle, (F, Q) => {
      const t = w * 0.13, b = h * 0.05, rise = w * 0.78, sp = y + h * 0.95 - rise, O_ = P.outline(w, y + b, sp, rise, 0, 9), at3_ = (L, z) => L.map(([u, v]) => [u, v, z]);
      F.loft([0, y, 0], w * 1.34, w * 0.4, [[0.05, 0], [0.05, b * 0.3], [0, b * 0.5], [0, b * 0.8], [0.03, b]], INK.brass); for (const s of SIDES) F.turn([s * w * 0.56, y, w * 0.12], [[t * 0.9, 0], [t * 0.7, b * 0.6], [t * 0.5, b], [t * 0.62, b * 1.4], [0, b * 1.8]], INK.gold, { n: 12 });
      for (const s of [0, PI]) { const G = F.child([0, 0, 0], s); if (!empty) G.pane(O_, 0.03, 'mirror', (u, v) => [u / w + 0.5, (v - y - b) / (h * 0.93)], s ? [0.34, 0.34, 0.4] : [0.72, 0.74, 0.8]); G.draw(at3_(O_, 0.04), PRO.mould(t, t * 0.95), INK.gold, { closed: true }); G.draw(at3_(P.outline(w, y + b, sp, rise, -t * 0.62, 9), 0.05), PRO.bead(t * 0.14), INK.bell, { closed: true, ends: false }); }
      if (empty && !Q.B.S.fit) for (let i = 2; i < O_.length - 1; i++) { const a = O_[i - 1], z = O_[i], m = [0, sp - h * 0.1], deep = 0.16 + 0.5 * k.chance(i, p.x); if (i % 3 === 0) continue; const tip = [lerp((a[0] + z[0]) / 2, m[0], deep), lerp((a[1] + z[1]) / 2, m[1], deep * 0.8)]; for (const s of [0, PI]) F.child([0, 0, 0], s).pane((s ? [[-z[0], z[1]], [-a[0], a[1]], [-tip[0], tip[1]]] : [a, z, tip]), 0.02, 'mirror', (u, v) => [u / w + 0.5, (v - y) / h], [0.6, 0.62, 0.7]); }
      for (let i = 1, n = O_.length - 2; i < n; i++) if (abs(O_[i][0]) > w * 0.08 && O_[i][1] > sp - 0.01) P.crocket(F, [O_[i][0] * 1.06, O_[i][1] + t * 0.5, 0], w * 0.17, [0, 0, O_[i][0] > 0 ? -0.6 : 0.6], INK.gold); P.finial(F, [0, y + h * 0.95, 0], w * 0.24, INK.gold);
    }),
    // a barrel of dark bronze between rims of brass, its pins set in the rows of a tune, and wheels with spokes at both ends
    barrel: (q, at_, g, Y, r, len, angle) => { plan.later(at_, (Q) => Q.B.as('music cylinder', () => {
      const F = Q.B.at(at_.x, Y, at_.y, turn(angle)), G = F.child([0, 0, 0], [0, 0, -H]), L = len * 0.45, ring = (y, o, w, ink) => G.turn([0, 0, 0], [[r, y - w], [r + o, y - w * 0.7], [r + o, y + w * 0.7], [r, y + w]], ink, { n: 56 });
      G.turn([0, 0, 0], [[r, -L], [r, L]], shade(INK.bell, 0.82), { n: 56 }); for (const s of SIDES) { G.turn([0, 0, 0], s > 0 ? [[r * 0.97, L], [r * 0.9, L + 0.01], [0, L + 0.01]] : [[0, -L - 0.01], [r * 0.9, -L - 0.01], [r * 0.97, -L]], shade(INK.bronze, 0.5), { n: 40 }); ring(s * (L - 0.5), r * 0.07, 0.5, INK.brass); ring(s * (L - 1.5), r * 0.03, 0.12, INK.gold); P.gear(F.child([s * (L + 0.24), 0, 0], s * H), 0, r * 0.9, 0, { ink: INK.bronze, teeth: 36, t: 0.34, spokes: 8 }); } for (const u of [-0.5, 0, 0.5]) ring(u * L, r * 0.045, 0.2, INK.brass); for (let i = -11; i <= 11; i++) if (i % 6) ring((i / 12.6) * L, r * 0.008, 0.035, shade(INK.brass, 0.7));
      if (Q.B.S.fit) return; const rows = 44, teeth = round(len * 2.1); for (let j = 0; j < rows; j++) { const a = (j / rows) * TAU; if (cos(a) < -0.5) continue; for (let i = 0; i < teeth; i++) { const t = k.chance(i * 3 + (j >> 2) * 7, j, 5), u = ((i + 0.5) / teeth - 0.5) * (2 * L - 3.6); if (t > 0.34 || abs(abs(u) - L / 2) < 0.4 || abs(u) < 0.4) continue; F.child([u, 0, 0], [-a, 0, 0]).box([0, 0, r], [0.13, 0.13, r * 0.11], t < 0.05 ? INK.gold : INK.steel, { b: 0.02 }); } }
    })); return q; },
    // the fan of brass behind the conductor: blades of gilt oak, long and short by turns, each with a ridge, let into two rings
    rays: (q, f, u, y, v, r0, r1, n, { a0 = 8, a1 = 172 } = {}) => { const m = n * 2 - 1, O0 = f(u, v), yaw = (() => { const a = f(u, v + 1); return atan2(a.x - O0.x, a.y - O0.y); })(); plan.later(O0, (Q) => Q.B.as('fan of rays', () => { const F = Q.B.at(O0.x, 0, O0.y, yaw), A = (i) => ((a0 + ((a1 - a0) * i) / (m - 1)) * PI) / 180, W = r1 * 0.021;
        for (let i = 0; i < m; i++) { const a = A(i), l = r1 * (0.84 + 0.16 * sin(a)) * (i % 2 ? 0.66 : 1), G = F.child([0, y, 0], [0, 0, a - H]), w = W * (i % 2 ? 0.7 : 1); for (const s of SIDES) for (const t of SIDES) G.beam([s * w * 0.5, r0 * 0.9, t * 0.02], [s * w * 0.62, l * 0.72, t * 0.02], w, 0.28, i % 2 ? INK.brass : INK.gold, { bevel: 0.1 }); G.plate([[-w * 1.5, l * 0.71], [w * 1.5, l * 0.71], [w * 1.1, l * 0.76], [0, l], [-w * 1.1, l * 0.76]], 0.22, 0.44, INK.gold, { bevel: 0.1 }); G.beam([0, r0 * 0.9, 0.16], [0, l * 0.97, 0.16], w * 0.34, 0.24, INK.bell); G.box([0, l * 0.7, 0], [w * 3.4, W * 0.9, 0.56], INK.brass); }
        for (const [R_, t] of [[r0, 1.1], [r0 + (r1 - r0) * 0.27, 0.6]]) { const L = Array.from({ length: 49 }, (_, i) => { const a = ((a0 - 3 + ((a1 - a0 + 6) * i) / 48) * PI) / 180; return [cos(a) * R_, y + sin(a) * R_, 0.1]; }); F.draw(L, PRO.mould(t, 0.9), INK.oak); F.draw(L.map(([x, e]) => [x, e, 0.56]), PRO.bead(0.09), INK.gold, { ends: false }); } })); return q; },
    // keyboards laid as steps: long white keys with a lip, black ones on them, a cheek of oak at each end and a rail of brass along the foot
    keysteps: (q, f, angle, w, n, y, dy, dd, { base = y - 2, bend = 0, broken = 0 } = {}) => {
      if (bend) return undefined; const m = max(5, round(w / 1.3)), kw = w / m, luck = (i, j) => k.chance(i + w, j, 31), O0 = f(0, 0);
      plan.later(O0, (Q) => Q.B.as('keysteps', () => { const F = Q.B.at(O0.x, 0, O0.y, turn(angle)); for (let i = 0; i < n; i++) { const Y = y + dy * (i + 1), z = -(i + 0.5) * dd, lip = min(0.34, dy * 0.3); F.box([0, base, z - 0.06], [w, Y - lip - 0.12 - base, dd - 0.1], INK.oak); F.box([0, Y - lip - 0.14, z + dd * 0.46], [w, 0.12, 0.1], INK.brass);
          for (let j = 0; j < m; j++) { const u = (j + 0.5) * kw - w / 2, bad = luck(i, j) < broken, tip = bad ? [0.1 + 0.1 * luck(j, i), 0, 0] : 0, v = Y - (bad ? 0.22 : 0); F.box([u, v - lip + (bad ? lip / 2 : 0), z + 0.02], [kw - 0.045, lip, dd + 0.16], shade(INK.ivory, 0.66 + 0.2 * luck(j, i + 5)), { a: tip, b: 0.05 }); if (j % 7 !== 2 && j % 7 !== 6 && j < m - 1 && !(luck(i + 9, j) < broken)) F.loft([u + kw / 2, Y - 0.02, z - dd * 0.17], kw * 0.56, dd * 0.62, [[0, 0], [0, 0.12], [-0.05, 0.34], [-0.09, 0.37]], INK.ebony); }
          for (const s of SIDES) { P.casework(F, 0.7, Y + 0.5 - base, dd + 0.1, { x: s * (w / 2 + 0.34), y: base, z, faces: [0, s > 0 ? 1 : 3], cap: false, tracery: false, gilt: false }); F.box([s * (w / 2 + 0.34), Y + 0.48, z], [0.86, 0.14, dd + 0.16], INK.oak, { b: 0.05 }); } } })); return q;
    },
    // the grey level's ring of circles: a round floor of the level's own (stair.js lays it)
    petals: (p, r, y) => { if (!c.seconds) return undefined; c.seconds.push({ x: p.x, z: p.y, y, r }); return true; },
    bellFrame: (p, y, h = 8.5, { angle = 0, w = h * 0.5 } = {}) => place('bell frame', p, angle, (F) => P.bellFrame(F, y, h, w)),
    bank: (p, w, d, y, h, { angle = 0, ...o } = {}) => place('stall bank', p, angle, (F) => P.stalls(F, w, d, y, h, o)),
    tree: (p, y, h = 5, { planter = true, r = h * 0.3 } = {}) => place('lilac', p, 0, (F, Q) => P.lilac(Q.B, F.child([0, y, 0]), h * 1.12, r * 1.85, { planter, dense: Q.far ? 0.5 : 1 })),
    rock: (p, r, y, base = -48) => place('rock', p, 0, (F, Q) => { if (r > 9) r *= 0.66; if (r < 5 && !Q.B.S.fit && [...Array(8).keys()].some((i) => Q.c.lay.shapeOf(p.x + sin(i * PI / 4) * (r + 3), p.y + cos(i * PI / 4) * (r + 3)))) return; crag(Q.B, F, r, y, base, p.x * 3 + p.y); if (!Q.B.S.fit && r > 6) for (let i = 0, n = round(r * 1.1); i < n; i++) { const a = (i / n) * TAU + Q.B.R(-0.2, 0.2), d = r * Q.B.R(0.72, 0.98), s = Q.B.R(0.35, 1.25), x = cos(a) * d, z = sin(a) * d, [X, , Z] = F.world([x, 0, z]); if (Q.c.lay.shapeOf(X, Z)) continue; boulder(Q.B, F.child([x, 0, z]), s, y - s * 0.35, i * 5 + r); if (i % 3 === 0) for (let j = 0; j < 8; j++) P.spray(Q.B, F, [x * 1.04 + Q.B.R(-0.4, 0.4), y - 0.2 - j * 0.45, z * 1.04 + Q.B.R(-0.4, 0.4)], 0.6 - j * 0.045, 9); } if (Q.B.S.fit) Q.B.as('adrift', () => F.box([0, y - 3, 0], [r * 1.5, 3.4, r * 1.5], INK.rock)); }),
    censer: (id, p, { h = 7, drop = 3.4, reach = 2.6 } = {}) => {
      const e = k.edge(id, p), t = k.unit(k.sub(p, e)), o = k.add(e, k.mul(t, 1)), y = k.level(id); if (!k.free(o, 0.5)) return k.piece('censer'); k.corbel(e, o, y - 0.02, 1.2);
      return place('censer', o, atan2(-t.x, t.y) * (180 / PI), (F) => { const T = y + h; P.post(F, 0.52, y - 0.9, h + 1.2); F.draw([[0, T - 2.6, 0.2], [0, T - 1, 0.55], [0, T - 0.25, reach * 0.55], [0, T - 0.1, reach], [0, T - 0.34, reach + 0.3], [0, T - 0.6, reach + 0.12]], PRO.bar(0.16, 0.12), INK.iron, { face: [1, 0, 0], ends: false }); F.beam([0, T - 0.12, 0], [0, T - 0.12, reach], 0.14, 0.18, INK.iron); P.finial(F, [0, T + 0.28, 0], 0.4, INK.gold); P.chain(F, [0, T - 0.1, reach], [0, T - drop + 0.9, reach]); const G = F.child([0, 0, reach]); P.censer(G, T - drop - 0.45, 1.15); const [x, Y, z] = G.world([0, T - drop, 0]); fire(c, x, Y - 0.05, z, 0.24, { flame: false, power: 0.8 }); c.w.smokes.push([x, Y + 0.5, z, 1.6, 0x9a86a8]); });
    },
    gear: (q, f, u, y, r, v, { tint = C.metal, teeth, t } = {}) => { stand('gear', f, u, v, (F) => P.gear(F, y, r, 0, { ink: inkOf(tint), teeth, t: t && t * 0.7 })); return q; },
    bell: (q, p, y, h, { tint = O.gold, cracked = false, angle = 0 } = {}) => { plan.later(p, (Q) => Q.B.as('bell', () => P.bell(Q.B.at(p.x, 0, p.y, turn(angle)), y, h, { ink: tint === G.verdigris ? INK.aged : inkOf(tint), cracked, tongue: !cracked }))); return q; },
    // a wall that was built for one window. The arch over the glass still stands, with a coping and leaves of stone on it, and what was on either side of it has come down in loose courses
    window: (p, w, h, y, { angle = 0, base = LOW, worn = 0.4, d = 2.2, gw = min(w * 0.55, h * 0.34), sill = h * 0.16, name = 'ruby wall', pins = true } = {}) => {
      const f = (u, v = 0) => world({ ...p, angle }, { x: u, y: v }), q = k.piece(name), gh = h * 0.72, e0 = max(gw * 0.16, 0.8), in_ = min(w / 2, gw / 2 + e0), foot = y + min(sill, h * 0.3), top = y + sill + gh, sp = min(gw * 1.02, gh * 0.5), rise = min(sp + e0 * 1.35, h * 1.04 - sill - gh + sp);
      plan.later(p, (Q) => Q.B.as(name, () => { const F = Q.B.at(p.x, 0, p.y, turn(angle)), b = max(base, LOW), yaw = turn(angle), R = Q.B.R; stoneBox(Q, Q.B.at(p.x, b, p.y, yaw), { x: p.x, z: p.y, y: b, w, d, h: foot - b, yaw, seen: [0, 1, 2, 3].filter((i) => cos(yaw + i * H) > -0.3), long: max(w, d), slim: min(w, d), kind: 'stone', ink: INK.stone, plain: true }, { set: false }); sunk(Q.B, p.x, p.y, w, d, b, yaw);
        // up one side in courses, over the arch, and down the other
        const spring = top - sp, side = (s) => { const E = [], L = w / 2 - in_; if (L < 0.4) return [[s * in_, spring]]; const n = max(2, round(L / 1.15)); let v = 0; for (let i = 0; i < n; i++) { const t = i / n, m = y + h * (0.94 - worn * (0.25 + 0.75 * k.chance(p.x + i, p.y, s + 3)) * min(1, 0.35 + t)); v = max(foot + 1.2, min(m, top + rise - sp)); const a = in_ + (i * L) / n, z = in_ + ((i + 1) * L) / n; E.push([s * a, v + R(0.12)], [s * (a + (z - a) * 0.55), v - R(0.1)], [s * (a + (z - a) * 0.6), v - R(0.25, 0.7)], [s * z, v - R(0.3, 0.8)]); } return E; };
        const arch = P.outline(2 * in_, spring, spring, rise, 0, 9).slice(1, -1), up = (x) => { let e = -1e9; for (let i = 1; i < arch.length; i++) { const [a, z] = [arch[i - 1], arch[i]], lo = min(a[0], z[0]), hi = max(a[0], z[0]); if (x >= lo && x <= hi && hi > lo) e = max(e, a[1] + ((z[1] - a[1]) * (x - a[0])) / (z[0] - a[0])); } return e; }; void up;
        const right = side(1), left = side(-1), A = arch.filter(([x, v]) => v > (x > 0 ? right[0][1] : left[0][1]) - 0.02 || w / 2 - in_ < 0.4), E = [[w / 2, foot - 0.05], ...(w / 2 - in_ < 0.4 ? [] : [...right].reverse()), ...A, ...(w / 2 - in_ < 0.4 ? [] : left), [-w / 2, foot - 0.05]]; F.plate(E, d / 2, d, INK.stone, { coat: 'wall' });
        for (const z of [d / 2 - 0.05, 0.1 - d / 2]) F.draw(A.map(([x, v]) => [x, v, z]), PRO.mould(0.62, 0.5), INK.pale, { face: [0, 0, 1], coat: 'carved', joint: 0.9 }); F.draw(A.map(([x, v]) => [x, v + 0.06, d / 2 + 0.24]), PRO.bead(0.05), INK.gold, { face: [0, 0, 1], ends: false });
        if (!Q.far) for (let i = 2; i < A.length - 2; i++) if (abs(A[i][0]) > 0.5) P.crocket(F, [A[i][0], A[i][1] + 0.15, 0], 0.95, [0, 0, A[i][0] > 0 ? -0.6 : 0.6]); P.finial(F, [0, spring + rise - 0.12, 0], 1.6, INK.gold);
        for (const s of SIDES) if (w / 2 - in_ > 2.4 && !Q.far) { const x = (s * (w / 2 + in_)) / 2, W = min(1.9, (w / 2 - in_) * 0.5); for (let v = foot + 0.9; v + 5 < y + h * (0.94 - worn) - 1; v += 6.2) { const O_ = P.outline(W, v, v + 3.1, W, 0, 4).map(([u, e]) => [u + x, e]); F.child([0, 0, d / 2]).pane(O_, 0.015, 'chalk', (u, e) => [u, e], shade(INK.dark, 0.34)); F.draw(O_.map(([u, e]) => [u, e, d / 2 + 0.04]), PRO.mould(0.2, 0.2), INK.pale, { ends: false }); } }
      }));
      own.glass(q, f, angle, 0, d / 2, gw, y + sill, gh); if (pins) for (const s of SIDES) own.pinnacle(q, f(s * (gw / 2 + 1), 0.5), 1.2, base, y + h * (k.chance(p.x, p.y + s) < 0.3 ? 0.7 : 0.98), angle); return q;
    },
    // a bell on a chain, at the end of an oak arm that is let into its post and held by a curved brace
    crane: (p, y, h, { angle = 0, reach = 5, load = 'bell', size = 3, drop = h * 0.4, stone = false } = {}) => {
      if (load !== 'bell') return undefined; if (!k.free(p, 1)) return true; const w = stone ? 2 : 1, Y = y + h, b = LOW;
      return place('crane', p, angle, (F, Q) => { sunk(Q.B, p.x, p.y, w, w, b, turn(angle)); const G = F.child([0, 0, 0], H); if (stone) { pierOf(G.child([0, b, 0]), w, w, Y - 1.4 - b, INK.stone); P.moulding(G, [0, Y - 1.5, 0], w, w, 0.5, 0.16, INK.pale, { gold: true, coat: 'carved' }); G.box([0, Y - 1.1, 0], [0.7, 1.5, 0.7], INK.oak); } else { G.box([0, b, 0], [w * 0.8, Y - b + 0.4, w * 0.8], INK.oak, { b: 0.06 }); for (const v of [0.05, h * 0.5]) G.box([0, y + v, 0], [w * 0.92, 0.22, w * 0.92], INK.iron); }
        const t = stone ? 0.62 : 0.5; G.box([0, Y - 0.72, reach / 2 - 0.2], [t, t, reach + 2], INK.oak, { b: 0.04 }); const foot = stone ? Y - 1.05 : Y - min(h * 0.42, 3.4), n = 7; if (!stone) G.draw(Array.from({ length: n }, (_, i) => { const a = (i / (n - 1)) * H; return [0, foot + (Y - 0.62 - foot) * sin(a), 0.3 + reach * 0.62 * (1 - cos(a))]; }), PRO.bar(0.34, 0.3), INK.oak, { face: [1, 0, 0] });
        for (const z of [0, reach]) for (const v of [-0.74, t - 0.75]) G.box([0, Y + v, z], [t + 0.08, 0.07, 0.34], INK.iron); P.finial(G, [0, Y + (stone ? 0.38 : 0.4), 0], 0.8, INK.gold); const top = Y - drop + size; if (Y - 0.7 - top > 0.25) P.chain(G, [0, Y - 0.62, reach], [0, top - 0.06, reach]); else G.rod([0, top - 0.2, reach], [0, Y - 0.6, reach], 0.1, INK.iron); P.bell(G.child([0, 0, reach]), Y - drop, size, { ink: INK.gold, tongue: true }); });
    },
    // a white arch across a way. Where it is broken its crown has gone, and both halves still stand
    arch: (id, s, { h = 6.4, w = 1.3, broken = true } = {}) => {
      const o = k.room(id), at = k.onPath(o, s), y = o.heightAt(at), a = k.onPath(o, s, -(o.item.width / 2 + w / 2 + 0.3)), b = k.onPath(o, s, o.item.width / 2 + w / 2 + 0.3); if (!k.free(a, w * 0.55) || !k.free(b, w * 0.55)) return true; for (const [e, p] of [[-1, a], [1, b]]) k.corbel(k.onPath(o, s, (e * o.item.width) / 2), p, y - 0.1, w * 1.2);
      plan.later(at, (Q) => Q.B.as('white arch', () => { const l = hypot(b.x - a.x, b.y - a.y), F = Q.B.at((a.x + b.x) / 2, y, (a.y + b.y) / 2, atan2(-(b.y - a.y), b.x - a.x)), sp = h * 0.54, rise = h * 0.5, t = w * 0.62, A = P.pointed(l / 2, rise, 0, 12), wall = PRO.bar(t, w * 0.74); for (const e of SIDES) { const G = F.child([(e * l) / 2, 0, 0]); pierOf(G.child([0, -0.1, 0]), w, w, sp + 0.1, INK.pale, 'pale'); P.moulding(G, [0, sp - 0.04, 0], w, w, 0.3, 0.1, INK.pale, { gold: true, coat: 'carved' });
          const stop = broken ? (e < 0 ? 9 : 10) : 13, L = A.slice(0, stop).map(([x, v]) => [e * x, sp + 0.2 + v, 0]), out = (d, z) => L.map(([x, v], i) => { const q = L[min(i + 1, L.length - 1)], r_ = L[max(0, i - 1)], n = hypot(q[0] - r_[0], q[1] - r_[1]); return [x + (e * (q[1] - r_[1]) * d) / n, v + ((r_[0] - q[0]) * e * d) / n, z]; }); F.draw(L, wall, INK.pale, { joint: 0.62, coat: 'carved' }); for (const z of SIDES) { F.draw(out(t * 0.44, z * w * 0.38).slice(0, broken ? -1 : undefined), PRO.mould(t * 0.5, w * 0.2), INK.stone, { face: [0, 0, z], joint: 0.62 }); F.draw(out(-t * 0.1, z * w * 0.38).slice(0, broken ? -1 : undefined), PRO.bead(0.035), INK.gold, { face: [0, 0, z], ends: false }); }
          if (broken && !Q.B.S.fit) { const z = L.at(-1), y_ = L.at(-2), g = atan2(z[1] - y_[1], (z[0] - y_[0]) * -e); for (const [u, v, a, s] of [[0.1, 0.24, 0.12, 0.62], [0.28, -0.2, -0.16, 0.5], [0.02, -0.05, 0.05, 0.95]]) F.child([z[0] - e * cos(g) * u * t - 0, z[1] + sin(g) * u * t + v * t, 0], [0, 0, -e * (g + a)]).box([0, 0, Q.B.R(-0.12, 0.12) * w], [t * 0.7, t * s, w * Q.B.R(0.62, 0.95)], shade(INK.stone, Q.B.R(0.8, 1.05)), { a: [0, Q.B.R(-0.2, 0.2), 0], b: 0.05, coat: 'carved' }); }
          const T_ = out(t * 0.5, 0); for (let i = 2; i < T_.length - 1; i += 2) P.crocket(F, T_[i], w * 0.34, [0, 0, -e * 0.7]); P.pinnacle(G, w * 0.5, sp + 0.2, sp + 0.2 + h * 0.2, w * 0.9, { far: true }); }
        if (!broken) P.finial(F, [0, sp + 0.2 + rise + t * 0.5, 0], w * 0.7, INK.gold); })); return true;
    },
    // a coil of one thick wire between two plates
    spring: (q, p, y, r, h, turns = 6, tint = C.metal) => { plan.later(p, (Q) => Q.B.as('spring', () => { const F = Q.B.at(p.x, 0, p.y), n = round(turns * 14), t = r * 0.13; F.tube(Array.from({ length: n + 1 }, (_, i) => { const a = (i / 14) * TAU; return [cos(a) * r, y + t + ((h - 2 * t) * i) / n, sin(a) * r]; }), t, inkOf(tint), { n: 9 }); for (const v of [y - 0.4, y + h - 0.2]) F.turn([0, v, 0], [[0, 0], [r * 1.2, 0], [r * 1.28, 0.12], [r * 1.28, 0.42], [r * 1.18, 0.6], [0, 0.6]], INK.iron, { n: 22 }); F.rod([0, y, 0], [0, y + h, 0], r * 0.3, INK.dull, { n: 14 }); })); return q; },
    // the key that winds the great cylinder: a stem, a collar, and a bow of three lobes that is cut from one plate
    windingKey: (p, y, h, { angle = 0 } = {}) => place('winding key', p, angle, (F) => {
      const t = h * 0.07, c = y + h * 0.74, R = h * 0.135, L = [[-h * 0.175, 0], [h * 0.175, 0], [0, h * 0.15]], ray = (a) => max(h * 0.1, ...L.map(([u, v]) => { const b = u * cos(a) + v * sin(a), e = b * b - (u * u + v * v) + R * R; return e > 0 ? b + sqrt(e) : 0; })), n = 72, edge = Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU; return [cos(a) * ray(a), c + sin(a) * ray(a)]; });
      F.plate(edge, t / 2, t, INK.aged, { holes: L.map(([u, v]) => P.circle(u, c + v, 0, R * 0.56, 20).map(([q, e]) => [q, e]).reverse()), bevel: t * 0.18 }); for (const s of SIDES) { F.draw(edge.map(([u, v]) => [u * 0.95, c + (v - c) * 0.95, s * t * 0.52]), PRO.bead(t * 0.1), INK.gold, { closed: true, ends: false }); for (const [u, v] of L) F.ring([u, c + v, s * t * 0.5], R * 0.6, t * 0.13, INK.gold, { a: 0, n: 28, m: 6 }); }
      F.turn([0, 0, 0], [[h * 0.3, y - 2], [h * 0.3, y + 0.2], [h * 0.31, y + 0.35], [h * 0.31, y + 0.6], [h * 0.28, y + 0.7], [h * 0.22, y + 0.7], [h * 0.22, y + 1.1], [h * 0.2, y + 1.3], [0, y + 1.3]], INK.stone, { n: 32, coat: 'carved' }); for (const v of [0.45, 1]) F.turn([0, 0, 0], [[h * (v < 0.6 ? 0.312 : 0.222), y + v - 0.08], [h * (v < 0.6 ? 0.312 : 0.222) + 0.05, y + v], [h * (v < 0.6 ? 0.312 : 0.222), y + v + 0.08]], INK.gold, { n: 32 });
      F.turn([0, 0, 0], [[h * 0.11, y + 1.2], [h * 0.11, y + 1.6], [h * 0.075, y + 2.1], [h * 0.07, y + h * 0.24], [h * 0.09, y + h * 0.25], [h * 0.09, y + h * 0.28], [h * 0.07, y + h * 0.29], [h * 0.065, y + h * 0.46], [h * 0.1, y + h * 0.48], [h * 0.11, y + h * 0.52], [h * 0.09, y + h * 0.56], [h * 0.06, y + h * 0.6], [h * 0.045, y + h * 0.68], [0, y + h * 0.7]], INK.aged, { n: 26 }); for (let i = 0; i < 4; i++) F.rod([0, y + h * (0.05 + 0.1 * i), h * 0.05], [0, y + h * (0.05 + 0.1 * i), h * 0.078], 0.16, INK.gold, { n: 8 });
    }),
  };
  return own;
}
export function boulder(B, F, r, y, seed) { if (B.S.fit) return; const [V, N, I, K] = P.chunk(F, r, y, seed); B.push('carved', INK.rock, V, N, I, undefined, { jit: 0.12, tone: K }); }
export function crag(B, F, r, y, base, seed = 1, deep, wide) { if (B.S.fit) return; const [V, N, I, K] = P.crag(F, r, y, deep ? y - deep : max(base, LOW - 14), seed, deep && 0.08, wide); B.push('carved', INK.rock, V, N, I, undefined, { jit: 0.1, tone: K }); }

/* ---------- plain masses ---------- */
const mid = (Q) => [0, 1, 2].map((k) => Q.reduce((t, v) => t + v[k], 0) / Q.length), level = (Q) => max(...Q.map((p) => p[1])) - min(...Q.map((p) => p[1])) < 1e-4;
function read(b) { const [A, Z] = b.ends, a = mid(A), z = mid(Z), n = A.length, l = hypot(...vec.sub(z, a)), rad = (Q, m) => hypot(...vec.sub(Q[0], m)); return { b, n, a, z, l, r0: rad(A, a), r1: rad(Z, z), prism: level(A) && level(Z), w: hypot(...vec.sub(A[1], A[0])), d: hypot(...vec.sub(A[2], A[1])), side: vec.unit(vec.sub(A[0], A[1])), ink: TINT.get(b.tint) === 'page' && level(A) && level(Z) && (rad(A, a) > 3 || hypot(...vec.sub(Z[0], A[0])) > 1.4) ? [0.13, 0.115, 0.095] : inkOf(b.tint), kind: TINT.get(b.tint) ?? 'stone', glow: b.glow }; }
const rectangle = (Q) => { const s = Q.map((p, i) => vec.sub(Q[(i + 1) % 4], p)); return abs(vec.dot(vec.unit(s[0]), vec.unit(s[1]))) < 0.02 && abs(hypot(...s[0]) - hypot(...s[2])) < 0.02; };

export function dressed(q, p) {
  const { B, c } = q, chains = [], near = (a, b) => hypot(...vec.sub(a, b)) < 0.03;
  B.as(p.what, () => {
    const strips = [];
    for (const box of p.boxes) {
      const o = read(box); if (p.what === 'great rose' && o.kind === 'ruby' && o.n === 4 && o.b.glow) { strips.push(o); if (!B.S.fit) continue; } if (o.n === 4 && !o.prism && rectangle(o.b.ends[0])) { const L = chains.find((h) => h.kind === o.kind && abs(h.w - o.w) < 0.02 && abs(h.d - o.d) < 0.02 && !h.shut && near(h.path.at(-1), o.a) && vec.dot(vec.unit(vec.sub(o.z, o.a)), h.way) > 0.3); if (L) { L.path.push(o.z); L.way = vec.unit(vec.sub(o.z, o.a)); L.shut = near(L.path[0], o.z); } else chains.push({ ...o, path: [o.a, o.z], way: vec.unit(vec.sub(o.z, o.a)) }); continue; }
      const last = o; if (o.n > 4 || !rectangle(o.b.ends[0])) round_(q, last, p); else square(q, o, p);
    }
    if (strips.length) wheelGlass(q, strips); if (p.what === 'glass wing') feathers(q, p, chains);
    for (const L of chains) run(q, L, p);
  }); void c;
}
// The great rose is glazed in strips in the grey level; here they are the picture of a rose, cut to the same outline
function wheelGlass(q, L) {
  const { B } = q; if (!L.length || B.S.fit) return; const lo = L.map((o) => o.a), hi = L.map((o) => o.z), a = lo[0], b = lo.at(-1), t = vec.unit(vec.sub([b[0], 0, b[2]], [a[0], 0, a[2]])), w = hypot(lo[1][0] - a[0], lo[1][2] - a[2]), R = (hypot(b[0] - a[0], b[2] - a[2]) + w) / 2, m = L.length >> 1, cy = (lo[m][1] + hi[m][1]) / 2, c = [(a[0] + b[0]) / 2, cy, (a[2] + b[2]) / 2], yaw = atan2(-t[2], t[0]), F = B.at(...c, yaw), at = (p) => [vec.dot(vec.sub(p, c), t), p[1] - cy];
  const P = [], I = [], n = 5; for (let i = 0; i <= L.length; i++) { const j = min(L.length - 1, i), k = max(0, i - 1), x = -R + i * w, l = (lo[j][1] + lo[k][1]) / 2 - cy, h = (hi[j][1] + hi[k][1]) / 2 - cy; for (let v = 0; v <= n; v++) P.push([x, l + ((h - l) * v) / n]); if (i) for (let v = 0; v < n; v++) { const e = (i - 1) * (n + 1) + v, f = e + n + 1; I.push(e, f, f + 1, e, f + 1, e + 1); } } void at;
  for (const s of [0, PI]) F.child([0, 0, 0], s).mesh(P.map(([x, y]) => [s ? -x : x, y]), s ? I.map((_, i) => I[i - (i % 3) + (2 - (i % 3))]) : I, 0.12, 'wheel', (x, y) => [0.5 + (x / R) * 0.5, 0.5 + (y / R) * 0.5], (x, y) => { const e = Math.exp(-((x * x + y * y) / (R * R)) * 3.4), k = 0.62 + 1.3 * e; return [k, k * (0.8 + 0.7 * e * e), k * 1.15]; });
  // tracery: petals between the spokes and rings of small arches, wherever there is still glass behind
  const held = (x, y) => { const i = floor((x + R) / w); return i >= 0 && i < L.length && y > lo[i][1] - cy + 0.3 && y < hi[i][1] - cy - 0.3; }, bar = PRO.mould(R * 0.022, 0.4), line = (Q, ink = INK.stone, shape = bar) => { let run = []; for (const [x, y] of [...Q, [1e9, 0]]) { if (held(x, y)) run.push([x, y, 0.28]); else { if (run.length > 2) F.draw(run, shape, ink, { face: [0, 0, 1] }); run = []; } } }, N = 16;
  for (const [r0, r1, m, off] of [[0.2, 0.52, N / 2, 0], [0.5, 0.93, N, 0.5]]) for (let i = 0; i < m; i++) { const a = ((i + off) / m) * TAU, half = (PI / m) * 0.94, Q = []; for (let j = 0; j <= 18; j++) { const t = j / 18, s = t < 0.5 ? -1 : 1, u = 1 - abs(t - 0.5) * 2, spread = u < 0.62 ? 0.35 + 0.65 * sin((u / 0.62) * H) : cos(((u - 0.62) / 0.38) * H); const rr = R * (r0 + (r1 - r0) * u), b = a + s * half * spread; Q.push([cos(b) * rr, sin(b) * rr]); } line(Q); line(Q.map(([x, y]) => [x * 0.985, y * 0.985]), INK.gold, PRO.bead(R * 0.004)); }
}
// the colours of a feather from its root to its tip: the long ones, those over them, and the short ones at the shoulder
const PLUMES = [[[0.9, 0.3, 0.05], [0.8, 0.06, 0.07], [0.5, 0.05, 0.2], [0.24, 0.1, 0.5], [0.14, 0.16, 0.62]], [[1, 0.46, 0.08], [0.9, 0.16, 0.06], [0.66, 0.04, 0.12], [0.36, 0.06, 0.34]], [[1, 0.66, 0.2], [1, 0.4, 0.08], [0.8, 0.1, 0.06]]];
// feathers of broken glass: blades with a rib of gold, that end in a point
function feathers(q, p, chains) {
  const { B } = q, L = chains.filter((o) => o.kind === 'ruby'), most = max(...L.map((o) => o.l)); for (const o of L) chains.splice(chains.indexOf(o), 1);
  L.forEach((o, i) => { const a = o.path[0], z = o.path.at(-1), way = vec.unit(vec.sub(z, a)), tip = vec.add3(z, way, o.l * 0.42), side = vec.unit(vec.cross(way, vec.unit(vec.cross(way, o.side[1] ** 2 > 0.5 ? [1, 0, 0] : [0, 1, 0])))), face = vec.unit(vec.cross(side, way)), W = o.w * 0.62, n = 7, wide = (t) => W * (0.35 + 1.1 * sin(PI * min(1, t * 0.86 + 0.1))) * (t > 0.8 ? 1 - ((t - 0.8) / 0.2) ** 1.4 : 1); B.beam(a, tip, 0.07, 0.12, INK.gold); if (B.S.fit) return;
    for (const f of [1, -1]) { const P = [], N = [], I = [], U = [], K = []; for (let j = 0; j <= n; j++) { const t = j / n, c = vec.add3(a, vec.sub(tip, a), t), w = max(0.01, wide(t)); for (const s of [-1, 0, 1]) { P.push(...vec.add3(vec.add3(c, side, s * w), face, (s ? 0 : 0.09) + f * 0.02)); N.push(...face.map((v) => v * f)); U.push(s * 0.48 + 0.5, t * o.l * 0.3 + i * 0.3); const P_ = PLUMES[o.l > most * 0.64 ? 0 : o.l > most * 0.4 ? 1 : 2], e_ = t * (P_.length - 1), a_ = min(P_.length - 2, floor(e_)), m_ = (s ? 0.62 : 1.15) * (0.85 + 0.3 * sin(i * 2.7)); K.push([0, 1, 2].map((k) => lerp(P_[a_][k], P_[a_ + 1][k], e_ - a_) * m_)); } if (j) for (const k of [0, 1]) { const e = (j - 1) * 3 + k, g = e + 3; I.push(...(f > 0 ? [e, e + 1, g + 1, e, g + 1, g] : [e, g + 1, e + 1, e, g, g + 1])); } } B.push('plume', INK.ruby, P, N, I, U, { tone: K, jit: 0.1 }); } });
}
// bars that follow one another are one bent thing
function run(q, L, p) {
  const { B } = q, F = B, { ink, kind, w, d } = L, fam = FAMILY[kind]; let path = L.path, l = 0; for (let i = 1; i < path.length; i++) l += hypot(...vec.sub(path[i], path[i - 1]));
  if (L.glow || kind === 'ruby') { for (let i = 1; i < path.length; i++) glassBar(q, path[i - 1], path[i], w, d, L.side); return; }
  if (path.length === 2 && fam !== 'stone') {
    const [a, z] = path, big = max(w, d); if (fam === 'metal' && big < 0.5 && abs(w - d) < 0.05) { F.rod(a, z, big * 0.46, ink, { n: 10 }); if (big > 0.12) for (const t of [0.04, 0.96]) F.rod(vec.add3(a, vec.sub(z, a), t - 0.02), vec.add3(a, vec.sub(z, a), t + 0.02), big * 0.62, kind === 'gold' ? INK.brass : INK.gold, { n: 10 }); return; }
    F.sweep(path, PRO.bar(d, w), L.side, ink); if (big > 0.5 && fam === 'wood') for (const t of [0.06, 0.94]) { const m = vec.add3(a, vec.sub(z, a), t), u = vec.unit(vec.sub(z, a)); F.sweep([vec.add3(m, u, -0.09), vec.add3(m, u, 0.09)], PRO.bar(d * 1.12, w * 1.12), L.side, INK.iron); } return;
  }
  // smooth it, unless it has real corners
  const turnAt = (i) => vec.dot(vec.unit(vec.sub(path[i], path[i - 1])), vec.unit(vec.sub(path[i + 1], path[i]))), shut = !!L.shut && path.length > 4; if (shut) path = path.slice(0, -1); const n = path.length;
  if (n > 2) { const at = (i) => (shut ? path[(i + n) % n] : path[clamp(i, 0, n - 1)]), out = [], m = n > 14 ? 2 : 3, bend = (i) => shut || (i > 0 && i < n - 1 && turnAt(i) > 0.55); for (let i = 0; i < (shut ? n : n - 1); i++) for (let j = 0; j < m; j++) { const t = j / m, [a, b, c_, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)], A = bend(i) || i === 0, Z = bend(i + 1) || i === n - 2; out.push([0, 1, 2].map((v) => { const t0 = A ? (c_[v] - a[v]) / 2 : c_[v] - b[v], t1 = Z ? (e[v] - b[v]) / 2 : c_[v] - b[v]; return (2 * t ** 3 - 3 * t * t + 1) * b[v] + (t ** 3 - 2 * t * t + t) * t0 + (-2 * t ** 3 + 3 * t * t) * c_[v] + (t ** 3 - t * t) * t1; })); } if (!shut) out.push(path.at(-1)); path = out; }
  const front = L.side[2] < -0.05 ? L.side.map((v) => -v) : L.side, thick = min(w, d), more = { closed: shut, joint: fam === 'stone' && thick > 0.34 ? clamp(thick * 0.8, 0.5, 1.4) : 0 };
  if (thick < 0.24 || fam === 'wood') { F.sweep(path, thick < 0.24 ? PRO.bar(d, w) : PRO.mould(d, w), front, ink, more); return; }
  F.sweep(path, both(d, w), front, ink, { ...more, ...(thick > 0.8 && { coat: 'wall' }) }); if (fam === 'stone' && thick > 0.7) for (const s of [1, -1]) F.sweep(path.map((v) => vec.add3(v, front, s * w * 0.47)), PRO.bead(0.035), front, INK.gold, { ...more, joint: 0, ends: false });
}
// a rib that has hollows on both of its faces
const both = (w, d) => [[w / 2, 0], [w * 0.5, d * 0.24], [w * 0.38, d * 0.3], [w * 0.32, d * 0.42], [w * 0.18, d * 0.5], [-w * 0.18, d * 0.5], [-w * 0.32, d * 0.42], [-w * 0.38, d * 0.3], [-w * 0.5, d * 0.24], [-w / 2, 0], [-w * 0.5, -d * 0.24], [-w * 0.38, -d * 0.3], [-w * 0.32, -d * 0.42], [-w * 0.18, -d * 0.5], [w * 0.18, -d * 0.5], [w * 0.32, -d * 0.42], [w * 0.38, -d * 0.3], [w * 0.5, -d * 0.24]].reverse();
function glassBar({ B }, a, z, w, d, side) { if (B.S.fit) { B.beam(a, z, w, d, INK.dark); return; } const t = vec.unit(vec.sub(z, a)), l = hypot(...vec.sub(z, a)), up = abs(t[1]) > 0.7, f = up ? vec.unit(vec.cross(side, t)) : side, s = vec.unit(vec.cross(t, f)), n = f[2] < 0 ? f.map((v) => -v) : f, W = w / 2, Q = [[a, -1], [a, 1], [z, 1], [z, -1]].flatMap(([p, e]) => vec.add3(vec.add3(p, s, e * W), n, d / 2)); B.push('lancet', INK.ruby, Q, [...n, ...n, ...n, ...n], [0, 1, 2, 0, 2, 3], [0, 0, w / 2, 0, w / 2, l / 4, 0, l / 4]); }

// drums, cones and wheels, and floors with more than four corners
function round_(q, o, p) {
  const { B, c } = q, { a, z, l, r0, r1, n, ink, kind } = o, fam = FAMILY[kind], up = o.prism && hypot(a[0] - z[0], a[2] - z[2]) < 0.02 * l + 1e-3;
  if (o.glow || kind === 'ruby') { if (kind === 'ruby') { B.rod(a, z, r0, INK.ruby, { end: max(0.01, r1), coat: 'lancet', n: 14 }); return; } if (r0 > 0.2) fire(c, a[0], a[1] + 0.05, a[2], min(0.6, r0 * 0.8), { power: 1.4, lamp: r0 > 0.5 ? 0.7 : 0 }); else fire(c, a[0], a[1], a[2], 0.11, { power: 0.25 }); return; }
  if (o.b.tint === C.fire) return;
  const regular = o.b.ends[0].every((v) => abs(hypot(...vec.sub(v, a)) - r0) < 0.05 * r0 + 0.01);
  if (!regular) { slab(q, o); return; }
  if (!up) { const N = n >= 8 ? 24 : n, more = { n: N, end: max(0.01, r1) }; B.rod(a, z, r0, ink, more); if (l > r0 * 0.7 && r0 > 0.25) for (const t of [0.07, 0.93]) { const m = (e) => vec.add3(a, vec.sub(z, a), e), r = r0 + (r1 - r0) * t; B.rod(m(t - 0.03), m(t + 0.03), r * 1.05, fam === 'stone' ? ink : INK.gold, { n: N }); } return; }
  const base = max(a[1], LOW), cut = r0 + ((r1 - r0) * (base - a[1])) / l, h = z[1] - base, F = B.at(a[0], base, a[2]); if (h <= 0) return; sunk(B, a[0], a[2], r0, r0, base, 0);
  if (n === 4 && r1 < 0.15 && h > r0) { P.spirelet(F, [0, 0, 0], r0 * 1.414, h, { ink: fam === 'stone' ? INK.dark : ink, leaf: fam === 'stone' ? INK.pale : INK.gold, a: 0 }); return; }
  if (r1 < 0.16 && h > r0 * 0.7 && r0 > 0.3 && kind !== 'gold') { const N = clamp(n, 6, 12); F.turn([0, 0, 0], [[cut * 1.04, 0], [cut * 1.04, 0.12], [cut * 0.94, 0.2], [cut * 0.5, h * 0.42], [cut * 0.2, h * 0.78], [0.05, h * 0.98]], ink, { n: N, flat: true }); for (let i = 0; i < N; i++) { const t = ((i + 0.5) / N) * TAU; for (const [u, v] of [[0, 1], [1, 2]]) { const pts = [[cut * 0.96, 0.18], [cut * 0.52, h * 0.42], [0.08, h * 0.96]], [A, Z] = [pts[u], pts[v]]; F.rod([sin(t) * A[0], A[1], cos(t) * A[0]], [sin(t) * Z[0], Z[1], cos(t) * Z[0]], r0 * 0.05, fam === 'stone' ? INK.pale : INK.gold, { n: 5 }); } } P.finial(F, [0, h * 0.95, 0], max(0.3, r0 * 0.4), fam === 'stone' ? INK.pale : INK.gold); return; }
  if (/gold|brass|verdigris|bronze/.test(kind) && r1 < r0 * 0.62 && h > r0 * 1.05 && h < r0 * 3) { P.bell(F, 0, h * 1.12, { ink }); return; }
  if (/lilac|bloom/.test(kind)) { P.spray(B, F, [0, h / 2, 0], max(r0, r1) * 1.05, 26); return; }
  if (r0 < 0.16 && r1 < 0.2) { F.turn([0, 0, 0], h > 0.6 ? [[r0 * 1.5, 0], [r0 * 1.5, 0.03], [r0, 0.07], [r0, h * 0.42], [r0 * 1.5, h * 0.44], [r0 * 1.5, h * 0.47], [r0, h * 0.5], [r1, h - 0.03], [r1 * 1.3, h - 0.02], [0, h]] : [[r0, 0], [r1, h], [0, h]], ink, { n: 10 }); return; }
  const wood = fam === 'wood', b = clamp(min(r0 * 0.1, h * 0.16), 0.02, 0.3), sides = wood && n < 9 ? n : max(18, min(40, round(r0 * 12)));
  if (h < r0 * 0.9 && !(fam === 'stone' && r1 > 4 && h > 2.4)) { const t = r1 - cut; F.turn([0, 0, 0], [[0, 0], [cut - b, 0], [cut, b * 0.6], [cut + t * 0.4, h * 0.45], [r1 + b * 0.2, h * 0.62], [r1 + b * 0.5, h * 0.72], [r1 + b * 0.5, h - b * 0.6], [r1, h], [0, h]], ink, { n: sides, coat: fam === 'stone' ? 'carved' : undefined }); if (kind !== 'gold' && r0 > 0.5 && h > 0.12) F.turn([0, 0, 0], [[r1 + b * 0.45, h * 0.7], [r1 + b * 0.5 + 0.025, h * 0.74], [r1 + b * 0.5 + 0.025, h * 0.8], [r1 + b * 0.45, h * 0.84]], INK.gold, { n: sides }); return; }
  if (fam === 'stone' && r1 > 4 && h > 2.4) { // a round platform: courses of ashlar under a cornice, with a ring of small blind arches where it can be seen
    const N = round(r1 * 2.6) * 2, R_ = (y) => cut + ((r1 - cut) * y) / h, y0 = max(0, h - 5.4); F.turn([0, 0, 0], [[cut, 0], [R_(h - 0.9), h - 0.9]], INK.dark, { n: 40, coat: 'wall', soft: true }); F.turn([0, 0, 0], [[R_(h) - 0.02, h - 0.95], [r1 + 0.08, h - 0.8], [r1 + 0.12, h - 0.55], [r1 + 0.36, h - 0.3], [r1 + 0.4, h - 0.06], [r1 + 0.3, h], [0, h]], INK.pale, { n: 48, coat: 'carved' }); F.turn([0, 0, 0], [[r1 + 0.12, h - 0.52], [r1 + 0.17, h - 0.48], [r1 + 0.17, h - 0.42], [r1 + 0.12, h - 0.38]], INK.gold, { n: 48 });
    if (!q.far && h > 5) for (let i = 0; i < N; i++) { const t = (i / N) * TAU; if (cos(t) < -0.35) continue; const w = ((TAU * r1) / N) * 0.62, G_ = F.child([0, 0, 0], t).child([0, 0, R_(h - 2.4) + 0.02]); G_.draw(P.outline(w, y0 + 1, h - 2.4, w * 0.8, 0, 4).map(([x, y]) => [x, y, 0.02]), PRO.mould(0.2, 0.24), INK.pale, { ends: false }); } return;
  }
  // a tall one: a foot, a shaft with small columns on it if it is large, and a head
  F.turn([0, 0, 0], [[cut * 1.08, 0], [cut * 1.08, b * 1.4], [cut * 1.02, b * 2], [cut, b * 2.6], [r1, h - b * 2.6], [r1 * 1.04, h - b * 2], [r1 * 1.1, h - b * 1.2], [r1 * 1.1, h - b * 0.2], [r1, h], [0, h]], ink, { n: sides, flat: wood && n < 9 });
  if (r0 > 0.9 && fam !== 'metal') { const m = wood ? n : 12; for (let i = 0; i < m; i++) { const t = ((i + 0.5) / m) * TAU, k = wood ? 1.0 : 1.03; F.rod([sin(t) * cut * k, b * 2, cos(t) * cut * k], [sin(t) * r1 * k, h - b * 2, cos(t) * r1 * k], clamp(r0 * 0.07, 0.06, 0.24), wood ? INK.pine : INK.pale, { n: 7 }); } for (let v = 5.5; v < h - 2; v += 5.5) { const r = cut + ((r1 - cut) * v) / h; F.turn([0, v, 0], [[r, -0.16], [r * 1.12, -0.1], [r * 1.12, 0.1], [r, 0.16]], INK.gold, { n: sides }); } }
  else if (fam === 'metal' && h > 1) F.turn([0, h * 0.5, 0], [[(cut + r1) / 2, -b], [(cut + r1) / 2 + b * 0.6, -b * 0.5], [(cut + r1) / 2 + b * 0.6, b * 0.5], [(cut + r1) / 2, b]], kind === 'gold' ? INK.brass : INK.gold, { n: sides });
}
// a flat thing with corners of its own: a floor, or a wedge
function slab(q, { b, ink, a, z }) { const { B } = q, A = b.ends[0], Z = b.ends[1], n = A.length, V = [], N = [], I = [], c = mid([a, z]), face = (L) => { let m = vec.unit(vec.cross(vec.sub(L[1], L[0]), vec.sub(L[2], L[0]))); if (vec.dot(m, vec.sub(mid(L), c)) < 0) { m = m.map((v) => -v); L = L.toReversed(); } const i = V.length / 3; for (const v of L) { V.push(...v); N.push(...m); } for (let j = 1; j < L.length - 1; j++) I.push(i, i + j, i + j + 1); }; for (let i = 0; i < n; i++) { const j = (i + 1) % n; face([A[i], B2(Z, i), B2(Z, j), A[j]]); } face(A); face(Z); if (B.S.fit) { const h = hypot(...vec.sub(z, a)); for (let i = 0; i < n; i++) B.beam(c, mid([A[i], Z[i]]), min(1, h), min(1, h), ink); return; } B.push(FAMILY[TINT.get(b.tint)] === 'stone' ? 'carved' : 'chalk', ink, V, N, I); }
const B2 = (Z, i) => Z[i];

// what goes on down under the clouds has its foot where nobody looks: the check for floating stones is told so
function sunk(B, x, z, w, d, base, yaw) { if (B.S.fit && base <= LOW + 0.01) B.as('adrift', () => B.at(x, base, z, yaw).box([0, 0, 0], [w, 0.3, d], INK.dark)); }
// a four-sided spire: courses of stone, a pale rib up each edge with leaves on it, a gold finial
function spire(q, o) {
  const { B } = q, { a, z, ink, l } = o, side = (P) => hypot(...vec.sub(P[1], P[0])), w = side(o.b.ends[0]), t = side(o.b.ends[1]), [u, v] = o.b.ends[0], F = B.at(a[0], a[1], a[2], atan2(-(v[2] - u[2]), v[0] - u[0])), wood = FAMILY[o.kind] !== 'stone';
  F.loft([0, 0, 0], w, w, [[0, 0], [(t - w) / 2, l]], ink, wood ? {} : { coat: 'wall' }); if (w < 1 || q.far) return; const e = min(0.34, w * 0.07); for (const i of SIDES) for (const j of SIDES) { const A = [(i * w) / 2, 0, (j * w) / 2], Z = [(i * t) / 2, l, (j * t) / 2]; F.draw([A, Z], PRO.mould(e, e), wood ? INK.gold : INK.pale, { ends: false }); if (!wood && l > 5) if (!B.S.fit) for (let k = 1, n = round(l / 1.7); k < n; k++) P.crocket(F, A.map((x, m) => (x + ((Z[m] - x) * k) / n) - (m === 1 ? 0.1 : (m ? j : i) * 0.16)), e * 1.7, [0, atan2(i, j), 0]); }
  if (!wood) for (let k = 1, n = max(2, round(l / 3.6)); k < n; k++) { const s = w + ((t - w) * k) / n; F.loft([0, (l * k) / n, 0], s, s, [[0, 0], [0.07, 0.05], [0.07, 0.17], [0, 0.24]], INK.pale, { coat: 'carved' }); } if (t < 0.6) P.finial(F, [0, l - 0.35, 0], clamp(w * 0.3, 0.6, 1.6), INK.gold);
}
function square(q, o, p) {
  if (o.prism && o.l > 1 && o.b.ends[0].length === 4) { const side = (P) => hypot(...vec.sub(P[1], P[0])), w0 = side(o.b.ends[0]), w1 = side(o.b.ends[1]); if (o.b.ends[0][0][1] < o.b.ends[1][0][1] && w0 > 0.4 && w1 < w0 * 0.72 && abs(w0 - o.d) < 0.05 * w0) { spire(q, o); return; } }
  const { B, c } = q, { kind, ink } = o, fam = FAMILY[kind], s = sizeOf(o.b); let yaw = s.yaw; if (cos(yaw) < -0.01) yaw += PI; let { w, d } = s; if (s.h <= 0.004) return;
  const base = max(s.y, LOW), h = s.y + s.h - base; if (h <= 0) return; sunk(B, s.x, s.z, w, d, base, yaw); const F = B.at(s.x, base, s.z, yaw), seen = [0, 1, 2, 3].filter((i) => cos(yaw + i * H) > -0.3), long = max(w, d), slim = min(w, d);
  if (kind === 'ruby' && h > 1.2 && slim < 0.3 && !B.S.fit) { // a piece of a window: what is left of it ends in splinters
    for (const o_ of [0, PI]) { const Q = F.child([0, 0, 0], o_), n = max(3, round(w / 0.45)), luck = (i) => { const v = sin(i * 12.98 + s.x + s.z * 7.1 + o.a[0] * 3.1 + o.a[1] * 5.7) * 43758.5; return v - floor(v); }, L = [[-w / 2, 0], [w / 2, 0]]; for (let i = n; i >= 0; i--) L.push([(i / n - 0.5) * w, h - luck(o_ ? n - i : i) * min(1.6, h * 0.42) * (i % 2 ? 1 : 0.35)]); Q.pane(L, 0.03, 'lancet', (x, y) => [x / 2.8 + 0.25, y / 5.6], shade(INK.ruby, 0.8)); } return;
  }
  if (o.glow || kind === 'ruby') { if (kind === 'ruby' && B.S.fit) F.box([0, 0, 0], [w, h, d], INK.dark); else if (kind === 'ruby') for (const i of seen) { const L = i % 2 ? d : w, D = i % 2 ? w : d; if (L > 0.3) F.child([0, 0, 0], i * H).child([0, 0, D / 2]).pane([[-L / 2, 0], [L / 2, 0], [L / 2, h], [-L / 2, h]], 0, 'lancet', (x, y) => [x / 2.6 + 0.25, y / 5.2]); } else if (h < 0.1) return; else fire(c, s.x, base, s.z, min(0.5, slim * 0.6)); return; }
  if (fam === 'stone') { stoneBox(q, F, { ...s, y: base, w, d, h, yaw, seen, long, slim, kind, ink }, p); return; }
  if (fam === 'wood') {
    if (slim < 0.42 && h > 0.7 && long < 0.42) { if (h < 1.7 && !p.set) { F.box([0, 0, 0], [w, h * 0.12, d], ink); F.box([0, h * 0.88, 0], [w, h * 0.12, d], ink); F.turn([0, h * 0.12, 0], [[0.42, 0], [0.3, 0.06], [0.52, 0.24], [0.26, 0.55], [0.3, 0.72], [0.46, 0.76]].map(([r, y]) => [r * slim, y * h]), ink, { n: 9 }); } else { F.box([0, 0, 0], [w, h, d], ink, { b: slim * 0.16 }); if (!p.set) for (const y of [0, h - 0.18]) F.box([0, y, 0], [w * 1.25, 0.18, d * 1.25], kind === 'black' ? INK.iron : INK.gold); } return; }
    if (h > 0.85 && long > 0.9 && slim > 0.25 && (kind !== 'black' || (h > 3 && long > 1.6))) { P.casework(F, w, h, d, { ink, faces: seen, cap: h > 2 && !p.set, gilt: !p.set, tracery: h > 1.4, far: q.far }); return; }
    // boards, laid beside each other
    const flat = h < 0.4 && slim > 0.42; if (flat && !q.far) { const m = max(2, round(slim / 0.28)), along = w >= d; for (let i = 0; i < m; i++) { const e = ((i + 0.5) / m - 0.5) * slim; F.box(along ? [0, 0, e] : [e, 0, 0], along ? [w, h - B.R(0.008), slim / m - 0.012] : [slim / m - 0.012, h - B.R(0.008), d], i % 3 ? ink : shade(ink, 0.84)); } if (long > 2 && h > 0.14 && !p.set) for (const i of seen) { const L = i % 2 ? d : w, D = i % 2 ? w : d; F.child([0, 0, 0], i * H).box([0, h * 0.25, D / 2], [L + 0.03, min(0.06, h * 0.3), 0.04], INK.gold); } return; }
    F.box([0, 0, 0], [w, h, d], ink); return;
  }
  if (fam === 'metal' && h > 1.3 && h > long && long > 0.5 && !p.set) { // a post of cast work: a foot, a panel with a pointed arch on each side, and a cap
    const e = min(0.16, slim * 0.14), f = min(0.5, h * 0.14); F.loft([0, 0, 0], w * 0.86, d * 0.86, [[e, 0], [e, f * 0.6], [0, f], [0, h - f], [e, h - f * 0.6], [e, h - f * 0.1], [0, h]], shade(ink, 0.72)); for (const i of seen) { const L = (i % 2 ? d : w) * 0.86, D = (i % 2 ? w : d) * 0.86, Q = F.child([0, 0, 0], i * H).child([0, 0, D / 2]), a = L * 0.62; if (h - 2.6 * f > a) { Q.draw(P.outline(a, f * 1.3, h - f * 1.3 - a * 0.8, a * 0.8, 0, 5).map(([x, y]) => [x, y, 0.02]), PRO.mould(L * 0.1, 0.09), INK.gold, { ends: false }); Q.turn([0, f * 1.3 + (h - 2.6 * f) * 0.42, 0], [[0, 0], [a * 0.22, 0.02], [a * 0.24, 0.05], [0, 0.09]], INK.gold, { a: [H, 0, 0], n: 8 }); } } return;
  }
  if (fam === 'metal') { if (long > 1.4 && h < 1.4 && h > 0.1) { P.moulding(F, [0, 0, 0], w * 0.97, d * 0.97, h, min(0.14, h * 0.3), ink); if (!q.far && long > 3) for (const i of seen) { const L = i % 2 ? d : w, D = i % 2 ? w : d, G_ = F.child([0, h * 0.72, 0], i * H), m = round(L / 0.62); for (let j = 0; j < m; j++) G_.turn([((j + 0.5) / m - 0.5) * L * 0.95, 0, D * 0.485 + min(0.13, h * 0.29)], [[0.07, 0], [0.06, 0.04], [0, 0.06]], kind === 'gold' ? INK.brass : INK.gold, { a: [H, 0, 0], n: 6 }); } } else F.box([0, 0, 0], [w, h, d], ink, { b: min(0.05, slim * 0.16) }); return; }
  F.box([0, 0, 0], [w, h, d], ink, { b: min(0.05, 0.14 * min(w, h, d)) }); if (kind === 'page' && h > 0.5 && long > 2) F.loft([0, h * 0.5, 0], w, d, [[0, 0], [0.01, 0.01], [0, 0.02]], INK.gold);
}
function stoneBox(q, F, s, p) {
  const { B } = q, { w, d, h, y, long, slim, kind, ink, seen, yaw } = s, tone = kind === 'pale' ? INK.pale : ink;
  if (p.set) { F.box([0, 0, 0], [w, h, d], tone, { b: min(0.05, 0.14 * min(w, h, d)), coat: 'carved' }); return; }
  // a course that lies across something
  if (h < 1.7 && long > h * 1.6) { if (h < 0.09) { F.box([0, 0, 0], [w, h, d], tone); return; } P.moulding(F, [0, 0, 0], w - 0.1, d - 0.1, h, min(0.16, h * 0.32), tone, { gold: long > 1.6 && kind !== 'dark' && h > 0.2, coat: 'carved' }); return; }
  if (long < 1 || h < 1.5) { F.box([0, 0, 0], [w, h, d], tone, { b: min(0.07, 0.14 * min(w, h, d)), coat: 'carved' }); if (long > 0.9 && h > 0.8) F.loft([0, h * 0.86, 0], w, d, [[0, 0], [0.05, 0.05], [0.05, 0.14 * h], [0, 0.14 * h + 0.02]], INK.pale); return; }
  if (long < 3.4 && slim > long * 0.55 && h > 3) { pierOf(F, w, d, h, tone, kind); return; }
  const G0 = INK.stone; F.loft([0, 0, 0], w, d, [[0, 0], [0, h]], kind === 'dark' ? INK.dark : G0, { coat: 'wall' });
  // a tower ends in a spire of stone with a pinnacle at each corner
  if (h > 13 && slim > 3 && long < 11 && slim > long * 0.42 && kind !== 'dark' && !p.boxes.some((b) => max(...b.ends.flat().map((q) => q[1])) > y + h + 0.4)) {
    const T_ = h, rise = slim * 1.9; P.moulding(F, [0, T_ - 0.1, 0], w, d, 0.6, 0.28, INK.pale, { gold: true, coat: 'carved' }); F.loft([0, T_ + 0.45, 0], w * 0.78, d * 0.78, [[0, 0], [-slim * 0.36, rise]], INK.stone, { coat: 'wall' }); for (const i of SIDES) for (const j of SIDES) { F.draw([[i * w * 0.39, T_ + 0.45, j * d * 0.39], [i * (w * 0.39 - slim * 0.35), T_ + 0.45 + rise, j * (d * 0.39 - slim * 0.35)]], PRO.mould(0.34, 0.3), INK.pale, { ends: false }); P.pinnacle(F.child([i * w * 0.42, 0, j * d * 0.42]), slim * 0.17, T_ + 0.4, T_ + 0.4 + rise * 0.3, slim * 0.42, { far: true }); } P.finial(F, [0, T_ + 0.35 + rise, 0], 1.4, INK.gold); }
  // whatever is a slice of a broken wall ends in loose stones
  if (w < 2.7 && h > 5) for (let i = 0; i < 3; i++) { const v = B.R(0.32, 0.62), e = B.R(0.24, 0.5); F.box([(i - 1) * w * 0.31, h - 0.08, B.R(-0.2, 0.2) * d], [w * B.R(0.26, 0.36), v, d * B.R(0.5, 0.92)], shade(G0, 0.95), { a: B.R(-0.09, 0.09), b: 0.06, coat: 'carved' }); void e; }
  if (kind === 'dark') return; const top = y + h, [gap, near, high] = q.c.lay.P.reduce((a, p) => { const e = hypot(p.x - s.x, p.z - s.z) - p.bound; return e < 34 ? [min(a[0], e), min(a[1], p.y), max(a[2], p.y)] : [min(a[0], e), a[1], a[2]]; }, [1e9, 1e9, -1e9]), afar = q.far && gap > 34, seenAt = (v) => afar || (v > near - 10 && v < high + 19) || v > top - 13;
  const stage = afar ? 9 : 6.4; if (!afar && long > 7 && h > 7) for (const i of seen) { const L = i % 2 ? d : w, D = i % 2 ? w : d, m = round(L / 5.6), hi = min(top - 0.8, high + 21), lo = max(y, near - 12); if (m < 2 || hi - lo < 5) continue; const Q = F.child([0, -y, 0], i * H).child([0, 0, D / 2]); for (let j = 1; j < m; j++) { const [X, , Z] = Q.world([(j / m - 0.5) * L, 0, 0.4]); if (q.c.glazed.some(([o_, W, g0, g1]) => g1 > lo && g0 < hi && hypot(o_.x - X, o_.y - Z) < W / 2 + 0.9)) continue; Q.loft([(j / m - 0.5) * L, lo, 0], 1.05, 0.9, [[0.14, 0], [0.14, (hi - lo) * 0.36], [0, (hi - lo) * 0.36 + 0.5], [0, (hi - lo) * 0.82], [-0.3, hi - lo]], INK.stone, { coat: 'wall' }); Q.loft([(j / m - 0.5) * L, lo + (hi - lo) * 0.62, 0], 1.05, 0.9, [[0, 0], [0.09, 0.08], [0.09, 0.26], [0, 0.36]], INK.pale); } }
  for (const i of seen) {
    const L = i % 2 ? d : w, D = i % 2 ? w : d; if (L < 1) continue; const Q = F.child([0, -y, 0], i * H).child([0, 0, D / 2]), n = max(1, round(L / (afar ? 3.4 : 2.2))), a = L / n, down = afar ? max(y, top - 22) : y;
    for (let v = floor(down / stage) * stage; v < top; v += stage) {
      if (!seenAt(v)) continue; const y0 = max(v + 0.5, down + 0.2), y1 = min(v + stage - 0.35, top - 0.5); if (v > down && v < top - 0.8) { Q.draw([[-L / 2, v + 0.1, 0.02], [L / 2, v + 0.1, 0.02]], PRO.mould(0.42, 0.34), INK.pale, { ends: false }); Q.draw([[-L / 2, v + 0.26, 0.17], [L / 2, v + 0.26, 0.17]], PRO.bead(0.03), INK.gold, { ends: false }); }
      if (y1 - y0 < 2.2) continue; for (let j = 0; j < n; j++) { const x = ((j + 0.5) / n - 0.5) * L, W = min(a * 0.66, 1.9), b = W * 0.95, O_ = P.outline(W, y0, y1 - b, b, 0, 4).map(([u, e]) => [u + x, e]); if (y1 - b < y0 + 0.4) continue; Q.pane(O_, 0.015, 'chalk', (u, e) => [u, e], shade(INK.dark, 0.34)); Q.draw(O_.map(([u, e]) => [u, e, 0.04]), PRO.mould(0.2, 0.2), INK.pale, { ends: false }); if (!q.far && W > 1) Q.draw([[x, y0, 0.03], [x, y1 - b * 0.4, 0.03]], PRO.mould(0.12, 0.1), INK.stone, { ends: false }); }
    }
  } void yaw;
}
// a pier: a square core with a round shaft at each corner and on each face, on a moulded foot
export function pierOf(F, w, d, h, ink, kind = 'stone') {
  const b = min(0.55, h * 0.1), a = min(w, d), r = a * 0.12; F.loft([0, 0, 0], w * 0.8, d * 0.8, [[0, 0], [0, h]], kind === 'pale' ? INK.pale : ink, { coat: 'wall' }); F.loft([0, 0, 0], w * 0.8, d * 0.8, [[a * 0.16, 0], [a * 0.16, b], [a * 0.11, b * 1.3], [a * 0.12, b * 1.5], [a * 0.04, b * 1.9], [0, b * 2]], INK.stone, { coat: 'carved' });
  for (const s of SIDES) for (const t of SIDES) F.rod([s * w * 0.4, b * 1.7, t * d * 0.4], [s * w * 0.4, h - b, t * d * 0.4], r, shade(INK.stone, 1.12), { n: 9, coat: 'wall' }); for (let i = 0; i < 4; i++) { const D = i % 2 ? w : d, G_ = F.child([0, 0, 0], i * H); G_.rod([0, b * 1.7, D * 0.42], [0, h - b, D * 0.42], r * 0.8, INK.stone, { n: 8, coat: 'wall' }); }
  for (let v = 4.6; v < h - 2.4; v += 4.8) { F.loft([0, v, 0], w * 0.8, d * 0.8, [[a * 0.02, 0], [a * 0.14, 0.09], [a * 0.14, 0.3], [a * 0.02, 0.4]], INK.pale, { coat: 'carved' }); F.loft([0, v + 0.16, 0], w * 0.8, d * 0.8, [[a * 0.14, 0], [a * 0.14 + 0.02, 0.015], [a * 0.14 + 0.02, 0.055], [a * 0.14, 0.07]], INK.gold, { top: false }); }
  F.loft([0, h - b * 1.4, 0], w * 0.8, d * 0.8, [[0, 0], [a * 0.05, b * 0.3], [a * 0.05, b * 0.45], [a * 0.12, b], [a * 0.18, b * 1.1], [a * 0.18, b * 1.4]], INK.pale, { coat: 'carved' }); F.loft([0, h - b * 0.3, 0], w * 0.8, d * 0.8, [[a * 0.18, 0], [a * 0.19 + 0.01, 0.02], [a * 0.19 + 0.01, 0.07], [a * 0.18, 0.09]], INK.gold, { top: false });
}

/* ---------- the run through the plan ---------- */
export function survey(c, spec, more = {}) {
  const { lay, plan } = c, lost = /^(footing|leg|under arch|far tower)$/;
  const wrapped = { ...spec, build(k) {
    const over = lampKit(k, c, plan), craft = { ...crafts(c, k), ...more.craft?.(c, k) }; for (const n of ['lantern', 'spool', 'tower', 'saint']) delete over[n];
    const afar = (what, p, angle, w, d, make) => plan.later(p, (Q) => { sunk(Q.B, p.x, p.y, w, d, LOW, turn(angle)); Q.B.as(what, () => make(Q.B.at(p.x, 0, p.y, turn(angle)), round(abs(p.x * 3 + p.y)) + 1)); }, `far ${round(p.x)} ${round(p.y)}`);
    Object.assign(k, over, {
      craft, standard: (p, y, lit = true) => plan.later(p, (Q) => Q.B.as('lantern', () => lantern(c, Q.B.at(p.x, y, p.y, p.x), 2.9, lit))), bowl: (p, y, { r = 1, h = 1.3, lit = true } = {}) => plan.later(p, (Q) => Q.B.as('brazier', () => brazier(c, Q.B.at(p.x, lay.shapeOf(p.x, p.y) ? y : y - 0.55, p.y, p.x), r, h, lit))),
      chandelier: (p, y, d = 4.5, top = y + 7) => plan.later(p, (Q) => Q.B.as('chandelier', () => { const F = Q.B.at(p.x, y, p.y); lantern(c, F.child([0, -0.6, 0]), 0, true, 1.3); P.chain(F, [0, 0.9, 0], [0, top - y, 0]); })),
      corbel: (e, p, y, w = 1.6) => plan.later(p, (Q) => Q.B.as('corbel', () => console_(Q.B, e, p, y, w))), islet: (p, y, r, ruin = 9) => plan.later(p, (Q) => { const F = Q.B.at(p.x, 0, p.y); Q.B.as('adrift', () => islet(Q, F, y, r, ruin, p.x + p.y)); }, `far ${round(p.x)} ${round(p.y)}`),
      nave: (p, w, L, top, { angle = 0 } = {}) => afar('nave', p, angle, L, w, (F, seed) => ruins.nave(F, w, L, LOW, top, seed)), keep: (p, w, top, { angle = 0 } = {}) => afar('keep', p, angle, w, w, (F, seed) => ruins.keep(F, w, LOW, top, seed)),
      aqueduct: (a, b, top, { broken = 4 } = {}) => { const p = k.mix(a, b, 0.5), L = hypot(b.x - a.x, b.y - a.y), t = { x: (b.x - a.x) / L, y: (b.y - a.y) / L }, over_ = (x) => [-3, 0, 3].some((u) => [-3, 0, 3].some((v) => lay.shapeOf(p.x + t.x * (x + u) - t.y * v, p.y + t.y * (x + u) + t.x * v))); afar('viaduct', p, (atan2(t.y, t.x) * 180) / PI, L, 2, (F, seed) => ruins.aqueduct(F, L, top, LOW, broken, seed, over_)); },
      facade: (p, w, h, y, angle = 0) => afar('front', p, angle, w, 3, (F, seed) => ruins.facade(F, w, h, y, LOW, seed)),
    }, more.kit?.(k, over)); return spec.build(k);
  } }, built = stage(null, wrapped, { plan: lay.plan, floor: lay.floor }), hands = { crumbs() {}, 'hidden door': secret, 'fallen stone': fallen, pendulum: swinging, post: stake, dais: shrine, aisle: deck, 'gallery wall': null, 'brass corner': corner, 'book lectern': greatBook, ...more.hand };
  for (const p of built.pieces) {
    const under = p.what === 'leg' && p.boxes[0] && !lay.shapeOf((p.boxes[0].lo[0] + p.boxes[0].hi[0]) / 2, (p.boxes[0].lo[2] + p.boxes[0].hi[2]) / 2); // a leg under a machine, not under a floor
    if (!p.boxes.length || (lost.test(p.what) && !under) || hands[p.what] === null) { if (p.what !== 'footing' || !p.boxes.some((b) => TINT.get(b.tint) && !FAMILY[TINT.get(b.tint)])) continue; p.boxes = p.boxes.filter((b) => !FAMILY[TINT.get(b.tint)]); }
    const b = p.boxes[0], at = { x: (b.lo[0] + b.hi[0]) / 2, y: (b.lo[2] + b.hi[2]) / 2 }, set = p.set && more.sets?.[p.set], hand = hands[p.what];
    if (p.what === 'crumbs') { for (const e of p.boxes) if (e.tint !== C.wax) plan.later({ x: (e.lo[0] + e.hi[0]) / 2, y: (e.lo[2] + e.hi[2]) / 2 }, (Q) => { const o = sizeOf(e); Q.B.as('crumb', () => Q.B.box([o.x, o.y - 0.02, o.z], [o.w, o.h * 1.1, o.d], inkOf(e.tint), { a: [Q.B.R(-0.2, 0.2), o.yaw, 0], b: 0.05 })); }); continue; }
    plan.later(at, set ? (Q) => Q.B.as(p.set, () => set(Q, Q.B.at(p.at.x, p.at.floor, p.at.y, turn(p.at.angle ?? 0)), p)) : hand ? (Q) => hand(Q, p) : (Q) => dressed(Q, p));
  }
  return built;
}
// a secret way that stands open: a pointed doorcase as wide as the way itself, under a gable
function secret(Q, p) {
  const o = sizeOf(p.boxes[0]), long = max(o.w, o.d), F = Q.B.at(o.x, o.y, o.z, o.w > o.d ? o.yaw : o.yaw + H), w = long + 0.4, s = 2.6, b = w * 0.62;
  Q.B.as('doorcase', () => {
    for (const t of SIDES) { const x = t * (w / 2 + 0.36); F.box([t * (w / 2 + 1.02), -0.1, 0], [1.5, s + 0.1, 0.9], INK.stone, { coat: 'wall' }); P.moulding(F, [t * (w / 2 + 1.02), s, 0], 1.5, 0.9, 0.34, 0.12, INK.pale, { gold: true }); F.loft([x, -0.1, 0], 0.72, 1.3, [[0.12, 0], [0.12, 0.3], [0, 0.46], [0, s - 0.2], [0.1, s], [0.12, s + 0.1], [0.12, s + 0.3], [0, s + 0.34]], INK.pale); F.loft([x, s + 0.02, 0], 0.72, 1.3, [[0.12, 0], [0.135, 0.02], [0.135, 0.07], [0.12, 0.09]], INK.gold, { top: false }); P.pinnacle(F.child([x, 0, 0]), 0.62, s + 0.2, s + b + 0.9, 1.5, { far: true }); }
    const A = P.outline(w, s, s + 0.2, b, 0.3, 7).slice(1, -1); F.plate([...P.outline(w, s + 0.2, s + 0.2, b, 0.62, 7).slice(1, -1), ...P.outline(w, s + 0.2, s + 0.2, b, 0, 7).slice(1, -1).reverse()], 0.5, 1, INK.stone, { coat: 'wall' }); for (const z of SIDES) F.draw(A.map(([x, y]) => [x, y, z * 0.5]), PRO.mould(0.4, 0.3), INK.pale, { face: [0, 0, z], ends: false }); F.draw(P.outline(w, s + 0.2, s + 0.2, b, 0.62, 7).slice(1, -1).map(([x, y]) => [x, y, 0.5]), PRO.bead(0.04), INK.gold, { ends: false });
    P.finial(F, [0, s + b + 0.75, 0], 0.7, INK.gold);
  });
}
// the steps of a side chapel with what stands on them, and a gilt shrine with a saint in it on either side
function shrine(Q, p) {
  dressed(Q, p); const o = sizeOf(p.boxes[0]); Q.B.as('shrine', () => { const F = Q.B.at(o.x, 0, o.z, o.yaw), y = o.y + 0.02, z = -o.d * 0.1; for (const s of SIDES) {
    const G = F.child([s * (o.w * 0.5 + 1.5), 0, z]), w = 1.7, h = 3.1, a = w * 0.62; P.moulding(G, [0, y - 0.1, 0], w + 0.3, 1.3, 0.9, 0.14, INK.pale, { gold: true }); G.box([0, y + 0.8, -0.32], [w, h, 0.5], INK.aged);
    for (const t of SIDES) { G.rod([t * w * 0.42, y + 0.8, 0.22], [t * w * 0.42, y + 0.8 + h * 0.62, 0.22], 0.07, INK.gold, { n: 9 }); P.pinnacle(G.child([t * w * 0.5, 0, 0]), 0.34, y + 0.8, y + 0.9 + h, 0.9, { far: true }); } const O = P.outline(a * 1.2, y + 0.9, y + 0.8 + h * 0.62, a * 0.9, 0, 6); G.pane(O, -0.05, 'chalk', (u, v) => [u, v], INK.black); G.draw(O.map(([u, v]) => [u, v, 0.14]), PRO.mould(0.16, 0.3), INK.gold, { ends: false }); G.plate([[-w * 0.6, y + 0.8 + h], [w * 0.6, y + 0.8 + h], [0, y + 1.9 + h]], 0.18, 0.6, INK.gold); P.finial(G, [0, y + 1.85 + h, 0], 0.5, INK.gold);
    G.turn([0, y + 0.8, 0.12], [[0.26, 0], [0.24, 0.1], [0.2, 0.5], [0.24, 0.95], [0.26, 1.1], [0.12, 1.26], [0.13, 1.36], [0.15, 1.46], [0.1, 1.58], [0, 1.62]], INK.pale, { n: 12, coat: 'carved' }); if (!Q.B.S.fit) for (let i = 0; i < 5; i++) { const u = (i - 2) * 0.3, H_ = 0.2 + 0.09 * ((i * 3) % 4); G.rod([u, y + 0.8, 0.5], [u, y + 0.8 + H_, 0.5], 0.045, INK.wax, { n: 7 }); const [X, Y, Z] = G.world([u, y + 0.8 + H_, 0.5]); fire(Q.c, X, Y, Z, 0.09, { power: 0.3 }); }
  } });
}
// the open book of the third level: two leaves that arch out of the fold, written from edge to edge
function greatBook(Q, p) {
  const { B } = Q, leaf = (b) => TINT.get(b.tint) === 'page', leaves = p.boxes.filter(leaf); if (B.S.fit) { dressed(Q, p); return; } dressed(Q, { ...p, boxes: p.boxes.filter((b) => !leaf(b)) }); const N = 12;
  for (const b of leaves) { const [A, Z] = b.ends;
    // the thickness of the paper under each leaf
    const c = mid([...A, ...Z]); for (const f of [A, Z, ...A.map((_, i) => [A[i], A[(i + 1) % 4], Z[(i + 1) % 4], Z[i]])]) { let n = vec.unit(vec.cross(vec.sub(f[1], f[0]), vec.sub(f[2], f[0]))), out = vec.dot(n, vec.sub(mid(f), c)) > 0; if (!out) n = n.map((v) => -v); B.push('chalk', [0.8, 0.68, 0.48], f.flat(), [...n, ...n, ...n, ...n], out ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2], [0, 0, 1, 0, 1, 1, 0, 1], { jit: 0.02 }); }
    const edge = (E) => { const xs = E.map((q) => q[0]), x0 = min(...xs), x1 = max(...xs), topAt = (x) => max(...E.filter((q) => abs(q[0] - x) < 0.05).map((q) => q[1])); return [[x0, topAt(x0), E[0][2]], [x1, topAt(x1), E[0][2]]]; }, [a0, a1] = edge(A), [z0, z1] = edge(Z), inner = a0[1] < a1[1] ? 0 : 1, at = (s, t) => { const u = vec.add3(a0, vec.sub(a1, a0), s), v = vec.add3(z0, vec.sub(z1, z0), s), q = vec.add3(u, vec.sub(v, u), t), e = inner ? 1 - s : s; q[1] += 0.05 + 0.3 * sin(PI * min(1, e * 1.15)) * (1 - e * 0.35); return q; };
    const V = [], G_ = [], I = [], U = [], up = vec.cross(vec.sub(a1, a0), vec.sub(z0, a0))[1] > 0; for (let i = 0; i <= N; i++) for (let j = 0; j <= 1; j++) { const s = i / N, e = 0.01, t1 = vec.sub(at(min(1, s + e), j), at(max(0, s - e), j)), t2 = vec.sub(at(s, 1), at(s, 0)); let n = vec.unit(vec.cross(t1, t2)); if (n[1] < 0) n = n.map((v) => -v); V.push(...at(s, j)); G_.push(...n); U.push(s * 2, j * 2); if (i && j) { const k = i * 2; I.push(...(up ? [k - 2, k, k + 1, k - 2, k + 1, k - 1] : [k - 2, k + 1, k, k - 2, k - 1, k + 1])); } } B.push('chalk', [1.1, 0.96, 0.7], V, G_, I, U, { jit: 0.02 });
    const World = B.at(0, 0, 0, 0); for (let l = 0; l < 11; l++) { const t = 0.12 + (10 - l) * 0.073; for (let k = 0; k < 5; k++) { const s0 = 0.12 + k * 0.155, s1 = s0 + 0.1 + 0.045 * ((l * 7 + k * 3) % 3) / 2; if (l === 10 && k > 2) continue; const lift = (q) => [q[0], q[1] + 0.025, q[2]], big = l === 0 && k === 0; World.beam(lift(at(s0, t)), lift(at(s1, t)), 0.02, big ? 0.16 : 0.05, big ? INK.ruby : INK.ebony); } } }
}
// the brass that holds the corner of a book as large as a hall: a plate with a raised rim, a boss and four studs
function corner({ B }, p) {
  for (const b of p.boxes) { const s = sizeOf(b); s.h -= 1.5; const F = B.at(s.x, s.y, s.z, s.yaw), w = s.w * 0.8, d = s.d * 0.8, h = s.h * 0.86; F.box([0, 0, 0], [s.w * 0.86, s.h - 0.3, s.d * 0.86], INK.bronze); F.loft([0, s.h - h, 0], w, d, [[-0.3, 0], [0, 0.25], [0, h - 0.25], [-0.2, h]], shade(INK.bronze, 0.35)); for (const v of [0.24, h - 0.3]) F.loft([0, s.h - h + v, 0], w, d, [[0, 0], [0.09, 0.05], [0.09, 0.14], [0, 0.19]], INK.gold); for (let i = 0; i < 4; i++) { const L = i % 2 ? d : w, D = i % 2 ? w : d, G_ = F.child([0, s.h - h / 2, 0], i * H).child([0, 0, D / 2]); G_.turn([0, 0, 0], [[L * 0.2, 0], [L * 0.2, 0.07], [L * 0.13, 0.12], [L * 0.1, 0.24], [0, 0.32]], INK.gold, { a: [H, 0, 0], n: 16 }); for (const x of SIDES) for (const y of SIDES) G_.turn([x * L * 0.38, y * h * 0.26, 0], [[0.13, 0], [0.12, 0.06], [0, 0.12]], INK.gold, { a: [H, 0, 0], n: 8 }); } }
}
// a floor out in the air, on which a chapel stands: arches between buttresses on every side of it, down to where the rock begins, and lilac over its edge
function deck(Q, p) {
  if (p.boxes[0].ends[0].length !== 4) { dressed(Q, p); return; } HAND.aisle(Q, p); const o = sizeOf(p.boxes[0]); if (p.boxes.length > 1 || o.h > 2.4 || o.h < 1 || min(o.w, o.d) < 9) return; const y = o.y + o.h - 0.02;
  for (let i = 0; i < 4; i++) { const L = i % 2 ? o.d : o.w, D = (i % 2 ? o.w : o.d) / 2, a = o.yaw + i * H, x = o.x + sin(a) * D, z = o.z + cos(a) * D; if (Q.c.lay.shapeOf(x + sin(a) * 1.4, z + cos(a) * 1.4)) continue; Q.B.as('undercroft', () => undercroft(Q, { x, y, z, L, yaw: a + PI }, { deep: 5.4 })); if (Q.B.S.fit) continue; const F = Q.B.at(x, y, z, a); for (let k = 0; k < 3; k++) { const u = Q.B.R(-0.46, 0.46) * L, n = round(Q.B.R(6, 12)); for (let j = 0; j < n; j++) P.spray(Q.B, F, [u + Q.B.R(-0.6, 0.6) * (1 - j / n), 0.25 - j * 0.42, 0.4 + Q.B.R(0.15)], 0.62 - (0.36 * j) / n, 11); } }
}
// a stake of carved stone beside a way: a small pinnacle on a foot
function stake(Q, p) { const o = sizeOf(p.boxes[0]), w = max(o.w, o.d); Q.B.as('post', () => { const F = Q.B.at(o.x, 0, o.z, o.yaw), y = o.y, h = o.h; F.loft([0, y, 0], w, w, [[0, 0], [0, h * 0.5], [-0.05, h * 0.54], [-0.12, h * 0.56]], INK.stone, { coat: 'carved' }); P.pinnacle(F, w * 0.72, y + h * 0.5, y + h + 0.9, w * 1.9, { far: true }); }); }
// what a thing beside the floor stands on: a moulded slab on two scrolled brackets
function console_(B, e, p, y, w) {
  const l = hypot(p.x - e.x, p.y - e.y) || 1, t = [(p.x - e.x) / l, (p.y - e.y) / l], L = l + w * 0.62, F = B.at(e.x, y, e.y, atan2(t[0], t[1])), back = -0.45; // z looks away from the floor
  F.loft([0, -0.36, (L + back) / 2], w * 1.06, L - back, [[-0.14, 0], [-0.04, 0.08], [0.03, 0.2], [0.03, 0.34], [0, 0.36]], INK.stone, { coat: 'carved' });
  const Q = F.child([0, 0, 0], H), n = 8, S = [[-back, -0.34], ...Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * H; return [-(L * 0.92 * cos(a) + 0.02), -0.4 - (0.5 + L * 0.72) * sin(a) ** 1.15]; }), [-back, -0.5 - L * 0.86]]; for (const x of w > 1.2 ? [-w * 0.3, w * 0.3] : [0]) Q.plate(S.map(([a, b]) => [a, b]).reverse(), x + w * 0.14, w * 0.28, INK.pale, { coat: 'carved' });
}
// the great pendulum: two rails and their rungs, and an open globe of rings round a heart of gold
function swinging(Q, p) {
  const B = Q.B, [a, b] = p.boxes.slice(0, 2).map(read), top = mid([a.a, b.a]), end = mid([a.z, b.z]), side = vec.unit(vec.sub(b.a, a.a)), rad = max(...p.boxes.filter((o) => o.ends[0].length > 6).map((o) => max(read(o).r0, read(o).r1))), way = vec.unit(vec.sub(end, top)), l = hypot(...vec.sub(end, top)), on = (t, u = 0) => vec.add3(vec.add3(top, way, t), side, u);
  B.as('pendulum', () => {
    for (const u of [-0.5, 0.5]) { B.beam(on(0, u), on(l - rad, u), 0.26, 0.42, INK.gold); B.beam(on(0, u * 0.5), on(l - rad, u * 0.5), 0.1, 0.2, INK.bronze); } const n = max(6, round(l / 2.2)); for (let i = 1; i < n; i++) { const t = ((l - rad) * i) / n; B.beam(on(t, -0.72), on(t, 0.72), i % 3 ? 0.18 : 0.5, i % 3 ? 0.3 : 0.7, i % 3 ? INK.bronze : INK.gold); if (i % 3 === 0) B.turn(on(t), [[0, -0.32], [0.3, -0.2], [0.36, 0], [0.3, 0.2], [0, 0.32]], INK.gold, { a: [H, atan2(-side[2], side[0]), 0], n: 12 }); }
    const F = B.child(end, atan2(-side[2], side[0])), r = rad; F.turn([0, r * 0.86, 0], [[r * 0.5, 0], [r * 0.5, r * 0.1], [r * 0.3, r * 0.2], [r * 0.34, r * 0.32], [r * 0.2, r * 0.5], [0, r * 0.5]], INK.gold, { n: 20 }); F.turn([0, 0, 0], Array.from({ length: 13 }, (_, i) => { const t = -H + (i / 12) * PI; return [cos(t) * r * 0.58, sin(t) * r * 0.58]; }), INK.aged, { n: 26, soft: true });
    for (let i = 0; i < 4; i++) F.ring([0, 0, 0], r * 0.95, r * 0.055, INK.gold, { a: [0, (i * PI) / 4, 0], n: 44, m: 7 }); for (const e of [-0.45, 0, 0.45]) F.ring([0, r * sin(e) * 1.0, 0], r * cos(e) * 0.97, r * (e ? 0.045 : 0.085), e ? INK.brass : INK.gold, { n: 44, m: 7 });
    for (let i = 0; i < 8; i++) { const t = (i * PI) / 4, g = F.child([0, 0, 0], t).child([0, 0, r]); g.turn([0, 0, 0], [[r * 0.16, -r * 0.04], [r * 0.17, r * 0.02], [r * 0.1, r * 0.06], [0, r * 0.12]], INK.gold, { a: [H, 0, 0], n: 10 }); F.rod([sin(t) * r * 0.5, 0, cos(t) * r * 0.5], [sin(t) * r * 0.97, 0, cos(t) * r * 0.97], r * 0.04, INK.brass); }
    F.turn([0, -r * 1.24, 0], [[0, 0], [r * 0.05, r * 0.1], [r * 0.16, r * 0.2], [r * 0.1, r * 0.24], [r * 0.3, r * 0.34], [r * 0.42, r * 0.42], [0, r * 0.44]], INK.gold, { n: 16 });
  });
}
function fallen(Q, p) { Q.B.as('fallen stone', () => { for (const b of p.boxes) { const o = read(b); if (o.n > 4) { Q.B.rod(o.a, o.z, o.r0, INK.stone, { n: 14 }); for (const t of [0.08, 0.92]) { const m = (e) => vec.add3(o.a, vec.sub(o.z, o.a), e); Q.B.rod(m(t - 0.05), m(t + 0.05), o.r0 * 1.06, INK.pale, { n: 14 }); } } else { const s = sizeOf(b); Q.B.box([s.x, s.y - 0.03, s.z], [s.w, s.h, s.d], INK.stone, { a: [Q.B.R(-0.08, 0.08), s.yaw, Q.B.R(-0.08, 0.08)], b: 0.08, coat: 'carved' }); } } }); }
export function lantern(c, F, h = 2.9, lit = true, k = 1) {
  if (h) { F.turn([0, 0, 0], [[0.34, 0], [0.34, 0.08], [0.24, 0.16], [0.12, 0.3], [0.07, 0.42], [0.055, 1.1], [0.1, 1.16], [0.1, 1.24], [0.055, 1.3], [0.05, h - 0.72], [0.12, h - 0.66], [0.2, h - 0.6]], INK.bronze, { n: 12 }); }
  const y = h ? h - 0.6 : 0; F.turn([0, y, 0], [[0.05, 0], [0.24 * k, 0.05], [0.24 * k, 0.09], [0.2 * k, 0.12]], INK.gold, { n: 8 }); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; F.rod([sin(a) * 0.2 * k, y + 0.1, cos(a) * 0.2 * k], [sin(a) * 0.25 * k, y + 0.62 * k, cos(a) * 0.25 * k], 0.016 * k, INK.gold, { n: 5 }); } F.turn([0, y + 0.62 * k, 0], [[0.3, 0], [0.31, 0.04], [0.2, 0.12], [0.16, 0.2], [0.05, 0.34], [0.05, 0.42], [0.08, 0.46], [0, 0.54]].map(([a, b]) => [a * k, b * k]), INK.gold, { n: 8, flat: true });
  if (!lit || F.fit) return; F.turn([0, y + 0.12, 0], [[0.13 * k, 0], [0.18 * k, 0.24 * k], [0.15 * k, 0.46 * k]], [3.2, 1.5, 0.5], { n: 6, coat: 'ember' }); const [x, Y, z] = F.world([0, y + 0.22, 0]); fire(c, x, Y, z, 0.13, { power: 1, lamp: h ? 0.5 : 0.8 });
}
export function brazier(c, F, r = 1, h = 1.3, lit = true) {
  F.turn([0, 0, 0], [[r * 0.8, 0], [r * 0.8, h * 0.1], [r * 0.62, h * 0.17], [r * 0.3, h * 0.26], [r * 0.24, h * 0.42], [r * 0.32, h * 0.46], [r * 0.32, h * 0.52], [r * 0.24, h * 0.56]], INK.pale, { n: 16, coat: 'carved' }); F.turn([0, h * 0.54, 0], [[r * 0.2, 0], [r * 0.52, h * 0.1], [r * 0.86, h * 0.28], [r * 0.98, h * 0.42], [r * 1.04, h * 0.44], [r * 1.04, h * 0.5], [r * 0.9, h * 0.5], [r * 0.7, h * 0.36], [0, h * 0.33]], INK.gold, { n: 22 }); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; F.turn([sin(a) * r, h * 0.96, cos(a) * r], [[0.06 * r, 0], [0.07 * r, 0.06 * r], [0, 0.13 * r]], INK.brass, { n: 6 }); }
  if (!lit) return; for (let i = 0; i < 9; i++) { const a = i * 2.4, q = r * 0.55 * sqrt(i / 9); F.box([sin(a) * q, h * 0.86, cos(a) * q], [0.24 * r, 0.16 * r, 0.2 * r], [2.4, 0.5, 0.1], { a: [a, a, 0], coat: 'ember' }); } const [x, y, z] = F.world([0, h * 0.98, 0]); fire(c, x, y, z, r * 0.52, { power: 1.6 * r, lamp: 0.9 }); for (const s of [-0.26, 0.24]) c.w.wicks.push([x + s * r, y - 0.05, z + s * 0.4 * r, r * 0.34]);
}
// a rock that has come adrift with a piece of the church on it
function islet(q, F, y, r, ruin, seed) {
  if (q.B.S.fit) return; const { B } = q, G_ = F.child([0, y, 0], sin(seed) * 0.5), [V, N, I, K] = P.crag(G_, r * 0.95, 0, -r * 1.5, seed, 0.4); B.push('carved', INK.rock, V, N, I, undefined, { jit: 0.1, tone: K }); const w = r * 0.62, a = [-w, -w * 0.05, w * 0.85], h = [1, 0.86, 0.5];
  a.forEach((x, i) => { const g = G_.child([x, -0.2, 0]); pierOf(g, r * 0.2, r * 0.2, ruin * 0.62 * h[i], INK.stone); if (i < 2) P.pinnacle(G_.child([x, 0, 0]), r * 0.17, ruin * 0.6 * h[i], ruin * (0.62 * h[i] + 0.16), r * 0.4, { far: true }); }); const L = P.outline(w * 0.95, ruin * 0.5, ruin * 0.5, ruin * 0.3, 0, 6).map(([x, e]) => [x - w * 0.52, e, 0]); G_.draw(L, both(r * 0.11, r * 0.13), INK.pale, { joint: 0.9 }); G_.draw(L.slice(0, 6).map(([x, e]) => [x + w * 0.9, e - ruin * 0.07, 0]), both(r * 0.1, r * 0.12), INK.stone, { joint: 0.9 });
  G_.loft([0, -0.25, 0], w * 2.5, r * 0.75, [[0, 0], [0, 0.3], [-0.1, 0.42]], INK.stone, { coat: 'carved' }); for (let i = 0; i < 5; i++) G_.box([B.R(-w, w), 0.1, B.R(0.1, 0.34) * r], [B.R(0.4, 0.9), B.R(0.3, 0.6), B.R(0.4, 0.8)], INK.stone, { a: B.R(TAU), b: 0.08, coat: 'carved' });
  for (let i = 0; i < 9; i++) { const t = i * 0.7 + seed, k = B.R(0.86, 1.02); boulder(B, G_.child([cos(t) * r * k, 0, sin(t) * r * k]), r * B.R(0.07, 0.17), -r * 0.03, seed + i); }
  for (let i = 0; i < 2; i++) for (let j = 0, t = B.R(-0.9, 0.9) + H; j < 7; j++) P.spray(B, G_, [cos(t) * r * 0.98, 0.2 - j * 0.42, sin(t) * r * 0.98], 0.6 - j * 0.05, 10);
}
