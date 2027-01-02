// What the halls of the lamps are built with: models, cut stone, wax and paving, laid along the edges of the floor of a plan
// (js/plan_level.js). Keep a model's proportions: one scale for all three directions, and only a little more or less for its width.
import { T, TAU, rng } from '../gfx.js';
import { blocksSight } from '../realm_stone.js';
import { NIGHT_RECORDS } from '../realmprops.js';
import { paving, setts, slabs } from './floor.js';
import { apron, boulder, quarry } from './stone.js';
import { marks } from './ground.js';
import { contains } from '../editor/geometry.js';
import { chandler, pool } from './wax.js';
import { stone } from './fit.js';

const { sin, cos, PI, abs, max, min, hypot, atan2, round } = Math;
export const H = PI / 2, SIDES = [-1, 1];

export function mason(w) {
  const { lay } = w, R = rng(lay.seed * 97 + 3), mats = [], spills = [[], [], [], []], far = [], areas = new Map();
  let base = 0;
  // Models. y is above c.base, the floor that is being worked on
  const put = (kind, x, z, yaw = 0, k = 1, y = 0, wide = k) => {
    if (w.fit) { const [a, b, d] = size(kind), M = new T.Matrix4().makeRotationY(yaw), s = [a * wide, b * k, d * k]; const lo = (records(kind).lo ?? [-a / 2, 0, -d / 2]).map((v, i) => v * [wide, k, k][i]); stone(w.fit, lo, lo.map((v, i) => v + s[i]), M.elements, [x, y + base, z], { what: kind }); }
    { const [a, b, d] = size(kind); if (max(a, d) * k < 6) solid(x, z, a * wide * 0.47, d * k * 0.47, yaw, { y: y + base, h: b * k }); }
    return w.night.place(kind, x, z, yaw, k, y + base, wide);
  };
  // Nobody walks through what stands on the floor. (x, z) is its middle, a and b are half its width and depth
  const solid = (x, z, a, b, yaw = 0, { y = base, h = 9 } = {}) => {
    if (!lay.block || h < 0.8) return; const at = (u, v) => [x + cos(yaw) * u + sin(yaw) * v, z - sin(yaw) * u + cos(yaw) * v], P = [[-1, -0.7], [-0.7, -1], [0.7, -1], [1, -0.7], [1, 0.7], [0.7, 1], [-0.7, 1], [-1, 0.7]].map(([u, v]) => at(u * a, v * b)), o = {};
    const met = [[x, z], ...P].some(([X, Z]) => { if (!lay.shapeOf(X, Z) || y > lay.ground(X, Z) + 0.9 || y + h < lay.ground(X, Z) + 0.8) return false; o.x = X; o.z = Z; lay.keep(o, 0.45); return hypot(o.x - X, o.z - Z) < 0.02; });
    if (met) lay.block(P);
  };
  const records = (kind) => NIGHT_RECORDS.halls[kind] ?? w.night.records[kind], size = (kind) => records(kind).size;
  const has = (kind) => !!(NIGHT_RECORDS.halls[kind] ?? w.night.records[kind]);
  const add = (m) => ((m.position.y += base), w.g.add(m), m);
  const lamp = (x, y, z, power, colour = 0xffb765, reach) => w.lamps.push([x, y + base, z, power, base, colour, ...(reach ? [reach] : [])]);
  const halo = (x, y, z, k, colour = 0xffb050) => w.halos.push([x, y + base, z, k, colour]);
  const smoke = (x, y, z, k = 2, colour = 0x8d8074) => w.smokes.push([x, y + base, z, k, colour]);
  const spill = (x, z, k = 1, y = 0) => { let s = k * R(0.8, 1.25); const n = R() < 0.5 ? 0 : 1, a = R(TAU); if (lay.shapeOf(x, z)) while (s > 0.25 && [0, 1, 2, 3, 4, 5, 6, 7].some((i) => !lay.shapeOf(x + cos((i / 8) * TAU) * s * 1.15, z + sin((i / 8) * TAU) * s * 1.15))) s *= 0.8; spills[n].push([x, z, a, s, base + y]); };
  // what has run out and set, exactly as wide as it is told to be unless the floor ends before that. y: in the world
  const Q = rng(lay.seed * 31 + 7), stain = (x, z, r, y) => { if (w.fit) return; const a = Q(TAU); let s = r * 0.52; while (s > 0.12 && [0, 1, 2, 3, 4, 5, 6, 7].some((i) => !lay.shapeOf(x + cos((i / 8) * TAU) * s * 1.5, z + sin((i / 8) * TAU) * s * 1.5))) s *= 0.85; if (s > 0.12) spills[(Q(4)) | 0].push([x, z, a, s, y]); };
  const heap = (x, z, k = 1, y = 0) => { put(R() < 0.4 ? 'hallHeapBig' : 'hallHeap', x, z, R(TAU), k * R(0.9, 1.15), y); if (R() < 0.7) spill(x + R(-0.5, 0.5), z + R(-0.2, 0.8), k, y); };
  const c = { w, lay, R, H, SIDES, put, solid, has, add, size, lamp, halo, smoke, spill, stain, heap, far, mats, get base() { return base; }, set base(y) { base = y; } };
  // c.washes: light without a flame of its own, [x, y, z, strength], where a fire that stands further off lights a wall. c.aloft: flames that light
  // nothing below them. The night asks for both before c.finish is called
  w.near ??= (flames) => flames.filter((f) => !c.aloft?.(f)).concat(c.washes ?? []);
  // Cut stone (S) and wax (X) of one part of the level. Each part is a mesh of its own, so that the camera can leave out what lies behind it.
  c.calm = new Set(); // the parts that throw no shadow: what hangs over the floor of a fight
  c.made = {}; // the meshes of each part, once finished
  c.area = (id) => { if (!areas.has(id)) { const q = { w, cool: !/court|gate|arcade/.test(id), get base() { return base; }, spill, halo, lamp, add, solid, floor: (x, z) => !!lay.shapeOf(x, z) }; areas.set(id, { S: quarry(q), X: chandler(q) }); } return areas.get(id); };

  const laid = marks(c); // c.mark: what is painted on the floor

  /* the edges of the floor. at(u, v): u along it from its middle, v out over the drop. A model at e.yaw looks in over the floor */
  function edge(a, b, inward, more) {
    const t = [inward[1], -inward[0]], on = (p) => p[0] * t[0] + p[1] * t[1]; if (on(a) > on(b)) [a, b] = [b, a];
    const L = hypot(b[0] - a[0], b[1] - a[1]), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, n = [-inward[0], -inward[1]];
    return { a, b, L, x: mx, z: mz, n, t, y: base, yaw: atan2(-t[1], t[0]), at: (u, v = 0) => [mx + t[0] * u + n[0] * v, mz + t[1] * u + n[1] * v], ...more };
  }
  c.edge = edge;
  // a part of an edge, from u0 to u1
  c.part = (e, u0, u1) => edge(e.at(u0), e.at(u1), [-e.n[0], -e.n[1]], { y: e.y, room: e.room, road: e.road, ...(e.miter && { miter: [u0 < -e.L / 2 + 0.02 ? e.miter[0] : 0, u1 > e.L / 2 - 0.02 ? e.miter[1] : 0] }) });
  const runs = new Map();
  for (const s of lay.edges) {
    const id = s.source.item.id, L = runs.get(id) ?? runs.set(id, []).get(id), A = [s.a.x, s.a.y], B = [s.b.x, s.b.y], n = [s.n.x, s.n.y];
    // pieces of one straight side belong together
    const near = (p, q) => hypot(p[0] - q[0], p[1] - q[1]) < 0.02, same = L.find((q) => q.n[0] * n[0] + q.n[1] * n[1] > 0.99999 && [q.a, q.b].some((p) => near(p, A) || near(p, B)));
    if (!same) { L.push({ a: A, b: B, n }); continue; }
    const P = [same.a, same.b, A, B], t = [n[1], -n[0]], d = (p) => p[0] * t[0] + p[1] * t[1]; P.sort((p, q) => d(p) - d(q)); same.a = P[0]; same.b = P[3];
  }
  // e.miter: how much longer whatever lies a metre out from the edge is at its two ends, because the floor turns a corner there
  c.edges = (id) => {
    const p = lay.at(id); base = p.y; const L = (runs.get(id) ?? []).map((q) => edge(q.a, q.b, q.n, { room: p }));
    const met = (e, P) => { const f = L.find((q) => q !== e && [q.a, q.b].some((o) => hypot(o[0] - P[0], o[1] - P[1]) < 0.02)); if (!f) return 0; const far = hypot(f.a[0] - P[0], f.a[1] - P[1]) < 0.02 ? f.b : f.a, k = Math.acos(max(-1, min(1, e.n[0] * f.n[0] + e.n[1] * f.n[1]))) / 2, out = (far[0] - P[0]) * e.n[0] + (far[1] - P[1]) * e.n[1]; return Math.tan(k) * (out < 0 ? 1 : -1); };
    for (const e of L) e.miter = [met(e, e.a), met(e, e.b)]; return L;
  };
  // where a way leaves a room: the stretches of its outline that have no edge
  c.gaps = (id) => {
    const p = lay.at(id), O = p.outline, out = []; base = p.y;
    O.forEach((a, i) => { const b = O[(i + 1) % O.length], l = hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let n = [t[1], -t[0]]; if (!lay.floor.rooms.some((r) => r.item.id === id && contains(r.poly, { x: m[0] + n[0] * 0.05, y: m[1] + n[1] * 0.05 }))) n = [-n[0], -n[1]];
      const on = (runs.get(id) ?? []).filter((q) => q.n[0] * n[0] + q.n[1] * n[1] > 0.9999 && abs((q.a[0] - a[0]) * n[0] + (q.a[1] - a[1]) * n[1]) < 0.02).map((q) => [q.a, q.b].map((P) => (P[0] - a[0]) * t[0] + (P[1] - a[1]) * t[1]).sort((u, v) => u - v)).sort((u, v) => u[0] - v[0]);
      let u = 0; for (const [q0, q1] of [...on, [l, l]]) { if (q0 - u > 0.4) out.push(edge([a[0] + t[0] * u, a[1] + t[1] * u], [a[0] + t[0] * q0, a[1] + t[1] * q0], n, { room: p })); u = max(u, q1); } });
    return out;
  };
  // The floor goes on under the walls round it: `out` metres past the edge, on courses of stone of its own
  c.sole = (S, e, out, { y = e.y, look, down = 3.4, tone = 0.5, lip = 1.2, more = 0 } = {}) => {
    const free = e.miter?.map((m) => (m ? more : max(0.9, more))) ?? [more, more], on = (v) => { const [p, q] = S.span(e, v); return [p - free[0], q + free[1]]; }, [a0, b0] = on(0), [a, b] = on(out); c.deck([[a0, 0], [b0, 0], [b, out], [a, out]].map(([u, v]) => { const p = e.at(u, v); return [p[0], y - 0.004, p[1]]; }), look ?? c.look[e.room?.id] ?? 'warm');
    S.along(e, out - 0.3, y - 0.32, 0.3, 0.8, { tone: tone * lip, piece: 2.1 }); S.under(e, { y: y - 0.3, v: out - 0.06, down, tone, h: 0.86, w: 1.6 });
  };
  // The two sides of a bridge, cut where its stairs begin and end. y0 and y1: how high the floor is at a and at b
  c.sides = (b) => (runs.get(b.id) ?? []).flatMap((q) => {
    const along = (p) => (p[0] - b.A[0]) * b.d[0] + (p[1] - b.A[1]) * b.d[1], ta = along(q.a), tb = along(q.b), on = (t) => { const f = (t - ta) / (tb - ta); return [q.a[0] + (q.b[0] - q.a[0]) * f, q.a[1] + (q.b[1] - q.a[1]) * f]; };
    return b.parts.flatMap(([t0, t1, h0, h1]) => {
      const lo = max(t0, min(ta, tb)), hi = min(t1, max(ta, tb)); if (hi - lo < 0.3) return [];
      const h = (t) => h0 + ((h1 - h0) * (t - t0)) / (t1 - t0), e = edge(on(lo), on(hi), q.n, { road: b }), first = abs(along(e.a) - lo) < 0.01;
      e.y0 = h(first ? lo : hi); e.y1 = h(first ? hi : lo); e.y = min(e.y0, e.y1); e.slope = abs(h1 - h0) > 0.01; return [e];
    });
  });

  /* ---------- the paving ---------- */
  const flags = { warm: paving(), broken: apron() }, decks = {};
  // the same flags in the light of another room
  const tint = (key, r, g, b, rough) => { if (flags[key]) return; const m = flags.warm.clone(); m.onBeforeCompile = flags.warm.onBeforeCompile; m.customProgramCacheKey = flags.warm.customProgramCacheKey; m.color.setRGB(r, g, b); if (rough) m.roughness = rough; flags[key] = m; mats.push(m); };
  tint('pale', 0.95, 1.0, 1.06, 0.78); tint('cool', 0.86, 0.92, 1.02, 0.6); tint('dim', 0.72, 0.74, 0.79, 0.8);
  // corners as [x, y, z]
  c.deck = (Q, look = 'warm') => { w.fit?.decks.push({ y: Q[0][1], P: Q.map((p) => [p[0], p[2]]) }); (decks[look] ??= []).push(Q); };
  // a second paving over the first, in one mesh. kind: 'setts', 'broken' (stone.js) or 'flags', in the light of the room; k: how bright
  const LIGHT = { warm: [0.92, 0.87, 0.81], pale: [0.95, 1.0, 1.06], cool: [0.86, 0.92, 1.02], dim: [0.72, 0.74, 0.79] }, over = [];
  c.overlay = (polys, kind, look = 'warm', k = 1, turn = 0) => { if (!w.fit && polys.length) over.push([polys, kind, LIGHT[look] ? look : 'warm', k, turn]); };
  const overlaid = (kind, look, k) => { const key = [kind, look, k].join(); if (flags[key]) return flags[key]; const src = kind === 'setts' ? setts() : kind === 'broken' ? apron() : paving(), m = src.clone(), [r, g, b] = LIGHT[look], dull = kind === 'setts' ? 0.98 : kind === 'broken' ? 0.94 : 1; // a field of setts has more joints, and would be the darker for it
    m.onBeforeCompile = src.onBeforeCompile; m.customProgramCacheKey = src.customProgramCacheKey; m.color.setRGB(r * k * dull, g * k * dull, b * k * dull); m.polygonOffset = true; m.polygonOffsetFactor = m.polygonOffsetUnits = -0.5; mats.push(m); return (flags[key] = m); };
  c.look = {}; // which paving a room has
  // where a way meets the room at its beginning (end 0) or its end (1), `f` metres to one side of its middle
  c.meets = (b, f, end) => { const t0 = end ? b.s1 : b.s0, d = end ? 1 : -1, room = (t) => lay.P.includes(lay.shapeOf(b.A[0] + b.d[0] * t - b.d[1] * f, b.A[1] + b.d[1] * t + b.d[0] * f)); if (room(t0)) { for (let k = 0; k < 9; k += 0.1) if (!room(t0 - d * k)) return t0 - d * k; return t0; } for (let k = 0; k < 9; k += 0.1) if (room(t0 + d * k)) return t0 + d * k; return t0; };
  function stairs(b, look) {
    const { S } = c.area(b.id), side = (t, f) => [b.A[0] + b.d[0] * t - b.d[1] * f, b.A[1] + b.d[1] * t + b.d[0] * f], yaw = atan2(b.d[0], b.d[1]);
    for (const [t0, t1, y0, y1] of b.parts) {
      const a = t0 <= b.s0 + 0.01 ? t0 - 1.1 : t0, z = t1 >= b.s1 - 0.01 ? t1 + 1.1 : t1;
      if (abs(y1 - y0) < 0.01) { const F = [1, 0.75, 0.5, 0.25, 0, -0.25, -0.5, -0.75, -1].map((k) => k * (b.w - 0.02)), from = (f) => (a < t0 ? min(t0, c.meets(b, f, 0)) - 0.25 : a), to = (f) => (z > t1 ? max(t1, c.meets(b, f, 1)) + 0.25 : z); c.deck([...F.map((f) => [from(f), f]), ...F.map((f) => [to(-f), -f])].map(([t, f]) => { const p = side(t, f); return [p[0], y0 - 0.004, p[1]]; }), look); continue; }
      // every tread is a row of stones, each a little different from the next
      const n = b.steps, rise = (y1 - y0) / n, run = (t1 - t0) / n, up = rise > 0;
      for (let i = 0; i < n; i++) {
        const top = up ? y0 + rise * (i + 1) : y0 + rise * i, m = max(2, round((2 * b.w) / 1.9)), t = t0 + run * (i + 0.5) + (up ? -0.03 : 0.03); let f = -b.w;
        for (let j = 0; j < m; j++) { const e = j === m - 1 ? b.w : -b.w + ((j + 1 + R(-0.24, 0.24)) / m) * 2 * b.w, [x, q] = side(t, (f + e) / 2); S.block(x, top - 0.16 + R(-0.008, 0.004), q, e - f - 0.012, 0.32, run + 0.06, yaw, 0.62 * R(0.88, 1.1), { b: 0.028 }); f = e; }
      }
    }
  }
  c.ground = () => {
    for (const p of lay.P) c.deck(p.outline.map(([x, z]) => [x, p.y, z]), c.look[p.id] ?? 'warm');
    c.paved = (b, look) => stairs(b, look);
    // under every way out of a room the courses go on, so that nobody looks in under the floor
    for (const p of lay.P) for (const e of c.gaps(p.id)) { const { S } = c.area('foot ' + p.id); S.under({ ...e, L: e.L + 1.6 }, { y: p.y - 0.06, v: 0.12, down: 5.3, tone: 0.42, h: 0.86, w: 1.6 }); }
    base = 0;
  };

  /* ---------- the usual edges ---------- */
  const seen = [], once = (x, z, d = 0.9) => { for (const k of seen) if (abs(k[2] - base) < 1 && hypot(k[0] - x, k[1] - z) < d) return false; seen.push([x, z, base]); return true; };
  c.once = once;
  // A post. Where another one stands closer than two steps the two become one: a block of stone fills what would be a slot between them
  c.newel = (S, x, z, o) => {
    const n = seen.find((k) => abs(k[2] - base) < 1 && hypot(k[0] - x, k[1] - z) < 2.05); if (!n) { seen.push([x, z, base]); S.post(x, z, o); return; }
    const d = hypot(n[0] - x, n[1] - z), tint = (f) => (Array.isArray(o.tone) ? o.tone.map((t) => t * f) : (o.tone ?? 0.7) * f); if (d < 0.35) return; if (d > 0.9) { seen.push([x, z, base]); S.post(x, z, o); }
    S.block((n[0] + x) / 2, o.y + o.h * 0.42, (n[1] + z) / 2, d + (d > 0.9 ? 0 : 0.3), o.h * 0.84, o.w * 0.74, atan2(n[1] - z, x - n[0]), tint(0.95), { b: 0.04 }); S.block((n[0] + x) / 2, o.y + o.h * 0.88, (n[1] + z) / 2, d + (d > 0.9 ? 0 : 0.36), 0.16, o.w * 0.9, atan2(n[1] - z, x - n[0]), tint(1.05), { b: 0.04 }); solid((n[0] + x) / 2, (n[1] + z) / 2, d / 2 + 0.2, o.w / 2, atan2(n[1] - z, x - n[0]), { y: o.y, h: 1.5 });
  };
  const modules = (L, want) => { const n = max(1, round(L / want)); return Array.from({ length: n }, (_, i) => [((i + 0.5) / n - 0.5) * L, L / n / want]); };
  c.modules = modules;
  // What the floor stands on: a moulded lip, courses of stone, and rock below that
  c.skirt = (S, e, { down = 5.6, tone = 0.5, y = e.y } = {}) => { S.along(e, 0.12, y - 0.3, 0.3, 0.7, { tone: tone * 1.3, piece: 2.3 }); S.along(e, 0.02, y - 0.52, 0.22, 0.6, { tone: tone * 0.9 }); S.under(e, { y: y - 0.5, v: 0.1, down, L: e.L + 0.1, tone, h: 0.86, w: 1.7 }); };
  // A balustrade. wax: how much of it is under candles. gaps: how much of it is gone. Its posts stand no further apart than `every`
  c.rail = (S, e, { wax = 0, gaps = 0, every = 6.4, k = 1.15, v = 0.02, ends = true, under = true, heaps = 0, posts = true } = {}) => {
    const was = base; base = e.y; if (under) c.skirt(S, e);
    const L = e.L, n = max(1, round(L / every));
    if (posts) for (let i = ends ? 0 : 1; i <= n - (ends ? 0 : 1); i++) { const [x, z] = e.at((i / n - 0.5) * L, v); if (once(x, z)) put(R() < wax ? 'hallPostWaxFine' : 'hallPostFine', x, z, e.yaw, k, 0); }
    if (L > 1.5) for (const [u, s] of modules(L - 0.7, 2 * k)) { if (R() < gaps) { if (R() < 0.6) put('hallBlocks', ...e.at(u, -0.5), R(TAU), 0.26, -0.1); continue; } const on = R() < wax, [x, z] = e.at(u, v); put(on ? 'hallRailWaxFine' : 'hallRailFine', x, z, e.yaw + (on && e.n[1] > 0.3 ? PI : 0), k, 0, s * k); }
    for (let u = -L / 2 + 1; u < L / 2 - 0.8; u += R(2.2, 5)) if (R() < heaps) heap(...e.at(u, -R(0.7, 1.1)), R(0.9, 1.2));
    base = was;
  };
  // a balustrade that goes up the side of a flight, in one piece
  c.banister = (S, e, { h = 1.15, v = 0.02, tone = 0.7, under = true } = {}) => {
    const lift = (u) => e.y0 + (e.y1 - e.y0) * (u / e.L + 0.5), tilt = atan2(e.y1 - e.y0, e.L), long = hypot(e.L, e.y1 - e.y0), n = max(1, round(long / 2.1));
    const bar = (y, H, d) => { for (let i = 0; i < n; i++) { const u = ((i + 0.5) / n - 0.5) * e.L, [x, z] = e.at(u, v); S.block(x, lift(u) + y, z, long / n - 0.012, H, d, e.yaw, tone, { roll: tilt, b: 0.045 }); } };
    bar(0.08, 0.22, 0.5); bar(h - 0.09, 0.2, 0.48); bar(h - 0.24, 0.1, 0.36);
    const m = round(e.L / 0.5); for (let i = 0; i < m; i++) { const u = ((i + 0.5) / m - 0.5) * e.L, [x, z] = e.at(u, v); S.baluster(x, lift(u) + 0.15, z, h - 0.42, tone * 1.1); }
    for (const [u, y] of [[-e.L / 2, e.y0], [e.L / 2, e.y1]]) { const [x, z] = e.at(u, v), was = base; base = y; c.newel(S, x, z, { y: y - 0.05, h: h + 0.5, w: 0.66, yaw: e.yaw, tone }); base = was; }
    if (under) { for (let i = 0, k = max(1, round(e.L / 1.2)); i < k; i++) { const u = ((i + 0.5) / k - 0.5) * e.L, f = c.part(e, u - e.L / k / 2, u + e.L / k / 2); S.under(f, { y: lift(u) - 0.1, v: 0.1, down: 5.6, tone: 0.5, h: 0.86, w: 1.3 }); } }
  };
  // rock under a room, flat on top and drawn to a point
  c.rock = (S, x, z, r, y, seed, deep = 1.1) => boulder(S, [x, y - r * deep * 0.62 - 0.7, z], [r, r * deep, r], seed, [0.4, 0.41, 0.44]);
  // The rock a floor was built on shows all along its edge, under a few courses of stone
  c.crag = (S, e, y = e.y, k = 1) => { for (const [each, r0, r1, back, sink, detail] of [[3.5, 2.3, 4.0, 0.42, 0, 6], [5.2, 3.6, 5.6, 0.75, 2.4, 5]]) { const n = max(1, round(e.L / (each * k))); for (let i = 0; i < n; i++) { const r = R(r0, r1) * k, [x, z] = e.at(((i + 0.5) / n - 0.5) * e.L + R(-0.9, 0.9), -r * back); boulder(S, [x, y - (2.6 + sink) * k - r * 0.9, z], [r * R(1.0, 1.3), r * R(0.9, 1.5), r], (R(9000) | 0) + 11, [0.42, 0.43, 0.46], { detail }); } } };
  c.blocks = (x, z, r, h) => blocksSight(w, x, z, r, h);

  /* ---------- the end of it ---------- */
  // A large hall can close an area as soon as its last stone goes in.
  // Keep the meshes for cutaways and release the temporary vertex arrays.
  c.finishArea = id => {
    if (!areas.has(id) || w.fit) return;
    const { S, X } = areas.get(id), n = w.g.children.length;
    S.mesh(); X.mesh();
    const meshes = w.g.children.slice(n);
    if (c.calm.has(id)) for (const m of meshes) m.castShadow = false;
    (c.made[id] ??= []).push(...meshes);
    areas.delete(id);
  };
  c.finish = () => {
    base = 0;
    for (const [look, L] of Object.entries(decks)) for (const Q of L) { const m = new T.Mesh(slabs([Q]), flags[look]); m.receiveShadow = true; m.name = 'flags'; w.g.add(m); }
    for (const [L, kind, look, k, turn] of over) { const m = new T.Mesh(slabs(L, turn, kind === 'broken' ? 1.9 : kind === 'setts' ? 0.7 : 1), overlaid(kind, look, k)); m.receiveShadow = true; m.name = 'flags'; w.g.add(m); }
    const pools = spills.map((L, i) => (L.length ? pool(i) : null));
    laid();
    const M = new T.Matrix4(), Q = new T.Quaternion(), up = new T.Vector3(0, 1, 0);
    spills.forEach((L, i) => { if (!L.length) return; const m = new T.InstancedMesh(new T.PlaneGeometry(4.27, 4.27).rotateX(-H), pools[i], L.length); L.forEach(([x, z, a, k, y], j) => m.setMatrixAt(j, M.compose(new T.Vector3(x, y + 0.03 + (j % 40) * 0.0004, z), Q.setFromAxisAngle(up, a), new T.Vector3(k, 1, k)))); m.receiveShadow = true; m.name = 'spilled wax'; w.g.add(m); });
    for (const id of areas.keys()) c.finishArea(id);
    // Hundreds of flames light the tower as it is made. Added to the rest they would bleach it.
    w.near = (flames) => flames.filter(([x, , z]) => !far.some(([X, Z, r]) => hypot(x - X, z - Z) < r)).map(([x, y, z, s]) => [x, y, z, s * 0.5]);
  };
  c.dispose = () => { for (const m of mats) if (!m.userData.keep) m.dispose(); };
  return c;
}
