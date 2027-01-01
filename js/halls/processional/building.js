// The building of the Processional: the vaulted Counting house, the sunken Hall of measures, and the great piers and galleries of the
// Bailiff's court. Where each thing stands comes from the approved grey level (greybox/processional.js).
import { T, TAU } from '../../gfx.js';
import { arch, jambs, pier, rise, tracery, wall, within } from '../gothic.js';
import { flyer, spire, vaultBay } from '../choir-kit.js';
import { boulder, turned } from '../stone.js';
import { flow, splash, steam, waterfall } from '../waxworks/molten.js';
import { cluster, drip, glow, shelfOf, taper } from '../vigil/candles.js';
import { SIDES, column, line, masonry, parapet, post, steep } from '../vigil/masonry.js';
import { bronze, iron } from '../vigil/props.js';
import { matte } from '../waxworks/forge.js';
import { ruinBay } from '../warrant/ruin.js';

const { sin, cos, PI, abs, max, min, hypot, atan2, acos, round, sqrt, tan, floor } = Math, H = PI / 2;
// brass laid flush in a floor, worn dull: a mirror would only show the dark over it
const sunk = [0.9, 0.56, 0.22], worn = [0.66, 0.41, 0.17];
export const INLAY = [[0.44, 0.275, 0.115], [0.36, 0.225, 0.095], [0.6, 0.39, 0.17]]; for (const c of [sunk, worn, ...INLAY]) matte.add(c); // the second is for wide pieces

/* ---------- light on a wall ---------- */
// An iron arm with a dish and a few candles, or a torch. n: out of the wall, [x, z]
export function sconce(q, x, y, z, n, { torch = false, k = 1 } = {}) {
  const { M } = q, yaw = atan2(n[0], n[1]), F = M.child([x, y, z], yaw); F.box([0, 0, 0.03], [0.2 * k, 0.62 * k, 0.06], iron, 0, 0.02); F.rod([0, -0.14 * k, 0.05], [0, -0.3 * k, 0.32 * k], 0.03 * k, iron, 6); F.rod([0, -0.3 * k, 0.32 * k], [0, 0.0, 0.52 * k], 0.03 * k, iron, 6); F.ring([0, -0.12 * k, 0.2 * k], 0.12 * k, 0.018 * k, iron, [0, H, 0], 14, 5);
  if (torch) { F.lathe([0, 0, 0.52 * k], [[0.04, -0.5], [0.07, -0.42], [0.05, -0.1], [0.12, 0.1], [0.17, 0.24], [0.13, 0.24], [0, 0.12]].map(([r, h]) => [r * k, h * k]), iron, 10); const p = F.world([0, 0.32 * k, 0.52 * k]); (q.c.w.flames ??= []).push([p[0], p[1], p[2], 0.42 * k]); q.c.w.halos.push([p[0], p[1] + 0.1, p[2], 1.9 * k, 0xff9c40]); glow(q, p[0] + n[0] * 0.4, p[1], p[2] + n[1] * 0.4, 1.5, 6.5); return; }
  F.ring([0, 0.02 * k, 0.52 * k], 0.24 * k, 0.026 * k, bronze, [H, 0, 0], 18, 5); for (const [u, v] of [[0, 0.02], [-0.22, 0], [0.22, 0]]) { F.lathe([u * k, 0, (0.52 + v) * k], [[0, 0], [0.09, 0.02], [0.11, 0.05], [0, 0.03]].map(([r, h]) => [r * k, h * k]), bronze, 9); taper(q, ...F.world([u * k, 0.03 * k, (0.52 + v) * k]), 0.05 * k, q.X.R(0.2, 0.36) * k * (u ? 0.8 : 1.2), { halo: !u }); }
  const [a, , b] = F.world([0, 0, 0.6 * k]); glow(q, a, y + 0.4, b, 1.1, 5); drip(q, ...F.world([0, 0.01, 0.62 * k]), n, 0.4 * k, { drop: 0.35, near: true, out: 0.02, deep: 0.12, warm: 0.2 });
}

/* ---------- the Counting house ---------- */
const norm = (q) => (t) => { const u = abs(t - 0.5); return sqrt(max(0, q * q - (u + q - 0.5) ** 2)) / sqrt(q * q - (q - 0.5) ** 2); }, over = norm(0.88), beside = norm(0.8);
export const NAVE = { spring: 21, peak: 11.4, aisle: 7.2 };
// how high the vault of the nave is over a place between four piers
export const vaultAt = (a, b, peak = NAVE.peak) => NAVE.spring + max(over(a), beside(b) * 0.96) * peak;
// k: the kit of the grey level; O: { h, windows, holes }. It returns nothing, but asks plan for the work
export function house(k, c, plan, id, h, { windows = '', holes = [], out = 2.6, bay = 7.4 } = {}) {
  const room = k.room(id), y = k.level(id), P = room.poly, O = k.floor.outer.filter((s) => s.source === room), { add, mul, sub } = k, unit = (a) => mul(a, 1 / hypot(a.x, a.y));
  const sides = P.map((a, i) => { const b = P[(i + 1) % P.length], t = unit(sub(b, a)); let n = { x: t.y, y: -t.x }; if (k.contains(P, add(k.mix(a, b, 0.5), mul(n, 0.05)))) n = mul(n, -1); return { a, b, t, n, L: k.dist(a, b) }; });
  const corners = []; // ways that go out through a corner: where each of the two walls stops for it
  sides.forEach((s, i) => {
    const prev = sides.at(i - 1), next = sides[(i + 1) % sides.length], more = [prev, next].map((o) => out * tan(acos(max(-1, min(1, o.n.x * s.n.x + o.n.y * s.n.y))) / 2)), at = (u) => add(add(s.a, mul(s.t, u)), mul(s.n, out));
    const shut = (u) => { const p = add(s.a, mul(s.t, u)); return k.free(at(u), 0.9) && (u < 0.3 || u > s.L - 0.3 || O.some((o) => { const d = sub(o.b, o.a), l = hypot(d.x, d.y), v = ((p.x - o.a.x) * d.x + (p.y - o.a.y) * d.y) / l; return v > -0.05 && v < l + 0.05 && abs((p.x - o.a.x) * d.y - (p.y - o.a.y) * d.x) / l < 0.06; })); };
    const ways = []; for (let u = -more[0]; u <= s.L + more[1] + 0.01; u += 0.2) if (!shut(max(0, min(s.L, u))) || !k.free(at(u), 0.9)) { const w = ways.at(-1); if (w && u - w[1] < 0.5) w[1] = u; else ways.push([u, u]); }
    for (const [u0, u1] of ways) { if (u1 > s.L + more[1] - 1.8) (corners[i] ??= {}).a = at(u0 - 1.75); if (u0 < 1.8 - more[0]) (corners[(i + sides.length - 1) % sides.length] ??= {}).b = at(u1 + 1.75); }
    plan.later(k.mix(s.a, s.b, 0.5), (q) => side(q, c, s, at, more, ways, y, h, k.side(windows)(s.n) && windows ? bay : 0, i), id);
  });
  corners.forEach((o, i) => { if (o?.a && o.b) plan.later(k.mix(o.a, o.b, 0.5), (q) => cornerArch(q, c, o.a, o.b, unit(add(sides[i].n, sides[(i + 1) % sides.length].n)), y), id); });
}
const CORNER = 14.2; // how high the walls are open there
// A great arch from one wall to the other, over a way that goes out through the corner between them
function cornerArch(q, c, a, b, n, y) {
  const { S } = q, e = line(c, a, b, n, y), t = 0.4, w = e.L - 6 * t, o = { y, w, spring: 5, q: steep(w, 6.4), orders: 3, t, deep: 1.9, back: 0.2, tone: 0.6, v: 0.1 }; if (w < 3) return; arch(S, e, o); jambs(S, e, o); const up = o.spring + rise(w, o.q);
  wall(S, e, { y: y + o.spring, top: () => y + CORNER + 1.6, hole: within(w, y + o.spring, o.q, 3 * t - 0.06), d: 1.2, v: 0.1, w: 1.6, h: 0.72, tone: 0.44 }); S.along(e, -0.55, y + CORNER + 1.5, 0.3, 1.5, { tone: 0.62, piece: 1.5 }); const [x, z] = e.at(0, -1.0); S.block(x, y + up + 0.55, z, 0.8, 1.7, 0.5, e.yaw, 0.72, { b: 0.08 });
  for (const s of SIDES) { const [p, l] = e.at(s * (e.L / 2 - t), -1); sconce(q, p, y + 3.5, l, [-e.n[0], -e.n[1]], { torch: true, k: 1.2 }); masonry(q, ...((v) => [v[0], y - 5, v[1]])(e.at(s * (e.L / 2 - 1.5 * t), 0.1)), 3 * t + 0.3, 5, 2.1, e.yaw, 0.38, { row: 0.9 }); }
}
function side(q, c, s, at, more, ways, y, h, bay, seed) {
  const { S } = q, A = at(-more[0]), B = at(s.L + more[1]), e = line(c, A, B, s.n, y), flip = e.t[0] * s.t.x + e.t[1] * s.t.y < 0 ? -1 : 1, mid = (s.L + more[1] - more[0]) / 2, to = (u) => (u - mid) * flip, holes = [], lights = [], tone = 0.44, W = e.L;
  for (const [u0, u1] of ways) {
    const a = max(-W / 2, min(to(u0), to(u1)) - 1.75), b = min(W / 2, max(to(u0), to(u1)) + 1.75), w = b - a, u = (a + b) / 2; if (w < 0.6) continue;
    const o = { u, y, w, spring: 5.4, q: 0.68, orders: 3, t: 0.36, deep: 1.7, back: 0.16, tone: 0.6 }; const cut = a < -W / 2 + 0.05 ? -1 : b > W / 2 - 0.05 ? 1 : 0; if (cut) { // a way that goes out through a corner: the wall there has come down
      holes.push([u, (d, Y) => Y < CORNER && (d * cut > 0 || abs(d) < w / 2)]); continue; }
    if (w > 14) { holes.push([u, within(w, 5.4, 0.6, 0.6)]); continue; } arch(S, e, o); jambs(S, e, o); holes.push([u, within(w, o.spring, o.q, 0.75)]);
    for (const t of SIDES) { const [x, z] = e.at(u + t * (w / 2 + 1.75), -0.62); if (abs(u + t * (w / 2 + 1.75)) < W / 2 - 0.5) lights.push(() => !hole(u + t * (w / 2 + 1.75), y + 3.7) && sconce(q, x, y + 3.7, z, [-e.n[0], -e.n[1]], { torch: true })); }
  }
  // tall windows of two lights, open to the night, between buttresses; elsewhere a blind storey high up
  const free = (u, w) => abs(u) + w / 2 < W / 2 - 0.4 && holes.every(([m, f, r = 7]) => abs(m - u) > r || !f(u - m - w / 2, 1) && !f(u - m + w / 2, 1) && !f(u - m, 1)), n = max(1, round(W / (bay || 7.4)));
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.5) / n - 0.5) * W, l = W / n; if (bay) { const w = min(5, l - 2); if (w < 2.6 || !free(u, w + 1.4)) continue; const o = { u, y: y + 0.95, w, spring: 13.2, q: 0.92, orders: 3, t: 0.28, deep: 1.5, back: 0.15, tone: 0.6 }; arch(S, e, o); jambs(S, e, { ...o, orders: 2 }); tracery(S, e, { ...o, v: 0.12, bar: 0.27, tone: 0.66, gone: i % 4 === 2 ? 0.2 : i % 5 === 3 ? 0.5 : 0, detail: 2 }); holes.push([u, (a, Y) => Y > 0.8 && within(w, 14.15, 0.92, 0.5)(a, Y), 4]);
      S.along({ ...e, L: w, at: (a, v) => e.at(u + a, v) }, -0.1, y + 0.78, 0.2, 1.5, { L: w + 0.4, tone: 0.66, piece: 1.2 }); shelfOf(q, (a, v) => e.at(u + a, v), y + 0.98, [-e.n[0], -e.n[1]], w - 0.4, { v: -0.55, each: 1.5, k: 0.95, drop: 0.7, light: 0.9 }); }
    else if (h > 20 && l > 4 && e.n[1] >= -0.9) { const o = { u, y: y + 14.5, w: min(3, l * 0.5), spring: 4, q: 0.9, orders: 2, t: 0.26, deep: 0.5, back: 0.1, v: -0.62, tone: 0.54, hood: false }; arch(S, e, o); jambs(S, e, o); }
  }
  // the end wall has one great window high up over the nave, and a row of blind arches with old wax in them along its foot
  if (!bay && h > 20 && e.n[1] < -0.9) {
    const o = { u: -0.9 * e.t[0], y: y + 14.9, w: 6.6, spring: 4, q: 0.84, orders: 3, t: 0.34, deep: 1.7, back: 0.16, tone: 0.6 }; if (free(o.u, 8.8)) { arch(S, e, o); jambs(S, e, { ...o, orders: 2 }); tracery(S, e, { ...o, v: 0.1, bar: 0.32, tone: 0.68, detail: 2, gone: 0 }); for (const d of [-0.25, 0.25]) { const [x, z] = e.at(o.u + d * o.w, 0.1); S.add(new T.CylinderGeometry(0.11, 0.11, o.spring - 0.3, 7), [x, o.y + o.spring / 2 - 0.15, z], { tone: 0.66 }); } holes.push([o.u, (a, Y) => Y > 14.8 && within(o.w, 14.9 + o.spring, o.q, 0.6)(a, Y), 6]); S.along({ ...e, L: o.w, at: (a, v) => e.at(o.u + a, v) }, -0.2, o.y - 0.24, 0.3, 1.9, { L: o.w + 1.6, tone: 0.66, piece: 1.3 }); shelfOf(q, (a, v) => e.at(o.u + a, v), o.y + 0.06, [-e.n[0], -e.n[1]], o.w - 0.6, { v: -0.7, each: 1.6, k: 1.3, drop: 2, light: 0.5 }); }
    const m = max(3, round(W / 4.4)), L = W / m; for (let i = 0; i < m; i++) { const u = ((i + 0.5) / m - 0.5) * W, b = { u, y: y + 1.5, w: L - 1.1, spring: 4, q: 0.84, orders: 2, t: 0.26, deep: 0.6, back: 0.12, v: -0.66, tone: 0.58, hood: false, piece: 0.55 }; if (!free(u, L)) continue; arch(S, e, b); jambs(S, e, b); const [x, z] = e.at(u, -0.56); masonry(q, x, y + 1.5, z, b.w, 3.9, 0.12, e.yaw, 0.3, { row: 0.65, long: 1.1 }); S.along({ ...e, L, at: (a, v) => e.at(u + a, v) }, -0.9, y + 0.48, 0.8, 0.7, { L: L - 0.02, tone: 0.5, piece: 1.5 }); S.along({ ...e, L, at: (a, v) => e.at(u + a, v) }, -0.94, y + 1.28, 0.22, 0.92, { L: L - 0.02, tone: 0.66, piece: 1.5 }); shelfOf(q, (a, v) => e.at(u + a, v), y + 1.5, [-e.n[0], -e.n[1]], b.w - 0.3, { v: -1.0, each: 0.9, k: 1.1, drop: 0.9, light: i % 2 ? 1 : 0.5 }); }
  }
  const low = (u) => 0.9 * abs(sin(u * 0.7 + seed)) + 0.5 * abs(sin(u * 1.9)), hole = (u, Y) => holes.some(([m, f]) => f(u - m, Y - y));
  for (const f of lights) f();
  S.part('wall', () => { wall(S, e, { y: y - 0.02, top: (u) => y + h - 3.2 - low(u), h: 0.92, w: 1.85, d: 1.1, tone, hole }); });
  // buttresses with pinnacles against the outside, wherever nothing opens beside them
  for (let i = 0; i <= n; i++) { const u = (i / n - 0.5) * (W - 1.6); if (holes.some(([m, f]) => [0.4, 3, 6, 9, 12, 15].some((Y) => [-1, 0, 1].some((d) => f(u - m + d, Y))))) continue; const [x, z] = e.at(u, 1.15); spire(S, x, z, { y0: y - 6, top: y + h - 4.6, w: 1.45, yaw: e.yaw, tone: 0.42, tall: 5 }); }
  S.under({ ...e }, { y: y - 0.02, v: 0.42, down: 6, tone: 0.36, h: 0.9, w: 1.9 });
  // a plinth, a string course at the height of the cabinets, another under the vault
  for (const [Y, H0, D, k] of [[0, 0.5, 0.3, 1.1], [10.2, 0.28, 0.42, 1.4], [14.2, 0.3, 0.72, 1.4]]) { let u = -W / 2; const step = 1.7; while (u < W / 2 - 0.1) { const l = min(step, W / 2 - u); if (!hole(u + l / 2, y + Y + 0.1) && !hole(u + 0.1, y + Y + 0.1) && !hole(u + l - 0.1, y + Y + 0.1)) { const [x, z] = e.at(u + l / 2, -0.5 - D / 2); S.block(x, y + Y + H0 / 2, z, l - 0.012, H0, D, e.yaw, tone * k, { b: 0.05 }); } u += l; } }
}
// piers, the arches along the nave, and thin stone between the ribs. rows: [x, [z...]] west and east, wallAt(z, side): the shaft on the wall
export function vaults(c, plan, id, [[wx, wz], [ex, ez]], wallAt, holes) {
  const gone = (B) => (a, b) => { const p = (i) => (B[0][i] * (1 - a) + B[1][i] * a) * (1 - b) + (B[3][i] * (1 - a) + B[2][i] * a) * b, [x, z] = [p(0), p(1)]; return holes.some(([u, v, r]) => hypot(u - x, v - z) < r + 0.8 * sin(x * 3 + z * 2)); };
  for (let i = 0; i < wz.length - 1; i++) { const a = wz[i], b = wz[i + 1]; plan.later({ x: -145, y: (a + b) / 2 }, ({ S }) => {
    const Y = NAVE.spring, o = { K: 0.96, tone: 0.5, w: 0.62 };
    if (ez.includes(a)) { const B = [[wx, a], [ex, a], [ex, b], [wx, b]]; vaultBay(S, B, Y, NAVE.peak, { ...o, outer: [true, false, i === wz.length - 2, false], gone: gone(B) }); boss(S, (wx + ex) / 2, Y + NAVE.peak - 0.25, (a + b) / 2); }
    const w = [wallAt(a, -1), wallAt(b, -1)], B = [[w[0].x, w[0].y], [wx, a], [wx, b], [w[1].x, w[1].y]]; vaultBay(S, B, Y, NAVE.aisle, { ...o, w: 0.5, outer: [true, false, i === wz.length - 2, false], gone: gone(B) }); boss(S, (wx + w[0].x) / 2, Y + NAVE.aisle - 0.22, (a + b) / 2);
    if (ez.includes(a)) { const v = [wallAt(a, 1), wallAt(b, 1)], D = [[ex, a], [v[0].x, v[0].y], [v[1].x, v[1].y], [ex, b]]; vaultBay(S, D, Y, NAVE.aisle, { ...o, w: 0.5, outer: [true, false, i === wz.length - 2, false], gone: gone(D) }); boss(S, (ex + v[0].x) / 2, Y + NAVE.aisle - 0.22, (a + b) / 2); }
  }, id); }
}
const boss = (S, x, y, z) => S.part('rib', () => { S.add(turned([[0, -0.42], [0.26, -0.36], [0.5, -0.16], [0.56, 0.06], [0.4, 0.2], [0, 0.24]], 12), [x, y, z], { tone: 0.72 }); });
// A shaft against the wall that carries the vault. y0 above the floor: it starts on a corbel over a door
export function wallShaft(q, x, z, y, y0, top, n) {
  const { S, X } = q, high = y0 > y + 2, r = 0.46; if (high) S.part('corbel', () => { for (const [Y, h, w, d] of [[0, 0.4, 1.7, 1.5], [-0.4, 0.45, 1.3, 1.2], [-0.85, 0.5, 0.9, 0.9]]) S.block(x + n[0] * (1.05 - d / 2), y0 + Y - h / 2, z + n[1] * (1.05 - d / 2), w, h, d + 0.6, atan2(n[0], n[1]), 0.56, { b: 0.07 }); });
  pier(S, x, z, { y: high ? y0 : y, h: top - (high ? y0 : y), r, n: 6, yaw: atan2(n[0], n[1]), tone: 0.56, base: !high }); if (high) return; sconce(q, x - n[0] * r * 1.1, y + 3.6, z - n[1] * r * 1.1, [-n[0], -n[1]], { torch: X.R() < 0.4, k: 1.15 });
}
// Leaves under the capital of a great pier: two rows that curl outwards
export function leaves(S, x, z, y, r, n = 12, tone = 0.74) { S.part('pier', () => { for (const [Y, o, k] of [[0, 1.12, 1], [0.42, 1.3, 1.1]]) for (let i = 0; i < n; i++) { const a = ((i + (Y ? 0.5 : 0)) / n) * TAU; for (const [h, d, w, t, p] of [[0, 0, 0.34, 0.5, 0.12], [0.3, 0.09, 0.26, 0.26, 0.6], [0.4, 0.22, 0.16, 0.14, 1.2]]) S.block(x + sin(a) * (r * o + d * k), y + (Y + h) * r * 0.75, z + cos(a) * (r * o + d * k), w * r * k, t * r * k, 0.14 * r, a, tone * (0.9 + 0.2 * h), { pitch: p, b: 0.03 * r }); } }); }

/* ---------- the Hall of measures ---------- */
const half = (P, X, s) => { // the part of an outline on one side of the line x = X, from where it comes over the line to where it goes back
  const L = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length], u = (a[0] - X) * s, v = (b[0] - X) * s; if (u >= 0) L.push(a); if (u * v < 0) L.push([X, a[1] + ((b[1] - a[1]) * (X - a[0])) / (b[0] - a[0]), 1]); });
  const i = L.findIndex((p, j) => p[2] && L[(j + 1) % L.length][2]); return [...L.slice(i + 1), ...L.slice(0, i + 1)];
};
// Paving with a hole of any shape in it. c.deck lays only whole outlines, so it is laid in two halves
export function sunkFloor(c, lay0, id, looks) {
  const p = c.w.lay.at(id), { P, hole, stairs } = c.w.lay.floor.rooms.find((r) => r.item.id === id).sunk, deep = c.w.lay.ground(p.x, p.z), whole = c.deck, out = p.outline.map((v) => [...v]), inner = hole.map((v) => [v.x, v.y]);
  c.deck = (Q, look) => { if (Q.length !== out.length || !Q.every((v, i) => v[0] === out[i][0] && v[2] === out[i][1])) { whole(Q, look); return; } for (const s of SIDES) { const A = half(out, p.x, s), B = half(inner, p.x, s); if (hypot(A.at(-1)[0] - B[0][0], A.at(-1)[1] - B[0][1]) < hypot(A.at(-1)[0] - B.at(-1)[0], A.at(-1)[1] - B.at(-1)[1])) whole([...A, ...B].map(([x, z]) => [x, p.y - 0.004, z]), look); else whole([...A, ...B.reverse()].map(([x, z]) => [x, p.y - 0.004, z]), look); } };
  lay0(); c.deck = whole; c.deck(P.map((v) => [v.x, deep, v.y]), looks[id]);
}
// The walls round the sunken floor, their coping, and the stairs. gap(x, z): places where something else stands in the wall
export function pit(c, q, p, gap) {
  const { S } = q, R = S.R, { walls, stairs, P } = c.w.lay.floor.rooms.find((r) => r.item.id === p.id).sunk, low = c.lay.ground(p.x, p.z), deep = p.y - low, mid = { x: p.x, y: p.z };
  for (const [a, b] of walls) {
    const L = hypot(b.x - a.x, b.y - a.y); if (L < 0.3) continue; const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, out = { x: m.x - mid.x, y: m.y - mid.y }, e = line(c, a, b, out, p.y), n = 4, h = deep / n, camera = e.n[1] > 0.35;
    const bays = max(1, round(L / 4.6));
    S.part('wall', () => { for (let j = 0; j < n; j++) { const m = max(1, round(L / 1.15)), off = j % 2 ? 0.5 : 0; for (let i = 0; i < m + (off ? 1 : 0); i++) { const u0 = max(0, (i - off) / m), u1 = min(1, (i + 1 - off) / m), [x, z] = e.at(((u0 + u1) / 2 - 0.5) * L, 0.3 + R(-0.02, 0.02)); S.block(x, low + (j + 0.5) * h, z, (u1 - u0) * L - 0.014, h - 0.014, 0.6, e.yaw, 0.46 * R(0.84, 1.12), { b: 0.035 }); } } });
    S.along(e, 0.1, low - 0.02, 0.24, 0.5, { L, tone: 0.56, piece: 1.6 }); // a foot
    for (let i = 0; i < bays && L > 3; i++) { const u = ((i + 0.5) / bays - 0.5) * L, o = { u, y: low + 0.24, w: 0.86, spring: 0.62, q: 0.9, orders: 1, t: 0.17, deep: 0.2, v: -0.05, tone: 0.66, hood: false, piece: 0.3 }, [x, z] = e.at(u, -0.01); if (gap(...e.at(u, 0))) continue; S.block(x, low + 0.74, z, 0.86, 1.0, 0.06, e.yaw, 0.2, { b: 0.01 }); arch(S, e, o); jambs(S, e, o); if (R() < 0.5) { const [X, Z] = e.at(u, -0.35); cluster(q, X, low, Z, { r: 0.24, n: 5, k: 0.6, deep: 0.7, yaw: e.yaw, light: 0.9 }); } }
    // the coping. On the side of the camera only a kerb, or it would hide the hero
    let from = -L / 2; const put = (u0, u1) => { if (u1 - u0 < 0.5) return; const f = c.part(e, u0, u1); if (camera) { S.along(f, 0.32, p.y - 0.06, 0.24, 0.84, { L: u1 - u0, tone: 0.62, piece: 1.5 }); for (let u = u0 + R(0.6, 2); u < u1 - 0.5; u += R(2.4, 4.4)) { const [x, z] = e.at(u, 0.4); cluster(q, x, p.y + 0.18, z, { r: 0.24, n: 5, k: 0.6, deep: 0.8, yaw: e.yaw, light: 0.9 }); drip(q, ...((v) => [v[0], p.y + 0.18, v[1]])(e.at(u, -0.1)), [-e.n[0], -e.n[1]], 0.8, { drop: 0.9, near: true, deep: 0.4, warm: 0.17 }); } } else parapet(q, f, { v: 0.32, wax: 0.62, gone: 0.05, tone: 0.6 }); };
    for (let u = -L / 2; u <= L / 2 + 0.001; u += 0.2) if (gap(...e.at(u, 0.3))) { put(from, u - 0.1); while (u <= L / 2 && gap(...e.at(u, 0.3))) u += 0.2; from = u; } put(from, L / 2);
  }
  for (const s of stairs) {
    const w = hypot(s.r.x - s.l.x, s.r.y - s.l.y), t = [(s.r.x - s.l.x) / w, (s.r.y - s.l.y) / w], yaw = atan2(s.out.x, s.out.y), at = (u, d) => [(s.l.x + s.r.x) / 2 + t[0] * u + s.out.x * d, (s.l.y + s.r.y) / 2 + t[1] * u + s.out.y * d], rise_ = deep / s.n, run = s.run / s.n;
    for (let i = 0; i < s.n; i++) { const m = round(w / 1.6); for (let j = 0; j < m; j++) { const [x, z] = at(((j + 0.5) / m - 0.5) * w, (i + 0.5) * run); S.block(x, low + (i + 1) * rise_ - 0.17 + R(-0.005, 0.003), z, w / m - 0.012, 0.34, run + 0.08, yaw, 0.6 * R(0.88, 1.1), { b: 0.03 }); } }
    c.w.fit?.decks.push({ y: p.y, P: [s.L, s.R].flatMap((v) => [[v.x, v.y], [v.x + s.out.x * 0.5, v.y + s.out.y * 0.5]]) });
    for (const k of SIDES) { const [x, z] = at(k * (w / 2 + 0.3), s.run / 2); masonry(q, x, low, z, 0.58, deep + 0.5, s.run + 0.3, yaw, 0.48, { row: 0.6 }); S.block(x, p.y + 0.56, z, 0.76, 0.14, s.run + 0.5, yaw, 0.68, { b: 0.05 }); for (const d of [0, s.run + 0.1]) { const [a, b] = at(k * (w / 2 + 0.3), d); post(q, a, b, d ? p.y : low, d ? 1.0 : deep + 0.95, 0.62, yaw, { tone: 0.6, candles: 3 }); } drip(q, ...((v) => [v[0], p.y + 0.64, v[1]])(at(k * (w / 2 + 0.68), s.run * 0.5)), [t[0] * k, t[1] * k], 1.6, { drop: 0.7, near: true, deep: 0.4, warm: 0.17 }); }
  }
}

/* ---------- inlaid in the floors ---------- */
const flat = (F, r, w, h, col, a0 = 0, a1 = TAU, n = max(40, round(r * 8))) => F.put(new T.RingGeometry(r - w / 2, r + w / 2, n, 1, a0, a1 - a0).rotateX(-H), [0, h, 0], col);
const bar = (F, a, b, w, h, col) => { const l = hypot(b[0] - a[0], b[1] - a[1]); F.box([(a[0] + b[0]) / 2, h - 0.01, (a[1] + b[1]) / 2], [w, 0.02, l], col, atan2(b[0] - a[0], b[1] - a[1]), 0); };
// flags cut to lie in rings, on a dark bed
export function rings(q, x, z, y, r, rows, { tone = 0.74, tint, shades = [0.9, 1.05, 0.94, 1.1] } = {}) { const { S } = q, R = S.R; let a = 0.01; rows.forEach(([f, m], j) => { const b = f * r, t = TAU / m; for (let i = 0; i < m; i++) { const d = m === 1 ? 0 : 0.024 / b, s = (i + (j % 2) * 0.5) * t + (m > 1 ? R(-0.04, 0.04) * t : 0); S.add(new T.RingGeometry(a + 0.012, b - 0.014, max(2, round(56 / m)), 1, s + d, t - d * 2).rotateX(-H), [x, y + 0.03 + R(-0.003, 0.003), z], { tone: ((v) => (tint ? tint.map((t) => t * v) : v))(tone * shades[j % shades.length] * R(0.84, 1.14)), size: 9, jit: 0.05 }); } a = b; }); S.add(new T.CircleGeometry(r, 72).rotateX(-H), [x, y + 0.014, z], { tone: 0.16 }); }
// what is cut into a medallion: scales, a star, a cross, a hand glass
const GLYPH = [
  (F, r, h, c) => { bar(F, [0, -r * 0.55], [0, r * 0.55], r * 0.09, h, c); bar(F, [-r * 0.6, -r * 0.35], [r * 0.6, -r * 0.35], r * 0.09, h, c); for (const s of SIDES) { bar(F, [s * r * 0.55, -r * 0.35], [s * r * 0.35, r * 0.12], r * 0.05, h, c); bar(F, [s * r * 0.55, -r * 0.35], [s * r * 0.72, r * 0.12], r * 0.05, h, c); bar(F, [s * r * 0.3, r * 0.14], [s * r * 0.76, r * 0.14], r * 0.1, h, c); } },
  (F, r, h, c) => { for (const k of [0, PI]) for (let i = 0; i < 3; i++) { const a = k + (i * TAU) / 3, b = a + TAU / 3; bar(F, [sin(a) * r * 0.72, cos(a) * r * 0.72], [sin(b) * r * 0.72, cos(b) * r * 0.72], r * 0.08, h, c); } },
  (F, r, h, c) => { for (const a of [0, H]) bar(F, [sin(a) * r * 0.8, cos(a) * r * 0.8], [-sin(a) * r * 0.8, -cos(a) * r * 0.8], r * 0.09, h, c); flat(F, r * 0.38, r * 0.09, h, c, 0, TAU, 20); },
  (F, r, h, c) => { for (const s of SIDES) { bar(F, [-r * 0.5, s * r * 0.6], [r * 0.5, s * r * 0.6], r * 0.09, h, c); bar(F, [-r * 0.42, s * r * 0.6], [0, 0], r * 0.06, h, c); bar(F, [r * 0.42, s * r * 0.6], [0, 0], r * 0.06, h, c); } },
];
// The floor of the hall: seven rings with medallions where they cross the spokes, and rules marked off along them, as if to measure with
export function instrument(q, x, z, y, r, { tint } = {}) {
  (q.c.medals ??= []).push([x, z, r + 0.7, y]); const F = q.M.child([x, y, z], 0), h = 0.052; rings(q, x, z, y, r + 0.7, [[0.04, 1], [0.1, 8], [0.16, 13], [0.22, 18], [0.29, 24], [0.36, 28], [0.43, 34], [0.5, 40], [0.57, 44], [0.64, 50], [0.72, 56], [0.8, 62], [0.88, 68], [0.94, 72], [1, 76]], { tone: 0.68, tint, shades: [1.3, 1.2, 0.62, 0.66, 1.16, 1.1, 0.6, 0.64, 1.12, 1.18, 0.62, 0.66, 1.02, 0.5, 1.2] }); // pale and dark bands by turns
  for (const [f, w, c] of [[1, 0.22, sunk], [0.95, 0.1, worn], [0.8, 0.1, worn], [0.64, 0.17, sunk], [0.5, 0.09, worn], [0.36, 0.14, sunk], [0.22, 0.09, worn], [0.1, 0.12, sunk]]) flat(F, f * r, w, h, c);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, G = F.child([0, 0, 0], a), long = i % 3 === 0; bar(G, [0, 0.1 * r], [0, (long ? 1 : i % 2 ? 0.8 : 0.955) * r], 0.085, h, worn); for (let j = 0; j < 9; j++) { const v = (0.66 + j * 0.0155) * r; if (i % 2) bar(G, [-(j % 4 ? 0.12 : 0.26), v], [j % 4 ? 0.12 : 0.26, v], 0.05, h, worn); else bar(G, [-(j % 4 ? 0.1 : 0.22), v - 0.28 * r], [j % 4 ? 0.1 : 0.22, v - 0.28 * r], 0.05, h, worn); } }
  const disc = (a, f, R_, g) => { const G = F.child([sin(a) * f * r, 0.004, cos(a) * f * r], a); q.S.add(new T.CircleGeometry(R_, 28).rotateX(-H), [x + sin(a) * f * r, y + 0.056, z + cos(a) * f * r], { tone: 0.42 }); flat(G, R_, 0.1, h + 0.008, sunk, 0, TAU, 36); if (R_ > 0.6) flat(G, R_ * 0.83, 0.035, h + 0.008, worn, 0, TAU, 32); GLYPH[g](G, R_ * 0.76, h + 0.012, sunk); };
  for (let i = 0; i < 8; i++) disc((i / 8) * TAU + PI / 8, 0.955, i % 2 ? 0.95 : 1.15, i % 4); for (let i = 0; i < 6; i++) disc((i / 6) * TAU, 0.64, 0.52, (i + 1) % 4); for (let i = 0; i < 6; i++) disc((i / 6) * TAU + PI / 6, 0.36, 0.42, (i + 2) % 4);
  for (let i = 0; i < 96; i++) { const a = (i / 96) * TAU, k = i % 8 ? 0.022 : 0.045; bar(F.child([0, 0, 0], a), [0, r], [0, r * (1 - k)], 0.05, h, worn); }
}
// The floor of the court: a wide border of letters between two bands of bronze, two rings, and a rose in the middle
export function courtRings(q, x, z, y, radii) {
  (q.c.medals ??= []).push([x, z, radii[0] + 0.75, y]); const F = q.M.child([x, y, z], 0), h = 0.052, [r] = radii; rings(q, x, z, y, r + 0.75, [[0.07, 1], [0.14, 9], [0.21, 14], [0.29, 20], [0.37, 26], [0.46, 32], [0.55, 38], [0.64, 44], [0.735, 50], [0.83, 56], [0.92, 62], [1, 68]], { tone: 0.72 });
  const band = (a, w) => { q.S.add(new T.RingGeometry(a - w / 2, a + w / 2, 120).rotateX(-H), [x, y + 0.042, z], { tone: 0.32 }); for (const s of SIDES) flat(F, a + (s * w) / 2, 0.17, h, sunk); }; radii.forEach((a, i) => band(a, [0.95, 0.62, 0.5, 0.4][i]));
  for (let i = 0; i < 120; i++) { const G = F.child([0, 0, 0], (i / 120) * TAU), k = i % 5; if (k === 4) GLYPH[2](G.child([0, 0, r], 0), 0.26, h, worn); else { bar(G, [-0.1 + 0.05 * k, r - 0.26], [0.12 - 0.07 * k, r + 0.26], 0.05, h, worn); if (k % 2) bar(G, [-0.16, r + 0.1 * (k - 2)], [0.16, r - 0.1], 0.045, h, worn); } }
  for (let i = 0; i < 64; i++) { const G = F.child([0, 0, 0], (i / 64) * TAU), [, a] = radii; flat(G.child([0, 0, a], 0), 0.13, 0.04, h, worn, 0, TAU, 12); }
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + PI / 8, m = (radii[1] + radii[2]) / 2, G = F.child([sin(a) * m, 0, cos(a) * m], a); q.S.add(new T.CircleGeometry(1.2, 32).rotateX(-H), [x + sin(a) * m, y + 0.045, z + cos(a) * m], { tone: 0.46 }); flat(G, 1.2, 0.09, h + 0.004, worn, 0, TAU, 36); GLYPH[i % 4](G, 0.92, h + 0.004, worn); }
  for (let i = 0; i < 4; i++) bar(F.child([0, 0, 0], i * H), [0, radii[2] + 0.3], [0, radii[0] - 0.5], 0.05, h, worn); for (let i = 0; i < 12; i++) { const G = F.child([0, 0, 0], (i / 12) * TAU); flat(G.child([0, 0, 0.62 * radii[3]], 0), 0.42 * radii[3] * 0.5, 0.05, h, i % 2 ? worn : sunk, 0, TAU, 20); }
}
// Wax that runs out of the great vat in two sheets and lies in a channel at its foot
export function channel(c, q, x, z, y, w, d, vat) {
  const { S } = q; for (const s of SIDES) { const m = round(w / 1.3); for (let i = 0; i < m; i++) S.block(x + ((i + 0.5) / m - 0.5) * w, y + 0.02, z + s * (d / 2 + 0.16), w / m - 0.012, 0.16, 0.34, 0, 0.5, { b: 0.04 }); S.block(x + s * (w / 2 + 0.17), y + 0.02, z, 0.34, 0.16, d + 0.66, 0, 0.5, { b: 0.04 }); }
  flow(c, [x, y + 0.06, z], d, w, H, 0.5, undefined, 0.35); for (const [u, W] of vat.spouts) { waterfall(c, [x + u * w, vat.y, vat.z], W, vat.y - y - 0.05); splash(c, [x + u * w, y + 0.07, z - 0.1], [W * 0.95, d * 0.46]); steam(c, [x + u * w, y + 0.2, z - 0.4], 1.1, 4); c.w.halos.push([x + u * w, y + 1, z, 2.6, 0xffa850]); } for (let i = 0; i < 5; i++) c.w.lamps.push([x + ((i + 0.5) / 5 - 0.5) * w, y + 0.9, z + 0.5, 0.9, y, 0xffa040, 9]);
}

/* ---------- the court ---------- */
export function greatPier(q, x, z, y, yaw, h, inward) {
  const { S } = q, r = 1.36; masonry(q, x, y - 7, z, 4.7, 6.95, 4.7, yaw, 0.4, { row: 0.95, long: 1.7 }); S.part('adrift', () => boulder(S, [x, y - 10.4, z], [4.6, 5, 4.6], round(abs(x * 3 + z)) + 7, [0.34, 0.35, 0.39], { detail: 5 }));
  S.block(x, y - 0.12, z, 5, 0.3, 5, yaw, 0.6, { b: 0.08 }); column(q, x, z, y, r * 3 - 0.3, h, yaw, { n: 12, mouth: inward, wax: 0.2, tone: 0.58 }); leaves(S, x, z, y + h - 2.1, r, 14); masonry(q, x, y + h, z, 2.7, 6.4, 2.6, yaw, 0.5, { row: 0.8, long: 1.35 });
  const a = atan2(inward[0], inward[1]); for (const t of [-0.75, 0.75]) { const n = [sin(a + t), cos(a + t)]; sconce(q, x + n[0] * r * 1.16, y + 3.7 + t * 0.4, z + n[1] * r * 1.16, n, { k: 1.5 }); }
  for (const s of SIDES) { const n = [sin(a + s * 0.5), cos(a + s * 0.5)]; cluster(q, x + n[0] * 2.35, y + 0.03, z + n[1] * 2.35, { r: 0.55, n: 8, k: 1.05, deep: 0.7, yaw: a, light: 1 }); } drip(q, x + inward[0] * 2.45, y + 0.03, z + inward[1] * 2.45, inward, 3.6, { drop: 1.2, deep: 0.8, warm: 0.17 });
}
// A great arch: four orders and the wall that it still carries. Where it has come down, only its two ends are left
export const archTop = (a, b, y, top, u) => { const L = hypot(b.x - a.x, b.y - a.y), w = L - 3.2, q = steep(w, top - y - 1.6), r = w * q; return y + sqrt(max(0, r * r - (abs(u) - w / 2 + r) ** 2)); };
export function greatArch(q, a, b, y, top, w, whole, crest = true) {
  const { S } = q, L = hypot(b.x - a.x, b.y - a.y), n = { x: b.y - a.y, y: a.x - b.x }, e = line(q.c, a, b, n.y < 0 ? n : { x: -n.x, y: -n.y }, y), o = { y, w: L - 3.2, spring: 0, t: 0.4, orders: 4, deep: w + 0.3, back: 0.17, tone: 0.56, piece: 0.95, whole: [1, 1] }; if (!whole) { broke(q, e, y, top, w, [0.5, 0.42], a.x); return; } o.q = steep(o.w, top - y - 1.6); arch(S, e, o);
  const out = within(o.w, y, o.q, 1.5), up = top - y; if (crest) wall(S, e, { y, from: -L / 2 + 0.2, to: L / 2 - 0.2, top: (u) => y + up * (0.56 + 0.5 * (1 - (abs(2 * u) / L) ** 1.6)) + 1.2 * abs(sin(u * 0.9 + a.x)) - 0.4, hole: out, d: w * 0.8, w: 1.7, h: 0.8, tone: 0.44 });
 
}
// Where a great arch has come down a good part of it still leans on its piers, with the wall it carried stepping down to the last stones
export const broke = (q, e, y, top, w, fallen, seed) => ruinBay(q, e, { y, H: 0, up: top - y - 1, w, left: 8, right: 7.4, fallen, seed: round(abs(seed)) % 23, tone: 0.45, deep: w + 0.3, t: 0.4, orders: 4 });
export function buttress(q, p, n, y, h, reach) { const o = { x: p.x + n.x * reach, y: p.y + n.y * reach }, { S } = q, yaw = atan2(n.x, n.y); spire(S, o.x, o.y, { y0: y - 16, top: y + h * 0.62, w: 2.6, yaw, tone: 0.4, tall: 7 }); S.part('adrift', () => boulder(S, [o.x, y - 18.5, o.y], [5, 5, 5], round(abs(o.x + o.y)) + 3, [0.32, 0.33, 0.37], { detail: 5 })); flyer(S, [o.x - n.x * 1.2, y + h * 0.5, o.y - n.y * 1.2], [p.x + n.x * 1.2, y + h * 0.6, p.y + n.y * 1.2], { w: 1.1, d: 0.9, tone: 0.42, back: 1.4 }); }
// The gallery between two piers of the court: a floor on small arches, with a balustrade, candles and what they let down
export function galleryBay(q, a, b, y) { // y: the top of its floor
  const { S, c } = q, L = hypot(b[0] - a[0], b[2] - a[2]), n = { x: a[0] + b[0] - 208, y: a[2] + b[2] - 36 }, e = line(c, { x: a[0], y: a[2] }, { x: b[0], y: b[2] }, n, y); S.part('gallery', () => { for (const v of [-1, 0, 1]) S.along(e, v * 0.98, y - 0.34, 0.34, 0.96, { L: L + 0.7, tone: 0.5, piece: 1.6 }); S.along(e, -1.5, y - 0.5, 0.22, 0.3, { L: L + 0.5, tone: 0.66, piece: 1.4 }); S.along(e, 0, y - 0.72, 0.4, 1.3, { L: L + 0.3, tone: 0.42, piece: 1.5 }); });
  S.rail(e, { y, v: -1.22, h: 1.1, tone: 0.62, loose: true }); for (const s of SIDES) { const [x, z] = e.at((s * L) / 2, -1.22); if (c.once(x, z, 1.4)) post(q, x, z, y, 1.35, 0.5, e.yaw, { candles: 3, k: 1.1 }); }
  shelfOf(q, (u, v) => e.at(u, -1.36 - v), y + 1.09, [-e.n[0], -e.n[1]], L - 1, { v: -0.1, each: 1.5, k: 1.1, drop: 1.9, light: 0.8 });
}
