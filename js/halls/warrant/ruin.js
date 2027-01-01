// A row of tall arches that has partly come down. Its piers still stand, and the wall over them goes on from one bay to the next: whole in some
// bays, with a storey of small openings over the arch, and fallen in others, where the courses step down to the last stones of the arch.
// The places come from the grey level. P: [{ x, y, n: out of the room } | null, ...]
import { arch, broken, jambs, rise, wall, within } from '../gothic.js';
import { flyer, spire } from '../choir-kit.js';
import { boulder } from '../stone.js';
import { cluster, drip, taper } from '../vigil/candles.js';
import { SIDES, column, line, steep } from '../vigil/masonry.js';

const { sin, cos, PI, abs, max, min, hypot, atan2, acos, round } = Math;

// What is left of the wall over one bay. H: the capitals, up: how high the arch goes over them. left, right: what stands beside this bay,
// as the height of the wall there over the capitals. fallen: how far up each half of the arch still stands, for a bay that came down
export function ruinBay(q, e, { y, H, up, w, left, right, fallen, storey = 0, seed = 1, tone = 0.46, deep = 1.25, t = 0.3, orders = 3, hood = true }) {
  const { S } = q, L = e.L, W = L - 2 * t * orders, Q = steep(W, up - 0.3), A = { y: y + H, w: W, spring: 0, q: Q, t, orders, deep, back: 0.17, piece: 0.8, tone: tone * 1.24, hood, whole: fallen ?? [1, 1] }; if (W < 1) return;
  arch(S, e, A); const crown = rise(W, Q) + orders * t, out = orders * t - 0.05, ins = within(W, y + H, Q, out), d = deep - 0.25, course = { y: y + H, d, w: 1.2, h: 0.54, tone, rough: 0.8 };
  if (fallen) { // the haunch on either side: it leans on its pier, and every course is shorter than the one under it
    const r = W * Q + (orders * t) / 2, cx = W * Q - W / 2, end = acos(min(1, cx / r)), jag = broken(-0.35, 0.5, seed, 0.9);
    for (const s of SIDES) { const part = fallen[s < 0 ? 0 : 1]; if (part < 0.12) continue; const a = end * part, far = r * cos(a) - cx, high = r * sin(a) + t, near = s < 0 ? left : right, top = (u) => { const k = (L / 2 - abs(u)) / max(0.3, L / 2 - far); return u * s < 0 || k > 1.06 ? -9 : y + H + near + (high - near) * k ** 0.8 + (k > 0.08 ? jag(u) : 0); }; wall(S, e, { ...course, from: s < 0 ? -L / 2 : 0, to: s < 0 ? 0 : L / 2, top, hole: ins }); }
    return;
  }
  // whole: between its two sides the top goes up and down in steps, and keeps over the arch
  const jag = broken(-0.5, 0.55, seed, 1.7), line_ = (u) => { const k = u / L + 0.5, a = k * k * (3 - 2 * k); return max(left + (right - left) * a, crown * (1 - (2 * u / L) ** 2 * 0.4) + 0.5); }, top = (u) => y + H + line_(u) + jag(u), n = storey ? max(1, round(L / 3.4)) : 0, lights = [];
  for (let i = 0; i < n; i++) { const u = ((i + 0.5) / n - 0.5) * (L - 0.8), o = { u, y: y + H + Math.ceil((crown + 0.5) / 0.54) * 0.54, w: 1.25, spring: storey * 0.45, q: 0.86, orders: 1, t: 0.26, deep: d + 0.16, tone: tone * 1.3, piece: 0.5, hood: false }; if ([-1.25, 0, 1.25].every((k) => top(u + k) > o.y + o.spring + rise(1.25) + 0.75)) { arch(S, e, o); jambs(S, e, o); lights.push([u, within(1.25, o.y + o.spring, 0.86, 0.22), o.y]); } }
  wall(S, e, { ...course, top, hole: (u, Y) => ins(u, Y) || lights.some(([m, f, Y0]) => Y > Y0 + 0.02 && f(u - m, Y)) });
  // a moulding runs over the arches, where the wall is still high enough
  const Y = y + H + crown + 0.28; for (let u = -L / 2; u < L / 2 - 0.3; u += L / round(L / 1.2)) { const l = L / round(L / 1.2), m = u + l / 2; if (top(m) < Y + 0.7 || top(u) < Y + 0.6 || top(u + l) < Y + 0.6) continue; for (const s of SIDES) { const [x, z] = e.at(m, s * (d / 2 + 0.06)); S.block(x, Y, z, l - 0.012, 0.28, 0.3, e.yaw, tone * 1.45, { b: 0.06 }); } }
}

// The wall that closed each bay up to its window: some courses of it still join the piers, higher beside them than in the middle
function sillWall(q, e, { y, r, seed, tone }) {
  const { S } = q, L = e.L - r * 2.3, jag = broken(-0.45, 0.7, seed, 1.05), low = 0.95 + 0.5 * abs(sin(seed)), top = (u) => { const k = abs(2 * u) / L; return y + low + 1.5 * max(0, k - 0.35) ** 1.3 * 2 + jag(u); }; if (L < 1.5) return;
  for (const [Y, d, k] of [[-0.5, 1.5, 1], [-1.15, 1.2, 0.98], [-1.9, 0.9, 0.94]]) S.along(e, 0.05, y + Y, 0.5 + (Y < -1 ? 0.2 : 0), d, { L: L * k + 0.5, tone: tone * (Y < -1 ? 0.8 : 1.15), piece: 1.5 });
  wall(S, e, { from: -L / 2, to: L / 2, y: y - 0.02, top, v: 0.05, d: 0.9, w: 1.1, h: 0.46, tone: tone * 1.06 }); for (let i = 0; i < 3; i++) { const [x, z] = e.at(S.R(-0.3, 0.3) * L, S.R(-0.9, -0.6)), k = S.R(0.3, 0.6); S.block(x, y + k * 0.24, z, k * 1.3, k * 0.6, k, S.R(3), tone * 1.1, { b: 0.06, roll: S.R(-0.1, 0.1) }); }
}

// How the row stands. fell(i): has the arch from pier i to the next one come down? ends(i, t): is there room beside pier i, along t, for an arch that
// broke off there? It is asked while the plan is made; the result goes to `ruined`
export function ruinPlan(k, P, { fell, every, seed = 0 }) {
  const near = (a, b) => a && b && hypot(a.x - b.x, a.y - b.y) > 2.2, bays = P.map((p, i) => near(p, P[i + 1]) && { fell: fell(i, p, P[i + 1]) }), stubs = [];
  P.forEach((p, i) => { if (!p) return; for (const s of SIDES) { const on = bays[s < 0 ? i - 1 : i], was = P[i - s]; if (on) continue; const t = [-p.n.y * s, p.n.x * s], m = was ? [p.x - was.x, p.y - was.y] : undefined, d = m && m[0] * t[0] + m[1] * t[1] < 0 ? -1 : 1, T = [t[0] * d, t[1] * d]; if ([1.4, 2.6, 3.4].every((l) => k.free({ x: p.x + T[0] * l, y: p.y + T[1] * l }, 0.9)) && !P.some((o) => o && o !== p && hypot(o.x - p.x - T[0] * 3, o.y - p.y - T[1] * 3) < 2.6)) stubs.push([i, T]); } });
  return { bays, stubs, every, seed };
}
export function ruined(q, P, plan, { y, h, w, storey = 0, tone = 0.46, shelf = 0.7, sill = true }) {
  const { S, X, c } = q, R = X.R, H = h * 0.62, up = h * 0.38, r = (w + 0.3) / 3, { bays, stubs, every, seed } = plan, high = up + 1.4 + storey, hurt = (i) => !bays[i] || bays[i].fell;
  const side = (i) => (hurt(i - 1) && hurt(i) ? up * 0.5 : hurt(i - 1) || hurt(i) ? up * 0.85 : high * (0.94 + 0.16 * sin(i * 4.7 + seed))), o = { y, H, up, w, tone, storey, deep: max(1.25, w * 0.75) };
  P.forEach((p, i) => {
    if (!p) return; const n = [-p.n.x, -p.n.y], yaw = atan2(n[0], n[1]), g = (d) => [p.x + n[0] * d, p.y + n[1] * d]; column(q, p.x, p.y, y, w, H, yaw, { tone: 0.54, wax: 0.45 }); if (R() < 0.5) { const [x, z] = g(r * 1.24); taper(q, x, y + H, z, 0.09, R(0.3, 0.6), { halo: true }); }
    // over the capital the wall of both bays stands on a pier of its own, with a shaft before it
    const T = max(0.6, side(i) - 0.6); let Y = y + H; while (Y < y + H + T) { const k = min(0.54, y + H + T - Y); if (k < 0.2) break; S.block(p.x, Y + k / 2, p.y, w * 0.86, k - 0.014, o.deep + 0.24, yaw, tone * 1.08 * S.R(0.88, 1.12), { b: 0.04 }); Y += 0.54; }
    if (R() < shelf) { const Y = y + R(1.8, 2.7), d = r * 1.35; S.part('corbel', () => { for (const [a, b, l] of [[0, 0.16, 1], [-0.2, 0.2, 0.72], [-0.38, 0.18, 0.44]]) { const [x, z] = g(d - 0.1 + (l - 1) * 0.25); S.block(x, Y + a - b / 2, z, r * 2.2 * l, b, 0.9 * l, yaw, 0.62, { b: 0.04 }); } }); cluster(q, ...g(d + 0.06).toSpliced(1, 0, Y), { r: r * 0.72, n: 5, k: 0.7, deep: 0.45, yaw, light: 0.9, heap: 0.1 }); drip(q, ...g(d + 0.34).toSpliced(1, 0, Y), n, r * 1.8, { drop: 1.3, near: true }); }
    // a buttress stands against the thrust of each arch that is whole
    if (p.strut && !(hurt(i - 1) && hurt(i))) { const a = g(-5.4); spire(S, ...a, { y0: y - 13, top: y + h * 0.66, w: 1.5, yaw: yaw + PI, tone: 0.4, snapped: p.strut > 0.4 }); flyer(S, [a[0], y + h * 0.52, a[1]], [...g(-r).toSpliced(1, 0, y + H * 0.93 + 0.2)], { w: 0.8, d: 0.7, tone: 0.44, back: 1.2 }); boulder(S, [a[0], y - 14.4, a[1]], [2.6, 3.8, 2.6], round(abs(a[0] * 3 + a[1])) + 3, [0.36, 0.37, 0.41], { detail: 4 }); }
    const b = bays[i]; if (!b) return; const m = P[i + 1], v = { x: p.n.x + m.n.x, y: p.n.y + m.n.y }, e = line(c, p, m, { x: v.x / hypot(v.x, v.y), y: v.y / hypot(v.x, v.y) }, y), flip = hypot(e.a[0] - p.x, e.a[1] - p.y) > 0.1, pair = [side(i), side(i + 1)], [left, right] = flip ? pair.reverse() : pair, s = 0.3 + 0.3 * abs(sin(i * 3.1 + seed)), f = 0.3 + 0.28 * abs(sin(i * 5.3 + seed + 1));
    if (sill) sillWall(q, e, { y, r, seed: seed + i * 11, tone });
    ruinBay(q, e, { ...o, left, right, fallen: b.fell ? [s, f] : undefined, seed: seed + i * 7 + 3 });
  });
  for (const [i, t] of stubs) { const p = P[i], e = line(c, p, { x: p.x + t[0] * every, y: p.y + t[1] * every }, p.n, y), at0 = hypot(e.a[0] - p.x, e.a[1] - p.y) < 0.1, f = 0.34 + 0.2 * abs(sin(i * 2.3 + seed)); ruinBay(q, e, { ...o, left: side(i), right: side(i), fallen: at0 ? [f, 0] : [0, f], seed: seed + i * 5 + 1 }); }
}
