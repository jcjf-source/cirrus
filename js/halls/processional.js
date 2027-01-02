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
import { cast, yard } from './yard.js';
import { spilt } from './taper.js';
import { spill } from './spill.js';
import { T } from '../gfx.js';
import { linen } from './vigil/props.js';
import { C } from '../../greybox/kit.js';

const { sin, cos, PI, abs, max, min, hypot, atan2, round } = Math, SIDE = [-1, 1];
const grey = greybox(spec), WEIGH = 'the-weighbridge', MEASURES = 'hall-of-measures', HOUSE = 'counting-house', COURT = 'bailiff-court';
export function fitPlan(doc) { // built in stone a few things are a hand wider than their grey masses
  const plan = grey.fitPlan(doc), size = (i) => (/^nave-pier/.test(i.id) ? { w: 2.9, h: 2.9 } : i.id === 'great-vat' ? { w: 17.2, h: 3.9 } : i.id === 'weigh-beam-n' ? { w: 3.9, h: 22.6 } : {});
  return { ...plan, items: clearCircles(plan.items.map((i) => ({ ...i, ...size(i) }))) };
}
export const look = { 'debtors-landing': 'cool', [WEIGH]: 'cool', [HOUSE]: 'warm', 'mould-cellar': 'dim', [MEASURES]: 'warm', 'bell-gantry': 'pale', 'foot-of-press': 'cool', [COURT]: 'warm', 'bailiff-exit': 'cool' };
export function view(lay) { return { ...grey.view(lay), tone: { expo: 1.04, sat: 0.96 } }; }

// The wax of the great vat: white-hot where it is stirred, amber beyond, with a brown skin that drifts on it and thickens along the stone
const WAX = `vec3 hot = beeswax(localWax); float rimmed = smoothstep(.55,1.,abs(localWax.x-.5)*2.); vec2 m = (localWax-.5)*flow.xy; bool falls = flow.z < -4.;
  float skin = eddy(m*.8+vec2(3.,waxClock*.06))*.58 + eddy(m*2.3+waxClock*.03)*.28 + eddy(m*6.5)*.14, crust = smoothstep(.5,.66,skin+.3*rimmed-.06) * (falls ? .25 : 1.);
  float seam = smoothstep(.12,.5,crust)*(1.-smoothstep(.5,.9,crust));
  vec3 run = vec3(.3,.085,.008) + min(hot,vec3(1.5))*vec3(.82,.56,.34) + vec3(.55,.34,.12)*smoothstep(.5,.2,skin)*(1.-rimmed);
  totalEmissiveRadiance = mix(run, vec3(.13,.05,.016)*(.55+.9*eddy(m*8.)), crust*.9) + vec3(.5,.17,.02)*seam;`;

export function workshop(w) {
  const c = mason(w), lay0 = c.ground; c.plan = workplan(c); c.honey = WAX;
  // the wax here stands in fewer, larger heaps, and what has set is dimmer than what burns
  c.plan.touch = (q) => { q.group = [MEASURES, COURT].includes(q.id) ? 3.2 : 2.4; const { grid } = q.X; q.X = { ...q.X, grid: (n, m, f, ...o) => grid(n, m, (...v) => { const p = f(...v); if (p[3] < 0.36) p[3] *= 0.74; return p; }, ...o) }; };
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
    pier: (p, y, w, h, angle) => { if (!housed(p)) { over.pier(p, y, w, h, angle); return; } inHouse(p, (q) => { capped(q, p.x, p.y, y, 1, 10, 0); const m = [p.x < -145 ? 1 : -1, 0.5]; column(q, p.x, p.y, y, 2.7, h, 0, { n: 10, mouth: m, wax: 0.3, tone: 0.6 }); for (const s of [-1, 1]) sconce(q, p.x + s * 1.12, y + 3.7, p.y, [s, 0], { torch: k.chance(p.x + s, p.y, 5) < 0.55, k: 1.2 }); }); },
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
/* ---------- where the camera looks through a pier ---------- */
// What stands right before the camera is taken away above the height of a man (js/props.js), point by point: a pier on the border of that is cut from
// top to bottom, and its far half is left standing in black blades. Here each point of a pier asks for the axis of the pier, so that all of it goes or
// all of it stays, and where it goes there is a broken face of stone inside it
const CUT = 4.06;
function capped(q, x, z, y, r, n, yaw) {
  const { S } = q, R = S.R; if (S.fit) return; const disc = (u, v, w) => S.add(new T.CylinderGeometry(w, w, 0.3, 12), [x + u, y + CUT - 0.17 + R(-0.02, 0.02), z + v], { tone: 0.86 * R(0.86, 1.1), size: 2 });
  disc(0, 0, r * 0.785); for (let i = 0; i < n; i++) { const a = yaw + (i / n) * PI * 2; disc(sin(a) * r * 0.86, cos(a) * r * 0.86, r * (i % 2 ? 0.255 : 0.325)); }
}
const made = new Map();
function whole(c, id, axes, far) {
  if (c.w.fit) return; const near = `vec4 stood=modelMatrix*vec4(transformed,1.); ${axes.map(([x, z]) => `if(distance(stood.xz,vec2(${x.toFixed(2)},${z.toFixed(2)}))<${far.toFixed(2)}) stood.xz=vec2(${x.toFixed(2)},${z.toFixed(2)});`).join(' ')} vStood=(viewMatrix*stood).xyz;`;
  for (const m of c.made[id] ?? []) { const was = m.material; if (!/opens/.test(was.customProgramCacheKey?.() ?? '')) continue; if (!made.has(was)) { const n = was.clone(); n.userData = { ...was.userData, keep: true }; n.onBeforeCompile = (s, r) => { was.onBeforeCompile.call(n, s, r); s.vertexShader = 'varying vec3 vStood;\n' + s.vertexShader.replace('#include <fog_vertex>', near + '\n#include <fog_vertex>'); s.fragmentShader = 'varying vec3 vStood;\n' + s.fragmentShader.replace('hideAt(vHp,-vViewPosition,vTall)', 'hideAt(vHp,vStood,vTall)'); }; n.customProgramCacheKey = () => was.customProgramCacheKey() + ' whole piers'; made.set(was, n); } m.material = made.get(was); }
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
  c.plan.done(id); closeArea(c, id); closeArea(c, 'foot ' + id); if (inner) whole(c, id, ROWS.flatMap(([x, L]) => L.map((z) => [x, z])), 1.75);
}
const DRESS = {
  'debtors-landing'(c, p) { c.mark('rose', p.x, p.z, 9); },
  [WEIGH](c, p, q) { steps(c, q.S, p, spec.pits[WEIGH], 3); },
  [HOUSE](c, p, q) { for (const z of [-140, -127, -101, -88]) glow(q, -159.5, p.y + 2.6, z, 1.5, 5.5); for (const z of [-126.6, -101.2]) c.mark('ledger', -143, z, 2.1, { yaw: 0.02, y: p.y + 0.01 }); runner(q.S, [-145, -146], [-145, -79], 4.6, p.y + 0.01, { tone: 0.58 }); },
  [MEASURES](c, p, q) {
    const y = c.lay.ground(p.x, p.z), inVat = (x, z) => x > -115.7 && x < -100.3 && z < -24.6; pit(c, q, p, inVat); instrument(q, p.x, p.z, y, 19);
    channel(c, q, -108, -22.8, y, 13.6, 2.2, { y: 1.64, z: -23.98, spouts: SPOUTS.map(([u, W]) => [u / 13.6, W]) });
    for (const s of SIDE) column(q, -108 + s * 7.95, -25.2, y, 1.1, 3.6, 0, { n: 8, tone: 0.5, wax: 1, foot: false });
    spill(c.w, -108, y, -22.8, 9, { size: [6.8, 1.1], colour: 0xff9a3c, power: 0.95 }); spill(c.w, -108, p.y, -26.7, 6, { size: [8.6, 2], colour: 0xff9a3c, power: 0.7 });
    // the corners of the sunken floor are laid in setts, and its spokes go on to the walls as bands of long stones
    yard(c, q, p, { y, r0: 20, bands: [0, 60, 120, 180, 240, 300].map((a) => [a, 1.7]), rings: [[23.4, 0.9]], keep: (x, z) => inVat(x, z) || (abs(x + 108) < 7.4 && z < -21) });
    // the vat lights the floor before it, and what it spilled has set in wide pools along that side and at the steps
    cast(c, 'pool', -108, y, -14, 40, 26, { colour: 0xb8742e }); { const L = [[-119.5, -22.4, 1.5]]; for (const [a, r, w] of [[-142, 24, 4.4], [-28, 24.5, 4.2], [8, 25, 4.4], [38, 24.5, 4.8], [72, 24, 3.6], [112, 24, 4.4], [146, 24.5, 4.8], [176, 25, 4.2]]) L.push([p.x + cos((a * PI) / 180) * r, p.z + sin((a * PI) / 180) * r, w * 0.42]); spilt(c, L, y + 0.05); }
    for (const [u, v, s, k] of [[-11, 7, 13, 'soot'], [9, 12, 12, 'dust'], [-9, -12, 11, 'dust'], [14, -3, 11, 'soot'], [2, 14, 7, 'crack'], [-15, -3, 6, 'crack'], [12, -12, 9, 'soot'], [-24, 14, 9, 'soot'], [24, 10, 8, 'dust'], [-22, -13, 3.4, 'pit'], [21, 15, 2.8, 'pit']]) c.mark(k, p.x + u, p.z + v, s, { y: y + 0.032 });
  },
  'bell-gantry'(c, p) { c.mark('rose', p.x, p.z, 10); },
  [COURT](c, p, q) {
    yard(c, q, p, { r0: 20.5, bands: [45, 90, 135, 225, 270, 315].map((a) => [a, 2]) });
    { const L = []; for (const [a, r, w] of [[-146, 26, 4.6], [-36, 26, 4.2], [20, 26, 4.4], [62, 26, 4], [118, 26, 4.4], [160, 26, 4.6], [-120, 24, 3]]) L.push([p.x + cos((a * PI) / 180) * r, p.z + sin((a * PI) / 180) * r, w * 0.42]); spilt(c, L, p.y + 0.05); }
    // press and bell are over the head of the picture that the player sees: the fire behind them throws them on the floor
    cast(c, 'pool', p.x, p.y, -2, 40, 24, { colour: 0x9c6230 }); cast(c, 'press', p.x, p.y, 5.4, 16, 21, { dark: 0.5, blur: 1.5 }); cast(c, 'pool', 88.8, p.y, 13.5, 22, 20, { colour: 0x9a6c40 }); cast(c, 'bell', 88.8, p.y, 13.2, 10, 13, { yaw: 0.12, dark: 0.62, blur: 1.5 });
    for (const [u, h, v, k] of [[-5.6, 5.4, 4, 4], [5.6, 5.4, 4, 4], [0, 9, 7, 2.6], [0, 4, -4, 2.4]]) c.w.lamps.push([p.x + u, p.y + h, -5.3 + v, k, p.y, 0xff9c48, 13]);
    // the night comes in over its head and its wheel, and behind it stands pale cloud, so that its outline is clear
    for (const u of [-7.5, 7.5]) c.w.lamps.push([p.x + u, p.y + 16, -5.3 - 1, 5, p.y, 0x86aef0, 13]); if (!c.w.fit) for (const [u, h, v, w, t, k] of [[0, 9, -21, 40, 30, 0.66], [-9, 4, -19, 34, 20, 0.5], [10, 5, -19.5, 34, 22, 0.5]]) cloud(c, p.x + u, p.y + h, -5.3 + v + 8, w, t, 0x93abd0, k);
    c.w.halos.push([p.x, p.y + 4, -7.5, 9, 0x8a4c1c]);
    // the rope of the bell comes down to the vat beside the press
    { const F = q.M.child([0, 0, 0], 0), a = [98, 16.4, -2.6], b = [91.9, 5.6, -4.3], P = (t) => a.map((v, i) => v + (b[i] - v) * t - (i === 1 ? 1.5 * sin(PI * t) : 0)); for (let i = 0; i < 14; i++) F.rod(P(i / 14), P((i + 1) / 14), i > 7 && i < 12 ? 0.11 : 0.06, linen, 7); for (let i = 0; i < 4; i++) F.ring([b[0] - 0.1, 5.5 + i * 0.1, b[2]], 0.42 - i * 0.05, 0.065, linen, [PI / 2, 0, 0], 20, 6); }
    { const P = [-113, -67].map((d) => ({ x: p.x + cos((d * PI) / 180) * 32.2, y: p.z + sin((d * PI) / 180) * 32.2 })), e = line(c, P[0], P[1], { x: 0, y: -1 }, 22); broke(q, e, 22, 36, 1.8, [0.36, 0.3], 5); } courtRings(q, p.x, p.z, p.y, [19.5, 14, 8.5, 3.5]); lampFloor(c, p.x, p.y + 0.03, p.z, 13, 'march', 1.5); const at = (d, r) => [p.x + cos((d * PI) / 180) * r, p.z + sin((d * PI) / 180) * r]; for (const [a, b, y0, y1] of [[-113, -67, 20, 20]]) { const [x, z] = at(a, 31), [u, v] = at(b, 31); chain(q, [x, y0, z], [u, y1, v], 0.42, 4.6); } },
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

