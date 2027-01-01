// The works of the Belfry: the piece that broke out of its great bell, the piers that carry it, and the yard where new ones are cast.
import { T, TAU } from '../../gfx.js';
import { PRO, shade } from './bench.js';
import { fire } from './dress.js';
import { bar, bellPath, shade as blot } from './floorwork.js';
import { INK } from './materials.js';
import { joist, placing, upright } from './mountings.js';
import * as P from './parts.js';

const { sin, cos, PI, abs, max, min, round } = Math, H = PI / 2, SIDES = [-1, 1], lerp = (a, b, t) => a + (b - a) * t;
const CLAY = [0.27, 0.15, 0.1], BRICK = [0.2, 0.085, 0.058];

// Light that comes through the tower, with the bell dark in the middle of it, hung from its beam. Its mouth lies towards the middle of the floor, drawn
// out long, so that it is read as a bell by whoever stands there
export const bellLight = (L, D, W, H_) => {
  const g = L.createLinearGradient(0, 0, 0, H_); g.addColorStop(0, '#a79cae'); g.addColorStop(0.55, '#9a90a8'); g.addColorStop(1, '#4c4660'); L.fillStyle = g; L.beginPath(); L.rect(W * 0.06, 0, W * 0.88, H_ * 0.5); L.ellipse(W / 2, H_ * 0.5, W * 0.44, H_ * 0.47, 0, 0, PI); L.fill();
  const m = W / 2, h = H_ * 0.66, w = W * 0.64, y = H_ * 0.84; blot(L, D, (c) => bellPath(c, m, y, -h, w), 1); bar(L, D, [0, H_ * 0.13], [W, H_ * 0.13], H_ * 0.05); bar(L, D, [W * 0.26, H_ * 0.085], [W * 0.74, H_ * 0.085], H_ * 0.04); for (const s of [-0.11, -0.04, 0.04, 0.11]) bar(L, D, [m + s * W, H_ * 0.1], [m + s * W, H_ * 0.28], W * 0.022); for (const s of SIDES) bar(L, D, [m + s * W * 0.43, 0], [m + s * W * 0.43, H_ * 0.62], W * 0.05);
  // the light has no hard side: it dies away into the floor
  for (const s of SIDES) { const x = s < 0 ? 0 : W, e = L.createLinearGradient(x, 0, x - s * W * 0.34, 0); e.addColorStop(0, '#000'); e.addColorStop(0.2, '#000'); e.addColorStop(0.6, 'rgba(0,0,0,.45)'); e.addColorStop(1, 'rgba(0,0,0,0)'); L.fillStyle = e; L.fillRect(s < 0 ? 0 : W * 0.66, 0, W * 0.34, H_); }
  // where a piece has gone from its lip
  L.fillStyle = '#9a90a8'; D.fillStyle = '#000'; for (const c of [L, D]) { c.beginPath(); [[-0.16, 0.02], [0.02, 0.02], [-0.005, -0.07], [0.02, -0.12], [-0.03, -0.19], [-0.02, -0.26], [-0.055, -0.2], [-0.05, -0.13], [-0.1, -0.08]].forEach(([u, v], i) => c[i ? 'lineTo' : 'moveTo'](m + u * W, y + v * h)); c.fill(); }
};

/* ---------- the piers of the tower ---------- */
// A bundle of smooth shafts round a plain core, tied by rings, on a moulded foot and under a capital of gilt leaves. As the other piers it is asked for with w, d, h
export function clustered(F, w, d, h) {
  const a = min(w, d), b = min(1.5, h * 0.05), cap = a * 0.52, r = a * 0.135, top = h - cap, R = (q, k) => [q * w * k, q * d * k]; void R; F.loft([0, 0, 0], w * 0.72, d * 0.72, [[0, 0], [0, h]], INK.dark, { coat: 'wall' }); F.loft([0, 0, 0], w * 0.86, d * 0.86, [[a * 0.16, 0], [a * 0.16, b * 0.5], [a * 0.1, b * 0.66], [a * 0.12, b * 0.8], [a * 0.02, b * 1.1]], INK.pale, { coat: 'carved' });
  const shafts = []; for (const s of SIDES) for (const t of SIDES) shafts.push([s * w * 0.4, t * d * 0.4, r * 1.15, 1]); for (const s of SIDES) { shafts.push([s * w * 0.44, 0, r * 1.25, 0], [0, s * d * 0.44, r * 1.25, 0]); for (const t of SIDES) shafts.push([s * w * 0.43, t * d * 0.21, r * 0.6, 2], [t * w * 0.21, s * d * 0.43, r * 0.6, 2]); }
  for (const [x, z, q, kind] of shafts) F.rod([x, b * 0.9, z], [x, top + 0.06, z], q, shade(kind === 2 ? INK.stone : INK.pale, kind === 1 ? 0.84 : kind ? 0.9 : 0.96), { n: kind === 2 ? 7 : 12, coat: 'carved' });
  const n = max(1, round((top - b) / 9)); for (let i = 1; i < n; i++) { const v = lerp(b, top, i / n); F.loft([0, v - 0.22, 0], w * 0.94, d * 0.94, [[0, 0], [a * 0.07, 0.1], [a * 0.07, 0.34], [0, 0.44]], INK.pale, { coat: 'carved' }); F.loft([0, v - 0.08, 0], w * 0.94, d * 0.94, [[a * 0.07, 0], [a * 0.085, 0.03], [a * 0.085, 0.13], [a * 0.07, 0.16]], INK.gold, { top: false }); }
  F.loft([0, top, 0], w * 0.9, d * 0.9, [[0.02, 0], [a * 0.05, cap * 0.06], [a * 0.05, cap * 0.14], [0, cap * 0.2], [a * 0.05, cap * 0.5], [a * 0.17, cap * 0.8], [a * 0.2, cap * 0.82], [a * 0.2, cap]], INK.pale, { coat: 'carved' }); for (let i = 0; i < 4; i++) { const L = (i % 2 ? d : w) * 0.9, D = (i % 2 ? w : d) * 0.45, G = F.child([0, top + cap * 0.18, 0], i * H).child([0, 0, D]); for (const u of [-0.4, 0, 0.4]) G.child([u * L, 0, a * 0.02], [0.36, 0, 0]).plate([[-a * 0.13, 0], [a * 0.13, 0], [a * 0.16, cap * 0.34], [0, cap * 0.66], [-a * 0.16, cap * 0.34]], a * 0.04, a * 0.06, INK.gold, { mute: true }); }
  F.loft([0, h - cap * 0.17, 0], w * 0.9, d * 0.9, [[a * 0.2, 0], [a * 0.215, 0.03], [a * 0.215, 0.12], [a * 0.2, 0.15]], INK.gold, { top: false });
}

/* ---------- the piece of the bell ---------- */
// What is missing from the lip of the bell stands on the floor of the tower below it, tall as a house door, leaning on two timbers. h: the height of the whole bell
export const splinter = (c, k) => { const place = placing(c, k); return (p, y, h, angle = 0) => place('bell shard', p, angle, (F) => {
  const r = h * 0.48, L = [[0.97, 0], [1, 0.035], [0.985, 0.075], [0.925, 0.12], [0.94, 0.13], [0.94, 0.142], [0.905, 0.15], [0.85, 0.2], [0.8, 0.25], [0.745, 0.34], [0.765, 0.35], [0.765, 0.375], [0.735, 0.385]], top = L.at(-1)[1], n = 16, half = (v, s) => (s > 0 ? 0.66 - 0.62 * (v / top) ** 1.5 : 0.5 - 0.12 * (v / top)) + 0.07 * sin(v * 47 + s * 2) + 0.035 * sin(v * 149 + s), at = (t, q, v) => [sin(t) * q * r, v * h, cos(t) * q * r - r * 0.86];
  // it came down on its corner, so its lip runs up to one side
  const way = [-0.42, 0, 0.72], T_ = F.child([0, 0, 0], way), low = min(...L.flatMap(([q, v]) => SIDES.flatMap((s) => [0.5, 1].map((e) => T_.world(at(s * half(v, s) * e, q * 0.9, v))[1])))), G = F.child([0.8, y - low - 0.12, 0.4], way);
  for (const s of SIDES) { F.beam([s * 1.7, y, -h * 0.28], [s * 1.1, y + h * 0.27, -h * 0.17], 0.42, 0.42, INK.oak); F.box([s * 1.7, y - 0.05, -h * 0.28], [0.8, 0.3, 1], INK.iron); F.box([s * 1.9, y - 0.05, 0.5], [1.4, 0.5, 1.5], INK.oak); } F.beam([-2.4, y + h * 0.25, -h * 0.175], [2.4, y + h * 0.25, -h * 0.175], 0.4, 0.4, INK.oak);
  if (F.fit) { G.box([0, 0, -0.5], [r * 1.05, h * top * 0.8, 1.2], INK.bronze); return; } const sheet = (thin, flip, ink, tone) => { const V = [], N = [], I = [], K = [], U = []; L.forEach(([q, v], j) => { const o = L[max(0, j - 1)], e = L[min(L.length - 1, j + 1)], a = [(e[1] - o[1]) * h, -(e[0] - o[0]) * r], l = Math.hypot(...a); for (let i = 0; i <= n; i++) { const a0 = -half(v, -1), a1 = half(v, 1), t = lerp(a0, a1, i / n), f = flip ? -1 : 1; V.push(...at(t, q * thin, v)); N.push((f * sin(t) * a[0]) / l, (f * a[1]) / l, (f * cos(t) * a[0]) / l); K.push(tone(t, v)); U.push(t * r, v * h * 1.25); if (j && i < n) { const g = (j - 1) * (n + 1) + i, m = g + n + 1; I.push(...(flip ? [g, m, g + 1, g + 1, m, m + 1] : [g, g + 1, m, g + 1, m + 1, m])); } } }); G.raw('metal', ink, V, N, I, { tone: K, uv: U }); };
  const green = INK.verdigris.map((v, i) => v / INK.bell[i]), stain = (t, v) => max(0, min(1, 0.4 + 0.4 * sin(t * 9 + v * 11) + 0.3 * sin(t * 23 - v * 31))); sheet(1, false, INK.bell, (t, v) => { const k = stain(t, v) * 0.7; return green.map((g) => lerp(1.5, g, k)); }); sheet(0.9, true, INK.bronze, () => [0.5, 0.5, 0.5]);
  for (const s of SIDES) { const V = [], N = [], I = []; L.forEach(([q, v], j) => { const t = s * half(v, s); V.push(...at(t, q, v), ...at(t, q * 0.9, v)); for (let i = 0; i < 2; i++) N.push(s * cos(t), 0, -s * sin(t)); if (j) { const g = j * 2; I.push(...(s > 0 ? [g - 2, g - 1, g, g, g - 1, g + 1] : [g - 2, g, g - 1, g, g + 1, g - 1])); } }); G.raw('metal', INK.gold, V, N, I, { tone: V.filter((_, i) => i % 3 === 0).map(() => 1.5) }); }
  for (let i = -4; i <= 4; i++) { const t = i * 0.075, v = 0.27, [x, Y, z] = at(t, 0.79, v); if (abs(t) > half(v, 1) - 0.06) continue; G.child([x, Y, z], [-0.25, t, 0]).plate(i % 2 ? [[-0.2, 0], [0.2, 0], [0.2, 0.18], [-0.02, 0.18], [-0.02, 0.9], [-0.2, 0.9]] : [[-0.25, 0], [-0.06, 0], [0, 0.42], [0.06, 0], [0.25, 0], [0.08, 0.9], [-0.08, 0.9]], 0.16, 0.16, INK.gold); } // letters of its line
  // smaller pieces that flew off with it
  for (const [x, z, s, a] of [[-4.6, 2.2, 1.1, 0.4], [4.4, 1, 1.4, 2.1], [5.6, 3, 0.7, 1.2]]) G.fit || F.child([x, y + 0.05, z], [-H + 0.16, a, 0]).plate([[-s, -s * 0.5], [s * 0.3, -s * 0.8], [s, -s * 0.1], [s * 0.4, s * 0.6], [-s * 0.5, s * 0.7]], 0.3, 0.3, INK.aged, { bevel: 0.06, coat: 'metal' });
}); };

/* ---------- the yard of the founders ---------- */
// A floor outside the wall of a hall: a furnace with a fire in it, a channel down which the bronze runs, the pit where a bell stands in its clay, a hoist of
// oak over it, and finished bells in a row. p: its middle, y: its floor; it looks along angle and is w wide
export const yard = (c, k) => { const place = placing(c, k); return (p, y, { angle = 0, w = 15, flip = 1 } = {}) => place('foundry', p, angle, (F, Q) => {
  const f = flip, X = (u) => u * f, hot = (x, v, z, pow, reach = 7) => { const [a, b, e] = F.world([x, v, z]); c.fires.push([a, b, e, pow, reach]); };
  // the furnace
  { const x = X(-w * 0.27), G = F.child([x, 0, -2.6]), W = 4.6, D = 3.8; G.loft([0, y - 0.1, 0], W, D, [[0.2, 0], [0.2, 0.5], [0, 0.7], [0, 3.6], [0.18, 3.8], [0.18, 4.2], [0, 4.3]], BRICK, { coat: 'wall' }); G.loft([0, y + 4.15, 0], W * 0.94, D * 0.94, [[0, 0], [-1.2, 2], [-1.35, 2.3], [-1.35, 7.4], [-1.15, 7.6], [-1.15, 8.1], [-1.4, 8.2]], shade(BRICK, 0.8), { coat: 'wall' }); for (const v of [1.1, 2.9]) G.loft([0, y + v, 0], W, D, [[0, 0], [0.06, 0.02], [0.06, 0.24], [0, 0.26]], INK.iron, { top: false }); G.loft([0, y + 6.4, 0], W * 0.94 - 2.7, D * 0.94 - 2.7, [[0, 0], [0.06, 0.03], [0.06, 0.2], [0, 0.23]], INK.iron, { top: false });
    const O = P.outline(1.9, y + 0.5, y + 1.7, 1.2, 0, 7); G.pane(O, D / 2 + 0.03, 'ember', (u, v) => [u, v], [2.6, 0.82, 0.16]); G.draw(O.map(([u, v]) => [u, v, D / 2 + 0.06]), PRO.mould(0.5, 0.5), INK.pale, { joint: 0.5, ends: false }); for (let i = -1; i < 2; i++) G.rod([i * 0.5, y + 0.5, D / 2 + 0.16], [i * 0.5, y + 2.5, D / 2 + 0.16], 0.05, INK.iron, { n: 6 }); if (!F.fit) { const [a, b, e] = G.world([0, y + 0.7, D / 2 + 0.5]); fire(c, a, b, e, 0.5, { power: 2.2, lamp: 0.9 }); } hot(x, y + 1.5, 1.2, 1.5, 9); hot(x, y + 4, 1, 0.7, 8); { const [a, b, e] = G.world([0, y + 12.6, 0]); if (!F.fit) c.w.smokes.push([a, b, e, 2.6, 0x8a7690]); } }
  // the pit, a ring of cut stone with the heat under the rim of the clay, and the bell that is being broken out of it
  { const x = X(w * 0.06), G = F.child([x, 0, 2]), r = 2.7; G.turn([0, y, 0], [[r - 0.5, 0.06], [r - 0.5, 0.52], [r - 0.42, 0.6], [r + 0.16, 0.6], [r + 0.24, 0.52], [r + 0.24, 0]], INK.pale, { n: 28, coat: 'carved' }); G.turn([0, y, 0], [[r - 0.45, 0.14], [0, 0.15]], [1.5, 0.34, 0.05], { n: 24, coat: 'ember', mute: true });
    P.bell(G, y + 0.18, 3.9, { ink: INK.bell, tongue: false }); const A = [[1, 0], [1.02, 0.03], [0.96, 0.13], [0.85, 0.25], [0.79, 0.36], [0.72, 0.52], [0.66, 0.62]].map(([u, v]) => [u * 3.9 * 0.5, v * 3.9]); G.put(new T.LatheGeometry([...A.map(([u, v]) => new T.Vector2(u, v)), ...[...A].reverse().map(([u, v]) => new T.Vector2(u * 0.96, v))], 22, 1.1, TAU - 2.9), [0, y + 0.16, 0], CLAY, 0, { coat: 'carved' }); hot(x, y + 0.9, 2, 1.5, 5.5); if (!F.fit) { const [a, b, e] = G.world([1.6, y + 0.3, 1.5]); c.w.halos.push([a, b, e, 1.6, 0xff8a40]); }
    const a = [X(-w * 0.27) - x, 0, -0.3 - 2], b = [-0.2 * f, 0, -r + 0.2], m = [(a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2]; void m; G.beam([a[0], y + 0.42, a[2]], [b[0], y + 0.36, b[2]], 0.9, 0.5, INK.dark, { coat: 'carved' }); if (!F.fit) G.beam([a[0], y + 0.69, a[2]], [b[0], y + 0.63, b[2]], 0.34, 0.06, [3, 1, 0.2], { coat: 'ember' });
    // the hoist over it
    for (const s of SIDES) { upright(G, s * 3.5, 0, y - 0.05, y + 8.6, 0.55, [y + 3.2, y + 7.4]); G.beam([s * 3.5, y + 5.6, 0], [s * 1.7, y + 8.1, 0], 0.36, 0.34, INK.oak); for (const t of SIDES) G.beam([s * 3.5, y + 0.1, t * 1.7], [s * 3.5, y + 3.2, t * 0.1], 0.32, 0.32, INK.oak); G.box([s * 3.5, y - 0.02, 0], [0.5, 0.26, 4], INK.oak); } joist(G, 9.4, y + 8.7, 0.74, 0.6); G.turn([0, y + 7.2, -0.14], [[0, 0], [0.5, 0], [0.5, 0.1], [0.4, 0.14], [0.5, 0.18], [0.5, 0.28], [0, 0.28]], INK.iron, { a: [H, 0, 0], n: 18 }); G.box([0, y + 7.1, 0], [0.2, 1, 0.46], INK.iron); P.chain(G, [0.46, y + 7.2, 0], [0, y + 3.95, 0], 0.2); }
  // finished bells on two timbers, the largest first, and what is needed for the next
  { const x = X(w * 0.36), G = F.child([x, 0, 0]); for (const u of [-0.8, 0.8]) G.box([u, y - 0.02, -2.1], [0.34, 0.3, 5.6], INK.oak); for (const [z, h] of [[-3.3, 3.1], [-0.7, 2.3]]) P.bell(G.child([0, 0, z], z), y + 0.27, h, { ink: INK.bell, tongue: false }); }
  { const G = F.child([X(-w * 0.34), 0, 3.6], 0.3 * f); for (let j = 0; j < 3; j++) for (let i = 0; i < 4 - j; i++) G.rod([-1.5, y + 0.24 + j * 0.42, (i - (3 - j) / 2) * 0.5], [1.5, y + 0.24 + j * 0.42, (i - (3 - j) / 2) * 0.5], 0.24, i % 2 ? INK.pine : INK.bark, { n: 9, coat: 'wood' }); }
  void Q; void cos;
}); };
