// The Warrant: the tenth stage of the Thousand Lamps. A walk under lamps that somebody put out, a store of dead candles, and the court where the
// Snuffer waits under his bell. Its plan, its fights and where things stand are those of the approved grey level (greybox/snuffer.js).
import spec from '../../greybox/snuffer.js';
import { greybox } from './greybox.js';
import { mason } from './mason.js';
import { closeArea } from './pack.js';
import { age, border } from './ground.js';
import { vaulted } from './ruins.js';
import { arch, jambs, rise, tracery } from './gothic.js';
import { strongboxes } from './waxworks/workshop.js';
import { adrift, clouds } from './cathedral/finished.js';
import { lamp } from './cathedral/library.js';
import { sprawl } from './cathedral/ironwork.js';
import { cluster, puddle, shelfOf } from './vigil/candles.js';
import { backing, column, parapet, post, steep } from './vigil/masonry.js';
import { saintIn, standard, sun } from './vigil/props.js';
import { clearCircles, sizeOf, survey, workplan } from './vigil/layout.js';
import { plinth } from './waxworks/structure.js';
import { INLAY, buttress } from './processional/building.js';
import { lampFloor } from './roundel.js';
import { cloud } from './air.js';
import { brazier, chain } from './processional/engines.js';
import { SETS as OLD } from './processional/furnishings.js';
import { ruinPlan, ruined } from './warrant/ruin.js';
import { cast, yard } from './yard.js';
import { spilt } from './taper.js';
import { SETS, colossus, courtBay, courtEnd, courtPier, crane, girder, hands, lastArcade, lastFire, snufferBell, windowBay } from './warrant/engines.js';

const { sin, cos, PI, abs, max, min, hypot, atan2, round } = Math, COURT = 'snuffer-court', STORE = 'dead-candle-store', Y = 5;
const grey = greybox(spec);
export function fitPlan(doc) { const plan = grey.fitPlan(doc); return { ...plan, items: clearCircles(plan.items) }; }
export const look = { 'dead-lanterns': 'cool', 'silent-passage': 'cool', [STORE]: 'cool', 'brass-hands-niche': 'warm', 'aisle-of-saints': 'pale', 'further-terrace': 'cool', 'warrant-exit': 'cool', [COURT]: 'warm' };
export function view(lay) { return { ...grey.view(lay), tone: { expo: 1.04, sat: 0.96 } }; }

export function workshop(w) {
  const c = mason(w), lay0 = c.ground; c.plan = workplan(c); c.honey = true; c.sparse = 0.45;
  c.plan.touch = (q) => { q.group = 1.6; const { grid } = q.X; q.X = { ...q.X, grid: (n, m, f, ...o) => grid(n, m, (...v) => { const p = f(...v); if (p[3] < 0.36) p[3] *= 0.74; return p; }, ...o) }; };
  c.ground = () => { lay0(); survey(c, spec, c.plan, { kit: (k, over) => kit(c, k, over), hand: HANDS, sets: { ...OLD, ...SETS } }); };
  return c;
}

/* ---------- what the grey level asks for, and what it gets ---------- */
function kit(c, k, over) {
  k.crusted = 0.3; const { later } = c.plan, court = (p, fn) => later(p, fn, COURT), out = (p) => { const d = [p.x - 112, p.y + 32], l = hypot(...d); return d.map((v) => v / l); };
  const crowns = [], hold = (p, top) => crowns.find(([m]) => hypot(m.x - p.x, m.y - p.y) < 0.6)?.[1] ?? top;
  const piers = [], bays = []; // of the court, to find where its ring of arches stops
  return {
    // The great arcades are one wall, fallen in some bays and whole in the others
    arcade: (id, sides, o = {}) => {
      const { h = 9, every = 7.5, w = 1.5, broken = 0 } = o; if (![STORE, 'aisle-of-saints'].includes(id)) { over.arcade(id, sides, o); return; } const { edges } = c.plan, { chance } = k, y = k.level(id); (edges.get(id) ?? edges.set(id, []).get(id)).push({ on: k.side(sides), out: 2.9 });
      for (const run of k.rim(id, k.side(sides))) { const P = k.places(run, every, w * 0.5 + 0.4).map((p) => (k.free(p, w * 0.5 + 0.39) ? { ...p, strut: chance(p.x, p.y, 2) < 0.6 ? 0.1 + chance(p.x, p.y, 12) * 0.9 : 0 } : null)); if (!P.some(Boolean)) continue; ((k.whole ??= {})[id] ??= []).push(...P.filter(Boolean)); const plan = ruinPlan(k, P, { every, seed: abs(round(run[0].a.x)) % 17, fell: (i, p) => broken > 0 && (i % broken === broken - 2 || chance(p.x, p.y, 5) < 0.1) }); later(k.at(id), (q) => { q.X.R(); /* luck, moved on by one: else a ladder of the shelves stands in the way */ ruined(q, P, plan, { y, h, w, storey: h > 12 ? 2.9 : 0 }); }, id); }
    },
    // where the crown of a rib is, so that what hangs from it does
    span: (a, b, y, top, w = 0.8, sound) => { const th = min(0.3, w * 0.3), l = hypot(a.x - b.x, a.y - b.y) - 6 * th; crowns.push([k.mix(a, b, 0.5), y + rise(l, steep(l, top - y - 3 * th))]); over.span(a, b, y, top, w, sound); },
    facade: (p, ...o) => over.facade({ x: p.x + 1.3, y: p.y }, ...o),
    // the nave behind the court has fallen further, so that the bell hangs before the sky
    nave: (p, w, l, top, o) => over.nave(p, w, l, p.x === 112 ? 14 : p.x === -8 ? 30 : top, o),
    // and the towers on either side of it are stumps, with cloud between them: whole they would box the court in
    keep: (p, w, top, o) => over.keep(p, w, p.x === 56 ? 25 : p.x === 168 ? 20 : top, o),
    band() {}, disc() {},
    rose: (p, r, y, { points = 12 } = {}) => later(p, (q) => r >= 8 ? lampFloor(c, p.x, y, p.y, r, 'saints', 1.3) : sun(q, p.x, p.y, y, r, points, { inks: INLAY })), bowl: (p, y, o) => later(p, (q) => brazier(q, p.x, p.y, y, o)),
    buttress: (p, n, y, h, reach = 8) => { const o = k.add(p, k.mul(n, reach)); if (k.free(o, 2.4)) later(p, (q) => buttress(q, k.add(p, k.mul(n, -0.6)), n, y, h, reach)); },
    make: {
      window: ({ p, w, y, h, n }) => later(p, (q) => windowBay(q, p, w, y, h, n, (S, e, o) => { arch(S, e, o); jambs(S, e, o); tracery(S, e, { ...o, bar: 0.2, gone: S.R() * 0.5, tone: 0.62 }); })),
      dead: (p, top, y, s) => later(p, (q) => { const F = q.M.child([p.x, y, p.y], p.x), h = 1.9 * s; lamp(F, [0, 0, 0], h, 0); chain(q, [p.x, y + h * 1.08, p.y], [p.x, hold(p, top) + 0.18, p.y], 0.1 + 0.05 * s); }),
      pool: (p, r, y) => later(p, (q) => { if (c.lay.P.some((o) => [STORE, COURT].includes(o.id) && hypot(o.x - p.x, o.z - p.y) < 20)) return; puddle(q, p.x, y, p.y, r * 0.42, p.x); c.mark('drops', p.x, p.y, r * 2.2, { y: y + 0.01 }); }),
      row: (f, a, u0, u1, v, y) => { const m = f((u0 + u1) / 2, v), d = f((u0 + u1) / 2, v + 1), n = [d.x - m.x, d.y - m.y]; later(m, (q) => shelfOf(q, (u, t) => { const p = f((u0 + u1) / 2 + u, v); return [p.x + n[0] * t, p.y + n[1] * t]; }, y, n, u1 - u0, { v: 0.1, each: 1.1, k: 1.2, drop: 1.7, light: 1.1, wax: 0.9 })); },
      crane: (p, e, y) => later(p, (q) => crane(q, p, e, y)),
      colossus: (p, a, s) => later(p, (q) => colossus(q, p.x, p.y, 2, toward(c, 'aisle-of-saints', p), s)),
      courtPier: ({ p, a, tall }) => { piers.push({ p, a }); court(p, (q) => courtPier(q, p.x, p.y, Y, out(p), tall, round(a))); },
      courtBay: (b) => { const o = out(b.at(b.r)); bays.push(b); court(b.p, (q) => { courtBay(q, b.p, b.t, Y, o, { back: b.back, deep: b.deep, seed: b.i, saint: b.saint }); if (b.saint) { const s = b.at(b.r + 3.2); saintIn(q, s.x, s.y, Y, atan2(-o[0], -o[1])); } }); const { tall, next, u, v } = b; if (tall > 8) { const whole = next > 8, n = whole ? min(tall, next) : tall, d = { x: (v.x - u.x) / b.L, y: (v.y - u.y) / b.L }, A = { x: u.x + d.x, y: u.y + d.y }, B = { x: v.x - d.x, y: v.y - d.y }; over.span(A, B, Y + 10 + n * 0.5, Y + 10 + n * 0.86, 1.1, whole); } },
      lastArcade: ({ z, X }) => { for (const { p, a } of piers) for (const s of [-1, 1]) { const has = bays.find((b) => b[s < 0 ? 't' : 'p'] === p || hypot(b[s < 0 ? 't' : 'p'].x - p.x, b[s < 0 ? 't' : 'p'].y - p.y) < 0.1), b = bays.find((n) => hypot(n[s < 0 ? 'p' : 't'].x - p.x, n[s < 0 ? 'p' : 't'].y - p.y) < 0.1), o = out(p), t = [-o[1] * s, o[0] * s]; if (has || !b) continue; let room = 0; while (room < 4.4 && k.free({ x: p.x + t[0] * (room + 0.6), y: p.y + t[1] * (room + 0.6) }, 0.9)) room += 0.4; if (room > 1.5) court(p, (q) => courtEnd(q, p, t, Y, o, { room, back: b.back, deep: b.deep, seed: round(a) })); }
        court({ x: 112, y: z }, (q) => lastArcade(q, 112, z, Y, X)); },
      bell: ({ Z, W }) => court({ x: 112, y: Z }, (q) => { girder(q, 112, Z, Y, W); snufferBell(q, 112, Z, Y + 10.4, Y + 27.6 - 1.1); }),
      fire: (i, h) => court(i, (q) => lastFire(q, i.x, i.y, h, 14, i.w)),
    },
  };
}
const toward = (c, id, p) => { const r = c.lay.at(id), dx = r.x - p.x, dz = r.z - p.y; return abs(dx) > abs(dz) * 1.4 ? (dx > 0 ? PI / 2 : -PI / 2) : dz > 0 ? 0 : PI; };
const no = () => {};
const HANDS = {
  column: no, 'candle rack': no, 'steps of the last fire': no,
  post: (q, p) => { const o = sizeOf(p.boxes[0]); post(q, o.x, o.z, o.y + 1.5, 1.35, 0.66, o.yaw, { candles: 4, k: 1.15 }); },
  'wax on the wall': (q, p) => { const o = sizeOf(p.boxes[0]); post(q, o.x, o.z, Y, 1.42, 1.28, o.yaw, { candles: 0 }); },
  'niche pier': (q, p) => { const o = sizeOf(p.boxes[0]); column(q, o.x, o.z, o.y, 1.6, o.h, o.yaw, { n: 8, tone: 0.56, wax: 0.8, snapped: true }); },
  'candle tree': (q, p) => { const o = sizeOf(p.boxes[0]); standard(q, o.x, o.z, Y, true, o.x); },
  'low balustrade': (q, p) => { const o = sizeOf(p.boxes[0]), e = q.c.edge([o.x - o.w / 2, o.z], [o.x + o.w / 2, o.z], [0, 1], { y: o.y }); parapet(q, e, { v: 0, wax: 0.9, gone: 0.04, posts: 3.7 }); },
  'brass hands': (q, p) => { const o = sizeOf(p.boxes[0]); hands(q, o.x, o.z, o.y); },
};

/* ---------- the rooms ---------- */
export function room(c, p) {
  c.base = p.y; const { id } = p, q = c.plan.work(id), { S } = q, item = c.lay.items.get(id), around = c.plan.edges.get(id) ?? [];
  if (item.clear) S.fit?.circles.push({ what: id, x: p.x, z: p.z, radius: item.clear / 2 });
  for (const e of c.edges(id)) {
    const on = around.filter((o) => o.on({ x: e.n[0], y: e.n[1] })), back = on.find((o) => o.wall), small = p.outline.length > 14;
    border(S, e, { w: small ? 0.7 : 1.05, tone: 0.56 }); if (on.length && e.L > 0.6) plinth(c, S, e, 3.2, id); c.skirt(S, e, { down: on.length ? 1.6 : 5 });
    if (back && e.L > 1.2) backing(q, e, { h: back.wall }); else parapet(q, e, { wax: id === COURT ? 0.75 : 0.5, gone: id === STORE ? 0.24 : id === COURT ? 0.03 : 0.1, tone: 0.56 });
    if (e.L > 3 && !on.length) for (const [u] of c.modules(e.L, 12)) { const [x, z] = e.at(u, -2.6); c.rock(S, x, z, 5, p.y - 0.2, round(abs(x * 5 + z)) + 20, c.R(1.3, 2.2)); }
  }
  for (const e of c.edges(id)) if (e.L > 3) for (let u = -e.L / 2 + c.R(1, 4); u < e.L / 2 - 1; u += c.R(4, 8)) { const [x, z] = e.at(u, -c.R(1.1, 2.8)); sprawl(q, x, p.y, z, c.R(1.6, 3.2)); }
  c.base = p.y; const R = min(p.bound, 30) * 0.62; S.part('adrift', () => c.rock(S, p.x, p.z, R, p.y - 1.2, round(abs(p.x)) + 5, 1.1));
  age(c, p, { each: 85, S, keep: item.clear ? [[p.x, p.z, id === COURT ? 19 : item.clear * 0.5]] : [] }); strongboxes(c, p); DRESS[id]?.(c, p, q);
  c.plan.done(id); closeArea(c, id); closeArea(c, 'foot ' + id);
}
const DRESS = {
  'dead-lanterns'(c, p, q) { sun(q, p.x, p.z, p.y, 6, 16, { bed: true, inks: INLAY }); },
  'silent-passage'(c, p) { c.mark('rose', p.x + 6, p.z - 6, 12); c.mark('crack', p.x + 4, p.z + 18, 8); },
  [STORE](c, p, q) {
    lampFloor(c, p.x, p.y, p.z, 19.2, 'store', 1.1);
    // the square of pale stone keeps its border of brass whole; round it the flags go on, with bands of long stones out to the walls
    yard(c, q, p, { r0: 22.4, r1: 40, seed: 2, bands: [[90, 2], [270, 2], [135, 1.8], [225, 1.8], [45, 1.8], [315, 1.8]] });
    // wide flat spills of old wax where the crates stand, a few of them out on the floor
    { const L = []; for (const [u, v, r] of [[-25, -14, 5], [-27, -9, 3.4], [-13, -21.5, 4.6], [-7, -22.5, 3], [13, -21.5, 5], [19, -20, 3.6], [27, 3, 5], [25.5, 9, 3.4], [-26, 11, 4.8], [-22, 15, 3], [21, 18, 5], [3, 20.5, 4.2], [-12, 20, 3.4]]) L.push([p.x + u, p.z + v, r * 0.42]); spilt(c, L, p.y + 0.05); }
    for (const [u, v, s, k] of [[-16, -6, 9, 'soot'], [16.5, 7, 8, 'soot'], [5, 16, 8, 'soot'], [-7, -17, 8, 'soot'], [15, -14, 6, 'crack'], [-16, 9, 6, 'crack'], [9, -16, 5, 'crack'], [-17, 1, 3.2, 'pit'], [11, 17, 2.8, 'pit'], [17, -4, 2.6, 'pit']]) c.mark(k, p.x + u, p.z + v, s, { y: p.y + 0.085 });
    // the light of the candles along the walls comes a good way in
    for (const [u, v, w, l] of [[2, -20, 44, 24], [27, -11, 28, 30], [-30, 2, 26, 38], [31, 10, 24, 30]]) cast(c, 'pool', p.x + u, p.y, p.z + v, w, l, { colour: 0xd89a58 });
    for (const [u, v, k] of [[2, -23, 2.4], [26, -16, 2], [-32, 2, 2]]) c.w.lamps.push([p.x + u, p.y + 2.6, p.z + v + 1.5, k, p.y, 0xffa850, 11]);
  },
  'brass-hands-niche'(c, p, q) { sun(q, p.x, p.z, p.y, 5, 12, { bed: true, inks: INLAY }); },
  'aisle-of-saints'(c, p) {
    // the candles at the saints' feet light the floor before them, and their wax has run out on it
    for (const [u, v, w, l] of [[-8, -20, 46, 22], [28, 0, 24, 34], [-28, -6, 22, 30], [0, 19, 40, 18]]) cast(c, 'pool', p.x + u, p.y, p.z + v, w, l, { colour: 0xc88a4c });
    spilt(c, [[-15, -19, 2], [1, -20.5, 2.2], [14, -18, 1.5], [26, -9, 2], [27, 8, 1.8], [-26, -8, 2], [-24, 9, 1.6], [-10, 19, 1.9], [13, 19.5, 1.7]].map(([u, v, r]) => [p.x + u, p.z + v, r]), p.y + 0.05);
  },
  [COURT](c, p, q) {
    lampFloor(c, p.x, p.y, p.z, 19, 'snuffed', 1.35);
    yard(c, q, p, { r0: 21.4, bands: [45, 90, 135, 225, 270, 315].map((a) => [a, 2]) });
    { const L = []; for (const [a, r, w] of [[146, 25, 4.4], [34, 25, 4.4], [70, 26, 3.6], [112, 26, 4], [196, 24.5, 4], [226, 25.5, 4.6], [318, 25.5, 4], [340, 24.5, 3.4]]) L.push([p.x + cos((a * PI) / 180) * r, p.z + sin((a * PI) / 180) * r, w * 0.42]); spilt(c, L, p.y + 0.05); }
    // the bell hangs over the head of the picture that the player sees: its shadow lies on the floor before the fire, in the red light that goes round it
    cast(c, 'pool', p.x, p.y, p.z - 13, 44, 30, { colour: 0x9c6230 }); cast(c, 'bell', p.x, p.y, p.z - 13.4, 18, 21.5, { dark: 0.7, blur: 2 }); for (const [a, r] of [[118, 24], [62, 24], [206, 24]]) { const x = p.x + cos((a * PI) / 180) * r, z = p.z + sin((a * PI) / 180) * r; if (c.lay.shapeOf(x, z)?.id === p.id) cluster(q, x, p.y, z, { r: 0.7, n: 11, k: 1.2, light: 1.4, spill: 1.6 }); } },
};

export function road(c, b) {
  c.base = 0; const q = c.plan.work(b.id), { S } = q, item = c.lay.items.get(b.id); c.paved(b, c.look[c.lay.P[b.b].id]);
  for (const e of c.sides(b)) { c.base = e.y; if (e.slope) c.banister(S, e, { h: 0.86, tone: 0.56 }); else { c.skirt(S, e, { down: 2.4 }); if (item.type !== 'corridor' || e.L > 1) border(S, e, { w: 0.6, tone: 0.54 }); parapet(q, e, { wax: 0.5, gone: 0.1 }); } }
  c.base = 0; const P = (t, u = 0) => [b.A[0] + b.d[0] * t + b.d[1] * u, b.A[1] + b.d[1] * t - b.d[0] * u], L = b.s1 - b.s0, n = max(1, round(L / 11)), y0 = c.lay.ground(...P(b.s0 + 0.05)), y1 = c.lay.ground(...P(b.s1 - 0.05)); if (L > 5) vaulted(c, S, b, { y0, y1, level: (t) => min(...[-1.3, 0, 1.3].map((d) => c.lay.ground(...P(max(b.s0 + 0.05, min(b.s1 - 0.05, t + d)))))), piers: Array.from({ length: n + 1 }, (_, i) => b.s0 + 0.4 + ((L - 0.8) * i) / n), deep: 9 + abs(y1 - y0) * 0.75 });
  for (let i = 0; i < L / 9; i++) { const [x, z] = P(b.s0 + c.R(L), c.R(-0.6, 0.6) * b.w); if (abs(y1 - y0) < 0.1) c.mark(i % 2 ? 'crack' : 'dust', x, z, c.R(2.5, 4.5), { y: y0 }); }
  c.plan.done(b.id); closeArea(c, b.id);
}

const ADRIFT = [[60, 14, -6, 12, 13], [-150, 130, -10, 14, 14], [170, 70, -8, 14, 14], [60, -90, 14, 11, 12], [200, -150, 16, 13, 13], [-206, 20, 4, 12, 13], [96, 104, -8, 11, 12]];
export function beyond(c) {
  c.base = 0; for (const id of [...c.plan.jobs.keys()]) { c.plan.work(id); c.plan.done(id); closeArea(c, id); }
  adrift(c, ADRIFT, [0, 0]); if (!c.w.fit) for (const [u, h, v, w, t] of [[58, 15, -97, 84, 40], [36, 8, -92, 70, 30], [168, 14, -98, 84, 38], [190, 7, -92, 70, 30]]) cloud(c, u, h, v, w, t, 0x8ca0c2, 0.72); // pale cloud stands up between the court and the stumps of the towers
  clouds(c, [[-146, -120, 130], [-90, -60, 130], [-190, -20, 120], [-85, 30, 120], [-85, 130, 130], [-20, 90, 120], [20, 30, 120], [-60, -20, 120], [70, 30, 120], [112, 20, 130], [112, -110, 140], [50, -70, 120], [180, -60, 130], [200, 20, 120]], { x: 0, z0: 200, z1: -260, tint: [0x66768e, 0x74839c], near: 0x7a8ca6, haze: 0x55647c, high: [[52, -102, 4, 90], [172, -102, 3, 90], [20, -150, 14, 120], [205, -150, 12, 120], [-112, 38, 5, 96], [-60, 36, 6, 96], [-142, 52, 3, 60], [-90, 12, 2, 130], [-140, 30, -2, 80], [-160, -250, 20, 170], [40, -280, 30, 170], [190, -200, 16, 150], [-250, 0, 20, 150]] });
}
