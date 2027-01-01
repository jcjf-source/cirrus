// The bench of the Ivory Throne with snow, ice and gilding on it. The grey basilica's colours say what each thing is made of.
import * as T from '../../../three.js';
import { Ivory, at, angle, len, lerp, polar, pick, unit, add, sub, cross, mix3 } from '../../ivory/made/bench.js';
import { rampAt, stepAt } from '../../ivory/made/ground.js';
import { C } from '../../ivory/stone.js';
import { palettes } from '../../realms/palettes.js';
import { H } from '../../hours/kit.js';
import { W } from '../stone.js';
import { INK, material } from './materials.js';

const { abs, max, min, hypot, ceil, round, sin, cos, PI, floor } = Math, TAU = 2 * PI;
export { at, angle, len, lerp, polar, pick, unit, add, sub, cross, mix3 };
export const c = (mat, ink = mat, k = 1) => [mat, INK[ink].map((v) => v * k)];
const coats = new Map(), say = (P, rows) => { for (const [t, m, i, k] of rows) if (P[t] !== undefined) coats.set(P[t], c(m, i ?? m, k)); };
say(palettes.winter, [['stone', 'wall'], ['pale', 'carved', 'pale'], ['marble', 'carved', 'pale'], ['base', 'wall', 'worn'], ['shade', 'slate'], ['slate', 'slate'], ['brass', 'metal', 'brass'], ['bronze', 'metal', 'bronze'], ['iron', 'iron'], ['gold', 'metal', 'gold']]);
say(H, [['brass', 'metal', 'brass'], ['bronze', 'metal', 'bronze'], ['iron', 'iron'], ['gold', 'metal', 'gold'], ['copper', 'metal', 'bronze'], ['stone', 'carved'], ['pale', 'carved', 'pale'], ['marble', 'carved', 'pale']]);
say(C, [['bone', 'figure', 'marble'], ['chalk', 'carved', 'pale'], ['white', 'marble'], ['ash', 'carved'], ['stone', 'wall'], ['grey', 'wall', 'worn'], ['slate', 'slate'], ['depth', 'slate', 'deep'], ['ink', 'iron', 'black'], ['iron', 'iron'], ['steel', 'metal', 'steel'], ['silver', 'metal', 'steel'], ['oak', 'wood', 'oak'], ['hide', 'wood', 'hide'], ['gilt', 'metal', 'gold'], ['gold', 'metal', 'brass'], ['bronze', 'metal', 'bronze'], ['brass', 'metal', 'brass']]);
say(W, [['snow', 'snow'], ['quartz', 'carved', 'pale'], ['ash', 'carved'], ['granite', 'wall'], ['slate', 'wall', 'worn'], ['night', 'slate', 'deep', 1.5], ['bronze', 'metal', 'bronze'], ['gold', 'metal', 'gold'], ['pale', 'metal', 'gold', 1.3], ['blue', 'ice'], ['deep', 'ice', 'abyss'], ['frost', 'ice', 'frost'], ['clear', 'ice', 'frost', 1.1], ['timber', 'wood', 'oak'], ['coal', 'wood', 'hide'], ['orange', 'ember'], ['fire', 'ember', 'fire'], ['flame', 'ember', 'flame']]);
coats.set(0x273241, c('iron')); // the sexton's iron
for (const t of [0x779dad, 0x7198b0, 0x688795, 0x82aac2, 0x75a1b7, 0x90afbf, 0x658da8]) coats.set(t, c('ice')); coats.set(0x96bccb, c('ice', 'frost'));
const nearest = (tone) => { const n = new T.Color(tone), o = new T.Color(); let best = c('carved'), d = 9; for (const [t, v] of coats) { o.set(t); const e = hypot(o.r - n.r, o.g - n.g, o.b - n.b); if (e < d) { d = e; best = v; } } return best; };
const FLAT = new Set(['flags', 'path', 'lake', 'shelf', 'pool', 'inlaid', 'inset', 'rime', 'glow', 'ember', 'pane', 'clear']), thin = { iron: 'inlaid', metal: 'inlaid', carved: 'inset', wall: 'inset', slate: 'inset', marble: 'inset', snow: 'inset', ice: 'rime' };

export class Winter extends Ivory {
  coat = (tone) => { if (Array.isArray(tone)) return tone; if (!coats.has(tone)) coats.set(tone, nearest(tone)); return coats.get(tone); };
  material = material;
  lot(mat) { return super.lot(mat === 'ice' && this.layer === 'steam' ? 'clear' : mat); }
  // what the grey model lays face by face is drawn as it is
  get batch() { return this.muted ? super.batch : { positions: [], face: (P, tone, k = 1) => this.polygon(P, this.coat(tone), k) }; }
  let_(tone) { const [m, ink] = this.coat(tone); return [thin[m] ?? m, ink]; }
  inlay(p, w, d, y, tone, a) { super.inlay(p, w, d, y, this.let_(tone), a); }
  slab(P, y, h, tone, top) { super.slab(P, y, h, !this.muted && !top && y >= 0 && y + h < 0.09 ? this.let_(tone) : tone, top); }
  // a great block of ice is never square
  box(p, w, d, y, h, tone, a = 0, what) { if (!this.muted && h > 3 && min(w, d) > 0.7 && this.coat(tone)[0] === 'ice' && this.layer !== 'surrounds') return void this.lump([p[0], this.y + y + h / 2, p[1]], [w * 0.52, h * 0.54, d * 0.56], p[0] + p[1], this.coat(tone), { detail: 5, a, base: -0.96, flat: 0.95, rough: 0.07 }); super.box(p, w, d, y, h, tone, a, what); }
  bar(l, r, w, y, h, tone, ...o) { super.bar(l, r, w, y, h, !this.muted && y >= 0 && y + h < 0.09 ? this.let_(tone) : tone, ...o); }
  ring(p, r, w, y, h, tone, ...o) { super.ring(p, r, w, y, h, !this.muted && y + h < 0.09 ? this.let_(tone) : tone, ...o); }
  floor(x, z) { return this.y + (this.sunk ? 0 : this.c.sink(x, z)); }
  slope(x, z) { let s = 0; for (const q of this.c.all) if (hypot(x - q.o[0], z - q.o[1]) < q.R * 1.45) s = min(s, max(stepAt(q, x, z), rampAt(q, x, z))); return s; }
  // a strip that lies on the floor from p to q
  strip(p, q, w, y, coat, off = 0) { const L = len(p, q), a = angle(p, q); if (L < 0.05) return; const bent = !this.sunk && this.c.uneven(lerp(p, q, 0.5), L / 2 + 1), n = bent ? ceil(L / 0.3) : max(1, ceil(L / 5)); this.sheet(Array.from({ length: n + 1 }, (_, i) => { const e = lerp(p, q, i / n); return [-1, 1].map((s) => { const u = at(e, a, 0, off + (s * w) / 2); return [u[0], this.y + (this.sunk ? 0 : this.slope(...e)) + y, u[1]]; }); }), coat, { flip: true, uv: (i, j, e) => [e[0], e[2]] }); }

  /* ---------- snow ---------- */
  // what has settled on a flat top: a pillow, fuller in the middle, its rim a little over the edge
  cap(p, w, d, y, a = 0, h = 0.16, seed = p[0]) {
    if (this.muted) return; const far = this.layer === 'surrounds', n = far ? 3 : max(4, min(8, round(w / 0.5) + 2)), m = far ? 3 : max(4, min(8, round(d / 0.5) + 2));
    this.sheet(Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => { const u = (i / n) * 2 - 1, v = (j / m) * 2 - 1, e = max(abs(u), abs(v)), f = (1 - abs(u) ** 4) * (1 - abs(v) ** 4), q = at(p, a, u * w * 0.53, v * d * 0.53); return [q[0], this.y + y - (e > 0.99 ? 0.07 : 0) + h * f ** 0.5 * (0.75 + 0.5 * pick(i + seed, j, 3)), q[1]]; })), c('snow'), { flip: true, uv: (i, j, q) => [q[0], q[2]] });
  }
  // what has settled along a ledge, a rail or the back of an arch. P: points in space, w: across; side: which way across lies
  ledge(P, w, h = 0.14, side, seed = P[0][0]) {
    if (this.muted || P.length < 2) return; const pts = [P[0]]; for (let i = 1; i < P.length; i++) { const L = hypot(...sub(P[i], P[i - 1])), n = this.layer === 'surrounds' ? 1 : max(1, round(L / 0.8)); for (let j = 1; j <= n; j++) pts.push(mix3(P[i - 1], P[i], j / n)); } const N = pts.length, K = [[-0.5, -0.5], [-0.56, 0.1], [-0.3, 0.85], [0.06, 1], [0.34, 0.8], [0.56, 0.1], [0.5, -0.5]];
    this.sheet(pts.map((p, i) => { const d = unit(sub(pts[min(N - 1, i + 1)], pts[max(0, i - 1)])), s = side ?? unit(cross(d, [0, 1, 0])), u = unit(cross(s, d)), end = i === 0 || i === N - 1 ? 0.25 : 1, t = end * (0.62 + 0.75 * pick(i, seed, 5)); return K.map(([x, y]) => [0, 1, 2].map((q) => p[q] + s[q] * x * w * (0.9 + 0.2 * pick(i, seed)) + u[q] * y * h * (y > 0 ? t : 1))); }), c('snow'), { flip: side ? cross(side, unit(sub(pts[1], pts[0])))[1] < 0 : true, uv: (i, j, q) => [q[0] + q[1], q[2]] });
  }
  // a drift, its steep side towards -v
  mound(p, a, w, d, h, y = 0, seed = p[0] + p[1]) {
    if (this.muted) return; const n = 20, m = 7, flat = y === 0; this.sheet(Array.from({ length: m + 1 }, (_, i) => Array.from({ length: n }, (_, j) => { const t = (j / n) * TAU, s = i / m, r = s * (1 + 0.16 * sin(t * 2 + seed) + 0.1 * sin(t * 3 + seed * 3) + 0.06 * sin(t * 7 + seed)), q = at(p, a, cos(t) * r * w * 0.5, sin(t) * r * d * 0.5 - (1 - s) * d * 0.12), g = flat ? this.floor(...q) - this.y : y; return [q[0], this.y + g + 0.012 + h * (1 - s * s) ** 1.5 * (0.86 + 0.28 * sin(t * 2 + s * 5 + seed)), q[1]]; })), c('snow'), { around: true, flip: true, uv: (i, j, q) => [q[0], q[2]] });
  }
  /* ---------- ice ---------- */
  // one icicle from its root o down to a tip l below it
  drip(o, r, l, lean = [0, 0], n = 5) { const seed = o[0] * 7 + o[2], R = [[1.25, 0], [0.86, 0.07], [0.62, 0.3], [0.4, 0.58], [0.19, 0.84], [0.02, 1]], rough = this.layer === 'surrounds' ? [R[0], R[2], R[5]] : R; this.sheet(rough.map(([k, t], i) => Array.from({ length: n }, (_, j) => { const e = (j / n) * TAU + seed, g = r * k * (1 + 0.22 * sin(i * 2.3 + seed)); return [o[0] + cos(e) * g + lean[0] * t * l, o[1] - t * l, o[2] + sin(e) * g + lean[1] * t * l]; })), c('fang', 'frost'), { around: true, along: true, flip: true }); }
  // a row of them under an edge from A to B (points in space), the longest no longer than l
  hang(A, B, l, { gap = 0.34, r = 0.075, skip = 0.25, seed = A[0] + B[2] } = {}) { if (this.muted) return; const L = hypot(...sub(B, A)), n = floor(L / gap); for (let i = 0; i < n; i++) { if (pick(i, seed, 9) < skip) continue; const t = (i + 0.3 + 0.4 * pick(i, seed)) / n, wave = 0.5 + 0.5 * sin(t * L * 0.9 + seed), s = (0.18 + 0.82 * pick(seed, i) ** 2) * (0.35 + 0.65 * wave); this.drip(mix3(A, B, t), r * (0.6 + 0.9 * s), l * s + 0.12); } }
  // a tapered crystal from o along d: six unequal sides, a cut head
  spar(o, d, r, l, coat = c('ice'), seed = o[0] + o[2], head = 0.24) { const D = unit(d), u = unit(cross(D, abs(D[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), v = cross(D, u), N = 6, turn = pick(seed, 1) * TAU, R = Array.from({ length: N }, (_, j) => 0.8 + 0.42 * pick(j, seed)), ring = (h, k, sh = 0) => Array.from({ length: N }, (_, j) => { const t = turn + ((j + 0.5 * (pick(j, seed, 2) - 0.5)) / N) * TAU, g = r * R[j] * k; return [0, 1, 2].map((q) => o[q] + D[q] * (h + sh * cos(t - turn) * r) + u[q] * cos(t) * g + v[q] * sin(t) * g); }); const A = ring(0, 1), B = ring(l * (1 - head), 0.86, 0.35), T_ = add(add(o, D, l), u, r * 0.25 * (pick(seed, 4) - 0.5)); for (let j = 0; j < N; j++) { const i = (j + 1) % N; this.polygon([A[j], A[i], B[i], B[j]].reverse(), coat, 0.9 + 0.2 * pick(j, seed, 6)); this.polygon([B[j], B[i], T_].reverse(), coat, 1 + 0.2 * pick(j, seed, 7)); } }
  flush() { const { g } = this.c.w, first = g.children.length; super.flush(); for (const m of g.children.slice(first)) m.traverse((o) => { const mat = o.name.split(' / ').at(-1); if (FLAT.has(mat)) o.castShadow = false; if (mat === 'clear') o.renderOrder = 5; if (mat === 'rime') o.renderOrder = 1; }); }
}
