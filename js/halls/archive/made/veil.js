// What stands between the camera and the player goes away. Elsewhere in the game that is decided for every point of a wall, which cuts a
// bookcase to a ragged stump. Here it is decided for whole pieces: a case, a post, a sheet, a lamp with its flame. Each knows the boxes it
// fills, once a frame the lines of sight are tried against them, and a small picture tells every material how much of which piece is gone.
import { T, CASTER } from '../../../gfx.js';
import { shadowGeometry } from '../../../thrift.js';
import { hero, hole, thin } from '../../../props.js';

const { min, max, abs, hypot, sin, cos, ceil, PI } = Math, WIDE = 256;
const blank = new T.DataTexture(new Uint8Array(4), 1, 1, T.RedFormat); blank.needsUpdate = true;
export const VEIL = { value: blank };
// how much of a piece is gone. The numbers from 1 are pieces, 0 is a thing without one, -1 never goes
export const GONE = `uniform sampler2D veil; float gone(float id){ int i=int(id+.5); return id<.5?0.:texelFetch(veil,ivec2(i%${WIDE},i/${WIDE}),0).r; }\n`;
export const FIRM = { id: -1 };
const SUN = new T.MeshBasicMaterial(), SHEER = new T.MeshBasicMaterial({ side: T.DoubleSide }); SUN.userData.keep = SHEER.userData.keep = true;

// The smallest upright box round some points, turned as it needs to be. runs: [[P, from, to], ...], P three numbers a point
export function boxOf(runs) {
  let n = 0, lo = Infinity, hi = -Infinity; for (const [P, a, b] of runs) { n += b - a; for (let i = a; i < b; i++) { const y = P[i * 3 + 1]; if (y < lo) lo = y; if (y > hi) hi = y; } }
  const step = max(1, ceil(n / 260)), X = [], Z = []; let k = 0; for (const [P, a, b] of runs) for (let i = a; i < b; i++) if (k++ % step === 0) { X.push(P[i * 3]); Z.push(P[i * 3 + 2]); }
  const span = (t, xs, zs) => { const c = cos(t), s = sin(t); let a = Infinity, b = -Infinity, d = Infinity, e = -Infinity; for (let i = 0; i < xs.length; i++) { const u = xs[i] * c + zs[i] * s, v = zs[i] * c - xs[i] * s; if (u < a) a = u; if (u > b) b = u; if (v < d) d = v; if (v > e) e = v; } return [a, b, d, e, (b - a + 0.02) * (e - d + 0.02)]; };
  let t = 0, best = span(0, X, Z)[4] * 0.98; for (let i = 1; i < 12; i++) { const v = span((i / 24) * PI, X, Z)[4]; if (v < best) { best = v; t = (i / 24) * PI; } }
  for (let d = PI / 48; t && d > 0.002; d /= 2) for (const q of [t - d, t + d]) { const v = span(q, X, Z)[4]; if (v < best) { best = v; t = q; } }
  const c = cos(t), s = sin(t); let [a, b, d, e] = [Infinity, -Infinity, Infinity, -Infinity]; for (const [P, from, to] of runs) for (let i = from; i < to; i++) { const x = P[i * 3], z = P[i * 3 + 2], u = x * c + z * s, v = z * c - x * s; if (u < a) a = u; if (u > b) b = u; if (v < d) d = v; if (v > e) e = v; }
  const m = [(a + b) / 2, (d + e) / 2]; return { x: m[0] * c - m[1] * s, z: m[0] * s + m[1] * c, c, s, w: (b - a) / 2, d: (e - d) / 2, lo, hi };
}
// where the line from C to H meets a box: how far along, or 2. g: how much bigger the box is taken
function meets(b, C, H, g) {
  const ox = C[0] - b.x, oz = C[2] - b.z, hx = H[0] - C[0], hz = H[2] - C[2]; let t0 = 0, t1 = 1;
  for (const [o, d, l, h] of [[ox * b.c + oz * b.s, hx * b.c + hz * b.s, -b.w - g, b.w + g], [oz * b.c - ox * b.s, hz * b.c - hx * b.s, -b.d - g, b.d + g], [C[1], H[1] - C[1], b.lo - g, b.hi + g]]) {
    if (abs(d) < 1e-6) { if (o < l || o > h) return 2; continue; } const p = (l - o) / d, q = (h - o) / d; t0 = max(t0, min(p, q)); t1 = min(t1, max(p, q)); if (t0 > t1) return 2;
  }
  return t0;
}
const inside = (S, L, g) => { let n = 0; for (const [u, v] of [[0, 0], [-1, -1], [1, -1], [1, 1], [-1, 1]]) { const x = S.x + S.c * S.w * u - S.s * S.d * v - L.x, z = S.z + S.s * S.w * u + S.c * S.d * v - L.z; if (abs(x * L.c + z * L.s) < L.w + g && abs(z * L.c - x * L.s) < L.d + g) n++; else if (!u) return false; } return n > 3; };

export class Veil {
  pieces = []; first = true; eye = [0, 0, 0]; at = [0, 0, 0]; clock = 0;
  // host: a long case that takes what is fixed to it along with it, however long it is. stands: an arch or a beam, which rests on something
  // and throws its shadow; what else is up in the air hangs there, and throws none. floor: the height of the floor it stands on
  add(box, floor, { host = false, stands = false } = {}) { const p = { id: this.pieces.length + 1, box, floor, host, up: null, airy: !stands && box.lo > floor + 2.2 && max(box.w, box.d) < 9 }; this.pieces.push(p); return p; }
  root(p) { while (p.up) p = p.up; return p; }
  // What is fixed to a bigger thing goes with it: from piece number `from` on, which is one room
  join(from) {
    const L = this.pieces.slice(from), area = (p) => p.box.w * p.box.d;
    for (const p of L) { if (p.up) continue; const low = p.box.hi < p.floor + 1.7; let best = null; for (const q of L) { if (q === p || q.box.hi < q.floor + 1.7 || !(q.host || max(q.box.w, q.box.d) < 8) || area(q) < area(p) || (area(q) === area(p) && q.id < p.id) || p.box.lo > q.box.hi + 1.5 || p.box.hi < q.box.lo - 1.5) continue; if (inside(p.box, q.box, low ? 0.15 : 0.9) && (!best || area(q) < area(best)) && this.root(q) !== p) best = q; } p.up = best; }
    for (const p of L) { const r = this.root(p); if (r !== p && !p.airy) r.airy = false; } for (const p of L) p.airy = this.root(p).airy;
  }
  open() {
    this.data = new Uint8Array(WIDE * ceil((this.pieces.length + 1) / WIDE)); this.map = new T.DataTexture(this.data, WIDE, this.data.length / WIDE, T.RedFormat); this.map.unpackAlignment = 1; this.map.needsUpdate = true; VEIL.value = this.map;
    const by = new Map(); for (const p of this.pieces) { const r = this.root(p); if (!by.has(r)) by.set(r, []); by.get(r).push(p); }
    this.groups = [...by].map(([r, all]) => { const x = all.reduce((s, p) => s + p.box.x, 0) / all.length, z = all.reduce((s, p) => s + p.box.z, 0) / all.length; return { all, x, z, r: max(...all.map((p) => hypot(p.box.x - x, p.box.z - z) + hypot(p.box.w, p.box.d))), top: max(...all.map((p) => p.box.hi)), gone: 0, goes: false }; });
  }
  // What can go away takes its shadow along. The sun's picture is kept and drawn again only when a thing in it comes or goes
  // (js/shadow.js), so every such piece is one coarse mesh for the sun alone. shade: see materials.js
  cast(meshes, parent, shade) {
    const of = [], P = new T.Vector3(); for (const g of this.groups) if (g.top > g.all[0].floor + 1.7) for (const p of g.all) if (!p.airy) of[p.id] = g;
    for (const m of meshes) { m.updateMatrix(); const fixed = m.parent === parent && m.userData.layer !== 'panel'; shade(m, fixed ? (id) => of[id] : undefined, (g, mesh, ...t) => { const s = (g.tris ??= new Map()); if (!s.has(mesh)) s.set(mesh, []); s.get(mesh).push(...t); }); }
    for (const g of this.groups) {
      if (!g.tris) continue; const V = [], I = []; let both = false; for (const [mesh, t] of g.tris) { const A = mesh.geometry.attributes.position, to = new Map(); if (mesh.material.side === T.DoubleSide) both = true; for (const i of t) { let j = to.get(i); if (j === undefined) { to.set(i, (j = V.length / 3)); P.fromBufferAttribute(A, i).applyMatrix4(mesh.matrix); V.push(P.x, P.y, P.z); } I.push(j); } } g.tris = null;
      const b = shadowGeometry({ attributes: { position: { array: V, count: V.length / 3 } }, index: { array: I } }, I.length > 900 ? 0.07 : 0.001); if (!b.index.count) continue; b.setDrawRange(0, b.index.count);
      const q = (g.shadow = new T.Mesh(b, both ? SHEER : SUN)); q.name = 'Shadow of a piece'; q.castShadow = true; q.matrixAutoUpdate = false; q.layers.set(CASTER); q.userData.shadow = true; parent.add(q);
    }
  }
  close() { if (VEIL.value === this.map) VEIL.value = blank; this.map?.dispose(); }
  watch(cam, now) {
    if (!this.map) return; const C = cam.position.toArray(), h = hero.value, y0 = hole.value.z, on = thin.value > 0, full = on && hole.value.y >= 1, H = [h.x, y0 + 1.05, h.z], still = !this.first && C.every((v, i) => abs(v - this.eye[i]) < 1e-3) && H.every((v, i) => abs(v - this.at[i]) < 1e-3) && this.on === on;
    const jump = this.first || hypot(...C.map((v, i) => v - this.eye[i])) > 6 || hypot(...H.map((v, i) => v - this.at[i])) > 1.5, dt = max(0, now - this.clock); this.clock = now;
    if (!still) {
      this.first = false; this.eye = C; this.at = H; this.on = on; const fx = H[0] - C[0], fz = H[2] - C[2], l = hypot(fx, fz) || 1, f = [fx / l, fz / l], T3 = (u, v, y) => [H[0] - f[1] * u + f[0] * v, H[1] + y, H[2] + f[0] * u + f[1] * v];
      // to him and a step beside him; to the ground he walks on next; and whatever stands high right before the camera
      const near = on ? [[0, 0], [0, 0.9], [-1.1, 0], [1.1, 0], [-0.8, 0.9], [0.8, 0.9]].map(([u, y]) => T3(u, 0, y)) : [], beside = full ? [[-6.5, 0], [-3.5, 0], [3.5, 0], [6.5, 0], [0, -4], [-4, -4], [4, -4]].map(([u, v]) => T3(u, v, 0)) : [], close = full ? [[-13, 0], [13, 0], [-9, -6], [9, -6], [0, -7], [-12, 9], [0, 9], [12, 9]].map(([u, v]) => T3(u, v, 0)) : [], reach = 17;
      for (const g of this.groups) {
        const t = max(0, min(1, ((g.x - C[0]) * fx + (g.z - C[2]) * fz) / (l * l))); let goes = false;
        if (on && g.top > y0 + 1.7 && hypot(g.x - C[0] - fx * t, g.z - C[2] - fz * t) < g.r + reach) {
          const m = g.goes ? 0.35 : 0; for (const { box: b } of g.all) {
            if (b.hi < y0 + 1.7) continue; const high = (P, t) => C[1] + (P[1] - C[1]) * t > y0 + 3.2; if (near.some((P) => meets(b, C, P, m) < 0.985) || beside.some((P) => { const t = meets(b, C, P, m); return t < 0.9 && high(P, t); }) || close.some((P) => { const t = meets(b, C, P, m); return t < 0.5 && high(P, t); })) { goes = true; break; }
          }
        }
        g.goes = goes;
      }
    }
    let turned = false; for (const g of this.groups) { const to = g.goes ? 1 : 0; if (g.gone === to) continue; g.gone = jump ? to : to ? min(1, g.gone + dt / 0.16) : max(0, g.gone - dt / 0.3); for (const p of g.all) this.data[p.id] = g.gone * 255; if (g.shadow) g.shadow.visible = g.gone < 0.5; turned = true; } if (turned) this.map.needsUpdate = true;
  }
}

// Things a module draws by hand, without k.whole(): what touches belongs together, up to the size of a bay. lots: those of one room
export function settle(k, lots) {
  const v = k.c.veil, first = k.root.began ?? 0, road = !!k.part.A, floor = road ? max(...(k.part.parts ?? [[0, 0, k.y, k.y]]).flatMap((q) => [q[2], q[3]])) : k.y, tall = [], short = [], alone = [];
  for (const [key, l] of lots) {
    if (key.startsWith('surrounds|') || !l.runs) continue; const S = l.runs, done = [...(l.whole ?? [])].sort((a, b) => a[0] - b[0]); let d = 0;
    for (let i = 0; i < S.length; i++) {
      const a = S[i], b = S[i + 1] ?? l.n; while (d < done.length && done[d][1] <= a) d++; if (a >= b || (d < done.length && done[d][0] < b)) continue; const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let j = a * 3; j < b * 3; j += 3) for (let e = 0; e < 3; e++) { const q = l.P[j + e]; if (q < lo[e]) lo[e] = q; if (q > hi[e]) hi[e] = q; }
      if (!road && hi[1] <= floor + 0.13) { (l.whole ??= []).push([a, b, FIRM]); continue; }
      if (min(hi[0] - lo[0], hi[2] - lo[2]) > 3 && max(hi[0] - lo[0], hi[2] - lo[2]) > 6) { if (hi[1] > floor + 1.6) alone.push([l, a, b]); continue; } // a cord across the room touches everything it passes
      (hi[1] > floor + 1.6 ? tall : short).push({ l, a, b, lo, hi });
    }
  }
  for (const { box: b, id } of v.pieces.slice(first)) if (b.lo > floor + 1.7 && max(b.w, b.d) < 2) { const x = abs(b.w * b.c) + abs(b.d * b.s), z = abs(b.w * b.s) + abs(b.d * b.c); tall.push({ p: v.pieces[id - 1], lo: [b.x - x, b.lo, b.z - z], hi: [b.x + x, b.hi, b.z + z] }); } // a candle on its tray, a sheet on its rod
  const G = 3, grid = new Map(), up = tall.map((_, i) => i), find = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, box = tall.map((q) => ({ lo: [...q.lo], hi: [...q.hi] })), touch = (p, q, g) => [0, 1, 2].every((e) => p.lo[e] < q.hi[e] + g && q.lo[e] < p.hi[e] + g), cells = (q, f) => { for (let x = Math.floor(q.lo[0] / G); x <= Math.floor(q.hi[0] / G); x++) for (let z = Math.floor(q.lo[2] / G); z <= Math.floor(q.hi[2] / G); z++) f(x * 4096 + z); };
  tall.forEach((q, i) => cells(q, (c) => { const L = grid.get(c); if (!L) { grid.set(c, [i]); return; } for (const j of L) { const a = find(i), b = find(j); if (a === b || !touch(q, tall[j], 0.05)) continue; const A = box[a], B = box[b], lo = [0, 1, 2].map((e) => min(A.lo[e], B.lo[e])), hi = [0, 1, 2].map((e) => max(A.hi[e], B.hi[e])), size = (o) => max(o.hi[0] - o.lo[0], o.hi[2] - o.lo[2]); if (size({ lo, hi }) > max(14, 1.02 * max(size(A), size(B)))) continue; up[b] = a; box[a] = { lo, hi }; } L.push(i); }));
  const sets = new Map(); tall.forEach((q, i) => { const r = find(i); if (!sets.has(r)) sets.set(r, []); sets.get(r).push(q); }); const S = [...sets].map(([r, all]) => ({ all, ...box[r] }));
  for (const q of short) { if (!S.length) break; const s = S.find((s) => q.lo[0] > s.lo[0] - 0.2 && q.hi[0] < s.hi[0] + 0.2 && q.lo[2] > s.lo[2] - 0.2 && q.hi[2] < s.hi[2] + 0.2 && s.lo[1] < q.hi[1] + 0.1); if (s) s.all.push(q); }
  for (const { all } of S) { const own = all.filter((q) => q.l); if (!own.length) continue; const p = v.add(boxOf(own.map((q) => [q.l.P, q.a, q.b])), k.y); for (const q of all) if (q.l) (q.l.whole ??= []).push([q.a, q.b, p]); else q.p.up = p; }
  for (const [l, a, b] of alone) { const box = boxOf([[l.P, a, b]]); if (min(box.w, box.d) > 0.3) (l.whole ??= []).push([a, b, v.add(box, k.y)]); }
  // a flame that was lit beside the thing it stands on goes with it
  const mine = v.pieces.slice(first); for (const f of k.c.flames.slice(k.root.lit0 ?? 0)) { if (f[9] || f[6] === 'surrounds') continue; let best = null; for (const p of mine) { const b = p.box, x = f[0] - b.x, z = f[2] - b.z, g = 0.4; if (f[1] > b.lo - 0.2 && f[1] < b.hi + 0.9 && abs(x * b.c + z * b.s) < b.w + g && abs(z * b.c - x * b.s) < b.d + g && (!best || b.w * b.d < best.box.w * best.box.d)) best = p; } if (best) f[9] = best.id; }
  v.join(first);
}
