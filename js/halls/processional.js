// The Processional: the seventh stage of the Thousand Lamps, where the Wax Bailiff holds court. Its plan, its fights and where things stand are
// those of the approved grey level (greybox/processional.js); here each of its masses is built in stone, bronze, oak and wax.
import spec from '../../greybox/processional.js';
import { greybox } from './greybox.js';
import { mason } from './mason.js';
import { closeArea } from './pack.js';
import { age, border, runner } from './ground.js';
import { cloud, mist } from './air.js';
import { islet, vaulted } from './ruins.js';
import { plinth } from './waxworks/structure.js';
import { strongboxes } from './waxworks/workshop.js';
import { sunken, steps } from './vigil.js';
import { glow } from './vigil/candles.js';
import { sun } from './vigil/props.js';
import { backing, column, line, masonry, parapet, post } from './vigil/masonry.js';
import { HAND, clearCircles, sizeOf, survey, workplan } from './vigil/layout.js';
import { pier } from './gothic.js';
import { SETS, cabinet, desk } from './processional/furnishings.js';
import { bell, brazier, chain, basin, crane, millwheel, pan, press, vat, weighbeam } from './processional/engines.js';
import { lampFloor } from './roundel.js';
import { INLAY, NAVE, archTop, broke, buttress, channel, courtRings, galleryBay, greatArch, greatPier, house, instrument, pit, sconce, sunkFloor, vaultAt, vaults, wallShaft } from './processional/building.js';
import { C } from '../../greybox/kit.js';

const { sin, cos, PI, abs, max, min, hypot, atan2, round } = Math, SIDE = [-1, 1];
const grey = greybox(spec), WEIGH = 'the-weighbridge', MEASURES = 'hall-of-measures', HOUSE = 'counting-house', COURT = 'bailiff-court';
export function fitPlan(doc) { // built in stone a few things are a hand wider than their grey masses
  const plan = grey.fitPlan(doc), size = (i) => (/^nave-pier/.test(i.id) ? { w: 2.9, h: 2.9 } : i.id === 'great-vat' ? { w: 17.2, h: 3.9 } : i.id === 'weigh-beam-n' ? { w: 3.9, h: 22.6 } : {});
  return { ...plan, items: clearCircles(plan.items.map((i) => ({ ...i, ...size(i) }))) };
}
export const look = { 'debtors-landing': 'cool', [WEIGH]: 'cool', [HOUSE]: 'warm', 'mould-cellar': 'dim', [MEASURES]: 'warm', 'bell-gantry': 'pale', 'foot-of-press': 'cool', [COURT]: 'warm', 'bailiff-exit': 'cool' };
export function view(lay) { return { ...grey.view(lay), tone: { expo: 1.04, sat: 0.96 } }; }

export function workshop(w) {
  const c = mason(w), lay0 = c.ground; c.plan = workplan(c); c.honey = true;
  // the wax here stands in fewer, larger heaps, and what has set is dimmer than what burns
  c.plan.touch = (q) => { q.group = 1.6; const { grid } = q.X; q.X = { ...q.X, grid: (n, m, f, ...o) => grid(n, m, (...v) => { const p = f(...v); if (p[3] < 0.36) p[3] *= 0.74; return p; }, ...o) }; };
  c.ground = () => {
    sunken(c, () => sunkFloor(c, lay0, MEASURES, look), WEIGH, spec.pits[WEIGH], look);
    survey(c, spec, c.plan, { kit: (k, over) => kit(c, k, over), hand: HANDS, sets: SETS });
  };
  return c;
}

/* ---------- what the grey level asks for, and what it gets ---------- */
const ROWS = [[-154, [-146, -133, -120.5, -107.5, -95, -82]], [-136, [-133, -120.5, -107.5, -95, -82]]];
const housed = (p) => p.x < -119 && p.x > -172 && p.y < -74 && p.y > -154, courtly = (p) => hypot(p.x - 104, p.y - 18) < 34, down = (a) => (-a * PI) / 180;
function kit(c, k, over) {
  k.crusted = 0.2; // on capitals; most of the wax here lies on ledges
  const { later } = c.plan, inHouse = (p, fn) => later(p, fn, HOUSE), nave = (p) => { const L = ROWS[1][1], i = L.findIndex((z, j) => p.y >= z && p.y <= L[j + 1]); return i < 0 ? 0 : vaultAt((p.x + 154) / 18, (p.y - L[i]) / (L[i + 1] - L[i])); };
  return {
    indoors: (id, h, o) => {
      house(k, c, c.plan, id, h, o); const poly = k.room(id).poly, wallAt = (z, s) => { let x = -145; while (k.contains(poly, { x: x + s * 0.1, y: z })) x += s * 0.1; return { x: x + s * 1.45, y: z }; };
      vaults(c, c.plan, id, ROWS, wallAt, o.holes ?? []);
    },
    pier: (p, y, w, h, angle) => { if (!housed(p)) { over.pier(p, y, w, h, angle); return; } inHouse(p, (q) => { const m = [p.x < -145 ? 1 : -1, 0.5]; column(q, p.x, p.y, y, 2.7, h, 0, { n: 10, mouth: m, wax: 0.3, tone: 0.6 }); for (const s of [-1, 1]) sconce(q, p.x + s * 1.12, y + 3.7, p.y, [s, 0], { torch: k.chance(p.x + s, p.y, 5) < 0.55, k: 1.2 }); }); },
    span: (a, b, y, top, w = 0.8, sound) => {
      const m = k.mix(a, b, 0.5);
      if (housed(m)) { if (a.x === b.x && abs(a.x + 145) < 10) over.span(a, b, y, top, w, true); return; } // the other ribs come with the vault
      if (courtly(m) && w > 1.2) { const whole = sound || w < 1.7 || k.chance(a.x, b.y, 4) > 0.24; later(m, (q) => greatArch(q, a, b, y, top, w, whole, w > 1.7), COURT); return; }
      over.span(a, b, y, top, w, sound);
    },
    pans: (p, y, angle, s = 1) => { if (housed(p) && nave(p)) inHouse(p, (q) => pan(q, p.x, p.y, y - 2.8, { r: 1.25, drop: 2.5, top: nave(p), load: 'none' })); },
    chandelier: (p, y, d, top) => { if (housed(p)) over.chandelier(p, y, d, nave(p) - 0.05); else if (courtly(p)) { const [a, b] = p.x < 100 && p.y > 0 ? [150, 200] : [-32, 5], at = (g) => k.add(k.at(COURT), k.mul(k.dir(g), 32.2)); over.chandelier(p, y, d, archTop(at(a), at(b), 22, 33, 0) + 0.2); } else over.chandelier(p, y, d, top); },
    bell: (p, y, o) => later(p, (q) => { const at = (g) => k.add(k.at(COURT), k.mul(k.dir(g), 31)), a = at(200), b = at(-67), u = hypot(p.x - (a.x + b.x) / 2, p.y - (a.y + b.y) / 2); bell(q, p.x, p.y, y, { h: o.h, top: archTop(a, b, 22, 34, u) + 0.25 }); }, COURT),
    tank: (p, w, d, y, h, { angle = 0, fill = C.wax } = {}) => later(p, (q) => fill === C.molten ? basin(q, p.x, -26.72, y, w + 0.7, 3.9, h - 0.42, { spouts: SPOUTS }) : vat(q, p.x, p.y, y, w, d, h, down(angle), { fill: fill === C.dark ? 'water' : p.x < -190 ? 'plate' : 'wax' })),
    rose: (p, r, y, { points = 12 } = {}) => { if (!(p.x < -110 && p.y > -10)) later(p, (q) => sun(q, p.x, p.y, y, r, points, { inks: INLAY })); }, // the hall of measures has a floor of its own
    bowl: (p, y, o) => later(p, (q) => brazier(q, p.x, p.y, y, o)),
    buttress: (p, n, y, h, reach = 8) => { const o = k.add(p, k.mul(n, reach)); if (k.free(o, 2.4)) later(p, (q) => buttress(q, p, n, y, h, reach), COURT); },
  };
}
const SPOUTS = [[-4.1, 0.78], [4.1, 0.78]]; // where the great vat runs over: metres from its middle, and how wide
const facing = (q, x, y, z, n) => { const yaw = atan2(n[0], n[1]), F = q.M.child([x, y, z], yaw); F.yaw = yaw; F.n = n; return F; };
const no = () => {};
const HANDS = {
  roof: no, column: no, 'long chain': no, 'gallery wall': no, 'stair wall': no, 'broken arch': no,
  cabinet: (q, p) => { const o = sizeOf(p.boxes[0]), room = q.c.lay.at(HOUSE), n = [cos(o.yaw), -sin(o.yaw)], s = n[0] * (room.x - o.x) + n[1] * (room.z - o.z) > 0 ? 1 : -1; if (o.z > -130 && o.z < -98) return; cabinet(q, facing(q, o.x, o.y, o.z, n.map((v) => v * s)), 5.3, 5.6, 1.25, { second: 4.7 }); },
  // the plan keeps the hero out of these; one of the two runs hides the way to the cellar
  'False ledger cabinet': (q, p) => { const o = sizeOf(p.boxes[0]), L = max(o.w, o.d), m = round(L / 6); for (let i = 0; i < m; i++) cabinet(q, facing(q, o.x, o.y, o.z + ((i + 0.5) / m - 0.5) * L, [1, 0]), L / m - 0.1, 5.6, 0.9, { second: i % 2 ? 0 : 4.2 }); },
  desk: (q, p) => { const o = sizeOf(p.boxes[0]); desk(q, facing(q, o.x, o.y, o.z, [1, 0]), max(o.w, o.d), min(o.w, o.d), o.h, { balance: round(o.z) % 2 === 0 }); },
  'wall shaft': (q, p) => { const o = sizeOf(p.boxes[0]), n = [o.x < -145 ? -1 : 1, 0]; wallShaft(q, o.x, o.z, 4, o.y, NAVE.spring, n); },
  'broken pier': (q, p) => { const o = sizeOf(p.boxes[0]); pier(q.S, o.x, o.z, { y: 1, h: o.y + o.h - 1, r: 0.72, n: 8, tone: 0.5, snapped: true }); },
  'broken wall': (q, p) => { const o = sizeOf(p.boxes[0]), { S } = q; masonry(q, o.x, 0.98, o.z, o.w, o.y + o.h - 1.6, 1.1, 0, 0.44, { row: 0.62, long: 1.05 }); for (let i = 0; i < 3; i++) S.block(o.x + (i - 1) * 0.62, o.y + o.h - 0.5 + S.R(-0.15, 0.1), o.z + S.R(-0.12, 0.12), S.R(0.5, 0.85), S.R(0.5, 0.9), 0.9, S.R(-0.2, 0.2), 0.48, { b: 0.08, roll: S.R(-0.1, 0.1) }); },
  crane: (q, p) => { const o = sizeOf(p.boxes[0]), E = p.boxes[1].ends[1], m = [0, 2].map((i) => E.reduce((t, v) => t + v[i], 0) / E.length); crane(q, { x: o.x, y: o.z }, { x: m[0], y: m[1] }, 1, 7.9); },
  gear: (q, p) => { const [s, , g] = p.boxes, o = sizeOf(s); millwheel(q, (g.lo[0] + g.hi[0]) / 2, (g.lo[2] + g.hi[2]) / 2, 1, (g.hi[1] - g.lo[1]) / 2, 7, { x: o.x, z: o.z, w: 1.9, d: 1.4 }); },
  'great pier': (q, p) => { const o = sizeOf(p.boxes[0]), d = [104 - o.x, 18 - o.z], l = hypot(...d); greatPier(q, o.x, o.z, 4, o.yaw, 18, d.map((v) => v / l)); },
  'gallery pier': (q, p) => { const o = sizeOf(p.boxes[0]); masonry(q, o.x, 0, o.z, 1.5, 3.95, 1.5, o.yaw, 0.4, { row: 0.8 }); column(q, o.x, o.z, 4, 1.25, 5, o.yaw, { n: 8, tone: 0.56, wax: 0.3 }); },
  gallery: (q, p) => { const mid = (P) => [0, 1, 2].map((k) => P.reduce((t, v) => t + v[k], 0) / P.length), [a, b] = p.boxes[0].ends.map(mid); galleryBay(q, a, b, 12.5); },
  stump: (q, p) => { const L = p.boxes, x = (min(...L.map((b) => b.lo[0])) + max(...L.map((b) => b.hi[0]))) / 2, z = (min(...L.map((b) => b.lo[2])) + max(...L.map((b) => b.hi[2]))) / 2, y = L[0].lo[1] + 2; const way = q.c.lay.B.find((b) => b.id === q.id); column(q, x, z, y, 1.2, max(1.2, max(...L.map((b) => b.hi[1])) - y), way ? atan2(way.d[0], way.d[1]) : 0, { snapped: true, tone: 0.54, wax: 1 }); },
  post: (q, p) => { const o = sizeOf(p.boxes[0]); post(q, o.x, o.z, o.y + 1.5, 1.35, 0.66, o.yaw, { candles: 4, k: 1.15 }); },
  'beam posts': no, 'weigh-beam': (q, p) => { const o = sizeOf(p.boxes[0]), b = p.boxes[0]; weighbeam(q, (b.lo[0] + b.hi[0]) / 2, (b.lo[2] + b.hi[2]) / 2, 6); },
  'screw press': (q) => press(q, 104, -5.3, 4, 10.9, 4.6),
  'Low south balustrade': (q, p) => { const o = sizeOf(p.boxes[0]), e = q.c.edge([o.x - 11, o.z], [o.x + 11, o.z], [0, -1], { y: 4 }); parapet(q, e, { v: 0, wax: 0.7, gone: 0, posts: 3.7 }); },
};

/* ---------- the rooms ---------- */
export function room(c, p) {
  c.base = p.y; const { id } = p, q = c.plan.work(id), { S } = q, item = c.lay.items.get(id), around = c.plan.edges.get(id) ?? [], low = c.lay.ground(p.x, p.z);
  if (item.clear) S.fit?.circles.push({ what: id, x: p.x, z: p.z, radius: item.clear / 2 });
  const wide = id === MEASURES || id === 'foot-of-press', inner = id === HOUSE;
  for (const e of c.edges(id)) {
    const on = around.filter((o) => o.on({ x: e.n[0], y: e.n[1] })), back = on.find((o) => o.wall), small = p.outline.length > 14;
    border(S, e, { w: small ? 0.7 : 1.05, tone: 0.56 }); if ((on.length || wide || inner) && e.L > 0.6) plinth(c, S, e, 3.2, id); if (!inner) c.skirt(S, e, { down: on.length ? 1.6 : 5 });
    if (back && e.L > 1.2) backing(q, e, { h: back.wall }); else if (inner && e.n[0] < 0.5) S.along(e, 0.16, e.y - 0.05, 0.3, 0.5, { tone: 0.6, piece: 1.7 }); else parapet(q, e, { wax: id === COURT ? 0.7 : e.n[1] > 0.5 ? 0.6 : 0.46, gone: id === COURT ? 0.02 : 0.08, tone: 0.58 });
    if (e.L > 3 && !on.length && !inner) for (const [u] of c.modules(e.L, 12)) { const [x, z] = e.at(u, -2.6); c.rock(S, x, z, 5, p.y - 0.2 - (p.y - low), round(abs(x * 5 + z)) + 20, c.R(1.3, 2.2)); }
  }
  c.base = p.y; const R = min(p.bound, 30) * 0.62; S.part('adrift', () => c.rock(S, p.x, p.z, R, low - 1.2, round(abs(p.x)) + 5, 1.1));
  age(c, p, { each: 85, S, keep: item.clear ? [[p.x, p.z, id === MEASURES ? 36 : id === WEIGH ? 21 : item.clear * 0.28]] : [] }); strongboxes(c, p); DRESS[id]?.(c, p, q);
  c.plan.done(id); closeArea(c, id); closeArea(c, 'foot ' + id);
}
const DRESS = {
  'debtors-landing'(c, p) { c.mark('rose', p.x, p.z, 9); },
  [WEIGH](c, p, q) { steps(c, q.S, p, spec.pits[WEIGH], 3); },
  [HOUSE](c, p, q) { for (const z of [-140, -127, -101, -88]) glow(q, -159.5, p.y + 2.6, z, 1.5, 5.5); for (const z of [-126.6, -101.2]) c.mark('ledger', -143, z, 2.1, { yaw: 0.02, y: p.y + 0.01 }); runner(q.S, [-145, -146], [-145, -79], 4.6, p.y + 0.01, { tone: 0.58 }); },
  [MEASURES](c, p, q) {
    const y = c.lay.ground(p.x, p.z), inVat = (x, z) => x > -115.7 && x < -100.3 && z < -24.6; pit(c, q, p, inVat); instrument(q, p.x, p.z, y, 19);
    channel(c, q, -108, -22.8, y, 13.6, 2.2, { y: 1.64, z: -23.98, spouts: SPOUTS.map(([u, W]) => [u / 13.6, W]) });
    for (const s of SIDE) post(q, -108 + s * 7.95, -25.2, y, 3.6, 0.9, 0, { candles: 5, k: 1.2 });
  },
  'bell-gantry'(c, p) { c.mark('rose', p.x, p.z, 10); },
  [COURT](c, p, q) { { const P = [-113, -67].map((d) => ({ x: p.x + cos((d * PI) / 180) * 32.2, y: p.z + sin((d * PI) / 180) * 32.2 })), e = line(c, P[0], P[1], { x: 0, y: -1 }, 22); broke(q, e, 22, 36, 1.8, [0.36, 0.3], 5); } courtRings(q, p.x, p.z, p.y, [19.5, 14, 8.5, 3.5]); lampFloor(c, p.x, p.y + 0.03, p.z, 13, 'march', 1.5); const at = (d, r) => [p.x + cos((d * PI) / 180) * r, p.z + sin((d * PI) / 180) * r]; for (const [a, b, y0, y1] of [[-113, -67, 20, 20]]) { const [x, z] = at(a, 31), [u, v] = at(b, 31); chain(q, [x, y0, z], [u, y1, v], 0.42, 4.6); } },
};

export function road(c, b) {
  c.base = 0; const q = c.plan.work(b.id), { S } = q, item = c.lay.items.get(b.id); c.paved(b, c.look[c.lay.P[b.b].id]);
  for (const e of c.sides(b)) { c.base = e.y; if (e.slope) c.banister(S, e, { h: 0.86, tone: 0.56 }); else { c.skirt(S, e, { down: 2.4 }); if (item.type !== 'corridor' || e.L > 1) border(S, e, { w: 0.6, tone: 0.54 }); parapet(q, e, { wax: 0.5, gone: 0.08 }); } }
  // it stands on arches that go down into the clouds
  c.base = 0; const L = b.s1 - b.s0, n = max(1, round(L / 11)), y0 = c.lay.ground(...at(b, b.s0 + 0.05)), y1 = c.lay.ground(...at(b, b.s1 - 0.05)); if (L > 5) vaulted(c, S, b, { y0, y1, piers: Array.from({ length: n + 1 }, (_, i) => b.s0 + 0.4 + ((L - 0.8) * i) / n), deep: 9 + abs(y1 - y0) / n });
  for (let i = 0; i < L / 9; i++) { const t = b.s0 + c.R(L), [x, z] = at(b, t, c.R(-0.6, 0.6) * b.w); if (abs(y1 - y0) < 0.1) c.mark(i % 2 ? 'crack' : 'dust', x, z, c.R(2.5, 4.5), { y: y0 }); }
  c.plan.done(b.id); closeArea(c, b.id);
}
const at = (b, t, u = 0) => [b.A[0] + b.d[0] * t + b.d[1] * u, b.A[1] + b.d[1] * t - b.d[0] * u];

/* ---------- what lies round it ---------- */
const ADRIFT = [[40, 90, -8, 13, 13], [150, 88, -7, 14, 14], [-60, 80, -10, 12, 11], [-215, 40, -4, 14, 14], [235, 0, 0, 14, 15], [-100, -60, -5, 10, 11], [20, -60, -4, 11, 12], [66, -64, 0, 11, 13], [146, -30, -3, 10, 11], [-212, -190, 2, 13, 14], [92, -170, 0, 12, 13], [-8, -238, 3, 12, 13], [-28, 84, -9, 9, 8], [100, 76, -9, 9, 8]];
export function beyond(c) {
  c.base = 0; for (const id of [...c.plan.jobs.keys()]) { c.plan.work(id); c.plan.done(id); closeArea(c, id); }
  for (const [i, [u, v, h, w, H]] of ADRIFT.entries()) { const a = 'adrift ' + i, Q = c.plan.thrift(c.area(a).S, a); islet(c, Q, u, h, v, atan2(-10 - u, -60 - v) * 0.5, { w, h: H, seed: i + 5, tone: 0.42 }); closeArea(c, a); }
  if (c.w.fit) return; const R = c.R;
  for (const [u, v, h, w] of [[-120, -300, 14, 150], [-40, -310, 26, 170], [40, -300, 12, 150], [130, -270, 22, 160], [-240, -200, 16, 140], [-250, -90, 24, 150], [-250, 20, 14, 140], [250, -120, 20, 150], [260, 20, 14, 140]]) cloud(c, u, h, v, w, 34, 0x8398b8, 0.5);
  for (let i = 0; i < 15; i++) { const v = 110 - i * 28; for (const s of SIDE) cloud(c, -5 + s * R(70, 260), R(-24, -14), v + R(-8, 8), R(110, 180), R(30, 46), i % 2 ? 0x7f93b4 : 0x8ba4c0, 0.62); }
  for (const [u, v, w] of [[-60, -140, 90], [-90, -50, 110], [-10, -40, 110], [-70, 50, 120], [40, 70, 110], [50, -40, 120], [150, -30, 120], [30, -110, 130], [-190, -60, 110], [-190, 20, 120], [190, 90, 120], [90, 90, 120], [-120, -232, 130], [0, -250, 130], [100, -180, 130]]) { cloud(c, u, -15, v, w, 26, 0x93a9c8, 0.7); mist(c, u, -9, v + 4, w * 0.9, 24, 0x6f88ae, 0.28); }
}

