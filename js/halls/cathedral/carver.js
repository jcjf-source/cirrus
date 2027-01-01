// The stone, bronze and wax that take the place of a grey level of the inner cathedral. The rooms still ask for piers, arches, arcades and
// ruins through ./vault.js and in plan metres; a Carver answers with the real thing. q is the workplace of a room (vigil/layout.js).
import { T } from '../../gfx.js';
import { closeArea } from '../pack.js';
import { arch, jambs, tracery, wall, within, broken } from '../gothic.js';
import { vaultBay } from '../choir-kit.js';
import { cluster, glow, mound, taper } from '../vigil/candles.js';
import { SIDES, column, line, masonry, parapet } from '../vigil/masonry.js';
import { brass, bronze, chandelier, iron, swag } from '../vigil/props.js';
import { sconce } from '../processional/building.js';
import { sheetOf } from './ironwork.js';
import { crane, winch } from './tackle.js';
import { Blocks, C, angle, at, box2, len, lerp, polar } from './blocks.js';

const { sin, cos, PI, abs, max, min, hypot, atan2, round, sqrt } = Math, H = PI / 2, TAU = PI * 2;
const TONE = new Map([[C.bed, 0.3], [C.base, 0.42], [C.course, 0.54], [C.ash, 0.47], [C.stone, 0.58], [C.light, 0.68], [C.chalk, 0.74], [C.floor, 0.6], [C.path, 0.64], [C.seam, 0.4], [C.recess, 0.3]]);
const METAL = new Map([[C.iron, iron], [C.brass, brass], [C.mark, bronze]]);

export class Carver extends Blocks {
  constructor(c, p, q, y = p.y, { far = false } = {}) { super(c, p, y); Object.assign(this, { q, S: q.S, M: q.M, far, carve: true, middle: [p.x ?? 0, p.z ?? 0], clear: c.lay.items?.get(p.id)?.clear ?? 0 }); }
  tone(colour) { return (TONE.get(colour) ?? 0.5) * (this.far ? 0.82 : 1); }
  // what a colour of the grey level is made of here, if not of stone. A room may have its own idea of it (k.skin)
  metal(colour) { return this.skin?.get(colour) ?? METAL.get(colour); }
  record() {} // the stones write themselves down
  free(x, z, r = 0) { return this.c.lay.shapeOf(x, z)?.id === this.part.id && hypot(x - this.middle[0], z - this.middle[1]) > this.clear / 2 + r; }
  // which way it is to the middle of the room
  inward(p) { const d = [this.middle[0] - p[0], this.middle[1] - p[1]], l = hypot(...d) || 1; return d.map((v) => v / l); }

  /* ---------- plain masses ---------- */
  box(p, w, d, y, h, colour = C.stone, a = 0, what = 'block') {
    if (this.layer === 'panel') { this.leaf(p, w, d, y, h, colour, a); return; }
    if (h < 0.05 && what === 'block') return; // a mark on the floor of the grey level
    const { S, M } = this, Y = this.y + y, metal = this.metal(colour); if (metal) { M.child([p[0], Y + h / 2, p[1]], -a).box([0, 0, 0], [w, h, d], metal, 0, min(0.03, h / 5)); return; }
    const t = this.tone(colour), big = this.far ? 5 : 1.7;
    S.part(what, () => { if (h <= big * 0.72 && max(w, d) <= big * 1.6) S.block(p[0], Y + h / 2, p[1], w - 0.012, h, d, -a, t, { b: min(0.05, h / 5) }); else masonry(this.q, p[0], Y, p[1], w, h, d, -a, t, this.far ? { row: 2.5, long: 4.4 } : { row: 0.68, long: 1.35 }); });
  }
  drum(p, r, y, h, colour = C.stone, n = 12, r2 = r, a = 0, what = 'block') {
    const metal = this.metal(colour), g = new T.CylinderGeometry(r2, r, h, n < 9 ? n : 24), at3 = [p[0], this.y + y + h / 2, p[1]], yaw = -a + (n < 9 ? PI / n : 0);
    if (metal) this.M.put(g, at3, metal, yaw); else this.S.part(what, () => this.S.add(g, at3, { r: [0, yaw, 0], tone: this.tone(colour) }));
  }
  ring(p, r, w, y, h, colour = C.light, start = 0, end = 360) {
    if (h < 0.05) return; const n = max(3, round((((end - start) / 360) * TAU * r) / 1.4));
    for (let i = 0; i < n; i++) { const b = start + ((end - start) * (i + 0.5)) / n, q = polar(p, r - w / 2, b); this.box(q, (TAU * r * (end - start)) / 360 / n, w, y, h, colour, (b * PI) / 180); }
  }
  shell(low, high, colour) {
    if (this.layer === 'panel') { super.shell(low, high, colour); return; }
    const pos = [], face = (P) => { for (let i = 2; i < P.length; i++) pos.push(...P[0], ...P[i - 1], ...P[i]); }, top = [...high]; face(low); low.forEach((v, i) => { const j = (i + 1) % low.length; face([v, high[i], high[j], low[j]]); }); face(top.reverse());
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); const metal = this.metal(colour); if (metal) { this.M.put(g, [0, 0, 0], metal); return; } this.S.part(this.layer === 'vaults' ? 'web' : 'block', () => this.S.add(g, [0, 0, 0], { tone: this.tone(colour), jit: 0.03, size: this.far ? 7 : 4 }));
  }
  footing(p, w, d, h, a = 0) { S_foot(this, p, w, d, h, a); this.fit?.decks.push({ y: this.y, P: box2(p, w, d, a) }); }

  /* ---------- what ./vault.js asks for ---------- */
  pier(p, h, w, a, { y = 0, shade = C.stone, snapped = false } = {}) {
    const n = this.inward(p), r = (w + 0.3) / 3, foot = [p[0] + n[0] * r * 1.8, p[1] + n[1] * r * 1.8], lit = !y && [[0, 0], [0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]].every(([u, v]) => this.free(foot[0] + u, foot[1] + v, 0.6)), tone = this.tone(shade), k = Math.abs(sin(p[0] * 7.3 + p[1] * 3.1));
    column(this.q, p[0], p[1], this.y + y, w, h, -a, { n: w > 2.3 ? 12 : 8, mouth: lit && k < 0.75 ? n : undefined, wax: snapped ? 0.6 : y > 5 || h > 9 ? 0 : 0.25, snapped, tone });
    if (lit && h > 6 && k > 0.35) for (const s of w > 2.3 ? SIDES : [k > 0.7 ? 1 : -1]) { const b = atan2(n[0], n[1]) + s * 0.62, m = [sin(b), cos(b)]; sconce(this.q, p[0] + m[0] * r * 1.16, this.y + 3.5 + s * 0.12, p[1] + m[1] * r * 1.16, m, { torch: k > 0.8, k: 1.15 }); }
  }
  // how an arch of the grey level is drawn here: its edge, and its size
  bow(p, q, spring, rise, { band = 0.78, depth = 1.45, cut = [1, 1], color = C.stone, trim = false, offset = 0 } = {}) {
    const L = len(p, q), a = angle(p, q), [u, v] = [at(p, a, 0, offset), at(q, a, 0, offset)], n = u[0] < v[0] - 0.02 || (abs(u[0] - v[0]) <= 0.02 && u[1] > v[1]) ? 1 : -1, d = [(v[0] - u[0]) / L, (v[1] - u[1]) / L];
    const e = line(this.c, { x: u[0], y: u[1] }, { x: v[0], y: v[1] }, { x: d[1] * n, y: -d[0] * n }, this.y + spring), turned_ = e.t[0] * d[0] + e.t[1] * d[1] < 0, orders = band > 1.25 ? 4 : band > 0.6 ? 3 : 2;
    return [e, { y: this.y + spring, w: L, spring: 0, q: max(0.52, min(1.6, (rise / L) ** 2 + 0.25)), orders, t: band / orders, deep: depth, back: min(0.18, (depth - 0.3) / (2 * orders)), tone: this.tone(color) * 1.02, piece: this.far ? 2.6 : L > 14 ? 1.15 : 0.72, whole: turned_ ? [cut[1], cut[0]] : cut, hood: trim && !this.far }];
  }
  arch(p, q, spring, rise, opt = {}) {
    if (len(p, q) < 0.8) return; const { S } = this, [e, o] = this.bow(p, q, spring, rise, opt), band = o.t * o.orders, whole = o.whole[0] === 1 && o.whole[1] === 1;
    S.part('impost', () => { for (const s of SIDES) if (o.whole[s < 0 ? 0 : 1] > 0) { const [x, z] = e.at(s * (o.w / 2 + band / 2)); S.block(x, o.y - 0.13, z, band + 0.24, 0.3, o.deep + 0.24, e.yaw, o.tone * 1.12, { b: 0.05 }); } });
    arch(S, e, o); if (!opt.spandrel || !whole) return;
    const top = this.y + opt.spandrel, low = broken(-0.5, 0, p[0] * 3 + q[1], 1.6); wall(S, e, { from: -o.w / 2 - band * 1.3, to: o.w / 2 + band * 1.3, y: o.y, top: (u) => top + (this.far ? 0 : low(u) * 0.5), hole: within(o.w, o.y, o.q, band - 0.05), d: o.deep * 0.74, h: this.far ? 2.1 : 0.62, w: this.far ? 3.8 : 1.25, tone: o.tone * 0.84 });
  }
  // where the end of a broken arch is. s: which springer, f: how far up it
  tip(p, q, spring, rise, opt, s, f) { const [e, o] = this.bow(p, q, spring, rise, opt), r = o.w * o.q, cx = r - o.w / 2, a = f * Math.acos(cx / r), d = SIDES.map((k) => hypot(...e.at((k * o.w) / 2).map((v, i) => v - [p, q][s][i]))), k = d[0] < d[1] ? -1 : 1, [x, z] = e.at(k * (r * cos(a) - cx)); return [x, o.y + r * sin(a), z]; }
  web(l, r, i, spring, rise, side, breach) { const B = [l[i], l[i + 1], r[i + 1], r[i]]; vaultBay(this.S, B, this.y + spring, rise, { K: side / rise, tone: 0.5, w: 0.5, coursed: true, outer: [false, false, false, false], gone: breach ? (u, v) => u < 0.6 - abs(v - 0.5) + 0.12 * sin(v * 19) : undefined }); }
  lowWall(p, q) { const n = this.inward(lerp(p, q, 0.5)); parapet(this.q, line(this.c, { x: p[0], y: p[1] }, { x: q[0], y: q[1] }, { x: n[0], y: n[1] }, this.y), { v: 0, wax: 0.5, gone: 0.1 }); }

  // A gateway that fills the bay from a to b up to the ledge above it: a pointed arch of three orders, w wide, in a wall of its
  // own. It stands `out` behind the piers, past the edge of the floor and to either side of the bridge
  gate(a, b, w, top, out = 2.72) {
    const { S, y } = this, n = this.inward(lerp(a, b, 0.5)), [u, v] = [a, b].map((p) => [p[0] - n[0] * out, p[1] - n[1] * out]), e = line(this.c, { x: u[0], y: u[1] }, { x: v[0], y: v[1] }, { x: -n[0], y: -n[1] }, y), W = e.L - 0.9, t = 0.3, q = 0.6, o = { y, w, spring: top - 0.95 - w * sqrt(q * q - (q - 0.5) ** 2), q, orders: 3, t, deep: 1.25, back: 0.15, tone: 0.66, piece: 0.8 }, gap = within(w, y + o.spring, q, 3 * t - 0.06);
    for (const s of SIDES) this.footing(e.at((s * (w / 2 + W / 2)) / 2), W / 2 - w / 2, 1.5, 1.4, angle(a, b)); arch(S, e, o); jambs(S, e, o);
    S.part('wall', () => wall(S, e, { from: -W / 2, to: W / 2, y: y - 0.02, top: y + top, d: 0.9, w: 1.3, h: 0.64, tone: 0.46, hole: (u, Y) => gap(u, Y) }));
  }
  // The wall behind a bay of shelves, up to the head of its arch, with a window over them. high: where the shelves end
  closed(a, b, high, spring, rise) {
    const { S, y } = this, m = lerp(a, b, 0.5), n = this.inward(m), e = line(this.c, { x: a[0], y: a[1] }, { x: b[0], y: b[1] }, { x: -n[0], y: -n[1] }, y), L = e.L, q = (rise / L) ** 2 + 0.25, w = min(3.4, L * 0.38), head = within(L - 0.7, y + spring, q, 0.1), o = { y: y + high + 0.5, w, spring: spring + rise * 0.24 - high, q: 0.86, orders: 2, t: 0.24, deep: 0.95, back: 0.14, v: 0.95, tone: 0.62 }, pane = within(w, o.y + o.spring, 0.86, 0.4);
    this.footing([m[0] - n[0] * 0.95, m[1] - n[1] * 0.95], L, 1, 1.25, angle(a, b)); S.part('wall', () => wall(S, e, { y: y - 0.02, top: y + spring + rise, d: 0.7, v: 0.95, w: 1.25, h: 0.62, tone: 0.44, hole: (u, Y) => !head(u, Y) || (Y > o.y && pane(u, Y)) }));
    arch(S, e, o); jambs(S, e, o); tracery(S, e, { ...o, bar: 0.17, gone: 0.05, tone: 0.66 }); S.along(e, 0.72, o.y - 0.24, 0.24, 1.15, { L: w + 1.4, tone: 0.64, piece: 1.2 });
  }

  // A wall inside a room: a foot, a blind arcade on both its faces, a balustrade on its coping, and a pier with a cap where it ends. door: the
  // place of the hidden way, which stays as plain as it was
  dressed(p, q, d, h, door) {
    const { S, y } = this, L = len(p, q), n = this.inward(lerp(p, q, 0.5)), e = line(this.c, { x: p[0], y: p[1] }, { x: q[0], y: q[1] }, { x: n[0], y: n[1] }, y), m = max(1, round((L - 1.4) / 3.3)), w = (L - 1.4) / m, free = (x, z, r) => hypot(x - door[0], z - door[1]) > r, t = 0.3, span = w - 2 * t - 0.14, tall = max(1.4, h - 1.15 - span * 0.84);
    for (const s of SIDES) S.along(e, s * (d / 2 + 0.06), y, 0.5, 0.24, { L: L - 0.3, tone: 0.5, piece: 1.5 });
    if (L > 3.4) for (let i = 0; i < m; i++) { const u = ((i + 0.5) / m - 0.5) * (L - 1.4), [x, z] = e.at(u); if (!free(x, z, 2.5 + w / 2)) continue;
      for (const s of SIDES) { const f = s < 0 ? e : { ...e, yaw: e.yaw + PI, t: e.t.map((v) => -v), n: e.n.map((v) => -v), at: (a, b = 0) => e.at(-a, -b) }, o = { u: s < 0 ? u : -u, y, w: span, spring: tall, q: 0.8, orders: 1, t, deep: 0.42, v: -d / 2 - 0.05, tone: 0.62, piece: 0.55, hood: false }; arch(S, f, o); jambs(S, f, o); const [a, b] = e.at(u, s * (d / 2 + 0.02)); for (const [Y, H2, W] of [[0.3, tall - 0.3, 1], [tall, span * 0.3, 0.94], [tall + span * 0.3, span * 0.26, 0.74], [tall + span * 0.56, span * 0.2, 0.44]]) S.block(a, y + Y + H2 / 2, b, span * W + 0.1, H2, 0.06, e.yaw, 0.26, { b: 0 }); } }
    parapet(this.q, line(this.c, { x: p[0], y: p[1] }, { x: q[0], y: q[1] }, { x: n[0], y: n[1] }, y + h), { y: y + h + 0.02, v: 0, wax: 0.7, gone: 0.1, tone: 0.58 });
    for (const s of SIDES) { const [x, z] = e.at(s * (L / 2 - 0.5)); if (!free(x, z, 3.2)) continue; const W = d + 0.5; for (const [Y, H2, k, v] of [[0, 0.6, 1.16, 0.5], [h * 0.52, 0.22, 1.08, 0.66], [h - 0.1, 0.34, 1.2, 0.7]]) S.block(x, y + Y + H2 / 2, z, W * k, H2, W * k, e.yaw, v, { b: 0.06 }); masonry(this.q, x, y + 0.5, z, W, h - 0.5, W, e.yaw, 0.56, { row: 0.62, long: 0.9 }); S.block(x, y + h + 0.8, z, W * 0.78, 1.2, W * 0.78, e.yaw, 0.6, { b: 0.06 }); S.part('pier', () => { S.block(x, y + h + 1.46, z, W, 0.2, W, e.yaw, 0.7, { b: 0.05 }); S.add(new T.CylinderGeometry(0.06, W * 0.56, 1.25, 4), [x, y + h + 2.16, z], { r: [0, e.yaw + PI / 4, 0], tone: 0.6 }); }); }
  }

  // a stretch of the outer wall: what is left of its windows, its foot, and what burns along it
  ruin(p, q, heights, depth = 2.2) {
    const { S, y, c } = this, a = angle(p, q), L = len(p, q), n = heights.length, step = L / n, m = this.inward(lerp(p, q, 0.5)), e = line(c, { x: p[0], y: p[1] }, { x: q[0], y: q[1] }, { x: m[0], y: m[1] }, y), k = e.t[0] * cos(a) + e.t[1] * sin(a) > 0 ? 1 : -1, D = min(depth, 1.5), low = ((a, b) => (u) => a(u) + b(u))(broken(-1.5, 0.7, p[0] + q[1] * 2, 0.9), broken(-0.5, 0.5, p[1], 0.31));
    S_foot(this, lerp(p, q, 0.5), L + 0.25, depth + 0.42, 1.65, a); c.w.fit?.decks.push({ y, P: box2(lerp(p, q, 0.5), L + 0.25, depth + 0.42, a) });
    const h = (u) => { const t = (u * k + L / 2) / step - 0.5, i = max(0, min(n - 1, Math.floor(t))), f = max(0, min(1, t - i)); return heights[i] + (heights[min(n - 1, i + 1)] - heights[i]) * (f * f * (3 - 2 * f)); }, top = (u) => y + max(0.55, h(u) + low(u)), holes = [];
    // a window wherever enough of the wall still stands
    const wide = min(3.4, step * 0.62), bays = max(1, round(L / 6.4)), O = Array.from({ length: bays }, (_, i) => ((i + 0.5) / bays - 0.5) * L).filter((u) => wide > 1.4 && min(h(u - wide), h(u), h(u + wide)) > 6.4);
    for (const u of O) { const o = { u, y: y + 1.5, w: wide, spring: min(h(u) * 0.42, 5), q: 0.86, orders: 2, t: 0.26, deep: D + 0.2, back: 0.16, tone: 0.58 }; arch(S, e, o); jambs(S, e, o); tracery(S, e, { ...o, bar: 0.18, tone: 0.62, gone: abs(sin(u * 5 + p[0])) * 0.6 }); const [sx, sz] = e.at(u); S.block(sx, y + 1.42, sz, wide + 1.3, 0.2, D + 0.24, e.yaw, 0.6, { b: 0.04 }); holes.push([u, within(wide, y + 1.5 + o.spring, 0.86, 0.42)]); }
    S.part('wall', () => wall(S, e, { y: y - 0.02, top, d: D, h: 0.6, w: 1.25, tone: 0.46, hole: O.length ? (u, Y) => Y > y + 1.45 && holes.some(([m_, f]) => f(u - m_, Y)) : undefined }));
    S.along(e, -D / 2 - 0.12, y - 0.02, 0.44, 0.34, { L: L + 0.1, tone: 0.56, piece: 1.5 }); if (O.length) S.along(e, -D / 2 - 0.06, y + 1.3, 0.18, 0.3, { L: L * 0.98, tone: 0.62, piece: 1.4 });
    for (let u = -L / 2; u <= L / 2 + 0.1; u += L / max(1, round(L / 6.4))) if (h(max(-L / 2 + 0.4, min(L / 2 - 0.4, u))) > 4) { const g = h(max(-L / 2 + 0.4, min(L / 2 - 0.4, u))) * 0.72, [x, z] = e.at(u * 0.985, -D / 2 - 0.16); S.part('pier', () => { masonry(this.q, x, y, z, 0.72, g, 0.44, e.yaw, 0.55, { row: 0.7 }); S.block(x, y + g + 0.12, z, 0.92, 0.24, 0.62, e.yaw, 0.68, { b: 0.05 }); }); }
    // candles at its foot, and a light on it
    for (let u = -L / 2 + 1.6; u < L / 2 - 1; u += S.R(2.8, 5.2)) { const [x, z] = e.at(u, -D / 2 - 0.95); if (this.free(x, z, 0.8) && c.once(x, z, 1.6)) cluster(this.q, x, y, z, { r: S.R(0.35, 0.6), n: 5 + round(S.R(4)), k: S.R(0.6, 1), deep: 0.6, yaw: e.yaw, light: 1 }); }
    for (let u = -L / 2 + 3.2; u < L / 2 - 2; u += 6.4) if (h(u) > 4.6 && !holes.some(([m_]) => abs(m_ - u) < wide)) { const [x, z] = e.at(u, -D / 2 + 0.02); sconce(this.q, x, y + 3.3, z, [-e.n[0], -e.n[1]], { torch: true, k: 1.1 }); }
  }
  // something that came down from above: two drums of a pier, its capital, and blocks of the vault
  rubble(p, a, size = 1) {
    const { S, y, c } = this, yaw = -a, F = (u, v) => at(p, a, u * size, v * size), r = 0.72 * size; this.stop(box2(p, 3.6 * size, 1.75 * size, a));
    S.part('fallen', () => {
      for (const [u, l, t] of [[-1.05, 1.35, 0.06], [0.32, 1.2, -0.1]]) { const [x, z] = F(u, 0); S.add(new T.CylinderGeometry(r, r, l * size, 16).rotateZ(H), [x, y + r * 0.96, z], { r: [0, yaw + t, 0], tone: 0.56, jit: 0.1 }); for (let i = 0; i < 9; i++) { const b = (i / 9) * TAU; if (sin(b) < -0.7) continue; S.add(new T.CylinderGeometry(r * 0.2, r * 0.2, l * size * 0.97, 6).rotateZ(H).translate(0, sin(b) * r, cos(b) * r), [x, y + r * 0.96, z], { r: [0, yaw + t, 0], tone: 0.6 }); } }
      const [x, z] = F(1.36, 0); S.block(x, y + 0.62 * size, z, 0.5 * size, 1.3 * size, 1.5 * size, yaw + 0.16, 0.66, { roll: 0.13, b: 0.08 }); S.block(...((q) => [q[0], y + 0.5 * size, q[1]])(F(1.62, 0.02)), 0.34 * size, 1.1 * size, 1.2 * size, yaw + 0.16, 0.58, { roll: 0.13, b: 0.06 });
    });
    for (const [u, v, s, t] of [[1, -1.13, 0.78, 0.5], [-1.8, 1.42, 0.6, 1.2], [-1.35, -1.02, 0.86, -0.4], [0.1, 1.2, 0.5, 0.2], [2.1, 1.0, 0.45, 0.9]]) { const [x, z] = F(u, v), k = s * size; if (c.lay.shapeOf(x, z)) S.part('fallen', () => S.block(x, y + 0.27 * k, z, k, 0.6 * k, 0.72 * k, yaw + t, S.R(0.44, 0.6), { roll: S.R(-0.12, 0.12), b: 0.07 })); }
    const [x, z] = F(-0.4, 0); cluster(this.q, x, y + r * 1.9, z, { r: 0.3 * size, n: 5, k: 0.6, deep: 0.6, yaw, light: 0.9 }); c.mark('grit', x, z, 3.4 * size, { y: y + 0.01 }); c.mark('crack', ...F(0.4, 0.9), 4.2 * size, { y: y + 0.012 });
  }

  winch(p, a, y) { winch(this.q, p[0], p[1], this.y + y, -a); }
  crane(p, a, y, reach) { crane(this.q, p[0], p[1], this.y + y, -a, reach); }
  hoop(p, anchor, height, r) { chandelier(this.q, p[0], p[1], this.y + height, r * 2.2, this.y + anchor); }
  cable(p, q, h1, h2, drop) { swag(this.q, [p[0], this.y + h1, p[1]], [q[0], this.y + h2, q[1]], drop, 0.24); }
  linen(p, a, w, low, high) { sheetOf(this.q, p[0], p[1], this.y + low, -a, w, high - low, { sag: min(0.75, w * 0.06), folds: round(w * 1.4), torn: 0.3, k: 1.3 }); }

  /* ---------- the way that is hidden ---------- */
  // Its leaves are a mesh of their own, so that they can be opened
  leaf(p, w, d, y, h, colour, a) { this.door ??= []; this.door.push([p, w, d, y, h, colour, a]); }
  flush() {
    if (!this.door && !this.doorwork) return; const { c } = this, id = 'hidden door', { S } = c.area(id), first = c.w.g.children.length;
    for (const [p, w, d, y, h, colour, a] of this.door ?? []) { const t = METAL.has(colour) ? 0.3 : this.tone(colour), Y = this.y + y; if (h > 2 && w > 1) { masonry({ S }, p[0], Y, p[1], w, h, d, -a, t, { row: 0.6, long: 1 }); for (const s of SIDES) for (const v of [0.24, 0.72]) { const [x, z] = at(p, a, 0, s * (d / 2 + 0.02)); S.block(x, Y + h * v + 0.2, z, w * 0.7, h * 0.38, 0.08, -a, t * 1.2, { b: 0.03 }); } } else S.block(p[0], Y + h / 2, p[1], w, h, d, -a, t, { b: 0.02 }); }
    this.doorwork?.({ ...this.q, ...c.area(id), y: this.y }); this.doorwork = undefined; closeArea(c, id); const made = c.w.g.children.slice(first); let on = true; c.panel = { get visible() { return on; }, set visible(v) { on = v; for (const m of made) m.visible = v; } }; this.door = undefined;
  }
}
// the courses under something that stands past the edge of the floor
function S_foot(k, p, w, d, h, a) { k.S.part('footing', () => masonry(k.q, p[0], k.y - h, p[1], w, h, d, -a, 0.4, k.far ? { row: 2.5, long: 4.4 } : { row: 0.62, long: 1.3 })); }

/* ---------- things that many rooms have ---------- */
// A row of candles in low iron trays, and the wax that has run out from under them. a and b: its two ends
export function candleRow(k, a, b, { y = k.y, each = 1.9, size = 1, light = 0.8 } = {}) {
  const { q, c, M } = k, R = q.X.R, L = len(a, b), n = max(1, round(L / each)), yaw = -angle(a, b), t = lerp([0, 0], [b[0] - a[0], b[1] - a[1]], 1 / L);
  for (let i = 0; i < n; i++) {
    if (n > 3 && i && R() < 0.16) continue; const off = R(-0.32, 0.32), P = lerp(a, b, (i + 0.5) / n), x = P[0] - t[1] * off, z = P[1] + t[0] * off, w = (L / n) * R(0.6, 0.86), F = M.child([x, y, z], yaw + R(-0.13, 0.13)); F.box([0, 0.06, 0], [w, 0.035, 0.34], iron, 0, 0.01); for (const s of SIDES) { F.box([0, 0.085, s * 0.17], [w, 0.05, 0.025], iron, 0, 0.005); F.ring([s * (w / 2 + 0.05), 0.12, 0], 0.07, 0.014, iron, [0, 0, 0], 12, 5); for (const v of SIDES) F.box([s * w * 0.42, 0.025, v * 0.15], [0.05, 0.05, 0.05], iron, 0, 0); }
    mound(q, x, y + 0.005, z, w * R(1, 1.35), R(0.7, 1.4), 0.06, { yaw: yaw + R(-0.1, 0.1), heat: 0.2 }); const m = 5 + (R(3) | 0); for (let j = 0; j < m; j++) { const u = ((j + R(0.3, 0.7)) / m - 0.5) * w * 0.94, v = (j % 2 ? 1 : -1) * R(0.03, 0.12); taper(q, x + t[0] * u - t[1] * v, y + 0.075, z + t[1] * u + t[0] * v, R(0.055, 0.1) * size, R(0.16, 0.7) * size, { halo: j === 2, lit: R() < 0.9 }); }
    if (i % 2 === 0) glow(q, x, y + 0.5, z, light, 4.2); if (R() < 0.4) c.spill(x + t[1] * 0.3, z - t[0] * 0.3, 0.7, y - c.base);
  }
}
