// Clock Street, all of it that is not the fronts themselves, after its painting. Past the railing the road has fallen out of the sky; what is left of
// it goes on by itself, between two arcades that stand on rock and the rock on nothing, to where a sun of brass turns inside its rings.
// From the middle of the last floor, in metres; noon is -z. The floor is left to the fight: it ends at 16.5, the railing stands at 18.4.
import { T } from '../gfx.js';
import { Kit, place, M, block, slab, turned, hoop, cog, chain, tint, times, both, rich, PI, TAU, sin, cos } from './carve.js';
import { drift, face } from './parts.js';
import { automaton, BAY, boulder, crack, crag, crane, DYE, flight, gearsLeaning, greatArch, greatPier, lantern, overPier, parapet, pavilion, span, truss } from './town.js';

const Q = PI / 2;
export const RAIL = 18.4;
// the road beyond: where it breaks off, the round place in it, and the terraces the arcades stand on
const ROAD = { half: 4.4, from: -24.6, to: -84, round: [-38, 8.6] }, SIDE = 16.4, UP = 2, SPLAY = 0.12; // the arcades draw together as they go, so that their faces are turned to whoever looks up the road
export const HUNG = [[0, 17.3, -34, 0], [0, 17.3, -57, 1.9]]; // the pins of the two great weights, and when each swings
export const SUNKEN = [4.5, 17.5, -92]; // the middle of the rings

/* ---------- the road ---------- */
// a dial let into the paving: r across, its hands where they stopped
function dial(K, x, z, r, y, h) { const S = new Kit(); face(S, r, [0, 0, 0], { hands: h }); hoop(S, r * 1.16, r * 1.26, 0.03, M.brass, { n: 40, b: 0.01 }); K.put(S, place(x, y + 0.03, z, 0, [1, 1, 0.35], -Q)); }
export function road() {
  const K = new Kit(), { half: W, from, to, round: [rz, r] } = ROAD;
  slab(K, 0, -1.5, (from + to) / 2, W * 2, 1.5, from - to, M.ivory, { b: 0.06 }); turned(K, [[r - 0.8, -4], [r, -1.4], [r, 0]], M.wall, { n: 24, p: [0, 0, rz] }); turned(K, [[r, 0], [0, 0.03]], M.ivory, { n: 24, p: [0, 0, rz] }); turned(K, [[r + 0.02, -0.7], [r + 0.3, -0.4], [r + 0.3, -0.02], [r, 0]], M.pale, { n: 24, p: [0, 0, rz] });
  // flags, one here and there gone; two inlaid lines, and the end of it broken off stone by stone
  for (let z = from - 0.8, i = 0; z > to; z -= 1.62, i++) for (let j = 0; j < 5; j++) { const x = (j - 2) * 1.66; if ((i * 3 + j * 5) % 13 === 0 || Math.hypot(x, z - rz) < 6.4) continue; block(K, [x, 0.03, z], [1.6, 0.07, 1.55], M.pale, { b: 0, tone: 0.86 + ((i * 5 + j * 7) % 6) * 0.035 }); }
  both((s) => { for (const [a, b] of [[from, rz + 6.6], [rz - 6.6, to]]) { block(K, [s * 3.55, 0.05, (a + b) / 2], [0.42, 0.07, a - b], M.night, { b: 0 }); both((q) => block(K, [s * 3.55 + q * 0.27, 0.06, (a + b) / 2], [0.09, 0.08, a - b], M.gold, { b: 0 })); } });
  for (let j = 0; j < 6; j++) { const l = 0.5 + 1.3 * Math.abs(sin(j * 2.7 + 1)); block(K, [-3.65 + j * 1.46, -0.35 - (j % 2) * 0.2, from + l / 2 - 0.1], [1.42, 0.75, l], j % 2 ? M.ivory : M.pale, { b: 0.06 }); }
  dial(K, 0, rz, 5.0, 0.04, [0.85, 4.2]); dial(K, 0, -52.4, 2.5, 0.07, [2.2, 5.4]); dial(K, 0, -64, 3, 0.07, [3.6, 0.6]); dial(K, 0, -76, 2.6, 0.07, [1, 2]);
  // rails, let go where the arch steps up on either hand
  const rail = (P) => parapet(K, P, 0, 1.0); both((s) => { rail([[s * W, from - 0.7], [s * W, from - 3.2], [s * W, rz + 7.4]]); rail(times(4, (i) => { const a = 0.62 + i * 0.2; return [s * sin(a) * (r - 0.25), rz + cos(a) * (r - 0.25)]; })); rail(times(4, (i) => { const a = PI - 0.62 - i * 0.2; return [s * sin(a) * (r - 0.25), rz + cos(a) * (r - 0.25)]; })); rail(times(9, (i) => [s * W, rz - 7.5 - i * 3.4])); });
  for (const [x, z] of [[-4.4, from - 0.7], [4.4, from - 0.7], [-4.4, -45.6], [4.4, -45.6], [-4.4, -59.1], [4.4, -59.1]]) { const S = new Kit(); lantern(S, 0, 0, 0, 0.62); K.put(S, place(x, 0.95, z)); }
  // what carries it: arches down to the rock, and the rock down to cloud
  for (const z of [-29.5, -49.5, -60.5, -71.5]) K.put(span(11, 8.2), place(0, -0.6, z, Q)); for (const [z, a, h, i] of [[-38, 9.6, 26, 2], [-55, 6, 20, 5], [-66, 6.4, 22, 7], [-79, 8, 24, 4]]) crag(K, 0, i === 2 ? -3.4 : -5.5, z, a, h, i);
  both((s) => K.put(flight(5.4, UP, 0, 5.8, { down: 4 }), place(s * (r + 5.6), 0, rz, -s * Q)));
  return K;
}
/* ---------- the arcades ---------- */
// s: the side. Bays of eleven metres one behind another, a clock tower among them; the last is broken
// the whole row is swung about a point half way along it
const splayed = (s) => place(s * SIDE, 0, -48, s * SPLAY).multiply(place(-s * SIDE, 0, 48));
export function arcade(s, tower) {
  const K = new Kit(), A = new Kit(), { w } = BAY, fill = s < 0 ? ['', 'clock', '', ''] : ['clock', '', '', '']; // along x, from the near end
  const x = [0, w, w * 2 + 6.4, w * 3 + 6.4]; // the piers stand half a bay to either side of these
  x.forEach((c, i) => { A.put(greatArch({ fill: fill[i], to: i === 3 ? (s < 0 ? 0.62 : 0.45) : 1 }), place(s < 0 ? c : -c, 0, 0, i === 3 && s > 0 ? PI : 0)); });
  for (const [i, c] of [-w / 2, w / 2, w * 1.5, w * 1.5 + 6.4, w * 2.5 + 6.4].entries()) { greatPier(A, s < 0 ? c : -c); overPier(A, s < 0 ? c : -c, i); if (i < 1) slab(A, (s < 0 ? c - 1 : -c + 1), BAY.spring + 0.9, 0, 1.6, BAY.top - BAY.spring - 0.9, 2.1, DYE.ashlar, { b: 0.05 }); }
  // turned to face the road: near end first, going away
  const R = new Kit(); { const K = R; K.put(A, place(s * SIDE, UP, -30.5, -s * Q)); const tz = -30.5 - (w * 1.5 + 3.2); K.put(tower, place(s * (SIDE + 0.4), UP + 3.2, tz, 0, 0.98));
  const lip = SIDE - 3.4; slab(K, s * (SIDE + 0.4), UP - 1.4, -48, 7.6, 1.4, 50, M.ivory, { b: 0.06 }); slab(K, s * (SIDE + 0.4), UP - 1.9, -48, 7.9, 0.5, 50.3, M.pale, { b: 0.1 }); slab(K, s * (SIDE + 0.4), UP - 3.4, -48, 7, 1.6, 49, M.wall, { b: 0.06 });
  parapet(K, times(4, (i) => [s * lip, -23.4 - i * 3.7]), UP, 1.0); parapet(K, times(10, (i) => [s * lip, -41.6 - i * 3.5]), UP, 1.0);
  for (const z of [-26, -45.4]) K.put(automaton(1.5), place(s * (SIDE - 2.7), UP, z, -s * Q + s * 0.25)); K.put(automaton(1.5), place(s * (SIDE - 2.7), UP, -60, -s * Q));
  } K.put(R, splayed(s)); for (const [z, a, h, i] of [[-27, 8.4, 25, 1], [-39, 8, 21, 6], [-51, 9, 28, 3], [-65, 8.6, 23, 8]]) crag(K, s * (SIDE + 0.6 + (z + 48) * SPLAY), -1.5, z, a, h, i + (s > 0 ? 3 : 0));
  return K;
}
// over the road: a girder for each weight, and at the end of it an arch of iron that never closed
export function overhead() {
  const K = new Kit(); for (const [, y, z] of HUNG) { K.put(truss(2 * (SIDE - (z + 48) * -SPLAY) - 2), place(0, y + 0.55, z, 0, [1, 1.25, 1.5])); for (const x of [-0.75, 0.75]) slab(K, x, y - 0.4, z, 0.28, 1.2, 0.9, M.iron); const W = new Kit(); cog(W, 1.1, 22, 0.16, M.bronze, { spokes: 6 }); K.put(W, place(0, y + 1.3, z + 0.95)); }
  both((s) => { const S = new Kit(); S.put(crane(), place(0, 0, 0, 0)); K.put(S, place(s * 8.6, 0, -86, s > 0 ? PI : 0)); crag(K, s * 8.6, -5, -86, 5, 18, 3 + s); }); return K;
}
/* ---------- the islands ---------- */
// [x, y, z, turned, how large]: a gate with a dome; and arches that led to it
export function islands(s) {
  const K = new Kit(), gate = pavilion(), P = s < 0 ? [[-34, -3, -31, 0.5, 1], [-49, -9, -14, 0.9, 0.95], [-40, 2, -62, 0.3, 1.15]] : [[37, -5, -26, -0.6, 0.95], [35, 1, -54, -0.3, 1.1], [54, -8, -40, -0.8, 1.1]];
  P.forEach(([x, y, z, a, k], i) => { K.put(gate, place(x, y, z, a, k)); crag(K, x, y - 2.6, z, 9.4 * k, 24, i + 2 + s); });
  // arches with nothing at either end
  const R = new Kit(); R.put(greatArch({ to: 0.55 }), place(0, 0, 0)); greatPier(R, -BAY.w / 2); for (const [x, y, z, a, k] of s < 0 ? [[-31, -7, -3, 1.1, 0.7], [-52, 0, -44, 0.4, 0.9]] : [[33, -9, -4, -2.1, 0.7], [47, 3, -66, -2.7, 0.9]]) { K.put(R, place(x, y, z, a, k)); crag(K, x - cos(a) * 5.5 * k, y - 2.4, z + sin(a) * 5.5 * k, 5.4 * k, 15, 5 + s); }
  // a bridge that arrives, and one that stops half way
  K.put(span(13, 3.4), place(s * 23.5, UP - 0.6, -33.5, -s * 0.12, [1.05, 1, 1])); parapet(K, times(4, (i) => [s * (18.4 + i * 3.3), -31.7 - i * 0.35]), UP - 0.5, 0.9);
  for (let i = 0; i < 5; i++) slab(K, s * (30 + i * 2.1), UP - 0.8 - i * 0.6 - (i % 2) * 0.25, -34 + i * 0.6, 1.9 - i * 0.15, 0.6, 3.1 - i * 0.3, i % 2 ? M.ivory : M.pale, { b: 0.06 });
  // chains, from the rock to the rock; it is not clear what they hold
  const iron = tint(M.iron, 1.5), [a, b, c] = P; for (const [p, q, sag] of [[[s * 19, 0.4, -27.5], [a[0] - s * 4, a[1] + 3.5, a[2] + 1], 4], [[s * 19, -0.5, -44], [(s < 0 ? c : b)[0] - s * 4, 3.5, (s < 0 ? c : b)[2] + 2], 5], [[a[0] + s * 3, a[1] + 3, a[2] + 4], [(s < 0 ? b : c)[0] - s * 3, -4, (s < 0 ? b : c)[2] - 3], 4]]) chain(K, p, q, iron, { r: 0.46, t: 0.11, sag });
  return K;
}
/* ---------- the floor's own edge ---------- */
const spot = (a, f, r = 17.62) => { const S = new Kit(); f(S); return [S, place(sin(a) * r, 0, -cos(a) * r, -a)]; };
export function leavings(ao = () => {}) {
  const K = new Kit(), at = (a, f, r = 1.3) => { K.put(...spot(a, f)); ao(sin(a) * 17.5, -cos(a) * 17.5, r); };
  // broken stone: [x, z, size, turned]
  const stones = (S, L) => { for (const [x, z, k, a] of L) { const B = new Kit(); block(B, [0, 0.3 * k, 0], [k, 0.6 * k, 0.75 * k], M.pale, { b: 0.07 * k }); S.put(B, place(x, 0, z, a, 1, 0.1 * sin(a * 7), 0.14 * sin(a * 5))); } };
  at(-0.62, (S) => { gearsLeaning(S, 0, -0.42, 0); stones(S, [[1.6, 0, 0.5, 0.4], [2.1, 0.2, 0.3, 1.2]]); }, 1.6);
  at(0.66, (S) => { stones(S, [[-1.2, -0.1, 0.8, 0.3], [-0.4, 0, 0.55, 1.3], [0.1, 0.35, 0.3, 2], [-1.9, 0.25, 0.32, 0.9]]); drift(S, 1.1, 0.0, 1.9, 0.9, 0.24, 2); }, 1.6);
  at(1.28, (S) => stones(S, [[-1.0, 0, 0.75, 0.7], [-0.2, 0.15, 0.4, 1.9], [0.4, -0.1, 0.55, 0.2]]), 1.5);
  at(-1.32, (S) => { stones(S, [[0.7, 0, 0.7, 0.2], [1.4, 0.15, 0.4, 1.1]]); drift(S, -0.6, 0.05, 1.8, 0.8, 0.22, 5); }, 1.5);
  at(-1.86, (S) => gearsLeaning(S, 0.4, -0.42, 0), 1.4); at(2.2, (S) => stones(S, [[0, 0, 0.6, 0.4], [0.7, 0.2, 0.35, 1.4]]), 1);
  for (const a of [-0.27, 0.27, -0.98, 0.98]) at(a, (S) => lantern(S, 0, 0, -0.25, 0.8), 0.7);
  for (const [a, r, l, y] of [[-0.8, 15.4, 3.2, 0.5], [0.5, 15.9, 2.4, 1.7], [1.35, 15.7, 2.8, 0.2], [-1.6, 15.8, 2.6, 1.2], [2.0, 15.5, 3.4, 2.6], [-2.45, 15.4, 3, 0.8], [0.0, 16.3, 2, 1.3]]) crack(K, sin(a) * r, -cos(a) * r, l, y);
  for (let i = 0; i < 12; i++) { const a = -0.85 + i * 0.05 + 0.03 * sin(i * 5), r = 16.2 - (i % 4) * 0.42, S = new Kit(); if (i % 3) cog(S, 0.1 + (i % 4) * 0.035, 8, 0.03, i % 2 ? M.gold : M.bronze, { spokes: 0 }); else hoop(S, 0.09, 0.13, 0.03, M.brass, { n: 9, b: 0 }); K.put(S, place(sin(a) * r, 0.07, -cos(a) * r, i, 1, -Q)); }
  return K;
}

/* ---------- what moves ---------- */
const dummy = new T.Object3D();
// n of one thing in one draw; each says every frame where it is
export function swarm(w, p, K, n, mat, move, shadow = false) {
  const m = new T.InstancedMesh(K.build(), mat, n); m.castShadow = shadow; m.receiveShadow = false; m.frustumCulled = false; m.position.set(p.x, 0, p.z); m.userData.hours = 1; w.g.add(m);
  const go = (t) => { for (let i = 0; i < n; i++) { dummy.position.set(0, 0, 0); dummy.rotation.set(0, 0, 0, 'XYZ'); dummy.scale.setScalar(1); move(dummy, i, t); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); } m.instanceMatrix.needsUpdate = true; };
  go(0); w.anim.push((t, steady) => go(steady ? 0 : t)); return m;
}
// The wheels up the inner face of the piers: [side, z, y, radius]. Those that touch turn against one another
const TRAIN = [-1, 1].flatMap((s) => [-25, -36, -53.4].flatMap((z, k) => [[4.0, 1.25], [6.6, 1.55], [9.4, 1.4], [11.7, 1.05]].map(([y, r], i) => [s, z + (i % 2 ? 0.35 : -0.35) + (k === 0 ? 0.6 : 0), y, r, i % 2 ? 1 : -1])));
// The stones of the road that is not there, and rock that never came down: [x, y, z, size]
const STEPS = [[-2.6, -0.9, -21.6, 1.1], [0.4, -0.5, -22.6, 1.25], [2.9, -1.3, -21.9, 0.9], [-0.9, -2.1, -20.9, 0.8], [-3.6, -1.6, -23.2, 0.7], [1.9, -2.6, -20.7, 0.65]];
const ROCKS = [[-24, 5, -40, 1.1], [-27, -4, -22, 1.6], [-44, 9, -36, 2.0], [27, 7, -38, 1.3], [29, -5, -18, 1.5], [44, 11, -48, 2.2], [-9, 21, -78, 1.0], [-20, 15, -88, 1.8], [24, 3, -84, 1.7], [-60, 4, -60, 3], [62, 6, -62, 3.2], [-30, -9, 6, 1.4]];
export function life(w, p, mat) {
  const wheel = new Kit(); cog(wheel, 1, rich() ? 22 : 14, 0.13, M.bronze, { spokes: rich() ? 6 : 4 }); swarm(w, p, wheel, TRAIN.length, mat, (o, i, t) => { const [s, z, y, r, d] = TRAIN[i]; o.position.set(s * (SIDE - 1.95 + (z + 48) * SPLAY), UP + y, z); o.rotation.set(0, s * (SPLAY - Q), (d * t * 0.32) / r, 'YXZ'); o.scale.set(r, r, 1.5); });
  const flag = new Kit(); slab(flag, 0, -0.35, 0, 1.7, 0.6, 1.4, M.ivory, { b: 0.09 }); block(flag, [0, 0.27, 0], [1.6, 0.06, 1.3], M.pale, { b: 0 }); swarm(w, p, flag, STEPS.length, mat, (o, i, t) => { const [x, y, z, k] = STEPS[i]; o.position.set(x, y + 0.16 * sin(t * 0.6 + i * 1.7), z); o.rotation.set(0.12 * sin(i * 3 + t * 0.3), i * 0.7, 0.14 * sin(i * 5 + t * 0.24)); o.scale.setScalar(k); });
  swarm(w, p, boulder(), ROCKS.length, mat, (o, i, t) => { const [x, y, z, k] = ROCKS[i]; o.position.set(x, y + 0.5 * sin(t * 0.25 + i * 2), z); o.rotation.set(0.2 * sin(i * 3), i + t * 0.03, 0.25 * sin(i * 7)); o.scale.setScalar(k); });
  // warm air between one row and the next
  if (rich()) for (const [x, y, z, r] of [[25, -4, -36, 12], [-25, -4, -36, 12], [0, 5, -80, 14]]) w.halos.push([p.x + x, y, p.z + z, r, 0x3a3226]);
}
