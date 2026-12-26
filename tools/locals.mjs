// Sculpting the locals, enemies who belong to one realm, to their turnarounds (keeper.mjs). Everything is written in the painting's own pixels, as
// in tools/turnaround.mjs: q how far out from the middle, y down the page, z across the picture of his side. What is written a little too large is
// trimmed by the outline of the picture itself, from in front and from the side (trim), so the two always agree.
import fs from 'fs';
import { finish, forge, maps, reader, save } from './gear.mjs';
import { eval1, field } from './sculpt.mjs';
import { Raw } from './raw.mjs';
import { clamp, fist, mix, step } from './turnaround.mjs';
import { rigOf } from '../js/localrig.js';
import { isMainThread } from 'worker_threads';
export * from './gear.mjs';
export { eval1, Raw, isMainThread };

const { max, min, abs, hypot, floor, sqrt, sin, cos, atan2, PI } = Math;
const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
export const smax = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return max(a, b) + h * h * k * 0.25; },
  smin = (a, b, k) => -smax(-a, -b, k);

/* ---------- how far inside the picture a place is: below 0 inside, in pixels, no further than 60 ---------- */
export function silhouette(name) {
  const [W0, H0] = maps(name).whole, S0 = fs.readFileSync(new URL(`./${name}.sil`, import.meta.url)), FAR = 1e6,
    // every other pixel will do
    W = W0 >> 1, H = H0 >> 1, S = new Uint8Array(W * H).map((_, i) => S0[((i / W) | 0) * 2 * W0 + (i % W) * 2]);
  // the distance to the nearest place that is not `on`: along the rows, then down the columns
  const away = (on) => {
    const g = new Float32Array(W * H), out = new Float32Array(W * H), R = 30;
    for (let y = 0; y < H; y++) {
      for (let x = 0, d = FAR; x < W; x++) g[y * W + x] = d = S[y * W + x] > 127 === on ? min(d + 1, R) : 0;
      for (let x = W - 1, d = FAR; x >= 0; x--) g[y * W + x] = min(g[y * W + x], (d = g[y * W + x] ? min(d + 1, R) : 0));
    }
    for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) {
      let d = g[y * W + x] ** 2;
      for (let k = 1; k * k < d; k++) {
        if (y >= k) d = min(d, g[(y - k) * W + x] ** 2 + k * k);
        if (y + k < H) d = min(d, g[(y + k) * W + x] ** 2 + k * k);
      }
      out[y * W + x] = sqrt(d);
    }
    return out;
  };
  const inn = away(true), off = away(false), v = (i, j) => { const k = clamp(j, 0, H - 1) * W + clamp(i, 0, W - 1); return off[k] - inn[k]; };
  return (x, y) => {
    const i = floor(x / 2), j = floor(y / 2), a = x / 2 - i, b = y / 2 - j;
    return 2 * ((v(i, j) * (1 - a) + v(i + 1, j) * a) * (1 - b) + (v(i, j + 1) * (1 - a) + v(i + 1, j + 1) * a) * b);
  };
}

export function studio(name) {
  const rig = rigOf(name), { K } = rig, sil = silhouette(name), read = reader(name),
    toY = (y) => rig.floor - y / K, toZ = (z) => rig.side + z / K,
    at = (x, y, z) => [x * K, (rig.floor - y) * K, (z - rig.side) * K],
    lum = (view, x, y) => { const c = read(view, x, y); return c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11; };
  // f(x, y, z) in pixels, x across as we see him: right is his left. o.side: written for |x| and there on that side only
  const form = (f, o = {}) => {
    const s = o.side;
    return field((x, y, z) => f(s ? (x * s) / K : x / K, toY(y), toZ(z)) * K, [0, 1], { color: 0x808080, ...o });
  };
  // the same along a bone, all in pixels: x across it, y along it from its joint, z out of its back
  const along = (bone, f, o = {}) => {
    const F = rig.FRAMES[rig.BONES[bone]], s = bone.endsWith('R') ? -1 : 1, d = bone.startsWith('ha') ? 1 : -1;
    return field((x, y, z) => {
      const a = x - F.o[0], b = y - F.o[1], c = z - F.o[2], dot = (e) => (a * e[0] + b * e[1] + c * e[2]) / K;
      const e = f(dot(F.x) * s, dot(F.y) * d, dot(F.z)); // trim: cut to the outline of both pictures
      return (o.trim ? smax(smax(e, sil(rig.front + x / K, toY(y)), 8), sil(toZ(z), toY(y)), 8) : e) * K;
    }, [0, 1], { color: 0x808080, ...o });
  };
  // cut to the outline of the picture. x: its middle may stand somewhere else in it; only: 'front' or 'side'
  const trim = (f, { only, round = 10, grow = 0, s = 1 } = {}) => (x, y, z) => {
    let d = f(x, y, z);
    if (d > 30) return d;
    if (only !== 'side') d = smax(d, sil(rig.front + x * s, y) - grow, round);
    if (only !== 'front') d = smax(d, sil(z, y) - grow, round);
    return d;
  };
  const bones = (b) => (typeof b === 'string' ? { [rig.BONES[b]]: 1 } : Object.fromEntries(Object.entries(b).filter(([, w]) => w > 0.004).map(([k, w]) => [rig.BONES[k], w])));
  // where in the paintings a point lies, unless a part says otherwise
  const plain = (x, y, z) => ({ f: [rig.front + x / K, toY(y)], s: [toZ(z), toY(y)], b: [rig.back - x / K, toY(y)] });
  // box: [x0, x1, y0, y1, z0, z1]. skin: a bone, or (x, y, z) in pixels => { bone: weight }. art(x, y, z, n, as): in pixels too, as being what plain would say
  const part = ({ box, cell = 4.5, side, skin, art, map, ...o }) => {
    let [a, b, c, d, e, f] = box;
    if (side) [a, b] = side < 0 ? [-b, -a] : [a, b];
    return {
      cell: cell * K, center: at((a + b) / 2, (c + d) / 2, (e + f) / 2), span: (max(b - a, d - c, f - e) / 2 + 3 * cell) * K, slack: 4 * cell * K, tris: 500,
      skin: (x, y, z) => bones(typeof skin === 'function' ? skin(x / K, toY(y), toZ(z)) : skin),
      art: art ? (x, y, z, n) => art(x / K, toY(y), toZ(z), n, plain(x, y, z)) : plain, map, ...o,
    };
  };
  // what is already made of triangles, in metres
  const raw = (mesh, o = {}) => ({ raw: mesh, art: plain, ...o, ...(o.art && { art: (x, y, z, n, v) => o.art(x / K, toY(y), toZ(z), n, plain(x, y, z), v) }) });
  // a sheet of cloth: P(u, v) in pixels, u down it and v across, 0 to 1. bone(u, v) => { name: weight }. It lies the way `out` points
  const cloth = ({ nu, nv, P, bone, out = 1, ...o }) => {
    const m = new Raw(false), E = 1e-3, g = [], p3 = (u, v) => at(...P(u, v));
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
      const u = i / nu, v = j / nv, d = (p, q) => q.map((e, k) => e - p[k]), U = d(p3(u - E, v), p3(u + E, v)), A = d(p3(u, v - E), p3(u, v + E)),
        n = [U[1] * A[2] - U[2] * A[1], U[2] * A[0] - U[0] * A[2], U[0] * A[1] - U[1] * A[0]].map((e) => e * out);
      g.push(m.v(p3(u, v), n, 0x808080, Object.entries(bone(u, v)).filter(([, w]) => w > 0.004).slice(0, 4).map(([b, w]) => [rig.BONES[b], w])));
    }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const a = i * (nv + 1) + j, b = a + nv + 1;
      m.t(g[a], g[a + 1], g[b + 1]);
      m.t(g[a], g[b + 1], g[b]);
    }
    return raw(m.mesh, { cut: true, ...o });
  };
  // links along places in pixels. bone(t) => { name: weight }
  const chain = ({ pts, l = 17, w = 0.62, bone, sides = 3, around = 6, ...o }) => {
    const Q = pts.map((p) => at(...p)), L = [0];
    for (let i = 1; i < Q.length; i++) L.push(L[i - 1] + hypot(...Q[i].map((e, k) => e - Q[i - 1][k])));
    const all = L.at(-1), n = max(2, Math.round(all / (l * K * 0.86))), m = new Raw(false),
      P = (t) => { const d = clamp(t) * all; let i = 1; while (i < L.length - 1 && L[i] < d) i++; const f = (d - L[i - 1]) / (L[i] - L[i - 1]); return Q[i - 1].map((e, k) => mix(e, Q[i][k], f)); };
    for (let i = 0; i < n; i++) {
      const c = P((i + 0.5) / n), a = P(i / n), b = P((i + 1) / n), d = b.map((v, k) => v - a[k]), h = hypot(...d) || 1, X = d.map((v) => v / h), q = hypot(X[0], X[2]) || 1,
        // every other link stands on its edge
        Y = [-X[2] / q, 0, X[0] / q], Z = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]], side = i % 2 ? Y : Z,
        B = Object.entries(bone((i + 0.5) / n)).filter(([, w]) => w > 0.004).map(([k, w]) => [rig.BONES[k], w]);
      m.tube(Array.from({ length: around }, (_, j) => { const t = ((j + 0.5) / around) * 2 * PI; return c.map((v, k) => v + (X[k] * cos(t) * 0.6 + side[k] * sin(t) * w * 0.6) * l * K); }), l * K * 0.13, sides, 0x808080, B, true);
    }
    return raw(m.mesh, o);
  };
  // a closed fist of stone. back: [[y, from, to] ...] where the back of his hand lies in the picture of the side; mid: its middle there; palm: marble
  // for the rest of it, [view, x, y]; k: how large
  const hand = ({ s, back, mid, palm, k = 1.5, tris = 900, side = 'side', cell = 4.6, flat = 0.1, deep = 1e3, within = 1e3 }) => {
    const n = s < 0 ? 'R' : 'L', H = rig.FRAMES[rig.BONES['ha' + n]], W = rig.arm[2], e = k / 1.5, plate = { color: 0x808080 },
      inHand = (x, y, z) => { const d = [x * K - H.o[0], (rig.floor - y) * K - H.o[1], (z - rig.side) * K - H.o[2]], c = (a) => (d[0] * a[0] + d[1] * a[1] + d[2] * a[2]) / K; return [c(H.y), c(H.z), c(H.x) * -s]; },
      edge = (y, i) => { let j = 1; while (j < back.length - 1 && back[j][0] < y) j++; return mix(back[j - 1][i], back[j][i], clamp((y - back[j - 1][0]) / (back[j][0] - back[j - 1][0]))); };
    return { ...part({ name: 'hand', side: s, box: [W[0] - 36, W[0] + 94, W[1] - 5, W[1] + 175, W[2] - 60, W[2] + 100], cell, tris, skin: 'ha' + n,
      art: (x, y, z, nn) => {
        const [u, v, w] = inHand(x, y, z);
        if ((nn[0] * H.x[0] + nn[1] * H.x[1] + nn[2] * H.x[2]) * s < flat || w > deep) return { f: [palm[1] + clamp(u * 0.8 + 0.5 * w, -62, 62), palm[2] + clamp(v * 0.8 + 0.4 * w, -100, 100)], view: palm[0] };
        const Y = clamp(mid[1] + (v * 0.9) / e, back[0][0], back.at(-1)[0]);
        return { f: [clamp(mid[0] - (u * 0.95) / e, edge(Y, 1), edge(Y, 2)), Y], view: side };
      },
      // no cuffs, and nothing above his wrist
      prims: fist(H, s, { k, plate, joint: plate, glove: plate }).filter((_, i) => i < 2 || i > 4).map((q) => ({ ...q, dist: (x, y, z) => { const h = inHand(x / K, rig.floor - y / K, rig.side + z / K); return max(q.dist(x, y, z), (-44 - h[1]) * K, (hypot(...h) - within) * K); } })) }) };
  };
  // a bare foot of stone, five blunt toes, turned out by `toe`. At his ankle; e: how large
  const foot = ({ s, e = 1, turn = 0.15, tris = 760, art, extra = [], high = [[-60, 44], [0, 70], [40, 68], [90, 42], [130, 28]], heel = 45, ball = 17 }) => {
    const n = s < 0 ? 'R' : 'L', [AX, AY, AZ] = rig.leg[2], F = rig.floor, c = cos(turn), si = sin(turn), bump = (d, w) => max(0, 1 - (d / w) ** 2),
      f2 = (q, z) => [((q - AX - 1) * c - (z - AZ) * si) / e, ((q - AX - 1) * si + (z - AZ) * c) / e],
      top = (w) => { const L = high; let i = 1; while (i < L.length - 1 && L[i][0] < w) i++; return mix(L[i - 1][1], L[i][1], clamp((w - L[i - 1][0]) / (L[i][0] - L[i - 1][0]))); };
    return part({ name: 'foot', side: s, box: [AX - 82 * e, AX + 110 * e, F - 78 * e, F + 5, AZ - 67 * e, AZ + 180 * e], cell: 4 * e, tris, art, skin: (x, y) => { const t = step(AY - 20, AY + 14, y); return { ['sn' + n]: 1 - t, ['ft' + n]: t }; }, prims: [
      form((q, y, z) => { const [u, w] = f2(q, z), wide = heel + ball * step(-30, 90, w) - 40 * max(0, (-34 - w) / 26) ** 2; return max((hypot((u - 4 * step(0, 100, w)) / wide, max(0, F - y) / e / (6 + top(w))) - 1) * 38, (y - F) / e, w - 136, -w - 58) * e; }, { side: s }),
      ...[[-31, 171, 20], [-5, 172, 16], [17, 164, 15], [37, 152, 14], [55, 138, 13]].map(([u, w, r]) => form((q, y, z) => { const [a, b] = f2(q, z); return max(hypot((a - u) / r, (y - F + 14 * e) / e / (r * 1.05), max(0, abs(b - w + 32) - 24) / r) * r - r, (y - F) / e) * e; }, { side: s, k: 0.004 })),
      ...extra,
    ] });
  };
  // something turned: profile [[how far along, how thick] ...] from o the way `dir` points, in pixels. A step in it is two rows at one place
  const lathe = ({ o, dir, profile, n = 12, bone, art, ...more }) => {
    const m = new Raw(false), l = hypot(...dir), D = dir.map((v) => v / l), A = abs(D[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], X = [D[1] * A[2] - D[2] * A[1], D[2] * A[0] - D[0] * A[2], D[0] * A[1] - D[1] * A[0]], h = hypot(...X), U = X.map((v) => v / h), V = [D[1] * U[2] - D[2] * U[1], D[2] * U[0] - D[0] * U[2], D[0] * U[1] - D[1] * U[0]], b = [[rig.BONES[bone], 1]];
    const ring = (i, k) => { // the normal of the stretch from k to k + 1, at i
      const [a, r] = profile[i], [a0, r0] = profile[k], [a1, r1] = profile[k + 1], q = hypot(a1 - a0, r1 - r0) || 1, na = -(r1 - r0) / q, nr = (a1 - a0) / q;
      return Array.from({ length: n + 1 }, (_, j) => { const t = (j / n) * 2 * PI, e = U.map((v, c) => v * cos(t) + V[c] * sin(t)), N = e.map((v, c) => v * nr + D[c] * na), P = o.map((v, c) => v + D[c] * a + e[c] * r); return m.v(at(...P), [N[0], -N[1], N[2]], 0x808080, b); });
    };
    for (let k = 0; k < profile.length - 1; k++) { const a = ring(k, k), c = ring(k + 1, k); for (let j = 0; j < n; j++) (m.t(a[j], a[j + 1], c[j + 1]), m.t(a[j], c[j + 1], c[j])); }
    return raw(m.mesh, { art, ...more });
  };
  // a bar as thick as r, through places; close: a hoop
  const bar = ({ pts, r, n = 6, bone, close = false, ...more }) => { const m = new Raw(false); m.tube(pts.map((p) => at(...p)), Array.isArray(r) ? r.map((v) => v * K) : r * K, n, 0x808080, typeof bone === 'function' ? (t) => Object.entries(bone(t)).map(([k, w]) => [rig.BONES[k], w]) : [[rig.BONES[bone], 1]], close); return raw(m.mesh, more); };
  // a hoop round o, facing `dir`
  const hoop = (o, dir, r, n = 14) => { const l = hypot(...dir), D = dir.map((v) => v / l), A = abs(D[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], X = [D[1] * A[2] - D[2] * A[1], D[2] * A[0] - D[0] * A[2], D[0] * A[1] - D[1] * A[0]], h = hypot(...X), U = X.map((v) => v / h), V = [D[1] * U[2] - D[2] * U[1], D[2] * U[0] - D[0] * U[2], D[0] * U[1] - D[1] * U[0]]; return Array.from({ length: n }, (_, j) => { const t = (j / n) * 2 * PI; return o.map((v, c) => v + r * (U[c] * cos(t) + V[c] * sin(t))); }); };
  /* ---------- what grows on people: places are [x, y, z] in pixels; bone: a name, or (place) => { name: weight } ---------- */
  const one = (view, p, more) => ({ f: p, view, s: p, sv: view, b: p, bv: view, ...more }), held = (bone, p) => (typeof bone === 'function' ? bone(p) : { [bone]: 1 }),
    unit = (v) => { const l = hypot(...v) || 1; return v.map((e) => e / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    luck = (seed) => { let i = 0; return () => { const v = sin(seed * 78.233 + ++i * 37.719) * 43758.5453; return v - floor(v); }; };
  // a leaf from `at`, along `dir`, its face towards `up`
  const leaf = ({ at: p, dir, up = [0, -1, 0], size = 36, bone, tile = 'leaf', from = [4, 32], to = [119, 32], wide = 29 }) => {
    const d = unit(dir), s = unit(cross(d, up)), n = cross(s, d), t = [to[0] - from[0], to[1] - from[1]], l = hypot(...t), w = [-t[1] / l, t[0] / l], b = held(bone, p);
    return cloth({ name: 'leaf', nu: 2, nv: 2, P: (u, v) => { const e = 2 * v - 1; return p.map((q, k) => q + size * (d[k] * u + s[k] * e * 0.27 + n[k] * (0.1 * abs(e) + 0.2 * u - 0.36 * u * u))); }, bone: () => b,
      art: (x, y, z, nn, as, i) => { const u = floor(i / 3) / 2, e = (i % 3) - 1; return one(tile, [from[0] + t[0] * u + w[0] * e * wide, from[1] + t[1] * u + w[1] * e * wide]); } });
  };
  // a rose that looks towards `face`
  const bloom = ({ at: p, face, size = 27, bone, tile = 'rose', mid = [1940, 425], full = 28, open = 1, n = 11 }) => {
    const f = unit(face), a = unit(cross(f, abs(f[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), c = cross(f, a), b = held(bone, p),
      ring = (r0, r1, h, turn) => cloth({ name: 'rose', nu: 2, nv: n, P: (u, v) => { const r = mix(r0, r1, u) * size, t = v * 2 * PI + turn, y = h(u) * size + 0.05 * size * sin(5 * t) * u; return p.map((q, k) => q + f[k] * y + (a[k] * cos(t) + c[k] * sin(t)) * r); }, bone: () => b,
        art: (x, y, z, nn, as, i) => { const u = floor(i / (n + 1)) / 2, t = ((i % (n + 1)) / n) * 2 * PI + turn, r = mix(r0, r1, u) * full; return one(tile, [mid[0] + r * cos(t), mid[1] + r * sin(t)]); } });
    return [ring(0.16, 1, (u) => 0.12 + 0.34 * u - 0.36 * open * u * u, 0), ring(0.05, 0.58, (u) => 0.16 + 0.3 * u, 0.5)];
  };
  // a stem through places, each [x, y, z, how thick]. thorn, frond: how far from one thorn or leaf to the next; away(p): which way is out
  const briar = ({ pts, fine = 2, n = 4, r = 5, bone, thorn = 58, spike = 15, frond = 0, size = 42, seed = 1, away = () => [0, 0, 1], bark = 'bark', horn = 'thorn', name = 'briar' }) => {
    const Q = curve(pts.map((p) => [p[0], p[1], p[2], p[3] ?? r]), fine), T = Q.map((q, i) => unit([0, 1, 2].map((k) => Q[min(Q.length - 1, i + 1)][k] - Q[max(0, i - 1)][k]))), rnd = luck(seed), fold = (v) => abs((((v % 340) + 340) % 340) - 170) - 85;
    const W = (t) => held(bone, Q[Math.round(t * (Q.length - 1))]), L = [0];
    for (let i = 1; i < Q.length; i++) L.push(L[i - 1] + hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1], Q[i][2] - Q[i - 1][2]));
    const out = [bar({ name, pts: Q.map((q) => q.slice(0, 3)), r: Q.map((q) => q[3]), n, bone: W, art: (x, y, z, nn, as, i) => one(bark, [fold(L[floor(i / (n + 1))] + seed * 31), -18 * nn[1]]) })];
    const each = (every, first, f) => { for (let d = first; d < L.at(-1) - 4; d += every * (0.7 + 0.6 * rnd())) { let i = 1; while (L[i] < d) i++; const p = Q[i].slice(0, 3), t = T[i], o = unit(away(p)), side = unit(cross(t, o)); f(p, t, o, side, Q[i][3], i / (Q.length - 1)); } };
    if (thorn) each(thorn, thorn * (0.2 + 0.4 * rnd()), (p, t, o, s, w, k) => {
      const e = (rnd() < 0.5 ? -1 : 1) * (0.55 + 0.45 * rnd()), c = 0.35 + 0.4 * rnd(), l = spike * (0.75 + 0.5 * rnd()) * mix(0.6, 1, clamp(w / 5)), d = unit(p.map((_, i) => s[i] * e + o[i] * c + t[i] * 0.35)), b = held(bone, p);
      out.push(bar({ name: 'thorn', pts: [p.map((q, i) => q + d[i] * w * 0.5), p.map((q, i) => q + d[i] * (w + l))], r: [max(1.6, l * 0.2), 0.2], n: 3, bone: () => b, art: (x, y, z, nn, as, i) => one(horn, [i < 4 ? 4 : 36, 0]) }));
    });
    let sign = seed % 2 ? 1 : -1;
    if (frond) each(frond, frond * 0.4, (p, t, o, s) => { sign = -sign; out.push(leaf({ at: p, dir: p.map((_, i) => s[i] * sign * 0.9 + t[i] * 0.5 + o[i] * 0.35), up: o, size: size * (0.8 + 0.4 * rnd()), bone })); });
    return out;
  };
  return { rig, K, sil, read, lum, form, along, trim, part, raw, cloth, chain, hand, foot, lathe, bar, hoop, leaf, bloom, briar, one, at, toY, toZ, bones, plain };
}
// a boulder: an ellipsoid with flat faces. How they lie comes from `seed`
export const rock = (cx, cy, cz, a, b, c, seed = 1, { n = 15, flat = 0.86, k = 3 } = {}) => {
  const N = Array.from({ length: n }, (_, i) => {
    const r = (e) => { const v = sin(seed * 91.7 + i * 47.3 + e * 13.1) * 43758.5; return v - floor(v) - 0.5; },
      h = 1 - (2 * (i + 0.5)) / n, t = i * 2.39996 + seed, w = sqrt(1 - h * h), v = [w * cos(t) + r(1) * 0.5, h + r(2) * 0.5, w * sin(t) + r(3) * 0.5], l = hypot(...v);
    return [v[0] / l, v[1] / l, v[2] / l, flat + r(4) * 0.16];
  }), m = min(a, b, c);
  return (x, y, z) => {
    const X = (x - cx) / a, Y = (y - cy) / b, Z = (z - cz) / c, e = hypot(X, Y, Z);
    if (e > 2.2) return (e - 1) * m;
    let d = e - 1;
    for (const p of N) d = smax(d, X * p[0] + Y * p[1] + Z * p[2] - p[3], k / m);
    return d * m;
  };
};
// a tube through places in pixels, as thick as r says at each
export const pipe = (pts, r) => (x, y, z) => {
  let d = 1e9;
  for (let i = 1; i < pts.length; i++) {
    const A = pts[i - 1], B = pts[i], e = B.map((v, k) => v - A[k]), t = clamp(((x - A[0]) * e[0] + (y - A[1]) * e[1] + (z - A[2]) * e[2]) / (e[0] ** 2 + e[1] ** 2 + e[2] ** 2 || 1)),
      R = typeof r === 'number' ? r : mix(r[i - 1], r[i], t);
    d = min(d, hypot(x - A[0] - e[0] * t, y - A[1] - e[1] * t, z - A[2] - e[2] * t) - R);
  }
  return d;
};
// a smooth line through a few places
export const curve = (P, n = 6) => {
  const out = [];
  for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < n; j++) {
    const t = j / n, [a, b, c, d] = [P[max(0, i - 1)], P[i], P[i + 1], P[min(P.length - 1, i + 2)]];
    out.push(b.map((v, k) => 0.5 * (2 * v + (c[k] - a[k]) * t + (2 * a[k] - 5 * v + 4 * c[k] - d[k]) * t * t + (3 * v - a[k] - 3 * c[k] + d[k]) * t ** 3)));
  }
  return [...out, P.at(-1)];
};

// groups: { main: [parts], ... }; a part with `ghost` is only there for his shadow. The plain figure that casts his shadow is made from what they were made of
export async function sculptLocal(url, name, make, { shadow = 1100, as = 'foe_' + name, low } = {}) {
  const t0 = Date.now(), S = studio(name), groups = make(S), solid = Object.values(groups).flat().filter((q) => q.prims && !q.unlit);
  for (const k in groups) groups[k] = groups[k].filter((q) => !q.ghost);
  groups.low = [{
    cell: 0.045, tris: shadow, span: 1.5, center: [0, 1.15, 0.1], slack: 0.12, ...low, art: () => null,
    prims: [field((x, y, z) => { let d = 9; for (const q of solid) if (hypot(x - q.center[0], y - q.center[1], z - q.center[2]) < q.span * 1.75 + 0.1) d = min(d, eval1(q.prims, x, y, z)); return d; }, [0, 1], { color: 0x808080 })],
    skin: (x, y, z) => { let d = 9, s; for (const q of solid) { const e = abs(eval1(q.prims, x, y, z)); if (e < d) [d, s] = [e, q.skin]; } return s(x, y, z); },
  }];
  await forge(url, { [name]: groups }, () => {
    const tone = (a, n) => {
      const w = [abs(n[2]) ** 3 + 1e-4, abs(n[0]) ** 3 + 1e-4], f = n[2] >= 0 || !a.b ? S.read(a.view ?? 'front', ...a.f) : S.read(a.bv ?? 'back', ...a.b), s = a.s ? S.read(a.sv ?? 'side', ...a.s) : f;
      return f.map((v, i) => lin((v * w[0] + s[i] * w[1]) / (w[0] + w[1])));
    }, out = {};
    for (const k in groups) {
      const [g, M] = finish(name, groups[k], true, tone);
      if (k === 'low') (delete g.t, delete g.t2);
      out[k] = g;
      console.log(`${name}.${k}: ${M.i.length / 3} triangles, ${M.p.length / 3} vertices`);
    }
    save(as, out, t0);
  });
}
