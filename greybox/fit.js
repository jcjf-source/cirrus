// Holds the grey masses against docs/BUILDING_LEVELS.md with the checks that the finished halls use (js/halls/fit.js):
// what floats, which arch has no footing, what hangs from nothing, and whether the fights and the ways into them are clear.
import { faults, record } from '../js/halls/fit.js';
import { height, move, onPath, surface, walkable } from '../js/editor/floor.js';

const { max, hypot } = Math, sub = (a, b) => a.map((v, i) => v - b[i]), mid = (P) => [0, 1, 2].map((k) => P.reduce((t, p) => t + p[k], 0) / P.length);
const unit = (a) => { const l = hypot(...a) || 1; return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const DEEP = -19; // far masses go down to the rock under the clouds: whatever reaches this height stands on it

// Every mass is a box, or a drum that is written down as the box just inside it
export function stoneOf(box, what, of) {
  const [A, B] = box.ends, a = mid(A), b = mid(B), n = A.length, t = unit(sub(b, a)), u = n === 4 ? unit(sub(A[1], A[0])) : unit(sub(A[0], a)), w = unit(cross(t, u)), v = unit(cross(w, t)), c = mid([a, b]), k = n > 4 && n !== 8 ? 0.94 : n === 4 ? 1 : 0.92;
  const axes = [v, t, w], h = axes.map((x) => max(...[...A, ...B].map((p) => Math.abs(dot(sub(p, c), x)))) * (x === t ? 1 : k));
  return { c, A: axes, h, r: [0, 1, 2].map((i) => axes.reduce((s, x, j) => s + Math.abs(x[i]) * h[j], 0)), what, of };
}
export function fits(built) {
  const { floor, pieces } = built, fit = record();
  for (const p of pieces) { for (const b of p.boxes) if (b.ends) fit.stones.push(stoneOf(b, p.what === 'islet' ? 'adrift' : p.what, b.of ?? p)); fit.feet.push(...p.feet); fit.hung.push(...p.hung); }
  for (const b of built.stones) fit.stones.push(stoneOf(b, 'rim', b));
  const F = 1e4; fit.decks.push({ y: DEEP, P: [[-F, -F], [F, -F], [F, F], [-F, F]] });
  for (const r of floor.rooms) if (r.item.clear) fit.circles.push({ what: r.item.id, x: r.center.x, z: r.center.y, radius: r.item.clear / 2 - 0.5 });
  for (const r of floor.roads) { const w = Math.min(3, r.item.width - 1.2), a = onPath(r, r.entry - 3), b = onPath(r, r.leave + 3); fit.approaches.push({ what: r.item.id, a: [a.x, a.y], b: [b.x, b.y], width: w }); }
  const lay = { P: [], shapeOf: (x, y) => surface(floor, { x, y })?.item, ground: (x, y) => height(floor, { x, y }), keep: ({ x, z }, r) => (walkable(floor, { x, y: z }, r) ? { x, z } : { x: x + 1, z }) };
  return faults(fit, lay);
}
