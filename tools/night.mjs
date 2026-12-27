// What the sculptors of the Thousand Lamps and the Choir Stair share (wick.mjs, bailiff.mjs, snuffer.mjs, uncounted.mjs, precentor.mjs, clapper.mjs,
// soloist.mjs, rest.mjs): the studio of tools/orchard.mjs, with hands, gowns, halos, chains and flames to go in it. Places are the painting's own pixels.
import { studio as plain, sculpted, fro, loft, capsule, ball, thorn, outline, line, step, mix, bump, clamp, max, min, abs, hypot, sin, cos, atan2, PI, SIDES, LR, Raw } from './orchard.mjs';
import fs from 'fs';
export * from './orchard.mjs';

export const two = (a, b, t) => ({ [a]: 1 - t, [b]: t }),
  read = (rows, y) => rows[0].slice(1).map((_, k) => line(rows.map((r) => [r[0], r[k + 1]]), y));
// a jagged edge, the same every time: 0 to 1 along t, n teeth
export const torn = (t, n, seed = 0) => {
  const h = (i) => { const v = sin((((i % n) + n) % n) * 127.1 + seed * 31.7) * 43758.5; return v - Math.floor(v); }, x = t * n, i = Math.floor(x), f = x - i;
  return mix(h(i), h(i + 1), f) * 0.7 + 0.3 * abs(2 * (((t * n * 2.7) % 1) + 1) % 2 - 1);
};
// a smooth line through places: n of them between each two
export const curve = (P, n = 6) => {
  const out = [], g = (i) => P[max(0, min(P.length - 1, i))];
  for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < n; k++) {
    const t = k / n, [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    out.push(b.map((_, q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3)));
  }
  return [...out, P.at(-1)];
};

export function studio(name) {
  const S = plain(name), { rig, K, form, along, part, at, sheet } = S,
    parts = [], W = { whole: true },
    add = (p) => parts.push(part(p)),
    cloth = (p) => parts.push(sheet(p)),
    B = (b) => rig.BONES[b],
    wt = (b) => (typeof b === 'string' ? [[B(b), 1]] : Object.entries(b).filter((q) => q[1] > 0.004).map(([n, w]) => [B(n), w])),
    // where a place written along a bone lies in the painting
    from = (bone, [x, y, z]) => { const F = rig.FRAMES[B(bone)], s = bone.endsWith('R') ? -1 : 1, p = F.o.map((v, i) => v / K + F.x[i] * x * s + F.y[i] * y + F.z[i] * z); return [p[0], rig.floor - p[1], p[2]]; },
    long = (bone) => rig.FRAMES[B(bone)].l / K,
    raw = (of, f, o = {}) => { const m = new Raw(false); f(m); parts.push({ name: of, raw: m.mesh, of, ...o }); };
  // a rope, a wire, a horn: r one number or one for every place. bone(t) or a name
  const tube = (of, pts, r, bone, { k = 5, close = false, ...o } = {}) => raw(of, (m) => m.tube(pts.map((p) => at(...p)), Array.isArray(r) ? r.map((v) => v * K) : r * K, k, 0x808080, typeof bone === 'function' ? (t) => wt(bone(t)) : wt(bone), close), o);
  const bead = (m, p, r, bone, k = 1.25) => m.ray(at(p[0], p[1] - r * k, p[2]), at(p[0], p[1] + r * k, p[2]), r * K, r * K, [1, 0, 0], 0x808080, 0x808080, wt(bone), 0.5);
  const beads = (of, pts, r, bone, gap = r * 2.5) => raw(of, (m) => walk(pts, gap).forEach(([p], i, a) => bead(m, p, r, typeof bone === 'function' ? bone(i / a.length) : bone)));
  // places a step apart along a line, and which way it runs there
  const walk = (pts, gap) => {
    const out = [];
    let left = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], d = b.map((v, k) => v - a[k]), l = hypot(...d);
      while (left < l) (out.push([a.map((v, k) => v + (d[k] * left) / l), d.map((v) => v / l)]), (left += gap));
      left -= l;
    }
    return out;
  };
  // a chain of real links, each turned a quarter from the last. r: half its width
  const chain = (of, pts, r, bone, { th = r * 0.3, sides = 4, n = 8 } = {}) => raw(of, (m) => walk(pts, r * 2.1).forEach(([p, d], i, all) => {
    const up = abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], x = cr(up, d), l = hypot(...x), X = x.map((v) => v / l), Y = cr(d, X), Q = i % 2 ? X : Y;
    m.tube(Array.from({ length: n }, (_, j) => { const a = (j / n) * 2 * PI, c = cos(a) * r * 1.55, s = sin(a) * r * 0.86; return at(...p.map((v, k) => v + d[k] * c + Q[k] * s)); }), th * K, sides, 0x808080, wt(typeof bone === 'function' ? bone(i / all.length) : bone), true);
  }));
  /* a porcelain arm: two bones that end in cups, and a ball of old brass in each. r: how thick, at the shoulder, the elbow and the wrist */
  const arm = (id, { r = [38, 36, 25], of = 'porcelain', ball: bo = 'brass', paint = { lay: 'both' }, upper = true, cell = 5 } = {}) => {
    const U = 'u' + id, F = 'f' + id, H = 'h' + id, lu = long(U), lf = long(F), mid = (b, y) => rig.FRAMES[B(b)].o.map((v, k) => v + rig.FRAMES[B(b)].y[k] * y * K), [a, b, c] = r, e = (b + a) / 2;
    const limb = (bone, y0, y1, ra, rm, rz) => along(bone, (x, y, q) => { const t = clamp((y - y0) / (y1 - y0)), R = t < 0.36 ? mix(ra, rm, step(0, 0.36, t)) : mix(rm, rz, step(0.36, 1, t)); return max(hypot(x, q) - R, y0 - y, y - y1) * 0.9; });
    if (upper) add({ name: U, near: [mid(U, lu / 2), lu / 2 + 50], cell, tris: 460, skin: U, of, ...paint, prims: [limb(U, -a * 0.5, lu - b * 0.62, a, a * 1.12, b * 0.92), along(U, (x, y, z) => hypot(x, y - lu, z) - b * 0.68, { sub: true })] });
    add({ name: F, near: [mid(F, lf / 2), lf / 2 + 50], cell, tris: 560, skin: F, of, ...paint, prims: [limb(F, b * 0.58, lf - c * 0.6, b, e * 1.1, c), along(F, (x, y, z) => hypot(x, y, z) - b * 0.78, { sub: true }), along(F, (x, y, z) => hypot(x, y - lf, z) - c * 0.72, { sub: true })] });
    add({ name: 'elbow', near: [mid(F, 0), b * 1.3], cell: 4.2, tris: 240, skin: F, of: bo, prims: [along(F, (x, y, z) => hypot(x, y, z) - b * 0.74 + 2.5 * step(3, 1, abs(y))), along(F, (x, y, z) => hypot(hypot(y, z) - b * 0.4, abs(x) - b * 0.62) - b * 0.11)] });
    add({ name: 'wrist', near: [mid(H, 0), c * 1.4], cell: 3.8, tris: 160, skin: H, of: bo, prims: [along(H, (x, y, z) => hypot(x, y, z) - c * 0.78)] });
  };
  /* a hand whose joints are balls. s: how large. claw: how long its nails are, of what. curl: how far it is closed as it was painted */
  const hand = (id, { s = 1, of = 'hand', joint = 'brass', claw = 0, nail = 'gold', curl = 0.6, paint = {}, fat = 1 } = {}) => {
    const [H, KN, J, Th] = ['h', 'k', 'j', 't'].map((b) => b + id), mid = (y) => rig.FRAMES[B(H)].o.map((v, k) => v + rig.FRAMES[B(H)].y[k] * y * s * K),
      inH = (f, o = {}) => along(H, (x, y, z) => f(x / s, y / s, z / s) * s, o), inT = (f) => along(Th, (x, y, z) => f(x / s, y / s, z / s) * s),
      finger = (k) => {
        const x = -28.5 + k * 19, c = [0.12, 0.34, 0.5, 0.62][k] * curl, L = [62, 68, 64, 50][k], base = [x, 86 - abs(k - 1.3) * 5, 2], w = (x / 30) * 0.13,
          go = (p, a, l) => [p[0] + w * l, p[1] + cos(a) * l, p[2] - sin(a) * l], a1 = go(base, c, L), a2 = go(a1, c + 0.42 * curl, L * 0.72), a3 = go(a2, c + 0.8 * curl, L * (0.7 + claw));
        return { base, a1, a2, a3, f: (8.8 - (k === 3 ? 1.2 : 0)) * fat };
      }, cut = (A, Z, t) => A.map((v, q) => mix(v, Z[q], t)), F = [0, 1, 2, 3].map(finger),
      piece = (name, bone, mat, tris, prims, y = 120, r = 150, q = {}) => add({ name, near: [mid(y), r * s], cell: 3.6 * s, tris, skin: bone, of: mat, prims, ...q });
    piece(H, H, of, 520, [inH(ball(0, 58, 0, 34, 42, 13 * fat)), inH(capsule([0, 10, 0], [0, 46, 0], 15 * fat, 22), { k: 0.018 }), ...F.map(({ base }) => inH(capsule([base[0] * 0.5, 34, 5], [base[0], base[1] - 9, 4], 9, 9.5), { k: 0.008 }))], 60, 90, paint);
    piece(KN, KN, of, 380, F.map(({ base, a1, f }) => inH(capsule(cut(base, a1, 0.14), cut(base, a1, 0.86), f, f * 0.92))), 120, 100, paint);
    piece(J, J, of, 380, F.flatMap(({ a1, a2, a3, f }) => [inH(capsule(cut(a1, a2, 0.16), cut(a1, a2, 0.84), f * 0.9, f * 0.8)), ...(claw ? [] : [inH(thorn(cut(a2, a3, 0.1), a3, f * 0.86))])]), 160, 130, paint);
    if (claw) piece('nails', J, nail, 260, F.map(({ a2, a3, f }) => inH(thorn(cut(a2, a3, 0.04), a3, f * 1.02))), 190, 150);
    piece(Th, Th, of, 240, [inT(capsule([0, 8, 0], [0, 42, 0], 11 * fat, 9 * fat)), ...(claw ? [] : [inT(thorn([2, 60, -2], [8, 116, -16], 9.2))])], 90, 120, paint);
    if (claw) piece('nails', Th, nail, 90, [inT(thorn([2, 52, -2], [8, 108 + 50 * claw, -18], 10))], 110, 160);
    if (joint) {
      piece('joints', KN, joint, 200, F.map(({ base, f }) => inH(ball(...base, f, f, f))), 90, 70);
      piece('joints', J, joint, 200, F.flatMap(({ a1, a2, f }) => [inH(ball(...a1, f * 0.92, f * 0.92, f * 0.92)), inH(ball(...a2, f * 0.8, f * 0.8, f * 0.8))]), 160, 110);
    }
  };
  /* a hoop of light behind a head: in, out its two rims; rays [degrees, how far out, how broad] with a cross-guard */
  const halo = ({ x = 0, y, z, inner, outer, rays, bone, from: a0 = -PI, to: a1 = PI, th = 5, fret = 22, of = 'gold', tris = 3200 }) => {
    const R = hypot, far = max(...rays.map((r) => r[1])) + 10, q = [form((X, Y, Z) => { const r = R(X - x, Y - y), a = atan2(X - x, y - Y); return max(min(hypot(r - inner, Z - z) - th, hypot(r - outer, Z - z) - th), (a0 - a) * r, (a - a1) * r); }, W),
      // scrolls between its rims
      form((X, Y, Z) => { const r = R(X - x, Y - y), a = atan2(X - x, y - Y), m = (inner + outer) / 2, w = (outer - inner) * 0.36, n = fret, c = ((((a / (2 * PI)) * n) % 1) + 1.5) % 1 - 0.5, u = (c * 2 * PI * m) / n, d = hypot(u, r - m); return max(hypot(d - w * 0.72, Z - z) - th * 0.5, (a0 - a) * r, (a - a1) * r) * 0.9; }, W)];
    for (const [deg, l, b = 10] of rays) {
      const a = (deg * PI) / 180, p = (r, s = 0) => [x + r * sin(a) + s * cos(a), y - r * cos(a) + s * sin(a), z], g = (outer * 2 + inner) / 3;
      q.push(form(thorn(p(g), p(l), b), W), form(thorn(p(g), p(inner - b * 2.2), b * 0.7), W), form(capsule(p(outer + 4, -b * 1.7), p(outer + 4, b * 1.7), b * 0.32), W));
    }
    add({ name: 'halo', box: [x - far, x + far, y - far, y + far, z - 20, z + 20], cell: 3.4, tris, skin: bone, of, lay: 'both', prims: q });
  };
  // tongues of fire and rags: a strip along pts, w wide at each, that faces out. of: a stuff that is cut
  const strip = (of, pts, w, out, bone, { nu = pts.length - 1, u0 = 0, u1 = 1, bow = 0, ...o } = {}) => cloth({ name: of, of, nu, na: 2, a0: -1, a1: 1, P: (u, a) => {
    const t = u * (pts.length - 1), i = min(pts.length - 2, Math.floor(t)), f = t - i, p = pts[i].map((v, k) => mix(v, pts[i + 1][k], f)), d = pts[i + 1].map((v, k) => v - pts[max(0, i - (f < 0.5 && i ? 1 : 0))][k]), n = typeof out === 'function' ? out(u) : out,
      x = [d[1] * n[2] - d[2] * n[1], d[2] * n[0] - d[0] * n[2], d[0] * n[1] - d[1] * n[0]], l = hypot(...x) || 1, W0 = typeof w === 'function' ? w(u) : w;
    return p.map((v, k) => v + ((x[k] / l) * a * W0) / 2 + n[k] * bow * (1 - a * a));
  }, uv: (u, a) => [a / 2 + 0.5, mix(u0, u1, u)], bone: (u) => (typeof bone === 'function' ? bone(u) : typeof bone === 'string' ? { [bone]: 1 } : bone), ...o });
  /* a thing turned on a lathe: p0 the start of its axis, p1 a place further along. to(x, y, z): y along it from p0, z what faces us of the rest */
  const axis = (p0, p1) => {
    const d = p1.map((v, k) => v - p0[k]), l = hypot(...d), Y = d.map((v) => v / l), k = Y[2], Z0 = [-Y[0] * k, -Y[1] * k, 1 - k * k], m = hypot(...Z0), Z = Z0.map((v) => v / m), X = [Y[1] * Z[2] - Y[2] * Z[1], Y[2] * Z[0] - Y[0] * Z[2], Y[0] * Z[1] - Y[1] * Z[0]];
    return {
      l, to: (x, y, z) => p0.map((v, i) => v + X[i] * x + Y[i] * y + Z[i] * z),
      form: (f, o = {}) => form((x, y, z) => { const q = [x - p0[0], y - p0[1], z - p0[2]], in3 = (V) => q[0] * V[0] + q[1] * V[1] + q[2] * V[2]; return f(in3(X), in3(Y), in3(Z)); }, { ...W, ...o }),
    };
  };
  // the wall of it, by the yard or with its own cloth. rows: [along, out]. r(a): how far from round
  const lathe = (of, A, rows, bone, { nu = rows.length * 2, na = 24, r = () => 1, P, ...o } = {}) => cloth({ name: of, of, nu, na, P: P ?? ((u, a) => { const t = u * (rows.length - 1), i = min(rows.length - 2, Math.floor(t)), f = t - i, y = mix(rows[i][0], rows[i + 1][0], f), R = mix(rows[i][1], rows[i + 1][1], f) * r(a, u); return A.to(R * sin(a), y, R * cos(a)); }), bone: () => (typeof bone === 'string' ? { [bone]: 1 } : bone), ...o });
  // a ring about such an axis
  const ring = (of, A, y, R, r, bone, { n = 40, k = 6 } = {}) => raw(of, (m) => m.tube(Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * PI; return at(...A.to(R * sin(a), y, R * cos(a))); }), r * K, k, 0x808080, wt(bone), true));
  // how far what is painted on a piece of the sheet stands out: 0 to 1, by how light it is
  const relief = (tile, soft = 5) => {
    const { size } = rig.maps, [x0, y0, w, h] = rig.maps[tile], pic = fs.readFileSync(new URL(`./${rig.sheet ?? name}.rgb`, import.meta.url)), sum = new Float64Array((w + 1) * (h + 1));
    for (let y = 0; y < h; y++) for (let x = 0, t = 0; x < w; x++) { const i = ((y0 + y) * size + x0 + x) * 3; t += (pic[i] * 0.3 + pic[i + 1] * 0.59 + pic[i + 2] * 0.11) / 255; sum[(y + 1) * (w + 1) + x + 1] = sum[y * (w + 1) + x + 1] + t; }
    const S4 = (x, y) => { x = clamp(x, 0, w); y = clamp(y, 0, h); const i = min(w - 1, Math.floor(x)), j = min(h - 1, Math.floor(y)), f = x - i, g = y - j, q = (a, b) => sum[b * (w + 1) + a]; return mix(mix(q(i, j), q(i + 1, j), f), mix(q(i, j + 1), q(i + 1, j + 1), f), g); };
    return (u, v) => { const x = u * w, y = v * h, a = clamp(x - soft, 0, w - 1), b = clamp(x + soft, 1, w), c = clamp(y - soft, 0, h - 1), d = clamp(y + soft, 1, h); return (S4(b, d) - S4(a, d) - S4(b, c) + S4(a, c)) / ((b - a) * (d - c)); };
  };
  return { ...S, axis, lathe, ring, relief, parts, add, cloth, raw, tube, bead, beads, walk, chain, arm, hand, halo, strip, from, long, wt, W };
}
// eight breadths of a gown, three bones long each (js/nightrigs.js). lines: where the second and third begin
export const breadths = (SECTORS, [y0, y1, y2], n = ['ga', 'gb', 'gc'], top = 'hips') => (y, a) => {
  const k = ((a / (2 * PI)) * SECTORS + SECTORS * 2) % SECTORS, i = Math.floor(k), f = k - i, free = step(y0 - 60, y0 + 60, y), b = step(y0 + 0.45 * (y1 - y0), y1 + 60, y), c = step(y1 + 0.45 * (y2 - y1), y2 + 60, y), o = { [top]: 1 - free };
  for (const [m, w] of [[n[0], 1 - b], [n[1], b * (1 - c)], [n[2], b * c]]) for (const [j, q] of [[i, 1 - f], [(i + 1) % SECTORS, f]]) o[m + j] = (o[m + j] ?? 0) + free * w * q;
  return o;
};
