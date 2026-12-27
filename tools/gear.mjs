// Sculpting what the gladiator carries and wears to a turnaround (bellringer.mjs). Each part is sculpted in whatever space suits it, moved to
// where it belongs, and told where in the painting every point of it lies: seen from the front, from the side and from behind. js/gear.js lays
// the painting on by those, each view where the surface faces it.
//   part: { prims | raw, cell, tris, span, center, skin, map, art, shine }
//     map: { k: [x, y, z], o: [x, y, z] }   how much larger, and then moved by how much
//     art(x, y, z, n) => { f, s, b }        places in the painting's pixels, from the point as it was sculpted. Without s, the front goes all the
//                                           way round; without b, the back is as the front. Return null where nobody painted it.
//                                           view, sv and bv: other views than front, side and back
//     shine: 0 as the painter has it, up to 1 for bare metal. cut: it is torn where the sheet is empty. hot: it has a light of its own (js/boss_banquet.js)
import fs from 'fs';
import { MeshoptSimplifier } from 'meshoptimizer';
import os from 'os';
import { Worker, isMainThread, parentPort } from 'worker_threads';
import { fileURLToPath } from 'url';
import { meshPart, pack, save, eval1, field } from './sculpt.mjs';
import { clamp, line } from './turnaround.mjs';
export * from './turnaround.mjs';
export { field } from './sculpt.mjs';

const { hypot, sin, cos, PI } = Math;
export const maps = (name) => JSON.parse(fs.readFileSync(new URL('./gearmaps.json', import.meta.url), 'utf8'))[name];
// reads the painting: at(view, x, y) => [r, g, b] 0..1
export function reader(name) {
  const m = maps(name), [W, H] = m.size, P = fs.readFileSync(new URL(`./${name}.rgb`, import.meta.url));
  return (view, x, y) => {
    const [l, t, w, h, x0, y0, k] = m.box[view],
      u = Math.max(l, Math.min(l + w - 1.01, l + (x - x0) * k)), v = Math.max(t, Math.min(t + h - 1.01, t + (y - y0) * k)),
      i = u | 0, j = v | 0, a = u - i, b = v - j, q = (I, J, c) => P[(Math.min(J, H - 1) * W + Math.min(I, W - 1)) * 3 + c] / 255;
    return [0, 1, 2].map((c) => (q(i, j, c) * (1 - a) + q(i + 1, j, c) * a) * (1 - b) + (q(i, j + 1, c) * (1 - a) + q(i + 1, j + 1, c) * a) * b);
  };
}
const b64 = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64');
// tone(a, n): the colour each point keeps if the painting is not laid over it, as when it breaks
// a triangle whose corners look at different pictures (or parts of one, told apart by `tag`) would run across the whole sheet from one to the other: it gets corners of its own, that look
// where the middle of it does
function divide(g, art, uv, copy) {
  const key = (a) => a && [a.tag, a.view, a.sv, a.bv, !a.s, !a.b].join(), P = (v) => g.p.slice(v * 3, v * 3 + 3), N = (v) => g.n.slice(v * 3, v * 3 + 3), n0 = g.p.length / 3,
    keys = Array.from({ length: n0 }, (_, v) => key(art(...P(v), N(v), v)));
  for (let i = 0; i < g.i.length; i += 3) {
    const t = [g.i[i], g.i[i + 1], g.i[i + 2]];
    if (!keys[t[0]] || keys[t[0]] === keys[t[1]] && keys[t[1]] === keys[t[2]]) continue;
    const c = [0, 1, 2].map((k) => (g.p[t[0] * 3 + k] + g.p[t[1] * 3 + k] + g.p[t[2] * 3 + k]) / 3), sum = [0, 1, 2].map((k) => g.n[t[0] * 3 + k] + g.n[t[1] * 3 + k] + g.n[t[2] * 3 + k]), l = hypot(...sum) || 1, n = sum.map((e) => e / l),
      [m, mb] = uv(art(...c, n, t[0])), E = 0.04;
    t.forEach((v, j) => {
      const [a, b] = uv(art(...P(v).map((e, k) => c[k] + (e - c[k]) * E), n, v)), far = (p, q) => p.map((e, k) => clamp(e + clamp((q[k] - e) / E, -0.03, 0.03)));
      g.i[i + j] = copy(v, far(m, a), far(mb, b));
    });
  }
}
// Where a sheet is folded onto itself the two sides cancel out and a point is left facing nowhere, which is black on the screen: it faces as
// the first of its triangles does
function upright(g) {
  const lost = new Set();
  for (let v = 0; v < g.n.length / 3; v++) if (!(hypot(g.n[v * 3], g.n[v * 3 + 1], g.n[v * 3 + 2]) > 0.05)) lost.add(v);
  for (let t = 0; lost.size && t < g.i.length; t += 3) {
    const at = [g.i[t], g.i[t + 1], g.i[t + 2]];
    if (!at.some((v) => lost.has(v))) continue;
    const [a, b, c] = at.map((v) => [g.p[v * 3], g.p[v * 3 + 1], g.p[v * 3 + 2]]), u = b.map((e, i) => e - a[i]), w = c.map((e, i) => e - a[i]),
      n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = hypot(...n);
    if (l > 1e-9) for (const v of at) if (lost.delete(v)) n.forEach((e, i) => (g.n[v * 3 + i] = e / l));
  }
  for (const v of lost) [0, 1, 0].forEach((e, i) => (g.n[v * 3 + i] = e)); // no more than a point, or a line
}
export function finish(name, parts, skinned, tone) {
  const m = name && maps(name), [W, H] = m?.size ?? [1, 1],
    uv = (view, p, free) => { const [l, t, w, h, x0, y0, k] = m.box[view]; return free ? [(l + (p[0] - x0) * k) / W, (t + (p[1] - y0) * k) / H] : [Math.max(l + 0.6, Math.min(l + w - 0.6, l + (p[0] - x0) * k)) / W, Math.max(t + 0.6, Math.min(t + h - 0.6, t + (p[1] - y0) * k)) / H]; },
    M = { p: [], n: [], c: [], m: [], j: [], w: [], i: [], t: [] }, two = [];
  for (const q of parts) {
    const g = q.raw ?? meshPart({ ao: 0, ...q }, q.near ?? ((x, y, z) => eval1(q.prims, x, y, z))), base = M.p.length / 3, { k = [1, 1, 1], o = [0, 0, 0] } = q.map ?? {};
    if (!g.i.length) console.warn(`${q.name ?? 'a part'} is empty`);
    upright(g);
    for (let v = 0; v < g.p.length / 3; v++) {
      const p = g.p.slice(v * 3, v * 3 + 3), n = g.n.slice(v * 3, v * 3 + 3), a = q.art?.(...p, n, v), l = n.map((e, i) => e / k[i]), s = hypot(...l) || 1;
      M.p.push(...p.map((e, i) => e * k[i] + o[i]));
      M.n.push(...l.map((e) => e / s));
      if (a) {
        const f = uv(a.view ?? 'front', a.f);
        M.t.push(...f, ...(a.s ? uv(a.sv ?? 'side', a.s) : f));
        two.push(...(a.b ? uv(a.bv ?? 'back', a.b) : f), q.cut ? 0.7 : q.hot ? 0.9 : 1, a.shine ?? q.shine ?? 0);
        M.c.push(...(tone?.(a, n) ?? [0.2, 0.2, 0.2]).map((v) => Math.max(v, 0.0005))); // none at all means it is not to be seen (js/gfx.js)
        M.m.push(0, 0, 0);
      } else {
        M.t.push(0, 0, 0, 0); two.push(0, 0, 0, 0);
        M.c.push(...g.c.slice(v * 3, v * 3 + 3)); M.m.push(...(g.m?.length ? g.m.slice(v * 3, v * 3 + 3) : [0, 0, 0]));
      }
      M.j.push(...g.j.slice(v * 4, v * 4 + 4)); M.w.push(...g.w.slice(v * 4, v * 4 + 4));
    }
    if (tone && q.art) divide(g, q.art, (a, n) => {
      const f = uv(a.view ?? 'front', a.f, true);
      return [[...f, ...(a.s ? uv(a.sv ?? 'side', a.s, true) : f)], [...(a.b ? uv(a.bv ?? 'back', a.b, true) : f)]];
    }, (v, t, b) => {
      const at = base + v, out = M.p.length / 3;
      for (const [k, n] of [['p', 3], ['n', 3], ['c', 3], ['m', 3], ['j', 4], ['w', 4]]) M[k].push(...M[k].slice(at * n, at * n + n));
      M.t.push(...t); two.push(...b, ...two.slice(at * 4 + 2, at * 4 + 4));
      return out - base;
    });
    for (const v of g.i) M.i.push(v + base);
    if (process.env.COUNT) console.log(q.name, g.i.length / 3);
    if (process.env.PROBE) { // which part is that? x,y,z,how near, in metres
      const [x, y, z, r] = process.env.PROBE.split(',').map(Number), at = [];
      for (let v = 0; v < g.p.length / 3; v++) if (hypot(g.p[v * 3] - x, g.p[v * 3 + 1] - y, g.p[v * 3 + 2] - z) < r) at.push(v);
      if (at.length) console.log(q.name, at.length, 'of', g.p.length / 3, g.p.slice(at[0] * 3, at[0] * 3 + 3));
    }
  }
  const out = pack(M, skinned);
  out.t2 = b64(new Uint16Array(two.map((v) => Math.round(Math.max(0, Math.min(1, v)) * 65535))));
  return [out, M];
}
// every part of every piece on a thread of its own: pieces is { name: { main: [parts], low: [parts] } }. Calls done with each finished mesh
const own = (q) => meshPart({ ao: 0, ...q }, q.near ?? ((x, y, z) => eval1(q.prims, x, y, z)));
export async function forge(url, pieces, done) {
  const jobs = Object.entries(pieces).flatMap(([n, g]) => Object.entries(g).flatMap(([k, L]) => L.map((q, i) => [n, k, i]).filter(([, , i]) => !L[i].raw)));
  if (!isMainThread) return parentPort.on('message', ([n, k, i]) => parentPort.postMessage([n, k, i, own(pieces[n][k][i])]));
  const cost = ([n, k, i]) => { const q = pieces[n][k][i]; return q.prims.length * ((q.span ?? 1) / q.cell) ** 2; };
  let left = jobs.length;
  jobs.sort((a, b) => cost(b) - cost(a));
  if (left) await new Promise((ok, no) => {
    for (let i = 0; i < Math.min(left, +process.env.THREADS || Math.max(1, os.availableParallelism() - 4)); i++) {
      const w = new Worker(fileURLToPath(url)), next = () => (jobs.length ? w.postMessage(jobs.shift()) : w.terminate());
      w.on('message', ([n, k, j, m]) => { pieces[n][k][j].raw = m; next(); if (!--left) ok(); });
      w.on('error', no);
      next();
    }
  });
  done();
}
// a shape of your own, in whatever space it is written. Its colour never shows where it is painted
export const sculptField = (f, o) => field(f, [0, 1], { color: 0x808080, ...o });
// how far inside an outline a place is, looked up: the chips of the painting are the chips of the steel. L and R: its left and right side as
// [x, y] from the top down; it ends at y = top; G: the pixels to look at
export const insetOf = ([L, R], G, top) => {
  const inset = new Float32Array(G.w * G.h), side = (Q) => Q.map((q) => [q[1], q[0]]), l = side(L), r = side(R);
  const near = (Q, x, y) => { let d = 1e9; for (let i = 1; i < Q.length; i++) { const [ax, ay] = Q[i - 1], [bx, by] = Q[i]; if (Math.min(ay, by) - y > d || y - Math.max(ay, by) > d) continue; const ex = bx - ax, ey = by - ay, t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1)); d = Math.min(d, hypot(x - ax - ex * t, y - ay - ey * t)); } return d; };
  for (let j = 0; j < G.h; j++) for (let i = 0; i < G.w; i++) { const x = G.x + i, y = G.y + j, on = y > top && x > line(l, y) && x < line(r, y); inset[j * G.w + i] = (on ? 1 : -1) * Math.min(near(L, x, y), near(R, x, y)); }
  return (x, y) => { const u = clamp(x - G.x, 0, G.w - 1.01), v = clamp(y - G.y, 0, G.h - 1.01), i = u | 0, j = v | 0, a = u - i, b = v - j, q = j * G.w + i; return (inset[q] * (1 - a) + inset[q + 1] * a) * (1 - b) + (inset[q + G.w] * (1 - a) + inset[q + G.w + 1] * a) * b; };
};
// oval links along a line, every other one turned on its side. P(t): where it runs, t from 0 to 1
export const links = (m, P, n, l, w = 0.55, thick = 0.155, around = 8, sides = 4) => {
  for (let i = 0; i < n; i++) {
    const c = P((i + 0.5) / n), a = P(i / n), b = P((i + 1) / n), d = b.map((v, k) => v - a[k]), h = hypot(...d), X = d.map((v) => v / h),
      q = hypot(X[0], X[1]) || 1, Y = [-X[1] / q, X[0] / q, 0], Z = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]], S = i % 2 ? Y : Z;
    m.tube(Array.from({ length: around }, (_, j) => { const t = ((j + 0.5) / around) * 2 * PI; return c.map((v, k) => v + X[k] * cos(t) * l * 0.62 + S[k] * sin(t) * l * w * 0.62); }), l * thick, sides, 0x888888, 0, true);
  }
};
export const hangs = (A, B, sag) => (t) => A.map((v, k) => v + (B[k] - v) * t - (k === 1 ? sag * 4 * t * (1 - t) : 0));
export { save, MeshoptSimplifier };
// how far inside its painted edge a place is, positive inside, from tools/<name>.sil: for a shape no list of rows can hold. on(x, y, there): what is
// taken away or put back before measuring
// soft: how often it is smoothed
export function depthOf(name, on = (x, y, v) => v, soft = 3) {
  const [X, Y, w, h] = maps(name).sil, P = fs.readFileSync(new URL(`./${name}.sil`, import.meta.url)), far = 1e9;
  // the square of the distance to the nearest place that counts, one row and then one column at a time
  const spread = (f, n, at, step) => {
    const v = [0], z = [-far, far], F = Array.from({ length: n }, (_, i) => f[at + i * step]);
    for (let q = 1, k = 0; q < n; q++) {
      let s = (F[q] + q * q - F[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]);
      while (s <= z[k]) { k--; s = (F[q] + q * q - F[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]); }
      v[++k] = q; z[k] = s; z[k + 1] = far;
    }
    for (let q = 0, k = 0; q < n; q++) { while (z[k + 1] < q) k++; f[at + q * step] = (q - v[k]) ** 2 + F[v[k]]; }
  };
  const there = Array.from({ length: w * h }, (_, i) => !!on(X + (i % w), Y + ((i / w) | 0), P[i] > 127)),
    near = (want) => { const f = Float64Array.from(there, (t) => (t === want ? 0 : 1e7)); for (let x = 0; x < w; x++) spread(f, h, x, w); for (let y = 0; y < h; y++) spread(f, w, y * w, 1); return f; },
    a = near(false), b = near(true), D = Float32Array.from(a, (v, i) => (there[i] ? Math.sqrt(v) - 0.5 : 0.5 - Math.sqrt(b[i])));
  for (let n = 0; n < soft; n++) for (const step of [1, w]) { const was = D.slice(); for (let i = step; i < D.length - step; i++) D[i] = was[i] / 2 + (was[i - step] + was[i + step]) / 4; }
  return (x, y) => { const u = clamp(x - X, 0, w - 1.01), v = clamp(y - Y, 0, h - 1.01), i = u | 0, j = v | 0, s = u - i, t = v - j, q = j * w + i; return (D[q] * (1 - s) + D[q + 1] * s) * (1 - t) + (D[q + w] * (1 - s) + D[q + w + 1] * s) * t; };
}
