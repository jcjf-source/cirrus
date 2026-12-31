// What lies about in a ruin and what stands round it: columns that fell, ribs from a vault, a wall on a rock of its own, benches, a bell, the
// arches under a bridge. All of it from cut stone (js/halls/stone.js), and all of it on something: see docs/BUILDING_LEVELS.md.
import { T, TAU, cyl } from '../gfx.js';
import { arch, broken, jambs, pier, rise, tracery, wall, within } from './gothic.js';
import { boulder, turned } from './stone.js';
import { links } from './wax.js';

const { sin, cos, PI, abs, max, min, hypot, atan2, round } = Math;
const H = PI / 2, SIDES = [-1, 1];
const times = (t, k) => (typeof t === 'number' ? t * k : t.map((v) => v * k));

// A column that fell over and came apart into its drums. (x, z) is where its foot was, yaw the way it fell
export function column(c, S, x, z, yaw, y, { n = 5, r = 0.75, tone = 0.6, head = true, spread = 0.25 } = {}) {
  const R = S.R; let t = 0.4; for (let i = 0; i < n; i++) {
    const l = r * R(1.3, 2.1), off = R(-0.5, 0.5) * spread * i, a = yaw + R(-0.13, 0.13) * (1 + i * spread * 2), X = x + sin(yaw) * (t + l / 2) + cos(yaw) * off, Z = z + cos(yaw) * (t + l / 2) - sin(yaw) * off;
    S.part('drum', () => { const g = new T.CylinderGeometry(r, r, l - 0.03, 14).rotateX(H); S.add(g, [X, y + r * 0.9, Z], { r: [0, a, 0], tone: times(tone, R(0.88, 1.1)), jit: 0.12 }); for (let k = 0; k < 8; k++) { const q = (k / 8) * TAU + i; if (sin(q) < -0.75) continue; const g2 = cyl(r * 0.24, r * 0.24, l - 0.05, 6).rotateX(H), u = cos(q) * r * 0.98; S.add(g2, [X + cos(a) * u, y + r * 0.9 + sin(q) * r * 0.98, Z - sin(a) * u], { r: [0, a, 0], tone: times(tone, 1.05) }); } });
    S.solid(X, Z, r, l / 2, a, { y, h: r * 2 }); t += l + R(0.02, 0.35) * (1 + spread * i);
  }
  if (head) { const X = x + sin(yaw) * (t + r), Z = z + cos(yaw) * (t + r); S.block(X, y + r * 1.15, Z, r * 2.6, r * 2.5, r * 0.5, yaw + 0.2, times(tone, 1.12), { pitch: 0.12, b: 0.08 }); S.add(turned([[r * 0.8, 0], [r * 0.9, 0.12], [r * 0.85, 0.3], [r * 1.2, 0.8], [r * 1.35, 1.0], [0, 1.0]], 12), [X - sin(yaw) * 1.1, y + r * 1.1, Z - cos(yaw) * 1.1], { r: [H + 0.1, yaw + 0.2, 0], tone: times(tone, 1.08) }); S.solid(X, Z, r * 1.5, r * 1.3, yaw, { y, h: r * 2 }); }
  c.mark('crack', x + sin(yaw) * t * 0.5, z + cos(yaw) * t * 0.5, 5.5, { y }); c.mark('grit', x + sin(yaw) * t * 0.6 + 1, z + cos(yaw) * t * 0.6, 4, { y });
}
// A piece of a rib, flat on the floor in the curve that it had in the vault
export function lying(c, S, x, z, yaw, y, { r = 5, n = 7, w = 0.55, tone = 0.68 } = {}) {
  const R = S.R; let a = yaw; for (let i = 0; i < n; i++) { const l = R(0.85, 1.1); S.block(x, y + w * 0.42, z, w * R(0.9, 1.05), w * 0.9, l - 0.04, a, times(tone, R(0.88, 1.1)), { roll: R(-0.05, 0.05), b: 0.07 }); const gap = R() < 0.25 ? R(0.1, 0.5) : 0.02; x += sin(a) * (l + gap); z += cos(a) * (l + gap); a += l / r + R(-0.03, 0.03); }
}
// A piece of a wall with a window in it, on a rock that has floated away with it. It looks along yaw
export function islet(c, S, x, y, z, yaw, { w = 9, h = 9, seed = 3, tone = 0.42, window = true, k = 1, kind = seed % 4 } = {}) {
  const e = c.edge([x - (cos(yaw) * w) / 2, z + (sin(yaw) * w) / 2], [x + (cos(yaw) * w) / 2, z - (sin(yaw) * w) / 2], [sin(yaw), cos(yaw)], { y }), low = broken(-0.28 * h, 0.12 * h, seed, 2.1), o = { u: 0, y, w: min(4.6, w * 0.5), spring: h * 0.42, q: 0.84 }, hole = within(o.w, o.spring, o.q, 0.5);
  S.part('adrift', () => { boulder(S, [x, y - w * 0.52 * k, z], [w * 0.66, w * 0.86 * k, w * 0.5], seed * 7 + 5, [0.27, 0.285, 0.32], { detail: 7 }); boulder(S, [x + cos(yaw) * w * 0.3, y - w * 0.4, z - sin(yaw) * w * 0.3], [w * 0.36, w * 0.5, w * 0.34], seed * 7 + 6, [0.27, 0.285, 0.32], { detail: 5 }); S.block(x, y - 0.35, z, w + 0.7, 0.9, 2.6, yaw, tone * 0.9, { b: 0.1 }); });
  if (kind === 1) { // two piers, and an arch that is broken off between them
    for (const s of SIDES) { const [p, q] = e.at(s * w * 0.3); pier(S, p, q, { y, h: h * (s < 0 ? 0.95 : 0.6), r: 0.62, yaw, tone: tone * 1.15, snapped: s > 0, capital: s < 0 }); } S.block(...((q) => [q[0], y + 0.5, q[1]])(e.at(0.4)), 1.7, 1, 1.2, yaw + 0.5, tone, { b: 0.1, roll: 0.14 }); S.block(...((q) => [q[0], y + 0.3, q[1]])(e.at(-0.9, 0.5)), 1.1, 0.7, 0.9, yaw - 0.4, tone, { b: 0.1 }); return;
  }
  if (kind === 2) { // the end of a stair that leads nowhere
    for (let i = 0; i < 8; i++) { const [p, q] = e.at(-w * 0.4 + i * 0.62); S.block(p, y + 0.19 * (i + 1), q, 0.64, 0.38 * (i + 1), 2.2, yaw, tone * S.R(0.95, 1.15), { b: 0.04 }); } wall(S, c.part(e, w * 0.12, w * 0.46), { y, d: 1.3, tone, w: 1.3, h: 0.7, top: (u) => y + h * 0.62 + low(u) }); return;
  }
  if (kind === 3) { // only rock, a stump and what fell from it
    const [p, q] = e.at(w * 0.16); pier(S, p, q, { y, h: h * 0.42, r: 0.75, yaw, tone: tone * 1.1, snapped: true, capital: false }); for (const [u, v, l] of [[-w * 0.2, 0.3, 1.7], [-w * 0.32, -0.3, 1.1], [-w * 0.05, 0.6, 0.8]]) { const [m, n] = e.at(u, v); S.block(m, y + l * 0.26, n, l, l * 0.7, l * 0.8, S.R(TAU), tone, { b: 0.09, roll: S.R(-0.2, 0.2) }); } return;
  }
  wall(S, e, { y, d: 1.1, tone, w: 1.5, h: 0.72, top: (u) => y + h * (1 - 0.3 * abs((2 * u) / w)) + low(u), hole: window ? (u, q) => hole(u, q - y) : undefined });
  if (window) { arch(S, e, { ...o, orders: 2, t: 0.3, deep: 1.3, tone: tone * 1.2 }); jambs(S, e, { ...o, orders: 2, t: 0.3, deep: 1.3, tone: tone * 1.15 }); tracery(S, e, { ...o, foot: 0, bar: 0.2, tone: tone * 1.4, gone: (seed % 3) * 0.16 }); }
}
// A stone bench along an edge, with the hollows of knees in it and what is left of a candle
export function seat(c, S, e, { y = e.y, v = -1.25, from = -e.L / 2, to = e.L / 2, gone = 0.15, tone = 0.62, wide = 1.05 } = {}) {
  const n = max(1, round((to - from) / 2.5)), w = (to - from) / n, at = []; for (let i = 0; i < n; i++) {
    const u = from + (i + 0.5) * w, [x, z] = e.at(u, v); if (S.R() < gone) { S.block(...[e.at(u, v + 0.1)].flatMap(([p, q]) => [p, y + 0.2, q]), w * 0.7, 0.26, wide, e.yaw + 0.16, tone * 0.95, { roll: 0.16, b: 0.06 }); S.block(...[e.at(u + w * 0.2, v - 0.9)].flatMap(([p, q]) => [p, y + 0.13, q]), w * 0.4, 0.26, 0.8, e.yaw + 0.7, tone, { b: 0.06 }); S.solid(x, z, w / 2, wide / 2, e.yaw, { y, h: 0.8 }); continue; }
    S.block(x, y + 0.72, z, w - 0.05, 0.26, wide, e.yaw, tone * S.R(0.93, 1.07), { b: 0.06 }); for (const s of SIDES) { const [p, q] = e.at(u + s * (w / 2 - 0.3), v); S.block(p, y + 0.3, q, 0.34, 0.6, wide * 0.8, e.yaw, tone * 0.8, { b: 0.05 }); }
    const [k, l] = e.at(u, v - 0.1); S.add(new T.CircleGeometry(0.34, 16).rotateX(-H).scale(1.3, 1, 0.8), [k, y + 0.856, l], { r: [0, e.yaw, 0], tone: tone * 0.7, jit: 0 }); S.solid(x, z, w / 2, wide / 2, e.yaw, { y, h: 0.9 }); at.push([u, x, z, y + 0.85]);
  }
  return at;
}
// Posts with a chain from one to the next: this is where one stood and waited
export function queue(c, S, P, y, { gone = 0.2 } = {}) {
  const top = (p) => [p[0], y + 1.02, p[1]]; let was; // the chains have come off at one end, so that one can step between the posts
  for (const p of P) { if (S.R() < gone) { S.add(cyl(0.09, 0.11, 1.15, 8).rotateZ(H), [p[0], y + 0.12, p[1]], { r: [0, S.R(TAU), 0], tone: 0.4 }); was = undefined; continue; } S.part('post', () => { S.add(turned([[0.32, 0], [0.32, 0.12], [0.2, 0.2], [0.1, 0.3], [0.09, 0.95], [0.16, 1.02], [0.16, 1.12], [0.06, 1.2], [0.1, 1.32], [0, 1.42]], 10), [p[0], y, p[1]], { tone: [0.3, 0.27, 0.25] }); }); S.solid(p[0], p[1], 0.25, 0.25, 0, { y, h: 1.3 }); if (was) { const l = hypot(p[0] - was[0], p[1] - was[1]), k = 0.95 / l; links(S, [was[0] + (p[0] - was[0]) * k, y + 0.06, was[1] + (p[1] - was[1]) * k], top(was), 0.14, 0.12, [0.24, 0.21, 0.19]); } was = p; }
}
// A bell of bronze that came down: it leans on its rim, and there is a crack in it
export function bell(S, x, z, y, yaw, k = 1) {
  const P = [[0, 1.5], [0.34, 1.48], [0.48, 1.36], [0.53, 1.1], [0.6, 0.6], [0.74, 0.24], [0.95, 0.02], [0.93, -0.06], [0.84, 0.0], [0.62, 0.3], [0.5, 0.7]].map(([r, h]) => [r * k, h * k]), t = [0.34, 0.27, 0.17], a = 1.05, lift = 0.95 * k * sin(a) * 1.0 + 0.02;
  S.part('bell', () => { S.add(turned(P, 26), [x, y + lift, z], { r: [a, yaw, 0], tone: t, jit: 0.02 }); S.add(turned([[0.84, 0.02], [0.62, 0.3], [0.5, 0.7], [0.44, 1.1], [0.3, 1.32], [0, 1.36]].map(([r, h]) => [r * k * 0.985, h * k]), 26), [x, y + lift, z], { r: [a, yaw, 0], tone: t.map((v) => v * 0.45), jit: 0 }); const at = (r, h, q) => { const v = new T.Vector3(sin(q) * r * k, h * k, cos(q) * r * k).applyEuler(new T.Euler(a, yaw, 0, 'YXZ')); return [x + v.x, y + lift + v.y, z + v.z]; }; for (const h of [0.2, 0.32, 1.12]) S.add(new T.TorusGeometry((h < 0.25 ? 0.77 : h < 0.4 ? 0.71 : 0.54) * k, 0.03 * k, 5, 26).rotateX(H), at(0, h, 0), { r: [a, yaw, 0], tone: t.map((v) => v * 1.15) }); for (let i = 0; i < 6; i++) S.add(new T.BoxGeometry(0.035 * k, 0.17 * k, 0.05 * k), at(0.93 - 0.06 * i, 0.08 + i * 0.13, PI + 0.06 * sin(i * 2)), { r: [a, yaw, 0.3 * sin(i * 2.6)], tone: 0.04, jit: 0 }); });
  S.solid(x + sin(yaw) * 0.6 * k, z + cos(yaw) * 0.6 * k, k * 1.05, k * 1.35, yaw, { y, h: 1.6 * k });
}
// The side of a bridge, as arches from one of its piers to the next. piers: how far along the bridge they stand. level(t): how high it is
// there, where it does not climb evenly
export function vaulted(c, S, b, { y0, y1, piers, deep = 8, tone = 0.4, level }) {
  const yaw = atan2(b.d[0], b.d[1]), on = (t, f = 0) => [b.A[0] + b.d[0] * t - b.d[1] * f, b.A[1] + b.d[1] * t + b.d[0] * f], h = level ?? ((t) => y0 + ((y1 - y0) * (t - b.s0)) / (b.s1 - b.s0));
  for (const t of piers) { const [x, z] = on(t), y = h(t); S.part('pier', () => { S.block(x, y - 1 - deep / 2, z, 2 * b.w + 0.3, deep, 2.3, yaw, tone * 0.8, { b: 0.12 }); S.block(x, y - 1.6 - deep * 0.3, z, 2 * b.w + 0.9, 0.5, 2.8, yaw, tone, { b: 0.1 }); }); boulder(S, [x, y - deep - 2.4, z], [b.w * 0.95, 4.2, 2.6], round(abs(x * 3 + z)) + 7, [0.38, 0.4, 0.43], { detail: 6, r: [0, yaw, 0] }); }
  for (const f of SIDES) for (let i = 0; i < piers.length - 1; i++) {
    const t0 = piers[i], t1 = piers[i + 1], w = t1 - t0 - 1.9, y = min(h(t0), h(t1)), q = 0.6, up = rise(w, q), e = c.edge(on(t0, f * b.w), on(t1, f * b.w), [f * b.d[1], -f * b.d[0]], { y }), foot = y - 1.5 - up - 0.6, o = { u: 0, y: foot, w, spring: 0.6, q }, hole = within(w, 0.6, q, 0.25);
    if (w < 2) continue; arch(S, e, { ...o, v: -0.1, orders: 1, t: 0.42, deep: 1.0, tone: tone * 1.3, hood: false }); wall(S, e, { y: foot, v: -0.15, d: 0.7, tone, w: 1.4, h: 0.62, top: () => y - 0.35, hole: (u, k) => hole(u, k - foot) });
  }
}
// A statue on a block, and how much time has left of it: 'whole', 'headless' or only the block with its wax
export function statue(c, S, kind, x, z, y, yaw, { k = 1, plinth = 1.1, wide = 1.7, tone = 0.6 } = {}) {
  S.part('plinth', () => { S.block(x, y + 0.14, z, wide + 0.3, 0.28, wide + 0.3, yaw, tone * 0.9); S.block(x, y + plinth / 2 + 0.1, z, wide, plinth - 0.2, wide, yaw, tone); S.block(x, y + plinth, z, wide + 0.24, 0.2, wide + 0.24, yaw, tone * 1.15); }); if (kind) c.put(kind, x, z, yaw, k, y + plinth + 0.08 - c.base); S.solid(x, z, wide * 0.6, wide * 0.6, yaw, { y, h: 3 });
}
