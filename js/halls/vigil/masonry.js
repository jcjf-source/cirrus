// The stone of the Vigil: what the approved grey masses become once they are cut and laid. Every function takes q, one part of the level
// (S its stone, X its wax, M its metal and oak, c the hall), and world coordinates. See docs/BUILDING_LEVELS.md for what rests on what.
import { T, TAU } from '../../gfx.js';
import { arch, bars, broken, jambs, pier, rib, rise, tracery, wall, within } from '../gothic.js';
import { boulder, cut, turned } from '../stone.js';
import { flyer, spire } from '../choir-kit.js';
import { cluster, drip, fall, heaps, mantle, shelfOf, taper } from './candles.js';

const { sin, cos, PI, abs, max, min, hypot, atan2, round, sqrt } = Math;
export const SIDES = [-1, 1], turn = (angle) => (-angle * PI) / 180;
export const LIME = 0.6, DARK = 0.4;

// The radius that makes a pointed arch w wide rise by so much
export const steep = (w, up) => max(0.66, min(1.6, (up / w) ** 2 + 0.25));
// an edge between two places on the plan that faces the side of `n` (outwards)
// (n says which side is the outside; the wall itself is square to the line, also at a corner)
export const line = (c, a, b, n, y) => { const t = [b.x - a.x, b.y - a.y], l = hypot(...t), s = t[1] * n.x - t[0] * n.y > 0 ? 1 : -1; return c.edge([a.x, a.y], [b.x, b.y], [(-t[1] * s) / l, (t[0] * s) / l], { y }); };

// A pier of many shafts, with what wax the candles on it have let down. mouth: a direction [x, z] in which its candles stand
// A pier is put together from drums. Joints show between them, one drum in the middle is moulded, and soot has gone up from its foot
function banded(S, x, z, y, h, r, yaw, tone, snapped) {
  if (!S.fit) S.part('pier', () => { const n = Math.max(2, round((h - r * 2) / 2.3)); for (let i = 1; i < n; i++) { const Y = y + r * 0.8 + ((h - r * 2) * i) / n; if (i === round(n * 0.55) && !snapped) { S.add(turned([[r * 0.9, 0], [r * 1.2, 0.03], [r * 1.34, 0.1], [r * 1.34, 0.19], [r * 1.2, 0.25], [r * 0.9, 0.29]], 16), [x, Y - 0.14, z], { tone: tone * 1.22 }); continue; } S.add(turned([[r * 0.9, 0], [r * 1.202, 0.004], [r * 1.202, 0.022], [r * 0.9, 0.026]], 16), [x + S.R(-0.02, 0.02), Y, z + S.R(-0.02, 0.02)], { tone: tone * S.R(0.5, 0.8) }); } });
  void yaw;
}
export function column(q, x, z, y, w, h, yaw, { tone = LIME, n = 8, mouth, wax = 0.7, foot = true, snapped = false } = {}) {
  const { S, X } = q, R = X.R, r = (w + 0.3) / 3, { solid } = S; S.solid = () => {}; pier(S, x, z, { y, h, r, n, yaw, tone, snapped, capital: !snapped, base: foot }); S.solid = solid; // the plan already keeps the hero out of it
  banded(S, x, z, y, h, r, yaw, tone, snapped);
  if (!snapped && R() < wax * (q.c.sparse ?? 1)) mantle(q, x, y + h, z, r, yaw, { drop: min(h * 0.4, R(1.1, 2.6)), face: R(-0.7, 0.7), half: R(1.5, 2.9) });
  if (snapped && R() < wax) for (let i = 0; i < 3; i++) taper(q, x + R(-0.3, 0.3) * r, y + h * 0.97 + r * 0.2, z + R(-0.3, 0.3) * r, 0.09, R(0.4, 0.8), { halo: !i });
  if (!mouth) return;
  // on the step of its base, and in front of it
  const l = hypot(...mouth), m = mouth.map((v) => v / l), a = atan2(m[0], m[1]); cluster(q, x + m[0] * r * 1.75, y, z + m[1] * r * 1.75, { r: r * 1.15, n: 6 + (R(4) | 0), k: R(0.6, 0.95), deep: 0.6, yaw: a, spill: r * 1.5 });
  const near = Math.round((a - yaw) / (PI / 2)) * (PI / 2) + yaw, g = [sin(near), cos(near)];
  for (const s of SIDES) if (R() < 0.7) { const u = s * r * 1.1; taper(q, x + g[0] * r * 1.2 + g[1] * u, y + r * 0.62, z + g[1] * r * 1.2 - g[0] * u, R(0.07, 0.11), R(0.3, 0.9), { halo: true }); }
}

// A pointed arch between two piers, and what is left of the wall that it carried
export function between(q, a, b, y, top, w = 0.9, { whole = [1, 1], crest = 0.6, lace = 0, tone = LIME } = {}) {
  const { S, c } = q, L = hypot(b.x - a.x, b.y - a.y), t = [(b.x - a.x) / L, (b.y - a.y) / L], n = t[0] > 0.02 || (abs(t[0]) <= 0.02 && t[1] < 0) ? { x: t[1], y: -t[0] } : { x: -t[1], y: t[0] };
  const e = line(c, a, b, n, y), orders = L > 5 ? 3 : 2, th = min(0.3, w * 0.3), o = { y, w: L - 2 * th * orders, spring: 0, t: th, orders, deep: w + 0.15, back: 0.14, tone, piece: 0.7, whole }; o.q = steep(o.w, top - y - orders * th);
  if (o.w < 0.8) return; S.part('impost', () => { for (const p of [a, b]) S.block(p.x, y - 0.08, p.y, 2 * th * orders + 0.3, 0.3, w + 0.3, e.yaw, tone * 1.1, { b: 0.05 }); }); arch(S, e, o);
  const sound = whole[0] === 1 && whole[1] === 1, up = rise(o.w, o.q) + orders * th; if (!sound) return;
  if (crest) { const low = broken(-0.5, crest, a.x * 3 + b.y, 1.3), out = within(o.w, y, o.q, orders * th - 0.05); wall(S, e, { from: -L / 2 + 0.05, to: L / 2 - 0.05, y, top: (u) => y + up * (0.72 + 0.28 * (1 - abs(2 * u) / L)) + low(u) + 0.25, d: w * 0.82, w: 0.95, h: 0.46, tone: tone * 0.86, hole: out, rough: 0.6 }); }
}

// Coursed stone for a block too large to be one stone: a tower, a parapet, the back of a niche
export function masonry(q, x, y, z, w, h, d, yaw = 0, tone = DARK, { row = 0.62, long = 1.3 } = {}) {
  const { S } = q, n = max(1, round(h / row)), k = h / n, at = (u, v) => [x + cos(yaw) * u + sin(yaw) * v, z - sin(yaw) * u + cos(yaw) * v];
  for (let i = 0; i < n; i++) {
    const m = max(1, round(w / long)), g = d > 1.7 ? 2 : 1, off = i % 2 ? 0.5 : 0;
    for (let j = 0; j < m + (off ? 1 : 0); j++) { const u0 = max(0, (j - off) / m), u1 = min(1, (j + 1 - off) / m); for (let v = 0; v < g; v++) { const [p, l] = at(((u0 + u1) / 2 - 0.5) * w, ((v + 0.5) / g - 0.5) * d); S.block(p, y + (i + 0.5) * k, l, (u1 - u0) * w - 0.014, k - 0.014, d / g - 0.012 + S.R(-0.02, 0.02), yaw, tone * S.R(0.86, 1.13), { b: 0.035 }); } }
  }
}

// A wall behind a room: courses between half piers, a blind arch or a window with the night behind it in every bay, a sill that is
// full of candles, and a broken top. skip(u): bays that something else stands before
export function backing(q, e, { h = 8, bay = 6.2, tone = 0.46, skip = () => false, dark = false } = {}) {
  const { S, X } = q, y = e.y, v = 0.95, n = max(1, round((e.L - 0.8) / bay)), L = (e.L - 0.8) / n, top = broken(-0.2 * h, 0.12 * h, e.x + e.z * 3, 1.9), sill = 1.25, holes = [];
  for (let i = 0; i < n; i++) {
    const u = -e.L / 2 + 0.4 + (i + 0.5) * L, w = min(3.1, L * 0.52), o = { u, y: y + sill, w, spring: h * 0.36, q: 0.88, orders: 2, t: 0.24, back: 0.13, tone: tone * 1.32, piece: 0.6 }, window = (i + round(e.x)) % 2 === 0 && h > 6;
    if (L < 3.4) continue; const inside = within(w, o.spring, o.q, 0.4); holes.push([u, inside, window]);
    arch(S, e, { ...o, v: 0.62, deep: 0.85 }); jambs(S, e, { ...o, v: 0.62, deep: 0.85 });
    if (window) tracery(S, e, { ...o, v: 0.85, bar: 0.17, gone: S.R() * 0.6, tone: tone * 1.45 }); else { const [a, b] = e.at(u, 1.25), up = o.spring + rise(w, o.q) + 0.3; masonry(q, a, y + sill, b, w + 0.5, up, 0.5, e.yaw, tone * 0.62, { row: 0.55, long: 0.95 }); if (!skip(u)) shelfOf(q, (s, t) => e.at(u + s, t), y + sill, [-e.n[0], -e.n[1]], w * 0.86, { v: 0.62, each: 0.62, k: 1.1, drop: 1.1, light: dark ? 0 : 1.1 }); }
  }
  const hole = (u, Y) => Y > y + sill - 0.15 && holes.some(([m, f]) => f(u - m, Y - y - sill));
  S.part('wall', () => wall(S, e, { from: -e.L / 2, to: e.L / 2, y: y - 0.02, top: (u) => y + h + top(u), v: v + 0.1, d: 1.05, w: 1.35, h: 0.6, tone, hole }));
  for (const [Y, H, D, k] of [[0, 0.42, 1.5, 1.05], [sill - 0.2, 0.2, 1.42, 1.3]]) S.along(e, v - 0.1, y + Y, H, D, { tone: tone * k, piece: 1.9 });
  for (let i = 0; i <= n; i++) { const [x, z] = e.at(-e.L / 2 + 0.4 + i * L, 0.42); if (!q.c.once(x, z, 2.4)) continue; const H = h * (0.78 + 0.2 * abs(sin(i * 7.3 + e.x))); pier(S, x, z, { y, h: H, r: 0.36, n: 6, yaw: e.yaw, tone: tone * 1.24, snapped: i % 4 === 3, capital: i % 4 !== 3 }); if (i % 4 !== 3 && X.R() < 0.7) mantle(q, x, y + H, z, 0.36, e.yaw, { drop: X.R(1, 2.4), face: atan2(-e.n[0], -e.n[1]), half: 1.7, stubs: 2 }); }
}

// A low parapet, pierced with small pointed arches, with candles and wax on it. It stays under the knee's height that the plan asks for.
let pierced;
function panel() {
  if (pierced) return pierced; const s = new T.Shape(), W = 1.2, h = 0.34; s.moveTo(-W / 2, 0); s.lineTo(W / 2, 0); s.lineTo(W / 2, h); s.lineTo(-W / 2, h); s.closePath();
  for (let i = 0; i < 3; i++) { const p = new T.Path(), u = (i - 1) * 0.4, w = 0.13; p.moveTo(u - w, 0.03); p.lineTo(u - w, 0.16); p.quadraticCurveTo(u - w, 0.25, u, 0.31); p.quadraticCurveTo(u + w, 0.25, u + w, 0.16); p.lineTo(u + w, 0.03); p.closePath(); s.holes.push(p); }
  return (pierced = new T.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: false, curveSegments: 2 }).translate(0, 0, -0.1));
}
export function parapet(q, e, { v = 0.16, wax = 0.5, gone = 0.12, posts = 5.4, tone = 0.56, y = e.y } = {}) {
  const { S, X, c } = q, R = X.R, n = max(1, round(e.L / 1.28)), l = e.L / n, m = max(1, round(e.L / posts)); if (e.L < 0.5) return;
  S.along(e, v, y - 0.04, 0.16, 0.52, { tone: tone * 0.9, piece: 1.9 });
  let run = 0; for (let i = 0; i < n; i++) {
    const u = (i + 0.5) * l - e.L / 2, [x, z] = e.at(u, v); if (R() < gone && i && i < n - 1) { S.block(x, y + 0.2, z, l * R(0.3, 0.7), R(0.15, 0.3), 0.34, e.yaw + R(-0.3, 0.3), tone, { b: 0.05, roll: R(-0.12, 0.12) }); continue; }
    S.add(l === 1.2 ? panel() : panel().clone().scale(l / 1.2, 1, 1), [x, y + 0.1, z], { r: [0, e.yaw, 0], tone: tone * 1.1, jit: 0.08, size: 2.4 }); S.block(x, y + 0.5, z, l - 0.012, 0.13, 0.42, e.yaw, tone * R(1.05, 1.25), { b: 0.035 });
    const many = q.melts ? heaps(x, z) : 0; if (q.melts ? many > 0.56 && R() < wax * 1.6 : q.group ? sin(e.x * 3 + e.z + i * 0.9) > 0.25 && R() < wax * 1.7 : R() < wax) { run = R() < 0.7 ? wax : 0; const count = 1 + (R(4) | 0) + (q.group ? 1 : 0), big = q.melts ? 0.9 + 1.6 * (many - 0.5) : 1; for (let j = 0; j < count; j++) { const [a, b] = e.at(u + ((j + 0.5) / count - 0.5) * l * 0.85, v + R(-0.09, 0.09)); taper(q, a, y + 0.55, b, R(0.045, 0.09) * big ** 0.6, R(0.1, 0.42) * big ** 1.5, { lit: R() < 0.8, halo: !j }); }
      if (R() < 0.7) { const s = R() < 0.62 ? -1 : 1, [a, b] = e.at(u, v + s * 0.2); if (q.melts && many > 0.66) fall(q, a, y + 0.57, b, [e.n[0] * s, e.n[1] * s], l * 1.1, { drop: s < 0 ? 0.56 : R(0.9, 2.4), deep: 0.3 }); else if (!q.melts || R() < 0.5) drip(q, a, y + 0.57, b, [e.n[0] * s, e.n[1] * s], l * R(0.6, 0.95), { drop: s < 0 ? 0.52 : R(0.6, 1.5), out: 0.05, deep: 0.3 }); }
      if (R() < 0.34) { const [a, b] = e.at(u, 0); q.pools.push([a - e.n[0] * 0.5, y + 0.9, b - e.n[1] * 0.5]); c.w.lamps.push([a - e.n[0] * 0.2, y + 0.9, b - e.n[1] * 0.2, 0.62, y, 0xffb768, 3.6]); } }
  }
  void run; for (let i = 0; i <= m; i++) { const [x, z] = e.at((i / m - 0.5) * e.L, v); if (!c.once(x, z, 1.1)) continue; post(q, x, z, y, 0.95, 0.5, e.yaw, { tone, candles: (q.melts ? heaps(x, z) > 0.52 : R() < 0.55) ? 3 : 0 }); }
}
// a square post with a sunk panel on each side, and a cap that a few candles stand on
export function post(q, x, z, y, h, w, yaw, { tone = 0.56, candles = 3, k = 1 } = {}) {
  const { S, X } = q, R = X.R; S.post(x, z, { y, h, w, yaw, tone }); if (!candles) return;
  mount(q, x, y + h, z, w * 0.42, candles, k); const a = yaw + (R() < 0.5 ? 0 : PI); drip(q, x + sin(a) * w * 0.55, y + h, z + cos(a) * w * 0.55, [sin(a), cos(a)], w * 0.95, { drop: h * 0.75, out: 0.05, deep: 0.25 });
}
const mount = (q, x, y, z, r, n, k) => { const R = q.X.R; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + R(0.6), d = n > 1 ? r * R(0.35, 0.9) : 0; taper(q, x + cos(a) * d, y, z + sin(a) * d, R(0.05, 0.09) * k, R(0.2, 0.6) * k, { halo: !i }); } };

// What is left of an aisle's outer wall: a tall pier with its strut, and the arch to the next one. The places come from the grey level
export function bays(q, P, { y, h, w, snappedAt, archAt, south, hang }) {
  const { S, X, c } = q, R = X.R, H = h * 0.62, up = h * 0.38;
  P.forEach((p, i) => {
    if (!p) return; const yaw = atan2(-p.n.x, -p.n.y), out = [p.n.x, p.n.y], short = snappedAt(i, p), r = (w + 0.3) / 3;
    pier(S, p.x, p.y, { y, h: short ? h * (0.28 + 0.4 * short) : H, r, n: 8, yaw, tone: 0.54, snapped: !!short, capital: !short });
    banded(S, p.x, p.y, y, short ? h * 0.2 : H, r, yaw, 0.54, !!short);
    if (!short) { const n = [-out[0], -out[1]]; if (R() < 0.68) mantle(q, p.x, y + H, p.y, r, yaw, { drop: R(1, 2.5), face: yaw + R(-0.6, 0.6), half: R(1.6, 2.7) }); if (R() < 0.55) taper(q, p.x + n[0] * r * 1.24, y + H, p.y + n[1] * r * 1.24, 0.09, R(0.3, 0.6), { halo: true }); }
    // a shelf half way up, for a cluster of candles
    if (!south && R() < 0.72) { const n = [-out[0], -out[1]], Y = y + R(1.7, 2.7), d = r * 1.35; S.part('corbel', () => { for (const [a, b, l] of [[0, 0.16, 1], [-0.2, 0.2, 0.72], [-0.38, 0.18, 0.44]]) S.block(p.x + n[0] * (d - 0.1 + (l - 1) * 0.25), Y + a - b / 2, p.y + n[1] * (d - 0.1 + (l - 1) * 0.25), r * 2.2 * l, b, 0.9 * l, yaw, 0.62, { b: 0.04 }); }); cluster(q, p.x + n[0] * (d + 0.06), Y, p.y + n[1] * (d + 0.06), { r: r * 0.72, n: 5, k: 0.7, deep: 0.45, yaw, light: 0.9, heap: 0.1 }); drip(q, p.x + n[0] * (d + 0.34), Y, p.y + n[1] * (d + 0.34), n, r * 1.8, { drop: 1.3, near: true }); }
    if (!short && !south && h >= 9 && p.strut) { const reach = 5.4, a = [p.x + out[0] * reach, p.y + out[1] * reach]; spire(S, ...a, { y0: y - 13, top: y + h * 0.66, w: 1.5, yaw, tone: 0.4, snapped: p.strut > 0.4 }); flyer(S, [a[0], y + h * 0.52, a[1]], [p.x + out[0] * r, y + H * 0.93 + 0.2, p.y + out[1] * r], { w: 0.8, d: 0.7, tone: 0.44, back: 1.2 }); boulder(S, [a[0], y - 14.4, a[1]], [2.6, 3.8, 2.6], round(abs(a[0] * 3 + a[1])) + 3, [0.36, 0.37, 0.41], { detail: 4 }); }
    const n = P[i + 1]; if (!n) return; const L = hypot(n.x - p.x, n.y - p.y); if (L < 2.2) return;
    const [left, right] = archAt(i, p, n, short); if (!left && !right) return;
    const o = { x: p.n.x + n.n.x, y: p.n.y + n.n.y }, e = line(c, p, n, { x: o.x / hypot(o.x, o.y), y: o.y / hypot(o.x, o.y) }, y), flip = hypot(e.a[0] - p.x, e.a[1] - p.y) > 0.1, th = 0.3, orders = 3, arc = { y: y + H, w: L - 2 * th * orders, spring: 0, t: th, orders, deep: 1.25, back: 0.17, piece: 0.8, tone: 0.56, whole: flip ? [right, left] : [left, right] };
    if (arc.w < 1) return; arc.q = steep(arc.w, up - 0.3); arch(S, e, arc); if (left < 1 || right < 1) return;
    const crown = rise(arc.w, arc.q) + orders * th; if (h >= 9 && !south) { const over = broken(0.2, h * 0.32, p.x * 3 + n.y, 1.8), ins = within(arc.w, y + H, arc.q, orders * th - 0.05); wall(S, e, { y: y + H, top: (u) => y + H + crown * (0.86 + 0.2 * (1 - abs(2 * u) / L)) + over(u), d: 0.95, w: 1.3, h: 0.58, tone: 0.45, hole: ins, rough: 0.8 }); }
    if (hang) hang(e.x, y + H - 0.9, e.z, y + H + crown - orders * th);
  });
}

// Ribs over a way. a and b are the feet of its shafts
export function ribbed(q, a, b, y, h, { left = true, right = true } = {}) {
  const { S, X } = q, yaw = atan2(b.x - a.x, b.y - a.y), H = h * 0.55, r = 0.42;
  for (const [p, ok] of [[a, left], [b, right]]) { pier(S, p.x, p.y, { y, h: ok ? H : h * 0.33, r, n: 6, yaw, tone: 0.54, snapped: !ok, capital: ok }); if (ok && X.R() < 0.6) { const s = p === a ? 1 : -1, n = [sin(yaw) * s, cos(yaw) * s]; mantle(q, p.x, y + H, p.y, r, yaw, { drop: X.R(0.8, 1.6), face: atan2(n[0], n[1]), half: 1.9, stubs: 2 }); } }
  const A = [a.x, y + H - 0.05, a.y], B = [b.x, y + H - 0.05, b.y], o = { peak: y + h, w: 0.52, d: 0.62, q: 0.74, n: 16, tone: 0.58 };
  if (left && right) rib(S, A, B, o); else rib(S, A, B, { ...o, from: left ? 0 : 0.72, to: left ? 0.36 : 1, stub: true });
}

// Two towers and an arch across a way
export function gateway(q, a, b, y, { h, w }) {
  const { S, X, c } = q, yaw = atan2(-(b.y - a.y), b.x - a.x), L = hypot(b.x - a.x, b.y - a.y), n = { x: sin(yaw), y: cos(yaw) }, e = line(c, a, b, n, y), H = h * 0.42;
  for (const p of [a, b]) { spire(S, p.x, p.y, { y0: y - 7, top: y + h * 0.82, w: w * 0.86, yaw, tone: 0.5, tall: w * 2 }); for (const s of SIDES) { cluster(q, p.x + n.x * s * w * 0.62, y, p.y + n.y * s * w * 0.62, { r: 0.24, n: 4, k: 0.7, yaw, floor: 0 }); } }
  const o = { y, w: L - w * 0.86 - 1.2, spring: H, orders: 4, t: 0.3, deep: 1.7, back: 0.16, tone: 0.6 }; o.q = steep(o.w, h * 0.3); arch(S, e, o); jambs(S, e, { ...o, orders: 2, t: 0.6 });
  const top = y + H + rise(o.w, o.q) + 1.5; wall(S, e, { from: -L / 2, to: L / 2, y: y + H, top: () => top + 0.3, hole: within(o.w, y + H, o.q, 1.1), d: 1.3, w: 1.2, h: 0.55, tone: 0.46 });
  S.along(e, 0, top + 0.1, 0.34, 1.9, { L, tone: 0.62, piece: 1.6 }); const m = 5; for (let i = 0; i < m; i++) { const [x, z] = e.at(((i + 0.5) / m - 0.5) * (L - w)); post(q, x, z, top + 0.42, 0.9, 0.42, e.yaw, { candles: 2 }); }
  for (const s of SIDES) { const [x, z] = e.at(0, s * 0.95); drip(q, x, top + 0.44, z, [e.n[0] * s, e.n[1] * s], L * 0.55, { drop: 2.6, each: 0.34 }); } void X;
}

// Statues stand in gabled houses of their own, 6.5 m tall: two pairs of shafts, a hollow back, a steep gable with leaves up its edges
export function tabernacle(q, x, z, y, yaw, { k = 1, w = 3, h = 6.5, lit = true } = {}) {
  const { S, c } = q, at = (u, v) => [x + cos(yaw) * u + sin(yaw) * v, z - sin(yaw) * u + cos(yaw) * v], box = (u, Y, v, W, H, D, t = 0.6, more) => S.block(...((p) => [p[0], y + Y + H / 2, p[1]])(at(u, v)), W, H, D, yaw, t, { b: 0.035, ...more });
  const plinth = 1.2, spring = h * 0.5, e = c.edge(at(-w / 2, 0.42), at(w / 2, 0.42), [sin(yaw), cos(yaw)], { y }), inner = w - 1.24;
  S.part('niche', () => {
    box(0, 0, 0, w, 0.24, 1.8, 0.52); box(0, 0.24, 0, w - 0.2, plinth - 0.46, 1.6, 0.56); box(0, plinth - 0.22, 0, w + 0.06, 0.22, 1.86, 0.7);
    for (let i = 0; i < 4; i++) { const u = (i - 1.5) * (w - 0.5) / 4; box(u, 0.34, 0.8, (w - 0.9) / 4, 0.56, 0.05, 0.4); for (const s of SIDES) box(u + s * 0.11, 0.34, 0.84, 0.05, 0.5, 0.05, 0.72); }
    masonry(q, ...((p) => [p[0], y + plinth, p[1]])(at(0, -0.68)), w - 0.3, h * 0.62, 0.42, yaw, 0.24, { row: 0.5, long: 0.8 });
    for (const s of SIDES) { masonry(q, ...((p) => [p[0], y + plinth, p[1]])(at(s * (w / 2 - 0.36), -0.12)), 0.5, spring - plinth, 0.95, yaw, 0.52, { row: 0.5 }); for (const [a, r] of [[0, 0.13], [0.24, 0.09]]) { const p = at(s * (w / 2 - 0.3 - a), 0.62 - a * 0.7); S.add(new T.CylinderGeometry(r, r, spring - plinth, 8), [p[0], y + (spring + plinth) / 2, p[1]], { tone: 0.72 }); S.add(turned([[r * 1.8, 0], [r * 1.4, 0.1], [r, 0.18]], 8), [p[0], y + plinth, p[1]], { tone: 0.72 }); } box(s * (w / 2 - 0.36), spring - 0.12, 0, 0.84, 0.26, 1.7, 0.74); }
    // pinnacles over the shafts
    for (const s of SIDES) { box(s * (w / 2 - 0.3), spring + 0.14, 0.3, 0.52, 1.1, 0.52, 0.58); const p = at(s * (w / 2 - 0.3), 0.3); S.add(new T.CylinderGeometry(0.03, 0.4, 1.7, 4).rotateY(PI / 4), [p[0], y + spring + 2.08, p[1]], { r: [0, yaw, 0], tone: 0.62 }); for (let i = 0; i < 4; i++) for (const d of SIDES) box(s * (w / 2 - 0.3) + d * (0.26 - i * 0.055), spring + 1.35 + i * 0.36, 0.3, 0.12, 0.15, 0.14, 0.76); }
  });
  const o = { y, w: inner, spring, q: 0.8, orders: 2, t: 0.2, deep: 1.0, back: 0.14, tone: 0.68, piece: 0.42 }; arch(S, e, o);
  const top = spring + rise(inner, 0.8) + 0.3, peak = h, half = w / 2 - 0.55;
  S.part('gable', () => {
    wall(S, e, { from: -half - 0.3, to: half + 0.3, y: y + spring, top: (u) => y + peak + 0.1 - (abs(u) / (half + 0.3)) * (peak - spring - 0.6), hole: within(inner, y + spring, 0.8, 0.34), d: 0.62, w: 0.62, h: 0.32, tone: 0.55 });
    const a = atan2(peak - spring - 0.5, half + 0.35), l = hypot(half + 0.35, peak - spring - 0.5); for (const s of SIDES) { const p = at((s * (half + 0.35)) / 2, 0.42); S.block(p[0], y + (peak + spring + 0.72) / 2, p[1], l + 0.2, 0.2, 0.92, yaw, 0.76, { roll: -s * a, b: 0.05 }); for (let i = 0; i < 6; i++) { const f = (i + 0.6) / 6.4, m = at(s * (half + 0.35) * (1 - f), 0.55); S.block(m[0], y + spring + 0.72 + (peak - spring - 0.5) * f, m[1], 0.2, 0.26, 0.26, yaw + 0.5, 0.8, { roll: s * 0.6, b: 0.07 }); } }
    const m = at(0, 0.42); S.add(turned([[0.12, 0], [0.09, 0.2], [0.26, 0.34], [0.12, 0.48], [0.06, 0.6], [0.17, 0.74], [0, 1.0]], 8), [m[0], y + peak + 0.1, m[1]], { tone: 0.8 });
    bars(S, e, Array.from({ length: 13 }, (_, i) => [cos((i / 12) * TAU) * 0.3, top + 0.42 + sin((i / 12) * TAU) * 0.3]), { y, w: 0.09, d: 0.2, v: -0.36, tone: 0.8 });
  });
  void k; void lit; return { at, plinth: y + plinth, inner };
}

// The front of a church that is gone: a door, a rose, lancets, a gable of which one side has come down
export function ruinFront(q, x, z, y, w, h, yaw, fall) {
  const { S, c } = q, at = (u, v = 0) => [x + cos(yaw) * u + sin(yaw) * v, z - sin(yaw) * u + cos(yaw) * v], e = c.edge(at(-w / 2), at(w / 2), [sin(yaw), cos(yaw)], { y }), F = w * 0.16, ry = h * 0.62, side = e.at(1)[0] * cos(yaw) - e.at(1)[1] * sin(yaw) > e.x * cos(yaw) - e.z * sin(yaw) ? 1 : -1;
  const door = within(w * 0.2, h * 0.2, 0.85, 0.3), lance = within(w * 0.09, h * 0.24, 1, 0.2), low = broken(-h * 0.13, h * 0.04, x + z * 3, 2.6);
  const hole = (u, Y) => hypot(u, Y - ry) < F || (Y > -1 && door(u, Y)) || SIDES.some((s) => Y > h * 0.2 && lance(u - s * w * 0.31, Y - h * 0.2));
  S.part('adrift', () => { boulder(S, [x, y - w * 0.36 - 9, z], [w * 0.6, w * 0.4, 7.5], round(abs(x + z)) + 9, [0.3, 0.31, 0.35], { detail: 6 }); S.block(x, y - 8.7, z, w + 2, 1.4, 4.6, yaw, 0.36, { b: 0.15 }); });
  wall(S, e, { y: y - 8.2, top: (u) => { const s = u * side * fall, a = abs(u) / (w / 2); return y + h * (1.1 - 0.42 * a) * (s > 0 ? 1 - 0.55 * a : 1) + low(u); }, hole: (u, Y) => hole(u, Y - y), h: 1.0, w: 2.1, d: 1.9, tone: 0.4, rough: 1.6 });
  const o = { tone: 0.56, piece: 1.1, v: -0.2 }; arch(S, e, { ...o, y, w: w * 0.2, spring: h * 0.2, q: 0.85, orders: 3, t: 0.42, deep: 2.6 }); jambs(S, e, { ...o, y, w: w * 0.2, spring: h * 0.2, orders: 3, t: 0.42, deep: 2.6 });
  for (const s of SIDES) { if (s * side * fall > 0) continue; const l = { ...o, u: s * w * 0.31, y: y + h * 0.2, w: w * 0.09, spring: h * 0.24, q: 1, orders: 2, t: 0.3, deep: 2.2 }; arch(S, e, l); }
  const ring = (r, n = 28) => Array.from({ length: n + 1 }, (_, i) => [cos((i / n) * TAU) * r, ry + sin((i / n) * TAU) * r]); for (const [r, t, d] of [[F * 1.02, 0.7, 2.6], [F * 0.7, 0.26, 0.7], [F * 0.27, 0.3, 0.8]]) bars(S, e, ring(r), { y, w: t, d, tone: 0.58 });
  for (let i = 0; i < 12; i++) if (abs(sin(i * 7.7 + x)) > 0.26) { const a = (i / 12) * TAU; bars(S, e, [[cos(a) * F * 0.27, ry + sin(a) * F * 0.27], [cos(a) * F, ry + sin(a) * F]], { y, w: 0.3, d: 0.6, tone: 0.6 }); }
  for (const u of [-0.5, -0.19, 0.19, 0.5]) { const s = u * side * fall > 0, [a, b] = e.at(u * w, 0.2); spire(S, a, b, { y0: y - 8.2, top: y + h * (s ? 0.42 : abs(u) < 0.3 ? 0.98 : 0.8), w: 2.2, yaw, tone: 0.42, snapped: s }); }
}

// A tower that still stands far out, with lit windows
export function farTower(q, x, z, base, top, w, yaw, seed, belfry = true) { // belfry: open at the top, unless something else is built there
  const { S, c } = q, at = (u, v) => [x + cos(yaw) * u + sin(yaw) * v, z - sin(yaw) * u + cos(yaw) * v], slit = within(w * 0.13, w * 0.24, 1), bell = within(w * 0.24, w * 0.4, 1), crown = top - w * 1.02, pale = [0.47, 0.51, 0.6], low = broken(-w * 0.26, w * 0.14, seed, w * 0.17), tone = [0.33, 0.35, 0.41];
  const rows = []; for (let Y = base + w * 0.7, i = 0; Y < crown - w * 0.5; Y += w * 0.72, i++) for (const u of i % 2 ? [-0.2, 0.2] : [0]) rows.push([u * w, Y, i]); // and over them the open arches where its bells hung
  for (let f = 0; f < 4; f++) {
    const a = yaw + (f * PI) / 2, m = [x + sin(a) * w * 0.5, z + cos(a) * w * 0.5], t = [cos(a), -sin(a)], e = c.edge([m[0] - t[0] * w * 0.5, m[1] - t[1] * w * 0.5], [m[0] + t[0] * w * 0.5, m[1] + t[1] * w * 0.5], [sin(a), cos(a)], { y: base });
    if (cos(a) < -0.5) continue; wall(S, e, { y: base, top: (u) => top + low(u), h: 1.25, w: 2.4, d: 1.3, tone, hole: (u, Y) => rows.some(([p, l]) => Y > l && slit(u - p, Y - l)) || (belfry && Y > crown && (bell(u - w * 0.2, Y - crown) || bell(u + w * 0.2, Y - crown))) });
    if (belfry) for (const s of SIDES) { arch(S, e, { u: s * w * 0.2, y: crown, w: w * 0.24, spring: w * 0.4, q: 1, orders: 2, t: 0.5, deep: 2, piece: 1.4, tone: pale }); const g = e.at(s * w * 0.2, 0.2); S.block(g[0], crown + w * 0.27 - 0.7, g[1], 0.5, w * 0.54 + 1.4, 0.6, e.yaw, pale, { b: 0.1 }); } for (const Y of [crown - w * 0.1, crown - w * 1.1, base + (crown - base) * 0.4]) if (Y > base + 4) S.along(e, 0.3, Y, 0.8, 1.9, { L: w, tone: pale, piece: 3 });
    for (const [p, l, i] of rows) { arch(S, e, { u: p, y: l, w: w * 0.13, spring: w * 0.24, q: 1, orders: 1, t: 0.4, deep: 1.9, piece: 1.2, tone: 0.48 }); if ((i + f + seed) % 2 === 0) { const g = e.at(p, 0.7); S.block(g[0], l + w * 0.17, g[1], w * 0.14, w * 0.34, 0.1, e.yaw, [0.2, 0.1, 0.035], { glow: true }); for (const b of [-0.3, 0, 0.3]) { const o = e.at(p + b * w * 0.13, 0.62); S.block(o[0], l + w * 0.17, o[1], 0.16, w * 0.34, 0.2, e.yaw, 0.2); } c.w.halos.push([...((o) => [o[0], l + w * 0.18, o[1]])(e.at(p, 1.5)), w * 0.13, 0x9a5a26]); } }
  }
  for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) spire(S, ...at((u * w) / 2, (v * w) / 2), { y0: base, top: base + (top - base) * (0.9 + 0.1 * abs(sin(seed + u * 3 + v))), w: w * 0.2, yaw, tone: pale, tall: w * 0.75, snapped: u * v > 0 && seed % 2 === 0 });
  S.part('adrift', () => { S.block(x, base - 0.45, z, w + 3, 1, w + 3, yaw, 0.32, { b: 0.15 }); boulder(S, [x, base - w * 0.55, z], [w * 0.95, w * 0.7, w * 0.95], seed + 5, [0.27, 0.285, 0.32], { detail: 6 }); });
}
// A church without its roof
export function farNave(q, x, z, base, top, w, L, yaw, seed) {
  const { S, c } = q, at = (u, v) => [x + cos(yaw) * u + sin(yaw) * v, z - sin(yaw) * u + cos(yaw) * v], n = max(3, round(L / 9)), tone = [0.33, 0.35, 0.41], tops = {}, P = (i, s) => at((i / n - 0.5) * L, (s * w) / 2);
  for (const s of SIDES) { const e = c.edge(P(0, s), P(n, s), [-sin(yaw) * s, -cos(yaw) * s], { y: base }), low = broken(-9, 0.5, seed + s, 5), turned_ = hypot(e.a[0] - P(0, s)[0], e.a[1] - P(0, s)[1]) > 1, g = within((L / n) * 0.36, 7, 0.95); const near = (u) => { const k = L / n, m = (((u + L / 2) % k) + k) % k; return m - k / 2; }; tops[s] = (i) => { const u = (turned_ ? n - i : i) * (L / n) - L / 2; return min(low(u - 0.8), low(u), low(u + 0.8)); }; wall(S, e, { y: base, top: (u) => top + low(u), h: 1.3, w: 2.5, d: 1.5, tone, hole: (u, Y) => Y > top - 14 && g(near(u), Y - top + 14) }); for (let i = 0; i <= n; i++) { const [a, b] = e.at(-L / 2 + (i * L) / n, 1.6); spire(S, a, b, { y0: base, top: top - 5 - 5 * abs(sin(i * 5 + seed)), w: 1.9, yaw, tone, snapped: (i + seed) % 3 === 0 }); } }
  for (let i = 0; i <= n; i++) if (abs(sin(i * 3.1 + seed)) > 0.35 && SIDES.every((s) => tops[s](i) > -2.4)) { const [a, b] = [P(i, -1), P(i, 1)]; rib(S, [a[0], top - 3, a[1]], [b[0], top - 3, b[1]], { peak: top + w * 0.42, w: 1, d: 1.2, tone }); }
  S.part('adrift', () => { S.block(x, base - 0.45, z, L + 5, 1, w + 5, yaw, 0.32, { b: 0.15 }); for (const k of [-0.3, 0.3]) { const [a, b] = at(k * L, 0); boulder(S, [a, base - w * 0.4, b], [L * 0.36, w * 0.62, w * 0.8], seed + round(k * 10) + 20, [0.27, 0.285, 0.32], { detail: 6 }); } });
}
// Two storeys of arches that once brought water, or people
export function viaduct(q, a, b, top, base, broke) {
  const { S, c } = q, L = hypot(b.x - a.x, b.y - a.y), n = max(1, round(L / 15)), t = { x: (b.x - a.x) / L, y: (b.y - a.y) / L }, out = t.x > 0 ? { x: t.y, y: -t.x } : { x: -t.y, y: t.x }, yaw = atan2(-t.y, t.x), tone = [0.34, 0.36, 0.42], mid = base + (top - base) * 0.55, cutAt = (i) => i % broke === broke - 1, at = (i) => ({ x: a.x + (t.x * L * i) / n, y: a.y + (t.y * L * i) / n });
  for (let i = 0; i <= n; i++) {
    const p = at(i), cut_ = cutAt(i), H = cut_ ? mid - 3 : top; masonry(q, p.x, base, p.y, 3, H - base, 3.4, yaw, 0.36, { row: 1.35, long: 1.6 }); S.block(p.x, mid, p.y, 3.8, 0.8, 4.2, yaw, tone, { b: 0.1 }); S.part('adrift', () => boulder(S, [p.x, base - 2.5, p.y], [4.2, 4.4, 4.2], i + 70, [0.27, 0.285, 0.32], { detail: 4 }));
    if (i === n) continue; const r = at(i + 1), e = line(c, p, r, out, base); for (const [Y, ok] of [[mid, true], [top, !cut_ && !cutAt(i + 1)]]) { if (!ok) continue; const w = L / n - 3.9, o = { y: Y - 7.4, w, spring: 0, q: 0.52, orders: 1, t: 0.75, deep: 3.2, piece: 1.5, tone, hood: false }; arch(S, e, o); wall(S, e, { y: Y - 7.4, top: () => Y - 0.3, h: 1.05, w: 2.2, d: 2.8, tone, hole: within(w, Y - 7.4, 0.52, 0.7) }); S.along(e, 0, Y - 0.3, 0.7, 3.6, { L: L / n, tone, piece: 3 }); }
  }
}
export { cut };
