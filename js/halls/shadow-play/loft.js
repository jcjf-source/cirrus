// The working hall behind the cutting room of the Shadow Play: a wall past the edge of the floor, and before it scaffolds two and three floors high,
// with hoists, painted drops, rolls of canvas and the tools of the carpenters. Nobody can walk there; all of it is seen over the benches, through the arches.

import { arch, broken, jambs, wall, within } from '../gothic.js';
import { gear } from '../processional/engines.js';
import { glass, sheetOf } from '../cathedral/ironwork.js';
import { spot } from '../cathedral/light.js';
import { angle } from '../cathedral/blocks.js';
import { hook, rope, ropeDrum, scaffold, sheave } from '../cathedral/tackle.js';
import { cluster, glow } from '../vigil/candles.js';
import { SIDES, masonry } from '../vigil/masonry.js';
import { brass, crate, iron, oak, pine, steel, tar } from '../vigil/props.js';

const { sin, cos, PI, abs, atan2 } = Math, H = PI / 2;
const beam = [0.27, 0.185, 0.115], cloths = [[0.5, 0.43, 0.32], [0.36, 0.3, 0.24], [0.3, 0.2, 0.15]];
// e: the edge of the floor it lies behind. tree: draws a dead tree (shadow-play.js); shade: the colour of a shadow
export function loft(k, q, c, e, tree, shade) {
  const { S } = q, y = e.y, yaw = atan2(-e.n[0], -e.n[1]), L = e.L - 3, flip = (e.at(1)[0] - e.at(0)[0]) * cos(yaw) - (e.at(1)[1] - e.at(0)[1]) * sin(yaw) > 0 ? 1 : -1, P = (u, v) => e.at(u * flip, v), G = (u, v, Y = 0, t = 0) => { const [x, z] = P(u, v); return q.M.child([x, y + Y, z], yaw + t); }, a = angle(P(-1, 0), P(1, 0));
  // u: to the right as one looks at it from the room, v: past the edge. The ledge it stands on rests on three piers that go down into the cloud
  k.footing(P(0, 3.5), L, 6.2, 1.7, a); S.part('pier', () => { for (const u of [-0.4, -0.13, 0.13, 0.4]) { const [x, z] = P(u * L, 3.4); masonry(q, x, y - 9.7, z, 2.4, 8, 4.4, yaw, 0.34, { row: 1.25, long: 2 }); } });
  const back = 5.9, low = broken(-1.6, 1.2, e.x, 2.1), O = [-0.36, 0.02, 0.36].map((u) => u * L), w = 3.3, spring = 4.4, sill = 4.6; for (const u of O) { const o = { u: u * flip, y: y + sill, w, spring, q: 0.9, orders: 2, t: 0.3, deep: 1.1, v: back, tone: 0.54, piece: 0.8 }, [x, z] = P(u, back); arch(S, e, o); jambs(S, e, o); S.block(x, y + sill - 0.14, z, w + 1.5, 0.28, 1.3, yaw, 0.6, { b: 0.05 }); }
  S.part('wall', () => wall(S, e, { from: -L / 2, to: L / 2, y: y - 0.02, top: (u) => y + 15 + low(u), v: back, d: 0.9, w: 1.5, h: 0.62, tone: 0.42, hole: (u, Y) => Y > y + sill - 0.05 && O.some((o) => within(w, y + sill + spring, 0.9, 0.5)(u * flip - o, Y)) }));
  for (const Y of [3.7, 4.5]) S.along({ ...e, L }, back - 0.5, y + Y, 0.2, 0.34, { L, tone: 0.56, piece: 1.9 });
  for (const u of [-0.5, -0.18, 0.2, 0.5]) { const [x, z] = P(u * (L - 1.4), back - 0.6); S.part('pier', () => { masonry(q, x, y, z, 1.0, 10, 0.7, yaw, 0.5, { row: 0.72, long: 1.1 }); S.block(x, y + 10.15, z, 1.3, 0.3, 1.0, yaw, 0.64, { b: 0.06 }); }); }

  /* the scaffolds: a tall one with the great hoist, a long one to the left, and a low one under a painted drop */
  const stand = (u, v, l, d, floors) => { const [x, z] = P(u, v); scaffold(q, x, z, y, yaw, l, d, { floors, ladder: 0 }); return G(u, v); };
  const A = stand(-12.2, 2.9, 12.6, 2.6, [3.3, 6.5]), B = stand(0.6, 3.1, 7.6, 2.8, [3.3, 6.5, 9.7]), C = stand(12.6, 2.9, 12, 2.6, [3.3, 6.5]);
  for (const [F, l, t] of [[A, 12.6, 6.5], [B, 7.6, 9.7], [C, 12, 6.5]]) { for (const s of SIDES) { F.beam([s * (l / 2 - 1.4), t - 1.5, 1.42], [s * (l / 2), t - 0.2, 1.42], 0.16, 0.14, oak, 0.02); F.beam([s * (l / 2 - 1.4), t + 1.2, 1.3], [s * (l / 2 - 1.4), t + 3.4, 1.3], 0.18, 0.18, tar, 0.02); } F.beam([-l / 2, t + 3.3, 1.3], [l / 2, t + 3.3, 1.3], 0.24, 0.22, oak, 0.03); }
  // the posts that carry it, each from one great tree, with struts to the decks: they are what one sees from far away
  for (const [F, l, t] of [[A, 12.6, 6.5], [B, 7.6, 9.7], [C, 12, 6.5]]) { const n = l > 9 ? 3 : 2; for (let i = 0; i <= n; i++) { const u = (i / n - 0.5) * (l - 0.3); F.beam([u, 0, 1.46], [u, t + 1.5, 1.46], 0.34, 0.3, beam, 0.04); for (const Y of [3.2, 6.4, 9.6]) if (Y < t + 0.2) for (const s of SIDES) if (abs(u + s) < l / 2) F.beam([u, Y - 1.15, 1.48], [u + s * 1.05, Y - 0.1, 1.48], 0.17, 0.16, beam, 0.02); } for (const Y of [3.2, 6.4, 9.6]) if (Y < t + 0.2) { F.beam([-l / 2 - 0.3, Y - 0.14, 1.5], [l / 2 + 0.3, Y - 0.14, 1.5], 0.3, 0.2, beam, 0.03); F.beam([-l / 2, Y + 1.0, 1.5], [l / 2, Y + 1.0, 1.5], 0.13, 0.1, beam, 0.02); for (let u = -l / 2 + 0.4; u < l / 2; u += 0.8) F.beam([u, Y, 1.5], [u, Y + 1, 1.5], 0.07, 0.06, oak, 0.01); } }
  // ladders from floor to floor
  const ladder = (F, u, y0, y1, v = 1.5) => { for (const s of SIDES) F.beam([u + s * 0.25, y0, v + 0.5], [u + s * 0.25, y1 + 0.9, v - 0.14], 0.085, 0.07, oak, 0.01); for (let Y = y0 + 0.3; Y < y1 + 0.8; Y += 0.34) { const f = (Y - y0) / (y1 + 0.9 - y0); F.rod([u - 0.25, Y, v + 0.5 - 0.64 * f], [u + 0.25, Y, v + 0.5 - 0.64 * f], 0.028, pine, 6); } };
  ladder(B, -2.6, 0, 3.3); ladder(B, 2.4, 3.3, 6.5); ladder(A, 4.6, 0, 3.3); ladder(C, -4.4, 0, 3.3); ladder(C, 3.6, 3.3, 6.5);

  /* hoists: arms that reach in under the arches, over what stands along the wall */
  const hoist = (F, u, Y, far, down, load) => { for (const s of SIDES) F.beam([u + s * 0.16, Y, -1.2], [u + s * 0.16, Y, far], 0.3, 0.14, oak, 0.03); F.beam([u, Y - 1.9, 1.35], [u, Y - 0.12, far * 0.62], 0.2, 0.2, oak, 0.02); F.beam([u, Y + 1.7, 1.2], [u, Y + 0.1, far - 0.3], 0.07, 0.05, iron, 0.01); F.beam([u, Y - 1, 1.2], [u, Y + 1.8, 1.2], 0.24, 0.24, tar, 0.03); sheave(F, [u, Y - 0.05, far - 0.15], 0.34, H); for (const s of SIDES) rope(F, [u, Y, far - 0.15 + s * 0.3], [u, Y - down, far - 0.15 + s * 0.12]); sheave(F, [u, Y - down, far - 0.15], 0.22, H); rope(F, [u, Y + 0.16, far - 0.2], [u, Y + 0.3, -0.8]); ropeDrum(F.child([u, Y + 0.5, -0.8], 0), [0, 0, 0], 0.3, 0.9);
    if (!load) { hook(F, [u, Y - down - 0.62, far - 0.15], 1.2); return; } const g = F.child([u, Y - down - 1.5, far - 0.15], 0.3); for (const s of SIDES) rope(g, [s * 1.1, 0, 0], [0, 1.3, 0], { r: 0.035 }); for (let i = 0; i < 6; i++) g.rod([-1.7 + 0.1 * (i % 3), -0.18 + 0.2 * (i % 2), -0.3 + i * 0.12], [1.7 - 0.12 * (i % 2), -0.18 + 0.2 * (i % 2), -0.3 + i * 0.12], 0.13, cloths[i % 2], 10); for (const s of SIDES) g.ring([s * 1.1, -0.06, 0], 0.4, 0.035, [0.4, 0.33, 0.22], [0, H, 0], 16, 5); };
  hoist(A, 3.1, 7.9, 6.2, 2.0, false); hoist(B, -0.9, 8.5, 6.4, 1.6, true); hoist(C, -3.4, 8.0, 6.0, 2.3, false); // and the wheel that drives the great one
  const Wh = B.child([2.3, 8.0, 1.62], 0); gear(Wh, 1.15, { tone: [0.3, 0.2, 0.11], d: 0.16, spokes: 6 }); gear(B.child([0.75, 7.35, 1.66], 0), 0.42, { tone: iron, d: 0.16, spokes: 5 }); rope(B, [3.4, 8, 1.66], [3.4, 1.4, 1.66]); rope(B, [1.2, 8, 1.66], [1.15, 4.6, 1.66]); B.lathe([3.4, 0.7, 1.66], [[0, 0], [0.2, 0.04], [0.21, 0.6], [0.08, 0.74], [0, 0.8]], iron, 12);

  /* painted drops, and plain cloth that was thrown over a rail to dry */
  const drop = (F, u, Y, w0, h, colour, wood = 0) => { const [x, , z] = F.world([u, 0, 1.52]); F.rod([u - w0 / 2 - 0.3, Y, 1.5], [u + w0 / 2 + 0.3, Y, 1.5], 0.08, pine, 8); for (const s of SIDES) rope(F, [u + s * w0 * 0.42, Y, 1.5], [u + s * w0 * 0.42, Y + 1.1, 1.35]); sheetOf(q, x, z, y + Y - h, yaw, w0, h, { colour, sag: 0.05, folds: 4, torn: 0.35, k: 1.5 }); if (wood) { const [a0, , b0] = F.world([u - 0.3 * wood, 0, 1.68]); tree(q, a0, b0, y + Y - h + 0.3, yaw, (h - 0.8) / 6.4, wood, shade, 0.02); } };
  drop(A, -3.6, 9.5, 4.4, 5.6, cloths[0], 1); drop(C, 2.3, 9.6, 5, 5.9, cloths[1], -1); drop(B, 1.9, 12.6, 2.2, 3.4, cloths[2]); drop(A, 1.2, 6.9, 1.9, 2.5, cloths[2]); drop(C, -1.9, 3.9, 1.8, 2.3, cloths[0]);
  for (const [F, u, Y, s] of [[A, -0.4, 7.5, 1], [C, 5.2, 7.5, -1], [B, -2.9, 10.7, 1]]) { const [x, , z] = F.world([u, 0, 1.44]); sheetOf(q, x, z, y + Y - 1.5, yaw, 1.3, 1.5, { colour: cloths[0], sag: 0, folds: 4, torn: 0.3 * s, k: 1.1 }); }

  /* the wall of tools, in the open bay, and a bench under it */
  const V = B.child([0, 0, 1.56], 0), blade = (u, Y, l, t) => { const g = V.child([u, Y, 0.1], [0, 0, t]); g.box([0, 0, 0], [l, 0.17, 0.02], steel, 0, 0); g.box([0, -0.09, 0], [l * 0.96, 0.03, 0.024], iron, 0, 0); g.box([l / 2 + 0.12, 0.02, 0], [0.26, 0.24, 0.05], oak, 0, 0.03); };
  for (let i = 0; i < 7; i++) V.box([0, 1.25 + i * 0.27, 0], [4.4 + 0.1 * sin(i * 3), 0.255, 0.06], i % 2 ? oak : pine, 0, 0.01); for (const s of SIDES) V.box([s * 2.2, 2.05, 0.02], [0.12, 2, 0.12], tar, 0, 0.02); V.box([0, 3.1, 0.06], [4.7, 0.12, 0.22], oak, 0, 0.02);
  blade(-1.4, 2.75, 1.0, 0.06); blade(-1.3, 2.4, 0.8, -0.05); blade(1.3, 2.78, 1.1, -0.08); for (const [u, Y, l] of [[-0.45, 2.85, 0.7], [-0.2, 2.85, 0.6], [0.05, 2.85, 0.75], [0.32, 2.85, 0.55]]) { V.rod([u, Y, 0.09], [u, Y - l, 0.09], 0.025, pine, 6); V.box([u, Y - l, 0.09], [0.22, 0.1, 0.1], iron, 0, 0.02); }
  for (const [u, Y, r] of [[0.9, 2.1, 0.26], [1.6, 2.15, 0.3]]) for (let i = 0; i < 3; i++) V.ring([u, Y, 0.1 + i * 0.035], r - i * 0.03, 0.035, i % 2 ? tar : [0.4, 0.33, 0.22], 0, 20, 5); for (let i = 0; i < 9; i++) V.rod([-1.8 + i * 0.2, 1.9, 0.1], [-1.8 + i * 0.2, 1.55 - 0.1 * (i % 3), 0.1], 0.022, i % 3 ? steel : pine, 5); V.box([-1, 1.93, 0.1], [2, 0.07, 0.1], oak, 0, 0.01);
  V.box([0, 1.0, 0.42], [4.6, 0.1, 0.9], oak, 0, 0.02); for (const s of [-1, 0, 1]) V.box([s * 2.0, 0.48, 0.42], [0.16, 0.96, 0.7], tar, 0, 0.02); for (const [u, r] of [[-1.6, 0.12], [-1.2, 0.09], [1.7, 0.13]]) V.lathe([u, 1.05, 0.4], [[0, 0], [r * 0.8, 0], [r, r * 1.5], [r * 0.8, r * 1.6], [0, r * 0.5]], brass, 12); cluster(q, ...V.world([0.5, 1.05, 0.45]), { r: 0.24, n: 6, k: 0.6, light: 1 });

  /* what is kept on the decks, and the lamps among it */
  const rolls = (F, u, Y, n, l = 2.2) => { for (let i = 0; i < n; i++) { const r = 0.15 + 0.04 * sin(i * 3), row = i < n * 0.6 ? 0 : 1; F.rod([u - l / 2 + 0.1 * sin(i * 5), Y + 0.2 + row * 0.27, 0.9 - (i % Math.ceil(n * 0.6)) * 0.34], [u + l / 2, Y + 0.2 + row * 0.27, 0.9 - (i % Math.ceil(n * 0.6)) * 0.34], r, cloths[i % 3 === 2 ? 1 : 0], 10); } };
  rolls(A, -4.6, 3.35, 7); rolls(C, 4.4, 3.35, 8, 2.6); rolls(B, 2.4, 6.55, 5, 1.7); rolls(A, 2.2, 6.55, 6); for (const [F, u, Y, t] of [[A, -1.6, 3.35, 0.1], [A, -0.3, 3.35, -0.3], [C, -0.6, 3.35, 0.2], [C, 0.8, 6.55, 0], [B, -2.6, 6.55, 0.3], [A, -5.2, 6.55, 0.1], [B, 0.6, 9.75, 0.2], [A, -3, 0, 0.1], [A, -4.4, 0, -0.1], [C, 1.2, 0, 0.1], [C, 2.7, 0, 0.3]]) { crate(F.child([u, Y + 0.45, 0.3], t), 1.15, 0.85, 0.95); if (abs(u) > 2.5) crate(F.child([u + 0.1, Y + 1.2, 0.25], -t), 0.8, 0.62, 0.7); }
  for (let i = 0; i < 7; i++) { C.beam([5.6 - i * 0.2, 0, 1.9], [5.5 - i * 0.16, 4.2 + (i % 3) * 0.6, 1.3], 0.2, 0.05, i % 3 ? pine : oak, 0.01); A.beam([-5.9 + i * 0.16, 0, 1.9 - (i % 2) * 0.1], [-5.7 + i * 0.14, 3.6 + (i % 2) * 0.8, 1.34], 0.13, 0.05, i % 2 ? pine : tar, 0.01); }
  for (const [F, u, Y, l] of [[A, -2.4, 2.5, 2.6], [A, 4.9, 5.6, 2.2], [B, 0, 5.5, 3], [B, -3.3, 8.7, 2], [C, -4.9, 5.6, 2.2], [C, 0.4, 2.4, 2.6], [C, 5.2, 9.0, 1.8], [A, -5.6, 9.0, 1.8]]) { const p = F.world([u, Y, 1.75]); F.rod([u, Y + 0.6, 1.75], [u, Y + 0.85, 1.75], 0.02, iron, 5); F.beam([u, Y + 0.85, 1.2], [u, Y + 0.85, 1.8], 0.05, 0.05, iron, 0.01); glass(q, p, 0.85); glow(q, p[0], p[1], p[2], l, 8); }
  for (const [u, Y] of [[-14, 4.6], [-5.5, 6.2], [1, 4.4], [7, 6.2], [14, 4.6]]) { const [x, z] = P(u, -1.6); c.w.lamps.push([x, y + Y, z, 4.6, y, 0xffae60, 12]); }
  // the shadow of the wood that they were cutting, on the wall behind, in the light of a lamp that was left burning
  for (const [u, s, k0] of [[-7.2, 1, 1.5], [6.6, -1, 1.6]]) { const [x, z] = P(u, back - 0.5), [m, o] = P(u, back - 0.56); tree(q, x, z, y + 0.3, yaw, k0, s, [0.035, 0.024, 0.016], 0.02); spot(c, [m, y + 6, o], [-e.n[0], -e.n[1]], 15, 13, { k: 0.1, colour: 0xffa850 }); const [g, v] = P(u, back - 2.2); c.w.lamps.push([g, y + 5.2, v, 3.2, y, 0xffb060, 11]); }

}
