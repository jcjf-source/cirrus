// The Choir Stair: ten thousand pipes on rocks over a violet sea of cloud, held up by oak and brass, and lit from inside by ruby glass. All twelve of
// its levels are finished here. Where things stand comes from the approved grey level of each (greybox/), how they are made from js/halls/choir/.
import * as T from '../three.js';
import { greybox } from './greybox.js';
import { mason } from './mason.js';
import { closeArea } from './pack.js';
import { contains, polygon } from '../editor/geometry.js';
import { age, border } from './ground.js';
import { cloud } from './air.js';
import { low } from './choir/mist.js';
import { clearCircles } from './vigil/layout.js';
import { C } from '../../greybox/kit.js';
import { S as O } from '../../greybox/organ.js';
import { G } from '../../greybox/instruments.js';
import { boulder, choirplan, crag, survey } from './choir/dress.js';
import { arches, balustrade, cornice, undercroft } from './choir/edges.js';
import { SETS } from './choir/furnishings.js';
import { WORKS } from './choir/workshops.js';
import { INK, flagstones, floorCoat, material, paved, quarried } from './choir/materials.js';
import { goldwork } from './choir/patterns.js';
import { pave } from './choir/paving.js';
import { layGlow } from './choir/light.js';
import { farthest, reach, roundel } from './roundel.js';

const { abs, max, min, round, hypot } = Math;

// the hall that the level's opening picture shows: the one that stands in warm light
const first = (c, spec) => { const [x, z] = spec.views[0].stand, far = (p) => Math.hypot(p.x - x, p.z - z) / p.bound; return c.lay.P.reduce((a, b) => (far(b) < far(a) ? b : a)); };

// how large the round floor of the main hall is: as far as the lines of gold that run in to it
const round_ = (c, p) => { const { clear } = c.lay.items.get(p.id); return min((clear ? min(clear / 2, p.bound * 0.62) : p.bound * 0.55) + 0.5, reach(p, 99) - 2.7); };
// more: { floor: which of the round floors (roundel.js) its main hall has, wide: how large it is in another, boards: floors of boards (paving.js), tone, craft, kit, hand, sets, dress: { room id: (c, p, q) => }, clouds, calm }
export function stairHall(spec, more = {}) {
  const grey = greybox(spec), solids = more.solids ?? [], dress = more.dress ?? {};
  const fitPlan = (doc) => { const plan = grey.fitPlan(doc); // the wall that a secret door stands in closes the rest of its way
    const walls = plan.items.filter((i) => i.type === 'door').flatMap((i) => [-1, 1].map((s) => { const a = ((i.angle ?? 0) * Math.PI) / 180, d = s * (max(i.w, i.h) / 2 + 1.1); return { type: 'zone', kind: 'architecture', name: 'Door wall', notes: '', id: `solid ${i.id} ${s}`, parent: i.parent, x: i.x + Math.cos(a) * d, y: i.y + Math.sin(a) * d, w: 1.8, h: 1.2, angle: i.angle ?? 0, shape: 'rect', solid: true, height: 2.6, draw() {} }; }));
    return { ...plan, items: [...clearCircles(plan.items), ...walls, ...solids.map((o, n) => solidAt('solid more ' + n, o))] }; };
  // nobody sets out from under a swinging weight
  const safe = (lay) => { const danger = (lay.plan?.items ?? []).filter((i) => i.type === 'zone' && i.kind === 'hazard').map((i) => [i, polygon(i)]); for (const p of lay.P) { const near = danger.filter(([i]) => !i.parent || i.parent === p.id), ok = (u) => { const o = lay.keep({ x: p.x + u[0], z: p.z + u[1] }, 1.2); return hypot(o.x - p.x - u[0], o.z - p.z - u[1]) < 0.02 && !near.some(([, P]) => contains(P, { x: o.x, y: o.z }, 1.2)); }; if (!near.length || ok(p.enter ?? [0, 1.2])) continue; find: for (let r = 2; r < p.bound; r++) for (let a = 0; a < 12; a++) { const u = [Math.sin((a * Math.PI) / 6) * r, Math.cos((a * Math.PI) / 6) * r]; if (ok(u)) { p.enter = u; break find; } } } };
  const view = (lay) => { const v = grey.view(lay); safe(lay); return { ...v, tone: { expo: 1.13, sat: 0.95, con: 1.09, high: [1.01, 1, 0.97], ...more.tone } }; };
  function workshop(w) {
    const c = mason(w), floors = c.ground, finish = c.finish; c.plan = choirplan(c);
    c.ground = () => { floors(); if (more.floor && !w.fit) c.seconds = []; const drawn = survey(c, spec, { ...more, sets: { ...SETS, ...WORKS, ...more.sets } }); c.inlay = drawn.flats; c.standing = drawn.pieces.filter((p) => p.set && p.at); c.laid = w.fit ? [] : rounds(c); };
    c.finish = () => { finish(); for (const m of w.g.children) if (m.name === 'flags') m.material = flagstones(); if (w.fit) return; const p = first(c, spec), { laid } = c; laid.forEach((o, i) => roundel(w, o, o.r, more.floor + (i ? '2' : ''), { coat: floorCoat })); inlay(c, laid); layGlow(w, { ruby: c.ruby, fire: c.fires, pool: c.lay.P.map((p) => [p.x, p.y + 12, p.z, p === first(c, spec) ? 0.56 : c.lay.items.get(p.id).clear ? 0.34 : 0.44, p.bound * 0.95]).concat([[p.x, p.y + 12, p.z, 0.5, p.bound * 0.5]]) }); thrown(c); heroLight(c); };
    return c;
  }
  // the round floors of a level, the one of its main hall first. Where things stand round the middle of a hall they end before those. wide: { room id: how
  // large it is there in any case }
  function rounds(c) {
    const p = first(c, spec), laid = more.floor ? [{ x: p.x, y: p.y, z: p.z, r: round_(c, p) }] : []; if (laid.length) { for (const o of [...c.seconds, ...c.lay.P.filter((o) => c.lay.items.get(o.id).clear).map((o) => ({ x: o.x, y: o.y, z: o.z, r: min(round_(c, o), 14) }))]) { for (const q of c.standing) { const d = hypot(q.at.x - o.x, q.at.y - o.z) - 1.9; if (d < o.r && d > o.r * 0.62 && abs(q.at.floor - o.y) < 1) o.r = d; } if (o.r > 5 && laid.every((q) => hypot(q.x - o.x, q.z - o.z) > 2)) laid.push(o); } }
    for (const o of laid) { const q = c.lay.shapeOf(o.x, o.z); if (!c.lay.P.includes(q) || abs(q.y - o.y) > 1 || laid.some((e) => e.room === q.id)) continue; o.r = more.wide?.[q.id] ?? o.r; o.room = q.id; o.far = o.r * farthest(more.floor + (o === laid[0] ? '' : '2')); const { clear } = c.lay.items.get(q.id), most = reach({ outline: q.outline, x: o.x, z: o.z }, 99) - 2.75, ring = min(max(o.far + 1.7, clear ? clear / 2 + 0.8 : 0), most); if (ring > o.r + 0.5) o.ring = ring; }
    return laid;
  }
  const close = (c, id) => { c.plan.done(id); closeArea(c, id); for (const m of c.made[id] ?? []) if (/^cut stone/.test(m.name)) m.material = quarried(m.material); };
  function room(c, p) {
    c.base = p.y; const { id } = p, q = c.plan.work(id), { S, B } = q, item = c.lay.items.get(id), around = c.plan.edges.get(id) ?? [];
    if (item.clear) S.fit?.circles.push({ what: id, x: p.x, z: p.z, radius: item.clear / 2 });
    for (const e of c.edges(id)) {
      const on = around.filter((o) => o.on({ x: e.n[0], y: e.n[1] })); border(S, e, { w: p.outline.length > 14 ? 0.7 : 1.05, tone: 0.6 });
      const tight = crowded(c, e); if (on.length && e.L > 0.6 && !tight) ledge(c, q, e, 3.2); B.as('balustrade', () => balustrade(q, e, { gone: item.clear ? 0.12 : 0.18 })); if (e.n[1] > -0.5 && !on.length && !tight) B.as('undercroft', () => undercroft(q, e)); else if (tight) B.as('stone', () => B.at(e.x, e.y - 4.4, e.z, e.yaw).loft([0, 0, 0.34], e.L, 0.56, [[0, 0], [0, 4.2]], INK.stone, { coat: 'wall' })); else c.skirt(S, e, { down: on.length ? 1.6 : 5 });
    }
    const E = c.edges(id), wide = ['x', 'z'].map((k) => max(...E.map((e) => abs(e[k] - p[k])))), low = wide.some((v) => v > 44) || [...Array(16).keys()].some((i) => { const a = (i * Math.PI) / 8, x = p.x + Math.cos(a) * wide[0] * 1.35, z = p.z + Math.sin(a) * wide[1] * 1.35; return c.lay.shapeOf(x, z) && c.lay.ground(x, z) < p.y - 5; }), k = low ? 0.46 : 0.6; B.as('rock', () => crag(B, B.at(p.x, 0, p.z), max(...wide) * k, p.y - (low ? 7.5 : 12.5), -40, round(abs(p.x)) + 5, undefined, wide.map((v) => v * k)));
    const disc = c.laid.find((o) => o.room === id), m = disc?.ring ? disc : p, ways = c.gaps(id).filter((e) => e.L > 2.6).map((e) => { const l = hypot(e.x - m.x, e.z - m.z) || 1, r = disc?.ring ?? 0; return [[m.x + ((e.x - m.x) / l) * r, m.z + ((e.z - m.z) / l) * r], [e.x, e.z], min(e.L - 0.6, 3.2)]; });
    goldwork(B, { O: p.outline, x: m.x, z: m.z, y: p.y, from: item.clear ? min(item.clear / 2, p.bound * 0.62) : disc?.r ?? 0, broad: !!item.clear || !!disc?.ring, wheel: disc?.ring, ways: disc?.ring ? ways : [] });
    if (!S.fit) pave(c.w, { x: m.x, z: m.z, y: p.y, outline: p.outline }, { disc, ways, from: disc?.ring, coat: paved(), panels: more.boards?.[id] });
    age(c, p, { each: 120, much: 0.8, S, keep: item.clear ? [[p.x, p.z, item.clear * 0.5]] : [] }); dress[id]?.(c, p, q); close(c, id); close(c, 'foot ' + id);
  }
  function road(c, b) {
    c.base = 0; const q = c.plan.work(b.id), { S, B } = q; c.paved(b, c.look[c.lay.P[b.b].id]);
    for (const e of c.sides(b)) { c.base = e.y; if (!e.slope) { c.skirt(S, e, { down: 2.4 }); if (e.L > 1) border(S, e, { w: 0.6, tone: 0.56 }); } B.as('balustrade', () => balustrade(q, e, { gone: 0.08 })); B.as('cornice', () => cornice(q, e)); }
    // the worn edge of every tread catches the light
    if (!S.fit) for (const [t0, t1, y0, y1] of b.parts) { if (abs(y1 - y0) < 0.01) continue; const rise = (y1 - y0) / b.steps, run = (t1 - t0) / b.steps; for (let i = 0; i < b.steps; i++) { const t = t0 + run * (rise > 0 ? i : i + 1) + (rise > 0 ? -0.045 : 0.045), top = rise > 0 ? y0 + rise * (i + 1) : y0 + rise * i; B.at(b.A[0] + b.d[0] * t, 0, b.A[1] + b.d[1] * t, Math.atan2(b.d[0], b.d[1])).box([0, top - 0.052, 0], [2 * b.w - 0.9, 0.06, 0.07], INK.pale, { b: 0.02 }); } }
    c.base = 0; const P = (t, u = 0) => [b.A[0] + b.d[0] * t + b.d[1] * u, b.A[1] + b.d[1] * t - b.d[0] * u], L = b.s1 - b.s0, n = max(1, round(L / 11)), y0 = c.lay.ground(...P(b.s0 + 0.05)), y1 = c.lay.ground(...P(b.s1 - 0.05)); if (L > 5) B.as('pier', () => arches(q, { at: P((b.s0 + b.s1) / 2), along: b.d, L, half: b.w, level: (t) => min(...[-1.3, 0, 1.3].map((d) => c.lay.ground(...P(max(b.s0 + 0.05, min(b.s1 - 0.05, t + (b.s0 + b.s1) / 2 + d)))))), deep: 9 + abs(y1 - y0) * 0.75, n }));
    close(c, b.id);
  }
  function beyond(c) {
    c.base = 0; for (const id of [...c.plan.jobs.keys()]) { c.plan.work(id); close(c, id); } if (c.w.fit) return;
    heaps(c, more.calm);
  }
  return { fitPlan, view, workshop, room, road, beyond, look: more.look };
}

// a broader sill for whatever stands outside the balustrade. It is built like the edge itself
function ledge(c, q, e, out) {
  const { S, B } = q, [a, b] = S.span(e, out), [x, z] = e.at((a + b) / 2, out - 0.1), o = { ...e, x, z, L: b - a + 0.6, at: (u, v) => e.at((a + b) / 2 + u, out - 0.1 + v) }; c.sole(S, e, out, { down: 1.2, more: 0.42 });
  if (crowded(c, o)) c.skirt(S, o, { down: 1.6 }); else B.as('undercroft', () => undercroft(q, o));
}
// a way runs right under this edge: nothing may stand out from it
const crowded = (c, e) => [-0.45, -0.2, 0, 0.2, 0.45].some((u) => [0.6, 1.6].some((d) => { const [x, z] = e.at(u * e.L, d); return c.lay.shapeOf(x, z) && c.lay.ground(x, z) < e.y - 0.5; }));
const solidAt = (id, o) => ({ type: 'zone', kind: 'architecture', name: 'Solid', notes: '', id, angle: 0, shape: 'rect', solid: true, height: 1.4, draw() {}, ...o });

// Heaps of cloud round every room, their tops in the last light, and rocks that have come adrift between them
// calm: places [x, z, r] that no rock drifts over
function heaps(c, calm = []) {
  const { R, lay } = c, clear = (x, z, d) => lay.P.every((p) => hypot(p.x - x, p.z - z) > p.bound + d) && !lay.shapeOf(x, z); let k = 0;
  // a ring of dark banks far out, so that no way of looking ends in an empty sky
  const X = lay.P.map((p) => p.x), Z = lay.P.map((p) => p.z), mx = (max(...X) + min(...X)) / 2, mz = (max(...Z) + min(...Z)) / 2, far = hypot(max(...X) - mx, max(...Z) - mz) + 130; for (let i = 0; i < 22; i++) { const t = (i / 22) * 2 * Math.PI + R(-0.1, 0.1), d = far * R(0.9, 1.25), h = 90 * R(0.8, 1.35); cloud(c, mx + Math.sin(t) * d, h * 0.5 - 52, mz + Math.cos(t) * d, 230 * R(0.8, 1.3), h, [0x6a5e8a, 0x584d78, 0x7d6c9a][i % 3], 0.75, 405); c.w.g.children.at(-1).renderOrder = 5.3; } // the furthest of all, so they are drawn before every other cloud
  // a bank of cloud is one flat sheet. Where a wall or a terrace would come through it, it moves on or shrinks, or it is not hung at all
  const walls = (c.built?.pieces ?? []).flatMap((p) => p.boxes).filter((b) => b.hi[1] - b.lo[1] > 5 && max(b.hi[0] - b.lo[0], b.hi[2] - b.lo[2]) > 1.4), open = (x, y, z, W, h) => { const x0 = x - W * 0.42, x1 = x + W * 0.42, y0 = y - h * 0.42, y1 = y + h * 0.36; if (walls.some((b) => b.lo[2] < z + 1.5 && b.hi[2] > z - 24 && b.lo[0] < x1 && b.hi[0] > x0 && b.lo[1] < y1 && b.hi[1] > y0)) return false; for (let u = x0; u <= x1; u += 2.5) for (const v of [-24, -18, -12, -7, -3, 0, 3]) if (lay.shapeOf(u, z + v) && lay.ground(u, z + v) > y0) return false; return true; };
  const hang = (x, y, z, W, h, tint, o) => { for (const k of [1, 0.72, 0.5]) for (const dz of [0, -7, 7, -15, 15, -24, 24]) if (open(x, y, z + dz, W * k, h * k)) { cloud(c, x, y, z + dz, W * k, h * k, tint, o, 405); return; } };
  // the banks that the sky itself sends between the islands, and the collar it lays round each, know nothing of walls: one that would be cut by a wall grows smaller, or goes
  c.w.g.traverse((m) => { const A = (m.renderOrder === 5.5 || m.renderOrder === 5.6) && m.geometry?.attributes.at; if (!A) return; for (let i = 0; i < A.count; i++) { const x = A.getX(i), y = A.getY(i), z = A.getZ(i), s = A.getW(i); let d = walls.reduce((t, b) => (b.lo[1] > y + s * 0.3 || b.hi[1] < y - s * 0.3 ? t : min(t, hypot(max(b.lo[0] - x, 0, x - b.hi[0]), max(b.lo[2] - z, 0, z - b.hi[2])))), Infinity); for (let r = 0; r < min(d, s * 0.5); r += 2.5) for (let j = 0; j < 16; j++) { const X_ = x + Math.sin(j * 0.3927) * r, Z_ = z + Math.cos(j * 0.3927) * r; if (r < d && lay.shapeOf(X_, Z_) && lay.ground(X_, Z_) > y - s * 0.3) d = r; } if (d < s * 0.5) A.setW(i, d < 7 ? 0 : d * 1.8); } A.needsUpdate = true; });
  low(c, [mx, mz], far + 40, min(-12.5, ...lay.P.map((p) => p.y - 13)));
  for (const p of lay.P) {
    for (const [a, d, w, h, tint, o] of [[-0.5, 34, 90, 34, 0xc8b0d6, 0.56], [0.5, 40, 96, 38, 0xbaa0cc, 0.56], [0, 62, 130, 46, 0xa78cbc, 0.55], [-1.25, 30, 76, 28, 0xb49cc8, 0.46], [1.25, 32, 80, 28, 0xb49cc8, 0.46]]) { const t = a + R(-0.2, 0.2), r = p.bound + d, x = p.x + Math.sin(t) * r, z = p.z - Math.cos(t) * r; if (!clear(x, z, 14)) { R(); R(); continue; } const W = w * R(0.7, 0.95), low = min(p.y, ...lay.P.filter((s) => hypot(s.x - x, s.z - z) < s.bound + W * 0.5 + 8).map((s) => s.y)); hang(x, low - h * 0.72 + R(-6, 0), z, W, h, tint, o); }
    R();
    for (let i = 0; i < 9; i++) { const t = R(-2.2, 2.2), r = p.bound + R(9, 40), x = p.x + Math.sin(t) * r, z = p.z - Math.cos(t) * r; if (!clear(x, z, 7) || calm.some(([a, b, d]) => hypot(a - x, b - z) < d) || [...Array(12).keys()].some((j) => [6, 11].some((e) => lay.shapeOf(x + Math.sin(j * 0.524) * e, z + Math.cos(j * 0.524) * e)))) continue; const id = 'adrift ' + k++, B = c.plan.bench(id), s = R() < 0.25 ? R(1.5, 2.2) : R(0.5, 1.4); boulder(B, B.at(x, 0, z), s, p.y + R(-9, 13), k * 7); B.flush(); }
  }
}

// Brass, ivory and ebony let into the floors: what the grey level drew there in flat colours. Its treads and risers are laid in stone
const LAID = [[C.inlay, 'brass'], [O.brass, 'brass'], [O.gold, 'gold'], [0xe8d6a8, 'brass'], [0xb8904a, 'gold'], [G.ivory, 'ivory'], [G.ebony, 'ebony'], [O.ruby, 'cloth'], [O.lilac, 'lilac'], [O.page, 'page'], [O.cover, 'leather']].map(([t, k]) => [new T.Color(t), k]);
// laid: the round floors. What the grey level drew where they lie is left out
function inlay(c, laid) {
  const { positions: P, colours: K } = c.inlay, out = { inlaid: [[], [], []], runner: [[], [], []], chalk: [[], [], []] };
  for (let i = 0; i < P.length; i += 9) {
    const hit = LAID.find(([t]) => { const r = [K[i] / t.r, K[i + 1] / t.g, K[i + 2] / t.b], m = (r[0] + r[1] + r[2]) / 3; return m > 0.45 && m < 1.06 && r.every((v) => abs(v - m) < 0.035 * m); }); if (!hit) continue; if (laid.some((o) => abs(P[i + 1] - o.y) < 0.3 && hypot((P[i] + P[i + 3] + P[i + 6]) / 3 - o.x, (P[i + 2] + P[i + 5] + P[i + 8]) / 3 - o.z) < (o.ring ?? o.r) + 0.15)) continue;
    const u = [P[i + 3] - P[i], P[i + 4] - P[i + 1], P[i + 5] - P[i + 2]], v = [P[i + 6] - P[i], P[i + 7] - P[i + 1], P[i + 8] - P[i + 2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = hypot(...n); if (l < 1e-9) continue; for (let k = 0; k < 3; k++) n[k] /= l; const turn = n[1] < -0.5; if (turn) for (let k = 0; k < 3; k++) n[k] *= -1;
    const edge = max(hypot(...u), hypot(...v), hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2])), [p, m, col] = out[/brass|gold/.test(hit[1]) ? (l / edge > 0.24 && edge > 1.8 ? 'runner' : 'inlaid') : 'chalk'], flat = n[1] > 0.5; for (const j of turn ? [0, 2, 1] : [0, 1, 2]) { p.push(P[i + j * 3], P[i + j * 3 + 1] - (flat ? 0.022 : 0), P[i + j * 3 + 2]); m.push(...n); col.push(...INK[hit[1]].map((q) => q * (/ivory/.test(hit[1]) ? (flat ? 1.5 : 0.9) : flat ? 1.15 : 0.8))); }
  }
  for (const [coat, [p, n, k]] of Object.entries(out)) { if (!p.length) continue; const g = new T.BufferGeometry(), uv = new Float32Array((p.length / 3) * 2); for (let i = 0; i < uv.length / 2; i++) { uv[2 * i] = p[3 * i]; uv[2 * i + 1] = p[3 * i + 2] - p[3 * i + 1]; } for (const [id, L, s] of [['position', p, 3], ['normal', n, 3], ['color', k, 3], ['uv', uv, 2]]) g.setAttribute(id, new T.Float32BufferAttribute(L, s)); const m = new T.Mesh(g, material(coat)); m.name = 'inlay'; m.receiveShadow = true; c.w.g.add(m); }
}
// The picture of a window, thrown on whatever floor lies in front of it, and fading as it goes
function thrown(c) {
  const P = [], K = [], U = [], I = [], N = [], { lay } = c, nx = 10, nz = 14;
  // one picture: from where the light enters a floor (a place and a way, seen from above), how wide it is there, how far it runs, how strong it is
  const lay_ = (at, W, L, power, soft, near) => {
    const floor = (X, Z) => (lay.P.some((p) => hypot(p.x - X, p.z - Z) < p.bound) && lay.shapeOf(X, Z) ? lay.ground(X, Z) : null), base = P.length / 3, on = [];
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const t = j / nz, s = i / nx - 0.5, [X, Z] = at(s * W * (1 + 0.35 * t), t * L), g = floor(X, Z), edge = max(0, min(1, (1.02 - abs(s) * 2) * soft)), k = power * edge * 1.25 * (1 - t * 0.45) * min(1, t * near); on.push(g); P.push(X, (g ?? 0) + 0.035, Z); N.push(0, 1, 0); U.push(s + 0.5, t); K.push(k, k, k); }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, q = [a, a + 1, a + nx + 1, a + nx + 2].map((v) => on[v]); if (q.some((v) => v === null) || max(...q) - min(...q) > 0.9) continue; I.push(base + a, base + a + nx + 1, base + a + 1, base + a + 1, base + a + nx + 1, base + a + nx + 2); }
  };
  const main = new Map(); for (const q of c.panes.filter((o) => !o.far)) for (const p of lay.P) { const [x, , z] = q.F.world([0, 0, 6]); if (hypot(p.x - x, p.z - z) < p.bound + 4 && q.w * q.h > (main.get(p)?.[1] ?? 0)) main.set(p, [q, q.w * q.h]); } const great = new Map([...main].map(([p, [q]]) => [q, p.bound]));
  for (const q of c.panes) { const { F, w, y, h } = q; if (q.far) continue;
    const ground = (x, z) => { const [X, , Z] = F.world([x, 0, z]); return lay.P.some((p) => hypot(p.x - X, p.z - Z) < p.bound) && lay.shapeOf(X, Z) ? lay.ground(X, Z) : null; }; let z0 = 0.4; while (z0 < 16 && !((ground(0, z0) ?? 1e9) < y + h * 0.4)) z0 += 0.4; if (z0 >= 16) continue;
    const far = great.get(q), W = min(w, far ? 15 : 9) * 1.15; // the largest window of a hall reaches into the middle of its floor
    lay_((x, z) => { const [X, , Z] = F.world([x, 0, z0 + 0.3 + z]); return [X, Z]; }, W, far ? min(far * 1.3, 8 + h * 1.2, W * 2.4) : min(17, 3 + h * 0.75), far ? 0.44 : 0.3, 8, 6);
  }
  // A hall whose great window stands off across the gap still has its light: it comes in over the rail on that side and lies down across the floor
  for (const p of lay.P) { if (p.bound < 13) continue; let best = null, most = 0;
    for (const q of c.panes) { if (great.get(q) === p.bound) continue; const [x, , z] = q.F.world([0, 0, 0]), [X, , Z] = q.F.world([0, 0, 1]), l = hypot(p.x - x, p.z - z), face = ((X - x) * (p.x - x) + (Z - z) * (p.z - z)) / l; if (q.y + q.h < p.y + 6 || l > p.bound + 75 || l < p.bound * 0.8 || face < 0.35) continue; const much = (q.w * q.h * face) / (l + 20); if (much > most) { most = much; best = [x, z, l, q]; } }
    if (!best) continue; const [x, z, l, q] = best, d = [(p.x - x) / l, (p.z - z) / l], W = max(8, min(17, q.w * 1.5)); let r = p.bound; while (r > 6 && !lay.shapeOf(p.x - d[0] * r, p.z - d[1] * r)) r -= 0.5;
    lay_((u, v) => [p.x - d[0] * (r - v) - d[1] * u, p.z - d[1] * (r - v) + d[0] * u], W, min(r * 1.25, W * 2.4), 0.4, 8, 3.5);
  }
  if (!I.length) return; const g = new T.BufferGeometry(); for (const [id, L, s] of [['position', P, 3], ['normal', N, 3], ['color', K, 3], ['uv', U, 2]]) g.setAttribute(id, new T.Float32BufferAttribute(L, s)); g.setIndex(I); const m = new T.Mesh(g, material('thrown')); m.name = 'window light'; m.renderOrder = 1; c.w.g.add(m);
}
// The largest windows also shine on whoever walks past them
function heroLight(c) { for (const [x, y, z, power, reach] of c.ruby) { if (power < 0.7) continue; const p = c.lay.P.find((q) => hypot(q.x - x, q.z - z) < q.bound + 9); if (p && y - p.y < 26) c.w.lamps.push([x, min(y, p.y + 5), z, min(1.6, power * 0.8), p.y, 0xff4a38, reach]); } }
