// The Vigil was approved as a level of grey masses (greybox/vigil.js), and it keeps that plan to the metre: where every pier, arch, tomb and
// bench stands comes from there. This file runs the same plan, but has each thing built in stone, bronze, oak and wax instead of grey boxes.
import * as T from '../../three.js';
import { C, stage } from '../../../greybox/kit.js';
import { forge } from '../waxworks/forge.js';
import { boulder } from '../stone.js';
import { blaze } from '../waxworks/molten.js';
import { cluster, mantle, shelfOf, taper } from './candles.js';
import { SIDES, bays, between, column, farNave, farTower, gateway, masonry, post, ribbed, ruinFront, steep, turn, viaduct } from './masonry.js';
import { SETS, bronze, cask, chandelier, crate, dish, iron, lantern, linen, oak, pine, red, rubbed, saintIn, spool, standard, sun, tar, tomb } from './props.js';
import { arch, bars, jambs, pier, rise, wall, within } from '../gothic.js';
import { spire } from '../choir-kit.js';
import { lampFloor } from '../roundel.js';

const { sin, cos, PI, abs, max, min, hypot, atan2, round, sqrt: sqrt_ } = Math;
const near = (a, b, c) => { const d = [c[0] - b[0], c[1] - b[1]], l = d[0] ** 2 + d[1] ** 2 || 1, t = max(0, min(1, ((a[0] - b[0]) * d[0] + (a[1] - b[1]) * d[1]) / l)); return hypot(a[0] - b[0] - t * d[0], a[1] - b[1] - t * d[1]); };

// The parts of the level, each a mesh of its own that the camera can leave out. What is asked for is kept until its room is built
export function workplan(c) {
  const { lay } = c, jobs = new Map(), open = new Map(), edges = new Map();
  const whose = (x, z) => {
    const s = lay.shapeOf(x, z); if (s) return s.id; let best = 18, id;
    for (const p of lay.P) for (let i = 0; i < p.outline.length; i++) { const d = near([x, z], p.outline[i], p.outline[(i + 1) % p.outline.length]); if (d < best) { best = d; id = p.id; } }
    for (const b of lay.B) { const d = near([x, z], b.A, b.C) - b.w - 0.6; if (d < best) { best = d; id = b.id; } }
    return id ?? `far ${Math.floor(x / 90)} ${Math.floor(z / 90)}`;
  };
  // Stones that lie in a course are only ever seen from one side, and ruins far off are not seen closely at all: both are cut with less work
  const thrift = (S, id, room) => {
    if (S.thrift || S.fit) return S; S.thrift = true; const { block, part } = S, distant = /^(far|adrift|candle)/.test(id); let what;
    S.part = (name, build) => { const was = what; what = name; try { return part(name, build); } finally { what = was; } };
    S.block = (x, y, z, w, h, d, yaw = 0, tone = 0.8, o = {}) => {
      if (distant) return S.add(new T.BoxGeometry(w, h, d), [x, y, z], { ...o, r: [o.pitch ?? 0, yaw, o.roll ?? 0], tone });
      if (!o.face && !o.pitch && h > 0.27 && d > 0.3 && !/tomb|corbel|chain|saint|impost/.test(what ?? '')) { const f = [sin(yaw), cos(yaw)], to = !room || abs(f[1]) > 0.3 ? f[1] : f[0] * (room.x - x) + f[1] * (room.z - z); o = { ...o, face: to >= 0 ? 1 : -1 }; }
      return block(x, y, z, w, h, d, yaw, tone, o);
    };
    return S;
  };
  const at = (id) => { if (!open.has(id)) { const room = lay.P.find((p) => p.id === id), { S: raw, X } = c.area(id), S = thrift(raw, id, room); const q = { c, id, S, X, M: forge(c, S, id), y: room?.y ?? 0, pools: [] }; plan.touch?.(q); open.set(id, q); } return open.get(id); };
  const later = (p, fn, id = whose(p.x, p.y)) => { if (!jobs.has(id)) jobs.set(id, []); jobs.get(id).push(fn); };
  const work = (id) => { const L = jobs.get(id) ?? []; jobs.delete(id); const q = at(id); for (const f of L) f(q); return q; };
  const plan = { thrift, whose, later, work, jobs, edges, done(id) { const q = open.get(id); if (!q) return; q.M.flush(); open.delete(id); } }; // touch(q): what a level changes about each part
  return plan;
}

// The functions that greybox/vigil.js calls, each building the real thing
export function kit(k, c, plan) {
  const crowns = [], { later, edges } = plan, { chance } = k, old = { places: k.places, rim: k.rim };
  const over = {
    pier: (p, y, w, h, angle = 0) => later(p, (q) => {
      const room = c.lay.shapeOf(p.x, p.y), clear = room && c.lay.items.get(room.id)?.clear, d = room ? hypot(p.x - room.x, p.y - room.z) : 0, luck = chance(p.x, p.y, 31);
      const to = room ? [(room.x - p.x) / (d || 1), (room.z - p.y) / (d || 1)] : [0, 1], side = to[1] < -0.3 || (clear && d - w * 1.9 < clear / 2) ? [to[1] < 0 ? -to[1] : to[1], -to[0] * Math.sign(to[1] || 1)] : to;
      column(q, p.x, p.y, y, w, h, turn(angle), { mouth: luck < 0.8 ? side : undefined, wax: k.crusted ?? 0.8 });
    }),
    span: (a, b, y, top, w = 0.8, sound) => { const l = hypot(a.x - b.x, a.y - b.y) - 6 * min(0.3, w * 0.3); if (sound) crowns.push([k.mix(a, b, 0.5), y + rise(l, steep(l, top - y - 3 * min(0.3, w * 0.3))) + 0.3]); later(k.mix(a, b, 0.5), (q) => { const whole = sound || chance(a.x, b.y, 4) > 0.24, stop = 0.35 + chance(a.y, b.x) * 0.4; between(q, a, b, y, top, w, whole ? { lace: hypot(a.x - b.x, a.y - b.y) > 5 && chance(a.y, b.y, 9) < 0.45 ? 0.2 + chance(a.x, b.x, 8) * 0.3 : 0 } : { whole: [a.x <= b.x ? stop : 0.3, a.x <= b.x ? 0.3 : stop] }); }); },
    arcade: (id, sides, { h = 9, every = 7.5, w = 1.5, broken = 0, hang } = {}) => {
      const y = k.level(id); let n = 0; (edges.get(id) ?? edges.set(id, []).get(id)).push({ on: k.side(sides), out: 2.9 });
      for (const run of old.rim(id, k.side(sides))) {
        const P = old.places(run, every, w * 0.5 + 0.4).map((p) => (k.free(p, w * 0.5 + 0.39) ? { ...p, strut: chance(p.x, p.y, 2) < 0.6 ? 0.1 + chance(p.x, p.y, 12) * 0.9 : 0 } : null));
        const state = P.map((p) => { if (!p) return; const luck = chance(p.x, p.y), snapped = (broken && ++n % broken === 0) || luck < 0.12; if (!snapped) ((k.whole ??= {})[id] ??= []).push(p); return { snapped, luck, k: n }; });
        if (P.some(Boolean)) later(k.at(id), (q) => bays(q, P, { y, h, w, south: P.find(Boolean).n.y > 0.35, snappedAt: (i) => state[i].snapped && max(0.05, state[i].luck),
          archAt: (i, p, r) => { const gone = state[i + 1]?.snapped || chance(r.x, r.y) < 0.12, snap = state[i].snapped, luck = chance(p.x, r.y, 7); return snap || gone || luck < 0.14 ? [snap ? 0 : 0.42, gone ? 0 : 0.42] : [1, 1]; },
          hang: hang && ((x, Y, z, top) => chandelier(q, x, z, Y, 2.2, top)) }), id);
      }
    },
    backwall: (id, sides, { h = 8 } = {}) => { (edges.get(id) ?? edges.set(id, []).get(id)).push({ on: k.side(sides), out: 2.7, wall: h }); },
    vault: (id, { every = 7, h = 7.5 } = {}) => { const s = k.room(id), L = s.leave - s.entry - 5, n = max(1, round(L / every)), w = s.item.width / 2 + 1; for (let i = 0; i <= n; i++) { const t = s.entry + 2.5 + (L * i) / n, y = s.heightAt(k.onPath(s, t)), l = k.onPath(s, t, -w), r = k.onPath(s, t, w); if (!k.free(l, 0.6) || !k.free(r, 0.6)) continue; const luck = chance(l.x, l.y); later(l, (q) => { for (const e of [-1, 1]) bracket(q, k.onPath(s, t, (e * s.item.width) / 2), e < 0 ? l : r, y - 0.04, 1.6); ribbed(q, l, r, y - 0.05, h, luck < 0.2 ? { right: false } : luck > 0.38 ? {} : { left: true, right: false }); }, id); } },
    gate: (id, s, { h = 16, w = 3.4 } = {}) => { const o = k.room(id), y = o.heightAt(k.onPath(o, s)), d = o.item.width / 2 + w / 2 + 0.4, [l, r] = [-d, d].map((v) => k.onPath(o, s, v)); later(l, (q) => { for (const [p, e] of [[l, -1], [r, 1]]) bracket(q, k.onPath(o, s, (e * o.item.width) / 2), p, y - 0.02, w * 1.4); gateway(q, l, r, y, { h, w }); }, id); },
    lantern: (p, y, o = {}) => later(p, (q) => lantern(q, p.x, p.y, y, o)),
    standard: (p, y, lit = true) => later(p, (q) => standard(q, p.x, p.y, y, !!lit || y === 0, chance(p.x, p.y) * 3)),
    bowl: (p, y) => later(p, (q) => dish(q, p.x, p.y, y)),
    saint: (p, y, angle) => later(p, (q) => saintIn(q, p.x, p.y, y, turn(angle))),
    chandelier: (p, y, d = 4.5, top = y + 7) => later(p, (q) => chandelier(q, p.x, p.y, y, d, crowns.find(([m]) => hypot(m.x - p.x, m.y - p.y) < 1.5)?.[1] ?? top)),
    rose: (p, r, y, { points = 12 } = {}) => (c.seconds ? c.seconds.push({ x: p.x, z: p.y, y, r: Math.min(r, 14) }) : later(p, (q) => (r > 12 ? lampFloor(c, p.x, y, p.y, r, 'flames', 2.1) : sun(q, p.x, p.y, y, r, points)))),
    spool: (p, y, o) => later(p, (q) => spool(q, p.x, p.y, y, o)),
    facade: (p, w, h, y, angle = 0) => later(p, (q) => { if (p.x === -95) for (const u of [-18.2, -8.3, 8.3, 18.2]) { tablets(q, (a, v) => [p.x + u + a, p.y + v], 0, 5.2, y + 0.9, 4, 1.0, { tone: 0.66 }); if (u > 10) tablets(q, (a, v) => [p.x + u + a, p.y + v], 0, 5.2, y + 7.6, 2, 1.0, { tone: 0.58 }); } ruinFront(q, p.x, p.y, y, w, h, angle === 90 ? (p.x < c.lay.P[0].x ? PI / 2 : -PI / 2) : p.y > 30 ? PI : 0, chance(p.x, p.y) < 0.5 ? -1 : 1); }, `far ${round(p.x)} ${round(p.y)}`),
    keep: (p, w, top, { angle = 0 } = {}) => later(p, (q) => farTower(q, p.x, p.y, -24, top, w, turn(angle), round(abs(p.x + p.y))), `far ${round(p.x)} ${round(p.y)}`),
    nave: (p, w, L, top, { angle = 0 } = {}) => later(p, (q) => farNave(q, p.x, p.y, -20, top, w, L, turn(angle), round(abs(p.x + p.y))), `far ${round(p.x)} ${round(p.y)}`),
    aqueduct: (a, b, top, { broken = 4 } = {}) => later(k.mix(a, b, 0.5), (q) => viaduct(q, a, b, top, -22, broken), `far ${round(a.x)} ${round(a.y)}`),
    tower() {}, legs() {}, feet() {}, islet() {},
    ledge: (id, p, y = k.level(id)) => { const e = k.edge(id, p); if (!k.contains(k.room(id).poly, p)) later(p, (q) => bracket(q, e, p, y - 0.02, 1.5)); },
    corbel: (e, p, y, w = 1.6) => later(p, (q) => bracket(q, e, p, y, w)),
  };
  return over;
}
// a bracket in three steps, which carries on the floor under what stands outside it
export function bracket(q, e, p, y, w = 1.6) {
  const L = hypot(p.x - e.x, p.y - e.y) + w / 2, t = [(p.x - e.x) / (L - w / 2 || 1), (p.y - e.y) / (L - w / 2 || 1)], yaw = atan2(t[0], t[1]);
  q.S.part('corbel', () => { for (const [Y, h, k, b] of [[0, 0.34, 1.06, 1.1], [-0.34, 0.5, 0.94, 0.96], [-0.84, 0.6, 0.72, 0.82], [-1.44, 0.7, 0.46, 0.66]]) { const l = L * k + 0.5; q.S.block(e.x + t[0] * (l / 2 - 0.5), y + Y - h / 2, e.y + t[1] * (l / 2 - 0.5), w * b, h, l, yaw, Y ? 0.46 : 0.6, { b: 0.06 }); } });
}

/* ---------- the masses that greybox/vigil.js draws out of plain boxes ---------- */
export const sizeOf = (b) => { const [A] = b.ends, u = [A[1][0] - A[0][0], A[1][2] - A[0][2]], v = [A[2][0] - A[1][0], A[2][2] - A[1][2]], w = hypot(...u), d = hypot(...v); return { w, d, yaw: atan2(-u[1], u[0]), x: (b.lo[0] + b.hi[0]) / 2, z: (b.lo[2] + b.hi[2]) / 2, y: b.lo[1], h: b.hi[1] - b.lo[1] }; };
const looks = (o) => { let { yaw } = o; if (cos(yaw) < -0.01) yaw += PI; return yaw; }; // the side with the carving turns to the south, where the camera is
export const HAND = {
  tomb: (q, p) => { const o = sizeOf(p.boxes[0]), l = sizeOf(p.boxes[1]); tomb(q, o.x, o.z, o.y, o.w, o.d, o.h + l.h, looks(o)); },
  'low wall': (q, p) => { const o = sizeOf(p.boxes[0]), yaw = looks(o); masonry(q, o.x, o.y, o.z, o.w, o.h - 0.05, o.d, yaw, 0.5, { row: 0.36, long: 0.95 }); for (let i = 0, n = round(o.w / 1.5); i < n; i++) { const u = ((i + 0.5) / n - 0.5) * o.w; q.S.block(o.x + cos(yaw) * u, o.y + o.h + 0.03, o.z - sin(yaw) * u, o.w / n - 0.014, 0.16, 0.86, yaw, 0.68, { b: 0.05 }); } for (const s of SIDES) shelfOf(q, (u, v) => [o.x + cos(yaw) * u + sin(yaw) * (v + s * 0.16), o.z - sin(yaw) * u + cos(yaw) * (v + s * 0.16)], o.y + o.h + 0.11, [sin(yaw) * s, cos(yaw) * s], o.w, { v: s * 0.05, each: 1.1, drop: 0.8, light: s > 0 ? 1.1 : 0 }); },
  'broken rib': (q, p) => brokenRib(q, p),
  'Weeping memorial screen': (q, p) => memorial(q, sizeOf(p.boxes[0])),
  post: (q, p) => { const o = sizeOf(p.boxes[0]); post(q, o.x, o.z, o.y + 0.95, min(1.5, o.h - 0.95), 0.62, o.yaw, { candles: 4, k: 1.15 }); },
  'chain post': (q, p) => { const o = sizeOf(p.boxes[0]); post(q, o.x, o.z, o.y + 0.95, o.h - 0.95, 0.66, o.yaw, { candles: 3, k: 1.2 }); },
  'blind niche': () => {},
  'wall shaft': (q, p) => { const o = sizeOf(p.boxes[0]); pier(q.S, o.x, o.z, { y: 0, h: 7.1, r: 0.4, n: 6, tone: 0.58 }); mantle(q, o.x, 7.1, o.z, 0.4, 0, { drop: 2.6, half: 1.8, stubs: 2 }); },
  'north gable': (q, p) => { const [a, b] = p.boxes.slice(-2).map(sizeOf); gable(q, a, b); },
  'saints’ plinth': (q, p) => { const o = sizeOf(p.boxes[0]), l = max(o.w, o.d), d = min(o.w, o.d); masonry(q, o.x, o.y, o.z, l, o.h - 0.2, d, 0, 0.44, { row: 0.36, long: 1.2 }); for (let i = 0, n = round(l / 1.7); i < n; i++) q.S.block(o.x + ((i + 0.5) / n - 0.5) * l, o.y + o.h - 0.1, o.z, l / n - 0.014, 0.2, d + 0.14, 0, 0.64, { b: 0.05 }); shelfOf(q, (u, v) => [o.x + u, o.z + d / 2 + v], o.y + o.h, [0, 1], l - 0.6, { v: -0.22, each: 0.95, drop: 0.85, k: 1.15, light: 1.5, wax: 0.9 }); },
  aisle: (q, p) => { for (const b of p.boxes.slice(0, 1)) ledgeFloor(q, b); },
  'names-plinth': () => {}, chest: () => {}, 'hidden door': (q, p) => { const o = sizeOf(p.boxes[0]); hiddenDoor(q, o); },
};
// the floor of a side aisle: flags that end in the air, on a body of rough stone
function ledgeFloor(q, b) {
  const P = b.ends[1], { S, c } = q, y = b.hi[1], quad = (s, t) => [0, 2].map((k) => (P[0][k] * (1 - s) + P[1][k] * s) * (1 - t) + (P[3][k] * (1 - s) + P[2][k] * s) * t), L = hypot(P[1][0] - P[0][0], P[1][2] - P[0][2]), D = hypot(P[3][0] - P[0][0], P[3][2] - P[0][2]), n = max(1, round(L / 1.35)), m = max(1, round(D / 1.05)), yaw = atan2(-(P[1][2] - P[0][2]), P[1][0] - P[0][0]);
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const last = j === m - 1; if (last && S.R() < 0.4) continue; const less = last ? S.R(-0.3, 0.25) : 0, [x, z] = quad((i + 0.5) / n, (j + 0.5) / m + less / D / 2); S.block(x, y - 0.09 + S.R(-0.015, 0.01), z, L / n - 0.02, 0.2, D / m - 0.02 + less, yaw + (last ? S.R(-0.08, 0.08) : 0), 0.5 * S.R(0.82, 1.15), { b: 0.03, roll: last ? S.R(-0.03, 0.03) : 0 }); }
  const [x, z] = quad(0.5, 0.42); S.block(x, y - 0.75, z, L + 0.04, 1.12, D * 0.82, yaw, 0.38, { b: 0.1 }); S.block(...quad(0.5, 0.3).toSpliced(1, 0, y - 1.95), L + 0.04, 1.3, D * 0.58, yaw, 0.32, { b: 0.12 }); S.block(...quad(0.5, 0.2).toSpliced(1, 0, y - 3.3), L + 0.04, 1.5, D * 0.4, yaw, 0.27, { b: 0.14 });
  if (S.R() < 0.4) S.part('adrift', () => boulder(S, [x, y - 4.6, z], [L * 0.8, 2.6, D * 0.55], round(abs(x * 7 + z)) + 3, [0.33, 0.34, 0.38], { detail: 4 }));
}
// What is left of a rib over the causeway: two mouldings of wedge stones, and the last of them has slipped
function brokenRib(q, p) {
  const { S } = q, mid = (P) => [0, 1, 2].map((k) => P.reduce((t, v) => t + v[k], 0) / P.length), L = [mid(p.boxes[0].ends[0]), ...p.boxes.map((b) => mid(b.ends[1]))], m = L.length - 1, at = (t) => { const i = min(m - 1, Math.floor(t * m)), f = t * m - i, P = [L[max(0, i - 1)], L[i], L[i + 1], L[min(m, i + 2)]]; return [0, 1, 2].map((k) => 0.5 * (2 * P[1][k] + (P[2][k] - P[0][k]) * f + (2 * P[0][k] - 5 * P[1][k] + 4 * P[2][k] - P[3][k]) * f * f + (3 * P[1][k] - P[0][k] - 3 * P[2][k] + P[3][k]) * f ** 3)); }, stop = 0.8 + S.R(0.2);
  S.part('rib', () => { for (const [o, w, d, n, cut] of [[0.22, 1.25, 0.5, 11, 0], [-0.2, 0.82, 0.5, 13, 0.07], [-0.52, 0.42, 0.34, 15, 0.13]]) for (let i = 0; i < n; i++) {
    const t0 = i / n, t1 = (i + 1) / n; if (t1 > stop - cut) break; const a = at(t0), b = at(t1), dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = hypot(dx, dy, dz), flat = hypot(dx, dz) || 1, last = t1 + 1 / n > stop - cut, k = last ? S.R(0.6, 0.95) : 1, out = [(-dx / flat) * (dy / l), flat / l, (-dz / flat) * (dy / l)], g = last && !cut ? -0.09 : 0;
    S.block((a[0] + b[0]) / 2 + out[0] * o, (a[1] + b[1]) / 2 + out[1] * o + g, (a[2] + b[2]) / 2 + out[2] * o, w * (last ? 0.85 : 1), d, l * k + 0.02 - 0.015, atan2(dx, dz) + (last ? 0.05 : 0), 0.56 * (o < 0 ? 1.1 : 0.94) * S.R(0.88, 1.1), { pitch: -atan2(dy, flat), b: 0.045, jit: 0.13 });
  } });
}
// The screen of the chapel: panels with names that were cut and then cut away, a ledge of candles, and wax down the whole of it
function memorial(q, o) {
  const { S } = q, long = max(o.w, o.d), yaw = o.w > o.d ? o.yaw : o.yaw + PI / 2, face = -sin(yaw) < 0 ? 1 : 1, t = [cos(yaw), -sin(yaw)], n = [sin(yaw) * face, cos(yaw) * face], at = (u, v) => [o.x + t[0] * u + n[0] * v, o.z + t[1] * u + n[1] * v];
  masonry(q, o.x, o.y, o.z, long, o.h - 0.3, 0.66, yaw, 0.44, { row: 0.55, long: 1.1 }); S.block(o.x, o.y + o.h - 0.15, o.z, long + 0.16, 0.3, 1.05, yaw, 0.66, { b: 0.07 }); for (const s of SIDES) S.block(o.x + n[0] * s * 0.36, o.y + 0.3, o.z + n[1] * s * 0.36, long, 0.6, 0.3, yaw, 0.5, { b: 0.05 });
  for (const s of SIDES) { tablets(q, (u, v) => at(u, v * s), yaw, long - 0.8, o.y + 1.75, 3, 0.36); const e = (u, v) => at(u, s * (0.5 + v)); S.block(...[e(0, 0)].flatMap((p) => [p[0], o.y + 1.42, p[1]]), long, 0.16, 0.5, yaw, 0.68, { b: 0.04 }); shelfOf(q, e, o.y + 1.5, [n[0] * s, n[1] * s], long - 0.5, { v: -0.02, each: 0.75, drop: 1.0, light: 1 }); shelfOf(q, (u, v) => at(u, s * (0.32 + v)), o.y + o.h, [n[0] * s, n[1] * s], long - 0.3, { v: 0, each: 1.3, drop: 2.4, light: 0, lit: 0.5 }); }
}
// slabs with rows of names on them, most of them struck out
export function tablets(q, at, yaw, L, y, rows, v, { w = 0.95, h = 1.2, tone = 0.62 } = {}) {
  let seed = L * 7 + y * 3 + yaw + at(0, 0)[0]; const { S } = q, R = (a = 1, b) => { seed += 1.7; const r = abs(sin(seed * 12.9898) * 43758.5453) % 1; return b === undefined ? a * r : a + (b - a) * r; }, n = max(1, Math.floor(L / (w + 0.22))); S.part('tablet', () => { for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { if (R() < 0.12) continue; const u = ((i + 0.5) / n - 0.5) * L, Y = y + h / 2 + j * (h + 0.2), [x, z] = at(u, v), roll = R() < 0.1 ? R(-0.12, 0.12) : 0; S.block(x, Y, z, w, h, 0.1, yaw, tone * R(0.8, 1.12), { b: 0.025, roll }); for (let k = 0; k < 5; k++) if (R() < 0.8) { const [a, b] = at(u + R(-0.05, 0.05), v + 0.05 * Math.sign(v || 1)); S.block(a, Y + h * (0.32 - k * 0.16), b, w * R(0.4, 0.74), 0.045, 0.02, yaw, tone * 0.34, { roll }); } } });
}
// The west front of the arena: a great arch between two piers with a gable, a rose and pinnacles
function gable(q, a, b) {
  const { S, c } = q, y = 6, x0 = min(a.x, b.x), x1 = max(a.x, b.x), z = a.z, e = c.edge([x0, z], [x1, z], [0, 1], { y }), w = x1 - x0 - 2.6, spring = 7.4, o = { y, w, spring, q: 0.86, orders: 4, t: 0.32, deep: 2.1, back: 0.2, tone: 0.62 };
  for (const x of [x0, x1]) { spire(S, x, z, { y0: y - 6, top: y + 14.5, w: 1.9, tone: 0.54, tall: 5 }); cluster(q, x + (x === x0 ? 0.3 : -0.3), y, z + 1.6, { r: 0.6, n: 9, k: 1, deep: 0.6 }); }
  arch(S, e, o); jambs(S, e, { ...o, orders: 3 }); const up = spring + rise(w, 0.86) + 1.4, half = (x1 - x0) / 2, top = 21.5, R = 1.5, ry = up + 1.9;
  wall(S, e, { y: y + spring, from: -half + 0.8, to: half - 0.8, top: (u) => y + top - (abs(u) / half) * (top - up + 1.2), hole: (u, Y) => within(w, y + spring, 0.86, 1.25)(u, Y) || hypot(u, Y - y - ry) < R, d: 1.3, w: 1.05, h: 0.5, tone: 0.5 });
  const ring = (r, k = 24) => Array.from({ length: k + 1 }, (_, i) => [cos((i / k) * 2 * PI) * r, ry + sin((i / k) * 2 * PI) * r]); bars(S, e, ring(R + 0.05), { y, w: 0.34, d: 1.6, tone: 0.7 }); bars(S, e, ring(R * 0.34, 14), { y, w: 0.16, d: 0.4, tone: 0.74 }); for (let i = 0; i < 8; i++) { const t = (i * PI) / 4; bars(S, e, [[cos(t) * R * 0.34, ry + sin(t) * R * 0.34], [cos(t) * R, ry + sin(t) * R]], { y, w: 0.13, d: 0.36, tone: 0.72 }); }
  const s = atan2(top - up + 1.2, half), l = hypot(half, top - up + 1.2); for (const t of SIDES) { const p = e.at((t * half) / 2); S.block(p[0], y + (top + up - 1.2) / 2 + 0.25, p[1], l, 0.3, 1.8, e.yaw, 0.74, { roll: (e.t[0] > 0 ? -1 : 1) * t * s, b: 0.07 }); for (let i = 0; i < 8; i++) { const f = (i + 0.5) / 8, m = e.at(t * half * (1 - f), -0.5); S.block(m[0], y + up - 1.2 + (top - up + 1.2) * f + 0.5, m[1], 0.3, 0.42, 0.36, 0.5, 0.78, { b: 0.09, roll: t * 0.5 }); } }
}
function hiddenDoor(q, o) { // it stands open: its slab has swung in against the wall
  const { S, c } = q, long = max(o.w, o.d), yaw = o.w > o.d ? o.yaw : o.yaw + PI / 2, t = [cos(yaw), -sin(yaw)], e = c.edge([o.x - t[0] * long * 0.5, o.z - t[1] * long * 0.5], [o.x + t[0] * long * 0.5, o.z + t[1] * long * 0.5], [sin(yaw), cos(yaw)], { y: o.y }), a = { y: o.y, w: long - 0.5, spring: 2.5, q: 0.8, orders: 2, t: 0.34, deep: 1.1, tone: 0.6 }; arch(S, e, a); jambs(S, e, a);
}

// Anything else: each grey box becomes a bevelled stone, a cut timber, a casting or a candle of the same size
export function beamOf(q, b, tone) { const [A, B] = b.ends, m = (P) => [0, 1, 2].map((k) => P.reduce((t, p) => t + p[k], 0) / P.length), a = m(A), z = m(B), d = z.map((v, i) => v - a[i]), l = hypot(...d), w = hypot(...A[1].map((v, i) => v - A[0][i])), h = hypot(...A[2].map((v, i) => v - A[1][i])); q.S.block((a[0] + z[0]) / 2, (a[1] + z[1]) / 2, (a[2] + z[2]) / 2, w, h, l + 0.05, atan2(d[0], d[2]), tone, { pitch: -atan2(d[1], hypot(d[0], d[2])), b: 0.09 }); }
const METAL = new Map([[C.metal, bronze], [C.inlay, rubbed], [0x565a66, iron], [C.unlit, iron]]), WOODS = new Map([[C.wood, oak], [0x99524a, red], [0x6d6a78, linen], [0x77596a, red]]), STONE = new Map([[C.stone, 0.54], [C.dark, 0.4], [C.pale, 0.68]]);
export function plain(q, p) {
  const { S, M, X, c } = q, wooden = p.set && /pew|stalls|crates|barrels|cart|camp|scaffold|beams|table|bobbins|warp|coil|books|chest/.test(p.set); let last;
  for (const b of p.boxes) {
    const [A, B] = b.ends, n = A.length, mid = (P) => [0, 1, 2].map((k) => P.reduce((t, v) => t + v[k], 0) / P.length), a = mid(A), z = mid(B), l = hypot(...z.map((v, i) => v - a[i])), r0 = hypot(...A[0].map((v, i) => v - a[i])), r1 = hypot(...B[0].map((v, i) => v - z[i])), up = abs(z[1] - a[1]) > 0.98 * l;
    if (b.glow || b.tint === C.fire) { if (last && hypot(last[0] - a[0], last[2] - a[2]) < 0.1) { taper(q, last[0], last[1], last[2], last[3], last[4], { halo: X.R() < 0.4 }); last = undefined; } else if (r0 > 0.2 && n > 4) { blaze(c, a[0], a[1] + 0.1, a[2], r0 * 0.75); } continue; }
    if (last) { taper(q, ...last, { lit: false }); last = undefined; }
    if (b.tint === C.wax) { if (n > 4 && r0 < 0.2 && up) last = [a[0], a[1], a[2], r0 * 0.75, l]; else if (n === 4) { cluster(q, (a[0] + z[0]) / 2, b.lo[1], (a[2] + z[2]) / 2, { r: 0.24, n: 3, k: 0.35, light: 0 }); } else M.rod(a, z, r0, linen, 14, r1); continue; }
    const metal = METAL.get(b.tint), wood = WOODS.get(b.tint) ?? (wooden && b.tint === C.dark ? tar : wooden && b.tint === C.pale ? linen : undefined);
    if (n > 4) {
      if ((wood || metal) && up && r0 > 0.24 && r0 < 0.62 && l > 0.44 && l < 1.3 && /crates|barrels|camp|cart/.test(p.set)) { cask(M, a, r0 * 1.02, l); continue; }
      if (/barrels/.test(p.set) && !up) { M.rod(a, z, r0, oak, 16); for (const t of [0.12, 0.88]) { const m = a.map((v, i) => v + (z[i] - v) * t), e = a.map((v, i) => v + (z[i] - v) * (t + 0.05)); M.rod(m, e, r0 * 1.04, iron, 16); } continue; }
      if (wood === red && r0 > 0.17) { const m = max(3, round(l / 0.13)), D = z.map((v, i) => (v - a[i]) / l), yaw = atan2(D[0], D[2]), tilt = up ? [PI / 2, 0, 0] : [0, yaw, 0]; M.rod(a, z, r0 * 0.94, red, 14); for (let i = 0; i < m; i++) { const f = (i + 0.5) / m; M.ring(a.map((v, k) => v + (z[k] - v) * f), r0 * X.R(0.93, 0.99), 0.068, i % 3 ? red : [0.2, 0.028, 0.024], tilt, 18, 5); } continue; }
      if (wood && r0 > 0.3 && l < 0.3) { const D = z.map((v, i) => (v - a[i]) / l), tilt = up ? [PI / 2, 0, 0] : [0, atan2(D[0], D[2]), 0], mid_ = a.map((v, i) => (v + z[i]) / 2); M.rod(a, z, r0 * 0.97, oak, 20); M.ring(mid_, r0 * 0.97, max(0.03, l * 0.36), iron, tilt, 24, 5); M.rod(a.map((v, i) => v - D[i] * 0.05), z.map((v, i) => v + D[i] * 0.05), r0 * 0.24, iron, 12); if (!up) for (const e of [a, z]) for (const g of [-0.5, 0, 0.5]) { const s = e === a ? -0.004 : 0.004, H_ = r0 * sqrt_(0.93 - g * g); M.beam([e[0] + D[0] * s + D[2] * g * r0, e[1] - H_, e[2] + D[2] * s - D[0] * g * r0], [e[0] + D[0] * s + D[2] * g * r0, e[1] + H_, e[2] + D[2] * s - D[0] * g * r0], 0.025, 0.025, tar); } continue; }
      if (metal || wood) { M.rod(a, z, r0, wood === oak && r0 < 0.4 ? pine : (wood ?? metal), n > 6 ? 18 : n, max(0.012, r1)); if (r0 > 0.45 && !up) M.rod(a.map((v, i) => v - (z[i] - v) * 0.12), z.map((v, i) => v + (z[i] - a[i]) * 0.12), 0.07, iron, 8); continue; }
      const g = new T.CylinderGeometry(max(0.01, r1), r0, l, n > 6 ? 18 : n, 1), Q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(...z.map((v, i) => (v - a[i]) / l))), E = new T.Euler().setFromQuaternion(Q, 'YXZ'); S.add(g, a.map((v, i) => (v + z[i]) / 2), { r: [E.x, E.y, E.z], tone: STONE.get(b.tint) ?? 0.5 }); continue;
    }
    const s = up && sizeOf(b);
    if (metal || wood) {
      if (!up) { const w = hypot(...A[1].map((v, i) => v - A[0][i])); M.beam(a, z, w, w, wood ?? metal); continue; }
      const F = M.child([s.x, s.y + s.h / 2, s.z], s.yaw); if ((p.set === 'crates' || p.set === 'cart') && s.h > 0.36 && s.w > 0.4 && s.d > 0.4) { crate(F, s.w, s.h, s.d); continue; }
      // a wide board is several boards
      const [big, thin] = [max(s.w, s.d), min(s.w, s.h, s.d)]; if (wood === oak && thin < 0.25 && big > 1.2 && min(max(s.w, s.h), max(s.d, s.h)) > 0.5) { const flat = s.h === thin, m = max(2, round((flat ? min(s.w, s.d) : s.h) / 0.26)); for (let i = 0; i < m; i++) { const f = (i + 0.5) / m - 0.5; if (flat && s.w >= s.d) F.box([0, X.R(-0.008, 0.008), f * s.d], [s.w * X.R(0.96, 1), s.h, s.d / m - 0.015], i % 3 ? oak : pine, 0, 0.012); else if (flat) F.box([f * s.w, X.R(-0.008, 0.008), 0], [s.w / m - 0.015, s.h, s.d * X.R(0.96, 1)], i % 3 ? oak : pine, 0, 0.012); else F.box([0, f * s.h, 0], [s.w, s.h / m - 0.015, s.d], i % 3 ? oak : pine, 0, 0.012); } continue; }
      F.box([0, 0, 0], [s.w, s.h, s.d], wood ?? metal, 0, min(0.03, thin * 0.2)); continue;
    }
    if (!up) { beamOf(q, b, STONE.get(b.tint) ?? 0.5); continue; }
    if (max(s.w, s.d) > 2.4 && s.h > 0.5) masonry(q, s.x, s.y, s.z, s.w, s.h, s.d, s.yaw, STONE.get(b.tint) ?? 0.5); else S.block(s.x, s.y + s.h / 2, s.z, s.w, s.h, s.d, s.yaw, STONE.get(b.tint) ?? 0.5, { b: min(0.07, 0.12 * min(s.w, s.h, s.d) + 0.012) });
  }
  if (last) taper(q, ...last, { lit: false });
}

// What stands a little too near to a fight moves out of its circle
export function clearCircles(items) {
  const rooms = new Map(items.filter((i) => i.clear).map((i) => [i.id, i]));
  return items.map((i) => {
    const o = i.set && rooms.get(i.parent); if (!o) return i;
    const a = (i.angle * PI) / 180, du = (o.x - i.x) * cos(a) + (o.y - i.y) * sin(a), dv = (o.y - i.y) * cos(a) - (o.x - i.x) * sin(a), gap = hypot(max(0, abs(du) - i.w / 2), max(0, abs(dv) - i.h / 2)) - o.clear / 2 - 0.55, l = hypot(o.x - i.x, o.y - i.y);
    return gap < 0 && gap > -1.2 ? { ...i, x: i.x + ((o.x - i.x) / l) * gap, y: i.y + ((o.y - i.y) / l) * gap } : i;
  });
}

// Runs the approved plan and sorts out what it asks for: [what, a job for the part of the level that it stands in]
// more: what another level builds in its own way. kit(k, over) adds to the functions above, hand and sets to the two tables
export function survey(c, spec, plan, more = {}) {
  const { lay } = c, wrapped = { ...spec, build(k) { const over = kit(k, c, plan); Object.assign(k, over, more.kit?.(k, over)); return spec.build(k); } }, built = stage(null, wrapped, { plan: lay.plan, floor: lay.floor }), known = new Set(lay.floor.walls.map((w) => w.source.item.name));
  const hands = { ...HAND, ...more.hand }, kinds = { ...SETS, ...more.sets };
  for (const p of built.pieces) {
    if (!p.boxes.length || /^(footing|leg|under arch|islet|far tower)$/.test(p.what) || (known.has(p.what) && !hands[p.what])) continue;
    const b = p.boxes[0], at = { x: (b.lo[0] + b.hi[0]) / 2, y: (b.lo[2] + b.hi[2]) / 2 }, set = kinds[p.set], by = hands[p.what];
    if (p.what === 'crumbs') { for (const e of p.boxes) { const o = { x: (e.lo[0] + e.hi[0]) / 2, y: (e.lo[2] + e.hi[2]) / 2 }; plan.later(o, (q) => crumb(q, e)); } continue; }
    if (p.what === 'candles') continue; // the lights of a tomb, which it makes itself
    plan.later(at, set ? (q) => { const yaw = turn(p.at.angle ?? 0), F = q.M.child([p.at.x, p.at.floor, p.at.y], yaw); F.yaw = yaw; F.n = [sin(yaw), cos(yaw)]; set(q, F, p.at, p.at.floor); } : by ? (q) => by(q, p) : (q) => plain(q, p));
  }
  return built;
}
function crumb(q, b) { const o = sizeOf(b), { S, X } = q; if (b.tint === C.wax) { const lit = X.R() < 0.7; taper(q, o.x, o.y, o.z, 0.05 + o.w * 0.12, 0.1 + X.R(0.2), { lit }); return; } if (b.tint === C.wood) { q.M.box([o.x, o.y + 0.04, o.z], [o.w * 1.6, 0.06, o.d * 0.5], pine, o.yaw, 0.01); return; } S.block(o.x, o.y + o.h * 0.45, o.z, o.w, o.h * 1.1, o.d, o.yaw, STONE.get(b.tint) ?? 0.5, { b: 0.05, roll: X.R(-0.2, 0.2) }); }
