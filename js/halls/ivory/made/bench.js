// The bench of the Silent Sea (sea/made/bench.js) with the stone, bronze and cloth of the throne on it. What the grey level lays on its floors
// follows them down into a sunken court, and the ways are laid with one torn carpet instead of coloured strips.
import * as T from '../../../three.js';
import { Finished, pick, at, angle, len, lerp, polar, unit, add, sub, cross, mix3 } from '../../sea/made/bench.js';
import { C } from '../stone.js';
import { palettes } from '../../realms/palettes.js';
import { INK, material } from './materials.js';

const { abs, max, min, hypot, floor, ceil, round, sin, cos, PI } = Math;
export { at, angle, len, lerp, polar, pick, unit, add, sub, cross, mix3 };
const H = palettes.ivory, coats = new Map();
const say = (tone, mat, ink = mat, k = 1) => coats.set(tone, [mat, INK[ink].map((v) => v * k)]);
for (const [t, m, i, k] of [
  ['bone', 'figure', 'ivory'], ['chalk', 'carved', 'pale'], ['white', 'marble'], ['ash', 'carved'], ['stone', 'wall'], ['grey', 'wall', 'worn'], ['slate', 'slate'], ['depth', 'slate', 'deep', 1.3], ['ink', 'metal', 'iron'], ['shadow', 'cloth', 'blood'],
  ['iron', 'metal', 'iron'], ['steel', 'metal', 'steel', 0.7], ['silver', 'metal', 'steel'], ['oak', 'wood', 'oak'], ['hide', 'wood', 'hide'], ['gilt', 'metal', 'gold'], ['gold', 'metal', 'brass'], ['bronze', 'metal', 'bronze'], ['brass', 'metal', 'brass', 0.8],
  ['red', 'cloth', 'velvet'], ['velvet', 'cloth', 'blood'], ['hem', 'cloth', 'velvet', 1.3], ['cloth', 'cloth', 'velvet', 0.8], ['coal', 'ember', 'ember', 0.25], ['fire', 'ember'], ['light', 'ember'],
]) say(C[t], m, i ?? m, k);
for (const [t, m, i] of [['stone', 'wall'], ['pale', 'carved'], ['marble', 'carved', 'pale'], ['base', 'wall', 'worn'], ['shade', 'slate'], ['brass', 'metal'], ['bronze', 'metal'], ['iron', 'metal'], ['gold', 'metal'], ['dark', 'slate', 'deep']]) say(H[t], m, i ?? (m === 'metal' ? t : m));
const nearest = (c) => { const n = new T.Color(c); let best = ['carved', INK.carved], d = 9; const o = new T.Color(); for (const [t, v] of coats) { o.set(t); const e = hypot(o.r - n.r, o.g - n.g, o.b - n.b); if (e < d) { d = e; best = v; } } return best; };
const thin = { metal: 'inlaid', carved: 'inset', wall: 'inset', slate: 'inset', marble: 'inset', figure: 'inset' };

const LEVEL = new Set(['chequer', 'grand', 'flags', 'black', 'ring', 'carpet', 'inlaid', 'inset', 'ember', 'pane']);

export class Ivory extends Finished {
  constructor(c, part, y = part.y ?? 0) { super(c, part, y); this.folder = c.lay.visit.folder; this.palette = c.palette; }
  coat = (color) => { if (Array.isArray(color)) return color; if (!coats.has(color)) coats.set(color, nearest(color)); return coats.get(color); };
  material = material;
  // courses of stone lie level, whichever way a wall runs
  grain(mat, N) { if (mat !== 'wall' && mat !== 'rock') return; if (abs(N[1]) > 0.75) return (p) => [p[0], p[2]]; const l = hypot(N[0], N[2]) || 1, a = -N[2] / l, b = N[0] / l; return (p) => [p[0] * a + p[2] * b, p[1]]; }
  /* ---------- the sunken courts ---------- */
  // p: where a thing stands. It is drawn as deep as the floor lies there
  low(p, f) { if (this.sunk || !Array.isArray(p) || p.length !== 2 || typeof p[0] !== 'number') return f(); const s = this.c.sink(p[0], p[1]); this.sunk = true; this.y += s; try { return f(); } finally { this.y -= s; this.sunk = false; } }
  floor(x, z) { return this.y + (this.sunk ? 0 : this.c.sink(x, z)); }
  box(p, w, d, y, h, color, a = 0, what) { if (this.muted) return; if (y >= 0 && y + h < 0.09 && h < 0.07) return this.inlay(p, w, d, y, color, a); this.low(p, () => super.box(p, w, d, y, h, color, a, what)); }
  slab(P, y, h, color, top) { if (this.muted) return; const c = P.reduce((s, p) => [s[0] + p[0] / P.length, s[1] + p[1] / P.length], [0, 0]); if (!top && y >= 0 && y + h < 0.09) { const [m, ink] = this.coat(color), n = thin[m] ?? m; return this.fan(P.map((p) => [p[0], this.floor(...p) + y + h, p[1]]), [n, ink]); } this.low(c, () => super.slab(P, y, h, color, top)); }
  drum(p, r, y, h, color, n, r2, a) { if (this.muted) return; if (y >= 0 && y + h < 0.09 && !(r2 < r * 0.9)) { const N = max(12, min(64, round(r * 9))); return this.slab(Array.from({ length: N }, (_, i) => polar(p, r, (i * 360) / N)), y, h, color); } this.low(p, () => super.drum(p, r, y, h, color, n, r2, a)); }
  ring(p, r, w, y, h, color, start = 0, end = 360, n) { if (this.muted) return; if (y + h >= 0.09) return this.low(p, () => super.ring(p, r, w, y, h, color, start, end, n)); const [m, ink] = this.coat(color), N = max(6, ceil(((end - start) / 360) * (20 + r * 5))); const row = (i) => [r - w, r].map((R) => { const q = polar(p, R, start + ((end - start) * i) / N); return [q[0], this.floor(...q) + y + h, q[1]]; }), broken = !this.sunk && w < 1 && this.c.step; // no line of metal runs along a stair
    let run = []; const put = () => { if (run.length > 1) this.sheet(run, [thin[m] ?? m, ink], { flip: false, uv: (i, j, q) => [q[0], q[2]] }); run = []; }; for (let i = 0; i <= N; i++) { const a = row(i); if (broken && a.some(([x, , z]) => broken(x, z))) { put(); continue; } run.push(a); } put(); }
  // what is let into a floor: a flat strip that lies on it, down the steps as well
  inlay(p, w, d, y, color, a) { const [m, ink] = this.coat(color), n = max(1, ceil(w / 0.9)), q = max(1, ceil(d / 0.9)), level = !this.c.uneven(p, hypot(w, d) / 2), N = level ? 1 : n, Q = level ? 1 : q; this.sheet(Array.from({ length: N + 1 }, (_, i) => Array.from({ length: Q + 1 }, (_, j) => { const e = at(p, a, (i / N - 0.5) * w, (j / Q - 0.5) * d); return [e[0], this.floor(...e) + y + 0.006, e[1]]; })), [thin[m] ?? m, ink], { flip: true, uv: (i, j, e) => [e[0], e[2]] }); }
  fan(P, c) { let s = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; s += p[0] * q[2] - q[0] * p[2]; } this.polygon(s > 0 ? P.slice().reverse() : P, c); }
  /* ---------- carpets ---------- */
  // over: [x, z] across the way at each stop, how high it lies there. The cloth is one sheet, a little rucked, and its colour is told by the shader
  cloth(stops, width, { torn = 1, tone = 1, over = false } = {}) {
    const m = max(3, round(width / (over ? 0.35 : 0.8))), seed = stops[0][0][0]; let run = pick(seed, stops[0][0][1]) * 40, last = null; const rows = stops.map(([p, a, y]) => { if (last) run += hypot(p[0] - last[0], p[1] - last[1], y - last[2]); last = [...p, y]; const V = run; return Array.from({ length: m + 1 }, (_, i) => { const u = i / m, q = at(p, a, 0, (u - 0.5) * width), h = 0.022 + 0.004 * max(0, sin(q[0] * 0.9 + sin(q[1] * 0.7) * 2) * sin(q[1] * 1.1 + q[0] * 0.23)) ** 2; return Object.assign([q[0], (over ? this.crest(q) : y) + h, q[1]], { uv: [u, V] }); }); });
    this.sheet(rows, ['carpet', [tone, width / 10, torn]], { uv: (i, j, p) => p.uv, flip: true });
  }
  lay(p, q, width, o) { const L = len(p, q), a = angle(p, q); if (L < 0.2) return; const uneven = this.c.uneven(lerp(p, q, 0.5), L / 2), n = max(1, ceil(L / (uneven ? 0.2 : 0.7))); this.cloth(Array.from({ length: n + 1 }, (_, i) => { const e = lerp(p, q, i / n); return [e, a, this.floor(...e)]; }), width, { ...o, over: uneven }); }
  // the highest that the floor stands within a hand's breadth
  crest([x, z]) { let h = -Infinity; for (const [a, b] of [[0, 0], [0.32, 0], [-0.32, 0], [0, 0.32], [0, -0.32], [0.23, 0.23], [-0.23, 0.23], [0.23, -0.23], [-0.23, -0.23]]) h = max(h, this.floor(x + a, z + b)); return h; }
  run(b, offset, width, tone, dy = 0.022) {
    if (this.muted) return; const [m] = this.coat(tone); if (m !== 'cloth') { if (width > 0.5) return super_run(this, b, offset, width, tone, dy); return; } if (width < 1) return;
    const a = angle(b.A, b.C), P = (t) => at(b.A, a, t, offset), S = []; for (const [s, e, y, z] of b.parts) { if (abs(y - z) < 0.01) { const n = max(1, ceil((e - s) / 0.8)); for (let i = 0; i <= n; i++) S.push([P(s + ((e - s) * i) / n), a, y]); } else for (let i = 0; i < b.steps; i++) { const h = y + ((z - y) * (i + 0.5)) / b.steps, u = s + ((e - s) * i) / b.steps, v = s + ((e - s) * (i + 1)) / b.steps; S.push([P(u + 0.01), a, h], [P(v - 0.01), a, h]); } } this.cloth(S, width);
  }
  /* ---------- tools for carved work ---------- */
  // a point in the upright plane through p that runs along a: u along it, h up, v out of it towards the front
  up(p, a, u, h, v = 0) { const q = at(p, a, u, v); return [q[0], this.y + h, q[1]]; }
  // a bar of chamfered stone that follows points [u, h] in such a plane
  trace(p, a, P, w, d, c, v = 0, plain = this.layer === 'surrounds') { this.beam(P.map(([u, h]) => this.up(p, a, u, h, v)), w, d, c, { up: [-sin(a), 0, cos(a)], plain }); }
  // A moulding swept along the ground from point to point. profile: [out, up] from the wall's face
  mould(P, y, profile, c, { closed = false } = {}) {
    const n = P.length, dir = (p, q) => { const l = len(p, q) || 1; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; }; const N = P.map((p, i) => { const a = closed || i ? dir(P[(i + n - 1) % n], p) : dir(p, P[1]), b = closed || i < n - 1 ? dir(p, P[(i + 1) % n]) : a, s = [a[1] + b[1], -a[0] - b[0]], l = hypot(...s) || 1, k = 1 / max(0.5, (s[0] / l) * b[1] - (s[1] / l) * b[0]); return [(s[0] / l) * k, (s[1] / l) * k]; });
    const rows = P.map((p, i) => profile.map(([o, h]) => [p[0] + N[i][0] * o, this.y + y + h, p[1] + N[i][1] * o])); if (closed) rows.push(rows[0]);
    for (let j = 0; j < profile.length - 1; j++) for (let i = 0; i < rows.length - 1; i++) this.sheet([[rows[i][j], rows[i][j + 1]], [rows[i + 1][j], rows[i + 1][j + 1]]], c, { along: true, flip: true });
  }
  // a bar with four faces only, where nobody comes near enough to see its worn edges
  beam(P, w, h, c, o = {}) { if (!o.plain) return super.beam(P, w, h, c, o); const up = o.up ?? [0, 1, 0], m = P.length, K = [[-w / 2, h / 2], [w / 2, h / 2], [w / 2, -h / 2], [-w / 2, -h / 2]], rows = P.map((p, i) => { const d = unit(sub(P[min(m - 1, i + 1)], P[max(0, i - 1)])), s = unit(cross(d, up)), u = cross(s, d); return K.map(([x, y]) => [0, 1, 2].map((q) => p[q] + s[q] * x + u[q] * y)); }); for (let j = 0; j < 4; j++) this.sheet(rows.map((r) => [r[j], r[(j + 1) % 4]]), c, { along: true, flip: true }); }
  // a flat wall between two corners, its courses level
  wall(p, q, y0, y1, c = ['wall', INK.wall], { flip = false, k = 1 } = {}) { const a = [p[0], this.y + y0, p[1]], b = [q[0], this.y + y0, q[1]], e = [q[0], this.y + y1, q[1]], d = [p[0], this.y + y1, p[1]], g = this.grain('wall', unit(cross(sub(b, a), sub(d, a)))), L = this.lot(c[0]), N = unit(cross(sub(b, a), sub(d, a))).map((v) => (flip ? -v : v)), id = [a, b, e, d].map((P) => L.v(P, N, c[1], k, ...g(P))); if (flip) { L.t(id[0], id[2], id[1]); L.t(id[0], id[3], id[2]); } else { L.t(id[0], id[1], id[2]); L.t(id[0], id[2], id[3]); } }
  /* ---------- things that move ---------- */
  flush() {
    const { w, motions } = this.c, first = w.g.children.length; super.flush(); for (const mesh of w.g.children.slice(first)) { if (mesh.userData.layer === 'niche') mesh.receiveShadow = false; if (LEVEL.has(mesh.name.split(' / ').at(-1))) mesh.castShadow = false; }
    for (const mesh of w.g.children.slice(first)) { const m = motions.find((v) => v.id === mesh.userData.layer); if (!m) continue; if (!m.mesh) { m.mesh = new T.Group(); m.mesh.name = m.id; w.g.add(m.mesh); m.centre = new T.Vector3(...m.pivot); m.axis = m.kind === 'turn' || m.kind === 'slide' ? new T.Vector3(0, 1, 0) : new T.Vector3(-sin(m.a), 0, cos(m.a)); } mesh.userData.layer = m.layer; m.mesh.add(mesh); }
    this.batches.clear();
  }
}
function super_run(k, b, offset, width, tone, dy) { const a = angle(b.A, b.C), P = (t) => at(b.A, a, t, offset); for (const [s, e, y] of b.parts) { const was = k.y; k.y = y; k.inlay(lerp(P(s), P(e), 0.5), e - s, width, dy - 0.02, tone, a); k.y = was; } }
void floor; void PI;
